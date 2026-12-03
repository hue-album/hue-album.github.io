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
