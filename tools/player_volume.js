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
