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
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/></svg>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="100" aria-label="音量" aria-valuetext="100%">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>
    </div>`;
  progress.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {position:relative;flex:0 0 36px;height:0;margin-left:-6px;z-index:3}
    #btnPlayerVolume {position:absolute;right:-4px;top:-22px;display:grid;place-items:center;width:44px;height:44px;
      border:0;border-radius:50%;background:none;color:#64748b;cursor:pointer}
    #btnPlayerVolume::before {content:"";position:absolute;inset:8px;border:1px solid transparent;border-radius:50%;pointer-events:none}
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    #btnPlayerVolume[aria-expanded=true]::before {background:#eef1f5;border-color:#e2e8f0}
    #btnPlayerVolume svg {position:relative;pointer-events:none}
    @media (hover:hover) {#btnPlayerVolume:hover {color:#0f172a}}
    #hueVolumePanel {position:absolute;right:0;bottom:calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) + 12px);
      display:flex;align-items:center;gap:10px;
      width:184px;padding:4px 13px;border:1px solid #e5e9ef;border-radius:999px;
      background:linear-gradient(#fff,#f7f8fa);box-shadow:0 8px 26px -9px rgba(15,23,42,.25);color:#64748b}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    #hueVolumePanel svg {flex:0 0 14px;width:14px;height:14px;fill:none;stroke:currentColor;
      stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
    #playerVolumeSlider {--volume-fill:100%;--volume-track:linear-gradient(to right,#334155 var(--volume-fill),#dce1e8 var(--volume-fill));
      appearance:none;min-width:0;flex:1;height:38px;background:transparent;cursor:pointer}
    #playerVolumeSlider::-webkit-slider-runnable-track {height:4px;border-radius:99px;background:var(--volume-track)}
    #playerVolumeSlider::-webkit-slider-thumb {appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:#334155}
    #playerVolumeSlider::-moz-range-track {height:4px;border-radius:99px;background:var(--volume-track)}
    #playerVolumeSlider::-moz-range-thumb {width:14px;height:14px;border:0;border-radius:50%;background:#334155}
    #btnPlayerVolume:focus-visible,#playerVolumeSlider:focus-visible {outline:2px solid #475569;outline-offset:1px}
  `;
  document.head.appendChild(style);
  const button = control.querySelector('button');
  const panel = control.querySelector('#hueVolumePanel');
  const slider = panel.querySelector('input');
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
    const percent = slider.value + '%';
    window.__hueSetVolume(Number(slider.value) / 100);
    slider.setAttribute('aria-valuetext', percent);
    slider.style.setProperty('--volume-fill', percent);
    control.querySelector('[data-sound]').toggleAttribute('hidden', slider.value === '0');
    control.querySelector('[data-mute]').toggleAttribute('hidden', slider.value !== '0');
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
