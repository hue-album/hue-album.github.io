/* Idle UI and audio-time driven camera choreography. No independent render loop. */
(() => {
  'use strict';
  const IDLE_MS = 20000, body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const prism = document.getElementById('huePrismVisual');
  const PRISM_DELAY = 20;
  const spectrum = [[225, 39, 51], [255, 77, 109], [255, 156, 105], [255, 226, 177], [220, 111, 181], [132, 122, 255], [80, 190, 236]];
  let prismContext, prismSince = null, prismFrame = -Infinity, prismActive = false;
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
    prismFrame = -Infinity;
    body.classList.remove('hue-prism-active');
    window.__wakeHue3D?.(1000);
  }
  function drawPrism(ctx, width, height, phase, bass, treble, mobile) {
    const still = reduce.matches;
    const pivotX = width * ((mobile ? .40 : .48) + (still ? 0 : .07 * Math.sin(phase * .83)));
    const pivotY = height * (.43 + (still ? 0 : .085 * Math.sin(phase * 1.08)));
    const length = Math.hypot(width, height) * 1.15;
    const glow = ctx.createRadialGradient(pivotX, pivotY, 0, pivotX, pivotY, length * .62);
    glow.addColorStop(0, '#471521');
    glow.addColorStop(.50, '#190e23');
    glow.addColorStop(1, '#080913');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    const drift = still ? 0 : Math.sin(phase * 1.35) * .35;
    const power = still ? .22 + .055 * Math.sin(phase * .45) : Math.min(1, .08 + bass * 1.7);
    for (const [index, rgb] of spectrum.entries()) {
      const angle = -.50 + (index - 3) * (.10 + .10 * power) + drift;
      const pin = Math.max(1, length * (.006 + power * .012));
      const x = pivotX + Math.cos(angle) * length;
      const y = pivotY + Math.sin(angle) * length;
      const light = ctx.createLinearGradient(pivotX, pivotY, x, y);
      light.addColorStop(0, `rgba(${rgb.join(',')},.09)`);
      light.addColorStop(.34, `rgba(${rgb.join(',')},${.32 + .38 * power})`);
      light.addColorStop(1, `rgba(${rgb.join(',')},.03)`);
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(x - Math.sin(angle) * pin, y + Math.cos(angle) * pin);
      ctx.lineTo(x + Math.sin(angle) * pin, y - Math.cos(angle) * pin);
      ctx.fill();
    }
    const flare = ctx.createLinearGradient(pivotX - length, pivotY, pivotX, pivotY);
    flare.addColorStop(0, 'rgba(175,32,60,0)');
    flare.addColorStop(1, `rgba(255,192,172,${.28 + .30 * power})`);
    ctx.strokeStyle = flare;
    ctx.lineWidth = 1 + 2 * power;
    ctx.beginPath();
    ctx.moveTo(pivotX - length, pivotY + length * .15);
    ctx.lineTo(pivotX, pivotY);
    ctx.stroke();
    if (!still && treble > .025) {
      ctx.fillStyle = `rgba(255,221,209,${Math.min(.7, treble * 1.7)})`;
      for (let i = 0; i < 18; i++) {
        const reach = (.07 + ((i * 17) % 19) / 50) * width;
        const spread = ((i * 7) % 23 - 11) * height * .018;
        ctx.fillRect(pivotX + reach, pivotY + spread + Math.sin(phase * .8 + i) * 5, i % 3 === 0 ? 2 : 1, 1);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function tickPrism(now, bass, bins, mobile) {
    if (!playbackIdle() || window.__hueCurrentTrack?.num !== '01') { stopPrism(); return; }
    if (prismSince === null) prismSince = now;
    if (now - prismSince < PRISM_DELAY) return;
    if (prismContext === undefined) prismContext = prism.getContext('2d', {alpha:false});
    if (!prismContext) return;
    if (!prismActive) {
      const scale = Math.min(1, (mobile ? 640 : 960) / Math.max(innerWidth, innerHeight));
      prism.width = Math.round(innerWidth * scale);
      prism.height = Math.round(innerHeight * scale);
    }
    const interval = reduce.matches ? .125 : mobile ? 1 / 24 : 1 / 30;
    if (now - prismFrame >= interval) {
      const treble = bins ? (bins[12] + bins[18] + bins[24]) / 765 : 0;
      drawPrism(prismContext, prism.width, prism.height, audio.currentTime, Math.max(0, Math.min(1, bass || 0)), treble, mobile);
      prismFrame = Number.isFinite(prismFrame) ? now - (now - prismFrame) % interval : now;
    }
    if (!prismActive) {
      window.__drawHuePrismForeground();
      prismActive = true;
      body.classList.add('hue-prism-active');
      window.__sleepHue3D?.();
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
  function tick(now, bass, bins) {
    attachAudio();
    const mobile=!!window.__isHueMobileDevice || innerWidth<768;
    tickPrism(now, bass, bins, mobile);
    if (!playbackIdle() || !body.classList.contains('music-mode')) { if (active) stop(false); return; }
    const v=window.hueViewer;
    if (!base || base.track!==window.__hueCurrentTrackIdx || base.view!==window.__mobileMusicView) captureBase(v);
    if (!active) { active=true; body.classList.add('hue-screensaver'); }
    progress=Math.max(0,Math.min(1,(audio.currentTime||0)/Math.max(1,audio.duration||window.__hueCurrentTrack?.duration||1)));
    const p=progress*4; stage=Math.min(3,Math.floor(p));
    if (prismActive) return;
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
    controlsHidden:hidden,active,progress,stage,prismActive,reducedMotion:reduce.matches,pose:pose?{...pose}:null})};
  activity();
})();
