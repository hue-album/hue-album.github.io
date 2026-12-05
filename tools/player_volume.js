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
      <div class="hue-volume-liquid" aria-hidden="true"></div>
      <span class="hue-volume-value" aria-hidden="true">100%</span>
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
    #hueVolumePanel {--volume-height:clamp(112px,24vh,174px);--volume-width:54px;--volume-level:1;--volume-color:#e40012;
      position:absolute;right:0;bottom:calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) + 12px);
      width:var(--volume-width);height:var(--volume-height);overflow:hidden;isolation:isolate;
      border:1px solid #ffffffb8;border-radius:999px;color:#223047;
      background:
        repeating-linear-gradient(126deg,#ffffff14 0 1px,transparent 1px 3px),
        radial-gradient(ellipse at 18% 4%,#ffffffa8,transparent 63%),
        linear-gradient(154deg,#ecf2f8d9,#bbc8d6a6 54%,#f2f5f9b8);
      -webkit-backdrop-filter:blur(16px) saturate(1.24);
      backdrop-filter:blur(16px) saturate(1.24);
      box-shadow:inset 1px 1px 2px #ffffffce,inset -1px -1px 3px #52658024,0 11px 28px -9px #0f172a55;
      animation:hueVolumeReveal .2s ease-out both}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    .hue-volume-liquid {position:absolute;inset:auto 0 0; height:calc(10px + (100% - 25px) * var(--volume-level));
      color:var(--volume-color);overflow:hidden;pointer-events:none;opacity:1;
      background:linear-gradient(0deg,#182b4c33,transparent 44%,#ffffff42 72%,transparent 96%);
      transition:height .16s ease-out,color .42s ease,opacity .16s ease}
    .hue-volume-liquid::before {content:"";position:absolute;inset:8px 0 0;background:currentColor;opacity:.56;filter:blur(3px);z-index:-1}
    .hue-volume-liquid::after {content:"";position:absolute;top:4px;left:-24%;width:148%;height:15px;
      background:linear-gradient(105deg,#ffffffb8,#ffffff35 64%),currentColor;border-radius:46% 54% 35% 40%;
      opacity:.64;filter:blur(2px);
      transform-origin:center;animation:hueVolumeWave 2.8s ease-in-out infinite alternate}
    #hueVolumePanel[data-empty] .hue-volume-liquid {opacity:0}
    #hueVolumePanel[data-empty] .hue-volume-liquid::after {animation-play-state:paused}
    .hue-volume-value,#hueVolumePanel svg {position:absolute;left:50%;transform:translateX(-50%);pointer-events:none}
    .hue-volume-value {top:11px;font:650 10px/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px #ffffffa6}
    #hueVolumePanel svg {bottom:9px;width:16px;height:16px;fill:none;stroke:currentColor;
      stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 1px #ffffff80)}
    #playerVolumeSlider {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);
      width:var(--volume-height);height:var(--volume-width);margin:0;opacity:0;cursor:ns-resize;touch-action:none;direction:ltr}
    #btnPlayerVolume:focus-visible {outline:2px solid #475569;outline-offset:1px}
    #hueVolumePanel:has(#playerVolumeSlider:focus-visible) {outline:2px solid #64748b;outline-offset:3px}
    @keyframes hueVolumeReveal {from {opacity:0;transform:translateY(6px)} to {opacity:1;transform:translateY(0)}}
    @keyframes hueVolumeWave {from {transform:translate(-7%,1px) rotate(-5deg)} to {transform:translate(7%,-4px) rotate(6deg)}}
    @media (prefers-reduced-motion:reduce) {
      #hueVolumePanel,.hue-volume-liquid::after {animation:none}
      .hue-volume-liquid {transition:none}
    }
  `;
  document.head.appendChild(style);
  const button = control.querySelector('button');
  const panel = control.querySelector('#hueVolumePanel');
  const slider = panel.querySelector('input');
  const valueLabel = panel.querySelector('.hue-volume-value');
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
    valueLabel.textContent = percent;
    panel.style.setProperty('--volume-level', level);
    panel.toggleAttribute('data-empty', level === 0);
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
