# -*- coding: utf-8 -*-
"""驗證生成後 index.html 的所有內嵌 <script> 語法（node --check）、24 張 WebP 與靜態結構完整性。"""

import argparse
import hashlib
import html.parser
import io
import json
import os
import re
import subprocess
import sys
import tempfile
from PIL import Image
from build_play_edition import PLAY_VERSION_SLOT, play_release_version

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(TOOLS_DIR)

EXPECTED_ASSETS = sorted([
    "lentImg1.webp", "lentImg2.webp", "lentImg3.webp", "acrylicPrintImg.webp",
    "HUE_STICKER_DIFFUSE_DATA_URI.webp", "HUE_STICKER_NORMAL_DATA_URI.webp",
    "HUE_STICKER_HEIGHT_DATA_URI.webp", "HUE_STICKER_SHADOW_DATA_URI.webp",
    "PET_SPINE_PRINT_DATA_URI.webp", "PET_RED_HALO_DATA_URI.webp",
    "PET_GREEN_HALO_DATA_URI.webp", "PET_BLUE_HALO_DATA_URI.webp",
    "lenticularBackTex.webp", "printTexture.webp",
    "LYRIC_1_FRONT.webp", "LYRIC_1_BACK.webp",
    "LYRIC_2_FRONT.webp", "LYRIC_2_BACK.webp",
    "LYRIC_3_FRONT.webp", "LYRIC_3_BACK.webp",
    "LYRIC_4_FRONT.webp", "LYRIC_4_BACK.webp",
    "LYRIC_5_FRONT.webp", "LYRIC_5_BACK.webp",
])

REMOVED_DEV_IDS = [
    "topHeader", "legacySidebarElements", "specModal", "lyricDockModal",
    "lyricDockMiniPill", "layerModal", "partInspector", "lenticularAngleIndicator",
    "freeDragHudPill", "petStandaloneOverlay", "labels3dContainer",
    "btnExpandSidebar", "musicEditorialGrain",
]

REQUIRED_KEEP_IDS = [
    "hueRgbGate", "rgbGateLogo", "rgbSlotsWrap", "rgbPassInput", "rgbMemoryActions",
    "btnPlayGateAction", "btnResetRgbCode", "canvasContainer", "floatingDock",
    "btnMobileDockToggle", "mobilePresetSelect", "musicModeBottomBar",
    "musicModeLyricsFloat", "playerLyricsScroll", "playerTrackListDrawer",
    "btnEnterMusicPlayer", "btnBackToAlbumHome", "mobileViewSwitcher",
    "btnTopShelfToggle", "rgbLightboxBar", "rgbLightboxOverlay", "rgbLightboxHint",
    "btnBottomShelfToggle", "playBottomControls", "mobileCoverTiltHint",
    "btnUnlockAudioPill", "lentImg1", "lentImg2", "lentImg3", "acrylicPrintImg", "hueLogoImg",
]


class TagCounter(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.count = 0
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        self.count += 1
        for k, v in attrs:
            if k == "id" and v:
                self.ids.add(v)


def check_html(index_path, assets_dir, baseline_path=None):
    html_text = open(index_path, encoding="utf-8").read()
    size_bytes = os.path.getsize(index_path)
    version_tag = re.search(r'<small id="hueGateVersion">(v[0-9a-f]{8})</small>', html_text)
    assert version_tag, "密碼門未顯示正確格式的版本號"
    unsigned_html = html_text[:version_tag.start(1)] + PLAY_VERSION_SLOT + html_text[version_tag.end(1):]
    assert version_tag[1] == play_release_version(unsigned_html, assets_dir), "版號與生成內容不一致"

    # 1. DOM 節點與 ID 完整性
    tc = TagCounter()
    tc.feed(html_text)
    for rid in REMOVED_DEV_IDS:
        assert rid not in tc.ids, f"工程 UI 元素 #{rid} 仍殘留於 index.html"
    for kid in REQUIRED_KEEP_IDS:
        assert kid in tc.ids, f"Play 版必要元素 #{kid} 遺失於 index.html"

    # 2. 靜態安全與結構檢查
    assert "cdn.tailwindcss.com" not in html_text, "不應殘留 Tailwind CDN"
    assert '<style id="hueTailwindStaticCss">' in html_text, "缺少內嵌靜態 Tailwind CSS"
    assert '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js' not in html_text, "Three.js 應改為非同步延後載入，不應同步阻塞於 <head>"
    assert "window.__initHue3DEngine" in html_text, "缺少延後 3D 初始化入口 __initHue3DEngine"
    assert "__mergeStaticMeshesInGroup(cdTrayGroup" in html_text, "缺少 cdTrayGroup 靜態幾何合併呼叫"
    assert "__mergeStaticMeshesInGroup(cdDiscGroup" in html_text, "缺少 cdDiscGroup 同心環幾何合併呼叫"
    assert "window.__hueAudioPreloadState" in html_text, "缺少音訊有限預載狀態機"
    assert "window.__sleepHue3D" in html_text and "window.__syncMusicLoopState" in html_text, "缺少真省電休眠控制介面"
    assert '<img id="hueLogoImg" src="data:image/png;base64,' in html_text, "#hueLogoImg 應為 1x1 透明 PNG"
    for pre in ("https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://fonts.gstatic.com"):
        assert f'rel="preconnect" href="{pre}"' in html_text, f"缺少 preconnect: {pre}"

    # 3. 逐一抽出內嵌 <script> 用 node --check 檢驗 JS 語法
    scripts = re.findall(r"<script\b[^>]*>(.*?)</script>", html_text, re.S | re.I)
    assert len(scripts) >= 4, f"預期至少 4 個內嵌 <script> 區塊，實際 {len(scripts)}"
    with tempfile.TemporaryDirectory(prefix="hue_jscheck_") as tmp:
        for idx, code in enumerate(scripts):
            if not code.strip():
                continue
            js_path = os.path.join(tmp, f"script_{idx}.js")
            with open(js_path, "w", encoding="utf-8") as jf:
                jf.write(code)
            res = subprocess.run(["node", "--check", js_path], capture_output=True, text=True)
            if res.returncode != 0:
                raise AssertionError(
                    f"第 {idx} 個 <script> 語法錯誤 (exit={res.returncode}):\n{res.stderr}"
                )

    # Deferred local UI module must be present, content-addressed and syntactically valid.
    local_scripts = re.findall(r'<script defer src="([^"]*play-ui-[0-9a-f]{12}\.js)"[^>]*></script>', html_text)
    assert len(local_scripts) == 1, local_scripts
    guide_path = os.path.join(os.path.dirname(index_path), local_scripts[0])
    assert os.path.isfile(guide_path), guide_path
    with open(guide_path, encoding="utf-8") as f:
        fx_urls=re.findall(r'src="([^"]*play-fx-[0-9a-f]{12}\.js)"',f.read())
    assert len(fx_urls)==1, fx_urls
    fx_path=os.path.join(os.path.dirname(index_path),fx_urls[0])
    with open(fx_path,"rb") as f:
        assert hashlib.sha256(f.read()).hexdigest()[:12] in os.path.basename(fx_path)
    subprocess.run(["node","--check",fx_path],check=True)
    result = subprocess.run(["node", "--check", guide_path], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr

    # 4. 檢查 24 張 assets/*.webp 與歌詞 9 張 1536 無損 + LYRIC_5_BACK 64x64 透明無損
    disk_assets = sorted(f for f in os.listdir(assets_dir) if f.endswith(".webp"))
    assert disk_assets == EXPECTED_ASSETS, f"assets 清單不符: missing={set(EXPECTED_ASSETS)-set(disk_assets)} extra={set(disk_assets)-set(EXPECTED_ASSETS)}"
    for i in range(1, 6):
        for side in ("FRONT", "BACK"):
            fname = f"LYRIC_{i}_{side}.webp"
            p = os.path.join(assets_dir, fname)
            raw = open(p, "rb").read()
            assert raw[:4] == b"RIFF" and raw[8:16] == b"WEBPVP8L", f"{fname} 非無損 VP8L WebP"
            exp_dim = 64 if fname == "LYRIC_5_BACK.webp" else 1536
            with Image.open(io.BytesIO(raw)) as im:
                assert im.size == (exp_dim, exp_dim), f"{fname} 尺寸異常: {im.size}"

    for fname, dim in [('printTexture.webp', 1418), ('lenticularBackTex.webp', 1536)]:
        raw = open(os.path.join(assets_dir, fname), 'rb').read()
        assert raw[:4] == b'RIFF' and raw[8:16] == b'WEBPVP8L', f'{fname} must remain lossless'
        with Image.open(io.BytesIO(raw)) as im:
            assert im.size == (dim, dim), f'{fname}: {im.size}'

    report = {
        "text_maps_lossless": {"printTexture": 1418, "lenticularBackTex": 1536},
        "index_path": os.path.abspath(index_path),
        "index_bytes": size_bytes,
        "release_version": version_tag[1],
        "index_kb": round(size_bytes / 1024.0, 2),
        "dom_element_tags": tc.count,
        "unique_dom_ids": len(tc.ids),
        "inline_scripts_checked": len(scripts),
        "assets_count": len(disk_assets),
        "all_lyrics_lossless_vp8l": True,
    }
    if baseline_path and os.path.isfile(baseline_path):
        b_tc = TagCounter()
        b_tc.feed(open(baseline_path, encoding="utf-8").read())
        b_bytes = os.path.getsize(baseline_path)
        report["baseline_comparison"] = {
            "baseline_bytes": b_bytes,
            "bytes_delta": size_bytes - b_bytes,
            "bytes_delta_pct": round((size_bytes - b_bytes) / max(1, b_bytes) * 100.0, 2),
            "baseline_dom_tags": b_tc.count,
            "round2_dom_tags": tc.count,
            "dom_tags_delta": tc.count - b_tc.count,
            "dom_tags_delta_pct": round((tc.count - b_tc.count) / max(1, b_tc.count) * 100.0, 2),
            "baseline_unique_ids": len(b_tc.ids),
            "round2_unique_ids": len(tc.ids),
        }
    print("[CHECK_GENERATED_JS_OK]", json.dumps(report, ensure_ascii=False, indent=2))
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--index", default=os.path.join(REPO_ROOT, "index.html"))
    parser.add_argument("--assets-dir", default=os.path.join(REPO_ROOT, "assets"))
    parser.add_argument("--baseline", default=os.path.join(REPO_ROOT, "artifacts", "round2", "baseline_6f958a0.html"))
    args = parser.parse_args()
    check_html(args.index, args.assets_dir, args.baseline if os.path.isfile(args.baseline) else None)


if __name__ == "__main__":
    main()
