(()=>{
'use strict';
const IDLE=10000,PDELAY=5,PFADE=5000,body=document.body;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),prism=document.getElementById('huePrismVisual');
let prismContext,prismSince=null,prismFrame=-Infinity,prismActive=false,prismTrack=null,prismCue=null,prismFadeTimer=null;
const selector='button,#musicModeBottomBar,#musicTopRightControls,#mobileViewSwitcher,#floatingDock,#playBottomControls,#rgbLightboxBar,#mobileCoverTiltHint';
let timer=null,lastActivity=performance.now(),hidden=false,active=false,base=null,pose=null,audio=null,lastTick=null,progress=0,stage=0;
let down=false,eating=false,skipClickUntil=0,eatKey=null,wheelUntil=0;
let playedCurrentTrack=false;
const inertBefore=new Map(),nodes=()=>[...document.querySelectorAll(selector)].filter(n=>!n.closest('#hueRgbGate,#rgbLightboxOverlay'));
const drawer=document.getElementById('playerTrackListDrawer');
function available(){return!!window.hueViewer&&!document.hidden&&!body.classList.contains('gate-locked')&&!body.classList.contains('rgb-lightbox-open')&&!body.classList.contains('top-bar-open')&&!body.classList.contains('bottom-bar-open')&&!window.__petStandaloneActive&&(!drawer||drawer.classList.contains('hidden'));}
function attachAudio(){
  if(audio||!window.audioPlayer)return;
  audio=window.audioPlayer;
  audio.addEventListener('timeupdate',prepareSuccessor);
  audio.addEventListener('playing',()=>{if(window.__wakeHue3D)window.__wakeHue3D(900);});
  playedCurrentTrack=!audio.paused;
  audio.addEventListener('play',()=>{if(!audio.paused){playedCurrentTrack=true;schedulePrewarm(window.__hueCurrentTrack&&window.__hueCurrentTrack.num);}reconcile();});
  audio.addEventListener('pause',()=>{
    const pausedDuringPlayback=audio.paused&&playedCurrentTrack&&!audio.ended;
    if(audio.paused)playedCurrentTrack=false;
    if(prismActive&&pausedDuringPlayback)activity(body.classList.contains('hue-prism-only'));
    else reconcile();
  });
  ['ended','loadedmetadata'].forEach(t=>audio.addEventListener(t,reconcile));
  audio.addEventListener('seeked',paintPausedBackdrop);
}
// The playback clock sleeps on pause. Repaint just the requested still frame.
function paintPausedBackdrop(){
  if(!prismActive||!audio||!audio.paused||audio.ended||audio.seeking||
    !body.classList.contains('hue-prism-only')||!window.__hueCurrentTrack)return;
  const n=window.__hueCurrentTrack.num,draw=n==='02'?window.__drawHueIris:n==='03'?window.__drawHueMajesty:n==='04'?window.__drawHueFishtank:null;
  if(!draw)return;
  if(!sizePrism(!!window.__isHueMobileDevice||innerWidth<768||!!window.__isHueSmartTV))return;
  prismCue=draw(prismContext,prism.width,prism.height,audio.currentTime,0,reduce.matches);
  prismFrame=-Infinity;
  if(window.__wakeHue3D)window.__wakeHue3D(180);
}
function setHidden(v){if(hidden===v)return;hidden=v;if(v)nodes().forEach(n=>{n.classList.add('hue-saver-control');inertBefore.set(n,n.hasAttribute('inert'));n.setAttribute('inert','');});else{inertBefore.forEach((w,n)=>{if(!w)n.removeAttribute('inert');});inertBefore.clear();}body.classList.toggle('hue-idle-ui',v);}
function restoreCamera(){const v=window.hueViewer;if(base&&v&&body.classList.contains('music-mode')){v.targetSpherical.radius=base.radius;v.targetSpherical.theta=base.theta;v.targetSpherical.phi=base.phi;window.__musicCamShiftTarget=base.x;window.__musicCamShiftYTarget=base.y;}base=null;pose=null;lastTick=null;}
function stop(r){if(active)body.classList.remove('hue-screensaver');active=false;if(r)restoreCamera();}
const fxKey='hue.backgroundOff';
let fxRequest=0;
let fxOff=!!window.__hueLite;
try{fxOff=fxOff||localStorage.getItem(fxKey)==='1';}catch(e){}
function setFxOff(disabled){
  fxOff=!!disabled||!!window.__hueLyricsOnly;
  if(!window.__hueLite)try{if(fxOff)localStorage.setItem(fxKey,'1');else localStorage.removeItem(fxKey);}catch(e){}
  if(fxOff){clearTimeout(warmTimer);activity(false);}
}
function canPrism(){return !fxOff&&available()&&audio&&!audio.paused&&!audio.ended;}
function playbackIdle(){return hidden&&canPrism();}
function stopPrism(manual=false){
  if(manual||fxOff)fxRequest++;
  prismSince=null;prismTrack=null;
  // Switching off the backdrop must not navigate away, even on idle/resize.
  if(!fxOff){
    if(window.__hueAlbumUnderPrism)window.setMusicMode(false);
    body.classList.remove('hue-prism-only');
  }
  if(!prismActive)return;
  prismActive=false;prismCue=null;prismFrame=-Infinity;
  const duration=(manual||fxOff)?1000:PFADE;
  prism.style.setProperty('--hue-fade-out',duration+'ms');
  body.classList.remove('hue-prism-active');
  prismFadeTimer=setTimeout(()=>{body.classList.remove('hue-prism-layer');prismFadeTimer=null;if(window.__wakeHue3D)window.__wakeHue3D(1000);},duration);
}
const warmedTracks=new Set();
document.addEventListener('hue:fxcold',e=>warmedTracks.delete(e.detail));
let warmTimer=null;
function sizePrism(mobile,force){
  if(prismContext===undefined)prismContext=prism.getContext('2d',{alpha:false});
  if(prismContext&&(!prismActive||force)){const s=Math.min(1,(mobile?480:960)/Math.max(innerWidth,innerHeight)),nw=Math.round(innerWidth*s),nh=Math.round(innerHeight*s);if(prism.width!==nw||prism.height!==nh){prism.width=nw;prism.height=nh;}}
  return!!prismContext;
}
function prewarmTrack(track,mobile){
  if(fxOff)return;
  if(!track||warmedTracks.has(track)||prismActive||body.classList.contains('gate-locked'))return;
  const draw=window.__hueBackdropDraw&&window.__hueBackdropDraw(track);
  if(!draw)return;
  warmedTracks.add(track);
  const lowPower=mobile||!!window.__isHueSmartTV;
  if(sizePrism(lowPower)){try{draw(prismContext,64,64,0,0,reduce.matches);}catch(e){}}
  if(window.__huePrewarm3DBackdrop)window.__huePrewarm3DBackdrop(track);
}
// Prepare only the immediate successor during the final phrase of stable playback.
let nextQueued=false;
function prepareSuccessor(e){
  if(e.target!==audio||nextQueued||!canPrism()||audio.seeking||audio.readyState<3||
     !Number.isFinite(audio.duration)||audio.duration-audio.currentTime>(window.__hueCurrentTrack.num==='03'?90:25)||
     audio.duration-audio.currentTime<3||performance.now()-lastActivity<1600)return;
  const net=navigator.connection;
  if(net&&(net.saveData||/2g/.test(net.effectiveType)))return;
  const state=window.__hueAudioPreloadState, n=state&&state.nextFX;
  if(!n||!window.__hueFXFactories||!window.__hueFXFactories[n]||warmedTracks.has(n))return;
  const generation=warmGeneration;
  nextQueued=true;
  function prepare(){
    nextQueued=false;
    if(generation!==warmGeneration||!canPrism()||audio.seeking||audio.readyState<3||
       n!==state.nextFX||down||audio.duration-audio.currentTime<3)return;
    if(window.__huePrewarm3DBackdrop&&window.__huePrewarm3DBackdrop(n)!==false)warmedTracks.add(n);
  }
  if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1200});else setTimeout(prepare,200);
}
let warmGeneration=0;
function schedulePrewarm(track){
  const generation=++warmGeneration;
  clearTimeout(warmTimer);
  if(fxOff||!track||warmedTracks.has(track)||prismActive)return;
  function run(deadline){
    if(generation!==warmGeneration||!canPrism()||prismActive||warmedTracks.has(track)||
       !window.__hueCurrentTrack||window.__hueCurrentTrack.num!==track)return;
    if(down||performance.now()-lastActivity<1800||audio.seeking||
       (deadline&&deadline.timeRemaining()<6)){
      warmTimer=setTimeout(queue,550);
      return;
    }
    prewarmTrack(track,!!window.__isHueMobileDevice||innerWidth<768);
  }
  function queue(){
    if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:1200});
    else run();
  }
  warmTimer=setTimeout(queue,2000);
}
function tickPrism(now,bass,mobile){
  if(fxOff)return;
  const track=window.__hueCurrentTrack&&window.__hueCurrentTrack.num,draw=(window.__hueBackdropDraw&&window.__hueBackdropDraw(track))||null;
  if(prismActive){
    if(!draw||!audio){stopPrism();return;}
    if(track!==prismTrack){prismTrack=track;prismFrame=-Infinity;}
  }else{
    if(!canPrism()||!draw){stopPrism();return;}
    if(track!==prismTrack){stopPrism();prismTrack=track;}
    if(!hidden){prismSince=null;return;}
    if(prismSince===null){prismSince=now;prewarmTrack(track,mobile);}
    if(performance.now()-lastActivity<IDLE+PFADE||now-prismSince<PDELAY)return;
  }
  const lowPower=mobile||!!window.__isHueSmartTV;
  if(!sizePrism(lowPower))return;
  const iv=reduce.matches? .125:window.__isHueSmartTV?1/15:mobile?1/20:1/30;
  if(now-prismFrame>=iv){prismCue=draw(prismContext,prism.width,prism.height,(audio.paused&&window.__isHueSmartTV)?now*.4:audio.currentTime,Math.max(0,Math.min(1,bass||0)),reduce.matches);prismFrame=Number.isFinite(prismFrame)?now-(now-prismFrame)%iv:now;}
  if(!prismActive)beginPrism(false);
}
function reconcile(){attachAudio();if(!available()){clearTimeout(timer);timer=null;setHidden(false);if(!prismActive)stopPrism();stop(!prismActive);return;}if(!prismActive&&!canPrism())stopPrism();if(!playbackIdle())stop(false);}
function arm(){clearTimeout(timer);timer=null;if(!available()||hidden)return;timer=setTimeout(()=>{timer=null;if(!available()||down)return;if(performance.now()-lastActivity<IDLE-5){arm();return;}setHidden(true);reconcile();},Math.max(0,IDLE-(performance.now()-lastActivity)));}
function activity(keep=prismActive){lastActivity=performance.now();setHidden(false);if(!keep)stopPrism();stop(!keep);attachAudio();arm();}
function consume(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}
// In album view the canvas itself is interactive. In the player keep the
// centre clear for uninterrupted visuals, but reveal the controls when a
// mouse heads for the header or transport. A tap must still only wake.
function reachesControls(e){
  const mouse=e.type==='pointermove'?e.pointerType==='mouse':
    e.type==='mousemove'&&!window.PointerEvent;
  if(!mouse||!e.isTrusted||window.__isHueSmartTV||window.__isHueMobileDevice||innerWidth<768)return false;
  if(!body.classList.contains('music-mode')&&!body.classList.contains('hue-prism-only'))return true;
  return e.clientY<=Math.min(96,innerHeight*.18)||e.clientY>=innerHeight-Math.min(150,innerHeight*.25);
}
function input(e){
  const type=e.type,trusted=e.isTrusted,key=e.code||e.key;
  if(type==='keydown'&&e.key==='Escape'&&document.querySelector('.hue-angles.shown'))return;
  if(type==='keydown'&&prismActive&&(e.key==='Escape'||e.key==='Esc')){eatKey=null;activity(false);return;}
  if(trusted&&type==='keydown'&&eatKey===key){activity();consume(e);return;}
  if(trusted&&eating&&/^(pointermove|touchmove|mousemove)$/.test(type)){consume(e);return;}
  if(trusted&&type==='click'&&performance.now()<skipClickUntil){consume(e);return;}
  if(trusted&&type==='keyup'&&eatKey===key){eatKey=null;activity();consume(e);return;}
  if(type==='keydown'&&(/^Arrow(Left|Right|Up|Down)$/.test(e.key)||e.code==='KeyE')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){activity();return;}
  if(prismActive&&/^(pointermove|mousemove|touchmove|wheel|focusin)$/.test(type)){
    if(reachesControls(e))activity(true);
    if(type==='wheel')consume(e);
    return;
  }
  if(/^(pointerup|pointercancel|touchend|touchcancel)$/.test(type)){
    down=false;
    if(eating&&trusted){eating=false;skipClickUntil=performance.now()+500;consume(e);activity();return;}
    activity();return;
  }
  if(trusted&&type==='wheel'&&performance.now()<wheelUntil){consume(e);return;}
  const wasHidden=hidden;
  if(/^(pointerdown|touchstart)$/.test(type)){down=true;skipClickUntil=0;}
  if(trusted&&eating&&type==='touchstart'){consume(e);return;}
  activity();
  if(wasHidden&&trusted){
    if(/^(pointerdown|touchstart)$/.test(type)){eating=true;consume(e);}
    else if(type==='wheel'){wheelUntil=performance.now()+200;consume(e);}
    else if(type==='keydown'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){eatKey=key;consume(e);}
  }
}
['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','click','keydown','keyup','wheel','focusin','mousemove'].forEach(t=>window.addEventListener(t,input,{capture:true,passive:false}));
document.addEventListener('visibilitychange',()=>{down=false;eating=false;eatKey=null;activity();});
window.addEventListener('blur',()=>{down=false;eating=false;eatKey=null;activity();});
window.addEventListener('resize',()=>{base=null;pose=null;lastTick=null;if(prismActive){sizePrism(!!window.__isHueMobileDevice||innerWidth<768,true);prismFrame=-Infinity;paintPausedBackdrop();}activity();});
document.addEventListener('hue:trackchange',e=>{
  // loadTrack emits this before pausing the old audio source.
  playedCurrentTrack=false;
  const n=e.detail&&e.detail.num;if(!prismActive&&prismTrack&&n!==prismTrack)stopPrism();if(n)schedulePrewarm(n);});
if(reduce.addEventListener)reduce.addEventListener('change',()=>{stop(true);reconcile();});
else if(reduce.addListener)reduce.addListener(()=>{stop(true);reconcile();});
const contextClass=()=>['gate-locked','music-mode','rgb-lightbox-open','top-bar-open','bottom-bar-open'].filter(x=>body.classList.contains(x)).join(' ');
let oldContext=contextClass();
new MutationObserver(()=>{const c=contextClass();if(c!==oldContext){oldContext=c;activity();if(!body.classList.contains('gate-locked')&&window.__hueCurrentTrack&&window.__hueCurrentTrack.num)schedulePrewarm(window.__hueCurrentTrack.num);}}).observe(body,{attributes:true,attributeFilter:['class']});
if(drawer)new MutationObserver(()=>activity()).observe(drawer,{attributes:true,attributeFilter:['class']});
const keys=[[0,.015,1.04,0],[.045,-.015,.98,-12],[-.035,.025,1.02,13],[.055,-.01,.96,8],[0,.01,1.06,0]];
function captureBase(v){const t=v.targetSpherical;base={track:window.__hueCurrentTrackIdx,view:window.__mobileMusicView,theta:reduce.matches?t.theta:(typeof window.__musicBaseTheta==='number'?window.__musicBaseTheta:t.theta),phi:reduce.matches?t.phi:(typeof window.__musicBasePhi==='number'?window.__musicBasePhi:t.phi),radius:t.radius,x:window.__musicCamShiftTarget||0,y:window.__musicCamShiftYTarget||0};pose={theta:t.theta,phi:t.phi,radius:t.radius,x:base.x,y:base.y};}
function tick(now,bass){
  if(!hidden && window.__hueTransportBass)window.__hueTransportBass(now,bass);
  attachAudio();
  const mobile=!!window.__isHueMobileDevice||innerWidth<768;
  tickPrism(now,bass,mobile);
  if(!playbackIdle()||!body.classList.contains('music-mode')){if(active)stop(false);return;}
  const v=window.hueViewer;
  if(!base||base.track!==window.__hueCurrentTrackIdx||base.view!==window.__mobileMusicView)captureBase(v);
  if(!active){active=true;body.classList.add('hue-screensaver');}
  progress=Math.max(0,Math.min(1,(audio.currentTime||0)/Math.max(1,audio.duration||(window.__hueCurrentTrack&&window.__hueCurrentTrack.duration)||1)));
  const p=progress*4;stage=Math.min(3,Math.floor(p));
  const u=p-stage,sm=u*u*(3-2*u),a=keys[stage],b=keys[stage+1],vals=a.map((val,i)=>val+(b[i]-val)*sm);
  const calm=reduce.matches,gain=calm?0:(mobile? .45:1),ch=window.__musicCurrentChoreo||{},tm=audio.currentTime||0,br=Math.sin(tm*(ch.bpm||90)/60*Math.PI/8);
  const dt=lastTick===null? .016:Math.max(0,Math.min(.1,now-lastTick));lastTick=now;
  const bl=1-Math.exp(-dt/1.8),des={theta:base.theta+vals[0]*gain+.009*gain*br,phi:base.phi+vals[1]*gain,radius:base.radius*(1+(vals[2]-1)*(calm? .18:1)+.004*gain*(bass||0)),x:base.x+(mobile||calm?0:vals[3]),y:base.y+(mobile||calm?0:2*br)};
  for(const k of Object.keys(des))pose[k]+=(des[k]-pose[k])*bl;
  v.targetSpherical.theta=pose.theta;v.targetSpherical.phi=pose.phi;v.targetSpherical.radius=pose.radius;
  window.__musicCamShiftTarget=pose.x;window.__musicCamShiftYTarget=pose.y;
}
function beginPrism(manual){
  if(window.__hueLite && !prismActive && window.__wakeHue3D)window.__wakeHue3D(1200);
  clearTimeout(prismFadeTimer);
  if(!prismActive)prism.style.setProperty('--hue-fade-in',(manual?1000:PFADE)+'ms');
  if(prismTrack)warmedTracks.add(prismTrack);
  prismActive=true;
  body.classList.add('hue-prism-layer','hue-prism-active');
}

function startPrism(opts){
  attachAudio();
  if(!audio||body.classList.contains('gate-locked'))return;
  const keepUI=!!(opts&&opts.keepUI);
  if(fxOff)return;
  if(!window.__hueBackdropDraw && window.__hueLoadFx){
    const ticket=++fxRequest;
    window.__hueLoadFx().then(function(ok){
      if(ticket!==fxRequest || fxOff)return;
      if(ok)startPrism(opts);else setFxOff(true);
    });
    return;
  }
  if(!(window.__hueCurrentTrack&&window.__hueCurrentTrack.num)&&window.loadTrack)window.loadTrack(0,!keepUI);
  const tr=window.__hueCurrentTrack&&window.__hueCurrentTrack.num;
  if(!(window.__hueBackdropDraw&&window.__hueBackdropDraw(tr)))return;
  if(!keepUI&&audio.paused){if(window.__huePlayControls&&typeof window.__huePlayControls.setPlayingState==='function')window.__huePlayControls.setPlayingState(true);else audio.play().catch(()=>{});}
  prismTrack=tr;prismFrame=-Infinity;
  sizePrism(!!window.__isHueMobileDevice||innerWidth<768);
  beginPrism(true);
  paintPausedBackdrop();
  if(keepUI){lastActivity=performance.now();setHidden(false);arm();}else{setHidden(true);}
  if(window.__wakeHue3D)window.__wakeHue3D(1000);
}
window.__hueScreensaver={setFxOff,isFxOff:()=>fxOff,activity,tick,startPrism,stopPrism,prismOpacity:()=>Number(getComputedStyle(prism).opacity),wakeKey:e=>{if(hidden||eatKey!==null||(prismActive&&(e.key==='Escape'||e.key==='Esc')))input(e);},getState:()=>({idleMs:IDLE,idleFor:performance.now()-lastActivity,controlsHidden:hidden,active,progress,stage,prismActive,prismTrack,prismCue,reducedMotion:reduce.matches,pose:pose?{...pose}:null})};
activity();
})();
