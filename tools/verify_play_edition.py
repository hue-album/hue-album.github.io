# -*- coding: utf-8 -*-
"""跨平台完整驗證 hue 3D Album Player (Round 2)：桌機 1440x900 ＋ 手機直向 390x844 (DPR=2)。

保留第一輪 100% 實質驗證覆蓋，並新增第二輪六項效能升級必驗斷言：
1. 密碼門優先可操作（延後 3D 初始化＋背景分批載入 24 張貼圖，含 9 張 1536 無損與 64x64 透明）
2. 13 個工程 UI 已從 DOM 安全移除且零 JS 例外
3. 密碼門／RGB 燈箱／背景分頁／靜止場景真正停止 GPU (render.frame delta=0) 與 CPU (rAF delta=0)，且背景／燈箱音樂續播
4. 剛體幾何合併（cdTrayGroup、cdDiscGroup 同心環）與 draw calls 實測
5. 音訊未解鎖前零下載、解鎖後優先當首再有限預載下一首（最多 1 首、禁止 9 首全量預載或重複下載）
6. 右鍵平移（pan）與左鍵上下拖曳（phi）不退化
"""

import argparse
import base64
import functools
import http.server
import io
import json
import mimetypes
import os
import platform
import re
import shutil
import socket
import sys
import threading
import time
import urllib.parse
import urllib.request
from PIL import Image
import websocket
from contextlib import ExitStack
from browser_test_process import browser_process, test_cdp, test_http_server, test_profile
from browser_test_support import render_scale_preload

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

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("audio/mpeg", ".mp3")


def find_browser_binary():
    """跨平台偵測 Edge / Chrome / Chromium 執行檔。"""
    env_bin = os.environ.get("HUE_BROWSER_BIN") or os.environ.get("CHROME_BIN") or os.environ.get("EDGE_BIN")
    if env_bin and os.path.exists(env_bin):
        return env_bin
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        shutil.which("msedge"),
        shutil.which("microsoft-edge"),
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
    ]
    for c in candidates:
        if c and os.path.exists(c):
            return c
    raise FileNotFoundError("找不到 Edge / Chrome / Chromium 執行檔，請設定 HUE_BROWSER_BIN 環境變數")


def find_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def start_local_http_server(directory):
    """啟動背景隨機埠靜態 HTTP 伺服器（支援 Range 請求、音訊請求追蹤與狀態統計）。"""
    lock = threading.Lock()
    stats = {"served_ok": set(), "errors_404": [], "audio_requests": []}

    class RangeQuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

        def send_error(self, code, message=None, explain=None):
            if code == 404:
                with lock:
                    stats["errors_404"].append(self.path)
            super().send_error(code, message, explain)

        def do_GET(self):
            range_hdr = self.headers.get("Range")
            path = self.translate_path(self.path)
            if os.path.isfile(path):
                file_size = os.path.getsize(path)
                ctype = self.guess_type(path)
                clean_path = urllib.parse.urlsplit(self.path).path
                if range_hdr and range_hdr.startswith("bytes="):
                    m = re.match(r"bytes=(\d*)-(\d*)", range_hdr.strip())
                    if m:
                        start = int(m.group(1)) if m.group(1) else 0
                        end = int(m.group(2)) if m.group(2) else (file_size - 1)
                        end = min(end, file_size - 1)
                        if start <= end < file_size:
                            length = end - start + 1
                            self.send_response(206)
                            self.send_header("Content-Type", ctype)
                            self.send_header("Accept-Ranges", "bytes")
                            self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                            self.send_header("Content-Length", str(length))
                            self.send_header("Cache-Control", "no-cache")
                            self.end_headers()
                            try:
                                with open(path, "rb") as f:
                                    f.seek(start)
                                    self.wfile.write(f.read(length))
                            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                                pass
                            with lock:
                                stats["served_ok"].add(clean_path)
                                if clean_path.startswith("/audio/"):
                                    stats["audio_requests"].append({"path": clean_path, "status": 206, "bytes": length})
                            return
                self.send_response(200)
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Length", str(file_size))
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                try:
                    with open(path, "rb") as f:
                        self.wfile.write(f.read())
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    pass
                with lock:
                    stats["served_ok"].add(clean_path)
                    if clean_path.startswith("/audio/"):
                        stats["audio_requests"].append({"path": clean_path, "status": 200, "bytes": file_size})
                return
            super().do_GET()

    handler_cls = functools.partial(RangeQuietHandler, directory=directory)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler_cls)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    try:
        thread.start()
    except BaseException:
        httpd.server_close()
        raise
    return httpd, thread, port, stats, lock


class CDPClient:
    """透過 WebSocket 與瀏覽器 CDP 通訊並收集全域事件。"""

    def __init__(self, ws_url):
        self.ws = websocket.create_connection(ws_url, timeout=60)
        self.msg_id = 0
        self.events = []

    def call(self, method, params=None):
        self.msg_id += 1
        req_id = self.msg_id
        payload = {"id": req_id, "method": method, "params": params or {}}
        self.ws.send(json.dumps(payload))
        while True:
            raw = self.ws.recv()
            msg = json.loads(raw)
            if msg.get("id") == req_id:
                if "error" in msg:
                    raise RuntimeError(f"CDP 呼叫失敗 ({method}): {msg['error']}")
                return msg.get("result", {}), self.events
            self.events.append(msg)

    def eval_js(self, expr, await_promise=False):
        res, _ = self.call(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True, "awaitPromise": await_promise},
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS 執行例外: {json.dumps(res['exceptionDetails'], ensure_ascii=False)}")
        return res.get("result", {}).get("value")

    def drain_events(self):
        self.ws.settimeout(0.2)
        try:
            while True:
                raw = self.ws.recv()
                self.events.append(json.loads(raw))
        except Exception:
            pass
        finally:
            self.ws.settimeout(60)
        return self.events

    def close(self):
        self.ws.close(timeout=1)


def wait_for_cdp(port, timeout_sec=30):
    deadline = time.time() + timeout_sec
    url = f"http://127.0.0.1:{port}/json"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                pages = json.loads(resp.read().decode("utf-8"))
                for page in pages:
                    if page.get("type") == "page" and "webSocketDebuggerUrl" in page:
                        return page["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.25)
    raise TimeoutError(f"CDP 埠 {port} 於 {timeout_sec} 秒內未就緒")


def wait_gate_interactive(cdp, timeout_sec=15):
    """等待密碼門可操作（不等待 3D 初始化完成）。"""
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        st = cdp.eval_js(
            """
            (() => {
                if (window.__hueGateReady !== true) return null;
                return {
                    gateReadyMs: window.__hueGateReadyMs,
                    hasHueViewerAtGateReady: !!window.hueViewer,
                    stage: window.__hue3DInitStage || null
                };
            })()
            """
        )
        if st:
            return st
        time.sleep(0.05)
    raise TimeoutError("密碼門未在期限內可操作")


def wait_ready(cdp, require_all_lyrics=True):
    """等待 3D 核心、首頁按鈕、音樂播放器與背景分批 24 張貼圖初始化完成。"""
    for _ in range(90):
        time.sleep(0.30)
        ok = cdp.eval_js(
            f"""
            (() => {{
                const baseOk = !!window.hueViewer && !!window.audioPlayer && !!document.getElementById("hueRgbGate") &&
                    !!document.getElementById("btnEnterMusicPlayer") && !!document.getElementById("btnBackToAlbumHome") &&
                    typeof window.setMobileMusicView === "function";
                if (!baseOk) return false;
                const imgs = ["lentImg1", "lentImg2", "lentImg3", "acrylicPrintImg"].map(id => document.getElementById(id));
                const imgsOk = imgs.every(el => el && el.complete && el.naturalWidth > 0);
                const lp = window.hueViewer.lyricSheetPrintPairs && window.hueViewer.lyricSheetPrintPairs[0];
                const lyrImg = lp && lp.frontMesh && lp.frontMesh.material && lp.frontMesh.material.map && lp.frontMesh.material.map.image;
                const lyrOk = !!(lyrImg && lyrImg.width >= 1536);
                const allLyrOk = {str(bool(require_all_lyrics)).lower()} ? (window.__hueAllLyricTexturesLoaded === true) : true;
                return imgsOk && lyrOk && allLyrOk;
            }})()
            """
        )
        if ok is True:
            return
    raise TimeoutError("index.html 或背景分批 24 張貼圖未在期限內完成初始化")


def wait_gate_hidden(cdp):
    # 正式流程含最長6秒的3D就緒保護，再加CSS退場；CI不可只等5秒。
    deadline = time.monotonic() + 12
    while time.monotonic() < deadline:
        if cdp.eval_js("getComputedStyle(document.getElementById('hueRgbGate')).visibility === 'hidden'"):
            return
        time.sleep(0.05)
    diagnostic = cdp.eval_js("({gate:document.getElementById('hueRgbGate').className,input:document.getElementById('rgbPassInput').value,stage:window.__hue3DInitStage,focus:document.hasFocus()})")
    raise TimeoutError(f'Gate exit transition did not finish: {diagnostic}')


def watch_gate_home_transition(cdp, reduced_motion):
    cdp.call("Emulation.setEmulatedMedia", {"features": [
        {"name": "prefers-reduced-motion", "value": "reduce" if reduced_motion else "no-preference"}
    ]})
    cdp.eval_js("""(() => {
        const canvas = document.getElementById('canvasContainer');
        window.__gateHomeTransitions = [];
        new MutationObserver(() => {
            const style = getComputedStyle(canvas);
            window.__gateHomeTransitions.push([document.body.className, style.animationName, style.opacity]);
            if (!document.body.classList.contains('gate-revealing') || window.__gateHomeTransitionTest) return;
            const reveal = canvas.getAnimations().find(a => a.animationName === 'hueHomeReveal');
            if (!reveal) return;
            const frames = reveal.effect.getKeyframes();
            const controls = getComputedStyle(document.getElementById('musicModeBottomBar'));
            const st = window.__gateHomeTransitionTest = {
                gateLeaving: document.getElementById('hueRgbGate').classList.contains('is-unlocked'),
                firstOpacity: Number(frames[0].opacity), lastOpacity: Number(frames.at(-1).opacity),
                transform: frames[0].transform,
                controls: controls.animationName, delay: controls.animationDelay,
                sceneReady: !!window.hueViewer, finished: false
            };
            reveal.finished.then(() => { st.finished = true; }, () => { st.cancelled = true; });
        }).observe(document.body, {attributes:true, attributeFilter:['class']});
    })()""")


def assert_gate_home_transition(cdp, reduced_motion):
    st = cdp.eval_js("window.__gateHomeTransitionTest")
    assert st and st["gateLeaving"] and st["sceneReady"] and st["firstOpacity"] == 0 and st["lastOpacity"] == 1, cdp.eval_js("({test:window.__gateHomeTransitionTest, transitions:window.__gateHomeTransitions})")
    assert st["controls"] == "hueHomeUiIn" and st["delay"] == "0.14s", st
    assert (st["transform"] == "none") == reduced_motion, st
    deadline = time.monotonic() + 4
    while time.monotonic() < deadline:
        if cdp.eval_js("!document.body.classList.contains('gate-revealing') && getComputedStyle(document.getElementById('canvasContainer')).opacity==='1'"):
            completed = cdp.eval_js("window.__gateHomeTransitionTest")
            assert completed["finished"] and not completed.get("cancelled"), completed
            cdp.call("Emulation.setEmulatedMedia", {"features": []})
            print(f"[GATE_HOME_TRANSITION] reducedMotion={reduced_motion} {completed}", flush=True)
            return
        time.sleep(0.05)
    raise AssertionError("Home entry animation did not settle")


def wait_scene_settled(cdp, timeout=45):
    """Wait for the stationary fixture's camera easing; never force its rAF loop off."""
    deadline = time.monotonic() + timeout
    last_frame = None
    stable = 0
    while time.monotonic() < deadline:
        sample = cdp.eval_js('({frame:window.hueViewer.renderer.info.render.frame,idleFrames:window.__hueIdleFrames||0})')
        frame = sample['frame']
        stable = stable + 1 if frame == last_frame else 0
        # A slow software frame can take >400ms. Require the app's actual
        # convergence threshold as well as unchanged rendered frames.
        if stable >= 2 and sample['idleFrames'] >= 25:
            return
        last_frame = frame
        time.sleep(0.2)
    raise TimeoutError('Scene failed to sleep after physical motion settled')


def settle_album_without_backdrop(cdp):
    # A slow runner may already have crossed the 15s idle threshold.
    # Measure the album alone after the real fade and two rendered frames.
    cdp.eval_js("window.__hueScreensaver.activity(false)")
    deadline = time.monotonic() + 8
    while cdp.eval_js("document.body.classList.contains('hue-prism-layer')"):
        assert time.monotonic() < deadline, 'Idle backdrop did not finish fading out'
        time.sleep(0.1)
    pump_frames(cdp, 3)
    assert not cdp.eval_js("document.body.classList.contains('hue-prism-layer')")


def pump_frames(cdp, frames=35):
    """主動喚醒並推進指定數量之 rAF 動畫影格，確保相機運鏡與光暈完全收斂。"""
    # These fixtures represent an actively interacting user. Idle/screensaver
    # tests wait naturally and deliberately do not call this helper.
    cdp.eval_js("if (window.__hueScreensaver) window.__hueScreensaver.activity(); if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(2400);")
    remaining = int(frames)
    for _ in range(10):
        if remaining <= 0:
            break
        batch = min(20, remaining)
        done_cnt = int(
            cdp.eval_js(
                f"""
                new Promise(resolve => {{
                    let count = 0;
                    let done = false;
                    const t = setTimeout(() => {{ if (!done) {{ done = true; resolve(count); }} }}, 3000);
                    function step() {{
                        if (done) return;
                        count++;
                        if (count >= {batch}) {{ done = true; clearTimeout(t); resolve(count); }}
                        else requestAnimationFrame(step);
                    }}
                    requestAnimationFrame(step);
                }})
                """,
                await_promise=True,
            )
            or 0
        )
        remaining -= done_cnt
        if done_cnt < batch and remaining > 0:
            cdp.call("Page.captureScreenshot", {"format": "jpeg", "quality": 20})


def measure_true_sleep(cdp, wait_sec=0.55):
    """同時量測 WebGL render.frame delta 與頁面自身 rAF callback delta，驗證真正停止 GPU 與 CPU 迴圈。"""
    cdp.eval_js(
        """
        (() => {
            if (!window.__verifyRafHooked) {
                window.__verifyRafHooked = true;
                window.__verifyRafCount = 0;
                const orig = window.requestAnimationFrame.bind(window);
                window.requestAnimationFrame = function(cb) {
                    return orig(function(ts) {
                        window.__verifyRafCount++;
                        return cb(ts);
                    });
                };
            }
        })()
        """
    )
    f0 = cdp.eval_js("(() => ({ frame: window.hueViewer ? window.hueViewer.renderer.info.render.frame : 0, raf: window.__verifyRafCount || 0 }))()")
    time.sleep(wait_sec)
    f1 = cdp.eval_js("(() => ({ frame: window.hueViewer ? window.hueViewer.renderer.info.render.frame : 0, raf: window.__verifyRafCount || 0 }))()")
    return {
        "frameDelta": int(f1["frame"] - f0["frame"]),
        "rafDelta": int(f1["raf"] - f0["raf"]),
    }


def assert_cd_spinning(cdp, label):
    """Observe actual CD motion without waking or manually pumping the renderer."""
    expr = "({angle:window.hueViewer.getCDSpinAngle(), rotation:window.hueViewer.cdDiscGroup.rotation.z, frame:window.hueViewer.renderer.info.render.frame, paused:window.audioPlayer.paused})"
    assert cdp.eval_js("window.__hueForceFull === true && window.__hueLite === false"), label
    before = cdp.eval_js(expr)
    deadline = time.monotonic() + 10
    after = before
    while time.monotonic() < deadline:
        time.sleep(0.05)
        after = cdp.eval_js(expr)
        # Render passes can advance frame counters before a physical update.
        if (after['frame'] - before['frame'] >= 3
                and abs(after['angle'] - before['angle']) > 0.02
                and abs(after['rotation'] - before['rotation']) > 0.02):
            break
    angle_delta = after['angle'] - before['angle']
    rotation_delta = after['rotation'] - before['rotation']
    print(f'[CD_SPIN_{label}] angleDelta={angle_delta:.6f} rotationDelta={rotation_delta:.6f} frames={after["frame"]-before["frame"]}', flush=True)
    assert after['frame'] - before['frame'] >= 3, (label, before, after)
    assert not after['paused'], f'{label}: expected real audio playback'
    assert abs(angle_delta) > 0.02 and abs(rotation_delta) > 0.02, f'{label}: CD stopped while audio played: {before} -> {after}'


def type_gate_chars(cdp, chars):
    for ch in chars:
        cdp.eval_js(
            f"""
            (() => {{
                const inp = document.getElementById('rgbPassInput');
                inp.focus();
                inp.value = inp.value + {json.dumps(ch)};
                inp.dispatchEvent(new Event('input', {{ bubbles: true }}));
            }})()
            """
        )
        time.sleep(0.08)


def assert_lightbox_background(cdp, color, overlay_visible=True):
    state = cdp.eval_js("""(() => ({
        page: getComputedStyle(document.documentElement).backgroundColor,
        body: getComputedStyle(document.body).backgroundColor,
        overlay: getComputedStyle(document.getElementById('rgbLightboxOverlay')).backgroundColor,
        theme: document.querySelector('meta[name="theme-color"]').content
    }))()""")
    rgb = tuple(bytes.fromhex(color[1:]))
    computed_color = f"rgb{rgb}"
    assert state["page"] == state["body"] == computed_color and state["theme"] == color, state
    if overlay_visible:
        assert state["overlay"] == computed_color, state


def assert_lightbox_hint_motion(cdp, label):
    expr = """(() => {const el=document.querySelector('#rgbLightboxHint .lb-hint-card');
        const lines=document.querySelector('#rgbLightboxHint .lb-hint-lines');
        const s=getComputedStyle(el);return {name:s.animationName,transform:s.transform,
            opacity:getComputedStyle(lines).opacity,
            reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};})()"""
    first = cdp.eval_js(expr)
    assert first['name'] != 'none', (label, first)
    for _ in range(10):
        time.sleep(0.2)
        current = cdp.eval_js(expr)
        if current['transform'] != first['transform'] or abs(float(current['opacity'])-float(first['opacity'])) > 0.02:
            print(f'[LIGHTBOX_HINT_MOTION] {label}: {first} -> {current}', flush=True)
            return
    raise AssertionError((label, 'Lightbox instructional icon is stationary', first))


def assert_reading_halo(cdp, label):
    st = cdp.eval_js("""(() => {
        const meshes = window.hueViewer.lyricSheetPrintPairs.map(p => p.plateMesh);
        const visible = x => { for (let p=x; p; p=p.parent) if (!p.visible) return false; return true; };
        const u=window.__bookletOpticUniforms;
        return {count:meshes.filter(Boolean).length,
            visible:meshes.filter(x=>x && visible(x)).length,
            shader:meshes.every(x=>x && x.material.customProgramCacheKey()==='hue-backing-plate-pet-halo-v3'),
            reveal:u.uRevealMix.value,fade:u.uHaloFade.value};
    })()""")
    assert st['count'] == 5 and st['visible'] >= 1 and st['shader'] and st['reveal'] > 0.9 and st['fade'] > 0.3, (label, st)
    print(f'[READING_HALO] {label}: {st}', flush=True)


def assert_sticker_layer_order(cdp, label):
    samples = cdp.eval_js("""(() => {
        const {componentGroups, camera, scene, renderer} = window.hueViewer;
        const group = componentGroups.hueSticker;
        const sticker = group.children.find(mesh => mesh.castShadow);
        const shadow = group.children.find(mesh => mesh.material.isMeshBasicMaterial);
        const probe = camera.clone();
        group.updateWorldMatrix(true, false);
        const center = group.getWorldPosition(new THREE.Vector3());
        const results = [];
        for (const angle of [-65, -35, 0, 35, 50, 65]) {
            const theta = THREE.MathUtils.degToRad(angle);
            probe.position.copy(group.localToWorld(new THREE.Vector3(325 * Math.sin(theta), 110, 325 * Math.cos(theta))));
            probe.lookAt(center);
            renderer.render(scene, probe);
            const layers = renderer.renderLists.get(scene, 0).transparent
                .filter(entry => entry.object === sticker || entry.object === shadow);
            results.push({angle, order: layers.map(entry => entry.object === shadow ? 'shadow' : 'sticker')});
        }
        renderer.render(scene, camera);
        return results;
    })()""")
    assert all(sample["order"] == ["shadow", "sticker"] for sample in samples), (label, samples)
    print(f"[STICKER_LAYER_ORDER] {label}: {samples}", flush=True)


def assert_text_textures(cdp, label, mobile=False):
    pet = cdp.eval_js("""(() => {const v=window.hueViewer;
        return [v.petRedPrintMesh,v.petGreenPrintMesh,v.petBluePrintMesh].map(x=>({order:x.renderOrder,opacity:x.material.opacity,depthWrite:x.material.depthWrite}));})()""")
    assert [x['order'] for x in pet] == [300, 301, 302], (label, pet)
    assert all(x['opacity'] == 0.92 and x['depthWrite'] is False for x in pet), (label, pet)
    print(f'[PET_HALO_ORDER] {label}: {pet}', flush=True)
    deadline = time.monotonic() + 10
    while not cdp.eval_js("Boolean(window.__hueTextTextures?.printTexture?.image && window.__hueTextTextures?.lenticularBackTex?.image)"):
        assert time.monotonic() < deadline, (label, "Text textures did not finish loading")
        time.sleep(0.1)
    st = cdp.eval_js("""(() => {
        const t = window.__hueTextTextures;
        const info = x => ({width:x.image.naturalWidth || x.image.width,
            height:x.image.naturalHeight || x.image.height, anisotropy:x.anisotropy});
        return {cd:info(t.printTexture), credits:info(t.lenticularBackTex),
            maxAniso:window.hueViewer.renderer.capabilities.getMaxAnisotropy()};
    })()""")
    for key, dim in (("cd", 1418), ("credits", 1536)):
        assert st[key]["width"] == dim and st[key]["height"] == dim, (label, st)
        assert st[key]["anisotropy"] == min(4 if mobile else 8, st["maxAniso"]), (label, st)
    print(f"[TEXT_TEXTURES] {label}: {st}", flush=True)


def save_shot(cdp, out_dir, filename):
    res, _ = cdp.call("Page.captureScreenshot", {"format": "png"})
    path = os.path.join(out_dir, filename)
    with open(path, "wb") as f:
        f.write(base64.b64decode(res["data"]))
    print(f"Saved screenshot: {path}", flush=True)


def parse_lrc_01(lrc_path):
    pat = re.compile(r"^\[(\d{2}):(\d{2}(?:\.\d+)?)\]")
    times = []
    with open(lrc_path, encoding="utf-8") as f:
        for line in f:
            m = pat.match(line.strip())
            if m:
                times.append(int(m.group(1)) * 60.0 + float(m.group(2)))
    return times


# The two handles and the icon-only controls intentionally mirror their accessible names.
UNEXPECTED_BUTTON_TIPS = """Array.from(document.querySelectorAll('button[title], button[data-tooltip]')).filter(b =>
    b.hasAttribute('data-tooltip') || !b.matches('#btnMusicViewHandle,#btnBottomShelfToggle,.hue-view-orb,button[data-angle]') ||
    !b.title.trim() || b.title !== b.getAttribute('aria-label')).length"""


def main():
    parser = argparse.ArgumentParser(description="驗證 hue 3D Album Player (Round 2)")
    parser.add_argument("--site-dir", default=REPO_ROOT)
    parser.add_argument("--out-dir", default=os.path.join(REPO_ROOT, "artifacts", "round2", "screenshots"))
    parser.add_argument("--skip-20s-idle", action="store_true", help="僅供快速開發除錯用；正式驗證請勿加此參數")
    args = parser.parse_args()

    site_dir = os.path.abspath(args.site_dir)
    index_html_path = os.path.join(site_dir, "index.html")
    assets_dir = os.path.join(site_dir, "assets")
    lrc_01_path = os.path.join(site_dir, "lyrics", "01.lrc")
    out_dir = os.path.abspath(args.out_dir)
    os.makedirs(out_dir, exist_ok=True)

    browser_bin = find_browser_binary()
    cdp_port = find_free_port()

    js_errors = []
    audio_404_errors = []
    network_404_errors = []
    network_failed = []
    env_logs = []

    with ExitStack() as resources:
        user_data_dir = resources.enter_context(test_profile(prefix="hue_verify_cdp_"))
        httpd, http_thread, http_port, http_stats, http_lock = resources.enter_context(test_http_server(start_local_http_server, site_dir))
        base_url = f"http://127.0.0.1:{http_port}"
        # Full-motion assertions must not depend on the runner's cores or GPU speed.
        html_url = f"{base_url}/index.html?lite=0"
        print(f"[HTTP_SERVER] Serving {site_dir} at {base_url} | Browser={browser_bin}", flush=True)

        # 靜態產物強制驗證
        with open(index_html_path, encoding="utf-8") as hf:
            html_full = hf.read()
        file_mb = os.path.getsize(index_html_path) / (1024.0 * 1024.0)
        assert file_mb <= 0.81, f"Play 版 index.html 應 <= 0.81 MiB，實際 {file_mb:.3f} MiB"
        assert "cdn.tailwindcss.com" not in html_full, "index.html 不應殘留 Tailwind CDN"
        assert '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js' not in html_full, "index.html 不應有同步阻塞 Three.js 標籤"
        assert '<style id="hueTailwindStaticCss">' in html_full, "index.html 應內嵌靜態編譯之 #hueTailwindStaticCss"
        for pre_host in ("https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://fonts.gstatic.com"):
            assert f'rel="preconnect" href="{pre_host}"' in html_full, f"index.html 缺少 preconnect: {pre_host}"
        assert '<img id="hueLogoImg" src="data:image/png;base64,' in html_full, "#hueLogoImg 應替換為 1x1 透明 PNG"
        assert '<div id="hueRgbGate" role="dialog"' in html_full and 'id="hueRgbGate" class="is-entered"' not in html_full

        disk_assets = sorted(f for f in os.listdir(assets_dir) if f.endswith(".webp")) if os.path.isdir(assets_dir) else []
        assert disk_assets == EXPECTED_ASSETS, f"assets/*.webp 清單不符預期: missing={set(EXPECTED_ASSETS)-set(disk_assets)} extra={set(disk_assets)-set(EXPECTED_ASSETS)}"
        for i in range(1, 6):
            for side in ("FRONT", "BACK"):
                fn = f"LYRIC_{i}_{side}.webp"
                raw = open(os.path.join(assets_dir, fn), "rb").read()
                assert raw[:4] == b"RIFF" and raw[8:16] == b"WEBPVP8L", f"{fn} 非無損 VP8L WebP"
                exp_dim = 64 if fn == "LYRIC_5_BACK.webp" else 1536
                with Image.open(io.BytesIO(raw)) as im:
                    assert im.size == (exp_dim, exp_dim), f"{fn} 尺寸異常: {im.size}"
        for fn, dim in (("printTexture.webp", 1418), ("lenticularBackTex.webp", 1536)):
            raw = open(os.path.join(assets_dir, fn), "rb").read()
            assert raw[:4] == b"RIFF" and raw[8:16] == b"WEBPVP8L", fn
            with Image.open(io.BytesIO(raw)) as im:
                assert im.size == (dim, dim), (fn, im.size)
        print(f"[STATIC_CHECK] fileMB={file_mb:.3f}MB tailwindCDN=False syncThree=False assetsOnDisk={len(disk_assets)} losslessLyrics=OK losslessTextMaps=OK", flush=True)

        browser_args = [
            browser_bin,
            f"--remote-debugging-port={cdp_port}",
            "--remote-allow-origins=*",
            f"--user-data-dir={user_data_dir}",
            "--no-first-run",
            "--no-default-browser-check",
            "--headless=new",
            "--guest",
            "--disable-extensions",
            "--disable-sync",
            "--window-size=1440,900",
            "--autoplay-policy=no-user-gesture-required",
            "--mute-audio",
            "--disable-gpu-sandbox",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
            "about:blank",
        ]
        if platform.system() == "Windows":
            browser_args.extend(["--use-gl=angle", "--use-angle=d3d11"])
        else:
            browser_args.extend(["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"])

        resources.enter_context(browser_process(browser_args))
        ws_url = wait_for_cdp(cdp_port, timeout_sec=30)
        cdp = resources.enter_context(test_cdp(CDPClient, ws_url))
        cdp.call("Runtime.enable")
        cdp.call("Page.enable")
        cdp.call("Log.enable")
        cdp.call("Network.enable")
        cdp.call('Page.addScriptToEvaluateOnNewDocument', {'source': render_scale_preload()})
        print('[TEST_RENDER_SCALE]', os.environ.get('HUE_TEST_RENDER_SCALE', '1'), flush=True)

        # === PART 1: 桌機 1440x900 實測 ===
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False})
        cdp.call("Page.navigate", {"url": html_url})
        cdp.call("Page.bringToFront")
        wait_gate_interactive(cdp)
        cdp.eval_js("localStorage.removeItem('hue_play_unlocked_v1');")

        with http_lock:
            http_stats["audio_requests"].clear()

        cdp.call("Page.reload", {"ignoreCache": True})
        cdp.call("Page.bringToFront")
        # Round 2 核心驗證 1：密碼門優先可操作（不需等 3D 初始化完成）
        gate_first = wait_gate_interactive(cdp)
        print(f"[DESKTOP_GATE_FIRST] {json.dumps(gate_first, ensure_ascii=False)}", flush=True)
        assert gate_first["hasHueViewerAtGateReady"] is False, f"密碼門就緒時 3D 應延後尚未初始化: {gate_first}"

        # 等待背景分批 3D 與 24 張貼圖全部就緒
        wait_ready(cdp, require_all_lyrics=True)
        time.sleep(1.35)

        # Round 2 核心驗證 5：密碼門鎖定前應 0 首音訊網路下載
        with http_lock:
            audio_before_unlock = list(http_stats["audio_requests"])
        print(f"[DESKTOP_AUDIO_BEFORE_UNLOCK] count={len(audio_before_unlock)}", flush=True)
        assert len(audio_before_unlock) == 0, f"未解鎖密碼門前不應下載任何 MP3: {audio_before_unlock}"

        init_st = cdp.eval_js(
            f"""
            (() => {{
                const g = document.getElementById('hueRgbGate');
                const card = g ? g.querySelector('.rgb-gate-card') : null;
                const slotsWrap = document.getElementById('rgbSlotsWrap');
                const cardSt = card ? getComputedStyle(card) : null;
                const slotsSt = slotsWrap ? getComputedStyle(slotsWrap) : null;
                const logo = document.getElementById('rgbGateLogo');
                const logoRect = logo ? logo.getBoundingClientRect() : null;
                const cc = document.getElementById('canvasContainer');
                const ccStyle = cc ? getComputedStyle(cc) : null;
                const removedIds = {json.dumps(REMOVED_DEV_IDS)};
                const removedOk = removedIds.every(id => document.getElementById(id) === null);
                const a = window.audioPlayer;
                const ar = window.__hueAutoRotateCtrl ? window.__hueAutoRotateCtrl.getState() : null;
                return {{
                    gateLocked: document.body.classList.contains('gate-locked'),
                    gateOpen: !!g && !g.classList.contains('is-unlocked'),
                    gateEntered: !!g && g.classList.contains('is-entered'),
                    gateBg: g ? getComputedStyle(g).backgroundColor : null,
                    cardOpacity: cardSt ? cardSt.opacity : null,
                    cardFilter: cardSt ? cardSt.filter : null,
                    cardTransition: cardSt ? cardSt.transition : null,
                    slotsOpacity: slotsSt ? slotsSt.opacity : null,
                    slotsDelay: slotsSt ? parseFloat(slotsSt.transitionDelay) || 0 : 0,
                    mainHiddenWhileLocked: !!ccStyle && ccStyle.opacity === '0' && ccStyle.visibility === 'hidden',
                    gateText: card ? card.innerText.trim() : null,
                    logoWidth: logoRect ? Number(logoRect.width.toFixed(1)) : 0,
                    logoHeight: logoRect ? Number(logoRect.height.toFixed(1)) : 0,
                    logoLit: logo ? {{
                        r: logo.classList.contains('lit-r'),
                        g: logo.classList.contains('lit-g'),
                        b: logo.classList.contains('lit-b')
                    }} : null,
                    removedDevDomOk: removedOk,
                    domNodes: document.querySelectorAll('*').length,
                    paused: a ? Boolean(a.paused) : null,
                    isMusic: document.body.classList.contains('music-mode'),
                    autoRotateBeforeUnlock: ar ? ar.enabled : null,
                    hasGateCanvas: !!document.getElementById('rgbGateCanvas')
                }};
            }})()
            """
        )
        print(f"[DESKTOP_INIT] {json.dumps(init_st, ensure_ascii=False)}", flush=True)
        assert init_st["gateLocked"] is True and init_st["gateOpen"] is True
        assert init_st["hasGateCanvas"] is False and init_st["gateEntered"] is True
        assert init_st["cardOpacity"] == "1" and init_st["slotsOpacity"] == "1"
        assert "opacity" in (init_st["cardTransition"] or "") and "filter" in (init_st["cardTransition"] or "")
        assert init_st["slotsDelay"] > 0 and init_st["gateBg"] == "rgb(255, 255, 255)"
        assert init_st["mainHiddenWhileLocked"] is True and init_st["gateText"] == ""
        assert init_st["logoWidth"] >= 1100 and init_st["logoLit"] == {"r": False, "g": False, "b": False}
        assert init_st["removedDevDomOk"] is True, f"13 個工程 UI 區塊應已從 DOM 安全移除: {init_st}"
        assert init_st["paused"] is True and init_st["isMusic"] is False and init_st["autoRotateBeforeUnlock"] is False

        # Round 2 核心驗證 3：密碼門鎖定時 GPU 與 CPU rAF 完全休眠 (frameDelta=0, rafDelta=0)
        gate_sleep = measure_true_sleep(cdp, 0.55)
        print(f"[PERF_GATE_TRUE_SLEEP] {json.dumps(gate_sleep)}", flush=True)
        assert gate_sleep["frameDelta"] == 0, f"密碼門鎖定時 WebGL 應休眠: {gate_sleep}"
        assert gate_sleep["rafDelta"] == 0, f"密碼門鎖定時 rAF 迴圈應完全停止不空轉 CPU: {gate_sleep}"

        gate_version = cdp.eval_js("""(() => {
            const label = document.getElementById('hueGateVersion');
            const gate = document.getElementById('hueRgbGate');
            const bounds = label.getBoundingClientRect();
            const card = gate.querySelector('.rgb-gate-card').getBoundingClientRect();
            gate.classList.add('is-keyboard-open');
            const hiddenForKeyboard = getComputedStyle(label).display === 'none';
            gate.classList.remove('is-keyboard-open');
            return {value: label.textContent, belowCard: bounds.top > card.bottom,
                inViewport: bounds.height > 0 && bounds.bottom <= innerHeight, hiddenForKeyboard};
        })()""")
        assert re.fullmatch(r"v[0-9a-f]{8}", gate_version["value"]), gate_version
        assert gate_version["belowCard"] and gate_version["inViewport"] and gate_version["hiddenForKeyboard"], gate_version
        print('[GATE_VERSION]', json.dumps(gate_version), flush=True)
        save_shot(cdp, out_dir, "play_gate_empty.png")

        # 檢驗未進場初始態樣式
        pre_enter_st = cdp.eval_js(
            """
            (() => {
                const g = document.getElementById('hueRgbGate');
                const card = g ? g.querySelector('.rgb-gate-card') : null;
                const oldTrans = card ? card.style.transition : '';
                if (card) card.style.transition = 'none';
                g.classList.remove('is-entered');
                void g.offsetWidth;
                const st = card ? getComputedStyle(card) : null;
                const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const res = { opacity: st ? st.opacity : null, filter: st ? st.filter : null, reducedMotion: !!reduced };
                g.classList.add('is-entered');
                void g.offsetWidth;
                if (card) card.style.transition = oldTrans;
                return res;
            })()
            """
        )
        assert pre_enter_st["opacity"] == "0"
        if not pre_enter_st["reducedMotion"]:
            assert "blur(" in (pre_enter_st["filter"] or "")

        # 錯誤碼 abc
        type_gate_chars(cdp, "abc")
        err_st = cdp.eval_js("(() => ({ hasErr: document.getElementById('rgbSlotsWrap').classList.contains('is-error'), gateStillOpen: !document.getElementById('hueRgbGate').classList.contains('is-unlocked') }))()")
        assert err_st["hasErr"] is True and err_st["gateStillOpen"] is True
        time.sleep(0.70)

        # 輸入 r -> g 檢核紅綠發光＋Logo 紅綠筆觸
        type_gate_chars(cdp, "rg")
        time.sleep(0.12)
        save_shot(cdp, out_dir, "play_gate_rg_ripple.png")
        time.sleep(0.48)
        rg_st = cdp.eval_js(
            """
            (() => {
                const slots = Array.from(document.querySelectorAll('#rgbSlotsWrap .rgb-slot'));
                const logo = document.getElementById('rgbGateLogo');
                return {
                    s0: slots[0].className, s1: slots[1].className,
                    logoLit: { r: logo.classList.contains('lit-r'), g: logo.classList.contains('lit-g'), b: logo.classList.contains('lit-b') }
                };
            })()
            """
        )
        assert "is-r" in rg_st["s0"] and "is-g" in rg_st["s1"]
        assert rg_st["logoLit"] == {"r": True, "g": True, "b": False}
        save_shot(cdp, out_dir, "play_gate_rg.png")

        # 輸入 B 完成 rgB 混大小寫解鎖
        watch_gate_home_transition(cdp, reduced_motion=False)
        type_gate_chars(cdp, "B")
        time.sleep(0.16)
        save_shot(cdp, out_dir, "play_gate_rgb_burst.png")
        time.sleep(0.72)
        pump_frames(cdp, 25)
        wait_gate_hidden(cdp)
        assert_gate_home_transition(cdp, reduced_motion=False)
        settle_album_without_backdrop(cdp)

        unlocked_st = cdp.eval_js(
            f"""
            (() => {{
                const g = document.getElementById('hueRgbGate');
                const gs = getComputedStyle(g);
                const a = window.audioPlayer;
                const topH = document.getElementById('btnTopShelfToggle');
                const botH = document.getElementById('btnBottomShelfToggle');
                const lbBar = document.getElementById('rgbLightboxBar');
                const botBar = document.getElementById('playBottomControls');
                const musicBar = document.getElementById('musicModeBottomBar');
                const enterBtn = document.querySelector('.hue-view-orb.orb-left');
                const titleBox = document.querySelector('#musicModeLyricsFloat > div.relative.z-10');
                const lyrScroll = document.getElementById('playerLyricsScroll');
                const mr = musicBar ? musicBar.getBoundingClientRect() : null;
                const bhr = botH ? botH.getBoundingClientRect() : null;
                const er = enterBtn ? enterBtn.getBoundingClientRect() : null;
                const removedOk = {json.dumps(REMOVED_DEV_IDS)}.every(id => document.getElementById(id) === null);
                const rInfo = window.hueViewer.renderer.info;
                return {{
                    gateLocked: document.body.classList.contains('gate-locked'),
                    unlockedClass: g.classList.contains('is-unlocked'),
                    visibility: gs.visibility,
                    storage: localStorage.getItem('hue_play_unlocked_v1'),
                    paused: a ? Boolean(a.paused) : null,
                    currentTime: a ? Number(a.currentTime) : null,
                    duration: a && isFinite(a.duration) ? Number(a.duration) : null,
                    isMusic: document.body.classList.contains('music-mode'),
                    topBarOpen: document.body.classList.contains('top-bar-open'),
                    bottomBarOpen: document.body.classList.contains('bottom-bar-open'),
                    topHandleVisible: !!topH && getComputedStyle(topH).display !== 'none',
                    botHandleVisible: !!botH && getComputedStyle(botH).display !== 'none',
                    topHandleText: topH ? topH.innerText.trim() : null,
                    botHandleText: botH ? botH.innerText.trim() : null,
                    lbBarPtr: lbBar ? getComputedStyle(lbBar).pointerEvents : null,
                    botBarPtr: botBar ? getComputedStyle(botBar).pointerEvents : null,
                    musicBarDisplay: musicBar ? getComputedStyle(musicBar).display : null,
                    titleVisible: !!titleBox && getComputedStyle(titleBox).display !== 'none',
                    trackBadge: document.getElementById('playerTrackBadge')?.textContent?.trim(),
                    lyricsScrollDisplay: lyrScroll ? getComputedStyle(lyrScroll).display : null,
                    enterVisible: !!enterBtn && getComputedStyle(enterBtn).display !== 'none',
                    enterSize: er ? [Number(er.width.toFixed(1)), Number(er.height.toFixed(1))] : null,
                    botHandleInTopRow: !!(bhr && mr && Math.abs(bhr.top + bhr.bottom - er.top - er.bottom) <= 2 && bhr.left >= er.right && bhr.bottom <= document.getElementById("playerProgressFill").getBoundingClientRect().top),
                    tooltipBtnCount: {UNEXPECTED_BUTTON_TIPS},
                    removedOk,
                    groundVisible: !!(window.hueViewer.groundGroup && window.hueViewer.groundGroup.visible),
                    cycloramaVisible: !!(window.hueViewer.groundGroup && window.hueViewer.groundGroup.children[0] && window.hueViewer.groundGroup.children[0].visible),
                    shadowVisible: !!(window.hueViewer.shadowMesh && window.hueViewer.shadowMesh.visible),
                    causticMix: window.__causticFloorUniforms ? Number(window.__causticFloorUniforms.uFloorCausticMix.value) : null,
                    shadowMapEnabled: !!(window.hueViewer.renderer.shadowMap && window.hueViewer.renderer.shadowMap.enabled),
                    drawCalls: Number(rInfo.render.calls),
                    triangles: Number(rInfo.render.triangles),
                    geometries: Number(rInfo.memory.geometries),
                    textures: Number(rInfo.memory.textures),
                    geoMergeStats: window.hueViewer.inspectGeometryStats ? window.hueViewer.inspectGeometryStats() : null,
                    pixelRatio: Number(window.hueViewer.renderer.getPixelRatio()),
                    antialiasEnabled: Boolean(window.hueViewer.__antialiasEnabled),
                    lyricPetBaseMatType: window.hueViewer.lyricPetBaseMatType,
                    frontInnerSheenVisible: window.hueViewer.frontInnerSheenVisible(),
                    lyricTexWidth: Number(window.hueViewer.lyricSheetPrintPairs[0].frontMesh.material.map.image.width),
                    materials: window.hueViewer.inspectMaterials(),
                    playingDotColor: getComputedStyle(document.getElementById('playHomePlayingDot')).backgroundColor,
                    tiltHintDesktopDisplay: getComputedStyle(document.getElementById('mobileCoverTiltHint')).display
                }};
            }})()
            """
        )
        print(f"[DESKTOP_HOME_TUCKED] {json.dumps(unlocked_st, ensure_ascii=False)}", flush=True)
        assert unlocked_st["lyricTexWidth"] == 1536
        d_mats = unlocked_st["materials"] or {}
        for k_mat in ("acrylicMat", "acrylicSideMat", "petMat", "stickerMaterial", "cdMirrorMat", "cdTrackMat", "printMat", "hubRidgeMat", "outerEdgeMat"):
            assert d_mats.get(k_mat) == "MeshPhysicalMaterial", f"桌機版 {k_mat} 應維持 MeshPhysicalMaterial: {d_mats}"
        assert "cd-wave-diffraction" in (d_mats.get("cdMirrorShaderKey") or "")
        assert "cd-wave-diffraction" in (d_mats.get("cdTrackShaderKey") or "")
        assert unlocked_st["playingDotColor"] == "rgb(228, 0, 18)"
        assert unlocked_st["tiltHintDesktopDisplay"] == "none"
        assert unlocked_st["shadowMapEnabled"] is False
        assert unlocked_st["triangles"] < 60000
        assert unlocked_st["antialiasEnabled"] is True
        assert unlocked_st["lyricPetBaseMatType"] == "MeshPhysicalMaterial"
        assert unlocked_st["frontInnerSheenVisible"] is True
        # Round 2 核心驗證 4：幾何合併實際生效且節省大量 draw calls
        gm = unlocked_st["geoMergeStats"] or {}
        print(f"[DESKTOP_GEO_MERGE] calls={unlocked_st['drawCalls']} tris={unlocked_st['triangles']} geos={unlocked_st['geometries']} merge={json.dumps(gm)}", flush=True)
        assert gm.get("savedDrawCalls", 0) >= 50, f"Geometry merge must save >= 50 draw calls: {gm}"
        # Baseline assembled scene: 117 desktop / 115 mobile calls. Preserve all visual layers.
        assert unlocked_st["drawCalls"] <= 60, f"Assembled scene exceeds budget: {unlocked_st['drawCalls']}"

        assert unlocked_st["gateLocked"] is False and unlocked_st["unlockedClass"] is True and unlocked_st["visibility"] == "hidden"
        assert unlocked_st["storage"] == "1" and unlocked_st["isMusic"] is False
        assert unlocked_st["topBarOpen"] is False and unlocked_st["bottomBarOpen"] is False
        assert unlocked_st["topHandleVisible"] is True and unlocked_st["botHandleVisible"] is True
        assert unlocked_st["topHandleText"] == "" and unlocked_st["botHandleText"] == ""
        assert unlocked_st["lbBarPtr"] == "none" and unlocked_st["botBarPtr"] == "none"
        assert unlocked_st["musicBarDisplay"] == "flex" and unlocked_st["titleVisible"] is True and unlocked_st["trackBadge"] == "01"
        assert unlocked_st["lyricsScrollDisplay"] == "none"
        assert unlocked_st["enterVisible"] is True and unlocked_st["enterSize"] == [44, 44]
        assert unlocked_st["botHandleInTopRow"] is True and unlocked_st["tooltipBtnCount"] == 0
        assert unlocked_st["paused"] is False and (unlocked_st["currentTime"] or 0) > 0.1
        assert unlocked_st["duration"] is not None and 220 <= unlocked_st["duration"] <= 223
        assert unlocked_st["removedOk"] is True
        assert unlocked_st["groundVisible"] is True and unlocked_st["cycloramaVisible"] is False and unlocked_st["shadowVisible"] is False
        assert unlocked_st["causticMix"] <= 0.001
        assert_text_textures(cdp, "desktop")
        assert_sticker_layer_order(cdp, "desktop")
        save_shot(cdp, out_dir, "play_desktop_home_tucked.png")
        assert_cd_spinning(cdp, 'DESKTOP_HOME')

        # Round 2 核心驗證 5：等待 1.8s 驗證僅優先 01.mp3 + 有限預載下一首 02.mp3（絕非 9 首全量預載）
        time.sleep(1.8)
        with http_lock:
            audio_after_t01 = sorted(set(r["path"] for r in http_stats["audio_requests"]))
        preload_st = cdp.eval_js("window.__hueAudioPreloadState")
        print(f"[DESKTOP_AUDIO_PRELOAD] requested={audio_after_t01} state={json.dumps(preload_st)}", flush=True)
        assert "/audio/01.mp3" in audio_after_t01, f"應已載入當首 01.mp3: {audio_after_t01}"
        assert len(audio_after_t01) <= 2, f"禁止全量預載 9 首音訊！僅應載入當首＋最多 1 首下一首: {audio_after_t01}"
        assert set(audio_after_t01).issubset({"/audio/01.mp3", "/audio/02.mp3"}), f"不應預載非相鄰曲目: {audio_after_t01}"

        # 驗證重複 loadTrack(0) 不重複下載 01.mp3
        cdp.eval_js("window.loadTrack(0, true);")
        time.sleep(0.25)
        dup_skipped = int(cdp.eval_js("window.__hueAudioPreloadState.skippedDuplicateLoads"))
        assert dup_skipped >= 1, f"重複切回同首應跳過重複下載: skipped={dup_skipped}"

        # 驗證直接在 3D 主畫面切歌連動 9 視圖
        init_view = cdp.eval_js("document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode')")
        cdp.eval_js("document.getElementById('btnPlayerNext').click();")
        time.sleep(0.35)
        pump_frames(cdp, 25)
        home_next = cdp.eval_js("(() => ({ isMusic: document.body.classList.contains('music-mode'), badge: document.getElementById('playerTrackBadge')?.textContent?.trim(), paused: Boolean(window.audioPlayer.paused), activeView: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode'), playingDotColor: getComputedStyle(document.getElementById('playHomePlayingDot')).backgroundColor }))()")
        assert home_next["playingDotColor"] == "rgb(0, 151, 68)"
        cdp.eval_js("document.getElementById('btnPlayerPlayPause').click();")
        time.sleep(0.15)
        home_paused = cdp.eval_js("Boolean(window.audioPlayer.paused)")

        cdp.eval_js("window.loadTrack(3, false);")
        time.sleep(0.45)
        pump_frames(cdp, 45)
        v04_st = cdp.eval_js("(() => ({ badge: document.getElementById('playerTrackBadge')?.textContent?.trim(), activeView: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode'), explode: Number((window.hueViewer.state.explode || 0).toFixed(1)), lyricsFan: Number((window.hueViewer.state.lyricsFan || 0).toFixed(1)), radius: Number(window.hueViewer.targetSpherical.radius.toFixed(1)), camShift: window.__musicCamShiftTarget || 0 }))()")
        save_shot(cdp, out_dir, "play_desktop_view04_exploded.png")

        cdp.eval_js("window.loadTrack(7, true);")
        time.sleep(0.55)
        pump_frames(cdp, 50)
        v08_st = cdp.eval_js("(() => ({ badge: document.getElementById('playerTrackBadge')?.textContent?.trim(), activeView: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode'), cdShowcase: Number((window.hueViewer.state.cdShowcase || 0).toFixed(1)), cdX: Number(window.hueViewer.cdDiscGroup.position.x.toFixed(1)), cdY: Number(window.hueViewer.cdDiscGroup.position.y.toFixed(1)), cdRotX: Number(window.hueViewer.cdDiscGroup.rotation.x.toFixed(3)), radius: Number(window.hueViewer.targetSpherical.radius.toFixed(1)), camShift: window.__musicCamShiftTarget || 0 }))()")
        save_shot(cdp, out_dir, "play_desktop_view08_back_cd.png")

        cdp.eval_js("window.loadTrack(8, true);")
        time.sleep(0.55)
        pump_frames(cdp, 50)
        v09_st = cdp.eval_js("(() => ({ badge: document.getElementById('playerTrackBadge')?.textContent?.trim(), activeView: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode'), opticStage: Number((window.hueViewer.state.opticStage || 0).toFixed(1)), explode: Number((window.hueViewer.state.explode || 0).toFixed(1)), radius: Number(window.hueViewer.targetSpherical.radius.toFixed(1)), camShift: window.__musicCamShiftTarget || 0 }))()")
        save_shot(cdp, out_dir, "play_desktop_view09_fan_orbit.png")

        cdp.eval_js("document.getElementById('btnPlayerNext').click();")
        time.sleep(0.55)
        pump_frames(cdp, 50)
        v01_loop = cdp.eval_js("(() => ({ badge: document.getElementById('playerTrackBadge')?.textContent?.trim(), activeView: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode'), cdShowcase: Number((window.hueViewer.state.cdShowcase || 0).toFixed(2)), opticStage: Number((window.hueViewer.state.opticStage || 0).toFixed(2)), cdRotX: Number(window.hueViewer.cdDiscGroup.rotation.x.toFixed(3)) }))()")
        assert init_view == "assembled" and home_next["activeView"] == "pullout" and home_paused is True
        assert v04_st["activeView"] == "exploded" and v04_st["explode"] >= 90 and v04_st["lyricsFan"] <= 1.0 and v04_st["radius"] == 520
        assert v08_st["activeView"] == "back_cd" and v08_st["cdShowcase"] >= 95 and -45 <= v08_st["cdX"] <= -41 and 39 <= v08_st["cdY"] <= 42 and -0.09 <= v08_st["cdRotX"] <= -0.08
        assert v09_st["activeView"] == "fan_orbit" and v09_st["opticStage"] >= 95 and v09_st["radius"] == 620
        assert v01_loop["activeView"] == "assembled" and v01_loop["cdShowcase"] <= 1.0 and v01_loop["opticStage"] <= 1.0

        # 自動旋轉驗證
        ar_init = cdp.eval_js("window.__hueAutoRotateCtrl.getState()")
        theta_ar0 = float(cdp.eval_js("window.hueViewer.camSpherical.theta"))
        pump_frames(cdp, 25)
        theta_ar1 = float(cdp.eval_js("window.hueViewer.camSpherical.theta"))
        assert ar_init["enabled"] is True and ar_init["idleMs"] == 20000 and (theta_ar1 - theta_ar0) > 0.05

        # 快捷鍵白光鎖定
        cdp.call("Input.dispatchKeyEvent", {"type": "keyDown", "key": "r", "text": "r"})
        cdp.call("Input.dispatchKeyEvent", {"type": "keyUp", "key": "r"})
        time.sleep(0.15)
        assert cdp.eval_js("window.hueViewer.state.lightingMode") == "white"
        cdp.call("Input.dispatchKeyEvent", {"type": "keyDown", "key": "r", "modifiers": 2})
        cdp.call("Input.dispatchKeyEvent", {"type": "keyUp", "key": "r", "modifiers": 2})
        time.sleep(0.15)
        assert cdp.eval_js("window.hueViewer.state.lightingMode") == "white"

        # 展開上緣 RGB 燈箱列並開啟純紅燈箱 -> 驗證純紅無按鈕 + 8 秒提示 + GPU/CPU 真休眠 + 音樂續播
        cdp.eval_js("document.getElementById('btnTopShelfToggle').click();")
        time.sleep(0.42)
        lb_init = cdp.eval_js("(() => { const bar = document.getElementById('rgbLightboxBar'); const r = bar.getBoundingClientRect(); return { topBarOpen: document.body.classList.contains('top-bar-open'), barPtr: getComputedStyle(bar).pointerEvents, dotCount: bar.querySelectorAll('.rgb-lb-dot').length, centerDelta: Math.abs((r.left + r.width*0.5) - window.innerWidth*0.5) }; })()")
        assert lb_init["topBarOpen"] is True and lb_init["barPtr"] == "auto" and lb_init["dotCount"] == 3 and lb_init["centerDelta"] <= 2.0

        cdp.eval_js("document.querySelector('#rgbLightboxBar .rgb-lb-dot[data-rgb=\"r\"]').click();")
        time.sleep(0.35)
        # Round 2 核心驗證 3：RGB 燈箱開啟期間 GPU 與 CPU rAF 完全休眠，且音樂續播進度前進
        assert_lightbox_hint_motion(cdp, 'desktop')
        t_lb0 = float(cdp.eval_js("window.audioPlayer.currentTime"))
        lb_sleep = measure_true_sleep(cdp, 0.55)
        t_lb1 = float(cdp.eval_js("window.audioPlayer.currentTime"))
        lb_playing = bool(cdp.eval_js("!window.audioPlayer.paused"))
        print(f"[PERF_LIGHTBOX_TRUE_SLEEP] {json.dumps(lb_sleep)} audioPlaying={lb_playing} dt={t_lb1 - t_lb0:.3f}s", flush=True)
        assert lb_sleep["frameDelta"] == 0 and lb_sleep["rafDelta"] == 0, f"RGB 燈箱開啟時 GPU/CPU 應完全休眠: {lb_sleep}"
        assert lb_playing is True and (t_lb1 - t_lb0) > 0.25, f"RGB 燈箱期間音樂應續播且進度持續前進: {t_lb0} -> {t_lb1}"

        lb_r = cdp.eval_js(
            """
            (() => {
                const ov = document.getElementById('rgbLightboxOverlay');
                const st = getComputedStyle(ov);
                return {
                    isOpen: document.body.classList.contains('rgb-lightbox-open'),
                    bg: st.backgroundColor,
                    hintVisible: document.getElementById('rgbLightboxHint').classList.contains('is-visible'),
                    hintDurationMs: window.__rgbLightboxHintDurationMs,
                    switchDots: Array.from(document.querySelectorAll('#rgbLightboxOverlay .rgb-lb-switch-dot')).map(el => ({ rgb: el.getAttribute('data-rgb'), left: Math.round(el.getBoundingClientRect().left) })),
                    lbBarDisplay: getComputedStyle(document.getElementById('rgbLightboxBar')).display,
                    musicBarDisplay: getComputedStyle(document.getElementById('musicModeBottomBar')).display
                };
            })()
            """
        )
        assert lb_r["isOpen"] is True and lb_r["bg"] == "rgb(255, 0, 0)" and lb_r["hintVisible"] is True and lb_r["hintDurationMs"] == 8000
        assert [d["rgb"] for d in lb_r["switchDots"]] == ["g", "b"] and lb_r["switchDots"][0]["left"] < 80 and lb_r["switchDots"][1]["left"] > 1200
        assert lb_r["lbBarDisplay"] == "none" and lb_r["musicBarDisplay"] == "none"
        assert_lightbox_background(cdp, "#ff0000")
        save_shot(cdp, out_dir, "play_desktop_lightbox_r.png")
        with Image.open(os.path.join(out_dir, "play_desktop_lightbox_r.png")) as im_r:
            rgb_r = im_r.convert("RGB")
            rw, rh = rgb_r.size
            for pt in [(24, 24), (rw - 24, 24), (rw // 2, 32), (rw // 2, rh - 48), (24, rh - 24), (rw - 24, rh - 24)]:
                assert rgb_r.getpixel(pt) == (255, 0, 0), f"純紅燈箱點 {pt} 非純紅"

        cdp.eval_js("document.querySelector('#rgbLightboxOverlay .rgb-lb-switch-dot[data-rgb=\"g\"]').click();")
        time.sleep(0.28)
        assert_lightbox_background(cdp, "#00ff00")
        save_shot(cdp, out_dir, "play_desktop_lightbox_g.png")

        cdp.eval_js("document.querySelector('#rgbLightboxOverlay .rgb-lb-switch-dot[data-rgb=\"b\"]').click();")
        time.sleep(0.28)
        assert_lightbox_background(cdp, "#0000ff")

        cdp.eval_js("document.getElementById('rgbLightboxOverlay').click();")
        time.sleep(0.45)
        pump_frames(cdp, 8)
        assert cdp.eval_js("document.body.classList.contains('rgb-lightbox-open')") is False
        assert_lightbox_background(cdp, "#e2e5ea", overlay_visible=False)

        # 第二次重新開啟純色燈箱不應重複顯示對比提示
        cdp.eval_js("document.getElementById('btnTopShelfToggle').click();")
        time.sleep(0.25)
        cdp.eval_js("document.querySelector('#rgbLightboxBar .rgb-lb-dot[data-rgb=\"r\"]').click();")
        time.sleep(0.25)
        assert cdp.eval_js("document.getElementById('rgbLightboxHint').classList.contains('is-visible')") is False
        cdp.eval_js("document.getElementById('rgbLightboxOverlay').click();")
        time.sleep(0.42)
        assert_cd_spinning(cdp, 'DESKTOP_LIGHTBOX_RETURN')

        # Round 2 核心驗證 3B：背景分頁 hidden 時 GPU/CPU 真休眠，且音樂維持續播
        t_hid0 = float(cdp.eval_js("window.audioPlayer.currentTime"))
        cdp.eval_js(
            """
            (() => {
                Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
                Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
                document.dispatchEvent(new Event('visibilitychange'));
            })()
            """
        )
        time.sleep(0.25)
        hid_sleep = measure_true_sleep(cdp, 0.55)
        t_hid1 = float(cdp.eval_js("window.audioPlayer.currentTime"))
        hid_playing = bool(cdp.eval_js("!window.audioPlayer.paused"))
        cdp.eval_js("(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); })()")
        print(f"[PERF_HIDDEN_TAB_TRUE_SLEEP] {json.dumps(hid_sleep)} audioPlaying={hid_playing} dt={t_hid1 - t_hid0:.3f}s", flush=True)
        assert hid_sleep["frameDelta"] == 0 and hid_sleep["rafDelta"] == 0, f"背景分頁時 GPU/CPU 應完全休眠: {hid_sleep}"
        assert hid_playing is True and (t_hid1 - t_hid0) > 0.25, f"背景分頁期間音樂應維持播放: {t_hid0} -> {t_hid1}"
        assert_cd_spinning(cdp, 'DESKTOP_VISIBILITY_RETURN')

        # Round 2 核心驗證 3C：靜止場景（無自轉、音樂暫停）收斂後完全停止 GPU/CPU 迴圈
        cdp.eval_js("(() => { const hv=window.hueViewer; window.__huePlayControls.setPlayingState(false); hv.applyPresetMode('assembled', true); hv.state.autoRotate=false; hv.spinCD(-hv.getCDAngularVelocity()); window.__hueWakeUntil=0; })()")
        assert cdp.eval_js('window.hueViewer.getCDAngularVelocity() === 0 && !window.hueViewer.state.autoRotate'), 'Idle fixture still contains physical motion'
        wait_scene_settled(cdp)
        idle_sleep = measure_true_sleep(cdp, 0.55)
        print(f"[PERF_IDLE_SCENE_TRUE_SLEEP] {json.dumps(idle_sleep)}", flush=True)
        assert idle_sleep["frameDelta"] == 0 and idle_sleep["rafDelta"] == 0, f"靜止場景收斂後 GPU/CPU 應完全休眠: {idle_sleep}"
        # 恢復播放與自轉
        cdp.eval_js("(() => { window.__huePlayControls.setPlayingState(true); window.hueViewer.state.autoRotate = true; window.__wakeHue3D(1800); })()")
        pump_frames(cdp, 10)

        # 滑鼠懸浮不移動檢查與左上歌名無灰底
        def check_hover_no_move(sel):
            b = cdp.eval_js(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return {{ left: r.left, top: r.top, cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 }}; }})()")
            cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": b["cx"], "y": b["cy"]})
            time.sleep(0.28)
            a = cdp.eval_js(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return {{ left: r.left, top: r.top }}; }})()")
            cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 10, "y": 10})
            assert abs(a["left"] - b["left"]) <= 0.2 and abs(a["top"] - b["top"]) <= 0.2, f"懸浮 {sel} 位移: {b} -> {a}"

        check_hover_no_move("#btnBottomShelfToggle")
        check_hover_no_move("#btnTopShelfToggle")

        tr_rect = cdp.eval_js("(() => { const r = document.getElementById('btnPlayerToggleTracks').getBoundingClientRect(); return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 }; })()")
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": tr_rect["cx"], "y": tr_rect["cy"]})
        time.sleep(0.18)
        assert cdp.eval_js("getComputedStyle(document.getElementById('btnPlayerToggleTracks')).backgroundColor") == "rgba(0, 0, 0, 0)"
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 10, "y": 10})

        # 展開下緣拉把 -> 確認 9 個視角按鈕
        cdp.eval_js("document.getElementById('btnBottomShelfToggle').click();document.querySelector('[data-angle=pullout]').click();")
        time.sleep(0.45)
        pump_frames(cdp, 10)
        assert cdp.eval_js("!mobileViewSwitcher.getClientRects().length && !document.body.classList.contains('bottom-bar-open')")
        save_shot(cdp, out_dir, "play_desktop_home.png")
        assert cdp.eval_js("document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode')") == "pullout"
        cdp.eval_js("document.querySelector('#floatingDock .mode-btn[data-mode=\"assembled\"]').click();")
        pump_frames(cdp, 25)

        # 左鍵水平＋上下拖曳 (theta & phi) + 右鍵平移 (pan) 驗證
        # Slow software rendering can outlast the UI idle timer. Move into the
        # empty canvas (the album centre handles disc and hinge drags) first so the drag is not consumed as a wake-up gesture.
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 140, "y": 450})
        assert not cdp.eval_js("window.__hueScreensaver.getState().controlsHidden")
        cam_before = cdp.eval_js("(() => ({ theta: Number(window.hueViewer.camSpherical.theta), phi: Number(window.hueViewer.camSpherical.phi), tx: Number(window.hueViewer.targetSpherical.target.x), ty: Number(window.hueViewer.targetSpherical.target.y) }))()")
        cdp.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": 140, "y": 450, "button": "left", "clickCount": 1})
        for step_i in range(1, 11):
            cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 140 + step_i * 22, "y": 450 - step_i * 14, "button": "left", "buttons": 1})
            time.sleep(0.02)
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": 360, "y": 310, "button": "left", "clickCount": 1})
        pump_frames(cdp, 8)
        drag_st = cdp.eval_js(
            """
            (() => {
                window.dispatchEvent(new KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
                return {
                    thetaAfter: Number(window.hueViewer.camSpherical.theta),
                    phiAfter: Number(window.hueViewer.camSpherical.phi),
                    bottomBarOpen: document.body.classList.contains('bottom-bar-open'),
                    layerModalExists: !!document.getElementById('layerModal')
                };
            })()
            """
        )
        print(f"[DESKTOP_HOME_DRAG_3D] before={json.dumps(cam_before)} after={json.dumps(drag_st)}", flush=True)
        assert abs(drag_st["thetaAfter"] - cam_before["theta"]) > 0.05, f"水平拖曳無效: {drag_st}"
        assert abs(drag_st["phiAfter"] - cam_before["phi"]) > 0.05, f"上下拖曳 (phi) 無效: {drag_st}"
        assert drag_st["bottomBarOpen"] is False and drag_st["layerModalExists"] is False

        # 右鍵平移測試
        pan_before = cdp.eval_js("(() => [Number(window.hueViewer.targetSpherical.target.x), Number(window.hueViewer.targetSpherical.target.y), Number(window.hueViewer.targetSpherical.target.z)])()")
        cdp.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": 720, "y": 450, "button": "right", "buttons": 2, "clickCount": 1})
        for step_i in range(1, 9):
            cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 720 + step_i * 18, "y": 450 + step_i * 12, "button": "right", "buttons": 2})
            time.sleep(0.02)
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": 864, "y": 546, "button": "right", "buttons": 0, "clickCount": 1})
        pump_frames(cdp, 5)
        pan_after = cdp.eval_js("(() => [Number(window.hueViewer.targetSpherical.target.x), Number(window.hueViewer.targetSpherical.target.y), Number(window.hueViewer.targetSpherical.target.z)])()")
        pan_dist = sum((pan_after[i] - pan_before[i]) ** 2 for i in range(3)) ** 0.5
        print(f"[DESKTOP_RIGHT_PAN] before={pan_before} after={pan_after} dist={pan_dist:.2f}", flush=True)
        assert pan_dist > 5.0, f"右鍵平移功能異常: {pan_before} -> {pan_after}"

        # 拖曳後停止自轉並啟動 20 秒復轉計時
        ar_paused = cdp.eval_js("window.__hueAutoRotateCtrl.getState()")
        assert ar_paused["enabled"] is False and ar_paused["timerActive"] is True
        if not args.skip_20s_idle:
            print("[DESKTOP_IDLE_WAIT] 等待 20.5 秒真實閒置計時...", flush=True)
            time.sleep(20.5)
            ar_resumed = cdp.eval_js("window.__hueAutoRotateCtrl.getState()")
            theta_res0 = float(cdp.eval_js("window.hueViewer.camSpherical.theta"))
            # A requestAnimationFrame callback need not advance camera physics.
            # Observe real motion in bounded batches, keeping the user active.
            for _ in range(8):
                pump_frames(cdp, 8)
                theta_res1 = float(cdp.eval_js("window.hueViewer.camSpherical.theta"))
                if theta_res1 - theta_res0 > 0.05:
                    break
            print('[DESKTOP_AUTO_RESUME]', ar_resumed, 'delta', theta_res1 - theta_res0, flush=True)
            assert ar_resumed["enabled"] is True and ar_resumed["timerActive"] is False and (theta_res1 - theta_res0) > 0.05

        # 進入音樂播放頁
        cdp.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
        time.sleep(0.85)
        pump_frames(cdp, 25)
        music_play_st = cdp.eval_js("(() => ({ isMusic: document.body.classList.contains('music-mode'), paused: Boolean(window.audioPlayer.paused), currentTime: Number(window.audioPlayer.currentTime), backVisible: getComputedStyle(document.getElementById('btnBackToAlbumHome')).display !== 'none', causticMix: Number(window.__causticFloorUniforms.uFloorCausticMix.value) }))()")
        assert music_play_st["isMusic"] is True and music_play_st["paused"] is False and music_play_st["backVisible"] is True and music_play_st["causticMix"] > 0.5
        assert_reading_halo(cdp, 'desktop_music')
        # End any active backdrop before capturing the unobstructed player.
        settle_album_without_backdrop(cdp)
        save_shot(cdp, out_dir, "play_desktop_playing.png")
        assert_cd_spinning(cdp, 'DESKTOP_MUSIC')

        # 焦散與 Gobo 暫停／續播連續性
        ph_play0 = cdp.eval_js("(() => ({ ct: window.__causticFloorUniforms.uCausticTime.value, gt: window.__studioGoboUniforms.uGoboTime.value }))()")
        cdp.eval_js("document.getElementById('btnPlayerPlayPause').click();")
        pump_frames(cdp, 6)
        ph_pause = cdp.eval_js("(() => ({ paused: Boolean(window.audioPlayer.paused), ct: window.__causticFloorUniforms.uCausticTime.value, gt: window.__studioGoboUniforms.uGoboTime.value }))()")
        cdp.eval_js("document.getElementById('btnPlayerPlayPause').click();")
        pump_frames(cdp, 6)
        ph_resume = cdp.eval_js("(() => ({ paused: Boolean(window.audioPlayer.paused), ct: window.__causticFloorUniforms.uCausticTime.value, gt: window.__studioGoboUniforms.uGoboTime.value }))()")
        assert ph_pause["paused"] is True and ph_resume["paused"] is False
        assert_cd_spinning(cdp, 'DESKTOP_RESUME')
        assert 0.0 <= (ph_pause["ct"] - ph_play0["ct"]) <= 0.6 and 0.0 <= (ph_resume["ct"] - ph_pause["ct"]) <= 0.6
        assert 0.0 <= (ph_pause["gt"] - ph_play0["gt"]) <= 0.6 and 0.0 <= (ph_resume["gt"] - ph_pause["gt"]) <= 0.6

        # 長歌詞不切字（07 與 09）
        cdp.eval_js("window.loadTrack(6, false);")
        deadline = time.monotonic() + 15
        while not cdp.eval_js("window.audioPlayer.readyState >= 1 && window.audioPlayer.currentSrc.includes('07.mp3')"):
            assert time.monotonic() < deadline, 'Track 07 metadata not ready'
            time.sleep(0.1)
        # Seek after metadata is ready, then freeze this layout fixture. Slow
        # software frames must not let playback advance to a different line.
        cdp.eval_js("(() => { const t = Array.from(document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')).find(el => el.textContent.includes('Hey Yo')); if (t) t.click(); window.__huePlayControls.setPlayingState(false); })()")
        time.sleep(0.55)
        pump_frames(cdp, 15)
        t07_clip = cdp.eval_js("(() => { const sb = document.getElementById('playerLyricsScroll'); const act = sb.querySelector('.ig-lyric-line.active'); const sbr = sb.getBoundingClientRect(); const ar = act.getBoundingClientRect(); return { text: act.textContent.trim(), scrollW: sb.scrollWidth, clientW: sb.clientWidth, leftOk: ar.left >= sbr.left - 0.5, rightOk: ar.right <= sbr.right + 0.5 }; })()")
        assert t07_clip["text"] == "Hey Yo 吼一吼 面對人生的狗窩" and t07_clip["scrollW"] <= t07_clip["clientW"] and t07_clip["leftOk"] and t07_clip["rightOk"], t07_clip
        save_shot(cdp, out_dir, "play_desktop_t07_long_lyric.png")

        cdp.eval_js('window.loadTrack(8, true);')
        time.sleep(0.6)
        cdp.eval_js("(() => { const lines = [...document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')]; lines.sort((a,b) => b.textContent.length - a.textContent.length); if (lines[0]) lines[0].click(); })()")
        time.sleep(0.4)
        t09_clip = cdp.eval_js("(() => { const sb = document.getElementById('playerLyricsScroll'); const line = sb.querySelector('.ig-lyric-line.active'); if (!line) return null; const a=line.getBoundingClientRect(), b=sb.getBoundingClientRect(); return {text:line.textContent, fits:sb.scrollWidth<=sb.clientWidth && a.left>=b.left-0.5 && a.right<=b.right+0.5}; })()")
        assert t09_clip and t09_clip['fits'], f'Track 09 lyric clipping: {t09_clip}'
        print('[DESKTOP_T09_LONG_LYRIC]', json.dumps(t09_clip, ensure_ascii=False), flush=True)

        cdp.eval_js("if (!document.body.classList.contains('top-bar-open')) document.getElementById('btnTopShelfToggle').click();")
        cdp.eval_js("document.querySelector('#rgbLightboxBar .rgb-lb-dot[data-rgb=\"b\"]').click();")
        time.sleep(0.4)
        music_lb = measure_true_sleep(cdp)
        assert cdp.eval_js("document.body.classList.contains('music-mode') && document.body.classList.contains('rgb-lightbox-open') && !window.audioPlayer.paused")
        assert music_lb['frameDelta'] == 0 and music_lb['rafDelta'] == 0
        cdp.eval_js("document.getElementById('rgbLightboxOverlay').click();")
        time.sleep(0.4)
        assert cdp.eval_js("document.body.classList.contains('music-mode') && !document.body.classList.contains('rgb-lightbox-open') && !window.audioPlayer.paused")

        # 音樂模式滾輪縮放相機
        cdp.eval_js("window.loadTrack(0, true);")
        time.sleep(0.35)
        wheel_before = cdp.eval_js("(() => ({ r: Number(window.hueViewer.targetSpherical.radius), t: Number(window.audioPlayer.currentTime), ts: performance.now() }))()")
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 920, "y": 450, "deltaX": 0, "deltaY": -240})
        pump_frames(cdp, 15)
        wheel_in = cdp.eval_js("(() => ({ r: Number(window.hueViewer.targetSpherical.radius), t: Number(window.audioPlayer.currentTime), ts: performance.now() }))()")
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 920, "y": 450, "deltaX": 0, "deltaY": 360})
        pump_frames(cdp, 15)
        wheel_out = cdp.eval_js("(() => ({ r: Number(window.hueViewer.targetSpherical.radius), t: Number(window.audioPlayer.currentTime), ts: performance.now() }))()")
        assert wheel_in["r"] < wheel_before["r"] - 20 and wheel_out["r"] > wheel_in["r"] + 30

        # 返回首頁與重返第 02 首不跑位
        cdp.eval_js("document.getElementById('btnBackToAlbumHome').click();")
        time.sleep(0.4)
        pump_frames(cdp, 40)
        assert cdp.eval_js("document.body.classList.contains('music-mode')") is False
        assert float(cdp.eval_js("window.__causticFloorUniforms.uFloorCausticMix.value")) <= 0.015

        cdp.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
        time.sleep(0.35)
        cdp.eval_js("window.loadTrack(1, true);")
        time.sleep(0.45)
        pump_frames(cdp, 35)
        cdp.eval_js("document.getElementById('btnBackToAlbumHome').click();")
        time.sleep(0.30)
        cdp.eval_js("document.querySelector('#floatingDock .mode-btn[data-mode=\"petfold\"]').click();")
        pump_frames(cdp, 30)
        cdp.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
        time.sleep(0.45)
        pump_frames(cdp, 40)
        t02_reenter = cdp.eval_js("(() => { const hv = window.hueViewer; const m0 = hv.lyricMeshes[0]; const fg0 = hv.lyricFlipGroups[0]; return { opticTrackIdx: window.__bookletOpticState.trackIdx, badge: document.getElementById('playerTrackBadge').textContent.trim(), m0Vis: m0.visible, m0Pos: [Number(m0.position.x.toFixed(1)), Number(m0.position.y.toFixed(1))], fg0FlipY: Number(fg0.rotation.y.toFixed(3)), statePull: Number(hv.state.pull.toFixed(2)) }; })()")
        assert t02_reenter["opticTrackIdx"] == 1 and t02_reenter["badge"] == "02" and t02_reenter["m0Vis"] is True
        assert abs(t02_reenter["m0Pos"][0] - (-134.0)) <= 2.0 and abs(t02_reenter["fg0FlipY"] - 3.142) <= 0.15 and t02_reenter["statePull"] == 0
        save_shot(cdp, out_dir, "play_desktop_t02_reenter.png")
        cdp.eval_js("window.loadTrack(0, false); document.getElementById('btnBackToAlbumHome').click();")
        time.sleep(0.30)

        # === PART 2: 手機直向 390x844 (DPR=2) 實測 ===
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        cdp.call("Page.reload", {"ignoreCache": True})
        cdp.call("Page.bringToFront")
        wait_gate_interactive(cdp)
        wait_ready(cdp, require_all_lyrics=True)
        time.sleep(1.35)

        mem_st = cdp.eval_js("(() => { const g = document.getElementById('hueRgbGate'); const logo = document.getElementById('rgbGateLogo'); return { gateEntered: g.classList.contains('is-entered'), btnVisible: !document.getElementById('rgbMemoryActions').classList.contains('hidden'), gateTextNormalized: g.querySelector('.rgb-gate-card').innerText.replace(/\\s+/g, ''), logoWidth: Number(logo.getBoundingClientRect().width.toFixed(1)), logoLit: { r: logo.classList.contains('lit-r'), g: logo.classList.contains('lit-g'), b: logo.classList.contains('lit-b') } }; })()")
        assert mem_st["gateEntered"] is True and mem_st["btnVisible"] is True and mem_st["gateTextNormalized"] == "RGB"
        assert mem_st["logoWidth"] >= 340 and mem_st["logoLit"] == {"r": True, "g": True, "b": True}
        assert cdp.eval_js("(() => { const el = document.getElementById('hueGateVersion'); const r = el.getBoundingClientRect(); return /^v[0-9a-f]{8}$/.test(el.textContent) && r.height > 0 && r.bottom <= innerHeight; })()")
        save_shot(cdp, out_dir, "play_mobile_gate_memory.png")

        # 記憶進入手機 3D 首頁
        watch_gate_home_transition(cdp, reduced_motion=True)
        cdp.eval_js("document.getElementById('btnPlayGateAction').click();")
        time.sleep(0.85)
        pump_frames(cdp, 30)
        time.sleep(0.32)
        wait_gate_hidden(cdp)
        assert_gate_home_transition(cdp, reduced_motion=True)
        settle_album_without_backdrop(cdp)
        mob_tucked = cdp.eval_js(
            """
            (() => {
                const topH = document.getElementById('btnTopShelfToggle');
                const botH = document.getElementById('btnBottomShelfToggle');
                const musicBar = document.getElementById('musicModeBottomBar');
                const enterBtn = document.querySelector('.hue-view-orb.orb-left');
                const titleBox = document.querySelector('#musicModeLyricsFloat > div.relative.z-10');
                const tiltHint = document.getElementById('mobileCoverTiltHint');
                const hr = topH.getBoundingClientRect();
                const er = enterBtn.getBoundingClientRect();
                const lr = titleBox.getBoundingClientRect();
                const mr = musicBar.getBoundingClientRect();
                const bhr = botH.getBoundingClientRect();
                const thr = tiltHint.getBoundingClientRect();
                return {
                    isMusic: document.body.classList.contains('music-mode'),
                    paused: Boolean(window.audioPlayer.paused),
                    currentTime: Number(window.audioPlayer.currentTime),
                    enterBelowHandle: er.top >= hr.bottom + 4,
                    titleBelowHandle: lr.top >= hr.bottom + 4,
                    botHandleInTopRow: Math.abs(bhr.top + bhr.bottom - er.top - er.bottom) <= 2 && bhr.left >= er.right && bhr.bottom <= document.getElementById("playerProgressFill").getBoundingClientRect().top,
                    coverTiltHintVisible: tiltHint.classList.contains('is-visible') && Number(getComputedStyle(tiltHint).opacity) > 0.5,
                    coverTiltHintAboveBottomHandle: thr.bottom <= bhr.top - 4,
                    mobilePixelRatio: Number(window.hueViewer.renderer.getPixelRatio()),
                    antialiasEnabled: Boolean(window.hueViewer.__antialiasEnabled),
                    lyricPetBaseMatType: window.hueViewer.lyricPetBaseMatType,
                    frontInnerSheenVisible: window.hueViewer.frontInnerSheenVisible(),
                    backInnerSheenVisible: window.hueViewer.backInnerSheenVisible(),
                    lyricTexWidth: Number(window.hueViewer.lyricSheetPrintPairs[0].frontMesh.material.map.image.width),
                    materials: window.hueViewer.inspectMaterials(),
                    drawCalls: Number(window.hueViewer.renderer.info.render.calls)
                };
            })()
            """
        )
        print(f"[MOBILE_HOME_TUCKED] {json.dumps(mob_tucked, ensure_ascii=False)}", flush=True)
        m_mats = mob_tucked["materials"] or {}
        assert m_mats.get("physicalCount") == 0, f"手機端不應殘留 MeshPhysicalMaterial: {m_mats}"
        for k_mat in ("acrylicMat", "acrylicSideMat", "petMat", "stickerMaterial", "cdMirrorMat", "cdTrackMat", "printMat", "hubRidgeMat", "outerEdgeMat"):
            assert m_mats.get(k_mat) == "MeshStandardMaterial", f"手機端 {k_mat} 應降配為 MeshStandardMaterial: {m_mats}"
        assert "cd-wave-diffraction" in (m_mats.get("cdMirrorShaderKey") or "")
        assert "cd-wave-diffraction" in (m_mats.get("cdTrackShaderKey") or "")
        # The finite guide now runs for eight seconds after the RGB guide; it may
        # have completed by this long regression fixture. Timing is tested separately.
        assert mob_tucked["coverTiltHintAboveBottomHandle"] is True
        if mob_tucked["coverTiltHintVisible"]:
            assert cdp.eval_js("window.__hueGuides.getState().active") == "tilt"
        assert mob_tucked["mobilePixelRatio"] <= 1.05 and mob_tucked["antialiasEnabled"] is False
        assert mob_tucked["lyricPetBaseMatType"] == "MeshBasicMaterial"
        assert mob_tucked["frontInnerSheenVisible"] is False and mob_tucked["backInnerSheenVisible"] is False
        assert mob_tucked["lyricTexWidth"] == 1536 and mob_tucked["drawCalls"] <= 60
        assert mob_tucked["isMusic"] is False and mob_tucked["paused"] is False
        assert mob_tucked["enterBelowHandle"] and mob_tucked["titleBelowHandle"] and mob_tucked["botHandleInTopRow"]
        assert_text_textures(cdp, "mobile", mobile=True)
        assert_sticker_layer_order(cdp, "mobile")
        save_shot(cdp, out_dir, "play_mobile_home_tucked.png")
        assert_cd_spinning(cdp, 'MOBILE_HOME')

        # 手機 hover raycast 跳過驗證
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 195, "y": 420})
        time.sleep(0.08)
        assert int(cdp.eval_js("window.__hueMobileHoverRaycastSkipped || 0")) >= 1

        # 手機純綠燈箱＋純紅切換＋退出
        cdp.eval_js("document.getElementById('btnTopShelfToggle').click();")
        time.sleep(0.35)
        cdp.eval_js("document.querySelector('#rgbLightboxBar .rgb-lb-dot[data-rgb=\"g\"]').click();")
        time.sleep(0.35)
        mob_lb_g = cdp.eval_js("(() => ({ isOpen: document.body.classList.contains('rgb-lightbox-open'), bg: getComputedStyle(document.getElementById('rgbLightboxOverlay')).backgroundColor, hintVisible: document.getElementById('rgbLightboxHint').classList.contains('is-visible'), dots: Array.from(document.querySelectorAll('#rgbLightboxOverlay .rgb-lb-switch-dot')).map(el => el.getAttribute('data-rgb')) }))()")
        assert mob_lb_g["isOpen"] is True and mob_lb_g["bg"] == "rgb(0, 255, 0)" and mob_lb_g["hintVisible"] is True and mob_lb_g["dots"] == ["r", "b"]
        assert_lightbox_background(cdp, "#00ff00")
        assert_lightbox_hint_motion(cdp, 'mobile')
        save_shot(cdp, out_dir, "play_mobile_lightbox_g.png")
        for key, color in (("r", "#ff0000"), ("b", "#0000ff"), ("g", "#00ff00")):
            cdp.eval_js(f"document.querySelector('#rgbLightboxOverlay .rgb-lb-switch-dot[data-rgb=\"{key}\"]').click()")
            assert_lightbox_background(cdp, color)
        time.sleep(0.2)
        cdp.eval_js("document.getElementById('rgbLightboxOverlay').click();")
        time.sleep(0.38)
        assert cdp.eval_js("document.body.classList.contains('rgb-lightbox-open')") is False
        assert_lightbox_background(cdp, "#e2e5ea", overlay_visible=False)

        # 手機薄拉把切換至 pullout
        cdp.eval_js("document.getElementById('btnBottomShelfToggle').click();document.querySelector('[data-angle=pullout]').click();")
        pump_frames(cdp, 25)
        mob_home = cdp.eval_js("(() => ({ bottomBarOpen: document.body.classList.contains('bottom-bar-open'), activeMode: document.querySelector('#floatingDock .mode-btn.active')?.getAttribute('data-mode') }))()")
        assert mob_home["bottomBarOpen"] is False and mob_home["activeMode"] == "pullout"
        save_shot(cdp, out_dir, "play_mobile_home.png")

        # 手機旋轉至背面檢視歌詞本 -> 傾斜提示自動隱藏
        # The direct camera fixture below represents a deliberate user rotation.
        # Send its native gesture first so the exclusive guide can dismiss normally.
        cdp.call("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[{"id":1,"x":2,"y":2}]})
        cdp.call("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
        cdp.eval_js("(() => { const hv = window.hueViewer; window.__wakeHue3D(2500); hv.targetSpherical.theta = Math.PI + 0.12; hv.targetSpherical.phi = 1.46; hv.targetSpherical.radius = 290; })()")
        pump_frames(cdp, 40)
        time.sleep(0.30)
        assert cdp.eval_js("document.getElementById('mobileCoverTiltHint').classList.contains('is-visible')") is False
        save_shot(cdp, out_dir, "play_mobile_back_lyrics.png")

        # 進入手機音樂播放頁 (CD / PET / L10 / 歌詞防單字換行 / DPR=1.5)
        cdp.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
        time.sleep(0.55)
        pump_frames(cdp, 35)
        mob_cd = cdp.eval_js("(() => ({ isMusic: document.body.classList.contains('music-mode'), camShiftTarget: window.__musicCamShiftTarget, paused: Boolean(window.audioPlayer.paused) }))()")
        assert mob_cd["isMusic"] is True and mob_cd["camShiftTarget"] == 0
        mobile_controls = cdp.eval_js("(() => { const sw=document.getElementById('mobileViewSwitcher'), back=document.getElementById('btnBackToAlbumHome'), top=document.getElementById('btnTopShelfToggle').getBoundingClientRect(), title=document.getElementById('btnPlayerToggleTracks').getBoundingClientRect(); return {icons:sw.querySelectorAll('svg').length, text:sw.textContent.trim(), back:back.getClientRects().length>0, noOverlap:document.getElementById('btnMusicViewHandle').getBoundingClientRect().top>=top.bottom+4 && title.top>=top.bottom+4}; })()")
        assert mobile_controls['icons'] == 0 and mobile_controls['text'] == '' and not mobile_controls['back'] and mobile_controls['noOverlap'], mobile_controls
        save_shot(cdp, out_dir, "play_mobile_cd.png")
        assert_cd_spinning(cdp, 'MOBILE_MUSIC')

        cdp.eval_js("window.loadTrack(1, true);")
        time.sleep(0.35)
        cdp.eval_js("Array.from(document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')).find(el => el.textContent.includes('越修越尖')).click();")
        time.sleep(0.40)
        pump_frames(cdp, 20)
        mob_t02_wrap = cdp.eval_js("(() => { const lineEl = Array.from(document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')).find(el => el.textContent.includes('越修越尖')); const clauses = Array.from(lineEl.querySelectorAll('.lyric-clause')); const last = clauses[clauses.length - 1]; return { active: lineEl.classList.contains('active'), lastClauseText: last ? last.textContent : null, lastClauseRects: last ? last.getClientRects().length : null }; })()")
        assert mob_t02_wrap["active"] is True and mob_t02_wrap["lastClauseText"] == "任我流血" and mob_t02_wrap["lastClauseRects"] == 1
        save_shot(cdp, out_dir, "play_mobile_t02_lyric_wrap.png")

        cdp.eval_js("window.loadTrack(0, true);")
        time.sleep(0.35)
        lrc_01 = parse_lrc_01(lrc_01_path)
        expected_l10 = lrc_01[9]
        cdp.eval_js("document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')[9].click();")
        time.sleep(0.35)
        lrc_res = cdp.eval_js("(() => { const el = document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')[9]; return { active: el.classList.contains('active'), paused: Boolean(window.audioPlayer.paused), currentTime: Number(window.audioPlayer.currentTime) }; })()")
        assert lrc_res["active"] is True and lrc_res["paused"] is False and abs(lrc_res["currentTime"] - expected_l10) <= 1.5

        cdp.eval_js("document.querySelector('[data-option=pet]').click()")
        pump_frames(cdp, 45)
        mob_pet = cdp.eval_js("(() => ({ camShiftTarget: window.__musicCamShiftTarget, mobilePixelRatio: Number(window.hueViewer.renderer.getPixelRatio()) }))()")
        assert mob_pet["camShiftTarget"] == -134 and abs(mob_pet["mobilePixelRatio"] - 1.5) < 0.001
        assert_reading_halo(cdp, 'mobile_pet')
        save_shot(cdp, out_dir, "play_mobile_pet.png")

        cdp.eval_js("document.getElementById('btnBackToAlbumHome').click();")
        time.sleep(0.35)
        cdp.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
        pump_frames(cdp, 45)
        pet_reenter = cdp.eval_js("({music:document.body.classList.contains('music-mode'),view:window.__mobileMusicView,shift:window.__musicCamShiftTarget,target:window.hueViewer.targetSpherical.target.toArray(),pull:window.hueViewer.state.pull})")
        assert pet_reenter['music'] and pet_reenter['shift'] == -134 and pet_reenter['pull'] == 0 and all(abs(x)<=0.5 for x in pet_reenter['target']), pet_reenter
        print('[MOBILE_PET_REENTER]', json.dumps(pet_reenter), flush=True)
        cdp.eval_js("document.querySelector('#btnMusicViewHandle').click()")
        pump_frames(cdp, 30)
        assert cdp.eval_js("document.body.classList.contains('hue-prism-only')")
        cdp.eval_js("document.querySelector('[data-option=cd]').click()")
        pump_frames(cdp, 30)
        assert cdp.eval_js('window.__musicCamShiftTarget') == 0

        # 退回首頁與四角純白檢查
        cdp.eval_js("document.getElementById('btnBackToAlbumHome').click();")
        time.sleep(0.35)
        assert cdp.eval_js("document.body.classList.contains('music-mode')") is False
        assert cdp.eval_js(UNEXPECTED_BUTTON_TIPS) == 0

        for shot_name in ("play_desktop_home_tucked.png", "play_desktop_playing.png", "play_mobile_home_tucked.png"):
            with Image.open(os.path.join(out_dir, shot_name)) as im:
                rgb_im = im.convert("RGB")
                w, h = rgb_im.size
                # 右上 24px 現在屬於播放狀態圓點；最外緣仍須維持純白。
                for pt in [(4, 4), (w - 4, 4), (4, h - 4), (w - 4, h - 4)]:
                    px = rgb_im.getpixel(pt)
                    assert all(c >= 254 for c in px), f"{shot_name} 四角點 {pt} 非純白: {px}"

        # Last navigation: test automatic low-power detection without any URL override.
        cdp.call("Emulation.setHardwareConcurrencyOverride", {"hardwareConcurrency": 2})
        cdp.call("Page.navigate", {"url": f"{base_url}/index.html"})
        cdp.call("Page.bringToFront")
        wait_gate_interactive(cdp)
        # Lyrics are deferred until requested on low-power hardware.
        for _ in range(100):
            if cdp.eval_js("!!window.hueViewer && !!window.audioPlayer && !!window.__hueScreensaver && !document.getElementById('rgbMemoryActions').classList.contains('hidden')"):
                break
            time.sleep(.2)
        else:
            raise TimeoutError('Lite 3D player did not become ready')
        assert cdp.eval_js("navigator.hardwareConcurrency === 2 && !location.search && window.__hueLite === true && !window.__hueForceFull")
        cdp.eval_js("document.getElementById('btnPlayGateAction').click()")
        wait_gate_hidden(cdp)
        expr = '''({time:audioPlayer.currentTime, paused:audioPlayer.paused, fxOff:window.__hueScreensaver.isFxOff(),
            angle:hueViewer.getCDSpinAngle(), rotation:hueViewer.cdDiscGroup.rotation.z,
            theta:hueViewer.camSpherical.theta})'''
        for _ in range(100):
            if cdp.eval_js("!audioPlayer.paused && audioPlayer.currentTime > 1"):
                break
            time.sleep(.1)
        before = cdp.eval_js(expr)
        time.sleep(1.2)
        after = cdp.eval_js(expr)
        print('[AUTO_LITE_PLAYBACK]', before, after, flush=True)
        assert before['fxOff'] and after['fxOff'] and not before['paused'] and not after['paused']
        assert after['time'] > before['time'] + .5
        assert all(abs(after[k] - before[k]) < .001 for k in ('angle', 'rotation', 'theta'))

        # 網路與 JS 錯誤總稽核
        events = cdp.drain_events()
        cdp_loaded_assets = set()
        for ev in events:
            method = ev.get("method", "")
            params = ev.get("params", {})
            if method == "Runtime.exceptionThrown":
                js_errors.append(f"exceptionThrown: {json.dumps(params, ensure_ascii=False)}")
            elif method == "Runtime.consoleAPICalled" and params.get("type") == "error":
                js_errors.append(f"console.error: {json.dumps(params.get('args', []), ensure_ascii=False)}")
            elif method == "Network.responseReceived":
                resp = params.get("response", {})
                r_url = str(resp.get("url", ""))
                r_status = int(resp.get("status", 0) or 0)
                if r_url.startswith(base_url):
                    if r_status >= 400:
                        network_404_errors.append(f"{r_status} {r_url}")
                    elif r_status == 200 and "/assets/" in r_url and r_url.endswith(".webp"):
                        cdp_loaded_assets.add(os.path.basename(urllib.parse.urlsplit(r_url).path))
                elif "cdn.tailwindcss.com" in r_url:
                    network_404_errors.append(f"FORBIDDEN_TAILWIND_CDN {r_url}")
            elif method == "Network.loadingFailed":
                err_text = str(params.get("errorText", ""))
                if err_text and err_text != "net::ERR_ABORTED" and not params.get("canceled"):
                    network_failed.append(json.dumps(params, ensure_ascii=False))
            elif method == "Log.entryAdded" and params.get("entry", {}).get("level") == "error":
                entry = params.get("entry", {})
                url_str = str(entry.get("url", ""))
                txt_str = str(entry.get("text", ""))
                if ".mp3" in url_str or "audio/" in url_str or "assets/" in url_str or "404" in txt_str:
                    audio_404_errors.append(json.dumps(entry, ensure_ascii=False))
                else:
                    env_logs.append(json.dumps(entry, ensure_ascii=False))

        with http_lock:
            server_404s = list(http_stats["errors_404"])
            server_loaded_assets = sorted(
                os.path.basename(p) for p in http_stats["served_ok"] if p.startswith("/assets/") and p.endswith(".webp")
            )

        print(f"ENV Logs: {len(env_logs)}", flush=True)
        print(f"Server 404 Errors: {len(server_404s)} | Network >=400: {len(network_404_errors)} | Audio/Log 404: {len(audio_404_errors)}", flush=True)
        print(f"Assets Loaded (Server HTTP 200): {len(server_loaded_assets)}/24 | (CDP HTTP 200): {len(cdp_loaded_assets)}/24", flush=True)
        print(f"JS Errors: {len(js_errors)}", flush=True)
        for err in js_errors:
            print("JS_ERROR:", err, flush=True)

        assert len(server_404s) == 0, f"HTTP 伺服器發現 404: {server_404s}"
        assert len(network_404_errors) == 0, f"CDP 發現 4xx/5xx 或禁止資源: {network_404_errors}"
        assert len(audio_404_errors) == 0, f"發現音檔或資源錯誤: {audio_404_errors}"
        assert server_loaded_assets == EXPECTED_ASSETS, f"24 張 assets/*.webp 未全數載入: missing={set(EXPECTED_ASSETS)-set(server_loaded_assets)}"
        assert sorted(cdp_loaded_assets) == EXPECTED_ASSETS, f"CDP 未觀察到 24 張 assets/*.webp 全數 HTTP 200: missing={set(EXPECTED_ASSETS)-cdp_loaded_assets}"
        assert len(js_errors) == 0, f"發現 JS 錯誤: {js_errors}"
        print("[VERIFY_PLAY_EDITION_ALL_PASSED]", flush=True)


if __name__ == "__main__":
    main()

