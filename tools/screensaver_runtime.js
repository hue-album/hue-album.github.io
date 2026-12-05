/* Idle UI and audio-time driven camera choreography. No independent render loop. */
(() => {
  'use strict';
  const IDLE_MS = 20000, body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const prism = document.getElementById('huePrismVisual');
  const PRISM_DELAY = 20, PRISM_FADE_MS = 5000;
  // Cue times follow lyrics/01.lrc: first light, reaching, hunger, darkness, and the final embrace.
  const cues = [
    [0, 'glimmer', .28, .22], [43.16, 'light', .50, .36], [73.34, 'reach', .68, .55],
    [89.26, 'hunger', .87, .72], [104.27, 'void', .32, .48], [132.85, 'reach', .70, .57],
    [150.73, 'hunger', .88, .76], [175.67, 'reach', .68, .55], [201.67, 'embrace', .79, .86]
  ];
  let prismContext, prismSince = null, prismFrame = -Infinity, prismActive = false;
  let prismCue = null, prismFadeTimer = null;
  const selector = 'button,#musicModeBottomBar,#musicTopRightControls,#mobileViewSwitcher,#floatingDock,#playBottomControls,#rgbLightboxBar,#mobileCoverTiltHint';
  let timer = null, lastActivity = performance.now(), hidden = false, active = false;
  let base = null, pose = null, audio = null, lastTick = null, progress = 0, stage = 0;
  let down = false, eating = false, skipClickUntil = 0, eatKey = null, wheelUntil = 0;
  const inertBefore = new Map();
  const nodes = () => [...document.querySelectorAll(selector)].filter(n => !n.closest('#hueRgbGate,#rgbLightboxOverlay'));
  const drawer = document.getElementById('playerTrackListDrawer');
  function available() {
    return !!window.hueViewer && !document.hidden && !body.classList.contains('gate-locked') &&
      !body.classList.contains('rgb-lightbox-open') && !body.classList.contains('top-bar-open') &&
      !body.classList.contains('bottom-bar-open') && !window.__petStandaloneActive &&
      (!drawer || drawer.classList.contains('hidden'));
  }
  function attachAudio() {
    if (audio || !window.audioPlayer) return;
    audio = window.audioPlayer;
    ['play','pause','ended','loadedmetadata'].forEach(type => audio.addEventListener(type, reconcile));
  }
  function setHidden(value) {
    if (hidden === value) return;
    hidden = value;
    if (value) nodes().forEach(n => {
      n.classList.add('hue-saver-control');
      inertBefore.set(n, n.hasAttribute('inert'));
      n.setAttribute('inert','');
    });
    else { inertBefore.forEach((was, n) => { if (!was) n.removeAttribute('inert'); }); inertBefore.clear(); }
    body.classList.toggle('hue-idle-ui', value);
  }
  function restoreCamera() {
    const v=window.hueViewer;
    if (base && v && body.classList.contains('music-mode')) {
      v.targetSpherical.radius=base.radius;
      v.targetSpherical.theta=base.theta;
      v.targetSpherical.phi=base.phi;
      window.__musicCamShiftTarget=base.x;
      window.__musicCamShiftYTarget=base.y;
    }
    base=null; pose=null; lastTick=null;
  }
  function stop(restore) {
    if (active) body.classList.remove('hue-screensaver');
    active=false;
    if (restore) restoreCamera();
  }
  function playbackIdle() {
    return hidden && available() && audio && !audio.paused && !audio.ended;
  }
  function stopPrism() {
    prismSince = null;
    if (!prismActive) return;
    prismActive = false;
    prismCue = null;
    prismFrame = -Infinity;
    body.classList.remove('hue-prism-active');
    prismFadeTimer = setTimeout(() => {
      body.classList.remove('hue-prism-layer');
      prismFadeTimer = null;
      window.__wakeHue3D?.(1000);
    }, PRISM_FADE_MS);
  }
  function glassLayer(ctx, x, y, rx, ry, angle, rgb, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(rx, ry);
    const light = ctx.createRadialGradient(-.16, -.14, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(${rgb},${opacity})`);
    light.addColorStop(.58, `rgba(${rgb},${opacity * .64})`);
    light.addColorStop(.82, `rgba(${rgb},${opacity * .32})`);
    light.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function drawPrism(ctx, width, height, time, bass) {
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, spreadTo, warmthTo] = cues[index];
    const [, previousCue, spreadFrom, warmthFrom] = cues[Math.max(0, index - 1)];
    const t = Math.min(1, (time - start) / 5);
    const mix = t * t * (3 - 2 * t);
    prismCue = cue;
    const reduced = reduce.matches;
    const spread = spreadFrom + (spreadTo - spreadFrom) * mix;
    const warmth = warmthFrom + (warmthTo - warmthFrom) * mix;
    const shade = (cue === 'void' ? mix : previousCue === 'void' ? 1 - mix : 0) * .36;
    const pulse = reduced ? .045 * Math.sin(time * .24) : bass * .34;
    const sweep = reduced ? 0 : Math.sin(time * .76) * .27;
    const lift = reduced ? 0 : Math.sin(time * .59 + .65) * .14;
    const wide = width * (.61 + spread * .39 + pulse);
    const tint = ctx.createLinearGradient(0, 0, width, height);
    tint.addColorStop(0, '#e8b6d2');
    tint.addColorStop(.51, '#f8e3ed');
    tint.addColorStop(1, '#cbb8e5');
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, width, height);
    glassLayer(ctx, width * (.18 + sweep), height * (.23 + lift), wide, height * .57,
      -.45, '192,70,123', .54 + warmth * .26);
    glassLayer(ctx, width * (.84 - sweep), height * (.43 - lift), wide, height * .59,
      -.56, '111,91,179', .49 + (1 - warmth) * .22);
    glassLayer(ctx, width * (.36 - sweep * .80), height * (.82 - lift * .48), wide, height * .42,
      -.64, '218,85,113', .35 + warmth * .37 + pulse * .23);
    glassLayer(ctx, width * (.40 - sweep), height * (.22 - lift), wide * 1.08, height * .15,
      -.56 + sweep, '255,251,249', .46 + pulse * .24);
    glassLayer(ctx, width * (.69 + sweep), height * (.69 + lift), wide, height * .19,
      -.62 - sweep, '255,234,224', .51 + warmth * .20);
    if (shade > 0) glassLayer(ctx, width * (.48 + sweep), height * (.46 + lift),
      wide * .68, height * .32, -.35, '94,68,124', shade);
  }
  function tickPrism(now, bass, mobile) {
    if (!playbackIdle() || window.__hueCurrentTrack?.num !== '01') { stopPrism(); return; }
    if (prismSince === null) prismSince = now;
    if (now - prismSince < PRISM_DELAY) return;
    if (prismContext === undefined) prismContext = prism.getContext('2d', {alpha:false});
    if (!prismContext) return;
    if (!prismActive) {
      const scale = Math.min(1, (mobile ? 480 : 960) / Math.max(innerWidth, innerHeight));
      prism.width = Math.round(innerWidth * scale);
      prism.height = Math.round(innerHeight * scale);
    }
    const interval = reduce.matches ? .125 : mobile ? 1 / 20 : 1 / 30;
    if (now - prismFrame >= interval) {
      drawPrism(prismContext, prism.width, prism.height, audio.currentTime, Math.max(0, Math.min(1, bass || 0)));
      prismFrame = Number.isFinite(prismFrame) ? now - (now - prismFrame) % interval : now;
    }
    if (!prismActive) {
      clearTimeout(prismFadeTimer);
      prismActive = true;
      body.classList.add('hue-prism-layer', 'hue-prism-active');
    }
  }
  function reconcile() {
    attachAudio();
    if (!available()) { clearTimeout(timer); timer=null; setHidden(false); stopPrism(); stop(true); return; }
    if (!playbackIdle()) { stopPrism(); stop(false); }
  }
  function arm() {
    clearTimeout(timer); timer=null;
    if (!available() || hidden) return;
    timer=setTimeout(() => {
      timer=null;
      if (!available() || down) return;
      if (performance.now()-lastActivity < IDLE_MS-5) { arm(); return; }
      setHidden(true); reconcile();
    }, Math.max(0, IDLE_MS-(performance.now()-lastActivity)));
  }
  function activity() {
    lastActivity=performance.now(); setHidden(false); stopPrism(); stop(true); attachAudio(); arm();
  }
  function consume(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
  function input(e) {
    const type=e.type, trusted=e.isTrusted, key=e.code||e.key;
    if (trusted && type==='keydown' && eatKey===key) { activity(); consume(e); return; }
    if (trusted && eating && /^(pointermove|touchmove|mousemove)$/.test(type)) { consume(e); return; }
    if (trusted && type==='click' && performance.now()<skipClickUntil) { consume(e); return; }
    if (trusted && type==='keyup' && eatKey===key) { eatKey=null; activity(); consume(e); return; }
    if (/^(pointerup|pointercancel|touchend|touchcancel)$/.test(type)) {
      down=false;
      if (eating && trusted) { eating=false; skipClickUntil=performance.now()+500; consume(e); activity(); return; }
      activity(); return;
    }
    if (trusted && type==='wheel' && performance.now()<wheelUntil) { consume(e); return; }
    const wasHidden=hidden;
    if (/^(pointerdown|touchstart)$/.test(type)) { down=true; skipClickUntil=0; }
    if (trusted && eating && type==='touchstart') { consume(e); return; }
    activity();
    if (wasHidden && trusted) {
      if (/^(pointerdown|touchstart)$/.test(type)) { eating=true; consume(e); }
      else if (type==='wheel') { wheelUntil=performance.now()+200; consume(e); }
      else if (type==='keydown' && !e.ctrlKey && !e.metaKey && !e.altKey) { eatKey=key; consume(e); }
    }
  }
  ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','click','keydown','keyup','wheel','focusin'].forEach(type =>
    window.addEventListener(type,input,{capture:true,passive:false}));
  // Mouse movement restores controls; touch movement is covered by the pointer events above.
  window.addEventListener('mousemove',input,{capture:true,passive:false});
  document.addEventListener('visibilitychange', () => { down=false; eating=false; eatKey=null; activity(); });
  window.addEventListener('blur', () => { down=false; eating=false; eatKey=null; activity(); });
  window.addEventListener('resize', () => { base=null; pose=null; lastTick=null; activity(); });
  reduce.addEventListener('change', () => { stop(true); reconcile(); });
  const contextClass = () => ['gate-locked','music-mode','rgb-lightbox-open','top-bar-open','bottom-bar-open'].filter(x=>body.classList.contains(x)).join(' ');
  let oldContext=contextClass();
  new MutationObserver(() => {
    const current=contextClass();
    if (current!==oldContext) { oldContext=current; activity(); }
  }).observe(body,{attributes:true,attributeFilter:['class']});
  if (drawer) new MutationObserver(activity).observe(drawer,{attributes:true,attributeFilter:['class']});
  // Five framing keyframes across the song, not claims about annotated verse/chorus boundaries.
  const keys=[ [0,.015,1.04,0], [.045,-.015,.98,-12], [-.035,.025,1.02,13], [.055,-.01,.96,8], [0,.01,1.06,0] ];
  function captureBase(v) {
    const t=v.targetSpherical;
    base={track:window.__hueCurrentTrackIdx,view:window.__mobileMusicView,
      theta:reduce.matches?t.theta:(typeof window.__musicBaseTheta==='number'?window.__musicBaseTheta:t.theta),
      phi:reduce.matches?t.phi:(typeof window.__musicBasePhi==='number'?window.__musicBasePhi:t.phi),
      radius:t.radius,x:window.__musicCamShiftTarget||0,y:window.__musicCamShiftYTarget||0};
    pose={theta:t.theta,phi:t.phi,radius:t.radius,x:base.x,y:base.y};
  }
  function tick(now, bass) {
    attachAudio();
    const mobile=!!window.__isHueMobileDevice || innerWidth<768;
    tickPrism(now, bass, mobile);
    if (!playbackIdle() || !body.classList.contains('music-mode')) { if (active) stop(false); return; }
    const v=window.hueViewer;
    if (!base || base.track!==window.__hueCurrentTrackIdx || base.view!==window.__mobileMusicView) captureBase(v);
    if (!active) { active=true; body.classList.add('hue-screensaver'); }
    progress=Math.max(0,Math.min(1,(audio.currentTime||0)/Math.max(1,audio.duration||window.__hueCurrentTrack?.duration||1)));
    const p=progress*4; stage=Math.min(3,Math.floor(p));
    const u=p-stage, smooth=u*u*(3-2*u), a=keys[stage], b=keys[stage+1];
    const values=a.map((value,i)=>value+(b[i]-value)*smooth);
    const calm=reduce.matches, gain=calm?0:(mobile?.45:1), ch=window.__musicCurrentChoreo||{}, time=audio.currentTime||0;
    const breath=Math.sin(time*(ch.bpm||90)/60*Math.PI/8);
    const dt=lastTick===null?.016:Math.max(0,Math.min(.1,now-lastTick));lastTick=now;
    const blend=1-Math.exp(-dt/1.8);
    const desired={theta:base.theta+values[0]*gain+.009*gain*breath,
      phi:base.phi+values[1]*gain,radius:base.radius*(1+(values[2]-1)*(calm?.18:1)+.004*gain*(bass||0)),
      x:base.x+(mobile||calm?0:values[3]),y:base.y+(mobile||calm?0:2*breath)};
    for (const key of Object.keys(desired)) pose[key]+=(desired[key]-pose[key])*blend;
    v.targetSpherical.theta=pose.theta;v.targetSpherical.phi=pose.phi;v.targetSpherical.radius=pose.radius;
    window.__musicCamShiftTarget=pose.x;window.__musicCamShiftYTarget=pose.y;
  }
  window.__hueScreensaver={activity,tick,wakeKey:e=>{if(hidden||eatKey!==null)input(e);},getState:()=>({idleMs:IDLE_MS,idleFor:performance.now()-lastActivity,
    controlsHidden:hidden,active,progress,stage,prismActive,prismCue,reducedMotion:reduce.matches,pose:pose?{...pose}:null})};
  activity();
})();
