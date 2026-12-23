
(function(){
  window.__hueStatus=function(message){
    var el=document.getElementById('hueStatus');
    if(!el){
      el=document.createElement('div');el.id='hueStatus';el.setAttribute('role','status');
      el.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);background:white;color:#344461;font-size:13px;border-radius:15px;padding:8px 15px;z-index:99999;pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent=message;clearTimeout(el.timer);
    el.timer=setTimeout(function(){el.remove();},4500);
  };
  var pending,nextAttempt=0;
  window.__hueLoadFx=function(){
    if(window.__hueLyricsOnly)return Promise.resolve(false);
    if(Date.now()<nextAttempt)return Promise.resolve(false);
    if(!pending)pending=new Promise(function(done){
      function load(attempt){
        var tag=document.createElement('script');
        tag.src="assets/play-fx-5bdbc6d1281d.js";
        tag.onload=function(){done(!!window.__hueBackdropDraw);};
        tag.onerror=function(){
          tag.remove();
          if(attempt<2){setTimeout(function(){load(attempt+1);},600*(attempt+1));return;}
          nextAttempt=Date.now()+15000;pending=null;done(false);
          window.__hueStatus('特效載入失敗，音樂可繼續播放');
        };
        document.head.appendChild(tag);
      }
      load(0);
    });
    return pending;
  };
  window.addEventListener('online',function(){
    nextAttempt=0;
    if(!window.__hueLite&&window.__hueGLCanvas)window.__hueLoadFx();
  });

  if(window.__hueGLCanvas && !window.__hueLite)window.__hueLoadFx();
  // Sample delivered frames only while continuous rendering is expected.
  var last=0, since=0, frames=0, slow=0, grace=0;
  function reset(){last=since=frames=slow=0;grace=performance.now()+2000;}
  ['visibilitychange','hue:trackchange','seeking','seeked','playing','pause'].forEach(function(ev){
    document.addEventListener(ev,reset,true);
  });
  reset();
  window.__hueSampleFrame=function(t,moving){
    if(window.__hueLite||window.__hueForceFull)return;
    var audio=window.audioPlayer;
    if(!moving||document.hidden||!audio||audio.paused||audio.seeking||audio.readyState<3||t<grace||
       t-last>250||!last){since=last=t;frames=slow=0;return;}
    last=t;
    frames++;
    if(t-since<1000)return;
    slow=frames*1000<24*(t-since)?slow+t-since:0;
    since=t;frames=0;
    if(slow<5000)return;
    window.__hueLite=true;
    document.documentElement.classList.add('hue-lite');
    if(document.body.classList.contains('hue-prism-only')&&window.setMobileMusicView)window.setMobileMusicView('cd');
    if(window.__hueScreensaver)window.__hueScreensaver.setFxOff(true);
    if(window.__syncHueMobileDpr)window.__syncHueMobileDpr();
    if(window.__wakeHue3D)window.__wakeHue3D(450);
  };
})();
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
    [['btnTopShelfToggle','rgbLightboxBar','top-bar-open']].forEach(([id,target,state]) => {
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


    if (music && (body.classList.contains('hue-prism-only') || window.__mobileMusicView === 'pet')) complete('view');
    if (active && active.name === 'shelf' && !canHint()) stop();
    if (active && (active.name === 'align' ? !lightbox :
        active.name === 'view' ? !music || !canHint() : !isHome())) stop();
    if (active) return;
    if (lightbox) { if (!offered.align) start('align'); return; }
    if (music && !heldPointers.size && canHint() && !offered.view && !records.view.done && records.view.shown < 1) {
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
  shelfButton.addEventListener('click', () => complete('shelf'));
  const views = document.getElementById('mobileViewSwitcher');
  new MutationObserver(refresh).observe(views,{attributes:true,attributeFilter:['data-selected']});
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

(() => {
  'use strict';
  const DEFAULT_VOLUME_PERCENT = 50;
  const progress = document.getElementById('playerTimeTotal').parentElement;
  const control = document.createElement('div');
  control.id = 'hueVolumeControl';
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
  // Keep the existing controls, handlers and overlay visibility in one layout.
  const bar = progress.parentElement;
  const transport = document.getElementById('btnPlayerPlayPause').parentElement;
  transport.classList.add('hue-transport');
  transport.prepend(control);
  bar.appendChild(transport);
  // The effects camera resets __mobileMusicView, so remember the source before entering.
  const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let returnView = 'home', returnFx = false, returnDisabled = false;
  function currentView() {
    const body = document.body.classList;
    if (!body.contains('music-mode')) return 'home';
    if (body.contains('hue-prism-only')) return 'prism';
    return window.__mobileMusicView === 'pet' ? 'pet' : 'cd';
  }
  const menu = document.getElementById('mobileViewSwitcher');
  const handle = document.getElementById('btnMusicViewHandle');
  const choices = Array.from(document.getElementById('musicOrbIcons').content.querySelectorAll('[data-view]'));
  const homeHandle=document.getElementById('btnBottomShelfToggle');
  const labels={captions:'字幕',cd:'CD',pet:'歌詞本',fx:'背景特效'};
  const keys={};
  // Follow the live line, including instrumental gaps and track 09's swallowed ink.
  const captionWash=document.createElement('div');
  captionWash.id='hueCaptionWash';
  captionWash.setAttribute('aria-hidden','true');
  document.body.appendChild(captionWash);
  const scrollInk=document.getElementById('playerLyricsScroll');
  function syncCaptionWash(){
    const ink=scrollInk.querySelector('.ig-lyric-line.active:not([data-devoured])');
    captionWash.classList.toggle('has-ink',!!ink && !!ink.textContent.trim());
  }
  if(scrollInk){
    new MutationObserver(syncCaptionWash).observe(scrollInk,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-devoured']});
    syncCaptionWash();
  }
  const body=document.body.classList;
  function showView(id) {
    if (window.__hueDismissVolume) window.__hueDismissVolume();
    const drawer=document.getElementById('playerTrackListDrawer');
    if(drawer)drawer.classList.add('hidden');
    if(id==='home')window.setMusicMode(false);
    else {
      if(currentView()==='home' && id!=='prism')window.setMusicMode(true);
      window.setMobileMusicView(id);
    }
  }
  function syncControls(){
    const view=currentView(),sv=window.__hueScreensaver;
    if(view!=='prism')returnView=view;
    const fx=body.contains('hue-prism-active');
    const state={cd:view==='cd',pet:view==='pet',captions:(view!=='home'||body.contains('hue-captions-set'))&&!body.contains('hue-visual-only'),fx};
    Object.keys(keys).forEach(id=>keys[id].setAttribute('aria-pressed',String(state[id])));
    [handle,homeHandle].forEach(h=>{
      h.title=view==='prism'?'返回'+(labels[returnView]||'專輯首頁'):'第三視角與專輯角度';
      h.setAttribute('aria-label',h.title);
    });
    handle.classList.toggle('is-third',view==='prism');
    if(view!=='prism'||body.contains('hue-idle-ui')||body.contains('rgb-lightbox-open'))closeAngles();
  }
  function activate(id){
    const sv=window.__hueScreensaver,view=currentView();
    if(id==='captions'){
      const hide=keys.captions.getAttribute('aria-pressed')==='true';
      body.add('hue-captions-set');
      body.toggle('hue-visual-only',hide);
      if(!hide && window.__hueRefreshLyrics)window.__hueRefreshLyrics();
    }else if(id==='fx'){
      if(!sv)return;
      if(body.contains('hue-prism-active')){
        sv.setFxOff(true);
      }else{
        sv.setFxOff(false);
        sv.startPrism({keepUI:true});
      }
      // Explicit effect choices take precedence over the saved state when returning.
      if(view==='prism'){
        returnFx=body.contains('hue-prism-active');
        returnDisabled=sv.isFxOff();
      }
    }else if(view!==id)showView(id);
    syncControls();
  }
  ['captions','cd','pet','fx'].forEach((id,i)=>{
    const key=document.createElement('button');
    key.type='button';
    key.className='hue-view-orb '+['aux-toggle aux-caption','orb-left','orb-right','aux-toggle aux-fx'][i];
    key.dataset.option=id;
    key.title=labels[id];
    key.setAttribute('aria-label',labels[id]);
    const source=choices.find(x=>x.dataset.view===id)||choices[2];
    const icon=source.querySelector('svg').cloneNode(true);
    icon.removeAttribute('class');
    icon.setAttribute('aria-hidden','true');
    if(id==='captions')icon.innerHTML='<rect x="2" y="4.5" width="20" height="15" rx="3"/><path stroke-linecap="round" d="M6 11h3m3 0h6M6 15h7m3 0h2"/>';
    if(id==='fx')icon.setAttribute('viewBox','1.5 0 24 24');
    if(i===1||i===2)key.innerHTML='<span class="orb-glow"></span>';
    key.appendChild(icon);
    key.addEventListener('click',e=>{e.stopPropagation();activate(id);});
    keys[id]=key;
    bar.insertBefore(key,i<2?handle:transport);
  });
  const tray=document.createElement('div');
  tray.className='hue-angles';
  tray.id='hueAngles';
  tray.setAttribute('role','group');
  tray.setAttribute('aria-label','專輯展示角度');
  bar.insertBefore(tray,handle.nextSibling);
  let timer;
  function closeAngles(){
    clearTimeout(timer);
    tray.inert=true;
    tray.classList.remove('shown');
    handle.setAttribute('aria-expanded','false');
    homeHandle.setAttribute('aria-expanded','false');
  }
  function armAngles(){
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(tray.contains(document.activeElement))handle.focus({preventScroll:true});
      closeAngles();
    },3000);
  }
  const angleLabels = {
    assembled:'專輯封面', pullout:'抽出內盒', unfold:'展開專輯', exploded:'立體分解',
    exploded_h:'水平分解', petfold:'扇形歌詞本', knolling:'平鋪展示',
    back_cd:'背面與光碟', fan_orbit:'扇形環繞'
  };
  document.querySelectorAll('#floatingDock .mode-btn[data-mode]').forEach(source=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.angle=source.dataset.mode;
    b.title=angleLabels[source.dataset.mode] || source.getAttribute('aria-label') || '專輯視角';
    b.setAttribute('aria-label',b.title);
    const svg=source.querySelector('svg').cloneNode(true);
    svg.removeAttribute('class');
    svg.setAttribute('aria-hidden','true');
    b.appendChild(svg);
    b.addEventListener('click',e=>{
      e.stopPropagation();
      closeAngles();
      showView('home');
      source.click();
      if(!e.detail)homeHandle.focus({preventScroll:true});
    });
    tray.appendChild(b);
  });
  function openThird(e){
    e.stopPropagation();
    const sv=window.__hueScreensaver;
    if(!sv)return;
    if(currentView()==='prism'){
      closeAngles();
      showView(returnView);
      if(!returnFx)sv.stopPrism(true);
      if(returnDisabled)sv.setFxOff(true);
      syncControls();
      if(!e.detail)(returnView==='home'?homeHandle:handle).focus({preventScroll:true});
      return;
    }
    returnView=currentView();
    returnFx=body.contains('hue-prism-active');
    returnDisabled=sv.isFxOff();
    sv.setFxOff(false);
    showView('prism');
    syncControls();
    if(currentView()!=='prism')return;
    tray.inert=false;
    tray.classList.add('shown');
    handle.setAttribute('aria-expanded','true');
    if(!e.detail)tray.firstElementChild.focus({preventScroll:true});
    armAngles();
  }
  [homeHandle,handle].forEach(h=>{
    h.setAttribute('aria-controls',tray.id);
    h.addEventListener('click',openThird);
  });
  document.addEventListener('pointerdown',e=>{
    if(!tray.contains(e.target)&&!handle.contains(e.target)&&!homeHandle.contains(e.target))closeAngles();
  },true);
  tray.addEventListener('focusin',armAngles);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&tray.classList.contains('shown')){
      e.stopImmediatePropagation();e.preventDefault();closeAngles();handle.focus({preventScroll:true});
    }
  },true);
  const viewObserver=new MutationObserver(syncControls);
  viewObserver.observe(menu,{attributes:true,attributeFilter:['data-selected']});
  viewObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  syncControls();
  const playKey = document.getElementById('btnPlayerPlayPause');
  const glyph = document.createElement('span');
  glyph.className = 'hue-play-shape';
  glyph.setAttribute('aria-hidden', 'true');
  playKey.appendChild(glyph);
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
      top:-22px;bottom:calc(0px - var(--hue-player-bottom));left:calc(50% - 50vw);right:calc(50% - 50vw);
      background:linear-gradient(transparent,rgba(255,255,255,.76) 53%,rgba(255,255,255,.94));
      opacity:.14;transition:opacity .5s ease;
    }
    body.hue-prism-active #musicModeBottomBar::before {
      top:-64px;
      opacity:.93;
      background:linear-gradient(transparent,rgba(248,251,253,.16) 36%,rgba(248,251,253,.52) 72%,rgba(248,251,253,.78));
    }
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
    #musicModeBottomBar #hueVolumeControl {
      position:relative;flex:0 0 44px;height:44px;z-index:12;
    }
    #musicModeBottomBar #btnPlayerVolume {left:0;top:0}
    #hueVolumeControl .hue-volume-glass {bottom:8px;left:8px}
    body.hue-captions-set:not(.music-mode) #playerLyricsScroll .ig-lyric-line.active {
      text-shadow:0 0 2px white,0 0 5px white,0 0 10px white,0 1px 16px white;
    }
    body.hue-captions-set:not(.music-mode) #playerLyricsScroll {
      position:fixed;left:clamp(24px,6.5vw,96px);top:16vh;width:clamp(260px,34vw,440px);
      height:calc(84vh - var(--hue-shelf-center) - 38px);padding:18vh 4px;
      pointer-events:auto;
    }
    @media(max-width:767px){
      body.hue-captions-set:not(.music-mode) #playerLyricsScroll {
        left:16px;right:16px;width:auto;top:auto;bottom:calc(var(--hue-shelf-center) + 32px);
        height:clamp(110px,24vh,185px);padding:clamp(30px,7vh,62px) 10px!important;
      }
    }
    @media(min-width:768px){
      body:not(.tv-dark-bg) #playerLyricsScroll .ig-lyric-line.active {
        text-shadow:0 0 2px #fff,0 0 5px #fff,0 0 12px rgba(255,255,255,.92);
      }
    }
    #hueCaptionWash {
      position:fixed;left:0;bottom:0;width:100%;height:100%;pointer-events:none;
      z-index:29;opacity:0;transition:opacity 1s ease;
      background:radial-gradient(ellipse clamp(240px,28vw,415px) 30% at clamp(125px,19vw,263px) 47%,
        rgba(255,255,255,.65),rgba(255,255,255,.47) 32%,rgba(255,255,255,0) 100%);
    }
    body.music-mode #hueCaptionWash.has-ink,body.hue-captions-set #hueCaptionWash.has-ink {opacity:1}
    body.hue-visual-only #hueCaptionWash,body.rgb-lightbox-open #hueCaptionWash,
    body.hue-prism-only.hue-more-prelude #hueCaptionWash {opacity:0!important}
    @media(max-width:767px){
      #hueCaptionWash {
        background:linear-gradient(to top,#fff 0%,rgba(255,255,255,.97) 24%,
          rgba(255,255,255,.86) 32%,rgba(255,255,255,.39) 39%,rgba(255,255,255,0) 48%);
      }
    }
    @media(prefers-reduced-motion:reduce){#hueCaptionWash{transition:none}}
    body #playerLyricsScroll {
      opacity:var(--hue-lyric-gain,1);transition:opacity 1s ease,visibility 0s;
    }
    body.hue-visual-only #playerLyricsScroll,
    body.hue-visual-only #playerLyricsWatermark,
    body.hue-visual-only #huePrismTrackWatermark {
      opacity:0!important;visibility:hidden;pointer-events:none!important;
      transition:opacity 1s ease,visibility 0s 1s;
    }
    @media(prefers-reduced-motion:reduce) {
      body #playerLyricsScroll,body.hue-visual-only #playerLyricsWatermark,
      body.hue-visual-only #huePrismTrackWatermark {transition:none!important}
    }
    .hue-view-orb {
      position:absolute;bottom:calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) - 22px);
      width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer;
      display:grid;place-items:center;border-radius:50%;color:#475569;
      transition:opacity .17s ease,transform .3s cubic-bezier(.2,1.65,.42,1);
    }
    #musicModeBottomBar {--edge:0%;--hue-control-step:clamp(52px,14.5vw,62px)}
    @media(min-width:768px){#musicModeBottomBar {--edge:6%;--hue-control-step:62px}}
    .hue-view-orb {z-index:11}
    .hue-view-orb.orb-left {left:calc(50% - var(--hue-control-step) - 22px)}
    .hue-view-orb.orb-right {right:calc(50% - var(--hue-control-step) - 22px)}
    .aux-caption {left:var(--edge)}
    .aux-fx {right:var(--edge)}
    .hue-view-orb.aux-toggle {color:#778598;transition:color .25s,transform .2s}
    .hue-view-orb.aux-toggle svg {width:20px;height:20px;top:12px;left:12px;stroke-width:1.5}
    .hue-view-orb.aux-toggle[aria-pressed=true] {color:var(--hue-track-accent,#e40012)}
    .hue-view-orb .orb-glow {opacity:0;transition:opacity .25s}
    .hue-view-orb[aria-pressed=true] .orb-glow {opacity:.25}
    .hue-view-orb[aria-pressed=true]:not(.aux-toggle) {color:#0f172a}
    #btnMusicViewHandle.is-third .shelf-bar-pill::after {background:var(--hue-track-accent)!important}
    .hue-angles {
      position:absolute;z-index:22;bottom:calc(var(--hue-shelf-handle-center) - var(--hue-player-bottom) + 29px);
      width:404px;max-width:calc(100vw - 28px);left:50%;padding:4px;box-sizing:border-box;
      display:flex;flex-wrap:wrap;justify-content:center;border-radius:26px;
      background:rgba(255,255,255,.84);box-shadow:0 6px 22px rgba(15,23,42,.09),inset 0 0 0 1px rgba(100,116,139,.13);
      -webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);
      opacity:0;visibility:hidden;pointer-events:none;transform:translate(-50%,8px) scale(.94);
      transition:opacity .16s,transform .21s,visibility 0s .21s;
    }
    .hue-angles.shown {visibility:visible;opacity:1;pointer-events:auto;transform:translate(-50%,0);transition-delay:0s}
    .hue-angles button {width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:#475569}
    .hue-angles button svg {width:16px;height:16px}
    .hue-angles button:hover,.hue-angles button:focus-visible {background:rgba(100,116,139,.11);color:#0f172a}
    .hue-angles button:active {color:var(--hue-track-accent)}
    @media(max-width:431px){.hue-angles {width:228px}}
    @media(prefers-reduced-motion:reduce){.hue-angles {transition:none}}
    .hue-view-orb:not(.aux-toggle)::before {
      content:'';position:absolute;left:8px;top:8px;width:28px;height:28px;border-radius:50%;
      background:radial-gradient(ellipse at 36% 12%,#fff,transparent 58%),linear-gradient(155deg,rgba(255,255,255,.85),rgba(230,238,248,.62));
      box-shadow:inset 0 0 0 1px rgba(15,23,42,.06),inset 0 1.5px 1px #fff,inset 0 -1px 2px rgba(119,145,179,.12),0 3px 9px -4px rgba(15,23,42,.16);
      backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
    }
    .hue-view-orb .orb-glow {
      position:absolute;left:9px;top:9px;width:26px;height:26px;border-radius:50%;pointer-events:none;
      background:radial-gradient(ellipse at 50% 85%,var(--hue-track-accent,#e40012),transparent 84%);
    }
    .hue-view-orb svg {position:absolute;left:14px;top:14px;width:16px;height:16px;pointer-events:none;stroke-width:1.875}
    .hue-view-orb:active {transform:scale(.9);transition:transform .075s ease-out}
    .hue-view-orb:focus-visible {outline:2px solid #475569;outline-offset:-5px}
    @media(hover:hover){.hue-view-orb:hover:not(:active) {color:#0f172a;transform:scale(1.07)}}
    .hue-view-orb:disabled {opacity:0;pointer-events:none;visibility:hidden;transform:scale(.7)}
    body.is-smart-tv .hue-view-orb {display:none}
    @media(prefers-reduced-motion:reduce){.hue-view-orb,.hue-view-orb:active,.hue-view-orb:hover:not(:active) {transition:none;transform:none}}
    #musicModeBottomBar.volume-open #huePlaybackViewControl,
    #musicModeBottomBar.volume-open #playerTimeCurrent {visibility:hidden}
    #musicModeBottomBar.volume-open .spotify-progress-track {clip-path:inset(-20px -8px -20px 46px)}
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
    #musicModeBottomBar .hue-transport {display:grid;align-items:center;justify-items:center;width:100%;gap:0;grid-template-columns:1fr 44px calc(2 * var(--hue-control-step) - 44px) 44px 1fr}
    #musicModeBottomBar .hue-transport #hueVolumeControl {justify-self:start;width:44px}
    #musicModeBottomBar .hue-transport #btnPlayerRepeat {justify-self:end}
    #musicModeBottomBar .hue-transport button {
      display:flex;align-items:center;justify-content:center;margin:0;padding:0;width:44px;height:44px;
    }
    #musicModeBottomBar #btnPlayerPlayPause {width:var(--hue-play-size);height:var(--hue-play-size)}
    #musicModeBottomBar .hue-transport button svg {width:22px;height:22px}
    #musicModeBottomBar #btnPlayerVolume svg,#musicModeBottomBar #btnPlayerRepeat svg {width:18px;height:18px}
    #musicModeBottomBar #btnPlayerRepeat[aria-pressed=true] {
      color:var(--hue-track-accent,#e40012)!important;
    }
    #musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause):not([aria-pressed=true]) {color:#475569}
    #musicModeBottomBar .hue-transport button svg {stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6667}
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
      html body {--hue-bar-height:132px;--hue-aux-offset:22px;--hue-rail-y:57px;--hue-play-size:44px;--hue-player-bottom: max(6px,env(safe-area-inset-bottom))}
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
    .hue-progress-button svg {width:18px;height:18px;stroke-width:1.6667;transition:transform .16s ease}
    .hue-progress-button:active svg {transform:scale(.91)}
    .hue-progress-glass {opacity:0;transition:opacity .18s ease,height .28s cubic-bezier(.22,1,.36,1)}
    @media (hover:hover) and (pointer:fine) {
      .hue-progress-side:hover .hue-progress-glass,#hueVolumeControl:hover .hue-progress-glass {opacity:.32}
    }
    #hueVolumeControl.is-open .hue-volume-glass {opacity:1}
    #hueVolumeControl.is-open .hue-volume-glass {height:var(--volume-height)}
    #hueVolumePanel {position:absolute;left:0;bottom:22px;width:var(--volume-target);height:var(--volume-slider-height);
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
    bar.classList.toggle('volume-open', !!open);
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

(function () {
  'use strict';

  // === 精品級視覺微細節：美術館霧面玻璃曲目銘牌 + Hi-Fi 進度條主題微光 + 等寬數字 + 歌詞景深 ===
  var wmStyle = document.createElement('style');
  wmStyle.id = 'huePrismWatermarkStyles';
  wmStyle.textContent = [
    ':root{--hue-track-accent:#e40012;}',
    '#playerTimeCurrent,#playerTimeTotal{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;}',
    '#playerProgressFill{position:relative;transition:background-color .45s ease;}',
    '.spotify-progress-wrap .spotify-progress-track{overflow:visible;}',
    '.spotify-progress-track #playerProgressSlider{top:50%!important;right:auto!important;bottom:auto!important;left:0!important;height:28px!important;transform:translateY(-50%);touch-action:none;}',
    '#playerProgressFill::after{content:"";position:absolute;right:-3px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:var(--hue-track-accent,#0f172a);box-shadow:0 0 8px var(--hue-track-accent,#0f172a),0 0 2px rgba(255,255,255,0.9);opacity:0.78;transition:background-color .45s ease,box-shadow .45s ease,transform .22s ease,opacity .22s ease;}',
    '.spotify-progress-track:hover #playerProgressFill::after{transform:scale(1.35);opacity:1;}',
    '.ig-lyric-line{transition:opacity .42s cubic-bezier(.22,1,.36,1),transform .42s cubic-bezier(.22,1,.36,1),color .35s ease !important;opacity:0.42;}',
    '.ig-lyric-line.active{opacity:1 !important;text-shadow:0 1px 14px rgba(15,23,42,0.07);}',
    'body.hue-prism-only.hue-more-prelude #playerLyricsScroll .ig-lyric-line{opacity:0 !important;}',
    'body.hue-prism-only.hue-more-instrumental #playerLyricsScroll .ig-lyric-line{opacity:.17 !important;}body.hue-prism-only.hue-more-instrumental #playerLyricsScroll .ig-lyric-line.active{opacity:.34 !important;}',
    '#huePrismTrackWatermark{position:fixed;left:32px;bottom:32px;z-index:85;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .55s cubic-bezier(.22,1,.36,1),transform .55s cubic-bezier(.22,1,.36,1);font-family:sans-serif;display:inline-flex;align-items:center;padding:8px 16px 8px 13px;border-radius:9999px;background:rgba(255,255,255,0.78);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);border:1px solid rgba(15,23,42,0.08);box-shadow:0 8px 24px -6px rgba(15,23,42,0.12),inset 0 1px 0 rgba(255,255,255,0.85);color:#0f172a;font-size:12.5px;font-weight:500;letter-spacing:0.12em;white-space:nowrap;}',
    '#huePrismTrackWatermark .hue-wm-dot{width:6px;height:6px;border-radius:50%;margin-right:9px;background:var(--hue-track-accent,#e40012);box-shadow:0 0 8px var(--hue-track-accent,#e40012);flex-shrink:0;transition:background-color .45s ease,box-shadow .45s ease;}',
    '#huePrismTrackWatermark.is-visible{opacity:1;transform:translateY(0);}',
    '@media (max-width:767px){#huePrismTrackWatermark{display:none !important;}}',
    'body.is-smart-tv #huePrismTrackWatermark{left:44px;bottom:146px;font-size:17px;padding:10px 22px 10px 18px;}'
  ].join('');
  wmStyle.textContent += `
    #albumTrackHeader #playerTrackTitleZh {letter-spacing:.01em}
    #albumTrackHeader #playerTrackTitleEn {
      color:#64748b;font-size:12px;letter-spacing:.09em;line-height:1.35;
    }
    #btnPlayerToggleTracks>div {min-width:0}
    #albumTrackHeader #btnPlayerToggleTracks {max-width:100%}
    #albumTrackHeader #playerTrackTitleEn {overflow-wrap:anywhere}
    html body #btnHueFullscreen {
      border-color:transparent;background:transparent;box-shadow:none;color:#475569;
      -webkit-backdrop-filter:none;backdrop-filter:none;transform:none;
    }
    #btnHueFullscreen svg {width:18px;height:18px;stroke-width:1.5}
    html body #btnHueFullscreen:active,html body #btnHueFullscreen:focus-visible {
      background:rgba(255,255,255,.79);box-shadow:0 2px 12px rgba(15,23,42,.09);
      -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#0f172a;
    }
    @media(hover:hover) {
      html body #btnHueFullscreen:hover {
        background:rgba(255,255,255,.79);box-shadow:0 2px 12px rgba(15,23,42,.09);
        -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#0f172a;
      }
    }
    body #btnTopShelfToggle {
      border-color:rgba(15,23,42,.065);box-shadow:0 2px 8px rgba(15,23,42,.055);
    }
    #btnTopShelfToggle .shelf-dot {
      box-shadow:inset 0 1px 1px rgba(255,255,255,.38),0 0 4px rgba(15,23,42,.05);
    }
    @media(min-width:768px) {
      body.music-mode:not(.hue-prism-only):not(.is-smart-tv) #musicModeLyricsFloat::before {
        content:"";pointer-events:none;position:absolute;z-index:0;
        top:50%;left:-22%;width:135%;height:clamp(210px,43vh,410px);transform:translateY(-50%);
        background:radial-gradient(ellipse closest-side at 50% 50%,rgba(255,255,255,.88),rgba(255,255,255,.70) 38%,rgba(255,255,255,.24) 71%,rgba(255,255,255,0));
      }
    }
    body #mobileViewSwitcher {
      box-shadow:inset 0 0 0 1px rgba(15,23,42,.065),0 3px 11px -4px rgba(15,23,42,.12);
    }
    #mobileViewSwitcher .mobile-view-btn {transition:color .16s ease}
    #btnHueFullscreen,#btnPlayerToggleTracks,#mobileViewSwitcher button svg,
    #musicModeBottomBar .hue-progress-button svg,#musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause) svg,
    #btnTopShelfToggle .shelf-dot {
      transition:transform .28s cubic-bezier(.22,1.45,.4,1),background-color .18s,color .18s,box-shadow .18s;
    }
    html body #btnHueFullscreen:active,#btnPlayerToggleTracks:active,#mobileViewSwitcher button:active svg,
    #musicModeBottomBar .hue-progress-button:active svg,#musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause):active svg,
    #btnTopShelfToggle:active .shelf-dot {transform:scale(.92);transition-duration:.09s}
    #btnPlayerToggleTracks {transform-origin:left center}
    @media(prefers-reduced-motion:reduce) {
      #mobileViewSwitcher::before,#mobileViewSwitcher .mobile-view-btn,#mobileViewSwitcher button svg,
      #btnHueFullscreen,#btnPlayerToggleTracks,#musicModeBottomBar .hue-progress-button svg,
      #musicModeBottomBar .hue-transport button svg,#btnTopShelfToggle .shelf-dot {transition:none!important}
      #btnHueFullscreen:active,#btnPlayerToggleTracks:active,#mobileViewSwitcher button:active svg,
      #musicModeBottomBar button:active svg,#btnTopShelfToggle:active .shelf-dot {transform:none!important}
    }
  `;
  document.head.appendChild(wmStyle);

  var progressSlider = document.getElementById('playerProgressSlider');
  if (progressSlider && window.PointerEvent) {
    var seekPointer = null;
    var seekTip = document.createElement('span');
    seekTip.className = 'hue-seek-time';
    seekTip.setAttribute('aria-hidden', 'true');
    seekTip.hidden = true;
    progressSlider.parentElement.appendChild(seekTip);

    // Leave the range input available to keyboard and assistive technology.
    // A separate hit surface prevents native touch scrubbing from seeking twice.
    var hit = document.createElement('span');
    hit.setAttribute('aria-hidden','true');
    hit.style.cssText='position:absolute;left:0;right:0;top:50%;height:32px;transform:translateY(-50%);touch-action:none;cursor:pointer;z-index:2';
    progressSlider.parentElement.appendChild(hit);
    progressSlider.style.pointerEvents = 'none';
    var seekTrack;
    var playerProgressFill = document.getElementById('playerProgressFill');
    function pointerRatio(event) {
      var rail = hit.getBoundingClientRect();
      if (!rail.width) return null;
      return Math.max(0,Math.min(1,(event.clientX-rail.left)/rail.width));
    }
    function previewSeek(event) {
      var ratio = pointerRatio(event);
      var duration = window.audioPlayer.duration || (seekTrack && seekTrack.duration);
      if (ratio === null || !isFinite(duration) || duration <= 0) return;
      var seconds = Math.floor(duration*ratio);
      seekTip.textContent = Math.floor(seconds/60)+':'+('0'+seconds%60).slice(-2);
      var width = hit.getBoundingClientRect().width;
      seekTip.style.left = Math.max(27,Math.min(width-27,width*ratio))+'px';
      seekTip.hidden = false;
      playerProgressFill.style.width = (100*ratio)+'%';
    }
    function clearSeekPointer(event) {
      if (seekPointer === null || (event.pointerId != null && event.pointerId !== seekPointer)) return;
      seekPointer = null;
      seekTip.hidden = true;
      progressSlider.parentElement.classList.remove('is-seeking');
      playerProgressFill.style.width = (100*progressSlider.value/progressSlider.max)+'%';
    }
    hit.addEventListener('pointerdown',function(event) {
      if (event.button !== 0 || seekPointer !== null) return;
      event.preventDefault();
      seekTrack = window.__hueCurrentTrack;
      seekPointer = event.pointerId;
      progressSlider.parentElement.classList.add('is-seeking');
      progressSlider.focus({preventScroll:true});
      hit.setPointerCapture(event.pointerId);
      previewSeek(event);
    });
    hit.addEventListener('pointermove',function(event) {
      if (event.pointerId === seekPointer) previewSeek(event);
    });
    hit.addEventListener('pointerup',function(event) {
      if (event.pointerId !== seekPointer) return;
      var ratio = pointerRatio(event);
      clearSeekPointer(event);
      if (ratio === null || seekTrack !== window.__hueCurrentTrack) return;
      progressSlider.value = String(Math.round(ratio*progressSlider.max));
      progressSlider.dispatchEvent(new Event('input',{bubbles:true}));
    });
    hit.addEventListener('pointercancel',clearSeekPointer);
    hit.addEventListener('lostpointercapture',clearSeekPointer);
    window.addEventListener('blur',clearSeekPointer);
  }

  var wmEl = document.createElement('div');
  wmEl.id = 'huePrismTrackWatermark';
  wmEl.setAttribute('aria-hidden', 'true');
  var wmDot = document.createElement('span');
  wmDot.className = 'hue-wm-dot';
  var wmLabel = document.createElement('span');
  wmEl.appendChild(wmDot);
  wmEl.appendChild(wmLabel);
  document.body.appendChild(wmEl);

  function syncTrackAccent(track) {
    if (track && track.color) {
      document.documentElement.style.setProperty('--hue-track-accent', track.color);
    }
  }
  syncTrackAccent(window.__hueCurrentTrack);

  var wmTimer = null;
  function showTrackWatermark(track) {
    syncTrackAccent(track);
    if (window.__isHueMobileDevice || window.innerWidth < 768) return;
    if (!track || !document.body.classList.contains('hue-prism-active')) return;
    var num = track.num || '';
    var zh = track.zh || track.title || '';
    var en = track.en || track.sub || '';
    wmLabel.textContent = (num ? num + ' ' : '') + zh + (en ? ' · ' + en : '');
    wmEl.classList.add('is-visible');
    if (wmTimer) clearTimeout(wmTimer);
    wmTimer = setTimeout(function () {
      wmEl.classList.remove('is-visible');
      wmTimer = null;
    }, 3000);
  }

  document.addEventListener('hue:trackchange', function (e) {
    var tr = e.detail || window.__hueCurrentTrack;
    syncTrackAccent(tr);
    showTrackWatermark(tr);
  });

  var lastPrismState = false;
  if (typeof MutationObserver === 'function' && document.body) {
    new MutationObserver(function () {
      var active = document.body.classList.contains('hue-prism-active');
      if (active && !lastPrismState) {
        showTrackWatermark(window.__hueCurrentTrack);
      } else if (!active && lastPrismState) {
        wmEl.classList.remove('is-visible');
      }
      lastPrismState = active;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  // === 智慧電視專屬：純大字同步歌詞 ＋ 全螢幕背景動態（完全停用 3D 專輯） ===
  var isSmartTV = !!window.__isHueSmartTV
    || /[?&#]tv\b/i.test(location.search + location.hash)
    || /SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple/i.test(navigator.userAgent)
    || typeof window.tizen !== 'undefined'
    || typeof window.webapis !== 'undefined';
  var liteStyle=document.createElement('style');
  liteStyle.textContent=
    'html.hue-lite body *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
    'html.hue-lite body #playerTrackListDrawer,html.hue-lite body .hue-angles{background:rgba(255,255,255,.97)!important}'+
    'html.hue-lyrics-only body .hue-view-orb,html.hue-lyrics-only body #btnMusicViewHandle,html.hue-lyrics-only body #mobileViewSwitcher,html.hue-lyrics-only body #btnEnterMusicPlayer,html.hue-lyrics-only body #btnBackToAlbumHome{display:none!important}';
  document.head.appendChild(liteStyle);
  window.__enableHueTV=function(){
  if(document.getElementById('hueTvLyricsOnlyStyles'))return;

  window.__isHueSmartTV = true;
  if (document.body) document.body.classList.add('is-smart-tv');

  // 註冊三星 Tizen 遙控器媒體鍵
  try {
    if (window.tizen && window.tizen.tvinputdevice && typeof window.tizen.tvinputdevice.registerKeyBatch === 'function') {
      window.tizen.tvinputdevice.registerKeyBatch([
        'MediaPlayPause', 'MediaPlay', 'MediaPause',
        'MediaTrackPrevious', 'MediaTrackNext', 'MediaRewind', 'MediaFastForward'
      ]);
    }
  } catch (e) {}

  // 電視純歌詞＋背景動態樣式（Chromium 63 全相容，居中大字易讀）
  var tvStyle = document.createElement('style');
  tvStyle.id = 'hueTvLyricsOnlyStyles';
  tvStyle.textContent = [
    'body.is-smart-tv #musicModeLyricsFloat{position:fixed !important;top:36px !important;left:0 !important;right:0 !important;bottom:148px !important;width:100% !important;max-width:none !important;height:auto !important;display:flex !important;flex-direction:column !important;align-items:center !important;z-index:48 !important;pointer-events:none !important;opacity:1 !important;visibility:visible !important;}',
    'body.is-smart-tv #musicModeLyricsFloat > div.relative.z-10{position:fixed !important;top:26px !important;left:36px !important;transform:scale(1.35);transform-origin:top left;pointer-events:auto !important;z-index:65 !important;}',
    'body.is-smart-tv #playerLyricsScroll{display:block !important;width:76vw !important;max-width:1100px !important;height:100% !important;margin:76px auto 0 auto !important;padding:22vh 24px 30vh 24px !important;text-align:center !important;pointer-events:none !important;overflow-y:auto !important;mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);}',
    'body.is-smart-tv #playerLyricsScroll p,body.is-smart-tv #playerLyricsScroll .lyric-line{font-size:26px !important;line-height:1.65 !important;text-align:center !important;margin:14px 0 !important;color:rgba(15,23,42,0.58) !important;text-shadow:0 2px 14px rgba(255,255,255,0.92),0 0 24px rgba(255,255,255,0.75) !important;transition:transform .3s ease,color .3s ease,opacity .3s ease;}',
    'body.is-smart-tv #playerLyricsScroll .lyric-line.active,body.is-smart-tv #playerLyricsScroll p.active,body.is-smart-tv #playerLyricsScroll [data-active="true"]{font-size:38px !important;font-weight:700 !important;color:#0f172a !important;opacity:1 !important;transform:scale(1.04) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll p,body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line{color:rgba(248,250,252,0.62) !important;text-shadow:0 2px 18px rgba(0,0,0,0.9),0 0 26px rgba(0,0,0,0.7) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll p.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll [data-active="true"]{color:#ffffff !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat{opacity:1 !important;pointer-events:none !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat > div.relative.z-10{opacity:0 !important;}'
  ].join('');
  if(window.__hueLite){
    tvStyle.textContent += [
      'body.is-smart-tv:not(.hue-prism-layer) #canvasContainer>canvas,body.is-smart-tv #playerLyricsWatermark{visibility:hidden!important}',
      'body.is-smart-tv #musicModeLyricsFloat #playerLyricsScroll{margin:0 auto!important;padding:35vh 2vw!important;width:88vw!important;max-width:none!important}',
      'body.is-smart-tv #playerLyricsScroll .ig-lyric-line{text-align:center!important;transform-origin:center!important;font-size:26px!important;font-size:clamp(20px,2vw,40px)!important;line-height:1.55!important;filter:none!important;transform:none!important;padding:8px 0!important}',
      'body.is-smart-tv #playerLyricsScroll .ig-lyric-line.active{font-size:36px!important;font-size:clamp(28px,3vw,66px)!important;color:#0f172a!important}'
    ].join('');
  }
  document.head.appendChild(tvStyle);

  // 依曲目背景深淺自動切換歌詞字色（03/05/07/08/09 為深色背景）
  var darkTracks = { '03': true, '05': true, '07': true, '08': true, '09': true };
  function syncTvTheme(track) {
    var num = track && track.num;
    document.body.classList.toggle('tv-dark-bg', !!(!window.__hueLite && num && darkTracks[num]));
  }
  syncTvTheme(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', function (e) {
    syncTvTheme(e.detail || window.__hueCurrentTrack);
    // 切歌後若背景特效未啟動，自動維持背景動態
    if (!window.__hueLite && window.__hueScreensaver && typeof window.__hueScreensaver.startPrism === 'function') {
      setTimeout(function () {
        if (!document.body.classList.contains('hue-prism-active')) {
          window.__hueScreensaver.startPrism();
        }
      }, 150);
    }
  });

  // 解鎖後自動進入「純歌詞＋全螢幕背景動態」模式
  var bootTimer = setInterval(function () {
    if (!document.body.classList.contains('gate-locked') && window.__hueScreensaver) {
      clearInterval(bootTimer);
      document.body.classList.add('music-mode');
      syncTvTheme(window.__hueCurrentTrack);
      setTimeout(function () {
        if (!window.__hueLite && typeof window.__hueScreensaver.startPrism === 'function') {
          window.__hueScreensaver.startPrism();
        }
      }, 450);
    }
  }, 300);

  // 三星電視遙控器原生按鍵支援
  window.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('gate-locked')) return;
    var kc = e.keyCode || e.which || 0;
    var key = e.key || '';

    if (kc === 10252 || kc === 415 || kc === 19 || kc === 179 || key === 'MediaPlayPause' || key === 'MediaPlay' || key === 'MediaPause') {
      e.preventDefault();
      var playBtn = document.getElementById('btnPlayerPlayPause');
      if (playBtn) playBtn.click();
      return;
    }
    if (kc === 412 || kc === 177 || key === 'MediaTrackPrevious') {
      e.preventDefault();
      var prevBtn = document.getElementById('btnPlayerPrev');
      if (prevBtn) prevBtn.click();
      return;
    }
    if (kc === 417 || kc === 176 || key === 'MediaTrackNext') {
      e.preventDefault();
      var nextBtn = document.getElementById('btnPlayerNext');
      if (nextBtn) nextBtn.click();
      return;
    }
    if (kc === 10009 || kc === 461 || key === 'BrowserBack') {
      var drawer = document.getElementById('playerTrackListDrawer');
      if (drawer && !drawer.classList.contains('hidden')) {
        e.preventDefault();
        drawer.classList.add('hidden');
        return;
      }
      if (typeof window.__hueDismissVolume === 'function' && window.__hueDismissVolume()) {
        e.preventDefault();
        return;
      }
    }
    if ((kc === 13 || key === 'Enter') && (!document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement)) {
      e.preventDefault();
      var pb = document.getElementById('btnPlayerPlayPause');
      if (pb) pb.click();
    }
  });
  };
  if(isSmartTV)window.__enableHueTV();
})();

// Album reflections, transport and outgoing lyrics share the player's clock.
(function(){
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const audio=document.getElementById('audioPlayer') || window.audioPlayer;
  const fill=document.getElementById('playerProgressFill'), rail=fill.parentElement;
  const body=document.body.classList;
  let song=0,last=0,lastTime=-1,low=0,air=0,base=0,accent=0,hit=-10,drawn=0;
  const tint=['','#bc5064','#9373bd','#ad783b','#328995','#ce4336','#6477a0','#46788e','#798c99','#665596'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fxOn=()=>body.contains('hue-prism-active') && !motion.matches &&
    window.__hueScreensaver && !window.__hueScreensaver.isFxOff();
  const sceneMap={value:null},light={value:new Float32Array(4)},size={value:new Float32Array(2)};
  // Inputs come from the actual animation clocks. Ignore an outgoing scene during a dissolve.
  const event={time:-1,a:0,b:0,c:0};
  // 10 ms deltas from the nine album masters. Lowest bits encode band and intensity.
  const masters=["0TTW01M501K401M6015W020E01IC01M5017O01YL01L001LA01JB00UC01LW00R000SL00UK01K500RP00TP015X00SM01730152015W00TP016S020E00RX00SL00SK00TP00RP017P017202AS00TP015100SU00RP00TI00SS015W00WC016S00RW017W01IC00TG00TO015100TQ00RP017Y00RP00TG00UN00RP015201MT015100SL00TQ00ST017000RP00SK0150014S00JX01J801N1015000RP017Z01XG015A00PO00X101N301K401M601J801NY01J801M600U400QS01L901L101KE01J901N201K401LA019800DG01LA015W00QS018U01J801M600SU00RO01LA01K507WC0HCS001Y00SK00SS00TG01K4017P0170005800NA01YC01IC00TH00RX016U00UF00D800F8019G00RP00RO00SJ00RO017X015W01K4017O00E400DH01L8016S00TI00RO00UD00RP00GS00RP00TP015000TI017Y00RY00RQ00TG00N0007H00QS02EL02QT017200SK015000SK00SS020C015W00RP018T01K400SM00SU01XP017X00TO00PX00TI00SU00SL015X00RQ00V9015100TI00TP015X00RZ00TH016600SM00PO00Y401XG018S015W020D01VO017Y00FW015X01M401YD017W01K301M501K501L901K3004C00RO00Q401YC0165017O01ZH01XH00TH01GC006B01ZI01XH016S00UJ02CK00SU00RO0165017X00TG07VG02ED017O01450884000S019G034F00SK01LY017O00RO00TG017X004C011G016U03AC00PX00QS019800CK016T01640151016S00UM00SL01LX00R30159000S020D00RP016R00RO00UC015X006401FW0170017P00ST00SU00PX00UC00TP00CC00G3015X00SL00V800P1015X00SU018L015100UJ00SL00R901N001YD00RP00UD00P2017O016T00TH00TO00QS00SL018L00SL00RX016R00P0017X01MT00QU00UJ00QS01NP00RY00TG01K400UL00SM015W017X01K400RO00ST016S00QT00TH00SM015X00SL014401AC016T00SK01C500PX011H016U01OS00SL00RO00FW068S07KS069B014301J8016S00F000FH00TH00SS015W019H00TP01FG003R00RP00TO015X019I00SV00R100QS00V900TP00GS00RO00RO00SK01K500TG00QT01L000UC015900UC00IK01U7017P00TO017X01IL00GS00BP00UK015X015X00ST00SS00SM00SK00RY002K00PW018K017100RW00TH0138016502HX00UC00P101N001YC017201K501LA01ID01N200SJ00SM01LA01XG019R00PV00RP01NX01WM016600ST", "1IJ801JB016T01L101K601Z9014401L201J90205014401K501K502050138018L015A0171016501LX01L101HH0205014401L101IE01AD01WL01K501K501Z9015001K501L101EK007H02PY02CU01K502CM02BW01L101JI017P01XQ01YE02DG01OC00A401L202AU02EL01WM02BP03Z9015A015Y020D01WM01710152017P014600D800UD02QT01XO01XH018T016S01XO01K501KC015X020D01XH0164017O015X016T00V000AS01IK016T01YL01Z900D801LY02B001K502RO01WT02050165015Y01K5015O00EK0NTO0LB000ME01JA01WL018L02O401K40211015001JA01LX01ZA02DG02B1015X004C014401IE02CU01K5006402JQ01K502110150015X01XH017P01J901YE01YL00BG01B801HQ015101LX01YD01L301J901L201VP01L1016T01LW01L101JB01YD016U01K401KD01XG017001L201XG01L001450205016V01J801L201J901KE01K501LX01K4016S01YC014402120150016U01K5022S010L01J901XI0211016T01L101IE01ZA01JH01ZH014D01LX015101LX01ID0205015101LX01J9016U01K401Z901IE01Z901JH017O01JA01DO00JP01M5035801LX01HO034D020504B101K501IL033H00U400SL01L8034C01Z90159032K01LY01L9034D01WL018T033H00E4018L01JI016T01XR01L202DI02B101K602DJ02B301WL020702BY00SC016S01AL014501XQ01MK00BP017Z015X01XQ01YD02CL01YN01WL01ZA02CU00NW01B8016701K401ME01L301K601HH01LX01K501L201J901M701K5014S00G601J901K601J801LZ01J901LZ01XG016U01XG017X01HG01MV01J901L002AS016S00L800MC016T01ZA029001Z90211015W01K501YL01K501IK017P01YL01DO007A01JI015W01L1016T00U400QT01XJ01L101Z9015X016U02BX01J902DH02BG0031029Y01XI01MT02AT015Z01J901L201VO017P01YC017O01L101L201K701J901LX03HH010L01PI01K701K501IE01YC01LX01J9017Q01JA01LB01K501L001J8015W02DG017Y01K50OXY02PX02P2017Q015Y01JH03460365030N01NP01K6012D020601M501YL016402BP01L101XH01YE01M5016T01J901XH01LA015X01ID016T01MT01ZA01XQ01J9015X016U01WL016U01LX01L2014D01LY01WM02ED015102BP01L1016U01Z9015W015101YD015X02EC01L101J901L101K501J9015X01YD01K5015901J9016T02CM01L0015X016T01YD015201L0017P015X015X016T01WS01WL017R00HO02AT01L102QT01WM01J901ZA02DH02CU013W00HX01JG015X01XP01K5007W02JQ01K501Z9015W01L201K501YF01KC015W01K500F000RW04P302CN02ED014501XI01K501K5016T017001JA01L9016T01YK01L1015102SK012C016T01M6016T01HH018L01JA01ID017W017101JA01L9015X02BO02CL018L01MS011G01XH0145016T021X018U01K5015X01HH01L2015X01L9017101K6017Q01ZA01510151016501HH0150016T016T02260170015A01VP01NP01IM01ZB01YD01YE015W015X017Q01KD", "1VTO0FH80FJ00FJ00FP80FFG0CZQ01GN01TO005P01FQ02GD010M02EE02G501HG01FP00ZP00ZG00JQ02F901ET01HH02G600ZO01FP01ID00ZO01GM01GM001O02BQ01GL01GK02H2010K01ET01L101F000YS01A4007902DJ01ZG010J02H202G5013900UD01YB01ET02IT01GL00X002YU00ZO01FQ01HH01FP010L01GL02G401GL01GL00XX01IE00ZP00XW00YS00ZW00YS01J901C602H201IE01ES02H000ZO01FO00XX01HG01GM01GM02H301GL00YT010L01HI01J901E7010J00XY01HI0VNR01BW00OC04UD02YZ03V101XJ01CS00NF02XW00X8010N02YZ02W3010R01WM01EK00LO03VW00ZR02Y403DX02H001DO05GM02WB01GS010M01HI00ZV00ZP00PO009X00YZ01XJ010M02F9001O01GM02XZ00XY02G6018C00AT02W700ZQ00X701FP004C01GL00Y401YF00YU02FA0198009200YZ01YF00ZR02FA003G01FR02XZ00XZ00YZ01GL01HH00Y3010M00YU00ZP00OS01AD00YS00YS00X8011I01HH00XY02G701GL00F001K601GL00Y3011I02G600ZO01EU01YK00YU010M00VW00ME02FA01GL00ZO02XY010K01FO01FP00YS01HI01FQ004C02BR01ID01FR02HX00YS01ET01GK012D01ET018C009102FA01ID010K01D800RW00SL02DJ010K00YR00ZQ00YK0FKS0FNG001007T007S4000S07T107T1000S020601WL03XG01XG01YD01Z701WC001001Z8010L00YT00ZN00Z100YT00ZP02X000X101XQ020700ZP00JG00GC01L201DX00Y3010N00ZO00ZO02KL01AC01C4018K01AD007W00RW01PI01AE00X8011H00YS020501TW00W3023P00ZP01H8023P01CZ00X7010M00YS00ZO00Y401MT01C401AC00VF01NO00CC00NG01YE010M00Y4021103V101MZ011H011H", "0QCL01C401AL01NP012C01YM01NO01C401OJ01AN010T01NO02N802O701BI010J01N001NW010T01C400XX01PG01BJ00ZO01NY01NX00ZZ01C401BH010U01N002OD01NX00Z001C501NR010K01BH01NV00ZX01OT00Z101D100YS010U0219029001CZ01N101BG01BG01D101CE02AT01AD01OV01BG01DA02NJ02AU01B901QK028401OK01D901XH01OM01PR02LP010R039806DG01B801BG02OD010S01N302OD01B800VW00HA02NG00ZN01NY01B801BG02OC01OK00ZW01B000BW011J010S01NP039G020E02ML07YM02NQ01BH01CE01B801AK02Q401KS003X00ZY01C500XX030S02NG00ZO01NX01C4018S00ZX01QK01C300IK00UL01N100Z101C401CD01C401CE01NO00ZW01N101M4021Y01D0001O01YB01NO01Z700ZX02ML02P801XG01D0020D02MK00ZX0070016R010K01LH011I00XV011P02ML02P902NH02MK01Z80205006400V801MR01AM01D001AK01C301AK00ZO00NW013O01C401CC018M01D901C401BJ01C400KC00UK01AD021H01ZG01B801BH02NH00ZY010J039P01YJ01L801PQ01NW011Q01RH00Z101B901BJ01C301AN010K01NZ01OU00ZX01AC011G00Z2020F01NP010U01M500ZY01C401CE01B801D901MS00Z201PP00ZZ000S01C501BI018U09AK01ER01CF02ML00ZP01N301BF01BH00ZO01OU00GS00XG010T01AD01OV01BG01NQ00ZP01DA02ML00ZP00QK00ZP01AN01CD01AB02OC05BG05AK02N702N801CE019G01CD02OD01N0007W00SL01C300ZP01NN01E500Y401NX01OS010S01B7018S00Z201OU012J01N101PO007001FP021801C301BH010J01MZ01NX00Z201DA01CD01C600JG00RW02AT031Q03BA01B901C501C301BA01ZG02OC01B800XW00BG00RO01MC012D01YN02NH02NH02AR012E020D02LN01AC00F000Z301B801CE01D001AL01C4019P01DV00BG010U01D101BG01B901BH01C4011F00ZP007001RI01DV01AK02NG01C501CB03BH02O40284011N01BI01B801CC01NW010S00ZO01N201OS00Y501ER01AL01NX010U01NO00ZZ00ZO01N201D001AL02NH02OC00ZO01NW00ZY01OS010K00YR01CD01BJ01BH01BG01CD020C00YS01OS00ZO01OT00ZO01NZ00YR01NY010K00XV01F1018U01E401CE01AL0219010J01AD01NO00ZP010L01ZI02NI01C300YS00ZY01N101B8010T01NZ021O0ACC0A700AZG07V101D100XO00FF01B701WZ023101CZ00YS011G01D0007W012C00YS01PF01WT010T01N001C600HO00VG02N802BO01Z701OL01AB01D001YL01CD01D000ZW01CC01LX01CE01OL00Y401QL00ZY01C4019O01D101BI01OK00Y601PP00ZY01D001XQ00XV00ZX01PP010V01D001BJ01N100Z101OM010T01OT00Z101B801BH01NX01CC", "0QLJ01E4010K01B802CK01OL01B901OL01BG011G01B901OK01CB010J01C401NO01C600E400ZP01C701C701C701C701C601C601BA01C600SC00LI01BB01D301C701C601C601C701OL02BN01BF010K01AC02DG01ES01MS01OL014S008401C501C701C601C701C701C601C601C600HO00VB01C601C701D201BB01D201BB01C701D1010J01QC0290018J01S4021001LW01NO01D7012C01B802BN01ES014S00GZ01NO01DX01D001C4019H01DX01C5010K01NO02CL01C502BP01D001MS000S01MT01DV01C601DA01FO01AB00ZO00YT023R0130019G01AC02BO01OK01AC01MT02F901AC02F801A4001001NN01AC010J01PF01C301PG022K009W019F01D1010L01T2029W01C501C5018J02SJ00KC00SL012C01E301J801OK018K01OL02G4013W005F01QD02DH019F01C5013801OK017O01OK01D700OS00DG01B801AD011I01QD01B802EC01KZ00X0021Y02DH01C302CK01C401PF01OL01AJ0138019G02CK01D101MT01OK01C6000S01C501EU01C501C401C501C5019G01D201C600QK00O501B901C401B901ER01B901XQ01CK01Z8027W007801B801MR02EB01B801OK01DX00OS00MC01E501C601C501BA01DY01B901C701B901D301C501D001BB01D101MS010K01BP01OJ00XX0270007801D001OJ02DG019F01NO01DW01CZ02O501D001B802O502CL01AC01PF020401A400DG010K020501D1021200YS012D01YD021202CK01C402BO01NP019G01OK02ED01D202CL01B901LW01PG02DG01C402BO01C401NO01AC013901C502CK00ZO010L0204029W0LB800KC00KK00XX03DW010K00ZP020B00PO00N900ZO00ZP03DW00ZN00ZP022301B800AK00PW010K03D000ZO00ZO020B018C003P010J00YT03ET020401ZG01D000M400QS02P101C501B701C501C5017G005G01C301DV01B701B801D001CZ01AM01C300BG00G401B901B7020401B901C501C6015O008401D001BF01C4019I01HG01AK05CD01NO012C010J01M300X001MV01RW00PV01D001LW02DI01B901OM021V01MS01NO01CB00RG00AS019F01B8010K01QD01D001NO022K00AS01NW00ZP010K01PH019G01PG021Y02BN010J014S00W401NO00ZO01C501CZ01IC01TW02BN01D0011G01AB01CS00BO01B7019H014401NO01C302DH014S00JP01B801C5010K01OK01D000YS01BA0211021G01D001LW01D000ZP01D001MS01AC01OK02F801AC01QC01Z801MS00QS00X001C3014301AD00YS01DV01B801NN01OL01NN01PG012C01MT00YR011H01OL", "1XP80HUK0EU40IAK0FBW0IL80HJW0EXO0I8S03GN024R01K401K6045J02ME004C01J9021Y04QS01L2031I023V01L100JG013A020604RQ01L2044N02ME00HO01530207033W01MU01L2045H02JQ034601MV0ST804MC08CL049O043Q08WS00IT079H09GK01Y405B809ET038C0551047A047902MB00PO00VA046D045I0346007W03GJ01K5035103NN01L2046D02MB00E4016U022S023P045G049W020401L2003G017O02DJ022Z01MU01JA045I02ME003G01HH021304RP01K7033A03PI00FW015Y022V04O501LY045I02IK004M01J9023R03DO01DX01L2031I01KS003N021X01IF01J901IF03UU01K5032E01P801ZA01K6023P023P02NA01K5037G010N02JR01L001K702NA02ME01JB042K007B02IT01L2022U024M02LI01K6033901LY01JA02UD02BQ03QE01LX045H02KM01K4032F03PH01L1030K01MT025G021102LI03R901JA047A02JO033901JA03TX021W02LG02P101JA01IE02ME03S501J901J901L001L0023Q021X02NB03NO031H024L023P01J801C400M4029Z01MT053W001101LZ027A032F01MK01JB03OM01MT044M02KM01J701B0008602NA053W00N8024L01L304NW002T01ID03PI01K6034301OL01H8011J02LH01K703QE01IE046E00OS01ZA022T022T01K702ME023P02OS00YU02P2031H02LI02ME024M03NQ02KL023Q02ME03MT024M02KL01L301K501R901OK01T21Q0S0H980EJG0IU4", "05IE01D701EV01F00211023P015V01K602TI01E40212022U014401MU01D801EU01HO023Q021Y015W00W6022Z01EU01FW021Y0211013801PH00VW01XO08AS02QU01F0022U023P015001MT00XO00FG09R901D701EU01E4021Y021X016S01L100PO0024021Z03IE021X013801NP00OS00Q401DZ01E301ET01EZ01DX01DX01A4003R02RP02RP02DG012C01Z0004M01E401DY02SL02F8034500KC00WC01DX02H000YT01QD013801DO00P101E401EV02QT00QS01PH034501E3022S02SL01TW00W5023O00RO02PW02QT00R001D102QT00QT01UR00X0021V00QS01R800YS020501IK013801OL021X01BG02MK00X101E401DY01E5022U015X01MS01EU022301DY01E501ET01CC00RO01C5021Z01E301FR01F001U400X901C500X101UU01FX01EV01E401D9015900Y501PG01RB00VW01ZH01T001K501VP01N001ET00JG01JO00R1013G00QT01HG01Z901L801FP00IK00VH023O013J01L2019G00WZ01CC00NW00RQ01F001D001E501DX02QT01F101C5027802QS01ES023X023O01B800QS01D7023P01MS010K026C01B80138012D022T022T01B900R802RO012C012D021X01DX012C010L011H02G400ZN011H024K02CJ01T901DX01DW011G014502QT01NO013901L001UT011G012D023P01OL012D012C01MD0G1A01DX01VP00X801500258006E01E401DY02RO00QT01TX00XW01ZG00FW010S01EU03HH01TW00X0022T00IK00XA023O01TV00XX02QS02BG00G6024N022S01C601SD02N000HW02RQ00QS01PF011H01QC012C019800SN02SL02RO01E501DX01DX00N000RO01ES01DW03HG01SZ00X000N0024M023Q012D01QM05JA01E4023P01TW00XY022S01EU014C00XY02SL014C00XW01D801ES01DX024M021X011O01IC00X1022S01CD01HH00ZO011H01OU01EU01E500R001R9011J", "04HZ015W015001500152015X015001500145015W0151015X01450151016U014501520150015101510151015X015Y015001450150015X0151015X01OT015W01PF0150015001510151014Z029V015X0150015101500146016T015X01450152015101500151016S01PH014401PG015Y01PI016T014601QE01450ZC3014D013901460150015X015W0153015W016U015101520145015201510152016S01460151015Z01440153015X0146015X015301500146015W0152015W015Z015101450150015100KC00MD015Y015201510151015X015101510152015Y015Y00OS00F9015X0151015X014500KC00LH015Y01520151005800ZP015Y0145015Y015101520152015Y02L800RR0151016T01500139015X015W01500144015W0150015W01440118005H0144016T0138015W00KC00LG015W0151015W00F000PW015X014501510150015X015W0145015O02AV015A015001660151015Y0146015Y015W014D008S00Y6015Y0150014F015V015Y0138015100BG00UD01660151016701500151013800M400LP0152015X01500145016T0151014Z013W015W0152015W015A01500151015W00XO008F015X01530151015B0138016T0137013W003P0145016U013P015Y017P0139015W013W002R0150013A015W015V015W0290013801500138015W01530150015A015X015Y0151015Y015001520150014C015X0159015X0152015W01520150015Y01500152016S013A016T01PH014Z02PO004L015Y0150015V01500144016S0151015001510151016S00WS008401500150015V013800M400JO016R0143015000JG00N9012C0159097R00WS0099028E017N01590144015W014Z014E015X015A015W014D00HO00N7016T0150014D00HO00PY015B0143015A00M400KM0146015V015B0151015W029G015W01450150016600F000QS015X016S012C015V014D015W015W01500159015W016500D800RO015101640146015000HO00OF01500152015V00GS00P101440146015X0151015W015X014Z016R012F010C004R016T029W012J016S014C016S0118004S015X01520150014F0144017O01430124003X016S014C015H015Y01500150015000IK00O4014601440150015X015W016T0137015W007W00X0014D017P0158015W01500144013000310158019G012D012K015W015V0144014S00240150015W015002AT0150014Z00M400JN01430157016S01PQ015701OK015W0150015101440158015W016R01440152015W016301500137015W017N012C01590150016U0144015201500146016R029902AS01PH01OS029O099809I4084C002Z03WU01RG015H016U01I4005N016T013F017001QD0299015W00GS00PX01PN015801QC0291015W00KC00LG02V9014B02UD0151000S01QL01PN0144016T01OR0144011800RO01PO015901PH014Z015W015W00HO00O501OS01440164015X01OM017O008S00X001NW015V014C015X01PH00YK00SK01PH014D0153015202BO", "1GPY01TW01VO012B0151014401GL01450138012D014401HH014501380138014401HH01450139013A02KL01460145012C014401HH01450139012D02MD0144013901US01GL01T101US00CC015301TX013901GC001X01GN01HI01HH01GM01GN01ID01GM01FQ01HJ01HI01GL01FP00IK010N01HI01FP01BW006D01HI01GL01GM01GK01HJ01HI01GL01HH01GL01GL013A01TX00QK00RQ01HH01GS01HH0198009001GL01FW01HH01HG01HI01GJ01FQ01HP01HI01GL01GL00NW00UD01GN01HG01FQ01H8001Y01GM01FQ01HH01HI01HH01J701EU00T800N901HH01GL028401GJ01TW01US0138014601TX01VQ028401T101TX02JO013A01NG00KL028501T0015V01GL01FO01UT0139026L0144013901HI01HH01HI01FO01430138014401FO02910145012C01HH0152012C014501TW01UT013901US01T10151013801US01T1014401440151010K01ID01440138013A02KL0151012C01440138014502JO014600F0012E01IE01GM01GL002K01FP01GL01GK01HH01GM01HI01FQ01ID01GN01HI01FQ01A4008701HI01GM01GL018C009X01ID01FQ01FV01HH01IC01ET02YT01GL01TY014501GL00QK00RO01GN01GS01HH01K401ET01GK01FO00NW00W401ET028703NP01HG016K00AT01IE01FP02W501K301ET02X100NW00VG01GL00ZV01YD013701UU00PO00RV01GL029001SZ02KK01HI01TX013901GL01UT013901HI03D0011I01HH00BG02O401S502LH01HI01T101TY01GR0152013901HI01HH01FP01GL014401H800EE01GM01T201VP012D01HH01GL01UT005800YU0147013902LG0138014601T001VP008S00VB014701T201UT0139014601T201VP00NW00G6014701TY01TY0145013A01GK0144013901HF01FR01GS01IE0B0J0A9X013901TW014500WZ00X20139015101TX01T10146014601TY01UT0139013901TX023N01YD014501HH01390139014501GT00ZP01YE01GK013A01DX015X013A014301J901GK00YK00JP01DW029W01TW01TW028601TW01TY01GS01440145026E028401DX01HH001O03B801FQ01XH012C01HG01GK0146027F027901GM01HI01FP014502LI00KC01AD014M013801GL01HH007W01MT01GT014400F000RW012E013A014501FP01IC00IK00YU01380144014400L800HY015H01SZ01UU01CS00HX013801US019F004C00UC01NO00X201F901WK007W01ME028Z"];
  let timelineId=0,notes,bodyPulse=0,detail=0,phrase=0;
  function follow(id,t){
    if(timelineId!==id){
      const code=masters[id-1]||'';
      notes=new Uint32Array(code.length/4);
      let at=0;
      for(let i=0;i<notes.length;i++){
        const item=parseInt(code.slice(i*4,i*4+4),36);
        at+=item>>>5; notes[i]=at*32+(item&31);
      }
      timelineId=id;
    }
    // Binary search also handles mid-song entry and backward seeks.
    let lo=0,hi=notes.length;
    const now=t*100+1;
    while(lo<hi){
      const i=(lo+hi)>>>1;
      if((notes[i]>>>5)<=now)lo=i+1;else hi=i;
    }
    bodyPulse=detail=phrase=0;
    for(let i=lo-1;i>=0;i--){
      const note=notes[i],age=now-(note>>>5);
      if(age>110)break;
      const band=(note>>>3)&3,a=(note&7)/7;
      if(band===3)phrase=Math.max(phrase,Math.sin(Math.PI*age/110));
      else if(band===2)detail=Math.max(detail,a*Math.exp(-age/11));
      else bodyPulse=Math.max(bodyPulse,a*Math.exp(-age/(band?22:15)));
    }
  }
  function lightLevel(id){
    return id===song && audio && !audio.paused && !audio.muted && audio.volume>0 ?
      tail*clamp(.55*accent+.26*detail+.19*phrase):0;
  }
  let mid=0,drive=0,spring=0,velocity=0,amplitude=0,tail=1;
  let lastBeat=-1,lastStrike=-1,drop=.5,brightness=0,peakTime=-10;
  function cue(id,t,a,b,c){
    if(id!==song||!Number.isFinite(t+a+b+c))return;
    event.time=t;event.a=a;event.b=b;event.c=c;
  }
  function railVisible(){return song===9&&!strip.hidden;}
  const shine={value:new Float32Array(4)};
  const glint=`
    if(hueCue.w>0.001){
      float song=hueCue.x,t=hueCue.y,k=hueCue.z;
      vec3 eye=normalize(vViewPosition);
      vec3 ray=reflect(-eye,normal);
      float edge=1.-clamp(abs(dot(eye,normal)),0.,1.);
      vec2 p=gl_FragCoord.xy*huePixel;
      vec2 q=vec2(1.-p.x,p.y)*.66+.17+ray.xy*.27;
      vec4 env=texture2D(hueSky,clamp(q,vec2(.005),vec2(.995)));
      vec3 reflected=env.rgb+vec3(1.-env.a);
      float x=q.x+.25*q.y,y=q.y;
      float phase=6.2831853;
      float hot=0.;
      vec3 hue=vec3(1.);
      if(song==1.){
        float scan=x-.6-.68*sin(t*1.9+.35*hueMusic.x);
        hot=exp(-140.*scan*scan);
        hue=.53+.47*cos(scan*27.+vec3(0.,2.1,4.2));
      }else if(song==2.){
        vec2 cell=vec2(q.x*14.,(y+.12*t)*7.);
        cell.y+=sin(floor(cell.x)*74.);
        float rim=length(fract(cell)-.5)-.164;
        hot=exp(-970.*rim*rim)*(.3+.7*fract(cell.y));
        hue=vec3(.66,.72,1.);
      }else if(song==3.){
        float facet=sin(28.*x+3.*t)*sin(15.*y-t);
        hot=pow(abs(facet),10.)*(1.+k);
        hue=vec3(1.,.88,.68);
      }else if(song==4.){
        float caustic=sin(23.*y+t*2.+sin(16.*x-t))+cos(17.*x+t+sin(20.*y));
        hot=exp(-49.*caustic*caustic);
        hue=vec3(.32,.85,1.);
      }else if(song==5.){
        // Refracted cool and warm faces come from the actual orbit render.
        reflected=mix(reflected,reflected*reflected,.48);
        float cut=x-.88*y-.24-.34*sin(t*.82);
        hot=exp(-230.*cut*cut)+.38*exp(-3.*y)*(.6+.4*sin(31.*x-t*4.));
        hue=mix(vec3(1.,.22,.09),vec3(1.),smoothstep(217.8,218.1,t)*(1.-smoothstep(218.15,218.8,t)));
      }else if(song==6.){
        float arc=y-.5+.3*sin(t*.91)-.48*(x-.6)*(x-.6);
        hot=exp(-72.*arc*arc);
        hue=vec3(.55,.76,1.);
      }else if(song==7.){
        float trail=fract(x*.9+t*.52+.13*sin(phase*y));
        hot=exp(-185.*(trail-.5)*(trail-.5));
        hue=.62+.38*cos(trail*30.+vec3(0.,2.1,4.2));
      }else if(song==8.){
        hot=exp(-180.*pow(abs(y-.42-.08*sin(11.*x-t)),2.))*k;
        hue=vec3(.56,.93,.93);
      }else{
        float arc=length((q-vec2(.52,.68))*vec2(.92,1.6))-.31-.07*sin(t*1.4);
        hot=exp(-440.*arc*arc);
        hue=mix(vec3(.45,.66,1.),vec3(1.,.65,.34),smoothstep(.35,.75,x));
      }
      // Split only grazing highlights, leaving the printing legible.
      float fresnel=edge*edge*(.35+.65*edge);
      float gain=hueCue.w*(.23+.77*k)*(.54+1.16*fresnel);
      float sweep=dot(ray.xy,vec2(.82,.57))-.48*sin(hueMusic.z+t*.51);
      float flash=exp(-920.*sweep*sweep)*hueMusic.x;
      #ifdef HUE_CASE
        flash*=.25+1.5*fresnel;
      #else
        flash*=.48;
      #endif
      hot*=.68+.32*hueMusic.y;
      gain*=.66+.34*hueMusic.w;
      vec3 tint=clamp(reflected,0.,1.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,tint,min(.36,gain*(.135+.19*edge+(song==5. ? .18:0.))));
      gl_FragColor.rgb+=gain*(hot*hue*(.36+.38*edge)+flash*vec3(.65,.68,.72));
      #ifdef HUE_CASE
        gl_FragColor.a+=gain*(.105*hot+.09*flash)*(1.-gl_FragColor.a);
      #endif
    }`;
  function install(){
    const list=window.__hueReflectors;
    if(!list)return;
    list.forEach((m,i)=>{
      if(m.userData.hueSceneLight)return;
      m.userData.hueSceneLight=true;
      const original=m.onBeforeCompile;
      m.onBeforeCompile=function(shader,renderer){
        original.call(this,shader,renderer);
        Object.assign(shader.uniforms,{hueMusic:shine,hueSky:sceneMap,hueCue:light,huePixel:size});
        shader.fragmentShader=(i<4?'#define HUE_CASE\n':'')+
          'uniform vec4 hueMusic;uniform sampler2D hueSky;uniform vec4 hueCue;uniform vec2 huePixel;\n'+
          shader.fragmentShader.replace('#include <tonemapping_fragment>',glint+'\n#include <tonemapping_fragment>');
      };
      m.needsUpdate=true;
    });
  }
  function bind(tex,buffer,id,t,amount,angle){
    if(motion.matches)return;
    sceneMap.value=tex;
    size.value[0]=1/buffer.x;size.value[1]=1/buffer.y;
    const v=light.value,m=shine.value;
    m[0]=brightness;m[1]=mid;m[2]=angle||0;m[3]=drive;
    v[0]=id;v[1]=t;v[2]=song===id?accent:0;v[3]=amount*tail*(body.contains('music-mode') && window.__mobileMusicView==='pet' ? .32:1);
  }
  function unbind(){sceneMap.value=null;light.value[3]=0;}
  const css=document.createElement('style');
  css.textContent=`
  #musicModeBottomBar .spotify-progress-track.hue-score,
  #musicModeBottomBar .hue-score #playerProgressFill{background:transparent!important}
  #musicModeBottomBar .hue-score #playerProgressFill::before{opacity:0}
  #hueScoreRail{position:absolute;top:50%;left:0;transform:translateY(-50%);pointer-events:none;width:100%;height:20px}
  #playerLyricsScroll .ig-lyric-line[data-spent]:not(.active){visibility:hidden!important}
  `;
  document.head.appendChild(css);
  const strip=document.createElement('canvas');
  strip.id='hueScoreRail';strip.hidden=true;strip.setAttribute('aria-hidden','true');
  rail.insertBefore(strip,fill);
  const pen=strip.getContext('2d');
  let width=0;
  function resize(){width=rail.getBoundingClientRect().width;}
  if(window.ResizeObserver)new ResizeObserver(resize).observe(rail);
  window.addEventListener('resize',resize);
  function off(){
    if(strip.hidden)return;
    strip.hidden=true;rail.classList.remove('hue-score');
  }
  function paint(t,live){
    if(!width)resize();
    if(!pen||width<1)return off();
    const dpr=Math.min(3,window.devicePixelRatio||1);
    const w=Math.ceil(width*dpr);
    if(strip.width!==w||strip.height!==Math.ceil(20*dpr)){
      strip.width=w;strip.height=Math.ceil(20*dpr);
    }
    if(strip.hidden){strip.hidden=false;rail.classList.add('hue-score');}
    const end=clamp(parseFloat(fill.style.width||'0')/100);
    const a=t-(song===3?peakTime:hit);
    const strike=t-lastStrike;
    const A=live?event.a:0,B=live?event.b:0,C=live?event.c:0;
    const seek=rail.classList.contains('is-seeking');
    const power=amplitude*tail*(.44+.56*drive);
    const projection=innerWidth/width;
    const blackA=.5+(A-.5)*projection,blackB=.5+(B-.5)*projection;
    const merge=song===9 ? t-(t<110?76.34:t<200?153.52:222.53) : -1;
    const beat=accent, PI=Math.PI;
    const bell=x=>Math.exp(-x*x);
    const scan=(t*.37)%1.4-.2;
    const swell=live&&song===6?B:.5;
    const chain=song===7&&live&&C>=0?Math.exp(-5*C)*Math.sin(25*C):0;
    function y(x){
      const border=Math.min(1,x*14,(1-x)*14,Math.abs(x-end)*width/13);
      let dy=0;
      if(song===2)dy=(2+2*B)*bell((x-drop)/.056);
      if(song===4){
        const d=Math.abs(x-.6);
        dy=(1+beat*2.6)*Math.sin(19*x-3.5*t+.58*Math.sin(8*x+t))
          +1.45*spring*Math.sin(11*x-7*t)+5*bell((d-strike*.99)/.085)*Math.exp(-1.5*Math.max(0,strike));
      }
      if(song===5)dy=live?bell((C-.04)/.15)*6*Math.tanh((x-.5)*66)-3*A*bell((x-.5)/.15):0;
      if(song===6)dy=(2.6+4*(1-swell)+2.1*spring)*Math.sin(x*PI)+2*bell((Math.abs(x-.5)-strike*.81)/.1);
      if(song===7)dy=(2.9+3*B)*Math.sin(40*x-15*strike)*bell((x-.82+strike*1.35)/.205)+chain*7*Math.sin(PI*x);
      if(song===8){
        const p=(x-.06-.99*a)*width;
        const ecg=3*bell((p+7)/3)-10*bell(p/2.7)+5*bell((p-6)/3);
        dy=Math.min(1,beat*2.7)*A*ecg-9*B*bell((x-.5)*55);
      }
      if(song===9&&live){
        const bend=bell((x-blackA)/.19)+bell((x-blackB)/.19);
        dy=-(4.6+beat*2.6)*Math.min(1.15,bend)+
          (merge>=0&&merge<1?5*bell((Math.abs(x-.5)-merge*.77)/.075)*(1-merge):0);
      }
      return 10+Math.max(-8,Math.min(8,dy*power))*border;
    }
    pen.setTransform(dpr,0,0,dpr,0,0);pen.clearRect(0,0,width+1,20);
    pen.lineCap='round';pen.lineJoin='round';pen.lineWidth=2.5;
    function line(start,finish,color){
      if(finish<=start)return;
      pen.beginPath();pen.moveTo(start*width,y(start));
      for(let x=start*width+2;x<finish*width;x+=2)pen.lineTo(x,y(x/width));
      pen.lineTo(finish*width,y(finish));pen.strokeStyle=color;pen.stroke();
    }
    line(end,1,'rgba(15,23,42,.22)');
    line(0,end,'#172036');
    pen.globalAlpha=.23+beat*.2;line(0,end,tint[song]);pen.globalAlpha=1;
    if(!seek && (song<=3||song===5||song===7)){
      const x=song===2?drop:song===7 ? .84-1.35*strike:song===3 ? .94-1.12*a:song===1&&C?B:scan;
      const span=song===1 ? .128:song===3 ? .035:.065;
      const g=pen.createLinearGradient((x-span)*width,0,(x+span)*width,0);
      g.addColorStop(0,'transparent');g.addColorStop(1,'transparent');
      if(song===1)['#ec6874','#f2bb55','#54cfb4','#7694f9','#aa74d6'].forEach((c,i)=>g.addColorStop(.18+i*.16,c));
      else{g.addColorStop(.32,tint[song]);g.addColorStop(.5,'#fff');g.addColorStop(.68,tint[song]);}
      pen.globalAlpha=power*(.41+.58*beat);
      line(Math.max(0,x-span),Math.min(1,x+span),g);
      if(song===1&&C){
        for(const shift of [-.17,.17]){
          const z=x+shift;
          pen.globalAlpha=power*brightness*.82;
          line(Math.max(0,z-.032),Math.min(1,z+.032),shift<0?'#61c7df':'#e98087');
        }
      }
      if(song===3&&B>.04){
        for(let i=1;i<=4;i++){
          const z=.5+.47*Math.sin(t*(.72+i*.13)+i*7);
          pen.globalAlpha=power*brightness*(.75+.25*Math.cos(t*6+i));
          line(z-.007,z+.007,i%2?'#d69b56':'#fff');
        }
      }
      pen.globalAlpha=1;
    }
  }
  // Keep scroll geometry, hit targets and line wrapping intact.
  const spent=new Set(),running=new Set();
  const fragments=new Set(),pool=[];
  function recycle(el){if(!fragments.delete(el))return;el.remove();if(el.tagName==='I'&&pool.length<10)pool.push(el);}
  function fragment(el,keyframes,ms){
    fragments.add(el);
    const run=el.animate(keyframes,{duration:ms,easing:'cubic-bezier(.2,.56,.33,1)'});
    run.onfinish=()=>recycle(el);
  }
  function scatter(row,id){
    if(id!==4&&id!==5&&id!==3)return;
    const r=row.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const add=(el)=>{
      el.setAttribute('aria-hidden','true');
      el.style.cssText='position:fixed;pointer-events:none;z-index:49;margin:0;user-select:none;';
      document.body.appendChild(el);
    };
    if(id===5){
      const part=row.cloneNode(true),style=getComputedStyle(row);
      part.removeAttribute('id');part.className='';add(part);
      for(const key of ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','textAlign','padding','whiteSpace','wordBreak','color'])part.style[key]=style[key];
      Object.assign(part.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',
        clipPath:'polygon(0 94%,100% 30%,100% 100%,0 100%)'});
      fragment(part,[{opacity:.6},{opacity:0,transform:'translate(13px,10px)',filter:'blur(2px)'}],470);
      return;
    }
    const start=getComputedStyle(row).textAlign==='center' ? .5:.24;
    for(let i=0;i<5;i++){
      const dot=pool.pop()||document.createElement('i'),sz=id===3?3:3+(i*3)%5;
      add(dot);
      Object.assign(dot.style,{left:r.left+r.width*start+(i-2)*Math.min(34,r.width*.09)+'px',
        top:r.top+r.height*(.33+.28*(i%2))+'px',width:sz+'px',height:sz+'px',
        borderRadius:id===4?'50%':'1px',border:id===4?'1px solid rgba(42,132,156,.56)':'none',
        background:id===4?'radial-gradient(circle at 28% 23%,white,transparent 54%)':'#f4c484',
        boxShadow:id===3?'0 0 5px #f4b161':'inset 0 -1px 1px #a3d6e1'});
      fragment(dot,[{opacity:0,transform:'scale(.4)'},{opacity:.78,offset:.22},
        {opacity:0,transform:'translate('+(i-2)*4+'px,-'+(id===3?10:23+i*4)+'px) rotate(45deg) scale(.7)'}],(id===3?380:650)+60*i);
    }
  }
  function clearInk(){
    for(const node of fragments){for(const a of node.getAnimations())a.cancel();recycle(node);}
    fragments.clear();
    for(const a of running)a.cancel();
    running.clear();
    for(const row of spent)row.removeAttribute('data-spent');
    spent.clear();
  }
  let lastLine=-1;
  function leave(scroll,previous,next,forced){
    const row=scroll.children[previous],a=window.audioPlayer;
    if(next<previous || next>previous+1){clearInk();return;}
    if(!row||!row.animate||!song||song===9||next!==previous+1||forced||
        !fxOn()||!a||a.paused||a.seeking||
        song!==Number(window.__hueCurrentTrack.num)||body.contains('hue-visual-only')||
        !(body.contains('music-mode')||body.contains('hue-captions-set')))return;
    const t=a.currentTime;
    if(t-lastLine<.12)return;
    lastLine=t;scatter(row,song);
    const distance=9+accent*7;
    const end=['','translateX(12px)','translateY(6px)','translateY(-5px)',
      'translateY(-'+distance+'px) scale(.95)','translate(-8px,5px) skewX(-9deg)',
      'translateY('+distance+'px)','translateX(-'+distance+'px)','translateY(2px)'][song];
    const middleFrame=[
      {},{textShadow:'-4px 0 #df6787, 4px 0 #4dbeda'},
      {filter:'blur(2.8px)',color:'#977aa9'},
      {textShadow:'0 0 5px #ffe0a1',color:'#ab8755'},
      {color:'#478aab',transform:'translate(3px,-5px)'},
      {clipPath:'polygon(0 0,100% 0,100% 30%,0 94%)',color:'#bf5154'},
      {transform:'translateY(2px)',filter:'blur(.7px)'},
      {textShadow:'6px 0 #7fbdcc,10px 0 #caa1ba'},
      {clipPath:'inset(40% 0 36%)'}
    ][song];
    const k=[{opacity:.68,transform:'translate(0,0)',filter:'blur(.3px)'},Object.assign({offset:song===6 ? .5:.35,opacity:.47},middleFrame),
      {opacity:0,transform:end,filter:song===2?'blur(5px)':'blur(1.4px)'}];
    if(song===8){k[0].clipPath='inset(0 0 0%)';k[2].clipPath='inset(49% 0 49%)';}
    if(song===5){k[0].clipPath=middleFrame.clipPath;k[2].clipPath='polygon(0 0,100% 0,100% 0,0 0)';}
    const times=window.__hueCurrentTrack.lyricTimes;
    const remaining=times&&times[next+1]?Math.max(180,780*(times[next+1]-t-.15)):1800;
    const duration=Math.min(remaining,[0,800,1400,900,1300,700,1500,800,1000][song]*(1.08-.15*mid));
    if(song!==5&&song!==8){
      // A feathered trailing edge erases the end of the old line first.
      for(const frame of k){
        frame.webkitMaskImage='linear-gradient(90deg,black 38%,transparent 62%)';
        frame.webkitMaskSize='280% 100%';
      }
      k[0].webkitMaskPosition='0% 0%';k[1].webkitMaskPosition='20% 0%';k[2].webkitMaskPosition='100% 0%';
    }
    const anim=row.animate(k,{duration,easing:song===6?'ease-in':'cubic-bezier(.26,.04,.31,1)'});
    running.add(anim);
    anim.onfinish=()=>{
      if(running.delete(anim)&&row.isConnected&&!row.classList.contains('active')){
        row.setAttribute('data-spent','');spent.add(row);
      }
    };
  }
  function reset(){
    clearInk();off();lastLine=-1;hit=peakTime=lastStrike=-10;lastBeat=-1;
    low=base=air=mid=accent=velocity=spring=amplitude=brightness=drive=0;tail=1;event.time=-1;bodyPulse=detail=phrase=0;lastTime=-1;
  }
  function tick(now,bass,bins){
    const a=window.audioPlayer,id=Number((window.__hueCurrentTrack||{}).num);
    if(!a||!id||!fxOn()||document.hidden){
      if(song){reset();song=0;}return;
    }
    const t=a.currentTime;
    if(song!==id||a.seeking){reset();song=id;}
    lastTime=t;
    if(a.paused||a.ended||a.seeking){off();return;}
    if(now-last<26)return;
    const dt=Math.min(.15,(now-last)/1000);last=now;
    // The existing 128-point FFT has coarse bands. The authored scene
    // cues supply precise instrumental attacks and physical contacts.
    const live=Math.abs(event.time-t)<.42;
    const A=live?event.a:0,B=live?event.b:0,C=live?event.c:0;
    let l=bass,m=bass,h=bass;
    if(bins&&bins.length>=32){
      l=m=h=0;
      for(let i=0;i<2;i++)l+=bins[i]/510;
      for(let i=2;i<10;i++)m+=bins[i]/2040;
      for(let i=10;i<32;i++)h+=bins[i]/5610;
    }
    const quiet=a.muted||a.volume===0;
    const dt2=Math.min(.05,dt);
    const ease=(v,tau)=>1-Math.exp(-v/tau);
    const previous=low,treble=air;
    low+=(l-low)*ease(dt,.052);
    mid+=(m-mid)*ease(dt,.09);
    air+=(h-air)*ease(dt,.042);
    const energy=low*.69+mid*.24+air*.07;
    base+=(energy-base)*ease(dt,.53);
    const onset=clamp((energy-base)*3.7+Math.max(0,low-previous)*2.3);
    const focus=window.__hueCinemaFX.scoreFocus(String(id),t);
    const progress=t/Math.max(1,a.duration||300);
    const end=Number.isFinite(a.duration)?clamp((a.duration-t)/7):1;
    tail=end*end*(3-2*end);
    const target=clamp(.22+.21*progress+.26*base+.39*focus);
    drive+=(target-drive)*ease(dt,target>drive ? .24:.86);
    follow(id,t);
    const response=clamp(energy*7);
    const score=response*(bodyPulse*.72+detail*.19);
    let attack=Math.max(onset*.83,score);
    if(song===1||song===3||song===5)attack=Math.max(onset*.69,score,clamp(A));
    if(song===2)attack*=1-.7*C;
    if(song===4&&live&&C>0&&C>lastStrike){lastStrike=C;velocity+=6;attack=1;}
    if((song===6||song===7)&&live&&A>lastStrike&&A>0&&A<=t+.08){
      lastStrike=A;velocity+=song===6?9:3*B;
    }
    if(song===7&&live&&C>=0&&C<.65)attack=Math.max(attack,Math.exp(-4*C));
    if(song===4&&live)attack=Math.max(attack,A,B*.7);
    if(song===8)attack=live?Math.max(attack*A,B,C):0;
    if(attack>.3&&lastBeat<.3&&t-hit>.22){
      hit=t;velocity+=attack*7;
    }
    lastBeat=attack;
    if(song===8&&B>.25)hit=t-.46;
    if(attack>.24&&t-peakTime>.3)peakTime=t;
    // Damped oscillator, bounded substeps even after a slow frame.
    for(let left=dt2;left>0;left-=.012){
      const step=Math.min(left,.012);
      velocity+=(-105*spring-11*velocity)*step;
      spring+=velocity*step;
    }
    if(quiet){accent=brightness=0;off();return;}
    brightness=Math.max(brightness*Math.exp(-dt/.18),clamp(air*1.24+response*(detail*.47+phrase*.18)+Math.max(0,air-treble)*7+attack*.48));
    accent=Math.max(accent*Math.exp(-dt/.29),clamp((.45*energy+.95*attack+.23*brightness)*(.56+.62*drive)));
    if(body.contains('hue-idle-ui')){off();return;}
    const pull=rail.classList.contains('is-seeking');
    amplitude+=((pull?0:1)-amplitude)*ease(dt,pull ? .032:.21);
    drop=.5+.36*Math.sin(t*.92+.22*mid);
    if(now-drawn>=32){paint(t,live);drawn=now;}
  }
  new MutationObserver(()=>{
    if(!fxOn()){if(song)reset();song=0;}
    else if(body.contains('hue-visual-only'))clearInk();
    if(body.contains('hue-idle-ui'))off();
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(audio){
    audio.addEventListener('seeking',reset);
    audio.addEventListener('pause',off);
    audio.addEventListener('emptied',reset);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  window.__hueResponse={install,bind,unbind,lightLevel,tick,leave,cue,railVisible};
  install();
})();


(function () {
  'use strict';

  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function isReduced() { return !!(reduceMQ && reduceMQ.matches); }
  function isDesktopRich() {
    if (isReduced() || window.__isHueSmartTV || window.__isHueMobileDevice) return false;
    return window.innerWidth >= 768;
  }

  // === 電影級特效樣式：#2 光學溶鏡轉場 + #3 微視差預備 + #4 寬銀幕拉絲光暈 ===
  var fxStyle = document.createElement('style');
  fxStyle.id = 'hueCinemaFxStyles';
  fxStyle.textContent = [
    '#huePrismVisual{will-change:transform,opacity,filter;transform-origin:50% 50%;}',
    '#huePrismVisual.hue-prism-dissolve{animation:huePrismFocusPull .58s cubic-bezier(.22,1,.36,1) both;}',
    '@keyframes huePrismFocusPull{0%{filter:blur(0px) brightness(1);}28%{filter:blur(5px) brightness(1.06);}100%{filter:blur(0px) brightness(1);}}',
    '@media (prefers-reduced-motion:reduce){#huePrismVisual.hue-prism-dissolve{animation:none !important;}}',
    '#hueCinemaDissolve{position:fixed;top:0;right:0;bottom:0;left:0;z-index:44;pointer-events:none;opacity:0;background:radial-gradient(ellipse 85% 75% at 50% 48%,rgba(255,255,255,0.22) 0%,var(--hue-track-accent,rgba(255,255,255,0.12)) 58%,rgba(15,23,42,0.18) 100%);will-change:opacity;}',
    '#hueCinemaDissolve.is-pulsing{animation:hueCinemaDissolvePulse .62s cubic-bezier(.22,1,.36,1) both;}',
    '@keyframes hueCinemaDissolvePulse{0%{opacity:0;}24%{opacity:0.26;}100%{opacity:0;}}',
    '#hueAnamorphicStreak{position:fixed;left:50%;top:50%;width:92vw;max-width:1440px;height:86px;margin-left:-46vw;margin-top:-43px;z-index:43;pointer-events:none;opacity:0;mix-blend-mode:screen;will-change:transform,opacity;}',
    '@media (min-width:1566px){#hueAnamorphicStreak{margin-left:-720px;}}',
    '#hueAnamorphicStreak .hue-ana-halo{position:absolute;left:0;right:0;top:50%;height:34px;margin-top:-17px;border-radius:9999px;background:radial-gradient(ellipse 50% 50% at 50% 50%,var(--hue-track-accent,#e40012) 0%,rgba(255,255,255,0) 76%);opacity:0.52;filter:blur(10px);}',
    '#hueAnamorphicStreak .hue-ana-core{position:absolute;left:6%;right:6%;top:50%;height:2px;margin-top:-1px;border-radius:9999px;background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.45) 28%,rgba(255,255,255,0.92) 50%,rgba(255,255,255,0.45) 72%,rgba(255,255,255,0) 100%);box-shadow:0 0 12px 1px var(--hue-track-accent,#e40012);}',
    '@media (prefers-reduced-motion:reduce){#hueAnamorphicStreak{display:none !important;}}'
  ].join('');
  document.head.appendChild(fxStyle);

  // 建立光學溶鏡層與寬銀幕拉絲光暈層
  var dissolveEl = document.createElement('div');
  dissolveEl.id = 'hueCinemaDissolve';
  dissolveEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dissolveEl);

  var streakEl = document.createElement('div');
  streakEl.id = 'hueAnamorphicStreak';
  streakEl.setAttribute('aria-hidden', 'true');
  var haloEl = document.createElement('div');
  haloEl.className = 'hue-ana-halo';
  var coreEl = document.createElement('div');
  coreEl.className = 'hue-ana-core';
  streakEl.appendChild(haloEl);
  streakEl.appendChild(coreEl);
  document.body.appendChild(streakEl);

  // === #5 Hi-Fi 音訊「快起慢收」阻尼引擎（Fast Attack / Silky Exponential Release） ===
  var envBass = 0;
  var slowBass = 0;
  var lastEnvMs = 0;
  var silentSinceMs = 0;

  // === #4 電影寬銀幕拉絲光暈狀態 ===
  var streakAmp = 0;
  var streakTargetY = 0;
  var lastStreakTriggerMs = 0;
  var dramaticTracks = { '03': true, '05': true, '06': true, '09': true };

  function smoothBass(rawBass, trackNum) {
    var now = performance.now();
    var dt = lastEnvMs ? Math.max(0.004, Math.min(0.1, (now - lastEnvMs) / 1000)) : 0.016;
    lastEnvMs = now;

    var audio = window.audioPlayer;
    var playing = !!(audio && !audio.paused && !audio.ended);
    var raw = playing ? Math.max(0, Math.min(1, Number(rawBass) || 0)) : 0;

    if (raw < 0.008) {
      if (!silentSinceMs) silentSinceMs = now;
    } else {
      silentSinceMs = 0;
    }

    // 靜音或暫停超過 0.25s 時平滑歸零，保持 05/09 靜止時的乾淨收斂
    var releaseTau = (!playing || (silentSinceMs && now - silentSinceMs > 250)) ? 0.14 : 0.34;
    var attackTau = 0.032;
    var tau = raw > envBass ? attackTau : releaseTau;
    var alpha = 1 - Math.exp(-dt / tau);
    envBass += (raw - envBass) * alpha;
    if (envBass < 0.001 && raw === 0) envBass = 0;

    // 慢速基準線，用於抓出真正的鼓點／高潮瞬態
    var slowAlpha = 1 - Math.exp(-dt / 0.48);
    slowBass += (raw - slowBass) * slowAlpha;
    var transient = Math.max(0, raw - slowBass);

    // 觸發 #4 寬銀幕拉絲光暈（克制、有冷卻時間、只在重拍高潮輕掃）
    if (playing && !isReduced() && document.body.classList.contains('hue-prism-active')) {
      var isDramatic = !!(trackNum && dramaticTracks[trackNum]);
      var thresh = isDramatic ? 0.14 : 0.21;
      var minRaw = isDramatic ? 0.42 : 0.56;
      var cooldown = isDramatic ? 1650 : 2400;
      if (transient > thresh && raw > minRaw && (now - lastStreakTriggerMs) > cooldown) {
        lastStreakTriggerMs = now;
        streakAmp = Math.min(1, 0.55 + transient * 1.45);
        streakTargetY = (Math.random() - 0.5) * 14;
      scheduleVisualFrame();
      }
    }

    return envBass;
  }

  // === #2 切歌「光學溶鏡轉場」 ===
  var lastTrackNum = (window.__hueCurrentTrack && window.__hueCurrentTrack.num) || '';
  var visualTrack = lastTrackNum;
  var pendingTrack = '';
  // Track changes must never restart the album visibility transition.
  var mix = 1, lastFadeFrame = 0, dissolveStart = 0, dissolveFrom = 1, fading = false;
  var canvas = document.getElementById('huePrismVisual');
  function triggerDissolve(trackNum) {
    if (!trackNum || trackNum === lastTrackNum) return;
    envBass *= .25;
    slowBass *= .25;
    streakAmp = 0;
    if (!visualTrack || !document.body.classList.contains('hue-prism-active')) {
      visualTrack=trackNum;
      pendingTrack='';
      fading=false;
      mix=1;
      if (canvas) canvas.style.removeProperty('filter');
      return;
    }
    // A new request replaces the pending destination, never the outgoing frame.
    if (!pendingTrack || trackNum===visualTrack) {
      lastFadeFrame=dissolveStart=performance.now();
      dissolveFrom=mix;
    }
    pendingTrack=trackNum===visualTrack ? '' : trackNum;
    fading=true;
    if (window.__wakeHue3D) window.__wakeHue3D(1800);
  }
  function backdropMix(num) {
    if (!fading) {visualTrack=num;return 1;}
    var now=performance.now();
    // Loading a shader must not consume the transition in one frame.
    dissolveStart+=Math.max(0,now-lastFadeFrame-65);
    lastFadeFrame=now;
    if (window.__wakeHue3D) window.__wakeHue3D(200);
    var duration=isReduced()?180:(pendingTrack?460:740);
    var x=Math.min(1,Math.max(0,(now-dissolveStart)/duration));
    mix=dissolveFrom+((pendingTrack?0:1)-dissolveFrom)*x*x*(3-2*x);
    if (x===1) {
      if (pendingTrack) {
        visualTrack=pendingTrack;
        pendingTrack='';
        dissolveFrom=0;
        dissolveStart=now;
      } else fading=false;
    }
    if(canvas) {
      if (fading) canvas.style.filter='opacity('+mix+')';
      else canvas.style.removeProperty('filter');
    }
    return mix;
  }

  document.addEventListener('hue:trackchange', function (e) {
    var tr = (e && e.detail) || window.__hueCurrentTrack;
    var num = tr && tr.num;
    if (num && num !== lastTrackNum) {
      triggerDissolve(num);
      lastTrackNum = num;
    }
  });

  // === #3 克制級「立體微視差」（Micro-Parallax Depth）＋ 第 3 視角純背景置中平滑插值 ===
  var targetPx = 0;
  var targetPy = 0;
  var curPx = 0;
  var curPy = 0;
  var centerBlend = 0;
  var foregroundProgress = 0;
  var fadeGoal = 0, fadeStart = 0, fadeFrom = 0;
  var prismComposite = null;
  var lastRafMs = 0;
  var visualFrame = null;
  var parallaxActive = false;

  function scheduleVisualFrame() {
    var classes = document.body.classList;
    if (document.hidden || classes.contains('gate-locked') || classes.contains('rgb-lightbox-open')) {
      if (visualFrame !== null) cancelAnimationFrame(visualFrame);
      visualFrame = null;
      lastRafMs = 0;
      return;
    }
    if (visualFrame === null && (classes.contains('hue-prism-active') ||
        centerBlend || foregroundProgress || curPx || curPy || parallaxActive || streakAmp)) {
      visualFrame = requestAnimationFrame(tickVisualLoop);
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (!isDesktopRich() || e.pointerType === 'touch') return;
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    var x = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
    var y = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
    if (targetPx === x && targetPy === y) return;
    targetPx = x;
    targetPy = y;
    if (document.body.classList.contains('hue-prism-active')) scheduleVisualFrame();
  }, { passive: true });

  function resetParallaxTarget() {
    targetPx = 0;
    targetPy = 0;
    scheduleVisualFrame();
  }

  window.addEventListener('blur', resetParallaxTarget);
  document.addEventListener('mouseleave', resetParallaxTarget);
  document.addEventListener('visibilitychange', scheduleVisualFrame);
  window.addEventListener('resize', scheduleVisualFrame);
  if (reduceMQ) {
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', scheduleVisualFrame);
    else if (reduceMQ.addListener) reduceMQ.addListener(scheduleVisualFrame);
  }
  new MutationObserver(scheduleVisualFrame).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function tickVisualLoop(nowMs) {
    visualFrame = null;
    var dt = lastRafMs ? Math.max(0.004, Math.min(0.1, (nowMs - lastRafMs) / 1000)) : 0.016;
    lastRafMs = nowMs;

    var prismOn = document.body.classList.contains('hue-prism-active');
    var allowParallax = prismOn && isDesktopRich();
    var prevPx = curPx;
    var prevPy = curPy;
    var prevCenter = centerBlend;
    var prevForeground = foregroundProgress;
    var tx = allowParallax ? targetPx : 0;
    var ty = allowParallax ? targetPy : 0;

    // 電影三軸穩定器級阻尼 ＋ 純背景特效（hue-prism-only）垂直置中平滑過渡
    var k = 1 - Math.exp(-dt * 4.2);
    curPx += (tx - curPx) * k;
    curPy += (ty - curPy) * k;
    if (Math.abs(curPx - tx) < 0.0005) curPx = tx;
    if (Math.abs(curPy - ty) < 0.0005) curPy = ty;

    var targetCenter = document.body.classList.contains('hue-prism-only') ? 1 : 0;
    var ck = 1 - Math.exp(-dt / 0.24);
    centerBlend += (targetCenter - centerBlend) * ck;
    if (Math.abs(targetCenter - centerBlend) < 0.001) centerBlend = targetCenter;
    // Camera damping uses bounded dt. Exposure instead follows elapsed time,
    // including a missed frame during first shader compilation. Preserve one
    // intermediate exposure and a near-end frame on a very slow renderer.
    if (targetCenter !== fadeGoal) {
      fadeGoal = targetCenter;
      fadeFrom = foregroundProgress;
      fadeStart = nowMs - 16;
    }
    var elapsed = Math.max(0, nowMs - fadeStart) / (isReduced() ? 180 : 1000);
    var distance = Math.abs(fadeGoal - foregroundProgress);
    var remaining = Math.max(0, Math.abs(fadeGoal - fadeFrom) - elapsed);
    if (distance > .65) remaining = Math.max(remaining, distance - .50);
    else if (distance > .18) remaining = Math.max(remaining, .14);
    foregroundProgress = fadeGoal ? 1 - remaining : remaining;
    if (foregroundProgress !== prevForeground) {
      document.body.style.setProperty('--hue-prism-foreground', prismForegroundOpacity());
    }

    // 套用 2D 背景（01/02）微視差
    var prism = document.getElementById('huePrismVisual');
    if (prism) {
      if (allowParallax || Math.abs(curPx) > 0.001 || Math.abs(curPy) > 0.001) {
        parallaxActive = true;
        var dx = (-curPx * 11).toFixed(2);
        var dy = (-curPy * 7).toFixed(2);
        var overscan = Math.max(1.028, 1 + 2 * Math.max(12 / window.innerWidth, 8 / window.innerHeight));
        prism.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + overscan + ')';
      } else if (parallaxActive) {
        parallaxActive = false;
        prism.style.transform = '';
      }
    }

    // 更新 #4 寬銀幕拉絲光暈（純 GPU transform + opacity）
    if (streakAmp > 0.002 && prismOn && !isReduced()) {
      var decay = Math.exp(-dt / 0.36);
      streakAmp *= decay;
      if (streakAmp < 0.003) streakAmp = 0;
      var sx = (0.72 + streakAmp * 0.42).toFixed(3);
      var sy = (0.65 + streakAmp * 0.55).toFixed(3);
      var shiftX = (-curPx * 22).toFixed(1);
      var shiftY = (streakTargetY - curPy * 10).toFixed(1);
      streakEl.style.opacity = (streakAmp * (0.68 - 0.42 * prismForegroundOpacity())).toFixed(3);
      streakEl.style.transform = 'translate3d(' + shiftX + 'px,' + shiftY + 'px,0) scale(' + sx + ',' + sy + ')';
    } else if (streakEl.style.opacity !== '0') {
      streakAmp = 0;
      streakEl.style.opacity = '0';
    }

    if ((curPx !== prevPx || curPy !== prevPy || centerBlend !== prevCenter || foregroundProgress !== prevForeground) &&
        (prismOn || document.body.classList.contains('hue-prism-layer')) &&
        typeof window.__wakeHue3D === 'function') window.__wakeHue3D(120);
    if (curPx !== tx || curPy !== ty || centerBlend !== targetCenter ||
        foregroundProgress !== targetCenter || (prismOn && streakAmp > 0.002)) {
      scheduleVisualFrame();
    } else {
      lastRafMs = 0;
    }
  }

  function prismForegroundOpacity() {
    var progress = foregroundProgress;
    return 1 - progress * progress * (3 - 2 * progress);
  }

  // Per-track exposure, saturation and defocus multipliers, in album order.
  var focusLooks = [
    [1,1,1],[1.06,.98,.96],[.91,.96,1.08],[1.12,1,.9],
    [.86,.92,1.2],[1.08,.97,.96],[.96,.91,1.06],[.96,.94,1.02],[.77,.93,1.14]
  ];
  // Song time, not frame count: approach, near, release, return.
  var focusScore=[
    [[4,9,11,15],[21,24,27,31],[41,43.3,45,48],[61,64,69,72],[73,75,87,91],[122,125,130,134],[153,155,174,175.1],[175.1,175.3,181,182.6],[182.6,183.6,200,207]],
    [[41,44,47,51],[90,94,98,102],[113,115,123,127],[191,194,197,201],[220,223,226,231],[234,236,245,249],[325,329,331,334],[334,336,342,347]],
    [[27,41,56,61],[62.8,65.48,87,90.8],[176.5,179.17,201,204.6],[201.8,203,235,240.8],[239.5,242.54,267,271.5]],
    [[52,54,56,58.6],[87,90,94,98],[101,104,107,110],[145,149,152,156],[184,187,191,195],[216,220,226,229],[231,233,238,242],[248,251,254,257],[257,260,264,269],[283,285,292,298]],
    [[51,53,54,57],[65,67,69,71],[119,121,122,124],[124,126,128,131],[178,181,184,188],[211,213,217.9,221.8],[217.7,218.31,220.3,223.6],[228,231,233,236]],
    [[26,29,32,36],[67,70,77,81],[86,89,93,97],[101,104,105,109],[134,137,142,148],[164,168,172,176],[176,179,185,191],[191,194,199,204],[211,223,235,246],[300,307,318,327],[271,274,278,283],[285,289,293,298],[350,353,357,361]],
    [[19,20,23,26],[28,30,32,35],[46,49,52,55],[57,60,62,65],[100,103,107,111],[158,161,164,168],[170,172,175,179],[186,188.64,192,197],[198,200,204,209]],
    [[29,33,40,46],[46,49,54,58],[86,89,91,95],[111,113,115,119],[119,123,130,135],[178,181,185,190],[198,201,204,208],[208,213,220,223],[223,225,231,236],[238,241,245,250],[263,265,267.55,268.5]],
    [[39,41,42,45],[73,76.34,79,83],[150,153.52,156,160],[218,222.53,226,231],[241,243,247,249],[251,253,255,257],[258,261.34,263,266]]
  ];
  function easeFocus(x){
    x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);
  }
  function cueFocus(track,t){
    if(isReduced())return 0;
    var cues=focusScore[Number(track)-1]||[];
    var amount=0;
    for(var i=0;i<cues.length;i++){
      var q=cues[i];
      if(t>q[0] && t<q[3])amount=Math.max(amount,easeFocus((t-q[0])/(q[1]-q[0]))*easeFocus((q[3]-t)/(q[3]-q[2])));
    }
    return amount;
  }
  // Only move a named model or a selected set of its meshes, never the whole sky.
  var stageNames=['','hue-more-prism-stage','hue-iris-crystal','hue-cut-gem',
    'hue-fishtank-wall','hue-conquest-orbit','hue-weight-cast','hue-glass-dog','hue-playdead-pulse'];
  function depthWindow(t,a,b,c,d){
    return easeFocus((t-a)/(b-a))*easeFocus((d-t)/(d-c));
  }
  function takeDepth(scene,id,t,pass){
    if(id===9)return null;
    if(id===3&&t<62.8 || id===4&&t<220.17&&!(t>54.111&&t<58.6) || id===5&&(t<217.7||t>224) ||
       id===7&&t>97&&t<158)return null;
    var group=scene.getObjectByName(stageNames[id]);
    if(!group||!group.visible)return null;
    pass.split=null;
    if(id===4||id===3&&t>=201.8&&t<241.6){
      var part=id===4?group:group.getObjectByName('hue-crown-facets');
      if(!part||!part.visible||!part.material.uniforms||!part.material.uniforms.uPlanePass)return null;
      pass.split=part.material.uniforms.uPlanePass;
    }
    return group;
  }
  function nearMesh(id,obj,split){
    if(id>=6&&id<=8){
      for(var node=obj;node;node=node.parent)if(node.userData.rackSubject)return true;
      return false;
    }
    if(id===1)return obj.name==='hue-more-prism-emission'||obj.name==='hue-more-concert-lights';
    if(id===3&&split)return obj.name==='hue-crown-facets';
    if(id===5)return obj.name.indexOf('hue-conquest-slice-chunk')===0;
    return true;
  }
  var focusShader = `
    varying vec2 vUv;
    uniform sampler2D uAlbum,uBackdrop,uSubject;
    uniform float uPulse,uRack,uFront,uSongId,uMoment,uClose,uRatio,uGlass;
    uniform vec3 uHole,uTwin; uniform vec4 uWaterLens;
    uniform vec2 uSoft;
    uniform vec4 uDisc,uPage;
    uniform vec3 uLook;
    uniform vec2 uStep;
    uniform float uOpacity,uFade,uMusic,uFloorY;
    float lensWeight(float distanceRatio){
      float x=distanceRatio-1.13;
      return smoothstep(.12,.6,distanceRatio)*exp(-6.6*(sqrt(x*x+.0025)-.05));
    }
    float zone(vec4 rect){
      vec2 d=abs(vUv-rect.xy)/rect.zw;
      return 1.-smoothstep(.55,1.85,length(d*d)*.78);
    }
    void main(){
      // Keep the focus pull uniform as the album moves across the frame.
      vec2 s=uStep*.62*uOpacity;
      vec4 b=texture2D(uBackdrop,vUv)*.2;
      vec2 a=s*vec2(.42,.91), c=s*vec2(.91,-.42);
      b+=.1*(texture2D(uBackdrop,vUv+a)+texture2D(uBackdrop,vUv-a)
            +texture2D(uBackdrop,vUv+c)+texture2D(uBackdrop,vUv-c));
      a=s*vec2(1.65,.56); c=s*vec2(.56,-1.65);
      b+=.1*(texture2D(uBackdrop,vUv+a)+texture2D(uBackdrop,vUv-a)
            +texture2D(uBackdrop,vUv+c)+texture2D(uBackdrop,vUv-c));
      float y=dot(b.rgb,vec3(.2126,.7152,.0722));
      b.rgb=mix(b.rgb,vec3(y),uOpacity*(1.-uLook.y));
      // Premultiplied white also softens the separate 2D sky beneath WebGL.
      float strength=uLook.x+.13;
      // White floor behind the music views, clear above the lower third of the album.
      float floorY=uFloorY;
      float whiteFloor=1.-smoothstep(floorY*.48,floorY+.24,vUv.y);
      strength*=1.-whiteFloor*uMusic;
      b=mix(b,vec4(1.),(1.-strength)*uOpacity*uFade);
      if(uOpacity<1. || uRack>0. || uGlass>0.){
        vec2 uv=vUv, aspect=vec2(uRatio,1.);
        vec2 local=(vUv-uDisc.xy)*aspect;
        float radius=length(local);
        float ring=0.;
        if(uSongId==9. && uGlass>0.){
          vec2 d=(vUv-uHole.xy)*aspect;
          float r=max(.001,length(d)), edge=max(.025,uHole.z);
          float peak=uMoment<110.?76.34:(uMoment<200.?153.52:222.53);
          float age=uMoment-peak;
          float wave=exp(-36.*abs(r-edge-.26*age))*step(0.,age);
          float band=lensWeight(r/edge);
          // Fold the secondary lens into the primary as the horizons merge.
          vec2 d2=(vUv-uTwin.xy)*aspect;
          float r2=max(.001,length(d2)), edge2=max(.025,uTwin.z);
          float separate=smoothstep(.25,1.45,length((uHole.xy-uTwin.xy)*aspect)/(edge+edge2));
          float second=separate*lensWeight(r2/edge2);
          vec2 pull=d/r*(.021*wave+.036*band)+d2/r2*(.036*second);
          // A narrow Einstein ring alone misses the cover as the pair orbits.
          // Give each mass a smooth, finite field beyond the bright rim.
          float reach=.24+.85*edge;
          float reach2=.24+.85*edge2;
          vec2 field=d*reach/(r*r+reach*reach)
            +separate*d2*reach2/(r2*r2+reach2*reach2);
          field*=(.112+.014*uPulse)/(1.+.65*separate);
          vec2 offset=pull/max(1.,band+second)+field;
          vec2 margin=min(vUv,1.-vUv)*aspect;
          uv+=offset*uGlass/aspect*smoothstep(0.,.10,min(margin.x,margin.y));
          ring=max(band,second)*.42+wave*.55;
        }else if(uSongId==6.||uSongId==4.){
          float age=uMoment-(uSongId==6.?177.6:220.17);
          ring=exp(-51.*abs(radius-.24*age))*step(0.,age);
          uv+=local/aspect/max(.001,radius)*.017*ring*uGlass;
        }else if(uSongId==5.){
          float slash=vUv.y-.54+(vUv.x-.5)*.49;
          float pulse=exp(-7.*abs(uMoment-218.31));
          ring=exp(-92.*abs(slash))*pulse;
          uv.y+=.014*sign(slash)*pulse*uGlass;
        }else if(uSongId==2.){
          vec2 drop=(vUv-vec2(.53,.93-.138*(uMoment-191.)))*aspect;
          float dist=length(drop*vec2(1.,.73));
          float lip=1.-smoothstep(.021,.026,dist);
          uv-=drop*lip*.63*uGlass/aspect;
          ring=.54*lip*smoothstep(.016,.024,dist);
        }
        // Re-map the single album image before compositing, avoiding doubled type.
        float lensMask=0.;
        vec2 dispersion=vec2(0.);
        if(uSongId==6. && uFront>.001 && uWaterLens.z>.001){
          vec2 ray=(vUv-uWaterLens.xy)*aspect/uWaterLens.z;
          float r2=dot(ray,ray);
          if(r2<.98){
            float paper=zone(uPage);
            lensMask=(1.-smoothstep(.58,.98,r2))*uWaterLens.w;
            vec2 bend=ray*uWaterLens.z/aspect*(.232+.14*r2)*lensMask*uFront*(1.-.38*paper);
            uv-=bend;
            dispersion=bend*(.017+.047*r2)*(1.-.83*paper);
          }
        }
        vec4 f=texture2D(uAlbum,uv);
        if(lensMask>.001 && f.a>.02){
          vec4 red=texture2D(uAlbum,uv-dispersion),blue=texture2D(uAlbum,uv+dispersion);
          f.rb=mix(f.rb,vec2(red.r,blue.b),min(red.a,blue.a)*f.a);
        }
        if(uRack>0.){
          // Keep page type sharp and soften peripheral glass first.
          float paper=zone(uPage);
          float peripheral=1.-smoothstep(.08,.59,radius);
          vec2 d=uSoft*uRack*(1.23-.39*peripheral-.47*paper);
          vec4 soft=.25*(texture2D(uAlbum,uv+d)+texture2D(uAlbum,uv-d)
             +texture2D(uAlbum,uv+vec2(d.x,-d.y))+texture2D(uAlbum,uv+vec2(-d.x,d.y)));
          f=mix(f,soft,(.65-.45*paper)*uRack)*(1.-(.27-.18*paper)*uRack);
        }
        f*=uOpacity;
        f.rgb+=ring*uGlass*vec3(.81,.93,1.)*f.a;
        if(uSongId==9.)f*=1.-.65*ring*uGlass;
        if(uSongId==5. && uMoment<120.)f.rgb+=vec3(.1,.012,.008)*uGlass*f.a*exp(-9.*radius)*(.6+.4*cos(8.*uMoment));
        if(uFront>0.){
          vec4 g=texture2D(uSubject,vUv);
          if(uClose>.001){
            vec2 d=uClose*uSoft*.65;
            g=.64*g+.09*(texture2D(uSubject,vUv+d)+texture2D(uSubject,vUv-d)
              +texture2D(uSubject,vUv+vec2(-d.x,d.y))+texture2D(uSubject,vUv+vec2(d.x,-d.y)));
          }
          float approach=smoothstep(.04,.84,uFront);
          g.rgb=mix(g.rgb,vec3(g.a),.33*(1.-approach));
          g.rgb+=max(vec3(0.),g.rgb-.6*g.a)*uPulse*.16*approach;
          if(uSongId==7.||uSongId==4.||uSongId==3.||uSongId==8.){
            vec2 bend=vec2(g.r-g.b,g.g-.41*g.a)*.065/aspect;
            vec4 image=texture2D(uAlbum,uv+bend);
            float amount=uGlass*g.a*image.a*.36;
            vec3 glass=vec3(texture2D(uAlbum,uv+1.32*bend).r,image.g,texture2D(uAlbum,uv+.69*bend).b);
            g.rgb=mix(g.rgb,glass*g.a,amount);
          }
          // Preserve the glass silhouette only over opaque album pixels.
          if((uSongId==6.||uSongId==8.||uSongId==7.) && f.a>.001 && g.a>.001){
            float cover=f.a*uFront;
            float light=dot(f.rgb,vec3(.213,.715,.072))/f.a;
            vec3 accent=mix(vec3(.96,.985,1.),vec3(.24,.31,.43),smoothstep(.34,.81,light));
            g.rgb=mix(g.rgb,accent*g.a,.32*cover);
          }
          if(uSongId==6.)g*=1.-lensMask*f.a*(.62+.14*zone(uPage));
          vec4 behind=g+b*(1.-g.a);
          vec4 front=f+b*(1.-f.a);
          b=mix(f+behind*(1.-f.a),g+front*(1.-g.a),uFront);
        }else b=f+b*(1.-f.a);
      }
      gl_FragColor=b;
    }`;
  function projectFocus(pass,node,cam,rect,half,spin){
    if(!node){rect.set(-5,-5,1,1);return;}
    node.updateWorldMatrix(true,false);
    var p=pass.point,x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    // Unwind disc spin so the focus mask follows the case, not rotating corners.
    var co=Math.cos(spin||0),si=Math.sin(spin||0);
    for(var j=0;j<4;j++){
      var x=j&1?half:-half,y=j&2?half:-half;
      p.set(x*co+y*si,y*co-x*si,0).applyMatrix4(node.matrixWorld).project(cam);
      x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);
      y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);
    }
    rect.set(.5+(x0+x1)*.25,.5+(y0+y1)*.25,
      Math.max(.065,Math.min(.65,(x1-x0)*.25)),Math.max(.065,Math.min(.65,(y1-y0)*.25)));
  }
  function releaseFocus(){
    window.__hueResponse.unbind();
    if(!prismComposite)return;
    var pass=prismComposite;
    if(pass.albumLive)pass.album.dispose();
    if(pass.sharpLive)pass.backdrop.dispose();
    if(pass.softLive)pass.soft.dispose();
    pass.sharpLive=pass.softLive=false;
    if(pass.subjectLive)pass.subject.dispose();
    pass.subjectLive=false;
    pass.albumLive=pass.active=false;
  }
  function renderPrismForeground(THREE,renderer,drawPass,scene,camera,disc,page,studio,track,fade){
    var opacity=prismForegroundOpacity();
    if(opacity<=0||((!track||fade<=.001)&&opacity>=1)){
      releaseFocus();
      drawPass(null,opacity>0);
      return;
    }
    if(!prismComposite){
      var album=new THREE.WebGLRenderTarget(1,1),backdrop=new THREE.WebGLRenderTarget(1,1);
      album.texture.encoding=backdrop.texture.encoding=renderer.outputEncoding;
      var material=new THREE.ShaderMaterial({
        uniforms:{
          uSongId:{value:0},uMoment:{value:0},uGlass:{value:0},uRatio:{value:1},uClose:{value:0},uWaterLens:{value:new THREE.Vector4()},uHole:{value:new THREE.Vector3()},uTwin:{value:new THREE.Vector3()},
          uRack:{value:0},uFront:{value:0},uSubject:{value:null},uSoft:{value:new THREE.Vector2()},
          uPulse:{value:0},uAlbum:{value:null},uBackdrop:{value:backdrop.texture},uOpacity:{value:1},uFade:{value:1},uMusic:{value:0},uFloorY:{value:.3},
          uDisc:{value:new THREE.Vector4()},uPage:{value:new THREE.Vector4()},
          uLook:{value:new THREE.Vector3()},uStep:{value:new THREE.Vector2()}
        },
        vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:focusShader,blending:THREE.NoBlending,depthTest:false,depthWrite:false,toneMapped:false
      });
      var quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
      quad.frustumCulled=false;
      var compositeScene=new THREE.Scene();
      compositeScene.add(quad);
      prismComposite={album:album,backdrop:backdrop,material:material,scene:compositeScene,
        camera:new THREE.Camera(),point:new THREE.Vector3(),size:new THREE.Vector2(),hidden:[],last:0};
    }
    var pass=prismComposite,u=pass.material.uniforms,now=performance.now();
    var music=document.body.classList.contains('music-mode');
    var book=music&&window.__mobileMusicView==='pet'?1:0;
    var look=focusLooks[Number(track)-1]||focusLooks[0];
    var k=pass.active?1-Math.exp(-(now-pass.last)/165):1;
    pass.last=now;
    var t=window.audioPlayer ? window.audioPlayer.currentTime : 0;
    if(Math.abs(t-pass.lastT)>.65)k=1;
    pass.lastT=t;
    var cue=cueFocus(track,t);
    // Pull focus on phrases. Attacks catch the light without shaking the camera.
    var energy=window.__hueResponse.lightLevel(Number(track));
    pass.glint=pass.track===track && pass.glint!=null?pass.glint+(energy-pass.glint)*k:energy;
    var target=cue*opacity*fade*(.94+.06*pass.glint);
    pass.rack=pass.active && pass.track===track ? pass.rack+(target-pass.rack)*k : target;
    pass.track=track;
    var rack=pass.rack>.002?pass.rack:0;
    var reach=book ? (Number(track)===6 ? .63:Number(track)===8 ? .53:0):1;
    pass.cross=pass.active && pass.trackId===track ? pass.cross+(reach-pass.cross)*k : reach;
    pass.trackId=track;
    var flight=rack*pass.cross;
    var id=Number(track);
    pass.split=null;
    var hero=flight>.002 && takeDepth(scene,id,t,pass);
    var split=pass.split;
    var crown=id===3 && hero && !split ? hero:null;
    // Keep the lens independent of the timed rack focus and its album softening.
    var lens=id===9 && !isReduced() ? opacity*fade*pass.cross:0;
    var hole=lens>.001 && scene.getObjectByName('hue-devour-wall');
    u.uPulse.value=pass.glint;u.uSongId.value=id;
    u.uRatio.value=camera.aspect;
    u.uMoment.value=t;
    u.uGlass.value=(id===9 ? (hole && hole.visible ? Math.max(.88*lens,flight):0):flight)*(music ? .7:1);
    u.uClose.value=flight*(id===3 ? depthWindow(t,75,77,78,80)+depthWindow(t,189,191,192,194)+depthWindow(t,258,260,261,263):
      id===2 ? depthWindow(t,116,118,119,121)+depthWindow(t,237,239,240,242):
      id===7 ? depthWindow(t,59,61,62,64)+depthWindow(t,188,190,191,193):0);
    var depthGain=rack*(book ? .26:music ? .71:1);
    var reveal=depthGain*(crown ? .12:hero ? .76:.93);
    var radius=(3+2*book)*look[2]*(1-.94*reveal);
    u.uRack.value=depthGain;
    u.uSoft.value.set(1.8/innerWidth,1.8/innerHeight);
    var strength=[0,.64,.72,1,1,.92,1,.98,1][id];
    if(id===4 && t<100)strength*=depthWindow(t,54.111,54.35,57.7,58.58);
    if(id===5)strength*=depthWindow(t,217.7,218.16,220.3,223.5);
    if(id===4 && t>100)strength*=depthWindow(t,220.17,221,296,298);
    u.uFront.value=hero?Math.max(.0001,easeFocus((flight-.06)/.87)*strength*(music ? (id===6||id===3||id===8 ? .94:.83):1)):0;
    
    u.uLook.value.lerp(pass.point.set((.55-.2*book)*look[0]+.39*reveal,(.75-.15*book)*look[1]+.22*reveal,radius),k); u.uStep.value.set(u.uLook.value.z/innerWidth,u.uLook.value.z/innerHeight);
    u.uOpacity.value=opacity;u.uFade.value=fade;
    u.uFloorY.value=.24+.17*Math.max(0,Math.min(1,(1.25-innerWidth/innerHeight)/.75));
    u.uMusic.value+=((music?1:0)-u.uMusic.value)*k;
    camera.updateMatrixWorld();
    projectFocus(pass,disc,camera,u.uDisc.value,63,disc.rotation.z);
    projectFocus(pass,music?page:null,camera,u.uPage.value,63);
    renderer.getDrawingBufferSize(pass.size);
    var blend=opacity<1||rack>0||u.uGlass.value>0,auto=renderer.autoClear,hidden=pass.hidden;
    var scale=blend ? 1 :Math.min(.75,1/renderer.getPixelRatio());
    // Reuse each size across short cue gaps. On large buffers limit peak memory.
    var hold=pass.size.x*pass.size.y>2400000 ? 0 : (innerWidth<768?1600:3200);
    if(blend){
      pass.sharpLive=true;pass.lastSharp=now;
      if(pass.softLive && now-pass.lastSoft>hold){pass.soft.dispose();pass.softLive=false;}
    }else{
      if(!pass.soft)pass.soft=pass.backdrop.clone();
      pass.softLive=true;pass.lastSoft=now;
      if(pass.sharpLive && now-pass.lastSharp>hold){pass.backdrop.dispose();pass.sharpLive=false;}
    }
    var backgroundTarget=blend ? pass.backdrop : pass.soft;
    u.uBackdrop.value=backgroundTarget.texture;
    backgroundTarget.setSize(Math.max(1,Math.round(pass.size.x*scale)),Math.max(1,Math.round(pass.size.y*scale)));
    var parts=pass.parts||(pass.parts=[]),rest=pass.rest||(pass.rest=[]);
    var selective=id===1||id===5||(id>=6&&id<=8)||!!split;
    pass.active=true;
    try{
      if(hole)hole.userData.measureFocus=u;
      if(crown){
        if(!pass.from){pass.from=new THREE.Vector3();pass.dest=new THREE.Vector3();}
        var travel=flight*(1-depthWindow(t,199.5,201.8,241.6,244.3));
        pass.from.copy(crown.position);
        var ndc=pass.dest.copy(pass.from).project(camera);
        var arc=t<120?t-65.48:t<210?t-179.17:t-242.54;
        var x=music ? u.uDisc.value.x*2-1 : 0;
        var y=music ? u.uDisc.value.y*2-1 : (camera.aspect<1 ? .245:.04);
        var sweep=Math.cos(arc*.31);
        ndc.x+=travel*(x+(camera.aspect<1 ? .195:.21)*sweep-ndc.x);
        ndc.y+=travel*(y+(camera.aspect<1 ? .075:.105)+.098*Math.sin(arc*.31)-ndc.y);
        crown.position.copy(ndc.unproject(camera));
        var swell=1+travel*(camera.aspect<1 ? .32:.33);
        crown.scale.multiplyScalar(swell);
        crown.updateMatrixWorld(true);
      }
      if(hero){
        if(selective){
          hero.traverseVisible(function(o){
            if(o.isMesh||o.isPoints||o.isLine||o.isSprite)
              (nearMesh(id,o,split)?parts:rest).push(o);
          });
          if(split)split.value=-1;
          else for(var p of parts)p.visible=false;
        }else hero.visible=false;
      }
      drawPass(backgroundTarget,false);
      if(hero)hero.visible=true;
      for(var root of scene.children){
        if(root.visible&&root.name.indexOf('hue-')===0){
          hidden.push(root);root.visible=false;
        }
      }
      var showStudio=studio.visible;
      studio.visible=false;
      if(hero && (!selective||parts.length)){
        if(!pass.subject){
          pass.subject=new THREE.WebGLRenderTarget(1,1);
          pass.subject.texture.encoding=renderer.outputEncoding;
        }
        pass.subject.setSize(pass.size.x,pass.size.y);pass.subjectLive=true;pass.lastSubject=now;
        if(split)split.value=1;
        for(var p of parts)p.visible=true;
        for(var p of rest)p.visible=false;
        hero.visible=true;
        drawPass(pass.subject,false);
        // Project the animated sphere after parallax and portrait framing.
        if(id===6){
          var model=hero.getObjectByName('weight-lens');
          u.uWaterLens.value.set(0,0,0,0);
          if(model&&model.visible){
            var lensU=model.material.uniforms,center=lensU.center.value;
            var pos=pass.point.set(center.x,center.y+.22-1.2*lensU.uPrismOffsetY.value,0)
              .applyMatrix4(hero.matrixWorld).project(camera);
            u.uWaterLens.value.set(.5+.5*pos.x,.5+.5*pos.y,lensU.radius.value,
              (1-lensU.veil.value)*(1-.55*lensU.wind.value));
          }
        }
        hero.visible=false;
        u.uSubject.value=pass.subject.texture;
      }else{
        u.uFront.value=0;u.uSubject.value=null;
        if(pass.subjectLive && now-pass.lastSubject>hold){pass.subject.dispose();pass.subjectLive=false;}
      }
      window.__hueResponse.bind(backgroundTarget.texture,pass.size,id,t,fade*opacity,disc.rotation.z);
      if(blend){
        pass.album.setSize(pass.size.x,pass.size.y);
        pass.albumLive=true;
        drawPass(pass.album,true);
        u.uAlbum.value=pass.album.texture;
      }else{
        u.uAlbum.value=null;
        if(pass.albumLive && now-pass.lastSharp>hold){pass.album.dispose();pass.albumLive=false;}
      }
      renderer.setRenderTarget(null);
      renderer.render(pass.scene,pass.camera);
      // Keep the steady foreground on the native multisampled drawing buffer.
      if(!blend){renderer.autoClear=false;drawPass(null,true);}
    }finally{
      window.__hueResponse.unbind();
      renderer.autoClear=auto;
      renderer.setRenderTarget(null);
      if(hole)hole.userData.measureFocus=null;
      if(split)split.value=0;
      for(var p of parts)p.visible=true;
      for(var p of rest)p.visible=true;
      parts.length=rest.length=0;
      if(hero)hero.visible=true;
      if(crown){
        crown.position.copy(pass.from);
        crown.scale.multiplyScalar(1/swell);
        crown.updateMatrixWorld(true);
      }
      if(showStudio!==undefined)studio.visible=showStudio;
      for(var obj of hidden)obj.visible=true;
      hidden.length=0;
    }
  }


  // 供 3D 背景派發器（03~09）每幀呼叫：施加立體視差，並在「純背景特效（hue-prism-only）」時平滑將特效置中
  function apply3DParallax(scene, camera) {
    if (!scene || !camera) return;
    var doParallax = isDesktopRich() && (Math.abs(curPx) >= 0.0005 || Math.abs(curPy) >= 0.0005);
    var doCenter = centerBlend > 0.001;
    if (!doParallax && !doCenter) return;
    var m = camera.matrixWorld && camera.matrixWorld.elements;
    if (!m || m.length < 16) return;
    var rx = m[0], ry = m[1], rz = m[2];
    var ux = m[4], uy = m[5], uz = m[6];
    var fovRad = (camera.fov || 45) * Math.PI / 180;
    var tanHalf = Math.tan(fovRad * 0.5) / (camera.zoom || 1);
    var aspect = camera.aspect || 1.6;
    var phone=portraitFrame();
    var children = scene.children || [];
    for (var i = 0; i < children.length; i++) {
      var obj = children[i];
      if (!obj || !obj.visible) continue;
      var isGem = obj.name === 'hue-cut-gem';
      var isBackdropWall = (obj.renderOrder === -2 || obj.renderOrder === -1);
      if (!isBackdropWall && !isGem) continue;
      var dx = obj.position.x - camera.position.x;
      var dy = obj.position.y - camera.position.y;
      var dz = obj.position.z - camera.position.z;
      var depth = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (depth < 5) continue;
      var halfH = tanHalf * depth;
      var halfW = halfH * aspect;
      var ox = 0;
      var oy = 0;
      if (doParallax && isBackdropWall) {
        // renderOrder -2 背景牆上限 1.25%（小於 03 majesty 的 2% 餘裕，絕不露白邊）；-1 前景火花稍大以形成多層景深
        var mult = obj.renderOrder === -1 ? 0.018 : 0.0125;
        ox += -curPx * halfW * mult;
        oy += curPy * halfH * (mult * 0.8);
      }
      // The Conquest cast frames itself. Keep its light wall covering the viewport.
      if (doCenter && obj.name !== 'hue-conquest-wall') {
        if (isGem) {
          // 03 皇上吉祥：3D 水晶皇冠平滑降落至視覺正中央
          oy += -0.68 * halfH * centerBlend * (1 - (obj.userData.closeUp || 0));
        } else if (obj.name === 'hue-conquest-sparks') {
          obj.scale.y *= 1 - 0.18 * centerBlend;
          oy += -0.44 * halfH * centerBlend;
        } else if (obj.name === 'hue-fishtank-wall') {
          // 04 魚缸：微幅等比放大＋下移置中，確保頂部水面無接縫
          var fScale = 1 + (.26-.115*phone.solo-.052*phone.caption)*centerBlend;
          obj.scale.x *= fScale;
          obj.scale.y *= fScale;
          oy -= (.25-.103*phone.solo-.124*phone.caption)*halfH*centerBlend;
        } else if (obj.material && obj.material.uniforms && obj.material.uniforms.uPrismOffsetY) {
          // Move the procedural pattern within its full-screen plane.
          // The crown's halo follows the same offset as its hanging gem.
          var offset = obj.name === 'hue-gem-scatter' ? 0.68 : 0.44;
          if(obj.name==='hue-devour-wall')offset-=.025*phone.solo+.174*phone.caption;
          if(obj.name==='hue-weight-wall')offset-=.045*phone.solo+.18*phone.caption;
          if(obj.name==='hue-playdead-wall')offset-=.04*phone.solo+.18*phone.caption;
          if(obj.name==='hue-hero-wall')offset-=.105*phone.caption;
          obj.material.uniforms.uPrismOffsetY.value = offset * halfH * centerBlend / obj.scale.y;
        } else {
          oy += -0.44 * halfH * centerBlend;
        }
      }
      obj.position.x += rx * ox + ux * oy;
      obj.position.y += ry * ox + uy * oy;
      obj.position.z += rz * ox + uz * oy;
    }
  }

  // Normalized, eased portrait framing. Do not follow per-line text width or audio pulses.
  var phoneFrame={solo:0,caption:0}, lastFrameAt=-1;
  function portraitFrame(){
    var now=performance.now(),dt=now-lastFrameAt;
    if(dt<1 && lastFrameAt>=0)return phoneFrame;
    var k=lastFrameAt<0||isReduced()?1:1-Math.exp(-dt/195);
    lastFrameAt=now;
    var classes=document.body.classList;
    var active=innerWidth<768 && innerWidth<innerHeight && classes.contains('hue-prism-only')?1:0;
    var text=active && !classes.contains('hue-visual-only')?1:0;
    phoneFrame.solo+=(active-phoneFrame.solo)*k;
    // On short phones the fixed transport occupies more of the stage.
    var compact=easeFocus((815-innerHeight)/180);
    phoneFrame.caption+=(text*(1+.14*compact)-phoneFrame.caption)*k;
    return phoneFrame;
  }
  window.__hueCinemaFX = {
    portraitFrame:portraitFrame,
    scoreFocus:cueFocus,
    smoothBass: smoothBass,
    triggerDissolve: triggerDissolve,
    backdropMix: backdropMix,
    outgoingTrack: function () { return pendingTrack ? visualTrack : ''; },
    apply3DParallax: apply3DParallax,
    releaseFocus: releaseFocus,
    renderPrismForeground: renderPrismForeground,
    triggerStreak: function (amp) {
      if (isReduced()) return;
      streakAmp = Math.max(0.2, Math.min(1, Number(amp) || 0.75));
      streakTargetY = (Math.random() - 0.5) * 14;
      scheduleVisualFrame();
    },
    getState: function () {
      return {
        envBass: envBass,
        slowBass: slowBass,
        parallax: { x: curPx, y: curPy },
        streakAmp: streakAmp,
        lastTrackNum: lastTrackNum
      };
    }
  };

  // === 極簡專輯製作團隊名單（曲目列表底端低調觸發，毛玻璃展品卡片呈現） ===
  var creditsStyle = document.createElement('style');
  creditsStyle.id = 'hueCreditsStyles';
  creditsStyle.textContent = [
    '#playerTrackListDrawer{max-height:520px !important;max-height:min(74vh,520px) !important;}',
    '#hueCreditsFooter{margin-top:6px;padding-top:6px;border-top:1px solid rgba(15,23,42,0.08);}',
    '#btnHueCreditsTrigger{width:100%;display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border:0;border-radius:10px;background:transparent;color:#64748b;font-size:11px;font-weight:500;letter-spacing:0.12em;cursor:pointer;transition:background-color .2s ease,color .2s ease;}',
    '#btnHueCreditsTrigger:hover{background:rgba(15,23,42,0.05);color:#0f172a;}',
    '#btnHueCreditsTrigger .hue-cr-dots{display:inline-flex;align-items:center;gap:4px;}',
    '#btnHueCreditsTrigger .hue-cr-dots i{display:block;width:4px;height:4px;border-radius:50%;}',
    '#hueCreditsOverlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,0.22);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .28s cubic-bezier(.22,1,.36,1),visibility .28s ease;}',
    '#hueCreditsOverlay.is-open{opacity:1;visibility:visible;pointer-events:auto;}',
    '#hueCreditsCard{position:relative;width:100%;max-width:460px;max-height:82vh;display:flex;flex-direction:column;border-radius:20px;background:rgba(255,255,255,0.94);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border:1px solid rgba(15,23,42,0.08);box-shadow:0 24px 60px -16px rgba(15,23,42,0.22),inset 0 1px 0 rgba(255,255,255,0.9);color:#0f172a;transform:translateY(10px) scale(0.98);transition:transform .32s cubic-bezier(.22,1,.36,1);overflow:hidden;}',
    '#hueCreditsOverlay.is-open #hueCreditsCard{transform:translateY(0) scale(1);}',
    '#hueCreditsHeader{display:flex;align-items:flex-start;justify-content:space-between;padding:22px 24px 14px 24px;border-bottom:1px solid rgba(15,23,42,0.07);flex-shrink:0;}',
    '#hueCreditsTitle{font-size:15px;font-weight:600;letter-spacing:0.06em;color:#0f172a;line-height:1.35;}',
    '#hueCreditsSub{margin-top:3px;font-size:11px;letter-spacing:0.16em;color:#64748b;text-transform:uppercase;}',
    '#btnHueCreditsClose{width:32px;height:32px;margin:-4px -6px 0 12px;border:0;border-radius:9999px;background:transparent;color:#64748b;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background-color .18s ease,color .18s ease;}',
    '#btnHueCreditsClose:hover{background:rgba(15,23,42,0.06);color:#0f172a;}',
    '#hueCreditsBody{padding:16px 24px 24px 24px;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;}',
    '.hue-cr-row{padding:9px 0;border-bottom:1px solid rgba(15,23,42,0.05);}',
    '.hue-cr-row:last-child{border-bottom:0;padding-bottom:2px;}',
    '.hue-cr-role{font-size:11px;letter-spacing:0.06em;color:#64748b;margin-bottom:3px;line-height:1.45;}',
    '.hue-cr-names{font-size:13px;font-weight:500;color:#0f172a;line-height:1.65;}',
    '.hue-cr-names .hue-cr-note{font-weight:400;color:#475569;font-size:12px;}',
    '#hueCreditsRgbBar{display:flex;justify-content:center;gap:8px;padding:12px 0 4px 0;}',
    '#hueCreditsRgbBar i{display:block;width:5px;height:5px;border-radius:50%;}'
  ].join('');
  document.head.appendChild(creditsStyle);

  var CREDITS_ITEMS = [
    ['製作人 Producer', ['知更 John Stoniae']],
    ['詞、曲 Lyrics & Music', ['知更 John Stoniae']],
    ['編曲 Arrangement', ['hue']],
    ['主唱、電吉他 Lead Vocals, Electric Guitar', ['知更 John Stoniae']],
    ['爵士鼓 Drums', ['孫仲熙 Jhong Si Sun']],
    ['貝斯 Bass', [
      '黃建瑋 Jian-Wei Huang (Tracks 01, 03, 06, 08)',
      '蝦蛄 Syagu (Tracks 02, 04, 05, 07, 09)'
    ]],
    ['和聲 Backing Vocals', [
      '知更 John Stoniae (Tracks 03, 04, 07, 08, 09)',
      '孫仲熙 Jhong Si Sun (Tracks 03, 04, 07, 08)',
      '黃建瑋 Jian-Wei Huang (Tracks 03, 04, 07, 08)',
      'David Liu (Track 08)'
    ]],
    ['錄音工程師 Recording Engineers', ['知更 John Stoniae、陳硬核 Hardcore Chen']],
    ['錄音助理 Assistant Recording Engineer', ['吳境倫 Jin Wu']],
    ['錄音室 Recording Studios', [
      'Lights Up Studio',
      '玉成戲院錄音室 YuChen Recording Studio',
      '翠湖春錄音室 Jade Lake Spring Recording Studio'
    ]],
    ['混音工程師 Mixing Engineer', ['知更 John Stoniae']],
    ['混音室 Mixing Studio', ['翠湖春錄音室 Jade Lake Spring Recording Studio']],
    ['母帶後期處理工程師 Mastering Engineer', ['陳陸泰 LuTai Chen (A-Tai)']],
    ['母帶後期處理錄音室 Mastering Studio', ['原艾母帶工程（東京）Mugwort Mastering (Tokyo)']],
    ['器材支援 Equipment Support', ['錢煒安 Zen Chien @112F Recording Studio']],
    ['專輯設計 Album Design', ['知更 John Stoniae', '姆貓 Cape Lee']],
    ['07 狗英雄 · 3D 模型', ['Dalmatian by vinish.dev · CC BY 4.0 · 玻璃材質與耳形改作']]
  ];

  var creditsOverlay = document.createElement('div');
  creditsOverlay.id = 'hueCreditsOverlay';
  creditsOverlay.setAttribute('role', 'dialog');
  creditsOverlay.setAttribute('aria-modal', 'true');
  creditsOverlay.setAttribute('aria-labelledby', 'hueCreditsTitle');
  creditsOverlay.setAttribute('aria-hidden', 'true');

  var creditsCard = document.createElement('div');
  creditsCard.id = 'hueCreditsCard';

  var creditsHeader = document.createElement('div');
  creditsHeader.id = 'hueCreditsHeader';
  var titleWrap = document.createElement('div');
  var titleEl = document.createElement('div');
  titleEl.id = 'hueCreditsTitle';
  titleEl.textContent = 'hue《RGB》專輯製作團隊';
  var subEl = document.createElement('div');
  subEl.id = 'hueCreditsSub';
  subEl.textContent = 'Album Credits';
  titleWrap.appendChild(titleEl);
  titleWrap.appendChild(subEl);

  var closeBtn = document.createElement('button');
  closeBtn.id = 'btnHueCreditsClose';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '關閉製作團隊名單');
  closeBtn.textContent = '×';

  creditsHeader.appendChild(titleWrap);
  creditsHeader.appendChild(closeBtn);

  var creditsBody = document.createElement('div');
  creditsBody.id = 'hueCreditsBody';
  for (var ci = 0; ci < CREDITS_ITEMS.length; ci++) {
    var row = document.createElement('div');
    row.className = 'hue-cr-row';
    var roleEl = document.createElement('div');
    roleEl.className = 'hue-cr-role';
    roleEl.textContent = CREDITS_ITEMS[ci][0];
    var namesEl = document.createElement('div');
    namesEl.className = 'hue-cr-names';
    var lines = CREDITS_ITEMS[ci][1];
    for (var li = 0; li < lines.length; li++) {
      var lineDiv = document.createElement('div');
      lineDiv.textContent = lines[li];
      namesEl.appendChild(lineDiv);
    }
    row.appendChild(roleEl);
    row.appendChild(namesEl);
    creditsBody.appendChild(row);
  }
  var models=document.createElement('details');
  models.id='hueModelCredits';
  models.style.cssText='margin:18px 0 6px;font-size:12px;line-height:1.75;color:#495367';
  var label=document.createElement('summary');
  label.textContent='模型與素材來源 · MODEL CREDITS';
  label.style.cssText='cursor:pointer;letter-spacing:.08em;padding:10px 0';
  models.appendChild(label);
  [
    ['04  水晶魚群 · Innerscene / Mint · CC0','tank04/sources.txt'],
    ['05  大衛、沉思者、維納斯 · Scan the World / SMK','conquest-model-credits.txt'],
    ['05  骨架 · My Segmenter / NIH 3D · CC BY 4.0','conquest-skeleton-license.txt'],
    ['05  心臟 · K. Browne / H. Schlehlein · CC BY 4.0','conquest-heart-credits.txt'],
    ['07  大麥町 · vinish.dev · CC BY 4.0','hero-dog/CREDITS.txt'],
    ['07  手部模型 · WebXR · MIT','hero-dog/webxr-license.txt'],
    ['Three.js / GLTFLoader · MIT','hero-dog/three-LICENSE.txt']
  ].forEach(function(item){
    var a=document.createElement('a');
    a.textContent=item[0];a.href='assets/'+item[1];a.target='_blank';a.rel='noopener noreferrer';
    a.style.cssText='display:block;color:inherit;text-decoration:underline;padding:9px 2px';
    models.appendChild(a);
  });
  creditsBody.appendChild(models);
  var rgbBar = document.createElement('div');
  rgbBar.id = 'hueCreditsRgbBar';
  rgbBar.innerHTML = '<i style="background:#e40012"></i><i style="background:#009e49"></i><i style="background:#0047ab"></i>';
  creditsBody.appendChild(rgbBar);

  creditsCard.appendChild(creditsHeader);
  creditsCard.appendChild(creditsBody);
  creditsOverlay.appendChild(creditsCard);
  document.body.appendChild(creditsOverlay);

  function setCreditsOpen(open) {
    creditsOverlay.classList.toggle('is-open', !!open);
    creditsOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      creditsBody.scrollTop = 0;
      var drawer = document.getElementById('playerTrackListDrawer');
      if (drawer) drawer.classList.add('hidden');
      closeBtn.focus();
    }
  }

  closeBtn.addEventListener('click', function () { setCreditsOpen(false); });
  creditsOverlay.addEventListener('click', function (e) {
    if (e.target === creditsOverlay) setCreditsOpen(false);
  });
  window.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && creditsOverlay.classList.contains('is-open')) {
      e.preventDefault();
      setCreditsOpen(false);
    }
  });

  function ensureCreditsTrigger() {
    var drawer = document.getElementById('playerTrackListDrawer');
    if (!drawer) return;
    var footer = document.getElementById('hueCreditsFooter');
    if (!footer) {
      footer = document.createElement('div');
      footer.id = 'hueCreditsFooter';
      var btn = document.createElement('button');
      btn.id = 'btnHueCreditsTrigger';
      btn.type = 'button';
      btn.innerHTML = '<span>ALBUM CREDITS</span><span class="hue-cr-dots" aria-hidden="true"><i style="background:#e40012"></i><i style="background:#009e49"></i><i style="background:#0047ab"></i></span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        setCreditsOpen(true);
      });
      footer.appendChild(btn);
    }
    if (drawer.lastElementChild !== footer) {
      drawer.appendChild(footer);
    }
  }

  var drawerEl = document.getElementById('playerTrackListDrawer');
  if (drawerEl) {
    ensureCreditsTrigger();
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function () {
        ensureCreditsTrigger();
      }).observe(drawerEl, { childList: true });
    }
  }
  window.__hueOpenCredits = function () { setCreditsOpen(true); };
})();
