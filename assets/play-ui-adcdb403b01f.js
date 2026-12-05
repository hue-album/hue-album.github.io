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

(() => {
  'use strict';
  // Cue times follow lyrics/01.lrc: first light, reaching, hunger, darkness, and the final embrace.
  const cues = [
    [0, 'glimmer', .28, .22], [43.16, 'light', .50, .36], [73.34, 'reach', .68, .55],
    [89.26, 'hunger', .87, .72], [104.27, 'void', .32, .48], [132.85, 'reach', .70, .57],
    [150.73, 'hunger', .88, .76], [175.67, 'reach', .68, .55], [201.67, 'embrace', .79, .86]
  ];
  let caustic;
  function makeCaustic() {
    const tile = document.createElement('canvas');
    tile.width = 256;
    tile.height = 128;
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(tile.width, tile.height);
    const bell = n => Math.exp(-n * n);
    for (let x = 0; x < tile.width; x++) {
      const u = x / (tile.width - 1);
      const mid = .49 + .12 * Math.sin(u * 9 - 1) + .06 * Math.sin(u * 21);
      const split = .035 + .11 * Math.pow(Math.sin(u * 8), 2);
      const taper = Math.sin(Math.PI * u) ** .65;
      for (let y = 0; y < tile.height; y++) {
        const d = y / tile.height - mid;
        const white = bell(d / .016) + .67 * bell((d + split) / .014);
        const rose = .52 * bell((d - .046) / .066);
        const violet = .43 * bell((d + split + .033) / .061);
        const haze = .19 * bell(d / .23);
        const density = white + rose + violet + haze;
        if (density < .004) continue;
        const i = (y * tile.width + x) * 4;
        pixels.data[i] = (255 * (white + haze) + 209 * rose + 153 * violet) / density;
        pixels.data[i + 1] = (255 * white + 221 * haze + 101 * rose + 130 * violet) / density;
        pixels.data[i + 2] = (255 * white + 227 * haze + 149 * rose + 208 * violet) / density;
        pixels.data[i + 3] = Math.min(1, density) * taper * 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return tile;
  }
  function sweepLight(ctx, x, y, width, height, angle, time, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.transform(1, Math.sin(time) * .10, Math.cos(time * .7) * .16, 1, 0, 0);
    ctx.globalAlpha = opacity;
    ctx.drawImage(caustic, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
  window.__drawHueCaustic = function (ctx, width, height, time, bass, reduced) {
    caustic ??= makeCaustic();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, spreadTo, warmthTo] = cues[index];
    const [, previous, spreadFrom, warmthFrom] = cues[Math.max(0, index - 1)];
    const t = Math.min(1, (time - start) / 5);
    const mix = t * t * (3 - 2 * t);
    const spread = spreadFrom + (spreadTo - spreadFrom) * mix;
    const warmth = warmthFrom + (warmthTo - warmthFrom) * mix;
    const voidMix = cue === 'void' ? mix : previous === 'void' ? 1 - mix : 0;
    const inward = name => name === 'hunger' || name === 'embrace' ? 1 : 0;
    const gather = inward(previous) + (inward(cue) - inward(previous)) * mix;
    const pulse = reduced ? .025 * Math.sin(time * .23) : bass * .22;
    const travel = reduced ? 0 : Math.sin(time * 1.27) * (.30 - gather * .15);
    const phase = reduced ? 0 : time * 1.06;
    const floorY = height * (window.__huePrismFloor?.() ?? .72);
    ctx.fillStyle = '#fcf9fb';
    ctx.fillRect(0, 0, width, height);
    sweepLight(ctx, width * (.48 + travel), floorY * (.37 + .08 * Math.sin(phase)),
      width * (1.40 + spread * .30 + pulse), floorY * (.52 + pulse - voidMix * .11),
      -.52 + gather * .15, phase, .57 + warmth * .24);
    sweepLight(ctx, width * (.65 - travel - gather * .13), floorY * (.54 - .07 * Math.cos(phase)),
      width * 1.22, floorY * .34, .28, -phase * .71, .32 + gather * .27 - voidMix * .16);
    const floor = ctx.createLinearGradient(0, floorY * .64, 0, floorY * .96);
    floor.addColorStop(0, 'rgba(255,255,255,0)');
    floor.addColorStop(1, '#ffffff');
    ctx.fillStyle = floor;
    ctx.fillRect(0, floorY * .64, width, height);
    return cue;
  };
})();
