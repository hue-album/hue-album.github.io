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
      top:-22px;bottom:calc(0px - var(--hue-player-bottom));left:-24px;right:-24px;
      background:linear-gradient(transparent,rgba(255,255,255,.76) 53%,rgba(255,255,255,.94));
      opacity:.14;transition:opacity .5s ease;
      -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);
      mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);
    }
    body.hue-prism-active #musicModeBottomBar::before {opacity:.93}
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
