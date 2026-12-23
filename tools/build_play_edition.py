# -*- coding: utf-8 -*-
"""從母版 studio.html 生成可攜、極致輕量化之實體專輯 3D 純音樂網頁 (index.html + assets/*.webp)。

第二輪六項效能升級（全數由建置腳本生成，絕不修改 studio.html）：
1. 密碼門優先可操作，非阻塞載入 Three.js、延後 3D 初始化並背景分批載入貼圖。
2. 安全移除 Play 版不需要之工程介面 DOM 與死碼，並對母版 JS 補齊精準 null-guard。
3. RGB 燈箱／背景分頁／靜止場景真正停止無用 GPU 與 CPU rAF 迴圈，同時維持音樂與歌詞進度不中斷。
4. 以可動部件為邊界執行真實 BufferGeometry 合併（cdTrayGroup、cdDiscGroup 同心環）、共用幾何與移除隱藏繪製。
5. 音訊僅於解鎖／播放時優先載入當首，播放穩定後僅有限預載下一首（最多 1 首、去重防重複下載）。
6. 零寫死 Windows 路徑、支援以 repo 既有 lossless WebP 作為高解析歌詞 canonical 來源，跨電腦可重建。
"""

import argparse
import base64
import glob
import hashlib
import html as html_lib
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
from PIL import Image

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(TOOLS_DIR)
DEFAULT_SRC_HTML = os.path.join(REPO_ROOT, "studio.html")
DEFAULT_OUT_HTML = os.path.join(REPO_ROOT, "index.html")
DEFAULT_ASSETS_DIR = os.path.join(REPO_ROOT, "assets")
TAILWIND_VERSION = "3.4.17"
PLAY_VERSION_SLOT = "__HUE_PLAY_VERSION__"

# 1x1 透明 PNG
TINY_PNG = (
    "data:image/png;base64,"
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
)

# 不區分大小寫之入場通行碼（轉大寫後進行 SHA-256 雜湊比對，原始碼內不留明文）
PASS_HASH_SHA256 = hashlib.sha256(b"RGB").hexdigest()

# 欲於 Play 版安全移除之工程介面頂層區塊（不含必要之 mobilePresetSelect，另行精簡保留）
DEV_UI_BLOCKS_TO_REMOVE = [
    ("topHeader", "header"),
    ("legacySidebarElements", "div"),
    ("specModal", "div"),
    ("lyricDockModal", "aside"),
    ("lyricDockMiniPill", "div"),
    ("layerModal", "aside"),
    ("partInspector", "div"),
    ("lenticularAngleIndicator", "div"),
    ("freeDragHudPill", "div"),
    ("petStandaloneOverlay", "div"),
    ("labels3dContainer", "div"),
    ("btnExpandSidebar", "button"),
    ("musicEditorialGrain", "div"),
]


def _is_lossless_webp(raw_bytes):
    """檢驗二進位檔頭是否為無損 WebP (RIFF....WEBPVP8L)。"""
    return len(raw_bytes) >= 16 and raw_bytes[0:4] == b"RIFF" and raw_bytes[8:16] == b"WEBPVP8L"


def _preload_canonical_lyric_sources(assets_dir, lyric_source_dir=None):
    """預先讀取歌詞 10 張高解析無損來源至記憶體（避免寫出覆蓋來源且絕不二次有損編碼）。

    來源優先順序：
    1. 明確指定之 lyric_source_dir（或環境變數 HUE_LYRIC_SOURCE_DIR）內的 LYRIC_*_1536.png
    2. repo 既有 assets/LYRIC_*.webp（驗證必須為無損 VP8L，9 張 1536x1536 + LYRIC_5_BACK 64x64 透明）
    """
    candidates = []
    if lyric_source_dir:
        candidates.append(lyric_source_dir)
    env_dir = os.environ.get("HUE_LYRIC_SOURCE_DIR")
    if env_dir:
        candidates.append(env_dir)

    png_dir = next((d for d in candidates if d and os.path.isdir(d)), None)
    sources = {}
    for i in range(1, 6):
        for side in ("FRONT", "BACK"):
            key = f"LYRIC_{i}_{side}"
            expected_dim = 64 if key == "LYRIC_5_BACK" else 1536
            if png_dir:
                p1536 = os.path.join(png_dir, f"{key}_1536.png")
                if os.path.isfile(p1536):
                    sources[key] = ("png", open(p1536, "rb").read(), expected_dim)
                    continue
            canonical_webp = os.path.join(assets_dir, f"{key}.webp")
            assert os.path.isfile(canonical_webp), (
                f"找不到高解析無損歌詞來源：{canonical_webp}（可設定 HUE_LYRIC_SOURCE_DIR 指向 1536 PNG 目錄）"
            )
            raw_webp = open(canonical_webp, "rb").read()
            assert _is_lossless_webp(raw_webp), f"Canonical 歌詞來源非無損 VP8L WebP: {canonical_webp}"
            with Image.open(io.BytesIO(raw_webp)) as im:
                assert im.size == (expected_dim, expected_dim), (
                    f"Canonical 歌詞貼圖尺寸不符預期 {key}: got={im.size}, expected=({expected_dim}, {expected_dim})"
                )
            sources[key] = ("canonical_lossless_webp", raw_webp, expected_dim)
    return sources


def optimize_embedded_textures(html, assets_dir, lyric_source_dir=None):
    """將 24 張內嵌貼圖外置至 assets/<name>.webp，歌詞維持 9 張 1536 無損 WebP + LYRIC_5_BACK 64x64 透明。"""
    os.makedirs(assets_dir, exist_ok=True)
    # 必須先在覆寫前把 repo 既有 canonical lossless WebP 讀入記憶體
    lyric_sources = _preload_canonical_lyric_sources(assets_dir, lyric_source_dir=lyric_source_dir)

    def encode_webp_bytes(raw_bytes, max_dim=None, quality=86, lossless=False):
        im = Image.open(io.BytesIO(raw_bytes))
        if max_dim and max(im.size) > max_dim:
            w, h = im.size
            scale = max_dim / float(max(w, h))
            im = im.resize(
                (max(1, int(round(w * scale))), max(1, int(round(h * scale)))),
                Image.Resampling.LANCZOS,
            )
        has_alpha = ("A" in im.getbands()) or (im.mode == "P" and "transparency" in im.info)
        target_mode = "RGBA" if has_alpha else "RGB"
        if im.mode != target_mode:
            im = im.convert(target_mode)
        buf = io.BytesIO()
        if lossless:
            im.save(buf, format="WEBP", lossless=True, quality=100, method=6)
        else:
            im.save(buf, format="WEBP", quality=quality, method=4)
        return buf.getvalue(), len(raw_bytes), len(buf.getvalue()), im.size

    stats = []
    exported_assets = []

    def replace_match(pattern_str, name, max_dim=None, quality=86, lossless=False, preloaded=None, defer_img_attr=False):
        nonlocal html
        pat = re.compile(pattern_str)
        m = pat.search(html)
        assert m, f"找不到貼圖錨點: {name}"
        raw_embedded = base64.b64decode(m.group(2))
        if preloaded is not None:
            kind, src_bytes, exp_dim = preloaded
            if kind == "canonical_lossless_webp":
                # 原樣無損寫回，絕不重新進行有損編碼
                webp_bytes = src_bytes
                raw_b = len(raw_embedded)
                webp_b = len(webp_bytes)
                sz = (exp_dim, exp_dim)
            else:
                md = 64 if name == "LYRIC_5_BACK" else None
                webp_bytes, raw_b, webp_b, sz = encode_webp_bytes(src_bytes, max_dim=md, lossless=True)
        else:
            webp_bytes, raw_b, webp_b, sz = encode_webp_bytes(raw_embedded, max_dim=max_dim, quality=quality, lossless=lossless)

        filename = f"{name}.webp"
        out_path = os.path.join(assets_dir, filename)
        with open(out_path, "wb") as wf:
            wf.write(webp_bytes)
        rel_url = f"assets/{filename}"
        if defer_img_attr:
            # 延後至密碼門可操作後再寫入 src，避免與首屏競爭頻寬與解碼
            prefix = m.group(1)
            assert prefix.endswith('src="'), f"非預期 img 前綴: {prefix}"
            deferred_prefix = prefix[:-5] + 'decoding="async" data-deferred-src="'
            html = html[:m.start()] + deferred_prefix + rel_url + m.group(3) + html[m.end():]
        else:
            html = html[:m.start()] + m.group(1) + rel_url + m.group(3) + html[m.end():]
        stats.append((name, sz, raw_b, webp_b))
        exported_assets.append(rel_url)

    # 1. 光柵卡正面 3 幀 -> 768x768 WebP（改為延後非阻塞載入）
    for img_id in ("lentImg1", "lentImg2", "lentImg3"):
        replace_match(
            rf'(<img\s+id="{img_id}"\s+src=")data:image/png;base64,([A-Za-z0-9+/=]+)(")',
            img_id,
            max_dim=768,
            quality=84,
            defer_img_attr=True,
        )

    # 2. 壓克力前板印刷 -> 保留 1024x1024 WebP（改為延後非阻塞載入）
    replace_match(
        r'(<img\s+id="acrylicPrintImg"\s+src=")data:image/png;base64,([A-Za-z0-9+/=]+)(")',
        "acrylicPrintImg",
        max_dim=None,
        quality=88,
        defer_img_attr=True,
    )

    # 3. 立體 hue 貼紙 4 張 -> 512x512 WebP (法線圖採較高品質避免色帶)
    for var_name, q in (
        ("HUE_STICKER_DIFFUSE_DATA_URI", 86),
        ("HUE_STICKER_NORMAL_DATA_URI", 92),
        ("HUE_STICKER_HEIGHT_DATA_URI", 86),
        ("HUE_STICKER_SHADOW_DATA_URI", 86),
    ):
        replace_match(
            rf"(const\s+{var_name}\s*=\s*')data:image/png;base64,([A-Za-z0-9+/=]+)(';)",
            var_name,
            max_dim=512,
            quality=q,
        )

    # 4. PET 脊線印刷 & 三原色柔光貼圖 (光暈縮小為 256x256)
    replace_match(
        r"(const\s+PET_SPINE_PRINT_DATA_URI\s*=\s*')data:image/png;base64,([A-Za-z0-9+/=]+)(';)",
        "PET_SPINE_PRINT_DATA_URI",
        max_dim=None,
        quality=88,
    )
    for halo_var in ("PET_RED_HALO_DATA_URI", "PET_GREEN_HALO_DATA_URI", "PET_BLUE_HALO_DATA_URI"):
        replace_match(
            rf"(const\s+{halo_var}\s*=\s*')data:image/png;base64,([A-Za-z0-9+/=]+)(';)",
            halo_var,
            max_dim=256,
            quality=85,
        )

    # 5. Text-bearing maps: credits 2048 -> 1536, CD native 1418; lossless WebP.
    replace_match(
        r"(const\s+lenticularBackTex\s*=\s*new\s+THREE\.TextureLoader\(\)\.load\(')data:image/png;base64,([A-Za-z0-9+/=]+)('\);)",
        "lenticularBackTex",
        max_dim=1536,
        quality=100,
        lossless=True,
    )
    replace_match(
        r"(const\s+printTexture\s*=\s*new\s+THREE\.TextureLoader\(\)\.load\(')data:image/png;base64,([A-Za-z0-9+/=]+)('\);)",
        "printTexture",
        max_dim=1418,
        quality=100,
        lossless=True,
    )

    # 6. 歌詞本 1~5 正反面 -> 9 張 1536x1536 無損 WebP + LYRIC_5_BACK 64x64 透明無損 WebP
    for i in range(1, 6):
        for side in ("FRONT", "BACK"):
            k = f"LYRIC_{i}_{side}"
            replace_match(
                rf"(\b{k}\s*:\s*')data:image/png;base64,([A-Za-z0-9+/=]+)(')",
                k,
                lossless=True,
                preloaded=lyric_sources[k],
            )

    assert len(exported_assets) == 24, f"預期外置 24 張 WebP 貼圖，實際 {len(exported_assets)}"
    tot_raw = sum(s[2] for s in stats)
    tot_webp = sum(s[3] for s in stats)
    print(
        f"Texture WebP externalized: {len(stats)} assets -> {assets_dir} | "
        f"Raw {tot_raw/1024:.1f} KB -> WebP {tot_webp/1024:.1f} KB (-{(1 - tot_webp/max(1, tot_raw))*100:.1f}%)"
    )
    return html, exported_assets


def _find_cached_tailwind_cli():
    """依序尋找 Tailwind CSS 3.4.17 CLI：環境變數 -> repo tools/node_modules -> npm 快取 -> npx。"""
    env_cli = os.environ.get("TAILWIND_CLI")
    if env_cli and os.path.exists(env_cli):
        return ["node", env_cli] if env_cli.lower().endswith(".js") else [env_cli]

    # 1. repo tools/node_modules (跨電腦標準安裝位置)
    local_pkg = os.path.join(TOOLS_DIR, "node_modules", "tailwindcss", "package.json")
    local_cli = os.path.join(TOOLS_DIR, "node_modules", "tailwindcss", "lib", "cli.js")
    if os.path.isfile(local_pkg) and os.path.isfile(local_cli):
        try:
            ver = json.load(open(local_pkg, encoding="utf-8")).get("version")
            if ver == TAILWIND_VERSION:
                return ["node", local_cli]
        except Exception:
            pass

    # 2. Windows / macOS / Linux npm _npx 本機快取
    cache_roots = []
    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        cache_roots.append(os.path.join(local_app, "npm-cache", "_npx"))
    home_dir = os.path.expanduser("~")
    if home_dir:
        cache_roots.append(os.path.join(home_dir, ".npm", "_npx"))
    for root in cache_roots:
        pattern = os.path.join(root, "*", "node_modules", "tailwindcss", "package.json")
        for pkg_json in glob.glob(pattern):
            try:
                with open(pkg_json, encoding="utf-8") as f:
                    ver = json.load(f).get("version")
                if ver == TAILWIND_VERSION:
                    cli_js = os.path.join(os.path.dirname(pkg_json), "lib", "cli.js")
                    if os.path.exists(cli_js):
                        return ["node", cli_js]
            except Exception:
                continue

    # 3. 退回 npx
    npx_bin = shutil.which("npx.cmd") or shutil.which("npx")
    assert npx_bin, "找不到 npx / Tailwind CLI，請於 tools/ 執行 npm ci 或設定 TAILWIND_CLI"
    return [npx_bin, "-y", f"tailwindcss@{TAILWIND_VERSION}"]


def build_static_tailwind_css(full_html):
    """使用真正 Tailwind 3.4.17 CLI 掃描完整生成頁產出精簡靜態 CSS。"""
    cli_cmd = _find_cached_tailwind_cli()
    with tempfile.TemporaryDirectory(prefix="hue_tw3417_") as tmpdir:
        scan_html_path = os.path.join(tmpdir, "scan.html")
        input_css_path = os.path.join(tmpdir, "input.css")
        output_css_path = os.path.join(tmpdir, "output.css")
        config_js_path = os.path.join(tmpdir, "tailwind.config.js")

        with open(scan_html_path, "w", encoding="utf-8") as f:
            f.write(full_html)
        with open(input_css_path, "w", encoding="utf-8") as f:
            f.write("@tailwind base;\n@tailwind components;\n@tailwind utilities;\n")
        with open(config_js_path, "w", encoding="utf-8") as f:
            scan_glob = scan_html_path.replace("\\", "/")
            f.write(
                "module.exports = {\n"
                f"  content: [{json.dumps(scan_glob)}],\n"
                "  theme: { extend: {} },\n"
                "  plugins: []\n"
                "};\n"
            )

        cmd = cli_cmd + ["-c", config_js_path, "-i", input_css_path, "-o", output_css_path, "--minify"]
        res = subprocess.run(cmd, cwd=tmpdir, capture_output=True, text=True, timeout=120)
        if res.returncode != 0:
            raise RuntimeError(
                f"Tailwind {TAILWIND_VERSION} CLI 編譯失敗 (exit={res.returncode}):\n"
                f"STDOUT: {res.stdout}\nSTDERR: {res.stderr}"
            )
        with open(output_css_path, encoding="utf-8") as f:
            css = f.read().strip()

    assert len(css) > 2000, f"Tailwind 產出 CSS 過短 ({len(css)} bytes)，可能未正確掃描類別"
    for required_token in (r"h-\[100dvh\]", r"sm\:", r"lg\:", r"hover\:", r"group-hover\:", ".hidden", ".flex"):
        assert required_token in css, f"Tailwind 產出 CSS 缺少必要類別/斷點 token: {required_token}"
    print(f"Tailwind {TAILWIND_VERSION} static CSS compiled: {len(css.encode('utf-8')) / 1024:.1f} KB (minified)")
    return css


def strip_dev_ui_html_blocks(html):
    """安全移除 Play 版不需要的 13 個工程 UI HTML 區塊（不破壞保留之畫布、Dock 與音樂介面）。

    僅以精確標籤層級平衡法定位起止行，同時保留極簡 <select id="mobilePresetSelect" class="hidden"> 供手機模式切換使用。
    """
    lines = html.splitlines(keepends=True)

    def find_tag_block(start_idx, tag_name):
        depth = 0
        open_re = re.compile(rf"<{tag_name}\b[^>]*>", re.I)
        close_re = re.compile(rf"</{tag_name}\s*>", re.I)
        for i in range(start_idx, len(lines)):
            line = lines[i]
            for m in open_re.finditer(line):
                if not m.group(0).endswith("/>"):
                    depth += 1
            for m in close_re.finditer(line):
                depth -= 1
            if depth <= 0:
                return start_idx, i
        raise AssertionError(f"找不到結尾標籤 </{tag_name}>（起始行 {start_idx + 1}）")

    removed_summary = []
    total_removed_bytes = 0
    for elem_id, tag_name in DEV_UI_BLOCKS_TO_REMOVE:
        marker = f'id="{elem_id}"'
        hit = next((idx for idx, l in enumerate(lines) if marker in l and f"<{tag_name}" in l), None)
        assert hit is not None, f"找不到欲移除之工程 UI 區塊: <{tag_name} id=\"{elem_id}\">"
        s_i, e_i = find_tag_block(hit, tag_name)
        chunk_bytes = sum(len(lines[k].encode("utf-8")) for k in range(s_i, e_i + 1))
        total_removed_bytes += chunk_bytes
        replacement = ""
        if elem_id == "topHeader":
            # 保留極簡相容性 <select id="mobilePresetSelect"> 供手機薄拉把與主頁 9 視圖同步
            replacement = (
                '  <select id="mobilePresetSelect" class="hidden" aria-hidden="true">'
                '<option value="assembled">01</option>'
                '<option value="pullout">02</option>'
                '<option value="unfold">03</option>'
                '<option value="exploded">04</option>'
                '<option value="exploded_h">05</option>'
                '<option value="petfold">06</option>'
                '<option value="knolling">07</option>'
                '<option value="back_cd">08</option>'
                '<option value="fan_orbit">09</option>'
                "</select>\n"
            )
        lines[s_i : e_i + 1] = [replacement] if replacement else []
        removed_summary.append((elem_id, e_i - s_i + 1, chunk_bytes))

    print(
        f"Dev UI stripped safely: {len(removed_summary)} blocks, "
        f"-{total_removed_bytes / 1024:.1f} KB HTML"
    )
    return "".join(lines), removed_summary


def apply_safe_dom_guards(html):
    """針對已被移除之工程介面，為母版 JS 中無 null-check 的存取加上精準防呆，避免任何執行期例外。"""
    guards = [
        # 1. selectComponent: #inspectBadge / #inspectTitle / #inspectPage / #inspectDims / #inspectDesc
        (
            "document.getElementById('inspectBadge').style.backgroundColor = info.color;",
            "const _ib = document.getElementById('inspectBadge'); if (_ib) _ib.style.backgroundColor = info.color;",
        ),
        (
            "document.getElementById('inspectTitle').textContent = info.name;",
            "const _it = document.getElementById('inspectTitle'); if (_it) _it.textContent = info.name;",
        ),
        (
            "document.getElementById('inspectPage').textContent = info.page;",
            "const _ip = document.getElementById('inspectPage'); if (_ip) _ip.textContent = info.page;",
        ),
        (
            "document.getElementById('inspectDims').textContent = info.dims;",
            "const _id = document.getElementById('inspectDims'); if (_id) _id.textContent = info.dims;",
        ),
        (
            "document.getElementById('inspectDesc').textContent = info.desc;",
            "const _ic = document.getElementById('inspectDesc'); if (_ic) _ic.textContent = info.desc;",
        ),
        # 2. syncSlidersValuesOnly: sliderPull/Unfold/Explode/LyricsFan & val*
        ("sliderPull.value = Math.round(state.pull);", "if (sliderPull) sliderPull.value = Math.round(state.pull);"),
        ("sliderUnfold.value = Math.round(state.unfold);", "if (sliderUnfold) sliderUnfold.value = Math.round(state.unfold);"),
        ("sliderExplode.value = Math.round(state.explode);", "if (sliderExplode) sliderExplode.value = Math.round(state.explode);"),
        ("sliderLyricsFan.value = Math.round(state.lyricsFan);", "if (sliderLyricsFan) sliderLyricsFan.value = Math.round(state.lyricsFan);"),
        (
            "document.getElementById('valPull').textContent = (state.pull > 0 ? '+' : '') + Math.round(state.pull) + '%';",
            "const _vp = document.getElementById('valPull'); if (_vp) _vp.textContent = (state.pull > 0 ? '+' : '') + Math.round(state.pull) + '%';",
        ),
        (
            "document.getElementById('valUnfold').textContent = Math.round(state.unfold) + '%';",
            "const _vu = document.getElementById('valUnfold'); if (_vu) _vu.textContent = Math.round(state.unfold) + '%';",
        ),
        (
            "document.getElementById('valExplode').textContent = Math.round(state.explode) + '%';",
            "const _ve = document.getElementById('valExplode'); if (_ve) _ve.textContent = Math.round(state.explode) + '%';",
        ),
        (
            "document.getElementById('valLyricsFan').textContent = Math.round(state.lyricsFan) + '%';",
            "const _vf = document.getElementById('valLyricsFan'); if (_vf) _vf.textContent = Math.round(state.lyricsFan) + '%';",
        ),
        ("sliderMasterElem.value = Math.round(masterPct);", "if (sliderMasterElem) sliderMasterElem.value = Math.round(masterPct);"),
        # 3. 工程滑桿與按鈕監聽器防呆
        ("sliderPull.addEventListener(", "if (sliderPull) sliderPull.addEventListener("),
        ("sliderUnfold.addEventListener(", "if (sliderUnfold) sliderUnfold.addEventListener("),
        ("sliderExplode.addEventListener(", "if (sliderExplode) sliderExplode.addEventListener("),
        ("sliderLyricsFan.addEventListener(", "if (sliderLyricsFan) sliderLyricsFan.addEventListener("),
        ("btnLyricsSideBack.addEventListener(", "if (btnLyricsSideBack) btnLyricsSideBack.addEventListener("),
        ("sliderLentAngle.value = Math.round(state.lenticularManualPhase * 100);", "if (sliderLentAngle) sliderLentAngle.value = Math.round(state.lenticularManualPhase * 100);"),
        ("sliderLentAngle.addEventListener(", "if (sliderLentAngle) sliderLentAngle.addEventListener("),
        ("valLentAngle.textContent = '自動隨視角';", "if (valLentAngle) valLentAngle.textContent = '自動隨視角';"),
        ("valLentAngle.textContent = names[idx];", "if (valLentAngle) valLentAngle.textContent = names[idx];"),
        ("valLentAngle.textContent = v + '% 折射角';", "if (valLentAngle) valLentAngle.textContent = v + '% 折射角';"),
        ("valLentAngle.textContent = Math.round(state.lenticularManualPhase * 100) + '% 折射角';", "if (valLentAngle) valLentAngle.textContent = Math.round(state.lenticularManualPhase * 100) + '% 折射角';"),
        ("btnLentAuto.classList.toggle('border-amber-400', state.lenticularAuto);", "if (btnLentAuto) btnLentAuto.classList.toggle('border-amber-400', state.lenticularAuto);"),
        ("btnLentAuto.classList.toggle('bg-amber-500/20', state.lenticularAuto);", "if (btnLentAuto) btnLentAuto.classList.toggle('bg-amber-500/20', state.lenticularAuto);"),
        ("btnLentAuto.classList.toggle('border-slate-700', !state.lenticularAuto);", "if (btnLentAuto) btnLentAuto.classList.toggle('border-slate-700', !state.lenticularAuto);"),
        ("btnLentAuto.addEventListener(", "if (btnLentAuto) btnLentAuto.addEventListener("),
        ("document.getElementById('btnResetAll').addEventListener(", "const _bReset = document.getElementById('btnResetAll'); if (_bReset) _bReset.addEventListener("),
        ("document.getElementById('selectLenticularMode').addEventListener(", "const _sLM = document.getElementById('selectLenticularMode'); if (_sLM) _sLM.addEventListener("),
        ("document.getElementById('selectLentAxis').addEventListener(", "const _sLA = document.getElementById('selectLentAxis'); if (_sLA) _sLA.addEventListener("),
        ("document.getElementById('selectPetOrientation').addEventListener(", "const _sPO = document.getElementById('selectPetOrientation'); if (_sPO) _sPO.addEventListener("),
        ("document.getElementById('btnShowAllLayers').addEventListener(", "const _bSAL = document.getElementById('btnShowAllLayers'); if (_bSAL) _bSAL.addEventListener("),
        ("document.getElementById('btnSpecModal').addEventListener(", "const _bSM = document.getElementById('btnSpecModal'); if (_bSM) _bSM.addEventListener("),
        ("document.getElementById('btnCloseSpecModal').addEventListener(", "const _bCSM = document.getElementById('btnCloseSpecModal'); if (_bCSM) _bCSM.addEventListener("),
        ("document.getElementById('btnAutoRotate').click();", "const _bAR = document.getElementById('btnAutoRotate'); if (_bAR) _bAR.click();"),
        ("btnToggleLabels.classList.toggle('ring-indigo-400', state.showLabels);", "if (btnToggleLabels) btnToggleLabels.classList.toggle('ring-indigo-400', state.showLabels);"),
        ("btnAutoRotate.classList.toggle('text-sky-300', state.autoRotate);", "if (btnAutoRotate) btnAutoRotate.classList.toggle('text-sky-300', state.autoRotate);"),
        ("btnToggleLentHud.classList.toggle('text-amber-300', isHidden);", "if (btnToggleLentHud) btnToggleLentHud.classList.toggle('text-amber-300', isHidden);"),
        ("btnToggleLentHud.classList.toggle('text-slate-400', !isHidden);", "if (btnToggleLentHud) btnToggleLentHud.classList.toggle('text-slate-400', !isHidden);"),
        ("specModal.classList.add('hidden');", "if (specModal) specModal.classList.add('hidden');"),
        ("specModal.addEventListener(", "if (specModal) specModal.addEventListener("),
        ("labels3dContainer.appendChild(badge);", "if (labels3dContainer) labels3dContainer.appendChild(badge);"),
        ("document.getElementById('pet-st-slider-left').value = 60;", "const _psl = document.getElementById('pet-st-slider-left'); if (_psl) _psl.value = 60;"),
        ("document.getElementById('pet-st-slider-right').value = 60;", "const _psr = document.getElementById('pet-st-slider-right'); if (_psr) _psr.value = 60;"),
        ("document.getElementById('pet-st-slider-top').value = 50;", "const _pst = document.getElementById('pet-st-slider-top'); if (_pst) _pst.value = 50;"),
        ("document.getElementById('pet-st-slider-bottom').value = 70;", "const _psb = document.getElementById('pet-st-slider-bottom'); if (_psb) _psb.value = 70;"),
        ("document.getElementById('pet-st-slider-lid').value = 45;", "const _psi = document.getElementById('pet-st-slider-lid'); if (_psi) _psi.value = 45;"),
        # 4. 純工程 DOM 渲染函式直接早退（避免無用 DOM 操作與空指標）
        ("function renderLayerList() {\n", "function renderLayerList() {\n        if (!document.getElementById('layerList')) return;\n"),
        ("function renderLayerModalList() {\n", "function renderLayerModalList() {\n        if (!document.getElementById('layerModalList')) return;\n"),
        ("function update3DLabels() {\n", "function update3DLabels() {\n        if (!document.getElementById('labels3dContainer')) return;\n"),
        ("function updateLenticularIndicator(", "function updateLenticularIndicator("),
        ("function updateLyricDockUI() {\n", "function updateLyricDockUI() {\n        if (!document.getElementById('lyricDockModal')) return;\n"),
    ]

    # 處理 4 處重複的 selectPetOrientation.value = 'horizontal'
    sel_po_old = "document.getElementById('selectPetOrientation').value = 'horizontal';"
    assert html.count(sel_po_old) == 4, f"預期 selectPetOrientation.value 出現 4 次，實際 {html.count(sel_po_old)}"
    html = html.replace(
        sel_po_old,
        "const _selPO = document.getElementById('selectPetOrientation'); if (_selPO) _selPO.value = 'horizontal';",
    )

    for old_s, new_s in guards:
        if old_s == new_s:
            continue
        cnt = html.count(old_s)
        assert cnt >= 1, f"找不到 DOM 安全防呆錨點: {old_s}"
        html = html.replace(old_s, new_s)

    # renderLayerList 函式本體在 studio.html 中有多個空行，改精準匹配第一行內容
    ll_anchor = "const listEl = document.getElementById('layerList');"
    assert html.count(ll_anchor) == 1
    html = html.replace(ll_anchor, "const listEl = document.getElementById('layerList');\n        if (!listEl) return;", 1)

    return html




def build_inline_gate_logo_svg():
    """Play-only Bézier tracing of the hue signature. Share the contour across all layers."""
    return """
      <svg id="rgbGateLogo" class="hue-gate-logo" xmlns="http://www.w3.org/2000/svg"
           viewBox="43 97 1135 454.45" preserveAspectRatio="xMidYMid meet" role="img" aria-label="hue">
        <defs>
          <linearGradient id="hueGlass" x2="94%" y2="31%">
            <stop stop-color="#898989"/><stop offset=".24" stop-color="#c4c4c4"/>
            <stop offset=".36" stop-color="#969696"/><stop offset=".49" stop-color="#cdcdcd"/>
            <stop offset=".62" stop-color="#929292"/><stop offset=".8" stop-color="#c2c2c2"/>
            <stop offset="1" stop-color="#959595"/>
          </linearGradient>
          <path id="hueSignature" fill-rule="evenodd" d="
            M49 534 C112 522 213 401 306 327 C353 289 406 246 453 218
            C462 213 466 220 459 227 C380 306 295 421 263 487
            C281 470 298 454 310 447 C318 442 323 447 319 454
            C313 465 298 486 311 480 C348 464 440 399 455 396
            C463 394 463 401 459 409 C451 425 456 426 467 419
            C488 406 509 384 516 383 C523 382 522 388 519 396
            C517 400 517 401 523 398 C568 379 618 354 657 334
            C661 316 679 304 693 311 C706 318 686 333 664 340
            C660 367 667 367 690 355 C812 292 1060 156 1152 106
            Q1165 100 1174 100 Q1168 106 1154 112
            C1035 177 817 298 689 363 C662 377 652 372 656 343
            C608 367 566 389 522 407 C511 411 504 408 509 396
            C494 410 470 435 452 435 C441 435 442 422 448 409
            C412 429 338 484 307 492 C287 497 288 482 303 461
            C282 477 263 501 254 510 C247 517 242 511 246 501
            C274 433 365 315 436 238 C392 267 350 301 310 335
            C208 419 111 534 52 546 Q42 547 49 534 Z
            M666 331 C673 317 686 315 689 318 Q692 322 666 331 Z"/>
        </defs>
        <use class="hue-glass" href="#hueSignature" fill="url(#hueGlass)"/>
        <g class="hue-logo-ch hue-logo-b"><use href="#hueSignature" y="5"/></g>
        <g class="hue-logo-ch hue-logo-g"><use href="#hueSignature"/></g>
        <g class="hue-logo-ch hue-logo-r"><use href="#hueSignature" y="-5"/></g>
      </svg>
    """


def build_head_css():
    """回傳注入至 </head> 前的精簡專輯互動版 CSS、首頁控制鈕、手機直向構圖與 RGB 密碼門樣式。"""
    return """
  <style id="huePlayEditionStyles">
    /* 1. 確保所有非 Play 工程覆蓋與顆粒層不顯示 */
    #topHeader,
    #viewportQuickToggles,
    #mainSidebar,
    #partInspector,
    #lenticularAngleIndicator,
    #gestureHint,
    #camDropdownMenu,
    #rgbLightDropdownMenu,
    #labels3dContainer,
    #tourBanner,
    #btnExpandSidebar,
    #lyricDockModal,
    #layerModal,
    #specModal,
    #freeDragHudPill,
    #musicEditorialGrain,
    html body.music-mode #musicEditorialGrain {
      display: none !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    html, body, #canvasContainer {
      overscroll-behavior: none;
      -webkit-tap-highlight-color: transparent;
      width: 100%; height: 100%; height: 100vh; height: 100dvh;
      background: #ffffff !important;
      background-color: #ffffff !important;
    }
    html[data-rgb-lightbox], html[data-rgb-lightbox] body {
      background-color: var(--hue-lightbox-background) !important;
    }

    /* 解鎖前首幀直接隱藏密碼門以外的所有主畫面與 3D 容器（保留 layout 尺寸供延後 WebGL 初始化） */
    body.gate-locked > :not(#hueRgbGate),
    body.gate-locked #canvasContainer {
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    /* 停用所有懸浮提示文字 (data-tooltip) */
    [data-tooltip]::before,
    [data-tooltip]:hover::before,
    [data-tooltip]::after,
    [data-tooltip]:hover::after {
      content: none !important;
      display: none !important;
      opacity: 0 !important;
    }

    /* 1.5 3D 專輯首頁底部統一列 */
    body {
      --hue-shelf-center: calc(119px + env(safe-area-inset-bottom));
      --hue-shelf-handle-center: calc(102px + env(safe-area-inset-bottom));
      --hue-shelf-height: 54px;
      --hue-shelf-handle-height: 20px;
      --hue-shelf-line-height: 3.5px;
      --hue-shelf-button-inset: 2px;
      --hue-shelf-button-motion: 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      --hue-shelf-handle-motion: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
      --hue-shelf-panel-motion: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease;
      --hue-shelf-handle-fold: translateY(10px) scale(0.86);
      --hue-shelf-panel-fold: translateY(16px) scale(0.92);
      --hue-player-bottom: 14px;
    }
    @supports (bottom: max(14px, 0px)) {
      body { --hue-player-bottom: max(14px, env(safe-area-inset-bottom)); }
    }
    body.is-smart-tv * { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
    body.is-smart-tv button:focus { outline: 2px solid #0f172a; outline-offset: 2px; }
    body.is-smart-tv #canvasContainer { pointer-events: none !important; }
    body.is-smart-tv #btnTopShelfToggle,
    body.is-smart-tv #btnBottomShelfToggle,
    body.is-smart-tv #playBottomControls,
    body.is-smart-tv #btnEnterMusicPlayer,
    body.is-smart-tv #musicTopRightControls { display: none !important; }
    body.is-smart-tv #musicModeBottomBar button { background: transparent; border: 0; }
    body.is-smart-tv #btnPlayerPlayPause { background: #0f172a !important; color: #ffffff !important; }
    body.is-smart-tv #playerTrackListDrawer { background: rgba(255,255,255,0.96) !important; border: 1px solid rgba(15,23,42,0.12) !important; }
    body.is-smart-tv #playerTrackListDrawer button { background: transparent !important; border: 0 !important; }
    body.is-smart-tv #btnPlayerToggleTracks { background: rgba(255,255,255,0.92) !important; border: 1px solid rgba(15,23,42,0.1) !important; }
    #musicModeBottomBar { width: 540px; max-width: 90vw; }
    body.is-smart-tv #musicModeBottomBar { width: 540px; max-width: 64vw; transform: translateX(-50%) scale(1.4); transform-origin: bottom center; bottom: 22px; }
    main { height: calc(100vh - 48px); height: calc(100dvh - 48px); }
    @media (min-width: 640px) { main { height: calc(100vh - 56px); height: calc(100dvh - 56px); } }
    @supports not (inset: 0) {
      .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
      #musicModeBottomBar > div > * + * { margin-left: 8px; }
      #musicTopRightControls > * + * { margin-left: 8px; }
      #btnTopShelfToggle > * + * { margin-left: 5px; }
      #btnBottomShelfToggle > * + * { margin-left: 6px; }
      #rgbMemoryActions > * + * { margin-left: 14px; }
      .rgb-slots-wrap > .rgb-slot + .rgb-slot { margin-left: 28px; }
    }
    #btnBottomShelfToggle {
      position: fixed;
      bottom: calc(var(--hue-shelf-handle-center) - var(--hue-shelf-handle-height) / 2);
      left: 50%;
      transform: translateX(-50%);
      z-index: 54;
      height: var(--hue-shelf-handle-height);
      width:56px;
      padding: 0;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: #fff;
      border: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.14);
      cursor: pointer;
      transition: var(--hue-shelf-handle-motion), background-color 0.2s ease;
    }
    #btnBottomShelfToggle::after {
      content: "";
      position: absolute;
      top: 50%;left:50%;width:60px;height:44px;transform:translate(-50%,-50%);
    }
    html body:not(.bottom-bar-open) #btnBottomShelfToggle:hover {
      transform: translateX(-50%) !important;
    }
    #btnBottomShelfToggle:active {
      transform: translateX(-50%) scale(0.94);
    }
    #btnBottomShelfToggle .shelf-bar-pill {
      width: 26px;
      height: var(--hue-shelf-line-height);
      border-radius: 9999px;
      background: #9a9ea6;
      display: block;
    }
    #btnBottomShelfToggle.show-angle {
      width:28px;height:28px;bottom:calc(var(--hue-shelf-handle-center) - 14px);
      background:linear-gradient(155deg,rgba(255,255,255,.96),rgba(240,245,251,.75));
      backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
    }
    #btnBottomShelfToggle .angle-icon {
      position:absolute;left:50%;top:50%;margin:0;width:16px;height:16px;
      transform:translate(-50%,-50%);color:#475569;opacity:0;pointer-events:none;
    }
    #btnBottomShelfToggle.show-angle .angle-icon {opacity:1}
    #btnBottomShelfToggle.show-angle .shelf-bar-pill {opacity:0;transform:scaleX(.3)}
    @media (prefers-reduced-motion:no-preference) {
      #btnBottomShelfToggle {
        --morph:.24s cubic-bezier(.22,1,.36,1);
        transition:var(--hue-shelf-handle-motion),width var(--morph),height var(--morph),bottom var(--morph);
      }
      #btnBottomShelfToggle .angle-icon {transition:opacity .12s ease}
      #btnBottomShelfToggle.show-angle .angle-icon {animation:hueAngleIn .2s ease-out both}
      @keyframes hueAngleIn {
        from {opacity:0;transform:translate(-50%,-50%) scale(.7)}
        to {opacity:1;transform:translate(-50%,-50%) scale(1)}
      }
    }
    body.bottom-bar-open #btnBottomShelfToggle {
      opacity: 0;
      pointer-events: none;
      transform: translateX(-50%) var(--hue-shelf-handle-fold);
    }
    body.music-mode #btnBottomShelfToggle,
    body.rgb-lightbox-open #btnBottomShelfToggle {
      display: none !important;
    }

    #playBottomControls {
      position: fixed;
      bottom: calc(var(--hue-shelf-center) - var(--hue-shelf-height) / 2);
      left: 50%;
      transform: translateX(-50%) var(--hue-shelf-panel-fold);
      z-index: 55;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      opacity: 0;
      pointer-events: none;
      transition: var(--hue-shelf-panel-motion);
    }
    body.bottom-bar-open #playBottomControls {
      transform: translateX(-50%) translateY(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }
    body.music-mode #playBottomControls {
      display: none !important;
    }

    html body #playBottomControls #floatingDock {
      position: static !important;
      left: auto !important;
      bottom: auto !important;
      transform: none !important;
      margin: 0 !important;
    }
    html body #playBottomControls #floatingDock .mode-btn {
      border: 1px solid transparent;
      transform: none !important;
      transition: all var(--hue-shelf-button-motion);
    }
    html body #playBottomControls #floatingDock .mode-btn:hover,
    html body #playBottomControls #floatingDock .mode-btn:hover:not(.active),
    html body #playBottomControls #floatingDock .mode-btn:focus,
    html body #playBottomControls #floatingDock .mode-btn:active {
      transform: none !important;
    }
    #floatingDock > .w-px,
    #btnFreeDragMode,
    #btnResetFreeDrag {
      display: none !important;
    }

    html body #btnMobileDockToggle,
    html body #playBottomControls #btnMobileDockToggle {
      display: none !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    @media (min-width: 768px) {
      #playBottomControls #floatingDock {
        display: flex !important;
      }
    }
    @media (max-width: 767px) {
      #playBottomControls {
        display: none !important;
      }
      #playBottomControls #floatingDock {
        display: none !important;
      }
    }

    .hue-progress-side {position:relative;flex:0 0 36px;height:0;z-index:3}
    .hue-progress-side.is-left {margin-right:-6px}
    .hue-progress-side.is-right {margin-left:-6px}
    .hue-progress-button {position:absolute;top:-22px;z-index:2;display:grid;place-items:center;
      width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#64748b;cursor:pointer}
    .is-left .hue-progress-button {left:-4px}
    .is-right .hue-progress-button {right:-4px}
    .hue-progress-button svg {width:16px;height:16px;display:block;pointer-events:none}
    .hue-progress-button:focus-visible {outline:2px solid #475569;outline-offset:1px}
    @media (hover:hover) {.hue-progress-button:hover {color:#0f172a}}
    .hue-progress-glass {position:absolute;bottom:-14px;width:28px;height:28px;overflow:hidden;border-radius:999px;
      border:1px solid #ffffffb8;background:linear-gradient(155deg,#f8fbffe0,#c3cddaae 70%,#edf3f9bc);
      -webkit-backdrop-filter:blur(16px) saturate(1.12);backdrop-filter:blur(16px) saturate(1.12);
      box-shadow:inset 1px 1px 2px #ffffffad,0 6px 19px -6px #0f172a50;pointer-events:none}
    .is-left .hue-progress-glass {left:4px}
    .is-right .hue-progress-glass {right:4px}
    body.music-mode #btnEnterMusicPlayer, body:not(.music-mode) #btnBackToAlbumHome {display:none !important}
    #playHomePlayingDot {
      position: absolute;
      top: 9px;
      right: 9px;
      width: 4px;
      height: 4px;
      border-radius: 9999px;
      background: #f43f5e;
      box-shadow: 0 0 8px rgba(244, 63, 94, 0.78);
      animation: hueHomeDotPulse 1.4s ease-in-out infinite;
    }

    body:not(.rgb-lightbox-open) #musicModeBottomBar {
      display: flex !important;
      bottom: var(--hue-player-bottom);
      z-index: 52;
    }
    #playerLyricsScroll.crown-rest .ig-lyric-line {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    body:not(.music-mode):not(.rgb-lightbox-open) #musicModeLyricsFloat {
      display: flex !important;
      top: 28px;
      top: max(28px, env(safe-area-inset-top));
      left: 32px;
      width: auto;
      height: auto;
      pointer-events: none !important;
      z-index: 62;
    }
    body:not(.music-mode) #musicModeLyricsFloat > div.relative.z-10 {
      pointer-events: auto !important;
      margin-bottom: 0 !important;
    }
    body:not(.music-mode):not(.hue-captions-set) #playerLyricsScroll,
    body:not(.music-mode) #playerLyricsWatermark {
      display: none !important;
    }
    #btnPlayerToggleTracks,
    #btnPlayerToggleTracks:hover,
    #btnPlayerToggleTracks:active,
    #btnPlayerToggleTracks:focus,
    #btnPlayerToggleTracks:focus-visible {
      background: transparent !important;
      background-color: transparent !important;
    }
    @keyframes hueHomeDotPulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.32); opacity: 0.68; }
    }

    /* 1.8 上方透明 PET 光學濾鏡按鈕列與滿版純色燈箱 */
    #btnTopShelfToggle {
      position: fixed;
      top: 10px;
      top: max(10px, env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      z-index: 109;
      height: 20px;
      padding: 0 11px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: #fff;
      border: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.14);
      cursor: pointer;
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, background-color 0.2s ease;
    }
    #btnTopShelfToggle::after {
      content: "";
      position: absolute;
      top: -10px; right: -14px; bottom: -10px; left: -14px;
    }
    html body:not(.top-bar-open) #btnTopShelfToggle:hover {
      transform: translateX(-50%) !important;
    }
    #btnTopShelfToggle:active {
      transform: translateX(-50%) scale(0.94);
    }
    #btnTopShelfToggle .shelf-dot {
      width: 6px;
      height: 6px;
      border-radius: 9999px;
      display: block;
    }
    #btnTopShelfToggle .shelf-dot-r { background: #e82232; }
    #btnTopShelfToggle .shelf-dot-g { background: #26c367; }
    #btnTopShelfToggle .shelf-dot-b { background: #467aec; }
    #btnTopShelfToggle .rgb-discover-ring,
    #btnTopShelfToggle .rgb-discover-hand {
      position: absolute; pointer-events: none; opacity: 0;
      transition: opacity 0.25s ease;
    }
    #btnTopShelfToggle .rgb-discover-ring {
      top: -5px; right: -5px; bottom: -5px; left: -5px; border-radius: inherit;
      box-shadow: -5px 0 10px rgba(228,0,18,0.18), 0 4px 10px rgba(0,184,76,0.16), 5px 0 10px rgba(37,99,235,0.18);
    }
    #btnTopShelfToggle .rgb-discover-hand {
      width: 24px; height: 30px; top: 29px; left: 50%;
      margin-left: -12px; color: rgba(71,85,105,0.64);
    }
    #btnTopShelfToggle.rgb-discover-visible .rgb-discover-hand { opacity: 1; animation: hueRgbDiscoverTap 2s ease-in-out 3; }
    #btnTopShelfToggle.rgb-discover-visible .rgb-discover-ring { opacity: 0.65; animation: hueRgbDiscoverRing 2s ease-in-out 3; }
    @keyframes hueRgbDiscoverTap { 0%,100% { transform: translateY(3px); } 45%,60% { transform: translateY(-3px); } }
    @keyframes hueRgbDiscoverRing { 0%,100% { opacity: 0.25; } 45%,60% { opacity: 0.9; } }
    body.gate-locked #btnTopShelfToggle .rgb-discover-hand,
    body.gate-locked #btnTopShelfToggle .rgb-discover-ring,
    body.top-bar-open #btnTopShelfToggle .rgb-discover-hand,
    body.top-bar-open #btnTopShelfToggle .rgb-discover-ring { display: none; }
    @media (prefers-reduced-motion: reduce) {
      #btnTopShelfToggle .rgb-discover-hand, #btnTopShelfToggle .rgb-discover-ring { animation: none !important; transition: none; }
    }
    body.top-bar-open #btnTopShelfToggle {
      opacity: 0;
      pointer-events: none;
      transform: translateX(-50%) translateY(-10px) scale(0.86);
    }
    body.rgb-lightbox-open #btnTopShelfToggle {
      display: none !important;
    }

    #rgbLightboxBar {
      position: fixed;
      top: max(16px, env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%) translateY(calc(-100% - 26px)) scale(0.92);
      z-index: 110;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 6px 10px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: blur(22px) saturate(1.4);
      -webkit-backdrop-filter: blur(22px) saturate(1.4);
      border: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 10px 28px -10px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 -1px 0 rgba(15, 23, 42, 0.04);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease, background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    }
    body.top-bar-open #rgbLightboxBar {
      transform: translateX(-50%) translateY(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }
    body.rgb-lightbox-open #rgbLightboxBar {
      display: none !important;
    }
    .rgb-lb-dot {
      position: relative;
      width: 28px;
      height: 28px;
      padding: 0;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.55);
      cursor: pointer;
      flex-shrink: 0;
      overflow: hidden;
      transition: transform .28s cubic-bezier(.22,1.45,.4,1), box-shadow .18s ease, border-color .18s ease, opacity .18s ease;
    }
    .rgb-lb-dot::before {
      content: "";
      position: absolute;
      top: 2px;
      left: 4px;
      width: 14px;
      height: 7px;
      border-radius: 9999px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0));
      transform: rotate(-18deg);
      pointer-events: none;
    }
    .rgb-lb-dot::after {
      content: "";
      position: absolute;
      right: 4px;
      bottom: 3px;
      width: 6px;
      height: 3px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.42);
      filter: blur(0.6px);
      transform: rotate(-18deg);
      pointer-events: none;
    }
    .rgb-lb-dot:hover { transform: translateY(-1.5px) scale(1.08); }
    .rgb-lb-dot:active { transform: scale(.92); transition-duration:.09s; }
    .rgb-lb-dot[data-rgb="r"] {
      background: radial-gradient(circle at 34% 28%, rgba(255, 196, 200, 0.88) 0%, rgba(240, 20, 42, 0.72) 48%, rgba(190, 0, 18, 0.86) 100%);
      box-shadow: 0 6px 14px -3px rgba(228, 0, 18, 0.42), inset 0 1px 2px rgba(255, 255, 255, 0.68);
    }
    .rgb-lb-dot[data-rgb="g"] {
      background: radial-gradient(circle at 34% 28%, rgba(196, 255, 222, 0.88) 0%, rgba(0, 186, 84, 0.72) 48%, rgba(0, 128, 58, 0.86) 100%);
      box-shadow: 0 6px 14px -3px rgba(0, 168, 76, 0.40), inset 0 1px 2px rgba(255, 255, 255, 0.68);
    }
    .rgb-lb-dot[data-rgb="b"] {
      background: radial-gradient(circle at 34% 28%, rgba(204, 224, 255, 0.90) 0%, rgba(37, 99, 235, 0.74) 48%, rgba(24, 48, 178, 0.88) 100%);
      box-shadow: 0 6px 14px -3px rgba(37, 99, 235, 0.44), inset 0 1px 2px rgba(255, 255, 255, 0.68);
    }
    body.rgb-lightbox-open .rgb-lb-dot:not(.is-active) {
      opacity: 0.76;
      transform: scale(0.94);
    }
    body.rgb-lightbox-open .rgb-lb-dot:not(.is-active):hover {
      opacity: 1;
      transform: translateY(-1px) scale(1.04);
    }
    .rgb-lb-dot.is-active {
      transform: translateY(-1px) scale(1.12);
      border-color: rgba(255, 255, 255, 0.96);
      box-shadow: 0 0 0 2.5px rgba(255, 255, 255, 0.92), 0 6px 18px rgba(0, 0, 0, 0.26), inset 0 1.5px 3px rgba(255, 255, 255, 0.85);
    }

    #rgbLightboxOverlay {
      position: fixed;
      top: 0; right: 0; bottom: 0; left: 0;
      z-index: 200;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      cursor: pointer;
      transition: opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0.32s;
    }
    #rgbLightboxOverlay.ios-lightbox,
    .ios-lightbox .rgb-lb-switch-dot,
    .ios-lightbox #rgbLightboxHint {
      position: absolute;
    }
    html.ios-lightbox-open::before,
    html.ios-lightbox-open::after {
      content: "";
      position: fixed;
      z-index: 210;
      left: 0;
      right: 0;
      background: #e2e5ea;
      pointer-events: none;
    }
    html.ios-lightbox-open::before { top: 0; height: env(safe-area-inset-top); }
    html.ios-lightbox-open::after { bottom: 0; height: env(safe-area-inset-bottom); }
    body.rgb-lightbox-open #rgbLightboxOverlay {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition: opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0s;
    }
    html body.rgb-lightbox-open #btnTopShelfToggle,
    html body.rgb-lightbox-open #rgbLightboxBar,
    html body.rgb-lightbox-open #btnBottomShelfToggle,
    html body.rgb-lightbox-open #playBottomControls,
    html body.rgb-lightbox-open #btnEnterMusicPlayer,
    html body.rgb-lightbox-open #musicTopRightControls,
    html body.music-mode.rgb-lightbox-open #musicTopRightControls,
    html body.rgb-lightbox-open #musicModeBottomBar,
    html body.music-mode.rgb-lightbox-open #musicModeBottomBar,
    html body.rgb-lightbox-open #musicModeLyricsFloat,
    html body.music-mode.rgb-lightbox-open #musicModeLyricsFloat,
    html body.rgb-lightbox-open #btnUnlockAudioPill {
      display: none !important;
    }

    /* 2.0 動態歌詞防單字斷行 ＋ 全螢幕燈箱切換圓點 ＋ 手機封面傾斜提示圖示 */
    .ig-lyric-line { text-wrap: balance; }
    .ig-lyric-line .lyric-clause { display: inline-block; max-width: 100%; vertical-align: baseline; }
    .ig-lyric-line .lyric-tail { display: inline-block; white-space: nowrap; }

    .rgb-lb-switch-dot {
      position: fixed;
      z-index: 205;
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      border: 2px solid #fff;
      box-shadow: 0 2px 7px rgba(15, 23, 42, 0.15);
      padding: 0;
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transition: transform .28s cubic-bezier(.22,1.45,.4,1);
    }
    .rgb-lb-switch-dot::after { content: ""; position: absolute; inset: -14px; }
    body.rgb-lightbox-open .rgb-lb-switch-dot[data-rgb="r"],
    body.rgb-lightbox-open .rgb-lb-switch-dot[data-rgb="g"],
    body.rgb-lightbox-open .rgb-lb-switch-dot[data-rgb="b"] {
      opacity: 1;
      pointer-events: auto;
    }
    .rgb-lb-switch-dot[data-rgb="r"] { background: #ff0000; }
    .rgb-lb-switch-dot[data-rgb="g"] { background: #00ff00; }
    .rgb-lb-switch-dot[data-rgb="b"] { background: #0000ff; }
    .rgb-lb-switch-dot.is-slot-a { left: 28px; top: 50%; transform: translateY(-50%); }
    .rgb-lb-switch-dot.is-slot-b { right: 28px; top: 50%; transform: translateY(-50%); }
    .rgb-lb-switch-dot:active { transform: translateY(-50%) scale(.92); transition-duration:.09s; }

    #rgbLightboxHint {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%) scale(.98);
      z-index: 204;
      pointer-events: none;
      opacity: 0;
      color: rgba(255, 255, 255, 0.94);
      filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.14));
      transition: opacity .48s ease-in-out, transform .48s ease-out;
    }
    #rgbLightboxOverlay[data-color="g"] #rgbLightboxHint {
      color: rgba(15, 23, 42, 0.82);
      filter: drop-shadow(0 4px 14px rgba(255, 255, 255, 0.28));
    }
    body.rgb-lightbox-open #rgbLightboxHint.is-visible {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
    #rgbLightboxHint svg { width: 112px; height: 96px; display: block; overflow: visible; }
    @media (max-width: 767px) {
      #rgbLightboxHint svg { width: 96px; height: 82px; }
    }
    body.rgb-lightbox-open #rgbLightboxHint .lb-hint-card {
      transform-box: fill-box;
      transform-origin: center;
      animation: hueLbCardAlign 3.1s cubic-bezier(.38,0,.22,1) infinite;
    }
    body.rgb-lightbox-open #rgbLightboxHint .lb-hint-lines { animation: hueLbLyricsReveal 3.1s ease-in-out infinite; }
    body.rgb-lightbox-open #rgbLightboxHint .lb-hint-screen-glow { animation: hueLbScreenGlow 3.1s ease-in-out infinite; }
    body.rgb-lightbox-open #rgbLightboxHint .lb-hint-arrow { animation: hueLbArrowPulse 3.1s ease-in-out infinite; }
    body.rgb-lightbox-open #rgbLightboxHint:not(.is-visible) [class^="lb-hint-"] { animation-play-state: paused; }
    @keyframes hueLbCardAlign {
      0%, 10%, 96%, 100% { transform: translate(25px, -7px) rotate(7deg); }
      38% { transform: translate(-.8px, .4px) rotate(-.5deg); }
      46%, 73% { transform: translate(0, 0) rotate(0deg); }
    }
    @keyframes hueLbLyricsReveal {
      0%, 32% { opacity: 0.22; }
      48%, 73% { opacity: 1; }
      92%, 100% { opacity: 0.22; }
    }
    @keyframes hueLbScreenGlow {
      0%, 32% { opacity: 0.06; }
      48%, 73% { opacity: 0.22; }
      92%, 100% { opacity: 0.06; }
    }
    @keyframes hueLbArrowPulse {
      0%, 16% { opacity: 0.88; transform: translate(0, 0); }
      38%, 78% { opacity: 0.14; transform: translate(-4px, 2px); }
      94%, 100% { opacity: 0.88; transform: translate(0, 0); }
    }
    @media (prefers-reduced-motion: reduce) {
      .rgb-lb-switch-dot,.rgb-lb-dot { transition: none !important; }
      #rgbLightboxHint { transition: opacity .4s ease; transform: translate(-50%,-50%); }
      body.rgb-lightbox-open #rgbLightboxHint .lb-hint-card { animation: hueLbCardAlignReduced 3.1s ease-in-out infinite; }
      body.rgb-lightbox-open #rgbLightboxHint .lb-hint-lines { animation: hueLbLyricsReveal 3.1s ease-in-out infinite; }
      body.rgb-lightbox-open #rgbLightboxHint .lb-hint-screen-glow { animation: hueLbScreenGlow 3.1s ease-in-out infinite; }
      body.rgb-lightbox-open #rgbLightboxHint .lb-hint-arrow { animation: hueLbArrowReduced 3.1s ease-in-out infinite; }
    }
    @keyframes hueLbCardAlignReduced {
      0%, 16%, 92%, 100% { transform: translate(6px, 0); }
      42%, 74% { transform: translate(0, 0); }
    }
    @keyframes hueLbArrowReduced {
      0%, 16%, 94%, 100% { opacity: 0.78; }
      38%, 78% { opacity: 0.28; }
    }

    #mobileCoverTiltHint { display: none; }
    @keyframes huePhoneTiltRock { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
    @keyframes hueTiltArrowPulse { 0%, 100% { opacity: 0.52; } 50% { opacity: 0.95; } }

    /* 2. 音樂播放頁右上角統一控制群組 */
    #musicTopRightControls {
      display: inline-flex;
      position: fixed;
      top: 14px;
      top: max(14px, env(safe-area-inset-top));
      right: 16px;
      z-index: 62;
      align-items: center;
      gap: 8px;
    }
    body.music-mode #musicTopRightControls { display: inline-flex; }

    #mobileViewSwitcher, #btnMusicViewHandle {
      display: none;
      position: absolute;
    }
    body.music-mode #btnMusicViewHandle {
      bottom: calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) - 22px);
      height: 44px;
      left: calc(50% - 28px);
      display: grid;
      place-items: center;
      width: 56px;
      padding: 0;
      border: 0;
      border-radius: 9999px;
      background: transparent;
      cursor: pointer;
      transition: var(--hue-shelf-handle-motion);
    }
    #btnMusicViewHandle .shelf-bar-pill {
      display: grid;
      place-items: center;
      box-sizing: border-box;
      width: 56px;
      height: var(--hue-shelf-handle-height);
      border: 1px solid rgba(15, 23, 42, 0.09);
      border-radius: 9999px;
      background: #fff;
      box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.14);
    }
    #btnMusicViewHandle .shelf-bar-pill::after {
      content: "";
      width: 26px;
      height: var(--hue-shelf-line-height);
      border-radius: 9999px;
      background: #9a9ea6;
    }
    #huePlaybackViewControl,html body #playBottomControls {display:none!important}
    @media (prefers-reduced-motion:no-preference) {
      #btnMusicViewHandle .shelf-bar-pill,#btnBottomShelfToggle .shelf-bar-pill {
        transition:transform .22s cubic-bezier(.2,1.6,.45,1);
      }
      #btnMusicViewHandle:active .shelf-bar-pill,#btnBottomShelfToggle:active .shelf-bar-pill {
        transform:scale(.88);transition-duration:.06s;
      }
    }

    #btnHueFullscreen {
      width: 44px;
      height: 44px;
      padding: 0;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(15, 23, 42, 0.09);
      box-shadow: 0 8px 24px -8px rgba(15, 23, 42, 0.14);
      color: #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
    }
    #btnHueFullscreen svg { width: 16px; height: 16px; display: block; }
    #btnHueFullscreen:hover { background: rgba(255, 255, 255, 0.96); color: #0f172a; transform: translateY(-1px); }
    #btnHueFullscreen:active { transform: scale(0.96); }
    #btnHueFullscreen[hidden] { display: none !important; }
    #btnHueFullscreen .fs-exit, #btnHueFullscreen[aria-pressed="true"] .fs-enter { display: none; }
    #btnHueFullscreen[aria-pressed="true"] .fs-exit { display: block; }
    html body #musicModeLyricsFloat #albumTrackHeader {
      position: fixed !important; top: max(14px, env(safe-area-inset-top)) !important;
      left: 32px !important; display: flex; flex-direction: column; align-items: flex-start;
      gap: 8px; width: max-content; max-width: calc(100vw - 160px); z-index: 62;
    }
    #btnPlayerToggleTracks { min-height: 44px; }
    #playerTrackListDrawer { top: calc(100% + 8px) !important; }
    @media (max-width: 767px) {
      html body #musicModeLyricsFloat #albumTrackHeader {
        top: calc(max(10px, env(safe-area-inset-top)) + 28px) !important;
        left: 14px !important; max-width: calc(100vw - 132px);
      }
    }

    #btnUnlockAudioPill {
      display: none;
      position: fixed;
      bottom: calc(130px + env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      z-index: 65;
      padding: 7px 14px;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.88);
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.04em;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.16);
      animation: huePillPulse 1.8s ease-in-out infinite;
    }
    @keyframes huePillPulse {
      0%, 100% { transform: translateX(-50%) scale(1); }
      50% { transform: translateX(-50%) scale(1.03); }
    }

    @media (max-width: 639px) {
      body { --hue-shelf-button-inset: 4px; }
    }

    /* 3. 手機直向專屬排版 */
    @media (max-width: 767px) {
      #musicTopRightControls { top: calc(max(10px, env(safe-area-inset-top)) + 28px) !important; }
      body {
        --hue-shelf-center: calc(108px + env(safe-area-inset-bottom));
        --hue-shelf-height: 48px;
      }
      body:not(.music-mode) #musicModeLyricsFloat { top: 0 !important; bottom: auto !important; height: auto !important; }

      #musicModeLyricsFloat {
        position: fixed !important;
        top: auto !important;
        bottom: calc(var(--hue-shelf-center) + var(--hue-shelf-height) / 2 + 12px) !important;
        left: 16px !important;
        right: 16px !important;
        width: auto !important;
        height: clamp(136px, 25vh, 190px) !important;
        pointer-events: none !important;
      }
      #musicModeLyricsFloat > div.relative.z-10 {
        position: fixed !important;
        top: calc(max(10px, env(safe-area-inset-top)) + 28px) !important;
        left: 14px !important;
        margin: 0 !important;
        z-index: 62 !important;
        pointer-events: auto !important;
      }
      #playerTrackListDrawer { width: min(72vw, 250px) !important; max-height: 46vh !important; }
      #playerLyricsWatermark { top: 52% !important; left: 50% !important; width: 148px !important; height: 148px !important; opacity: 0.065 !important; }
      #playerLyricsScroll {
        pointer-events: auto !important;
        padding: clamp(40px, 9vh, 72px) 10px !important;
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, transparent 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, transparent 100%);
      }
      .ig-lyric-line { text-align: center !important; transform-origin: center center !important; font-size: 14.5px !important; padding: 5px 10px !important; }
      .ig-lyric-line.active { font-size: 18.5px !important; transform: none !important; }
      #musicModeBottomBar { width: calc(100vw - 32px) !important; }
      .music-mode #canvas-container::before, .music-mode #canvas-container::after { display: none !important; }
      #btnTopShelfToggle, #btnBottomShelfToggle, #rgbLightboxBar, #floatingDock, #btnMobileDockToggle,
      #mobileViewSwitcher, #musicModeBottomBar,
      #btnPlayerTrackToggle, #btnPlayGateAction, #btnResetRgbCode, #playerTrackListDrawer {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      #musicModeBottomBar, #playerTrackListDrawer, #rgbLightboxBar, #btnMobileDockToggle,
      #mobileCoverTiltHint {
        background: rgba(255, 255, 255, 0.92) !important;
      }
      .rgb-lb-switch-dot { width: 24px; height: 24px; }
      .rgb-lb-switch-dot.is-slot-a { top: max(22px, env(safe-area-inset-top)); left: 50%; right: auto; bottom: auto; transform: translateX(-50%); }
      .rgb-lb-switch-dot.is-slot-b { bottom: max(22px, env(safe-area-inset-bottom)); top: auto; left: 50%; right: auto; transform: translateX(-50%); }
      .rgb-lb-switch-dot:active { transform: translateX(-50%) scale(.92); transition-duration:.09s; }
      #mobileCoverTiltHint {
        position: fixed;
        left: 50%;
        bottom: calc(var(--hue-shelf-handle-center) + 22px);
        transform: translateX(-50%) translateY(6px);
        z-index: 48;
        width: 52px;
        height: 32px;
        padding: 0;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(15, 23, 42, 0.10);
        box-shadow: 0 6px 18px -6px rgba(15, 23, 42, 0.16);
        color: #334155;
        opacity: 0;
        pointer-events: none;
        cursor: pointer;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
      #mobileCoverTiltHint.is-visible { opacity: 1; transform: translateX(-50%) translateY(0); pointer-events: auto; }
      body.gate-locked #mobileCoverTiltHint, body.music-mode #mobileCoverTiltHint,
      body.rgb-lightbox-open #mobileCoverTiltHint, body.bottom-bar-open #mobileCoverTiltHint {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #mobileCoverTiltHint svg { width: 34px; height: 20px; display: block; }
      #mobileCoverTiltHint .tilt-phone-body { transform-box: view-box; transform-origin: 24px 14px; animation: huePhoneTiltRock 2.4s ease-in-out infinite; }
      #mobileCoverTiltHint .tilt-arrow-l, #mobileCoverTiltHint .tilt-arrow-r { animation: hueTiltArrowPulse 2.4s ease-in-out infinite; }
    }

    /* 4. RGB 互動入場密碼門 (#hueRgbGate) */
    #hueRgbGate {
      position: fixed;
      top: 0; right: 0; bottom: 0; left: 0;
      width: 100%; height: 100%;
      z-index: 120;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px; padding: clamp(16px, 3vw, 36px);
      background: #ffffff;
      transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.65s;
      overflow: hidden;
      user-select: none;
    }
    #hueRgbGate.is-unlocked { opacity: 0; transform: scale(1.015); visibility: hidden; pointer-events: none; transition-duration: 0.52s; }
    #hueGateVersion {
      position: absolute;
      left: 0; right: 0; bottom: 14px; bottom: max(14px, env(safe-area-inset-bottom));
      z-index: 1;
      color: #52525b;
      font: 10px/1.4 ui-monospace, monospace;
      letter-spacing: .06em;
      text-align: center;
      pointer-events: none;
    }
    #hueRgbGate.is-keyboard-open #hueGateVersion { display: none; }
    body.gate-revealing #canvasContainer {
      animation: hueHomeReveal .56s cubic-bezier(.22, 1, .36, 1) both;
    }
    body.gate-revealing #musicModeLyricsFloat,
    body.gate-revealing #musicModeBottomBar,
    body.gate-revealing #btnTopShelfToggle,
    body.gate-revealing #musicTopRightControls,
    body.gate-revealing #btnBottomShelfToggle {
      animation: hueHomeUiIn .32s ease-out .14s backwards;
    }
    @keyframes hueHomeReveal {
      from { opacity: 0; transform: var(--hue-home-reveal-transform, translateY(6px) scale(.985)); }
      to { opacity: 1; transform: none; }
    }
    @keyframes hueHomeUiIn { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      body { --hue-home-reveal-transform: none; }
      #hueRgbGate.is-unlocked { transform: none; }
    }
    #hueRgbGate:not(.is-entered) .rgb-gate-card { opacity: 0; transform: translateY(16px) scale(0.985); filter: blur(12px); will-change: opacity, transform, filter; }
    #hueRgbGate:not(.is-entered) .rgb-slots-wrap { opacity: 0; transform: translateY(14px); }
    #hueRgbGate:not(.is-entered) #rgbMemoryActions { opacity: 0; transform: translateY(10px); }
    @media (prefers-reduced-motion: reduce) {
      #hueRgbGate:not(.is-entered) .rgb-gate-card,
      #hueRgbGate:not(.is-entered) .rgb-slots-wrap,
      #hueRgbGate:not(.is-entered) #rgbMemoryActions { transform: none; filter: none; }
    }

    #rgbGateAura { position: absolute; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none; overflow: hidden; }
    #rgbGateAura::before {
      content: "";
      position: absolute;
      top: -16%; right: -16%; bottom: -16%; left: -16%;
      background:
        radial-gradient(ellipse at 50% 49%, #fff 8%, transparent 60%),
        radial-gradient(ellipse 48% 58% at 12% 23%, rgba(152,152,152,.17), transparent 100%),
        radial-gradient(ellipse 57% 51% at 39% 97%, rgba(177,177,177,.14), transparent 100%),
        radial-gradient(ellipse 49% 63% at 90% 54%, rgba(135,135,135,.15), transparent 100%);
      animation: hueGateDrift 5.5s cubic-bezier(.28,.25,.72,.86) 6 alternate both;
    }
    @keyframes hueGateDrift {
      from { transform: translate(-11%, -8%); }
      to { transform: translate(11%, 8%); }
    }
    #hueRgbGate.is-unlocked #rgbGateAura::before { animation-play-state: paused; }
    @media (prefers-reduced-motion: reduce) {
      #rgbGateAura::before { animation: none; }
    }
    .rgb-aura-blob {
      position:absolute;left:50%;top:43%;width:74%;height:68%;
      opacity:0;transition:transform .85s cubic-bezier(.2,.72,.26,1),opacity .52s;
      background:radial-gradient(ellipse closest-side,currentColor,transparent);
    }
    .aura-r {color:#ff4469;transform:translate(-106%,-86%)}
    .aura-g {color:#32e39e;transform:translate(-58%,24%)}
    .aura-b {color:#467fff;transform:translate(10%,-42%)}
    .rgb-aura-blob.is-active {opacity:.34;transform:translate(-50%,-50%)}
    .aura-r.is-active {transform:translate(-76%,-48%)}
    .aura-b.is-active {transform:translate(-24%,-52%)}
    #hueRgbGate.is-remembered .rgb-aura-blob.is-active {opacity:.42}
    #hueRgbGate.is-remembered .aura-r {transform:translate(-98%,-84%) scale(1.55)}
    #hueRgbGate.is-remembered .aura-g {transform:translate(-60%,18%) scale(1.6)}
    #hueRgbGate.is-remembered .aura-b {transform:translate(5%,-42%) scale(1.65)}
    #hueRgbGate.is-fusing .rgb-aura-blob.is-active {transform:translate(-50%,-50%) scale(.55);transition-duration:.38s}
    #rgbGateAura::after {
      content:"";position:absolute;top:0;right:0;bottom:0;left:0;opacity:0;
      background:radial-gradient(ellipse at 50% 44%,#fff 12%,rgba(255,255,255,.85) 46%,transparent 87%);
    }
    .is-fusing #rgbGateAura::after {animation:hueGateWhite .68s ease-out both}
    @keyframes hueGateWhite {from{opacity:0;transform:scale(.42)}to{opacity:1;transform:scale(1.25)}}
    .is-fusing #rgbGateLogo .hue-logo-ch {animation:hueSplit .68s ease-in-out both}
    .hue-logo-r {--split:-3px}
    .hue-logo-b {--split:3px}
    @keyframes hueSplit {
      38% {transform:translateY(var(--split,0px))}
      85%,100% {transform:translateY(0);opacity:.32}
    }
    .rgb-gate-card {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      transition: opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1), transform 1.05s cubic-bezier(0.22, 1, 0.36, 1), filter 0.95s cubic-bezier(0.22, 1, 0.36, 1);
    }

    #rgbGateLogo {
      width: min(94vw, calc(58vh * 2.4975), 1480px);
      height: auto;
      display: block;
      overflow: visible;
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), filter 0.65s ease;
    }
    .hue-glass {opacity:.85;filter:drop-shadow(0 -1px 1px white) drop-shadow(0 1px 2px rgba(0,0,0,.1));transition:opacity .28s}
    #rgbGateLogo.lit-r .hue-glass,#rgbGateLogo.lit-g .hue-glass,#rgbGateLogo.lit-b .hue-glass {opacity:0}
    .hue-logo-ch {fill:transparent;transition:fill .36s,filter .36s}
    #rgbGateLogo.lit-r .hue-logo-r {fill:#e50012}
    #rgbGateLogo.lit-r .hue-logo-r { filter: drop-shadow(0 0 8px rgba(228, 0, 18, 0.28)) drop-shadow(0 0 22px rgba(228, 0, 18, 0.20)); }
    #rgbGateLogo.lit-g .hue-logo-g { fill: rgb(0%, 59.6%, 26.7%); }
    #rgbGateLogo.lit-g .hue-logo-g { filter: drop-shadow(0 0 8px rgba(0, 151, 68, 0.26)) drop-shadow(0 0 22px rgba(0, 151, 68, 0.19)); }
    #rgbGateLogo.lit-b .hue-logo-b { fill: rgb(11.4%, 12.5%, 52.9%); }
    #rgbGateLogo.lit-b .hue-logo-b { filter: drop-shadow(0 0 10px rgba(29, 78, 216, 0.30)) drop-shadow(0 0 24px rgba(37, 99, 235, 0.22)); }
    #rgbGateLogo.lit-r.lit-g.lit-b .hue-logo-ch {filter:none}
    #rgbGateLogo.is-fused {
      transform: scale(1.018);
      filter: drop-shadow(0 0 24px rgba(255, 255, 255, 0.92)) drop-shadow(0 12px 32px rgba(15, 23, 42, 0.10));
    }

    .rgb-slots-wrap {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(24px, 5vw, 44px);
      margin-top: clamp(28px, 5.5vh, 52px);
      padding: 8px 18px 10px;
      cursor: text;
      transition: opacity 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.28s, transform 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.28s;
    }
    #hueRgbGate.is-keyboard-open .rgb-gate-card {
      position: absolute;
      inset-inline: 0;
      top: calc(var(--gate-view-top) + var(--gate-view-height) / 2);
      translate: 0 -50%;
    }
    #hueRgbGate.is-keyboard-open #rgbGateLogo {
      width: min(76vw, 460px, calc(max(0px, var(--gate-view-height) - 108px) * 2.4975));
      flex-shrink: 0;
    }
    #hueRgbGate.is-keyboard-open .rgb-slots-wrap {
      margin-top: clamp(0px, calc((var(--gate-view-height) - 88px) * 0.15), 20px);
      padding-block: 5px;
    }
    #hueRgbGate.is-keyboard-open .rgb-slot { height: clamp(44px, calc(var(--gate-view-height) / 4), 58px); }
    .rgb-slots-wrap.is-error { animation: hueRgbShake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
    .rgb-slots-wrap.is-error .rgb-slot { color: #e11d48; }
    .rgb-slots-wrap.is-error .rgb-slot::after { height: 2.5px; background: rgba(244, 63, 94, 0.85); box-shadow: 0 0 16px rgba(244, 63, 94, 0.38); }
    @keyframes hueRgbShake {
      20% {transform:translateX(-4px)} 42% {transform:translateX(3px)} 68% {transform:translateX(-1px)}
    }
    @keyframes hueSlitCaret {
      0%,100% {opacity:.32;transform:scaleY(.86)}
      50% {opacity:1;transform:scaleY(1)}
    }
    @keyframes hueLineIn {from{transform:scaleX(.28);opacity:.24}to{transform:scaleX(1);opacity:1}}
    .rgb-slot {
      position: relative;
      width: clamp(50px, 11vw, 66px);
      height: clamp(58px, 10vw, 68px);
      padding-bottom: 10px;
      border: none;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif;
      font-size: clamp(26px, 5vw, 34px);
      font-weight: 400;
      letter-spacing: 0.08em;
      line-height: 1;
      color: #0f172a;
      transition: color 0.3s ease, text-shadow 0.35s ease, transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .rgb-slot::after {
      content: "";
      position: absolute;
      left: 4px;
      right: 4px;
      bottom: 0;
      height: 1.5px;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.18);
      box-shadow: none;
      transition: background 0.32s ease, height 0.28s ease, box-shadow 0.35s ease, transform 0.35s ease;
    }
    .rgb-slot.is-current::before {
      content: "";
      position: absolute;
      width: 1.5px;
      height: 22px;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.38);
      bottom: 20px;
      box-shadow:0 0 6px #fff,0 0 9px rgba(100,133,189,.45);animation: hueSlitCaret 1.8s ease-in-out infinite;
    }
    .rgb-slot.is-current::after { height: 2px; background: rgba(15, 23, 42, 0.56); }
    .rgb-slot.is-r {color:#e40012}
    .rgb-slot.is-g {color:#009744}
    .rgb-slot.is-b {color:#1d4ed8}
    .rgb-slot:not(:empty) {font-weight:600;transform:translateY(-3px) scale(1.06)}
    .rgb-slot:not(:empty)::after {height:2px;background:linear-gradient(90deg,transparent,currentColor,transparent);animation:hueLineIn .38s ease-out}
    .rgb-slots-wrap.is-error .rgb-slot:not(:empty)::after {opacity:.5}
    .rgb-slot.is-other { color: #64748b; }
    .rgb-slot.is-other::after { background: rgba(100, 116, 139, 0.42); }
    .rgb-slots-wrap.is-fused .rgb-slot { transform: translateY(-6px) scale(1.09); text-shadow: 0 0 24px rgba(255, 255, 255, 0.9), 0 0 18px currentColor; }
    .rgb-slots-wrap.is-fused .rgb-slot::after {
      height: 2.5px;
      background: linear-gradient(90deg, transparent 0%, rgba(228, 0, 18, 0.78) 22%, rgba(0, 151, 68, 0.82) 50%, rgba(37, 99, 235, 0.82) 78%, transparent 100%);
      box-shadow: 0 0 20px rgba(228, 0, 18, 0.22), 0 0 24px rgba(0, 151, 68, 0.22), 0 0 26px rgba(37, 99, 235, 0.24);
      filter: blur(0.6px);
    }

    #rgbPassInput { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: text; font-size: 16px; caret-color: transparent; z-index: 3; }

    #rgbMemoryActions {
      margin-top: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      transition: opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.42s, transform 0.82s cubic-bezier(0.22, 1, 0.36, 1) 0.42s;
    }
    #rgbMemoryActions.hidden { display: none !important; }
    #rgbMemoryActions button {
      width:44px;height:44px;padding:0;border-radius:50%;border:0;cursor:pointer;
      display:inline-flex;align-items:center;justify-content:center;
      transition:transform .28s cubic-bezier(.22,1.45,.4,1),background-color .18s;
    }
    #rgbMemoryActions svg {width:18px;height:18px;stroke-width:1.6}
    #btnPlayGateAction {color:white;background:#0f172a;box-shadow:0 3px 10px rgba(15,23,42,.16)}
    #btnResetRgbCode {color:#475569;background:rgba(255,255,255,.46)}
    @media(hover:hover) {
      #rgbMemoryActions button:hover {transform:scale(1.05)}
      #btnResetRgbCode:hover {background:rgba(255,255,255,.85)}
    }
    #rgbMemoryActions button:active {transform:scale(.92);transition-duration:.09s}
    @media(prefers-reduced-motion:reduce) {
      #hueRgbGate .rgb-aura-blob,#hueRgbGate .rgb-slot,#rgbMemoryActions button,#rgbGateLogo {transition:none}
      #hueRgbGate .rgb-slot::before,#hueRgbGate .rgb-slot::after,#rgbSlotsWrap.is-error,
      #hueRgbGate .hue-logo-ch,#hueRgbGate #rgbGateAura::after {animation:none!important}
      #rgbMemoryActions button,#rgbGateLogo.is-fused {transform:none!important}
    }
  </style>
"""


def build_gate_html(logo_svg):
    """回傳置於 <body> 最前方的 RGB 入場通行密碼門 HTML 與同步首幀預繪腳本。"""
    return f"""
  <!-- RGB 入場通行密碼門（置於 <body> 最前方，零外部腳本相依即可立即互動） -->
  <div id="hueRgbGate" role="dialog" aria-modal="true" aria-label="hue">
    <div id="rgbGateAura">
      <div class="rgb-aura-blob aura-r"></div>
      <div class="rgb-aura-blob aura-g"></div>
      <div class="rgb-aura-blob aura-b"></div>
    </div>

    <div class="rgb-gate-card">
      {logo_svg}

      <div id="rgbSlotsWrap" class="rgb-slots-wrap">
        <div class="rgb-slot is-current" data-slot="0"></div>
        <div class="rgb-slot" data-slot="1"></div>
        <div class="rgb-slot" data-slot="2"></div>
        <input id="rgbPassInput" type="text" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="RGB" />
      </div>

      <div id="rgbMemoryActions" class="hidden mt-7 flex items-center justify-center gap-3.5">
        <button type="button" id="btnPlayGateAction" aria-label="進入專輯">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6"/>
          </svg>
        </button>
        <button type="button" id="btnResetRgbCode" aria-label="重新輸入">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v6h6M4.5 10a8 8 0 1 1 .7 6"/>
          </svg>
        </button>
      </div>
    </div>
    <small id="hueGateVersion">{PLAY_VERSION_SLOT}</small>
  </div>
  <script id="hueGatePrepaint">
    (function () {{
      try {{
        if (localStorage.getItem("hue_play_unlocked_v1") === "1") {{
          document.getElementById("hueRgbGate").classList.add("is-remembered");
          const logo = document.getElementById("rgbGateLogo");
          if (logo) logo.classList.add("lit-r", "lit-g", "lit-b");
          const aura = document.getElementById("rgbGateAura");
          if (aura) {{
            const blobs = aura.querySelectorAll(".rgb-aura-blob");
            for (let i = 0; i < blobs.length; i++) blobs[i].classList.add("is-active");
          }}
          const wrap = document.getElementById("rgbSlotsWrap");
          if (wrap) wrap.style.cursor = "pointer";
          const slots = document.querySelectorAll("#rgbSlotsWrap .rgb-slot");
          const chars = ["R", "G", "B"];
          const cls = ["is-r", "is-g", "is-b"];
          for (let i = 0; i < 3 && i < slots.length; i++) {{
            slots[i].textContent = chars[i];
            slots[i].className = "rgb-slot " + cls[i];
          }}
          const inp = document.getElementById("rgbPassInput");
          if (inp) inp.style.pointerEvents = "none";
          const mem = document.getElementById("rgbMemoryActions");
          if (mem) mem.classList.remove("hidden");
        }}
      }} catch (e) {{}}

      const revealGate = function () {{
        const g = document.getElementById("hueRgbGate");
        if (g && !g.classList.contains("is-entered")) {{
          g.classList.add("is-entered");
        }}
      }};
      setTimeout(function () {{
        if (typeof requestAnimationFrame === "function") {{
          requestAnimationFrame(function () {{
            requestAnimationFrame(revealGate);
          }});
        }} else {{
          revealGate();
        }}
      }}, 180);
    }})();
  </script>
"""


def build_controls_html(html):
    """回傳上方 RGB 純色光學燈箱列與滿版層、首頁底部控制列與音樂頁右上角控制群組 HTML。"""
    dock_icons = {}
    for mode in ("back_cd", "unfold"):
        pattern = rf'<button[^>]*\bdata-mode="{mode}"[^>]*>\s*(<svg\b[^>]*>.*?</svg>)\s*</button>'
        matches = re.findall(pattern, html, flags=re.DOTALL)
        assert len(matches) == 1, f"找不到唯一的主頁 {mode} 圖示"
        dock_icons[mode] = matches[0].replace("<svg ", '<svg aria-hidden="true" ', 1)
    controls = """
  <!-- 全螢幕純色 RGB 光學燈箱覆蓋層 -->
  <div id="rgbLightboxOverlay" aria-hidden="true">
    <button type="button" class="rgb-lb-switch-dot is-slot-a" data-rgb="" aria-label="切換背光顏色"></button>
    <div id="rgbLightboxHint" aria-hidden="true">
      <svg viewBox="0 0 112 96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect class="lb-hint-screen-glow" x="17" y="19" width="52" height="58" rx="6" fill="currentColor" stroke="none" opacity="0.08"/>
        <rect x="14" y="16" width="58" height="64" rx="8" opacity="0.88"/>
        <rect x="20" y="21" width="46" height="46" rx="6" stroke-width="1.4" stroke-dasharray="4 3.5" opacity="0.46"/>
        <line x1="36" y1="74" x2="50" y2="74" stroke-width="2" opacity="0.45"/>
        <g class="lb-hint-arrow" opacity="0.85">
          <path d="M90 23 C85 17 77 16 71 20" stroke-width="1.9"/>
          <path d="M74 16 L70 20.5 L75.5 22.5" stroke-width="1.9"/>
        </g>
        <g class="lb-hint-card">
          <rect x="20" y="21" width="46" height="46" rx="6" fill="currentColor" fill-opacity="0.09" stroke-width="2.3"/>
          <g class="lb-hint-lines">
            <line x1="28" y1="36" x2="56" y2="36" stroke-width="2.4"/>
            <line x1="28" y1="44" x2="58" y2="44" stroke-width="2.4"/>
            <line x1="28" y1="52" x2="48" y2="52" stroke-width="2.4"/>
          </g>
        </g>
      </svg>
    </div>
    <button type="button" class="rgb-lb-switch-dot is-slot-b" data-rgb="" aria-label="切換背光顏色"></button>
  </div>

  <!-- 上緣微縮拉把 -->
  <button type="button" id="btnTopShelfToggle" aria-label="展開 RGB 純色背光選項">
    <span class="shelf-dot shelf-dot-r" aria-hidden="true"></span>
    <span class="shelf-dot shelf-dot-g" aria-hidden="true"></span>
    <span class="shelf-dot shelf-dot-b" aria-hidden="true"></span>
    <span class="rgb-discover-ring" aria-hidden="true"></span>
    <svg class="rgb-discover-hand" aria-hidden="true" focusable="false" viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 17V6a2 2 0 0 1 4 0v9l1-2a2 2 0 0 1 3 0l1 2a2 2 0 0 1 3 2v5c0 4-2 6-6 6h-2c-2 0-3-1-4-3l-5-7a2 2 0 0 1 3-2l2 2"/>
      <path d="M9 1h4M4 5l-2-1M18 5l2-1" opacity=".55"/>
    </svg>
  </button>

  <!-- 上方置中三原色純色燈箱切換按鈕列 -->
  <div id="rgbLightboxBar" role="toolbar" aria-label="RGB 純色核對背光">
    <button type="button" class="rgb-lb-dot" data-rgb="r" aria-label="純紅背光"></button>
    <button type="button" class="rgb-lb-dot" data-rgb="g" aria-label="純綠背光"></button>
    <button type="button" class="rgb-lb-dot" data-rgb="b" aria-label="純藍背光"></button>
  </div>

  <!-- 下緣微縮拉把 -->
  <button type="button" id="btnBottomShelfToggle" aria-label="切換至下一個專輯角度">
    <span class="shelf-bar-pill" aria-hidden="true"></span>
  </button>

  <!-- 3D 專輯首頁拆解檢視列 -->
  <div id="playBottomControls"></div>

  <div id="huePlaybackViewControl" class="hue-progress-side is-left">
    <div class="hue-progress-glass" aria-hidden="true"></div>
    <button type="button" id="btnEnterMusicPlayer" class="hue-progress-button" aria-label="進入完整歌詞頁">
      <svg fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
      </svg>
      <span id="playHomePlayingDot" class="hidden" aria-hidden="true"></span>
    </button>
    <button type="button" id="btnBackToAlbumHome" class="hue-progress-button" aria-label="返回專輯首頁">
      <svg fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
      </svg>
    </button>
  </div>

  <!-- 全螢幕按鈕及稍後移入底列的視角控制 -->
  <div id="musicTopRightControls">
    <button type="button" id="btnHueFullscreen" aria-label="進入全螢幕" aria-pressed="false" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path class="fs-enter" d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>
        <path class="fs-exit" d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>
      </svg>
    </button>
    <button type="button" id="btnMusicViewHandle" aria-label="返回專輯展示">
      <span class="shelf-bar-pill" aria-hidden="true"></span>
    </button>
    <div id="mobileViewSwitcher" hidden inert></div>
    <template id="musicOrbIcons">
      <button type="button" class="mobile-view-btn is-active" data-view="cd" aria-pressed="true" aria-label="切換至 CD 視角" title="CD 視角">
        <!--HUE_MUSIC_CD_ICON-->
      </button>
      <button type="button" class="mobile-view-btn" data-view="pet" aria-pressed="false" aria-label="切換至 PET 歌詞卡視角" title="歌詞本視角">
        <!--HUE_MUSIC_LYRIC_ICON-->
      </button>
      <button type="button" class="mobile-view-btn" data-view="prism" aria-pressed="false" aria-label="切換至背景特效視角" title="背景特效">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>
      </button>
    </template>
  </div>

  <!-- 手機封面檢視傾斜提示圖示 -->
  <button type="button" id="mobileCoverTiltHint" aria-label="傾斜手機切換封面光柵圖案">
    <svg viewBox="0 0 48 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="tilt-arrow-l" d="M11 9.5C8.5 11.5 7.5 14 8.5 17.5M8.5 17.5L6.5 15.2M8.5 17.5L11.2 16.5"/>
      <path class="tilt-arrow-r" d="M37 9.5C39.5 11.5 40.5 14 39.5 17.5M39.5 17.5L41.5 15.2M39.5 17.5L36.8 16.5"/>
      <g class="tilt-phone-body">
        <rect x="18.5" y="4" width="11" height="20" rx="2.4"/>
        <line x1="22.5" y1="21" x2="25.5" y2="21"/>
      </g>
    </svg>
  </button>

  <!-- 行動端音訊解鎖備援提示 -->
  <button type="button" id="btnUnlockAudioPill">輕點開啟專輯聲音</button>
"""
    return controls.replace("<!--HUE_MUSIC_CD_ICON-->", dock_icons["back_cd"]).replace(
        "<!--HUE_MUSIC_LYRIC_ICON-->", dock_icons["unfold"]
    )


def build_geometry_merge_helper_js():
    """回傳注入 3D 引擎內部的剛體幾何合併工具函式（嚴格以可動部件為邊界合併同材質靜態幾何）。"""
    return """
      // Round 2: 同可動部件內依材質合併靜態 BufferGeometry（不跨可動零件、不影響視覺與互動）
      window.__hueGeoMergeStats = { mergedGroups: [], beforeMeshes: 0, afterMeshes: 0, savedDrawCalls: 0 };
      function __mergeBufferGeometriesList(geoms) {
        if (!geoms || geoms.length === 0) return null;
        const prepared = [];
        let totalVerts = 0;
        let hasAnyUv = false;
        for (let i = 0; i < geoms.length; i++) {
          const g = geoms[i];
          if (!g || !g.attributes || !g.attributes.position) continue;
          const nonIdx = g.index ? g.toNonIndexed() : g.clone();
          if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
          if (nonIdx.attributes.uv) hasAnyUv = true;
          const posAttr = nonIdx.attributes.position;
          if (!posAttr || posAttr.count <= 0) {
            nonIdx.dispose();
            continue;
          }
          totalVerts += posAttr.count;
          prepared.push(nonIdx);
        }
        if (prepared.length === 0 || totalVerts === 0) return null;
        const positions = new Float32Array(totalVerts * 3);
        const normals = new Float32Array(totalVerts * 3);
        const uvs = hasAnyUv ? new Float32Array(totalVerts * 2) : null;
        let offset = 0;
        for (let i = 0; i < prepared.length; i++) {
          const g = prepared[i];
          const p = g.attributes.position;
          const n = g.attributes.normal;
          const u = g.attributes.uv;
          const cnt = p.count;
          positions.set(p.array.subarray(0, cnt * 3), offset * 3);
          if (n && n.array) {
            normals.set(n.array.subarray(0, cnt * 3), offset * 3);
          }
          if (uvs && u && u.array) {
            uvs.set(u.array.subarray(0, cnt * 2), offset * 2);
          }
          offset += cnt;
          g.dispose();
        }
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        if (uvs) merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        merged.computeBoundingSphere();
        return merged;
      }

      function __mergeStaticMeshesInGroup(group, label, pickKey, filterFn) {
        if (!group) return;
        group.updateMatrixWorld(true);
        const invGroupMat = new THREE.Matrix4().copy(group.matrixWorld).invert();
        const buckets = new Map();
        const targets = [];
        for (let i = 0; i < group.children.length; i++) {
          const child = group.children[i];
          if (!child || !child.isMesh || !child.geometry || Array.isArray(child.material)) continue;
          if (child.children && child.children.length > 0) continue;
          if (typeof filterFn === 'function' && !filterFn(child)) continue;
          targets.push(child);
        }
        if (targets.length <= 1) return;

        for (let i = 0; i < targets.length; i++) {
          const m = targets[i];
          const mat = m.material;
          if (!buckets.has(mat)) buckets.set(mat, []);
          buckets.get(mat).push(m);
        }

        let beforeCnt = 0;
        let afterCnt = 0;
        const removedSet = new Set();

        buckets.forEach(function (meshList, mat) {
          if (meshList.length <= 1) return;
          const geomsToMerge = [];
          const relMat = new THREE.Matrix4();
          let anyCast = false;
          let anyRecv = false;
          let renderOrder = meshList[0].renderOrder || 0;
          for (let i = 0; i < meshList.length; i++) {
            const m = meshList[i];
            const g = m.geometry.clone();
            relMat.multiplyMatrices(invGroupMat, m.matrixWorld);
            g.applyMatrix4(relMat);
            geomsToMerge.push(g);
            if (m.castShadow) anyCast = true;
            if (m.receiveShadow) anyRecv = true;
          }
          const mergedGeo = __mergeBufferGeometriesList(geomsToMerge);
          for (let i = 0; i < geomsToMerge.length; i++) geomsToMerge[i].dispose();
          if (!mergedGeo) return;

          const mergedMesh = new THREE.Mesh(mergedGeo, mat);
          mergedMesh.name = label + '_merged_' + afterCnt;
          mergedMesh.castShadow = anyCast;
          mergedMesh.receiveShadow = anyRecv;
          mergedMesh.renderOrder = renderOrder;
          group.add(mergedMesh);
          if (pickKey && typeof registerPickable === 'function') {
            registerPickable(mergedMesh, pickKey);
          }

          for (let i = 0; i < meshList.length; i++) {
            const oldM = meshList[i];
            removedSet.add(oldM);
            group.remove(oldM);
            if (oldM.geometry) oldM.geometry.dispose();
          }
          beforeCnt += meshList.length;
          afterCnt += 1;
        });

        if (removedSet.size > 0 && typeof pickableMeshes !== 'undefined' && Array.isArray(pickableMeshes)) {
          for (let i = pickableMeshes.length - 1; i >= 0; i--) {
            if (removedSet.has(pickableMeshes[i])) pickableMeshes.splice(i, 1);
          }
        }
        if (beforeCnt > afterCnt) {
          window.__hueGeoMergeStats.beforeMeshes += beforeCnt;
          window.__hueGeoMergeStats.afterMeshes += afterCnt;
          window.__hueGeoMergeStats.savedDrawCalls += (beforeCnt - afterCnt);
          window.__hueGeoMergeStats.mergedGroups.push({ label: label, before: beforeCnt, after: afterCnt });
        }
      }
"""


def build_play_runtime_js():
    """回傳 Play 版專屬 JS：優先可操作之密碼門、延後 3D 分批啟動、真省電排程、RGB 燈箱、響應式運鏡與 Media Session。"""
    return f"""
  <script id="huePlayEditionRuntime">
    (function () {{
      const EXPECTED_HASH = "{PASS_HASH_SHA256}";
      const STORAGE_KEY = "hue_play_unlocked_v1";
      const THREE_CDN_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      const THREE_BOOT_URL = (typeof window.__HUE_THREE_SRC__ === "string" && window.__HUE_THREE_SRC__)
        ? window.__HUE_THREE_SRC__
        : "vendor/three-r128-batch.min.js?v=__HUE_THREE_DIGEST__";

      // 輕量純 JS SHA-256（確保本機與 HTTPS 行為一致）
      function sha256Hex(str) {{
        const utf8 = unescape(encodeURIComponent(str));
        const bytes = [];
        for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));
        const bitLen = bytes.length * 8;
        bytes.push(0x80);
        while ((bytes.length % 64) !== 56) bytes.push(0);
        const hi = Math.floor(bitLen / 0x100000000);
        const lo = bitLen >>> 0;
        for (let s = 24; s >= 0; s -= 8) bytes.push((hi >>> s) & 0xff);
        for (let s = 24; s >= 0; s -= 8) bytes.push((lo >>> s) & 0xff);

        const K = [
          0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
          0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
          0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
          0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
          0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
          0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
          0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
          0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
        ];
        let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
        let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
        const w = new Array(64);
        const rotr = (n, x) => (x >>> n) | (x << (32 - n));

        for (let off = 0; off < bytes.length; off += 64) {{
          for (let i = 0; i < 16; i++) {{
            w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) |
                   (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
          }}
          for (let i = 16; i < 64; i++) {{
            const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
            const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
          }}
          let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
          for (let i = 0; i < 64; i++) {{
            const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
            const ch = (e & f) ^ ((~e) & g);
            const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + maj) >>> 0;
            h = g; g = f; f = e; e = (d + t1) >>> 0;
            d = c; c = b; b = a; a = (t1 + t2) >>> 0;
          }}
          h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
          h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
        }}
        return [h0, h1, h2, h3, h4, h5, h6, h7].map(v => v.toString(16).padStart(8, "0")).join("");
      }}

      // 1. 響應式手機直向 (CD / PET 歌詞卡) 與桌機雙軌相機排版
      window.__mobileMusicView = "cd";

      window.applyResponsiveMusicCamera = function (instant) {{
        if (window.__hueAlbumUnderPrism) return;
        if (!document.body.classList.contains("music-mode")) return;
        const hv = window.hueViewer;
        const ch = window.__musicCurrentChoreo || {{ theta: Math.PI * 0.98, phi: Math.PI * 0.44, radius: 330, camShiftX: -45, camShiftY: 4 }};
        const targetSph = (hv && hv.targetSpherical) ? hv.targetSpherical : null;
        if (window.innerWidth < 768) {{
          if (window.__mobileMusicView === "pet") {{
            window.__musicCamShiftTarget = -134;
          window.__musicCamShiftYTarget = -52;
            if (targetSph) {{
              targetSph.theta = Math.PI - 0.22;
              targetSph.phi = Math.PI * 0.45;
              targetSph.radius = 430;
            }}
          }} else {{
            window.__musicCamShiftTarget = 0;
            window.__musicCamShiftYTarget = -54;
            if (targetSph) {{
              targetSph.theta = (typeof ch.theta === "number") ? ch.theta : Math.PI * 0.98;
              targetSph.phi = (typeof ch.phi === "number") ? ch.phi : Math.PI * 0.44;
              targetSph.radius = 475;
            }}
          }}
          if (targetSph && hv && hv.camera) {{
            const header = document.getElementById("albumTrackHeader");
            const safeTop = (header ? header.getBoundingClientRect().bottom : 140) + 12;
            const tanHalf = Math.tan(hv.camera.fov * Math.PI / 360);
            const room = Math.max(175, window.innerHeight * 0.875 - 140 - safeTop);
            targetSph.radius = Math.max(targetSph.radius, 125 * window.innerHeight / (2 * tanHalf * room));
            const scale = window.innerHeight / (2 * targetSph.radius * tanHalf);
            window.__musicCamShiftYTarget = Math.max(-54, Math.min(16, 66 - (window.innerHeight / 2 - safeTop) / scale));
          }}
        }} else {{
          window.__musicCamShiftTarget = window.__mobileMusicView === "pet" ? -134 : ((ch.camShiftX !== undefined) ? ch.camShiftX : -45);
          window.__musicCamShiftYTarget = (ch.camShiftY !== undefined) ? ch.camShiftY : 4;
          if (targetSph) {{
            targetSph.theta = (typeof ch.theta === "number") ? ch.theta : Math.PI * 0.98;
            targetSph.phi = (typeof ch.phi === "number") ? ch.phi : Math.PI * 0.44;
            targetSph.radius = ch.radius || 330;
          }}
        }}
        if (targetSph && targetSph.target) {{
          targetSph.target.set(0, 0, 0);
        }}
        if (instant && hv && hv.camSpherical && targetSph) {{
          window.__musicCamShiftCur = window.__musicCamShiftTarget;
          window.__musicCamShiftYCur = window.__musicCamShiftYTarget;
          hv.camSpherical.theta = targetSph.theta;
          hv.camSpherical.phi = targetSph.phi;
          hv.camSpherical.radius = targetSph.radius;
          if (hv.camSpherical.target) hv.camSpherical.target.set(0, 0, 0);
        }}
        if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(1800);
      }};

      function syncMusicViewButtons(activeView) {{
        document.getElementById("mobileViewSwitcher").dataset.selected = activeView;
      }}
      window.setMobileMusicView = function (viewMode) {{
        const sv = window.__hueScreensaver;
        if (viewMode === "prism") {{
          if (sv && typeof sv.startPrism === "function") sv.startPrism({{ keepUI: true }});
          // Keep the outgoing album or booklet pose for the entire foreground fade.
          document.body.classList.add("hue-prism-only");
          if (!document.body.classList.contains("music-mode")) {{
            window.__hueAlbumUnderPrism = true;
            window.setMusicMode(true);
          }}
          syncMusicViewButtons("prism");
          return;
        }}
        document.body.classList.remove("hue-prism-only");
        // 視角操作不代表播放意圖；也同步原生媒體控制造成的暫停。
        if (window.audioPlayer && window.audioPlayer.paused && window.__huePlayControls) {{
          window.__huePlayControls.setPlayingState(false);
        }}
        const nextView = (viewMode === "pet") ? "pet" : "cd";
        window.__mobileMusicView = nextView;
        if (window.__hueAlbumUnderPrism) {{
          window.__hueAlbumUnderPrism = false;
          window.dispatchEvent(new Event('resize'));
          window.enterMusicShowcase3D(true);
        }}
        syncMusicViewButtons(nextView);
        window.applyResponsiveMusicCamera(false);
      }};

      window.__syncHueMobileDpr = function () {{
        const hv = window.hueViewer;
        if (!hv || !hv.renderer) return;
        const isMob = !!hv.__isMobileDevice || window.innerWidth < 768;
        const cap = window.__isHueSmartTV ? 0.5 : (isMob ? (document.body.classList.contains("music-mode") ? 1.5 : 1.0) : 2);
        hv.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      }};

      // 2. 純色 RGB 光學燈箱控制、上下微縮列展開／自動縮合、自動旋轉狀態機與快捷鍵守門員
      const AUTO_ROTATE_IDLE_MS = 20000;
      const LIGHTBOX_HINT_DURATION_MS = 8000;
      let unlockedDone = false;
      let autoRotateResumeTimer = null;
      let isCanvasPointerDown = false;
      let isCanvasTouchDown = false;
      let activeLightboxColor = null;
      let lightboxOpenedAt = 0;
      let lightboxCloseTimer = null;
      let lightboxHintTimer = null;
      let wakeLockSentinel = null;
      let threeHooksAttached = false;
      const lightboxOverlay = document.getElementById("rgbLightboxOverlay");
      const themeColor = document.querySelector('meta[name="theme-color"]');
      const defaultThemeColor = themeColor.content;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (lightboxOverlay) lightboxOverlay.classList.toggle("ios-lightbox", isIOS);
      const lightboxHintEl = document.getElementById("rgbLightboxHint");
      window.__rgbLightboxHintDurationMs = LIGHTBOX_HINT_DURATION_MS;
      const lightboxSwitchDots = lightboxOverlay ? Array.prototype.slice.call(lightboxOverlay.querySelectorAll(".rgb-lb-switch-dot")) : [];
      const LB_OTHER_COLORS = {{ r: ["g", "b"], g: ["r", "b"], b: ["r", "g"] }};
      const LB_BACKGROUNDS = {{ r: "#ff0000", g: "#00ff00", b: "#0000ff" }};
      const LB_COLOR_LABELS = {{ r: "切換至純紅背光", g: "切換至純綠背光", b: "切換至純藍背光" }};
      const lightboxBar = document.getElementById("rgbLightboxBar");
      const lightboxDots = Array.prototype.slice.call(document.querySelectorAll("#rgbLightboxBar .rgb-lb-dot"));
      const btnTopShelfToggle = document.getElementById("btnTopShelfToggle");
      const btnBottomShelfToggle = document.getElementById("btnBottomShelfToggle");

      function canHomeAutoRotate() {{
        return unlockedDone === true &&
          !document.body.classList.contains("music-mode") &&
          !document.body.classList.contains("rgb-lightbox-open") &&
          !isCanvasPointerDown &&
          !isCanvasTouchDown;
      }}
      function clearAutoRotateTimer() {{
        if (autoRotateResumeTimer !== null) {{
          clearTimeout(autoRotateResumeTimer);
          autoRotateResumeTimer = null;
        }}
      }}
      function setAutoRotateEnabled(enable) {{
        const hv = window.hueViewer;
        if (hv && hv.state) {{
          hv.state.autoRotate = !!enable;
          if (enable && typeof window.__wakeHue3D === "function") {{
            window.__wakeHue3D(1800);
          }}
        }}
      }}
      function startHomeAutoRotate() {{
        clearAutoRotateTimer();
        setAutoRotateEnabled(canHomeAutoRotate());
      }}
      function pauseHomeAutoRotate(shouldScheduleResume) {{
        clearAutoRotateTimer();
        setAutoRotateEnabled(false);
        if (shouldScheduleResume === true && canHomeAutoRotate()) {{
          autoRotateResumeTimer = setTimeout(function () {{
            autoRotateResumeTimer = null;
            if (canHomeAutoRotate()) {{
              setAutoRotateEnabled(true);
            }}
          }}, AUTO_ROTATE_IDLE_MS);
        }}
      }}

      window.__hueAutoRotateCtrl = {{
        getState: function () {{
          return {{
            enabled: !!(window.hueViewer && window.hueViewer.state && window.hueViewer.state.autoRotate),
            timerActive: autoRotateResumeTimer !== null,
            idleMs: AUTO_ROTATE_IDLE_MS,
            pointerDown: isCanvasPointerDown,
            touchDown: isCanvasTouchDown
          }};
        }}
      }};

      function setTopBarOpen(open) {{
        if (open) dismissRgbDiscoveryHint();
        document.body.classList.toggle("top-bar-open", !!open);
      }}
      function dismissRgbDiscoveryHint() {{
        if (window.__hueGuides) window.__hueGuides.refresh();
      }}
      function scheduleRgbDiscoveryHint() {{
        if (window.__hueGuides) window.__hueGuides.refresh();
      }}
      function setBottomBarOpen(open) {{
        document.body.classList.toggle("bottom-bar-open", !!open);
      }}
      function collapseHomeBars() {{
        setTopBarOpen(false);
        setBottomBarOpen(false);
      }}

      async function requestScreenWakeLock() {{
        try {{
          if ("wakeLock" in navigator && typeof navigator.wakeLock.request === "function") {{
            if (wakeLockSentinel) return;
            wakeLockSentinel = await navigator.wakeLock.request("screen");
            wakeLockSentinel.addEventListener("release", function () {{ wakeLockSentinel = null; }});
          }}
        }} catch (e) {{}}
      }}
      function releaseScreenWakeLock() {{
        try {{
          if (wakeLockSentinel && typeof wakeLockSentinel.release === "function") {{
            wakeLockSentinel.release();
          }}
        }} catch (e) {{}}
        wakeLockSentinel = null;
      }}
      function syncLightboxDots() {{
        lightboxDots.forEach(function (dot) {{
          dot.classList.toggle("is-active", dot.getAttribute("data-rgb") === activeLightboxColor);
        }});
      }}
      function hideLightboxHint() {{
        if (lightboxHintTimer) {{
          clearTimeout(lightboxHintTimer);
          lightboxHintTimer = null;
        }}
        if (lightboxHintEl) {{
          lightboxHintEl.classList.remove("is-visible");
        }}
      }}
      function closeRgbLightbox() {{
        hideLightboxHint();
        if (lightboxCloseTimer) {{
          clearTimeout(lightboxCloseTimer);
          lightboxCloseTimer = null;
        }}
        activeLightboxColor = null;
        document.body.classList.remove("rgb-lightbox-open");
        document.documentElement.classList.remove("ios-lightbox-open");
        delete document.documentElement.dataset.rgbLightbox;
        document.documentElement.style.removeProperty("--hue-lightbox-background");
        themeColor.content = defaultThemeColor;
        setTopBarOpen(false);
        lightboxCloseTimer = setTimeout(function () {{
          lightboxCloseTimer = null;
          if (lightboxOverlay && !document.body.classList.contains("rgb-lightbox-open")) {{
            lightboxOverlay.removeAttribute("data-color");
            lightboxOverlay.style.removeProperty("background-color");
            lightboxSwitchDots.forEach(function (swDot) {{ swDot.setAttribute("data-rgb", ""); }});
          }}
        }}, 340);
        syncLightboxDots();
        releaseScreenWakeLock();
        if (unlockedDone && !document.body.classList.contains("music-mode")) {{
          startHomeAutoRotate();
        }}
        if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(1800);
        if (typeof window.__syncMusicLoopState === "function") window.__syncMusicLoopState();
      }}
      function openRgbLightbox(colorKey) {{
        if (colorKey !== "r" && colorKey !== "g" && colorKey !== "b") return;
        if (activeLightboxColor === colorKey && document.body.classList.contains("rgb-lightbox-open")) {{
          closeRgbLightbox();
          return;
        }}
        if (lightboxCloseTimer) {{
          clearTimeout(lightboxCloseTimer);
          lightboxCloseTimer = null;
        }}
        activeLightboxColor = colorKey;
        lightboxOpenedAt = performance.now();
        setTopBarOpen(false);
        const background = LB_BACKGROUNDS[colorKey];
        // Keep Safari's viewport-edge tint neutral across color changes.
        if (isIOS) {{
          document.documentElement.classList.add("ios-lightbox-open");
        }} else {{
          document.documentElement.dataset.rgbLightbox = colorKey;
          document.documentElement.style.setProperty("--hue-lightbox-background", background);
          themeColor.content = background;
        }}
        if (lightboxOverlay) {{
          lightboxOverlay.setAttribute("data-color", colorKey);
          lightboxOverlay.style.backgroundColor = background;
        }}
        const rem = LB_OTHER_COLORS[colorKey] || [];
        lightboxSwitchDots.forEach(function (swDot, idx) {{
          const nextCol = rem[idx] || "";
          swDot.setAttribute("data-rgb", nextCol);
          if (nextCol && LB_COLOR_LABELS[nextCol]) {{
            swDot.setAttribute("aria-label", LB_COLOR_LABELS[nextCol]);
          }}
        }});
        document.body.classList.add("rgb-lightbox-open");
        if (window.__hueGuides) window.__hueGuides.refresh();
        pauseHomeAutoRotate(false);
        syncLightboxDots();
        requestScreenWakeLock();
        // 立刻停止 3D 與音樂動畫 rAF，保留音訊播放
        if (typeof window.__sleepHue3D === "function") window.__sleepHue3D();
        if (typeof window.__syncMusicLoopState === "function") window.__syncMusicLoopState();
      }}

      const switcherEl = document.getElementById("mobileViewSwitcher");
      const viewHandle = document.getElementById("btnMusicViewHandle");
      window.addEventListener("resize", function () {{
        window.__cachedCanvasRect = null;
        window.__syncHueMobileDpr();
        if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(1800);
        if (document.body.classList.contains("music-mode")) {{
          window.applyResponsiveMusicCamera(false);
        }}
      }});

      if (btnTopShelfToggle) {{
        btnTopShelfToggle.addEventListener("click", function (e) {{
          e.stopPropagation();
          setTopBarOpen(true);
        }});
      }}
      document.addEventListener("pointerdown", function (e) {{
        if (!unlockedDone) return;
        if (document.body.classList.contains("rgb-lightbox-open")) return;

        if (!document.body.classList.contains("top-bar-open") && !document.body.classList.contains("bottom-bar-open")) return;
        const tgt = e.target;
        if (tgt && tgt.closest && tgt.closest("#rgbLightboxBar, #playBottomControls, #mobileViewSwitcher, #btnTopShelfToggle, #btnBottomShelfToggle, #hueRgbGate")) {{
          return;
        }}
        collapseHomeBars();
      }});

      if (lightboxBar) {{
        lightboxBar.addEventListener("click", function (e) {{
          const dot = e.target.closest(".rgb-lb-dot");
          if (dot) {{
            e.stopPropagation();
            openRgbLightbox(dot.getAttribute("data-rgb"));
          }}
        }});
      }}
      if (lightboxOverlay) {{
        lightboxOverlay.addEventListener("click", function (e) {{
          if (!document.body.classList.contains("rgb-lightbox-open")) return;
          const swDot = e.target && e.target.closest ? e.target.closest(".rgb-lb-switch-dot") : null;
          if (swDot) {{
            e.stopPropagation();
            const nextCol = swDot.getAttribute("data-rgb");
            if (nextCol) openRgbLightbox(nextCol);
            return;
          }}
          if (performance.now() - lightboxOpenedAt < 180) return;
          e.stopPropagation();
          closeRgbLightbox();
        }});
      }}
      document.addEventListener("visibilitychange", function () {{
        if (document.hidden || document.visibilityState === "hidden") {{
          releaseScreenWakeLock();
          if (typeof window.__sleepHue3D === "function") window.__sleepHue3D();
          if (typeof window.__syncMusicLoopState === "function") window.__syncMusicLoopState();
        }} else {{
          if (document.body.classList.contains("rgb-lightbox-open")) {{
            requestScreenWakeLock();
          }} else if (unlockedDone) {{
            if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(1800);
          }}
          if (typeof window.__syncMusicLoopState === "function") window.__syncMusicLoopState();
        }}
      }});

      const BLOCKED_DEV_KEYS = {{ l: true, f: true, d: true, b: true, z: true, o: true, n: true, r: true, h: true, k: true, v: true }};
      window.addEventListener("keydown", function (e) {{
        const passEl = document.getElementById("rgbPassInput");
        if (!unlockedDone) {{
          const gEl = document.getElementById("hueRgbGate");
          if (gEl && !gEl.classList.contains("is-entered")) gEl.classList.add("is-entered");
          if (e.target !== passEl) {{
            e.preventDefault();
            e.stopImmediatePropagation();
          }}
          return;
        }}
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) return;
        if (document.body.classList.contains("rgb-lightbox-open")) {{
          if (e.key === "Escape" || e.key === "Esc") {{
            e.preventDefault();
            e.stopImmediatePropagation();
            closeRgbLightbox();
            return;
          }}
          if (e.key === "m" || e.key === "M" || e.key === " ") {{
            if (e.key === " " && e.target.closest && e.target.closest("#rgbLightboxOverlay button")) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
          }}
        }}
        if (e.key === "Escape" || e.key === "Esc") {{
          if (document.body.classList.contains("top-bar-open") || document.body.classList.contains("bottom-bar-open")) {{
            e.preventDefault();
            e.stopImmediatePropagation();
            collapseHomeBars();
            return;
          }}
        }}
        if (e.key === " " && !document.body.classList.contains("music-mode") && !e.ctrlKey && !e.metaKey && !e.altKey) {{
          if (e.target && e.target.closest && e.target.closest("button,input")) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          const playBtn = document.getElementById("btnPlayerPlayPause");
          if (playBtn) playBtn.click();
          return;
        }}
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {{
          const k = (e.key || "").toLowerCase();
          if (BLOCKED_DEV_KEYS[k]) {{
            e.preventDefault();
            e.stopImmediatePropagation();
          }}
        }}
      }}, true);

      // 初始化未解鎖前保持暫停
      if (window.__huePlayControls && typeof window.__huePlayControls.setPlayingState === "function") {{
        window.__huePlayControls.setPlayingState(false);
      }}

      document.querySelectorAll("button[title]").forEach(function (el) {{
        if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.getAttribute("title"));
      }});
      document.getElementById("btnPlayerToggleTracks").setAttribute("aria-label", "選擇歌曲");
      document.getElementById("playerProgressSlider").setAttribute("aria-label", "播放進度");
      // 移除所有按鈕的原生 title 與自訂 data-tooltip
      document.querySelectorAll("button[title], button[data-tooltip]").forEach(function (el) {{
        el.removeAttribute("title");
        el.removeAttribute("data-tooltip");
      }});

      // 首頁底部拆解控制列：納入 #floatingDock 與 #btnMobileDockToggle
      const bottomControls = document.getElementById("playBottomControls");
      const btnEnterMusic = document.getElementById("btnEnterMusicPlayer");
      const btnBackHome = document.getElementById("btnBackToAlbumHome");
      const playerBar = document.getElementById("musicModeBottomBar");
      if (playerBar && switcherEl) playerBar.prepend(viewHandle, switcherEl);
      playerBar.querySelector(".spotify-progress-wrap").prepend(document.getElementById("huePlaybackViewControl"));
      const fsBtn = document.getElementById("btnHueFullscreen");
      if (fsBtn) {{
        fsBtn.hidden = !(document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === "function" && typeof document.exitFullscreen === "function");
        const syncFs = function () {{
          const on = !!document.fullscreenElement;
          fsBtn.setAttribute("aria-pressed", String(on));
          fsBtn.setAttribute("aria-label", on ? "離開全螢幕" : "進入全螢幕");
        }};
        fsBtn.addEventListener("click", function () {{
          if (fsBtn.hidden) return;
          const action = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
          Promise.resolve(action).catch(function (error) {{
            window.__hueFullscreenLastError = error.name; syncFs();
            fsBtn.setAttribute("aria-label", "此瀏覽器暫時無法全螢幕");
          }});
        }});
        document.addEventListener("fullscreenchange", function () {{
          syncFs();
          if (window.__hueScreensaver) window.__hueScreensaver.activity();
        }});
        let escapeHeld = false;
        window.__hueFullscreenKeyGuard = function (e) {{
          if ((e.key !== "Escape" && e.key !== "Esc") || (!document.fullscreenElement && !escapeHeld)) return false;
          e.preventDefault(); e.stopImmediatePropagation();
          if (e.type === "keyup") escapeHeld = false;
          else {{ escapeHeld = true; if (document.fullscreenElement) document.exitFullscreen().catch(function () {{}}); }}
          return true;
        }};
        window.addEventListener("blur", function () {{ escapeHeld = false; }});
        syncFs();
      }}
      const homePlayingDot = document.getElementById("playHomePlayingDot");
      const origFloatingDock = document.getElementById("floatingDock");
      const origMobileDockBtn = document.getElementById("btnMobileDockToggle");
      if (bottomControls) {{
        if (origFloatingDock) bottomControls.appendChild(origFloatingDock);
        if (origMobileDockBtn) {{
          origMobileDockBtn.removeAttribute("style");
          bottomControls.appendChild(origMobileDockBtn);
        }}
      }}

      // 2.55 主畫面切歌連動下一個 3D 視圖（9 首對應 9 視圖）與右上角播放色點同步
      const HOME_TRACK_PRESET_MODES = [
        "assembled", "pullout", "unfold", "exploded", "exploded_h",
        "petfold", "knolling", "back_cd", "fan_orbit"
      ];
      function syncHomePlayingDotColor(track) {{
        if (!homePlayingDot) return;
        const t = track || window.__hueCurrentTrack;
        const c = (t && t.color) ? t.color : "#e40012";
        homePlayingDot.style.backgroundColor = c;
        homePlayingDot.style.boxShadow = "0 0 8px " + c + "cc";
      }}
      syncHomePlayingDotColor(window.__hueCurrentTrack);

      window.__onHueTrackChanged = function (trackIdx, track) {{
        syncHomePlayingDotColor(track);
        document.dispatchEvent(new CustomEvent("hue:trackchange", {{ detail: track }}));
        if (!document.body.classList.contains("gate-locked")) updateTrackPresentation();
        // 若該曲對應之歌詞貼圖尚未載入，立即插隊優先載入
        if (typeof window.__prioritizeLyricSheetForTrack === "function") {{
          window.__prioritizeLyricSheetForTrack(trackIdx);
        }}
        if (!unlockedDone || document.body.classList.contains("music-mode")) return;
        const safeIdx = ((trackIdx || 0) % HOME_TRACK_PRESET_MODES.length + HOME_TRACK_PRESET_MODES.length) % HOME_TRACK_PRESET_MODES.length;
        const mode = HOME_TRACK_PRESET_MODES[safeIdx];
        window.__musicCamShiftTarget = 0;
        window.__musicCamShiftYTarget = 0;
        if (typeof window.applyPresetMode === "function") {{
          window.applyPresetMode(mode, false);
        }} else if (window.hueViewer && typeof window.hueViewer.applyPresetMode === "function") {{
          window.hueViewer.applyPresetMode(mode, false);
        }}
        const sel = document.getElementById("mobilePresetSelect");
        if (sel && sel.value !== mode) sel.value = mode;
      }};

      // 引導由單一協調器擁有；外部 defer 模組載入前保留安全介面。
      window.__coverTiltHintShownAt = 0;
      window.__updateCoverTiltHintVisibility = function () {{}};
      const coverTiltHintEl = document.getElementById("mobileCoverTiltHint");
      if (coverTiltHintEl) coverTiltHintEl.addEventListener("click", function (e) {{
        e.stopPropagation();
        if (typeof window.toggleHueGyro === "function") {{
          try {{ window.toggleHueGyro(); }} catch (err) {{}}
        }}
      }});

      // 2.5 3D 畫布使用者互動監聽（於 3D 就緒後掛載）
      function isHomeCanvasActive() {{
        return unlockedDone === true &&
          !document.body.classList.contains("music-mode") &&
          !document.body.classList.contains("rgb-lightbox-open");
      }}

      let __mobDragRestoreTimer = null;
      function setMobileDragDpr(dragging) {{
        const hv = window.hueViewer;
        if (!hv || !hv.renderer) return;
        const isMob = !!hv.__isMobileDevice || window.innerWidth < 768;
        if (!isMob) return;
        if (__mobDragRestoreTimer) {{
          clearTimeout(__mobDragRestoreTimer);
          __mobDragRestoreTimer = null;
        }}
        if (dragging) {{
          hv.renderer.setPixelRatio(0.85);
        }} else {{
          __mobDragRestoreTimer = setTimeout(function () {{
            __mobDragRestoreTimer = null;
            if (typeof window.__syncHueMobileDpr === "function") {{
              window.__syncHueMobileDpr();
            }}
            if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(600);
          }}, 220);
        }}
      }}
      function wakeScene3D() {{
        if (!unlockedDone || document.hidden || document.body.classList.contains("rgb-lightbox-open")) return;
        if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(2000);
      }}

      function attach3DRuntimeHooks() {{
        if (threeHooksAttached || !window.hueViewer) return;
        threeHooksAttached = true;

        const origApplyChoreo = window.applyMusicTrackChoreography;
        if (typeof origApplyChoreo === "function" && !origApplyChoreo.__hueWrapped) {{
          const wrappedChoreo = function (track) {{
            origApplyChoreo(track);
            if (document.body.classList.contains("music-mode")) {{
              window.applyResponsiveMusicCamera(false);
            }}
          }};
          wrappedChoreo.__hueWrapped = true;
          window.applyMusicTrackChoreography = wrappedChoreo;
        }}

        const origEnterShowcase = window.enterMusicShowcase3D;
        if (typeof origEnterShowcase === "function" && !origEnterShowcase.__hueWrapped) {{
          const wrappedShowcase = function (enable) {{
            if (enable) {{
              pauseHomeAutoRotate(false);
              if (window.hueViewer && window.hueViewer.groundGroup) {{
                window.hueViewer.groundGroup.visible = true;
              }}
              closeRgbLightbox();
              collapseHomeBars();
            }}
            if (!window.__hueAlbumUnderPrism) origEnterShowcase(enable);
            if (!enable) window.__hueAlbumUnderPrism = false;
            window.__syncHueMobileDpr();
            if (enable) {{
              window.applyResponsiveMusicCamera(false);
            }} else {{
              startHomeAutoRotate();
            }}
            if (typeof window.__updateCoverTiltHintVisibility === "function") {{
              window.__updateCoverTiltHintVisibility(true);
            }}
            if (typeof window.__syncMusicLoopState === "function") {{
              window.__syncMusicLoopState();
            }}
          }};
          wrappedShowcase.__hueWrapped = true;
          window.enterMusicShowcase3D = wrappedShowcase;
        }}

        const canvasInteractionEl = (window.hueViewer && window.hueViewer.renderer && window.hueViewer.renderer.domElement)
          ? window.hueViewer.renderer.domElement
          : document.getElementById("canvasContainer");

        if (canvasInteractionEl) {{
          canvasInteractionEl.addEventListener("pointerdown", function (e) {{
            wakeScene3D();
            setMobileDragDpr(true);
            if (e.pointerType === "touch") return;
            if (!isHomeCanvasActive()) return;
            isCanvasPointerDown = true;
            pauseHomeAutoRotate(false);
          }}, {{ capture: true, passive: true }});

          canvasInteractionEl.addEventListener("touchstart", function () {{
            wakeScene3D();
            setMobileDragDpr(true);
            if (!isHomeCanvasActive()) return;
            isCanvasTouchDown = true;
            pauseHomeAutoRotate(false);
          }}, {{ capture: true, passive: true }});

          canvasInteractionEl.addEventListener("touchmove", function () {{
            wakeScene3D();
            if (!isHomeCanvasActive() || !isCanvasTouchDown) return;
            pauseHomeAutoRotate(false);
          }}, {{ capture: true, passive: true }});

          canvasInteractionEl.addEventListener("wheel", function () {{
            wakeScene3D();
            if (!isHomeCanvasActive()) return;
            pauseHomeAutoRotate(!isCanvasPointerDown && !isCanvasTouchDown);
          }}, {{ capture: true, passive: true }});
        }}

        // 同步當曲 3D 裝飾與光學狀態（如果音訊已先切歌）
        if (window.__hueCurrentTrack) {{
          if (typeof window.update3dCdSymbol === "function") window.update3dCdSymbol(window.__hueCurrentTrack);
          if (typeof window.applyMusicTrackChoreography === "function") window.applyMusicTrackChoreography(window.__hueCurrentTrack);
          if (typeof window.setMusicFxTrack === "function") window.setMusicFxTrack(window.__hueCurrentTrackIdx || 0, window.__hueCurrentTrack);
        }}
        setAutoRotateEnabled(unlockedDone && canHomeAutoRotate());
        window.__syncHueMobileDpr();
        if (typeof window.__updateCoverTiltHintVisibility === "function") {{
          window.__updateCoverTiltHintVisibility(true);
        }}
      }}

      function endPointerDrag() {{
        setMobileDragDpr(false);
        wakeScene3D();
        if (!isCanvasPointerDown) return;
        isCanvasPointerDown = false;
        if (!isCanvasTouchDown) {{
          pauseHomeAutoRotate(true);
        }}
      }}
      function endTouchDrag(e) {{
        if (e && e.touches && e.touches.length > 0) return;
        setMobileDragDpr(false);
        wakeScene3D();
        if (!isCanvasTouchDown) return;
        isCanvasTouchDown = false;
        if (!isCanvasPointerDown) {{
          pauseHomeAutoRotate(true);
        }}
      }}
      window.addEventListener("pointerup", endPointerDrag, {{ capture: true, passive: true }});
      window.addEventListener("pointercancel", endPointerDrag, {{ capture: true, passive: true }});
      window.addEventListener("touchend", endTouchDrag, {{ capture: true, passive: true }});
      window.addEventListener("touchcancel", endTouchDrag, {{ capture: true, passive: true }});
      window.addEventListener("click", wakeScene3D, {{ capture: true, passive: true }});
      window.addEventListener("keydown", wakeScene3D, {{ capture: true, passive: true }});
      window.addEventListener("blur", function () {{
        setMobileDragDpr(false);
        if (isCanvasPointerDown || isCanvasTouchDown) {{
          isCanvasPointerDown = false;
          isCanvasTouchDown = false;
          pauseHomeAutoRotate(true);
        }}
      }});

      function resetIdleTimerIfPausedByDock() {{
        if (!isHomeCanvasActive()) return;
        const hv = window.hueViewer;
        if (hv && hv.state && !hv.state.autoRotate) {{
          pauseHomeAutoRotate(true);
        }}
      }}
      if (origFloatingDock) origFloatingDock.addEventListener("click", resetIdleTimerIfPausedByDock);
      if (origMobileDockBtn) origMobileDockBtn.addEventListener("click", resetIdleTimerIfPausedByDock);

      // 3. 延後 3D 引擎與背景分批載入調度器（密碼門先可操作，絕不阻塞首屏）
      let threeScriptLoading = false;
      let threeReadyResolved = false;
      let threeReadyWaiters = [];
      let bootScheduledTimer = null;
      let bootAccelerated = false;
      window.__hue3DInitStage = "gate_interactive_only";

      function kickDeferredDomImages() {{
        ["lentImg1", "lentImg2", "lentImg3", "acrylicPrintImg"].forEach(function (id) {{
          const el = document.getElementById(id);
          if (el && el.dataset && el.dataset.deferredSrc && !el.getAttribute("src")) {{
            el.setAttribute("src", el.dataset.deferredSrc);
          }}
        }});
      }}

      function resolveThreeReady() {{
        if (threeReadyResolved) return;
        threeReadyResolved = true;
        window.__hue3DInitStage = "core_ready";
        attach3DRuntimeHooks();
        const cbs = threeReadyWaiters.slice();
        threeReadyWaiters = [];
        cbs.forEach(function (fn) {{ try {{ fn(); }} catch (e) {{}} }});
      }}

      function startThreeCoreInit() {{
        if (threeReadyResolved) return;
        if (window.hueViewer) {{
          resolveThreeReady();
          return;
        }}
        if (typeof window.THREE === "undefined") {{
          if (threeScriptLoading) return;
          threeScriptLoading = true;
          window.__hue3DInitStage = "loading_three_script";
          kickDeferredDomImages();
          const sc = document.createElement("script");
          sc.src = THREE_BOOT_URL;
          sc.async = true;
          sc.onload = function () {{
            window.__hue3DInitStage = "three_script_loaded";
            const runInit = function () {{
              if (typeof window.__initHue3DEngine === "function") {{
                window.__initHue3DEngine();
              }}
              resolveThreeReady();
            }};
            if (bootAccelerated) {{
              runInit();
            }} else if (typeof requestIdleCallback === "function") {{
              requestIdleCallback(runInit, {{ timeout: 220 }});
            }} else {{
              setTimeout(runInit, 30);
            }}
          }};
          sc.onerror = function () {{
            if (!window.__HUE_THREE_SRC__ && sc.getAttribute("src") === THREE_BOOT_URL) {{
              const fallback = document.createElement("script");
              fallback.async = true;
              fallback.onload = sc.onload;
              fallback.onerror = function () {{ threeScriptLoading = false; window.__hue3DInitStage = "three_script_error"; window.__hueUseLyrics(); resolveThreeReady(); }};
              fallback.src = THREE_CDN_URL;
              document.head.appendChild(fallback);
              return;
            }}
            threeScriptLoading = false;
            window.__hue3DInitStage = "three_script_error"; window.__hueUseLyrics(); resolveThreeReady();
          }};
          document.head.appendChild(sc);
        }} else {{
          kickDeferredDomImages();
          if (typeof window.__initHue3DEngine === "function") {{
            window.__initHue3DEngine();
          }}
          resolveThreeReady();
        }}
      }}

      window.__hue3DBoot = {{
        whenReady: function (cb) {{
          if (threeReadyResolved && window.hueViewer) {{
            cb();
          }} else {{
            threeReadyWaiters.push(cb);
          }}
        }},
        accelerate: function () {{
          bootAccelerated = true;
          if (bootScheduledTimer !== null) {{
            clearTimeout(bootScheduledTimer);
            bootScheduledTimer = null;
          }}
          if (typeof window.__accelerateLyricBatchLoad === "function") {{
            window.__accelerateLyricBatchLoad();
          }}
          startThreeCoreInit();
        }}
      }};

      // 密碼門繪製且可操作之後，於背景空閒時自動啟動 Three.js 下載與 3D 分批初始化
      function scheduleBackground3DBoot() {{
        if (bootAccelerated || threeScriptLoading || threeReadyResolved) return;
        const kickoff = function () {{
          bootScheduledTimer = null;
          startThreeCoreInit();
        }};
        if (typeof requestIdleCallback === "function") {{
          bootScheduledTimer = setTimeout(function () {{
            requestIdleCallback(kickoff, {{ timeout: 400 }});
          }}, 120);
        }} else {{
          bootScheduledTimer = setTimeout(kickoff, 160);
        }}
      }}

      // 4. 同步頁籤圖示與 Media Session
      const artworkByTrackColor = {{
        "#e40012": "lentImg1.webp",
        "#009744": "lentImg3.webp",
        "#1d1f86": "lentImg2.webp"
      }};
      const trackFavicon = document.querySelector('link[rel="icon"]');
      function updateTrackPresentation() {{
        const track = window.__hueCurrentTrack;
        if (!track) return;
        const artworkFile = artworkByTrackColor[track.color] || "lentImg1.webp";
        const artworkUrl = new URL("assets/" + artworkFile, document.baseURI).href;
        if (trackFavicon && trackFavicon.href !== artworkUrl) trackFavicon.href = artworkUrl;
        if (!("mediaSession" in navigator) || typeof window.MediaMetadata !== "function") return;
        const title = track.num + " " + track.zh + (track.en ? " (" + track.en + ")" : "");
        const pngIconUrl = new URL("assets/icon-512.png", document.baseURI).href;
        navigator.mediaSession.metadata = new MediaMetadata({{
          title: title,
          artist: "hue",
          album: "hue 2.0",
          artwork: [{{
            src: artworkUrl,
            sizes: "768x768",
            type: "image/webp"
          }}, {{
            src: pngIconUrl,
            sizes: "512x512",
            type: "image/png"
          }}]
        }});
      }}
      function syncMediaPosition() {{
        const session = navigator.mediaSession;
        if (!session || typeof session.setPositionState !== "function") return;
        const audio = window.audioPlayer;
        if (audio.readyState < 1 || !Number.isFinite(audio.duration) || audio.duration <= 0 || audio.error || audio.playbackRate <= 0) {{
          session.setPositionState();
          return;
        }}
        session.setPositionState({{
          duration: audio.duration,
          playbackRate: audio.playbackRate,
          position: Math.min(audio.duration, Math.max(0, audio.currentTime))
        }});
      }}
      function registerMediaSessionHandlers() {{
        if (!("mediaSession" in navigator)) return;
        const handlers = {{
          play: function () {{
            if (window.__huePlayControls) window.__huePlayControls.setPlayingState(true);
          }},
          pause: function () {{
            if (window.__huePlayControls) window.__huePlayControls.setPlayingState(false);
          }},
          previoustrack: function () {{
            const prev = document.getElementById("btnPlayerPrev");
            if (prev) prev.click();
          }},
          nexttrack: function () {{
            const next = document.getElementById("btnPlayerNext");
            if (next) next.click();
          }},
          seekto: function (details) {{
            if (details && Number.isFinite(details.seekTime) && window.__huePlayControls) {{
              window.__huePlayControls.seekToTime(details.seekTime);
            }}
          }}
        }};
        for (const [action, handler] of Object.entries(handlers)) {{
          try {{ navigator.mediaSession.setActionHandler(action, handler); }} catch (e) {{}}
        }}
      }}
      registerMediaSessionHandlers();

      // 5. 音訊實播與行動端備援解鎖膠囊
      const unlockPill = document.getElementById("btnUnlockAudioPill");
      function startRealPlayback() {{
        if (window.__huePlayControls && typeof window.__huePlayControls.setPlayingState === "function") {{
          window.__huePlayControls.setPlayingState(true);
        }}
        const a = window.audioPlayer;
        if (a && a.src) {{
          let p;
          try {{ p = a.play(); }} catch (e) {{}}
          if (p && typeof p.then === "function") {{
            p.then(function () {{
              if (unlockPill) unlockPill.style.display = "none";
              updateTrackPresentation();
            }}).catch(function () {{
              if (unlockPill) unlockPill.style.display = "inline-flex";
            }});
          }}
        }}
        updateTrackPresentation();
      }}
      if (btnEnterMusic) {{
        btnEnterMusic.addEventListener("click", function (e) {{
          if (typeof window.setMusicMode === "function") {{
            window.setMusicMode(true);
            if (e.isTrusted && e.detail === 0) btnBackHome.focus({{preventScroll:true}});
          }}
        }});
      }}
      if (btnBackHome) {{
        btnBackHome.addEventListener("click", function (e) {{
          if (typeof window.setMusicMode === "function") {{
            window.setMusicMode(false);
            if (e.isTrusted && e.detail === 0) btnEnterMusic.focus({{preventScroll:true}});
          }}
        }});
      }}
      if (unlockPill) {{
        unlockPill.addEventListener("click", function () {{
          startRealPlayback();
          unlockPill.style.display = "none";
        }});
      }}
      if (window.audioPlayer) {{
        for (const event of ["loadedmetadata", "durationchange", "seeked", "ratechange", "play", "pause", "ended", "emptied", "error"]) {{
          window.audioPlayer.addEventListener(event, syncMediaPosition);
        }}
        window.audioPlayer.addEventListener("play", function () {{
          updateTrackPresentation();
          syncHomePlayingDotColor(window.__hueCurrentTrack);
          if (unlockPill) unlockPill.style.display = "none";
          if (homePlayingDot) homePlayingDot.classList.remove("hidden");
          if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
        }});
        window.audioPlayer.addEventListener("pause", function () {{
          if (homePlayingDot) homePlayingDot.classList.add("hidden");
          if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
        }});
      }}

      // 6. RGB 互動解鎖密碼門（優先可操作，完全不依賴 Three.js）
      const gateEl = document.getElementById("hueRgbGate");
      const gateLogo = document.getElementById("rgbGateLogo");
      const auraEl = document.getElementById("rgbGateAura");
      const auraR = auraEl ? auraEl.querySelector(".aura-r") : null;
      const auraG = auraEl ? auraEl.querySelector(".aura-g") : null;
      const auraB = auraEl ? auraEl.querySelector(".aura-b") : null;

      const slotsWrap = document.getElementById("rgbSlotsWrap");
      const slotEls = Array.prototype.slice.call(document.querySelectorAll("#rgbSlotsWrap .rgb-slot"));
      const passInput = document.getElementById("rgbPassInput");
      const memActionsEl = document.getElementById("rgbMemoryActions");
      const btnPlayAction = document.getElementById("btnPlayGateAction");
      const btnResetCode = document.getElementById("btnResetRgbCode");

      let retryTimer = 0;
      let isMemoryView = false;

      const viewport = window.visualViewport;
      let gateViewportFrame = 0;
      let gateWidth = window.innerWidth;
      let restingHeight = window.innerHeight;

      function updateGateViewport() {{
        gateViewportFrame = 0;
        if (gateWidth !== window.innerWidth) {{
          gateWidth = window.innerWidth;
          restingHeight = window.innerHeight;
        }}
        const height = viewport ? viewport.height : window.innerHeight;
        const editing = document.activeElement === passInput;
        const wasCompact = gateEl.classList.contains("is-keyboard-open");
        if (!editing && !wasCompact) restingHeight = window.innerHeight;
        const occluded = Math.max(restingHeight, window.innerHeight) - height > 100;
        const compact = (editing || wasCompact) && occluded && (!viewport || Math.abs(viewport.scale - 1) < 0.02);
        if (compact) {{
          gateEl.style.setProperty("--gate-view-height", height + "px");
          gateEl.style.setProperty("--gate-view-top", (viewport ? viewport.offsetTop : 0) + "px");
        }}
        gateEl.classList.toggle("is-keyboard-open", compact);
      }}

      function scheduleGateViewport() {{
        if (!gateViewportFrame) gateViewportFrame = requestAnimationFrame(updateGateViewport);
      }}

      const gateViewportEvents = [
        [window, "resize"], [passInput, "focus"], [passInput, "blur"],
        [viewport, "resize"], [viewport, "scroll"]
      ];
      if (navigator.maxTouchPoints || matchMedia("(any-pointer: coarse)").matches) {{
        gateViewportEvents.forEach(function (pair) {{ if (pair[0]) pair[0].addEventListener(pair[1], scheduleGateViewport); }});
      }}

      function ensureGateEntered() {{
        if (gateEl && !gateEl.classList.contains("is-entered")) {{
          gateEl.classList.add("is-entered");
        }}
      }}

      function renderSlots(val) {{
        let hasR = false, hasG = false, hasB = false;
        const up = (val || "").toUpperCase().slice(0, 3);
        for (let i = 0; i < 3; i++) {{
          const sl = slotEls[i];
          const ch = up[i] || "";
          sl.textContent = ch;
          sl.className = "rgb-slot";
          if (!ch && i === up.length) sl.classList.add("is-current");
          if (ch === "R") {{
            hasR = hasR || i === 0;
            sl.classList.add("is-r");

          }} else if (ch === "G") {{
            hasG = hasG || i === 1;
            sl.classList.add("is-g");

          }} else if (ch === "B") {{
            hasB = hasB || i === 2;
            sl.classList.add("is-b");

          }} else if (ch) {{
            sl.classList.add("is-other");
          }}
        }}
        if (gateLogo) {{
          gateLogo.classList.toggle("lit-r", hasR);
          gateLogo.classList.toggle("lit-g", hasG);
          gateLogo.classList.toggle("lit-b", hasB);
        }}
        if (auraR) auraR.classList.toggle("is-active", hasR);
        if (auraG) auraG.classList.toggle("is-active", hasG);
        if (auraB) auraB.classList.toggle("is-active", hasB);
      }}

      function completeUnlock() {{
        if (unlockedDone) return;
        unlockedDone = true;
        gateViewportEvents.forEach(function (pair) {{ if (pair[0]) pair[0].removeEventListener(pair[1], scheduleGateViewport); }});
        cancelAnimationFrame(gateViewportFrame);
        const unlockStartTs = performance.now();
        try {{ localStorage.setItem(STORAGE_KEY, "1"); }} catch (e) {{}}
        if (slotsWrap) slotsWrap.classList.add("is-fused");
        if (gateLogo) gateLogo.classList.add("is-fused");
        gateEl.classList.add("is-fusing");
        // 立刻啟動音樂（優先載入當首，不等待 3D）並加速背景 3D 初始化
        try {{ startRealPlayback(); }} catch (e) {{}}
        try {{ updateTrackPresentation(); }} catch (e) {{}}
        let revealDone = false;
        let minDelayPassed = false;
        let sceneReady = !!(threeReadyResolved && window.hueViewer);

        function tryRevealHome() {{
          if (revealDone || !minDelayPassed || !sceneReady) return;
          revealDone = true;
          clearTimeout(fallbackTimer);
          window.__hueUnlockWaitMs = Number((performance.now() - unlockStartTs).toFixed(1));
          try {{ attach3DRuntimeHooks(); }} catch (e) {{}}
          try {{ startHomeAutoRotate(); }} catch (e) {{}}
          document.body.classList.remove("gate-locked");
          document.body.classList.add("gate-revealing");
          if (gateEl) gateEl.classList.add("is-unlocked");
          try {{ if (window.__huePlayControls && !window.__isHueSmartTV) window.__huePlayControls.scheduleNextPreload(); }} catch (e) {{}}
          try {{ scheduleRgbDiscoveryHint(); }} catch (e) {{}}
          try {{ if (typeof window.__wakeHue3D === "function") window.__wakeHue3D(2500); }} catch (e) {{}}
          try {{ if (typeof window.__updateCoverTiltHintVisibility === "function") window.__updateCoverTiltHintVisibility(true); }} catch (e) {{}}
          try {{ if (typeof window.__syncMusicLoopState === "function") window.__syncMusicLoopState(); }} catch (e) {{}}
          const canvas = document.getElementById("canvasContainer");
          const reveal = (canvas && typeof canvas.getAnimations === "function")
            ? canvas.getAnimations().find(function (animation) {{ return animation.animationName === "hueHomeReveal"; }})
            : null;
          const finishReveal = function () {{ document.body.classList.remove("gate-revealing"); }};
          if (reveal && reveal.finished) reveal.finished.then(finishReveal, finishReveal);
          else finishReveal();
        }}

        // 讓入場動畫與引擎初始化並行，初始化完成後不再重等一次。
        setTimeout(function () {{
          minDelayPassed = true;
          tryRevealHome();
        }}, Math.max(0, 320 - (performance.now() - unlockStartTs)));

        // 先安排逾時保護，再啟動可能同步執行的 3D 初始化。
        const fallbackTimer = setTimeout(function () {{
          sceneReady = true;
          minDelayPassed = true;
          tryRevealHome();
        }}, Math.max(0, 6000 - (performance.now() - unlockStartTs)));

        if (window.__hue3DBoot && typeof window.__hue3DBoot.whenReady === "function") {{
          window.__hue3DBoot.whenReady(function () {{
            sceneReady = true;
            tryRevealHome();
          }});
          if (typeof window.__hue3DBoot.accelerate === "function") window.__hue3DBoot.accelerate();
        }} else {{
          sceneReady = true;
          tryRevealHome();
        }}
      }}

      function setMemoryState(enable) {{
        isMemoryView = !!enable;
        gateEl.classList.toggle("is-remembered", isMemoryView);
        if (gateLogo) gateLogo.classList.remove("is-fused");
        if (slotsWrap) slotsWrap.classList.remove("is-fused");
        if (enable) {{
          if (passInput) passInput.style.pointerEvents = "none";
          if (memActionsEl) memActionsEl.classList.remove("hidden");
          if (slotsWrap) slotsWrap.style.cursor = "pointer";
          renderSlots("RGB");
        }} else {{
          if (passInput) {{
            passInput.style.pointerEvents = "auto";
            passInput.value = "";
            setTimeout(function () {{ passInput.focus({{ preventScroll: true }}); }}, 40);
          }}
          if (memActionsEl) memActionsEl.classList.add("hidden");
          if (slotsWrap) slotsWrap.style.cursor = "text";
          renderSlots("");
        }}
      }}

      if (passInput) {{
        passInput.addEventListener("input", function () {{
          ensureGateEntered();
          if (unlockedDone || isMemoryView) return;
          const clean = passInput.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 3);
          if (clean !== passInput.value) passInput.value = clean;
          const up = clean.toUpperCase();
          clearTimeout(retryTimer);
          slotsWrap.classList.remove("is-error");
          renderSlots(up);

          if (up.length === 3) {{
            if (sha256Hex(up) === EXPECTED_HASH) {{
              passInput.blur();
              completeUnlock();
            }} else {{
              slotsWrap.classList.add("is-error");
              passInput.select();
              retryTimer = setTimeout(function () {{
                if (unlockedDone) return;
                slotsWrap.classList.remove("is-error");
                passInput.value = "";
                renderSlots("");
              }}, 550);
            }}
          }}
        }});
      }}

      if (slotsWrap && passInput) {{
        slotsWrap.addEventListener("click", function () {{
          if (unlockedDone) return;
          if (isMemoryView) {{
            completeUnlock();
          }} else {{
            passInput.focus({{ preventScroll: true }});
          }}
        }});
      }}
      if (btnPlayAction) {{
        btnPlayAction.addEventListener("click", function () {{
          completeUnlock();
        }});
      }}
      if (btnResetCode) {{
        btnResetCode.addEventListener("click", function () {{
          setMemoryState(false);
        }});
      }}

      let remembered = false;
      try {{ remembered = localStorage.getItem(STORAGE_KEY) === "1"; }} catch (e) {{}}
      setMemoryState(remembered);
      setTimeout(ensureGateEntered, 1000);

      if (gateLogo) {{
        gateLogo.style.cursor = "pointer";
        gateLogo.addEventListener("click", function () {{
          if (!unlockedDone) completeUnlock();
        }});
      }}

      // 標記密碼門已立即可操作，隨後才於背景排程延後 3D 初始化
      window.__hueGateReady = true;
      window.__hueGateReadyMs = Number(performance.now().toFixed(1));
      scheduleBackground3DBoot();
      // 智慧電視瀏覽器（Samsung Tizen / SmartTV / WebOS / Android TV 或網址帶 ?tv / ?rgb）自動免密碼解鎖進場
      const isTvUrl = /[?&#](tv|rgb)\\b/i.test(location.search + location.hash);
      const isTvUa = /SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple/i.test(navigator.userAgent);
      const isTizenObj = typeof window.tizen !== "undefined" || typeof window.webapis !== "undefined";
      if (isTvUrl || isTvUa || isTizenObj) {{
        completeUnlock();
      }}
    }})();
  </script>
"""


def play_release_version(html, assets_dir):
    """Identify the served HTML, its content-addressed UI script and local media."""
    digest = hashlib.sha256(html.encode("utf-8"))
    for directory, pattern in ((Path(assets_dir), "*.webp"),
                               # Only the shipped statues, skeletons and heart affect this release.
                               (Path(assets_dir), "conquest-david*.glb"),
                               (Path(assets_dir), "conquest-thinker*.glb"),
                               (Path(assets_dir), "conquest-venus*.glb"),
                               (Path(assets_dir), "conquest-heart.glb"),
                               (Path(REPO_ROOT, "audio"), "*.mp3"),
                               (Path(REPO_ROOT, "lyrics"), "*.lrc")):
        for path in sorted(directory.glob(pattern)):
            digest.update(path.name.encode("utf-8"))
            if path.suffix == ".lrc":
                digest.update(hashlib.sha256(path.read_text(encoding="utf-8").encode("utf-8")).digest())
            else:
                with path.open("rb") as media:
                    digest.update(hashlib.file_digest(media, "sha256").digest())
    return "v" + digest.hexdigest()[:8]


def sync_majesty_lyrics(html):
    """Keep the player's display and seek targets on the same 03.lrc timeline."""
    lines, times = [], []
    for line in Path(REPO_ROOT, "lyrics", "03.lrc").read_text(encoding="utf-8-sig").splitlines():
        if not line.strip():
            continue
        match = re.fullmatch(r"\[(\d+):([0-5]\d(?:\.\d+)?)\](.+)", line)
        if not match:
            raise ValueError("Invalid 03.lrc line: " + line)
        seconds = round(60 * int(match[1]) + float(match[2]), 3)
        if times and seconds <= times[-1]:
            raise ValueError("03.lrc timestamps must increase")
        times.append(seconds)
        lines.append(match[3].strip())
    if not lines:
        raise ValueError("Empty 03.lrc")
    key = "const ALBUM_TRACKS = "
    start = html.index(key) + len(key)
    tracks, end = json.JSONDecoder().raw_decode(html, start)
    track, = (row for row in tracks if row["num"] == "03")
    track.update(lyrics=lines, lyricTimes=times)
    payload = json.dumps(tracks, ensure_ascii=False).replace("</", "<\\/")
    return html[:start] + payload + html[end:]


def remove_album_shuffle(html):
    """Keep the studio controls intact but play the published album in track order."""
    html = re.sub(r'<button [^>]*id="btnPlayerShuffle".*?</button>', '', html, count=1, flags=re.S)
    html = re.sub(r'(?m)^ *(?:const (?:btnShuffle|dotShuffle) =|let isShuffle =|if \(btnShuffle\) btnShuffle\.).*\n', '', html)
    html = re.sub(r'(?ms)^( +)if \(btnShuffle\) \{.*?(?=^\1if \(btnRepeat\) \{)', '', html)
    html = re.sub(r'if \(isShuffle\) \{.*?\} else if \(repeatMode', 'if (repeatMode', html, count=1, flags=re.S)
    html = html.replace('isShuffle || ', '').replace('updateShuffleRepeatColors', 'updateRepeatColors')
    html = html.replace('#dotShuffleActive, ', '').replace('Upper Row: Shuffle /', 'Transport:')
    if 'Shuffle' in html or 'btnPlayerRepeat' not in html:
        raise RuntimeError('Unexpected album playback controls')
    return html


def build_play_edition(src_html=DEFAULT_SRC_HTML, out_html=DEFAULT_OUT_HTML, assets_dir=DEFAULT_ASSETS_DIR, lyric_source_dir=None, stats_out=None):
    with open(src_html, encoding="utf-8") as f:
        html = f.read()
    orig_size = len(html.encode("utf-8"))
    html = sync_majesty_lyrics(html)
    # Hold the instrumental intro until 08's first timed line, including on rewind.
    html = html.replace("track.num === '05' && (sec || 0) < times[0]",
                        "(track.num === '05' || track.num === '08') && (sec || 0) < times[0]", 1)

    # 1. 更新標題與 viewport-fit=cover
    title_old = "<title>hue 精裝專輯 — 3D 結構打樣互動模型</title>"
    assert title_old in html, "找不到原始 <title>"
    html = html.replace(title_old, "<title>hue · 3D Album Player</title>", 1)

    vp_old = '<meta name="viewport" content="width=device-width, initial-scale=1.0" />'
    assert vp_old in html, "找不到原始 viewport"
    html = html.replace(
        vp_old,
        '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />\n'
        '  <meta name="theme-color" content="#e2e5ea" />',
        1,
    )

    # 1.2 移除 <head> 同步阻塞 Three.js 標籤（改由背景非阻塞延後載入），並將 Google Fonts 改為非阻塞載入
    three_cdn_tag = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    assert html.count(three_cdn_tag) == 1, f"預期 Three.js CDN 標籤出現 1 次，實際 {html.count(three_cdn_tag)}"
    html = html.replace(three_cdn_tag, "<!-- Three.js deferred & loaded asynchronously after gate interactive -->", 1)

    fonts_link_old = '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">'
    assert html.count(fonts_link_old) == 1, "找不到 Google Fonts <link>"
    fonts_link_nonblock = (
        '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" '
        'rel="stylesheet" media="print" onload="this.media=\'all\'">'
        '<noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet"></noscript>'
    )
    html = html.replace(fonts_link_old, fonts_link_nonblock, 1)

    # 2. 驗證 9 首音軌維持根目錄相對路徑 audio/01.mp3..09.mp3
    for i in range(1, 10):
        expected_audio = f'"audio": "audio/{i:02d}.mp3"'
        assert expected_audio in html, f"找不到音軌路徑 {expected_audio}"

    # 3. 暴露控制柄供密碼門與首頁按鈕控制真實播放
    ctrl_anchor = "      window.setMusicMode = setMusicMode;\n      window.loadTrack = loadTrack;"
    assert ctrl_anchor in html, "找不到 window.setMusicMode 控制錨點"
    html = html.replace(
        ctrl_anchor,
        ctrl_anchor + "\n      window.__huePlayControls = { setPlayingState, seekToTime, scheduleNextPreload: __scheduleNextTrackPreload };",
        1,
    )

    # 4. 抽取內嵌 RGB 分層向量 Logo 後，替換重複之 #hueLogoImg SVG，並安全移除 13 個工程 UI HTML 區塊
    logo_svg = build_inline_gate_logo_svg()
    hue_logo_pat = re.compile(r'(<img\s+id="hueLogoImg"\s+src=")data:image/svg\+xml[^"]+(")')
    html, hue_logo_cnt = hue_logo_pat.subn(rf'\g<1>{TINY_PNG}\g<2>', html, count=1)
    assert hue_logo_cnt == 1, f"預期替換 #hueLogoImg SVG 1 次，實際 {hue_logo_cnt}"

    html, removed_dev_blocks = strip_dev_ui_html_blocks(html)
    html = apply_safe_dom_guards(html)

    # 4.5 取消 3D 攝影棚背景牆、網格與一般陰影，保留 groundGroup 承載音樂模式專屬 3D 透明地板焦散
    assert html.count("showBackdrop: true,") == 1
    html = html.replace("showBackdrop: true,", "showBackdrop: false,", 1)
    assert html.count("groundGroup.add(cycloramaMesh);") == 1
    html = html.replace(
        "groundGroup.add(cycloramaMesh);",
        "groundGroup.add(cycloramaMesh);\n      cycloramaMesh.visible = false;",
        1,
    )
    assert html.count("groundGroup.add(shadowMesh);") == 1
    html = html.replace(
        "groundGroup.add(shadowMesh);",
        "groundGroup.add(shadowMesh);\n      shadowMesh.visible = false;",
        1,
    )
    assert html.count("contentShadowMesh.visible = true;") == 1
    html = html.replace(
        "contentShadowMesh.visible = true;",
        "contentShadowMesh.visible = (state.showBackdrop !== false);",
        1,
    )

    # Keep the shadow and decal coincident for Three r128's transparent sort.
    # Preserve the physical offset in geometry, with the shadow's mesh ID first.
    sticker_shadow = re.search(
        r"      // 晶貼接觸環境遮蔽陰影層[^\n]*\n.*?      stickerGroup\.add\(stickerShadowMesh\);\n\n",
        html, re.DOTALL,
    )
    assert sticker_shadow is not None
    shadow_block = sticker_shadow.group()
    shadow_offset = (
        "new THREE.PlaneGeometry(131.0, 131.0), stickerShadowMat);\n"
        "      stickerShadowMesh.position.set(0.40, -0.55, -0.06);"
    )
    assert shadow_block.count(shadow_offset) == 1
    sorted_shadow = shadow_block.replace(
        shadow_offset,
        "new THREE.PlaneGeometry(131.0, 131.0).translate(0.40, -0.55, -0.06), stickerShadowMat);",
    )
    html = html.replace(shadow_block, "", 1)
    sticker_mesh = "      const stickerVectorMesh = new THREE.Mesh(stickerVectorGeometry, stickerMaterial);"
    assert html.count(sticker_mesh) == 1
    html = html.replace(sticker_mesh, sorted_shadow + sticker_mesh, 1)

    # 4.6 音樂模式中滑鼠滾輪改為 3D 相機放大縮小
    music_wheel_old = """      // Enhancement 5: Tactile 3D CD Turntable Jog-Wheel & Shift-Drag Scrubbing in Music Mode
      if (typeof renderer !== 'undefined' && renderer && renderer.domElement) {
        renderer.domElement.addEventListener('wheel', function (e) {
          if (!document.body.classList.contains('music-mode')) return;
          if (e.ctrlKey || e.altKey || e.metaKey) return; // Allow Ctrl/Alt + wheel to zoom camera if desired
          e.preventDefault();
          e.stopImmediatePropagation();
          const deltaRad = -e.deltaY * 0.0038;
          window.jog3dCdTurntable(deltaRad);
          if (typeof window.scrubMusicByDeltaSec === 'function') {
            window.scrubMusicByDeltaSec(e.deltaY * 0.018);
          }
        }, { capture: true, passive: false });
      }"""
    assert html.count(music_wheel_old) == 1
    html = html.replace(
        music_wheel_old,
        "      // Music mode mouse wheel uses native 3D camera zoom (targetSpherical.radius)",
        1,
    )

    # Horizontal touch gestures in music view navigate the two camera presets.
    touch_replacements = (
        ("      let touchCount = 0;", "      let touchCount = 0;\n      let musicSwipe = null;"),
        ("          // Check if touch begins on R10 pull tab", """          musicSwipe = document.body.classList.contains('music-mode') && tx > 18 && tx < innerWidth - 18 ? 'pending' : null;
          if (musicSwipe) return;
          // Check if touch begins on R10 pull tab"""),
        ("          touchStartDist = Math.hypot(", """          musicSwipe = null;
          touchStartDist = Math.hypot("""),
        ("          targetSpherical.theta -= dx * 0.0058;", """          if (musicSwipe === 'pending') {
            const x = Math.abs(touchPrevPos.x - touchDownPos.x);
            const y = Math.abs(touchPrevPos.y - touchDownPos.y);
            if (Math.max(x, y) < 10) return;
            musicSwipe = x > 1.3 * y ? 'horizontal' : 'vertical';
          }
          if (musicSwipe === 'horizontal') {
            if (e.cancelable) e.preventDefault();
            return;
          }
          if (!musicSwipe) targetSpherical.theta -= dx * 0.0058;"""),
        ("          if (dist < 15 && dt < 450) {", """          if (musicSwipe === 'horizontal') {
            const dx = touchPrevPos.x - touchDownPos.x;
            const dy = touchPrevPos.y - touchDownPos.y;
            if (Math.abs(dx) >= Math.min(78, innerWidth * 0.18) && Math.abs(dx) > 1.3 * Math.abs(dy)
              && document.body.classList.contains('music-mode')) {
              const next = dx < 0 ? 'pet' : 'cd';
              if (window.__mobileMusicView !== next || document.body.classList.contains('hue-prism-only')) window.setMobileMusicView(next);
            }
          } else if (musicSwipe !== 'vertical' && dist < 15 && dt < 450) {"""),
    )
    for old, new in touch_replacements:
        assert html.count(old) == 1, old
        html = html.replace(old, new, 1)
    touch_pan = r"          const panScale = targetSpherical.radius \* 0.0014;\s+targetSpherical.target.x -= pdx \* panScale;\s+targetSpherical.target.y \+= pdy \* panScale;"
    html, touch_pan_count = re.subn(touch_pan, """          // Translate the camera opposite the gesture in screen space.
          camera.updateMatrixWorld();
          const basis = camera.matrixWorld.elements;
          const halfFov = THREE.MathUtils.degToRad(camera.getEffectiveFOV() / 2);
          const worldPerPixel = 2 * camSpherical.radius * Math.tan(halfFov) / Math.max(1, container.clientHeight);
          targetSpherical.target.x += (pdy * basis[4] - pdx * basis[0]) * worldPerPixel;
          targetSpherical.target.y += (pdy * basis[5] - pdx * basis[1]) * worldPerPixel;
          targetSpherical.target.z += (pdy * basis[6] - pdx * basis[2]) * worldPerPixel;""", html)
    assert touch_pan_count == 1
    touch_end = re.compile(r"(        touchStartDist = 0;\s+touchCount = e.touches.length;\s+}\);)")
    html, touch_end_count = touch_end.subn(r"""        musicSwipe = null;
\1
      window.addEventListener('touchcancel', function () {
        musicSwipe = null;
        touchCount = 0;
        touchStartDist = 0;
        isHandleDrag = false;
      });""", html)
    assert touch_end_count == 1

    # 4.7 防止 Ctrl+R / Cmd+R / Alt+R 穿透到底層快捷鍵並鎖定白光
    keydown_guard_old = "if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;"
    assert html.count(keydown_guard_old) == 1
    html = html.replace(
        keydown_guard_old,
        keydown_guard_old + "\n        if (e.ctrlKey || e.metaKey || e.altKey) return;",
        1,
    )

    set_light_old = "function setLightingMode(mode, instant) {"
    assert html.count(set_light_old) == 1
    html = html.replace(
        set_light_old,
        set_light_old + "\n        mode = 'white';",
        1,
    )

    # Home 08: extract the disc along the upper-right diagonal in the rear view.
    # Keep the disc in front of the sleeve, independent of its spin animation.
    for old, new in (
        ("THREE.MathUtils.lerp(-155 * explodeHRatio, 150, K),\n          THREE.MathUtils.lerp(0, 85, K) + 120 * S,",
         "THREE.MathUtils.lerp(-155 * explodeHRatio, 150, K) - 44 * S,\n          THREE.MathUtils.lerp(0, 85, K) + 41 * S,"),
        ("THREE.MathUtils.lerp(0, -0.56, S)", "THREE.MathUtils.lerp(0, -0.085, S)"),
        (" - 18 * S - 16 * O", " - 23 * S - 16 * O"),
    ):
        assert html.count(old) == 1, old
        html = html.replace(old, new, 1)
    spin = html.index("cdSpinAngle -= 0.012 * _cdShowRatio;")
    bob = html.index("          if (cdDiscGroup) {", spin)
    end_bob = html.index("          }", bob)
    assert "_baseCdY" in html[bob:end_bob]
    html = html[:spin] + "cdSpinAngle -= 0.55 * dt * _cdShowRatio;\n" + html[end_bob + len("          }\n"):]
    # The home showcase advances by elapsed time. Avoid adding the player's
    # per-frame velocity on top, while preserving the music view and manual jog.
    velocity = "window.set3dCdSpinVelocity(targetSpin);"
    assert html.count(velocity) == 1
    html = html.replace(velocity, """const halfDisc = window.hueViewer && window.hueViewer.state.cdShowcase > 0 &&
              !document.body.classList.contains('music-mode');
            window.set3dCdSpinVelocity(halfDisc ? 0 : targetSpin);""", 1)
    resize = "      function handleResize() {"
    assert html.count(resize) == 1
    html = html.replace(resize, """      let halfDiscPhase = 0;
      function frameHalfDisc(w,h) {
        halfDiscPhase = 0;
        const narrow = w < h;
        const gap = Math.min(.38, 250 / h);
        const radius = Math.max(385, 264 / (1-gap), 310*h/w);
        targetSpherical.radius = Math.min(880, radius);
        targetSpherical.theta = Math.PI - (narrow ? .18 : .28);
        targetSpherical.phi = narrow ? 1.36 : 1.28;
        targetSpherical.target.set(-17, h <= 480 ? -26 : -43, -21);
      }
""" + resize, 1)

    # 4.8 新增第 8、9 個 3D 視圖 (back_cd / fan_orbit) 配合 9 首歌
    knolling_end_old = "if (window.innerWidth >= 768) { toggle3DLabels(true); } else { toggle3DLabels(false); }\n\n\n\n\n\n\n\n        }"
    assert html.count(knolling_end_old) == 1
    extra_modes_js = """
        } else if (mode === 'back_cd') {
          state.petOrientation = 'horizontal';
          const selOrient = document.getElementById('selectPetOrientation');
          if (selOrient) selOrient.value = 'horizontal';
          setKinematicTarget(0, 0, 0, 0, 0, 0, instant);
          targetKinematics.cdShowcase = 100;
          if (instant) {
            state.cdShowcase = 100;
            updateKinematics();
          } else {
            isTweeningKinematics = true;
          }
          frameHalfDisc(innerWidth, innerHeight);
          selectComponent('cdDisc');
        } else if (mode === 'fan_orbit') {
          state.petOrientation = 'horizontal';
          const selOrient = document.getElementById('selectPetOrientation');
          if (selOrient) selOrient.value = 'horizontal';
          setKinematicTarget(0, 0, 0, 0, 0, 0, instant);
          targetKinematics.opticStage = 100;
          if (instant) {
            state.opticStage = 100;
            updateKinematics();
          } else {
            isTweeningKinematics = true;
          }
          targetSpherical.radius = 620;
          targetSpherical.theta = 0.22;
          targetSpherical.phi = 1.24;
          targetSpherical.target.set(0, 12, 0);
          selectComponent('petFolder');
        }"""
    html = html.replace(
        knolling_end_old,
        "if (window.innerWidth >= 768) { toggle3DLabels(true); } else { toggle3DLabels(false); }" + extra_modes_js,
        1,
    )

    dock_knolling_old = '<button type="button" data-mode="knolling" data-tooltip="07 極致擺盤矩陣" class="mode-btn w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-600 transition">\n                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>\n              </button>'
    assert html.count(dock_knolling_old) == 1
    extra_dock_btns = """
              <button type="button" data-mode="back_cd" class="mode-btn w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-600 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>
              </button>
              <button type="button" data-mode="fan_orbit" class="mode-btn w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-600 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/></svg>
              </button>"""
    html = html.replace(dock_knolling_old, dock_knolling_old + extra_dock_btns, 1)

    projection = "        camera.aspect = w / h;\n"
    assert html.count(projection) == 1
    html = html.replace(projection, projection + (
        "        if (targetKinematics.cdShowcase === 100 && !document.body.classList.contains('music-mode')) frameHalfDisc(w,h);\n"
        "        camera.zoom = !document.body.classList.contains('music-mode') && (w <= 430 || (w < 768 && h <= 680))"
        " ? (w <= 360 || h <= 680 ? 0.86 : 0.9) : 1;\n"
        # Reserve the RGB hint and transport rows on short landscape covers.
        "        if (w > h && h <= 480 && !document.body.classList.contains('music-mode')) {\n"
        "          camera.zoom = Math.max(.36, Math.min(.84, (h - 216) / (.69 * h)));\n"
        "          camera.setViewOffset(w, h, 0, 34, w, h);\n"
        "        } else if (camera.view && camera.view.enabled) camera.clearViewOffset();\n"
    ), 1)

    # Leave room above the transport for the tall, extended sleeve in portrait.
    pullout_radius = "targetSpherical.radius = 430;"
    assert html.count(pullout_radius) == 1
    html = html.replace(pullout_radius,
        "targetSpherical.radius = innerWidth < 768 && innerHeight > innerWidth ? 520 : 430;", 1)

    mob_modes_old = "const mobilePresetModes = ['assembled', 'pullout', 'unfold', 'exploded', 'exploded_h', 'petfold', 'knolling'];"
    assert html.count(mob_modes_old) == 1
    html = html.replace(
        mob_modes_old,
        "const mobilePresetModes = ['assembled', 'pullout', 'unfold', 'exploded', 'exploded_h', 'petfold', 'knolling', 'back_cd', 'fan_orbit'];",
        1,
    )

    load_track_old = "window.__hueCurrentTrack = track;"
    assert html.count(load_track_old) == 1
    html = html.replace(
        load_track_old,
        load_track_old + "\n        if (typeof window.__onHueTrackChanged === 'function') { window.__onHueTrackChanged(currentTrackIdx, track, !!autoPlay); }",
        1,
    )

    # 4.85 延後 3D 主引擎 IIFE 包裝（不於 parse 時立即執行 WebGL）
    three_iife_start = "  <script>\n\n\n\n\n\n\n\n    (function () {\n\n\n\n\n\n\n\n      // Scale: 1 Three.js unit = 1 mm"
    assert html.count(three_iife_start) == 1, "找不到 3D 主腳本 IIFE 起點"
    html = html.replace(
        three_iife_start,
        "  <script id=\"hue3DEngineScript\">\n    window.__initHue3DEngine = function () {\n      if (window.__hue3DEngineInited) return;\n      window.__hue3DEngineInited = true;\n      // Scale: 1 Three.js unit = 1 mm",
        1,
    )
    three_iife_end = "      setBackgroundMode('white');\n      animate();\n\n\n\n\n\n\n\n    })();"
    assert html.count(three_iife_end) == 1, "找不到 3D 主腳本 IIFE 結尾"
    html = html.replace(
        three_iife_end,
        "      setBackgroundMode('white');\n      __scheduleAnimate();\n    };",
        1,
    )

    # 4.9 外置 24 張 WebP（歌詞 9 張 1536 無損 + LYRIC_5_BACK 64x64 透明）
    html, exported_assets = optimize_embedded_textures(html, assets_dir, lyric_source_dir=lyric_source_dir)

    # 4.95 Round 1 + Round 2 3D/GPU/CPU/Geometry/Audio 深度優化
    mobile_early_init = """const __isMobileDevice = (window.innerWidth < 768) || ('ontouchstart' in window && Math.min(window.screen.width, window.screen.height) < 900);
      const __isSmartTV = !!window.__isHueSmartTV;
      const __isLowPowerGPU = __isMobileDevice || __isSmartTV;
      window.__isHueMobileDevice = __isMobileDevice;
      window.__isHueSmartTV = __isSmartTV;
      if (__isSmartTV && document.body) document.body.classList.add('is-smart-tv');
      let __lastTvRenderMs = 0;
      window.__hueWakeUntil = performance.now() + 2600;
      let __animateRafId = null;
      function __scheduleAnimate() {
        if (__animateRafId !== null || window.__hueGLPaused || window.__hueLyricsOnly) return;
        __animateRafId = requestAnimationFrame(animate);
      }
      window.__sleepHue3D = function() {
        if (__animateRafId !== null) {
          cancelAnimationFrame(__animateRafId);
          __animateRafId = null;
        }
        window.__hueWakeUntil = 0;
        window.__hueForceRender = false;
      };
      window.__wakeHue3D = function(ms) {
        window.__hueWakeUntil = Math.max(window.__hueWakeUntil || 0, performance.now() + (ms || 1800));
        window.__hueIdleFrames = 0;
        window.__hueForceRender = true;
        if (!document.hidden && !document.body.classList.contains('rgb-lightbox-open')) {
          __scheduleAnimate();
        }
      };
      function __stripPhysProps(p) {
        const out = Object.assign({}, p);
        delete out.clearcoat;
        delete out.clearcoatMap;
        delete out.clearcoatRoughness;
        delete out.clearcoatRoughnessMap;
        delete out.clearcoatNormalMap;
        delete out.clearcoatNormalScale;
        delete out.reflectivity;
        delete out.sheen;
        delete out.sheenRoughness;
        delete out.sheenColor;
        delete out.ior;
        delete out.thickness;
        delete out.transmission;
        delete out.transmissionMap;
        delete out.attenuationColor;
        delete out.attenuationDistance;
        delete out.specularIntensity;
        delete out.specularColor;
        return out;
      }
      function __mkMobBasicFront(p) {
        if (!__isLowPowerGPU) {
          const lp = Object.assign({}, p, { clearcoat: 0, side: THREE.FrontSide, envMapIntensity: 0.25 });
          return new THREE.MeshPhysicalMaterial(lp);
        }
        return new THREE.MeshBasicMaterial({
          color: 0xf1f5f9,
          transparent: true,
          opacity: 0.055,
          depthWrite: false,
          side: THREE.FrontSide
        });
      }
      function __mkLyricInkMat(p) {
        const stdP = __stripPhysProps(p);
        delete stdP.envMap;
        delete stdP.envMapIntensity;
        stdP.alphaTest = 0.02;
        return new THREE.MeshStandardMaterial(stdP);
      }
      function __mkMobStdNoEnv(p) {
        if (!__isLowPowerGPU) return new THREE.MeshPhysicalMaterial(p);
        const stdP = __stripPhysProps(p);
        delete stdP.envMap;
        delete stdP.envMapIntensity;
        return new THREE.MeshStandardMaterial(stdP);
      }
      function __mkMobStdAlpha(p) {
        if (!__isLowPowerGPU) return new THREE.MeshPhysicalMaterial(p);
        const stdP = __stripPhysProps(p);
        if (__isSmartTV) { delete stdP.envMap; delete stdP.envMapIntensity; }
        stdP.alphaTest = 0.015;
        return new THREE.MeshStandardMaterial(stdP);
      }
      function __mkMobStd(p) {
        if (!__isLowPowerGPU) return new THREE.MeshPhysicalMaterial(p);
        const stdP = __stripPhysProps(p);
        if (__isSmartTV) { delete stdP.envMap; delete stdP.envMapIntensity; }
        return new THREE.MeshStandardMaterial(stdP);
      }
      function __loadTextTexture(url) {
        const loader = new THREE.TextureLoader();
        loader.__isTextHiRes = true;
        const texture = loader.load(url);
        const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;
        texture.anisotropy = Math.min(__isLowPowerGPU ? 4 : 8, maxAniso);
        return texture;
      }
      if (typeof THREE !== 'undefined' && THREE.TextureLoader && !THREE.TextureLoader.prototype.__hueWrappedLoad) {
        const __origTexLoad = THREE.TextureLoader.prototype.load;
        THREE.TextureLoader.prototype.__hueWrappedLoad = true;
        THREE.TextureLoader.prototype.load = function(url, onLoad, onProgress, onError) {
          const skipDownsample = !__isSmartTV && !!(this && (this.__isLyricHiRes || this.__isTextHiRes));
          const tex = __origTexLoad.call(this, url, function(loadedTex) {
            try {
              const img = loadedTex && loadedTex.image;
              if (__isLowPowerGPU && img && !skipDownsample) {
                const w = img.naturalWidth || img.videoWidth || img.width || 0;
                const h = img.naturalHeight || img.videoHeight || img.height || 0;
                const maxDim = Math.max(w, h);
                const minDim = Math.max(1, Math.min(w, h));
                const isRibbon = (maxDim / minDim) > 3.5;
                const cap = isRibbon ? 768 : 512;
                if (maxDim > cap) {
                  const scale = cap / maxDim;
                  const dw = Math.max(1, Math.round(w * scale));
                  const dh = Math.max(1, Math.round(h * scale));
                  const cvs = document.createElement('canvas');
                  cvs.width = dw;
                  cvs.height = dh;
                  const ctx = cvs.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(img, 0, 0, dw, dh);
                    loadedTex.image = cvs;
                    loadedTex.anisotropy = 1;
                    loadedTex.needsUpdate = true;
                  }
                }
              }
            } catch (e) {}
            if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1200);
            if (typeof onLoad === 'function') onLoad(loadedTex);
          }, onProgress, onError);
          if (__isLowPowerGPU && tex && !skipDownsample) tex.anisotropy = 1;
          return tex;
        };
      }
      const renderer = new THREE.WebGLRenderer({ antialias: !__isLowPowerGPU, alpha: true, powerPreference: 'high-performance' });
      window.__hueAntialiasEnabled = !__isLowPowerGPU;""" + build_geometry_merge_helper_js()

    mobile_cyc_glsl = """if (uMusicOpticMix > 0.001) {
                vec3 viewRay = normalize(vCycWorldPos - cameraPosition);
                vec3 albumDir = normalize(vec3(0.0, 2.0, 0.0) - cameraPosition);
                vec3 camRight = normalize(cross(albumDir, vec3(0.0, 1.0, 0.0)));
                vec3 camUp = cross(camRight, albumDir);
                vec2 bgUv = vec2(dot(viewRay - albumDir, camRight), dot(viewRay - albumDir, camUp));
                float rBg = length(bgUv * vec2(0.92, 1.0));
                float wallHeightMask = smoothstep(-64.0, 35.0, vCycWorldPos.y);
                float distHorizonMask = smoothstep(260.0, 1400.0, length(vCycWorldPos.xz));
                float turrellGanzfeld = clamp(max(wallHeightMask, distHorizonMask), 0.0, 1.0);
                outgoingLight = mix(outgoingLight, mix(outgoingLight, uStudioBgColor, 0.82), turrellGanzfeld * uMusicOpticMix);
                float backdropMask = smoothstep(-0.22, 0.02, bgUv.y);
                float haloCore = exp(-rBg * rBg * 8.65);
                vec3 turrellHaloRgb = mix(uCausticColorA, uCausticColorB, clamp(bgUv.x * 0.8 + 0.5, 0.0, 1.0));
                outgoingLight = mix(outgoingLight, mix(vec3(1.0), turrellHaloRgb, 0.34), haloCore * backdropMask * 0.36 * uMusicOpticMix);
              }
              if (uMusicHorizonMix > 0.001 && vCycWorldPos.y < -64.2) {
                vec2 dBox = max(abs(vCycWorldPos.xz) - vec2(66.5, 7.5), 0.0);
                float distBox = length(dBox);
                float boxAO = smoothstep(28.0, 0.0, distBox) * 0.35;
                float boxCore = smoothstep(4.0, 0.0, distBox) * 0.42;
                vec2 cardRel = vCycWorldPos.xz - vec2(-134.0, -6.0);
                vec2 cardRot = vec2(cardRel.x * 0.9664 + cardRel.y * 0.2571, cardRel.x * (-0.2571) + cardRel.y * 0.9664);
                vec2 dCard = max(abs(cardRot) - vec2(54.0, 2.0), 0.0);
                float cardAO = smoothstep(22.0, 0.0, length(dCard)) * 0.14;
                float totalContactAO = clamp(boxAO + boxCore + cardAO, 0.0, 0.58);
                outgoingLight *= (1.0 - totalContactAO * uMusicHorizonMix);
              }
              gl_FragColor = vec4( outgoingLight, diffuseColor.a );"""

    upd_orders_old = """      function updateLyricSheetRenderOrders() {
        if (!lyricSheetPrintPairs || lyricSheetPrintPairs.length === 0 || !camera) return;

        scene.updateMatrixWorld();

        const isDockActive = (state.lyricDockTarget && state.lyricDockTarget !== 'none');
        const dockedSheetIdx = isDockActive ? (state.lyricDockSheet - 1) : -1;
        const isBackLayer = (state.lyricDockLayer === 'back');

        const camPos = camera.position;
        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);

        // 第一級：卡片間深度排序（Card-Level Sorting）
        const cardDistances = [];
        const tempWp = new THREE.Vector3();
        for (let i = 0; i < 5; i++) {
          const sheetGroup = lyricMeshes[i];
          if (!sheetGroup || !sheetGroup.visible) continue;
          sheetGroup.getWorldPosition(tempWp);
          const dist = tempWp.clone().sub(camPos).dot(camDir);
          cardDistances.push({ index: i, dist: dist, isDocked: (i === dockedSheetIdx) });
        }"""

    upd_orders_new = """      const _lyricCamDir = new THREE.Vector3();
      const _lyricTempWp = new THREE.Vector3();
      const _lyricDiffWp = new THREE.Vector3();
      const _lyricCamLocal = new THREE.Vector3();
      const _lyricCardDistances = [];
      function updateLyricSheetRenderOrders() {
        if (!lyricSheetPrintPairs || lyricSheetPrintPairs.length === 0 || !camera) return;

        if (typeof albumRoot !== 'undefined' && albumRoot) albumRoot.updateMatrixWorld();
        camera.updateMatrixWorld();

        const isDockActive = (state.lyricDockTarget && state.lyricDockTarget !== 'none');
        const dockedSheetIdx = isDockActive ? (state.lyricDockSheet - 1) : -1;
        const isBackLayer = (state.lyricDockLayer === 'back');

        const camPos = camera.position;
        const camDir = _lyricCamDir;
        camera.getWorldDirection(camDir);

        const cardDistances = _lyricCardDistances;
        cardDistances.length = 0;
        const tempWp = _lyricTempWp;
        for (let i = 0; i < 5; i++) {
          const sheetGroup = lyricMeshes[i];
          if (!sheetGroup || !sheetGroup.visible) continue;
          sheetGroup.getWorldPosition(tempWp);
          const dist = _lyricDiffWp.subVectors(tempWp, camPos).dot(camDir);
          cardDistances.push({ index: i, dist: dist, isDocked: (i === dockedSheetIdx) });
        }"""

    # 第 1 項：歌詞貼圖背景分批載入（優先第 1 張 1536 無損，其餘 2 張一批背景載入，切歌時立即插隊優先載入）
    lyric_loader_old = """      function loadLyricPrintMat(dataUri, isBackFace, inkColorId, sheetIdx) {
        const tex = lyricTexLoader.load(dataUri);
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = Math.min(8, maxAniso);"""

    lyric_loader_new = """      const __lyricBatchQueue = [];
      let __lyricBatchTimer = null;
      let __lyricBatchAccelerated = false;
      let __lyricLoadedCount = 0;
      const __lyricTotalExpected = 10;
      const __lyricEmptyPixel = new Uint8Array([0, 0, 0, 0]);
      function __makePlaceholderTex() {
        const pt = new THREE.DataTexture(__lyricEmptyPixel, 1, 1, THREE.RGBAFormat);
        pt.needsUpdate = true;
        return pt;
      }
      function __runOneLyricLoad(task) {
        if (!task || task.started) return;
        task.started = true;
        const loaded = lyricTexLoader.load(task.url, function (t) {
          t.generateMipmaps = true;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          t.anisotropy = __isMobileDevice ? Math.min(4, maxAniso) : Math.min(8, maxAniso);
          task.mat.map = t;
          task.mat.needsUpdate = true;
          if (task.placeholderTex && task.placeholderTex !== t) {
            try { task.placeholderTex.dispose(); } catch (e) {}
            task.placeholderTex = null;
          }
          __lyricLoadedCount++;
          if (__lyricLoadedCount >= __lyricTotalExpected) {
            window.__hueAllLyricTexturesLoaded = true;
          }
          if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1200);
        });
        loaded.generateMipmaps = true;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.anisotropy = __isMobileDevice ? Math.min(4, maxAniso) : Math.min(8, maxAniso);
      }
      function __pumpLyricBatchQueue() {
        __lyricBatchTimer = null;
        let dispatched = 0;
        const batchSize = __lyricBatchAccelerated ? 4 : 2;
        while (__lyricBatchQueue.length > 0 && dispatched < batchSize) {
          const item = __lyricBatchQueue.shift();
          if (item && !item.started) {
            __runOneLyricLoad(item);
            dispatched++;
          }
        }
        if (__lyricBatchQueue.length > 0) {
          __lyricBatchTimer = setTimeout(__pumpLyricBatchQueue, __lyricBatchAccelerated ? 20 : 75);
        }
      }
      window.__accelerateLyricBatchLoad = function () {
        __lyricBatchAccelerated = true;
        if (__lyricBatchQueue.length > 0) {
          if (__lyricBatchTimer !== null) {
            clearTimeout(__lyricBatchTimer);
            __lyricBatchTimer = null;
          }
          __pumpLyricBatchQueue();
        }
      };
      window.__prioritizeLyricSheetForTrack = function (trackIdx) {
        const targetSheet = Math.floor((trackIdx || 0) / 2);
        for (let i = __lyricBatchQueue.length - 1; i >= 0; i--) {
          if (__lyricBatchQueue[i] && __lyricBatchQueue[i].sheetIdx === targetSheet) {
            const urgent = __lyricBatchQueue.splice(i, 1)[0];
            __runOneLyricLoad(urgent);
          }
        }
      };

      function loadLyricPrintMat(dataUri, isBackFace, inkColorId, sheetIdx) {
        const isImmediate = (sheetIdx === 0);
        let tex;
        let placeholderTex = null;
        if (isImmediate) {
          tex = lyricTexLoader.load(dataUri, function () {
            __lyricLoadedCount++;
            if (__lyricLoadedCount >= __lyricTotalExpected) {
              window.__hueAllLyricTexturesLoaded = true;
            }
            if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1200);
          });
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = __isMobileDevice ? Math.min(4, maxAniso) : Math.min(8, maxAniso);
        } else {
          placeholderTex = __makePlaceholderTex();
          tex = placeholderTex;
        }"""

    lyric_mat_hook_old = "        const activeFaceUniform = { value: 0.0 };"
    lyric_mat_hook_new = """        if (!isImmediate) {
          __lyricBatchQueue.push({ url: dataUri, mat: mat, placeholderTex: placeholderTex, sheetIdx: sheetIdx, started: false });
          if (__lyricBatchTimer === null) {
            __lyricBatchTimer = setTimeout(__pumpLyricBatchQueue, 90);
          }
        }
        const activeFaceUniform = { value: 0.0 };"""

    # Preserve the original 1024px procedural CD grooves on both platforms.

    # 第 4 項：跳過 Play 版永遠隱藏的 PET 刀模線、壓痕線、摺疊參考線與 petRefGroup（維持相容 stub 零報錯）
    pet_dieline_old = """      function addPetCutOutline(parent, pts2d) {
        const pts3d = pts2d.map(function(p){ return new THREE.Vector3(p[0], p[1], petThickness / 2 + 0.05); });
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts3d), petCutLineMat);
        line.visible = false;
        parent.add(line);
        const pts3dBack = pts2d.map(function(p){ return new THREE.Vector3(p[0], p[1], -petThickness / 2 - 0.05); });
        const lineBack = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts3dBack), petCutLineMat);
        lineBack.visible = false;
        parent.add(lineBack);
        petDielineObjs.push(line, lineBack);
        return [line, lineBack];
      }
      function addPetCreaseLine(parent, x1, y1, x2, y2) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x1, y1, petThickness / 2 + 0.08),
          new THREE.Vector3(x2, y2, petThickness / 2 + 0.08)
        ]);
        const line = new THREE.Line(geo, petCreaseLineMat);
        line.computeLineDistances();
        line.renderOrder = 10;
        line.visible = false;
        parent.add(line);
        petDielineObjs.push(line);
        return line;
      }"""
    pet_dieline_new = """      function addPetCutOutline() {
        // Play 版停用工程刀模線，避免建立 30+ 隱藏 BufferGeometry 與 Line
        return [{ scale: { y: 1 } }, { scale: { y: 1 } }];
      }
      function addPetCreaseLine() {
        return { position: { y: 0 }, visible: false };
      }"""

    pet_fold_old = """      function addPetFoldGuide(parent, x1, y1, x2, y2) {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x1, y1, petThickness / 2 + 0.03),
          new THREE.Vector3(x2, y2, petThickness / 2 + 0.03)
        ]);
        const line = new THREE.Line(geometry, new THREE.LineDashedMaterial({
          color: 0x9ca3af,
          transparent: true,
          opacity: 0.0,
          dashSize: 3,
          gapSize: 3,
          depthWrite: false
        }));
        line.computeLineDistances();
        line.visible = false;
        parent.add(line);
        petFoldGuides.push(line);
        return line;
      }"""
    pet_fold_new = """      function addPetFoldGuide() {
        return { visible: false };
      }"""

    pet_ref_old = """      const petAcrylicRefMat = new THREE.MeshBasicMaterial({ color: 0x1e1b18, transparent: true, opacity: 0.78 });
      const petFrontAcrylicRef = new THREE.Mesh(new THREE.BoxGeometry(125, 131, 3), petAcrylicRefMat);
      petFrontAcrylicRef.position.set(0, 0, 2.5);
      petRefGroup.add(petFrontAcrylicRef);
      const petBackAcrylicRef = new THREE.Mesh(new THREE.BoxGeometry(125, 131, 3), petAcrylicRefMat);
      petBackAcrylicRef.position.set(0, 0, -12.5);
      petRefGroup.add(petBackAcrylicRef);
      const petRefColors = [0xef4444, 0xfacc15, 0x16a34a, 0x1e40af, 0xcbd5e1];
      const petRefZOffsets = [-1.8, -2.9, -4.0, -5.1, -7.6];
      const petRefZThick = [0.75, 0.75, 0.75, 0.75, 3.2];
      for (let i = 0; i < 5; i++) {
        const cMat = new THREE.MeshBasicMaterial({ color: petRefColors[i], transparent: true, opacity: 0.88 });
        const cMesh = new THREE.Mesh(new THREE.BoxGeometry(124, 125, petRefZThick[i]), cMat);
        cMesh.position.set(0, 0, petRefZOffsets[i]);
        petRefGroup.add(cMesh);
      }"""
    pet_ref_new = "      // Play 版略過 7 個永遠隱藏的工程 petRefGroup 幾何與材質"

    # 第 4 項：共用 PET 三原色柔光 PlaneGeometry（100% 保留原座標、renderOrder 與 pickable）
    pet_halo_old = """      const petRedPrintMesh = new THREE.Mesh(new THREE.PlaneGeometry(95.89, 95.86), petRedPrintMat);
      petRedPrintMesh.position.set(0.21, 52.87, petThickness / 2 + 0.02);
      petRedPrintMesh.renderOrder = 80;
      registerPickable(petRedPrintMesh, 'petFolder');
      topWingHinge.add(petRedPrintMesh);

      // Left Wing: GREEN HALO (95.89 x 95.86 mm at local (-76.57, -12.65) -> folded center (+14.07, -12.65))
      const petGreenPrintMesh = new THREE.Mesh(new THREE.PlaneGeometry(95.89, 95.86), petGreenPrintMat);
      petGreenPrintMesh.position.set(-76.57, -12.65, petThickness / 2 + 0.02);
      petGreenPrintMesh.renderOrder = 80;
      registerPickable(petGreenPrintMesh, 'petFolder');
      leftHinge2.add(petGreenPrintMesh);

      // Right Wing: BLUE HALO (95.89 x 95.86 mm at local (+76.94, -12.65) -> folded center (-14.44, -12.65))
      const petBluePrintMesh = new THREE.Mesh(new THREE.PlaneGeometry(95.89, 95.86), petBluePrintMat);"""
    pet_halo_new = """      const __sharedPetHaloGeo = new THREE.PlaneGeometry(95.89, 95.86);
      const petRedPrintMesh = new THREE.Mesh(__sharedPetHaloGeo, petRedPrintMat);
      petRedPrintMesh.position.set(0.21, 52.87, petThickness / 2 + 0.02);
      petRedPrintMesh.renderOrder = 80;
      registerPickable(petRedPrintMesh, 'petFolder');
      topWingHinge.add(petRedPrintMesh);

      const petGreenPrintMesh = new THREE.Mesh(__sharedPetHaloGeo, petGreenPrintMat);
      petGreenPrintMesh.position.set(-76.57, -12.65, petThickness / 2 + 0.02);
      petGreenPrintMesh.renderOrder = 80;
      registerPickable(petGreenPrintMesh, 'petFolder');
      leftHinge2.add(petGreenPrintMesh);

      const petBluePrintMesh = new THREE.Mesh(__sharedPetHaloGeo, petBluePrintMat);"""

    # 第 4 項：共用壓克力內側高光平面幾何
    inner_sheen_front_old = "const frontInnerSheen = new THREE.Mesh(new THREE.PlaneGeometry(127, 127), frontInnerSheenMat);"
    inner_sheen_front_new = "const __sharedInnerSheenGeo = new THREE.PlaneGeometry(127, 127);\n      const frontInnerSheen = new THREE.Mesh(__sharedInnerSheenGeo, frontInnerSheenMat);"
    inner_sheen_back_old = "const backInnerSheen = new THREE.Mesh(new THREE.PlaneGeometry(127, 127), backInnerSheenMat);"
    inner_sheen_back_new = "const backInnerSheen = new THREE.Mesh(__sharedInnerSheenGeo, backInnerSheenMat);"

    # Keep the backing mesh: music mode uses its shader for the circular reading halo.
    # Only the permanently hidden engineering rim geometry may be omitted.
    plate_build_old = """        const plateMatInstance = createBackingPlateMat();







        const plateMesh = new THREE.Mesh(backingPlateGeo, plateMatInstance);







        plateMesh.renderOrder = baseOrder + 1;







        plateGroup.add(plateMesh);















        const plateRimGroup = new THREE.Group();







        const plateRimFront = new THREE.LineLoop(lyricBorderGeo, backingPlateRimMat);







        plateRimFront.position.z = 0.02;
        plateRimFront.visible = false;







        const plateRimBack = new THREE.LineLoop(lyricBorderGeo, backingPlateRimMat);







        plateRimBack.position.z = -0.55;
        plateRimBack.visible = false;







        plateRimGroup.add(plateRimFront);







        plateRimGroup.add(plateRimBack);







        plateGroup.add(plateRimGroup);"""
    plate_build_new = """        const plateMatInstance = createBackingPlateMat();
        const plateMesh = new THREE.Mesh(backingPlateGeo, plateMatInstance);
        plateMesh.name = 'lyricReadingHalo_' + sheetIdx;
        plateMesh.renderOrder = baseOrder + 1;
        plateGroup.add(plateMesh);
        const plateRimGroup = null;"""

    rim_loop_old = """        const rimLoop = new THREE.LineLoop(lyricBorderGeo, lyricBorderMat); rimLoop.visible = false;







        rimLoop.renderOrder = baseOrder + 5;







        flipGroup.add(rimLoop);"""
    rim_loop_new = "        const rimLoop = null; // Optional engineering outline; preserve the pair schema."

    depth_mat_old = """          if (fTex) {







            frontMesh.customDepthMaterial = new THREE.MeshDepthMaterial({







              depthPacking: THREE.RGBADepthPacking,







              map: fTex,







              alphaTest: 0.15







            });







          }"""
    depth_mat_new = "          // Play 版已關閉 ShadowMap，略過建立未使用的 MeshDepthMaterial"

    # 第 4 項：合併 cdTrayGroup 剛體內同材質靜態幾何（40+ mesh -> 3~4 mesh），以及 cdDiscGroup 同材質同心環（6 環 -> 2 mesh）
    tray_merge_anchor = "      // 7. TRANSPARENT / SEMI-TRANSPARENT CD (透明/半透明CD Ø120 mm)"
    tray_merge_new = "      __mergeStaticMeshesInGroup(cdTrayGroup, 'cdTray', 'cdTray');\n\n      // 7. TRANSPARENT / SEMI-TRANSPARENT CD (透明/半透明CD Ø120 mm)"

    cd_annulus_merge_anchor = "      // Moulded stacking ridge on the clear hub; it is not a metal washer."
    cd_annulus_merge_new = "      __mergeStaticMeshesInGroup(cdDiscGroup, 'cdDiscAnnuli', 'cdDisc', function(m){ return m.material === cdMirrorMat || m.material === cdTrackMat; });\n\n      // Moulded stacking ridge on the clear hub; it is not a metal washer."

    # 第 3 項：事件驅動按需 animate()（完全停止無用 rAF；同時保持互動、動畫、焦散、自轉與音樂同步零退化）
    animate_start_old = "            function animate() {\n        requestAnimationFrame(animate);"
    animate_start_new = """            function animate() {
        __animateRafId = null;
        if (__isSmartTV) {
          if (typeof albumRoot !== 'undefined' && albumRoot) albumRoot.visible = false;
          if (typeof shadowMesh !== 'undefined' && shadowMesh) shadowMesh.visible = false;
          if (typeof state !== 'undefined' && state) state.autoRotate = false;
        }"""

    animate_sleep_old = "const elapsed = clock.getElapsedTime();"
    animate_sleep_new = """const elapsed = clock.getElapsedTime();
        window.__huePrewarmCount = (window.__huePrewarmCount || 0);
        const __shouldSleep3D = document.hidden || document.body.classList.contains('gate-locked') || document.body.classList.contains('rgb-lightbox-open');
        if (__shouldSleep3D && window.__huePrewarmCount >= 2) {
          return;
        }
        window.__huePrewarmCount++;"""

    animate_tail_old = "if (typeof window.tickFreeDragAnimations === \"function\") window.tickFreeDragAnimations();\n        updateLyricSheetRenderOrders();\n        renderSceneWithOpticalFilters();"
    animate_tail_new = """if (typeof window.tickFreeDragAnimations === "function") window.tickFreeDragAnimations();
        const __inMusicMode = document.body.classList.contains('music-mode');
        const __cdShowcaseActive = ((state.cdShowcase || 0) > 0.01 && !__inMusicMode);
        const __fp = camera.position.x + camera.position.y * 1.3 + camera.position.z * 1.7 +
          camera.quaternion.x * 5.0 + camera.quaternion.y * 7.0 + camera.quaternion.z * 11.0 + camera.quaternion.w * 13.0 +
          targetSpherical.theta * 3.1 + targetSpherical.phi * 3.7 + targetSpherical.radius * 0.01 +
          camSpherical.theta * 4.1 + camSpherical.phi * 4.3 + camSpherical.radius * 0.013 +
          state.pull + state.unfold + state.explode + state.explodeH + (state.knolling || 0) +
          (state.lyricsFan || 0) + (state.petFold || 0) + (state.cdShowcase || 0) + (state.opticStage || 0) +
          (typeof currentKinematics !== 'undefined' ? ((currentKinematics.pull||0) + (currentKinematics.unfold||0) + (currentKinematics.explode||0) + (currentKinematics.explodeH||0) + (currentKinematics.knolling||0) + (currentKinematics.lyricsFan||0) + (currentKinematics.petFold||0) + (currentKinematics.cdShowcase||0) + (currentKinematics.opticStage||0)) : 0) +
          cdSpinAngle + lenticularUniforms.uPhase.value +
          (window.__musicCamShiftCur || 0) + (window.__musicCamShiftTarget || 0);
        // A paused effects-only view has no visible album. Internal camera
        // easing must not keep re-rendering the same offscreen passes.
        const __stillFX = document.body.classList.contains('hue-prism-only') &&
          window.audioPlayer && window.audioPlayer.paused && !isDragging &&
          !isTweeningKinematics && !window.__hueForceRender && now > (window.__hueWakeUntil || 0);
        const __isDirty = !__stillFX && (!!window.__hueForceRender ||
          (now <= (window.__hueWakeUntil || 0)) ||
          !!isDragging ||
          (!!state.autoRotate && (typeof audioPlayer === 'undefined' || !audioPlayer.paused)) ||
          !!isTweeningKinematics ||
          (__inMusicMode && !!window.__hueIsMusicPlaying) ||
          __cdShowcaseActive ||
          !!window.__petStandaloneActive ||
          (typeof isMagneticSnapping !== 'undefined' && !!isMagneticSnapping) ||
          (Math.abs(cdAngularVelocity || 0) >= 0.0005) ||
          (window.__huePrevFp === undefined) ||
          (Math.abs(__fp - window.__huePrevFp) >= 1e-4));
        window.__hueForceRender = false;
        window.__huePrevFp = __fp;
        if (__isDirty) {
          window.__hueIdleFrames = 0;
        } else {
          window.__hueIdleFrames = (window.__hueIdleFrames || 0) + 1;
        }
        if (window.__hueIdleFrames < 25) {
          updateLyricSheetRenderOrders();
          renderHuePrismLayer();
          if (typeof window.__updateCoverTiltHintVisibility === 'function') {
            window.__updateCoverTiltHintVisibility(false);
          }
        }
        const __keepLoopAlive = (__shouldSleep3D && window.__huePrewarmCount < 2) ||
          (!__shouldSleep3D && window.__hueIdleFrames < 25);
        if (__keepLoopAlive) {
          __scheduleAnimate();
        }"""

    # 第 5 項：音訊僅優先當首（未解鎖前不載入），播放穩定後有限預載下一首（最多 1 首，去重防重複下載）
    audio_init_old = """      const audioEl = new Audio();
      audioEl.preload = 'metadata';
      window.audioPlayer = audioEl;"""

    audio_init_new = """      const audioEl = new Audio();
      audioEl.preload = 'none';
      window.audioPlayer = audioEl;

      let __loadedAudioUrl = '';
      let retryToken=-1, retryCount=0;
      let __pendingAudioUrl = '';
      let __nextPreloadTimer = null;
      let __nextPreloadArmed = false;
      const __nextPreloadEl = new Audio();
      __nextPreloadEl.preload = 'metadata';
      const __preloadedAudioSet = new Set();
      let __skippedDuplicateLoads = 0;
      __nextPreloadEl.addEventListener('error', function () {
        const failedUrl = __nextPreloadEl.getAttribute('data-url');
        if (failedUrl) __preloadedAudioSet.delete(failedUrl);
        __nextPreloadEl.removeAttribute('data-url');
      });

      window.__hueAudioPreloadState = {
        get nextFX() {
          if (repeatMode === 'one' || (repeatMode === 'off' && currentTrackIdx === ALBUM_TRACKS.length-1)) return '';
          return ALBUM_TRACKS[(currentTrackIdx+1)%ALBUM_TRACKS.length].num;
        },
        get activeUrl() { return __loadedAudioUrl; },
        get pendingUrl() { return __pendingAudioUrl; },
        get nextPreloadedUrl() { return __nextPreloadEl.getAttribute('data-url') || ''; },
        get preloadedUrls() { return Array.from(__preloadedAudioSet); },
        get skippedDuplicateLoads() { return __skippedDuplicateLoads; }
      };

      function __ensureCurrentAudioLoaded(force) {
        const url = __pendingAudioUrl;
        if (!url) return;
        if (!force && __loadedAudioUrl === url) {
          __skippedDuplicateLoads++;
          return;
        }
        __loadedAudioUrl = url;
        __preloadedAudioSet.add(url);
        audioEl.preload = 'auto';
        audioEl._loadToken = audioLoadToken;
        audioEl.src = url;
        audioEl.load();
      }

      function __tryNextTrackPreload() {
        if (!__nextPreloadArmed || !isPlaying || repeatMode === 'one' || audioEl.paused || audioEl.seeking || audioEl.readyState < 3 || audioEl.error) return;
        if (document.body.classList.contains('gate-locked')) return;
        const nextTrack = ALBUM_TRACKS[(currentTrackIdx + 1) % ALBUM_TRACKS.length];
        if ((repeatMode === 'off' && currentTrackIdx === ALBUM_TRACKS.length - 1) || !nextTrack || !nextTrack.audio || __preloadedAudioSet.has(nextTrack.audio) || nextTrack.audio === __loadedAudioUrl) {
          __nextPreloadArmed = false;
          return;
        }
        const position = audioEl.currentTime;
        const minimumAhead = Number.isFinite(audioEl.duration)
          ? Math.min(15, Math.max(0, audioEl.duration - position - 0.05)) : 15;
        const ranges = audioEl.buffered;
        for (let i = 0; i < ranges.length; i++) {
          if (ranges.start(i) > position || ranges.end(i) - position < minimumAhead) continue;
          __nextPreloadArmed = false;
          __preloadedAudioSet.add(nextTrack.audio);
          __nextPreloadEl.setAttribute('data-url', nextTrack.audio);
          __nextPreloadEl.src = nextTrack.audio;
          return;
        }
      }
      audioEl.addEventListener('progress', __tryNextTrackPreload);

      function __scheduleNextTrackPreload() {
        __nextPreloadArmed = false;
        if (__nextPreloadTimer !== null) {
          clearTimeout(__nextPreloadTimer);
          __nextPreloadTimer = null;
        }
        if (document.body.classList.contains('gate-locked')) return;
        if (!isPlaying || repeatMode === 'one') return;
        __nextPreloadTimer = setTimeout(function () {
          __nextPreloadTimer = null;
          __nextPreloadArmed = true;
          __tryNextTrackPreload();
        }, 1500);
      }"""

    load_track_audio_old = """        if (track.audio) {
          audioEl._loadToken = myToken;
          audioEl.src = track.audio;
          audioEl.load();
        } else {
          audioEl._loadToken = myToken;
          audioEl.removeAttribute('src');
        }"""

    load_track_audio_new = """        __nextPreloadArmed = false;
        if (__nextPreloadTimer !== null) {
          clearTimeout(__nextPreloadTimer);
          __nextPreloadTimer = null;
        }
        if (track.audio) {
          __pendingAudioUrl = track.audio;
          if (!document.body.classList.contains('gate-locked') || autoPlay) {
            if (__loadedAudioUrl === track.audio && audioEl.src && !audioEl.error) {
              __skippedDuplicateLoads++;
              audioEl._loadToken = myToken;
              try { audioEl.currentTime = 0; } catch (e) {}
              if (audioEl.readyState >= 1 && audioEl.duration && isFinite(audioEl.duration) && audioEl.duration > 1) {
                usingRealAudio = true;
                durationSec = audioEl.duration;
                if (timeTotEl) timeTotEl.textContent = formatTime(durationSec);
              }
            } else {
              __ensureCurrentAudioLoaded(true);
            }
          } else {
            // 密碼門鎖定前不預先下載音檔，零首請求
            audioEl._loadToken = myToken;
          }
        } else {
          __pendingAudioUrl = '';
          __loadedAudioUrl = '';
          audioEl._loadToken = myToken;
          audioEl.removeAttribute('src');
        }"""

    set_playing_old = """        if (isPlaying) {
          if (!audioErrored && audioEl.src) {
            if (audioEl.readyState >= 1 && audioEl.duration && isFinite(audioEl.duration) && audioEl.duration > 1) {
              usingRealAudio = true;
            }
            tryPlayRealAudio(audioLoadToken);
          }
        } else {
          try { audioEl.pause(); } catch (e) {}
        }"""

    set_playing_new = """        window.__hueIsMusicPlaying = !!isPlaying;
        if (isPlaying) {
          if (__pendingAudioUrl && (audioErrored || audioEl.error)) {
            audioErrored = false;
            usingRealAudio = false;
            __ensureCurrentAudioLoaded(true);
          } else if (__pendingAudioUrl && (!audioEl.src || __loadedAudioUrl !== __pendingAudioUrl)) {
            __ensureCurrentAudioLoaded(false);
          }
          if (!audioErrored && audioEl.src) {
            if (audioEl.readyState >= 1 && audioEl.duration && isFinite(audioEl.duration) && audioEl.duration > 1) {
              usingRealAudio = true;
            }
            tryPlayRealAudio(audioLoadToken);
          }
        } else {
          try { audioEl.pause(); } catch (e) {}
        }
        __scheduleNextTrackPreload();
        if (typeof window.__syncMusicLoopState === 'function') window.__syncMusicLoopState();
        if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1400);"""

    # 第 3 項：以原生 timeupdate + 條件 rAF 取代永動 60fps tickMusicPlayer
    tick_music_old = """      // Animation loop: drive 3D CD spin + lyrics progress + optical bass resonance
      function tickMusicPlayer(now) {
        requestAnimationFrame(tickMusicPlayer);"""

    tick_music_new = """      let __lastMusicUiTickMs = 0;
      let __musicRafId = null;

      function __shouldRunMusicRaf() {
        if (document.hidden || document.body.classList.contains('gate-locked') || document.body.classList.contains('rgb-lightbox-open')) {
          return false;
        }
        // Both album home and the player show the physical CD. Its playback spin
        // needs this driver even when native audio handles progress updates.
        return isPlaying;
      }

      window.__syncMusicLoopState = function () {
        if (usingRealAudio && audioEl && isFinite(audioEl.currentTime)) {
          currentTimeSec = audioEl.currentTime;
          if (!document.hidden && !document.body.classList.contains('rgb-lightbox-open')) {
            updateProgressUI();
            if (document.body.classList.contains('music-mode') || document.body.classList.contains('hue-captions-set')) {
              updateActiveLyricHighlight(false);
            }
          }
        }
        if (__shouldRunMusicRaf()) {
          if (__musicRafId === null) {
            lastTickMs = performance.now();
            __musicRafId = requestAnimationFrame(tickMusicPlayer);
          }
        } else if (__musicRafId !== null) {
          cancelAnimationFrame(__musicRafId);
          __musicRafId = null;
        }
      };

      // 原生 timeupdate 事件在背景分頁／RGB 燈箱／首頁播放時持續同步時間與歌詞，零 rAF 空轉
      audioEl.addEventListener('timeupdate', function () {
        if (!usingRealAudio) return;
        currentTimeSec = audioEl.currentTime || 0;
        if (!document.hidden && !document.body.classList.contains('rgb-lightbox-open')) {
          updateProgressUI();
          if (document.body.classList.contains('music-mode') || document.body.classList.contains('hue-captions-set')) {
            updateActiveLyricHighlight(false);
          }
        }
      });
      audioEl.addEventListener('playing', function () {
        __scheduleNextTrackPreload();
        window.__syncMusicLoopState();
      });

      // Animation loop: visible playback drives CD spin on home and music views;
      // paused, locked, hidden and RGB-lightbox states retain the sleep guards.
      function tickMusicPlayer(now) {
        __musicRafId = null;
        window.__hueIsMusicPlaying = !!isPlaying;
        if (!__shouldRunMusicRaf()) return;
        __musicRafId = requestAnimationFrame(tickMusicPlayer);"""

    tick_music_boot_old = "      loadTrack(0, false);\n      requestAnimationFrame(tickMusicPlayer);"
    tick_music_boot_new = "      loadTrack(0, false);\n      window.__syncMusicLoopState();"

    perf_replacements = [
        ("const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });", mobile_early_init),
        ("renderer.shadowMap.enabled = true;", "renderer.shadowMap.enabled = false;"),
        ("dirLight1.castShadow = true;", "dirLight1.castShadow = false;"),
        (
            "renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));",
            "renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, __isSmartTV ? 0.5 : (__isMobileDevice ? 1.0 : 2)));",
        ),
        (
            "const dirLight2 = new THREE.DirectionalLight(0x93c5fd, 0.65);",
            "const dirLight2 = new THREE.DirectionalLight(0x93c5fd, 0.65);\n      if (__isLowPowerGPU) dirLight2.visible = false;",
        ),
        (
            "const rimLight = new THREE.DirectionalLight(0xf472b6, 0.35);",
            "const rimLight = new THREE.DirectionalLight(0xf472b6, 0.35);\n      if (__isLowPowerGPU) rimLight.visible = false;",
        ),
        (
            "const musicStageLightB = new THREE.PointLight(0x0284c7, 0, 560, 1.35);",
            "const musicStageLightB = new THREE.PointLight(0x0284c7, 0, 560, 1.35);\n      if (__isLowPowerGPU) musicStageLightB.visible = false;",
        ),
        (
            "ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, curPreset.ambientIntensity, lDamp);",
            "ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, curPreset.ambientIntensity + (__isSmartTV ? 0.34 : (__isLowPowerGPU ? 0.12 : 0)), lDamp);",
        ),
        (
            "ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, 0.28, lDamp);",
            "ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, 0.28 + (__isSmartTV ? 0.28 : (__isLowPowerGPU ? 0.10 : 0)), lDamp);",
        ),
        (inner_sheen_front_old, inner_sheen_front_new),
        (inner_sheen_back_old, inner_sheen_back_new),
        ("frontPlateGroup.add(frontInnerSheen);", "frontPlateGroup.add(frontInnerSheen);\n      if (__isLowPowerGPU) frontInnerSheen.visible = false;"),
        ("backPlateGroup.add(backInnerSheen);", "backPlateGroup.add(backInnerSheen);\n      if (__isLowPowerGPU) backInnerSheen.visible = false;"),
        ("const lyricPetBaseMat = new THREE.MeshPhysicalMaterial({", "const lyricPetBaseMat = __mkMobBasicFront({"),
        ("const mat = new THREE.MeshPhysicalMaterial({\n          map: tex,", "const mat = __mkLyricInkMat({\n          map: tex,"),
        ("function createBackingPlateMat() {\n        const mat = new THREE.MeshPhysicalMaterial({", "function createBackingPlateMat() {\n        const mat = __mkMobStdNoEnv({"),
        ("const petRedPrintMat = new THREE.MeshPhysicalMaterial({", "const petRedPrintMat = __mkMobStdAlpha({"),
        ("const petGreenPrintMat = new THREE.MeshPhysicalMaterial({", "const petGreenPrintMat = __mkMobStdAlpha({"),
        ("const petBluePrintMat = new THREE.MeshPhysicalMaterial({", "const petBluePrintMat = __mkMobStdAlpha({"),
        ("const petSpinePrintMat = new THREE.MeshPhysicalMaterial({", "const petSpinePrintMat = __mkMobStdAlpha({"),
        ("const trayMat = new THREE.MeshPhysicalMaterial({", "const trayMat = __mkMobStd({"),
        ("const cdDiscMat = new THREE.MeshPhysicalMaterial({", "const cdDiscMat = __mkMobStd({"),
        ("const acrylicMat = new THREE.MeshPhysicalMaterial({", "const acrylicMat = __mkMobStd({"),
        (
            "acrylicSideMat.reflectivity = 0.96;\n      acrylicSideMat.clearcoat = 1.0;\n      acrylicSideMat.clearcoatRoughness = 0.012;",
            "if (!__isLowPowerGPU) {\n        acrylicSideMat.reflectivity = 0.96;\n        acrylicSideMat.clearcoat = 1.0;\n        acrylicSideMat.clearcoatRoughness = 0.012;\n      }",
        ),
        ("const frontInnerSheenMat = new THREE.MeshPhysicalMaterial({", "const frontInnerSheenMat = __mkMobStd({"),
        ("const backInnerSheenMat = new THREE.MeshPhysicalMaterial({", "const backInnerSheenMat = __mkMobStd({"),
        ("const stickerMaterial = new THREE.MeshPhysicalMaterial({", "const stickerMaterial = __mkMobStd({"),
        ("const petMat = new THREE.MeshPhysicalMaterial({", "const petMat = __mkMobStd({"),
        ("const cdMirrorMat = new THREE.MeshPhysicalMaterial({", "const cdMirrorMat = __mkMobStd({"),
        ("const cdTrackMat = new THREE.MeshPhysicalMaterial({", "const cdTrackMat = __mkMobStd({"),
        (
            "new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3,",
            "__mkMobStd({ color: 0xffffff, transparent: true, opacity: 0.3,",
        ),
        (
            "new THREE.MeshPhysicalMaterial({ color: 0xe1eaf0, transparent: true, opacity: 0.3,",
            "__mkMobStd({ color: 0xe1eaf0, transparent: true, opacity: 0.3,",
        ),
        (
            "new THREE.MeshPhysicalMaterial({ map: printTexture, color: 0xffffff, roughness: 0.52,",
            "__mkMobStd({ map: printTexture, color: 0xffffff, roughness: 0.52,",
        ),
        (
            "// D. Hover Feedback and CD tangential spin on cursor brush\n        if (!isDragging) {",
            "// D. Hover Feedback and CD tangential spin on cursor brush\n        if (!isDragging) {\n          if (__isMobileDevice || e.pointerType === 'touch') {\n            window.__hueMobileHoverRaycastSkipped = (window.__hueMobileHoverRaycastSkipped || 0) + 1;\n            prevPointer.x = e.clientX;\n            prevPointer.y = e.clientY;\n            return;\n          }",
        ),
        (
            "if (!isDragging && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {",
            "if (!isDragging && !__isMobileDevice && e.pointerType !== 'touch' && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {",
        ),
        (
            "const lyricTexLoader = new THREE.TextureLoader();",
            "const lyricTexLoader = new THREE.TextureLoader(); lyricTexLoader.__isLyricHiRes = true;",
        ),
        (lyric_loader_old, lyric_loader_new),
        (lyric_mat_hook_old, lyric_mat_hook_new),
        (pet_dieline_old, pet_dieline_new),
        (pet_fold_old, pet_fold_new),
        (pet_ref_old, pet_ref_new),
        (pet_halo_old, pet_halo_new),
        (plate_build_old, plate_build_new),
        (rim_loop_old, rim_loop_new),
        (depth_mat_old, depth_mat_new),
        (tray_merge_anchor, tray_merge_new),
        (cd_annulus_merge_anchor, cd_annulus_merge_new),
        (
            "float rawInkAlpha = diffuseColor.a;\n            float baseAA = smoothstep(0.04, 0.40, rawInkAlpha);",
            "float rawInkAlpha = diffuseColor.a;\n            if (rawInkAlpha < 0.08) discard;\n            float baseAA = smoothstep(0.16, 0.68, rawInkAlpha);",
        ),
        (
            "float crispBeamAlpha = smoothstep(0.025, 0.28, rawInkAlpha);",
            "float crispBeamAlpha = smoothstep(0.14, 0.60, rawInkAlpha);",
        ),
        (
            "float decodedAlpha = mix(baseAA * 0.92, crispBeamAlpha, inBeam);",
            "float decodedAlpha = min(1.0, mix(baseAA, crispBeamAlpha, inBeam) * 1.08);",
        ),
        (
            "vec3(0.055, 0.065, 0.095), vec3(0.008, 0.010, 0.018)",
            "vec3(0.033, 0.039, 0.054), vec3(0.006, 0.008, 0.014)",
        ),
        (
            "narrowBeam * (0.30 + 0.09 * uRowBass), 0.0, 0.42",
            "narrowBeam * (0.38 + 0.09 * uRowBass), 0.0, 0.47",
        ),
        (
            "const lenticularBackTex = new THREE.TextureLoader().load(",
            "const lenticularBackTex = __loadTextTexture(",
        ),
        (
            "const printTexture = new THREE.TextureLoader().load(",
            "const printTexture = __loadTextTexture(",
        ),
        (
            "lenticularBackTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);",
            "lenticularBackTex.anisotropy = Math.min(__isLowPowerGPU ? 4 : 8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);",
        ),
        (
            "cdSymbolTex.anisotropy = 8;",
            "cdSymbolTex.anisotropy = __isLowPowerGPU ? 1 : 8;",
        ),
        (upd_orders_old, upd_orders_new),
        ("const camLocal = new THREE.Vector3().copy(camPos);", "const camLocal = _lyricCamLocal.copy(camPos);"),
        (
            "const stickerVectorGeometry = new THREE.PlaneGeometry(131.0, 131.0, 192, 192);",
            "const stickerVectorGeometry = new THREE.PlaneGeometry(131.0, 131.0, 48, 48);",
        ),
        (
            "bevelSize: 0.06, bevelThickness: 0.06, steps: 1, curveSegments: 192",
            "bevelSize: 0.06, bevelThickness: 0.06, steps: 1, curveSegments: 72",
        ),
        (
            "return new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 96 });",
            "return new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 32 });",
        ),
        ("const segments=256, rows=cornerProfile.length;", "const segments=48, rows=cornerProfile.length;"),
        ("new THREE.TorusGeometry(15.7, 0.09, 8, 128)", "new THREE.TorusGeometry(15.7, 0.09, 6, 48)"),
        ("new THREE.TorusGeometry(5.65,0.07,8,96)", "new THREE.TorusGeometry(5.65,0.07,6,32)"),
        ("new THREE.TorusGeometry(0.54,0.055,8,48)", "new THREE.TorusGeometry(0.54,0.055,6,20)"),
        ("bevelSegments:4, curveSegments:32, steps:1", "bevelSegments:2, curveSegments:16, steps:1"),
        ("bevelSegments:4,curveSegments:24", "bevelSegments:2,curveSegments:12"),
        ("new THREE.RingGeometry(inner, outer, 256)", "new THREE.RingGeometry(inner, outer, 72)"),
        ("new THREE.TorusGeometry(16.9, 0.09, 8, 192)", "new THREE.TorusGeometry(16.9, 0.09, 6, 64)"),
        ("new THREE.CylinderGeometry(59.96, 59.96, 1.08, 256, 1, true)", "new THREE.CylinderGeometry(59.96, 59.96, 1.08, 72, 1, true)"),
        ("new THREE.RingGeometry(7.5, 60, 128)", "new THREE.RingGeometry(7.5, 60, 72)"),
        ("for(let i=5;i>=0;i--)values.push(-c-radius*i/5);", "for(let i=3;i>=0;i--)values.push(-c-radius*i/3);"),
        ("for(let i=0;i<=5;i++)values.push(c+radius*i/5);", "for(let i=0;i<=3;i++)values.push(c+radius*i/3);"),
        (animate_start_old, animate_start_new),
        (animate_sleep_old, animate_sleep_new),
        (
            "const rect = renderer.domElement.getBoundingClientRect();\n            cdCenterScreen.x",
            "const rect = window.__cachedCanvasRect || (window.__cachedCanvasRect = renderer.domElement.getBoundingClientRect());\n            cdCenterScreen.x",
        ),
        (
            "dirLight1.position.lerp(new THREE.Vector3(180, 260, 240), 0.12);",
            "dirLight1.position.lerp(window.__defDir1Pos || (window.__defDir1Pos = new THREE.Vector3(180, 260, 240)), 0.12);",
        ),
        ("const badgeEl = document.getElementById('lentPhaseBadge');", "const badgeEl = null; /* skipped hidden DOM badge in play mode */"),
        (
            "updateLenticularIndicator(dominantPhase, tiltAngleDeg, phaseShort);",
            "/* updateLenticularIndicator skipped in play lightweight mode */",
        ),
        (
            "update3DLabels();",
            "/* update3DLabels skipped in play lightweight mode */",
        ),
        (animate_tail_old, animate_tail_new),
        (
            "            'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',\n            `\n            if (uMusicOpticMix > 0.001) {\n              float t = uGoboTime;",
            "            'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',\n            (__isLowPowerGPU ? `\n" + mobile_cyc_glsl + "\n            ` : `\n            if (uMusicOpticMix > 0.001) {\n              float t = uGoboTime;",
        ),
        (
            "            gl_FragColor = vec4( outgoingLight, diffuseColor.a );\n            `\n          ).replace(\n            '#include <dithering_fragment>',",
            "            gl_FragColor = vec4( outgoingLight, diffuseColor.a );\n            `)\n          ).replace(\n            '#include <dithering_fragment>',",
        ),
        (audio_init_old, audio_init_new),
        (load_track_audio_old, load_track_audio_new),
        (set_playing_old, set_playing_new),
        (tick_music_old, tick_music_new),
        (
            "          updateProgressUI();\n          updateActiveLyricHighlight(false);",
            "          if (now - __lastMusicUiTickMs >= 80) {\n            __lastMusicUiTickMs = now;\n            updateProgressUI();\n            updateActiveLyricHighlight(false);\n          }",
        ),
        (tick_music_boot_old, tick_music_boot_new),
        ("let smoothedBass = 0.0;", """let smoothedBass = 0.0;
      let playerVolume = 1, playerGain = null;
      window.__hueGetVolume = () => playerVolume;
      window.__hueSetVolume = value => {
        playerVolume = value;
        if (playerGain) playerGain.gain.setTargetAtTime(value, audioCtx.currentTime, .025);
        else audioEl.volume = value;
      };"""),
        ("analyserNode.connect(audioCtx.destination);", """playerGain = audioCtx.createGain();
          playerGain.gain.value = playerVolume;
          analyserNode.connect(playerGain);
          playerGain.connect(audioCtx.destination);
          audioEl.volume = 1;"""),
        ("function applyPresetMode(mode, instant = false) {", "function applyPresetMode(mode, instant = false) {\n        if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(2000);"),
        ("function updatePlayIcons() {", "function updatePlayIcons() {\n        if (btnPlayPause) { btnPlayPause.setAttribute('aria-label', isPlaying ? '暫停' : '播放'); btnPlayPause.setAttribute('aria-pressed', String(isPlaying)); }"),
        ("let isRepeat = true;", "let repeatMode = 'all';"),
        (
            'd="M21 13v2a4 4 0 01-4 4H3"/>',
            'd="M21 13v2a4 4 0 01-4 4H3"/>\n          <path id="repeatOneMark" aria-hidden="true" class="hidden" stroke-linecap="round" d="M10 10l2-1v6"/>',
        ),
        ("function updateShuffleRepeatColors() {", """function updateShuffleRepeatColors() {
        const isRepeat = repeatMode !== 'off';
        if (btnShuffle) btnShuffle.setAttribute('aria-pressed', String(isShuffle));
        if (btnRepeat) {
          const label = { all: '全專輯循環', one: '單曲循環', off: '關閉循環' }[repeatMode];
          btnRepeat.setAttribute('aria-pressed', String(isRepeat));
          btnRepeat.setAttribute('aria-label', label);
          document.getElementById('repeatOneMark').classList.toggle('hidden', repeatMode !== 'one');
        }"""),
        ("function nextTrackAuto() {", """function nextTrackAuto() {
        if (repeatMode === 'one') {
          seekToTime(0);
          setPlayingState(true);
          return;
        }"""),
        ("else if (isRepeat || currentTrackIdx", "else if (repeatMode === 'all' || currentTrackIdx"),
        ("isRepeat = !isRepeat;", """repeatMode = { all: 'one', one: 'off', off: 'all' }[repeatMode];
          audioEl.loop = repeatMode === 'one';
          __scheduleNextTrackPreload();"""),
        ("const idx = findActiveLyricIndex(track, currentTimeSec);", "const idx = findActiveLyricIndex(track, currentTimeSec);\n        document.body.classList.toggle('hue-more-prelude', track.num === '01' && currentTimeSec < 42.14);\n        document.body.classList.toggle('hue-more-instrumental', track.num === '01' && currentTimeSec >= 152.8 && currentTimeSec < 175.55);\n        if (window.__hueIrisLyrics) window.__hueIrisLyrics(lyricsScroll, track.num, currentTimeSec, idx);\n        lyricsScroll.classList.toggle('crown-rest', track.num === '03' && (currentTimeSec < 26.85 || (currentTimeSec > 90.6 && currentTimeSec < 128.25) || currentTimeSec > 267.75));"),
        ("function updateProgressUI() {", "function updateProgressUI() {\n        const accessibleTime = formatTime(currentTimeSec) + ' / ' + formatTime(durationSec);\n        if (sliderEl && sliderEl.getAttribute('aria-valuetext') !== accessibleTime) sliderEl.setAttribute('aria-valuetext', accessibleTime);"),
        ("function setMusicMode(enable) {", "function setMusicMode(enable) {\n        if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(2200);"),
        ("if (nextState) {\n          setPlayingState(true);\n          updateActiveLyricHighlight(true);", "if (nextState) {\n          updateActiveLyricHighlight(true);"),
        ("} else if (e.key === ' ' && document.body.classList.contains('music-mode')) {", "} else if (e.key === ' ' && document.body.classList.contains('music-mode')) {\n          if (e.target && e.target.closest && e.target.closest('button,input')) return;"),
        ("if (!isPlaying) setPlayingState(true);", "/* Clicking a lyric seeks only; retain the current playback intent. */"),
        ("if (e.key === ' ' || e.code === 'Space') {", "if (e.key === ' ' || e.code === 'Space') {\n          if (e.target && e.target.closest && e.target.closest('button,input')) return;"),
        ("function applyMasterProgress(val, instant = false) {", "function applyMasterProgress(val, instant = false) {\n        if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1500);"),
        (
            "spinCD: function(impulse) {\n          cdAngularVelocity += (typeof impulse === 'number') ? impulse : 0.08;\n        },",
            "spinCD: function(impulse) {\n          cdAngularVelocity += (typeof impulse === 'number') ? impulse : 0.08;\n          if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1800);\n        },",
        ),
        (
            "dragHinge: function(angleDeg) {\n          const clamped = Math.max(0, Math.min(108, angleDeg));",
            "dragHinge: function(angleDeg) {\n          if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1500);\n          const clamped = Math.max(0, Math.min(108, angleDeg));",
        ),
        (
            "div.className = 'ig-lyric-line';\n          div.textContent = line;",
            """div.className = 'ig-lyric-line';
          (function () {
            const rawLine = String(line || '').trim();
            const parts = rawLine.split(/\\s+/).filter(Boolean);
            if (parts.length > 1) {
              parts.forEach(function (seg, pIdx) {
                if (pIdx > 0) div.appendChild(document.createTextNode(' '));
                if (seg.length <= 12) {
                  const sp = document.createElement('span');
                  sp.className = 'lyric-clause';
                  sp.textContent = seg;
                  div.appendChild(sp);
                } else {
                  div.appendChild(document.createTextNode(seg.slice(0, -2)));
                  const spTail = document.createElement('span');
                  spTail.className = 'lyric-tail';
                  spTail.textContent = seg.slice(-2);
                  div.appendChild(spTail);
                }
              });
            } else if (rawLine.length >= 5) {
              div.appendChild(document.createTextNode(rawLine.slice(0, -2)));
              const spTail = document.createElement('span');
              spTail.className = 'lyric-tail';
              spTail.textContent = rawLine.slice(-2);
              div.appendChild(spTail);
            } else {
              div.textContent = line;
            }
          })();""",
        ),
        (
            "const deltaTilt = rawAngle - neutralTilt;",
            "const deltaTilt = rawAngle - neutralTilt;\n        if (window.__coverTiltHintShownAt && (performance.now() - window.__coverTiltHintShownAt) >= 8000 && Math.abs(deltaTilt) >= 18) { window.__hueGyroHasTilted = true; }\n        if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(800);",
        ),
        (
            "function toggleGyro() {",
            "window.toggleHueGyro = toggleGyro;\n      function toggleGyro() {",
        ),
        (
            'id="btnPlayerToggleTracks" class="group flex items-start gap-2.5 text-left py-1 pr-2.5 rounded-xl hover:bg-black/5 transition',
            'id="btnPlayerToggleTracks" class="group flex items-start gap-2.5 text-left py-1 pr-2.5 rounded-xl transition',
        ),
        (
            "lineExplodeH.visible = !isPetStandalone && (explodeHRatio > 0.15) && state.showDimensions && K < 0.05 && O < 0.05;",
            "lineExplodeH.visible = false;",
        ),
        (
            "targetSpherical.theta += 0.006;",
            """if (typeof audioPlayer === 'undefined' || !audioPlayer.paused) {
            if (targetKinematics.cdShowcase === 100) {
              const prior = halfDiscPhase;
              halfDiscPhase += dt * .38;
              targetSpherical.theta += .10 * (Math.sin(halfDiscPhase) - Math.sin(prior));
            } else targetSpherical.theta += 0.0025;
          }""",
        ),
        (
            "if (ch.opticTint) _targetSpectrumVec.set(ch.opticTint[0], ch.opticTint[1], ch.opticTint[2]);",
            "if (ch.opticTint) { _targetSpectrumVec.set(ch.opticTint[0], ch.opticTint[1], ch.opticTint[2]); if (window.__cdOpticUniforms) window.__cdOpticUniforms.uTrackSpectrumTint.value.copy(_targetSpectrumVec); }",
        ),
        (
            "analyserNode = audioCtx.createAnalyser();",
            "analyserNode = window.__hueAudioAnalyser = audioCtx.createAnalyser();",
        ),
        (
            "window.hueViewer = {\n        // Direction 3 Physics & Interaction APIs\n        cdDiscGroup,",
            "window.hueViewer = {\n        // Direction 3 Physics & Interaction APIs\n        __isMobileDevice,\n        __antialiasEnabled: !!window.__hueAntialiasEnabled,\n        lyricPetBaseMatType: (typeof lyricPetBaseMat !== 'undefined' && lyricPetBaseMat) ? lyricPetBaseMat.type : null,\n        frontInnerSheenVisible: function() { return (typeof frontInnerSheen !== 'undefined' && frontInnerSheen) ? frontInnerSheen.visible : null; },\n        backInnerSheenVisible: function() { return (typeof backInnerSheen !== 'undefined' && backInnerSheen) ? backInnerSheen.visible : null; },\n        inspectGeometryStats: function() { return window.__hueGeoMergeStats || null; },\n        inspectMaterials: function() {\n          let physicalCount = 0;\n          let standardCount = 0;\n          if (typeof scene !== 'undefined' && scene) {\n            scene.traverse(function(obj) {\n              if (!obj || !obj.material) return;\n              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];\n              for (let i = 0; i < mats.length; i++) {\n                if (!mats[i]) continue;\n                if (mats[i].type === 'MeshPhysicalMaterial') physicalCount++;\n                else if (mats[i].type === 'MeshStandardMaterial') standardCount++;\n              }\n            });\n          }\n          return {\n            physicalCount,\n            standardCount,\n            acrylicMat: typeof acrylicMat !== 'undefined' ? acrylicMat.type : null,\n            acrylicSideMat: typeof acrylicSideMat !== 'undefined' ? acrylicSideMat.type : null,\n            petMat: typeof petMat !== 'undefined' ? petMat.type : null,\n            stickerMaterial: typeof stickerMaterial !== 'undefined' ? stickerMaterial.type : null,\n            cdMirrorMat: typeof cdMirrorMat !== 'undefined' ? cdMirrorMat.type : null,\n            cdTrackMat: typeof cdTrackMat !== 'undefined' ? cdTrackMat.type : null,\n            printMat: (typeof printMesh !== 'undefined' && printMesh && printMesh.material) ? printMesh.material.type : null,\n            hubRidgeMat: (typeof hubRidge !== 'undefined' && hubRidge && hubRidge.material) ? hubRidge.material.type : null,\n            outerEdgeMat: (typeof outerEdge !== 'undefined' && outerEdge && outerEdge.material) ? outerEdge.material.type : null,\n            cdMirrorShaderKey: (typeof cdMirrorMat !== 'undefined' && typeof cdMirrorMat.customProgramCacheKey === 'function') ? cdMirrorMat.customProgramCacheKey() : null,\n            cdTrackShaderKey: (typeof cdTrackMat !== 'undefined' && typeof cdTrackMat.customProgramCacheKey === 'function') ? cdTrackMat.customProgramCacheKey() : null\n          };\n        },\n        cdDiscGroup,",
        ),
    ]

    for old_s, new_s in perf_replacements:
        cnt = html.count(old_s)
        assert cnt == 1, f"預期輕量化錨點出現 1 次，實際 {cnt}: {old_s[:80]!r}"
        html = html.replace(old_s, new_s, 1)

    # Stable PET decal order: never let camera-distance sorting swap RGB overlap.
    # Apply both at creation and in the existing per-frame ordering function.
    for halo_idx, halo_name in enumerate(("petRedPrintMesh", "petGreenPrintMesh", "petBluePrintMesh")):
        initial = f"{halo_name}.renderOrder = 80;"
        ongoing = f'if (typeof {halo_name} !== "undefined" && {halo_name}) {halo_name}.renderOrder = 300;'
        assert html.count(initial) == 1 and html.count(ongoing) == 1, halo_name
        html = html.replace(initial, f"{halo_name}.renderOrder = {300 + halo_idx};", 1)
        html = html.replace(ongoing, ongoing.replace("= 300;", f"= {300 + halo_idx};"), 1)

    # Read-only diagnostic handles: assert decoded sizes, not only file dimensions.
    viewer_anchor = "window.hueViewer = {"
    assert html.count(viewer_anchor) == 1
    html = html.replace(viewer_anchor, "window.__hueTextTextures = { printTexture, lenticularBackTex };\n      " + viewer_anchor, 1)

    sway_call = "window.tickMusicTrackSway(now / 1000, isPlaying, smoothedBass);\n        }"
    assert html.count(sway_call) == 1
    html = html.replace(sway_call, sway_call + "\n        if (window.__hueScreensaver) window.__hueScreensaver.tick(now / 1000, smoothedBass);", 1)

    render_scene_anchor = "function renderSceneWithOpticalFilters() {"
    assert html.count(render_scene_anchor) == 1
    render_target_anchor = "renderer.setRenderTarget(null);\n        if (window.__petStandaloneActive"
    assert html.count(render_target_anchor) == 1
    html = html.replace(render_target_anchor, render_target_anchor.replace("(null)", "(target || null)"), 1)
    # Keep the floor reflection stationary even while the disc spins.
    html = html.replace("_causticTimePhase += dtSway * _causticSpeedCur;", "_causticTimePhase = 0.0;", 1)
    html = html.replace(render_scene_anchor, """const prismGroundPoint = new THREE.Vector3();
      window.__huePrismFloor = function () {
        prismGroundPoint.set(0, groundGroup.position.y, 0).project(camera);
        return THREE.MathUtils.clamp((1 - prismGroundPoint.y) * 0.5, 0.47, 0.84);
      };
      window.__huePrewarm3DBackdrop = function (trk) {
        return !!window.__prepareHueFX && window.__prepareHueFX(trk, THREE, scene, camera, renderer, __isLowPowerGPU);
      };
      function renderHuePrismLayer() {
        const prismLayer = document.body.classList.contains('hue-prism-layer');
        const trk = (prismLayer && window.__hueCurrentTrack) ? window.__hueCurrentTrack.num : '';
        const op = prismLayer ? window.__hueScreensaver.prismOpacity() : 0;
        if (window.__syncHueBackdropScene) window.__syncHueBackdropScene(THREE, scene, camera, groundGroup.position.y, stickerEnvironment, trk, op, __isLowPowerGPU, renderer);
        if (!prismLayer && !document.body.classList.contains('hue-prism-only')) {
          if(window.__hueCinemaFX) window.__hueCinemaFX.releaseFocus();
          renderSceneWithOpticalFilters();
          return;
        }
        const background = scene.background;
        const shadowVisible = shadowMesh.visible;
        const shadowOpacity = shadowMesh.material.opacity;
        const clearAlpha = renderer.getClearAlpha();
        const prismOnly = document.body.classList.contains('hue-prism-only');
        const cdCausticsVisible = causticFloorMesh.visible;
        const albumVisible = (typeof albumRoot !== 'undefined' && albumRoot) ? albumRoot.visible : true;
        const showPrismShadow = !shadowVisible && camera.position.y > groundGroup.position.y + 4;
        function drawPass(target, showAlbum) {
          if (typeof albumRoot !== 'undefined' && albumRoot) albumRoot.visible = showAlbum && albumVisible;
          shadowMesh.visible = showAlbum && (shadowVisible || showPrismShadow);
          causticFloorMesh.visible = showAlbum && cdCausticsVisible;
          if (showAlbum && trk === '03' && window.__renderHueCrownBehind &&
              window.__renderHueCrownBehind(renderer, scene, camera, target, renderSceneWithOpticalFilters)) return;
          if (showAlbum && trk === '05' && window.__renderHueConquestBehind &&
              window.__renderHueConquestBehind(renderer, scene, camera, target, renderSceneWithOpticalFilters)) return;
          renderSceneWithOpticalFilters(target);
        }
        try {
          scene.background = null;
          if (showPrismShadow) shadowMesh.material.opacity = 0.16 * op;
          renderer.setClearAlpha(0);
          if (window.__hueCinemaFX) window.__hueCinemaFX.renderPrismForeground(THREE, renderer, drawPass,
            scene, camera, cdDiscGroup, lyricMeshes[Math.max(0,currentLyricFocusSheet-1)], cycloramaMesh, trk, op);
          else drawPass(null, !prismOnly);
        } finally {
          scene.background = background;
          if (typeof albumRoot !== 'undefined' && albumRoot) albumRoot.visible = albumVisible;
          causticFloorMesh.visible = cdCausticsVisible;
          shadowMesh.visible = shadowVisible;
          shadowMesh.material.opacity = shadowOpacity;
          renderer.setClearAlpha(clearAlpha);
        }
      }

      function renderSceneWithOpticalFilters(target) {""", 1)

    # 非同步載入 <img> 貼圖完成後主動喚醒 3D 渲染
    draw_img_anchor = "ctx.drawImage(el, 0, 0, c.width, c.height);"
    assert html.count(draw_img_anchor) == 2, f"預期 drawImage 錨點出現 2 次，實際 {html.count(draw_img_anchor)}"
    html = html.replace(
        draw_img_anchor,
        draw_img_anchor + "\n            if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(1200);",
    )

    # 5. 移除同步 Tailwind 3.4.17 CDN、補上 preconnect，注入 Play 版 HTML/CSS/JS，最後以真正 Tailwind 3.4.17 CLI 編譯靜態 CSS 內嵌
    tw_cdn_tag = '<script src="https://cdn.tailwindcss.com/3.4.17"></script>'
    assert html.count(tw_cdn_tag) == 1
    preconnect_and_tw_slot = (
        '<link rel="icon" href="assets/lentImg1.webp" type="image/webp" sizes="768x768" />\n'
        '  <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin />\n'
        '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n'
        '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n'
        '  <!--HUE_TAILWIND_STATIC_CSS_SLOT-->'
    )
    html = html.replace(tw_cdn_tag, preconnect_and_tw_slot, 1)

    head_close = "</head>"
    assert head_close in html
    with open(os.path.join(os.path.dirname(__file__), "screensaver.css"), encoding="utf-8-sig") as f:
        saver_css = f.read()
    saver_key_guard = """<script>
    ["keydown","keyup"].forEach(function(type){window.addEventListener(type,function(e){
      if(window.__hueFullscreenKeyGuard&&window.__hueFullscreenKeyGuard(e))return;
      if(window.__hueScreensaver)window.__hueScreensaver.wakeKey(e);
      if(!e.defaultPrevented&&type==="keydown"&&e.key==="Escape"&&window.__hueDismissVolume&&window.__hueDismissVolume()){
        e.preventDefault();e.stopImmediatePropagation();
      }
    },true);});
    </script>"""
    play_css = "".join(
        re.sub(r"\s*([{;,}])\s*", r"\1", re.sub(r":\s+", ":", line))
        for line in map(str.strip, build_head_css().splitlines())
        if line and not re.fullmatch(r"/\*.*?\*/", line)
    ).replace(";}", "}")
    html = html.replace(head_close, play_css + '\n<style id="hueScreensaverStyles">' + saver_css + "</style>\n" + saver_key_guard + "\n</head>", 1)

    body_open = '<body class="h-[100dvh] w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-100 select-none">'
    assert html.count(body_open) == 1
    body_open_play = '<body class="gate-locked h-[100dvh] w-screen overflow-hidden flex flex-col bg-white text-slate-100 select-none">'
    html = html.replace(body_open, body_open_play + "\n" + build_gate_html(logo_svg), 1)

    body_close = "</body>"
    assert body_close in html
    header_anchor = '<div class="relative z-10 mb-2 flex items-center">'
    assert html.count(header_anchor) == 1
    html = html.replace(header_anchor, header_anchor.replace('<div ', '<div id="albumTrackHeader" '), 1)
    with open(os.path.join(os.path.dirname(__file__), "screensaver_runtime.js"), encoding="utf-8-sig") as f:
        saver_js = f.read()
    prism_canvas = '<canvas id="huePrismVisual" width="1" height="1" aria-hidden="true"></canvas>'
    canvas_anchor = '<div id="canvasContainer" class="relative flex-1 w-full h-full cursor-grab active:cursor-grabbing"></div>'
    assert html.count(canvas_anchor) == 1
    html = html.replace(canvas_anchor, canvas_anchor.replace('</div>', prism_canvas + '</div>'), 1)
    play_runtime_js = "\n".join(line.strip() for line in build_play_runtime_js().splitlines() if line.strip())
    html = html.replace(body_close, build_controls_html(html) + "\n" + play_runtime_js + '\n<script id="hueScreensaverRuntime">' + saver_js + "</script>\n</body>", 1)

    home_mode_paths = {
        "unfold": "M8 5h8v14H8zM8 5 2.5 8v8l5.5 3m8-14 5.5 3v8L16 19",
        "petfold": "M4 18V4h5v8m-5 6L12 6l4 3-5 7m-7 2 15-5 1.5 5-15 4a1.5 1.5 0 0 1-1.5-4Z",
    }
    for mode, path in home_mode_paths.items():
        pattern = rf'(<button[^>]*\bdata-mode="{mode}"[^>]*>\s*<svg[^>]*><path[^>]*\bd=")[^"]+'
        html, count = re.subn(pattern, lambda match: match.group(1) + path, html)
        assert count == 1, (mode, count)

    # View-only hiding belongs to the player, not the album home.
    for old, new in (
        ("document.body.classList.toggle('music-mode', nextState);",
         """if (!nextState && document.body.classList.contains('hue-prism-only')) {
          document.body.classList.remove('hue-prism-only');
          document.getElementById('mobileViewSwitcher').dataset.selected = 'home';
        }
        document.body.classList.toggle('music-mode', nextState);"""),
        ("if (progressFillEl) progressFillEl.style.width =",
         "if (progressFillEl && !progressFillEl.parentElement.classList.contains('is-seeking')) progressFillEl.style.width ="),
        # While a real track buffers, only its media clock and ended event
        # may advance the track. The demo clock is for tracks without audio.
        ("} else {\n            currentTimeSec += dt;", "} else if (!curTrack.audio) {\n            currentTimeSec += dt;"),
        ("audioErrored = true;\n        usingRealAudio = false;", """if (retryToken!==audioLoadToken) {retryToken=audioLoadToken;retryCount=0;}
        if (audioEl.error && audioEl.error.code===2 && isPlaying && __pendingAudioUrl && retryCount<2) {
          const token=audioLoadToken;
          const resume=audioEl.currentTime||currentTimeSec;
          setTimeout(function(){
            if(token!==audioLoadToken||!isPlaying||!audioEl.error)return;
            if(!pendingSeek&&resume>0)pendingSeek={token:token,seconds:resume,ratio:null};
            __ensureCurrentAudioLoaded(true);
          },650*++retryCount);
          return;
        }
        audioErrored = true;
        usingRealAudio = false;
        if (isPlaying) setPlayingState(false);"""),
        ("function seekToTime(targetSec) {", "let pendingSeek = null;\n      function seekToTime(targetSec, ratio) {"),
        ("seekToTime(clamped * totalDur);", "seekToTime(clamped * totalDur, clamped);"),
        ("currentTimeSec = clampedSec;", """currentTimeSec = clampedSec;
        pendingSeek = realLoaded ? null : {token:audioLoadToken, seconds:targetSec, ratio:ratio};"""),
        ("if (currentTimeSec > 0.25 && currentTimeSec < durationSec - 0.05) {",
         """if (pendingSeek && pendingSeek.token === audioLoadToken) {
            const requested = pendingSeek.ratio == null ? pendingSeek.seconds : pendingSeek.ratio * durationSec;
            pendingSeek = null;
            seekToTime(requested);
          } else if (currentTimeSec > 0.25 && currentTimeSec < durationSec - 0.05) {"""),
    ):
        assert html.count(old) == 1, old
        html = html.replace(old, new, 1)

    # Music controls can be visible while the 3D scene still uses the album pose.
    # Restrict these guards to the studio camera and music choreography.
    for start, end in (("camera.zoom = !document.body", "camera.updateProjectionMatrix();"),
                       ("window.tickMusicPropsMorph = function", "window.enterMusicShowcase3D = function")):
        i = html.index(start)
        j = html.index(end, i)
        section = html[i:j].replace("document.body.classList.contains('music-mode')",
            "(document.body.classList.contains('music-mode') && !window.__hueAlbumUnderPrism)")
        html = html[:i] + section + html[j:]

    html = html.replace("      window.setMusicMode = setMusicMode;", """      window.__hueRefreshLyrics = function () {
        updateActiveLyricHighlight(true);
      };
      window.setMusicMode = setMusicMode;""", 1)
    # Reuse the existing analyser, material shaders and lyric clock.
    for anchor, extra in (
        ("installCdDiffractionShader(cdMirrorMat, 0.35, false);",
         "window.__hueReflectors=[acrylicMat,acrylicSideMat,petMat,trayMat,cdMirrorMat,cdTrackMat];if(window.__hueResponse)window.__hueResponse.install();"),
        ("smoothedBass += (rawBass - smoothedBass) * 0.22;",
         "if(window.__hueResponse)window.__hueResponse.tick(now,smoothedBass,usingRealAudio?freqBins:null);"),
        ("if (idx === activeLyricIdx && !forceScroll) return;",
         "if(window.__hueResponse)window.__hueResponse.leave(lyricsScroll,activeLyricIdx,idx,forceScroll);")
    ):
        if html.count(anchor) != 1:
            raise RuntimeError("Missing or ambiguous album response hook: " + anchor)
        html = html.replace(anchor, anchor + "\n        " + extra, 1)
    # Noncritical player modules are deferred and content-addressed.
    modules = ("onboarding.js", "player_volume.js", "tv_mode.js", "album_response.js", "cinema_fx.js", "fx_prepare.js", "caustic_backdrop.js", "iris_audio_events.js", "iris_crystal.js", "iris_backdrop.js", "majesty_backdrop.js", "fishtank_backdrop.js", "conquest_audio_events.js", "conquest_backdrop.js", "weight_backdrop.js", "hero_dog_audio_events.js", "hero_backdrop.js", "hero_glass_dog.js", "playdead_backdrop.js", "devour_backdrop.js")
    def bundle(names):
        return "\n".join(Path(TOOLS_DIR, name).read_text(encoding="utf-8") for name in names)
    split = modules.index("fx_prepare.js")
    fx_js = bundle(modules[split:])
    fx_name = "play-fx-" + hashlib.sha256(fx_js.encode("utf-8")).hexdigest()[:12] + ".js"
    fx_path = Path(assets_dir, fx_name)
    fx_path.write_text(fx_js, encoding="utf-8", newline="\n")
    for old_fx in fx_path.parent.glob("play-fx-*.js"):
        if old_fx.name != fx_name:
            old_fx.unlink()
    fx_url = os.path.relpath(fx_path, os.path.dirname(out_html)).replace(os.sep, "/")
    loader = r"""
(function(){
  window.__hueStatus=function(message){
    var el=document.getElementById('hueStatus');
    if(!el){
      el=document.createElement('div');el.id='hueStatus';el.setAttribute('role','status');
      el.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);background:white;color:#344461;font-size:13px;border-radius:15px;padding:8px 15px;z-index:99999;pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent=message;clearTimeout(el.timer);
    el.timer=setTimeout(function(){el.remove();},4500);
  };
  var pending,nextAttempt=0;
  window.__hueLoadFx=function(){
    if(window.__hueLyricsOnly)return Promise.resolve(false);
    if(Date.now()<nextAttempt)return Promise.resolve(false);
    if(!pending)pending=new Promise(function(done){
      function load(attempt){
        var tag=document.createElement('script');
        tag.src=FX_URL;
        tag.onload=function(){done(!!window.__hueBackdropDraw);};
        tag.onerror=function(){
          tag.remove();
          if(attempt<2){setTimeout(function(){load(attempt+1);},600*(attempt+1));return;}
          nextAttempt=Date.now()+15000;pending=null;done(false);
          window.__hueStatus('特效載入失敗，音樂可繼續播放');
        };
        document.head.appendChild(tag);
      }
      load(0);
    });
    return pending;
  };
  window.addEventListener('online',function(){
    nextAttempt=0;
    if(!window.__hueLite&&window.__hueGLCanvas)window.__hueLoadFx();
  });

  if(window.__hueGLCanvas && !window.__hueLite)window.__hueLoadFx();
  // Sample delivered frames only while continuous rendering is expected.
  var last=0, since=0, frames=0, slow=0, grace=0;
  function reset(){last=since=frames=slow=0;grace=performance.now()+2000;}
  ['visibilitychange','hue:trackchange','seeking','seeked','playing','pause'].forEach(function(ev){
    document.addEventListener(ev,reset,true);
  });
  reset();
  window.__hueSampleFrame=function(t,moving){
    if(window.__hueLite||window.__hueForceFull)return;
    var audio=window.audioPlayer;
    if(!moving||document.hidden||!audio||audio.paused||audio.seeking||audio.readyState<3||t<grace||
       t-last>250||!last){since=last=t;frames=slow=0;return;}
    last=t;
    frames++;
    if(t-since<1000)return;
    slow=frames*1000<24*(t-since)?slow+t-since:0;
    since=t;frames=0;
    if(slow<5000)return;
    window.__hueLite=true;
    document.documentElement.classList.add('hue-lite');
    if(document.body.classList.contains('hue-prism-only')&&window.setMobileMusicView)window.setMobileMusicView('cd');
    if(window.__hueScreensaver)window.__hueScreensaver.setFxOff(true);
    if(window.__syncHueMobileDpr)window.__syncHueMobileDpr();
    if(window.__wakeHue3D)window.__wakeHue3D(450);
  };
})();
""".replace("FX_URL",json.dumps(fx_url))
    guide_js = loader + bundle(modules[:split])
    guide_name = "play-ui-" + hashlib.sha256(guide_js.encode("utf-8")).hexdigest()[:12] + ".js"
    os.makedirs(assets_dir, exist_ok=True)
    # 建置時自動清理舊版 play-ui-*.js，僅保留最新一份，避免倉庫與部署累積歷史垃圾檔
    for old_ui in Path(assets_dir).glob("play-ui-*.js"):
        if old_ui.name != guide_name:
            try:
                old_ui.unlink()
            except OSError:
                pass
    with open(os.path.join(assets_dir, guide_name), "w", encoding="utf-8", newline="\n") as f:
        f.write(guide_js)
    guide_url = os.path.relpath(os.path.join(assets_dir, guide_name), os.path.dirname(out_html)).replace(os.sep, "/")
    guide_css = open(os.path.join(TOOLS_DIR, "onboarding.css"), encoding="utf-8").read()
    pwa_head = (
        '<meta name="description" content="hue《RGB》3D 實體專輯互動播放器">'
        '<meta property="og:type" content="website">'
        '<meta property="og:url" content="https://hue-album.github.io/">'
        '<meta property="og:title" content="hue · RGB">'
        '<meta property="og:description" content="hue《RGB》3D 實體專輯互動播放器">'
        '<meta property="og:image" content="https://hue-album.github.io/assets/og-cover.jpg?v=2">'
        '<meta property="og:image:width" content="1200">'
        '<meta property="og:image:height" content="630">'
        '<meta name="twitter:card" content="summary_large_image">'
        '<meta name="twitter:title" content="hue · RGB">'
        '<meta name="twitter:description" content="hue《RGB》3D 實體專輯互動播放器">'
        '<meta name="twitter:image" content="https://hue-album.github.io/assets/og-cover.jpg?v=2">'
        '<link rel="manifest" href="manifest.json">'
        '<link rel="apple-touch-icon" href="assets/icon-512.png">'
        '<meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="default">'
        '<meta name="theme-color" content="#ffffff">'
    )
    html = html.replace("</head>", pwa_head + '\n<style id="hueGuideStyles">' + guide_css + '</style>\n<script defer src="' + guide_url + '" onerror="this.onerror=null;var retry=document.createElement(&quot;script&quot;);retry.src=this.src;setTimeout(function(){document.head.appendChild(retry)},700)"></script>\n</head>', 1)

    # 掃描完整生成頁產出精簡靜態 Tailwind 3.4.17 CSS，並轉換新版空格 rgb() 語法以相容 Chromium 63（2019 Tizen 5.0 電視）
    html = remove_album_shuffle(html)
    tw_static_css = build_static_tailwind_css(html)
    tw_static_css = re.sub(
        r"rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*/\s*(var\([^)]+\)|[^)]+?)\s*\)",
        r"rgba(\1,\2,\3,\4)",
        tw_static_css,
    )
    tw_static_css = re.sub(
        r"rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\)",
        r"rgb(\1,\2,\3)",
        tw_static_css,
    )
    html = html.replace(
        "<!--HUE_TAILWIND_STATIC_CSS_SLOT-->",
        f'<style id="hueTailwindStaticCss">{tw_static_css}</style>',
        1,
    )

    # 壓縮多餘連續空行
    html = re.sub(r"\n(?:[ \t]*\n){2,}", "\n", html)

    # Batch only the initial album scene. Offscreen passes keep stock r128 behavior.
    scene_init = "const scene = new THREE.Scene();"
    assert html.count(scene_init) == 1 and html.count("__HUE_THREE_DIGEST__") == 1
    vendor = Path(REPO_ROOT, "vendor", "three-r128-batch.min.js")
    digest = hashlib.sha256(vendor.read_bytes()).hexdigest()[:12]
    html = html.replace("__HUE_THREE_DIGEST__", digest)
    html = html.replace(scene_init, scene_init + "\n      scene.hueBatchFirstFrame = true;", 1)

    # The groove map is radial. Write each pixel once, evaluate one octant only.
    start = html.index("      for (let y = 0; y < 1024; y++)", html.index("const groovePixels ="))
    end = html.index("      grooveCtx.putImageData", start)
    assert "Math.sin(radius * 5.1)" in html[start:end]
    html = html[:start] + """      const grooveWords = new Uint32Array(groovePixels.data.buffer);
      for (let y = 0; y < 512; y++) for (let x = 0; x <= y; x++) {
        const radius = Math.hypot(x - 511.5, y - 511.5);
        const i = y * 1024 + x, j = x * 1024 + y;
        const cell = i * 4;
        const value = 128 + 32 * Math.sin(radius * 2.8) + 9 * Math.sin(radius * 5.1);
        groovePixels.data[cell] = groovePixels.data[cell+1] = groovePixels.data[cell+2] = value;
        groovePixels.data[cell+3] = 255;
        const pixel = grooveWords[i];
        grooveWords[i+1023-2*x] = grooveWords[j] = grooveWords[j+1023-2*y] = pixel;
      }
      for (let y=0;y<512;y++) grooveWords.copyWithin((1023-y)*1024,y*1024,(y+1)*1024);
""" + html[end:]
    # Reuse the same cube directions without allocating six arrays for each texel.
    start = html.index("            const direction=[", html.index("function createAcrylicStudioEnvironment"))
    end = html.index("            let brightness=", start)
    assert "[-u,-v,-1]" in html[start:end]
    html = html[:start] + """            const a=face===0?1:face===1?-1:face===5?-u:u;
            const b=face===2?1:face===3?-1:-v;
            const c=face===0?-u:face===1?u:face===2?v:face===3?-v:face===4?1:-1;
            const length=Math.hypot(a,b,c);
            const dx=a/length,dy=b/length,dz=c/length;
""" + html[end:]
    start = html.index("            let brightness=", start)
    end = html.index("            const linear=", start)
    loop = html[start:end].replace("softboxes.forEach(function(box){", "for(const box of softboxes){").replace("if(denominator<=0.04)return;", "if(denominator<=0.04)continue;").replace("});", "}")
    assert "continue;" in loop and "for(const box" in loop
    html = html[:start] + loop + html[end:]

    assert "cdn.tailwindcss.com" not in html, "輸出 index.html 不應殘留 Tailwind CDN"
    assert '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js' not in html, "輸出 index.html 不應保留同步阻塞 Three.js script 標籤"

    # Decide once before either the UI bundle or deferred Three.js boots.
    quality = r"""<script>
(function(){
  var n=navigator, ua=n.userAgent||'', query=location.search;
  var tv=/[?&#]tv\b/i.test(query+location.hash) ||
    /SMART[- ]?TV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple|AFT[A-Z0-9]+|MiTV|VIDAA|DTV|TV Safari|\bTV\b/i.test(ua) ||
    typeof window.tizen!=='undefined'||typeof window.webapis!=='undefined';
  var cores=Number(n.hardwareConcurrency)||0, ram=Number(n.deviceMemory)||0;
  var handheld=/Android|iPhone|iPod|iPad|Mobile/i.test(ua) ||
    (n.maxTouchPoints>0 && Math.min(screen.width,screen.height)<900);
  var oldOS=/Android [4-9]\.|(?:iPhone )?OS (?:[89]|1[0-3])_/i.test(ua);
  var weak=(ram>0&&ram<=2)||(cores>0&&cores<=2)||
    (handheld&&((cores>0&&cores<=4)||oldOS));
  var forced=/(?:^|[?&])lite=([01])(?:&|$)/.exec(query);
  window.__isHueSmartTV=tv;
  window.__hueLite=forced?forced[1]==='1':tv||weak;
  window.__hueForceFull=!!forced&&forced[1]==='0';
  window.__hueUseLyrics=function(){
    window.__hueLyricsOnly=window.__isHueSmartTV=window.__hueLite=true;
    document.documentElement.classList.add('hue-lyrics-only','hue-lite');
    if(window.__hueScreensaver)window.__hueScreensaver.setFxOff(true);
    if(window.__enableHueTV)window.__enableHueTV();
  };
  if((tv&&window.__hueLite)||/[?&]lyrics=1(?:&|$)/.test(query)||!window.WebGLRenderingContext)window.__hueUseLyrics();
  if(window.__hueLite)document.documentElement.classList.add('hue-lite');
})();
</script>"""
    marker = '<meta name="viewport"'
    i = html.index('>', html.index(marker))+1
    html = html[:i] + "\n" + quality + html[i:]
    # Keep the transport, lyric clock and hand controls alive while the GPU sleeps.
    for old, new in (
        ("          renderSceneWithOpticalFilters();\n          return;", "          if (!window.__hueLite || !__isSmartTV) renderSceneWithOpticalFilters();\n          return;"),
        ("cdSpinAngle += cdAngularVelocity;", "if (window.__hueLite) cdAngularVelocity = 0;\n          else cdSpinAngle += cdAngularVelocity;"),
        ("cdAngularVelocity = v;", "cdAngularVelocity = window.__hueLite ? 0 : v;"),
        ("if (_cdShowRatio > 0.01 && !document.body", "if (!window.__hueLite && _cdShowRatio > 0.01 && !document.body"),
        ("if (state.autoRotate && !isDragging)", "if (!window.__hueLite && state.autoRotate && !isDragging)"),
        ("(!!state.autoRotate && (typeof audioPlayer", "(!window.__hueLite && !!state.autoRotate && (typeof audioPlayer"),
        ("(__inMusicMode && !!window.__hueIsMusicPlaying) ||", "((!window.__hueLite && __inMusicMode || document.body.classList.contains('hue-prism-layer')) && !!window.__hueIsMusicPlaying) ||"),
        ("          __cdShowcaseActive ||", "          (!window.__hueLite && __cdShowcaseActive) ||"),
        ("if (window.set3dCdSpinVelocity &&", "if (!window.__hueLite && window.set3dCdSpinVelocity &&"),
        ("} else if (playing) {\n          const spd = ch.swaySpeed", "} else if (playing && !window.__hueLite) {\n          const spd = ch.swaySpeed"),
        ("        const curTrack = ALBUM_TRACKS[currentTrackIdx] || ALBUM_TRACKS[0];\n        let rawBass", """        const still = window.__hueLite && !document.body.classList.contains('hue-prism-layer');
        const curTrack = ALBUM_TRACKS[currentTrackIdx] || ALBUM_TRACKS[0];
        let rawBass"""),
        ("            ensureWebAudioAnalyser();", "            if (!still) ensureWebAudioAnalyser();"),
        ("          // Sample real Web Audio", """          if (still && now > (window.__hueWakeUntil || 0)) return;
          // Sample real Web Audio"""),
        ("window.__huePrewarm3DBackdrop = function (trk) {", """window.__huePrewarm3DBackdrop = function (trk) {
        if (window.__hueLite && (!window.__hueScreensaver || window.__hueScreensaver.isFxOff())) return false;"""),
    ):
        if html.count(old)!=1:
            raise RuntimeError("Lightweight mode anchor mismatch: "+old)
        html=html.replace(old,new,1)

    # Keep the audio player independent of the 3D boot barrier.
    for count, old, new in (
        (1, 'function startThreeCoreInit() {', """function startThreeCoreInit() {
if(!window.__hueLyricsOnly && !window.__hueGLCanvas){
  // Reuse this canvas so probing never allocates a second GL context.
  const canvas=document.createElement('canvas');
  const low=window.__hueLite||window.__isHueSmartTV||window.innerWidth<768||
    ('ontouchstart' in window && Math.min(screen.width,screen.height)<900);
  const config={alpha:true,antialias:!low,powerPreference:window.__hueLite?'low-power':'high-performance'};
  let gl=null;
  try{gl=canvas.getContext('webgl2',config)||canvas.getContext('webgl',config)||canvas.getContext('experimental-webgl',config);}catch(e){}
  if(!gl)window.__hueUseLyrics();
  else {
    window.__hueGLCanvas=canvas;
    let timer,losses=0,last=0;
    function fallback(){
      clearTimeout(timer);
      window.__hueGLPaused=true;
      if(window.__sleepHue3D)window.__sleepHue3D();
      canvas.style.visibility='hidden';
      window.__hueUseLyrics();
      document.body.classList.remove('hue-prism-only','hue-prism-active','hue-prism-layer');
      if(window.__hueStatus)window.__hueStatus('3D 畫面無法恢復，已切換至歌詞模式');
    }
    canvas.addEventListener('webglcontextlost',function(e){
      e.preventDefault();
      if(window.__hueLyricsOnly)return;
      const now=performance.now();
      losses=now-last<60000?losses+1:1;last=now;
      window.__hueGLPaused=true;
      if(window.__sleepHue3D)window.__sleepHue3D();
      clearTimeout(timer);
      if(losses>=3){fallback();return;}
      timer=setTimeout(fallback,8500);
    });
    canvas.addEventListener('webglcontextrestored',function(){
      clearTimeout(timer);
      // Let three.js restore its internal caches before drawing.
      setTimeout(function(){
        if(window.__hueLyricsOnly||gl.isContextLost())return;
        window.__hueGLPaused=false;
        document.dispatchEvent(new Event('hue:glready'));
        if(window.__wakeHue3D)window.__wakeHue3D(2400);
      },0);
    });
  }
}
if(window.__hueLyricsOnly){resolveThreeReady();return;}
if(!window.__hueLite && window.__hueLoadFx)window.__hueLoadFx();"""),
        (2, "threeReadyResolved && window.hueViewer", "threeReadyResolved && (window.hueViewer || window.__hueLyricsOnly)"),
        (2, "window.__initHue3DEngine();", """try{window.__initHue3DEngine();}catch(error){
if(!/webgl|context creation/i.test(String(error)))throw error;
window.__hueUseLyrics();
}"""),
        (1, "window.setMobileMusicView = function (viewMode) {","window.setMobileMusicView = function (viewMode) { if(window.__hueLyricsOnly)return;"),
        (1, "const __isLowPowerGPU = __isMobileDevice || __isSmartTV;", "const __isLowPowerGPU = __isMobileDevice || __isSmartTV || window.__hueLite;"),
        (1, "new THREE.WebGLRenderer({ antialias:", "new THREE.WebGLRenderer({ canvas:window.__hueGLCanvas, antialias:"),
        (1, "powerPreference: 'high-performance'", "powerPreference: window.__hueLite?'low-power':'high-performance'"),
        (1, "__isSmartTV ? 0.5 : (__isMobileDevice ? 1.0 : 2)", "__isSmartTV ? 0.5 : ((__isMobileDevice||window.__hueLite) ? 1.0 : 2)"),
        (1, "const cap = window.__isHueSmartTV ? 0.5 :", """const cap = window.__isHueSmartTV ? 0.5 : window.__hueLite ?
(document.body.classList.contains("music-mode") && window.__mobileMusicView==="pet" ? 1.5 : 1) :"""),
        (1, "performance.now() + (ms || 1800)", "performance.now() + (window.__hueLite && !document.body.classList.contains('hue-prism-layer') ? Math.min(ms || 500,500) : (ms || 1800))"),
        (1, "const isImmediate = (sheetIdx === 0);", "const isImmediate = !window.__hueLite && (sheetIdx === 0);"),
        (1, "if (__lyricBatchTimer === null)", "if (!window.__hueLite && __lyricBatchTimer === null)"),
        (1, 'if (typeof window.__accelerateLyricBatchLoad === "function")', 'if (!window.__hueLite && typeof window.__accelerateLyricBatchLoad === "function")'),
        (1, 'window.__prioritizeLyricSheetForTrack(trackIdx);', 'if(!window.__hueLite || window.__mobileMusicView==="pet")window.__prioritizeLyricSheetForTrack(trackIdx);'),
        (1, 'window.__mobileMusicView = nextView;', """window.__mobileMusicView = nextView;
if(window.__hueLite){
 if(nextView==='pet' && window.__prioritizeLyricSheetForTrack)window.__prioritizeLyricSheetForTrack(window.__hueCurrentTrackIdx||0);
 window.__syncHueMobileDpr();
}"""),
        (1, 'function applyPresetMode(mode, instant = false) {', """function applyPresetMode(mode, instant = false) {
        if(window.__hueLite && mode!=='assembled' && window.__accelerateLyricBatchLoad)window.__accelerateLyricBatchLoad();"""),
        (1, "let __musicRafId = null;", """let __musicRafId = null, musicTimer=false;
      function scheduleMusicUI(){
        musicTimer=window.__hueLite && !document.body.classList.contains('hue-prism-layer');
        __musicRafId=musicTimer?setTimeout(function(){tickMusicPlayer(performance.now());},84):requestAnimationFrame(tickMusicPlayer);
      }"""),
        (2, "__musicRafId = requestAnimationFrame(tickMusicPlayer);","scheduleMusicUI();"),
        (1, "cancelAnimationFrame(__musicRafId);","if(musicTimer)clearTimeout(__musicRafId);else cancelAnimationFrame(__musicRafId);"),
        (1, "window.__huePrevFp = __fp;", """window.__huePrevFp = __fp;
        if(window.__hueSampleFrame && !window.__hueLite)window.__hueSampleFrame(now,__isDirty && (__inMusicMode || state.autoRotate || document.body.classList.contains('hue-prism-layer')));"""),
    ):
        if html.count(old)!=count:
            raise RuntimeError("Playback tier anchor mismatch: "+old)
        html=html.replace(old,new)

    assert html.count(PLAY_VERSION_SLOT) == 1, "缺少入場版號欄位"
    release_version = play_release_version(html, assets_dir)
    html = html.replace(PLAY_VERSION_SLOT, release_version, 1)

    os.makedirs(os.path.dirname(os.path.abspath(out_html)), exist_ok=True)
    with open(out_html, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)

    new_size = os.path.getsize(out_html)
    new_mb = new_size / (1024 * 1024)
    print(f"Saved: {out_html} ({release_version})")
    print(f"Externalized assets: {len(exported_assets)} WebP files in {assets_dir}")
    print(f"Round 2 build | Size: {orig_size / (1024*1024):.2f} MB -> {new_mb:.3f} MB ({(new_size - orig_size) / 1024:+.1f} KB)")
    assert new_mb <= 0.81, f"Play 版 index.html 應 <= 0.81 MiB，實際 {new_mb:.3f} MiB"

    summary = {
        "src_html": os.path.abspath(src_html),
        "out_html": os.path.abspath(out_html),
        "assets_dir": os.path.abspath(assets_dir),
        "orig_bytes": orig_size,
        "out_bytes": new_size,
        "release_version": release_version,
        "out_kb": round(new_size / 1024.0, 2),
        "tailwind_css_bytes": len(tw_static_css.encode("utf-8")),
        "externalized_assets_count": len(exported_assets),
        "removed_dev_blocks": [{"id": x[0], "lines": x[1], "bytes": x[2]} for x in removed_dev_blocks],
    }
    if stats_out:
        os.makedirs(os.path.dirname(os.path.abspath(stats_out)), exist_ok=True)
        with open(stats_out, "w", encoding="utf-8") as sf:
            json.dump(summary, sf, ensure_ascii=False, indent=2)
    return summary


def main():
    parser = argparse.ArgumentParser(description="建置 hue 3D Album Player (Round 2)")
    parser.add_argument("--src", default=DEFAULT_SRC_HTML, help="母版 studio.html 路徑")
    parser.add_argument("--out", default=DEFAULT_OUT_HTML, help="輸出 index.html 路徑")
    parser.add_argument("--assets-dir", default=DEFAULT_ASSETS_DIR, help="輸出 assets 目錄")
    parser.add_argument("--lyric-source-dir", default=None, help="可選：1536 PNG 歌詞來源目錄（省略則使用 repo canonical lossless WebP）")
    parser.add_argument("--stats-out", default=None, help="可選：建置統計 JSON 輸出路徑")
    args = parser.parse_args()
    build_play_edition(
        src_html=args.src,
        out_html=args.out,
        assets_dir=args.assets_dir,
        lyric_source_dir=args.lyric_source_dir,
        stats_out=args.stats_out,
    )


if __name__ == "__main__":
    main()
