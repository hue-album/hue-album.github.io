(function () {
  'use strict';

  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function isReduced() { return !!(reduceMQ && reduceMQ.matches); }
  function isDesktopRich() {
    if (isReduced() || window.__isHueSmartTV || window.__isHueMobileDevice) return false;
    return window.innerWidth >= 768;
  }

  // === 電影級特效樣式：#2 光學溶鏡轉場 + #3 微視差預備 + #4 寬銀幕拉絲光暈 ===
  var fxStyle = document.createElement('style');
  fxStyle.id = 'hueCinemaFxStyles';
  fxStyle.textContent = [
    '#huePrismVisual{will-change:transform,opacity,filter;transform-origin:50% 50%;}',
    '#huePrismVisual.hue-prism-dissolve{animation:huePrismFocusPull .58s cubic-bezier(.22,1,.36,1) both;}',
    '@keyframes huePrismFocusPull{0%{filter:blur(0px) brightness(1);}28%{filter:blur(5px) brightness(1.06);}100%{filter:blur(0px) brightness(1);}}',
    '@media (prefers-reduced-motion:reduce){#huePrismVisual.hue-prism-dissolve{animation:none !important;}}',
    '#hueCinemaDissolve{position:fixed;top:0;right:0;bottom:0;left:0;z-index:44;pointer-events:none;opacity:0;background:radial-gradient(ellipse 85% 75% at 50% 48%,rgba(255,255,255,0.22) 0%,var(--hue-track-accent,rgba(255,255,255,0.12)) 58%,rgba(15,23,42,0.18) 100%);will-change:opacity;}',
    '#hueCinemaDissolve.is-pulsing{animation:hueCinemaDissolvePulse .62s cubic-bezier(.22,1,.36,1) both;}',
    '@keyframes hueCinemaDissolvePulse{0%{opacity:0;}24%{opacity:0.26;}100%{opacity:0;}}',
    '#hueAnamorphicStreak{position:fixed;left:50%;top:50%;width:92vw;max-width:1440px;height:86px;margin-left:-46vw;margin-top:-43px;z-index:43;pointer-events:none;opacity:0;mix-blend-mode:screen;will-change:transform,opacity;}',
    '@media (min-width:1566px){#hueAnamorphicStreak{margin-left:-720px;}}',
    '#hueAnamorphicStreak .hue-ana-halo{position:absolute;left:0;right:0;top:50%;height:34px;margin-top:-17px;border-radius:9999px;background:radial-gradient(ellipse 50% 50% at 50% 50%,var(--hue-track-accent,#e40012) 0%,rgba(255,255,255,0) 76%);opacity:0.52;filter:blur(10px);}',
    '#hueAnamorphicStreak .hue-ana-core{position:absolute;left:6%;right:6%;top:50%;height:2px;margin-top:-1px;border-radius:9999px;background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.45) 28%,rgba(255,255,255,0.92) 50%,rgba(255,255,255,0.45) 72%,rgba(255,255,255,0) 100%);box-shadow:0 0 12px 1px var(--hue-track-accent,#e40012);}',
    '@media (prefers-reduced-motion:reduce){#hueAnamorphicStreak{display:none !important;}}'
  ].join('');
  document.head.appendChild(fxStyle);

  // 建立光學溶鏡層與寬銀幕拉絲光暈層
  var dissolveEl = document.createElement('div');
  dissolveEl.id = 'hueCinemaDissolve';
  dissolveEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dissolveEl);

  var streakEl = document.createElement('div');
  streakEl.id = 'hueAnamorphicStreak';
  streakEl.setAttribute('aria-hidden', 'true');
  var haloEl = document.createElement('div');
  haloEl.className = 'hue-ana-halo';
  var coreEl = document.createElement('div');
  coreEl.className = 'hue-ana-core';
  streakEl.appendChild(haloEl);
  streakEl.appendChild(coreEl);
  document.body.appendChild(streakEl);

  // === #5 Hi-Fi 音訊「快起慢收」阻尼引擎（Fast Attack / Silky Exponential Release） ===
  var envBass = 0;
  var slowBass = 0;
  var lastEnvMs = 0;
  var silentSinceMs = 0;

  // === #4 電影寬銀幕拉絲光暈狀態 ===
  var streakAmp = 0;
  var streakTargetY = 0;
  var lastStreakTriggerMs = 0;
  var dramaticTracks = { '03': true, '05': true, '06': true, '09': true };

  function smoothBass(rawBass, trackNum) {
    var now = performance.now();
    var dt = lastEnvMs ? Math.max(0.004, Math.min(0.1, (now - lastEnvMs) / 1000)) : 0.016;
    lastEnvMs = now;

    var audio = window.audioPlayer;
    var playing = !!(audio && !audio.paused && !audio.ended);
    var raw = playing ? Math.max(0, Math.min(1, Number(rawBass) || 0)) : 0;

    if (raw < 0.008) {
      if (!silentSinceMs) silentSinceMs = now;
    } else {
      silentSinceMs = 0;
    }

    // 靜音或暫停超過 0.25s 時平滑歸零，保持 05/09 靜止時的乾淨收斂
    var releaseTau = (!playing || (silentSinceMs && now - silentSinceMs > 250)) ? 0.14 : 0.34;
    var attackTau = 0.032;
    var tau = raw > envBass ? attackTau : releaseTau;
    var alpha = 1 - Math.exp(-dt / tau);
    envBass += (raw - envBass) * alpha;
    if (envBass < 0.001 && raw === 0) envBass = 0;

    // 慢速基準線，用於抓出真正的鼓點／高潮瞬態
    var slowAlpha = 1 - Math.exp(-dt / 0.48);
    slowBass += (raw - slowBass) * slowAlpha;
    var transient = Math.max(0, raw - slowBass);

    // 觸發 #4 寬銀幕拉絲光暈（克制、有冷卻時間、只在重拍高潮輕掃）
    if (playing && !isReduced() && document.body.classList.contains('hue-prism-active')) {
      var isDramatic = !!(trackNum && dramaticTracks[trackNum]);
      var thresh = isDramatic ? 0.14 : 0.21;
      var minRaw = isDramatic ? 0.42 : 0.56;
      var cooldown = isDramatic ? 1650 : 2400;
      if (transient > thresh && raw > minRaw && (now - lastStreakTriggerMs) > cooldown) {
        lastStreakTriggerMs = now;
        streakAmp = Math.min(1, 0.55 + transient * 1.45);
        streakTargetY = (Math.random() - 0.5) * 14;
      }
    }

    return envBass;
  }

  // === #2 切歌「光學溶鏡轉場」 ===
  var lastTrackNum = (window.__hueCurrentTrack && window.__hueCurrentTrack.num) || '';
  var dissolveTimer = null;

  function triggerDissolve(trackNum) {
    if (!document.body.classList.contains('hue-prism-active')) return;
    if (!trackNum || trackNum === lastTrackNum) return;

    // 切歌時重置阻尼峰值與光暈，避免上一首殘影帶入下一首
    envBass *= 0.25;
    slowBass *= 0.25;
    streakAmp = 0;

    dissolveEl.classList.remove('is-pulsing');
    var prism = document.getElementById('huePrismVisual');
    if (prism) prism.classList.remove('hue-prism-dissolve');
    void dissolveEl.offsetWidth;
    dissolveEl.classList.add('is-pulsing');
    if (prism && !isReduced()) prism.classList.add('hue-prism-dissolve');

    if (dissolveTimer) clearTimeout(dissolveTimer);
    dissolveTimer = setTimeout(function () {
      dissolveEl.classList.remove('is-pulsing');
      if (prism) prism.classList.remove('hue-prism-dissolve');
      dissolveTimer = null;
    }, 660);
  }

  document.addEventListener('hue:trackchange', function (e) {
    var tr = (e && e.detail) || window.__hueCurrentTrack;
    var num = tr && tr.num;
    if (num && num !== lastTrackNum) {
      triggerDissolve(num);
      lastTrackNum = num;
    }
  });

  // === #3 克制級「立體微視差」（Micro-Parallax Depth） ===
  var targetPx = 0;
  var targetPy = 0;
  var curPx = 0;
  var curPy = 0;
  var lastRafMs = 0;
  var parallaxActive = false;

  window.addEventListener('pointermove', function (e) {
    if (!isDesktopRich() || e.pointerType === 'touch') return;
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    targetPx = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
    targetPy = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
  }, { passive: true });

  window.addEventListener('blur', function () { targetPx = 0; targetPy = 0; });
  document.addEventListener('mouseleave', function () { targetPx = 0; targetPy = 0; });

  function tickVisualLoop(nowMs) {
    var dt = lastRafMs ? Math.max(0.004, Math.min(0.1, (nowMs - lastRafMs) / 1000)) : 0.016;
    lastRafMs = nowMs;

    var prismOn = document.body.classList.contains('hue-prism-active');
    var allowParallax = prismOn && isDesktopRich();
    var tx = allowParallax ? targetPx : 0;
    var ty = allowParallax ? targetPy : 0;

    // 電影三軸穩定器級阻尼
    var k = 1 - Math.exp(-dt * 4.2);
    curPx += (tx - curPx) * k;
    curPy += (ty - curPy) * k;
    if (Math.abs(curPx) < 0.0005 && tx === 0) curPx = 0;
    if (Math.abs(curPy) < 0.0005 && ty === 0) curPy = 0;

    // 套用 2D 背景（01/02）微視差
    var prism = document.getElementById('huePrismVisual');
    if (prism) {
      if (allowParallax || Math.abs(curPx) > 0.001 || Math.abs(curPy) > 0.001) {
        parallaxActive = true;
        var dx = (-curPx * 11).toFixed(2);
        var dy = (-curPy * 7).toFixed(2);
        prism.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(1.028)';
      } else if (parallaxActive) {
        parallaxActive = false;
        prism.style.transform = '';
      }
    }

    // 更新 #4 寬銀幕拉絲光暈（純 GPU transform + opacity）
    if (streakAmp > 0.002 && prismOn && !isReduced()) {
      var decay = Math.exp(-dt / 0.36);
      streakAmp *= decay;
      if (streakAmp < 0.003) streakAmp = 0;
      var sx = (0.72 + streakAmp * 0.42).toFixed(3);
      var sy = (0.65 + streakAmp * 0.55).toFixed(3);
      var shiftX = (-curPx * 22).toFixed(1);
      var shiftY = (streakTargetY - curPy * 10).toFixed(1);
      streakEl.style.opacity = (streakAmp * 0.68).toFixed(3);
      streakEl.style.transform = 'translate3d(' + shiftX + 'px,' + shiftY + 'px,0) scale(' + sx + ',' + sy + ')';
    } else if (streakEl.style.opacity !== '0') {
      streakAmp = 0;
      streakEl.style.opacity = '0';
    }

    requestAnimationFrame(tickVisualLoop);
  }
  requestAnimationFrame(tickVisualLoop);

  // 供 3D 背景派發器（03~09）每幀呼叫：在不露白邊的安全餘裕內施加立體前景/背景視差
  function apply3DParallax(scene, camera) {
    if (!scene || !camera || !isDesktopRich()) return;
    if (Math.abs(curPx) < 0.0005 && Math.abs(curPy) < 0.0005) return;
    var m = camera.matrixWorld && camera.matrixWorld.elements;
    if (!m || m.length < 16) return;
    var rx = m[0], ry = m[1], rz = m[2];
    var ux = m[4], uy = m[5], uz = m[6];
    var fovRad = (camera.fov || 45) * Math.PI / 180;
    var tanHalf = Math.tan(fovRad * 0.5) / (camera.zoom || 1);
    var aspect = camera.aspect || 1.6;
    var children = scene.children || [];
    for (var i = 0; i < children.length; i++) {
      var obj = children[i];
      if (!obj || !obj.visible) continue;
      if (obj.renderOrder !== -2 && obj.renderOrder !== -1) continue;
      var dx = obj.position.x - camera.position.x;
      var dy = obj.position.y - camera.position.y;
      var dz = obj.position.z - camera.position.z;
      var depth = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (depth < 5) continue;
      var halfH = tanHalf * depth;
      var halfW = halfH * aspect;
      // renderOrder -2 背景牆上限 1.25%（小於 03 majesty 的 2% 餘裕，絕不露白邊）；-1 前景火花稍大以形成多層景深
      var mult = obj.renderOrder === -1 ? 0.018 : 0.0125;
      var ox = -curPx * halfW * mult;
      var oy = curPy * halfH * (mult * 0.8);
      obj.position.x += rx * ox + ux * oy;
      obj.position.y += ry * ox + uy * oy;
      obj.position.z += rz * ox + uz * oy;
    }
  }

  window.__hueCinemaFX = {
    smoothBass: smoothBass,
    triggerDissolve: triggerDissolve,
    apply3DParallax: apply3DParallax,
    triggerStreak: function (amp) {
      if (isReduced()) return;
      streakAmp = Math.max(0.2, Math.min(1, Number(amp) || 0.75));
      streakTargetY = (Math.random() - 0.5) * 14;
    },
    getState: function () {
      return {
        envBass: envBass,
        slowBass: slowBass,
        parallax: { x: curPx, y: curPy },
        streakAmp: streakAmp,
        lastTrackNum: lastTrackNum
      };
    }
  };
})();
