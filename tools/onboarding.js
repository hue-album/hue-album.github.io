/* One visible guide, bounded repeat visits, no animation loop or polling timer. */
(() => {
  'use strict';
  const body = document.body, KEY = 'hue_guides_v2', LIMIT = 3, MS = 8000;
  const rgb = document.getElementById('btnTopShelfToggle');
  const tilt = document.getElementById('mobileCoverTiltHint');
  const align = document.getElementById('rgbLightboxHint');
  const drawer = document.getElementById('playerTrackListDrawer');
  const viewButton = document.getElementById('btnMusicViewHandle');
  const shelfButton = document.getElementById('btnBottomShelfToggle');
  const guideStyle = document.createElement('style');
  guideStyle.textContent = `
    .hue-action-guide{position:fixed;left:50%;bottom:calc(var(--hue-shelf-handle-center) + 21px);
      transform:translateX(-50%);display:none;align-items:center;justify-content:center;
      z-index:61;pointer-events:none;color:#475569;filter:drop-shadow(0 1px 3px white)}
    .hue-action-guide.show{display:flex;animation:hueGuideFade 2.4s ease both}
    .hue-action-guide svg{width:22px;height:22px;overflow:visible;fill:none;stroke:currentColor;
      stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
    .hue-action-guide.show .top{animation:hueGuideLift 2.4s ease both}
    .hue-action-guide.show .next{animation:hueGuideSwap 2.4s ease both}
    .hue-action-guide.show .first{animation:hueGuideSwap 2.4s ease reverse both}
    @keyframes hueGuideLift{0%,100%{transform:translateY(0)}40%,65%{transform:translateY(-4px)}}
    @keyframes hueGuideSwap{0%,42%{opacity:0;transform:translateY(3px)}58%,100%{opacity:1;transform:none}}
    @keyframes hueGuideFade{0%,100%{opacity:0}16%,82%{opacity:1}}
    @media(prefers-reduced-motion:reduce){
      .hue-action-guide.show,.hue-action-guide.show svg *{animation:none!important}
      .hue-action-guide .first{display:none}
    }`;
  document.head.appendChild(guideStyle);
  function hint(paths) {
    const node = document.createElement('span');
    node.className = 'hue-action-guide';
    node.setAttribute('aria-hidden','true');
    node.innerHTML = '<svg viewBox="0 0 24 24">'+paths+'</svg>';
    body.appendChild(node);
    return node;
  }
  const shelf = hint('<path class="top" d="M3 8l9-5 9 5-9 5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/>');
  const view = hint('<g class="first"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M7 11a5 5 0 0 1 4-4"/></g><path class="next" d="M12 6Q7 3 2 6v13q5-3 10 0 5-3 10 0V6q-5-3-10 0v13"/>');
  const els = {rgb, tilt, align, shelf, view}, classes = {rgb:'rgb-discover-visible',tilt:'is-visible',align:'is-visible',shelf:'show',view:'show'};
  let rotated = false, drag = null, musicSince = null;
  function canHint() {
    return document.hasFocus() && !document.hidden && innerHeight >= 520 &&
      !body.matches('.gate-locked,.gate-revealing,.hue-idle-ui,.rgb-lightbox-open,.top-bar-open,.bottom-bar-open') &&
      (!drawer || drawer.classList.contains('hidden')) && !document.querySelector('#hueVolumeControl.is-open');
  }
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
  const records = {};
  ['rgb','tilt','shelf','view'].forEach(k => {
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
    active.end = setTimeout(() => { stop(); plan(400); },name === 'view' || name === 'shelf' ? 2400 : MS);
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
    const music = body.classList.contains('music-mode');
    if (!music) musicSince = null;
    else if (musicSince === null) musicSince = performance.now();
    if (body.classList.contains('bottom-bar-open')) complete('shelf');
    const viewOpen = viewButton.getAttribute('aria-expanded') === 'true';
    if (music && (body.classList.contains('hue-prism-only') || window.__mobileMusicView === 'pet')) complete('view');
    if (active && active.name === 'shelf' && !canHint()) stop();
    if (active && (active.name === 'align' ? !lightbox :
        active.name === 'view' ? !music || viewOpen || !canHint() : !isHome())) stop();
    if (active) return;
    if (lightbox) { if (!offered.align) start('align'); return; }
    if (music && !viewOpen && !heldPointers.size && canHint() && !offered.view && !records.view.done && records.view.shown < 1) {
      const delay = Math.max(musicSince+1800,quietUntil)-performance.now();
      if (delay > 0) plan(delay);
      else if (innerWidth < 768 || viewButton.matches(':hover,:focus-visible')) start('view');
      return;
    }
    if (!isHome() || heldPointers.size || unlockAt === null) return;
    const delay = Math.max(unlockAt+2000,quietUntil)-performance.now();
    if (delay > 0) { plan(delay); return; }
    if (!offered.rgb && !records.rgb.done && records.rgb.shown < LIMIT) { start('rgb'); return; }
    if (!offered.tilt && !records.tilt.done && records.tilt.shown < LIMIT && front()) { start('tilt'); return; }
    if (rotated && canHint() && !records.shelf.done && records.shelf.shown < 1 && !offered.shelf &&
        !(offered.rgb && offered.tilt) && shelfButton.getClientRects().length) start('shelf');
  }
  const views = document.getElementById('mobileViewSwitcher');
  new MutationObserver(refresh).observe(views,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  viewButton.addEventListener('pointerenter',refresh);
  viewButton.addEventListener('focus',refresh);
  new MutationObserver(refresh).observe(viewButton,{attributes:true,attributeFilter:['aria-expanded']});
  addEventListener('pointerdown',e => {
    drag = isHome() && e.target === (window.hueViewer && window.hueViewer.renderer.domElement) ?
      {x:e.clientX,y:e.clientY,id:e.pointerId} : null;
  },true);
  addEventListener('pointerup',e => {
    if (drag && drag.id===e.pointerId && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>24) rotated=true;
    drag=null;
  },true);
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
