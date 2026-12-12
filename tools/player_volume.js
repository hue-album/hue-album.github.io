(() => {
  'use strict';
  const DEFAULT_VOLUME_PERCENT = 50;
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
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="${DEFAULT_VOLUME_PERCENT}" aria-label="音量" aria-orientation="vertical" aria-valuetext="${DEFAULT_VOLUME_PERCENT}%">
    </div>`;
  progress.appendChild(control);
  // Keep the existing controls, handlers and overlay visibility in one layout.
  const bar = progress.parentElement;
  const transport = document.getElementById('btnPlayerPlayPause').parentElement;
  transport.classList.add('hue-transport');
  bar.appendChild(transport);
  const playKey = document.getElementById('btnPlayerPlayPause');
  const glyph = document.createElement('span');
  glyph.className = 'hue-play-shape';
  glyph.setAttribute('aria-hidden', 'true');
  playKey.appendChild(glyph);
  const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let sampledAt = -1, baseline = 0, lastLevel = -1;
  window.__hueTransportBass = function (now, bass) {
    if (now - sampledAt < .04 || quietMotion.matches || playKey.getAttribute('aria-pressed') !== 'true') return;
    if (now - sampledAt > .5) baseline = bass;
    sampledAt = now;
    baseline += (bass - baseline) * .12;
    const level = Math.round(6 * Math.min(1, Math.max(0, bass - baseline) * 4 + bass * .32));
    if (level === lastLevel) return;
    lastLevel = level;
    playKey.style.setProperty('--hue-pulse', String(.06 + level * .035));
  };
  const layout = document.createElement('style');
  layout.id = 'huePlayerLayout';
  layout.textContent = `
    html body {
      --hue-bar-height:136px;
      --hue-aux-offset:26px;
      --hue-rail-y:65px;
      --hue-shelf-handle-center:calc(var(--hue-player-bottom) + var(--hue-bar-height) - var(--hue-aux-offset));
      --hue-shelf-center:var(--hue-shelf-handle-center);
      --hue-knob:7px;
      --hue-play-size:44px;
    }
    #musicModeBottomBar {
      height:var(--hue-bar-height);gap:0;justify-content:flex-end;
      width:540px;max-width:calc(100vw - 48px);
    }
    #musicModeBottomBar::before {
      content:"";position:absolute;pointer-events:none;z-index:-1;
      top:-22px;bottom:calc(0px - var(--hue-player-bottom));left:-24px;right:-24px;
      background:linear-gradient(transparent,rgba(255,255,255,.76) 53%,rgba(255,255,255,.94));
      opacity:.14;transition:opacity .5s ease;
      -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);
      mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);
    }
    body.hue-prism-active #musicModeBottomBar::before {opacity:.93}
    #musicModeBottomBar #playerProgressFill::before {
      content:"";position:absolute;top:0;bottom:0;left:0;right:0;border-radius:inherit;
      background:var(--hue-track-accent);opacity:.18;pointer-events:none;transition:background-color .45s;
    }
    #musicModeBottomBar .hue-seek-time {
      position:absolute;bottom:10px;transform:translateX(-50%);z-index:5;pointer-events:none;
      width:54px;line-height:23px;text-align:center;font-size:12px;font-variant-numeric:tabular-nums;
      color:#1e293b;background:rgba(255,255,255,.88);border-radius:14px;
      -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 2px 12px rgba(15,23,42,.13);
    }
    #musicModeBottomBar .spotify-progress-wrap {
      display:grid;position:absolute;left:0;top:var(--hue-rail-y);
      grid-template-columns:1fr 1fr;grid-template-rows:2.5px 16px;
      gap:8px 0;align-items:center;
    }
    #musicModeBottomBar .spotify-progress-wrap > * {margin:0}
    #musicModeBottomBar .hue-progress-side {
      position:absolute;top:calc(var(--hue-aux-offset) - var(--hue-rail-y));width:36px;
    }
    #musicModeBottomBar .is-left {left:4px}
    #musicModeBottomBar .is-right {right:4px}
    #musicModeBottomBar .spotify-progress-track {
      grid-row:1;grid-column:1 / 3;width:100%;height:2.5px!important;overflow:visible!important;
    }
    #musicModeBottomBar #playerProgressSlider {height:32px!important}
    #musicModeBottomBar #playerProgressFill::after {
      width:var(--hue-knob);height:var(--hue-knob);
      right:calc(var(--hue-knob) / -2);margin-top:calc(var(--hue-knob) / -2);
    }
    #musicModeBottomBar .spotify-progress-track.is-seeking #playerProgressFill::after {transform:scale(1.5);opacity:1}
    #musicModeBottomBar .spotify-progress-track:focus-within {box-shadow:0 0 0 3px rgba(100,116,139,.12)}
    #musicModeBottomBar #playerTimeCurrent,#musicModeBottomBar #playerTimeTotal {
      grid-row:2;font-size:11px;line-height:16px;font-variant-numeric:tabular-nums;
      width:auto;pointer-events:none;
    }
    #musicModeBottomBar #playerTimeCurrent {grid-column:1;text-align:left}
    #musicModeBottomBar #playerTimeTotal {grid-column:2;text-align:right}
    #musicModeBottomBar .hue-transport {display:flex;align-items:center;justify-content:space-between;width:100%;gap:0}
    #musicModeBottomBar .hue-transport button {
      display:flex;align-items:center;justify-content:center;margin:0;padding:0;width:44px;height:44px;
    }
    #musicModeBottomBar #btnPlayerPlayPause {width:var(--hue-play-size);height:var(--hue-play-size)}
    #musicModeBottomBar .hue-transport button svg {width:22px;height:22px}
    #musicModeBottomBar #btnPlayerShuffle svg,#musicModeBottomBar #btnPlayerRepeat svg {width:18px;height:18px}
    #musicModeBottomBar #btnPlayerShuffle[aria-pressed=true],#musicModeBottomBar #btnPlayerRepeat[aria-pressed=true] {
      color:var(--hue-track-accent,#e40012)!important;
    }
    #musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause):not([aria-pressed=true]) {color:#475569}
    #musicModeBottomBar .hue-transport button svg {stroke-linecap:round;stroke-linejoin:round;stroke-width:1.5}
    #musicModeBottomBar #btnPlayerPrev svg,#musicModeBottomBar #btnPlayerNext svg {width:25px;height:25px}
    #musicModeBottomBar #btnPlayerPlayPause {
      position:relative;transition:transform .32s cubic-bezier(.22,1.65,.42,1);
    }
    #musicModeBottomBar #btnPlayerPlayPause:active {transform:scale(.92);transition:transform .09s ease-out}
    #btnPlayerPlayPause::before {
      content:"";position:absolute;top:0;bottom:0;left:0;right:0;border-radius:50%;pointer-events:none;
      box-shadow:0 0 15px 4px var(--hue-track-accent);opacity:0;transition:opacity .15s,box-shadow .45s;
    }
    #btnPlayerPlayPause[aria-pressed=true]::before {opacity:var(--hue-pulse,.06)}
    @supports (clip-path:polygon(0 0,100% 0,0 100%)) {
      #musicModeBottomBar #btnPlayerPlayPause>svg {display:none}
      .hue-play-shape {position:relative;width:22px;height:22px;pointer-events:none}
      .hue-play-shape::before,.hue-play-shape::after {
        content:"";position:absolute;top:0;bottom:0;left:0;right:0;background:white;
        transition:clip-path .21s cubic-bezier(.3,0,.2,1);
      }
      .hue-play-shape::before {clip-path:polygon(28% 16%,54% 32%,54% 68%,28% 84%)}
      .hue-play-shape::after {clip-path:polygon(50% 29%,84% 50%,84% 50%,50% 71%)}
      [aria-pressed=true]>.hue-play-shape::before {clip-path:polygon(25% 20%,42% 20%,42% 80%,25% 80%)}
      [aria-pressed=true]>.hue-play-shape::after {clip-path:polygon(58% 20%,75% 20%,75% 80%,58% 80%)}
    }
    @media(prefers-reduced-motion:reduce) {
      #musicModeBottomBar #btnPlayerPlayPause {transform:none!important;transition:none!important}
      #btnPlayerPlayPause::before {display:none}
      .hue-play-shape::before,.hue-play-shape::after,#musicModeBottomBar::before,
      #musicModeBottomBar #playerProgressFill::after {transition:none}
    }
    @media(min-width:768px) {
      #musicModeBottomBar .hue-transport {width:88%;align-self:center}
    }
    @media(max-width:767px) {
      html body {--hue-bar-height:150px;--hue-rail-y:69px;--hue-knob:8px;--hue-play-size:46px}
      html body #musicModeBottomBar {width:calc(100vw - 48px)!important}
    }
    @media(max-height:600px) {
      html body {--hue-bar-height:124px;--hue-aux-offset:22px;--hue-rail-y:57px;--hue-play-size:44px;--hue-player-bottom: max(6px,env(safe-area-inset-bottom))}
      #musicModeBottomBar .spotify-progress-wrap {row-gap:5px}
    }
    @media(max-height:480px) and (max-width:767px) {
      html body.music-mode #musicModeLyricsFloat {height:92px!important}
      html body.music-mode #playerLyricsScroll {padding-top:24px!important;padding-bottom:24px!important}
    }
    @media(max-height:480px) and (min-width:768px) {
      html body.music-mode:not(.is-smart-tv) #musicModeLyricsFloat {top:12px;height:calc(100vh - 150px)}
      html body.music-mode #playerLyricsScroll {padding:14vh 4px!important}
      html body.music-mode .ig-lyric-line.active {font-size:18px!important}
    }
    body.is-smart-tv #musicModeBottomBar {max-width:64vw}
  `;
  document.head.appendChild(layout);

  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {--volume-height:136px;--volume-target:44px;
      --volume-slider-height:var(--volume-height);--volume-level:${DEFAULT_VOLUME_PERCENT / 100};--volume-color:#e40012}
    @supports (height:clamp(1px,2vh,3px)) {
      #hueVolumeControl {--volume-height:clamp(112px,24vh,164px)}
    }
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    .hue-progress-button {color:#475569}
    .hue-progress-button svg {width:18px;height:18px;stroke-width:1.5;transition:transform .16s ease}
    .hue-progress-button:active svg {transform:scale(.91)}
    .hue-progress-glass {opacity:0;transition:opacity .18s ease,height .28s cubic-bezier(.22,1,.36,1)}
    @media (hover:hover) and (pointer:fine) {
      .hue-progress-side:hover .hue-progress-glass {opacity:.32}
    }
    #hueVolumeControl.is-open .hue-volume-glass {opacity:1}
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
    #hueVolumeControl.is-open:focus-within .hue-volume-glass {outline:1px solid #64748b;outline-offset:1px}
    @keyframes hueVolumeHitArea {from {clip-path:inset(100% 0 0)} to {clip-path:inset(0)}}
    @media (prefers-reduced-motion:reduce) {
      #hueVolumePanel {animation:none}
      .hue-progress-glass,.hue-progress-button svg,.hue-volume-fill {transition:none}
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
