(() => {
  'use strict';
  const progress = document.getElementById('playerTimeTotal').parentElement;
  const control = document.createElement('div');
  control.id = 'hueVolumeControl';
  control.innerHTML = `
    <div class="hue-volume-glass" aria-hidden="true"><div class="hue-volume-fill"></div></div>
    <button type="button" id="btnPlayerVolume" aria-label="音量" aria-expanded="false" aria-controls="hueVolumePanel">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/><path data-sound d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-mute d="m16 10 4 4m0-4-4 4" hidden/>
      </svg>
    </button>
    <div id="hueVolumePanel" hidden>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="100" aria-label="音量" aria-orientation="vertical" aria-valuetext="100%">
    </div>`;
  progress.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {--volume-height:clamp(112px,24vh,164px);--volume-target:44px;--volume-width:28px;
      --volume-slider-height:calc(var(--volume-height) - 36px);--volume-level:1;--volume-color:#e40012;
      position:relative;flex:0 0 36px;height:0;margin-left:-6px;z-index:3}
    #btnPlayerVolume {position:absolute;right:-4px;top:-22px;z-index:2;display:grid;place-items:center;
      width:var(--volume-target);height:var(--volume-target);border:0;border-radius:50%;background:none;color:#64748b;cursor:pointer}
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    #btnPlayerVolume svg {pointer-events:none}
    @media (hover:hover) {#btnPlayerVolume:hover {color:#0f172a}}
    .hue-volume-glass {position:absolute;right:4px;bottom:-14px;width:var(--volume-width);height:var(--volume-width);
      overflow:hidden;border-radius:999px;
      border:1px solid #ffffffb8;background:linear-gradient(155deg,#f8fbffe0,#c3cddaae 70%,#edf3f9bc);
      -webkit-backdrop-filter:blur(16px) saturate(1.12);
      backdrop-filter:blur(16px) saturate(1.12);
      box-shadow:inset 1px 1px 2px #ffffffad,0 6px 19px -6px #0f172a50;pointer-events:none;
      transition:height .28s cubic-bezier(.22,1,.36,1)}
    #hueVolumeControl:has(#btnPlayerVolume[aria-expanded=true]) .hue-volume-glass {height:var(--volume-height)}
    #hueVolumePanel {position:absolute;right:-4px;bottom:22px;width:var(--volume-target);height:var(--volume-slider-height);
      animation:hueVolumeHitArea .28s cubic-bezier(.22,1,.36,1) both}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    .hue-volume-fill {position:absolute;inset:auto 0 0;height:calc(35px + (100% - 35px) * var(--volume-level));
      color:var(--volume-color);background:linear-gradient(180deg,#ffffff40,transparent 65%),currentColor;
      opacity:0;transition:height .13s ease-out,color .35s ease,opacity .16s ease}
    #hueVolumeControl:not([data-empty]):has(#btnPlayerVolume[aria-expanded=true]) .hue-volume-fill {opacity:.42}
    #playerVolumeSlider {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);
      width:var(--volume-slider-height);height:var(--volume-target);margin:0;opacity:0;cursor:ns-resize;touch-action:none;direction:ltr}
    #btnPlayerVolume:focus-visible {outline:2px solid #475569;outline-offset:1px}
    #hueVolumeControl:has(#playerVolumeSlider:focus-visible) .hue-volume-glass {outline:2px solid #64748b;outline-offset:2px}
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
  function syncColor(track) {
    control.style.setProperty('--volume-color', track?.color || '#e40012');
  }
  syncColor(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', e => syncColor(e.detail));
  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    syncButtonLabel();
  }
  function syncButtonLabel() {
    button.setAttribute('aria-label', panel.hidden ? '音量' : slider.value === '0' ? '恢復音量' : '靜音');
  }
  function applyVolume() {
    const percent = Number(slider.value);
    const level = percent / 100;
    if (percent > 0) lastAudiblePercent = percent;
    window.__hueSetVolume(level);
    slider.setAttribute('aria-valuetext', `${percent}%`);
    control.style.setProperty('--volume-level', level);
    control.toggleAttribute('data-empty', level === 0);
    soundIcon.toggleAttribute('hidden', level === 0);
    muteIcon.toggleAttribute('hidden', level !== 0);
    syncButtonLabel();
  }
  button.addEventListener('click', () => {
    if (panel.hidden) {
      setOpen(true);
      window.__setMusicViewShelfOpen?.(false);
      slider.focus({preventScroll:true});
    } else {
      slider.value = slider.value === '0' ? lastAudiblePercent : 0;
      applyVolume();
    }
  });
  slider.addEventListener('input', applyVolume);
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !control.contains(e.target)) setOpen(false);
  });
  window.__hueDismissVolume = () => {
    if (panel.hidden) return false;
    setOpen(false);
    button.focus({preventScroll:true});
    return true;
  };
})();
