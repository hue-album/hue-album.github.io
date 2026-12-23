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
