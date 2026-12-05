(() => {
  'use strict';
  const progress = document.getElementById('playerTimeTotal').parentElement;
  const control = document.createElement('div');
  control.id = 'hueVolumeControl';
  control.innerHTML = `
    <button type="button" id="btnPlayerVolume" aria-label="音量" aria-expanded="false" aria-controls="hueVolumePanel">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/><path data-sound d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-mute d="m16 10 4 4m0-4-4 4" hidden/>
      </svg>
    </button>
    <div id="hueVolumePanel" hidden>
      <div class="hue-volume-glass" aria-hidden="true"><div class="hue-volume-fill"></div></div>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="100" aria-label="音量" aria-orientation="vertical" aria-valuetext="100%">
    </div>`;
  progress.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {position:relative;flex:0 0 36px;height:0;margin-left:-6px;z-index:3}
    #btnPlayerVolume {position:absolute;right:-4px;top:-22px;display:grid;place-items:center;width:44px;height:44px;
      border:0;border-radius:50%;background:none;color:#64748b;cursor:pointer}
    #btnPlayerVolume::before {content:"";position:absolute;inset:8px;border:1px solid transparent;border-radius:50%;pointer-events:none}
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    #btnPlayerVolume[aria-expanded=true]::before {background:#e8eef5a6;border-color:#dce4ef}
    #btnPlayerVolume svg {position:relative;pointer-events:none}
    @media (hover:hover) {#btnPlayerVolume:hover {color:#0f172a}}
    #hueVolumePanel {--volume-height:clamp(112px,24vh,164px);--volume-target:44px;--volume-level:1;--volume-color:#e40012;
      position:absolute;right:-4px;bottom:calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) + 12px);
      width:var(--volume-target);height:var(--volume-height);color:#223047;
      animation:hueVolumeReveal .2s ease-out both}
    .hue-volume-glass {position:absolute;inset:0 8px;overflow:hidden;border-radius:999px;
      border:1px solid #ffffffb8;background:linear-gradient(155deg,#f8fbffe0,#c3cddaae 70%,#edf3f9bc);
      -webkit-backdrop-filter:blur(16px) saturate(1.12);
      backdrop-filter:blur(16px) saturate(1.12);
      box-shadow:inset 1px 1px 2px #ffffffad,0 6px 19px -6px #0f172a50;pointer-events:none}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    .hue-volume-fill {position:absolute;inset:auto 0 0;height:calc(100% * var(--volume-level));
      color:var(--volume-color);background:linear-gradient(180deg,#ffffff40,transparent 65%),currentColor;
      opacity:.42;transition:height .13s ease-out,color .35s ease}
    #hueVolumePanel svg {position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;
      bottom:7px;width:13px;height:13px;fill:none;stroke:currentColor;
      stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 1px #ffffff80)}
    #playerVolumeSlider {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);
      width:var(--volume-height);height:var(--volume-target);margin:0;opacity:0;cursor:ns-resize;touch-action:none;direction:ltr}
    #btnPlayerVolume:focus-visible {outline:2px solid #475569;outline-offset:1px}
    #hueVolumePanel:has(#playerVolumeSlider:focus-visible) .hue-volume-glass {outline:2px solid #64748b;outline-offset:2px}
    @keyframes hueVolumeReveal {from {opacity:0;transform:translateY(6px)} to {opacity:1;transform:translateY(0)}}
    @media (prefers-reduced-motion:reduce) {
      #hueVolumePanel {animation:none}
      .hue-volume-fill {transition:none}
    }
  `;
  document.head.appendChild(style);
  const button = control.querySelector('button');
  const panel = control.querySelector('#hueVolumePanel');
  const slider = panel.querySelector('input');
  function syncColor(track) {
    panel.style.setProperty('--volume-color', track?.color || '#e40012');
  }
  syncColor(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', e => syncColor(e.detail));
  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => {
    setOpen(panel.hidden);
    if (!panel.hidden) {
      window.__setMusicViewShelfOpen?.(false);
      slider.focus({preventScroll:true});
    }
  });
  slider.addEventListener('input', () => {
    const level = Number(slider.value) / 100;
    const percent = slider.value + '%';
    window.__hueSetVolume(level);
    slider.setAttribute('aria-valuetext', percent);
    panel.style.setProperty('--volume-level', level);
    control.querySelector('[data-sound]').toggleAttribute('hidden', level === 0);
    control.querySelector('[data-mute]').toggleAttribute('hidden', level !== 0);
  });
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !control.contains(e.target)) setOpen(false);
  });
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || panel.hidden) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    setOpen(false);
    button.focus({preventScroll:true});
  }, true);
})();
