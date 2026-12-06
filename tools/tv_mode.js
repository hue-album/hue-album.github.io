(function () {
  'use strict';
  var isSmartTV = !!window.__isHueSmartTV
    || /[?&#]tv\b/i.test(location.search + location.hash)
    || /SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple/i.test(navigator.userAgent)
    || typeof window.tizen !== 'undefined'
    || typeof window.webapis !== 'undefined';
  if (!isSmartTV) return;

  window.__isHueSmartTV = true;
  if (document.body) document.body.classList.add('is-smart-tv');

  // 註冊三星 Tizen 遙控器媒體鍵與紅綠功能鍵
  try {
    if (window.tizen && window.tizen.tvinputdevice && typeof window.tizen.tvinputdevice.registerKeyBatch === 'function') {
      window.tizen.tvinputdevice.registerKeyBatch([
        'MediaPlayPause', 'MediaPlay', 'MediaPause',
        'MediaTrackPrevious', 'MediaTrackNext', 'MediaRewind', 'MediaFastForward',
        'ColorF0Red', 'ColorF1Green'
      ]);
    }
  } catch (e) {}

  // 注入電視 2D 影院模式與提示樣式（Chromium 63 全相容）
  var style = document.createElement('style');
  style.id = 'hueTvCinemaStyles';
  style.textContent = [
    '#hueTvCinemaStage{position:absolute;top:0;right:0;bottom:0;left:0;display:none;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;z-index:2;overflow:hidden;background:#ffffff;transition:background-color .6s ease;}',
    'body.is-smart-tv.tv-cinema-2d #hueTvCinemaStage{display:flex;}',
    'body.is-smart-tv.tv-cinema-2d.hue-prism-active #hueTvCinemaStage{background:transparent;}',
    '#hueTvCinemaGlow{position:absolute;width:620px;height:620px;border-radius:50%;opacity:.26;background:radial-gradient(circle,var(--tv-accent,#e40012) 0%,rgba(255,255,255,0) 68%);transition:opacity .6s ease;}',
    'body.is-smart-tv.tv-cinema-2d.hue-prism-active #hueTvCinemaGlow{opacity:.12;}',
    '#hueTvCinemaCard{position:relative;width:360px;height:360px;border-radius:14px;overflow:hidden;box-shadow:0 28px 64px rgba(15,23,42,0.22),0 4px 16px rgba(15,23,42,0.12);background:#0f172a;will-change:transform;animation:hueTvFloat 7.5s ease-in-out infinite;}',
    '#hueTvCinemaCard img{width:100%;height:100%;display:block;object-fit:cover;}',
    '#hueTvCinemaSheen{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(135deg,rgba(255,255,255,0.28) 0%,rgba(255,255,255,0.03) 42%,rgba(15,23,42,0.16) 100%);pointer-events:none;}',
    '#hueTvCinemaMeta{position:relative;margin-top:24px;text-align:center;color:#0f172a;font-family:sans-serif;transition:opacity .4s ease;}',
    '#hueTvCinemaNum{font-size:15px;letter-spacing:0.22em;color:rgba(15,23,42,0.55);margin-bottom:4px;}',
    '#hueTvCinemaTitle{font-size:28px;font-weight:700;letter-spacing:0.06em;color:#0f172a;}',
    '#hueTvCinemaSub{font-size:14px;letter-spacing:0.18em;color:rgba(15,23,42,0.52);margin-top:4px;text-transform:uppercase;}',
    '@keyframes hueTvFloat{0%,100%{transform:translateY(0px) scale(1);}50%{transform:translateY(-8px) scale(1.012);}}',
    '#btnTvModeToggle{height:34px;padding:0 12px;border-radius:9999px;border:1px solid rgba(15,23,42,0.16);background:rgba(255,255,255,0.94);color:#0f172a;font-size:12px;font-weight:700;letter-spacing:0.08em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(15,23,42,0.10);}',
    '#btnTvModeToggle.is-2d{background:#0f172a;color:#ffffff;border-color:#0f172a;}',
    '#hueTvToast{position:fixed;left:50%;top:78px;transform:translateX(-50%);padding:10px 20px;border-radius:9999px;background:rgba(15,23,42,0.9);color:#ffffff;font-size:15px;letter-spacing:0.04em;z-index:200;opacity:0;pointer-events:none;transition:opacity .35s ease;white-space:nowrap;}',
    '#hueTvToast.is-show{opacity:1;}'
  ].join('');
  document.head.appendChild(style);

  // 建立 2D 影院視覺舞台
  var canvasWrap = document.getElementById('canvasContainer');
  var stage = document.createElement('div');
  stage.id = 'hueTvCinemaStage';
  stage.innerHTML =
    '<div id="hueTvCinemaGlow"></div>' +
    '<div id="hueTvCinemaCard">' +
      '<img src="assets/HUE_STICKER_DIFFUSE_DATA_URI.webp" alt="hue RGB Album Cover">' +
      '<div id="hueTvCinemaSheen"></div>' +
    '</div>' +
    '<div id="hueTvCinemaMeta">' +
      '<div id="hueTvCinemaNum">01</div>' +
      '<div id="hueTvCinemaTitle">給我</div>' +
      '<div id="hueTvCinemaSub">MORE</div>' +
    '</div>';
  if (canvasWrap) canvasWrap.appendChild(stage);

  var toast = document.createElement('div');
  toast.id = 'hueTvToast';
  document.body.appendChild(toast);
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
      toastTimer = null;
    }, 4200);
  }

  function syncCinemaTrack(track) {
    if (!track) return;
    var numEl = document.getElementById('hueTvCinemaNum');
    var titleEl = document.getElementById('hueTvCinemaTitle');
    var subEl = document.getElementById('hueTvCinemaSub');
    if (numEl && track.num) numEl.textContent = track.num;
    if (titleEl && track.title) titleEl.textContent = track.title;
    if (subEl) subEl.textContent = track.sub || track.en || '';
    if (track.color) stage.style.setProperty('--tv-accent', track.color);
  }
  syncCinemaTrack(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', function (e) {
    syncCinemaTrack(e.detail);
  });

  // 建立右上角 2D / 3D 切換鈕
  var topRight = document.getElementById('musicTopRightControls');
  var toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.id = 'btnTvModeToggle';
  toggleBtn.textContent = '2D 影院';
  toggleBtn.setAttribute('title', '切換 2D 影院 / 3D 模式（遙控器紅鍵）');
  if (topRight) topRight.insertBefore(toggleBtn, topRight.firstChild);

  var userPinnedMode = false;
  function setTv2DMode(enable, silent) {
    var on = !!enable;
    window.__hueTv2DActive = on;
    document.body.classList.toggle('tv-cinema-2d', on);
    toggleBtn.classList.toggle('is-2d', on);
    toggleBtn.textContent = on ? '切回 3D' : '2D 影院';
    if (on) {
      if (typeof window.__sleepHue3D === 'function') window.__sleepHue3D();
      if (!silent) showToast('已切換至流暢 2D 影院模式（右上或紅鍵可切回 3D）');
    } else {
      if (typeof window.__wakeHue3D === 'function') window.__wakeHue3D(2500);
      if (!silent) showToast('已切回 3D 專輯模式');
    }
  }
  window.__hueSetTv2DMode = setTv2DMode;

  toggleBtn.addEventListener('click', function () {
    userPinnedMode = true;
    setTv2DMode(!window.__hueTv2DActive, false);
  });

  // 自動幀率守護：解鎖後監測 2.5 秒實際 FPS，若 < 12 FPS 自動切入流暢 2D 影院模式
  var fpsMonitorStarted = false;
  function startAutoFpsGuard() {
    if (fpsMonitorStarted || userPinnedMode || window.__hueTv2DActive) return;
    fpsMonitorStarted = true;
    var frames = 0;
    var startTs = performance.now();
    function sample() {
      if (userPinnedMode || window.__hueTv2DActive) return;
      frames++;
      var elapsed = performance.now() - startTs;
      if (elapsed >= 2500) {
        var fps = frames / (elapsed / 1000);
        if (fps < 12) {
          setTv2DMode(true, false);
        }
        return;
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  }

  var waitUnlockTimer = setInterval(function () {
    if (!document.body.classList.contains('gate-locked') && window.hueViewer) {
      clearInterval(waitUnlockTimer);
      setTimeout(startAutoFpsGuard, 600);
    }
  }, 400);

  // 第三階段：三星電視遙控器原生按鍵支援
  window.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('gate-locked')) return;
    var kc = e.keyCode || e.which || 0;
    var key = e.key || '';

    // 播放 / 暫停（Tizen MediaPlayPause / MediaPlay / MediaPause）
    if (kc === 10252 || kc === 415 || kc === 19 || kc === 179 || key === 'MediaPlayPause' || key === 'MediaPlay' || key === 'MediaPause') {
      e.preventDefault();
      var playBtn = document.getElementById('btnPlayerPlayPause');
      if (playBtn) playBtn.click();
      return;
    }
    // 上一首（MediaTrackPrevious / MediaRewind）
    if (kc === 412 || kc === 177 || key === 'MediaTrackPrevious') {
      e.preventDefault();
      var prevBtn = document.getElementById('btnPlayerPrev');
      if (prevBtn) prevBtn.click();
      return;
    }
    // 下一首（MediaTrackNext / MediaFastForward）
    if (kc === 417 || kc === 176 || key === 'MediaTrackNext') {
      e.preventDefault();
      var nextBtn = document.getElementById('btnPlayerNext');
      if (nextBtn) nextBtn.click();
      return;
    }
    // 紅鍵：切換 2D 影院 / 3D 模式
    if (kc === 403 || key === 'ColorF0Red') {
      e.preventDefault();
      userPinnedMode = true;
      setTv2DMode(!window.__hueTv2DActive, false);
      return;
    }
    // 綠鍵：啟動 / 關閉全螢幕背景特效
    if (kc === 404 || key === 'ColorF1Green') {
      e.preventDefault();
      if (window.__hueScreensaver) {
        var st = typeof window.__hueScreensaver.getState === 'function' ? window.__hueScreensaver.getState() : null;
        if (st && st.prismActive) window.__hueScreensaver.activity(false);
        else if (typeof window.__hueScreensaver.startPrism === 'function') window.__hueScreensaver.startPrism();
      }
      return;
    }
    // Back / Return 鍵（Tizen 10009 / WebOS 461）：關閉選單、音量條或退出特效
    if (kc === 10009 || kc === 461 || key === 'BrowserBack') {
      var drawer = document.getElementById('playerTrackListDrawer');
      if (drawer && !drawer.classList.contains('hidden')) {
        e.preventDefault();
        drawer.classList.add('hidden');
        return;
      }
      if (typeof window.__hueDismissVolume === 'function' && window.__hueDismissVolume()) {
        e.preventDefault();
        return;
      }
      if (window.__hueScreensaver) {
        var st2 = typeof window.__hueScreensaver.getState === 'function' ? window.__hueScreensaver.getState() : null;
        if (st2 && st2.prismActive) {
          e.preventDefault();
          window.__hueScreensaver.activity(false);
          return;
        }
      }
    }
    // OK / Enter 鍵：未聚焦在特定按鈕時直接切換播放／暫停
    if ((kc === 13 || key === 'Enter') && (!document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement)) {
      e.preventDefault();
      var pb = document.getElementById('btnPlayerPlayPause');
      if (pb) pb.click();
    }
  });
})();
