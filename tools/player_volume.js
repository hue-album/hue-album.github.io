(() => {
  'use strict';
  const row = document.getElementById('btnPlayerRepeat').parentElement;
  row.classList.add('hue-transport-row');
  const control = document.createElement('div');
  control.id = 'hueVolumeControl';
  control.innerHTML = `
    <button type="button" id="btnPlayerVolume" aria-label="音量" aria-expanded="false" aria-controls="hueVolumePanel">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/><path data-sound d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-mute d="m16 10 4 4m0-4-4 4" hidden/>
      </svg>
    </button>
    <div id="hueVolumePanel" hidden>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="100" aria-label="音量百分比">
      <span aria-hidden="true">100%</span>
    </div>`;
  row.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #musicModeBottomBar .hue-transport-row {position:relative;padding-inline:44px;gap:clamp(8px,4vw,24px)}
    #hueVolumeControl {position:absolute;right:0;top:50%;transform:translateY(-50%)}
    #btnPlayerVolume {display:grid;place-items:center;width:44px;height:44px;border-radius:50%;color:#475569}
    #btnPlayerVolume:hover,#btnPlayerVolume[aria-expanded=true] {background:rgba(15,23,42,.07);color:#0f172a}
    #hueVolumePanel {position:absolute;right:0;bottom:calc(100% + 34px);display:flex;align-items:center;gap:8px;
      width:168px;padding:10px 12px;border:1px solid rgba(15,23,42,.09);border-radius:16px;
      background:rgba(255,255,255,.97);box-shadow:0 8px 28px rgba(15,23,42,.11);color:#0f172a}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    #playerVolumeSlider {appearance:none;min-width:0;flex:1;height:22px;background:transparent}
    #playerVolumeSlider::-webkit-slider-runnable-track {height:4px;border-radius:3px;background:#cbd5e1}
    #playerVolumeSlider::-webkit-slider-thumb {appearance:none;width:13px;height:13px;margin-top:-4.5px;border-radius:50%;background:#0f172a}
    #playerVolumeSlider::-moz-range-track {height:4px;border-radius:3px;background:#cbd5e1}
    #playerVolumeSlider::-moz-range-thumb {width:13px;height:13px;border:0;border-radius:50%;background:#0f172a}
    #hueVolumePanel span {width:34px;text-align:right;font-size:11px;font-variant-numeric:tabular-nums}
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
    if (!panel.hidden) slider.focus({preventScroll:true});
  });
  slider.addEventListener('input', () => {
    const percent = slider.value + '%';
    window.__hueSetVolume(Number(slider.value) / 100);
    slider.setAttribute('aria-valuetext', percent);
    panel.querySelector('span').textContent = percent;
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
