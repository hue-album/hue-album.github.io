/* One visible guide, bounded repeat visits, no animation loop or polling timer. */
(() => {
  'use strict';
  const body = document.body, KEY = 'hue_guides_v2', LIMIT = 3, MS = 8000;
  const rgb = document.getElementById('btnTopShelfToggle');
  const tilt = document.getElementById('mobileCoverTiltHint');
  const align = document.getElementById('rgbLightboxHint');
  const drawer = document.getElementById('playerTrackListDrawer');
  const els = {rgb, tilt, align}, classes = {rgb:'rgb-discover-visible',tilt:'is-visible',align:'is-visible'};
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
  const records = {};
  ['rgb','tilt'].forEach(k => {
    const r = saved[k] || {};
    records[k] = {done:r.done === true, shown:Math.max(0,Math.min(LIMIT,Number(r.shown)||0))};
  });
  const offered = {rgb:false,tilt:false,align:false};
  let active = null, pickTimer = null, unlockAt = null, quietUntil = 0;
  const heldPointers = new Set();
  function persist() { try { localStorage.setItem(KEY,JSON.stringify(records)); } catch (_) {} }
  function count() {
    if (!active || active.counted || !records[active.name] || performance.now()-active.start < 1000) return;
    active.counted = true; records[active.name].shown++; persist();
  }
  function stop() {
    if (!active) return;
    count(); clearTimeout(active.end); clearTimeout(active.count);
    els[active.name].classList.remove(classes[active.name]); active = null;
  }
  function plan(ms=0) {
    if (pickTimer !== null) return;
    pickTimer = setTimeout(() => { pickTimer=null; refresh(); },ms);
  }
  function start(name) {
    if (!els[name]) return;
    offered[name] = true;
    active = {name,start:performance.now(),counted:false};
    if (name === 'tilt') window.__coverTiltHintShownAt = active.start;
    els[name].classList.add(classes[name]);
    active.count = setTimeout(count,1000);
    active.end = setTimeout(() => { stop(); plan(400); },MS);
  }
  function complete(name) {
    if (!records[name] || records[name].done) return;
    records[name].done = true; persist();
    if (active && active.name === name) stop();
    plan(400);
  }
  function isHome() {
    return document.hasFocus() && !document.hidden && !body.classList.contains('gate-locked') &&
      !body.classList.contains('music-mode') && !body.classList.contains('rgb-lightbox-open') &&
      !body.classList.contains('top-bar-open') && !body.classList.contains('bottom-bar-open') &&
      !body.classList.contains('hue-idle-ui') && !window.__petStandaloneActive &&
      (!drawer || drawer.classList.contains('hidden'));
  }
  function front() {
    const v = window.hueViewer, s = v && v.state, c = v && v.camSpherical;
    return innerWidth < 768 && s && c && Math.cos(c.theta) > .15 && c.phi > .45 && c.phi < 2.65 &&
      (s.knolling||0)<35 && (s.cdShowcase||0)<35 && (s.opticStage||0)<35;
  }
  let wasLightbox = false, lastA11y = '';
  function syncA11y() {
    const signature = body.className + '|' + (drawer ? drawer.className : '');
    if (signature === lastA11y) return;
    lastA11y = signature;
    [['btnTopShelfToggle','rgbLightboxBar','top-bar-open'],['btnBottomShelfToggle','playBottomControls','bottom-bar-open']].forEach(([id,target,state]) => {
      const e = document.getElementById(id);
      if (e) { e.setAttribute('aria-controls',target); e.setAttribute('aria-expanded',String(body.classList.contains(state))); }
    });
    const t = document.getElementById('btnPlayerToggleTracks');
    if (t && drawer) { t.setAttribute('aria-controls',drawer.id); t.setAttribute('aria-expanded',String(!drawer.classList.contains('hidden'))); }
    const overlay = document.getElementById('rgbLightboxOverlay');
    const lightbox = body.classList.contains('rgb-lightbox-open');
    if (overlay) {
      overlay.setAttribute('aria-hidden',String(!lightbox));
      overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','RGB 純色背光，按 Escape 返回');
      if (lightbox && !wasLightbox) overlay.querySelector('button').focus({preventScroll:true});
      if (!lightbox && wasLightbox) rgb.focus({preventScroll:true});
    }
    wasLightbox = lightbox;
  }
  function refresh() {
    syncA11y();
    if (body.classList.contains('top-bar-open')) complete('rgb');
    if (window.__hueGyroHasTilted) complete('tilt');
    const unlocked = !body.classList.contains('gate-locked');
    if (unlocked && unlockAt === null) unlockAt = performance.now();
    const lightbox = unlocked && document.hasFocus() && !document.hidden && body.classList.contains('rgb-lightbox-open');
    // Start tilt only on the cover; automatic rotation must not shorten its eight seconds.
    if (active && (active.name === 'align' ? !lightbox : !isHome())) stop();
    if (active) return;
    if (lightbox) { if (!offered.align) start('align'); return; }
    if (!isHome() || heldPointers.size || unlockAt === null) return;
    const delay = Math.max(unlockAt+2000,quietUntil)-performance.now();
    if (delay > 0) { plan(delay); return; }
    if (!offered.rgb && !records.rgb.done && records.rgb.shown < LIMIT) { start('rgb'); return; }
    if (!offered.tilt && !records.tilt.done && records.tilt.shown < LIMIT && front()) start('tilt');
  }
  function activity(e) {
    if (e.type === 'keydown' && ['Shift','Control','Alt','Meta'].includes(e.key)) return;
    quietUntil = performance.now()+1200;
    // Keep the tilt button hit-testable through pointer/key release; the click
    // dismisses it after the browser has chosen the action target.
    const tiltAction = active && active.name==='tilt' && e.type!=='click' && e.target.closest && e.target.closest('#mobileCoverTiltHint');
    if (active && active.name !== 'align' && !tiltAction) stop();
    plan(1200);
  }
  window.__hueGuides = {refresh,complete,getState:() => ({active:active&&active.name,startedAt:active&&active.start,records:JSON.parse(JSON.stringify(records)),offered:{...offered},storageKey:KEY,durationMs:MS})};
  let lastCheck = 0;
  window.__updateCoverTiltHintVisibility = force => {
    if (innerWidth >= 768) return;
    const now = performance.now();
    if (!force && now-lastCheck < 220) return;
    lastCheck = now; refresh();
  };
  new MutationObserver(refresh).observe(body,{attributes:true,attributeFilter:['class']});
  if (drawer) new MutationObserver(syncA11y).observe(drawer,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',() => { if(document.hidden) heldPointers.clear(); refresh(); });
  addEventListener('resize',refresh);
  addEventListener('pointerdown',e => { heldPointers.add(e.pointerId); activity(e); },{capture:true,passive:true});
  ['pointerup','pointercancel'].forEach(type => addEventListener(type,e => { heldPointers.delete(e.pointerId); activity(e); },{capture:true,passive:true}));
  addEventListener('blur',() => { heldPointers.clear(); refresh(); });
  addEventListener('focus',refresh);
  addEventListener('wheel',activity,{capture:true,passive:true});
  addEventListener('click',activity,{capture:true,passive:true});
  addEventListener('keydown',activity,{capture:true,passive:true});
  addEventListener('keydown',e => {
    if (e.key !== 'Tab' || !body.classList.contains('rgb-lightbox-open')) return;
    const buttons = [...document.querySelectorAll('#rgbLightboxOverlay button')];
    const i = buttons.indexOf(document.activeElement);
    e.preventDefault(); buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
  },true);
  refresh();
})();

(() => {
  'use strict';
  const progress = document.getElementById('playerTimeTotal').parentElement;
  const control = document.createElement('div');
  control.id = 'hueVolumeControl';
  control.className = 'hue-progress-side is-right';
  control.innerHTML = `
    <div class="hue-progress-glass hue-volume-glass" aria-hidden="true"><div class="hue-volume-fill"></div></div>
    <button type="button" id="btnPlayerVolume" class="hue-progress-button" aria-label="音量" aria-expanded="false" aria-controls="hueVolumePanel">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/><path data-sound d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-mute d="m16 10 4 4m0-4-4 4" hidden/>
      </svg>
    </button>
    <div id="hueVolumePanel" hidden>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="70" aria-label="音量" aria-orientation="vertical" aria-valuetext="70%">
    </div>`;
  progress.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {--volume-height:136px;--volume-target:44px;
      --volume-slider-height:var(--volume-height);--volume-level:0.7;--volume-color:#e40012}
    @supports (height:clamp(1px,2vh,3px)) {
      #hueVolumeControl {--volume-height:clamp(112px,24vh,164px)}
    }
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    .hue-volume-glass {transition:height .28s cubic-bezier(.22,1,.36,1);overflow:hidden}
    #hueVolumeControl.is-open .hue-volume-glass {height:var(--volume-height)}
    #hueVolumePanel {position:absolute;right:-4px;bottom:0;width:var(--volume-target);height:var(--volume-slider-height);
      z-index:2;cursor:ns-resize;touch-action:none;
      animation:hueVolumeHitArea .28s cubic-bezier(.22,1,.36,1) both}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    .hue-volume-fill {position:absolute;top:auto;right:0;bottom:0;left:0;height:calc(100% * var(--volume-level));
      color:var(--volume-color);background:linear-gradient(180deg,rgba(255,255,255,0.34),transparent 58%),currentColor;
      box-shadow:inset 0 1px 0 rgba(255,255,255,0.85);
      opacity:0;transition:height .08s ease-out,color .35s ease,opacity .16s ease}
    #hueVolumeControl.is-open:not([data-empty]) .hue-volume-fill {opacity:.42}
    #playerVolumeSlider {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);
      width:var(--volume-slider-height);height:var(--volume-target);margin:0;opacity:0;pointer-events:none;direction:ltr}
    #hueVolumeControl:focus-within .hue-volume-glass {outline:2px solid #64748b;outline-offset:2px}
    @keyframes hueVolumeHitArea {from {clip-path:inset(100% 0 0)} to {clip-path:inset(0)}}
    @media (prefers-reduced-motion:reduce) {
      #hueVolumePanel {animation:none}
      .hue-volume-glass,.hue-volume-fill {transition:none}
    }
  `;
  document.head.appendChild(style);
  const button = control.querySelector('button');
  const panel = control.querySelector('#hueVolumePanel');
  const slider = panel.querySelector('input');
  const soundIcon = button.querySelector('[data-sound]');
  const muteIcon = button.querySelector('[data-mute]');
  let lastAudiblePercent = Number(slider.value);
  let autoCloseTimer = null;
  const AUTO_CLOSE_MS = 5000;
  function clearAutoClose() {
    if (autoCloseTimer) {
      clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
    }
  }
  function armAutoClose() {
    clearAutoClose();
    if (!panel.hidden) {
      autoCloseTimer = setTimeout(() => {
        autoCloseTimer = null;
        if (!panel.hidden) setOpen(false);
      }, AUTO_CLOSE_MS);
    }
  }
  function syncColor(track) {
    control.style.setProperty('--volume-color', (track && track.color) || '#e40012');
  }
  syncColor(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', e => syncColor(e.detail));
  function setOpen(open) {
    panel.hidden = !open;
    control.classList.toggle('is-open', !!open);
    button.setAttribute('aria-expanded', String(open));
    syncButtonLabel();
    if (open) armAutoClose();
    else clearAutoClose();
  }
  function syncButtonLabel() {
    button.setAttribute('aria-label', panel.hidden ? '音量' : slider.value === '0' ? '恢復音量' : '靜音');
  }
  function applyVolume() {
    const percent = Number(slider.value);
    const level = percent / 100;
    if (percent > 0) lastAudiblePercent = percent;
    if (typeof window.__hueSetVolume === 'function') window.__hueSetVolume(level);
    slider.setAttribute('aria-valuetext', `${percent}%`);
    control.style.setProperty('--volume-level', level);
    control.toggleAttribute('data-empty', level === 0);
    soundIcon.toggleAttribute('hidden', level === 0);
    muteIcon.toggleAttribute('hidden', level !== 0);
    syncButtonLabel();
  }
  // 預設音量設為 70%
  applyVolume();
  const glass = control.querySelector('.hue-volume-glass');
  function setVolumeFromClientY(clientY) {
    const rect = (glass && glass.getBoundingClientRect().height > 40 ? glass : panel).getBoundingClientRect();
    if (!rect || rect.height <= 0) return;
    const ratio = Math.max(0, Math.min(1, (rect.bottom - clientY) / rect.height));
    const percent = Math.round(ratio * 100);
    if (Number(slider.value) !== percent) {
      slider.value = String(percent);
      applyVolume();
    }
    armAutoClose();
  }
  let dragPointerId = null;
  let dragStartY = 0;
  let dragMoved = false;
  let startedOnButton = false;
  panel.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    e.preventDefault();
    dragPointerId = e.pointerId;
    dragStartY = e.clientY;
    dragMoved = false;
    const btnRect = button.getBoundingClientRect();
    startedOnButton = (e.clientY >= btnRect.top && e.clientY <= btnRect.bottom);
    try { panel.setPointerCapture(e.pointerId); } catch (err) {}
    if (!startedOnButton) {
      setVolumeFromClientY(e.clientY);
    }
    armAutoClose();
  });
  panel.addEventListener('pointermove', e => {
    if (dragPointerId !== e.pointerId) return;
    if (!dragMoved && Math.abs(e.clientY - dragStartY) >= 4) dragMoved = true;
    if (dragMoved || !startedOnButton) {
      setVolumeFromClientY(e.clientY);
    }
  });
  function endDrag(e) {
    if (dragPointerId !== e.pointerId) return;
    dragPointerId = null;
    try { panel.releasePointerCapture(e.pointerId); } catch (err) {}
    if (startedOnButton && !dragMoved) {
      slider.value = slider.value === '0' ? String(lastAudiblePercent) : '0';
      applyVolume();
    }
    armAutoClose();
  }
  panel.addEventListener('pointerup', endDrag);
  panel.addEventListener('pointercancel', endDrag);
  button.addEventListener('click', () => {
    if (panel.hidden) {
      setOpen(true);
      if (typeof window.__setMusicViewShelfOpen === 'function') window.__setMusicViewShelfOpen(false);
      slider.focus({preventScroll:true});
    } else {
      slider.value = slider.value === '0' ? String(lastAudiblePercent) : '0';
      applyVolume();
      armAutoClose();
    }
  });
  slider.addEventListener('input', () => {
    applyVolume();
    armAutoClose();
  });
  ['pointerdown', 'change', 'keydown', 'wheel'].forEach(ev => {
    control.addEventListener(ev, () => {
      if (!panel.hidden) armAutoClose();
    }, {passive: true});
  });
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !control.contains(e.target)) setOpen(false);
  });
  window.__hueDismissVolume = () => {
    if (panel.hidden) return false;
    setOpen(false);
    button.focus({preventScroll:true});
    return true;
  };

  // 電腦鍵盤快捷鍵：左右方向鍵切換上一首／下一首，上下方向鍵調整音量（每步 5%）
  window.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = document.body;
    if (b.classList.contains('gate-locked') || b.classList.contains('rgb-lightbox-open')) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (tag === 'INPUT' && e.target !== slider && e.target.id !== 'rgbPassInput') return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevBtn = document.getElementById('btnPlayerPrev');
      if (prevBtn) prevBtn.click();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextBtn = document.getElementById('btnPlayerNext');
      if (nextBtn) nextBtn.click();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const delta = e.key === 'ArrowUp' ? 5 : -5;
      const next = Math.max(0, Math.min(100, Number(slider.value) + delta));
      slider.value = String(next);
      applyVolume();
      if (panel.hidden) {
        setOpen(true);
        if (typeof window.__setMusicViewShelfOpen === 'function') window.__setMusicViewShelfOpen(false);
      } else {
        armAutoClose();
      }
    } else if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      if (window.__hueScreensaver && typeof window.__hueScreensaver.startPrism === 'function') window.__hueScreensaver.startPrism();
    } else if ((e.code === 'Space' || e.key === ' ') && !b.classList.contains('music-mode')) {
      const creditsOv = document.getElementById('hueCreditsOverlay');
      if (creditsOv && creditsOv.classList.contains('is-open')) return;
      if (tag === 'BUTTON' || tag === 'A') return;
      const playBtn = document.getElementById('btnPlayerPlayPause');
      if (playBtn) {
        e.preventDefault();
        playBtn.click();
      }
    }
  });
})();

(function () {
  'use strict';

  // === 精品級視覺微細節：美術館霧面玻璃曲目銘牌 + Hi-Fi 進度條主題微光 + 等寬數字 + 歌詞景深 ===
  var wmStyle = document.createElement('style');
  wmStyle.id = 'huePrismWatermarkStyles';
  wmStyle.textContent = [
    ':root{--hue-track-accent:#e40012;}',
    '#playerTimeCurrent,#playerTimeTotal{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;}',
    '#playerProgressFill{position:relative;transition:background-color .45s ease;}',
    '.spotify-progress-wrap .spotify-progress-track{overflow:visible;}',
    '.spotify-progress-track #playerProgressSlider{top:50%!important;right:auto!important;bottom:auto!important;left:0!important;height:28px!important;transform:translateY(-50%);touch-action:none;}',
    '#playerProgressFill::after{content:"";position:absolute;right:-3px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:var(--hue-track-accent,#0f172a);box-shadow:0 0 8px var(--hue-track-accent,#0f172a),0 0 2px rgba(255,255,255,0.9);opacity:0.78;transition:background-color .45s ease,box-shadow .45s ease,transform .22s ease,opacity .22s ease;}',
    '.spotify-progress-track:hover #playerProgressFill::after{transform:scale(1.35);opacity:1;}',
    '.ig-lyric-line{transition:opacity .42s cubic-bezier(.22,1,.36,1),transform .42s cubic-bezier(.22,1,.36,1),color .35s ease !important;opacity:0.42;}',
    '.ig-lyric-line.active{opacity:1 !important;text-shadow:0 1px 14px rgba(15,23,42,0.07);}',
    '#huePrismTrackWatermark{position:fixed;left:32px;bottom:32px;z-index:85;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .55s cubic-bezier(.22,1,.36,1),transform .55s cubic-bezier(.22,1,.36,1);font-family:sans-serif;display:inline-flex;align-items:center;padding:8px 16px 8px 13px;border-radius:9999px;background:rgba(255,255,255,0.78);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);border:1px solid rgba(15,23,42,0.08);box-shadow:0 8px 24px -6px rgba(15,23,42,0.12),inset 0 1px 0 rgba(255,255,255,0.85);color:#0f172a;font-size:12.5px;font-weight:500;letter-spacing:0.12em;white-space:nowrap;}',
    '#huePrismTrackWatermark .hue-wm-dot{width:6px;height:6px;border-radius:50%;margin-right:9px;background:var(--hue-track-accent,#e40012);box-shadow:0 0 8px var(--hue-track-accent,#e40012);flex-shrink:0;transition:background-color .45s ease,box-shadow .45s ease;}',
    '#huePrismTrackWatermark.is-visible{opacity:1;transform:translateY(0);}',
    '@media (max-width:767px){#huePrismTrackWatermark{display:none !important;}}',
    'body.is-smart-tv #huePrismTrackWatermark{left:44px;bottom:146px;font-size:17px;padding:10px 22px 10px 18px;}'
  ].join('');
  document.head.appendChild(wmStyle);

  var progressSlider = document.getElementById('playerProgressSlider');
  if (progressSlider && window.PointerEvent) {
    var seekPointer = null;

    function seekAtPointer(event) {
      var rail = progressSlider.parentElement.getBoundingClientRect();
      if (!rail.width) return;
      var ratio = Math.max(0, Math.min(1, (event.clientX - rail.left) / rail.width));
      var value = String(Math.round(ratio * Number(progressSlider.max)));
      if (progressSlider.value === value) return;
      progressSlider.value = value;
      progressSlider.dispatchEvent(new Event('input', { bubbles: true }));
    }

    progressSlider.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 || seekPointer !== null) return;
      event.preventDefault();
      seekPointer = event.pointerId;
      progressSlider.focus({ preventScroll: true });
      progressSlider.setPointerCapture(event.pointerId);
      seekAtPointer(event);
    });
    progressSlider.addEventListener('pointermove', function (event) {
      if (event.pointerId === seekPointer) seekAtPointer(event);
    });
    progressSlider.addEventListener('pointerup', function (event) {
      if (event.pointerId !== seekPointer) return;
      seekPointer = null;
      seekAtPointer(event);
    });
    function clearSeekPointer(event) {
      if (event.pointerId === seekPointer) seekPointer = null;
    }
    progressSlider.addEventListener('pointercancel', clearSeekPointer);
    progressSlider.addEventListener('lostpointercapture', clearSeekPointer);
  }

  var wmEl = document.createElement('div');
  wmEl.id = 'huePrismTrackWatermark';
  wmEl.setAttribute('aria-hidden', 'true');
  var wmDot = document.createElement('span');
  wmDot.className = 'hue-wm-dot';
  var wmLabel = document.createElement('span');
  wmEl.appendChild(wmDot);
  wmEl.appendChild(wmLabel);
  document.body.appendChild(wmEl);

  function syncTrackAccent(track) {
    if (track && track.color) {
      document.documentElement.style.setProperty('--hue-track-accent', track.color);
    }
  }
  syncTrackAccent(window.__hueCurrentTrack);

  var wmTimer = null;
  function showTrackWatermark(track) {
    syncTrackAccent(track);
    if (window.__isHueMobileDevice || window.innerWidth < 768) return;
    if (!track || !document.body.classList.contains('hue-prism-active')) return;
    var num = track.num || '';
    var zh = track.zh || track.title || '';
    var en = track.en || track.sub || '';
    wmLabel.textContent = (num ? num + ' ' : '') + zh + (en ? ' · ' + en : '');
    wmEl.classList.add('is-visible');
    if (wmTimer) clearTimeout(wmTimer);
    wmTimer = setTimeout(function () {
      wmEl.classList.remove('is-visible');
      wmTimer = null;
    }, 3000);
  }

  document.addEventListener('hue:trackchange', function (e) {
    var tr = e.detail || window.__hueCurrentTrack;
    syncTrackAccent(tr);
    showTrackWatermark(tr);
  });

  var lastPrismState = false;
  if (typeof MutationObserver === 'function' && document.body) {
    new MutationObserver(function () {
      var active = document.body.classList.contains('hue-prism-active');
      if (active && !lastPrismState) {
        showTrackWatermark(window.__hueCurrentTrack);
      } else if (!active && lastPrismState) {
        wmEl.classList.remove('is-visible');
      }
      lastPrismState = active;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  // === 智慧電視專屬：純大字同步歌詞 ＋ 全螢幕背景動態（完全停用 3D 專輯） ===
  var isSmartTV = !!window.__isHueSmartTV
    || /[?&#]tv\b/i.test(location.search + location.hash)
    || /SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple/i.test(navigator.userAgent)
    || typeof window.tizen !== 'undefined'
    || typeof window.webapis !== 'undefined';
  if (!isSmartTV) return;

  window.__isHueSmartTV = true;
  if (document.body) document.body.classList.add('is-smart-tv');

  // 註冊三星 Tizen 遙控器媒體鍵
  try {
    if (window.tizen && window.tizen.tvinputdevice && typeof window.tizen.tvinputdevice.registerKeyBatch === 'function') {
      window.tizen.tvinputdevice.registerKeyBatch([
        'MediaPlayPause', 'MediaPlay', 'MediaPause',
        'MediaTrackPrevious', 'MediaTrackNext', 'MediaRewind', 'MediaFastForward'
      ]);
    }
  } catch (e) {}

  // 電視純歌詞＋背景動態樣式（Chromium 63 全相容，居中大字易讀）
  var tvStyle = document.createElement('style');
  tvStyle.id = 'hueTvLyricsOnlyStyles';
  tvStyle.textContent = [
    'body.is-smart-tv #musicModeLyricsFloat{position:fixed !important;top:36px !important;left:0 !important;right:0 !important;bottom:148px !important;width:100% !important;max-width:none !important;height:auto !important;display:flex !important;flex-direction:column !important;align-items:center !important;z-index:48 !important;pointer-events:none !important;opacity:1 !important;visibility:visible !important;}',
    'body.is-smart-tv #musicModeLyricsFloat > div.relative.z-10{position:fixed !important;top:26px !important;left:36px !important;transform:scale(1.35);transform-origin:top left;pointer-events:auto !important;z-index:65 !important;}',
    'body.is-smart-tv #playerLyricsScroll{display:block !important;width:76vw !important;max-width:1100px !important;height:100% !important;margin:76px auto 0 auto !important;padding:22vh 24px 30vh 24px !important;text-align:center !important;pointer-events:none !important;overflow-y:auto !important;mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);}',
    'body.is-smart-tv #playerLyricsScroll p,body.is-smart-tv #playerLyricsScroll .lyric-line{font-size:26px !important;line-height:1.65 !important;text-align:center !important;margin:14px 0 !important;color:rgba(15,23,42,0.58) !important;text-shadow:0 2px 14px rgba(255,255,255,0.92),0 0 24px rgba(255,255,255,0.75) !important;transition:transform .3s ease,color .3s ease,opacity .3s ease;}',
    'body.is-smart-tv #playerLyricsScroll .lyric-line.active,body.is-smart-tv #playerLyricsScroll p.active,body.is-smart-tv #playerLyricsScroll [data-active="true"]{font-size:38px !important;font-weight:700 !important;color:#0f172a !important;opacity:1 !important;transform:scale(1.04) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll p,body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line{color:rgba(248,250,252,0.62) !important;text-shadow:0 2px 18px rgba(0,0,0,0.9),0 0 26px rgba(0,0,0,0.7) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll p.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll [data-active="true"]{color:#ffffff !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat{opacity:1 !important;pointer-events:none !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat > div.relative.z-10{opacity:0 !important;}'
  ].join('');
  document.head.appendChild(tvStyle);

  // 依曲目背景深淺自動切換歌詞字色（03/05/07/08/09 為深色背景）
  var darkTracks = { '03': true, '05': true, '07': true, '08': true, '09': true };
  function syncTvTheme(track) {
    var num = track && track.num;
    document.body.classList.toggle('tv-dark-bg', !!(num && darkTracks[num]));
  }
  syncTvTheme(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', function (e) {
    syncTvTheme(e.detail || window.__hueCurrentTrack);
    // 切歌後若背景特效未啟動，自動維持背景動態
    if (window.__hueScreensaver && typeof window.__hueScreensaver.startPrism === 'function') {
      setTimeout(function () {
        if (!document.body.classList.contains('hue-prism-active')) {
          window.__hueScreensaver.startPrism();
        }
      }, 150);
    }
  });

  // 解鎖後自動進入「純歌詞＋全螢幕背景動態」模式
  var bootTimer = setInterval(function () {
    if (!document.body.classList.contains('gate-locked') && window.__hueScreensaver) {
      clearInterval(bootTimer);
      document.body.classList.add('music-mode');
      syncTvTheme(window.__hueCurrentTrack);
      setTimeout(function () {
        if (typeof window.__hueScreensaver.startPrism === 'function') {
          window.__hueScreensaver.startPrism();
        }
      }, 450);
    }
  }, 300);

  // 三星電視遙控器原生按鍵支援
  window.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('gate-locked')) return;
    var kc = e.keyCode || e.which || 0;
    var key = e.key || '';

    if (kc === 10252 || kc === 415 || kc === 19 || kc === 179 || key === 'MediaPlayPause' || key === 'MediaPlay' || key === 'MediaPause') {
      e.preventDefault();
      var playBtn = document.getElementById('btnPlayerPlayPause');
      if (playBtn) playBtn.click();
      return;
    }
    if (kc === 412 || kc === 177 || key === 'MediaTrackPrevious') {
      e.preventDefault();
      var prevBtn = document.getElementById('btnPlayerPrev');
      if (prevBtn) prevBtn.click();
      return;
    }
    if (kc === 417 || kc === 176 || key === 'MediaTrackNext') {
      e.preventDefault();
      var nextBtn = document.getElementById('btnPlayerNext');
      if (nextBtn) nextBtn.click();
      return;
    }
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
    }
    if ((kc === 13 || key === 'Enter') && (!document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement)) {
      e.preventDefault();
      var pb = document.getElementById('btnPlayerPlayPause');
      if (pb) pb.click();
    }
  });
})();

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
      scheduleVisualFrame();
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

  // === #3 克制級「立體微視差」（Micro-Parallax Depth）＋ 第 3 視角純背景置中平滑插值 ===
  var targetPx = 0;
  var targetPy = 0;
  var curPx = 0;
  var curPy = 0;
  var centerBlend = 0;
  var foregroundProgress = 0;
  var prismComposite = null;
  var lastRafMs = 0;
  var visualFrame = null;
  var parallaxActive = false;

  function scheduleVisualFrame() {
    var classes = document.body.classList;
    if (document.hidden || classes.contains('gate-locked') || classes.contains('rgb-lightbox-open')) {
      if (visualFrame !== null) cancelAnimationFrame(visualFrame);
      visualFrame = null;
      lastRafMs = 0;
      return;
    }
    if (visualFrame === null && (classes.contains('hue-prism-active') ||
        centerBlend || foregroundProgress || curPx || curPy || parallaxActive || streakAmp)) {
      visualFrame = requestAnimationFrame(tickVisualLoop);
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (!isDesktopRich() || e.pointerType === 'touch') return;
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    var x = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
    var y = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
    if (targetPx === x && targetPy === y) return;
    targetPx = x;
    targetPy = y;
    if (document.body.classList.contains('hue-prism-active')) scheduleVisualFrame();
  }, { passive: true });

  function resetParallaxTarget() {
    targetPx = 0;
    targetPy = 0;
    scheduleVisualFrame();
  }

  window.addEventListener('blur', resetParallaxTarget);
  document.addEventListener('mouseleave', resetParallaxTarget);
  document.addEventListener('visibilitychange', scheduleVisualFrame);
  window.addEventListener('resize', scheduleVisualFrame);
  if (reduceMQ) {
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', scheduleVisualFrame);
    else if (reduceMQ.addListener) reduceMQ.addListener(scheduleVisualFrame);
  }
  new MutationObserver(scheduleVisualFrame).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function tickVisualLoop(nowMs) {
    visualFrame = null;
    var dt = lastRafMs ? Math.max(0.004, Math.min(0.1, (nowMs - lastRafMs) / 1000)) : 0.016;
    lastRafMs = nowMs;

    var prismOn = document.body.classList.contains('hue-prism-active');
    var allowParallax = prismOn && isDesktopRich();
    var prevPx = curPx;
    var prevPy = curPy;
    var prevCenter = centerBlend;
    var prevForeground = foregroundProgress;
    var tx = allowParallax ? targetPx : 0;
    var ty = allowParallax ? targetPy : 0;

    // 電影三軸穩定器級阻尼 ＋ 純背景特效（hue-prism-only）垂直置中平滑過渡
    var k = 1 - Math.exp(-dt * 4.2);
    curPx += (tx - curPx) * k;
    curPy += (ty - curPy) * k;
    if (Math.abs(curPx - tx) < 0.0005) curPx = tx;
    if (Math.abs(curPy - ty) < 0.0005) curPy = ty;

    var targetCenter = (prismOn && document.body.classList.contains('hue-prism-only')) ? 1 : 0;
    var ck = 1 - Math.exp(-dt / 0.24);
    centerBlend += (targetCenter - centerBlend) * ck;
    if (Math.abs(targetCenter - centerBlend) < 0.001) centerBlend = targetCenter;
    var fadeStep = dt / (isReduced() ? 0.18 : 0.7);
    foregroundProgress = targetCenter
      ? Math.min(1, foregroundProgress + fadeStep)
      : Math.max(0, foregroundProgress - fadeStep);
    if (foregroundProgress !== prevForeground) {
      document.body.style.setProperty('--hue-prism-foreground', prismForegroundOpacity());
    }

    // 套用 2D 背景（01/02）微視差
    var prism = document.getElementById('huePrismVisual');
    if (prism) {
      if (allowParallax || Math.abs(curPx) > 0.001 || Math.abs(curPy) > 0.001) {
        parallaxActive = true;
        var dx = (-curPx * 11).toFixed(2);
        var dy = (-curPy * 7).toFixed(2);
        var overscan = Math.max(1.028, 1 + 2 * Math.max(12 / window.innerWidth, 8 / window.innerHeight));
        prism.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + overscan + ')';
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

    if ((curPx !== prevPx || curPy !== prevPy || centerBlend !== prevCenter || foregroundProgress !== prevForeground) &&
        (prismOn || document.body.classList.contains('hue-prism-layer')) &&
        typeof window.__wakeHue3D === 'function') window.__wakeHue3D(120);
    if (curPx !== tx || curPy !== ty || centerBlend !== targetCenter ||
        foregroundProgress !== targetCenter || (prismOn && streakAmp > 0.002)) {
      scheduleVisualFrame();
    } else {
      lastRafMs = 0;
    }
  }

  function prismForegroundOpacity() {
    var progress = foregroundProgress;
    return 1 - progress * progress * (3 - 2 * progress);
  }

  function renderPrismForeground(THREE, renderer, drawPass) {
    var opacity = prismForegroundOpacity();
    if (opacity <= 0 || opacity >= 1) {
      if (prismComposite && prismComposite.active) {
        prismComposite.album.dispose();
        prismComposite.backdrop.dispose();
        prismComposite.active = false;
      }
      drawPass(null, opacity > 0);
      return;
    }

    if (!prismComposite) {
      var options = { format: THREE.RGBAFormat };
      var album = new THREE.WebGLRenderTarget(1, 1, options);
      var backdrop = new THREE.WebGLRenderTarget(1, 1, options);
      album.texture.encoding = backdrop.texture.encoding = renderer.outputEncoding;
      var material = new THREE.ShaderMaterial({
        uniforms: {
          uAlbum: { value: album.texture },
          uBackdrop: { value: backdrop.texture },
          uOpacity: { value: 1 }
        },
        vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
        fragmentShader: 'varying vec2 vUv; uniform sampler2D uAlbum,uBackdrop; uniform float uOpacity;' +
          'void main(){gl_FragColor=mix(texture2D(uBackdrop,vUv),texture2D(uAlbum,vUv),uOpacity);}',
        blending: THREE.NoBlending,
        depthTest: false,
        depthWrite: false,
        toneMapped: false
      });
      var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      quad.frustumCulled = false;
      var compositeScene = new THREE.Scene();
      compositeScene.add(quad);
      prismComposite = {
        album: album, backdrop: backdrop, material: material, scene: compositeScene,
        camera: new THREE.Camera(), size: new THREE.Vector2(), active: false
      };
    }
    var pass = prismComposite;
    renderer.getDrawingBufferSize(pass.size);
    pass.album.setSize(pass.size.x, pass.size.y);
    pass.backdrop.setSize(pass.size.x, pass.size.y);
    pass.active = true;
    // Blend the completed frames so transparent cases, custom shaders and shadows fade together.
    try {
      drawPass(pass.backdrop, false);
      drawPass(pass.album, true);
    } finally {
      renderer.setRenderTarget(null);
    }
    pass.material.uniforms.uOpacity.value = opacity;
    renderer.render(pass.scene, pass.camera);
  }

  // 供 3D 背景派發器（03~09）每幀呼叫：施加立體視差，並在「純背景特效（hue-prism-only）」時平滑將特效置中
  function apply3DParallax(scene, camera) {
    if (!scene || !camera) return;
    var doParallax = isDesktopRich() && (Math.abs(curPx) >= 0.0005 || Math.abs(curPy) >= 0.0005);
    var doCenter = centerBlend > 0.001;
    if (!doParallax && !doCenter) return;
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
      var isGem = obj.name === 'hue-cut-gem';
      var isBackdropWall = (obj.renderOrder === -2 || obj.renderOrder === -1);
      if (!isBackdropWall && !isGem) continue;
      var dx = obj.position.x - camera.position.x;
      var dy = obj.position.y - camera.position.y;
      var dz = obj.position.z - camera.position.z;
      var depth = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (depth < 5) continue;
      var halfH = tanHalf * depth;
      var halfW = halfH * aspect;
      var ox = 0;
      var oy = 0;
      if (doParallax && isBackdropWall) {
        // renderOrder -2 背景牆上限 1.25%（小於 03 majesty 的 2% 餘裕，絕不露白邊）；-1 前景火花稍大以形成多層景深
        var mult = obj.renderOrder === -1 ? 0.018 : 0.0125;
        ox += -curPx * halfW * mult;
        oy += curPy * halfH * (mult * 0.8);
      }
      if (doCenter) {
        if (isGem) {
          // 03 皇上吉祥：3D 水晶皇冠平滑降落至視覺正中央
          oy += -0.68 * halfH * centerBlend * (1 - (obj.userData.closeUp || 0));
        } else if (obj.name === 'hue-conquest-sparks') {
          obj.scale.y *= 1 - 0.18 * centerBlend;
          oy += -0.44 * halfH * centerBlend;
        } else if (obj.name === 'hue-fishtank-wall') {
          // 04 魚缸：微幅等比放大＋下移置中，確保頂部水面無接縫
          var fScale = 1 + 0.26 * centerBlend;
          obj.scale.x *= fScale;
          obj.scale.y *= fScale;
          oy += -0.25 * halfH * centerBlend;
        } else if (obj.material && obj.material.uniforms && obj.material.uniforms.uPrismOffsetY) {
          // Move the procedural pattern within its full-screen plane.
          // The crown's halo follows the same offset as its hanging gem.
          var offset = obj.name === 'hue-gem-scatter' ? 0.68 : 0.44;
          obj.material.uniforms.uPrismOffsetY.value = offset * halfH * centerBlend / obj.scale.y;
        } else {
          oy += -0.44 * halfH * centerBlend;
        }
      }
      obj.position.x += rx * ox + ux * oy;
      obj.position.y += ry * ox + uy * oy;
      obj.position.z += rz * ox + uz * oy;
    }
  }

  window.__hueCinemaFX = {
    smoothBass: smoothBass,
    triggerDissolve: triggerDissolve,
    apply3DParallax: apply3DParallax,
    renderPrismForeground: renderPrismForeground,
    triggerStreak: function (amp) {
      if (isReduced()) return;
      streakAmp = Math.max(0.2, Math.min(1, Number(amp) || 0.75));
      streakTargetY = (Math.random() - 0.5) * 14;
      scheduleVisualFrame();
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

  // === 極簡專輯製作團隊名單（曲目列表底端低調觸發，毛玻璃展品卡片呈現） ===
  var creditsStyle = document.createElement('style');
  creditsStyle.id = 'hueCreditsStyles';
  creditsStyle.textContent = [
    '#playerTrackListDrawer{max-height:520px !important;max-height:min(74vh,520px) !important;}',
    '#hueCreditsFooter{margin-top:6px;padding-top:6px;border-top:1px solid rgba(15,23,42,0.08);}',
    '#btnHueCreditsTrigger{width:100%;display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border:0;border-radius:10px;background:transparent;color:#64748b;font-size:11px;font-weight:500;letter-spacing:0.12em;cursor:pointer;transition:background-color .2s ease,color .2s ease;}',
    '#btnHueCreditsTrigger:hover{background:rgba(15,23,42,0.05);color:#0f172a;}',
    '#btnHueCreditsTrigger .hue-cr-dots{display:inline-flex;align-items:center;gap:4px;}',
    '#btnHueCreditsTrigger .hue-cr-dots i{display:block;width:4px;height:4px;border-radius:50%;}',
    '#hueCreditsOverlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,0.22);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .28s cubic-bezier(.22,1,.36,1),visibility .28s ease;}',
    '#hueCreditsOverlay.is-open{opacity:1;visibility:visible;pointer-events:auto;}',
    '#hueCreditsCard{position:relative;width:100%;max-width:460px;max-height:82vh;display:flex;flex-direction:column;border-radius:20px;background:rgba(255,255,255,0.94);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border:1px solid rgba(15,23,42,0.08);box-shadow:0 24px 60px -16px rgba(15,23,42,0.22),inset 0 1px 0 rgba(255,255,255,0.9);color:#0f172a;transform:translateY(10px) scale(0.98);transition:transform .32s cubic-bezier(.22,1,.36,1);overflow:hidden;}',
    '#hueCreditsOverlay.is-open #hueCreditsCard{transform:translateY(0) scale(1);}',
    '#hueCreditsHeader{display:flex;align-items:flex-start;justify-content:space-between;padding:22px 24px 14px 24px;border-bottom:1px solid rgba(15,23,42,0.07);flex-shrink:0;}',
    '#hueCreditsTitle{font-size:15px;font-weight:600;letter-spacing:0.06em;color:#0f172a;line-height:1.35;}',
    '#hueCreditsSub{margin-top:3px;font-size:11px;letter-spacing:0.16em;color:#64748b;text-transform:uppercase;}',
    '#btnHueCreditsClose{width:32px;height:32px;margin:-4px -6px 0 12px;border:0;border-radius:9999px;background:transparent;color:#64748b;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background-color .18s ease,color .18s ease;}',
    '#btnHueCreditsClose:hover{background:rgba(15,23,42,0.06);color:#0f172a;}',
    '#hueCreditsBody{padding:16px 24px 24px 24px;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;}',
    '.hue-cr-row{padding:9px 0;border-bottom:1px solid rgba(15,23,42,0.05);}',
    '.hue-cr-row:last-child{border-bottom:0;padding-bottom:2px;}',
    '.hue-cr-role{font-size:11px;letter-spacing:0.06em;color:#64748b;margin-bottom:3px;line-height:1.45;}',
    '.hue-cr-names{font-size:13px;font-weight:500;color:#0f172a;line-height:1.65;}',
    '.hue-cr-names .hue-cr-note{font-weight:400;color:#475569;font-size:12px;}',
    '#hueCreditsRgbBar{display:flex;justify-content:center;gap:8px;padding:12px 0 4px 0;}',
    '#hueCreditsRgbBar i{display:block;width:5px;height:5px;border-radius:50%;}'
  ].join('');
  document.head.appendChild(creditsStyle);

  var CREDITS_ITEMS = [
    ['製作人 Producer', ['知更 John Stoniae']],
    ['詞、曲 Lyrics & Music', ['知更 John Stoniae']],
    ['編曲 Arrangement', ['hue']],
    ['主唱、電吉他 Lead Vocals, Electric Guitar', ['知更 John Stoniae']],
    ['爵士鼓 Drums', ['孫仲熙 Jhong Si Sun']],
    ['貝斯 Bass', [
      '黃建瑋 Jian-Wei Huang (Tracks 01, 03, 06, 08)',
      '蝦蛄 Syagu (Tracks 02, 04, 05, 07, 09)'
    ]],
    ['和聲 Backing Vocals', [
      '知更 John Stoniae (Tracks 03, 04, 07, 08, 09)',
      '孫仲熙 Jhong Si Sun (Tracks 03, 04, 07, 08)',
      '黃建瑋 Jian-Wei Huang (Tracks 03, 04, 07, 08)',
      'David Liu (Track 08)'
    ]],
    ['錄音工程師 Recording Engineers', ['知更 John Stoniae、陳硬核 Hardcore Chen']],
    ['錄音助理 Assistant Recording Engineer', ['吳境倫 Jin Wu']],
    ['錄音室 Recording Studios', [
      'Lights Up Studio',
      '玉成戲院錄音室 YuChen Recording Studio',
      '翠湖春錄音室 Jade Lake Spring Recording Studio'
    ]],
    ['混音工程師 Mixing Engineer', ['知更 John Stoniae']],
    ['混音室 Mixing Studio', ['翠湖春錄音室 Jade Lake Spring Recording Studio']],
    ['母帶後期處理工程師 Mastering Engineer', ['陳陸泰 LuTai Chen (A-Tai)']],
    ['母帶後期處理錄音室 Mastering Studio', ['原艾母帶工程（東京）Mugwort Mastering (Tokyo)']],
    ['器材支援 Equipment Support', ['錢煒安 Zen Chien @112F Recording Studio']],
    ['專輯設計 Album Design', ['知更 John Stoniae', '姆貓 Cape Lee']]
  ];

  var creditsOverlay = document.createElement('div');
  creditsOverlay.id = 'hueCreditsOverlay';
  creditsOverlay.setAttribute('role', 'dialog');
  creditsOverlay.setAttribute('aria-modal', 'true');
  creditsOverlay.setAttribute('aria-labelledby', 'hueCreditsTitle');
  creditsOverlay.setAttribute('aria-hidden', 'true');

  var creditsCard = document.createElement('div');
  creditsCard.id = 'hueCreditsCard';

  var creditsHeader = document.createElement('div');
  creditsHeader.id = 'hueCreditsHeader';
  var titleWrap = document.createElement('div');
  var titleEl = document.createElement('div');
  titleEl.id = 'hueCreditsTitle';
  titleEl.textContent = 'hue《RGB》專輯製作團隊';
  var subEl = document.createElement('div');
  subEl.id = 'hueCreditsSub';
  subEl.textContent = 'Album Credits';
  titleWrap.appendChild(titleEl);
  titleWrap.appendChild(subEl);

  var closeBtn = document.createElement('button');
  closeBtn.id = 'btnHueCreditsClose';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '關閉製作團隊名單');
  closeBtn.textContent = '×';

  creditsHeader.appendChild(titleWrap);
  creditsHeader.appendChild(closeBtn);

  var creditsBody = document.createElement('div');
  creditsBody.id = 'hueCreditsBody';
  for (var ci = 0; ci < CREDITS_ITEMS.length; ci++) {
    var row = document.createElement('div');
    row.className = 'hue-cr-row';
    var roleEl = document.createElement('div');
    roleEl.className = 'hue-cr-role';
    roleEl.textContent = CREDITS_ITEMS[ci][0];
    var namesEl = document.createElement('div');
    namesEl.className = 'hue-cr-names';
    var lines = CREDITS_ITEMS[ci][1];
    for (var li = 0; li < lines.length; li++) {
      var lineDiv = document.createElement('div');
      lineDiv.textContent = lines[li];
      namesEl.appendChild(lineDiv);
    }
    row.appendChild(roleEl);
    row.appendChild(namesEl);
    creditsBody.appendChild(row);
  }
  var rgbBar = document.createElement('div');
  rgbBar.id = 'hueCreditsRgbBar';
  rgbBar.innerHTML = '<i style="background:#e40012"></i><i style="background:#009e49"></i><i style="background:#0047ab"></i>';
  creditsBody.appendChild(rgbBar);

  creditsCard.appendChild(creditsHeader);
  creditsCard.appendChild(creditsBody);
  creditsOverlay.appendChild(creditsCard);
  document.body.appendChild(creditsOverlay);

  function setCreditsOpen(open) {
    creditsOverlay.classList.toggle('is-open', !!open);
    creditsOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      creditsBody.scrollTop = 0;
      var drawer = document.getElementById('playerTrackListDrawer');
      if (drawer) drawer.classList.add('hidden');
      closeBtn.focus();
    }
  }

  closeBtn.addEventListener('click', function () { setCreditsOpen(false); });
  creditsOverlay.addEventListener('click', function (e) {
    if (e.target === creditsOverlay) setCreditsOpen(false);
  });
  window.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && creditsOverlay.classList.contains('is-open')) {
      e.preventDefault();
      setCreditsOpen(false);
    }
  });

  function ensureCreditsTrigger() {
    var drawer = document.getElementById('playerTrackListDrawer');
    if (!drawer) return;
    var footer = document.getElementById('hueCreditsFooter');
    if (!footer) {
      footer = document.createElement('div');
      footer.id = 'hueCreditsFooter';
      var btn = document.createElement('button');
      btn.id = 'btnHueCreditsTrigger';
      btn.type = 'button';
      btn.innerHTML = '<span>ALBUM CREDITS</span><span class="hue-cr-dots" aria-hidden="true"><i style="background:#e40012"></i><i style="background:#009e49"></i><i style="background:#0047ab"></i></span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        setCreditsOpen(true);
      });
      footer.appendChild(btn);
    }
    if (drawer.lastElementChild !== footer) {
      drawer.appendChild(footer);
    }
  }

  var drawerEl = document.getElementById('playerTrackListDrawer');
  if (drawerEl) {
    ensureCreditsTrigger();
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function () {
        ensureCreditsTrigger();
      }).observe(drawerEl, { childList: true });
    }
  }
  window.__hueOpenCredits = function () { setCreditsOpen(true); };
})();

// Measured from audio/01.mp3. Each pair is [centiseconds, onset strength from 0 to 100].
// 35–155 Hz band, 40 ms RMS, 10 ms hops, rising above the previous 160 ms bass level.
const HUE_MORE_BASS_EVENTS = [
    [1211,100], [1275,100], [1339,100], [1404,100], [1451,100], [1531,100], [1593,100], [1657,100], [1707,100], [1786,100],
    [1850,100], [1914,100], [1976,100], [2010,100], [2042,76], [2075,58], [2105,53], [2137,68], [2185,50], [2234,70],
    [2264,55], [2345,80], [2376,70], [2408,66], [2440,66], [2469,56], [2518,87], [2551,46], [2599,56], [2663,52],
    [2711,46], [2743,69], [2775,65], [2808,56], [2839,72], [2919,63], [2951,52], [2998,42], [3029,60], [3061,41],
    [3107,86], [3139,64], [3171,55], [3204,60], [3283,60], [3367,56], [3429,49], [3462,59], [3508,45], [3541,82],
    [3620,61], [3684,73], [3733,61], [3764,61], [3797,53], [3831,54], [3862,71], [3924,74], [3974,65], [4020,52],
    [4051,70], [4084,47], [4117,48], [4149,52], [4196,71], [4228,69], [4273,62], [4340,90], [4403,100], [4469,100],
    [4514,100], [4546,68], [4595,100], [4658,100], [4718,100], [4783,100], [4850,100], [4929,87], [4978,100], [5040,100],
    [5106,100], [5169,83], [5234,86], [5297,100], [5361,95], [5425,100], [5488,100], [5541,84], [5615,81], [5679,100],
    [5743,100], [5808,100], [5872,100], [5918,89], [5949,75], [5999,100], [6032,45], [6061,100], [6126,100], [6157,92],
    [6189,100], [6268,91], [6316,100], [7260,73], [7339,62], [7371,51], [7435,54], [7499,53], [7548,64], [7597,40],
    [7626,96], [7690,56], [7752,59], [7800,63], [7846,58], [7879,77], [7913,60], [7944,77], [8026,67], [8057,53],
    [8089,62], [8150,61], [8215,65], [8249,61], [8279,56], [8328,55], [8391,53], [8470,50], [8518,71], [8568,63],
    [8598,54], [8648,85], [8727,52], [8760,45], [8791,54], [8823,57], [8871,70], [8904,62], [8937,45], [8967,67],
    [9015,48], [9047,60], [9078,50], [9110,41], [9175,52], [9223,46], [9255,58], [9301,51], [9333,65], [9381,53],
    [9445,57], [9493,54], [9524,71], [9557,63], [9590,58], [9637,58], [9669,78], [9732,54], [9777,46], [9812,80],
    [9845,59], [9890,59], [9922,82], [9955,51], [9987,82], [10034,72], [10065,70], [10100,63], [10146,62], [10179,69],
    [10211,47], [10259,78], [10290,73], [10323,81], [10370,63], [10402,90], [10502,43], [10546,66], [10614,41], [10674,49],
    [10755,51], [10800,60], [10849,47], [10913,60], [10978,46], [11011,43], [11057,74], [11168,66], [11234,43], [11297,66],
    [11361,41], [11393,47], [11425,56], [11458,46], [11521,59], [11551,72], [11634,46], [11693,54], [11775,42], [11803,82],
    [11853,53], [11933,45], [11967,45], [11998,44], [12032,43], [12077,57], [12187,46], [12252,45], [12286,63], [12316,55],
    [12381,53], [12429,62], [12831,46], [12861,100], [12909,95], [12956,100], [13288,100], [13339,46], [13386,49], [13418,42],
    [13465,47], [13497,72], [13562,62], [13609,73], [13642,46], [13675,59], [13724,52], [13770,54], [13801,80], [13872,46],
    [13956,52], [14010,55], [14074,61], [14121,61], [14153,52], [14188,59], [14232,57], [14263,62], [14297,50], [14329,73],
    [14394,72], [14440,59], [14488,72], [14534,59], [14566,55], [14629,48], [14660,41], [14694,49], [14741,41], [14790,47],
    [14821,44], [14918,75], [14949,42], [14996,59], [15030,53], [15063,56], [15094,50], [15141,74], [15173,70], [15208,62],
    [15236,52], [15283,71], [15316,41], [15365,75], [15411,80], [15475,54], [15507,43], [15571,48], [15618,55], [15652,69],
    [15683,62], [15716,69], [15744,58], [15794,79], [15858,62], [15894,43], [15938,50], [15970,57], [16020,63], [16068,73],
    [16114,64], [16158,73], [16193,61], [16225,59], [16274,54], [16320,66], [16368,67], [16435,59], [16498,60], [16562,42],
    [16595,44], [16628,62], [16675,68], [16707,57], [16740,47], [16787,45], [16818,74], [16881,54], [16926,46], [16961,57],
    [16993,68], [17040,82], [17072,71], [17117,59], [17169,81], [17200,54], [17249,53], [17332,59], [17373,69], [17422,87],
    [17469,42], [18380,100], [18414,53], [18472,44], [18519,42], [18570,56], [18602,70], [18634,49], [18665,52], [18732,56],
    [18781,69], [18827,64], [18873,65], [18937,59], [18988,69], [19035,63], [19080,46], [19115,62], [19146,45], [19179,59],
    [19244,59], [19294,51], [19339,58], [19386,70], [19450,63], [19484,63], [19578,45], [19657,100], [19690,55], [19740,56],
    [19772,45], [19806,74], [19851,45], [19881,57], [19945,57], [20009,66], [20041,46], [20084,47], [20152,59], [20199,61],
    [20264,48], [20327,48], [20361,52], [20390,58], [20433,56], [20553,100], [20587,48], [20615,48], [20680,40], [20760,50],
    [20807,75], [20856,100], [20934,45], [20996,55], [21081,67], [21109,100], [21190,58], [21268,64], [21318,75], [21363,78],
    [21445,65], [21523,68], [21554,48], [21585,44], [21618,48]
];

// Continuous RMS envelope from audio/01.mp3: 8 samples/s, centered 250 ms windows,
// 95–3400 Hz band, -47 to -15 dBFS quantized into 64 ordered levels.
const HUE_MORE_ENVELOPE =
  '000000000000004adaYVXYWWYZXWYYWYYZYWYaaZXXXYYZZYXXXYZZYXYYYXWXXXYYYXWXYYXXXXYZYZYXXYZZYXXYYYYZZY'
 +
  'ddabZhkeaZbeecYYlmabdecYYXklZZadfcZZkleacfdZYXjkbZZbcdcYckjZYdljddaegihgklnoqsrprqoqpqrutqqpootu'
 +
  'pttqqrtrrrrruvssrqvvrruvuupqqppovvppqqssqruvsrtusqrruvrqponuwtsvwtyzvrqpqvurqrsuurrutqquvtrrrvvs'
 +
  'srrrttrrutturrqrrqvvqppqtusstvtsttsrrruvsutrruuruuqqpqroligmnfaZgkhZTklYUbhifefmnhcYgibRSkmcUVhm'
 +
  'mjhmngYZffedVRlmZabilieanpkjknomigooecchlmlknngacghhfWhlgbZfnnghkpqhbchjfVQkmdXZfhdfgmpkfjmkdegl'
 +
  'mfghhkkgXfooonfimnjfnpjedhgbbaZZYZabaYYZYabZYYZaaZajmmjfmqonkknmkgjpqomidaYYYZYaakqqqprrooopqsts'
 +
  'tuuuvwvsponvywvvyxstwyzywuxytsvxxwvuxwqtvxyyvvyxsxzxtrqpuyzzzzz--xsxzwvvvwwsqy---z---yvxyvwvvyyw'
 +
  'vxxutuxyyxwvwwtuuwxxwtxzwuuvwxxwyzwxyxutsrw-ywxyz-zwtyyvvvvutsty_-yz---yvxzyyyyusqqvwrrsrqqpruur'
 +
  'qrtsssssuussrqvvrquvuurrrqrquvqqststsswxsqrsssssuurrrpowwqttvxxututtstpfeilmlmorroonprsrsuupghkl'
 +
  'ihjqtssroprtrorronpqppqqsrnqoptrqqstssrrvwtqttqsroqrtuutojggklnnpsronoqsssuvtmihmmkinuvsssrpnsuu'
 +
  'tpmnssnrvxxvuuuvvvupruwxvvxyxtuxyxtspgdbZbaZaaaYYaZZZZZZbcbZZhllnllqqonqttrnprpomkigecaXXaabqvup'
 +
  'glnnopqrtuvvvvwwxwrpowywvvyxuuwy-zxwwyvttvyxvvxywtwzzzxvuwvuxwuusqry-zzzz--yvxzxvwxwvsqwz---z-_-'
 +
  'xwzyyzyyyxwxyvuxz--yxvwxuuuwywvsvxwuxyzxvwxzyxzwtutrvzzxxy--zytxzwxxvvussy-zzz-__yvy-yyzzzzywyxu'
 +
  'rrsppqrvvustwusssttssrqpvvrrtuqprrqqpquvtsqpqqqqtvsrvurrttuurrsrrvvtruvstuuttsrvvrstrrstruwursut'
 +
  'rrruvrssrqtussvvvvrrrqruusuurruusruurrrrvxvsvvrqstrrtuty-ywusobQ4YZQXdebXYTOUWaXXcaQFIZZTadebYUO'
 +
  'QOYaTWSCFEYdZRXaTF0002JQPQPF00quruutuwyzyz-yy-zxxwzzttxzz_-xvxzwuux-ywwyxttwyzyvuxywyxvtrqquyzzz'
 +
  'zz_-vvyzxvwvwvrqx--z-__--z-_-zwwwttswxstwxy-zwvwvrtwwxxurwwuvxzzywvz-zyxwxxtrx_zwy--_zwwzyzzxywt'
 +
  'rx_-z_-zzz-z____--zyyyxvqprrrrolrrjiloooppuupopssqnlrrmmnqwyxywwvrqrrrqomrsnnopnmoouvpoonsttuwwt'
 +
  'z_--wmaB000000000000000000000000000000000000';
const HUE_MORE_ENVELOPE_LEVELS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

// Dominant melodic pitch estimated from the harmonic spectrogram of audio/01.mp3.
// Smoothed and normalized from the 12th to 88th percentile at the same 8 Hz as the RMS curve.
const HUE_MORE_MELODY =
  '_______________________________-xpcNB3000000000000000001110000000000000000000000000000000127GSem'
 +
  'qtuwxvqgTH86AKWgkjcSH942211110000149EGE941000000000028JWhmjcRG720015BJRXbddedbWOG831001111000001'
 +
  '11111111001111111001112358ACDEFFGGHHHHHHHHHHGFEDDCCCCCB9645CLUZbbaZVOG84221111111111111111111111'
 +
  '11112235788779BEGHHGEA6446BGNTYbcbbaaaaZWTQPPNJE9646DPcox_______-z-_____________________________'
 +
  '____xriXLFEKTbfhhhiknqtvvwwwvurniecdegjpv___________________________________-xpdRKLTdntvqfRGDHQY'
 +
  'dfgilosuvwwwwwvurniecbabbdfjnswz-___________________-___________________________________________'
 +
  '______vZKB6311111111111111111111111111111111111000259DFHHHHHHHHIIIJKJGB63222236CHLLHC63211000000'
 +
  '00000011111110000000000000000000000147BEGHHILTix__paQKIIIIJMOQRSSSSSQMG8200000000011111111111111'
 +
  '111111111110011123579BCEFGHHIIJMRWabbYUQNMOSWYXSLD7203BMUacdcaWPG8421000000000000000001111222222'
 +
  '46BFKNQSWadgkosrkXLCABCDC9669HPVaejpttofTLILQVWTMD6113BNbllcOB300000000003BNbllbNC78DIMPQSWZdfhk'
 +
  'ptvtoifddddccbbaaabbcddbVMB2019JTcjrw-_____________-yqfTNTfry___________________________________'
 +
  '________________qRB42111111111111110000001110000000001122358BDFGHHIJNUgu___ugUMIGEA6311136BHNQSS'
 +
  'SSQMF8200111111111111111111111111224677520001248BEGHIJMRWbeghiiiheZTPOPRSSSRPLF8200005BED9531100'
 +
  '0011110011111100000000001111111236AEGGGGGGHHHHHHHHGEB743211100148CDBADIMOMG941000000001111111000'
 +
  '000000000000000136AGKLKJIILPUWUQLIGFFFGIKPVbhkkgZQH810000029HMOKE72002467510000018EJJE710037ABB9'
 +
  '51000028GOUXXVSOLIE9500000259EILNPQRSTUVXacdZSI942211111111110000000111111111111122357ADFHHHHHHI'
 +
  'IIKOUZefebXTRRRRRSSSSSTVYbdcYSORgy__tbLB532111111111111001111111112368BDFGHHHHHHHHHHHHHHIJMOPQRS'
 +
  'SRRTZp_______xfSI94236CGGC7421000123322126DKNKE730000123458BFIKNQQNLIHFDA9BEILMOPRSUURLC62112222'
 +
  '2211249FJLMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN';

// 8 Hz band envelopes from audio/01.mp3 (3149a8c3f7ed). Mono 16 kHz, 4096-sample Hann FFT, normalized per band.
const HUE_MORE_BANDS = [
  '000000000000000000013102930262016421210113103521000272001610175104821582014242431016100151014105PkTB' +
  '58G402ImpgMCE41AlpeI65EB22FgnnSFEPjYhooTHC8DA53FmrcLGI9519hcbomroosoorrsposwupsyvyqnmlwvsdfuutkukVat' +
  'mtvteemvxgXiwxlrqejuspwlfYgxxodiwwsnvkajumuvseguvteZquvlurouxosscbaXuxnbfwypjuiZkskuwsigtutedruvjumb' +
  'ivoqvjdZiyyjXhyzmgtgbotjwwofeZZjwrvuukvoferXJ98B314AkqkPFFA25JipnRHEB337bqqWHIamSHclQC98F302IosgRIG6' +
  '38MnqkSJF934HhopTHDD347XqsXB8GC22GoteNHHB76MptfPGID8BMmpkKBLflRLfqqUFCFFAGcqsZJDGF8BRqsaE7E477BmsgOI' +
  'QkiMIkfOHG92377314410292017A302940284133214114954449204710161028710287115721427IcsstlbctopthZYfxxhXZ' +
  'wynnwlajtlxyoffwyrcbvxqjtgalulvqedgqtwjdjwyoqshmwomtxogiwxjgsuxvuyvxywsxplhiuwuhfruxqvpaetlixykdfwyk' +
  'XawyomviamujuoddhuvtehqvwkupmuzvwwysqpmnsniwymotkjsqeXXYXYrxqhtlqslvlYftlsvvfdpwxiYWfukpsdivomvkeciy' +
  'ylmukukcsiZlunwwteYqvuYSUdthWQSZsfYmonnmqottuqomkkonpuxpnlkkoopvysqqqpmnnwvrrpomlqputttrqqoqqtttprqq' +
  'oonovxqppqqqsrvnkoqnkkrsywohfdehptwvrkmlkkppvsusptrrrquxyuutpnnqpxwlgebYfotzxomkhcYatvjZWPNJIPoroQD9' +
  '8412610000248202B71026100245TpbQcoXLklTJD75632002A202920286412GpwnjuqruyxxtqpupntfWTZvylZcwyniujacsh' +
  'gprkwxqeYhtxzuwwruzxwyqmhmyyldixzqftljstnyyocftusfbovwovlaZslhiskuvsbTapwzvwwsuzvttyuy_-vrmlwwqaYben' +
  'vnuobghruwpvrovmptkivoqxxjZYdtkahwyoecdboqbUTQRUrwpdtoptkundhuosvwignxwfZTYsnrulwvulxxsfewytqujtqiuk' +
  'dhxynruiervwgajxyotvxz-wvyqlklwvuqwnstmvnfhuovuugfruwgVWdtksnZZtnnvmiwylfqtmyyqlvnhecfrxtqzzonwojv-u' +
  'jkoytcL96EA49B201AI9ORD6841002BC201002BLI9CC320000000000000002DWXO4007cutywspnkgZWbfgpqetiXVbvvqbbou' +
  'wmroZcunouwhequwhbZvzoktjrzxwyrpmmttukkruwlrrfnwpoxymhqvwkmsfZaWZjxsaOXdksnxvqbcqvwltqbcsmruvdYnvweZ' +
  'jwxjqqmv-wszymbfuotwv-zurvpqvyszzuqwshYZaO44JNRetxusoieccbbpvufecXUYpvueXRRXYYNfvwfacbTTiwwdTbbWYbZg' +
  'wxpbWROMawyoceifbccXqsuxyuuzulgbZgaPJE7100000000000000000000000000000000',
  '0000000000000018FF46DE49EC48EB49EB79BE94BGA38F94AD47ED48CGE5AC84CFB36474BA229CC7884545259CEB8CEFMUHC' +
  '5KjVKFLYUKHIjcOLXUIHADfhPJKUQPFJekZPRTSIG7MjWKFJXWI9BhYOAIjXRSRWWakllhlvvtrqvsnqrrswyvsnpszwqsywsuxv' +
  'vrtuywwuutzxuuywuytprqpqvyrqrtuxuswzvuwzuuuuvzvtmnnxwwxzww--wuqosyytuwwx-wvwxtu--wvuuwzwwtswzuruytsy' +
  'vssutvzytsmotvutvwwvxxtvuuvzxwuvwyrrwzurrsiJ519gZPTMYWKAEghOMdebSIDdkVVENVSDAejXH6KNCDEPncVSbdZNPQlZ' +
  'LOfhiibOhmkmomnkhfkoYQIOWTC5LmfSNUbWD29jdPLdeYC4AkmeSabTJ99ghUGAOSUSTamcSbgfbVRUnfZfahiYJKmklkVgoomk' +
  'qiXOOYRLEBFF59FG9DFF46GF476DE5ERUFCJD5DKIF9E6BFG939B73996388628B94BB8736775839FPbhrpppoosqnuzvuturrw' +
  'vuzyvuyxrqrsvvuwtoryvvxzw-' +
  'zvomolqvmlmmlrspsxtmsytvyrrwtpmjljlmqttqtrsstqptxwvvtswstwzwuuzxtstwzvwvuswystxzx--' +
  'vtuusvysspmrurquysrvwurqtuwtvzusuwtvzsoy-xvurrw-' +
  'xtvvqtuvwzwsvxvwrtvzvwvsuzytuzwwzwuustuzwsssvvuuvxztrtvtvuurxtsompxtrrz-yxysstrtvmgeihXZlprsrtrsqqts' +
  'uvbWYegghhqzxxwsqoonmqhelrqlotvvmmpllstroptrohmrtrrsvrrtoqsuwtucebMbilruvlrtrokrtuxlWUQeeilrvyyxwtqq' +
  'ttnsfbbosqowyyvspononnpsuuyuqmtxyvxyztncTI8EKD6AE77BF59CC49BDF5BOZFFLG6KVG7KRGTbPHA6EF99GG58A923653B' +
  'DEC59CZgnqhXYjqytrssrrpnqyyvwuppyvwz-yvtvuqpttyuvxzvuvuvzwv-' +
  'yrsssuvrpqroswtuxxtuzxvwuuuyssrqsysstyuyyursqoryvwwzvvwvuyxttwvuqsstsqvypqxroqz_-ywttuttyttrqrprsrxt' +
  'rtzxtrstytvxutuvrqvvtz_xqrrsuyusrsqpquuyvuvzxwrsuzwtrrrxywtwvrsuqrsrotyxtroqrstuxvuyzuvyttyttsruxxwu' +
  'ytrxyvvwuuxzwxuusvxutyvuwyvvsstyuwtnrywutywvxvsrrsyvuvytrtyvuvxstsu-_ztwupotqruxxw-__-' +
  'urjYI6HH8ORQPOL83AEMHDTVG32CB5IRUUSI3003E5AA712EYWFEQK300017NNPPC28gojmrknsz-y--' +
  '__zuroqvzvuvssxwtuzvssvtyuoszxusttuvuuvxw-' +
  'ztroqqrvssrrvyussxwtuyuvtorxspmnusqz____zwpVTXdpurrtrsywvvyrprvsvsosyuvutsxusrzyw--' +
  'wtxvuwvyvxwtussswtz-yvysrqsoxxrgZN49o--upoqqruxurprvuusmprkjjfpqrsvyrorvvurnovnllmpnoqsytpnqtrpoosoo' +
  'rqppoqrvyspnonxxvxwvzwwutmW9100000000000000000000000000000000000',
  '000000000000019QYYWTTTSUVWUUVTSVWWUTWYYWUVUUWXWVUUVWXXWVVVVVUUUUVVUTTUVUUUVTUWWVVVVWWWWWVVVWXXWWXXYY' +
  'XWZYXXYYWVWXZYXXWXXWWVXXWWXYXWWXYYYWVWYXVVXYWVWWWUUVYaYWWXaYWVUVWWWVUVYcefgggfefffefhfdeeeeefegfeefg' +
  'higgjjhffggfghhffhgggffghhhgfeffffefeeddefgefhgfggijhgikgglljhhhhhggfffffffggffffgijggihfhihhgffhghg' +
  'feffefhhggggffijkkjhhhhhhghijigffhgfffeeegkkgbYZVRRVaedYUVTRQOPSSTVVWTQSZZSOOTVSQQZggaUSWTPPTVUQNQXY' +
  'TQRYaURTZdbXWafgcadebabdebXVXaWUXbeeYRRYYUSUficcccYSSXcdYRRWXUTWYYWZaZddZXYWVZbabZYXYaZWSVdfecaWWWVY' +
  'gjgeddcbZXWWVWYZYVVWXZYWVWYYXXailkhgmqojeehhcagpsqnjcYWVVWWXZgqtttutrqrsuvwxxxyyzyvojhltwwvvvsllqx-' +
  'ytonpnmmpwwtrtrljnvywtqrqnqronlihmw-_____-' +
  'wsvxxsnoqollsy______yutwxvtsxywuutpknvzyxurqommmqvwrmputpprqptvuutqonnmiglvzyy-__ztptvsnnrrmknw--' +
  'y-__-xsuyyxwupligggfffefffffhgffggijggjjgeghhggghffhgffedehhgghiiijkllkjhghihikmliffikkkilnlkklllhfd' +
  'ZUUXdhifZYcYTQTbbZWYggZYcebYVWccZXZccaZZcaYbhjkjhfecaehhkgbZenpnmmrsnfgnokgedZXXZcYSTZfgaVVbaWTYfcXW' +
  'XbbZcfgebbbdecaacccgfcedaZdccirutssuuvwxtlmpqrsvyyuomqtspmlfbYXYXXYYXUVXXXXXYXZaaZZedZYbipmfdiptrlns' +
  'rqoljhdZWVVVXdqxwqiloqqrssuvwxyyyxwslhksxxvuusoorx-yvqnqqnopvwtsuvrkmv-ytqppnmqpmljhlv-' +
  '______ysrvwtoorpkhmw-_____zuqvyxtrwyxwwvqmqx--ywtsrnmmqvwsoqttqrxyvvwvvtpnmnnlkow-yy-__-' +
  'xsvxwuppsrmmvzyz-___ytuyywtuz-zxwupmlkhgghjlkklkigiijkjghjkhgggiheeefhigegjkjiihhhggjiihgggghjkihhjk' +
  'jhfgjjjjkihghijiihhgfedfijhhhhiiihikkijlmkiikmlklllighjihgjkkjihhhiiiiijkkkmkjklkhhhhgijihhjfQBANPHR' +
  'YaYUTMJPSVSQVQB5ERRLUbbXRMJKKRQGIF768JTMFNTL7100016A9622Caorpsttvvvvwusrvzzwwxuonsy_-' +
  'ywsuwtppvxvtttplotyzxsqssqtsonkiinw-_____ysrxyuporspkltz______yttvxwtuxwuuvtnmpx-' +
  'zwuppnjlpvwuomqqmouzzxwvwwtplmpokkrxxxy-__zvsxyvqptsnmsz-z-_____________-' +
  'zyvqlihfcabdfeecbceeecdfecdecZZcegedchu---ytonmljihghjjfdcccceeeeddeeilmlklov-' +
  '_ypaH4000000000000000000000000000000000000',
  '00000000000001Ddpnljjihhhjkjihhjjjjjkkkkkllkjjkjiijjiijjjjjjjiihhhjjkkjhhijiijkljijijjihhijjjjkllmmm' +
  'mnpommlmnmmlmommmlllmmnonmlmnnmlnpnllkkkjjkoonmllllmlnommmpqqommmlllnommlnsutstxxvtsuvusrsttstutsstt' +
  'utssttrrrstsssttsuvvvuttttttsrrttsrtsrrstutssttrrstutstuutvwwwvutttttsrstsrrttttttttssutrqqsutrqtvvv' +
  'utuutstutsrqsttsstsrqrsssrrttttsrsststsutqqpnjikkgfijgcaYdjjimssvsighcZZdaXXWdkjhefkmjcemnikrpjdafmq' +
  'olnspjlrrpjhiljhecinnnnligdcimjghiifdchoqojfjlifekomnllidZcikjimqsvvuwvqppnigfipuuurtsmighlmmoqqkijk' +
  'mnmmlllklkiiklkjmkihjkkiiijjiijkjjjjkllkmrpmljklmnnnnljjjklmornjjjlnnopqttqoonmnoqturqrx___-' +
  'yxwvvuuutstvvvvxz___-yxwvuuwxxwwwwvuvwustxxxxxxwwvuvvutttuutstwwwwvvwvvwyywuwz____-zxvvvvvttvvvxwwy-' +
  'zvuwwwwvuvvuuwwxxwxwuttx--xyyxvutvvtssuwvttvxz-zwvwwvwwvvuuwwutuutrqqssrqqtsrsttsrpqttrqpqssssssruvu' +
  'utssuvutsrrrrqqttrrtutsrsutsrstuuusttuvvsonnmmmiggheedYblolfinmkjlqqppnhbYXcmqmgilmmllopmjlponooruss' +
  'rpokfbdkkjjkkifbdkkkovwtpoopmihjkjeaclqpnmnopoikomkijgeehmokjlppoonorpnpokkkjlqssuvurpsxxroppnlnrxyu' +
  'srommlmnlkkkkkmmkjijjjkllljklmmmlklnnmklnnnmnqponmmkjijjkmlklmnrwvqoppsutrpnnoopstsqsy___-' +
  'yyxwvuuwvtsuuvwx-____zyxwxwvvvuvxwvuvxwutvxxxyzyxwuuvutstuttsswwwwxxxwutvvvvx-____-' +
  'ywvwwvutuxywvuwz_-xvtstwzzyxwvwxxxwyyvtuy--yzzzxvvvvuuuuttttvy--zzyxwwwxxxy-______-zzyyyzzz-----____' +
  '---zyxy---__-zyzz-zzzyzyxxxxxxz--zyyzyyyxwyzzxvvvvttvxxxwwxwvwxyxwvutsrqquuvwyyzyyz--' +
  'zywxzzwvxyzzyyyzz-zyxzzyxwwyz-zyxy-_-xy--' +
  'zxxxvtsuvvvutskaNBFSaZXPFDIC58EOVdcUQSRNWedYOJRaZRMUdmkWLTZfZNLYcTC316E879A832Egwzz-________-z-' +
  '_____-zxwvvvvutuvvwy-___-zyxwwwwy-zyxvvuvyyvtuxyxxxwwvtuwvttuwwvttvxxwwwxxxxxyxwwy-__-zzywvwwxvuwz_-' +
  'yy-_zwvyzzyxxyxxwwwwxvvxywuux--yxwwwvvwutsrtvxxyzz---ywsoosusoouz__-' +
  'zyxwuuvuuttuvvvuuuuuuwvuttvuttuwwvvuvwutuxxvuuvvuvvvwwvuvwvutvyxvuvwxxvvxy-_-' +
  'zviP7100000000000000000000000000000000000'
];

(() => {
  'use strict';

  // Playback time, cue, opening of the rays, reach, haze density, transition seconds.
  const cues = [
    [0, 'mist', .66, .87, .19, 1],
    [43.16, 'light', .71, .91, .30, 1.4],
    [47.44, 'wake', .94, 1, .48, 5],
    [73.34, 'reach', 1, 1.05, .55, 5],
    [89.26, 'hunger', .90, 1.02, .62, 5],
    [104.27, 'void', .56, .82, .65, 5],
    [114.25, 'absorb', .24, .63, .76, 5],
    [119.09, 'ember', .23, .60, .88, 2],
    [132.85, 'return', .95, 1, .72, 5],
    [150.73, 'hunger', .88, .98, .78, 5],
    [175.67, 'reach', 1, 1.04, .83, 5],
    [201.67, 'embrace', .75, .88, .87, 5],
    [207, 'afterglow', .18, .57, .80, 11],
  ];
  const clamp = value => Math.max(0, Math.min(1, value));
  const soften = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const mix = (from, to, amount) => from + (to - from) * amount;

  function lastHitAt(hits, time) {
    let start = 0, end = hits.length;
    while (start < end) {
      const middle = (start + end) >>> 1;
      if (hits[middle][0] <= time * 100) start = middle + 1;
      else end = middle;
    }
    return start - 1;
  }

  function beatAt(time, reduced) {
    const attack = reduced ? .21 : .065;
    const decay = reduced ? .61 : .37;
    let response = 0;
    for (let i = lastHitAt(HUE_MORE_BASS_EVENTS, time); i >= 0; i--) {
      const [at, strength] = HUE_MORE_BASS_EVENTS[i];
      const elapsed = time - at / 100;
      if (elapsed >= attack + decay) break;
      const envelope = soften(elapsed / attack) * (1 - soften((elapsed - attack) / decay));
      response = Math.max(response, strength / 100 * envelope);
    }
    return response * (reduced ? .39 : 1);
  }

  function audioCurveAt(samples, time) {
    const sample = Math.max(0, Math.min(samples.length - 1, time * 8));
    const index = Math.floor(sample);
    const next = Math.min(index + 1, samples.length - 1);
    const level = mix(HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[index]),
      HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[next]), sample - index);
    return level / 63;
  }

  function envelopeAt(time) {
    return clamp((audioCurveAt(HUE_MORE_ENVELOPE, time) * 63 - 16) / 47);
  }

  function melodyAt(time) {
    return audioCurveAt(HUE_MORE_MELODY, time) * 2 - 1;
  }

  const returnHits = [132.88];
  const echoHits = [47.83, 76.26, ...returnHits, 183.80, 196.57];
  const whiteHits = [...returnHits, 183.80];
  const eclipseHits = [128.61, 129.09, 129.56];

  function accentAt(hits, time, delay, attack, release) {
    return hits.reduce((peak, hit) => {
      const elapsed = time - hit - delay;
      return Math.max(peak, soften(elapsed / attack) * (1 - soften((elapsed - attack) / release)));
    }, 0);
  }

  const prismHeight = 1.19;
  const prismHalfWidth = .69;
  const prismHalfDepth = .29;
  const faceSlope = prismHalfWidth / prismHeight;
  const leftNormal = normalize([-prismHeight, prismHalfWidth, 0]);
  const rightNormal = normalize([-prismHeight, -prismHalfWidth, 0]);
  const spectrum = [
    [1.483, '231,54,76'], [1.488, '250,80,52'], [1.493, '252,128,44'],
    [1.499, '242,170,38'], [1.504, '231,201,49'], [1.510, '155,194,65'],
    [1.516, '50,180,112'], [1.522, '27,159,163'], [1.528, '52,133,222'],
    [1.534, '74,95,222'], [1.540, '115,78,210'], [1.546, '147,78,193']
  ];

  function normalize(vector) {
    const length = Math.hypot(...vector);
    return vector.map(value => value / length);
  }

  function refract(ray, normal, ratio) {
    const cosine = ray[0] * normal[0] + ray[1] * normal[1] + ray[2] * normal[2];
    const transmitted = 1 - ratio * ratio * (1 - cosine * cosine);
    if (transmitted < 0) return null;
    const bend = ratio * cosine + Math.sqrt(transmitted);
    return ray.map((value, axis) => ratio * value - bend * normal[axis]);
  }

  function move(point, direction, distance) {
    return point.map((value, axis) => value + direction[axis] * distance);
  }

  function tracePrism(entry, incoming, index) {
    const inside = refract(incoming, leftNormal, 1 / index);
    const distance = (prismHalfWidth - entry[0] - faceSlope * entry[1]) /
      (inside[0] + faceSlope * inside[1]);
    const exit = move(entry, inside, distance);
    const outgoing = refract(inside, rightNormal, index);
    return {exit, landing: outgoing && outgoing[1] < 0
      ? move(exit, outgoing, -exit[1] / outgoing[1]) : null};
  }

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function line(ctx, start, end, color, width) {
    ctx.beginPath();
    ctx.moveTo(start[0], start[1]);
    ctx.lineTo(end[0], end[1]);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function blendPoint(a, b, t) {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }

  function shade(ctx, point, radiusX, radiusY, color, strength) {
    ctx.save();
    ctx.translate(point[0], point[1]);
    ctx.scale(radiusX, radiusY);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(${color},${strength})`);
    light.addColorStop(.42, `rgba(${color},${strength * .48})`);
    light.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const cloudLandscapeRays = [
    [.88, .62, 1.72, .56, .96, 0, -.3, 0],
    [.68, .44, 1.47, .37, .84, .27, .8, .14],
    [1.09, .83, 1.72, .51, .86, .35, -.8, .29],
    [.49, .35, 1.29, .30, .64, .42, 1, .09],
    [1.23, .91, 1.75, .40, .74, .43, -1, .33],
  ];
  const cloudPortraitRays = [
    [.86, .37, 1.72, .59, .97, 0, -.3, 0],
    [.55, .23, 1.60, .43, .88, .28, .9, .18],
    [1.11, .55, 1.78, .54, .88, .36, -.9, .37],
  ];

  const cloudBanks = [[.25, .087, .35, .84], [.98, .119, .29, .92], [1.54, .064, .40, .83]];
  const bell = value => Math.exp(-value * value);
  let cloudTextures;

  function cloudCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function makeCloudShaft() {
    const canvas = cloudCanvas(192, 64);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const along = x / (canvas.width - 1);
      const taper = soften(along / .073) * (1 - soften((along - .32) / .68));
      const spread = .091 + .28 * along;
      for (let y = 0; y < canvas.height; y++) {
        const across = 2 * y / (canvas.height - 1) - 1;
        const lit = .94 * bell(across / spread);
        const scatter = .32 * bell(across / (spread * 2.18));
        const texture = .90 + .06 * Math.cos(across * 8 + along * 2.8);
        const i = (y * canvas.width + x) * 4;
        const daylight = 255 - 19 * scatter / (lit + scatter);
        image.data[i] = daylight;
        image.data[i + 1] = daylight - 4;
        image.data[i + 2] = daylight - 11;
        image.data[i + 3] = 255 * clamp((lit + scatter) * taper * texture)
          * (1 - soften((Math.abs(across) - .78) / .22));
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function makePrismInlet() {
    const canvas = cloudCanvas(192, 80);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const distance = x / (canvas.width - 1);
      const opening = 1 - soften(distance);
      const haloWidth = .032 + .43 * opening;
      const coreWidth = .019 + .082 * opening;
      const visible = soften(distance / .12) * (1 - soften((distance - .964) / .036));
      for (let y = 0; y < canvas.height; y++) {
        const offset = 2 * y / (canvas.height - 1) - 1;
        const halo = .42 * bell(offset / haloWidth);
        const core = .74 * bell(offset / coreWidth);
        const feather = halo / Math.max(.00001, halo + core);
        const i = (y * canvas.width + x) * 4;
        image.data[i] = 255 - 7 * feather;
        image.data[i + 1] = 255 - 9 * feather;
        image.data[i + 2] = 255 - 12 * feather;
        image.data[i + 3] = 255 * clamp(halo + core) * visible;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function makeCloudBank() {
    const canvas = cloudCanvas(160, 64);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      const v = y * 2 / (canvas.height - 1) - 1;
      for (let x = 0; x < canvas.width; x++) {
        const u = x * 2 / (canvas.width - 1) - 1;
        const ridge = .088 * Math.sin(u * 2.3 + .8);
        const radius = Math.hypot(u, (v - ridge) * 1.48);
        const outline = 1 - soften((radius - .21) / .79);
        const detail = .77 + .12 * Math.cos((v - ridge) * 6);
        const index = (y * canvas.width + x) * 4;
        image.data[index] = 160;
        image.data[index + 1] = 171;
        image.data[index + 2] = 185;
        image.data[index + 3] = 255 * outline * detail;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function cloudsAt(time) {
    return cloudBanks.map(([phase, speed, radius, density], index) => {
      const travel = (phase + time * speed) % 2.05;
      const x = 1.52 - travel;
      const y = .034 + .043 * Math.sin(time * .19 + index * 1.7);
      const fade = soften(travel / .20) * (1 - soften((travel - 1.85) / .20));
      return {x, y, radius, density: density * fade};
    });
  }

  function cloudClarity(clouds, source) {
    const transmission = clouds.reduce((clarity, cloud) =>
      clarity * (1 - cloud.density * bell((source - cloud.x) / (cloud.radius * .62))), 1);
    return .18 + .82 * soften((transmission - .11) / .73);
  }

  function drawCloudLight(ctx, width, height, state) {
    if (!cloudTextures) {
      const layer = cloudCanvas(1, 1);
      cloudTextures = {layer, ctx: layer.getContext('2d'), bank: makeCloudBank(),
        shaft: makeCloudShaft(), inlet: makePrismInlet()};
    }
    const {layer, ctx: sky, bank, shaft} = cloudTextures;
    const time = state.reduced ? 0 : state.seconds;
    const scale = Math.min(1, 440 / width, 380 / height);
    const layerWidth = Math.max(1, Math.round(width * scale));
    const layerHeight = Math.max(1, Math.ceil(height * .67 * scale));
    if (layer.width !== layerWidth || layer.height !== layerHeight) {
      layer.width = layerWidth;
      layer.height = layerHeight;
    }
    const span = Math.min(width, height * .84);
    const motion = state.reduced ? 0 : Math.sin(time * .36) * .035 + Math.sin(time * .17 + .75) * .043;
    const presence = .57 + .31 * state.body + .12 * state.pulse;
    const glow = (.46 + .39 * state.body + .26 * state.pulse) * (1 - state.eclipse * .62);
    const clouds = state.clouds;

    sky.setTransform(scale, 0, 0, scale, 0, 0);
    sky.clearRect(0, 0, layerWidth / scale, layerHeight / scale);
    // Mirror the shallow legacy shafts so the surrounding cloud light also originates left of the glass.
    sky.save();
    sky.translate(width, 0);
    sky.scale(-1, 1);
    for (const cloud of clouds) {
      sky.save();
      sky.translate(width * cloud.x, height * cloud.y);
      sky.rotate(-.23);
      sky.globalAlpha = cloud.density * (.19 + state.mist * .09);
      sky.drawImage(bank, -width * cloud.radius * 1.14, -height * .069, width * cloud.radius * 2.28, height * .18);
      sky.restore();
    }

    const rays = width < height ? cloudPortraitRays : cloudLandscapeRays;
    for (const [index, [entry, slope, reach, breadth, strength, threshold, fan, depth]] of rays.entries()) {
      const phase = time * .31 - index * .78;
      const source = entry + motion + Math.sin(phase) * .096 + state.notes * .063;
      const clarity = cloudClarity(clouds, source);
      const angle = Math.max(Math.PI - .38, Math.min(Math.PI - .13,
        Math.atan2(height * slope * .68, -width) + motion * .39 + fan * .019));
      const origin = Math.max(span * .32, depth > 0 ? width * (1.035 - source) / -Math.cos(angle) : 0);
      const length = Math.hypot(width, height * slope * .68) * reach *
        (.53 + .24 * state.body + .10 * state.pulse) + origin;
      const thickness = span * breadth * (.78 + .31 * state.body + .18 * state.pulse);
      sky.save();
      sky.translate(width * source - Math.cos(angle) * origin, height * depth - Math.sin(angle) * origin);
      sky.rotate(angle);
      sky.globalAlpha = clamp(strength * soften((presence - threshold) / .38) * clarity * glow * .96);
      sky.drawImage(shaft, 0, -thickness / 2, length, thickness);
      sky.restore();
    }

    // Brief shafts from the old cloud-edge pattern appear and recede as gaps pass across the frame.
    if (!state.reduced) {
      for (const [index, cloud] of clouds.entries()) {
        const source = cloud.x + cloud.radius * (index === 1 ? -.69 : .69);
        const inside = soften((source - .30) / .28) * (1 - soften((source - 1.02) / .26));
        const brightness = cloud.density * inside * cloudClarity(clouds, source) * glow * .60;
        if (brightness < .015) continue;
        const angle = Math.PI - .19 - index * .055 + motion * .26;
        const offset = span * .19;
        const thickness = span * (.23 + state.pulse * .065);
        sky.save();
        sky.translate(width * source - Math.cos(angle) * offset, height * .19 - Math.sin(angle) * offset);
        sky.rotate(angle);
        sky.globalAlpha = brightness;
        sky.drawImage(shaft, 0, -thickness / 2, width * .79 + offset, thickness);
        sky.restore();
      }
    }

    sky.restore();
    sky.globalCompositeOperation = 'destination-in';
    const fade = sky.createLinearGradient(0, height * .33, 0, height * .66);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    sky.fillStyle = fade;
    sky.fillRect(0, 0, layerWidth / scale, layerHeight / scale);
    sky.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, 0, 0, layerWidth / scale, layerHeight / scale);
  }

  function drawCloudEntry(ctx, width, height, source, entrance, illumination) {
    // Use the same projected line as the narrow WebGL beam to connect the upper cloud light to the cut face.
    const dx = entrance[0] - source[0];
    if (dx <= .01) return;
    const dy = entrance[1] - source[1];
    const angle = Math.atan2(dy, dx);
    const left = -.055 * width;
    const startY = entrance[1] + (left - entrance[0]) * dy / dx;
    const travel = Math.hypot(entrance[0] - left, entrance[1] - startY);
    const widthAtEdge = Math.min(width, height) * (width < height ? .18 : .24);
    ctx.save();
    ctx.translate(left, startY);
    ctx.rotate(angle);
    ctx.globalAlpha = .16 + illumination * .70;
    ctx.drawImage(cloudTextures.inlet, 0, -widthAtEdge / 2, travel, widthAtEdge);
    ctx.restore();
  }

  function drawWhiteBeam(ctx, source, entry, unit, power) {
    const glow = ctx.createLinearGradient(source[0], source[1], entry[0], entry[1]);
    glow.addColorStop(0, 'rgba(255,255,255,0.02)');
    glow.addColorStop(.55, `rgba(255,255,255,${.40 * power})`);
    glow.addColorStop(1, `rgba(255,255,255,${.96 * power})`);
    line(ctx, source, entry, `rgba(97,119,150,${power * .11})`, unit * .030);
    line(ctx, source, entry, glow, Math.max(1, unit * .016));
  }

  function spectrumRays(entry, pitch, azimuth, spread, pulse, body) {
    const aperture = .17 + spread * .054 + pulse * .13;
    const direction = normalize([1, pitch - .044, azimuth - aperture * .40]);
    const reach = Math.min(.97, .79 + body * .12 + pulse * .12);
    return spectrum.map(([index]) => {
      const {exit, landing} = tracePrism(entry, direction, index);
      return {exit, end: landing && exit.map((value, axis) => mix(value, landing[axis], reach))};
    });
  }

  function reflectedLights(state, portrait) {
    // Start on the right refracting face, at two different depths.
    const colorY = .71;
    const whiteY = .88;
    return {
      colorStart: [prismHalfWidth - faceSlope * colorY + .022, colorY, .13],
      colorEnd: [portrait ? 1.30 : 1.63, .67 + state.echo * .035, -.12],
      whiteStart: [prismHalfWidth - faceSlope * whiteY + .022, whiteY, -.05],
      whiteEnd: [portrait ? 1.14 : 1.48, 1.22 + state.white * .095, -.26]
    };
  }

  function drawAirSpectrum(ctx, project, rays, power) {
    for (let i = 1; i < rays.length; i++) {
      const a = rays[i - 1];
      const b = rays[i];
      if (!a.end || !b.end) continue;
      const start = project(...a.exit);
      const end = project(...a.end);
      const color = spectrum[i][1];
      const glow = ctx.createLinearGradient(...start, ...end);
      glow.addColorStop(0, `rgba(${color},0)`);
      glow.addColorStop(.17, `rgba(${color},${power * .63})`);
      glow.addColorStop(.58, `rgba(${color},${power * .79})`);
      glow.addColorStop(1, `rgba(${color},0)`);
      polygon(ctx, [start, end, project(...b.end), project(...b.exit)], glow);
    }
  }

  const transmission = document.createElement('canvas');
  const transmissionCtx = transmission.getContext('2d', {alpha: false});

  function drawGlass(ctx, project, unit, energy, entry, exit) {
    const left = project(-prismHalfWidth, 0, prismHalfDepth);
    const peak = project(0, prismHeight, prismHalfDepth);
    const right = project(prismHalfWidth, 0, prismHalfDepth);
    const backLeft = project(-prismHalfWidth, 0, -prismHalfDepth);
    const backPeak = project(0, prismHeight, -prismHalfDepth);
    const backRight = project(prismHalfWidth, 0, -prismHalfDepth);
    const front = [left, peak, right];
    const flank = [peak, backPeak, backRight, right];
    const middle = blendPoint(peak, blendPoint(left, right, .5), .68);

    // Resample a compact patch of the actual illuminated background through the glass faces.
    const sx = Math.max(0, Math.floor(left[0] - unit * .27));
    const sy = Math.max(0, Math.floor(backPeak[1] - unit * .22));
    const sw = Math.min(ctx.canvas.width - sx, Math.ceil(backRight[0] - sx + unit * .31));
    const sh = Math.min(ctx.canvas.height - sy, Math.ceil(right[1] - sy + unit * .24));
    const sampleWidth = Math.ceil(sw * .62);
    const sampleHeight = Math.ceil(sh * .62);
    if (transmission.width !== sampleWidth || transmission.height !== sampleHeight) {
      transmission.width = sampleWidth;
      transmission.height = sampleHeight;
    }
    transmissionCtx.drawImage(ctx.canvas, sx, sy, sw, sh, 0, 0, sampleWidth, sampleHeight);

    ctx.save();
    polygon(ctx, flank, 'rgba(245,249,251,0)');
    ctx.clip();
    ctx.drawImage(transmission, sx + unit * .12, sy + unit * .17, sw, sh);
    const side = ctx.createLinearGradient(...peak, ...backRight);
    side.addColorStop(0, 'rgba(96,112,126,.50)');
    side.addColorStop(.26, 'rgba(255,255,255,.73)');
    side.addColorStop(.47, 'rgba(245,250,252,.06)');
    side.addColorStop(.76, 'rgba(227,233,239,.15)');
    side.addColorStop(1, 'rgba(67,85,104,.50)');
    polygon(ctx, flank, side);
    ctx.restore();

    ctx.save();
    polygon(ctx, front, 'rgba(245,249,251,0)');
    ctx.clip();
    ctx.transform(1, -.09, -.13, 1, middle[1] * .13, middle[0] * .09);
    ctx.drawImage(transmission, sx - unit * .12, sy + unit * .11, sw, sh);
    ctx.restore();

    const panel = ctx.createLinearGradient(...peak, ...blendPoint(left, right, .5));
    panel.addColorStop(0, 'rgba(120,135,148,.27)');
    panel.addColorStop(.31, 'rgba(221,235,240,.10)');
    panel.addColorStop(.63, 'rgba(255,255,255,.05)');
    panel.addColorStop(.87, 'rgba(248,251,253,.31)');
    panel.addColorStop(1, 'rgba(103,122,140,.24)');
    polygon(ctx, front, panel);

    ctx.save();
    polygon(ctx, front, 'rgba(245,249,251,0)');
    ctx.clip();
    line(ctx, backLeft, backPeak, 'rgba(93,111,130,.25)', unit * .009);
    line(ctx, backLeft, backRight, 'rgba(89,110,131,.16)', unit * .010);
    const glint = ctx.createLinearGradient(...left, ...right);
    glint.addColorStop(0, 'rgba(255,255,250,0)');
    glint.addColorStop(.46, 'rgba(255,255,251,.83)');
    glint.addColorStop(.78, 'rgba(255,255,252,.32)');
    glint.addColorStop(1, 'rgba(255,255,255,0)');
    polygon(ctx, [blendPoint(left, peak, .33), blendPoint(right, peak, .34),
      blendPoint(right, peak, .26), blendPoint(left, peak, .25)], glint);
    ctx.restore();

    line(ctx, entry, exit, `rgba(255,255,255,${energy * .49})`, unit * .013);
    polygon(ctx, [left, peak, blendPoint(peak, middle, .052), blendPoint(left, middle, .041)],
      'rgba(255,255,253,.82)');
    polygon(ctx, [peak, right, blendPoint(right, middle, .062), blendPoint(peak, middle, .045)],
      'rgba(250,253,255,.80)');
    polygon(ctx, [left, right, blendPoint(right, middle, .062), blendPoint(left, middle, .047)],
      'rgba(66,84,103,.28)');
    line(ctx, peak, backPeak, 'rgba(255,255,255,.96)', Math.max(.65, unit * .009));
    line(ctx, backPeak, backRight, 'rgba(84,101,117,.51)', Math.max(.65, unit * .008));
    line(ctx, left, blendPoint(left, right, .64), 'rgba(255,255,251,.84)', Math.max(.65, unit * .010));
    shade(ctx, exit, unit * .17, unit * .13, '255,255,248', energy * .56);
  }

  function readCue(time, reduced) {
    const seconds = Number.isFinite(time) ? Math.max(0, time) : 0;
    let index = cues.length - 1;
    while (index > 0 && seconds < cues[index][0]) index--;
    const [start, cue, toEnergy, toSpread, toMist, duration] = cues[index];
    const [, , fromEnergy, fromSpread, fromMist] = cues[Math.max(0, index - 1)];
    const transition = soften((seconds - start) / duration);
    const opening = mix(fromEnergy, toEnergy, transition);
    const spread = mix(fromSpread, toSpread, transition);
    const mist = mix(fromMist, toMist, transition);
    const level = envelopeAt(seconds);
    const [bass, body, mid, treble] = HUE_MORE_BANDS.map(curve => audioCurveAt(curve, seconds));
    const beat = beatAt(seconds, reduced);
    const motion = mid - audioCurveAt(HUE_MORE_BANDS[2], Math.max(0, seconds - .53));
    const notes = reduced ? 0 : melodyAt(seconds) * .46 + motion * .92;
    const eclipse = soften((seconds - 104.27) / 4.5) * (1 - soften((seconds - 131.05) / 3.1));
    const returnLight = soften((seconds - 132.85) / .16) * (1 - soften((seconds - 135.3) / 4.6));
    const returnAccent = accentAt(returnHits, seconds, .04, .14, .72);
    const coda = soften((seconds - 207) / 11);
    const intro = .38 + .62 * soften((seconds - 12.65) / 2.9);
    const pulse = Math.pow(beat, .84) * (.66 + bass * .34);
    const darkGlints = accentAt(eclipseHits, seconds, 0, .065, .29);
    const edge = clamp(.16 * treble + .54 * pulse + .63 * darkGlints +
      .27 * coda * beat);
    const motionGain = reduced ? .38 : 1;
    const echo = accentAt(echoHits, seconds, .17, .14, .68) * motionGain;
    const white = accentAt(whiteHits, seconds, .35, .12, .66) * motionGain;
    const finale = soften((seconds - 175.67) / 3.5) * (1 - soften((seconds - 190) / 6));
    const clouds = cloudsAt(reduced ? 0 : seconds);
    const cloudGap = cloudClarity(clouds, .88);
    const wakeGap = soften((seconds - 42.90) / 1.1) * (1 - soften((seconds - 49.2) / 3.0));
    const refrainGap = soften((seconds - 132.36) / .52) * (1 - soften((seconds - 135.4) / 3.8));
    const illumination = clamp(mix(.36 + .52 * cloudGap, .98, Math.max(wakeGap * .64, refrainGap)) *
      (1 - eclipse * .64 * (1 - refrainGap)) + darkGlints * .19);
    const power = clamp((.06 + opening * .18 + level * .085 + bass * .115 + body * .14 +
      pulse * .65 + returnLight * .29 + returnAccent * .25 + finale * .125) *
      intro * (1 - eclipse * .88) * (1 - coda * .98));
    return {seconds, cue, spread, mist, notes, eclipse, pulse, body, mid, edge, clouds, illumination,
      echo, white, finale, power, returnLight, reduced};
  }

  function opticsAt(state, portrait) {
    const {notes, pulse, returnLight, finale} = state;
    const entryHeight = .67 + notes * .04;
    const entry = [-prismHalfWidth + faceSlope * entryHeight, entryHeight, -.14];
    const pitch = (portrait ? .163 : .206) + notes * .033 + state.body * .025 +
      pulse * .102 + returnLight * .034 + finale * (.018 + state.mid * .025);
    const azimuth = .16 + notes * .053;
    return {entry, pitch, azimuth, incoming: normalize([1, pitch, azimuth])};
  }

  window.__drawHueCaustic = function (ctx, width, height, time, _bass, reduced) {
    const state = readCue(time, reduced);
    const {seconds, cue, spread, mist, notes, eclipse, pulse, power} = state;
    const webGL = prismRig && prismRig.root.visible && ctx.canvas === prismRig.texture.image;
    const pure = document.body.classList.contains('hue-prism-only');
    const portrait = width < height;
    const unit = Math.min(width * (portrait ? .302 : .235), height * (pure ? .315 : .222));
    const center = width * (portrait ? (pure ? .41 : .48) : (pure ? .49 : .66));
    const ground = height * (portrait ? (pure ? .50 : .39) : (pure ? .61 : .48));
    const yaw = (portrait ? .35 : .21) + (reduced ? 0 : .057 * Math.sin(seconds * .38) + notes * .036);
    const cosine = Math.cos(yaw);
    const sine = Math.sin(yaw);
    const project = (x, y, z) => [
      center + (x * cosine - z * sine) * unit,
      ground + ((x * sine + z * cosine) * (portrait ? .54 : .45) - y * .91) * unit
    ];
    const horizon = ground - unit * .44;
    const {entry, pitch, azimuth, incoming} = opticsAt(state, portrait);
    const ray = tracePrism(entry, incoming, 1.512);
    const entrance = project(...entry);
    const source = project(...move(entry, incoming, -width / unit * .80));
    const exit = project(...ray.exit);

    ctx.save();
    const background = ctx.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, '#f8f9fb');
    background.addColorStop(clamp((horizon - unit * .13) / height), webGL ? '#f1f4f7' : '#e8edf1');
    background.addColorStop(clamp((horizon + unit * .12) / height), webGL ? '#e9edf1' : '#e1e7ec');
    background.addColorStop(clamp((ground + unit * .56) / height), webGL ? '#f2f4f6' : '#eef1f4');
    background.addColorStop(1, '#ffffff');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    shade(ctx, [center, ground - unit * .49], unit * 2.23, unit * 1.51, '86,108,130',
      (webGL ? .11 : .16) + eclipse * .15);
    shade(ctx, [center - unit * .74, horizon - unit * .26], unit * 1.95, unit * .49, '255,255,255',
      .53 + mist * .21);
    drawCloudLight(ctx, width, height, state);
    if (webGL && prismRig.hasLightPath) {
      const a = prismRig.sourceUv;
      const b = prismRig.entryUv;
      drawCloudEntry(ctx, width, height, [(a.x + 1) * width * .5, (1 - a.y) * height * .5],
        [(b.x + 1) * width * .5, (1 - b.y) * height * .5], state.illumination);
    } else {
      drawCloudEntry(ctx, width, height, source, entrance, state.illumination);
    }
    if (webGL) {
      // A soft boundary in the studio light continues on both sides of the refracting glass.
      const drift = reduced ? 0 : Math.sin(seconds * .23 + .8) * unit * .045 + notes * unit * .04;
      ctx.save();
      ctx.translate(center, horizon - unit * .04 + drift);
      ctx.rotate(.10);
      shade(ctx, [0, -.12 * unit], unit * 2.47, unit * .23, '255,255,254', .70);
      shade(ctx, [.21 * unit, .13 * unit], unit * 2.07, unit * .115, '102,134,161', .136 + mist * .015);
      ctx.restore();
      prismRig.texture.needsUpdate = true;
    } else {
      shade(ctx, project(.03, 0, .27), unit * .96, unit * .19, '53,66,83', .36 + eclipse * .05);
      shade(ctx, project(0, 0, .13), unit * .73, unit * .066, '47,61,76', .21);
      drawWhiteBeam(ctx, source, entrance, unit, (.39 + power * .61) * (.28 + .72 * state.illumination));
      drawAirSpectrum(ctx, project, spectrumRays(entry, pitch, azimuth, spread, pulse, state.body),
        power * (.47 + .53 * state.illumination));
      if (state.echo > .002 || state.white > .002) {
        const reflected = reflectedLights(state, portrait);
        line(ctx, project(...reflected.colorStart), project(...reflected.colorEnd),
          `rgba(158,143,214,${state.echo * .50})`, unit * .039);
        line(ctx, project(...reflected.whiteStart), project(...reflected.whiteEnd),
          `rgba(248,251,255,${state.white * .78})`, unit * .021);
      }
      drawGlass(ctx, project, unit, .30 + power * .70, entrance, exit);
    }

    const white = ctx.createLinearGradient(0, height * .78, 0, height * .90);
    white.addColorStop(0, 'rgba(255,255,255,0)');
    white.addColorStop(1, '#fff');
    ctx.fillStyle = white;
    ctx.fillRect(0, height * .78, width, height * .22);
    ctx.restore();
    return cue;
  };

  let prismRig;
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glassVertex = `
    varying vec3 samplePoint;
    varying vec3 faceNormal;
    void main() {
      samplePoint = position;
      faceNormal = normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `;
  const glassFragment = `
    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;
    uniform sampler2D studio;
    uniform vec3 eye;
    uniform vec3 entry;
    uniform vec3 exitPoint;
    uniform float opacity;
    uniform float energy;
    uniform float strike;
    uniform float cloudLight;
    uniform float glintSweep;
    uniform vec2 pixel;
    varying vec3 samplePoint;
    varying vec3 faceNormal;
    void exitPlane(vec3 p, vec3 ray, vec3 n, float plane, inout float depth, inout vec3 normal) {
      float slope = dot(n, ray);
      if (slope <= .0001) return;
      float hit = (plane - dot(n, p)) / slope;
      if (hit > .001 && hit < depth) {
        depth = hit;
        normal = normalize(n);
      }
    }
    void traceExit(vec3 p, vec3 ray, out float depth, out vec3 normal) {
      depth = 1.6;
      normal = vec3(0., 0., -1.);
      exitPlane(p, ray, vec3(1., .5798, 0.), .69, depth, normal);
      exitPlane(p, ray, vec3(-1., .5798, 0.), .69, depth, normal);
      exitPlane(p, ray, vec3(0., -1., 0.), 0., depth, normal);
      exitPlane(p, ray, vec3(0., 0., 1.), .29, depth, normal);
      exitPlane(p, ray, vec3(0., 0., -1.), .29, depth, normal);
    }
    vec2 screenPoint(vec3 p) {
      vec4 pos = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      return pos.xy / pos.w * .5 + .5;
    }
    float rayDistance(vec2 o, vec2 d, vec2 p) {
      float lengthSquared = dot(d, d);
      return length((p - o) - d * clamp(dot(p - o, d) / max(lengthSquared, .00001), 0., 1.));
    }
    float softLight(float distance) {
      return exp(-distance * distance);
    }
    void main() {
      vec3 n = normalize(faceNormal);
      vec3 view = normalize(samplePoint - eye);
      vec3 glassRay = refract(view, n, 1. / 1.515);
      float thickness;
      vec3 exitNormal;
      traceExit(samplePoint, glassRay, thickness, exitNormal);
      vec3 through = samplePoint + glassRay * thickness;
      vec3 outgoing = refract(glassRay, -exitNormal, 1.515);
      if (dot(outgoing, outgoing) < .01) {
        vec3 bounced = reflect(glassRay, exitNormal);
        through += bounced * .005;
        traceExit(through, bounced, thickness, exitNormal);
        through += bounced * thickness;
        outgoing = refract(bounced, -exitNormal, 1.515);
        if (dot(outgoing, outgoing) < .01) outgoing = bounced;
      }
      vec2 projected = screenPoint(samplePoint);
      float portrait = step(pixel.y, pixel.x);
      float lower = 1. - smoothstep(.025, .24, samplePoint.y);
      float frontBase = portrait * lower * smoothstep(.35, .90, abs(n.z));
      vec2 offset = screenPoint(through + outgoing * .63) - projected;
      // Preserve the horizontal distortion while softening the upward return from the bottom facet.
      offset.y *= 1. - frontBase * .83;
      vec2 uv = clamp(projected + clamp(offset, vec2(-.15, -.10), vec2(.15, .10)), pixel, 1. - pixel);
      vec3 sceneColor = texture2D(studio, uv).rgb;
      vec3 reflection = reflect(view, n);
      float rim = pow(1. - clamp(dot(-view, n), 0., 1.), 4.2);
      float side = 1. - smoothstep(.12, .92, abs(n.z));
      float softbox = softLight((reflection.y - .48 + .26 * samplePoint.x) / .32)
        * softLight((samplePoint.y - .89 - .32 * samplePoint.x) / .40);
      float bevel = smoothstep(.04, .24, abs(n.z)) * (1. - smoothstep(.75, .99, abs(n.z)));
      float foot = exp(-max(0., samplePoint.y) * 24.);
      float edgeReflection = softLight((samplePoint.y - .71 + .86 * samplePoint.z
        + .62 * (reflection.y - .70)) * 8.6);
      float edgeWindow = softLight((samplePoint.z + .13 - .16 * reflection.x) * 4.1);
      float edgeSide = smoothstep(-.08, .08, samplePoint.x);
      float glintHeight = mix(.32 + .58 * glintSweep, .90 - .57 * glintSweep, edgeSide);
      float sweepLight = softLight((samplePoint.y - glintHeight) * 6.7) *
        mix(.36 + .41 * (1. - glintSweep), .35 + .43 * glintSweep, edgeSide);
      float footCorner = softLight((abs(samplePoint.x) - .645) * 25.) *
        softLight((samplePoint.y - .023) * 42.) * smoothstep(.10,.29,samplePoint.z);
      float polish = 1. - portrait * lower * (.66 - .22 * footCorner);
      float glint = bevel * (.17 + .30 * softbox + .18 * edgeReflection + sweepLight * .51) * polish;
      vec3 color = mix(sceneColor, vec3(.41,.47,.54), rim * .105 + foot * (.16 - .078 * frontBase) + side * .069);
      color = mix(color, vec3(1.,.997,.986),
        clamp((softbox * (.11 + .18 * side) + edgeReflection * edgeWindow * side * .28) * polish +
          glint + footCorner * portrait * .16, 0., .89));

      vec2 lead = screenPoint(entry);
      vec2 tail = screenPoint(exitPoint);
      vec2 pixelCenter = projected / pixel;
      float ink = rayDistance(lead / pixel, (tail - lead) / pixel, pixelCenter);
      float beam = softLight(ink * .68) * (.27 + energy * .29) * (.31 + .69 * cloudLight);
      vec2 farLeft = screenPoint(vec3(-.69, .015, -.29));
      vec2 nearBase = screenPoint(vec3(.31, .015, -.29));
      float rear = rayDistance(farLeft / pixel, (nearBase - farLeft) / pixel, pixelCenter);
      color = mix(color, vec3(.63,.69,.74), softLight(rear * .72) * .12 * (1. - side));
      vec2 edgeStart = screenPoint(vec3(-.66, .035, .29));
      vec2 edgeTip = screenPoint(vec3(-.014, 1.16, .29));
      float cut = rayDistance(edgeStart / pixel, (edgeTip - edgeStart) / pixel, pixelCenter);
      float ridge = smoothstep(.17, .75, samplePoint.y);
      float tip = softLight((1.19 - samplePoint.y) * 13.) * softLight(samplePoint.x * 13.);
      float coolEdge = softLight(cut * .48) * ridge * .30 + tip * .11;
      color = mix(color, vec3(.54,.64,.74), coolEdge * portrait);
      float edgeLight = softLight(cut * .85) * softLight((samplePoint.y - .78) * 2.6);
      vec2 rightStart = screenPoint(vec3(.66, .035, .29));
      float rightCut = rayDistance(rightStart / pixel, (edgeTip - rightStart) / pixel, pixelCenter);
      float movingHighlight = softLight(min(cut, rightCut) * .71) * sweepLight;
      color = mix(color, vec3(.977,.986,1.), clamp(edgeLight * (.34 - .18 * portrait) +
        movingHighlight * .37, 0., .72));
      vec2 hotspot = (projected - tail) / pixel.y;
      hotspot.x *= pixel.y / pixel.x;
      float bloom = softLight(length(hotspot) * .34) * (.14 + energy * .21);
      float spark = softLight(length(hotspot) * .91) * (.18 + strike * .39);
      vec2 incoming = (projected - lead) / pixel;
      float entryGlow = softLight(length(incoming) * .44) * cloudLight * (.23 + .28 * strike);
      color = mix(color, vec3(1.,.995,.968), clamp(beam + entryGlow + (bloom + spark) * (.57 + .43 * cloudLight), 0., .95));
      gl_FragColor = vec4(color, opacity);
    }
  `;
  const shadowFragment = `
    uniform float opacity;
    varying vec3 samplePoint;
    void main() {
      vec2 p = vec2(samplePoint.x * 1.7, (samplePoint.z - .055) * 4.6);
      float contact = exp(-dot(p, p)) * .26;
      gl_FragColor = vec4(.34, .39, .45, contact * opacity);
    }
  `;
  const beamVertex = `
    attribute vec3 lightColor;
    attribute float lightKind;
    varying vec3 color;
    varying vec2 beamUv;
    varying float kind;
    void main() {
      color = lightColor;
      beamUv = uv;
      kind = lightKind;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `;
  const beamFragment = `
    uniform float opacity;
    uniform float power;
    uniform float strike;
    uniform float echo;
    uniform float whiteEcho;
    uniform float cloudLight;
    varying vec3 color;
    varying vec2 beamUv;
    varying float kind;
    void main() {
      float across = beamUv.y * 2. - 1.;
      float edge = abs(across);
      float pixelSpan = fwidth(across);
      if (kind > .5) {
        float pure = step(1.5, kind);
        float edgeFade = 1. - smoothstep(.39,.99,edge);
        float distanceFade = smoothstep(0., .09, beamUv.x) *
          (1. - smoothstep(.30 + .23 * pure, 1., beamUv.x));
        // Broaden the white core over a pixel-sized interval as the thin strip recedes.
        float filterWidth = 1. + pixelSpan * pixelSpan * 1.15;
        float whiteCore = exp(-edge * edge * (7. / filterWidth)) / sqrt(filterWidth);
        float halo = exp(-edge * edge * 2.6);
        vec3 reflected = mix(color, mix(vec3(.73,.80,.89), vec3(1.,1.,1.), whiteCore), pure);
        float reflectivity = mix(echo * .63, whiteEcho * (.23 * halo + whiteCore * .75), pure);
        gl_FragColor = vec4(reflected, reflectivity * edgeFade * distanceFade * opacity * (.71 + .29 * cloudLight));
        return;
      }
      float white = step(.98, color.g) * step(.98, color.b);
      float core = mix(1. - smoothstep(.68, 1., edge),
        exp(-edge * edge * 12.) * (1. - smoothstep(.71, 1., edge)), white);
      float ends = mix(smoothstep(0., .075, beamUv.x) * (1. - smoothstep(.57, 1., beamUv.x)),
        smoothstep(0., .62, beamUv.x), white);
      float bright = power * (.52 + .16 * strike);
      float through = mix(.48 + .52 * cloudLight, .28 + .72 * cloudLight, white);
      gl_FragColor = vec4(color, core * ends * opacity * through * mix(bright, .29 + power * .44, white));
    }
  `;

  function makePrismRig(THREE, scene, canvas) {
    const root = new THREE.Group();
    root.name = 'hue-more-prism-stage';
    root.visible = false;
    const stage = new THREE.Group();
    const prism = new THREE.Group();
    root.add(stage);
    stage.add(prism);
    stage.rotation.x = .40;
    scene.add(root);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    const shape = new THREE.Shape();
    shape.moveTo(-prismHalfWidth, 0);
    shape.lineTo(prismHalfWidth, 0);
    shape.lineTo(0, prismHeight);
    shape.closePath();
    const bevel = .015;
    const shapeGeometry = new THREE.ExtrudeGeometry(shape, {
      depth: prismHalfDepth * 2 - bevel * 2, bevelEnabled: true,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 1
    });
    shapeGeometry.translate(0, bevel, -prismHalfDepth + bevel);
    const opacity = {value: 0};
    const power = {value: 0};
    const strike = {value: 0};
    const edgeLight = {value: 0};
    const echo = {value: 0};
    const whiteEcho = {value: 0};
    const cloudLight = {value: .5};
    const glintSweep = {value: .45};
    const solid = new THREE.Mesh(shapeGeometry, new THREE.ShaderMaterial({
      vertexShader: glassVertex, fragmentShader: glassFragment, transparent: true,
      uniforms: {studio: {value: texture}, eye: {value: new THREE.Vector3()}, pixel: {value: new THREE.Vector2()},
        entry: {value: new THREE.Vector3()}, exitPoint: {value: new THREE.Vector3()}, opacity, energy: power,
        strike: edgeLight, cloudLight, glintSweep}
    }));
    solid.name = 'hue-more-prism-glass';
    solid.renderOrder = -3;
    prism.add(solid);

    const shadowGeometry = new THREE.PlaneGeometry(3.8, 1.8);
    shadowGeometry.rotateX(-Math.PI / 2);
    const shadow = new THREE.Mesh(shadowGeometry, new THREE.ShaderMaterial({
      vertexShader: glassVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false,
      uniforms: {opacity}
    }));
    shadow.name = 'hue-more-prism-shadow';
    shadow.renderOrder = -5;
    prism.add(shadow);

    const colors = spectrum.map(([, rgb]) => new THREE.Vector3(...rgb.split(',').map(value => Number(value) / 255)));
    const echoTints = [
      new THREE.Vector3(.88, .64, .59), new THREE.Vector3(.61, .76, .86), new THREE.Vector3(.57, .46, .79)
    ];
    const count = (spectrum.length + 3) * 6;
    const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    positions.setUsage(THREE.DynamicDrawUsage);
    const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    const beamColors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const beamKinds = new THREE.BufferAttribute(new Float32Array(count), 1);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('uv', uv);
    geometry.setAttribute('lightColor', beamColors);
    geometry.setAttribute('lightKind', beamKinds);
    for (let i = 0; i < count; i++) {
      const strip = Math.floor(i / 6);
      const corner = i % 6;
      const opposite = corner === 2 || corner >= 4 ? 1 : 0;
      const isSpectrum = strip > 0 && strip < colors.length;
      const echoTint = strip - colors.length + opposite;
      const isEcho = strip >= colors.length && strip < colors.length + 2;
      const color = isSpectrum ? colors[strip - 1 + opposite] : isEcho ? echoTints[echoTint] : null;
      const across = isSpectrum ? (strip - 1 + opposite) / (colors.length - 1) : isEcho ? echoTint / 2 : opposite;
      uv.setXY(i, corner === 1 || corner === 2 || corner === 4 ? 1 : 0, across);
      beamColors.setXYZ(i, color ? color.x : 1, color ? color.y : 1, color ? color.z : 1);
      beamKinds.setX(i, isEcho ? 1 : strip > colors.length ? 2 : 0);
    }
    const beam = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      vertexShader: beamVertex, fragmentShader: beamFragment, transparent: true,
      extensions: {derivatives: true},
      side: THREE.DoubleSide, depthWrite: false, uniforms: {opacity, power, strike, echo, whiteEcho, cloudLight}
    }));
    beam.name = 'hue-more-prism-beams';
    beam.frustumCulled = false;
    beam.renderOrder = -4;
    prism.add(beam);
    return {root, stage, prism, solid, texture, positions, opacity, power, strike, edgeLight, echo, whiteEcho, cloudLight, glintSweep,
      localEye: new THREE.Vector3(), sourceUv: new THREE.Vector3(), entryUv: new THREE.Vector3(),
      hasLightPath: false, blend: 0, lastFrame: -Infinity};
  }

  function placeBeam(positions, index, start, end, startWidth, endWidth) {
    const offset = index * 6;
    positions.setXYZ(offset, start[0], start[1] - startWidth, start[2]);
    positions.setXYZ(offset + 1, end[0], end[1] - endWidth, end[2]);
    positions.setXYZ(offset + 2, end[0], end[1] + endWidth, end[2]);
    positions.setXYZ(offset + 3, start[0], start[1] - startWidth, start[2]);
    positions.setXYZ(offset + 4, end[0], end[1] + endWidth, end[2]);
    positions.setXYZ(offset + 5, start[0], start[1] + startWidth, start[2]);
  }

  function placeSpectralBand(positions, index, redward, violetward) {
    const offset = index * 6;
    positions.setXYZ(offset, ...redward.exit);
    positions.setXYZ(offset + 1, ...redward.end);
    positions.setXYZ(offset + 2, ...violetward.end);
    positions.setXYZ(offset + 3, ...redward.exit);
    positions.setXYZ(offset + 4, ...violetward.end);
    positions.setXYZ(offset + 5, ...violetward.exit);
  }

  window.__syncHueMorePrismScene = function (THREE, scene, camera, active, opacity, mobile, renderer, time) {
    if (!active || opacity < .001 || !renderer) {
      if (prismRig) {
        prismRig.root.visible = false;
        prismRig.lastFrame = -Infinity;
      }
      return;
    }
    const canvas = document.getElementById('huePrismVisual');
    if (!canvas) return;
    const r = prismRig || (prismRig = makePrismRig(THREE, scene, canvas));
    const now = performance.now();
    const portrait = camera.aspect < 1;
    const pure = document.body.classList.contains('hue-prism-only') ? 1 : 0;
    const elapsed = Math.min(.055, (now - r.lastFrame) / 1000);
    r.blend = !r.root.visible ? pure : mix(r.blend, pure, 1 - Math.exp(-elapsed * 5.5));
    r.root.visible = true;

    const depth = Math.max(16, camera.position.length()) * 1.74;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * depth / (camera.zoom || 1);
    const halfW = halfH * camera.aspect;
    const centerX = portrait ? mix(.18, -.26, r.blend) : mix(.31, -.025, r.blend);
    const centerY = portrait ? mix(.22, -.02, r.blend) : mix(.07, -.24, r.blend);
    const scale = Math.min(halfW * (portrait ? .56 : .48), halfH * mix(.41, .58, r.blend));
    r.root.position.set(centerX * halfW, centerY * halfH, -depth).applyQuaternion(camera.quaternion).add(camera.position);
    r.root.quaternion.copy(camera.quaternion);
    r.root.scale.setScalar(scale);
    r.stage.rotation.x = portrait ? .44 : .36;

    // The stage placement follows the camera. All light positions share the prism's local frame.
    if (now - r.lastFrame >= (mobile ? 40 : 24)) {
      const state = readCue(time, prefersReduced.matches);
      const {entry, pitch, azimuth, incoming} = opticsAt(state, portrait);
      r.prism.rotation.y = (portrait ? -.32 : -.24)
        + (state.reduced ? 0 : Math.sin(state.seconds * .43) * .068 + state.notes * .043);
      r.solid.material.uniforms.entry.value.fromArray(entry);
      const spreadPulse = Math.pow(beatAt(Math.max(0, state.seconds - .062), state.reduced), .84);
      const rays = spectrumRays(entry, pitch, azimuth, state.spread, spreadPulse, state.body * (.58 + .42 * state.illumination));
      r.solid.material.uniforms.exitPoint.value.fromArray(rays[spectrum.length >> 1].exit);
      placeBeam(r.positions, 0, move(entry, incoming, -9), entry, .013, .014);
      const empty = {exit: entry, end: entry};
      for (let i = 1; i < rays.length; i++) {
        const a = rays[i - 1];
        const b = rays[i];
        if (a.end && b.end) placeSpectralBand(r.positions, i, a, b);
        else placeSpectralBand(r.positions, i, empty, empty);
      }
      if (state.echo > .002 || state.white > .002) {
        const reflected = reflectedLights(state, portrait);
        const echoRays = [-1, 0, 1].map(band => ({
          exit: reflected.colorStart.map((v, axis) => axis === 1 ? v + band * .008 : v),
          end: reflected.colorEnd.map((v, axis) => axis === 1 ? v + band * (.058 + .03 * state.echo) : v)
        }));
        placeSpectralBand(r.positions, spectrum.length, echoRays[0], echoRays[1]);
        placeSpectralBand(r.positions, spectrum.length + 1, echoRays[1], echoRays[2]);
        placeBeam(r.positions, spectrum.length + 2, reflected.whiteStart, reflected.whiteEnd, .021, .024);
      }
      r.positions.needsUpdate = true;
      r.power.value = state.power;
      r.strike.value = state.pulse;
      r.edgeLight.value = state.edge;
      r.echo.value = state.echo;
      r.whiteEcho.value = state.white;
      r.cloudLight.value = state.illumination;
      r.glintSweep.value = state.reduced ? .45 : .5 + .43 * Math.sin(state.seconds * .43 + .62);
      r.lastFrame = now;
    }
    r.opacity.value = opacity;
    r.solid.material.uniforms.pixel.value.set(1 / Math.max(1, canvas.width), 1 / Math.max(1, canvas.height));
    r.root.updateMatrixWorld(true);
    r.sourceUv.fromBufferAttribute(r.positions, 0).lerp(r.localEye.fromBufferAttribute(r.positions, 5), .5);
    r.entryUv.fromBufferAttribute(r.positions, 1).lerp(r.localEye.fromBufferAttribute(r.positions, 2), .5);
    r.prism.localToWorld(r.sourceUv).project(camera);
    r.prism.localToWorld(r.entryUv).project(camera);
    r.hasLightPath = r.entryUv.x > r.sourceUv.x;
    r.localEye.copy(camera.position);
    r.solid.worldToLocal(r.localEye);
    r.solid.material.uniforms.eye.value.copy(r.localEye);
  };
})();

// Measured from audio/02.mp3 using 10ms FFT hops and separate low/high onset detection.
// Each pair is [centiseconds from playback start, strength from 0 to 100].
const HUE_IRIS_AUDIO_EVENTS = {
  low: [
    [346,36], [490,43], [632,33], [724,39], [883,37], [965,49], [1103,50], [1136,37],
    [1260,32], [1390,32], [1483,35], [1514,42], [1627,36], [1701,34], [1861,44], [1893,37],
    [1924,32], [2114,47], [2177,32], [2210,100], [2272,100], [2320,100], [2367,100], [2414,87],
    [2446,100], [2478,100], [2526,100], [2557,100], [2587,66], [2619,100], [2667,100], [2697,100],
    [2747,100], [2778,100], [2823,75], [2858,100], [2887,90], [2921,100], [2950,100], [3030,100],
    [3074,78], [3124,95], [3171,100], [3202,81], [3233,100], [3265,71], [3330,100], [3363,89],
    [3394,100], [3455,100], [3535,100], [3566,87], [3612,70], [3644,100], [3676,100], [3706,100],
    [3757,100], [3788,62], [3834,94], [3866,100], [3898,100], [3930,66], [3960,100], [4041,100],
    [4086,87], [4133,90], [4213,100], [4262,69], [4293,82], [4357,100], [4388,100], [4483,100],
    [4561,100], [4640,100], [4708,61], [4748,75], [4799,98], [4861,100], [4909,100], [4988,100],
    [5019,69], [5067,100], [5131,80], [5162,92], [5210,88], [5304,100], [5365,100], [5414,100],
    [5494,100], [5526,69], [5571,100], [5635,68], [5666,79], [5826,100], [5873,100], [5919,100],
    [5961,82], [6001,90], [6032,93], [6078,100], [6125,81], [6171,100], [6236,100], [6266,100],
    [6314,91], [6376,64], [6425,100], [6503,82], [6535,86], [6581,100], [6647,69], [6679,100],
    [6757,67], [6789,66], [6820,100], [6882,59], [6930,100], [7011,91], [7043,86], [7088,100],
    [7151,68], [7184,100], [7215,68], [7249,100], [7279,100], [7310,76], [7341,100], [7387,66],
    [7435,100], [7514,100], [7546,97], [7594,98], [7673,100], [7766,75], [7798,59], [7828,100],
    [7940,98], [8018,100], [8051,88], [8098,100], [8146,85], [8192,100], [8239,100], [8286,88],
    [8317,91], [9315,69], [10136,100], [10168,100], [10200,100], [10231,100], [10262,100], [10307,100],
    [10357,100], [10389,100], [10418,54], [10451,100], [10499,97], [10528,100], [10578,43], [10611,100],
    [10657,100], [10690,75], [10719,91], [10752,100], [10783,100], [10831,100], [10863,100], [10895,100],
    [10927,89], [10959,100], [11004,57], [11053,100], [11100,100], [11148,98], [11179,85], [11209,100],
    [11256,62], [11304,100], [11336,100], [11367,96], [11399,93], [11430,72], [11462,100], [11509,76],
    [11539,100], [11621,80], [11667,100], [11729,100], [11761,79], [11792,100], [11842,100], [11872,100],
    [11903,100], [11935,71], [11982,100], [12015,100], [12062,86], [12127,86], [12171,98], [12217,100],
    [12267,69], [12298,100], [12346,72], [12392,100], [12456,100], [12502,98], [12566,100], [12643,100],
    [12707,100], [12754,100], [12820,76], [12851,100], [12899,100], [12946,100], [13024,100], [13073,100],
    [13135,98], [13172,68], [13199,74], [13277,95], [13325,74], [13357,69], [13405,100], [13467,100],
    [13530,100], [13563,71], [13591,100], [13640,100], [13705,100], [13766,100], [13830,100], [13861,100],
    [13892,87], [13956,100], [14034,88], [14084,100], [14146,100], [14194,97], [14226,94], [14259,76],
    [14289,100], [14319,100], [14367,78], [14400,100], [14430,100], [14463,73], [14495,100], [14558,100],
    [14589,79], [14642,90], [14682,100], [14715,67], [14745,100], [14793,79], [14822,100], [14873,100],
    [14905,100], [14952,100], [14984,66], [15016,100], [15047,98], [15077,100], [15112,71], [15157,100],
    [15203,87], [15252,100], [15299,98], [15329,67], [15361,100], [15409,100], [15440,100], [15472,83],
    [15504,100], [15552,90], [15581,100], [15616,77], [15646,100], [15676,68], [15708,100], [15758,100],
    [15804,86], [15835,100], [15883,100], [15915,100], [15963,81], [16026,100], [16057,84], [16087,100],
    [16121,85], [16167,100], [16198,100], [16230,70], [16262,100], [16341,100], [16370,99], [16418,100],
    [16483,91], [16674,100], [16861,79], [16894,100], [16941,100], [17116,73], [17193,100], [17240,87],
    [17274,66], [17365,75], [17398,67], [17430,100], [17478,57], [17699,95], [17746,94], [17778,72],
    [17842,83], [17869,83], [17903,100], [17934,100], [17998,99], [18125,79], [18159,68], [18202,100],
    [18251,100], [18348,61], [18410,69], [18441,100], [18504,93], [18537,100], [18630,100], [18693,100],
    [18757,100], [18789,100], [18851,77], [18882,100], [18914,91], [18946,100], [19009,100], [19041,100],
    [19104,68], [19135,100], [19166,63], [19212,76], [19259,100], [19293,100], [19357,67], [19387,100],
    [19433,73], [19465,86], [19518,73], [19548,100], [19610,68], [19641,100], [19719,98], [19767,100],
    [19799,100], [19861,99], [19893,84], [19923,86], [19957,83], [20066,100], [20115,56], [20145,100],
    [20179,60], [20222,100], [20257,87], [20302,100], [20351,63], [20398,100], [20477,71], [20524,100],
    [20556,70], [20603,100], [20653,100], [20715,100], [20778,100], [20856,100], [20888,100], [20967,93],
    [21031,100], [21093,100], [21141,94], [21189,66], [21220,100], [21284,100], [21345,100], [21409,100],
    [21487,100], [21535,100], [21614,100], [21663,100], [21694,99], [21740,89], [21789,100], [21820,67],
    [21866,100], [21900,95], [21946,100], [21993,84], [22042,100], [22103,100], [22152,80], [22197,67],
    [22231,77], [22261,92], [22308,95], [22357,98], [22404,100], [22435,81], [22485,94], [22515,100],
    [22546,85], [22592,96], [22624,94], [22655,100], [22738,100], [22770,95], [22832,99], [22879,70],
    [22927,100], [22958,100], [22989,100], [23020,100], [23051,83], [23083,100], [23162,88], [23241,100],
    [23274,100], [23335,100], [23384,73], [23415,100], [23462,100], [23493,80], [23525,100], [23556,72],
    [23604,100], [23635,68], [23667,100], [23748,100], [23794,100], [23858,100], [23889,88], [23920,100],
    [23967,100], [23999,90], [24032,100], [24064,100], [24095,100], [24142,73], [24190,91], [24235,100],
    [24282,100], [24314,96], [24360,100], [24427,97], [24503,100], [24567,100], [24644,87], [24693,100],
    [24769,96], [24817,100], [24896,94], [24945,100], [24978,99], [25027,95], [25073,93], [25136,100],
    [25199,93], [25263,92], [25294,83], [25341,83], [25404,100], [25445,98], [25531,100], [25578,95],
    [25656,100], [25717,100], [25765,96], [25828,100], [25908,100], [25957,100], [25987,100], [26019,90],
    [26083,95], [26134,68], [26161,100], [26209,91], [26271,100], [26319,100], [26368,100], [26415,100],
    [26447,100], [26495,91], [26527,100], [26845,86], [27426,87], [27473,69], [27537,100], [27647,100],
    [27755,100], [27804,100], [27852,100], [27898,100], [28009,100], [28039,100], [28152,100], [28262,100],
    [28290,100], [28325,91], [28356,100], [28388,85], [28420,100], [28462,100], [28496,83], [28544,100],
    [28609,100], [28656,100], [28688,93], [28715,100], [28752,64], [28798,77], [28828,100], [28860,56],
    [28892,100], [28939,89], [28970,100], [29019,100], [29050,100], [29082,100], [29115,94], [29162,100],
    [29193,100], [29224,100], [29303,100], [29335,100], [29367,83], [29399,100], [29475,89], [29523,77],
    [29554,100], [29588,100], [29668,100], [29698,92], [29729,94], [29808,83], [29841,100], [29873,86],
    [29904,100], [29951,92], [29980,100], [30028,99], [30060,89], [30093,100], [30126,82], [30158,100],
    [30203,100], [30235,100], [30267,100], [30313,94], [30344,100], [30442,90], [30487,100], [30515,87],
    [30582,100], [30613,100], [30645,100], [30677,100], [30710,92], [30742,96], [30773,100], [30804,100],
    [30837,100], [30866,100], [30900,84], [30945,100], [30992,100], [31024,100], [31056,71], [31089,80],
    [31118,83], [31153,93], [31184,89], [31216,100], [31246,91], [31279,100], [31309,90], [31342,97],
    [31374,100], [31405,100], [31451,100], [31484,100], [31530,100], [31593,94], [31622,95], [31655,97],
    [31701,96], [31749,95], [31781,89], [31812,100], [31844,100], [31876,82], [31909,77], [31956,100],
    [31988,100], [32036,93], [32082,98], [32128,100], [32162,86], [32193,90], [32257,95], [32288,100],
    [32351,100], [32383,100], [32444,92], [32494,100], [32538,96], [32586,100], [32619,100], [32651,73],
    [32683,100], [32731,83], [32763,100], [32843,86], [32873,100], [32905,72], [32935,100], [32981,94],
    [33012,100], [33062,100], [33093,100], [33124,95], [33156,66], [33204,100], [33236,70], [33284,100],
    [33347,90], [33377,82], [33456,100], [33489,100], [33519,93], [33567,86], [33597,94], [33630,99],
    [33662,72], [33709,100], [33742,96], [33771,100], [33852,100], [33882,100], [33962,100], [33993,92],
    [34025,100], [34072,100], [34104,100], [34136,100], [34168,82], [34215,86], [34245,69], [34277,85],
    [34308,95], [34357,65], [34514,100], [34546,100], [34609,100], [34641,100], [34675,75], [34706,100],
    [34751,100], [34782,98], [34830,100], [34861,100], [34892,100], [34926,73], [34971,100], [35003,94],
    [35034,100], [35081,100], [35114,100], [35144,94], [35225,100], [35256,100], [35304,93], [35336,75],
    [35368,100], [35414,100], [35448,100], [35490,78], [35527,81], [35571,94], [35618,76], [35653,100],
    [35731,100], [35762,100], [35791,100], [35841,79], [35872,96], [35904,100], [35965,90], [36014,77],
    [36061,95], [36093,96], [36123,80], [36155,85], [36187,83], [36234,100], [36261,91], [36329,96],
    [36424,89], [36473,100], [36540,89], [36582,99], [36645,96], [36690,100], [36752,100], [36786,99],
    [36836,100], [36870,100], [36901,100], [36948,100], [36996,100], [37055,97], [37088,79], [37120,100],
    [37167,100], [37200,100], [37248,100], [37308,85], [37342,100], [37390,100], [37422,87], [37470,100],
    [37516,97], [37562,100], [37639,92], [37670,97], [37715,94], [37748,100], [37811,100], [37881,92],
    [37927,100], [37958,100], [37988,100], [38018,90], [38049,100], [38096,74], [38131,86], [38162,100],
    [38209,100], [38240,74], [38272,100], [38318,98], [38351,100], [38399,96], [38431,100], [38465,76],
    [38494,89], [38525,100], [38557,100], [38588,72], [38636,99]
  ],
  high: [
    [220,100], [268,83], [315,100], [363,73], [395,100], [442,100], [474,69], [521,100],
    [567,100], [646,100], [694,100], [759,100], [790,87], [821,100], [899,100], [931,100],
    [979,94], [1026,93], [1073,100], [1119,100], [1152,100], [1199,100], [1231,100], [1292,86],
    [1326,80], [1452,100], [1484,68], [1578,100], [1626,67], [1672,76], [1703,100], [1768,80],
    [1798,100], [1831,100], [1906,81], [1924,100], [1957,79], [2020,100], [2051,90], [2084,100],
    [2130,100], [2161,100], [2210,100], [2271,100], [2413,69], [2839,67], [2967,68], [3092,76],
    [3122,73], [3218,70], [3249,80], [3424,100], [3673,100], [3850,79], [4165,77], [4356,66],
    [4419,63], [4482,100], [4513,100], [4576,100], [4609,100], [4655,100], [4704,84], [4735,100],
    [4782,97], [4830,100], [4860,100], [4941,100], [4987,100], [5019,100], [5080,100], [5111,100],
    [5144,75], [5171,61], [5192,100], [5222,81], [5240,100], [5289,100], [5318,75], [5365,87],
    [5397,79], [5420,74], [5439,88], [5459,78], [5492,100], [5525,100], [5585,94], [5618,100],
    [5646,82], [5712,82], [5745,100], [5778,75], [5843,69], [5872,100], [5904,69], [5952,74],
    [6000,100], [6032,100], [6092,100], [6125,100], [6171,100], [6203,100], [6234,100], [6281,94],
    [6345,66], [6473,67], [6502,100], [6596,100], [6630,100], [6657,88], [6692,100], [6724,100],
    [6756,100], [6786,93], [6881,100], [6938,100], [6978,85], [7009,100], [7042,76], [7135,100],
    [7167,90], [7214,87], [7262,100], [7293,91], [7355,93], [7386,82], [7464,72], [7513,100],
    [7545,100], [7608,100], [7640,100], [7733,85], [7765,100], [7813,77], [7863,68], [7891,100],
    [8001,75], [8114,92], [8145,100], [8192,94], [8223,100], [8268,86], [8286,69], [8317,95],
    [8454,83], [8483,63], [8524,100], [8588,100], [8675,76], [8720,100], [8845,100], [9032,95],
    [9095,100], [9318,100], [9349,83], [9408,87], [9477,95], [9532,100], [9663,98], [9682,73],
    [9734,100], [9791,97], [9857,100], [9986,83], [10100,100], [10165,96], [10199,100], [10221,100],
    [10257,68], [10275,72], [10351,100], [10455,72], [10491,75], [10525,100], [10596,89], [10637,74],
    [10673,72], [10717,74], [10769,100], [10800,75], [10862,89], [10924,69], [11051,66], [11097,92],
    [11147,81], [11176,100], [11272,100], [11304,100], [11409,100], [11495,100], [11530,100], [11599,100],
    [11621,93], [11682,62], [11749,100], [11808,100], [12061,72], [12080,76], [12107,83], [12139,100],
    [12186,100], [12204,100], [12236,83], [12281,100], [12314,100], [12343,84], [12373,100], [12439,100],
    [12471,71], [12502,76], [12534,82], [12574,91], [12593,71], [12662,100], [12687,100], [12722,100],
    [12780,94], [12882,100], [12946,100], [12967,72], [13006,100], [13033,63], [13197,69], [13323,96],
    [13346,66], [13368,91], [13387,100], [13447,100], [13510,100], [13609,65], [13670,100], [13694,61],
    [13732,85], [13775,62], [13820,92], [13891,100], [13955,100], [13985,64], [14020,100], [14240,72],
    [14287,75], [14335,61], [14366,70], [14462,74], [14589,75], [14633,61], [14714,100], [14767,66],
    [14839,69], [14934,58], [14967,100], [15044,79], [15065,67], [15095,58], [15265,68], [15297,72],
    [15344,83], [15393,78], [15550,97], [15598,69], [15642,59], [15724,100], [15831,85], [15850,80],
    [15929,66], [15977,75], [16102,67], [16230,100], [16323,83], [16355,75], [16481,100], [16511,100],
    [16554,93], [16575,88], [16608,100], [16705,100], [16735,100], [16763,100], [16795,68], [16860,100],
    [16883,92], [16926,100], [16955,100], [16988,100], [17017,69], [17035,100], [17058,58], [17082,100],
    [17114,100], [17148,95], [17178,99], [17208,100], [17239,100], [17272,100], [17364,100], [17397,100],
    [17493,100], [17525,66], [17619,100], [17713,100], [17743,100], [17869,100], [18092,65], [18124,100],
    [18228,88], [18347,94], [18377,100], [18424,74], [18503,100], [18581,87], [18629,100], [18725,82],
    [18756,100], [18787,91], [18850,94], [18882,100], [18977,96], [19008,100], [19072,63], [19103,100],
    [19134,100], [19258,100], [19292,76], [19357,100], [19386,100], [19562,67], [19593,68], [19611,100],
    [19641,100], [19767,100], [19845,97], [19893,100], [19944,76], [19972,100], [20019,100], [20049,63],
    [20113,86], [20145,100], [20269,81], [20302,100], [20332,100], [20350,100], [20384,100], [20413,100],
    [20443,90], [20523,100], [20570,75], [20651,100], [20709,65], [20746,65], [20782,69], [20903,100],
    [20965,90], [20997,79], [21030,100], [21123,83], [21157,100], [21189,93], [21235,69], [21281,87],
    [21375,90], [21404,96], [21452,100], [21535,100], [21601,100], [21661,100], [21727,100], [21763,75],
    [21788,100], [21849,91], [21915,100], [21975,79], [22041,100], [22133,100], [22165,100], [22229,79],
    [22293,83], [22356,100], [22415,100], [22478,100], [22616,100], [22651,77], [22670,86], [22692,65],
    [22725,100], [23274,62], [23303,100], [23398,100], [23428,92], [23475,76], [23555,70], [23621,100],
    [23639,78], [23657,100], [23732,69], [23751,100], [23810,89], [23842,100], [23880,100], [23910,92],
    [23936,99], [24218,87], [24265,100], [24311,100], [24343,100], [24407,100], [24441,100], [24469,73],
    [24498,100], [24565,100], [24586,64], [24630,93], [24691,64], [24721,86], [24765,78], [24789,74],
    [24853,100], [25006,100], [25072,100], [25103,100], [25137,100], [25232,72], [25326,70], [25452,100],
    [25483,100], [25514,96], [25577,100], [25643,100], [25700,100], [25750,93], [25798,100], [25825,73],
    [25862,74], [25917,100], [26018,100], [26047,65], [26081,84], [26109,64], [26145,100], [26196,94],
    [26219,77], [26247,70], [26301,100], [26335,81], [26384,100], [26408,77], [26429,81], [26463,100],
    [26505,89], [26523,95], [26619,100], [26651,85], [26808,100], [26855,100], [26933,96], [27006,81],
    [27028,81], [27053,91], [27121,100], [27215,79], [27281,87], [27480,95], [27517,83], [27535,100],
    [27606,97], [27632,100], [27665,72], [27825,95], [27869,100], [27913,100], [27949,100], [27981,95],
    [28019,97], [28043,100], [28093,90], [28132,97], [28167,100], [28231,84], [28272,79], [28321,100],
    [28352,100], [28386,100], [28477,100], [28542,79], [28571,99], [28631,81], [28654,71], [28680,82],
    [28871,97], [28896,75], [28925,100], [28988,80], [29014,100], [29104,100], [29153,98], [29192,100],
    [29239,100], [29261,78], [29309,81], [29352,100], [29388,88], [29422,100], [29444,76], [29468,91],
    [29546,73], [29680,76], [29712,100], [29746,91], [29793,91], [29868,99], [29915,100], [29933,100],
    [29962,100], [30011,100], [30105,100], [30152,100], [30184,100], [30209,82], [30232,100], [30255,100],
    [30337,94], [30381,100], [30400,71], [30438,89], [30484,100], [30525,100], [30543,100], [30629,83],
    [30671,93], [30736,100], [30757,100], [30856,100], [30875,75], [30944,100], [30971,74], [31078,99],
    [31112,99], [31157,77], [31252,100], [31347,87], [31388,81], [31428,72], [31465,76], [31569,100],
    [31673,71], [31743,100], [31823,91], [31850,79], [31868,100], [31921,84], [31953,100], [31993,100],
    [32066,100], [32105,100], [32136,99], [32168,100], [32195,100], [32223,100], [32246,99], [32270,100],
    [32395,72], [32441,73], [32576,100], [32720,99], [32739,100], [32774,92], [32829,100], [32899,73],
    [32931,98], [33029,74], [33091,85], [33150,81], [33297,66], [33330,100], [33350,83], [33388,61],
    [33409,100], [33474,78], [33500,62], [33532,100], [33593,100], [33692,100], [33725,99], [33852,100],
    [33890,100], [33974,82], [34010,97], [34037,100], [34069,75], [34104,63], [34262,70], [34291,69],
    [34331,67], [34361,100], [34393,100], [34424,100], [34443,100], [34472,100], [34514,100], [34546,100],
    [34673,94], [34696,95], [34736,100], [34811,72], [34898,100], [34919,73], [35111,100], [35178,100],
    [35241,100], [35294,82], [35331,94], [35381,88], [35431,100], [35497,100], [35523,78], [35555,100],
    [35586,97], [35619,100], [35665,69], [35683,100], [35706,71], [35727,72], [35748,100], [35822,100],
    [35901,100], [35930,78], [35963,100], [36021,100], [36123,100], [36186,100], [36246,83], [36276,84],
    [36333,100], [36360,92], [36441,68], [36473,76], [36566,99], [36604,100], [36655,100], [36674,100],
    [36704,100], [36727,68], [36747,100], [36801,100], [36833,81], [36885,100], [36914,77], [36937,88],
    [37060,69], [37103,93], [37150,100], [37191,83], [37228,100], [37264,100], [37420,100], [37438,96],
    [37500,74], [37561,71], [37623,68], [37645,100], [37685,100], [37710,89], [37843,68], [37894,100],
    [37939,100], [37979,100], [37999,82], [38023,92], [38047,84], [38072,82], [38095,92], [38144,70],
    [38167,97], [38189,72], [38230,82], [38272,100], [38301,81], [38331,100], [38364,83], [38397,84],
    [38429,100], [38509,97], [38535,100], [38561,97], [38579,84], [38638,100], [38659,100]
  ]
};

(() => {
  'use strict';
  // Keep each cue tied to the corresponding line in lyrics/02.lrc.
  // Time, cue, bloom density, distance, rose, warm light.
  const cues = [
    [0,      'mist',     .43, .85, .12, .08],
    [42.68,  'distance', .48, .96, .13, .14],
    [83.00,  'field',    .91, .42, .12, .24],
    [101.42, 'iris',    1.00, .30, .27, .32],
    [163.94, 'thorn',    .73, .44, .82, .11],
    [204.22, 'absence',  .19, .91, .23, .07],
    [223.30, 'iris',     .78, .46, .32, .26],
    [326.04, 'burial',   .31, .76, .41, .12],
    [336.04, 'garden',  1.00, .22, .31, .86],
  ];
  // Asymmetric drifts leave the center open for the physical album.
  const clusters = [
    {x:.12, y:.32, size:.53, angle:-.28, phase:.2, fade:.67},
    {x:.88, y:.23, size:.43, angle:.18, phase:2.7, fade:.61},
    {x:.76, y:.43, size:.31, angle:-.54, phase:1.5, fade:.38},
    {x:.22, y:.51, size:.27, angle:.64, phase:4.1, fade:.40},
    {x:.04, y:.61, size:.38, angle:-.31, phase:5.0, fade:.49},
  ];
  const bell = n => Math.exp(-n * n);
  const clamp = n => Math.min(1, Math.max(0, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const soften = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  let textures;

  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // Iris ensata: three broad, marked falls, and three much shorter standards.
  // Reference: https://plants.ces.ncsu.edu/plants/iris-ensata/common-name/japanese-water-iris/
  function makePetal(base, tip, kind) {
    const tile = surface(118, 164);
    const ctx = tile.getContext('2d');
    const data = ctx.createImageData(tile.width, tile.height);
    const leaf = kind === 'leaf';
    const fall = kind === 'fall';
    for (let y = 1; y < tile.height - 1; y++) {
      const t = 1 - y / (tile.height - 1);
      const envelope = Math.sin(Math.PI * t) ** (fall ? .38 : .62);
      const halfWidth = envelope * (fall ? .22 + t * 1.08 : leaf ? .18 + t * .14 : .35 + t * .41);
      const center = (fall ? .20 : .11) * Math.sin(t * 5) - .08 * t;
      for (let x = 0; x < tile.width; x++) {
        const u = (2 * x / (tile.width - 1) - 1 - center) / halfWidth;
        const ripple = (fall ? .125 : .06) * Math.sin(t * 30 + u * 4) + .04 * Math.sin(t * 53);
        const edge = soften((1 + ripple - Math.abs(u)) / .29) * soften(t * 13) * soften((1 - t) * 15);
        if (edge < .008) continue;
        const bend = u + .18 * Math.sin(t * 6 + u * 1.7);
        const foldedLight = .31 * bell((bend + .23) / .34) + .29 * bell((bend - .70) / .23);
        const throat = bell((t - .28) / .30) * bell((u + .16) / .62);
        const spread = bend * (0.52 + t);
        const veinMask = fall ? .28 + .72 * bell((t - .49) / .33) : .58;
        const vein = (Math.sin(spread * 25 + t * 9) * .038 +
          Math.sin(spread * 53 - t * 13) * .013) * veinMask;
        const signal = fall ? .64 * bell((t - .34) / .142) * bell((bend + .1) / .22) : 0;
        const grain = (((Math.imul(x + 7, 19349663) ^ Math.imul(y + 3, 73856093)) >>> 9) & 31) / 31 - .5;
        const light = clamp(t * .26 + foldedLight + vein + grain * .065);
        const offset = (y * tile.width + x) * 4;
        for (let channel = 0; channel < 3; channel++) {
          const dye = lerp(base[channel], tip[channel], .18 + t * .72) - throat * (channel === 0 ? 8 : 2);
          data.data[offset + channel] = lerp(lerp(dye, [253, 247, 239][channel], light), [245, 212, 128][channel], signal);
        }
        data.data[offset + 3] = edge * (leaf ? 156 : 208);
      }
    }
    ctx.putImageData(data, 0, 0);
    return tile;
  }

  function petal(ctx, image, angle, width, length, opacity) {
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, -width / 2, -length, width, length);
    ctx.restore();
  }

  function makeIris(fall, standard, flex = 0) {
    const canvas = surface(288, 258);
    const ctx = canvas.getContext('2d');
    ctx.translate(143, 138);
    // A three-quarter view separates the low falls from the upright standards.
    petal(ctx, fall,  1.00 + flex * .26, 101, 124, .78);
    petal(ctx, standard, -.69, 42, 64, .88);
    petal(ctx, standard, -.08 + flex * .05, 48, 81, .91);
    petal(ctx, standard,  .52, 36, 64, .84);
    petal(ctx, fall, -1.38 - flex * .43, 110, 133, .90);
    petal(ctx, fall,  2.75 - flex * .39, 116, 106, .97);
    const throat = ctx.createRadialGradient(-3, -4, 0, -3, -4, 20);
    throat.addColorStop(0, 'rgba(250,231,184,.38)');
    throat.addColorStop(1, 'rgba(250,231,184,0)');
    ctx.fillStyle = throat;
    ctx.fillRect(-34, -34, 68, 68);
    return canvas;
  }

  function makeVeil(color) {
    const canvas = surface(192, 192);
    const ctx = canvas.getContext('2d');
    const light = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
    light.addColorStop(0, color + 'e0');
    light.addColorStop(.46, color + '79');
    light.addColorStop(1, color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 192, 192);
    return canvas;
  }

  // 擬真高空「七彩祥雲／珍珠母貝彩雲」多層 Domain-Warped FBM 雜訊工具（僅於啟動時生成一次，60fps 零負擔）
  function hash2(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise2(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function cloudFbm(x, y, seed, octaves = 5) {
    let v = 0, a = .52, f = 1;
    for (let i = 0; i < octaves; i++) {
      v += a * vnoise2(x * f, y * f, seed + i * 17);
      const nx = x * .80 - y * .60 + 2.3;
      const ny = x * .60 + y * .80 + 1.7;
      x = nx; y = ny;
      f *= 2.02; a *= .50;
    }
    return v;
  }

  // 生成「同體雙層」擬真高空雲霧（base = 常駐普通銀白／霧灰立體雲霧；irid = 光照到時才亮起的淡雅珍珠母貝彩虹火雲）
  function makeCloudPair(type = 'cirrus', seed = 11) {
    const w = 380, h = 190;
    const baseCanvas = surface(w, h), iridCanvas = surface(w, h);
    const baseCtx = baseCanvas.getContext('2d'), iridCtx = iridCanvas.getContext('2d');
    const baseImg = baseCtx.createImageData(w, h), iridImg = iridCtx.createImageData(w, h);
    const isPlume = type === 'plume', isWisp = type === 'wisp';
    const puffs = isPlume
      ? [[-.32, .12, .44, .42], [-.06, -.10, .48, .48], [.24, .06, .46, .44], [.44, .18, .34, .32], [-.18, .22, .38, .30]]
      : isWisp
      ? [[-.46, .04, .46, .22], [-.08, -.06, .52, .26], [.34, .06, .48, .22]]
      : [[-.44, .10, .42, .26], [-.14, -.04, .50, .32], [.18, -.08, .52, .30], [.46, .06, .40, .24], [.02, .16, .46, .22]];

    for (let y = 0; y < h; y++) {
      const ny = (y - h * .5) / (h * .5);
      for (let x = 0; x < w; x++) {
        const nx = (x - w * .5) / (w * .5);
        let mask = 0;
        for (let p = 0; p < puffs.length; p++) {
          const [px, py, rx, ry] = puffs[p];
          const d = Math.hypot((nx - px) / rx, (ny - py) / ry);
          if (d < 1.35) mask = Math.max(mask, 1 - soften((d - .18) / 1.12));
        }
        if (mask <= .01) continue;

        const sx = nx * (isPlume ? 2.7 : isWisp ? 2.0 : 2.3);
        const sy = ny * (isPlume ? 2.6 : isWisp ? 5.0 : 4.2);

        const qx = cloudFbm(sx, sy, seed, 4);
        const qy = cloudFbm(sx + 3.7, sy + 1.9, seed + 53, 4);
        const wx = sx + (qx - .5) * (isPlume ? 1.45 : 1.95);
        const wy = sy + (qy - .5) * (isPlume ? 1.25 : .92);

        const n = cloudFbm(wx * 1.25, wy * 1.25, seed + 101, 5);
        const nUp = cloudFbm(wx * 1.25, (wy - .16) * 1.25, seed + 101, 4);
        const fine = cloudFbm(wx * 3.8, wy * 3.4, seed + 211, 3);

        const raw = (n * .68 + fine * .32) * (.35 + .65 * mask) * mask;
        const density = soften((raw - .23) / .24);
        if (density <= .004) continue;

        // 1) 常駐普通雲霧本體：受光銀白雲頂 ＋ 柔和霧藍灰雲腹，具真實雲朵體積感
        const sunLit = clamp(.50 + (n - nUp) * 2.7 - ny * .18 + (fine - .5) * .28);
        const cloudR = lerp(.67, .97, sunLit);
        const cloudG = lerp(.71, .98, sunLit);
        const cloudB = lerp(.79, .99, sunLit);

        const i = (y * w + x) * 4;
        const alphaBase = clamp(density * (.62 + .22 * fine));
        baseImg.data[i]     = 255 * cloudR;
        baseImg.data[i + 1] = 255 * cloudG;
        baseImg.data[i + 2] = 255 * cloudB;
        baseImg.data[i + 3] = 255 * alphaBase;

        // 2) 光照彩虹火雲層：沿同一套雲體厚薄等高線與薄邊絲縷透出淡雅珍珠母貝七彩（平時不顯示，光照到才浮現）
        const contour = raw * 8.4 + qx * 3.8 + (isPlume ? ny * 1.8 : nx * 1.6 - ny * 2.0);
        const iridR = .76 + .24 * Math.cos(contour);
        const iridG = .76 + .24 * Math.cos(contour - 2.094);
        const iridB = .76 + .24 * Math.cos(contour - 4.188);
        const iridRidge = clamp(soften(density / .42) * (1 - soften((density - .58) / .42) * .42) * (.50 + .50 * sunLit));

        iridImg.data[i]     = 255 * clamp(lerp(cloudR, iridR, .78));
        iridImg.data[i + 1] = 255 * clamp(lerp(cloudG, iridG, .78));
        iridImg.data[i + 2] = 255 * clamp(lerp(cloudB, iridB, .78));
        iridImg.data[i + 3] = 255 * clamp(density * iridRidge * .92);
      }
    }
    baseCtx.putImageData(baseImg, 0, 0);
    iridCtx.putImageData(iridImg, 0, 0);
    return { base: baseCanvas, irid: iridCanvas };
  }

  // 常駐 5 朵錯落高空流雲參數：貼圖鍵名、初始相位、風速、基準高度、寬度比例、高度比例、微傾角
  const skyClouds = [
    { key: 'cloudCirrus', off: .08, speed: .018, y: .16, w: .68, h: .34, ang: -.08, depth: .92 },
    { key: 'cloudPlume',  off: .34, speed: .013, y: .26, w: .62, h: .38, ang:  .06, depth: .86 },
    { key: 'cloudWisp',   off: .58, speed: .024, y: .12, w: .74, h: .26, ang: -.05, depth: .78 },
    { key: 'cloudCirrus', off: .77, speed: .016, y: .32, w: .66, h: .32, ang:  .09, depth: .84 },
    { key: 'cloudPlume',  off: .91, speed: .020, y: .21, w: .56, h: .34, ang: -.06, depth: .88 },
  ];

  function prepare() {
    const standards = makePetal([104, 105, 161], [200, 190, 232], 'standard');
    const blue = makePetal([58, 75, 145], [143, 163, 220], 'fall');
    const pink = makePetal([127, 73, 117], [225, 168, 193], 'fall');
    const ivory = makePetal([140, 150, 148], [234, 223, 190], 'fall');
    return {
      bend: [0, .25, .50, .75, 1].map(flex => makeIris(blue, standards, flex)),
      rose: makeIris(pink, standards),
      ivory: makeIris(ivory, standards),
      leaf: makePetal([72, 111, 101], [166, 200, 166], 'leaf'),
      sage: makeVeil('#b2d9cc'),
      violet: makeVeil('#c2b5e5'),
      amber: makeVeil('#f6dfb0'),
      glint: makeVeil('#f6bf65'),
      cloudCirrus: makeCloudPair('cirrus', 19),
      cloudPlume: makeCloudPair('plume', 47),
      cloudWisp: makeCloudPair('wisp', 83),
    };
  }

  function drift(ctx, image, x, y, width, height, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = clamp(opacity);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  // Search by audio time, so seeking has no state to reset and can land inside a response.
  function lastOnset(events, centiseconds) {
    let low = 0, high = events.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (events[middle][0] <= centiseconds) low = middle + 1;
      else high = middle;
    }
    return low - 1;
  }

  function response(events, time, attack, decay, tail) {
    const centiseconds = time * 100;
    let strength = 0;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const elapsed = (centiseconds - events[i][0]) / 100;
      if (elapsed >= tail) break;
      const fade = 1 - soften((elapsed / tail - .85) / .15);
      const envelope = (1 - Math.exp(-elapsed / attack)) * Math.exp(-elapsed / decay);
      strength = Math.max(strength, events[i][1] / 100 * envelope * fade);
    }
    return clamp(strength * 1.55);
  }

  function petalFlutter(time, reduced) {
    const events = HUE_IRIS_AUDIO_EVENTS.low;
    const centiseconds = time * 100;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const [at, strength] = events[i];
      const elapsed = (centiseconds - at) / 100;
      if (elapsed > .70) break;
      if (strength < 60) continue;
      const wave = .5 - .5 * Math.cos(elapsed * (reduced ? 15 : 22));
      return wave * (strength / 100) * (1 - soften(elapsed / .70));
    }
    return 0;
  }

  window.__drawHueIris = function (ctx, width, height, time, _bass, reduced) {
    if (!textures) textures = prepare();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, ...to] = cues[index];
    const from = cues[Math.max(0, index - 1)];
    const blend = soften((time - start) / 5);
    const [bloom, distance, rose, warm] = to.map((value, i) => lerp(from[i + 2], value, blend));
    const phase = reduced ? 0 : time * .12;
    const bendStrength = response(HUE_IRIS_AUDIO_EVENTS.low, time, .22, .75, 2.1);
    const flutter = petalFlutter(time, reduced);
    const glintStrength = response(HUE_IRIS_AUDIO_EVENTS.high, time, reduced ? .36 : .16, reduced ? .88 : .49, reduced ? 2.4 : 1.6);
    const rawFloor = typeof window.__huePrismFloor === 'function' ? window.__huePrismFloor() : null;
    const floor = height * (rawFloor == null ? .72 : rawFloor);
    // 秒數劇情：2:44「帶刺的枝葉」微冷紫暮色；5:36「成了一座花園」尾奏彩虹火雲滿開＋金色夕陽餘暉
    const thornTwilight = soften((time - 163.5) / 3.5) * (1 - soften((time - 203.0) / 4.0));
    const gardenFinale = soften((time - 335.5) / 4.5);

    ctx.fillStyle = '#fafbf9';
    ctx.fillRect(0, 0, width, height);

    drift(ctx, textures.sage, width * (.38 + .15 * Math.sin(phase * .43)), floor * .38, width * 1.18, floor * .76, -.37, .64 * (1 - thornTwilight * .25));
    drift(ctx, textures.violet, width * (.72 - .17 * Math.sin(phase * .57)), floor * .23, width * 1.09, floor * .87, .30, clamp(.44 + bloom * .23 + thornTwilight * .28));
    drift(ctx, textures.amber, width * (.16 + .18 * Math.sin(phase * .25)), floor * .49, width * .96, floor * .53, -.56, clamp(warm * .72 + gardenFinale * .38));

    // 常駐多層次飄逸雲霧（嚴格在鳶尾花圖層下方！平時銀白飄散，陽光掃過與 5:36 尾奏花園滿開時點亮彩虹火雲）
    const windMul = reduced ? 0 : 1;
    const sunBeamCycle = Math.max(soften((Math.sin(time * (reduced ? .26 : .48) + .4) - .28) / .42), gardenFinale * .95);
    const sunX = .16 + .68 * (.5 + .5 * Math.sin(time * (reduced ? .11 : .21) + .9));
    for (let ci = 0; ci < skyClouds.length; ci++) {
      const c = skyClouds[ci];
      const u = (time * c.speed * windMul + c.off) % 1;
      // 左側凝聚進場 -> 中段飄逸舒展 -> 右側順風拉長羽化飄散
      const lifeAlpha = soften(u / .22) * (1 - soften((u - .64) / .36));
      if (lifeAlpha <= .01) continue;
      const cx = lerp(-.14, 1.16, u);
      const cy = c.y + .026 * Math.sin(u * Math.PI * 2 + ci * 1.7) - (reduced ? 0 : .014 * bendStrength);
      const stretchX = lerp(.86, 1.38, u);
      const stretchY = lerp(1.06, .82, u);
      const cw = width * c.w * stretchX;
      const ch = floor * c.h * stretchY;
      const cAng = c.ang + .04 * Math.sin(u * Math.PI * 2 + ci);
      const pair = textures[c.key];

      // 1) 常駐普通銀白／淡藍灰立體雲霧
      const baseAlpha = lifeAlpha * c.depth * (.48 + .13 * bloom + thornTwilight * .14);
      drift(ctx, pair.base, width * cx, floor * cy, cw, ch, cAng, baseAlpha);

      // 2) 陽光斜射掃過雲層（或 5:36 花園終段全面展開）時點亮成淡雅彩虹火雲
      const distToSun = Math.abs(cx - sunX);
      const sunHit = Math.max(sunBeamCycle * Math.exp(-distToSun * distToSun * 10.5), gardenFinale * .82);
      const fireAlpha = lifeAlpha * c.depth * sunHit * (.62 + .19 * bloom + .22 * glintStrength) * (1 - thornTwilight * .45);
      if (fireAlpha > .012) {
        drift(ctx, pair.irid, width * cx, floor * cy, cw, ch, cAng, fireAlpha);
      }
    }

    const span = Math.min(width * 1.35, floor * 1.35);
    for (const [index, cluster] of clusters.entries()) {
      const wave = Math.sin(phase + cluster.phase);
      const rise = Math.cos(phase * .64 + cluster.phase);
      const outward = (cluster.x - .5) * distance * .32;
      const x = width * (index < 2
        ? .14 + cluster.x * .72 + outward * .32 + .032 * wave
        : cluster.x + outward + .042 * wave);
      const y = floor * (cluster.y + .028 * rise);
      const size = span * cluster.size * (.84 + bloom * .20 + rise * .024);
      const angle = cluster.angle + wave * .055;
      const opacity = cluster.fade * (.27 + bloom * .72);
      ctx.save();
      ctx.translate(x + size * .035, y + size * .61);
      petal(ctx, textures.leaf, -.30 - rise * .045, size * .35, size * .73, opacity * .67);
      petal(ctx, textures.leaf,  .37 + rise * .055, size * .29, size * .56, opacity * .51);
      ctx.restore();
      const base = opacity * (1 - rose * .29);
      const amount = reduced ? bendStrength * .19 + flutter * .21 : bendStrength * .68 + flutter * .38;
      const bend = index < 2 ? 4 * clamp(amount * (index ? .79 : 1)) : 0;
      const lower = Math.floor(bend), blendPose = bend - lower;
      const backOpacity = base * (1 - blendPose);
      drift(ctx, textures.bend[lower], x, y, size, size * .89, angle, backOpacity);
      if (blendPose > 0) {
        const frontOpacity = base * blendPose / Math.max(0.001, 1 - backOpacity);
        drift(ctx, textures.bend[lower + 1], x, y, size, size * .89, angle, frontOpacity);
      }
      drift(ctx, textures.rose, x + size * .15, y + size * .04, size * .91, size * .82,
        angle + .24, opacity * rose * .69);
      drift(ctx, textures.ivory, x + size * .12, y - size * .07, size * .88, size * .79,
        angle - .19, opacity * warm * .63);
      if (index < 2 && glintStrength > .02) {
        drift(ctx, textures.glint, x - size * .027, y + size * .03, size * .41, size * .25,
          angle, opacity * glintStrength * (reduced ? .80 : 1.04));
      }
    }

    // Turn the image back into a clean white floor before it meets the album.
    const washTop = Math.min(floor * .61, height * .58);
    const wash = ctx.createLinearGradient(0, washTop, 0, Math.min(floor * .98, height * .89));
    wash.addColorStop(0, '#ffffff00');
    wash.addColorStop(.60, '#ffffffb3');
    wash.addColorStop(1, '#fff');
    ctx.fillStyle = wash;
    ctx.fillRect(0, washTop, width, height - washTop);
    return cue;
  };
})();

// Measured from audio/03.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–155 Hz and positive high-band transients at 1.5–4.16 kHz.
const HUE_MAJESTY_AUDIO = {
  low:
    '0000000000000221000000000010012110000000000000000000110000001101221000000000111122100000000000122101' +
    '1211001231001112221110000011012221000000000000000000121122211111111000000000111012210001111110000000' +
    '000000000000111111001100000111122210011000279642100000110001001112320023632112224464459A977555320011' +
    '110000000133123332100110000011112221001100002987541000011001110000022101233323223664343128A996520001' +
    '0000000000000000012200120000011112333102100001676532000000000000001221001557834645644227987777789778' +
    '764332111135EgKHCKkWRSUdSMONPkUTOKPiOJJRlSLJIJKSlRJIHGHTiMFKTVPJSlRNXTPQWlPKMLECOlRJLPfTTnYSLJJHHSdV' +
    'NPZOLQiPGGSlROeRRQTmXPMRlPEGE9HbQDCPkPMcSiSMJHHJUmSRkQJKPYHACMiSQgOHLVRMKRkOIIIHGLiNIPVnVRlVQLJGFHNZ' +
    'YOKLJFIQODRmSPkbZhXaoWOPUbONOLHIQkOFMYQNXXnWPNLMLVmPQkPIIPlSLPXgROTlVSXbXUVkNNQPOINjNDGPkOQkVeUVlPHK' +
    'UZNRiOSmTRmaYPRqkSMNXlWONWaOLMNMLUYMIPeRNWVkSLKJEHVmSTlRKKRkUWqgVRTcOIOdXPPWlQMOOIFRmUMKTmUUmTWmSIGP' +
    'lXZRTlQOmbUPRelZogiqdmR95432211100121123310000000000001100000111121111111221000000001110012110000000' +
    '0001221000000011221124HkTH74ADDA99CC747NNIC4ChRIGDAAGKHCA942499C856ELIEDEQaL64CIHEEEGHF78FQQMEAHjVOL' +
    'KKHFED622342238NLGB37NNRlTJB6CCA979DC637OLHD8GjRIGECA98866EC7455A4EaC22457GcPJD5476C9463211436IKRlTO' +
    'MMMMLKJIIHDBAUnVNLXnSLKKPcVOVZRLB8BPPSlSRlSMKKPPWnYbQYoXPJHLQRYnRNdSLJGGGXoblQRnZRH7FKPQYaLQkTLIEIWn' +
    'clPZoWPOGDEONTlPQlRKKGJQZslTQcYSNB8COORkONkRKJHKMWoZWSaoWPJHNQRWmROeSLKKLIXodnXYoYTRRXoYVcYSWfVQKKTk' +
    'LJjRRiOIIEFQYKGLYKCYfOGB88GkaSQVlQMNMOgVbORkOHIGJWTNKJIJSeQNRUMIQlSKKTlQGJSaNQlSMNUkTIHHGKTXONUlQOaW' +
    'gPJGGKKSkMPhOHISlQHLVRKRdVRUdUONTkNKNNFDRkNGIOhOOmaPKLKJHLWVPQaPJQkNKUUhLNdOJJPlUMLRcOJIHGJYSHHThSKQ' +
    'gpQLMFFIQrrbUbZiZfMQmYdmYstglVF854332211112100000100137200001420001310100231000010000000000001000001' +
    '0002631000134100134100015229BCMRLJHGHNKDABA89AAAADFA788GbOIGFHNKGDCCCBAAAACIECEELhUNLIJLKFCBDCBAABAC' +
    'KFA76FYNGFFEFKHEDDCCDGCABGIEDEGObSOMKQlQGHFLdSLIIOSRKJCAHcQKJJRlPFEEJRNDDHGOjQOQPUhTPVONSI8EZNLZNPfN' +
    'LULPYOLVTOPQWPUbWgYTiO9202743459PcQUnZUUTTSWsqYXeZWVPQZnTXmTYnUPRPRSTbfVINhUPVttWTrnNPlVSSNQRQWuvacp' +
    'YXVSZnYUcWRRTalrXTQWuteqeIA769MTDFXLIPRSROPOUqhTQRSNOOPWmSWnUXnVSUQQRTaZYPQjRLRstWXpoVWoaVOKOPLPcaIM' +
    'jOKOTUTQUdYOE632222118avrZWUQMRXIJgG6322221111100000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000',
  glint:
    '000000000001PC00002aC1G10900431IU11R10000003y_u2090000044u60103w30001E9F26C1701N13w31X1000006VRyMHC0' +
    '3xJ1001Db201Rd200007J11I66000A01EA01C1000017m--e21G10002faN10003w300009D80221D11G12l21W100009Aep--ZG' +
    '13y-VX10001P1000003yy5w30000005K32i-y3000001S-_z9000000007IJ10003w40A3yy5w3043xH1003xV103000002Z8172' +
    'eN2JL61702nQ1002n21SQ15yd20001FmRzy35s20000006Nz_z700000001QS20001O11K3U4yy3JQns2001Pe2000000007CHzy' +
    '3003y-R9000002j409005tQ4w30006L11Mzy30000000007z_y4gZ2Qx4b3Nx3H1002Z2001Yx31L103xJ2T10007z-YA0000000' +
    '0000000003y__y3MZju60003y-l2002pW4ye4yx4jK13000007ogE1002r5yj3IL2L60000001Yze4jd201I1001X10000003RH3' +
    'yh4wC002Z2002iVA401M10001Hol5yp3GCqzX12i3K11E3w3000073vg212gze21D100006X1002gv3FE6SH10005XMG100002gr' +
    '5wy30005D101F15dHz_-lE100002370010000002H2LQ2000010A500346Wzt2001F2O100000001PO2MIC0070401N2K1031J68' +
    '00900491GMA80000005008100009tqJ105D8804BA1501O7901I1001LEG10008REJG3C51B000002fnD3000001D100000601G1' +
    '1J4UG100000Bn4kO4u4Y2Mx3000027801G1B11R13w31Q10000012x_y300700003yy30002mE10001XD2Q11E10401GZ21U1000' +
    '007b-zG1001WE1901I1001Px3003y_y30001Dc2003w32c2000001JIyS105Y2G1007yg2002hM103yw_y301Et20003y_xy3000' +
    '009xLzzAw301Rs2002fB0202q2041Pzky3083w31G13yq4f20000002n-y4S2Be21C12t20009O1002enw52tzP2N11X12q23yzC' +
    'D10003yy301H3jm3I2Mx601008156yj4c21C13xJ2gy3CL1A03w302cx4PP3X13w9173w4QH2M11LC2Zx32L1102kN12iy3C10AD' +
    '3w32vy3CR1503yh20Aw4dY2F11R103yl4d21C14h22fy4V91L12n201Vx4bO3f23wC13OG3pF1701LxHO13wG2X7GD8G6AQGa3Wx' +
    '33y-an203w30902x__z9000001EEA1001Lzz50003w5yy4Pm28J2HJ10002gn20003wFcx31O11F60400007ygQx3003w3002rs2' +
    '000001KK6fiGN1001V1001TN1001TC00002nyHzy302g-y32h200009vy300092ig2001Fi21VX100004w301Lx30003OH11D1Ah' +
    '3X100002om3V11G11RS10204e2817K100003xY1003xb2003yy31Yw3000903w31P11R106002h21L13xP1002tl20003xQ1003x' +
    'H1Ix6000101Hd21F13w31J13w31MCdvM10002tU1003yk2003tZ4w31R100002vK1A009a20002b22b77c20002ps20003wR1003' +
    'ye201UV100002lK1E13wP101GVB01QL2K10002pc200Ayb2001Y81DJx3000002wW25009R12aB1J10084z_y303y__y303y_y30' +
    '3yzPGL1003yz50003w33w33yj3ar5w300AA0003y-XJg21D13w53yg4j21L18001WNN2FY1063th3V12q21H7D1005da3kZ4yo5y' +
    'f2000900000BkJ1032cE3yzD731KB11000000501Qyf-y3002xnT107001DBgt20002ezP101RWmx31I1001FGo201Xu22n23yzL' +
    'S13yg4xR10000000223y__v200005385006001O1000000000000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落：時間、段落名、焦散光束延展度、色溫
  const cues = [
    [0, 'dawn', .78, .14], [27.52, 'longing', .90, .24], [58.87, 'bow', .80, .20],
    [65.48, 'majesty', 1.16, .58], [128.75, 'cloud', .94, .28], [147.37, 'meal', .82, .24],
    [179.17, 'majesty', 1.16, .54], [201, 'constraint', .72, .18],
    [242.54, 'finale', 1.28, .72], [264, 'afterglow', .90, .34],
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);
    const lowRaw = sampleTrack(HUE_MAJESTY_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .48);
    const glintRaw = sampleTrack(HUE_MAJESTY_AUDIO.glint, time, .04);
    const glint = Math.pow(glintRaw, 1.35);

    // 參考前兩首歌（Track 01 caustic_backdrop）的動態能量差與節奏光浪傳遞
    const recentLow = (
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .32), .08) +
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .64), .08) +
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .98), .08)
    ) / 3;
    const pulseRaw = clamp(low + 1.15 * Math.max(0, low - recentLow));

    // 偵測近期音量上升沿，從水晶往整個背景推出柔和折射光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.15) continue;
      const rise = sampleTrack(HUE_MAJESTY_AUDIO.low, at, .08) - sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .15) * (1 - smooth((age - .35) / .78));
      const w = clamp((rise - .028) * 6.5) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.12);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .24 : 1;

    return {
      cue: cur[1],
      spread: lerp(prev[2], cur[2], blend),
      warmth: lerp(prev[3], cur[3], blend),
      low: low * damp,
      glint: glint * damp,
      pulse: pulseRaw * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .32 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);
  let lastRenderer = null;

  // ---------------------------------------------------------------------------
  // 1. 懸吊水晶皇冠（Faceted Royal Crystal Crown）
  //    五尖頂皇冠輪廓＋底圈折面＋五顆尖端鑽石珠＋頂部纖細拱架，
  //    最高掛點對準 (0, 0, 0)，共用同款純淨水晶白鑽折射與彩虹火光材質。
  // ---------------------------------------------------------------------------
  const MAX_PLANES = 48;

  function buildCrystalCrownGem(THREE) {
    const positions = [];
    const normals = [];
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const fn = new THREE.Vector3();

    function pushTri(a, b, c) {
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      fn.crossVectors(ab, ac);
      if (fn.lengthSq() < 1e-10) return;
      fn.normalize();
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      normals.push(fn.x, fn.y, fn.z, fn.x, fn.y, fn.z, fn.x, fn.y, fn.z);
    }

    function pushQuad(a, b, c, d) {
      pushTri(a, b, c);
      pushTri(a, c, d);
    }

    // 迷你八面體切面鑽石（用於五尖頂寶珠、底圈鑲鑽與頂端掛珠）
    function addFacetedOcta(cx, cy, cz, rx, ry, rz) {
      const top = new THREE.Vector3(cx, cy + ry, cz);
      const bot = new THREE.Vector3(cx, cy - ry, cz);
      const ring = [
        new THREE.Vector3(cx + rx, cy, cz),
        new THREE.Vector3(cx, cy, cz + rz),
        new THREE.Vector3(cx - rx, cy, cz),
        new THREE.Vector3(cx, cy, cz - rz),
      ];
      for (let i = 0; i < 4; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % 4];
        pushTri(top, b, a);
        pushTri(bot, a, b);
      }
    }

    // 五尖頂皇冠主體（30 切面環繞，外擴冠緣＋立體壁厚＋銳利折面）
    const SPIKES = 5;
    const SEG = 30;
    const yBot = -0.64;
    const yBand = -0.34;
    const rOutBot = 0.70;
    const rOutBand = 0.77;
    const rInBot = 0.56;
    const rInBand = 0.62;

    const outBot = [];
    const outBand = [];
    const outTop = [];
    const inBot = [];
    const inBand = [];
    const inTop = [];
    const peakTips = [];

    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const wave = 0.5 + 0.5 * Math.cos(SPIKES * a);
      const spike = Math.pow(wave, 1.7);
      const yTop = -0.06 + 0.58 * spike;
      const rOutTop = 0.80 + 0.14 * spike;
      const rInTop = rOutTop - 0.13;

      outBot.push(new THREE.Vector3(ca * rOutBot, yBot, sa * rOutBot));
      outBand.push(new THREE.Vector3(ca * rOutBand, yBand, sa * rOutBand));
      outTop.push(new THREE.Vector3(ca * rOutTop, yTop, sa * rOutTop));
      inBot.push(new THREE.Vector3(ca * rInBot, yBot, sa * rInBot));
      inBand.push(new THREE.Vector3(ca * rInBand, yBand, sa * rInBand));
      inTop.push(new THREE.Vector3(ca * rInTop, yTop, sa * rInTop));

      if (i % (SEG / SPIKES) === 0) {
        const midR = (rOutTop + rInTop) * 0.5;
        peakTips.push(new THREE.Vector3(ca * midR, yTop, sa * midR));
        // 每個尖頂鑲上一顆切面水晶珠
        addFacetedOcta(ca * midR, yTop + 0.11, sa * midR, 0.085, 0.105, 0.085);
        // 底圈正下方對應鑲上一顆菱形水晶寶石
        addFacetedOcta(ca * (rOutBand + 0.04), (yBot + yBand) * 0.5, sa * (rOutBand + 0.04), 0.065, 0.085, 0.065);
      }
    }

    for (let i = 0; i < SEG; i++) {
      const j = (i + 1) % SEG;
      // 外側下腰折面與上冠折面
      pushQuad(outBot[i], outBot[j], outBand[j], outBand[i]);
      pushQuad(outBand[i], outBand[j], outTop[j], outTop[i]);
      // 內側壁面（法線朝內）
      pushQuad(inBot[j], inBot[i], inBand[i], inBand[j]);
      pushQuad(inBand[j], inBand[i], inTop[i], inTop[j]);
      // 冠頂稜面與底部切面
      pushQuad(outTop[i], outTop[j], inTop[j], inTop[i]);
      pushQuad(inBot[i], inBot[j], outBot[j], outBot[i]);
    }

    // 五道纖細水晶拱肋從五尖頂匯聚至中央懸吊水晶珠（方便絲線正中懸吊）
    const apexY = 0.86;
    const archSteps = 5;
    for (let k = 0; k < peakTips.length; k++) {
      const tip = peakTips[k];
      const baseA = (k / SPIKES) * Math.PI * 2;
      const tx = -Math.sin(baseA) * 0.026;
      const tz = Math.cos(baseA) * 0.026;
      const prevRing = [];
      for (let s = 0; s <= archSteps; s++) {
        const u = s / archSteps;
        const r = Math.hypot(tip.x, tip.z) * Math.cos(u * Math.PI * 0.5);
        const y = tip.y + 0.05 + (apexY - (tip.y + 0.05)) * Math.sin(u * Math.PI * 0.5);
        const cx = Math.cos(baseA) * r;
        const cz = Math.sin(baseA) * r;
        const th = 0.024 * (1 - u * 0.25);
        const ring = [
          new THREE.Vector3(cx + tx, y + th, cz + tz),
          new THREE.Vector3(cx - tx, y + th, cz - tz),
          new THREE.Vector3(cx - tx, y - th, cz - tz),
          new THREE.Vector3(cx + tx, y - th, cz + tz),
        ];
        if (s > 0) {
          for (let q = 0; q < 4; q++) {
            const q2 = (q + 1) % 4;
            pushQuad(prevRing[q], prevRing[q2], ring[q2], ring[q]);
          }
        }
        prevRing.length = 0;
        for (let q = 0; q < 4; q++) prevRing.push(ring[q]);
      }
    }
    // 頂端懸吊中央鑽石寶珠
    addFacetedOcta(0, apexY + 0.08, 0, 0.095, 0.12, 0.095);

    // 將最高點平移至 y = 0 作為絲線懸吊掛點
    let maxY = -Infinity;
    let minY = Infinity;
    for (let i = 1; i < positions.length; i += 3) {
      if (positions[i] > maxY) maxY = positions[i];
      if (positions[i] < minY) minY = positions[i];
    }
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] -= maxY;
    }
    const centerY = (minY - maxY) * 0.5;

    // 建構平滑凸多面體平面包絡供內部水晶折射光線追蹤（26 個對稱切面）
    const planes = [];
    const hullSides = 10;
    for (let i = 0; i < hullSides; i++) {
      const a = (i / hullSides) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // 垂直腰面
      const nSide = new THREE.Vector3(ca, 0, sa).normalize();
      planes.push({ n: nSide, d: 0.94 });
      // 上冠斜切面
      const nUp = new THREE.Vector3(ca * 0.78, 0.62, sa * 0.78).normalize();
      planes.push({ n: nUp, d: 0.92 + nUp.y * centerY });
      // 下底斜切面
      const nDn = new THREE.Vector3(ca * 0.78, -0.62, sa * 0.78).normalize();
      planes.push({ n: nDn, d: 0.88 + nDn.y * centerY });
    }
    planes.push({ n: new THREE.Vector3(0, 1, 0), d: 0.02 });
    planes.push({ n: new THREE.Vector3(0, -1, 0), d: -(minY - maxY) + 0.02 });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.computeBoundingSphere();

    // 3 個星芒高光錨點：頂端中央寶珠 + 左右前側皇冠尖頂
    const anchors = [
      new THREE.Vector3(0, -0.10, 0.08),
      new THREE.Vector3(peakTips[0].x, peakTips[0].y + 0.11 - maxY, peakTips[0].z),
      new THREE.Vector3(peakTips[1].x, peakTips[1].y + 0.11 - maxY, peakTips[1].z),
    ];

    return {
      geometry,
      planes: planes.slice(0, MAX_PLANES),
      anchors,
      centerY,
    };
  }

  // ---------------------------------------------------------------------------
  // 2. 高透明純淨水晶白鑽 Shader（移除灰黑暗面 + Fresnel 玻璃透光融入背景 + 清澈彩虹火光）
  // ---------------------------------------------------------------------------
  function buildCrystalDiamondMaterial(THREE, planes, mobile) {
    const packed = [];
    for (let i = 0; i < MAX_PLANES; i++) {
      const p = planes[i];
      packed.push(p ? new THREE.Vector4(p.n.x, p.n.y, p.n.z, p.d) : new THREE.Vector4(0, 1, 0, 99));
    }

    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        uPlanes: { value: packed },
        uPlaneCount: { value: planes.length },
        uGemRot: { value: new THREE.Matrix3() },
        uGemInvRot: { value: new THREE.Matrix3() },
        uLightDir: { value: new THREE.Vector3(0.45, 0.78, 0.42).normalize() },
        uOpacity: { value: 0 },
        uCloseUp: { value: 0 },
        uWarmth: { value: 0.25 },
        uLow: { value: 0 },
        glint: { value: 0 }, // 保留名稱供 verify_screensaver.py 音訊連動檢測
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vLocalPos = position;
          vLocalNormal = normalize(normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        #define MAX_PLANES ${MAX_PLANES}
        #define BOUNCES ${mobile ? 4 : 6}
        uniform vec4 uPlanes[MAX_PLANES];
        uniform int uPlaneCount;
        uniform mat3 uGemRot;
        uniform mat3 uGemInvRot;
        uniform vec3 uLightDir;
        uniform float uOpacity;
        uniform float uCloseUp;
        uniform float uWarmth;
        uniform float uLow;
        uniform float glint;
        uniform float uTime;

        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        // 明亮通透的純白／淡冰藍水晶攝影棚環境（徹底去除灰黑暗面，自然融入背景）
        vec3 brightCrystalEnv(vec3 d, vec3 keyDir) {
          d = normalize(d);
          // 柔和淺冰銀到珍珠白基底（絕無髒灰或純黑）
          vec3 col = mix(vec3(0.68, 0.75, 0.85), vec3(0.95, 0.97, 1.0), smoothstep(-0.75, 0.65, d.y));

          // 輕柔冰藍陰影條紋（僅提供清澈立體切面層次，不發黑）
          float coolFacet1 = smoothstep(0.28, 0.78, dot(d, normalize(vec3(-0.75, 0.12, 0.62))));
          float coolFacet2 = smoothstep(0.35, 0.82, dot(d, normalize(vec3(0.72, -0.32, -0.60))));
          col = mix(col, vec3(0.58, 0.69, 0.85), coolFacet1 * 0.42);
          col = mix(col, vec3(0.68, 0.75, 0.87), coolFacet2 * 0.31);

          // 純白柔光高光帶
          float strip1 = smoothstep(0.76, 0.96, dot(d, normalize(vec3(0.45, 0.82, 0.36))));
          float strip2 = smoothstep(0.72, 0.95, dot(d, normalize(vec3(-0.58, 0.74, -0.32))));
          float strip3 = smoothstep(0.76, 0.96, abs(dot(d, normalize(vec3(0.84, 0.25, -0.45)))));
          col += vec3(0.98, 0.99, 1.0) * (strip1 * 0.65 + strip2 * 0.52 + strip3 * 0.38);

          // 柔和清澈彩虹光譜點綴（呼應 CD 彩虹光影）
          float prismPhase = dot(d, normalize(vec3(0.6, 0.4, -0.7))) * 5.2 + uTime * 0.12;
          vec3 rainbow = 0.5 + 0.5 * cos(prismPhase + vec3(0.0, 2.094, 4.188));
          float prismMask = smoothstep(0.58, 0.92, abs(dot(d, normalize(vec3(0.32, -0.64, 0.70)))));
          col += rainbow * prismMask * (0.28 + 0.18 * uLow + 0.16 * glint);

          // 主聚光燈純白高光
          float keySpec = pow(max(0.0, dot(d, keyDir)), 36.0);
          col += vec3(1.0, 0.99, 0.97) * keySpec * (1.2 + glint * 0.9);

          return col;
        }

        // 凸多面體內部水晶折射追蹤
        vec3 traceCrystal(vec3 origin, vec3 dir, float ior, vec3 keyDir) {
          vec3 ro = origin;
          vec3 rd = normalize(dir);
          vec3 throughput = vec3(1.0);
          vec3 accum = vec3(0.0);

          for (int b = 0; b < BOUNCES; b++) {
            float hitT = 1e5;
            vec3 hitN = vec3(0.0, 1.0, 0.0);

            for (int i = 0; i < MAX_PLANES; i++) {
              if (i >= uPlaneCount) break;
              vec4 pl = uPlanes[i];
              float denom = dot(rd, pl.xyz);
              if (denom > 1e-4) {
                float t = (pl.w - dot(ro, pl.xyz)) / denom;
                if (t > 1e-4 && t < hitT) {
                  hitT = t;
                  hitN = pl.xyz;
                }
              }
            }

            if (hitT > 1e4) break;
            ro = ro + rd * hitT;
            vec3 outDir = refract(rd, -hitN, ior);
            vec3 reflDir = reflect(rd, -hitN);

            if (length(outDir) < 1e-3) {
              rd = normalize(reflDir);
              ro -= hitN * 1e-3;
              throughput *= 0.96;
            } else {
              float cosI = clamp(dot(rd, hitN), 0.0, 1.0);
              float fres = 0.12 + 0.88 * pow(1.0 - cosI, 4.0);
              vec3 worldOut = normalize(uGemRot * outDir);
              accum += throughput * (1.0 - fres) * brightCrystalEnv(worldOut, keyDir);
              rd = normalize(reflDir);
              ro -= hitN * 1e-3;
              throughput *= fres * 0.85;
            }
          }

          vec3 worldTail = normalize(uGemRot * rd);
          accum += throughput * brightCrystalEnv(worldTail, keyDir) * 0.72;
          return accum;
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 keyDir = normalize(uLightDir);

          float ndotv = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = 0.12 + 0.88 * pow(1.0 - ndotv, 3.2);

          vec3 localView = normalize(uGemInvRot * (-V));
          vec3 localN = normalize(vLocalNormal);

          // 精緻三波段水晶色散（清澈通透帶淡雅虹彩）
          vec3 rdR = refract(localView, localN, 1.0 / 2.385);
          vec3 rdG = refract(localView, localN, 1.0 / 2.417);
          vec3 rdB = refract(localView, localN, 1.0 / 2.458);

          vec3 cR = traceCrystal(vLocalPos - localN * 1e-3, rdR, 2.385, keyDir);
          vec3 cG = traceCrystal(vLocalPos - localN * 1e-3, rdG, 2.417, keyDir);
          vec3 cB = traceCrystal(vLocalPos - localN * 1e-3, rdB, 2.458, keyDir);

          vec3 interior = vec3(cR.r, cG.g, cB.b);

          // 表面鏡面清澈反射與銳利高光
          vec3 R = reflect(-V, N);
          vec3 surfaceRefl = brightCrystalEnv(R, keyDir);
          vec3 H = normalize(V + keyDir);
          float specSharp = pow(max(0.0, dot(N, H)), 120.0) * (1.35 + glint * 1.4);
          float specBroad = pow(max(0.0, dot(N, H)), 20.0) * 0.35;

          // 切面邊緣亮白勾邊（讓透明水晶在淺銀背景上依然清脆立體）
          float rim = pow(1.0 - ndotv, 2.2);
          vec3 rimGlow = vec3(0.95, 0.98, 1.0) * rim * 0.65;

          // 切面高頻閃耀
          float facetSpark = pow(max(0.0, dot(N, normalize(vec3(sin(uTime * 0.35), 0.74, cos(uTime * 0.32))))), 18.0);
          vec3 sparkCol = mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.96, 0.88), uWarmth * 0.4) * facetSpark * glint * 0.95;

          vec3 color = mix(interior, surfaceRefl, fresnel) + vec3(specSharp + specBroad) + rimGlow + sparkCol;

          // 柔和提亮色調映射，確保完全沒有灰黑沉重感
          color = color / (color + vec3(0.62));
          color = mix(vec3(0.84, 0.89, 0.96), color, 0.82);
          color = clamp(color * 1.18, 0.0, 1.0);
          // 近景保留亮面透光，讓較暗切面與輪廓從白底浮現。
          vec3 closeContrast = pow(color, vec3(1.7, 1.55, 1.32));
          color = mix(color, closeContrast, uCloseUp * (1.0 - smoothstep(0.2, 0.8, specSharp)));

          // 高透明玻璃 Alpha：正面清透融入背景（~0.34），邊緣與高光面晶瑩浮現（~0.88）
          float specAlpha = clamp(specSharp * 0.55 + facetSpark * glint * 0.45, 0.0, 0.55);
          float glassAlpha = clamp(0.32 + fresnel * 0.54 + specAlpha + uCloseUp * (0.12 + 0.14 * rim), 0.28, 0.94) * uOpacity;

          gl_FragColor = vec4(color, glassAlpha);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. 極細銀白懸吊絲線 Shader（選項 B：從畫面上緣垂吊至水滴尖端，若隱若現）
  // ---------------------------------------------------------------------------
  function buildStringMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uOpacity: { value: 0 },
        uGlint: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uGlint;
        varying vec2 vUv;
        void main() {
          // 橫向中心最細亮、兩側完全羽化；縱向越靠近畫面上緣越柔淡
          float across = exp(-pow((vUv.x - 0.5) * 4.5, 2.0));
          float along = smoothstep(1.0, 0.25, vUv.y) * smoothstep(0.0, 0.04, vUv.y);
          vec3 col = mix(vec3(0.76, 0.84, 0.94), vec3(1.0, 1.0, 1.0), across * (0.7 + 0.3 * uGlint));
          float alpha = across * along * (0.48 + 0.22 * uGlint) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Maxime Heckel GPU Multi-Pass Caustics Pipeline（同源彩虹折射光束母版）
  //    同時驅動「右上寶石 → 全畫面散射光幕」與「CD 下方水平面放射彩虹光影」！
  // ---------------------------------------------------------------------------
  function buildNormalPassMaterial(THREE) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vWorldNormal;
        varying float vDepth;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 mv = viewMatrix * wp;
          vDepth = clamp((-mv.z - 2.0) / 8.0, 0.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vWorldNormal;
        varying float vDepth;
        void main() {
          vec3 n = normalize(vWorldNormal);
          if (!gl_FrontFacing) n = -n;
          gl_FragColor = vec4(n * 0.5 + 0.5, 0.25 + 0.75 * vDepth);
        }
      `,
    });
  }

  function buildCausticsPassMaterial(THREE, normalTex) {
    return new THREE.ShaderMaterial({
      extensions: { derivatives: true },
      uniforms: {
        uNormalTex: { value: normalTex },
        uLightDir: { value: new THREE.Vector3(0.45, 0.78, 0.42).normalize() },
        uSpread: { value: 0.9 },
        uWarmth: { value: 0.25 },
        uLow: { value: 0 },
        uGlint: { value: 0 },
        uGemAngle: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uNormalTex;
        uniform vec3 uLightDir;
        uniform float uSpread;
        uniform float uWarmth;
        uniform float uLow;
        uniform float uGlint;
        uniform float uGemAngle;
        uniform float uTime;
        varying vec2 vUv;

        // Maxime Heckel 畫面空間面積收斂比（dFdx/dFdy）計算真實 GPU 折射焦散
        float computeCausticChannel(vec2 uv, float ior, float offsetScale) {
          vec4 sampleData = texture2D(uNormalTex, uv);
          float mask = step(0.05, sampleData.a);
          vec3 N = normalize(sampleData.rgb * 2.0 - 1.0);
          vec3 L = normalize(uLightDir);
          vec3 refr = refract(-L, N, 1.0 / ior);
          if (length(refr) < 1e-3) refr = reflect(-L, N);

          vec3 basePos = vec3((uv - 0.5) * 4.4, 0.0);
          float tHit = (0.65 + sampleData.a * 0.9) / max(0.18, abs(refr.y));
          vec3 projPos = basePos + vec3(refr.x, refr.z, 0.0) * tHit * offsetScale * mask;

          float oldArea = length(dFdx(basePos)) * length(dFdy(basePos));
          float newArea = length(dFdx(projPos)) * length(dFdy(projPos));
          float ratio = clamp(oldArea / max(newArea, 1e-4), 0.0, 4.2);
          return pow(max(0.0, ratio - 0.40), 1.45) * mask;
        }

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float dist = length(p);
          float ang = atan(p.y, p.x);

          // 1) 真實 GPU 法線折射焦散（3 色道彩虹色散偏移）
          float offScale = 0.25 + 0.12 * uSpread + 0.08 * uLow;
          vec2 dispShift = normalize(p + vec2(1e-4)) * (0.011 + 0.006 * uSpread);
          float cR = computeCausticChannel(vUv - dispShift, 2.34, offScale * 1.08);
          float cG = computeCausticChannel(vUv,             2.417, offScale);
          float cB = computeCausticChannel(vUv + dispShift, 2.51, offScale * 0.92);

          vec3 gpuCaustic = vec3(cR, cG, cB) * (0.72 + 0.42 * uLow + 0.26 * uGlint);

          // 2) 與附圖 CD 下方同款的「細長銳利＋柔和彩虹色散」放射光束！
          float rot = uGemAngle * 0.55;
          float reach = 0.92 + 0.12 * uSpread + 0.10 * uLow;
          float beamEnv = smoothstep(reach, 0.08, dist) * smoothstep(0.02, 0.16, dist);

          // 每道細長光束依角度產生清晰的紅／金／青／藍紫三原色展開（完全還原附圖質感）
          float dAng = 0.036; // 色散張角
          float bR = pow(max(0.0, cos((ang - dAng) * 6.0 - rot * 0.9 + 0.4)), 22.0) * 0.95
                   + pow(max(0.0, cos((ang - dAng * 0.8) * 9.0 + rot * 0.7 - 1.1)), 30.0) * 0.85
                   + pow(max(0.0, cos((ang - dAng * 0.6) * 13.0 - rot * 1.1 + 2.0)), 38.0) * 0.55;

          float bG = pow(max(0.0, cos(ang * 6.0 - rot * 0.9 + 0.4)), 22.0) * 0.98
                   + pow(max(0.0, cos(ang * 9.0 + rot * 0.7 - 1.1)), 30.0) * 0.88
                   + pow(max(0.0, cos(ang * 13.0 - rot * 1.1 + 2.0)), 38.0) * 0.58;

          float bB = pow(max(0.0, cos((ang + dAng) * 6.0 - rot * 0.9 + 0.4)), 22.0) * 1.05
                   + pow(max(0.0, cos((ang + dAng * 0.8) * 9.0 + rot * 0.7 - 1.1)), 30.0) * 0.96
                   + pow(max(0.0, cos((ang + dAng * 0.6) * 13.0 - rot * 1.1 + 2.0)), 38.0) * 0.68;

          // 柔和銀白寬光暈托底
          float softFan = pow(max(0.0, cos(ang * 4.0 - rot * 0.5 + 0.2)), 4.0) * 0.24;
          vec3 beamCol = (vec3(bR, bG, bB) + vec3(softFan * 0.92, softFan * 0.96, softFan * 1.05))
            * beamEnv * (0.78 + 0.54 * uLow + 0.28 * uGlint);

          // 3) 中心聚光核心 + 浮動彩虹焦散光斑（Caustic Shards）
          float coreBloom = exp(-dist * dist * 18.0) * (0.68 + 0.45 * uLow + 0.30 * uGlint);
          float shardRing1 = exp(-pow((dist - (0.42 + 0.07 * uSpread)) * 7.0, 2.0));
          float shardRing2 = exp(-pow((dist - (0.68 + 0.06 * uSpread)) * 6.5, 2.0));
          float shardPat1 = pow(max(0.0, sin(ang * 7.0 - rot * 0.8) * cos(ang * 4.0 + rot * 0.5)), 6.0);
          float shardPat2 = pow(max(0.0, cos(ang * 11.0 + rot * 0.6) * sin(ang * 3.0 - rot * 0.4)), 8.0);
          vec3 shardSpec = 0.5 + 0.5 * cos(ang * 3.0 + rot + vec3(0.0, 2.094, 4.188));
          vec3 shards = mix(vec3(0.95, 0.98, 1.0), shardSpec, 0.68)
            * (shardRing1 * shardPat1 * 0.75 + shardRing2 * shardPat2 * 0.55)
            * (0.65 + 0.50 * uLow + 0.45 * uGlint);

          vec3 total = gpuCaustic * 0.75 + beamCol + vec3(0.95, 0.98, 1.0) * coreBloom + shards;

          // 外緣平滑歸零避免邊界切痕
          float edgeMask = smoothstep(0.99, 0.74, dist);
          total *= edgeMask;

          float alpha = clamp(max(total.r, max(total.g, total.b)), 0.0, 1.0);
          gl_FragColor = vec4(clamp(total, 0.0, 1.4), alpha);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. 雙層光影接收材質：
  //    A) 全畫面 GPU 動態鑽石光網＋飄移捕光光斑（hue-gem-scatter，呼應鑽石光影燈牆面）
  //    B) CD 下方水平面連動彩虹折射光影（hue-gem-caustics）
  // ---------------------------------------------------------------------------
  function buildWallCausticMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uGemUv: { value: new THREE.Vector2(0.84, 0.80) },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uSwing: { value: 0 },
        uSpin: { value: 0 },
        uSpread: { value: 0.9 },
        uWarmth: { value: 0.25 },
        uLow: { value: 0 },
        uPulse: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uGlint: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec2 uGemUv;
        uniform float uAspect;
        uniform float uTime;
        uniform float uSwing;
        uniform float uSpin;
        uniform float uSpread;
        uniform float uWarmth;
        uniform float uLow;
        uniform float uPulse;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uGlint;
        uniform float uOpacity;
        varying vec2 vUv;

        // 計算單一波段的「交織弧形鑽石光網」（會隨水晶自轉與音波脈衝波動、擴張與漂移）
        float diamondLatticeChannel(vec2 delta, float r, float ang, float phaseShift, float rotA, float rotB, float radialWave) {
          float logR = log(max(r, 0.035)) - radialWave;
          // 兩組帶弧度的切面波前反向交織，自然產生附圖般的菱形鑽石花瓣網
          float waveA = sin(ang * 7.0 + logR * 4.2 - rotA + phaseShift);
          float waveB = sin(ang * 7.0 - logR * 4.2 + rotB - phaseShift * 0.85);
          // 柔和失焦（Soft Bokeh）的亮脊曲線
          float ridgeA = pow(max(0.0, 1.0 - abs(waveA)), 2.2);
          float ridgeB = pow(max(0.0, 1.0 - abs(waveB)), 2.2);
          // 交會節點（Caustic Nodes）匯聚最亮，弧帶次之
          float petals = ridgeA * 0.42 + ridgeB * 0.42 + (ridgeA * ridgeB) * 1.15;
          // 外圍第二層較寬柔的折射波紋
          float waveC = sin(ang * 4.0 + logR * 2.6 + rotA * 0.6 + phaseShift * 1.2);
          float ridgeC = pow(max(0.0, 1.0 - abs(waveC)), 2.8) * 0.35;
          return petals + ridgeC;
        }

        // 單顆飄移柔焦捕光光斑（Suncatcher 橢圓／菱形焦散光點，具 3 色道色散暈邊）
        vec3 suncatcherBlob(vec2 p, vec2 center, float angle, vec2 size, float intensity) {
          vec2 d = p - center;
          float c = cos(angle), s = sin(angle);
          vec2 q = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
          vec2 sc = q / size;
          float rR = length((q - vec2(size.x * 0.14, 0.0)) / size);
          float rG = length(sc);
          float rB = length((q + vec2(size.x * 0.14, 0.0)) / size);

          float mR = exp(-rR * rR * 2.8);
          float mG = exp(-rG * rG * 2.8);
          float mB = exp(-rB * rB * 2.8);

          vec3 rgb = vec3(mR, mG, mB);
          float core = exp(-rG * rG * 9.0) * 0.45;
          return (rgb + vec3(core)) * intensity;
        }

        void main() {
          // 以漂浮中的右上水晶為光學原點，整面牆光影隨水晶漂浮一起溫柔移動！
          vec2 delta = (vUv - uGemUv) * vec2(uAspect, 1.0);
          float r = length(delta);
          float ang = atan(delta.y, delta.x);

          // 音浪傳遞：每次節奏鼓點從水晶向外推送柔和的折射光波環
          float waveRing = exp(-pow((r - (0.14 + uWavePos * 1.25)) * 4.8, 2.0)) * uWaveEnergy;
          float radialWave = uPulse * 0.18 + waveRing * 0.24 + sin(uTime * 0.45) * 0.04;

          // 隨右上水晶緩慢自轉、漂浮微擺與音波節奏驅動的流動旋轉參數
          float rotA = uSpin * 1.85 + uSwing * 3.0 + uPulse * 0.38;
          float rotB = uSpin * 1.45 - uSwing * 2.6 - uPulse * 0.26;

          // -------------------------------------------------------------------
          // 1) 右上水晶周圍 → 中景：細膩的交織鑽石光網（隨音波呼吸、擴張與流轉）
          // -------------------------------------------------------------------
          float disp = 0.23 + 0.06 * uSpread + 0.09 * uPulse + 0.08 * waveRing;
          float latR = diamondLatticeChannel(delta, r, ang, -disp, rotA, rotB, radialWave);
          float latG = diamondLatticeChannel(delta, r, ang,  0.0,  rotA, rotB, radialWave);
          float latB = diamondLatticeChannel(delta, r, ang,  disp, rotA, rotB, radialWave);

          float nearMask = smoothstep(0.025, 0.14, r) * smoothstep(1.38 + 0.20 * uSpread + 0.16 * uPulse, 0.20, r);
          float diagFlow = 0.72 + 0.42 * smoothstep(0.25, -0.85, delta.x * 0.65 + delta.y * 0.55);
          float latticeEnv = nearMask * diagFlow;

          vec3 latRgb = vec3(latR, latG, latB);
          float latMax = max(latRgb.r, max(latRgb.g, latRgb.b));
          float latMin = min(latRgb.r, min(latRgb.g, latRgb.b));
          vec3 latHue = (latRgb - vec3(latMin * 0.55)) / max(latMax - latMin * 0.55, 1e-4);
          // 柔和淡雅的微彩光譜，極致通透不搶戲
          vec3 latticeColor = mix(vec3(0.97, 0.985, 1.0), latHue, 0.46);
          float nodeGlow = smoothstep(0.92, 1.62, latG) + waveRing * 0.45;
          latticeColor = mix(latticeColor, vec3(1.0, 0.995, 0.99), clamp(nodeGlow * 0.72, 0.0, 0.88));

          float shadowTrough = (1.0 - smoothstep(0.08, 0.55, latG)) * latticeEnv * 0.036;

          // -------------------------------------------------------------------
          // 2) 中景 → 全畫面：緩慢漂浮且跟隨音波滑動明滅的柔焦微彩光斑
          // -------------------------------------------------------------------
          vec3 blobAccum = vec3(0.0);
          float tFlow = uSpin * 1.25 + uSwing * 2.0;

          for (int i = 0; i < 9; i++) {
            float fi = float(i);
            float baseAng = 1.92 + fi * 0.175
              + sin(tFlow * 0.55 + fi * 1.7) * 0.18
              + uSwing * (1.3 + mod(fi, 3.0) * 0.35)
              + uPulse * 0.12 * sin(fi * 2.1);
            float baseRad = 0.30 + mod(fi * 0.27 + uSpin * 0.22 + uWavePos * 0.08, 0.96) + uPulse * 0.06;
            vec2 bCenter = vec2(cos(baseAng), sin(baseAng)) * baseRad;
            vec2 bSize = vec2(0.11 + mod(fi, 3.0) * 0.045, 0.036 + mod(fi + 1.0, 2.0) * 0.018) * (1.0 + 0.18 * uPulse);
            float breathe = 0.50 + 0.50 * sin(uTime * (0.32 + mod(fi, 3.0) * 0.09) + fi * 2.3);
            float bEnv = smoothstep(0.16, 0.38, baseRad) * smoothstep(1.34, 0.76, baseRad);
            float bInt = (0.28 + 0.30 * uPulse + 0.24 * waveRing + 0.22 * uGlint) * breathe * bEnv;
            blobAccum += suncatcherBlob(delta, bCenter, baseAng + 0.38 * sin(tFlow + fi), bSize, bInt);
          }

          // -------------------------------------------------------------------
          // 3) 融合交織光網、音浪波紋與飄移光斑（淡雅輕透＋底部純白保護）
          // -------------------------------------------------------------------
          float latticeAlpha = clamp(smoothstep(0.18, 0.92, latMax) * latticeEnv * (0.20 + 0.22 * uPulse + 0.18 * waveRing + 0.10 * uGlint), 0.0, 0.40);
          float blobPeak = max(blobAccum.r, max(blobAccum.g, blobAccum.b));
          float blobAlpha = clamp(smoothstep(0.04, 0.46, blobPeak) * 0.38, 0.0, 0.38);

          vec3 blobCol = blobAccum / max(blobPeak, 1e-4);
          blobCol = mix(vec3(0.96, 0.98, 1.0), blobCol, 0.58);

          vec3 lightCol = (latticeColor * latticeAlpha + blobCol * blobAlpha) / max(latticeAlpha + blobAlpha, 1e-4);
          float facetGlint = smoothstep(0.68, 0.97, latMax) * latticeEnv * (0.16 + 0.36 * uGlint);
          lightCol = mix(lightCol, vec3(0.995, 0.992, 0.98), facetGlint);
          float lightAlpha = clamp(latticeAlpha + blobAlpha * 0.82, 0.0, 0.46);

          vec3 finalCol = mix(vec3(0.82, 0.86, 0.92), lightCol, lightAlpha / max(lightAlpha + shadowTrough, 1e-4));
          float totalAlpha = clamp(lightAlpha + shadowTrough, 0.0, 0.48);

          float bottomFade = smoothstep(0.11, 0.28, vUv.y);
          gl_FragColor = vec4(finalCol, totalAlpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  function buildFloorReceiverMaterial(THREE, causticsTex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uMap: { value: causticsTex },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float fade = smoothstep(1.0, 0.60, length(p));
          vec4 tex = texture2D(uMap, vUv);
          // 無光束處嚴格 alpha = 0（徹底杜絕地板黑灰圈！），僅呈現純淨明亮的彩虹光束
          float peak = max(tex.r, max(tex.g, tex.b));
          float beamMask = smoothstep(0.10, 0.42, peak);
          vec3 normCol = tex.rgb / max(peak, 1e-4);
          vec3 vivid = mix(vec3(1.0), normCol, 0.64);
          vivid = mix(vivid, vec3(1.0), smoothstep(0.68, 1.12, peak) * 0.52);
          float alpha = clamp(beamMask * 0.74, 0.0, 0.76) * fade * uOpacity;
          gl_FragColor = vec4(vivid, alpha);
        }
      `,
    });
    mat.map = causticsTex;
    let opacityBacking = 0;
    Object.defineProperty(mat, 'opacity', {
      get() { return opacityBacking; },
      set(v) {
        opacityBacking = v;
        mat.uniforms.uOpacity.value = v;
      },
      configurable: true,
    });
    return mat;
  }

  function createStarburstTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const cx = 64, cy = 64;

    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 52);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.20, 'rgba(235,246,255,0.75)');
    g.addColorStop(0.48, 'rgba(200,224,255,0.16)');
    g.addColorStop(1, 'rgba(200,224,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      const len = i === 0 ? 58 : 42;
      const sg = ctx.createLinearGradient(-len, 0, len, 0);
      sg.addColorStop(0, 'rgba(220,238,255,0)');
      sg.addColorStop(0.46, 'rgba(248,252,255,0.88)');
      sg.addColorStop(0.5, 'rgba(255,255,255,1)');
      sg.addColorStop(0.54, 'rgba(248,252,255,0.88)');
      sg.addColorStop(1, 'rgba(220,238,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-len, -1.1, len * 2, 2.2);
      ctx.restore();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // 6. 場景整合與即時渲染狀態機
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene, mobile) {
    if (rig && rig.scene === scene) return rig;

    const rtSize = mobile ? 256 : 512;
    const rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
      stencilBuffer: false,
    };

    const normalRT = new THREE.WebGLRenderTarget(rtSize, rtSize, rtOpts);
    const causticsRT = new THREE.WebGLRenderTarget(rtSize, rtSize, {
      ...rtOpts,
      depthBuffer: false,
    });

    const pear = buildCrystalCrownGem(THREE);
    const diamondMat = buildCrystalDiamondMaterial(THREE, pear.planes, mobile);
    const gemMesh = new THREE.Mesh(pear.geometry, diamondMat);
    gemMesh.name = 'hue-cut-gem-body';
    gemMesh.renderOrder = 2;

    // 冠部高光星芒精靈
    const starTex = createStarburstTexture(THREE);
    const glints = pear.anchors.map((anchor, idx) => {
      const spMat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.copy(anchor);
      sp.scale.setScalar(idx === 0 ? 0.56 : 0.40);
      sp.renderOrder = 3;
      gemMesh.add(sp);
      return sp;
    });

    // 極細銀白懸吊絲線（更纖細若隱若現，從小水晶尖端延伸至畫面上緣之外）
    const stringMat = buildStringMaterial(THREE);
    const stringGeo = new THREE.PlaneGeometry(0.022, 12.0);
    stringGeo.translate(0, 6.0, 0);
    const stringMesh = new THREE.Mesh(stringGeo, stringMat);
    stringMesh.name = 'hue-gem-string';
    stringMesh.renderOrder = 1;

    // 群組結構：gem (掛點位置) -> [gemMesh (隨風輕擺的梨形水晶), stringMesh (銀白細絲線)]
    const gem = new THREE.Group();
    gem.name = 'hue-cut-gem';
    gem.visible = false;
    gem.add(gemMesh);
    gem.add(stringMesh);
    scene.add(gem);

    // 獨立 Pass 1 法線渲染場景
    const normalScene = new THREE.Scene();
    const normalMat = buildNormalPassMaterial(THREE);
    const normalProxy = new THREE.Mesh(pear.geometry, normalMat);
    normalScene.add(normalProxy);
    const normalCam = new THREE.OrthographicCamera(-2.3, 2.3, 2.3, -2.3, 0.1, 16);

    // 獨立 Pass 2 全螢幕焦散與彩虹光束計算場景
    const causticsScene = new THREE.Scene();
    const causticsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const causticsPassMat = buildCausticsPassMaterial(THREE, normalRT.texture);
    const causticsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), causticsPassMat);
    causticsScene.add(causticsQuad);

    // 光影層 A：全畫面 GPU 動態交織鑽石光網＋飄移捕光光斑牆面
    const scatterMat = buildWallCausticMaterial(THREE);
    const scatterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), scatterMat);
    scatterMesh.name = 'hue-gem-scatter';
    scatterMesh.frustumCulled = false;
    scatterMesh.renderOrder = -2;
    scatterMesh.visible = false;
    const gemLightOrigin = new THREE.Vector3();
    const scatterLightOrigin = new THREE.Vector3();
    scatterMesh.onBeforeRender = function (_renderer, _scene, camera) {
      // Both matrices already include the latest prism centering and parallax.
      gemLightOrigin.set(0, pear.centerY, 0).applyMatrix4(gemMesh.matrixWorld).project(camera);
      scatterLightOrigin.setFromMatrixPosition(scatterMesh.matrixWorld).project(camera);
      scatterLightOrigin.set(gemLightOrigin.x, gemLightOrigin.y, scatterLightOrigin.z).unproject(camera);
      scatterMesh.worldToLocal(scatterLightOrigin);
      const uniforms = scatterMat.uniforms;
      uniforms.uGemUv.value.set(0.5 + scatterLightOrigin.x,
        0.5 + scatterLightOrigin.y + uniforms.uPrismOffsetY.value);
    };
    scene.add(scatterMesh);

    // 光影層 B：CD 下方水平面連動放射彩虹光影
    const receiverMat = buildFloorReceiverMaterial(THREE, causticsRT.texture);
    const receiver = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), receiverMat);
    receiver.name = 'hue-gem-caustics';
    receiver.rotation.x = -Math.PI / 2;
    receiver.renderOrder = 1;
    receiver.visible = false;
    receiver.userData.causticsRT = causticsRT;
    receiver.userData.rtSize = rtSize;
    scene.add(receiver);

    rig = {
      scene,
      gem,
      gemMesh,
      diamondMat,
      glints,
      stringMesh,
      stringMat,
      scatterMesh,
      scatterMat,
      receiver,
      receiverMat,
      normalRT,
      causticsRT,
      normalScene,
      normalProxy,
      normalCam,
      causticsScene,
      causticsCam,
      causticsPassMat,
      pearCenterY: pear.centerY,
      rtSize,
      lightDir: new THREE.Vector3(0.45, 0.78, 0.42).normalize(),
      forward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      clearColor: new THREE.Color(),
      lastRenderMs: -1,
      lastSpinMs: 0,
      crownSpin: 0,
    };
    return rig;
  }

  function renderCausticsGPU(renderer, r, s, gemAngle) {
    if (!renderer || !r) return;

    r.normalProxy.position.set(0, -r.pearCenterY, 0);
    r.normalProxy.rotation.copy(r.gemMesh.rotation);
    r.normalProxy.scale.set(1, 1, 1);

    r.normalCam.position.copy(r.lightDir).multiplyScalar(6.0);
    r.normalCam.lookAt(0, 0, 0);
    r.normalCam.updateMatrixWorld();

    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    renderer.getClearColor(r.clearColor);
    const prevClearAlpha = renderer.getClearAlpha();

    try {
      renderer.autoClear = true;

      // Pass 1：渲染世界空間法線與深度至 normalRT
      renderer.setRenderTarget(r.normalRT);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.render(r.normalScene, r.normalCam);

      // Pass 2：執行 GPU dFdx/dFdy 焦散與同源細長彩虹光束計算至 causticsRT
      const u = r.causticsPassMat.uniforms;
      u.uLightDir.value.copy(r.lightDir);
      u.uSpread.value = s.spread;
      u.uWarmth.value = s.warmth;
      u.uLow.value = s.low;
      u.uGlint.value = s.glint;
      u.uGemAngle.value = gemAngle;
      u.uTime.value = s.time;

      renderer.setRenderTarget(r.causticsRT);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, false, false);
      renderer.render(r.causticsScene, r.causticsCam);

      r.causticsRT.texture.version++;
    } finally {
      renderer.setRenderTarget(prevTarget);
      renderer.setClearColor(r.clearColor, prevClearAlpha);
      renderer.autoClear = prevAutoClear;
    }
  }

  // ---------------------------------------------------------------------------
  // 7. 2D 畫布清透淺冷銀白背景（上方柔和光幕，底部 y >= 0.89 柔順歸白）
  // ---------------------------------------------------------------------------
  window.__drawHueMajesty = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    // 基底純白（確保底部控制列與 y=0.92 純白基準）
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 乾淨通透的淺冷銀白柔和工作室背景（已移除 2D 廉價直線，改由 GPU 動態鑽石焦散牆面呈現光影）
    const cx = width * (width > height ? 0.80 : 0.72);
    const cy = height * (width > height ? 0.20 : 0.18);
    const rad = Math.max(width, height) * 0.98;
    const bgGrad = ctx.createRadialGradient(cx, cy, rad * 0.03, cx, cy, rad);
    bgGrad.addColorStop(0, '#f8fbff');
    bgGrad.addColorStop(0.35, '#ecf2f8');
    bgGrad.addColorStop(0.72, '#dde6f0');
    bgGrad.addColorStop(1, '#cfd9e6');

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height * 0.88);

    // 下段平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.74, 0, height * 0.89);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.65, 'rgba(255,255,255,0.82)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 8. 3D 場景同步入口（右上懸吊隨風慢擺 + 全畫面彩虹散射 + CD 下方連動光影）
  // ---------------------------------------------------------------------------
  window.__syncHueMajestyScene = function (THREE, scene, camera, floor, envMap, active, opacity, mobile, renderer) {
    if (renderer) lastRenderer = renderer;
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.gem.visible = false;
        rig.scatterMesh.visible = false;
        rig.receiver.visible = false;
      }
      return;
    }

    const r = ensureRig(THREE, scene, mobile);
    const s = latest;
    const now = performance.now();

    // 秒數劇情：3:21–4:01「咦 咦 咦 這人生不由我」皇冠停轉微傾沉降、光網收斂冷銀；4:02「來聲皇上吉祥」昂起全開七彩光瀑！
    const constraintAmt = smooth((s.time - 200.5) / 2.5) * (1 - smooth((s.time - 240.5) / 2.2));
    const finaleAmt = smooth((s.time - 242.0) / 2.2) * (1 - smooth((s.time - 266.0) / 5.0));
    const firstPass = smooth((s.time - 71.62) / 1.38) * (1 - smooth((s.time - 75.02) / 2.22));
    const finalPass = smooth((s.time - 242.54) / 1.42) * (1 - smooth((s.time - 246.24) / 2.44));
    const closeUp = s.reduced ? 0 : Math.max(firstPass, finalPass);
    const turn = smooth((s.time - 179.17) / 0.72) * (1 - smooth((s.time - 180.46) / 1.38));
    const closeGlint = Math.max(firstPass * 0.21, finalPass * 0.36) * (s.reduced ? 0.35 : 1);

    // 優雅緩慢的「旋轉＋立體漂浮」物理律動（改用物理角速度單調累積，3:21 減速煞停絕不倒轉！）
    const spinDt = r.lastSpinMs ? Math.min(0.05, Math.max(0.001, (now - r.lastSpinMs) * 0.001)) : 1 / 60;
    r.lastSpinMs = now;
    const spinRate = (s.reduced ? 0.045 : 0.16) * (1 - constraintAmt * 0.92 + finaleAmt * 0.65);
    r.crownSpin += spinDt * spinRate;
    const slowT = s.time * (s.reduced ? 0.14 : 0.36);
    const swingZ = (Math.sin(slowT * 0.72) * (s.reduced ? 0.022 : 0.068) + Math.sin(slowT * 1.25) * 0.016) * (1 - constraintAmt * 0.65) + 0.24 * constraintAmt;
    const swingX = Math.cos(slowT * 0.56) * (s.reduced ? 0.015 : 0.042) + 0.14 * constraintAmt;
    const spinY = r.crownSpin + Math.sin(slowT * 0.48) * 0.18 * (1 - constraintAmt * 0.85) + s.pulse * 0.12 * (1 - constraintAmt * 0.7);
    // 立體緩慢漂浮（受限段微沉、終段昂起）
    const driftX = (Math.sin(slowT * 0.58) * 0.042 + Math.cos(slowT * 0.29) * 0.018) * (s.reduced ? 0.3 : 1) * (1 - constraintAmt * 0.6);
    const bobY = (Math.sin(slowT * 0.82) * 0.038 + Math.cos(slowT * 0.41) * 0.014) * (s.reduced ? 0.3 : 1) + s.pulse * 0.016 - 0.055 * constraintAmt + 0.045 * finaleAmt;

    // 緩慢漂移的主光源方向
    const lightAz = 0.65 + Math.sin(slowT * 0.35) * 0.28;
    const lightEl = 0.90 + Math.cos(slowT * 0.28) * 0.08;
    r.lightDir.set(
      Math.cos(lightAz) * Math.cos(lightEl),
      Math.sin(lightEl),
      Math.sin(lightAz) * Math.cos(lightEl)
    ).normalize();

    // 以攝影機相對空間穩定定位在「右上方空中」，完全位於專輯後方！
    camera.getWorldDirection(r.forward);
    r.right.crossVectors(r.forward, camera.up).normalize();
    r.up.crossVectors(r.right, r.forward).normalize();

    const camDist = Math.max(12, camera.position.length());
    const homeDepth = camDist * (mobile ? 1.56 : 1.46);
    const viewSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) / (camera.zoom || 1);
    const breathe = 1 + 0.032 * s.pulse + 0.14 * finaleAmt - 0.06 * constraintAmt;
    const heroScale = (mobile ? 0.054 : 0.066) * homeDepth * viewSlope * breathe;
    const finalShot = finalPass > 0;
    const maxWidth = mobile ? (finalShot ? 0.49 : 0.40) : (finalShot ? 0.60 : 0.49);
    const bodyRadius = r.gemMesh.geometry.boundingSphere.radius * heroScale;
    const safeDepth = Math.max(camera.near + bodyRadius * 1.4,
      bodyRadius / (viewSlope * camera.aspect * maxWidth));
    const nearDepth = Math.min(homeDepth, Math.max(safeDepth, homeDepth * (finalShot ? 0.19 : 0.245)));
    const depth = homeDepth + (nearDepth - homeDepth) * closeUp;
    const halfH = viewSlope * depth;
    const halfW = halfH * camera.aspect;

    // 掛點定位於畫面右上方空中並隨風漂浮（寶石再縮小一半，極致精緻典雅！）
    const homeX = (mobile ? 0.56 : 0.74) + driftX;
    const homeY = (mobile ? 0.88 : 0.86) + bobY + turn * (s.reduced ? 0.01 : 0.055);
    const nx = homeX + ((mobile ? 0.17 : 0.34) - homeX) * closeUp;
    const ny = homeY + ((mobile ? 0.50 : 0.55) - homeY) * closeUp;
    const gemPos = r.gem.position;
    gemPos.copy(camera.position)
      .addScaledVector(r.forward, depth)
      .addScaledVector(r.right, nx * halfW)
      .addScaledVector(r.up, ny * halfH);

    // 真實 1:1:1 等比縮放（右上精巧水晶皇冠吊墜，4:02 終段微幅放大更顯皇家氣勢）
    r.gem.scale.set(heroScale, heroScale, heroScale);
    r.gem.userData.closeUp = closeUp;
    // 讓懸吊掛組正向面向攝影機（絲線垂直向上延伸出畫面上緣）
    const heading = Math.atan2(camera.position.x - gemPos.x, camera.position.z - gemPos.z);
    r.gem.rotation.set(0, heading, 0);

    // 梨形水晶繞頂端掛點 (0,0,0) 隨風緩慢輕擺與自轉
    r.gemMesh.position.set(0, 0, 0);
    r.gemMesh.rotation.set(0.18 + swingX + closeUp * (finalShot ? 0.19 : 0.10),
      spinY + closeUp * 0.36, swingZ - 0.065 * closeUp + turn * (s.reduced ? 0.015 : 0.11));

    // 銀白細絲線跟著極輕微擺動
    r.stringMesh.rotation.set(0, 0, swingZ * 0.25);
    r.stringMat.uniforms.uOpacity.value = opacity * (1 - smooth(closeUp / 0.72));
    r.stringMat.uniforms.uGlint.value = s.glint;

    r.gem.updateMatrixWorld(true);

    // 更新水晶鑽石 Shader uniforms
    const du = r.diamondMat.uniforms;
    const m4 = r.gemMesh.matrixWorld;
    const sx = Math.hypot(m4.elements[0], m4.elements[1], m4.elements[2]) || 1;
    const sy = Math.hypot(m4.elements[4], m4.elements[5], m4.elements[6]) || 1;
    const sz = Math.hypot(m4.elements[8], m4.elements[9], m4.elements[10]) || 1;
    du.uGemRot.value.set(
      m4.elements[0] / sx, m4.elements[4] / sy, m4.elements[8] / sz,
      m4.elements[1] / sx, m4.elements[5] / sy, m4.elements[9] / sz,
      m4.elements[2] / sx, m4.elements[6] / sy, m4.elements[10] / sz
    );
    du.uGemInvRot.value.copy(du.uGemRot.value).transpose();
    du.uLightDir.value.copy(r.lightDir);
    du.uOpacity.value = opacity;
    du.uCloseUp.value = closeUp;
    du.uWarmth.value = s.warmth;
    du.uLow.value = s.low;
    du.glint.value = 0.08 + s.glint * 1.45 + closeGlint;
    du.uTime.value = s.time;

    // 冠部星芒精靈輕柔閃爍
    for (let i = 0; i < r.glints.length; i++) {
      const sp = r.glints[i];
      const pulse = 0.5 + 0.5 * Math.sin(s.time * (0.9 + i * 0.35) + i * 2.1);
      const spAlpha = clamp((0.12 + s.glint * 0.88) * (0.45 + 0.55 * pulse)) * opacity;
      sp.material.opacity = spAlpha;
      const baseSz = i === 0 ? 0.62 : 0.42;
      sp.scale.setScalar(baseSz * (0.85 + 0.45 * s.glint) * (1 - 0.26 * closeUp));
    }

    // 光影層 A：覆蓋整個畫面的 GPU 動態鑽石光網＋飄移捕光光斑牆面（跟隨漂浮水晶與音波脈衝同步移動！）
    const wallDepth = homeDepth + heroScale * 2.2;
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.scatterMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.scatterMesh.quaternion.copy(camera.quaternion);
    r.scatterMesh.scale.set(wallHalfW * 2.04, wallHalfH * 2.04, 1);

    const wu = r.scatterMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.time;
    wu.uSwing.value = swingZ;
    wu.uSpin.value = spinY;
    wu.uSpread.value = s.spread * (1 - 0.35 * constraintAmt + 0.28 * finaleAmt);
    wu.uWarmth.value = clamp(s.warmth * (1 - 0.85 * constraintAmt) + 0.38 * finaleAmt);
    wu.uLow.value = s.low;
    wu.uPulse.value = s.pulse;
    wu.uWaveEnergy.value = s.waveEnergy;
    wu.uWavePos.value = s.wavePos;
    wu.uGlint.value = clamp(s.glint * (1 - 0.55 * constraintAmt) + 0.45 * finaleAmt + closeGlint);
    wu.uOpacity.value = opacity;

    // 光影層 B：CD 下方地板連動放射彩虹光影（同步緩慢漂移與音波呼吸！）
    const floorSize = camDist * (mobile ? 0.85 : 0.96) * (0.90 + 0.12 * s.spread + 0.08 * s.pulse);
    r.receiver.position.set(driftX * camDist * 0.25, floor + 0.18, 0);
    r.receiver.scale.set(floorSize, floorSize, 1);
    r.receiver.rotation.set(-Math.PI / 2, 0, heading + spinY * 0.48);
    r.receiverMat.opacity = clamp((0.36 + 0.56 * s.low + 0.14 * s.glint) * opacity);

    r.gem.visible = true;
    r.scatterMesh.visible = true;
    r.receiver.visible = true;

    // 執行 GPU 多通道焦散與彩虹光束計算
    const minInterval = mobile ? 32 : 16;
    if (lastRenderer && (now - r.lastRenderMs >= minInterval || now < r.lastRenderMs)) {
      r.lastRenderMs = now;
      renderCausticsGPU(lastRenderer, r, s, spinY);
    } else if (!lastRenderer) {
      r.causticsRT.texture.version++;
    }
  };
})();

// Measured from audio/04.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.5–4.2 kHz.
const HUE_FISHTANK_AUDIO = {
  low:
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000KX000XL00JKMdWTY' +
    '00WE00XULMVcOVePXKWkdCEec84RfMHGGSG0XZOObaPSPTEB97420mvVSdiYQRPWoYcdnzuecbmZImhprTnwrkOgtVSPgXQSNZmi' +
    'iefqyUXRprWnrroRdxotRflZQTfgWTQWfjOYVjwldbppRhpfqXMkiqhispRQdiaYZQRjRRPczoRTfrVNmPneVrwolqjeOLDL3000' +
    '0PnkOILdN800J00066AWiOMcLgSLEO70000OhkNE9XH300LL5028ADBQGEEbWG7PYLC701VhTJBZYF30HM0GIFBVhUFdbejRHJN0' +
    '0000QjcNDUaE200TEGICFRcippkYD42100006CA79204045406F807GajagKLNnmjUccS86PSZEOF8HMGaPOXC7FIJbNUEecinNF' +
    'ML049KRbRRGFGQNZhOPG79UprlenmUgjXU7OGGDGTiaSODCVTHfFgfGDPhoiWfhcZghZZRNlthqjfdU99C7CbjcXPTTLZgdpirs-' +
    'tjgaVgjRQLCASA5432EOfgWdTfPiZoaNJfiQPWWPONNVeZVXetmWUPcYNgSgeQgjhdKWZMMMXSOLRUhdYWXlkVVMedQfgbcUgmhh' +
    'oS96YKTSLQekTdMTMeoaWNekTbfagUWcRZXRbZLLYaOXUOXefTSkmiXXfmekdUVZlqwhURktiz_lapiRYi-zjgmWfhjwfankVarz' +
    'wlgkUUPmXcbjkMQfzvleiTOLsYfcpuSXhptfqmZx-t_zhhpYdentfVtkRWf-yeTnZTViolYqlUTgkXfcoVXenyqiurQJRkXiTtbP' +
    'Zm_thcUftZpxgremykl_zslcqlQitnmbnxpk_ztrptjdm_wsnhyoZoqehVjlNfxqrjlyvdgmelmnlkppkgUexsXsgiWhkWPRmeaO' +
    'UltaphZblrXSdsvkkTbkZVekgnhOOfpugh_rueYXZadlxuUMQfRSWNKgkWZRipRWPltUlqlpVgxdoacscLDYdPaWIQijdUnxadbh' +
    'ucjmXlLXplddfRC7j_iSpMHLiedfi_oebitWXmMmbOmzypbusaUJbVIIKTmywgfrqOaJlfYoijyuiigll_sKFB86322A8997BFGB' +
    'AIIGB200IUhaqZVSjnWATgQH7104ISKXnjJA8PXMF7ADDHP6WncROHMM025DICCRQVfdD323RVVOZfddigYIddOICMH579IF7QPI' +
    'YeKGB2QaI8OaWbfRVdcqUhmZdcTkWMMMMMMLUSOgdUZThXMLNTebakgcnfQdJdZKHEBBEEWeWadbXcedfu-ujXOimSMIYRPOORji' +
    'adjrpVZagOEdThnUfmZZEOdQQNdeVcWRWqwXIZgQTMZgSegTgWZlabgTHEZXZaKPYkQfORMZpfONekVZfNibQlhigQgcHIPdUNNM' +
    'UfeYWdtpZYVcUHINUdjrxojqV_Zt_qalpWZm_-lbkYPQcwjhlpYaltsjOmYMMrtaemrOWUkseUshPMknedgrVWUjqirri-ws_zja' +
    'pgYahtmgluRUk_yhUjcTXh_xilsTSPlZhSumQSkywhUuSIIkghkooRXhspdaSSoTl__yohunfnwjoZhohezwqkjvsbtncncq__l_' +
    '_wiVhlTitqpfl_rizxljaprhlw-x___sfpcmYUpymnofigjQPOhVfWRn_snhadPnWSYohwvigfktrtxhuWZKesqpsomkhqvqeom_' +
    'ltxpqp_ugdatpbXbsnmrjce_wZjcwkdtqstRUfiYstUgTqqlUWtrgvuiQfygfcsyzxouwaavr__tutv___ucknggxqlnqvro__sv' +
    'cfmaQQifKihkhtoSnkTlrmpgooff__fujbikqiVWllXeysUrYhXVgxolohhUQjpYqcjkUasohjYgQPiuYodZbcjmmcilRnjPh_vo' +
    'ugckgpfnTYGb-qWWYnTkUTkXfuvKe-lPcbleiaetfgdaXc-qSSGcWgfPgmmfjwob__jhwhcltXLKDB2000000000000000000000' +
    '000000000000000000000000000000000000000002ED8A80385A60B50IPJFB920165910CC4EGA751354FAD60BB08FA741114' +
    '64HQdXVUPOlrgzziapemtjquabkUQUmoeNeZh_soucRpZQNk_xbnlgwnnwcFfRLGfecetrYbhOkbToPsgh-uaZjTijZleSuvYaiy' +
    'zkikUklUoiWqrVQknefZkUQPhXhctrdjprktjmdiysjnqqZq_hVKlfXeXPm_ujpupOYIigUfhjpVlyXnbarhULWgZjXHVrtfWpsR' +
    'ZYjubkqWrUWpggfbbwx_-lgwxWQ6gqcqmprPbydahoMYJickwx___HDYYkpgQVkxjfmgtUTtgGkRojr-seijePKC100000000000' +
    '00000000000000000000000000000000000000000000',
  ripple:
    '0000000000000000fC009O001805G2F609026460ABC00J09808C003Q00182508HE0604618069G00H50B02R002M600MC5705E' +
    '0950D0H0PD0806E0805F700HD00LI121BF00907635099V32A37E9fZ0AOP08EP87KR8BE7KJA7V7A7J7HGR8LF9EB55XCB0PR2B' +
    'PBBH4INABN2EHJ79LOEAMGD80Eb808PR56JD8D9AWD6NO4DEPA0R97OFJE47QQ0DFT69ZR0K0OIQ19h50CEJ7FKKGA90008_6000' +
    '3DIOND2S080nE039WW35H40A2G003qI01129MX5K0W0005zN00OW00GRAKJ0055iU005E80T5R0L804fW002AM9J7B06DB005hm0' +
    '000C5ZREJ0R0424hD00QF10VP3cD0000N000QL0240b00L500bB00CO4TQF080O100_M004CD0WA00Q5050kH0C4N00HC008A476' +
    'bf000H0HgA6E2H030Tm00DZ60DK00B4A88bt0001AGba0U0O002aj470dR0IY56J0D40465JJ0031CA00Ge050RB6CHC0JAWMG0C' +
    '30310VL00478K0017F_YQfF00gI70bEGDBC08LQ045SE2NM99ABTeoZ00SLVn2NZ0_S8900AS519L9AIFAEDEIZ_IBJJL7h0UD5H' +
    'D_YGF9TRG6005AOK48GKwxC3a4W0rT5GFDWUK100RM079RE5IO84FELapCa0kMPhP00HI1GLF1Lo0G0vw-B50PfIBE50__50ZB0i' +
    'VI0Q05B_r8C0E3OFjVH0IGAFKDSKFK0BNRFM8M97FE6_Q0IAq03_CExfMXT00_oQ08JD9dd0233qBHo0I0GJ6eLGKI0MRCId0Kb5' +
    '0oqbLCA02H0D_w48a0OQTw0OBnjA0d6PNQF02OcG84LQB0_xK0MX0Q8q0H5g_P0NbA49fQ5FlGDWJ0GBfV5A2_I0_W0__SNEPVR6' +
    '01q6EObU0A1AcWRr04B7CQdfZ0804Ta3u0RK03gVONCGD50EJM66ELYD6VZA0CGAHARe00LGCEHJ9DBHI76XI0AHQMACSDBCJ8GH' +
    'JK07IYK0IQP3E11GJRW03APPBCRHEA5KJA7bC0HPP6CSH0BIH459aC0AaoH9GF80CWBDHOB63MIJHOA99J0000YQ00QT0003020J' +
    '202LB0T07B0LX000vH00fZ020825ZM4F0G04BXJ076X70P8KA0TF01b_003POIZj0a0XL8O0_F00zm0If0bLAkQG3RO010JAIJ8D' +
    '0M22cAZY01bm40FZ0GUHAHPFC9EG30638100W1bZ3S7G9Z5BMM54pLAUIBHGULFEP2082077cv1C6v0MfPL0B0AWC0AFQ578QC2C' +
    'OF5A9KW_U00dbIl0Ea4mb6J005Y809JM48INFABKItrPT4KPC07aMJAaXPNKBDH9B045QO1DODEtgBvAHLCc0GU3qZHI00GP027O' +
    'C7DOA7BCIYjGSGTYWiCJ4ID03JDE7_0K0cnaWG05tNCFK0p_T00X0pNG8LA07ysJI0H0OIsg90H96FQQRN0V07RPKM67EENE7dc0' +
    's0dQ0jaFznOJZ20-sO02O7JO_8095Ja0_0F4EM5gK8CR5IBPOUIJu70fodH6A3DMBAo_UCPF0XC_0DCPVg0CZ9HHS70GfPG0EOF0' +
    'v_e90lPN0Lf3NFmSRWRA20eX80ohBGL03ETg2F0ob0_m0v_JWSaMSL00JbZOB4o_RGSJGV9aRMYLHEPHrRGUTYTDcURVVJ4700Ob' +
    '9H8RC5FFUJEAI7LGLFC0UR69DFEP2L2KJQIKNKEF9MUUD0TK7G9KHDPUENE9S58MKBHCLBHPKEAHFE5FcLAHKUCFTZ0HHFUJ7TQ0' +
    'HDEAIEIWACOH7FPLLQFOIJRBBkU56NR6JHeP5HdCNL0QQDAOHB2OZMCIWdG0QIQM8FTKMBFJOZPMC9ZFKEZQMJ8bGVNHQHNKHAQR' +
    'IJVQ09HQSFLE6UVBDcIDIFOQCFZED9ZP7QQJPRDM2IgNI8JRJEGXPBRUT3QRK3VMBEJPIPYCFR0KJ00060UO00H00920363R002S' +
    '10D00O0000H3FF40AP00A00B107809F00UF0F000DE0030UN009a60100B004809E003a9600O5004FB8R000GK00L00800GAGRP' +
    '19D4KSg263TR0FtY0NA_H0qS0w_LKG00sTC0SF3cA6NgHX40Ms1GQT_jL0ESaEOJI0_eV0ONK_F00_qF09MjG9OdjGOR90__PQD0' +
    'fvKA0jY50nO0L20OtOFI94MCHYNXUK0ALpGN3N6BAQhVG9OP59BBR7ADHQJ9QGA87ULQFK3DBNb90QY3B0YJLBVF1BINE9LQH4CT' +
    'KGOFM0BKIMKCBMG11Hb0uW3DZL76BPO96KIGX7M06HhM3OX0GKANF4Ei9CFMgE9MBN8CHHG6R89MUJIZHHEkV6NL100000000000' +
    '00000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 04.lrc 歌詞敘事）：時間、段落名、魚群顯示數、水波振幅、陽光暖度、上浮趨勢
  const cues = [
    [0,      'still',   2.0, 0.78, 0.08, 0.0],  // 前奏：靜水微光、雙魚悠游
    [54.0,   'bubble',  2.5, 0.88, 0.14, 0.05], // 主歌一：吐著泡泡、滴滴答答
    [96.0,   'tank',    3.5, 1.10, 0.18, 0.02], // 副歌一：丟進魚缸、透明得可以
    [122.0,  'deep',    3.0, 1.18, 0.06, -0.04],// 水深不見底
    [146.0,  'crowd',   5.0, 1.00, 0.16, 0.0],  // 主歌二：各個繽紛爭豔、你我他密密麻麻
    [190.5,  'tank',    4.0, 1.20, 0.14, 0.0],  // 副歌二：透明得可以、水深不見底
    [259.5,  'breathe', 3.0, 1.26, 0.44, 0.28], // 尾奏高潮：掀起風浪、水面上的你才能呼吸
    [296.0,  'after',   2.0, 0.82, 0.34, 0.18], // 尾聲餘韻
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.6);

    const lowRaw = sampleTrack(HUE_FISHTANK_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .45);
    const rippleRaw = sampleTrack(HUE_FISHTANK_AUDIO.ripple, time, .04);
    const ripple = Math.pow(rippleRaw, 1.25);

    // 動態能量對比：放大主歌與副歌的鼓點起伏，讓肉眼清楚看見每一拍的波動
    const recentLow = (
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .32), .08) +
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .64), .08) +
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .96), .08)
    ) / 3;
    const pulse = clamp(low * 0.9 + 1.45 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，每次重拍從上方水面往下推送柔和的水波震盪光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.15) continue;
      const rise = sampleTrack(HUE_FISHTANK_AUDIO.low, at, .08) - sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .14) * (1 - smooth((age - .32) / .78));
      const w = clamp((rise - .025) * 7.2) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.10);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .26 : 1;

    return {
      cue: cur[1],
      fishCount: lerp(prev[2], cur[2], blend),
      waveAmp: lerp(prev[3], cur[3], blend),
      warmth: lerp(prev[4], cur[4], blend),
      ascend: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      ripple: ripple * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 共用 GLSL：極速高效流動水波焦散（零 LAG！）＋細修統一糊度魚影＋魚嘴吐泡泡＋音波互動
  // ---------------------------------------------------------------------------
  const COMMON_WATER_GLSL = /* glsl */ `
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdSegment(vec2 p, vec2 a, vec2 b) {
      vec2 pa = p - a, ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      return length(pa - ba * h);
    }

    // 單次呼叫即可同時回傳：R/G/B 三色道流動水波焦散亮度 + 水面折射梯度 (60fps 絲滑零 LAG + 鮮明音波互動！)
    void evalWaterCaustics(vec2 p, float t, float amp, float pulse, float ripple, float waveEnergy, float wavePos, out vec3 caustRGB, out vec2 waterGrad) {
      // 水平舒展、垂直加密的流動水面波紋座標；重拍時水面產生柔和上下湧動
      float beatHeave = (pulse * 0.08 + waveEnergy * 0.09) * sin(p.x * 2.2 + t * 1.4);
      vec2 wp = vec2(p.x * 0.78, (p.y + beatHeave) * 1.85);
      float flowT = t * 0.92 + pulse * 0.42;
      float warpX = sin(wp.y * 1.65 - flowT * 0.55) * (0.28 + 0.18 * pulse);
      float warpY = cos(wp.x * 2.15 + flowT * 0.48) * (0.18 + 0.14 * pulse);
      vec2 q = wp + vec2(warpX, warpY);

      // 4 組交錯行進水波
      float ph1 = q.y * 5.2 + q.x * 1.25 - flowT * 0.95;
      float ph2 = q.y * 7.8 - q.x * 1.85 + flowT * 0.78;
      float ph3 = q.y * 11.4 + q.x * 2.60 - flowT * 1.18;
      float ph4 = q.x * 3.6 + q.y * 2.4 + flowT * 0.58;

      // 隨音波脈衝動態展開微色散張角
      float dPh = 0.22 + 0.26 * pulse + 0.18 * waveEnergy;
      float s1R = sin(ph1 - dPh), s1G = sin(ph1), s1B = sin(ph1 + dPh);
      float s2R = sin(ph2 + dPh * 0.8), s2G = sin(ph2), s2B = sin(ph2 - dPh * 0.8);
      float s3R = sin(ph3 - dPh * 0.6), s3G = sin(ph3), s3B = sin(ph3 + dPh * 0.6);
      float modW = 0.76 + 0.24 * sin(ph4);

      vec3 b1 = pow(clamp(0.5 + 0.5 * vec3(s1R, s1G, s1B), 0.0, 1.0), vec3(2.2));
      vec3 b2 = pow(clamp(0.5 + 0.5 * vec3(s2R, s2G, s2B), 0.0, 1.0), vec3(3.0));
      vec3 b3 = pow(clamp(1.0 - abs(vec3(s3R, s3G, s3B)), 0.0, 1.0), vec3(3.6));

      // 每次鼓點從上方水面往全牆面掃過的柔和光浪（讓水波明顯跟著節奏呼吸傳遞！）
      float waveBandY = 0.55 - wavePos * 0.95;
      float beatWave = exp(-pow((p.y - waveBandY) * 4.2, 2.0)) * waveEnergy * 0.55;

      // 隨高頻音訊擴散的微細圓形水波漣漪
      float rDist = length(p - vec2(0.28 * sin(t * 0.22), 0.18 * cos(t * 0.27)));
      float ring = pow(max(0.0, sin(rDist * 18.0 - t * 3.2)), 4.0) * exp(-rDist * 2.2) * (0.06 + 0.42 * ripple);

      caustRGB = clamp((b1 * 0.44 + b2 * 0.56 + b3 * 0.52 + (b1 * b2) * 0.45) * modW * (0.82 + 0.45 * amp + 0.35 * pulse) + vec3(beatWave + ring), 0.0, 1.6);
      waterGrad = vec2(cos(ph1) * 0.012 - cos(ph2) * 0.010, cos(ph1) * 0.016 + cos(ph2) * 0.014) * (amp + 0.35 * pulse);
    }

    // -------------------------------------------------------------------------
    // 細修版：優雅流線、統一糊度的一體成形魚影（柔和弧形胸腹鰭＋自然收窄尾柄＋飄逸扇尾）
    // -------------------------------------------------------------------------
    float unifiedFishShadow(vec2 lp, float swimPhase, float blur) {
      float tailFactor = smoothstep(0.14, -0.76, lp.x);
      float sway = sin(swimPhase - lp.x * 4.2) * (0.012 + 0.10 * tailFactor * tailFactor);
      vec2 q = vec2(lp.x, lp.y - sway);

      // 1) 優雅飽滿流線魚身（前圓潤、後平滑收窄至尾柄）
      float dHead = length((q - vec2( 0.22, 0.00)) / vec2(0.16, 0.115)) * 0.115 - 0.115;
      float dMid  = length((q - vec2( 0.04, 0.005)) / vec2(0.24, 0.155)) * 0.155 - 0.155;
      float dRear = sdSegment(q, vec2(-0.02, 0.0), vec2(-0.36, 0.0)) - mix(0.032, 0.128, smoothstep(-0.36, 0.0, q.x));
      float dBody = smin(smin(dHead, dMid, 0.075), dRear, 0.065);

      // 2) 流暢柔和的弧形背鰭（緊貼魚背向後舒展）
      float dDorsal = sdSegment(q, vec2(0.10, 0.12), vec2(-0.18, 0.185)) - mix(0.014, 0.046, smoothstep(-0.18, 0.08, q.x));

      // 3) 細修胸腹鰭：柔和圓潤的斜向三角薄鰭（不再像兩條細腿！）
      float finFlap = sin(swimPhase * 0.85 + 0.5) * 0.018;
      float dVentral = sdSegment(q, vec2(0.06, -0.10), vec2(-0.12, -0.175 - finFlap)) - mix(0.012, 0.036, smoothstep(-0.12, 0.06, q.x));

      // 4) 優雅雙叉飄逸扇尾（從尾柄平滑展開，與魚身完全一體）
      float tailWaveA = sin(swimPhase - 1.5) * 0.040;
      float tailWaveB = sin(swimPhase - 2.0) * 0.040;
      float dTailUpper = sdSegment(q, vec2(-0.33,  0.01), vec2(-0.72,  0.21 + tailWaveA))
                       - mix(0.026, 0.062, smoothstep(-0.33, -0.70, q.x));
      float dTailLower = sdSegment(q, vec2(-0.33, -0.01), vec2(-0.70, -0.19 + tailWaveB))
                       - mix(0.026, 0.058, smoothstep(-0.33, -0.68, q.x));
      float dTailWeb   = sdSegment(q, vec2(-0.34,  0.00), vec2(-0.54,  0.01 + tailWaveA * 0.5))
                       - mix(0.032, 0.076, smoothstep(-0.34, -0.54, q.x));
      float dTail = smin(smin(dTailUpper, dTailLower, 0.055), dTailWeb, 0.048);

      float dFish = smin(dBody, dTail, 0.042);
      dFish = smin(dFish, dDorsal, 0.035);
      dFish = smin(dFish, dVentral, 0.032);

      float silhouette = 1.0 - smoothstep(-blur * 0.65, blur, dFish);
      float body = 1.0 - smoothstep(-blur * 0.45, blur, dBody);
      return mix(silhouette * 0.68, silhouette, body);
    }

    // 計算魚群淡雅水影 + 同色系柔焦上升泡泡（透過積分 swimDrive 實現絲滑的鼓點甩尾推進感！）
    vec2 fishAndBubbles(vec2 uv, float aspect, float t, float swimDrive, float fishCount, float ascend, float pulse, float ripple, vec2 waterGrad) {
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0) + waterGrad * 0.85;
      float fishAccum = 0.0;
      float bubbleAccum = 0.0;

      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float appear = smoothstep(fi, fi + 0.85, fishCount);
        if (appear < 0.01) continue;

        float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
        // 游動進度由時間＋累積音波推進（swimDrive）共同驅動：每次重拍絲滑往前加速滑行一段！
        float speed = 0.048 + mod(fi * 0.016, 0.028);
        float span = aspect + 0.85;
        float startOff = (fi == 0.0 ? 0.30 : fi == 1.0 ? 0.66 : fi == 2.0 ? 0.18 : fi == 3.0 ? 0.78 : 0.48);
        float progress = fract((swimDrive * speed) / span + startOff);
        float fx = dir > 0.0 ? (-span * 0.5 + progress * span) : (span * 0.5 - progress * span);

        float baseY = (fi == 0.0 ? 0.27 : fi == 1.0 ? 0.14 : fi == 2.0 ? -0.14 : fi == 3.0 ? 0.24 : -0.02);
        float fy = baseY + sin(t * (0.28 + fi * 0.06) + fi * 2.1) * 0.055 + ascend * (progress - 0.35) * 0.34;

        float depthScale = (fi == 0.0 ? 0.26 : fi == 1.0 ? 0.21 : fi == 2.0 ? 0.17 : fi == 3.0 ? 0.22 : 0.16);
        vec2 d = p - vec2(fx, fy);

        // 1) 前 3 尾魚從魚嘴吐出串狀上升柔焦小泡泡（顏色與魚影完全相同，高頻瞬態時明顯冒出膨脹！）
        if (i < 3) {
          vec2 mouth = vec2(fx + dir * depthScale * 0.36, fy + 0.01);
          if (abs(p.x - mouth.x) < 0.26 && p.y > mouth.y - 0.05 && p.y < mouth.y + 0.46) {
            for (int b = 0; b < 3; b++) {
              float fb = float(b);
              float age = fract(swimDrive * (0.26 + fi * 0.05) + fb * 0.33 + fi * 0.19);
              float riseY = age * (0.32 + 0.08 * pulse);
              float wobbleX = sin(age * 10.0 + fi * 2.0 + fb * 1.7) * 0.016 - dir * age * 0.045;
              vec2 bp = mouth + vec2(wobbleX, riseY);
              float br = (0.0075 + fb * 0.0028) * (0.68 + 0.55 * age) * (1.0 + 0.48 * ripple + 0.22 * pulse);
              float distB = length(p - bp);
              // 柔焦水影泡泡（與魚影同色系同糊度，高頻響起時更清楚浮現）
              float softDot = exp(-distB * distB / max(1e-4, (br + 0.009) * (br + 0.009)));
              float bLife = smoothstep(0.0, 0.12, age) * smoothstep(1.0, 0.38, age);
              float bOpacity = (0.08 + 0.14 * ripple + 0.07 * pulse) * bLife * appear;
              bubbleAccum = max(bubbleAccum, softDot * bOpacity);
            }
          }
        }

        // 2) 嚴格早退包圍盒
        if (abs(d.x) > depthScale * 1.25 || abs(d.y) > depthScale * 0.72) continue;

        // 修正左右游向：向右與向左皆為魚頭朝前正面游、背鰭朝上
        float dy = cos(t * (0.28 + fi * 0.06) + fi * 2.1) * 0.055 * (0.28 + fi * 0.06) + ascend * 0.12;
        float pitch = atan(dy, speed * 1.8);
        vec2 dFlip = vec2(d.x * dir, d.y);
        float c = cos(-pitch), s = sin(-pitch);
        vec2 lp = vec2(c * dFlip.x - s * dFlip.y, s * dFlip.x + c * dFlip.y) / depthScale;

        float blur = (fi == 0.0 || fi == 3.0) ? 0.056 : 0.095;
        float opacity = (fi == 0.0 ? 0.20 : fi == 1.0 ? 0.15 : fi == 2.0 ? 0.11 : fi == 3.0 ? 0.16 : 0.10);
        // 擺尾頻率直接由 swimDrive（含鼓點加速）驅動：重拍時尾巴明顯甩動加速！
        float swimPhase = swimDrive * (2.6 + fi * 0.42) + fi * 1.9;
        float sh = unifiedFishShadow(lp, swimPhase, blur);
        fishAccum = max(fishAccum, sh * opacity * appear);
      }
      return vec2(clamp(fishAccum, 0.0, 0.28), clamp(bubbleAccum, 0.0, 0.24));
    }
  `;

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（The Photons 極簡清澈日光水波焦散＋優雅長尾魚影＋微氣泡）
  // ---------------------------------------------------------------------------
  function buildFishtankWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uSwimDrive: { value: 0 },
        uWaveAmp: { value: 0.9 },
        uFishCount: { value: 2.0 },
        uWarmth: { value: 0.12 },
        uAscend: { value: 0.0 },
        uLow: { value: 0 },
        uPulse: { value: 0 },
        uRipple: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uSwimDrive;
        uniform float uWaveAmp;
        uniform float uFishCount;
        uniform float uWarmth;
        uniform float uAscend;
        uniform float uLow;
        uniform float uPulse;
        uniform float uRipple;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        ${COMMON_WATER_GLSL}

        void main() {
          vec2 wp = (vUv - 0.5) * vec2(uAspect, 1.0) * 1.35;
          float t = uTime * 0.90;
          float amp = uWaveAmp * (0.85 + 0.50 * uPulse);

          // 1) 單次極速計算流動水波焦散（含重拍湧動與光浪傳遞！）
          vec3 caustRgb;
          vec2 waterGrad;
          evalWaterCaustics(wp, t, amp, uPulse, uRipple, uWaveEnergy, uWavePos, caustRgb, waterGrad);

          float sunBeam = smoothstep(1.45, 0.10, length((vUv - vec2(0.62, 0.80)) * vec2(uAspect * 0.58, 1.0)));
          float causticMask = 0.58 + 0.42 * sunBeam;

          vec3 waterShade = mix(vec3(0.58, 0.70, 0.84), vec3(0.72, 0.79, 0.87), uWarmth * 0.55);
          vec3 sunHighlight = mix(vec3(0.99, 0.998, 1.0), vec3(1.0, 0.985, 0.94), uWarmth * 0.65);

          float cMean = (caustRgb.r + caustRgb.g + caustRgb.b) / 3.0;
          vec3 subtleDisp = mix(vec3(cMean), caustRgb, 0.66);

          // 水波淡化 50%，但在節奏重拍與光浪掃過時有清楚的波光呼吸對比
          float shadowStrength = clamp((0.52 - cMean) * (0.44 + 0.18 * uPulse), 0.0, 0.22) * causticMask;
          float lightStrength = clamp(smoothstep(0.32, 1.08, cMean) * (0.24 + 0.28 * uPulse + 0.24 * uWaveEnergy + 0.12 * uRipple), 0.0, 0.48) * causticMask;

          // 2) 柔焦魚影＋與魚影完全同色系的柔焦小泡泡（隨音波脈衝加速甩尾與吐泡！）
          vec2 fb = fishAndBubbles(vUv, uAspect, uTime, uSwimDrive, uFishCount, uAscend, uPulse, uRipple, waterGrad);
          float fishAndBubbleSh = max(fb.x, fb.y);
          vec3 fishColor = mix(vec3(0.52, 0.63, 0.76), vec3(0.60, 0.67, 0.77), uWarmth * 0.4);

          // 3) 陽光穿過魚缸玻璃投射在牆上的「震動彩虹水光波紋」（桌機在右側白牆、手機在右上留白處，隨歌曲震動！）
          vec2 patchCenter = uAspect < 1.0 ? vec2(0.72, 0.80) : vec2(0.81, 0.66);
          vec2 pUv = (vUv - patchCenter) * vec2(uAspect, 1.0);
          // 微斜對角姿態，宛如側邊魚缸玻璃折射灑在白牆上
          float angP = -0.22;
          float cp = cos(angP), sp = sin(angP);
          vec2 rp = vec2(cp * pUv.x - sp * pUv.y, sp * pUv.x + cp * pUv.y);

          // 配合歌曲鼓點與高頻瞬態的水面震動（低頻上下彈震 + 高頻細碎水紋顫動）
          float vibFreq = 26.0 + 10.0 * uPulse;
          float vibAmp = (0.018 + 0.055 * uPulse + 0.045 * uWaveEnergy + 0.030 * uRipple);
          float vWave1 = sin(rp.x * vibFreq + uTime * 3.2 + uPulse * 3.8);
          float vWave2 = sin(rp.x * (vibFreq * 1.65) - uTime * 4.5 + uRipple * 5.2);
          float rippleShift = (vWave1 * 0.62 + vWave2 * 0.38) * vibAmp;

          // 直向細碎波紋明暗條紋（呈現附圖中水面微皺造成的垂直條狀光影感）
          float refraction = rp.x * 42.0 + sin(rp.y * 9.0 - uTime * 1.55) * 1.7 +
            sin(rp.x * 12.0 + rp.y * 14.0) * 0.8;
          float rippleRidge = 0.5 + 0.5 * sin(refraction + uTime * 2.1 + uPulse * 1.8);
          float barShimmer = 0.46 + 0.54 * pow(rippleRidge, 2.1);
          barShimmer *= 0.86 + 0.14 * cos(rp.x * 69.0 - uTime * 2.8 + uRipple * 3.0);

          // 柔焦橢圓光斑包絡（隨音波震動微幅呼吸擴張）
          vec2 pSize = vec2(0.24 + 0.04 * uPulse, 0.16 + 0.05 * uPulse + 0.03 * uWaveEnergy);
          vec2 np = vec2(rp.x, rp.y + rippleShift) / pSize;
          float patchEnv = exp(-dot(np, np) * 2.2) * barShimmer;

          // 由上到下的真實魚缸玻璃色散光譜：暖橘紅 -> 金黃 -> 清亮青綠 -> 冰天藍 -> 淡紫
          float specT = clamp(0.5 - (rp.y + rippleShift * 1.25) / (pSize.y * 1.65), 0.0, 1.0);
          vec3 c0 = vec3(1.00, 0.44, 0.32); // 暖橘紅
          vec3 c1 = vec3(1.00, 0.86, 0.30); // 金黃
          vec3 c2 = vec3(0.45, 0.96, 0.72); // 清亮青綠
          vec3 c3 = vec3(0.36, 0.76, 1.00); // 冰天藍
          vec3 c4 = vec3(0.68, 0.56, 1.00); // 淡紫
          vec3 specCol = specT < 0.25 ? mix(c0, c1, specT * 4.0)
                       : specT < 0.50 ? mix(c1, c2, (specT - 0.25) * 4.0)
                       : specT < 0.75 ? mix(c2, c3, (specT - 0.50) * 4.0)
                       :                mix(c3, c4, (specT - 0.75) * 4.0);
          // 柔和淡雅不刺眼，改為偶爾陽光斜射玻璃時才浮現再柔和退去
          float rbOccasional = smoothstep(0.45, 0.90, sin(uTime * 0.34 + 0.6));
          specCol = mix(vec3(0.91, 0.98, 0.98), specCol, 0.34 + 0.39 * rippleRidge);
          float patchAlpha = clamp(patchEnv * (0.36 + 0.42 * uPulse + 0.26 * uWaveEnergy + 0.24 * uRipple), 0.0, 0.72) * rbOccasional;

          // 合成最終顏色：淡雅水波 → 同色系柔焦魚影與泡泡 → 震動彩虹水光波紋 → 淡雅水波亮脊
          vec3 col = waterShade;
          float a = shadowStrength;

          col = mix(col, fishColor, fishAndBubbleSh / max(a + fishAndBubbleSh, 1e-4));
          a = clamp(a + fishAndBubbleSh * 0.88, 0.0, 0.38);

          col = mix(col, specCol, patchAlpha / max(a + patchAlpha, 1e-4));
          a = clamp(a + patchAlpha * 0.85, 0.0, 0.60);

          float hiA = clamp(lightStrength, 0.0, 0.48);
          vec3 hiCol = sunHighlight * clamp(subtleDisp * 1.08 + vec3(0.36), 0.0, 1.0);
          col = mix(col, hiCol, hiA / max(a + hiA, 1e-4));
          a = clamp(a + hiA * 0.72, 0.0, 0.64);

          float bottomFade = smoothstep(0.30, 0.50, vUv.y);
          gl_FragColor = vec4(col, a * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. CD 下方桌面同步水波光影（hue-fishtank-floor）
  // ---------------------------------------------------------------------------
  function buildFishtankFloorMaterial(THREE) {
    // 輕量 1×1 佔位紋理供動態幀 version 追蹤
    const dummyTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    dummyTex.needsUpdate = true;

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uWaveAmp: { value: 0.9 },
        uWarmth: { value: 0.12 },
        uPulse: { value: 0 },
        uRipple: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWaveAmp;
        uniform float uWarmth;
        uniform float uPulse;
        uniform float uRipple;
        uniform float uOpacity;
        varying vec2 vUv;

        ${COMMON_WATER_GLSL}

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float d = length(p);
          float fade = smoothstep(1.0, 0.38, d);
          float t = uTime * 0.90;
          float amp = uWaveAmp * (0.85 + 0.42 * uPulse);

          vec3 caustRgb;
          vec2 dummyGrad;
          evalWaterCaustics(p * 1.25, t, amp, uPulse, uRipple, 0.0, 0.0, caustRgb, dummyGrad);
          float cMean = (caustRgb.r + caustRgb.g + caustRgb.b) / 3.0;

          vec3 waterShade = mix(vec3(0.60, 0.72, 0.85), vec3(0.74, 0.80, 0.88), uWarmth * 0.5);
          vec3 caustCol = mix(vec3(cMean), caustRgb, 0.66);
          vec3 hiCol = clamp(caustCol * 1.18 + vec3(0.28), 0.0, 1.0);

          float shA = clamp((0.50 - cMean) * 0.75, 0.0, 0.32);
          float hiA = clamp(smoothstep(0.32, 1.05, cMean) * (0.54 + 0.36 * uPulse + 0.18 * uRipple), 0.0, 0.76);

          vec3 col = mix(waterShade, hiCol, hiA / max(shA + hiA, 1e-4));
          float alpha = clamp(shA + hiA * 0.78, 0.0, 0.66) * fade * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    mat.map = dummyTex;
    let opacityBacking = 0;
    Object.defineProperty(mat, 'opacity', {
      get() { return opacityBacking; },
      set(v) {
        opacityBacking = v;
        mat.uniforms.uOpacity.value = v;
      },
      configurable: true,
    });
    return mat;
  }

  // ---------------------------------------------------------------------------
  // 3. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildFishtankWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-fishtank-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    const floorMat = buildFishtankFloorMaterial(THREE);
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), floorMat);
    floorMesh.name = 'hue-fishtank-floor';
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.renderOrder = 0;
    floorMesh.visible = false;
    scene.add(floorMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      floorMesh,
      floorMat,
      forward: new THREE.Vector3(),
      swimDrive: 0,
      lastAudioTime: -1,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 4. 2D 畫布極簡清澈日光背景（底部 y >= 0.89 柔順歸白）
  // ---------------------------------------------------------------------------
  window.__drawHueFishtank = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 極簡清澈日光白牆漸層（與 The Photons 素雅光學空間一致）
    const cx = width * 0.62;
    const cy = height * 0.18;
    const rad = Math.max(width, height) * 1.02;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.warmth > 0.30 ? '#fdfcf9' : '#f9fcff');
    g.addColorStop(0.42, '#eef3f9');
    g.addColorStop(0.78, '#e1e9f3');
    g.addColorStop(1, '#d5e0ec');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.88);

    // 下段在 CD 專輯以下提早平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.52, 0, height * 0.72);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.65, 'rgba(255,255,255,0.85)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.52, width, height * 0.48);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 5. 3D 場景同步入口（由 build_play_edition.py 每幀呼叫）
  // ---------------------------------------------------------------------------
  window.__syncHueFishtankScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.floorMesh.visible = false;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48); // 穩居 3D 專輯與歌詞本後方
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.06, wallHalfH * 2.06, 1);

    // 秒數劇情：2:26「密密麻麻」魚群加密穿梭；4:19「掀起風浪 才能呼吸」大浪湧動＋氣泡加速上衝！
    const crowdSurge = smooth((s.time - 145.5) / 2.5) * (1 - smooth((s.time - 189.0) / 3.0));
    const breatheWave = smooth((s.time - 258.5) / 3.0) * (1 - smooth((s.time - 296.0) / 4.0));

    // 積分音波推進相位：平靜時悠緩游動，鼓點重拍與 4:19 尾奏風浪時魚群與氣泡加速滑行！
    const dt = (r.lastAudioTime >= 0 && s.time >= r.lastAudioTime && s.time - r.lastAudioTime < 1.5)
      ? (s.time - r.lastAudioTime) : 0;
    if (r.lastAudioTime < 0 || Math.abs(s.time - r.lastAudioTime) >= 1.5) {
      r.swimDrive = s.time;
    } else {
      const rate = s.reduced ? 0.35 : (0.85 + 1.15 * s.pulse + 0.45 * s.waveEnergy + 0.35 * crowdSurge + 0.72 * breatheWave);
      r.swimDrive += dt * rate;
    }
    r.lastAudioTime = s.time;

    const wu = r.wallMat.uniforms;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.35 : s.time;
    wu.uSwimDrive.value = r.swimDrive;
    wu.uWaveAmp.value = s.waveAmp + 0.55 * breatheWave;
    wu.uFishCount.value = Math.min(6.0, s.fishCount + 1.2 * crowdSurge);
    wu.uWarmth.value = s.warmth;
    wu.uAscend.value = clamp(s.ascend + 0.42 * breatheWave);
    wu.uLow.value = s.low;
    wu.uPulse.value = s.pulse;
    wu.uRipple.value = clamp(s.ripple + 0.48 * breatheWave);
    wu.uWaveEnergy.value = s.waveEnergy;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity;

    // CD 專輯以下不放置地板水波特效，保持下方完全乾淨純白
    r.floorMesh.visible = false;
    r.floorMat.opacity = 0;
    r.floorMat.map.version++;

    r.wallMesh.visible = true;
  };

  // 統一 2D/3D 背景派發器（讓後續各首曲目皆不增加 index.html 體積，並套用 Hi-Fi 音訊快起慢收阻尼）
  var __wrappedDrawCache = {};
  window.__hueBackdropDraw = function (track) {
    var raw = track === '01' ? window.__drawHueCaustic
      : track === '02' ? window.__drawHueIris
      : track === '03' ? window.__drawHueMajesty
      : track === '04' ? window.__drawHueFishtank
      : track === '05' ? window.__drawHueConquest
      : track === '06' ? window.__drawHueWeight
      : track === '07' ? window.__drawHueHero
      : track === '08' ? window.__drawHuePlaydead
      : track === '09' ? window.__drawHueDevour : null;
    if (!raw) return null;
    if (!__wrappedDrawCache[track] || __wrappedDrawCache[track]._raw !== raw) {
      var fn = function (ctx, width, height, time, liveBass, reduced) {
        var fx = window.__hueCinemaFX;
        var bass = fx && typeof fx.smoothBass === 'function' ? fx.smoothBass(liveBass, track) : liveBass;
        return raw(ctx, width, height, time, bass, reduced);
      };
      fn._raw = raw;
      __wrappedDrawCache[track] = fn;
    }
    return __wrappedDrawCache[track];
  };
  window.__syncHueBackdropScene = function (THREE, scene, camera, floor, envMap, trackNum, opacity, mobile, renderer) {
    if (window.__syncHueMorePrismScene) {
      const audio = window.audioPlayer;
      const playbackTime = audio && audio.readyState >= 1 ? audio.currentTime : undefined;
      window.__syncHueMorePrismScene(THREE, scene, camera, trackNum === '01', opacity, mobile, renderer, playbackTime);
    }
    if (window.__syncHueMajestyScene) window.__syncHueMajestyScene(THREE, scene, camera, floor, envMap, trackNum === '03', trackNum === '03' ? opacity : 0, mobile, renderer);
    if (window.__syncHueFishtankScene) window.__syncHueFishtankScene(THREE, scene, camera, floor, trackNum === '04', trackNum === '04' ? opacity : 0, mobile);
    if (window.__syncHueConquestScene) window.__syncHueConquestScene(THREE, scene, camera, floor, trackNum === '05', trackNum === '05' ? opacity : 0, mobile);
    if (window.__syncHueWeightScene) window.__syncHueWeightScene(THREE, scene, camera, floor, trackNum === '06', trackNum === '06' ? opacity : 0, mobile);
    if (window.__syncHueHeroScene) window.__syncHueHeroScene(THREE, scene, camera, floor, trackNum === '07', trackNum === '07' ? opacity : 0, mobile);
    if (window.__syncHuePlaydeadScene) window.__syncHuePlaydeadScene(THREE, scene, camera, floor, trackNum === '08', trackNum === '08' ? opacity : 0, mobile);
    if (window.__syncHueDevourScene) window.__syncHueDevourScene(THREE, scene, camera, floor, trackNum === '09', trackNum === '09' ? opacity : 0, mobile);
    if (opacity > 0.001 && window.__hueCinemaFX && typeof window.__hueCinemaFX.apply3DParallax === 'function') {
      window.__hueCinemaFX.apply3DParallax(scene, camera);
    }
  };
})();

// Measured from audio/05.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_CONQUEST_AUDIO = {
  low:
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000w_QVOUSs_nVUv_W' +
    'KKSvcueaXs_sSSWqVOpUiknpVWewnPVMugTKSxxkrPXRmnSNMmpRQMTkNMHhO00gk00Hn300lR00mp00Gp600mU00hk00bq000oP' +
    '00mq00ap000nN00lp00Vo000pE00or00QypOjYVRQsjHJKSaqlNQGoVNENpqelLSQnvgQOkpSgVVrQLGhdABgk000l400jc00hn0' +
    '09p300mY00ej007n300pZ00ko00Kq400qa00mo00Lr300oN00nqAQc_oQmcWVVifJPQTSlpRONkWQKMjmPjRTOkzlNMmqOZhTlOL' +
    'ORPkzjGOGnVPKLrjnnQRIknRGCiacdJcaCGEgMJIghTgqvkajpHGIkbGIewuwuQEAEXNINSSewkNQMmaMHMkjjmORMkrTHFefGeg' +
    'YdEHKgRfflpQUOaKaLlwYOceSjkOFlZL900huMMTUPooYRVsuQbienRpQXQpvnRRkoThkimEHJRNmzoMMbpNJGJooinLMZmnROMk' +
    'dMfucJekLSKiuWMOkkMKINsPrbRPh-oONnrSOifOJidTORgodSQqdQkjlpcnRSMmTICkcOkpThhMpcTPk_jPehpSQOUnasnQUiwm' +
    'LPetPMmaqYD9GIIilPJHlaRHHfnOlIQKoxnLKjmPgxkLIqrRPethPLktPHIRxfrrXVnywQNLqdLjsdJhqLRNgqfPQopUTNIhOmdS' +
    'Po_pgzpTRiYNtTlaTZp-qPQOvYLEOvuruVaXrsXULovYlqboMlXXTp_vWToyXLNUpZrdWXlzpOMHkQLPPjkMKisE71mXOKhnFHXp' +
    '370XSDJp-aNXzKLJjF00YY67kwYVLmMKNqm7HbhGCIsUKGw-LNsxXYXmjPWsYHijRQLedGJIL7bteILdlOHEQjJiTPQeumLKHnTI' +
    'KOklOOeuJIFqWLNeeIJdm07BhWBCnsOGfyOCRsQAAswGLnzVKJ_YGNvp25IdMJEsVNCjtQVh_rIVqXVpiq_nVcoLYgKHDMPitfIJ' +
    'TgOJFKkZjhNOQkjJPJlVbdQfbAEVjERHjVHDdoUKKfIFJkPGHXrfVcEAEDWKHMRTjvlLMVoRIGJonllORIglLIGhXEUZOUABDhLi' +
    'SljjkYnUtMjsVMgiUttYfrTJ000x_TTUZhvrWcW_tbXaxxr_XcSv-gbZ_uYrprvLJORRl_uUTkxQLKQxmyxXas_sOQbwPOoYtrNP' +
    'NSSquYUV__PKSnsZuWWTw_oUWx_Xa_nNMrfTXt_xUUSrZrmZkmk_maoWNnuhvpbnt_zdWPMA5435233444545444643434442354' +
    '21012222344320130036532442020303AFhh65hQGiV9EEGHGDCAhVGiiAcg59GEIIA98fg7dgEYkD6BBMSMHQejORkK5eT6HNMH' +
    'FCB8jXEhZNkmQQQPTRSPKflRilMYeAFQSSTWIBfhDSiRSmIJQOSVRLTQhTTqoQfiJNUTWfUPPhcGMciQLGkTJKgfTPgmSLOiMGGe' +
    'WLKfkPHPgGGNgZUTdfIWikNQUkaYcqlRONgWZaiheRefNZboHbPgOeYYacfZiSeJcVeQaWffaeRaCaFYPhgbgZkQiQfOdPgJUeNc' +
    'UWohKJMG851000000000AbwjWj_bitULnkMHEDDGgwaMY__XaZXUarnRTNlcQkgpnooPPQjmXPRpuWfghnFEFQMjwjKKhoLHFNnP' +
    'pfSUfzjIJRiRKijOMmiTRNioSQLlkPMJipUpSVTl_nOQnpWYthIGeVPTfwlRLerURkZrdkoTTRlGJgmXOjlYmngtSULhsXebopRf' +
    'nSmPrWTNgykSPo_acms_lkmPMatkEjNoeThhlphmLMMmpSMPnnOOjiHDiOSOaqePNeqRLMWsUqmYXk_rQOPpVMhodKkmORSjjQPM' +
    'ttRnodgZhGdpnxxS00000FZwWndcZv_sRUbzaLqXxpstbap-tPWStYTqXsuhnWaarraWTu-WMNZtPlbYXn_nOPisPgTMkPrgTTkr' +
    'sRTGvgNtnttntVWTrsPWSsoUjlbrrpVTvdpqauwir_pg_Vn_mo_mcrJplZvZIE9B100000000000000000000000000000000000' +
    '000000',
  spark:
    '000000000000000_V0064A798C68967GB3B968C1BAGA8B63I42CG92A7488D59577CB6C7898574QJAA9BFATw28AV63EQTAB9F' +
    'LRG4DFNS93KLY5ILDPA9eU80LV38BZDJFDCPM7BILHHAFBZM4OKFPN4HH2D_KM000NI0qM93M_200W002KI0Y50kd57GM00011C0' +
    '6EGI00FO300H0738M10BA7KD0002U7026F_j053HNGFKCKI5D7OBJ8FHNF3GK6EQ0DCaN2HGEO95QF8Sx0G380YL0zn50S_J00U0' +
    '03S00mE0pb0EJG00011C0376D204B238A0528I00700DA100D543529_u006IKMH8DHI668aJ6DEGIP99BCAU5ABTM8FIEJ4BSDE' +
    '5RD1HNP9D6ARJD9EEBILB7DWd_0Obt80ncN0e5Si_005de40KtMP58RfBFN06pi0dOST00HGBBET9FACFPH8BE6OK2DAZOom9-BD' +
    'JwWK0NT8CbZEICjQN0hjLIFLHj9Z02_V00y_LAFK_m0Z3c45KRi0HHBIIVT1eSl0QN6OJBba4JKGCPVLGINUNLG5JK9NPHc4bZ6E' +
    'Sf0RMHJJNLKIFHSIAOQEIE3HH9INGCkyHO6IdC-M0RUhw60z01P8IODfT0Vb9hYJ2Ti0YW0ETIGBCA__0P8c00dAON0I8TJKeBmU' +
    'QUC0eP-00dNFRQDBXHNP9IQODJHQ7HKR89Z_F0GkOH5ELJEOOFNGRKFDSK5DBGN3OV5KKyoG04OE_e0GR0gI0gc00PCO9fd61h0S' +
    'M3Fmp5GPI9GMIED6TJ2LJRAGAFJPN5FMAIQGAFT9FZ4LO0QVOD0T9DBVR7JCLKIG5JFETF9FIgD9KPLKFD86AmyL0000U0_k0Y00' +
    '760J029CE20j00_WHEL00012H902ASL00SL00I90U8150EG089C05TRpBjPv60_DA0nJKDFIeMSUMSOJUQXSOLMBEP91ABTBC9LL' +
    'AAQL3Dwra0000uFIW0HE_000bF00kP02P05gHAD756F007A960X100L600GD0T6E60LK0Ig00zq1M0rHLq0f_00x0DNHKTHMPNQA' +
    'RHKSUI77MKRJ57FPIt0KTIIBa7Q0rS8ROUzL0VBDJT80Akb6HyO9lX0E_L0POI4P0DENCDADBQM5AK8LJFC4YNaGHiWELmCK0cDM' +
    'ZPPDVGY60AZHjWb_006k00q500__E3DLfH8OVL6HLQMIIFOGKZM2IQSBMWYGk4ql3hLEbJAUCRVWWL05CCBdNSLGhH0_m0S9ISKu' +
    '_00iYKACKe_M1L4RGCZO4ESKNTGUI7_b59LfSA8OlAG5MMIANAKGFJKKF8ENHIJNC434HB01F3B7CAB95C892D2F1EBBB5889698' +
    'F49A795C3C0D9C88BA72B482B5A7A8C979EC4KT00IDY608DF268E64AGC78EIC21J49AND2IEA444B6G3EC84B9176C8B58NB0F' +
    'S525TCGDD42CJD1A3H2IAB3DB67BI8HE70K5GGMLH68C0A9K9I1HI9B1BB916AGC6IME0F9E0IQDJJ14FCQ0C0G2B8FDAD79FG0M' +
    'MC3BD6CNKC6ID0N3U1X60CFB0FF735FIG5DL60REB7NLQE50bH9NK25Q2G6EALBI5BEAKQI4QLCAEUJT82CQ7X0YJ0Zk10_yGHWQ' +
    'Yh0fCM9eT4ND00200000Y50410GA000903C9C7AB00087C_Z88y_0E8K9GJLOX4TDFHNYPTGZMFPN0bDJaLFNHHFVNNMFDYPFF8M' +
    'BKQLKCPvS58qO3cKSFISLIFLMTG7OaIGE2JF9UGDEry8H5iHRxK4D4pm08w0IJ1WBHkV8JU3xd05lW0VECLSEDE1N_-0O4oNPI3U' +
    '0DIEH9fU9uSUMS6bTIAOYPKUM5KVFPQ2KNSBHMEGJRCFIboJ5Oh8BNMUGDTEHCHNREDRFFG8OB9TTBBb_VO08NMnZ2CaAeF9Yh0A' +
    'ACbBT_C0V7BDTGYrc05I0S_PB55NI9DRX3I8FPEFFEIFLEHGKZ7EMIH8ERJJAIN7CBhQ2G8MNQ96SJARAFBJbICPQIRJJACFRG5F' +
    'FUEQ64OKJAEI9OMHH8NJPDOQJFHR3LCOFKDNS9AE3IKELSO5SDNZPSG5AZHQjKKG000000000000000000000000000000000000' +
    '000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 05.lrc 歌詞）：時間、段落名、裂痕強度、燃燒火脈、炭墨煙霧、煙火綻放度
  const cues = [
    [0,      'lurk',     0.55, 0.18, 0.28, 0.15], // 前奏／征服慾望作祟
    [52.5,   'tear',     0.85, 0.46, 0.45, 0.25], // 一層一層把你撕開
    [67.0,   'firework', 0.92, 0.92, 0.78, 0.95], // 副歌一：一把火點著我／成為我的煙火
    [110.0,  'shatter',  1.00, 0.52, 0.56, 0.32], // 主歌二：摔碎、隻手遮天
    [178.5,  'struggle', 0.96, 0.68, 0.92, 0.42], // 橋段：孩子／畜生、不斷掙扎（壓迫炭墨脈動）
    [218.5,  'climax',   1.00, 1.00, 0.88, 1.00], // 終段大高潮：成為我的煙火
    [258.0,  'ashes',    0.48, 0.22, 0.35, 0.18], // 尾聲餘燼散盡
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);

    const lowRaw = sampleTrack(HUE_CONQUEST_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .48);
    const sparkRaw = sampleTrack(HUE_CONQUEST_AUDIO.spark, time, .04);
    const spark = Math.pow(sparkRaw, 1.20);

    // 動態能量對比：強化鼓點重拍衝擊
    const recentLow = (
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .30), .08) +
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .60), .08) +
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .92), .08)
    ) / 3;
    const pulse = clamp(low * 0.85 + 1.50 * Math.max(0, low - recentLow));

    // 偵測鼓點上升沿，推出壓迫震波與煙火光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.10) continue;
      const rise = sampleTrack(HUE_CONQUEST_AUDIO.low, at, .08) - sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .12) * (1 - smooth((age - .28) / .76));
      const w = clamp((rise - .025) * 7.5) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.05);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .28 : 1;

    return {
      cue: cur[1],
      crack: lerp(prev[2], cur[2], blend),
      burn: lerp(prev[3], cur[3], blend),
      smoke: lerp(prev[4], cur[4], blend),
      burst: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（自然連續向上燃燒 + 音樂節奏同步律動：單調累積相位＋快攻慢收包絡）
  // ---------------------------------------------------------------------------
  function buildConquestWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uFlamePhase: { value: 0 },
        uRainbowPhase: { value: 0 },
        uBurn: { value: 0.3 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uIgnition: { value: 0 },
        uStruggle: { value: 0 },
        uFireworkGlow: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uFlamePhase;
        uniform float uRainbowPhase;
        uniform float uBurn;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uIgnition;
        uniform float uStruggle;
        uniform float uFireworkGlow;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        // 平滑 2D 雜訊（極省 GPU，60fps 零卡頓）
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // 3 層旋轉 FBM（Inigo Quilez 域扭曲火焰核心）
        float fireFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.06 + vec2(3.1, 1.7);
            a *= 0.50;
          }
          return v;
        }

        // 物理黑體輻射色溫曲線（柔化淡雅版：暖杏橘 -> 熾珊瑚紅 -> 淡琥珀金 -> 柔白熱芯）
        vec3 blackbodyFire(float heat) {
          vec3 col;
          col.r = clamp(heat * 2.35 - 0.04, 0.0, 1.0);
          col.g = clamp(heat * 2.65 - 0.72, 0.0, 1.0);
          col.b = clamp(heat * 3.10 - 1.72, 0.0, 1.0);
          col = col * col * 1.45 + col * 0.88;
          col = col / (vec3(1.0) + col * 0.68);
          return mix(col, vec3(1.0, 0.95, 0.90), 0.24);
        }

        // 單股火焰：平時自然往上燃燒，遇重低音與氣浪時自然拉長、搖曳擺動
        float flameStream(vec2 uv, vec2 center, vec2 spread, float phase, float turb, float qx, float beatSway) {
          vec2 d = (uv - center) / spread;
          // 越往上火舌越收尖、越隨熱流與節奏氣浪左右擺動
          float sway = (qx - 0.5) * (0.44 + 0.52 * max(0.0, d.y + 0.35));
          float gust = sin(uFlamePhase * 0.85 + phase + d.y * 2.6) * (0.14 + beatSway);
          d.x += sway + gust;
          // 底部寬、頂部自然收束成火焰尖端
          float taper = mix(1.0, 1.70, smoothstep(-0.32, 0.95, d.y));
          d.x *= taper;
          float r2 = dot(d, d);
          float env = exp(-r2 * 1.45);
          float licked = env * (0.34 + 1.36 * turb);
          return smoothstep(0.24, 0.98, licked);
        }

        void main() {
          // 1) 無音樂時直接熄火，並於 CD 專輯底緣以上平滑淡出歸純白
          if (uIgnition <= 0.002) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 p = (vUv - vec2(0.5, 0.66)) * vec2(uAspect, 1.0);
          float t = uTime;

          // 2) 使用單調遞增的 uFlamePhase 驅動向上捲動：有音樂才燃燒，重拍時產生細膩震動感！
          float beatVibX = sin(t * 26.0 + p.y * 8.0) * (0.012 * uPulse + 0.010 * uWaveEnergy) * uIgnition;
          float beatVibY = cos(t * 22.0) * (0.008 * uPulse) * uIgnition;
          float windX = sin(t * 0.22) * 0.42 + cos(t * 0.13) * 0.24 + beatVibX * 6.0;
          vec2 fUv = vec2(p.x * 3.6 + windX, p.y * 3.0 - uFlamePhase + beatVibY * 4.0);

          vec2 q = vec2(
            fireFbm(fUv),
            fireFbm(fUv + vec2(4.7, 1.9) - vec2(windX * 0.30, uFlamePhase * 0.18))
          );
          float turb = fireFbm(fUv * 1.48 + q * (1.65 + 0.72 * uPulse) - vec2(windX * 0.20, uFlamePhase * 0.32));

          // 3) 4 股慢速飄移的火焰：高度與展開度受 uIgnition 控制（無音樂收縮熄滅、有音樂點燃並隨重拍震動竄高）
          float ignScale = 0.25 + 0.75 * uIgnition;
          float reachY = (0.16 + 0.05 * uBurn + 0.26 * uPulse + 0.12 * uWaveEnergy) * ignScale;
          float spanX = (uAspect < 1.0 ? 0.28 : 0.42) * (1.0 + 0.26 * uPulse + 0.15 * uWaveEnergy) * ignScale;
          float beatSway = (0.24 * uPulse + 0.24 * uWaveEnergy) * uIgnition;

          // 氣流 1：左中慢速飄移主焰
          vec2 c1 = vec2(
            0.30 + sin(t * 0.18 + 0.4) * 0.16 + cos(t * 0.10) * 0.05,
            0.64 + cos(t * 0.22) * 0.035 + uPulse * 0.095
          );
          // 氣流 2：中右交錯游動副焰
          vec2 c2 = vec2(
            0.62 + cos(t * 0.16 + 1.8) * 0.18 - sin(t * 0.09) * 0.04,
            0.67 + sin(t * 0.19 + 1.1) * 0.035 + uPulse * 0.085
          );
          // 氣流 3：橫跨畫面的輕盈游走火帶
          vec2 c3 = vec2(
            0.50 + sin(t * 0.13 + 3.1) * 0.25,
            0.71 + cos(t * 0.17 + 2.3) * 0.04 + uWaveEnergy * 0.075 + uPulse * 0.055
          );
          // 氣流 4：右上方常駐搖曳小焰（承接右上小角彩虹焰色）
          vec2 c4 = vec2(
            (uAspect < 1.0 ? 0.80 : 0.83) + sin(t * 0.25 + 0.7) * 0.045,
            (uAspect < 1.0 ? 0.81 : 0.79) + cos(t * 0.22) * 0.03 + uPulse * 0.065
          );

          float s1 = flameStream(vUv, c1, vec2(spanX * 0.52, reachY * 1.15), 0.0, turb, q.x, beatSway);
          float s2 = flameStream(vUv, c2, vec2(spanX * 0.48, reachY * 1.08), 2.1, turb, q.y, beatSway);
          float s3 = flameStream(vUv, c3, vec2(spanX * 0.56, reachY * 0.96), 4.2, turb, 1.0 - q.x, beatSway);
          float s4 = flameStream(vUv, c4, vec2(spanX * 0.34, reachY * 0.84), 5.4, turb, q.y, beatSway * 0.85);

          // 音浪推進波（重低音來襲時橫向掃過火焰，帶動火勢與亮度起伏）
          float waveSweepX = fract(uWavePos * 0.90 + sin(t * 0.14) * 0.10);
          float waveBoost = exp(-pow((vUv.x - waveSweepX) * 2.9, 2.0)) * uWaveEnergy * 0.62;

          float combined = clamp(
            s1 * 0.80 + s2 * 0.76 + s3 * 0.64 + s4 * 0.74,
            0.0, 1.38
          );

          // 平時低伏沉靜（基準 0.44），鼓點與重低音來臨時火芯明顯熾亮躍動
          float beatPower = 0.44 + 0.30 * uBurn + 0.96 * uPulse + waveBoost + 0.48 * uSpark;
          float heat = clamp(combined * beatPower * (0.70 + 0.48 * turb), 0.0, 1.55);
          float tipSpark = pow(clamp(combined * turb, 0.0, 1.0), 2.4) * (0.16 + 1.45 * uSpark + 0.48 * uPulse);

          // 4) 黑體真實火色（2:59 橋段轉深暗紅炭火；煙火綻放時泛起暖金照亮餘光）vs 右上一小角專屬彩虹火焰
          vec3 realFireCol = blackbodyFire(heat * 0.92 + tipSpark * 0.58 + uFireworkGlow * 0.22);
          realFireCol = mix(realFireCol, vec3(0.72, 0.14, 0.10), uStruggle * 0.52);
          realFireCol = mix(realFireCol, vec3(1.0, 0.93, 0.78), uFireworkGlow * (0.18 + 0.16 * uPulse));

          vec2 rbCenter = uAspect < 1.0 ? vec2(0.84, 0.86) : vec2(0.86, 0.84);
          float rbDist = length((vUv - rbCenter) * vec2(uAspect, 1.0));
          float rainbowCornerMask = smoothstep(0.32, 0.09, rbDist);

          float huePhase = p.x * 4.8 + p.y * 3.2 - uRainbowPhase + turb * 2.0;
          vec3 rainbowCol = 0.58 + 0.42 * cos(huePhase + vec3(0.0, 2.094, 4.188));
          rainbowCol = mix(rainbowCol, vec3(1.0, 0.98, 1.0), 0.22 + smoothstep(0.85, 1.35, heat + tipSpark) * 0.65);

          vec3 finalFireCol = mix(realFireCol, rainbowCol, rainbowCornerMask);

          // 5) 顏色濃淡隨音樂點火與節奏明顯呼吸（無音樂時完全熄滅歸 0）
          float flameAlpha = smoothstep(0.10, 0.80, heat) * (0.36 + 0.22 * uPulse + 0.09 * uWaveEnergy) * uIgnition;
          flameAlpha = clamp(flameAlpha + tipSpark * 0.16 * uIgnition, 0.0, 0.60);

          gl_FragColor = vec4(finalFireCol, flameAlpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 3D GPU 物理拋物線極簡煙火與餘燼粒子系統（hue-conquest-sparks）
  //    蔡國強火藥畫 × 線香花火美學：赤紅、焦金、香檳金弧線星火（60fps 極省效能！）
  // ---------------------------------------------------------------------------
  function buildSparksSystem(THREE, mobile) {
    const count = mobile ? 180 : 260;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4); // x: cycleOffset, y: group(0=ember,1-3=firework), z: size, w: hueMix

    // 3 組高空綻放中心（左上方、中上方、右上方，避開 CD 與歌詞正中）
    const centers = [
      [-0.52, 0.42],
      [ 0.48, 0.48],
      [ 0.06, 0.56],
    ];

    // 確定性偽亂數，每次載入皆美觀均衡
    let s = 1337;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const isEmber = i < count * 0.30; // 30% 持續飄升餘燼，70% 極簡弧線煙火
      if (isEmber) {
        positions[i * 3 + 0] = (rand() - 0.5) * 2.1;
        positions[i * 3 + 1] = -0.15 + rand() * 0.85;
        positions[i * 3 + 2] = 0;
        velocities[i * 3 + 0] = (rand() - 0.5) * 0.14;
        velocities[i * 3 + 1] = 0.14 + rand() * 0.22;
        velocities[i * 3 + 2] = 0;
        seeds[i * 4 + 0] = rand();
        seeds[i * 4 + 1] = 0.0; // ember
        seeds[i * 4 + 2] = 2.8 + rand() * 3.8;
        seeds[i * 4 + 3] = rand();
      } else {
        const gIdx = i % 3;
        const [cx, cy] = centers[gIdx];
        const ang = rand() * Math.PI * 2;
        const spd = 0.22 + Math.pow(rand(), 0.72) * 0.58;
        positions[i * 3 + 0] = cx + (rand() - 0.5) * 0.04;
        positions[i * 3 + 1] = cy + (rand() - 0.5) * 0.04;
        positions[i * 3 + 2] = 0;
        velocities[i * 3 + 0] = Math.cos(ang) * spd;
        velocities[i * 3 + 1] = Math.sin(ang) * spd * 0.86 + 0.08;
        velocities[i * 3 + 2] = 0;
        seeds[i * 4 + 0] = gIdx * 0.333 + rand() * 0.08; // 錯開三組綻放時機
        seeds[i * 4 + 1] = 1.0 + gIdx;
        seeds[i * 4 + 2] = 3.2 + rand() * 4.6;
        seeds[i * 4 + 3] = rand();
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aVel', new THREE.BufferAttribute(velocities, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      uniforms: {
        uTime: { value: 0 },
        uBurst: { value: 0.3 },
        uBurn: { value: 0.3 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uOpacity: { value: 0 },
        uViewportAspect: { value: 1 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aVel;
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uBurst;
        uniform float uBurn;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uPixelRatio;
        uniform float uViewportAspect;

        varying float vAlpha;
        varying float vHue;
        varying float vLife;
        varying vec2 vTrail;
        varying float vIsSpark;

        void main() {
          float cycleOff = aSeed.x;
          float kind = aSeed.y;
          float baseSize = aSeed.z;
          vHue = aSeed.w;

          vec3 p = position;
          float life = 0.0;
          float vis = 0.0;
          vTrail = vec2(0.0, -1.0);
          vIsSpark = 0.0;

          if (kind < 0.5) {
            // 緩慢飄升的赤金餘燼火星
            life = fract(uTime * 0.18 + cycleOff);
            p.x += aVel.x * life * 2.2 + sin(uTime * 1.4 + cycleOff * 12.0) * 0.04;
            p.y += aVel.y * life * 2.4;
            vis = sin(life * 3.14159) * (0.35 + 0.55 * uBurn + 0.35 * uPulse);
          } else {
            // 極簡拋物線煙火（空氣阻力阻尼 + 重力自然垂落）
            float period = 2.8;
            life = fract(uTime / period + cycleOff);
            float t = life * period;
            float drag = (1.0 - exp(-t * 1.45)) / 1.45;
            float reach = 0.85 + 0.40 * uBurst + 0.28 * uPulse;
            p.x += aVel.x * drag * reach;
            p.y += aVel.y * drag * reach - 0.14 * t * t;
            vec2 velocity = aVel.xy * exp(-t * 1.45) * reach - vec2(0.0, 0.28 * t);
            vTrail = normalize(velocity * vec2(uViewportAspect, -1.0) + vec2(0.0001));
            vIsSpark = 1.0;
            // 煙火僅在副歌／高潮（uBurst 高）或高頻強爆發時清楚綻放
            float burstGate = smoothstep(0.18, 0.85, uBurst + uSpark * 0.35);
            float env = smoothstep(0.0, 0.06, life) * (1.0 - smoothstep(0.25, 1.0, life));
            float twinkle = 0.82 + 0.18 * sin(uTime * 10.0 + cycleOff * 60.0);
            vis = env * burstGate * twinkle * (0.65 + 0.45 * uPulse + 0.35 * uSpark);
          }

          // CD 專輯以下（p.y < -0.18）淡出
          vis *= smoothstep(-0.24, 0.06, p.y);
          vAlpha = clamp(vis, 0.0, 0.95);
          vLife = life;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          float sizeScale = kind < 0.5 ? (0.8 + 0.4 * uPulse) : (0.7 + 0.6 * (1.0 - life * 0.5) + 0.35 * uSpark);
          gl_PointSize = baseSize * sizeScale * uPixelRatio * (vAlpha > 0.01 ? 1.0 : 0.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying float vAlpha;
        varying float vHue;
        varying float vLife;
        varying vec2 vTrail;
        varying float vIsSpark;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;

          // 柔焦熾熱火點（中心純白焦金、外緣赤紅／琥珀暈開）
          float core = exp(-d * d * 24.0);
          float halo = 1.0 - smoothstep(0.05, 0.5, d);
          if (vIsSpark > 0.5) {
            float along = dot(c, vTrail);
            float across = dot(c, vec2(-vTrail.y, vTrail.x));
            float head = length(vec2(across, along - 0.17));
            core = 1.0 - smoothstep(0.035, 0.18, head);
            halo = exp(-100.0 * across * across) * smoothstep(-0.44, 0.14, along) *
              (1.0 - smoothstep(0.19, 0.32, along));
          }

          vec3 crimson = vec3(0.76, 0.30, 0.17);
          vec3 emberGold = vec3(0.95, 0.64, 0.33);
          vec3 champagne = vec3(1.00, 0.91, 0.73);
          vec3 baseCol = mix(crimson, emberGold, vHue);
          baseCol = mix(baseCol, champagne, core * 0.85 * (1.0 - vLife * 0.4));

          float alpha = clamp((halo * 0.68 + core * 0.55) * vAlpha * uOpacity, 0.0, 0.92);
          gl_FragColor = vec4(baseCol, alpha);
        }
      `,
    });

    const points = new THREE.Points(geo, mat);
    points.name = 'hue-conquest-sparks';
    points.frustumCulled = false;
    points.renderOrder = -1;
    points.visible = false;
    return { points, mat };
  }

  // ---------------------------------------------------------------------------
  // 3. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene, mobile) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildConquestWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-conquest-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    const { points: sparksMesh, mat: sparksMat } = buildSparksSystem(THREE, mobile);
    scene.add(sparksMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      sparksMesh,
      sparksMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      flamePhase: 0,
      rainbowPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
      smoothIgnition: 0,
      fftBins: null,
    };
    return rig;
  }

  function readLiveAudioEnergy(r) {
    const an = window.__hueAudioAnalyser;
    if (!an || !an.frequencyBinCount) return null;
    if (!r.fftBins || r.fftBins.length !== an.frequencyBinCount) {
      r.fftBins = new Uint8Array(an.frequencyBinCount);
    }
    an.getByteFrequencyData(r.fftBins);
    const n = Math.min(r.fftBins.length, 96);
    let sum = 0;
    let lowSum = 0;
    const lowN = Math.min(12, n);
    for (let i = 0; i < n; i++) {
      const v = r.fftBins[i] / 255;
      sum += v;
      if (i < lowN) lowSum += v;
    }
    return {
      total: n > 0 ? sum / n : 0,
      low: lowN > 0 ? lowSum / lowN : 0,
    };
  }

  // ---------------------------------------------------------------------------
  // 4. 2D 畫布極淡暖白基底（CD 專輯底緣以上提早平滑歸純白，保護歌詞與控制列）
  // ---------------------------------------------------------------------------
  window.__drawHueConquest = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 極淡雅暖白微光基底（與半透明純火焰呼應，視覺乾淨清透）
    const cx = width * 0.54;
    const cy = height * 0.22;
    const rad = Math.max(width, height) * 0.96;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.burn > 0.65 ? '#fdfaf7' : '#fafafb');
    g.addColorStop(0.50, '#f5f5f7');
    g.addColorStop(1, '#efeff2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    // 提早向上於 CD 專輯底緣以上平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.60, 'rgba(255,255,255,0.82)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 5. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueConquestScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.sparksMesh.visible = false;
        rig.lastMs = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene, mobile);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 嚴格偵測是否有實際音樂播放與聲音能量：沒音樂／靜音段熄火，有音樂才點火並震動！
    const isPlaying = !!(window.audioPlayer && !window.audioPlayer.paused && !window.audioPlayer.ended);
    const liveAudio = isPlaying ? readLiveAudioEnergy(r) : null;
    let targetIgnition = 0;
    let targetPulse = 0;
    let targetSpark = 0;
    let targetWave = 0;

    if (isPlaying) {
      const trackActivity = s.low * 1.15 + s.spark * 0.75 + s.pulse * 0.55;
      if (liveAudio) {
        const liveLevel = liveAudio.total * 1.45 + liveAudio.low * 0.95;
        targetIgnition = liveLevel < 0.035 ? 0 : smooth((liveLevel - 0.035) / 0.14);
        targetPulse = targetIgnition > 0.01 ? clamp(Math.max(s.pulse, liveAudio.low * 1.25)) * targetIgnition : 0;
        targetSpark = s.spark * targetIgnition;
        targetWave = s.waveEnergy * targetIgnition;
      } else {
        targetIgnition = trackActivity < 0.05 ? 0 : smooth((trackActivity - 0.05) / 0.22);
        targetPulse = s.pulse * targetIgnition;
        targetSpark = s.spark * targetIgnition;
        targetWave = s.waveEnergy * targetIgnition;
      }
    }

    // 點火俐落（~55ms）、熄火自然收斂（~340ms）
    const ignAtk = 1 - Math.exp(-dt / 0.055);
    const ignRel = 1 - Math.exp(-dt / 0.34);
    r.smoothIgnition += (targetIgnition - r.smoothIgnition) * (targetIgnition > r.smoothIgnition ? ignAtk : ignRel);

    // 快攻（~38ms）慢收（~260ms）音訊包絡：鼓點打下瞬間俐落震動竄起，放開後自然呼吸回落
    const atk = 1 - Math.exp(-dt / 0.038);
    const rel = 1 - Math.exp(-dt / 0.26);
    r.smoothPulse += (targetPulse - r.smoothPulse) * (targetPulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (targetSpark - r.smoothSpark) * (targetSpark > r.smoothSpark ? atk : rel);
    r.smoothWave += (targetWave - r.smoothWave) * (targetWave > r.smoothWave ? atk : rel);

    // 單調遞增累積燃燒相位：有火才慢速燃燒推進，重拍時順暢加速震動
    const motionScale = (s.reduced ? 0.35 : 1.0) * (0.15 + 0.85 * r.smoothIgnition);
    r.flamePhase += dt * (0.68 + 0.95 * r.smoothPulse + 0.38 * r.smoothWave) * motionScale;
    r.rainbowPhase += dt * (0.58 + 0.72 * r.smoothPulse) * motionScale;

    // 秒數劇情：2:59–3:37 橋段暗紅炭火；1:28–1:44 & 4:01–4:18「成為我的煙火」副歌綻放極簡金紅星火煙火！
    const struggleAmt = smooth((s.time - 178.5) / 2.5) * (1 - smooth((s.time - 216.0) / 2.5));
    const fw1 = smooth((s.time - 88.0) / 1.8) * (1 - smooth((s.time - 104.0) / 2.5));
    const fw2 = smooth((s.time - 241.0) / 1.8) * (1 - smooth((s.time - 258.0) / 3.0));
    const fwGate = Math.max(fw1, fw2) * r.smoothIgnition;

    const tVal = s.reduced ? s.time * 0.35 : s.time;
    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = tVal;
    wu.uFlamePhase.value = r.flamePhase;
    wu.uRainbowPhase.value = r.rainbowPhase;
    wu.uBurn.value = s.burn * r.smoothIgnition;
    wu.uPulse.value = r.smoothPulse;
    wu.uSpark.value = r.smoothSpark;
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uIgnition.value = r.smoothIgnition;
    wu.uStruggle.value = struggleAmt;
    wu.uFireworkGlow.value = fwGate;
    wu.uOpacity.value = opacity;

    // 僅在唱到「成為我的煙火」兩段副歌時，於火焰上空綻放極簡金紅煙火粒子！
    if (fwGate > 0.015) {
      r.sparksMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth - 0.15);
      r.sparksMesh.quaternion.copy(camera.quaternion);
      r.sparksMesh.scale.set(wallHalfW * 1.05, wallHalfH * 1.05, 1);
      const su = r.sparksMat.uniforms;
      su.uTime.value = tVal;
      su.uViewportAspect.value = camera.aspect;
      su.uBurst.value = 0.85 + 0.15 * s.burst;
      su.uBurn.value = s.burn;
      su.uPulse.value = r.smoothPulse;
      su.uSpark.value = Math.max(0.45, r.smoothSpark);
      su.uOpacity.value = opacity * fwGate * 0.88;
      r.sparksMesh.visible = true;
    } else {
      r.sparksMesh.visible = false;
    }
    r.wallMesh.visible = true;
  };
})();

// Measured from audio/06.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_WEIGHT_AUDIO = {
  low:
    '0000000000000000000000000000001111111111111111111111111111111111111111111111111112111111001221211112' +
    '1222111121111112112111111101222111111111112221112222211111111111122222121112222211111111111111111111' +
    '2221111112111111222111121111123421222151111111111122111111116112223222222222221111142111114333211422' +
    '1212243322100137755455523321232122112252212243322112222222333322222282133351121122222443321242222233' +
    '3433382113333544332211144966557764444335433443234322334563223322124444322234433565541144433333333444' +
    '4444443334221221122144444211123323423423323323453443454356335455423444333333444322212223444532211222' +
    '243344576775444543433433456644555A53446653367433556564344554340000002D4B100sPIIOQPSLIGMnKJKK_IEFKHFM' +
    'MOzQQSeNNRJKKJ_MQOOhOMMOML_IHeYQNNMOLJHJUgSKLPZLDFURSTQOnSPMqKKPLJJHkNRSUeQOQRQUyRQTUIJJHGHQOMJeOJLO' +
    'VRGGKIHHOecMJIzPNMPMLOrKKLLTWOLMKJ_JGZRIHLNPMRNNSrPMNMeVNNMKMJQMfQTPtMLNLKJNzOMJKKIiMMuOvZPeJ8776565' +
    '5554444444444333222211233221101123333222222221111221111123332222222322221222222211232252442128222217' +
    'XMKKKJJIJJJJJJIIGLLLMKLLJGBbLJhKHGDDDDDCCBA6KJIJHHPHCClIGFFDCCCCBA98888IIHHGGCBA8eKHnJFEDDBABA9877GI' +
    'HHFFECBCmSRQPPOOMMLJJIHGEASQQOPONMLhIIUNIHGEEEDDDBB7IMKLIJNPGFlFFFBCBCDAAABA876EJIFJHCDBAfIFZJEDEABD' +
    'B9AA97LHFHEWPMPKpSQePPPONNNJUVMAAoPOPNNMLKKiMIPPHJKHGGETLT7AwOJIHIIJHHZHFITABD9998SIc9B-LHFDCDBA9nGE' +
    'PLBBEA999VLPCClFDMNLJNMMrPNPdNMKIHHFcRU89tRPPPPOOONqOKHVILHHGEFVLW87oMJKLKHgFGeJEFYECEAA97PHa78hMIKC' +
    'EEGHJaOIInGFILLSPNLHDK21VS42075GdNDBGFFPIFGNgONNPfOLKLGEGGJnOQIrNMQPNMRqQOJJhQNLPNN_JKcZPPNNPSFEDMdK' +
    'OPLnUOKQRNJIJaWTT_QSRKJHPiSJMJUaOPORQ_NNMfJIJNMNOMKHcIHIKNSGFDEEHLMYPHJ_RQOKNKOcULJHVWMQMKL_HHMfPLLH' +
    'GLNPOPVaKNLJmPNILLHMRWXKLmHfLDEGgQVPQchQ_KHeQEB8_aST_URSMONMLmPQVNpORSPOKNSLkMP_QMLIGIReVOHGOaOPLLJh' +
    'QKJsTTyOOSQQPLOlMQPOpONQSRXQPTtPRrQLHINNIMcMSOEceTQIqLclO_LMoLDFJHHMNtHLQLuIHJFFEHGJuOKXULNLLOGMmHML' +
    'KyNLPNNSbJP_SSdTNQNUYPM_IRNY_VXMJJKFFRtOLVM_QNaP_NQSJKPLgmTbeheSRoFGGCEEGFGEDhEHJEtJEHB99HHFtJJUNGGH' +
    'GEIHjINPKiHFLFFEQnMlNNqJHFMMIKLdJNMHpPNOIKEHJGSaLLHpHPPPLLmNLQHTfROKeRZmMrLLHDGDHHGEBqBILHsDCHD9CHFH' +
    'oILUSKJEGDDHgFIHEHUHLCiFLFNoHGIJJJJMLNMuFLNKhJfKJJOIGPrMLIeNUHCuKFtCtCGgOkHBzPhcOyLIJGHGJGKHGSPFDXZI' +
    'DEDZKB7LNOFIcLUKGHFHWLHGHUHsJikQNGDHgNJNFNLCKKFQRNKNJQsPLbKIMPmOuMGKZPIrCIjLlIJLZcOGSKYPLUYpL_LrOSKO' +
    'PONNMLKJHGNYHE7fJYRLqJuMeNPQQPNOJDdIJQOQgTRTxPQmNJJPNQPTnRPPN_ROVRQPOOKlMPqRPOPMMQRnOMCALlHGWKWVXebc' +
    'IyJkQPKNLLKLLDFIHGJKUNVpKlROxKtQdNPPOQKAABQOkSNqCaVYmSOcSPONMKJDlLONNsLGPOKLLLJkOPOReJOIAJEgcMJIIqHE' +
    'FoO111wHKiIHGKDKIE_JHHEyFFMIGFPRRsLQnUMPRLMOO-OGHMkJcMJwMXmQ_OTsYPPPNNMO_TRMFjSbMRtPWeZvUOgVOSMQNLT_' +
    'JIOIaHdNIwHTnM_IHmLKCJDDJGuKJHEkCmHHwITQXwLMSaLNUWINYzKJOHfRdPNxPZeU_VVfTLOLGMKP-KLNGlUvQLJKfYWuKGHX' +
    'rXjLXyRHJEJ_ZdZTgXfq_j_LFB98765433333322333322222112221122222343333233222221133331221112223223323443' +
    '331233332122132212122132321211522222222222222121224222DA1212332344444332222334325DA13AAA988777885554' +
    '443565554449ADDBBCA8AA978975686686644422111111111111111251162251112222111211101721311188756335234555' +
    '2655422221389BDDAA5343344223332223433221643453145444434443333322822355411155555544321112222211368873' +
    '43312333554321322222228A8755443234343344323432343545554510000000000000000000000000000000000000000000' +
    '00000',
  spark:
    '0000000000000000000000000000000001000000000410000000010000001000000000600000000010000001000000000510' +
    '0000101000000010000001005300000100000000010000001003200000000000000010000001003100000002000000010000' +
    '00100420000010100000001320001Q001214M00000140000010000005100Z0090016000000000800000G0008080000106D00' +
    '0004600100040022060140000000001710000F000002C00001050000024000014000N0A00L0000000000130000IJ00E00C00' +
    'I0004000000800020025003B030750100000001B00000O0S5003F0004000000K7000009430E5000804061044000P70004811' +
    '373000900B0006770000HF0505020010061004000000000H0000090DE0005202b004000000L0004450I40008001H003CK00A' +
    '60003B07A050004200C3090770095005262A80c0000000200400100E00A00PL5b0000wX0_00qo00000H000D00H008005J00J' +
    '007002G00K008000o008B00N00PA0NV0H000C0006002309A01300C4A0040002E004900n530000ZO0_006O0A000D010e00A00' +
    'fY40100M000002200I000D00bMVv000N00u0I10054701010030_80L000E00_000H0Y0008057000j00G000I0060T000000000' +
    '000012000101010001800000000000001003300000102000000000000001002400000100000010013000049100000P000002' +
    '51000094000012406I00Q000L400009004A00000010740HH00C020000010Y0007000801I00E000D00200700880000B520600' +
    '5l000002P000005O0048001Z0000D00L0300008800O005000300JC0F0030E00004800L007005E04K0090002050005000I002' +
    '480B0C90090070A06F000B10001A52e000009208CE0012006BQ0008C0QA00004000d0HMA10300m00AH00000K60CG00902A04' +
    '0000T0010B8k009600000E029B30004Q0300G0BE0B100000B00C4C0D00n0000J0l00FD70101DLF0000003O00D0_000230J02' +
    '0_003C401020400060An2L8000xc0_0D0rT00006030E00E005000L00_G00C80000O001803u000000cR0v108SA00004000D30' +
    'A00BG018007N000007007000I00nS9000C3A0f00J63E0003000_000H00_00_0Bf00B700703G000F00LPBJ000J00FRE000F00' +
    '00300B00z0NF000R00t050020A001H10000RZ04_00fC000M0l00830IFA0_00O0C0W00R000_00l00D0C0P00F00OB09B00i0AC' +
    '000E00F000F03600DIJ2I00Q0_0f0b1000000L00M004J00p00q05J000F02H000U00p00jS00a00F360D004000F00Z00eY0T40' +
    '0P00R000H70900C090J00KA0EL10F00R000F516007100D0050M0F0D0300S0A008J000000f000500DN0D0QA200000IL0B0000' +
    '0040i6K0L0090000240a0L00KD50H000EE3001B0C70000K50E0880022M0A00G0B0D00000G0001CE074P0G0H04XX0D0T60MN0' +
    '0000N0c00D00B030000000L100BX0F00A030I1C003U0000L0000H004000Q0K00L1000071003000J00T2J0FX0t0MH0087000_' +
    '0030HM4000D0cD06JB000b0300OM0505U00090I2001900605F7008040S63700QD0D00100D000ZV0060020m4700a06B040700' +
    'C0B501C0B0P0f0i00J080r00_0080C5A00G00L50E210R001240730q0Q00900C09031c000J00D0X000m0N004F000I00kQ00Ef' +
    '00_03Pj0L05EH00L00O0j4000G019_00_00A3F007M000070_000C006300J00X00_000I00L_00F00W050Mx00_00000q00S04_' +
    'H00100_600Y00R000H00G0070B0B00b00T00D0A0L090300U00H00A900M00V000H00O0g0010F70I004AS0C0b0050000D0H800' +
    '0K10920QC00700L008T00T00O10Cb00BE06B2000I0E00100C0M0700A000056A00F00B010F00A000D00A00C000O00502B1009' +
    '00I0084F0B07E07D002K05000000000000004002027002010000010010000006000010000200000000010100107000010000' +
    '1000010100101001060000002200002100000101000070000100000002010000102000060000010000100000100101000060' +
    '0001000000000001001010000P0B0000U1000027000001000023000Fj00P00A7001000003300000B000B46000040JC000005' +
    '40010001000405009100000000A000001G909000H00003020000007000036000o003003500000000520000090003U00000I0' +
    '00000004D00B00802005V0000900000000060000000000024400202000000000000000000000000000000000000000000000' +
    '00000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 06.lrc 歌詞）：時間、段落名、光環重力感、藍白風浪強度、風速推進、無框微光散開度
  const cues = [
    [0,      'light',     0.55, 0.26, 0.30, 0.15], // 前奏／我看過一道光 被點亮
    [69.6,   'weight',    0.82, 0.45, 0.42, 0.22], // 這是我的重量 這是我的迴響
    [83.0,   'sea',       0.72, 0.85, 0.62, 0.35], // 海一般的眼淚／沙一般的願望／追不完的浪花
    [123.1,  'dream',     0.62, 0.48, 0.38, 0.25], // 我做過一個夢 真的美
    [177.6,  'sea2',      0.78, 0.90, 0.68, 0.42], // 第二段副歌：海與浪花 在也不在
    [203.4,  'wind',      0.85, 0.95, 0.96, 0.55], // 我是一陣風不停下就不會散／全向妳出發
    [272.8,  'climax',    0.95, 1.00, 1.00, 0.68], // 快跟我說妳要什麼／情緒大爆發
    [352.9,  'frameless', 0.45, 0.58, 0.42, 1.00], // 我看著一幅畫 沒了框 多閃亮（無框銀藍餘暉）
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.6);

    const lowRaw = sampleTrack(HUE_WEIGHT_AUDIO.low, time, 0.08);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.48);
    const sparkRaw = sampleTrack(HUE_WEIGHT_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 72 BPM 沉穩低頻重拍偵測
    const recentLow = (
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.34), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.68), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 1.02), 0.08)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.48 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，從重力光環向外推出同心迴響波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 11); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.35) continue;
      const rise = sampleTrack(HUE_WEIGHT_AUDIO.low, at, 0.08) - sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, at - 0.28), 0.08);
      const vis = smooth(age / 0.14) * (1 - smooth((age - 0.35) / 0.95));
      const w = clamp((rise - 0.022) * 7.2) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.30);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      gravity: lerp(prev[2], cur[2], blend),
      tide: lerp(prev[3], cur[3], blend),
      wind: lerp(prev[4], cur[4], blend),
      frameless: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? 0.30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（方案 C：光環重力波 × 藍白絲綢風浪 × 銀藍微光流沙）
  // ---------------------------------------------------------------------------
  function buildWeightWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uFlowPhase: { value: 0 },
        uHaloPhase: { value: 0 },
        uGravity: { value: 0.6 },
        uTide: { value: 0.4 },
        uWind: { value: 0.4 },
        uFrameless: { value: 0.2 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uFlowPhase;
        uniform float uHaloPhase;
        uniform float uGravity;
        uniform float uTide;
        uniform float uWind;
        uniform float uFrameless;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // 3 層旋轉 FBM（絲綢風浪與潮汐紋理，極省 GPU、60fps 流暢）
        float silkFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.04 + vec2(2.7, 1.4);
            a *= 0.50;
          }
          return v;
        }

        // 單層順風飄散的閃爍銀色流沙（帶微細星芒十字閃光，一閃一閃發光！）
        // 回傳 vec2(metallicBase, sparkleFlash)
        vec2 sandLayer(vec2 wp, float gridScale, float speedMul, float densityCut, float flowPhase, float t) {
          vec2 sp = vec2(
            wp.x * gridScale - flowPhase * speedMul,
            (wp.y - wp.x * 0.14) * gridScale + sin(wp.x * 3.6 - flowPhase * 0.85) * 0.95
          );
          vec2 cell = floor(sp);
          vec2 f = fract(sp) - 0.5;
          float r1 = hash21(cell);
          if (r1 < densityCut) return vec2(0.0);
          vec2 jitter = vec2(hash21(cell + 19.3), hash21(cell + 47.1)) - 0.5;
          vec2 d = f - jitter * 0.64;

          // 每顆銀沙獨立的「一閃一閃」高反差閃爍節奏
          float speed = 3.2 + fract(r1 * 13.7) * 4.8;
          float wave = 0.5 + 0.5 * sin(t * speed + r1 * 57.0);
          float flash = pow(wave, 3.8); // 明顯一閃一閃發光峰值！

          // 銀沙微粒本體（略微隨風拉伸）
          vec2 dGrain = vec2(d.x * 0.68, d.y * 1.22);
          float dist = length(dGrain);
          float sz = mix(0.052, 0.098, fract(r1 * 17.3));
          float grain = smoothstep(sz, sz * 0.16, dist) * (0.35 + 0.65 * wave);

          // 閃光峰值時綻放細緻微距銀白星芒（半徑縮為原本三分之一，更精緻如細沙微閃）
          float starH = exp(-abs(d.y) * 78.0) * exp(-abs(d.x) * 19.5);
          float starV = exp(-abs(d.x) * 78.0) * exp(-abs(d.y) * 19.5);
          float coreGlow = exp(-dot(d, d) * 430.0);
          float sparkle = (starH + starV + coreGlow * 1.35) * flash;

          return vec2(grain, sparkle);
        }

        // 俐落風切絲帶：纖細清晰核心＋柔和氣流尾韻
        float windRibbon(vec2 uv, float baseY, float freq, float phaseMul, float amp, float coreW, float haloW, float flowPhase, float turb) {
          // 微微向右上吹拂的動態斜度
          float tilt = (uv.x - 0.5) * 0.16;
          float wave = sin(uv.x * freq - flowPhase * phaseMul) * amp
                     + cos(uv.x * (freq * 0.52) - flowPhase * (phaseMul * 0.68) + 1.3) * (amp * 0.45)
                     + (turb - 0.5) * 0.055;
          float dy = uv.y - (baseY + tilt + wave);
          // 沿 X 軸自然明暗斷續，像一陣陣吹過的風線而非死板長條
          float gustEnvelope = 0.42 + 0.58 * sin(uv.x * 2.6 - flowPhase * (phaseMul * 0.55) + baseY * 14.0);
          float core = exp(-pow(dy / coreW, 2.0));
          float halo = exp(-pow(dy / haloW, 2.0)) * 0.34;
          return (core * 0.92 + halo) * (0.45 + 0.85 * turb) * clamp(gustEnvelope, 0.18, 1.0);
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          // 重力光環中心：柔和懸浮於 CD 後上方，隨「重量」微微下沉與呼吸托起
          float weightSink = sin(uHaloPhase * 0.65) * 0.020 - uPulse * 0.024;
          vec2 haloCenter = vec2(
            0.50 + sin(uHaloPhase * 0.32) * 0.032,
            (uAspect < 1.0 ? 0.74 : 0.72) + weightSink
          );
          vec2 hp = (vUv - haloCenter) * asp;
          float r = length(hp);

          // 2) 重力微彎力場：光環與迴響波輕微壓彎周圍的風線與流沙
          float echoRadius = 0.14 + uWavePos * (uAspect < 1.0 ? 0.54 : 0.82);
          float echoRing = exp(-pow((r - echoRadius) / (0.022 + 0.020 * uWavePos), 2.0)) * uWaveEnergy;
          float gravLens = exp(-r * r * 5.8) * (0.028 + 0.035 * uPulse) + echoRing * 0.032;
          vec2 warpedUv = vUv - (hp / max(r, 0.08)) * gravLens;

          // 3) 各向異性水平拉絲風場（橫向拉長、縱向收細，呈現俐落風吹絲縷質感！）
          vec2 wp = (warpedUv - vec2(0.5, 0.68)) * asp;
          vec2 windUv = vec2(wp.x * 1.15 - uFlowPhase * 1.35, wp.y * 5.4 + sin(wp.x * 2.2 - uFlowPhase * 0.7) * 0.35);
          float q1 = silkFbm(windUv);
          float q2 = silkFbm(windUv * 1.55 + vec2(q1 * 1.45 - uFlowPhase * 0.45, 0.6));

          // 5 道俐落錯落的藍白風浪線條（主風線纖細銳利 + 柔霧氣流陪襯）
          float beatAmp = 0.028 * uPulse + 0.024 * uWaveEnergy;
          float wSoft = mix(1.0, 2.2, uFrameless);
          float r1 = windRibbon(warpedUv, 0.64, 4.6, 1.35, 0.036 + beatAmp, 0.0085 * wSoft, 0.042 * wSoft, uFlowPhase, q2);
          float r2 = windRibbon(warpedUv, 0.71, 3.8, 1.12, 0.044 + beatAmp, 0.0110 * wSoft, 0.052 * wSoft, uFlowPhase + 1.2, q1);
          float r3 = windRibbon(warpedUv, 0.77, 5.4, 1.52, 0.032 + beatAmp, 0.0075 * wSoft, 0.036 * wSoft, uFlowPhase + 2.5, q2);
          float r4 = windRibbon(warpedUv, 0.83, 3.2, 0.96, 0.040 + beatAmp, 0.0100 * wSoft, 0.048 * wSoft, uFlowPhase + 3.8, q1);
          float r5 = windRibbon(warpedUv, 0.89, 4.8, 1.28, 0.028 + beatAmp, 0.0080 * wSoft, 0.038 * wSoft, uFlowPhase + 5.1, q2);

          float ribbonSharp = clamp(
            (r1 * 0.88 + r2 * 0.95 + r3 * 0.82 + r4 * 0.78 + r5 * 0.70) * (0.58 + 0.48 * uTide + 0.38 * uPulse),
            0.0, 1.35
          );
          // 細緻風絲微紋（讓風帶之間有空氣流動的微弱斜向氣絲）
          float airStreaks = smoothstep(0.56, 0.88, q2) * 0.24 * (0.45 + 0.55 * uWind + 0.35 * uPulse);
          float silkField = clamp(ribbonSharp + airStreaks, 0.0, 1.45);

          // 4) 俐落銀藍重力光環與同心迴響波（纖細光環＋柔暈，不搶走風線清晰度）
          float haloR = (uAspect < 1.0 ? 0.20 : 0.25) + 0.032 * uPulse + 0.04 * uFrameless;
          float ringCore = exp(-pow((r - haloR) / mix(0.012, 0.085, uFrameless), 2.0)) * (0.42 + 0.38 * uGravity + 0.36 * uPulse);
          float ringSoft = exp(-pow((r - haloR) / mix(0.042, 0.140, uFrameless), 2.0)) * (0.18 + 0.20 * uGravity);
          float haloRing = ringCore + ringSoft;
          float innerGlow = exp(-r * r / (0.055 + 0.08 * uFrameless)) * (0.14 + 0.24 * uFrameless + 0.18 * uPulse);
          float echoVis = echoRing * (0.58 + 0.42 * uGravity);

          // 5) 三層大量飄散的純銀色微光流沙（帶一閃一閃星芒閃光！）
          vec2 sandNear = sandLayer(wp, 17.0, 4.2, 0.54, uFlowPhase, uTime);
          vec2 sandMid  = sandLayer(wp + vec2(0.37, 0.19), 26.0, 3.1, 0.50, uFlowPhase, uTime * 1.15);
          vec2 sandFar  = sandLayer(wp + vec2(0.71, 0.43), 38.0, 2.2, 0.54, uFlowPhase, uTime * 0.85);

          float sandGrain = clamp(sandNear.x * 0.95 + sandMid.x * 0.78 + sandFar.x * 0.60, 0.0, 1.35);
          float sandFlash = clamp(sandNear.y * 1.15 + sandMid.y * 0.92 + sandFar.y * 0.68, 0.0, 1.60);

          float sandEnv = 0.52 + 0.48 * clamp(silkField, 0.0, 1.0);
          float grainVis = sandGrain * sandEnv * (0.37 + 0.32 * uSpark + 0.20 * uPulse + 0.22 * uFrameless);
          float flashVis = sandFlash * (0.37 + 0.72 * uSpark + 0.34 * uPulse + 0.26 * uFrameless);

          // 6) 色彩合成：極淡冷霧藍底襯托「純白俐落風帶」＋「B 藍重力光環」＋「一閃一閃純銀流沙」
          vec3 mistBg      = vec3(0.91, 0.94, 0.98); // 冷藍薄霧襯托白色風帶
          vec3 haloBlue    = vec3(0.35, 0.52, 0.82); // B 藍重力光環與迴響波
          vec3 pureWhite   = vec3(1.00, 1.00, 1.00); // 純白風帶
          vec3 silverMetal = vec3(0.56, 0.58, 0.62); // 純銀色流沙金屬本體（零藍偏）
          vec3 silverGlint = vec3(1.00, 1.00, 1.00); // 一閃一閃亮銀白星芒

          // 先鋪極淡薄霧＋B 藍重力光環
          vec3 col = mistBg;
          float a = 0.36;

          float haloMix = clamp(haloRing * 0.36 + innerGlow * 0.16 + echoVis * 0.34, 0.0, 0.52);
          col = mix(col, haloBlue, haloMix);
          a = clamp(a + haloMix * 0.35, 0.0, 0.62);

          // 疊上純白俐落風帶（白色絲帶在淡藍霧與光環上自然透亮發光！）
          float whiteWind = clamp(silkField * 0.78, 0.0, 0.94);
          col = mix(col, pureWhite, whiteWind);
          a = clamp(a + whiteWind * 0.28, 0.0, 0.76);

          // 偶發珍珠母貝虹彩折光（約每 14 秒在重力迴響波與風切絲帶上短暫流過七彩再恢復純白冷藍）
          float rbGate = smoothstep(0.70, 0.94, sin(uTime * 0.44 + 0.8));
          vec3 pearlRainbow = 0.64 + 0.36 * cos(vUv.x * 5.6 + r * 6.5 - uFlowPhase * 1.4 + vec3(0.0, 2.094, 4.188));
          float rbMask = clamp((r2 * 0.65 + r3 * 0.55 + echoVis * 0.85 + haloRing * 0.35) * rbGate, 0.0, 0.72);
          vec3 pearlEdge = mix(vec3(0.85, 0.91, 0.97), pearlRainbow, 0.47);
          col = mix(col, pearlEdge, rbMask * 0.58);
          a = clamp(a + rbMask * 0.20, 0.0, 0.84);

          // 疊上純銀色流沙金屬顆粒（清楚的銀灰微粒質感）
          float gMix = clamp(grainVis * 0.72, 0.0, 0.78);
          col = mix(col, silverMetal, gMix);
          a = clamp(a + gMix * 0.32, 0.0, 0.86);

          // 最後疊上一閃一閃的亮銀白星芒高光（真正發光閃爍！）
          float fMix = clamp(flashVis * 0.92, 0.0, 0.98);
          col = mix(col, silverGlint, fMix);
          a = clamp(a + fMix * 0.38, 0.0, 0.95);

          gl_FragColor = vec4(col, a * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildWeightWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-weight-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      flowPhase: 0,
      haloPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡冷白微光基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueWeight = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.frameless > 0.6 ? '#f5f9ff' : '#f4f7fc');
    g.addColorStop(0.55, '#f7f9fc');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueWeightScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 快攻（~55ms）慢收（~320ms）音訊包絡：平時溫柔流動，72 BPM 節奏落下時沉穩彈性呼應
    const atk = 1 - Math.exp(-dt / 0.055);
    const rel = 1 - Math.exp(-dt / 0.32);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：3:23「我是一陣風 不停下就不會散」風勢拖尾加速；5:52「一幅畫 沒了框 多閃亮」無框珍珠母貝彩虹全面浮現！
    const windRush = smooth((s.time - 203.0) / 3.0) * (1 - smooth((s.time - 270.0) / 4.0));
    const framelessGlow = smooth((s.time - 352.0) / 3.5);

    // 單調遞增累積相位：藍白風浪與銀藍流沙永遠平順順風吹拂、絕不跳格或倒退
    const motionScale = s.reduced ? 0.32 : 1.0;
    r.flowPhase += dt * (0.62 + 0.65 * s.wind + 0.85 * windRush + 0.68 * r.smoothPulse + 0.32 * r.smoothWave) * motionScale;
    r.haloPhase += dt * (0.68 + 0.42 * r.smoothPulse + 0.55 * framelessGlow) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.32 : s.time;
    wu.uFlowPhase.value = r.flowPhase;
    wu.uHaloPhase.value = r.haloPhase;
    wu.uGravity.value = s.gravity * (1 - 0.35 * framelessGlow);
    wu.uTide.value = s.tide;
    wu.uWind.value = clamp(s.wind + 0.45 * windRush);
    wu.uFrameless.value = clamp(Math.max(s.frameless, framelessGlow));
    wu.uPulse.value = r.smoothPulse;
    wu.uSpark.value = r.smoothSpark;
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();

// Measured from audio/07.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_HERO_AUDIO = {
  low:
    '00000000000000000iF83932t8iHB87510201WI35935tA9Bi89qAxA92A24q4vCB97600303tB64Bg3s8ARO8HaBjB87B4dIAlB' +
    'B87510103jF62A53u89DU3IUApA85C4GZ4qBCB9210203r86285YcB8mC997CfA110010011010101000100001101315153CZ96' +
    '783lDJYAB89301104s876A5cZ9AjE478MUA9AFC9742100010111001100200342A9EARNB8A53nBQTCD8740200GZ849AamDA7s' +
    'B9y9sFB9A54y8lF998641211KS85965hD8AgABBDvBA39377Fv8WI829BAtAdF79898s8aHHWEODyGEHIEKHjtBkFIABJcrDsECF' +
    '7JRkDrCEAC8CmEFGIDGJWfCsBGBBJXjEtFDHBJUfLsDD7CBEiGoCFFIFdmDpEKAEKfiEtECFDISZKqED78AFgHGGDMKCDfIpFIFC' +
    'FDdEt8AlAPQEEKJGEOFLfOGAHGLPnXAoHLGLIpRAsKB98BoRJeBDECBbQCw9FHNQiOClLMDGKoLLYKF8BEeSFBDA6BQqIJgFBBHK' +
    'pHHbKLFGQqFGdKC8GaxJVRFEF89_NOHAGKLmNERRAqAGHHMeQMiHKKIGHFCEBLAuBA3954v6vB985210202jH35r9388fH621uAx' +
    '994A25o4wCCB52212q3fC734o3l5s878JV4n335716o3u66341012053n615SFh6FaA55LJaB9563CY3oAB8920234606414344C' +
    'cm9644BkA4764292BDu878WASP8gA88e2fd99BA89BHd92984894D9q66AQ2bNTHcCMR5fU999A994LV842968839Bj77X8Sg8SI' +
    'UHIRBaG5557957lIA7497ADfEHW96997iCMH7AA79jkChhGDA9_98FFSOyBIOVSIi8_A89OTX84_F7NXYF_Bt8fFWJIlQbXOVURH' +
    'nH_A47chF8TaNIGcrDNPJIs7VbF4BrFB46AVSOpF76jiI6RXBHTRIjVRkFu8glB8Ek87633gILXDxEFrHEOYB7yA7BFFHJnLbu86' +
    'WN89CDFtKVQQPJoqD8WT5855Cz9ZLIb5nxA9Fi56976mFQWCGSku9BeO47EeSKJMNSYMhvDDpF73222_FfBKTVXK-KKkOAFsg9DG' +
    'NKIQJMLGHC7666679EDGB400000000000000000390G2M5JBAU7j6n366tAvCgHHXEpDqBCAAkHCEEGILTrFWOJDGKPtFQRFFBIS' +
    'rHRRCADADqFEHGMIHYtBcLGCDKYvGhJD89Fcv9kEE9BCE_FcKCHKOesAfHMDCMdvGlKDHCBjpDuKN7AIB_CvCCMLPIwHpFJAHYg9' +
    'C-BBDDC9j68CF9C8DkFtDBNKLckArHJCDMZfCxFFJGHYlDsGHGEIEgDFFEKKNWcFmKNKHPSdIvJMKDIMcHtCtEZPOYGiDkJHGbXI' +
    'oGOHGLdSHmIICCKePDcABDDHoJTWGFJJKgKHFxGNSrME9AG5554645695459rSGADLJEJuMRd8CBGQuNRcFMLGPyDTW9yBLHvMaU' +
    'JNEEI_FQcDCFHb-HeOG9BGg-JiHSbM_N_BWT7_JDX-LqOAIAIg_LnJKIMCk_JvIWOOFJ_CEfuLP-HHK_KKGFPtGqzDCIBCrUO-KL' +
    'KuNRRA54332221111110000000000000000000000000000000000000000000000000000000000',
  spark:
    '00000000000000000x000770A0b0001W00020L50O000I0007F0T0R00054030l0008F00100P030000J005h0004P004H0202S0' +
    '02E200020O016001J004E00K0L000F0000W000H000101f060003j000P0007G0_0p00h0100860800D20G0052003R0P0200500' +
    '6D0807D010S000505d0Q000D640HE0M0542y000o0Bv004010710100O080O04N060303D000J0B0J0002S00070CH0R000G0008' +
    'O0N0K04v0r004S000V07V0040_010J0Y0050E00BD09U000i0B00F0_0000000EC000H04007000_A0N00040OIA0I0B00b00019' +
    '00B060A100099J2G000A0ZJ0640701B040C040A04709000110B0J006A1RA000e0000B0S000403C0D002000X0Z0000BY0n060' +
    '0A7040z00000005BM0000060A0000900C603007001G0030150BL00G60000E0001430A802007303K003002030021000W0i000' +
    '0740D008005A07A02102500708000002F0503K00100M03040900c1200074004000080020a0005800020L000BG07090D80M0W' +
    '000530B0d00036000A0L0G0020Q060I03Q0U00170080j0007200360O0B0500Y00A50F00P003E0060a000C0004M504H013060' +
    '06I0007z0pn00010_000i0G00C0J0M060I503090250M0_0S0X00i00e0060Q06K090B000400U010730yG00000_02400L00T0_' +
    '0rL00k0J000070G41i000J00B0_0jC0006000V000N1050h021g9000Q000N00002009P0H00C000t5000f925U000003E080000' +
    '0060a000Ce005B500600H000004U000B60000001m0G035004_000Y50325270J200Ca0008000900A04001H30Q0000215700O0' +
    '00K900001003P0J0I0303-0A001006K0009000P407C00005Z000B000D_000xU00gH000C200KM001050050TD05000_0000_08' +
    '0A3006004008000000640000000000000000000220A0G08034707E0M000E0CE00GOa0A065AG0o000900DP0N021103300900E' +
    '04509A0F0I0JQ010H0Ao00J0A00a0C0900090H009700310W006003Fo1000N003000H000G004C7004000O0H5000GKP0c0000u' +
    '080WX00E0F50L000D803C00080QR0700k0O0000S00040H03B00088L0609000WS0830404D000N05040B06001390JC0M00590_' +
    '0H0LD0C0803E20040E00E0340206ASA003Hf0X0C00g20k0XOm0C0002N057B5000F0030630F0A0077006F0100D00800606600' +
    '9H0000E00U0100D4030C0687000C000800o00O000040001E0008030E0000C00D00D930020F705D50OO0000I00DD0I00A00A2' +
    '0_000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 07.lrc 歌詞）：時間、段落名、流光速度強度、反咬斜切力道、咆哮震波強度
  const cues = [
    [0,      'leash',  0.48, 0.20, 0.25], // 前奏／啃骨頭、項圈束縛（平順破曉流光蓄勢）
    [47.0,   'bite1',  0.88, 0.85, 0.80], // 副歌一：握個手／甩個頭／反咬一口
    [68.0,   'groove', 0.62, 0.36, 0.40], // 間奏與主歌二：叫好叫滿、放風
    [159.1,  'bite2',  0.92, 0.90, 0.86], // 副歌二：反咬一口 動口別動手
    [176.9,  'hero',   1.00, 1.00, 1.00], // 終段爆發：別再讓人牽著走／Hey Yo 吼一吼／當條狗英雄
    [206.0,  'outro',  0.52, 0.28, 0.30], // 尾奏收束：破曉流光柔緩拉長
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 1.8);

    const lowRaw = sampleTrack(HUE_HERO_AUDIO.low, time, 0.06);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_HERO_AUDIO.spark, time, 0.03);
    const spark = Math.pow(sparkRaw, 1.15);

    // 138 BPM 爽快重拍衝擊偵測（短窗高靈敏度）
    const recentLow = (
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.24), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.48), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.72), 0.06)
    ) / 3;
    const pulse = clamp(low * 0.84 + 1.55 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，推出短促俐落的咆哮音浪震波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 8); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 0.92) continue;
      const rise = sampleTrack(HUE_HERO_AUDIO.low, at, 0.06) - sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, at - 0.20), 0.06);
      const vis = smooth(age / 0.09) * (1 - smooth((age - 0.22) / 0.65));
      const w = clamp((rise - 0.024) * 7.6) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 0.88);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      rush: lerp(prev[2], cur[2], blend),
      bite: lerp(prev[3], cur[3], blend),
      roar: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? 0.30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（方案 C：破曉變形寬銀幕疾馳流光 × 反咬斜切光痕 × 短促咆哮震波）
  // ---------------------------------------------------------------------------
  function buildHeroWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uStreakPhase: { value: 0 },
        uSlashPhase: { value: 0 },
        uRush: { value: 0.5 },
        uBite: { value: 0.3 },
        uRoar: { value: 0.3 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uStreakPhase;
        uniform float uSlashPhase;
        uniform float uRush;
        uniform float uBite;
        uniform float uRoar;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        // 單道電影寬銀幕水平流光（平時俐落平順，遇 138 BPM 重拍與音波時產生電吉他弦般的震動與色散爆發！）
        float anamorphicStreak(vec2 uv, float yPos, float speedMul, float phaseOff, float thick, float pulse, float waveE, float spark, float phase, float t, float vibSeed) {
          // 音樂驅動的橫向音波弦震（平時幾乎平直，重拍與高頻瞬態時上下高頻彈震！）
          float centerEnv = exp(-pow((uv.x - 0.5) * 1.35, 2.0));
          float bassVib = sin(uv.x * (16.0 + vibSeed * 5.0) - phase * 4.8 + vibSeed) * (0.009 * pulse + 0.015 * waveE) * centerEnv;
          float hiVib = sin(uv.x * (36.0 + vibSeed * 8.0) + t * 32.0 + vibSeed * 3.1) * (0.0045 * spark + 0.003 * pulse);
          float dy = (uv.y - yPos) - (bassVib + hiVib);

          // 疾馳光頭從左向右飛掠並拖出細長流光，重拍時拖尾拉長、光束加粗震亮
          float headX = fract(phase * speedMul + phaseOff) * 1.9 - 0.45;
          float dx = uv.x - headX;
          float tailLen = 0.28 + 0.26 * pulse + 0.18 * waveE;
          float envX = dx < 0.0
            ? exp(dx / tailLen)
            : exp(-dx * dx * 24.0);
          // 重拍時整條水平流光同步閃出一道全寬弦震基準光（讓每次鼓點都看得見整條線震動！）
          float beatSpan = (0.28 * pulse + 0.42 * waveE) * exp(-pow((uv.x - 0.5) * 1.15, 2.0));
          float xVis = clamp(envX + beatSpan, 0.0, 1.35);

          float dynThick = thick * (1.0 + 0.65 * pulse + 0.45 * waveE);
          float core = exp(-pow(dy / dynThick, 2.0));
          float halo = exp(-pow(dy / (dynThick * 4.4), 2.0)) * (0.34 + 0.22 * pulse);
          return (core + halo) * xVis;
        }

        // 俐落斜切光痕（反咬瞬間的動感斜切刀光：核心銳利＋漸層尾跡）
        float kineticSlash(vec2 p, vec2 origin, float angle, float progress, float width) {
          vec2 d = p - origin;
          float c = cos(angle), s = sin(angle);
          vec2 r = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
          float sweep = mix(-0.85, 0.85, progress);
          float along = r.x - sweep;
          float seg = smoothstep(0.42, -0.02, abs(along)) * smoothstep(0.0, 0.14, progress) * smoothstep(1.0, 0.22, progress);
          float taper = width * (0.45 + 0.85 * smoothstep(0.45, 0.0, abs(along)));
          float blade = exp(-pow(r.y / max(taper, 0.002), 2.0));
          float glow = exp(-pow(r.y / max(taper * 4.5, 0.008), 2.0)) * 0.30;
          return (blade + glow) * seg;
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.72)) * asp;

          // 2) 6 道 RGB 三原色水平震動流光（R 紅／G 綠／B 藍三通道錯落疾馳，遇 138 BPM 重拍同步弦震與色散爆發！）
          float splitY = 0.005 + 0.012 * uPulse + 0.009 * uWaveEnergy;
          float stR = 0.0;
          float stG = 0.0;
          float stB = 0.0;

          // R 紅通道流光
          stR += anamorphicStreak(vUv, 0.65, 0.44, 0.10, 0.0055, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 1.1) * 1.00;
          stR += anamorphicStreak(vUv, 0.80, 0.56, 0.58, 0.0064, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 3.7) * 1.08;
          // G 綠通道流光
          stG += anamorphicStreak(vUv, 0.70, 0.62, 0.34, 0.0060, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 2.3) * 1.00;
          stG += anamorphicStreak(vUv, 0.85, 0.42, 0.82, 0.0054, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 5.1) * 0.94;
          // B 藍通道流光
          stB += anamorphicStreak(vUv, 0.75, 0.50, 0.22, 0.0066, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 4.3) * 1.05;
          stB += anamorphicStreak(vUv, 0.90, 0.66, 0.69, 0.0048, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 6.8) * 0.88;

          // 重拍瞬間的 RGB 水平寬銀幕爆閃光帶（三原色微錯位震開）
          float flareDy = (vUv.y - 0.75) - sin(vUv.x * 22.0 - uStreakPhase * 6.0) * 0.010 * uWaveEnergy;
          float burstGain = uWaveEnergy * (0.50 + 0.45 * uRoar);
          stR += exp(-pow((flareDy - splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;
          stG += exp(-pow(flareDy / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.85;
          stB += exp(-pow((flareDy + splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;

          float streakGain = 0.46 + 0.36 * uRush + 0.58 * uPulse + 0.28 * uWaveEnergy;
          stR = clamp(stR * streakGain, 0.0, 1.40);
          stG = clamp(stG * streakGain, 0.0, 1.35);
          stB = clamp(stB * streakGain, 0.0, 1.40);

          // 3) 偶爾出現的一條彩虹震動流光（保留！約每 10~12 秒柔和掠過一次，同樣隨音樂弦震）
          float rbGate = smoothstep(0.72, 0.94, sin(uTime * 0.52 + 0.6));
          float rbY = 0.76 + sin(uTime * 0.25) * 0.06;
          float rbStreak = anamorphicStreak(vUv, rbY, 0.46, 0.35, 0.0068, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 8.8) * rbGate * (0.75 + 0.45 * uPulse);
          float rbPhase = vUv.x * 5.2 - uStreakPhase * 1.4 + uTime * 0.6;
          vec3 rainbowCol = 0.62 + 0.38 * cos(rbPhase + vec3(0.0, 2.094, 4.188));
          rainbowCol = mix(rainbowCol, vec3(1.0, 0.99, 1.0), 0.22);

          // 4) 反咬斜切光痕（3 道 RGB 交錯斜切，隨高頻瞬態與副歌爆發俐落劃過）
          float p1 = fract(uSlashPhase * 0.46 + 0.10);
          float p2 = fract(uSlashPhase * 0.38 + 0.55);
          float p3 = fract(uSlashPhase * 0.52 + 0.82);

          float sl1 = kineticSlash(p, vec2(-0.18, 0.04),  0.46, p1, 0.008 + 0.006 * uPulse);
          float sl2 = kineticSlash(p, vec2( 0.22, 0.08), -0.42, p2, 0.007 + 0.006 * uSpark);
          float sl3 = kineticSlash(p, vec2( 0.02, 0.02),  0.28, p3, 0.007 + 0.005 * uPulse);

          float slashGate = 0.20 + 0.72 * uBite + 0.52 * uSpark + 0.30 * uPulse;
          float slashR = clamp(sl1 * 0.95 * slashGate, 0.0, 1.25);
          float slashG = clamp(sl3 * 0.90 * slashGate, 0.0, 1.20);
          float slashB = clamp(sl2 * 0.95 * slashGate, 0.0, 1.25);

          // 5) 清透高明度 RGB 三原色調色（整體淡化 50%，保留偶發彩虹流光）
          vec3 rgbRed   = vec3(0.92, 0.36, 0.44); // R 紅
          vec3 rgbGreen = vec3(0.28, 0.72, 0.53); // G 綠
          vec3 rgbBlue  = vec3(0.32, 0.52, 0.90); // B 藍

          float wR = (stR * 0.21 + slashR * 0.18);
          float wG = (stG * 0.19 + slashG * 0.16);
          float wB = (stB * 0.21 + slashB * 0.18);
          float wRain = clamp(rbStreak * 0.34, 0.0, 0.38);

          float totalW = max(wR + wG + wB + wRain, 1e-4);
          vec3 col = (rgbRed * wR + rgbGreen * wG + rgbBlue * wB + rainbowCol * wRain) / totalW;
          float sharedCore = min(stR, min(stG, stB));
          float lensWhite = smoothstep(0.24, 1.18, sharedCore) * (0.44 + 0.32 * uWaveEnergy);
          col = mix(col, vec3(0.97, 0.98, 1.0), lensWhite);

          float alpha = clamp(wR + wG + wB + wRain, 0.0, 0.32);
          gl_FragColor = vec4(col, alpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildHeroWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-hero-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      streakPhase: 0,
      slashPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡破曉暖白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueHero = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.48;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.bite > 0.65 ? '#fff8f4' : '#fbf9f8');
    g.addColorStop(0.55, '#faf8f7');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueHeroScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 138 BPM 爽快搖滾包絡（38ms 快攻／220ms 俐落回彈）
    const atk = 1 - Math.exp(-dt / 0.038);
    const rel = 1 - Math.exp(-dt / 0.22);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：0:47 & 2:39「反咬一口」銳利閃光衝擊；2:57「當條狗英雄」終段滿屏彩虹流光高速奔馳！
    const biteFlash = Math.max(
      Math.exp(-Math.pow((s.time - 47.2) / 1.4, 2)),
      Math.exp(-Math.pow((s.time - 159.3) / 1.4, 2))
    );
    const heroClimax = smooth((s.time - 176.5) / 2.2) * (1 - smooth((s.time - 205.5) / 3.5));

    // 單調遞增累積相位：流光與斜切永遠順向高速推進、終段高潮再提速！
    const motionScale = s.reduced ? 0.30 : 1.0;
    r.streakPhase += dt * (0.58 + 0.55 * s.rush + 0.85 * r.smoothPulse + 0.72 * heroClimax) * motionScale;
    r.slashPhase += dt * (0.52 + 0.65 * s.bite + 1.05 * r.smoothSpark + 0.45 * r.smoothPulse + 0.85 * biteFlash + 0.60 * heroClimax) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uStreakPhase.value = r.streakPhase;
    wu.uSlashPhase.value = r.slashPhase;
    wu.uRush.value = clamp(s.rush + 0.35 * heroClimax);
    wu.uBite.value = clamp(s.bite + 0.65 * biteFlash);
    wu.uRoar.value = clamp(s.roar + 0.48 * heroClimax);
    wu.uPulse.value = clamp(r.smoothPulse + 0.55 * biteFlash);
    wu.uSpark.value = clamp(r.smoothSpark + 0.65 * biteFlash + 0.28 * heroClimax);
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();

// Measured from audio/08.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_PLAYDEAD_AUDIO = {
  low:
    '00000000000000_GGHvHGWYGHzGCA_HBLcHPmFFFq9DQjGDoIBA_A8Bt97jJA6-CF9_PDRXEHkEA7v67PY65wC66_86Ie65gRBIz' +
    'SKKdC9gK76_867x65VZG5maAbBAbROLIhMGDzDCIgB8nJ99_CUIgPHVN7PyEEGwGFVPDA_IDAuEDWVD8wHE8_E9LnNGjK98_D9Dc' +
    '88eNB9weC57FjNNlbEHADl9BPYRFgDiEnFmHVOOYHgFnHkCfF313445244334433344446343424553343336843535544353455' +
    '4323445443533585633465333533645222433334333554344352332335235cMLDD8YWLDFw8GJhEEaM87wA88r97NX6HhLE9_H' +
    'GHn9HgMDF-89Bq88SWA5pCDJxGAMb97gHEA-FFJeH8mI89xC9Bj6DdMD9-FCIf7MfNCCyBBDxCFHg8DmHMDu9CJV52kG22_626p5' +
    '5RV21x873u41LX86pB21z51Ff31cK21z819m92ZL41z793y43WP27w921_78KZ51oD82x61Fh82qB22_55Eh45fI21_615s40000' +
    '0000Lr4GjE6Dw6CDo5FhG9Dz7EDt6FUQ8Hv6CFv5EQT6EoCBGx5GJh9GhFAF_CCJY9GbL7Fw9CAt7HVRCFrC9Au5DHi7InACBxBC' +
    'MZ6BhKBCy9CFl9B91000005_GJTOBFnCDEqDDIaBDZJDCyBBBmC9OTEHnEDBuEFLaDGhHBBsBEIbIBRSCCv9DCe89aJ9Eo8AAn99' +
    'LV89pEC8rH9XQEEfICGwHEEjDAfIAArEBEqBALNBCp9EGaFDRRFCmBGDsDAFcABoCHEtDCElCGYKEFtICAl6FURCBoEHHfBCMVCA' +
    'u8C9lBBPL98aC6DrBAHb7ETS98rIC7wFBEPHEsDCGnCAPYBDfVCCfSCAVVKhJCDq9ETSDHp998s67NQ75uBHItHBNYGFcIJFzEFH' +
    'kA6XQB9vE74v7EIQCAtFA8jDEJcCAdLDBzC9Bn77WOCKtFC9uHDIZBGfMHDs7EFtCKI9wbPVlZGCAWMDCzCA8vBOTKJLqCIE-ECG' +
    'XFMaLKGuGDCmAAYQNLyDLJuFCQUCBwFZJuEQLfI8lD77_GQKWDIfCADv94AmMRuGeDdIB59796778311738620000000000D_FDR' +
    'LHEjDBCYHFRUOFjKGBrGKQQHGgHA7xGCHcDBbPGJpIADbGHeMVJoIVGiF8HTDBnECBzCFPRB7jJA4_FNNR9IhJBAqDBFhDEbMCLo' +
    'GAAfGETOB9lFHDiA9LT9ApDDByCEFZHDcD98q88BZMJXMHCo8EEnBAFXCHoIC9uBFLVB6fRIEbF9Dc9CiECCl8CJcF9ZE8BoD79q' +
    'MHbI96o6FGn6CWKBMoEDFkIBFZIDUD83_BIGaCFeIACgBDJZACSEGHpFCEdI8aMCFeGD8kHGQSEJmKBImEEaNFEnHDEs9ABc7AWJ' +
    '87dDBJgA9QQADnDEAqG8SVFDiIFIrFGOSHBpF96nBCFj77NQACnADDjCFVMBBeDDJmEDEeBGcKEAsBAHcBGQICJlI96iAENMADiE' +
    'EGeCAVPDEuA99a8DOSB6TF5CrCDAcAGbLBAjJB9mCFSHECpFDHZEBMYC9gZEDcTDOKIHpJCBkBEKfDGdMCGxFHKZEJlMCErGDEpE' +
    'CUTBNtFEHlIFIfGHZICD_GCAXDHiJBCkD9KfDCVOEHyECFiBDUSDCuXPHuHiEDYXL9kDlFDHdCCBA_hJGmHUQRSJCBB9B9861110' +
    '101011062221011101001111000101110010000010001000000000000000000000000000000000000000000113EdLEUXDRPB' +
    'B86eNOSJBDrEYSEWAQJQSBeD9iAQMLKCaIBAxHEDaJMFbDClFULJSFUIaUCaD9W86OXA8nCXUAWCMFKOBXD7kDRJJKDbJCCzEIKk' +
    'EGZaEWE89CpBBKRCBEDDCDRYFNGGgHaGhICEcHNTFECxBaCWDEPWCAmGGBsERLPLEoHeBdDCNOLOEFHE_9ABvDBNOUGbFGBmFVHP' +
    'EDlDeCZFFNgFIcMcIeHJQYLTLABC-CDGbMFQXGFoHDEFF400000000000',
  spark:
    '00000000000000t7000000002000040010403070601RS000010000002110U000002004050hE0000000001020000200080135' +
    '015p000020000000000G000H04000011bK0000300220020001000080080016p0000000000000L00040P00020026TR0003010' +
    '00000000Q05000030000g0000060A0P0N0L0470I0Q070F2000GR0020m000400M400a00CL0130400A001004D500000S00R600' +
    'i70060000260200L020A00J900k005N0440010520000A8060500S000B0B0000B3400A00000h00C030DI00S800S0023005403' +
    '4000V000020l000d008P0010010211060S014B000Y00a300f00801025040002N003500b005A006000E0011000040A0000S00' +
    '08000D0D000N0050B00080130008000B06A0101040520B000D0H02000A022001D5901050004I000R40000080009002400520' +
    '07000002Q000H100800b000D09001000BBO01060E4020807090D1020009080CB00GU0R030E2000002I40AL0C00235F080D01' +
    '1055007090A0704G0A0O009c05I007T0d0e000g2P000064B000h00R0_001t0B0y00LE00J0B_002C0W00Z000_0080040_0930' +
    '0003CS0P4M000Th00w0280x08000g00G7084j0A072304G0HP000O0B0-0001013CMj00H06O6B000_0I0p028IL0L00D806C0A0' +
    '8hH006T404000b0R00020A02A0INN00000075e05025O00H0B09000C0m00000000Q006400KC00b30LD0071001103090Y00111' +
    '00S00Z100W00700000404000X00B020IA00a000O0020J09011040D9000A00R00D90000504070A000010D300050B70000E0X0' +
    '0C010F0B0100D080A0A0C0906G0I050CF000R000D0N0610O06F003070001609166900060006030S30000100000000065O00D' +
    'D00400800DD000L0D10B09000A040C001B00I08500630L060L0400009G1000F05040C00D8A0H8602403008M09000Z00A0520' +
    '00301J015080E000G0503RJ0000Z007C200250PK00Q00C29003I07a09050E0R00k640b00030I0GB0CB0La02000C610290G0L' +
    '03I00540200094070334080000C67000k08R004W0C0N070e064040628600_0C20o000g000U00g0X0F0i000470z00C000_0F0' +
    '7010l0J0D00900J03X8200eS03e06G8i0f000_0B0X01Dc0F0A000S007_0k0M020_0j000060_000740N0J000_0S0Q060E6040' +
    '45J0EB0G006S01Ja039000T00E1050000Q709N000110AKK0E083N00Fa40i02DA0_0H100040058F030C013080C000J000600P' +
    'F090003B000D00702000031430400P00A300C0R00804600E0028000140820700560040500490001933J090780B0800F000C0' +
    '0T000O00131260360090G00W0007006F00F0011140U3000A0A000E00434009004301504007070B060K060HA0P0Ew0070V0BG' +
    '0Z0T0600Y000_0C0901n000u020b0_002050L0a03B060Q001j0T0D0T4080A0G03B0080I00608690KD0800051D0Kh00400903' +
    'Z0006PM000ABS0Q00H0_0i0400C400_000b00JY00X000p00009S0000_000g00Z000_060f0A0K0020r00B00ER0Q090FDN09A0' +
    '53i0K00GV0l0060IE00S0fO06L0J0I_00390Ah0P005b0000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 08.lrc 歌詞）：時間、段落名、心電起搏度、薄荷幽霧濃度、幽影重疊度
  const cues = [
    [0,      'queue',   0.22, 0.36, 0.15], // 前奏／隊伍盡頭、沒有出口（近乎裝死平線＋淡淡薄荷霧）
    [89.5,   'vanish1', 0.78, 0.74, 0.45], // 副歌一：看不見／變不見／再一遍（隨 92 BPM 起搏又歸平）
    [135.1,  'confess', 0.38, 0.48, 0.25], // 主歌二：我想自首、拿著號碼牌走
    [179.4,  'vanish2', 0.86, 0.82, 0.62], // 副歌二：看不見／變不見／再一遍
    [223.8,  'ghost',   0.95, 0.96, 0.92], // 終段：再一遍／當一個裝死的鬼（雙層微脈＋空靈薄荷薄紗）
    [258.0,  'flat',    0.16, 0.42, 0.30], // 尾聲：裝死歸於靜謐平線
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);

    const lowRaw = sampleTrack(HUE_PLAYDEAD_AUDIO.low, time, 0.07);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.48);
    const sparkRaw = sampleTrack(HUE_PLAYDEAD_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 92 BPM 催眠重拍偵測
    const recentLow = (
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.30), 0.07) +
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.60), 0.07) +
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.90), 0.07)
    ) / 3;
    const pulse = clamp(low * 0.80 + 1.50 * Math.max(0, low - recentLow));
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      wake: lerp(prev[2], cur[2], blend),
      veil: lerp(prev[3], cur[3], blend),
      echo: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（純即時音樂音波抖動 × 極簡翡翠心電監測儀表美學）
  //    完全移除固定心電波形：100% 由即時音波驅動抖動，搭配極淡心電方格、掃描光點與餘暉擦除缺口！
  // ---------------------------------------------------------------------------
  const ECG_SAMPLES = 192;

  function createEcgTexture(THREE) {
    const data = new Uint8Array(ECG_SAMPLES * 4);
    for (let i = 0; i < ECG_SAMPLES; i++) {
      data[i * 4 + 0] = 128; // 主即時音波高度（0..255，128 = 基準平線）
      data[i * 4 + 1] = 128; // 次層微弱回音音波
      data[i * 4 + 2] = 0;
      data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, ECG_SAMPLES, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return { tex, data };
  }

  function buildPlaydeadWallMaterial(THREE, ecgTex) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uVeilPhase: { value: 0 },
        uVeil: { value: 0.4 },
        uEcho: { value: 0.2 },
        uPulse: { value: 0 },
        uFlatline: { value: 0 },
        uRevive: { value: 0 },
        uOpacity: { value: 0 },
        uEcgTex: { value: ecgTex },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uVeilPhase;
        uniform float uVeil;
        uniform float uEcho;
        uniform float uPulse;
        uniform float uFlatline;
        uniform float uRevive;
        uniform float uOpacity;
        uniform sampler2D uEcgTex;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float veilFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.02 + vec2(2.3, 1.9);
            a *= 0.50;
          }
          return v;
        }

        // 心電監測儀表的極淡毫米方格紙（大格＋細格，帶邊緣柔和羽化）
        float monitorGrid(vec2 uv, float aspect) {
          vec2 gUv = vec2((uv.x - 0.5) * aspect, uv.y) * 24.0;
          vec2 minorF = abs(fract(gUv - 0.5) - 0.5);
          vec2 majorF = abs(fract(gUv * 0.2 - 0.5) - 0.5);
          float minorLine = smoothstep(0.045, 0.008, min(minorF.x, minorF.y));
          float majorLine = smoothstep(0.022, 0.004, min(majorF.x, majorF.y));
          // 僅柔和浮現於儀表上半部中央區域
          float maskX = smoothstep(0.02, 0.16, uv.x) * smoothstep(0.98, 0.84, uv.x);
          float maskY = smoothstep(0.54, 0.68, uv.y) * smoothstep(0.98, 0.86, uv.y);
          return (minorLine * 0.28 + majorLine * 0.65) * maskX * maskY;
        }

        // 繪製連續不斷裂、固定置中的翡翠心電儀表音波線（無移動缺口、無斷線）
        float sampleMonitorTrace(vec2 uv, float baseY, float ampScale, float channel) {
          float eps = 1.0 / 192.0;
          vec4 sC = texture2D(uEcgTex, vec2(uv.x, 0.5));
          vec4 sL = texture2D(uEcgTex, vec2(max(0.0, uv.x - eps), 0.5));
          vec4 sR = texture2D(uEcgTex, vec2(min(1.0, uv.x + eps), 0.5));

          float hC = ((channel < 0.5 ? sC.r : sC.g) * 255.0 - 128.0) / 127.0 * ampScale;
          float hL = ((channel < 0.5 ? sL.r : sL.g) * 255.0 - 128.0) / 127.0 * ampScale;
          float hR = ((channel < 0.5 ? sR.r : sR.g) * 255.0 - 128.0) / 127.0 * ampScale;

          float slope = (hR - hL) / (2.0 * eps);
          float perpDist = abs(uv.y - (baseY + hC)) / sqrt(1.0 + slope * slope);

          // 完整連續不中斷的極細儀表線條（線寬收細一半，銳利精緻），左右邊緣柔和淡出
          float edgeX = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x);
          float core = exp(-pow(perpDist / 0.00095, 2.0));
          float halo = exp(-pow(perpDist / 0.0044, 2.0)) * 0.24;
          return (core + halo) * edgeX;
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.72)) * asp;
          float baseY = uAspect < 1.0 ? 0.76 : 0.73;

          // 2) 極淡心電監測方格紙＋基準水平細線（精密儀表質感）
          float grid = monitorGrid(vUv, uAspect);
          float refLine = exp(-pow((vUv.y - baseY) / 0.0006, 2.0)) * 0.12
                        * smoothstep(0.02, 0.10, vUv.x) * smoothstep(0.98, 0.90, vUv.x);

          // 3) 極淡飄浮薄荷幽霧
          vec2 vUv1 = vec2(p.x * 1.8 - uVeilPhase * 0.28, p.y * 2.4 - uVeilPhase * 0.14);
          float f1 = veilFbm(vUv1);
          float f2 = veilFbm(vUv1 * 1.45 + vec2(f1 * 1.5, -uVeilPhase * 0.18));
          float veilField = smoothstep(0.36, 0.88, f2) * exp(-pow((vUv.y - 0.76) / 0.18, 2.0))
                          * (0.24 + 0.40 * uVeil + 0.18 * uPulse);

          // 4) 連續不斷裂的固定置中極細平滑頻譜音波線（主線＋淡淡次層回音線）
          float ampScale = uAspect < 1.0 ? 0.14 : 0.16;
          float mainTrace = sampleMonitorTrace(vUv, baseY, ampScale, 0.0);
          float echoTrace = sampleMonitorTrace(vUv, baseY + 0.040, ampScale * 0.52, 1.0);
          float echoGate = smoothstep(0.18, 0.85, uEcho + uPulse * 0.28);

          float lineTotal = clamp(mainTrace * 1.08 + echoTrace * 0.21 * echoGate * (1.0 - uFlatline), 0.0, 1.35);

          // 5) 翡翠心電儀表配色＋有時柔和轉為流動彩虹光譜再變回翡翠綠！
          vec3 gridCol  = vec3(0.28, 0.72, 0.52);
          vec3 emerald  = vec3(0.05, 0.56, 0.33);
          vec3 mintGlow = vec3(0.53, 0.86, 0.72);

          float rbMix = smoothstep(0.68, 0.96, sin(uTime * 0.42 + 0.5));
          vec3 rainbowLine = 0.56 + 0.44 * cos(vUv.x * 6.2831 - uTime * 1.8 + vec3(0.0, 2.094, 4.188));
          vec3 baseLineCol = mix(emerald, mintGlow, smoothstep(0.25, 0.95, lineTotal) * 0.24);
          vec3 lineCol = mix(baseLineCol, rainbowLine, rbMix * (1.0 - uFlatline) * (0.22 + 0.31 * uPulse));
          // 裝死平線轉極細冷灰青；1:29.5 復活瞬間打出薄荷白電擊脈衝光暈！
          lineCol = mix(lineCol, vec3(0.56, 0.67, 0.66), uFlatline * 0.72);
          lineCol = mix(lineCol, vec3(0.92, 1.00, 0.97), clamp(uRevive * 0.85, 0.0, 0.9));

          float wGrid = clamp(grid * 0.068 + refLine, 0.0, 0.11);
          float wVeil = veilField * 0.10 * (1.0 - uFlatline * 0.55) + uRevive * 0.14 * exp(-pow((vUv.y - baseY) / 0.14, 2.0));
          float wLine = lineTotal * (0.64 - 0.16 * uFlatline + 0.26 * uRevive);

          float totalW = max(wGrid + wVeil + wLine, 1e-4);
          vec3 col = (gridCol * wGrid + mintGlow * wVeil + lineCol * wLine) / totalW;

          float alpha = clamp(wGrid + wVeil + wLine, 0.0, 0.62);
          gl_FragColor = vec4(col, alpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合與 60fps 純即時音樂音波示波器緩衝
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const { tex: ecgTex, data: ecgData } = createEcgTexture(THREE);
    const wallMat = buildPlaydeadWallMaterial(THREE, ecgTex);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-playdead-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      ecgTex,
      ecgData,
      liveWave: new Float32Array(ECG_SAMPLES),
      echoWave: new Float32Array(ECG_SAMPLES),
      frequencyBins: null,
      pcm: null,
      lastSoundMs: -Infinity,
      forward: new THREE.Vector3(),
      lastMs: 0,
      veilPhase: 0,
      smoothPulse: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡薄荷冷白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHuePlaydead = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.veil > 0.65 ? '#f4fbf8' : '#f7fbf9');
    g.addColorStop(0.55, '#f8fbfa');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  function hasAudioSignal(r, nowMs) {
    const audio = window.audioPlayer;
    const analyser = window.__hueAudioAnalyser;
    const volume = typeof window.__hueGetVolume === 'function' ? window.__hueGetVolume() : 1;
    if (!audio || audio.paused || audio.ended || audio.seeking || audio.readyState < 2 ||
        audio.muted || audio.volume === 0 || volume === 0 || !analyser ||
        (analyser.context && analyser.context.state !== 'running')) {
      r.lastSoundMs = -Infinity;
      return false;
    }

    const count = analyser.frequencyBinCount;
    if (!count || typeof analyser.getByteFrequencyData !== 'function') return false;
    if (!r.frequencyBins || r.frequencyBins.length !== count) r.frequencyBins = new Uint8Array(count);
    analyser.getByteFrequencyData(r.frequencyBins);

    // Time-domain samples distinguish silence from a spectrum still easing down.
    const size = analyser.fftSize;
    const floats = typeof analyser.getFloatTimeDomainData === 'function';
    const sample = floats ? analyser.getFloatTimeDomainData : analyser.getByteTimeDomainData;
    let soundPresent = false;
    if (size && typeof sample === 'function') {
      const Buffer = floats ? Float32Array : Uint8Array;
      if (!(r.pcm instanceof Buffer) || r.pcm.length !== size) r.pcm = new Buffer(size);
      sample.call(analyser, r.pcm);
      let power = 0;
      for (let i = 0; i < size; i++) {
        const value = floats ? r.pcm[i] : (r.pcm[i] - 128) / 128;
        power += value * value;
      }
      soundPresent = power > size * 0.000004;
    } else {
      soundPresent = r.frequencyBins.some(value => value > 10);
    }

    if (soundPresent) r.lastSoundMs = nowMs;
    return nowMs - r.lastSoundMs < 90;
  }

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHuePlaydeadScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.lastSoundMs = -Infinity;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    const audible = hasAudioSignal(r, nowMs);
    const motionScale = s.reduced ? 0.30 : 1.0;
    const reviveSpike = audible ? Math.exp(-Math.pow((s.time - 89.6) / 0.55, 2)) : 0;
    if (audible) {
      const atk = 1 - Math.exp(-dt / 0.024);
      const rel = 1 - Math.exp(-dt / 0.130);
      r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
      r.veilPhase += dt * (0.45 + 0.25 * s.veil + 0.28 * r.smoothPulse) * motionScale;
      const waveAtk = 1 - Math.exp(-dt / 0.075);
      const waveRel = 1 - Math.exp(-dt / 0.180);
      const echoSmooth = 1 - Math.exp(-dt / 0.240);

      // Center: bass. Toward the edges: progressively higher notes and harmonics.
      const bins = r.frequencyBins;
      const usableBins = Math.min(bins.length - 1, 36);
      for (let i = 0; i < ECG_SAMPLES; i++) {
        const u = i / (ECG_SAMPLES - 1);
        const distCenter = Math.abs(u - 0.5) * 2;
        const bin = distCenter * usableBins;
        const b0 = Math.floor(bin);
        const b1 = Math.min(bins.length - 1, b0 + 1);
        const magnitude = lerp(bins[b0], bins[b1], bin - b0) / 255;
        const envelope = Math.pow(Math.sin(u * Math.PI), 0.75);
        const peak = Math.pow(magnitude, 1.35) * (0.95 + 0.35 * r.smoothPulse + 0.16 * s.spark + 0.45 * reviveSpike);
        const target = Math.tanh(peak * Math.cos(distCenter * 18) * envelope * 1.05) * 0.90;
        const k = Math.abs(target) > Math.abs(r.liveWave[i]) ? waveAtk : waveRel;
        r.liveWave[i] += (target - r.liveWave[i]) * k;
        r.echoWave[i] += (target * 0.62 - r.echoWave[i]) * echoSmooth;
      }
    } else {
      r.smoothPulse = 0;
      r.liveWave.fill(0);
      r.echoWave.fill(0);
    }

    if (audible || r.wasAudible) {
      const d = r.ecgData;
      for (let i = 0; i < ECG_SAMPLES; i++) {
        d[i * 4 + 0] = Math.round(128 + 127 * r.liveWave[i]);
        d[i * 4 + 1] = Math.round(128 + 127 * r.echoWave[i]);
      }
      r.ecgTex.needsUpdate = true;
    }
    r.wasAudible = audible;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uVeilPhase.value = r.veilPhase;
    wu.uVeil.value = s.veil;
    wu.uEcho.value = audible ? s.echo : 0;
    wu.uPulse.value = r.smoothPulse;
    wu.uFlatline.value = audible ? 0 : 1;
    wu.uRevive.value = reviveSpike;
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();

// Measured from audio/09.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_DEVOUR_AUDIO = {
  low:
    '0000000000000000005636684201314618111347777700141361B11126578366112446499795879835413132021997557668' +
    '5401214629111255747720021462A11115899468011435687786698855A3155aMNVNLKwXaopY-ThhaVyjYbndTrbWlxWtXaob' +
    'XxgcZqYOySWVuWwUcmYZwlbUsVWybZooSwYZpVMoiSQpRUtdUppSsWXoZYyhXXtcarXZvtVsXZqZXvgaJnZPvWYroWuQcsTQvlVT' +
    'sVWpTZjoSTfbmVPOqaOQNZjVD98pO592ayHFUeOUQiJ7Q6rE6M2vpCHTcPmKbVGKIwPLIFyq99QhJHMjMEUBpLGT6_rLNSfPPNmU' +
    'G87sT683yxBERgLMQcL8bAgO7W6wtOLQeJuJdWJEJrQCHA_oDCRhEQJcOUVOrXHSQuCLYVATvNZWLE9iVL72upEBSjLPPaQFhNdM' +
    '5QMvjPKQePsSaYN9DaTK82ymAARiJOKhMAeGgVESQwrOORhSTUXbG97bU862wlEPWlRKMaQ9fHdV8U6wjD8XdLpMUYGADfSD72wk' +
    'KUUpIEKVYcPQlSSSRvnTP8aIKLTYSoPQPTilQQTdlUVTOTZXquRNThlRWTQjTOpRUhT_WSRSwzTPQQnUQqVYpWsOPRUevPLfQWMR' +
    'vNObQVUPOWgpRRSehUSUQVWTtlPSYgpROSUkTTwTaUZSbROUZyuNkVXZP-NcVOsPPTatiLldUPbjKNRbTnpNYWVlQNaXaStQQTeZ' +
    'yqRdfV_URaZbSyQYRZMplPYdXwONYdiQvQRVhS_mQajX_8JcZfT_ZSVXTplQXeXvTQWaeSoOTbtWtuTYlZ_TZXdbUwWNRnUyoSVe' +
    'U-RSZeiUzQRcoUwqRVavrRLUXqPyXVVfN9AecF63xT8BWsPINPb6OHPS4N7rO99XmRNJJpRMMWZK66vR9WLoGINOh7MIQV8NDsRF' +
    '7SnHKNCmNC6KaH64tPDIVlMGMLh9TPGd3XDpU6KbqLFORqPJNNgOAIyTDEUlROPPglKNYKZNNwVNKOuPRSJoQNHUZNNInLOaUlNO' +
    'ULoXRJNjPJKiMObTqLQSXmbNMUcURSsRTOPqWUWKmUVMVYQSQjRScYoSVRKoYUMQbLLJkLIVVjTUTKnSVMMdNLKiSQaXjWKWRmVS' +
    'QSdVTShSSeYgWUVRjjQgWPiOiaQN8FKJI78mNtUWVVyjPcTdxSTVVTwNphWTVrtOXaRyTNkaPtPxWXTTRwmbVkRTScZT_PQUYYVR' +
    'kfSRkJQNWZNnMNQXROvpRVSZ_MOTPTlQmbbXTwpPQZT_ONfcWsRSPbNRQwnSWiSXTZbSwOngaUT_fTPbnMobTRUwTqXOSRtkJKbB' +
    'rFD9IWxrSdPHLvnGKbGtFKRUMyrQVY97_nFIfAsNHBFKmjDYaPV_iJNYhnA558DxnROWE8xmHEhCxF8GMIwmKOTFG_iMEjBvGKXS' +
    'Jw-KTUB6znHIdDsKICFJxtNPRMTypQCPycUcSGF-WhTZohxXeNPhneoOLK_PKJEJ855666785887356956F86575786377IBJRQP' +
    'OOSRPPMOPMLLLKIFDDEFAKEnbHIwNOcaKXlPZPTDtMYqFGwOOdTSOwXeRVFuQVoGJyFQbUGJ_RZOXFwLVfECyJJYWWW_RXZNIzNk' +
    'UWYTjYIZcO-SdSbGrNXkOTyOGYV8O_QcOXOtLvbRcOMoePRT_HbPaHnPxhLQuHKpNQLuNePOwKiTSgLrNYUTmHxRTWWVRmfWQUV_' +
    'TTYQVsQahkQQrgcWZQtXWVtQvPTZaXRQiccWxRSOaqYuRWVaUQrbajSoNOQUdQsNLWXVRlcWTXe_QNXLOmRYflVSjaXSMMtPJIzR' +
    'uTUbXVPNUeeQwWOYTmMwMRUiJMrWbNjJMI9KONprYVoQtQWbigQvXXhS_mqZZtRsVbjhgsbabepffxZUrQoQXcifPlORfXqjhWcv' +
    'PvLWfermWZW_OTptRQsOpXfmtYUpiRbeahcRYuQoOZghjOdQQvTOjwWPtQpXfrnTvifTebeslViySnPVTddkVbfTkcUD31100000' +
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
  spark:
    '000000000000000000G0100P000709700450140000E700A07080303700000900070B102004040000D00080H001300130000I' +
    '500C076204410500109400C044502009000006100706800205020050550050V600F004A0007A1003I004060080000A600410' +
    '002070000600450300A00007010700215502020900H01424000E0070A0111200080000C0060H006029001G00076001205003' +
    '01054000502032070040200000EA01020G9DC0000J00D0Q000C0RL00D00060000K00080202060B080050I000G0A000813050' +
    '08BE090R006906060N00PF8020B0NP018040W0022D700D000031050500009000780620F000A00JJT080000290H0I7500R0N0' +
    '00G0AQ7L0081400C0K000I20001707030040D000B1500050B0200IA0000C0018B60T0N00B0F080I20Q00P000500J0H000N00' +
    '01590020B0L0308D013z0000C04F0001070020140_00020Aq0000530ED0085AA40000U0E04V00000007040089i0G1D40Y000' +
    '413120250600200C0_0000B0y000V0005S00OHM0C000750D0400A8000F_00003004009601020A0H03070E00G04I00J0K0900' +
    '203707070000G0100C0900270901000A000050110701260000T00063000090025000840020000A020400806M0300F00000F0' +
    '0710000D4020C0000500301000N002100O06A00B00H20W001J00b0970H000090X0602B00213107000619050200005200E001' +
    '00F040c0F00O001000I00I030G00M0D6050000D0F0I01000037060406F09010210412006000060A00034BW09Wl00Q0095601' +
    '0700e0J_0l0000S07000C00R00P0J0U000FD0TJ0F2U0G70V08F0208000090m0AYGK0v00D6A050100_000000A0170C020501N' +
    '07nV003006JJ0BP0LH03B00K04D0N0E0210A620A00200F050_0000440_000F00A500650L0X0002i0109I0B06506070003p0E' +
    'AD40q00060850700203050020wU00046OP0I0L004140GAF10A0010G003405m0050m00000009090100BA060002H00_M00R700' +
    '800402A0Q08_000CB0L80000390703Ja008F00J00EQ802N00K0T0CG0190002720I00WI00VY01100100B70_03000280000100' +
    '0D0200TeB00N70G2j0f0F07A0F0H00OY09m0300e00000020900B7n0P00F00230403000600040030B80006002054004006014' +
    '1300001026005009025200B00L00K003B060070620007054001B07040400010B064100D040200380016070400E051400D002' +
    '070H0000C2D0080340A0308040090905010010290J0000W060060210005007001C0E00101040430l0E017040414080000420' +
    'XT00050Cy0O0H0009B00C0O0M0000G0046R0E00039060080c60i8F0g008004B2000701204208H_0303ECk04D90109200OK50' +
    '90009R0B0800U0040OR00000E4000J050J0001350Pa0U0n000YG008j0004s0Jq000m000070_0020Ey00000G0CV000N000Er0' +
    '0Mj00y00F0_0D2000S_000FF00Sn00Cl0000_02_0X08Y000O0-0010Z8C000004jb040U0000_00Rd00jZ0002B_Hh000000001' +
    '010101010000000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 09.lrc 歌詞）：時間、段落名、吞沒融合度、膨脹張力、二向色虹彩邊光強度
  const cues = [
    [0,      'spread',   0.32, 0.35, 0.28], // 前奏／明明說好別再擴散、偏偏蔓延開來
    [59.6,   'invade',   0.65, 0.62, 0.52], // 來 狠狠扎進肉裡、慢慢入侵到底
    [76.3,   'meInYou1', 0.92, 0.88, 0.85], // 副歌一：啃著我 一口一口把我消化成新的世界 活在你裡面
    [116.5,  'whisper',  0.48, 0.45, 0.40], // 主歌二：緊緊把我含在嘴裡、熟悉的慢動作
    [153.5,  'meInYou2', 0.94, 0.92, 0.88], // 副歌二：緩緩地吞沒、活在你裡面
    [222.5,  'climax',   1.00, 1.00, 1.00], // 終段：啃著我／狠狠扎進肉裡 牢牢佔據神經
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.4);

    const lowRaw = sampleTrack(HUE_DEVOUR_AUDIO.low, time, 0.07);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_DEVOUR_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 108 BPM 催眠低頻脈動偵測
    const recentLow = (
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.28), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.56), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.84), 0.07)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.50 * Math.max(0, low - recentLow));
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      merge: lerp(prev[2], cur[2], blend),
      swell: lerp(prev[3], cur[3], blend),
      dichroic: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（NASA SXS 雙黑洞合併：16 階液態聲波邊界 + 即時鼓點重力波環 + 吞嚥引力脈動 + 漩渦吸波共振）
  // ---------------------------------------------------------------------------
  function buildDevourWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uOrbitPhase: { value: 0 },
        uInflowPhase: { value: 0 },
        uCyclePhase: { value: 0 },
        uMerge: { value: 0.5 },
        uMergerBurst: { value: 0 },
        uSwell: { value: 0.5 },
        uDichroic: { value: 0.5 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uHigh: { value: 0 },
        uKick: { value: 0 },
        uShockR: { value: new THREE.Vector4(9, 9, 9, 9) },
        uShockA: { value: new THREE.Vector4(0, 0, 0, 0) },
        uSpec: { value: new Float32Array(16) },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uOrbitPhase;
        uniform float uInflowPhase;
        uniform float uCyclePhase;
        uniform float uMerge;
        uniform float uMergerBurst;
        uniform float uSwell;
        uniform float uDichroic;
        uniform float uBass;
        uniform float uMid;
        uniform float uHigh;
        uniform float uKick;
        uniform vec4 uShockR;
        uniform vec4 uShockA;
        uniform float uSpec[16];
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // 3 層旋轉脊狀 FBM（銳利絲縷狀電漿吸積紋理，60fps 極省 GPU）
        float filamentFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            float n = vnoise(p);
            v += a * (1.0 - abs(n * 2.0 - 1.0));
            p = rot * p * 2.08 + vec2(3.1, 1.7);
            a *= 0.50;
          }
          return v;
        }

        // 二維旋轉工具（純向量旋轉，徹底杜絕 +-PI 水平接縫）
        vec2 rot2d(vec2 v, float ang) {
          float c = cos(ang), s = sin(ang);
          return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
        }

        // 平滑連續取樣 16 階對數頻譜（僅用常數索引，相容 WebGL1/WebGL2 且呈現流體有機曲線）
        float sampleSpec(float u) {
          float x = clamp(u, 0.0, 1.0) * 15.0;
          float sum = 0.0;
          float wSum = 0.0;
          for (int i = 0; i < 16; i++) {
            float d = x - float(i);
            float w = exp(-0.85 * d * d);
            sum += uSpec[i] * w;
            wSum += w;
          }
          return sum / max(wSum, 1e-4);
        }

        // 平滑最小值函式（Smooth Minimum）：讓兩顆黑洞的事件視界真正拉出黑色引力頸、融合成花生形共同視界
        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        // 單顆黑洞專屬 Gargantua 真實相對論光學結構：
        // x = 重力透鏡上下彎折光拱（後側吸積盤光線繞過黑洞上下方）
        // y = 斜向赤道吸積光帶（橫切黑洞正前方，具高速纖維絲縷與聲波熱浪）
        // z = 都卜勒單側增亮權重（左側逼近端更熾白、右側遠離端呈暖銅琥珀）
        vec3 gargantuaHalo(vec2 q, float rBH, float phase, float seed, float shockWarp, float specGain) {
          float r = length(q) + shockWarp;
          vec2 uDir = q / max(length(q), 1e-4);

          // 1) 重力透鏡上下彎折光拱（外圍漩渦隨旋律 uMid 與 16 階即時頻譜產生立體徑向起伏與呼吸張縮！）
          float logR = log(max(r, rBH * 0.65));
          vec2 sDir = rot2d(uDir, 1.95 / (r + 0.13) - phase * 0.88);
          float rFreq = logR * 10.5 + phase * 1.45;
          float a1 = filamentFbm(sDir * 2.35 + vec2(rFreq + seed, -phase * 0.34));
          float a2 = filamentFbm(sDir * 4.65 + vec2(rFreq * 1.58 + seed + 2.9, phase * 0.28));
          float archFibers = pow(clamp(a1 * 0.56 + a2 * 0.54, 0.0, 1.25), 1.38);

          // 旋律頻譜映射到外圍漩渦 360° 方位角（純向量點積零接縫），帶動外圈光拱波浪式起伏！
          vec2 melAxis = vec2(cos(phase * 0.42 + seed), sin(phase * 0.42 + seed));
          float melU = 0.5 + 0.5 * dot(uDir, melAxis);
          float melSpec = sampleSpec(melU);
          float melLift = (melSpec - 0.12) * rBH * (0.46 + 0.38 * uMid) + sin(dot(uDir, melAxis) * 6.0 - phase * 2.4) * rBH * 0.08 * uMid;
          float rMel = r - melLift - rBH * (0.18 * uMid + 0.10 * uKick);

          // 聲波沿光拱與螺旋徑向高速奔騰的熱浪共振
          float waveCoord = abs(fract(logR * 0.50 + phase * 0.24 + seed * 0.05) * 2.0 - 1.0);
          float acousticWave = sampleSpec(waveCoord);
          archFibers *= (0.72 + 1.05 * acousticWave * specGain) * (0.78 + 0.42 * melSpec);

          // 上方重力透鏡主拱 + 下方重力透鏡副拱 + 外圍旋律呼吸光暈（柔化脈動，護眼不閃爍）
          float archBreath = 1.0 + 0.16 * uMid + 0.07 * uKick;
          float innerGap = smoothstep(rBH * 1.04, rBH * 1.18, r);
          float upperArch = exp(-pow((rMel - rBH * 1.44) / (rBH * 0.54 * archBreath), 2.0)) * smoothstep(-rBH * 0.32, rBH * 0.24, q.y);
          float lowerArch = exp(-pow((rMel - rBH * 1.28) / (rBH * 0.34 * archBreath), 2.0)) * smoothstep(rBH * 0.20, -rBH * 0.20, q.y) * 0.78;
          float outerHaze = exp(-pow((rMel - rBH * (1.76 + 0.14 * uMid)) / (rBH * 0.88 * archBreath), 2.0)) * (0.28 + 0.20 * uMid + 0.16 * melSpec);
          // 保留明暗絲縷間隙，避免整片糊成單色塊
          float lensedArch = (upperArch + lowerArch + outerHaze) * innerGap * (0.22 + 1.18 * archFibers) * (0.86 + 0.24 * uMid);

          // 2) 斜向赤道吸積光帶（純淨經典 Gargantua 平直赤道吸積盤，僅保留極柔和聲波微紋）
          float beltWave = sampleSpec(abs(fract(abs(q.x) * 1.45 - phase * 0.30) * 2.0 - 1.0));
          float acousticDisp = (beltWave - 0.15) * rBH * (0.18 + 0.14 * uKick) * sin(q.x * 16.0 - phase * 4.2);
          float yCurve = q.y + 0.040 * rBH * exp(-pow(q.x / (rBH * 1.55), 2.0)) + acousticDisp;
          float xNorm = abs(q.x) / max(rBH, 0.02);
          float beatFlare = 1.0 + 0.14 * uKick + 0.08 * uBass;
          float beltThickness = rBH * (0.105 + 0.032 * smoothstep(1.2, 4.0, xNorm)) * (1.0 + 0.10 * uKick);
          float beltCore = exp(-pow(yCurve / beltThickness, 2.0));
          float beltFlare = exp(-pow(yCurve / (rBH * 0.32 + abs(q.x) * 0.048), 2.0)) * 0.54;
          // 以柔和高斯漸隱取代尖銳三角切尾
          float beltSpan = exp(-pow(xNorm / (3.15 + 0.24 * uKick), 2.2));

          // 高拉伸比橫向高速電漿絲縷（還原《星際效應》清晰拉絲紋理，不糊成實心長條）
          float flowX = (q.x + shockWarp * 1.6) * 5.2 - phase * 2.75 + seed;
          float flowY = yCurve * 34.0;
          float b1 = filamentFbm(vec2(flowX * 0.30, flowY * 0.34));
          float b2 = filamentFbm(vec2(flowX * 0.68 + 4.3, flowY * 0.72 - phase * 0.38));
          float beltFibers = pow(clamp(b1 * 0.56 + b2 * 0.54, 0.0, 1.25), 1.62);

          float innerHeat = exp(-pow(xNorm / 1.85, 2.0));
          float frontBelt = (beltCore * (0.34 + 0.42 * innerHeat) + beltFlare * 0.30 + (beltCore * 0.96 + beltFlare * 0.74) * beltFibers) * beltSpan * beatFlare * (0.78 + 0.90 * beltWave * specGain);

          // 相對論都卜勒單側增亮（左側朝鏡頭旋轉更熾白、右側遠離端呈暖琥珀／深海藍）
          float doppler = smoothstep(rBH * 2.5, -rBH * 1.8, q.x);
          float dopplerBoost = 0.62 + 0.68 * pow(doppler, 1.35);

          return vec3(lensedArch * dopplerBoost, frontBelt * dopplerBoost, doppler);
        }

        // 單顆黑洞專屬吸入微細星塵（沿重力透鏡與赤道光帶飛掠）
        float bhDust(vec2 q, float rBH, float phase, float seed) {
          float r = length(q);
          vec2 uDir = q / max(r, 1e-4);
          vec2 sDir = rot2d(uDir, 2.2 / (r + 0.12) - phase * 0.85);
          float logR = log(max(r, rBH * 0.65));
          vec2 dustCoord = sDir * 4.4 + vec2(logR * 5.6 + phase * 2.3 + seed, seed * 0.37);
          vec2 dc = floor(dustCoord);
          vec2 df = fract(dustCoord) - 0.5;
          float drnd = hash21(dc);
          return step(0.85, drnd) * smoothstep(0.13, 0.02, length(df)) * smoothstep(rBH * 3.8, rBH * 1.08, r);
        }

        // 黑洞 A：Gargantua 暖琥珀金黑體光譜（深焙銅煙 -> 熔岩琥珀橘 -> 暖香檳金 -> 熾熱奶油白）
        vec3 gargantuaWarmColor(float energy, float doppler) {
          vec3 espressoSmoke = vec3(0.24, 0.13, 0.09);
          vec3 burntCopper   = vec3(0.76, 0.34, 0.13);
          vec3 moltenAmber   = vec3(0.96, 0.62, 0.25);
          vec3 champGold     = vec3(1.00, 0.84, 0.54);
          vec3 creamWhite    = vec3(1.00, 0.97, 0.90);

          vec3 col = mix(espressoSmoke, burntCopper, smoothstep(0.06, 0.34, energy));
          col = mix(col, moltenAmber, smoothstep(0.28, 0.68, energy));
          col = mix(col, champGold, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, creamWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 黑洞 B：先前版本的高級冰霧藍黑體光譜（深靛藍 -> 鈷藍電漿 -> 冰霧青 -> 銀白高熱）
        vec3 gargantuaBlueColor(float energy, float doppler) {
          vec3 deepNavy   = vec3(0.11, 0.17, 0.36);
          vec3 cobaltBlue = vec3(0.22, 0.46, 0.86);
          vec3 iceCyan    = vec3(0.46, 0.78, 0.99);
          vec3 frostGlow  = vec3(0.76, 0.92, 1.00);
          vec3 iceWhite   = vec3(0.96, 0.99, 1.00);

          vec3 col = mix(deepNavy, cobaltBlue, smoothstep(0.06, 0.34, energy));
          col = mix(col, iceCyan, smoothstep(0.28, 0.68, energy));
          col = mix(col, frostGlow, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, iceWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 依雙黑洞勢能權重平滑混合暖琥珀金（A）與冰霧藍（B），融合時呈現冷暖雙色星蝕交融！
        vec3 dualGargantuaColor(float energy, float doppler, float blueMix) {
          return mix(gargantuaWarmColor(energy, doppler), gargantuaBlueColor(energy, doppler), clamp(blueMix, 0.0, 1.0));
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.76)) * asp;

          // 2) NASA SXS 雙黑洞合併週期：前奏維持雙核互繞，副歌高潮（uMerge > 0.7）＋ uMergerBurst 毫秒精準撞擊合體！
          float rawCycle = 0.5 + 0.5 * sin(uCyclePhase);
          float chorusLock = smoothstep(0.62, 0.92, clamp(uMerge, 0.0, 1.0));
          float mergeAmt = max(
            mix(smoothstep(0.55, 0.95, rawCycle) * 0.28, smoothstep(0.28, 0.88, rawCycle), chorusLock),
            clamp(uMergerBurst, 0.0, 1.0)
          );

          // 縮小黑洞尺寸與大幅柔化拍點拉近幅度，呈現深邃克制的引力呼吸（不劇烈彈跳）
          float maxSepX = uAspect < 1.0 ? 0.20 : 0.31;
          float maxSepY = uAspect < 1.0 ? 0.058 : 0.078;
          float beatPull = 1.0 - clamp(0.08 * uKick + 0.04 * uBass, 0.0, 0.14);
          float sepScale = pow(max(0.0, 1.0 - mergeAmt), 1.12) * beatPull;
          float orbAng = uOrbitPhase + mergeAmt * 1.35;
          vec2 bhA = vec2(cos(orbAng) * maxSepX * sepScale, sin(orbAng) * maxSepY * sepScale);
          vec2 bhB = -bhA * 0.92;

          // 雙黑洞縮小約 24%，並以極柔和幅度隨重拍微幅呼吸（不刺眼不彈跳）
          float baseR = uAspect < 1.0 ? 0.062 : 0.078;
          float rA = baseR * (1.00 + 0.16 * mergeAmt + 0.065 * uKick + 0.045 * uBass + 0.03 * uSwell);
          float rB = baseR * (0.84 + 0.15 * mergeAmt + 0.075 * uKick + 0.050 * uBass + 0.03 * uSwell);

          // 3) 統一雙黑洞事件視界距離場（Common Horizon SDF）
          vec2 dVecA = p - bhA;
          vec2 dVecB = p - bhB;
          float distA = length(dVecA);
          float distB = length(dVecB);
          float dA = distA - rA;
          float dB = distB - rB;

          float proximity = smoothstep(maxSepX * 1.35, 0.02, length(bhA - bhB));
          float kNeck = (0.042 + 0.095 * proximity + 0.082 * uKick + 0.038 * uBass) * (uAspect < 1.0 ? 0.82 : 1.0);
          float dBase = smin(dA, dB, kNeck);

          // 無接縫方位單位向量 ＋ 冷暖雙黑洞歸屬權重（0 = 暖金黑洞 A，1 = 冰藍黑洞 B）
          vec2 unitA = dVecA / max(distA, 1e-4);
          vec2 unitB = dVecB / max(distB, 1e-4);
          float wA = exp(-distA * 4.6);
          float wB = exp(-distB * 4.6);
          vec2 horDir = normalize(unitA * wA + unitB * wB + vec2(1e-5, 0.0));
          // 分開時左右冷暖截然分明；合體時透過方位角自然呈現半金半藍交融光環！
          float spatialBlue = wB / max(wA + wB, 1e-4);
          float mergedSplit = smoothstep(-0.35, 0.35, -dot(horDir, vec2(cos(orbAng), sin(orbAng))));
          float blueMix = mix(spatialBlue, mergedSplit, smoothstep(0.65, 0.98, mergeAmt) * 0.72);

          // 4) 強化版事件視界「16 階液態聲波邊界（Horizon Acoustic Ripples）」
          vec2 orbAxis = vec2(cos(orbAng), sin(orbAng));
          vec2 orbPerp = vec2(-orbAxis.y, orbAxis.x);
          float uAx = 0.5 + 0.5 * dot(horDir, orbAxis);
          float uPr = 0.5 + 0.5 * dot(horDir, orbPerp);
          float specAx = sampleSpec(uAx);
          float specPr = sampleSpec(uPr);
          float specLocal = specAx * 0.62 + specPr * 0.38;

          float fineWave = cos(dot(horDir, orbAxis) * 9.5 - uInflowPhase * 5.2) * (specAx - specPr) * (0.015 + 0.012 * uKick);
          float horizonRipple = ((specLocal - 0.12) * (0.032 + 0.028 * uKick + 0.015 * uMid) + fineWave);
          float horNear = exp(-pow(dBase / (baseR * 1.40), 2.0));

          float centerAng = atan(p.y, p.x);
          float ringdownGate = smoothstep(0.62, 0.96, mergeAmt) * (0.48 + 0.85 * uKick);
          float ringdown = cos(2.0 * (centerAng - orbAng) - uInflowPhase * 5.4) * (0.011 + 0.012 * uKick) * ringdownGate;
          float dMerged = dBase + ringdown - horizonRipple * horNear;

          // 5) 強化版真實鼓點觸發「4 組雙波峰重力聲波擴散環（主波＋跟隨餘波）」＋ 空間折射扭曲
          float shockGlow = 0.0;
          float shockWarp = 0.0;

          float dr0 = dBase - uShockR.x;
          shockGlow += (exp(-pow(dr0 / 0.017, 2.0)) + exp(-pow((dr0 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.x;
          shockWarp += sin(dr0 * 80.0) * exp(-pow(dr0 / 0.036, 2.0)) * uShockA.x * 0.056;

          float dr1 = dBase - uShockR.y;
          shockGlow += (exp(-pow(dr1 / 0.017, 2.0)) + exp(-pow((dr1 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.y;
          shockWarp += sin(dr1 * 80.0) * exp(-pow(dr1 / 0.036, 2.0)) * uShockA.y * 0.056;

          float dr2 = dBase - uShockR.z;
          shockGlow += (exp(-pow(dr2 / 0.017, 2.0)) + exp(-pow((dr2 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.z;
          shockWarp += sin(dr2 * 80.0) * exp(-pow(dr2 / 0.036, 2.0)) * uShockA.z * 0.056;

          float dr3 = dBase - uShockR.w;
          shockGlow += (exp(-pow(dr3 / 0.017, 2.0)) + exp(-pow((dr3 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.w;
          shockWarp += sin(dr3 * 80.0) * exp(-pow(dr3 / 0.036, 2.0)) * uShockA.w * 0.056;

          // 6) Gargantua 雙色（暖金 A ＋ 冰藍 B）外圍光環
          float tiltAng = -0.31 + 0.05 * sin(orbAng * 0.5);
          vec2 qA = rot2d(dVecA, tiltAng);
          vec2 qB = rot2d(dVecB, tiltAng);
          float specGain = 0.90 + 0.65 * uMid + 0.65 * uKick;

          vec3 gA = gargantuaHalo(qA, rA, uInflowPhase, 0.0, shockWarp, specGain);
          vec3 gB = gargantuaHalo(qB, rB, uInflowPhase * 1.05, 5.1, shockWarp, specGain);

          float mergeNorm = 1.0 / (1.0 + 0.72 * proximity);
          float archA = gA.x * mergeNorm;
          float archB = gB.x * 0.94 * mergeNorm;
          float beltA = gA.y * mergeNorm;
          float beltB = gB.y * 0.94 * mergeNorm;
          float doppler = clamp((gA.z * wA + gB.z * wB) / max(wA + wB, 1e-4), 0.0, 1.0);

          // 飛掠星塵（隨高頻瞬態 uHigh 微閃）
          float dustDot = (bhDust(qA, rA, uInflowPhase, 0.0) + bhDust(qB, rB, uInflowPhase * 1.05, 4.7)) * mergeNorm * (0.48 + 1.35 * uHigh);

          // 7) 內圈「雙層極細白熱／冰白光子球細線」（隨重拍 uKick 明顯脈動銳化）
          float dRing1 = abs(dMerged - 0.0038);
          float dRing2 = abs(dMerged - 0.0155);
          float dopplerRim = 0.66 + 0.64 * pow(doppler, 1.25);

          float razorLine1 = exp(-pow(dRing1 / (0.0022 + 0.0010 * uKick + 0.0008 * specLocal), 2.0)) * (1.18 + 0.32 * uKick + 0.28 * uHigh);
          float razorLine2 = exp(-pow(dRing2 / 0.0034, 2.0)) * (0.46 + 0.15 * uKick + 0.16 * uMid);
          float innerGlow  = exp(-pow(dRing1 / 0.017, 2.0)) * (0.36 + 0.14 * uKick);
          float photonRing = (razorLine1 + razorLine2 + innerGlow) * dopplerRim;

          // 鼓點擴散重力聲波環（依冷暖勢能帶出更鮮明的金／藍雙色波紋）
          float shockRing = shockGlow * smoothstep(-0.01, 0.022, dBase) * (0.68 + 0.32 * doppler);

          // 8) 立體前後層次合成（分別著色暖金 A 與冰藍 B 再自然融合，色彩純淨不髒）
          float musicGain = 0.78 + 0.24 * uMid + 0.16 * uKick;
          float backA = clamp(archA * 1.04 * musicGain, 0.0, 1.9);
          float backB = clamp(archB * 1.04 * musicGain, 0.0, 1.9);
          float backExtra = clamp(dustDot * musicGain, 0.0, 1.2);
          float backEnergy = clamp(backA + backB + backExtra, 0.0, 2.0);

          // 偶發重力透鏡彩虹色散（每 15 秒自然泛起，且在副歌合體爆發時額外點亮七彩重力震波！）
          float rbGate = clamp(max(smoothstep(0.72, 0.95, sin(uTime * 0.42 + 1.4)), chorusLock * smoothstep(0.72, 0.98, mergeAmt) * 0.92), 0.0, 1.0);
          vec3 prismLensing = 0.62 + 0.38 * cos(dot(horDir, orbAxis) * 4.8 + dBase * 18.0 - uInflowPhase * 1.6 + vec3(0.0, 2.094, 4.188));

          vec3 colBackA = gargantuaWarmColor(backA * 0.88, gA.z);
          vec3 colBackB = gargantuaBlueColor(backB * 0.88, gB.z);
          vec3 colExtra = mix(dualGargantuaColor(backExtra * 0.95, doppler, blueMix), prismLensing, rbGate * 0.45);
          float wBackSum = max(backA + backB + backExtra, 1e-4);
          vec3 backCol = (colBackA * backA + colBackB * backB + colExtra * backExtra) / wBackSum;
          backCol = backCol / (vec3(0.88) + backCol * 0.22);
          float backAlpha = clamp(backEnergy * 0.66, 0.0, 0.84);

          // 半透明深炭灰雙黑洞共同事件視界（冰藍黑洞核心微帶深靛冷韻，暖金黑洞微帶炭褐）
          float coreMask = smoothstep(0.006, -0.006, dMerged);
          float coreDepth = clamp(-dMerged / max(baseR * 1.15, 0.02), 0.0, 1.0);
          vec3 coreEdgeCol = mix(vec3(0.17, 0.16, 0.19), vec3(0.13, 0.18, 0.26), blueMix);
          vec3 charcoalCore = mix(coreEdgeCol, vec3(0.04, 0.048, 0.072), pow(coreDepth, 0.74));

          vec3 col = mix(backCol, charcoalCore, coreMask);
          float alpha = max(backAlpha, coreMask * (0.76 + 0.12 * coreDepth));

          // 疊加「內圈雙色極細光子球細線」＋「前方橫切暖金／冰藍斜向赤道吸積光帶」
          float fBeltA = clamp(beltA * musicGain * 0.98, 0.0, 1.95);
          float fBeltB = clamp(beltB * musicGain * 0.98, 0.0, 1.95);
          float beltEnergy = clamp(fBeltA + fBeltB, 0.0, 2.0);
          float frontTotal = beltEnergy + photonRing * 0.90;

          vec3 colBeltA = gargantuaWarmColor(fBeltA * 0.88, gA.z);
          vec3 colBeltB = gargantuaBlueColor(fBeltB * 0.88, gB.z);
          vec3 colRim   = mix(dualGargantuaColor(photonRing * 0.95, doppler, blueMix), prismLensing, rbGate * 0.56);
          float wFrontSum = max(fBeltA + fBeltB + photonRing * 0.85, 1e-4);
          vec3 frontCol = (colBeltA * fBeltA + colBeltB * fBeltB + colRim * photonRing * 0.85) / wFrontSum;

          vec3 hotWhite = mix(vec3(1.00, 0.98, 0.93), vec3(0.95, 0.99, 1.00), blueMix);
          float narrowCore = smoothstep(0.20, 0.91, razorLine1);
          frontCol = mix(frontCol, hotWhite, clamp(narrowCore * 0.64 + smoothstep(1.22, 1.85, beltEnergy) * 0.34, 0.0, 0.81));

          float frontMix = clamp(beltEnergy * 0.68 + photonRing * 0.66, 0.0, 0.95);
          col = mix(col, frontCol, frontMix);
          alpha = max(alpha, clamp(frontTotal * 0.64, 0.0, 0.91));

          // 獨立疊加「重拍重力震波環」（無論分開、融合中或合體成巨型黑洞，皆清晰穿透吸積光環向外擴散！）
          float shockVis = clamp(shockRing * (0.95 + 0.45 * mergeAmt), 0.0, 1.35) * (1.0 - coreMask);
          vec3 shockCol = mix(dualGargantuaColor(shockVis * 1.15, doppler, blueMix), hotWhite, 0.36);
          shockCol = mix(shockCol, prismLensing, rbGate * 0.48);
          col = mix(col, shockCol, clamp(shockVis * 0.72, 0.0, 0.85));
          alpha = max(alpha, clamp(shockVis * 0.78, 0.0, 0.88));

          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92) * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildDevourWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-devour-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      orbitPhase: 0.28,
      inflowPhase: 0,
      cyclePhase: -0.65,
      smoothBass: 0,
      smoothMid: 0,
      smoothHigh: 0,
      smoothKick: 0,
      smoothMotion: 0,
      beatDensity: 0,
      lastPulseMs: 0,
      tempoSpeed: 0.35,
      lastMergerCue: -1,
      avgBass: 0.22,
      prevBass: 0,
      prevLiveHigh: 0,
      beatKick: 0,
      lastBeatMs: 0,
      activeAge: 0,
      wasActive: false,
      shockR: [9, 9, 9, 9],
      shockA: [0, 0, 0, 0],
      shockNext: 0,
      specSmooth: new Float32Array(16),
      fftData: null,
    };
    return rig;
  }

  // 即時 Web Audio 16 階對數頻譜與低／中／高頻能量分析
  const SPEC_EDGES_HZ = [35, 52, 75, 110, 155, 220, 310, 440, 620, 880, 1250, 1750, 2450, 3400, 4700, 6400, 8800];

  function readLiveSpectrum(r) {
    const an = window.__hueAudioAnalyser;
    if (!an || !an.frequencyBinCount) return null;
    if (!r.fftData || r.fftData.length !== an.frequencyBinCount) {
      r.fftData = new Uint8Array(an.frequencyBinCount);
    }
    an.getByteFrequencyData(r.fftData);

    const sr = (an.context && an.context.sampleRate) || 48000;
    const binHz = sr / (an.fftSize || (an.frequencyBinCount * 2));
    const bandAvg = (loHz, hiHz) => {
      const i0 = Math.max(1, Math.floor(loHz / binHz));
      const i1 = Math.min(r.fftData.length - 1, Math.ceil(hiHz / binHz));
      if (i1 < i0) return 0;
      let sum = 0;
      for (let i = i0; i <= i1; i++) sum += r.fftData[i];
      return sum / ((i1 - i0 + 1) * 255);
    };

    const bins = new Float32Array(16);
    let total = 0;
    for (let k = 0; k < 16; k++) {
      const v = bandAvg(SPEC_EDGES_HZ[k], SPEC_EDGES_HZ[k + 1]);
      bins[k] = v;
      total += v;
    }
    if (total <= 0.008) return null;

    const low = (bins[0] + bins[1] + bins[2] + bins[3]) * 0.25;
    const mid = (bins[5] + bins[6] + bins[7] + bins[8] + bins[9] + bins[10]) / 6;
    const high = (bins[11] + bins[12] + bins[13] + bins[14] + bins[15]) * 0.20;
    return { low, mid, high, bins };
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡淡紫微白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueDevour = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.merge > 0.7 ? '#fcf6fb' : '#faf7fc');
    g.addColorStop(0.55, '#fbf9fc');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueDevourScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wasActive = false;
        rig.activeAge = 0;
        rig.beatKick = 0;
        rig.smoothKick = 0;
        rig.shockA[0] = rig.shockA[1] = rig.shockA[2] = rig.shockA[3] = 0;
        rig.shockR[0] = rig.shockR[1] = rig.shockR[2] = rig.shockR[3] = 9;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 1) 結合即時 Web Audio 16 階對數頻譜與實測音軌（暫停／未播放時完全靜止不誤觸發震波！）
    const isAudioPlaying = !!(window.audioPlayer && !window.audioPlayer.paused && !window.audioPlayer.ended);
    const live = isAudioPlaying ? readLiveSpectrum(r) : null;
    const damp = s.reduced ? 0.30 : 1.0;

    let bassInstant = isAudioPlaying ? s.pulse : 0;
    let midTarget = isAudioPlaying ? clamp(s.low * 0.72 + s.swell * 0.28) : 0;
    let highTarget = isAudioPlaying ? s.spark : 0;

    // 進場首幀暖啟動：同步基準線與濾波狀態，徹底根除黑洞剛出現時的大幅跳動與抖動！
    if (!r.wasActive) {
      r.wasActive = true;
      r.activeAge = 0;
      const initLow = live ? clamp(live.low * 1.2 * damp) : bassInstant;
      r.prevBass = initLow;
      r.avgBass = Math.max(0.22, initLow);
      r.prevLiveHigh = live ? live.high : 0;
      r.beatKick = 0;
      r.smoothKick = 0;
      r.lastBeatMs = nowMs;
      r.shockA[0] = r.shockA[1] = r.shockA[2] = r.shockA[3] = 0;
      r.shockR[0] = r.shockR[1] = r.shockR[2] = r.shockR[3] = 9;
    } else {
      r.activeAge = Math.min(10, r.activeAge + dt);
    }

    // 進場前 0.85 秒平滑拉起聲波與拍點幅度，確保黑洞優雅浮現不劇烈抖動
    const enterRamp = smooth(r.activeAge / 0.85);

    const specAtk = 1 - Math.exp(-dt / 0.048);
    const specRel = 1 - Math.exp(-dt / 0.22);

    if (live) {
      const highHit = Math.max(0, live.high - r.prevLiveHigh);
      r.prevLiveHigh = lerp(r.prevLiveHigh, live.high, 0.30);

      // 有即時音訊頻譜時以真實低頻為主，避免靜音或輕柔段落誤觸發重拍震波
      const liveLowScaled = clamp(live.low * 1.25 * damp);
      bassInstant = live.low < 0.06 ? liveLowScaled : clamp(Math.max(s.pulse * 0.62, liveLowScaled));
      midTarget = clamp(Math.max(midTarget * 0.45, live.mid * 1.38 * damp));
      highTarget = clamp(Math.max(s.spark * 0.65, (live.high * 1.18 + highHit * 2.15) * damp));

      for (let k = 0; k < 16; k++) {
        const tilt = 1.0 + (k / 15) * 0.55;
        const targetBin = clamp(Math.pow(live.bins[k] * tilt, 0.92) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    } else {
      for (let k = 0; k < 16; k++) {
        const u = k / 15;
        const harmonic = 0.5 + 0.5 * Math.sin(u * 9.42 - s.time * 4.2 + k * 0.45);
        const lowPart = s.pulse * (1.0 - u) * 1.05;
        const midPart = s.low * Math.sin(u * Math.PI) * 0.90;
        const hiPart = s.spark * u * 1.10;
        const targetBin = clamp((lowPart + midPart + hiPart) * (0.68 + 0.48 * harmonic) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    }

    // 2) 自適應動態基準線 ＋ 精準上升沿鼓點偵測（僅在真實鼓點起音時觸發，杜絕持續音連環抖動）
    const baseRate = 1 - Math.exp(-dt / 1.6);
    r.avgBass += (bassInstant - r.avgBass) * baseRate;
    const bassFlux = Math.max(0, bassInstant - r.prevBass);
    const relBass = Math.max(0, bassInstant - r.avgBass * 0.85);
    r.prevBass = lerp(r.prevBass, bassInstant, 0.32);

    // 秒數劇情：1:16（副歌一）、2:33（副歌二）、3:42（終段）對齊歌詞瞬間引爆超大圈七彩重力震波環！
    const mergerMarks = [76.3, 153.5, 222.5];
    let hitMergerIdx = -1;
    if (isAudioPlaying) {
      for (let mi = 0; mi < mergerMarks.length; mi++) {
        if (s.time >= mergerMarks[mi] && s.time < mergerMarks[mi] + 1.2) {
          hitMergerIdx = mi;
          break;
        }
      }
    }
    if (hitMergerIdx >= 0 && r.lastMergerCue !== hitMergerIdx) {
      r.lastMergerCue = hitMergerIdx;
      const slot = r.shockNext % 4;
      r.shockNext = (r.shockNext + 1) % 4;
      r.shockR[slot] = 0.008;
      r.shockA[slot] = 0.88 * damp;
      r.beatKick = 0.72 * damp;
      r.lastBeatMs = nowMs;
    } else if (hitMergerIdx < 0) {
      r.lastMergerCue = -1;
    }

    // 嚴格門檻＋長冷卻（620ms / 950ms）：只在大重拍從容釋放波紋，徹底避免高頻連跳刺眼
    const onsetHit =
      isAudioPlaying &&
      r.activeAge > 0.40 && (
        (bassFlux > 0.058 && relBass > 0.065 && bassInstant > 0.34 && (nowMs - r.lastBeatMs > 620)) ||
        (s.merge > 0.62 && bassInstant > 0.62 && (nowMs - r.lastBeatMs > 950))
      );

    if (onsetHit) {
      r.lastBeatMs = nowMs;
      const slot = r.shockNext % 4;
      r.shockNext = (r.shockNext + 1) % 4;
      r.shockR[slot] = 0.008;
      r.shockA[slot] = clamp(0.50 + relBass * 0.95 + bassFlux * 1.10) * damp * enterRamp;
      r.beatKick = Math.max(r.beatKick, clamp(0.45 + relBass * 0.85 + bassFlux * 1.00) * damp * enterRamp);
    }

    // 推進最多 4 組雙波峰同時擴散淡出的重力聲波環（放慢速度與衰減，呈現慢動作深邃暈開感）
    for (let k = 0; k < 4; k++) {
      if (r.shockA[k] > 0.004) {
        r.shockR[k] += dt * (0.21 + 0.08 * r.smoothMid) * (s.reduced ? 0.35 : 1.0);
        r.shockA[k] *= Math.exp(-dt * 1.15);
      } else {
        r.shockA[k] = 0;
        r.shockR[k] = 9;
      }
    }

    // 護眼溫潤脈衝：慢起（110ms）＋ 柔彈長收尾（420ms），消除任何生硬彈跳與閃爍感
    r.beatKick *= Math.exp(-dt / 0.26);
    const kAtk = 1 - Math.exp(-dt / 0.11);
    const kRel = 1 - Math.exp(-dt / 0.42);
    r.smoothKick += (r.beatKick - r.smoothKick) * (r.beatKick > r.smoothKick ? kAtk : kRel);

    const bassTarget = clamp((bassInstant + relBass * 0.85) * enterRamp);
    const midScaled = clamp(midTarget * enterRamp);
    const highScaled = clamp(highTarget * enterRamp);
    const bAtk = 1 - Math.exp(-dt / 0.042);
    const bRel = 1 - Math.exp(-dt / 0.23);
    const mAtk = 1 - Math.exp(-dt / 0.075);
    const mRel = 1 - Math.exp(-dt / 0.32);
    const hAtk = 1 - Math.exp(-dt / 0.032);
    const hRel = 1 - Math.exp(-dt / 0.18);

    r.smoothBass += (bassTarget - r.smoothBass) * (bassTarget > r.smoothBass ? bAtk : bRel);
    r.smoothMid += (midScaled - r.smoothMid) * (midScaled > r.smoothMid ? mAtk : mRel);
    r.smoothHigh += (highScaled - r.smoothHigh) * (highScaled > r.smoothHigh ? hAtk : hRel);

    // 3) 單調遞增累積相位：沒音樂／靜音段時優雅煞停至完全靜止休息，有音樂才公轉、流動與合併！
    let targetMotion = 0;
    if (isAudioPlaying) {
      if (live) {
        const liveTotal = live.low + live.mid + live.high;
        targetMotion = liveTotal < 0.04 ? 0 : smooth((liveTotal - 0.04) / 0.16);
      } else {
        const trackTotal = s.low + s.pulse + s.spark;
        targetMotion = trackTotal < 0.05 ? 0 : smooth((trackTotal - 0.05) / 0.18);
      }
    }
    const motAtk = 1 - Math.exp(-dt / 0.08);
    const motRel = 1 - Math.exp(-dt / 0.42);
    r.smoothMotion += (targetMotion - r.smoothMotion) * (targetMotion > r.smoothMotion ? motAtk : motRel);

    // 節奏密度與速度偵測（緊咬 108 BPM 節奏快慢：慢拍從容漂流，副歌／密打段高速奔流）
    const rhythmPulse = isAudioPlaying && (
      (bassFlux > 0.020 && bassInstant > 0.14) ||
      (s.spark > 0.22) ||
      (r.smoothHigh > 0.30 && highTarget > r.smoothHigh + 0.03)
    );
    if (rhythmPulse && (nowMs - r.lastPulseMs > 95)) {
      const gapSec = Math.max(0.095, Math.min(1.5, (nowMs - r.lastPulseMs) / 1000));
      r.lastPulseMs = nowMs;
      // 拍距越短（節奏越快、鼓點越密）則 instantRate 越高
      const instantRate = clamp((1.20 - gapSec) / 0.85);
      r.beatDensity = clamp(r.beatDensity * 0.56 + instantRate * 0.64 + 0.20);
    } else {
      r.beatDensity *= Math.exp(-dt / 0.85);
    }
    const rhythmEnergy = clamp(r.beatDensity * 0.55 + r.smoothMid * 0.28 + r.smoothHigh * 0.26 + s.spark * 0.22 + s.merge * 0.18);
    const targetFlowRate = 0.55 + 2.45 * Math.pow(rhythmEnergy, 0.85) + 0.55 * r.smoothKick;
    const flowTau = targetFlowRate > r.tempoSpeed ? 0.14 : 0.48;
    r.tempoSpeed += (targetFlowRate - r.tempoSpeed) * (1 - Math.exp(-dt / flowTau));

    const motionScale = (s.reduced ? 0.30 : 1.0) * r.smoothMotion;
    r.orbitPhase += dt * (0.16 + 0.14 * s.merge + 0.20 * r.smoothMid + 0.14 * r.smoothKick) * motionScale;
    r.inflowPhase += dt * r.tempoSpeed * motionScale;
    r.cyclePhase += dt * (0.17 + 0.10 * s.merge + 0.10 * r.smoothBass) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uOrbitPhase.value = r.orbitPhase;
    wu.uInflowPhase.value = r.inflowPhase;
    wu.uCyclePhase.value = r.cyclePhase;
    // 計算三個副歌高潮的毫秒精準合體鎖定包絡（確保在 1:16 / 2:33 / 3:42 準時撞擊合體！）
    const mergerBurst = Math.max(
      smooth((s.time - 75.2) / 1.2) * (1 - smooth((s.time - 86.0) / 3.5)),
      smooth((s.time - 152.4) / 1.2) * (1 - smooth((s.time - 164.0) / 3.5)),
      smooth((s.time - 221.4) / 1.2) * (1 - smooth((s.time - 242.0) / 4.0))
    );
    wu.uMerge.value = s.merge;
    wu.uMergerBurst.value = mergerBurst;
    wu.uSwell.value = s.swell;
    wu.uDichroic.value = s.dichroic;
    wu.uBass.value = r.smoothBass;
    wu.uMid.value = r.smoothMid;
    wu.uHigh.value = r.smoothHigh;
    wu.uKick.value = r.smoothKick;
    wu.uShockR.value.set(r.shockR[0], r.shockR[1], r.shockR[2], r.shockR[3]);
    wu.uShockA.value.set(r.shockA[0], r.shockA[1], r.shockA[2], r.shockA[3]);
    wu.uSpec.value.set(r.specSmooth);
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();
