# -*- coding: utf-8 -*-
"""可重現效能基準與比較量測腳本（支援桌機 1440x900 與手機 390x844 DPR=2）。

量測項目：
1. 載入與時序：DOMContentLoaded、Load、密碼門可操作時間、3D 就緒時間、解鎖等待時間
2. 本地 Web Vitals（PerformanceObserver）：FCP、LCP（附元素標記，不等同 3D 就緒）、CLS、Long Tasks
3. 拖曳互動效能：連續拖曳期間之平均 FPS、p95 幀耗時、最大幀耗時、掉幀數 (>25ms)、長幀數 (>50ms)
4. 省電休眠驗證：密碼門鎖定、RGB 燈箱開啟、靜止無操作（autoRotate=false）、背景分頁（hidden）下之 render.frame delta 與 rAF 觸發數
5. WebGL renderer.info：assembled / exploded / knolling / music-mode 各場景之 render.calls、render.triangles、memory.geometries、memory.textures，以及明確標記之估算 GPU 記憶體
6. 音訊網路統計：首頁載入、解鎖播放、切歌後之 audio/*.mp3 請求清單與傳輸量
7. 產物指標：index.html 體積、DOM 節點總數
"""

import argparse
import functools
import http.server
import json
import mimetypes
import os
import platform
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import urllib.request
import websocket
from browser_test_support import render_scale_preload

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("audio/mpeg", ".mp3")


def find_browser_binary():
    """跨平台偵測可用之 Chromium / Edge 執行檔。"""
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


def start_local_http_server(directory, html_override=None):
    lock = threading.Lock()
    stats = {
        "requests": [],
        "audio_requests": [],
        "asset_requests": [],
        "errors_404": [],
    }

    class TrackingHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

        def send_error(self, code, message=None, explain=None):
            if code == 404:
                with lock:
                    stats["errors_404"].append(self.path)
            super().send_error(code, message, explain)

        def _record(self, clean_path, status, nbytes, range_hdr):
            entry = {
                "path": clean_path,
                "status": status,
                "bytes": nbytes,
                "range": range_hdr or "",
                "ts": time.time(),
            }
            with lock:
                stats["requests"].append(entry)
                if clean_path.startswith("/audio/"):
                    stats["audio_requests"].append(entry)
                elif clean_path.startswith("/assets/"):
                    stats["asset_requests"].append(entry)

        def do_GET(self):
            if html_override is not None and urllib.parse.urlsplit(self.path).path == '/index.html':
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(html_override)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                try:
                    self.wfile.write(html_override)
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    pass
                self._record('/index.html', 200, len(html_override), '')
                return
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
                            self._record(clean_path, 206, length, range_hdr)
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
                self._record(clean_path, 200, file_size, range_hdr)
                return
            super().do_GET()

    handler_cls = functools.partial(TrackingHandler, directory=directory)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler_cls)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, thread, port, stats, lock


class CDPClient:
    def __init__(self, ws_url):
        self.ws = websocket.create_connection(ws_url, timeout=60)
        self.msg_id = 0
        self.events = []

    def call(self, method, params=None):
        self.msg_id += 1
        req_id = self.msg_id
        self.ws.send(json.dumps({"id": req_id, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == req_id:
                if "error" in msg:
                    raise RuntimeError(f"CDP error ({method}): {msg['error']}")
                return msg.get("result", {}), self.events
            self.events.append(msg)

    def eval_js(self, expr, await_promise=False):
        res, _ = self.call(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True, "awaitPromise": await_promise},
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS exception: {json.dumps(res['exceptionDetails'], ensure_ascii=False)}")
        return res.get("result", {}).get("value")

    def close(self):
        self.ws.close()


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
            time.sleep(0.2)
    raise TimeoutError(f"CDP port {port} not ready within {timeout_sec}s")


OBSERVER_PRELOAD_SCRIPT = r"""
(() => {
  window.__perfMetrics = {
    fcpMs: null,
    lcpMs: null,
    lcpElement: null,
    cls: 0,
    longTaskCount: 0,
    longTaskTotalMs: 0,
    longTaskMaxMs: 0,
    gateInteractiveMs: null,
    threeReadyMs: null,
    rafCallbacks: 0,
  };
  const origRaf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function(cb) {
    return origRaf(function(ts) {
      window.__perfMetrics.rafCallbacks++;
      return cb(ts);
    });
  };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.name === 'first-contentful-paint' && window.__perfMetrics.fcpMs === null) {
          window.__perfMetrics.fcpMs = Number(e.startTime.toFixed(1));
        }
      }
    }).observe({ type: 'paint', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        window.__perfMetrics.lcpMs = Number(last.startTime.toFixed(1));
        const el = last.element;
        window.__perfMetrics.lcpElement = el ? (el.tagName + (el.id ? '#' + el.id : '')) : null;
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) window.__perfMetrics.cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__perfMetrics.longTaskCount++;
        window.__perfMetrics.longTaskTotalMs += e.duration;
        if (e.duration > window.__perfMetrics.longTaskMaxMs) {
          window.__perfMetrics.longTaskMaxMs = e.duration;
        }
      }
    }).observe({ type: 'longtask', buffered: true });
  } catch (e) {}

  // 監測密碼門何時可操作與 3D 何時就緒
  const probeTimer = setInterval(() => {
    const now = performance.now();
    if (window.__perfMetrics.gateInteractiveMs === null) {
      const gate = document.getElementById('hueRgbGate');
      const inp = document.getElementById('rgbPassInput');
      const readyFlag = (window.__hueGateReady === true) || (!!gate && !!inp && document.readyState !== 'loading');
      if (gate && inp && readyFlag) {
        window.__perfMetrics.gateInteractiveMs = Number(now.toFixed(1));
      }
    }
    if (window.__perfMetrics.threeReadyMs === null) {
      const hv = window.hueViewer;
      if (hv && hv.renderer && hv.renderer.info && hv.renderer.info.render && hv.renderer.info.render.frame >= 1) {
        const lp = hv.lyricSheetPrintPairs && hv.lyricSheetPrintPairs[0];
        const lyrImg = lp && lp.frontMesh && lp.frontMesh.material && lp.frontMesh.material.map && lp.frontMesh.material.map.image;
        if (lyrImg && lyrImg.width >= 1536) {
          window.__perfMetrics.threeReadyMs = Number(now.toFixed(1));
        }
      }
    }
    if (window.__perfMetrics.gateInteractiveMs !== null && window.__perfMetrics.threeReadyMs !== null) {
      clearInterval(probeTimer);
    }
  }, 15);
})();
"""


def measure_renderer_and_gpu_estimate(cdp, label):
    return cdp.eval_js(
        f"""
        (() => {{
          const hv = window.hueViewer;
          if (!hv || !hv.renderer) return {{ label: {json.dumps(label)}, ready: false }};
          const r = hv.renderer;
          const info = r.info;
          const sc = hv.scene || (hv.albumRoot && hv.albumRoot.parent) || null;

          // 估算 GPU 記憶體（僅供估算參考，非驅動實測 VRAM）：
          // 1. 收集所有唯一貼圖 w*h*4 * (mipmaps ? 1.333 : 1.0)
          // 2. 收集所有唯一 BufferGeometry 屬性與索引 byteLength
          let texBytesEst = 0;
          let geoBytesEst = 0;
          const seenTex = new Set();
          const seenGeo = new Set();
          let visibleMeshes = 0;
          let visibleLines = 0;
          let totalMeshes = 0;
          const meshBreakdown = [];

          if (sc) {{
            sc.traverse(obj => {{
              if (obj.isMesh || obj.isLine || obj.isLineSegments) {{
                // 判斷是否實際可見（自身與祖先皆 visible）
                let vis = true;
                let p = obj;
                while (p) {{ if (!p.visible) {{ vis = false; break; }} p = p.parent; }}
                if (obj.isMesh) {{
                  totalMeshes++;
                  if (vis) visibleMeshes++;
                }} else if (vis) {{
                  visibleLines++;
                }}
                if (vis && obj.geometry) {{
                  const pos = obj.geometry.attributes && obj.geometry.attributes.position;
                  const idx = obj.geometry.index;
                  const tris = idx ? Math.round(idx.count / 3) : (pos ? Math.round(pos.count / 3) : 0);
                  const mName = obj.name || (obj.userData && obj.userData.partKey) || (obj.parent && obj.parent.name) || obj.type;
                  meshBreakdown.push({{ name: mName, type: obj.type, tris }});
                }}
              }}
              if (obj.geometry && !seenGeo.has(obj.geometry)) {{
                seenGeo.add(obj.geometry);
                const attrs = obj.geometry.attributes || {{}};
                for (const k of Object.keys(attrs)) {{
                  if (attrs[k] && attrs[k].array) geoBytesEst += attrs[k].array.byteLength || 0;
                }}
                if (obj.geometry.index && obj.geometry.index.array) {{
                  geoBytesEst += obj.geometry.index.array.byteLength || 0;
                }}
              }}
              if (obj.material) {{
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (const m of mats) {{
                  if (!m) continue;
                  for (const k of ['map','normalMap','roughnessMap','metalnessMap','alphaMap','bumpMap','displacementMap','emissiveMap','envMap','clearcoatMap']) {{
                    const t = m[k];
                    if (t && t.isTexture && !seenTex.has(t)) {{
                      seenTex.add(t);
                      const img = t.image;
                      if (img) {{
                        const w = img.naturalWidth || img.width || 0;
                        const h = img.naturalHeight || img.height || 0;
                        const mipFactor = t.generateMipmaps ? 1.333 : 1.0;
                        texBytesEst += w * h * 4 * mipFactor;
                      }}
                    }}
                  }}
                }}
              }}
            }});
          }}
          const cw = r.domElement ? r.domElement.width : 0;
          const ch = r.domElement ? r.domElement.height : 0;
          const fbBytesEst = cw * ch * 4 * (r.getContextAttributes && r.getContextAttributes().antialias ? 4 : 2);
          const totalEstMb = (texBytesEst + geoBytesEst + fbBytesEst) / (1024 * 1024);

          return {{
            label: {json.dumps(label)},
            ready: true,
            render_calls: info.render.calls,
            render_triangles: info.render.triangles,
            render_lines: info.render.lines,
            render_frame: info.render.frame,
            memory_geometries: info.memory.geometries,
            memory_textures: info.memory.textures,
            programs_count: info.programs ? info.programs.length : null,
            visible_meshes: visibleMeshes,
            visible_lines: visibleLines,
            total_meshes: totalMeshes,
            canvas_backing_px: [cw, ch],
            pixel_ratio: r.getPixelRatio(),
            estimated_gpu_memory_mb: Number(totalEstMb.toFixed(2)),
            estimated_gpu_memory_breakdown_mb: {{
              note: "ESTIMATE_ONLY_NOT_REAL_VRAM",
              textures_est_mb: Number((texBytesEst / (1024 * 1024)).toFixed(2)),
              geometries_est_mb: Number((geoBytesEst / (1024 * 1024)).toFixed(2)),
              framebuffer_est_mb: Number((fbBytesEst / (1024 * 1024)).toFixed(2)),
              unique_textures_counted: seenTex.size,
              unique_geometries_counted: seenGeo.size,
            }},
            top_visible_objects: meshBreakdown.sort((a, b) => b.tris - a.tris).slice(0, 10)
          }};
        }})()
        """
    )


def measure_drag_fps(cdp, width, height, mobile=False, duration_ms=1400):
    """在畫布中央連續拖曳並量測實際 rAF 幀率、掉幀與長幀。"""
    cx = int(width * 0.5)
    cy = int(height * 0.45)

    cdp.eval_js(
        """
        (() => {
          window.__dragBench = { active: true, deltas: [], last: performance.now(), renderStart: (window.hueViewer && window.hueViewer.renderer) ? window.hueViewer.renderer.info.render.frame : 0 };
          function step(now) {
            if (!window.__dragBench.active) return;
            const dt = now - window.__dragBench.last;
            window.__dragBench.last = now;
            if (dt > 0 && dt < 2000) window.__dragBench.deltas.push(dt);
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        })()
        """
    )

    steps = 36
    dt_step = (duration_ms / 1000.0) / steps
    if mobile:
        cdp.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": cx, "y": cy, "id": 1}]})
        for i in range(1, steps + 1):
            nx = int(cx + 110 * (1 if i <= steps // 2 else -1) * (i % (steps // 2 + 1)) / (steps / 2))
            ny = int(cy + (12 if i % 2 == 0 else -12))
            cdp.call("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": nx, "y": ny, "id": 1}]})
            time.sleep(dt_step)
        cdp.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    else:
        cdp.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": cx, "y": cy, "button": "left", "clickCount": 1})
        for i in range(1, steps + 1):
            angle_x = cx + int(180 * ((i / steps) - 0.5))
            angle_y = cy + int(30 * ((i % 4) - 1.5))
            cdp.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": angle_x, "y": angle_y, "button": "left"})
            time.sleep(dt_step)
        cdp.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": cx + 90, "y": cy, "button": "left", "clickCount": 1})

    res = cdp.eval_js(
        """
        (() => {
          window.__dragBench.active = false;
          const ds = window.__dragBench.deltas.slice(1); // skip first warmup delta
          const renderEnd = (window.hueViewer && window.hueViewer.renderer) ? window.hueViewer.renderer.info.render.frame : 0;
          if (!ds.length) return { samples: 0, renderFrames: renderEnd - window.__dragBench.renderStart };
          const sorted = ds.slice().sort((a, b) => a - b);
          const sum = ds.reduce((a, b) => a + b, 0);
          const avgMs = sum / ds.length;
          const fps = 1000 / Math.max(1, avgMs);
          const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
          const maxMs = sorted[sorted.length - 1];
          const droppedOver25ms = ds.filter(d => d > 25).length;
          const droppedOver33ms = ds.filter(d => d > 33.4).length;
          const longFramesOver50ms = ds.filter(d => d > 50).length;
          return {
            samples: ds.length,
            renderFrames: renderEnd - window.__dragBench.renderStart,
            avg_frame_ms: Number(avgMs.toFixed(2)),
            fps: Number(fps.toFixed(1)),
            p95_frame_ms: Number(p95.toFixed(2)),
            max_frame_ms: Number(maxMs.toFixed(2)),
            dropped_frames_gt25ms: droppedOver25ms,
            dropped_frames_gt33ms: droppedOver33ms,
            long_frames_gt50ms: longFramesOver50ms,
          };
        })()
        """
    )
    return res


def measure_sleep_window(cdp, wait_sec=0.6):
    """量測指定時間窗口內的 WebGL render.frame delta 與 rAF callback 增量。"""
    s0 = cdp.eval_js(
        """
        (() => ({
          frame: (window.hueViewer && window.hueViewer.renderer) ? window.hueViewer.renderer.info.render.frame : 0,
          raf: window.__perfMetrics ? window.__perfMetrics.rafCallbacks : 0,
          ts: performance.now()
        }))()
        """
    )
    time.sleep(wait_sec)
    s1 = cdp.eval_js(
        """
        (() => ({
          frame: (window.hueViewer && window.hueViewer.renderer) ? window.hueViewer.renderer.info.render.frame : 0,
          raf: window.__perfMetrics ? window.__perfMetrics.rafCallbacks : 0,
          ts: performance.now()
        }))()
        """
    )
    return {
        "window_ms": round(s1["ts"] - s0["ts"], 1),
        "webgl_frame_delta": int(s1["frame"] - s0["frame"]),
        "raf_callback_delta": int(s1["raf"] - s0["raf"]),
    }


def run_profile(cdp, base_url, html_rel, http_stats, http_lock, profile_name, width, height, dpr, mobile):
    html_url = f"{base_url}/{html_rel.lstrip('/')}"
    cdp.call(
        "Emulation.setDeviceMetricsOverride",
        {"width": width, "height": height, "deviceScaleFactor": dpr, "mobile": mobile},
    )

    # 先清空本頁 localStorage，準備全新首次載入量測
    cdp.call("Page.navigate", {"url": html_url})
    cdp.call("Page.bringToFront")
    time.sleep(0.5)
    try:
        cdp.eval_js("localStorage.removeItem('hue_play_unlocked_v1');")
    except Exception:
        pass

    with http_lock:
        http_stats["requests"].clear()
        http_stats["audio_requests"].clear()
        http_stats["asset_requests"].clear()
        http_stats["errors_404"].clear()

    nav_wall_t0 = time.perf_counter()
    cdp.call("Page.reload", {"ignoreCache": True})
    cdp.call("Page.bringToFront")

    # 1. 等待密碼門可操作（不必等 3D 就緒）
    gate_ready_wall_ms = None
    gate_state_at_ready = None
    for _ in range(150):
        st = cdp.eval_js(
            """
            (() => {
              const g = document.getElementById('hueRgbGate');
              const inp = document.getElementById('rgbPassInput');
              if (!g || !inp) return null;
              const ready = (window.__hueGateReady === true) || (document.readyState === 'interactive' || document.readyState === 'complete');
              if (!ready) return null;
              return {
                hasHueViewer: !!window.hueViewer,
                threeStage: window.__hue3DInitStage || (window.hueViewer ? 'ready_legacy' : 'not_started'),
                gateInteractivePerfMs: window.__perfMetrics ? window.__perfMetrics.gateInteractiveMs : null,
                nowMs: Number(performance.now().toFixed(1)),
                domNodes: document.querySelectorAll('*').length
              };
            })()
            """
        )
        if st:
            gate_ready_wall_ms = round((time.perf_counter() - nav_wall_t0) * 1000.0, 1)
            gate_state_at_ready = st
            break
        time.sleep(0.03)

    assert gate_ready_wall_ms is not None, 'Gate did not become interactive'
    assert cdp.eval_js('document.hidden') is False, 'Benchmark page must be visible'
    # 記錄密碼門剛可操作時的音訊請求（應該為 0 或最多當首 metadata）
    with http_lock:
        audio_at_gate_ready = list(http_stats["audio_requests"])

    # 2. 檢查密碼門鎖定下的休眠狀態（先等 0.4s，再測 0.6s）
    time.sleep(0.4)
    gate_sleep = measure_sleep_window(cdp, 0.6)

    # 3. 模擬使用者輸入 RGB 解鎖，量測「解鎖等待時間」與「3D 就緒時間」
    unlock_wall_t0 = time.perf_counter()
    cdp.eval_js(
        """
        (() => {
          const inp = document.getElementById('rgbPassInput');
          inp.focus();
          for (const ch of ['r', 'g', 'B']) {
            inp.value = inp.value + ch;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        })()
        """
    )

    unlock_visible_ms = None
    three_ready_wall_ms = None
    for _ in range(240):
        st = cdp.eval_js(
            """
            (() => {
              const hv = window.hueViewer;
              const unlocked = !document.body.classList.contains('gate-locked');
              const lp = hv && hv.lyricSheetPrintPairs && hv.lyricSheetPrintPairs[0];
              const lyrImg = lp && lp.frontMesh && lp.frontMesh.material && lp.frontMesh.material.map && lp.frontMesh.material.map.image;
              const threeOk = !!(hv && hv.renderer && hv.renderer.info.render.frame >= 1 && lyrImg && lyrImg.width >= 1536);
              return {
                unlocked,
                threeOk,
                threeReadyPerfMs: window.__perfMetrics ? window.__perfMetrics.threeReadyMs : null,
                nowMs: Number(performance.now().toFixed(1))
              };
            })()
            """
        )
        if st and st["unlocked"] and unlock_visible_ms is None:
            unlock_visible_ms = round((time.perf_counter() - unlock_wall_t0) * 1000.0, 1)
        if st and st["threeOk"] and three_ready_wall_ms is None:
            three_ready_wall_ms = round((time.perf_counter() - nav_wall_t0) * 1000.0, 1)
        if unlock_visible_ms is not None and three_ready_wall_ms is not None:
            break
        time.sleep(0.05)

    assert three_ready_wall_ms is not None, '3D did not initialize; benchmark is invalid'
    assert unlock_visible_ms is not None, 'Gate did not unlock'
    # 讓主畫面穩定並量測 Web Vitals & Navigation Timing
    time.sleep(0.6)
    vitals = cdp.eval_js(
        """
        (() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const pm = window.__perfMetrics || {};
          return {
            domInteractiveMs: nav ? Number(nav.domInteractive.toFixed(1)) : null,
            domContentLoadedMs: nav ? Number(nav.domContentLoadedEventEnd.toFixed(1)) : null,
            loadEventEndMs: nav ? Number(nav.loadEventEnd.toFixed(1)) : null,
            fcpMs: pm.fcpMs,
            lcpMs: pm.lcpMs,
            lcpElement: pm.lcpElement,
            lcpNote: "Measured via local PerformanceObserver; NOT equivalent to 3D ready time",
            cls: Number((pm.cls || 0).toFixed(4)),
            longTaskCount: pm.longTaskCount || 0,
            longTaskTotalMs: Number((pm.longTaskTotalMs || 0).toFixed(1)),
            longTaskMaxMs: Number((pm.longTaskMaxMs || 0).toFixed(1)),
            gateInteractivePerfMs: pm.gateInteractiveMs,
            threeReadyPerfMs: pm.threeReadyMs,
            domNodesTotal: document.querySelectorAll('*').length
          };
        })()
        """
    )

    # 4. 量測不同視圖下的 renderer.info (draw calls / triangles / geometries / textures / GPU 估算)
    # 喚醒並確保至少繪製一幀
    cdp.eval_js("if (window.__wakeHue3D) window.__wakeHue3D(1500);")
    time.sleep(0.3)
    info_home_assembled = measure_renderer_and_gpu_estimate(cdp, "home_assembled")

    cdp.eval_js("if (typeof window.applyPresetMode === 'function') window.applyPresetMode('exploded', true); else if (window.hueViewer && window.hueViewer.applyPresetMode) window.hueViewer.applyPresetMode('exploded', true); if (window.__wakeHue3D) window.__wakeHue3D(1500);")
    time.sleep(0.35)
    info_home_exploded = measure_renderer_and_gpu_estimate(cdp, "home_exploded")

    cdp.eval_js("if (typeof window.applyPresetMode === 'function') window.applyPresetMode('knolling', true); else if (window.hueViewer && window.hueViewer.applyPresetMode) window.hueViewer.applyPresetMode('knolling', true); if (window.__wakeHue3D) window.__wakeHue3D(1500);")
    time.sleep(0.35)
    info_home_knolling = measure_renderer_and_gpu_estimate(cdp, "home_knolling")

    # 切回 assembled
    cdp.eval_js("if (typeof window.applyPresetMode === 'function') window.applyPresetMode('assembled', true); else if (window.hueViewer && window.hueViewer.applyPresetMode) window.hueViewer.applyPresetMode('assembled', true);")
    time.sleep(0.25)

    # 5. 拖曳 FPS 與掉幀/長幀量測
    drag_duration_ms = int(os.environ.get('HUE_BENCH_DRAG_MS', '1300'))
    assert drag_duration_ms >= 1300, 'Drag measurement window must be at least 1300ms'
    drag_metrics = measure_drag_fps(cdp, width, height, mobile=mobile, duration_ms=drag_duration_ms)
    drag_metrics['requested_duration_ms'] = drag_duration_ms
    assert drag_metrics.get('samples', 0) >= 20, f'Invalid drag samples: {drag_metrics}'
    assert drag_metrics.get('renderFrames', 0) > 0, f'3D did not render during drag: {drag_metrics}'
    assert cdp.eval_js('document.hidden') is False, 'Drag benchmark ran in background'

    # 6. 靜止場景休眠量測（暫停音樂、停止 autoRotate、等待收斂後量測 0.7s）
    cdp.eval_js(
        """
        (() => {
          if (window.__huePlayControls) window.__huePlayControls.setPlayingState(false);
          if (window.hueViewer && window.hueViewer.state) window.hueViewer.state.autoRotate = false;
          window.__hueWakeUntil = 0;
        })()
        """
    )
    idle_started = time.monotonic()
    idle_settled = False
    previous_frame = None
    stable_samples = 0
    while time.monotonic() - idle_started < 12:
        idle_state = cdp.eval_js('({frame:window.hueViewer.renderer.info.render.frame,idleFrames:window.__hueIdleFrames||0})')
        frame = idle_state['frame']
        stable_samples = stable_samples + 1 if frame == previous_frame else 0
        if stable_samples >= 2 and idle_state['idleFrames'] >= 25:
            idle_settled = True
            break
        previous_frame = frame
        time.sleep(0.2)
    idle_sleep = measure_sleep_window(cdp, 0.7)
    idle_sleep['settled'] = idle_settled
    idle_sleep['settle_wait_ms'] = round((time.monotonic() - idle_started) * 1000, 1)

    # 7. RGB 燈箱開啟休眠量測（播放中打開純紅燈箱，確認 3D 不空轉、音樂續播）
    cdp.eval_js(
        """
        (() => {
          if (window.__huePlayControls) window.__huePlayControls.setPlayingState(true);
          const topBtn = document.getElementById('btnTopShelfToggle');
          if (topBtn) topBtn.click();
          const rDot = document.querySelector('#rgbLightboxBar .rgb-lb-dot[data-rgb="r"]');
          if (rDot) rDot.click();
        })()
        """
    )
    time.sleep(0.45)
    lightbox_sleep = measure_sleep_window(cdp, 0.7)
    lightbox_audio_playing = cdp.eval_js("Boolean(window.audioPlayer && !window.audioPlayer.paused)")
    cdp.eval_js("const ov = document.getElementById('rgbLightboxOverlay'); if (ov) ov.click();")
    time.sleep(0.4)

    # 8. Synthetic visibilitychange: verifies the app's handler, not OS tab throttling.
    # Do not freeze the page: Chromium can keep it hidden after thaw across navigation.
    cdp.eval_js(
        """
        (() => {
          window.__origHiddenDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden') || Object.getOwnPropertyDescriptor(document, 'hidden');
          window.__origVisDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState') || Object.getOwnPropertyDescriptor(document, 'visibilityState');
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
          document.dispatchEvent(new Event('visibilitychange'));
        })()
        """
    )
    time.sleep(0.35)
    hidden_tab_sleep = measure_sleep_window(cdp, 0.7)
    hidden_tab_audio_playing = cdp.eval_js("Boolean(window.audioPlayer && !window.audioPlayer.paused)")
    cdp.eval_js(
        """
        (() => {
          delete document.hidden;
          delete document.visibilityState;
          document.dispatchEvent(new Event('visibilitychange'));
        })()
        """
    )
    time.sleep(0.25)
    assert cdp.eval_js('document.hidden') is False, 'Visibility state was not restored'

    # 9. 進入音樂播放頁量測 renderer.info 與切歌音訊載入行為
    cdp.eval_js("const btn = document.getElementById('btnEnterMusicPlayer'); if (btn) btn.click();")
    time.sleep(0.7)
    info_music_mode = measure_renderer_and_gpu_estimate(cdp, "music_mode")

    # 切下一首觀察音訊請求（確認只載入當前＋有限預載下一首，不全量 9 首）
    with http_lock:
        audio_before_next = list(http_stats["audio_requests"])
    cdp.eval_js("const nBtn = document.getElementById('btnPlayerNext'); if (nBtn) nBtn.click();")
    time.sleep(1.2)
    with http_lock:
        audio_all = list(http_stats["audio_requests"])
        all_errors_404 = list(http_stats["errors_404"])

    unique_audio_tracks = sorted(set(r["path"] for r in audio_all))
    total_audio_bytes = sum(r["bytes"] for r in audio_all)

    return {
        "profile": profile_name,
        "viewport": {"width": width, "height": height, "dpr": dpr, "mobile": mobile},
        "timings_ms": {
            "gate_interactive_wall_ms": gate_ready_wall_ms,
            "gate_interactive_perf_ms": vitals.get("gateInteractivePerfMs"),
            "three_ready_wall_ms": three_ready_wall_ms,
            "three_ready_perf_ms": vitals.get("threeReadyPerfMs"),
            "unlock_to_visible_wall_ms": unlock_visible_ms,
            "gate_state_at_ready": gate_state_at_ready,
        },
        "web_vitals": vitals,
        "drag_performance": drag_metrics,
        "sleep_checks": {
            "gate_locked": gate_sleep,
            "idle_scene": idle_sleep,
            "rgb_lightbox": {**lightbox_sleep, "audio_kept_playing": lightbox_audio_playing},
            "background_tab_hidden": {**hidden_tab_sleep, "audio_kept_playing": hidden_tab_audio_playing},
        },
        "renderer_info": {
            "home_assembled": info_home_assembled,
            "home_exploded": info_home_exploded,
            "home_knolling": info_home_knolling,
            "music_mode": info_music_mode,
        },
        "audio_network": {
            "requests_at_gate_ready": len(audio_at_gate_ready),
            "requests_before_next_track": len(audio_before_next),
            "total_requests": len(audio_all),
            "unique_tracks_requested": unique_audio_tracks,
            "total_bytes_transferred": total_audio_bytes,
            "requests_detail": audio_all,
        },
        "http_404_count": len(all_errors_404),
    }


def main():
    parser = argparse.ArgumentParser(description="Hue 3D Play Edition 效能量測腳本")
    parser.add_argument("--site-dir", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    parser.add_argument("--html-rel", default="index.html", help="相對於 site-dir 的受測 HTML 路徑（例如 artifacts/round2/baseline_6f958a0.html 或 index.html）")
    parser.add_argument("--label", default="run")
    parser.add_argument("--out-json", required=True)
    args = parser.parse_args()

    site_dir = os.path.abspath(args.site_dir)
    index_path = os.path.join(site_dir, args.html_rel.replace("/", os.sep))
    assert os.path.isfile(index_path), f"找不到 {index_path}"

    browser_bin = find_browser_binary()
    cdp_port = find_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="hue_bench_cdp_")

    proc = None
    cdp = None
    httpd = None
    http_thread = None

    try:
        with open(index_path, 'rb') as f:
            tested_html = f.read()
        # Serve snapshots at /index.html so relative assets/audio/lyrics resolve identically.
        httpd, http_thread, http_port, http_stats, http_lock = start_local_http_server(site_dir, html_override=tested_html)
        base_url = f"http://127.0.0.1:{http_port}"
        print(f"[BENCH] label={args.label} site={site_dir} url={base_url} browser={browser_bin}", flush=True)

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

        proc = subprocess.Popen(browser_args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ws_url = wait_for_cdp(cdp_port, timeout_sec=30)
        cdp = CDPClient(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Network.enable")
        cdp.call('Page.addScriptToEvaluateOnNewDocument', {'source': render_scale_preload()})
        cdp.call("Page.addScriptToEvaluateOnNewDocument", {"source": OBSERVER_PRELOAD_SCRIPT})

        desktop = run_profile(cdp, base_url, 'index.html', http_stats, http_lock, "desktop_1440x900", 1440, 900, 1, False)
        print("[BENCH_DESKTOP]", json.dumps({
            "timings": desktop["timings_ms"],
            "vitals": desktop["web_vitals"],
            "drag": desktop["drag_performance"],
            "sleep": desktop["sleep_checks"],
            "calls_assembled": desktop["renderer_info"]["home_assembled"].get("render_calls"),
            "tris_assembled": desktop["renderer_info"]["home_assembled"].get("render_triangles"),
            "calls_exploded": desktop["renderer_info"]["home_exploded"].get("render_calls"),
            "calls_knolling": desktop["renderer_info"]["home_knolling"].get("render_calls"),
            "calls_music": desktop["renderer_info"]["music_mode"].get("render_calls"),
            "est_gpu_mb": desktop["renderer_info"]["home_assembled"].get("estimated_gpu_memory_mb"),
            "audio_tracks": desktop["audio_network"]["unique_tracks_requested"],
            "audio_reqs": desktop["audio_network"]["total_requests"],
        }, ensure_ascii=False), flush=True)

        mobile = run_profile(cdp, base_url, 'index.html', http_stats, http_lock, "mobile_390x844_dpr2", 390, 844, 2, True)
        print("[BENCH_MOBILE]", json.dumps({
            "timings": mobile["timings_ms"],
            "vitals": mobile["web_vitals"],
            "drag": mobile["drag_performance"],
            "sleep": mobile["sleep_checks"],
            "calls_assembled": mobile["renderer_info"]["home_assembled"].get("render_calls"),
            "tris_assembled": mobile["renderer_info"]["home_assembled"].get("render_triangles"),
            "calls_exploded": mobile["renderer_info"]["home_exploded"].get("render_calls"),
            "calls_knolling": mobile["renderer_info"]["home_knolling"].get("render_calls"),
            "calls_music": mobile["renderer_info"]["music_mode"].get("render_calls"),
            "est_gpu_mb": mobile["renderer_info"]["home_assembled"].get("estimated_gpu_memory_mb"),
            "audio_tracks": mobile["audio_network"]["unique_tracks_requested"],
            "audio_reqs": mobile["audio_network"]["total_requests"],
        }, ensure_ascii=False), flush=True)

        runtime_errors = [e for e in cdp.events if e.get('method') == 'Runtime.exceptionThrown']
        assert not runtime_errors, f'JS exceptions during benchmark: {runtime_errors}'
        for profile_result in (desktop, mobile):
            for view, info in profile_result['renderer_info'].items():
                assert (info.get('render_calls') or 0) > 0, f'Invalid renderer data: {view}: {info}'
        report = {
            'test_render_scale': float(os.environ.get('HUE_TEST_RENDER_SCALE', '1')),
            'visibility_test': 'synthetic visibilitychange; not OS background throttling',
            "label": args.label,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
            "index_html_bytes": os.path.getsize(index_path),
            "index_html_kb": round(os.path.getsize(index_path) / 1024.0, 2),
            "desktop": desktop,
            "mobile": mobile,
        }
        os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        print(f"[BENCH_SAVED] {args.out_json}", flush=True)
    finally:
        if cdp is not None:
            try:
                cdp.close()
            except Exception:
                pass
        if proc is not None:
            try:
                proc.terminate()
                proc.wait(timeout=5)
            except Exception:
                try:
                    proc.kill()
                except Exception:
                    pass
        if httpd is not None:
            try:
                httpd.shutdown()
                httpd.server_close()
            except Exception:
                pass
        if http_thread is not None:
            try:
                http_thread.join(timeout=5)
            except Exception:
                pass
        shutil.rmtree(user_data_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
