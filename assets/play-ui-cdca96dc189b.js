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
  control.className = 'hue-progress-side is-right';
  control.innerHTML = `
    <div class="hue-progress-glass hue-volume-glass" aria-hidden="true"><div class="hue-volume-fill"></div></div>
    <button type="button" id="btnPlayerVolume" class="hue-progress-button" aria-label="音量" aria-expanded="false" aria-controls="hueVolumePanel">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/><path data-sound d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path data-mute d="m16 10 4 4m0-4-4 4" hidden/>
      </svg>
    </button>
    <div id="hueVolumePanel" hidden>
      <input id="playerVolumeSlider" type="range" min="0" max="100" value="100" aria-label="音量" aria-orientation="vertical" aria-valuetext="100%">
    </div>`;
  progress.appendChild(control);
  const style = document.createElement('style');
  style.textContent = `
    #hueVolumeControl {--volume-height:clamp(112px,24vh,164px);--volume-target:44px;
      --volume-slider-height:calc(var(--volume-height) - 36px);--volume-level:1;--volume-color:#e40012}
    #btnPlayerVolume[aria-expanded=true] {color:#0f172a}
    .hue-volume-glass {transition:height .28s cubic-bezier(.22,1,.36,1)}
    #hueVolumeControl:has(#btnPlayerVolume[aria-expanded=true]) .hue-volume-glass {height:var(--volume-height)}
    #hueVolumePanel {position:absolute;right:-4px;bottom:22px;width:var(--volume-target);height:var(--volume-slider-height);
      animation:hueVolumeHitArea .28s cubic-bezier(.22,1,.36,1) both}
    #hueVolumePanel[hidden],#hueVolumeControl svg [hidden] {display:none}
    .hue-volume-fill {position:absolute;inset:auto 0 0;height:calc(35px + (100% - 35px) * var(--volume-level));
      color:var(--volume-color);background:linear-gradient(180deg,#ffffff40,transparent 65%),currentColor;
      opacity:0;transition:height .13s ease-out,color .35s ease,opacity .16s ease}
    #hueVolumeControl:not([data-empty]):has(#btnPlayerVolume[aria-expanded=true]) .hue-volume-fill {opacity:.42}
    #playerVolumeSlider {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);
      width:var(--volume-slider-height);height:var(--volume-target);margin:0;opacity:0;cursor:ns-resize;touch-action:none;direction:ltr}
    #hueVolumeControl:has(#playerVolumeSlider:focus-visible) .hue-volume-glass {outline:2px solid #64748b;outline-offset:2px}
    @keyframes hueVolumeHitArea {from {clip-path:inset(100% 0 0)} to {clip-path:inset(0)}}
    @media (prefers-reduced-motion:reduce) {
      #hueVolumePanel {animation:none}
      .hue-volume-glass,.hue-volume-fill {transition:none}
    }
  `;
  document.head.appendChild(style);
  const button = control.querySelector('button');
  const panel = control.querySelector('#hueVolumePanel');
  const slider = panel.querySelector('input');
  const soundIcon = button.querySelector('[data-sound]');
  const muteIcon = button.querySelector('[data-mute]');
  let lastAudiblePercent = Number(slider.value);
  function syncColor(track) {
    control.style.setProperty('--volume-color', track?.color || '#e40012');
  }
  syncColor(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', e => syncColor(e.detail));
  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    syncButtonLabel();
  }
  function syncButtonLabel() {
    button.setAttribute('aria-label', panel.hidden ? '音量' : slider.value === '0' ? '恢復音量' : '靜音');
  }
  function applyVolume() {
    const percent = Number(slider.value);
    const level = percent / 100;
    if (percent > 0) lastAudiblePercent = percent;
    window.__hueSetVolume(level);
    slider.setAttribute('aria-valuetext', `${percent}%`);
    control.style.setProperty('--volume-level', level);
    control.toggleAttribute('data-empty', level === 0);
    soundIcon.toggleAttribute('hidden', level === 0);
    muteIcon.toggleAttribute('hidden', level !== 0);
    syncButtonLabel();
  }
  button.addEventListener('click', () => {
    if (panel.hidden) {
      setOpen(true);
      window.__setMusicViewShelfOpen?.(false);
      slider.focus({preventScroll:true});
    } else {
      slider.value = slider.value === '0' ? lastAudiblePercent : 0;
      applyVolume();
    }
  });
  slider.addEventListener('input', applyVolume);
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !control.contains(e.target)) setOpen(false);
  });
  window.__hueDismissVolume = () => {
    if (panel.hidden) return false;
    setOpen(false);
    button.focus({preventScroll:true});
    return true;
  };
})();

// Measured from audio/01.mp3. Each pair is [centiseconds, onset strength from 0 to 100].
// 35–155 Hz band, 40 ms RMS, 10 ms hops, rising above the previous 160 ms bass level.
const HUE_MORE_BASS_EVENTS = [
    [1211,100], [1275,100], [1339,100], [1404,100], [1451,100], [1531,100], [1593,100], [1657,100], [1707,100], [1786,100],
    [1850,100], [1914,100], [1976,100], [2010,100], [2042,76], [2075,58], [2105,53], [2137,68], [2185,50], [2234,70],
    [2264,55], [2345,80], [2376,70], [2408,66], [2440,66], [2469,56], [2518,87], [2551,46], [2599,56], [2663,52],
    [2711,46], [2743,69], [2775,65], [2808,56], [2839,72], [2919,63], [2951,52], [2998,42], [3029,60], [3061,41],
    [3107,86], [3139,64], [3171,55], [3204,60], [3283,60], [3367,56], [3429,49], [3462,59], [3508,45], [3541,82],
    [3620,61], [3684,73], [3733,61], [3764,61], [3797,53], [3831,54], [3862,71], [3924,74], [3974,65], [4020,52],
    [4051,70], [4084,47], [4117,48], [4149,52], [4196,71], [4228,69], [4273,62], [4340,90], [4403,100], [4469,100],
    [4514,100], [4546,68], [4595,100], [4658,100], [4718,100], [4783,100], [4850,100], [4929,87], [4978,100], [5040,100],
    [5106,100], [5169,83], [5234,86], [5297,100], [5361,95], [5425,100], [5488,100], [5541,84], [5615,81], [5679,100],
    [5743,100], [5808,100], [5872,100], [5918,89], [5949,75], [5999,100], [6032,45], [6061,100], [6126,100], [6157,92],
    [6189,100], [6268,91], [6316,100], [7260,73], [7339,62], [7371,51], [7435,54], [7499,53], [7548,64], [7597,40],
    [7626,96], [7690,56], [7752,59], [7800,63], [7846,58], [7879,77], [7913,60], [7944,77], [8026,67], [8057,53],
    [8089,62], [8150,61], [8215,65], [8249,61], [8279,56], [8328,55], [8391,53], [8470,50], [8518,71], [8568,63],
    [8598,54], [8648,85], [8727,52], [8760,45], [8791,54], [8823,57], [8871,70], [8904,62], [8937,45], [8967,67],
    [9015,48], [9047,60], [9078,50], [9110,41], [9175,52], [9223,46], [9255,58], [9301,51], [9333,65], [9381,53],
    [9445,57], [9493,54], [9524,71], [9557,63], [9590,58], [9637,58], [9669,78], [9732,54], [9777,46], [9812,80],
    [9845,59], [9890,59], [9922,82], [9955,51], [9987,82], [10034,72], [10065,70], [10100,63], [10146,62], [10179,69],
    [10211,47], [10259,78], [10290,73], [10323,81], [10370,63], [10402,90], [10502,43], [10546,66], [10614,41], [10674,49],
    [10755,51], [10800,60], [10849,47], [10913,60], [10978,46], [11011,43], [11057,74], [11168,66], [11234,43], [11297,66],
    [11361,41], [11393,47], [11425,56], [11458,46], [11521,59], [11551,72], [11634,46], [11693,54], [11775,42], [11803,82],
    [11853,53], [11933,45], [11967,45], [11998,44], [12032,43], [12077,57], [12187,46], [12252,45], [12286,63], [12316,55],
    [12381,53], [12429,62], [12831,46], [12861,100], [12909,95], [12956,100], [13288,100], [13339,46], [13386,49], [13418,42],
    [13465,47], [13497,72], [13562,62], [13609,73], [13642,46], [13675,59], [13724,52], [13770,54], [13801,80], [13872,46],
    [13956,52], [14010,55], [14074,61], [14121,61], [14153,52], [14188,59], [14232,57], [14263,62], [14297,50], [14329,73],
    [14394,72], [14440,59], [14488,72], [14534,59], [14566,55], [14629,48], [14660,41], [14694,49], [14741,41], [14790,47],
    [14821,44], [14918,75], [14949,42], [14996,59], [15030,53], [15063,56], [15094,50], [15141,74], [15173,70], [15208,62],
    [15236,52], [15283,71], [15316,41], [15365,75], [15411,80], [15475,54], [15507,43], [15571,48], [15618,55], [15652,69],
    [15683,62], [15716,69], [15744,58], [15794,79], [15858,62], [15894,43], [15938,50], [15970,57], [16020,63], [16068,73],
    [16114,64], [16158,73], [16193,61], [16225,59], [16274,54], [16320,66], [16368,67], [16435,59], [16498,60], [16562,42],
    [16595,44], [16628,62], [16675,68], [16707,57], [16740,47], [16787,45], [16818,74], [16881,54], [16926,46], [16961,57],
    [16993,68], [17040,82], [17072,71], [17117,59], [17169,81], [17200,54], [17249,53], [17332,59], [17373,69], [17422,87],
    [17469,42], [18380,100], [18414,53], [18472,44], [18519,42], [18570,56], [18602,70], [18634,49], [18665,52], [18732,56],
    [18781,69], [18827,64], [18873,65], [18937,59], [18988,69], [19035,63], [19080,46], [19115,62], [19146,45], [19179,59],
    [19244,59], [19294,51], [19339,58], [19386,70], [19450,63], [19484,63], [19578,45], [19657,100], [19690,55], [19740,56],
    [19772,45], [19806,74], [19851,45], [19881,57], [19945,57], [20009,66], [20041,46], [20084,47], [20152,59], [20199,61],
    [20264,48], [20327,48], [20361,52], [20390,58], [20433,56], [20553,100], [20587,48], [20615,48], [20680,40], [20760,50],
    [20807,75], [20856,100], [20934,45], [20996,55], [21081,67], [21109,100], [21190,58], [21268,64], [21318,75], [21363,78],
    [21445,65], [21523,68], [21554,48], [21585,44], [21618,48]
];

// Continuous RMS envelope from audio/01.mp3: 8 samples/s, centered 250 ms windows,
// 95–3400 Hz band, -47 to -15 dBFS quantized into 64 ordered levels.
const HUE_MORE_ENVELOPE =
  '000000000000004adaYVXYWWYZXWYYWYYZYWYaaZXXXYYZZYXXXYZZYXYYYXWXXXYYYXWXYYXXXXYZYZYXXYZZYXXYYYYZZY'
 +
  'ddabZhkeaZbeecYYlmabdecYYXklZZadfcZZkleacfdZYXjkbZZbcdcYckjZYdljddaegihgklnoqsrprqoqpqrutqqpootu'
 +
  'pttqqrtrrrrruvssrqvvrruvuupqqppovvppqqssqruvsrtusqrruvrqponuwtsvwtyzvrqpqvurqrsuurrutqquvtrrrvvs'
 +
  'srrrttrrutturrqrrqvvqppqtusstvtsttsrrruvsutrruuruuqqpqroligmnfaZgkhZTklYUbhifefmnhcYgibRSkmcUVhm'
 +
  'mjhmngYZffedVRlmZabilieanpkjknomigooecchlmlknngacghhfWhlgbZfnnghkpqhbchjfVQkmdXZfhdfgmpkfjmkdegl'
 +
  'mfghhkkgXfooonfimnjfnpjedhgbbaZZYZabaYYZYabZYYZaaZajmmjfmqonkknmkgjpqomidaYYYZYaakqqqprrooopqsts'
 +
  'tuuuvwvsponvywvvyxstwyzywuxytsvxxwvuxwqtvxyyvvyxsxzxtrqpuyzzzzz--xsxzwvvvwwsqy---z---yvxyvwvvyyw'
 +
  'vxxutuxyyxwvwwtuuwxxwtxzwuuvwxxwyzwxyxutsrw-ywxyz-zwtyyvvvvutsty_-yz---yvxzyyyyusqqvwrrsrqqpruur'
 +
  'qrtsssssuussrqvvrquvuurrrqrquvqqststsswxsqrsssssuurrrpowwqttvxxututtstpfeilmlmorroonprsrsuupghkl'
 +
  'ihjqtssroprtrorronpqppqqsrnqoptrqqstssrrvwtqttqsroqrtuutojggklnnpsronoqsssuvtmihmmkinuvsssrpnsuu'
 +
  'tpmnssnrvxxvuuuvvvupruwxvvxyxtuxyxtspgdbZbaZaaaYYaZZZZZZbcbZZhllnllqqonqttrnprpomkigecaXXaabqvup'
 +
  'glnnopqrtuvvvvwwxwrpowywvvyxuuwy-zxwwyvttvyxvvxywtwzzzxvuwvuxwuusqry-zzzz--yvxzxvwxwvsqwz---z-_-'
 +
  'xwzyyzyyyxwxyvuxz--yxvwxuuuwywvsvxwuxyzxvwxzyxzwtutrvzzxxy--zytxzwxxvvussy-zzz-__yvy-yyzzzzywyxu'
 +
  'rrsppqrvvustwusssttssrqpvvrrtuqprrqqpquvtsqpqqqqtvsrvurrttuurrsrrvvtruvstuuttsrvvrstrrstruwursut'
 +
  'rrruvrssrqtussvvvvrrrqruusuurruusruurrrrvxvsvvrqstrrtuty-ywusobQ4YZQXdebXYTOUWaXXcaQFIZZTadebYUO'
 +
  'QOYaTWSCFEYdZRXaTF0002JQPQPF00quruutuwyzyz-yy-zxxwzzttxzz_-xvxzwuux-ywwyxttwyzyvuxywyxvtrqquyzzz'
 +
  'zz_-vvyzxvwvwvrqx--z-__--z-_-zwwwttswxstwxy-zwvwvrtwwxxurwwuvxzzywvz-zyxwxxtrx_zwy--_zwwzyzzxywt'
 +
  'rx_-z_-zzz-z____--zyyyxvqprrrrolrrjiloooppuupopssqnlrrmmnqwyxywwvrqrrrqomrsnnopnmoouvpoonsttuwwt'
 +
  'z_--wmaB000000000000000000000000000000000000';
const HUE_MORE_ENVELOPE_LEVELS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

// Dominant melodic pitch estimated from the harmonic spectrogram of audio/01.mp3.
// Smoothed and normalized from the 12th to 88th percentile at the same 8 Hz as the RMS curve.
const HUE_MORE_MELODY =
  '_______________________________-xpcNB3000000000000000001110000000000000000000000000000000127GSem'
 +
  'qtuwxvqgTH86AKWgkjcSH942211110000149EGE941000000000028JWhmjcRG720015BJRXbddedbWOG831001111000001'
 +
  '11111111001111111001112358ACDEFFGGHHHHHHHHHHGFEDDCCCCCB9645CLUZbbaZVOG84221111111111111111111111'
 +
  '11112235788779BEGHHGEA6446BGNTYbcbbaaaaZWTQPPNJE9646DPcox_______-z-_____________________________'
 +
  '____xriXLFEKTbfhhhiknqtvvwwwvurniecdegjpv___________________________________-xpdRKLTdntvqfRGDHQY'
 +
  'dfgilosuvwwwwwvurniecbabbdfjnswz-___________________-___________________________________________'
 +
  '______vZKB6311111111111111111111111111111111111000259DFHHHHHHHHIIIJKJGB63222236CHLLHC63211000000'
 +
  '00000011111110000000000000000000000147BEGHHILTix__paQKIIIIJMOQRSSSSSQMG8200000000011111111111111'
 +
  '111111111110011123579BCEFGHHIIJMRWabbYUQNMOSWYXSLD7203BMUacdcaWPG8421000000000000000001111222222'
 +
  '46BFKNQSWadgkosrkXLCABCDC9669HPVaejpttofTLILQVWTMD6113BNbllcOB300000000003BNbllbNC78DIMPQSWZdfhk'
 +
  'ptvtoifddddccbbaaabbcddbVMB2019JTcjrw-_____________-yqfTNTfry___________________________________'
 +
  '________________qRB42111111111111110000001110000000001122358BDFGHHIJNUgu___ugUMIGEA6311136BHNQSS'
 +
  'SSQMF8200111111111111111111111111224677520001248BEGHIJMRWbeghiiiheZTPOPRSSSRPLF8200005BED9531100'
 +
  '0011110011111100000000001111111236AEGGGGGGHHHHHHHHGEB743211100148CDBADIMOMG941000000001111111000'
 +
  '000000000000000136AGKLKJIILPUWUQLIGFFFGIKPVbhkkgZQH810000029HMOKE72002467510000018EJJE710037ABB9'
 +
  '51000028GOUXXVSOLIE9500000259EILNPQRSTUVXacdZSI942211111111110000000111111111111122357ADFHHHHHHI'
 +
  'IIKOUZefebXTRRRRRSSSSSTVYbdcYSORgy__tbLB532111111111111001111111112368BDFGHHHHHHHHHHHHHHIJMOPQRS'
 +
  'SRRTZp_______xfSI94236CGGC7421000123322126DKNKE730000123458BFIKNQQNLIHFDA9BEILMOPRSUURLC62112222'
 +
  '2211249FJLMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN';

(() => {
  'use strict';

  // Playback time, cue, opening of the rays, reach, haze density, transition seconds.
  const cues = [
    [0, 'mist', .66, .87, .19, 1],
    [43.16, 'light', .71, .91, .30, 1.4],
    [47.44, 'wake', .94, 1, .48, 5],
    [73.34, 'reach', 1, 1.05, .55, 5],
    [89.26, 'hunger', .90, 1.02, .62, 5],
    [104.27, 'void', .56, .82, .65, 5],
    [114.25, 'absorb', .24, .63, .76, 5],
    [119.09, 'ember', .23, .60, .88, 2],
    [132.85, 'return', .95, 1, .72, 5],
    [150.73, 'hunger', .88, .98, .78, 5],
    [175.67, 'reach', 1, 1.04, .83, 5],
    [201.67, 'embrace', .75, .88, .87, 5],
    [207, 'afterglow', .18, .57, .80, 11],
  ];
  // Entry, slope, length, width, opacity, opening threshold, fan direction and viewport height.
  const landscapeRays = [
    [.88, .62, 1.72, .56, .96, 0, -.3, 0],
    [.68, .44, 1.47, .37, .84, .27, .8, .14],
    [1.09, .83, 1.72, .51, .86, .35, -.8, .29],
    [.49, .35, 1.29, .30, .64, .42, 1, .09],
    [1.23, .91, 1.75, .40, .74, .43, -1, .33],
  ];
  const portraitRays = [
    [.86, .37, 1.72, .59, .97, 0, -.3, 0],
    [.55, .23, 1.60, .43, .88, .28, .9, .18],
    [1.11, .55, 1.78, .54, .88, .36, -.9, .37],
  ];
  // Strong measured hits are spaced out to keep the short rays readable.
  const accentHits = [];
  for (const event of HUE_MORE_BASS_EVENTS) {
    if (event[1] < 64) continue;
    if (accentHits.length && event[0] - accentHits.at(-1)[0] < 48) continue;
    accentHits.push(event);
  }
  const accents = [[.79, .54], [1.02, .66], [.60, .33]];
  // Phase, drift speed, half-width and density of the drifting cloud banks.
  const cloudBanks = [[.25, .087, .35, .84], [.98, .119, .29, .92], [1.54, .064, .40, .83]];
  const clamp = value => Math.max(0, Math.min(1, value));
  const soften = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const mix = (from, to, amount) => from + (to - from) * amount;
  const bell = value => Math.exp(-value * value);
  let textures;

  function buffer(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function fog(color, size = 128) {
    const canvas = buffer(size, size);
    const ctx = canvas.getContext('2d');
    const radius = size / 2;
    const fill = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
    fill.addColorStop(0, '#' + color + 'ff');
    fill.addColorStop(.45, '#' + color + 'a0');
    fill.addColorStop(.78, '#' + color + '30');
    fill.addColorStop(1, '#' + color + '00');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, size, size);
    return canvas;
  }

  function makeShaft(width = 256, height = 96, cool = false) {
    const canvas = buffer(width, height);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const along = x / (canvas.width - 1);
      const taper = soften(along / .073) * (1 - soften((along - .32) / .68));
      const spread = .091 + .28 * along;
      for (let y = 0; y < canvas.height; y++) {
        const across = 2 * y / (canvas.height - 1) - 1;
        const lit = .94 * bell(across / spread);
        const scatter = .32 * bell(across / (spread * 2.18));
        const texture = .90 + .06 * Math.cos(across * 8 + along * 2.8);
        const i = (y * canvas.width + x) * 4;
        const daylight = 255 - 19 * scatter / (lit + scatter);
        image.data[i] = daylight - (cool ? 26 : 0);
        image.data[i + 1] = daylight - (cool ? 9 : 10);
        image.data[i + 2] = daylight - (cool ? 0 : 32);
        image.data[i + 3] = 255 * clamp((lit + scatter) * taper * texture)
          * (1 - soften((Math.abs(across) - .78) / .22));
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function makeCloud() {
    const canvas = buffer(192, 80);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      const v = y * 2 / (canvas.height - 1) - 1;
      for (let x = 0; x < canvas.width; x++) {
        const u = x * 2 / (canvas.width - 1) - 1;
        const ridge = .088 * Math.sin(u * 2.3 + .8);
        const radius = Math.hypot(u, (v - ridge) * 1.48);
        const outline = 1 - soften((radius - .21) / .79);
        const detail = .77 + .12 * Math.cos((v - ridge) * 6);
        const index = (y * canvas.width + x) * 4;
        image.data[index] = 152;
        image.data[index + 1] = 159;
        image.data[index + 2] = 174;
        image.data[index + 3] = 255 * outline * detail;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function drawTexture(ctx, texture, x, y, width, height, opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(texture, x - width / 2, y - height / 2, width, height);
  }

  function lastHitAt(hits, time) {
    let start = 0, end = hits.length;
    while (start < end) {
      const middle = (start + end) >>> 1;
      if (hits[middle][0] <= time * 100) start = middle + 1;
      else end = middle;
    }
    return start - 1;
  }

  function beatAt(time, reduced) {
    const attack = reduced ? .21 : .10;
    const decay = reduced ? .61 : .46;
    let response = 0;
    for (let i = lastHitAt(HUE_MORE_BASS_EVENTS, time); i >= 0; i--) {
      const [at, strength] = HUE_MORE_BASS_EVENTS[i];
      const elapsed = time - at / 100;
      if (elapsed >= attack + decay) break;
      const envelope = soften(elapsed / attack) * (1 - soften((elapsed - attack) / decay));
      response = Math.max(response, strength / 100 * envelope);
    }
    return response * (reduced ? .39 : 1);
  }

  function audioCurveAt(samples, time) {
    const sample = Math.max(0, Math.min(samples.length - 1, time * 8));
    const index = Math.floor(sample);
    const next = Math.min(index + 1, samples.length - 1);
    const level = mix(HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[index]),
      HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[next]), sample - index);
    return level / 63;
  }

  function envelopeAt(time) {
    return clamp((audioCurveAt(HUE_MORE_ENVELOPE, time) * 63 - 16) / 47);
  }

  function melodyAt(time) {
    return audioCurveAt(HUE_MORE_MELODY, time) * 2 - 1;
  }

  // Keep the sunbeams moving during sustained notes and gaps between beats.
  function swayAt(time) {
    return .79 * Math.sin(time * .86) + .21 * Math.sin(time * .49 + .42);
  }

  function lightEnergyAt(time) {
    const current = envelopeAt(time);
    // Emphasize changes from the recent level so a steady verse visibly breathes too.
    const recent = (envelopeAt(time - .35) + envelopeAt(time - .68) + envelopeAt(time - 1.02)) / 3;
    return clamp(current + 1.14 * (current - recent));
  }

  // A gain in recorded volume sends a soft highlight down the illuminated mist.
  // Blend neighboring rises so the highlight can hand off without snapping.
  function lightTravelAt(time) {
    const latest = Math.floor(time * 8);
    let energy = 0;
    let distance = 0;
    for (let frame = Math.max(2, latest - 8); frame <= latest; frame++) {
      const at = frame / 8;
      const age = time - at;
      const rise = envelopeAt(at) - envelopeAt(at - .25);
      const visibility = soften(age / .14) * (1 - soften((age - .38) / .67));
      const weight = clamp((rise - .035) * 6.2) * visibility;
      energy += weight;
      distance += weight * clamp(age / 1.05);
    }
    return energy > .025 ? {opacity: clamp(energy), progress: distance / energy} : null;
  }

  function cloudsAt(time) {
    return cloudBanks.map(([phase, speed, radius, density], index) => {
      const travel = (phase + time * speed) % 2.05;
      const x = 1.52 - travel;
      const y = .048 + .055 * Math.sin(time * .19 + index * 1.7);
      const fade = soften(travel / .20) * (1 - soften((travel - 1.85) / .20));
      return {x, y, radius, density: density * fade};
    });
  }

  function cloudTransmission(clouds, entry) {
    let clarity = 1;
    for (const cloud of clouds) {
      clarity *= 1 - cloud.density * bell((entry - cloud.x) / (cloud.radius * .66));
    }
    return .07 + .93 * soften((clarity - .15) / .69);
  }

  const diagonalAngle = angle => Math.max(Math.PI - .38, Math.min(Math.PI - .13, angle));

  function drawCloudBreaks(ctx, width, floorY, span, clouds, opening) {
    const sceneLight = soften((opening - .28) / .47);
    for (const [index, cloud] of clouds.entries()) {
      const entry = cloud.x + cloud.radius * (index === 1 ? -.69 : .69);
      const inFrame = soften((entry - .23) / .29) * (1 - soften((entry - 1.01) / .31));
      const clarity = cloudTransmission(clouds, entry);
      const opacity = inFrame * clarity * cloud.density * sceneLight * .94;
      if (opacity < .025) continue;
      const slope = .45 + index * .17;
      const angle = diagonalAngle(Math.atan2(floorY * slope, -width));
      const offset = span * .29;
      const length = Math.hypot(width, floorY * slope) * (.51 + clarity * .34) + offset;
      const shaftWidth = span * (.13 + clarity * .15);
      ctx.save();
      ctx.translate(width * entry - Math.cos(angle) * offset, -Math.sin(angle) * offset);
      ctx.rotate(angle);
      ctx.globalAlpha = opacity;
      ctx.drawImage(textures.cloudRay, 0, -shaftWidth / 2, length, shaftWidth);
      ctx.restore();
    }
  }

  function drawBeatRays(ctx, width, floorY, span, time, melody, opening) {
    const visibility = soften((opening - .36) / .39);
    if (visibility === 0) return;
    for (let i = lastHitAt(accentHits, time); i >= 0; i--) {
      const [at, strength] = accentHits[i];
      const age = time - at / 100;
      if (age >= .74) break;
      const opacity = soften(age / .14) * (1 - soften((age - .20) / .54)) * visibility * (.76 + strength * .002);
      if (opacity < .018) continue;
      const [entry, slope] = accents[i % accents.length];
      const angle = diagonalAngle(Math.atan2(floorY * slope, -width));
      const offset = span * .27;
      const length = Math.hypot(width, floorY * slope) * (.57 + .16 * soften(age / .25)) + offset;
      const shaftWidth = span * (.14 + .055 * opacity);
      ctx.save();
      ctx.translate(width * (entry + melody * .12) - Math.cos(angle) * offset, -Math.sin(angle) * offset);
      ctx.rotate(angle);
      ctx.globalAlpha = opacity;
      ctx.drawImage(textures.accent, 0, -shaftWidth / 2, length, shaftWidth);
      ctx.restore();
    }
  }

  window.__drawHueCaustic = function (ctx, width, height, time, _bass, reduced) {
    textures ??= {
      shaft: makeShaft(), accent: makeShaft(160, 64, true), cloudRay: makeShaft(144, 56),
      cloud: makeCloud(), mist: fog('cecece'), shadow: fog('92949a'),
      glow: fog('ffffff'), glint: fog('fff8e9', 96)
    };
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, openingTo, reachTo, hazeTo, duration] = cues[index];
    const [, , openingFrom, reachFrom, hazeFrom] = cues[Math.max(0, index - 1)];
    const blend = soften((time - start) / duration);
    const opening = mix(openingFrom, openingTo, blend);
    const reach = mix(reachFrom, reachTo, blend);
    const haze = mix(hazeFrom, hazeTo, blend);
    const melody = reduced ? 0 : melodyAt(time);
    const beat = beatAt(time, reduced);
    const energy = lightEnergyAt(time);
    const trailingEnergy = lightEnergyAt(time - .15);
    const sway = reduced ? 0 : swayAt(time);
    const flow = reduced ? 0 : .88 * (energy - .5) + .43 * sway;
    const floorY = height * (window.__huePrismFloor?.() ?? .72);
    const span = Math.min(width, floorY);
    const rays = width < height ? portraitRays : landscapeRays;
    const clouds = cloudsAt(reduced ? 0 : time);
    ctx.fillStyle = '#fcfcfc';
    ctx.fillRect(0, 0, width, height);

    drawTexture(ctx, textures.shadow, width * (.47 + flow * .20), floorY * (.19 + flow * .064),
      width * 1.52, floorY * .86, .39 + opening * .23 + .12 * energy);
    drawTexture(ctx, textures.mist, width * (.63 - flow * .16), floorY * (.33 + flow * .08),
      width * 1.31, floorY * .82, .14 + haze * .18 + .11 * trailingEnergy);
    drawTexture(ctx, textures.glow, width * (.79 + flow * .08 + melody * .17 + sway * .17), -floorY * .03,
      width * 1.39, floorY * .72, opening * (.14 + haze * .15 + energy * .17));

    for (const [rayIndex, [entry, slope, length, widthRatio, strength, threshold, fan, depth]] of rays.entries()) {
      const presence = soften((opening - threshold) / .29);
      if (presence <= .01) continue;
      const delay = rayIndex * .14;
      const pulse = rayIndex === 0 ? beat : beatAt(time - delay, reduced);
      // The recorded volume moves the rays between bass hits, with a short delay on their neighbors.
      const level = rayIndex === 0 ? energy : lightEnergyAt(time - delay);
      const wave = reduced ? mix(.5, level, .43) : level;
      const spread = reduced ? 0 : fan * (.098 * level + .047 * pulse);
      // Keep shallow rays aimed into the canvas even at their widest sweep.
      const raySway = reduced ? 0 : swayAt(time - rayIndex * .23);
      const angle = diagonalAngle(Math.atan2(floorY * slope, -width) + raySway * .091 + spread);
      const pitch = reduced ? 0 : rayIndex === 0 ? melody : melodyAt(time - delay);
      const entryPosition = entry + pitch * .21 + raySway * (.18 + .028 * pulse) + flow * .035;
      const transmission = cloudTransmission(clouds, entryPosition);
      // Deeper rays enter from beyond the right edge, keeping the same shallow diagonal.
      const sidePadding = depth > 0 ? width * (1.035 - entryPosition) / -Math.cos(angle) : 0;
      const originOffset = Math.max(span * .34, sidePadding);
      const originX = width * entryPosition - Math.cos(angle) * originOffset;
      const originY = height * depth - Math.sin(angle) * originOffset;
      const shaftLength = Math.hypot(width, floorY * slope) * length * reach * (.56 + .61 * wave + .17 * pulse) + originOffset;
      const shaftWidth = span * widthRatio * (.31 + opening * .17 + wave * 1.01 + pulse * .79);
      ctx.save();
      ctx.translate(originX, originY);
      ctx.rotate(angle);
      ctx.globalAlpha = strength * presence * transmission * clamp(.18 + opening * .20 + wave * .51 + pulse * .32);
      ctx.drawImage(textures.shaft, 0, -shaftWidth / 2, shaftLength, shaftWidth);
      if (!reduced && rayIndex < 2) {
        const travel = lightTravelAt(time - delay);
        if (travel) {
          const cosine = -Math.cos(angle);
          const entryDistance = Math.max(originOffset, (originX - width * .93) / cosine);
          const endDistance = Math.min(shaftLength, (originX - width * .13) / cosine);
          const visibleLength = Math.max(0, endDistance - entryDistance);
          const center = entryDistance + visibleLength * (.13 + .70 * travel.progress);
          drawTexture(ctx, textures.glint, center, 0, visibleLength * (.47 + wave * .24),
            shaftWidth * (.26 + wave * .18), travel.opacity * presence * transmission * (.65 + pulse * .17));
        }
      }
      ctx.restore();
    }

    if (!reduced) {
      drawCloudBreaks(ctx, width, floorY, span, clouds, opening);
      drawBeatRays(ctx, width, floorY, span, time, melody, opening);
    }
    for (const cloud of clouds) {
      ctx.save();
      ctx.translate(width * cloud.x, floorY * cloud.y);
      ctx.rotate(-.23);
      drawTexture(ctx, textures.cloud, 0, 0, width * cloud.radius * 2.28,
        floorY * .27, cloud.density * (.31 + haze * .15));
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    const fadeStart = Math.max(height * .40, floorY * .56);
    const fadeEnd = Math.max(height * .57, floorY * .96);
    const floor = ctx.createLinearGradient(0, fadeStart, 0, fadeEnd);
    floor.addColorStop(0, '#ffffff00');
    floor.addColorStop(1, '#fff');
    ctx.fillStyle = floor;
    ctx.fillRect(0, fadeStart, width, height - fadeStart);
    return cue;
  };
})();

// Measured from audio/02.mp3 using 10ms FFT hops and separate low/high onset detection.
// Each pair is [centiseconds from playback start, strength from 0 to 100].
const HUE_IRIS_AUDIO_EVENTS = {
  low: [
    [346,36], [490,43], [632,33], [724,39], [883,37], [965,49], [1103,50], [1136,37],
    [1260,32], [1390,32], [1483,35], [1514,42], [1627,36], [1701,34], [1861,44], [1893,37],
    [1924,32], [2114,47], [2177,32], [2210,100], [2272,100], [2320,100], [2367,100], [2414,87],
    [2446,100], [2478,100], [2526,100], [2557,100], [2587,66], [2619,100], [2667,100], [2697,100],
    [2747,100], [2778,100], [2823,75], [2858,100], [2887,90], [2921,100], [2950,100], [3030,100],
    [3074,78], [3124,95], [3171,100], [3202,81], [3233,100], [3265,71], [3330,100], [3363,89],
    [3394,100], [3455,100], [3535,100], [3566,87], [3612,70], [3644,100], [3676,100], [3706,100],
    [3757,100], [3788,62], [3834,94], [3866,100], [3898,100], [3930,66], [3960,100], [4041,100],
    [4086,87], [4133,90], [4213,100], [4262,69], [4293,82], [4357,100], [4388,100], [4483,100],
    [4561,100], [4640,100], [4708,61], [4748,75], [4799,98], [4861,100], [4909,100], [4988,100],
    [5019,69], [5067,100], [5131,80], [5162,92], [5210,88], [5304,100], [5365,100], [5414,100],
    [5494,100], [5526,69], [5571,100], [5635,68], [5666,79], [5826,100], [5873,100], [5919,100],
    [5961,82], [6001,90], [6032,93], [6078,100], [6125,81], [6171,100], [6236,100], [6266,100],
    [6314,91], [6376,64], [6425,100], [6503,82], [6535,86], [6581,100], [6647,69], [6679,100],
    [6757,67], [6789,66], [6820,100], [6882,59], [6930,100], [7011,91], [7043,86], [7088,100],
    [7151,68], [7184,100], [7215,68], [7249,100], [7279,100], [7310,76], [7341,100], [7387,66],
    [7435,100], [7514,100], [7546,97], [7594,98], [7673,100], [7766,75], [7798,59], [7828,100],
    [7940,98], [8018,100], [8051,88], [8098,100], [8146,85], [8192,100], [8239,100], [8286,88],
    [8317,91], [9315,69], [10136,100], [10168,100], [10200,100], [10231,100], [10262,100], [10307,100],
    [10357,100], [10389,100], [10418,54], [10451,100], [10499,97], [10528,100], [10578,43], [10611,100],
    [10657,100], [10690,75], [10719,91], [10752,100], [10783,100], [10831,100], [10863,100], [10895,100],
    [10927,89], [10959,100], [11004,57], [11053,100], [11100,100], [11148,98], [11179,85], [11209,100],
    [11256,62], [11304,100], [11336,100], [11367,96], [11399,93], [11430,72], [11462,100], [11509,76],
    [11539,100], [11621,80], [11667,100], [11729,100], [11761,79], [11792,100], [11842,100], [11872,100],
    [11903,100], [11935,71], [11982,100], [12015,100], [12062,86], [12127,86], [12171,98], [12217,100],
    [12267,69], [12298,100], [12346,72], [12392,100], [12456,100], [12502,98], [12566,100], [12643,100],
    [12707,100], [12754,100], [12820,76], [12851,100], [12899,100], [12946,100], [13024,100], [13073,100],
    [13135,98], [13172,68], [13199,74], [13277,95], [13325,74], [13357,69], [13405,100], [13467,100],
    [13530,100], [13563,71], [13591,100], [13640,100], [13705,100], [13766,100], [13830,100], [13861,100],
    [13892,87], [13956,100], [14034,88], [14084,100], [14146,100], [14194,97], [14226,94], [14259,76],
    [14289,100], [14319,100], [14367,78], [14400,100], [14430,100], [14463,73], [14495,100], [14558,100],
    [14589,79], [14642,90], [14682,100], [14715,67], [14745,100], [14793,79], [14822,100], [14873,100],
    [14905,100], [14952,100], [14984,66], [15016,100], [15047,98], [15077,100], [15112,71], [15157,100],
    [15203,87], [15252,100], [15299,98], [15329,67], [15361,100], [15409,100], [15440,100], [15472,83],
    [15504,100], [15552,90], [15581,100], [15616,77], [15646,100], [15676,68], [15708,100], [15758,100],
    [15804,86], [15835,100], [15883,100], [15915,100], [15963,81], [16026,100], [16057,84], [16087,100],
    [16121,85], [16167,100], [16198,100], [16230,70], [16262,100], [16341,100], [16370,99], [16418,100],
    [16483,91], [16674,100], [16861,79], [16894,100], [16941,100], [17116,73], [17193,100], [17240,87],
    [17274,66], [17365,75], [17398,67], [17430,100], [17478,57], [17699,95], [17746,94], [17778,72],
    [17842,83], [17869,83], [17903,100], [17934,100], [17998,99], [18125,79], [18159,68], [18202,100],
    [18251,100], [18348,61], [18410,69], [18441,100], [18504,93], [18537,100], [18630,100], [18693,100],
    [18757,100], [18789,100], [18851,77], [18882,100], [18914,91], [18946,100], [19009,100], [19041,100],
    [19104,68], [19135,100], [19166,63], [19212,76], [19259,100], [19293,100], [19357,67], [19387,100],
    [19433,73], [19465,86], [19518,73], [19548,100], [19610,68], [19641,100], [19719,98], [19767,100],
    [19799,100], [19861,99], [19893,84], [19923,86], [19957,83], [20066,100], [20115,56], [20145,100],
    [20179,60], [20222,100], [20257,87], [20302,100], [20351,63], [20398,100], [20477,71], [20524,100],
    [20556,70], [20603,100], [20653,100], [20715,100], [20778,100], [20856,100], [20888,100], [20967,93],
    [21031,100], [21093,100], [21141,94], [21189,66], [21220,100], [21284,100], [21345,100], [21409,100],
    [21487,100], [21535,100], [21614,100], [21663,100], [21694,99], [21740,89], [21789,100], [21820,67],
    [21866,100], [21900,95], [21946,100], [21993,84], [22042,100], [22103,100], [22152,80], [22197,67],
    [22231,77], [22261,92], [22308,95], [22357,98], [22404,100], [22435,81], [22485,94], [22515,100],
    [22546,85], [22592,96], [22624,94], [22655,100], [22738,100], [22770,95], [22832,99], [22879,70],
    [22927,100], [22958,100], [22989,100], [23020,100], [23051,83], [23083,100], [23162,88], [23241,100],
    [23274,100], [23335,100], [23384,73], [23415,100], [23462,100], [23493,80], [23525,100], [23556,72],
    [23604,100], [23635,68], [23667,100], [23748,100], [23794,100], [23858,100], [23889,88], [23920,100],
    [23967,100], [23999,90], [24032,100], [24064,100], [24095,100], [24142,73], [24190,91], [24235,100],
    [24282,100], [24314,96], [24360,100], [24427,97], [24503,100], [24567,100], [24644,87], [24693,100],
    [24769,96], [24817,100], [24896,94], [24945,100], [24978,99], [25027,95], [25073,93], [25136,100],
    [25199,93], [25263,92], [25294,83], [25341,83], [25404,100], [25445,98], [25531,100], [25578,95],
    [25656,100], [25717,100], [25765,96], [25828,100], [25908,100], [25957,100], [25987,100], [26019,90],
    [26083,95], [26134,68], [26161,100], [26209,91], [26271,100], [26319,100], [26368,100], [26415,100],
    [26447,100], [26495,91], [26527,100], [26845,86], [27426,87], [27473,69], [27537,100], [27647,100],
    [27755,100], [27804,100], [27852,100], [27898,100], [28009,100], [28039,100], [28152,100], [28262,100],
    [28290,100], [28325,91], [28356,100], [28388,85], [28420,100], [28462,100], [28496,83], [28544,100],
    [28609,100], [28656,100], [28688,93], [28715,100], [28752,64], [28798,77], [28828,100], [28860,56],
    [28892,100], [28939,89], [28970,100], [29019,100], [29050,100], [29082,100], [29115,94], [29162,100],
    [29193,100], [29224,100], [29303,100], [29335,100], [29367,83], [29399,100], [29475,89], [29523,77],
    [29554,100], [29588,100], [29668,100], [29698,92], [29729,94], [29808,83], [29841,100], [29873,86],
    [29904,100], [29951,92], [29980,100], [30028,99], [30060,89], [30093,100], [30126,82], [30158,100],
    [30203,100], [30235,100], [30267,100], [30313,94], [30344,100], [30442,90], [30487,100], [30515,87],
    [30582,100], [30613,100], [30645,100], [30677,100], [30710,92], [30742,96], [30773,100], [30804,100],
    [30837,100], [30866,100], [30900,84], [30945,100], [30992,100], [31024,100], [31056,71], [31089,80],
    [31118,83], [31153,93], [31184,89], [31216,100], [31246,91], [31279,100], [31309,90], [31342,97],
    [31374,100], [31405,100], [31451,100], [31484,100], [31530,100], [31593,94], [31622,95], [31655,97],
    [31701,96], [31749,95], [31781,89], [31812,100], [31844,100], [31876,82], [31909,77], [31956,100],
    [31988,100], [32036,93], [32082,98], [32128,100], [32162,86], [32193,90], [32257,95], [32288,100],
    [32351,100], [32383,100], [32444,92], [32494,100], [32538,96], [32586,100], [32619,100], [32651,73],
    [32683,100], [32731,83], [32763,100], [32843,86], [32873,100], [32905,72], [32935,100], [32981,94],
    [33012,100], [33062,100], [33093,100], [33124,95], [33156,66], [33204,100], [33236,70], [33284,100],
    [33347,90], [33377,82], [33456,100], [33489,100], [33519,93], [33567,86], [33597,94], [33630,99],
    [33662,72], [33709,100], [33742,96], [33771,100], [33852,100], [33882,100], [33962,100], [33993,92],
    [34025,100], [34072,100], [34104,100], [34136,100], [34168,82], [34215,86], [34245,69], [34277,85],
    [34308,95], [34357,65], [34514,100], [34546,100], [34609,100], [34641,100], [34675,75], [34706,100],
    [34751,100], [34782,98], [34830,100], [34861,100], [34892,100], [34926,73], [34971,100], [35003,94],
    [35034,100], [35081,100], [35114,100], [35144,94], [35225,100], [35256,100], [35304,93], [35336,75],
    [35368,100], [35414,100], [35448,100], [35490,78], [35527,81], [35571,94], [35618,76], [35653,100],
    [35731,100], [35762,100], [35791,100], [35841,79], [35872,96], [35904,100], [35965,90], [36014,77],
    [36061,95], [36093,96], [36123,80], [36155,85], [36187,83], [36234,100], [36261,91], [36329,96],
    [36424,89], [36473,100], [36540,89], [36582,99], [36645,96], [36690,100], [36752,100], [36786,99],
    [36836,100], [36870,100], [36901,100], [36948,100], [36996,100], [37055,97], [37088,79], [37120,100],
    [37167,100], [37200,100], [37248,100], [37308,85], [37342,100], [37390,100], [37422,87], [37470,100],
    [37516,97], [37562,100], [37639,92], [37670,97], [37715,94], [37748,100], [37811,100], [37881,92],
    [37927,100], [37958,100], [37988,100], [38018,90], [38049,100], [38096,74], [38131,86], [38162,100],
    [38209,100], [38240,74], [38272,100], [38318,98], [38351,100], [38399,96], [38431,100], [38465,76],
    [38494,89], [38525,100], [38557,100], [38588,72], [38636,99]
  ],
  high: [
    [220,100], [268,83], [315,100], [363,73], [395,100], [442,100], [474,69], [521,100],
    [567,100], [646,100], [694,100], [759,100], [790,87], [821,100], [899,100], [931,100],
    [979,94], [1026,93], [1073,100], [1119,100], [1152,100], [1199,100], [1231,100], [1292,86],
    [1326,80], [1452,100], [1484,68], [1578,100], [1626,67], [1672,76], [1703,100], [1768,80],
    [1798,100], [1831,100], [1906,81], [1924,100], [1957,79], [2020,100], [2051,90], [2084,100],
    [2130,100], [2161,100], [2210,100], [2271,100], [2413,69], [2839,67], [2967,68], [3092,76],
    [3122,73], [3218,70], [3249,80], [3424,100], [3673,100], [3850,79], [4165,77], [4356,66],
    [4419,63], [4482,100], [4513,100], [4576,100], [4609,100], [4655,100], [4704,84], [4735,100],
    [4782,97], [4830,100], [4860,100], [4941,100], [4987,100], [5019,100], [5080,100], [5111,100],
    [5144,75], [5171,61], [5192,100], [5222,81], [5240,100], [5289,100], [5318,75], [5365,87],
    [5397,79], [5420,74], [5439,88], [5459,78], [5492,100], [5525,100], [5585,94], [5618,100],
    [5646,82], [5712,82], [5745,100], [5778,75], [5843,69], [5872,100], [5904,69], [5952,74],
    [6000,100], [6032,100], [6092,100], [6125,100], [6171,100], [6203,100], [6234,100], [6281,94],
    [6345,66], [6473,67], [6502,100], [6596,100], [6630,100], [6657,88], [6692,100], [6724,100],
    [6756,100], [6786,93], [6881,100], [6938,100], [6978,85], [7009,100], [7042,76], [7135,100],
    [7167,90], [7214,87], [7262,100], [7293,91], [7355,93], [7386,82], [7464,72], [7513,100],
    [7545,100], [7608,100], [7640,100], [7733,85], [7765,100], [7813,77], [7863,68], [7891,100],
    [8001,75], [8114,92], [8145,100], [8192,94], [8223,100], [8268,86], [8286,69], [8317,95],
    [8454,83], [8483,63], [8524,100], [8588,100], [8675,76], [8720,100], [8845,100], [9032,95],
    [9095,100], [9318,100], [9349,83], [9408,87], [9477,95], [9532,100], [9663,98], [9682,73],
    [9734,100], [9791,97], [9857,100], [9986,83], [10100,100], [10165,96], [10199,100], [10221,100],
    [10257,68], [10275,72], [10351,100], [10455,72], [10491,75], [10525,100], [10596,89], [10637,74],
    [10673,72], [10717,74], [10769,100], [10800,75], [10862,89], [10924,69], [11051,66], [11097,92],
    [11147,81], [11176,100], [11272,100], [11304,100], [11409,100], [11495,100], [11530,100], [11599,100],
    [11621,93], [11682,62], [11749,100], [11808,100], [12061,72], [12080,76], [12107,83], [12139,100],
    [12186,100], [12204,100], [12236,83], [12281,100], [12314,100], [12343,84], [12373,100], [12439,100],
    [12471,71], [12502,76], [12534,82], [12574,91], [12593,71], [12662,100], [12687,100], [12722,100],
    [12780,94], [12882,100], [12946,100], [12967,72], [13006,100], [13033,63], [13197,69], [13323,96],
    [13346,66], [13368,91], [13387,100], [13447,100], [13510,100], [13609,65], [13670,100], [13694,61],
    [13732,85], [13775,62], [13820,92], [13891,100], [13955,100], [13985,64], [14020,100], [14240,72],
    [14287,75], [14335,61], [14366,70], [14462,74], [14589,75], [14633,61], [14714,100], [14767,66],
    [14839,69], [14934,58], [14967,100], [15044,79], [15065,67], [15095,58], [15265,68], [15297,72],
    [15344,83], [15393,78], [15550,97], [15598,69], [15642,59], [15724,100], [15831,85], [15850,80],
    [15929,66], [15977,75], [16102,67], [16230,100], [16323,83], [16355,75], [16481,100], [16511,100],
    [16554,93], [16575,88], [16608,100], [16705,100], [16735,100], [16763,100], [16795,68], [16860,100],
    [16883,92], [16926,100], [16955,100], [16988,100], [17017,69], [17035,100], [17058,58], [17082,100],
    [17114,100], [17148,95], [17178,99], [17208,100], [17239,100], [17272,100], [17364,100], [17397,100],
    [17493,100], [17525,66], [17619,100], [17713,100], [17743,100], [17869,100], [18092,65], [18124,100],
    [18228,88], [18347,94], [18377,100], [18424,74], [18503,100], [18581,87], [18629,100], [18725,82],
    [18756,100], [18787,91], [18850,94], [18882,100], [18977,96], [19008,100], [19072,63], [19103,100],
    [19134,100], [19258,100], [19292,76], [19357,100], [19386,100], [19562,67], [19593,68], [19611,100],
    [19641,100], [19767,100], [19845,97], [19893,100], [19944,76], [19972,100], [20019,100], [20049,63],
    [20113,86], [20145,100], [20269,81], [20302,100], [20332,100], [20350,100], [20384,100], [20413,100],
    [20443,90], [20523,100], [20570,75], [20651,100], [20709,65], [20746,65], [20782,69], [20903,100],
    [20965,90], [20997,79], [21030,100], [21123,83], [21157,100], [21189,93], [21235,69], [21281,87],
    [21375,90], [21404,96], [21452,100], [21535,100], [21601,100], [21661,100], [21727,100], [21763,75],
    [21788,100], [21849,91], [21915,100], [21975,79], [22041,100], [22133,100], [22165,100], [22229,79],
    [22293,83], [22356,100], [22415,100], [22478,100], [22616,100], [22651,77], [22670,86], [22692,65],
    [22725,100], [23274,62], [23303,100], [23398,100], [23428,92], [23475,76], [23555,70], [23621,100],
    [23639,78], [23657,100], [23732,69], [23751,100], [23810,89], [23842,100], [23880,100], [23910,92],
    [23936,99], [24218,87], [24265,100], [24311,100], [24343,100], [24407,100], [24441,100], [24469,73],
    [24498,100], [24565,100], [24586,64], [24630,93], [24691,64], [24721,86], [24765,78], [24789,74],
    [24853,100], [25006,100], [25072,100], [25103,100], [25137,100], [25232,72], [25326,70], [25452,100],
    [25483,100], [25514,96], [25577,100], [25643,100], [25700,100], [25750,93], [25798,100], [25825,73],
    [25862,74], [25917,100], [26018,100], [26047,65], [26081,84], [26109,64], [26145,100], [26196,94],
    [26219,77], [26247,70], [26301,100], [26335,81], [26384,100], [26408,77], [26429,81], [26463,100],
    [26505,89], [26523,95], [26619,100], [26651,85], [26808,100], [26855,100], [26933,96], [27006,81],
    [27028,81], [27053,91], [27121,100], [27215,79], [27281,87], [27480,95], [27517,83], [27535,100],
    [27606,97], [27632,100], [27665,72], [27825,95], [27869,100], [27913,100], [27949,100], [27981,95],
    [28019,97], [28043,100], [28093,90], [28132,97], [28167,100], [28231,84], [28272,79], [28321,100],
    [28352,100], [28386,100], [28477,100], [28542,79], [28571,99], [28631,81], [28654,71], [28680,82],
    [28871,97], [28896,75], [28925,100], [28988,80], [29014,100], [29104,100], [29153,98], [29192,100],
    [29239,100], [29261,78], [29309,81], [29352,100], [29388,88], [29422,100], [29444,76], [29468,91],
    [29546,73], [29680,76], [29712,100], [29746,91], [29793,91], [29868,99], [29915,100], [29933,100],
    [29962,100], [30011,100], [30105,100], [30152,100], [30184,100], [30209,82], [30232,100], [30255,100],
    [30337,94], [30381,100], [30400,71], [30438,89], [30484,100], [30525,100], [30543,100], [30629,83],
    [30671,93], [30736,100], [30757,100], [30856,100], [30875,75], [30944,100], [30971,74], [31078,99],
    [31112,99], [31157,77], [31252,100], [31347,87], [31388,81], [31428,72], [31465,76], [31569,100],
    [31673,71], [31743,100], [31823,91], [31850,79], [31868,100], [31921,84], [31953,100], [31993,100],
    [32066,100], [32105,100], [32136,99], [32168,100], [32195,100], [32223,100], [32246,99], [32270,100],
    [32395,72], [32441,73], [32576,100], [32720,99], [32739,100], [32774,92], [32829,100], [32899,73],
    [32931,98], [33029,74], [33091,85], [33150,81], [33297,66], [33330,100], [33350,83], [33388,61],
    [33409,100], [33474,78], [33500,62], [33532,100], [33593,100], [33692,100], [33725,99], [33852,100],
    [33890,100], [33974,82], [34010,97], [34037,100], [34069,75], [34104,63], [34262,70], [34291,69],
    [34331,67], [34361,100], [34393,100], [34424,100], [34443,100], [34472,100], [34514,100], [34546,100],
    [34673,94], [34696,95], [34736,100], [34811,72], [34898,100], [34919,73], [35111,100], [35178,100],
    [35241,100], [35294,82], [35331,94], [35381,88], [35431,100], [35497,100], [35523,78], [35555,100],
    [35586,97], [35619,100], [35665,69], [35683,100], [35706,71], [35727,72], [35748,100], [35822,100],
    [35901,100], [35930,78], [35963,100], [36021,100], [36123,100], [36186,100], [36246,83], [36276,84],
    [36333,100], [36360,92], [36441,68], [36473,76], [36566,99], [36604,100], [36655,100], [36674,100],
    [36704,100], [36727,68], [36747,100], [36801,100], [36833,81], [36885,100], [36914,77], [36937,88],
    [37060,69], [37103,93], [37150,100], [37191,83], [37228,100], [37264,100], [37420,100], [37438,96],
    [37500,74], [37561,71], [37623,68], [37645,100], [37685,100], [37710,89], [37843,68], [37894,100],
    [37939,100], [37979,100], [37999,82], [38023,92], [38047,84], [38072,82], [38095,92], [38144,70],
    [38167,97], [38189,72], [38230,82], [38272,100], [38301,81], [38331,100], [38364,83], [38397,84],
    [38429,100], [38509,97], [38535,100], [38561,97], [38579,84], [38638,100], [38659,100]
  ]
};

(() => {
  'use strict';
  // Keep each cue tied to the corresponding line in lyrics/02.lrc.
  // Time, cue, bloom density, distance, rose, warm light.
  const cues = [
    [0,      'mist',     .43, .85, .12, .08],
    [42.68,  'distance', .48, .96, .13, .14],
    [83.00,  'field',    .91, .42, .12, .24],
    [101.42, 'iris',    1.00, .30, .27, .32],
    [163.94, 'thorn',    .73, .44, .82, .11],
    [204.22, 'absence',  .19, .91, .23, .07],
    [223.30, 'iris',     .78, .46, .32, .26],
    [326.04, 'burial',   .31, .76, .41, .12],
    [336.04, 'garden',  1.00, .22, .31, .86],
  ];
  // Asymmetric drifts leave the center open for the physical album.
  const clusters = [
    {x:.12, y:.32, size:.53, angle:-.28, phase:.2, fade:.67},
    {x:.88, y:.23, size:.43, angle:.18, phase:2.7, fade:.61},
    {x:.76, y:.43, size:.31, angle:-.54, phase:1.5, fade:.38},
    {x:.22, y:.51, size:.27, angle:.64, phase:4.1, fade:.40},
    {x:.04, y:.61, size:.38, angle:-.31, phase:5.0, fade:.49},
  ];
  const bell = n => Math.exp(-n * n);
  const clamp = n => Math.min(1, Math.max(0, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const soften = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  let textures;

  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // Iris ensata: three broad, marked falls, and three much shorter standards.
  // Reference: https://plants.ces.ncsu.edu/plants/iris-ensata/common-name/japanese-water-iris/
  function makePetal(base, tip, kind) {
    const tile = surface(118, 164);
    const ctx = tile.getContext('2d');
    const data = ctx.createImageData(tile.width, tile.height);
    const leaf = kind === 'leaf';
    const fall = kind === 'fall';
    for (let y = 1; y < tile.height - 1; y++) {
      const t = 1 - y / (tile.height - 1);
      const envelope = Math.sin(Math.PI * t) ** (fall ? .38 : .62);
      const halfWidth = envelope * (fall ? .22 + t * 1.08 : leaf ? .18 + t * .14 : .35 + t * .41);
      const center = (fall ? .20 : .11) * Math.sin(t * 5) - .08 * t;
      for (let x = 0; x < tile.width; x++) {
        const u = (2 * x / (tile.width - 1) - 1 - center) / halfWidth;
        const ripple = (fall ? .125 : .06) * Math.sin(t * 30 + u * 4) + .04 * Math.sin(t * 53);
        const edge = soften((1 + ripple - Math.abs(u)) / .29) * soften(t * 13) * soften((1 - t) * 15);
        if (edge < .008) continue;
        const bend = u + .18 * Math.sin(t * 6 + u * 1.7);
        const foldedLight = .31 * bell((bend + .23) / .34) + .29 * bell((bend - .70) / .23);
        const throat = bell((t - .28) / .30) * bell((u + .16) / .62);
        const vein = Math.sin(bend * 26 * (.53 + t) + t * 9) * (fall ? .047 : .023);
        const signal = fall ? .77 * bell((t - .34) / .16) * bell((bend + .1) / .22) : 0;
        const grain = (((Math.imul(x + 7, 19349663) ^ Math.imul(y + 3, 73856093)) >>> 9) & 31) / 31 - .5;
        const light = clamp(t * .26 + foldedLight + vein + grain * .065);
        const offset = (y * tile.width + x) * 4;
        for (let channel = 0; channel < 3; channel++) {
          const dye = lerp(base[channel], tip[channel], .18 + t * .72) - throat * (channel === 0 ? 8 : 2);
          data.data[offset + channel] = lerp(lerp(dye, [253, 247, 239][channel], light), [245, 212, 128][channel], signal);
        }
        data.data[offset + 3] = edge * (leaf ? 156 : 208);
      }
    }
    ctx.putImageData(data, 0, 0);
    return tile;
  }

  function petal(ctx, image, angle, width, length, opacity) {
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, -width / 2, -length, width, length);
    ctx.restore();
  }

  function makeIris(fall, standard, flex = 0) {
    const canvas = surface(288, 258);
    const ctx = canvas.getContext('2d');
    ctx.translate(143, 138);
    // A three-quarter view separates the low falls from the upright standards.
    petal(ctx, fall,  1.00 + flex * .26, 101, 124, .78);
    petal(ctx, standard, -.69, 42, 64, .88);
    petal(ctx, standard, -.08 + flex * .05, 48, 81, .91);
    petal(ctx, standard,  .52, 36, 64, .84);
    petal(ctx, fall, -1.38 - flex * .43, 110, 133, .90);
    petal(ctx, fall,  2.75 - flex * .39, 116, 106, .97);
    const throat = ctx.createRadialGradient(-3, -4, 0, -3, -4, 20);
    throat.addColorStop(0, 'rgba(250,231,184,.38)');
    throat.addColorStop(1, 'rgba(250,231,184,0)');
    ctx.fillStyle = throat;
    ctx.fillRect(-34, -34, 68, 68);
    return canvas;
  }

  function makeVeil(color) {
    const canvas = surface(192, 192);
    const ctx = canvas.getContext('2d');
    const light = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
    light.addColorStop(0, color + 'e0');
    light.addColorStop(.46, color + '79');
    light.addColorStop(1, color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 192, 192);
    return canvas;
  }

  function prepare() {
    const standards = makePetal([104, 105, 161], [200, 190, 232], 'standard');
    const blue = makePetal([58, 75, 145], [143, 163, 220], 'fall');
    const pink = makePetal([127, 73, 117], [225, 168, 193], 'fall');
    const ivory = makePetal([140, 150, 148], [234, 223, 190], 'fall');
    return {
      bend: [0, .25, .50, .75, 1].map(flex => makeIris(blue, standards, flex)),
      rose: makeIris(pink, standards),
      ivory: makeIris(ivory, standards),
      leaf: makePetal([72, 111, 101], [166, 200, 166], 'leaf'),
      sage: makeVeil('#b2d9cc'),
      violet: makeVeil('#c2b5e5'),
      amber: makeVeil('#f6dfb0'),
      glint: makeVeil('#f6bf65'),
    };
  }

  function drift(ctx, image, x, y, width, height, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = clamp(opacity);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  // Search by audio time, so seeking has no state to reset and can land inside a response.
  function lastOnset(events, centiseconds) {
    let low = 0, high = events.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (events[middle][0] <= centiseconds) low = middle + 1;
      else high = middle;
    }
    return low - 1;
  }

  function response(events, time, attack, decay, tail) {
    const centiseconds = time * 100;
    let strength = 0;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const elapsed = (centiseconds - events[i][0]) / 100;
      if (elapsed >= tail) break;
      const fade = 1 - soften((elapsed / tail - .85) / .15);
      const envelope = (1 - Math.exp(-elapsed / attack)) * Math.exp(-elapsed / decay);
      strength = Math.max(strength, events[i][1] / 100 * envelope * fade);
    }
    return clamp(strength * 1.55);
  }

  function petalFlutter(time, reduced) {
    const events = HUE_IRIS_AUDIO_EVENTS.low;
    const centiseconds = time * 100;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const [at, strength] = events[i];
      const elapsed = (centiseconds - at) / 100;
      if (elapsed > .70) break;
      if (strength < 60) continue;
      const wave = .5 - .5 * Math.cos(elapsed * (reduced ? 15 : 22));
      return wave * (strength / 100) * (1 - soften(elapsed / .70));
    }
    return 0;
  }

  window.__drawHueIris = function (ctx, width, height, time, _bass, reduced) {
    textures ??= prepare();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, ...to] = cues[index];
    const from = cues[Math.max(0, index - 1)];
    const blend = soften((time - start) / 5);
    const [bloom, distance, rose, warm] = to.map((value, i) => lerp(from[i + 2], value, blend));
    const phase = reduced ? 0 : time * .12;
    const bendStrength = response(HUE_IRIS_AUDIO_EVENTS.low, time, .22, .75, 2.1);
    const flutter = petalFlutter(time, reduced);
    const glintStrength = response(HUE_IRIS_AUDIO_EVENTS.high, time, reduced ? .36 : .16, reduced ? .88 : .49, reduced ? 2.4 : 1.6);
    const floor = height * (window.__huePrismFloor?.() ?? .72);
    ctx.fillStyle = '#fafbf9';
    ctx.fillRect(0, 0, width, height);

    drift(ctx, textures.sage, width * (.38 + .15 * Math.sin(phase * .43)), floor * .38, width * 1.18, floor * .76, -.37, .64);
    drift(ctx, textures.violet, width * (.72 - .17 * Math.sin(phase * .57)), floor * .23, width * 1.09, floor * .87, .30, .44 + bloom * .23);
    drift(ctx, textures.amber, width * (.16 + .18 * Math.sin(phase * .25)), floor * .49, width * .96, floor * .53, -.56, warm * .72);

    const span = Math.min(width * 1.35, floor * 1.35);
    for (const [index, cluster] of clusters.entries()) {
      const wave = Math.sin(phase + cluster.phase);
      const rise = Math.cos(phase * .64 + cluster.phase);
      const outward = (cluster.x - .5) * distance * .32;
      const x = width * (index < 2
        ? .14 + cluster.x * .72 + outward * .32 + .032 * wave
        : cluster.x + outward + .042 * wave);
      const y = floor * (cluster.y + .028 * rise);
      const size = span * cluster.size * (.84 + bloom * .20 + rise * .024);
      const angle = cluster.angle + wave * .055;
      const opacity = cluster.fade * (.27 + bloom * .72);
      ctx.save();
      ctx.translate(x + size * .035, y + size * .61);
      petal(ctx, textures.leaf, -.30 - rise * .045, size * .35, size * .73, opacity * .67);
      petal(ctx, textures.leaf,  .37 + rise * .055, size * .29, size * .56, opacity * .51);
      ctx.restore();
      const base = opacity * (1 - rose * .29);
      const amount = reduced ? bendStrength * .19 + flutter * .21 : bendStrength * .68 + flutter * .38;
      const bend = index < 2 ? 4 * clamp(amount * (index ? .79 : 1)) : 0;
      const lower = Math.floor(bend), blendPose = bend - lower;
      drift(ctx, textures.bend[lower], x, y, size, size * .89, angle, base * (1 - blendPose));
      if (blendPose > 0) drift(ctx, textures.bend[lower + 1], x, y, size, size * .89, angle, base * blendPose);
      drift(ctx, textures.rose, x + size * .15, y + size * .04, size * .91, size * .82,
        angle + .24, opacity * rose * .69);
      drift(ctx, textures.ivory, x + size * .12, y - size * .07, size * .88, size * .79,
        angle - .19, opacity * warm * .63);
      if (index < 2 && glintStrength > .02) {
        drift(ctx, textures.glint, x, y + size * .03, size * .49, size * .34,
          angle, opacity * glintStrength * (reduced ? .80 : 1.04));
      }
    }

    // Turn the image back into a clean white floor before it meets the album.
    const washTop = Math.min(floor * .61, height * .58);
    const wash = ctx.createLinearGradient(0, washTop, 0, Math.min(floor * .98, height * .89));
    wash.addColorStop(0, '#ffffff00');
    wash.addColorStop(.60, '#ffffffb3');
    wash.addColorStop(1, '#fff');
    ctx.fillStyle = wash;
    ctx.fillRect(0, washTop, width, height - washTop);
    return cue;
  };
})();

// Measured from audio/03.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–155 Hz and positive high-band transients at 1.5–4.16 kHz.
const HUE_MAJESTY_AUDIO = {
  low:
    '0000000000000221000000000010012110000000000000000000110000001101221000000000111122100000000000122101' +
    '1211001231001112221110000011012221000000000000000000121122211111111000000000111012210001111110000000' +
    '000000000000111111001100000111122210011000279642100000110001001112320023632112224464459A977555320011' +
    '110000000133123332100110000011112221001100002987541000011001110000022101233323223664343128A996520001' +
    '0000000000000000012200120000011112333102100001676532000000000000001221001557834645644227987777789778' +
    '764332111135EgKHCKkWRSUdSMONPkUTOKPiOJJRlSLJIJKSlRJIHGHTiMFKTVPJSlRNXTPQWlPKMLECOlRJLPfTTnYSLJJHHSdV' +
    'NPZOLQiPGGSlROeRRQTmXPMRlPEGE9HbQDCPkPMcSiSMJHHJUmSRkQJKPYHACMiSQgOHLVRMKRkOIIIHGLiNIPVnVRlVQLJGFHNZ' +
    'YOKLJFIQODRmSPkbZhXaoWOPUbONOLHIQkOFMYQNXXnWPNLMLVmPQkPIIPlSLPXgROTlVSXbXUVkNNQPOINjNDGPkOQkVeUVlPHK' +
    'UZNRiOSmTRmaYPRqkSMNXlWONWaOLMNMLUYMIPeRNWVkSLKJEHVmSTlRKKRkUWqgVRTcOIOdXPPWlQMOOIFRmUMKTmUUmTWmSIGP' +
    'lXZRTlQOmbUPRelZogiqdmR95432211100121123310000000000001100000111121111111221000000001110012110000000' +
    '0001221000000011221124HkTH74ADDA99CC747NNIC4ChRIGDAAGKHCA942499C856ELIEDEQaL64CIHEEEGHF78FQQMEAHjVOL' +
    'KKHFED622342238NLGB37NNRlTJB6CCA979DC637OLHD8GjRIGECA98866EC7455A4EaC22457GcPJD5476C9463211436IKRlTO' +
    'MMMMLKJIIHDBAUnVNLXnSLKKPcVOVZRLB8BPPSlSRlSMKKPPWnYbQYoXPJHLQRYnRNdSLJGGGXoblQRnZRH7FKPQYaLQkTLIEIWn' +
    'clPZoWPOGDEONTlPQlRKKGJQZslTQcYSNB8COORkONkRKJHKMWoZWSaoWPJHNQRWmROeSLKKLIXodnXYoYTRRXoYVcYSWfVQKKTk' +
    'LJjRRiOIIEFQYKGLYKCYfOGB88GkaSQVlQMNMOgVbORkOHIGJWTNKJIJSeQNRUMIQlSKKTlQGJSaNQlSMNUkTIHHGKTXONUlQOaW' +
    'gPJGGKKSkMPhOHISlQHLVRKRdVRUdUONTkNKNNFDRkNGIOhOOmaPKLKJHLWVPQaPJQkNKUUhLNdOJJPlUMLRcOJIHGJYSHHThSKQ' +
    'gpQLMFFIQrrbUbZiZfMQmYdmYstglVF854332211112100000100137200001420001310100231000010000000000001000001' +
    '0002631000134100134100015229BCMRLJHGHNKDABA89AAAADFA788GbOIGFHNKGDCCCBAAAACIECEELhUNLIJLKFCBDCBAABAC' +
    'KFA76FYNGFFEFKHEDDCCDGCABGIEDEGObSOMKQlQGHFLdSLIIOSRKJCAHcQKJJRlPFEEJRNDDHGOjQOQPUhTPVONSI8EZNLZNPfN' +
    'LULPYOLVTOPQWPUbWgYTiO9202743459PcQUnZUUTTSWsqYXeZWVPQZnTXmTYnUPRPRSTbfVINhUPVttWTrnNPlVSSNQRQWuvacp' +
    'YXVSZnYUcWRRTalrXTQWuteqeIA769MTDFXLIPRSROPOUqhTQRSNOOPWmSWnUXnVSUQQRTaZYPQjRLRstWXpoVWoaVOKOPLPcaIM' +
    'jOKOTUTQUdYOE632222118avrZWUQMRXIJgG6322221111100000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000',
  glint:
    '000000000001PC00002aC1G10900431IU11R10000003y_u2090000044u60103w30001E9F26C1701N13w31X1000006VRyMHC0' +
    '3xJ1001Db201Rd200007J11I66000A01EA01C1000017m--e21G10002faN10003w300009D80221D11G12l21W100009Aep--ZG' +
    '13y-VX10001P1000003yy5w30000005K32i-y3000001S-_z9000000007IJ10003w40A3yy5w3043xH1003xV103000002Z8172' +
    'eN2JL61702nQ1002n21SQ15yd20001FmRzy35s20000006Nz_z700000001QS20001O11K3U4yy3JQns2001Pe2000000007CHzy' +
    '3003y-R9000002j409005tQ4w30006L11Mzy30000000007z_y4gZ2Qx4b3Nx3H1002Z2001Yx31L103xJ2T10007z-YA0000000' +
    '0000000003y__y3MZju60003y-l2002pW4ye4yx4jK13000007ogE1002r5yj3IL2L60000001Yze4jd201I1001X10000003RH3' +
    'yh4wC002Z2002iVA401M10001Hol5yp3GCqzX12i3K11E3w3000073vg212gze21D100006X1002gv3FE6SH10005XMG100002gr' +
    '5wy30005D101F15dHz_-lE100002370010000002H2LQ2000010A500346Wzt2001F2O100000001PO2MIC0070401N2K1031J68' +
    '00900491GMA80000005008100009tqJ105D8804BA1501O7901I1001LEG10008REJG3C51B000002fnD3000001D100000601G1' +
    '1J4UG100000Bn4kO4u4Y2Mx3000027801G1B11R13w31Q10000012x_y300700003yy30002mE10001XD2Q11E10401GZ21U1000' +
    '007b-zG1001WE1901I1001Px3003y_y30001Dc2003w32c2000001JIyS105Y2G1007yg2002hM103yw_y301Et20003y_xy3000' +
    '009xLzzAw301Rs2002fB0202q2041Pzky3083w31G13yq4f20000002n-y4S2Be21C12t20009O1002enw52tzP2N11X12q23yzC' +
    'D10003yy301H3jm3I2Mx601008156yj4c21C13xJ2gy3CL1A03w302cx4PP3X13w9173w4QH2M11LC2Zx32L1102kN12iy3C10AD' +
    '3w32vy3CR1503yh20Aw4dY2F11R103yl4d21C14h22fy4V91L12n201Vx4bO3f23wC13OG3pF1701LxHO13wG2X7GD8G6AQGa3Wx' +
    '33y-an203w30902x__z9000001EEA1001Lzz50003w5yy4Pm28J2HJ10002gn20003wFcx31O11F60400007ygQx3003w3002rs2' +
    '000001KK6fiGN1001V1001TN1001TC00002nyHzy302g-y32h200009vy300092ig2001Fi21VX100004w301Lx30003OH11D1Ah' +
    '3X100002om3V11G11RS10204e2817K100003xY1003xb2003yy31Yw3000903w31P11R106002h21L13xP1002tl20003xQ1003x' +
    'H1Ix6000101Hd21F13w31J13w31MCdvM10002tU1003yk2003tZ4w31R100002vK1A009a20002b22b77c20002ps20003wR1003' +
    'ye201UV100002lK1E13wP101GVB01QL2K10002pc200Ayb2001Y81DJx3000002wW25009R12aB1J10084z_y303y__y303y_y30' +
    '3yzPGL1003yz50003w33w33yj3ar5w300AA0003y-XJg21D13w53yg4j21L18001WNN2FY1063th3V12q21H7D1005da3kZ4yo5y' +
    'f2000900000BkJ1032cE3yzD731KB11000000501Qyf-y3002xnT107001DBgt20002ezP101RWmx31I1001FGo201Xu22n23yzL' +
    'S13yg4xR10000000223y__v200005385006001O1000000000000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000'
};

(() => {
  'use strict';

  // Audio time, cue, spread of the ground light, and warmth.
  const cues = [
    [0, 'dawn', .71, .16], [27.52, 'longing', .84, .26], [58.87, 'bow', .75, .22],
    [65.48, 'majesty', 1.12, .68], [128.75, 'cloud', .89, .30], [147.37, 'meal', .76, .28],
    [179.17, 'majesty', 1.12, .64], [201, 'constraint', .66, .19],
    [242.54, 'finale', 1.23, .83], [264, 'afterglow', .85, .38],
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  let installation;
  let frame;

  function audioAt(source, time) {
    const sample = Math.max(0, Math.min(source.length - 1, time * 8));
    const index = Math.floor(sample);
    const next = Math.min(index + 1, source.length - 1);
    return mix(digits.indexOf(source[index]), digits.indexOf(source[next]), sample - index) / 63;
  }

  function lightAt(time, reduced) {
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, spread, warmth] = cues[index];
    const [, , previousSpread, previousWarmth] = cues[Math.max(0, index - 1)];
    const blend = smooth((time - start) / 6);
    return {
      time, reduced, cue,
      spread: mix(previousSpread, spread, blend),
      warmth: mix(previousWarmth, warmth, blend),
      low: audioAt(HUE_MAJESTY_AUDIO.low, time - .06) * (reduced ? .33 : 1),
      high: audioAt(HUE_MAJESTY_AUDIO.glint, time - .035) * (reduced ? .43 : 1)
    };
  }

  const gemHeight = 1.32;
  // A slanted table, uneven shoulders and an off-center point give the stone
  // a different silhouette from every angle. The same hull drives both ray passes.
  function cutGem(THREE) {
    const table = [[-.57, -.22], [-.24, -.56], [.29, -.47], [.60, -.14], [.39, .37], [-.37, .42]]
      .map(([x, z]) => [x, 1.23 + .13 * x - .11 * z, z]);
    const points = [...table,
      [-.99, .76, -.18], [-.68, .90, -.72], [.06, .81, -.87], [.56, .93, -.64],
      [.94, .87, -.09], [.69, .71, .55], [.10, .78, .81], [-.65, .61, .62],
      [-.57, .37, -.34], [.48, .40, .24], [-.23, .065, -.13], [-.04, 0, .06], [.10, .14, .29]
    ].map(point => new THREE.Vector3(...point));

    const planes = [];
    const faces = [];
    const positions = [];
    const epsilon = .0001;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        for (let k = j + 1; k < points.length; k++) {
          const n = points[j].clone().sub(points[i]).cross(points[k].clone().sub(points[i]));
          if (n.lengthSq() < epsilon * epsilon) continue;
          n.normalize();
          let d = n.dot(points[i]);
          const distances = points.map(point => n.dot(point) - d);
          const positive = distances.some(value => value > epsilon);
          const negative = distances.some(value => value < -epsilon);
          if (positive && negative) continue;
          if (positive) { n.negate(); d = -d; }
          if (planes.some(plane => plane.n.dot(n) > 1 - epsilon && Math.abs(plane.d - d) < epsilon)) continue;
          const edge = points.filter((_, index) => Math.abs(distances[index]) < epsilon);
          const center = edge.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(edge.length);
          const u = edge[0].clone().sub(center).normalize();
          const v = n.clone().cross(u);
          const angle = point => Math.atan2(point.clone().sub(center).dot(v), point.clone().sub(center).dot(u));
          edge.sort((a, b) => angle(a) - angle(b));
          const plane = {n, d};
          planes.push(plane);
          for (let index = 1; index < edge.length - 1; index++) {
            const [a, b, c] = [edge[0], edge[index], edge[index + 1]];
            positions.push(...a.toArray(), ...b.toArray(), ...c.toArray());
            faces.push({a, b, c, n});
          }
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    return {geometry, planes, faces};
  }

  function gemMaterial(THREE, planes, mobile) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        strength: {value: 0}, glint: {value: 0}, rearDepth: {value: 0},
        eyeLocal: {value: new THREE.Vector3()}, lightLocal: {value: new THREE.Vector3()},
        hull: {value: planes.map(({n, d}) => new THREE.Vector4(n.x, n.y, n.z, d))}
      },
      vertexShader: [
        'uniform float rearDepth;',
        'varying vec3 entryPoint;',
        'varying vec3 entryNormal;',
        'void main() {',
        '  entryPoint = position;',
        '  entryNormal = normal;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '  gl_Position.z = max(gl_Position.z, rearDepth * gl_Position.w);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'precision highp float;',
        '#define FACE_COUNT ' + planes.length,
        '#define BOUNCES ' + (mobile ? 4 : 6),
        'uniform vec4 hull[FACE_COUNT];',
        'uniform vec3 eyeLocal;',
        'uniform vec3 lightLocal;',
        'uniform float strength;',
        'uniform float glint;',
        'varying vec3 entryPoint;',
        'varying vec3 entryNormal;',
        'vec3 studio(vec3 d) {',
        '  float sky = smoothstep(-0.46, 0.62, d.y);',
        '  vec3 col = mix(vec3(0.58, 0.62, 0.69), vec3(0.87, 0.91, 0.95), sky);',
        '  float dark = smoothstep(0.57, 0.79, dot(d, normalize(vec3(0.75, 0.14, 0.58))));',
        '  dark = max(dark, smoothstep(0.75, 0.91, dot(d, normalize(vec3(-0.42, 0.35, -0.80)))));',
        '  col = mix(col, vec3(0.08, 0.11, 0.17), dark * 0.90);',
        '  float strip = (1.0 - smoothstep(0.055, 0.11, abs(dot(d, normalize(vec3(0.87, 0.44, 0.20))))))',
        '                * smoothstep(0.02, 0.80, d.y - d.z * 0.62);',
        '  float key = smoothstep(0.93, 0.991, dot(d, lightLocal));',
        '  return mix(col, vec3(1.0), max(key, strip));',
        '}',
        'void exitFace(vec3 p, vec3 r, out vec3 n, out float t) {',
        '  t = 100.0;',
        '  n = vec3(0.0, 1.0, 0.0);',
        '  for (int i = 0; i < FACE_COUNT; ++i) {',
        '    vec4 f = hull[i];',
        '    float cosine = dot(f.xyz, r);',
        '    float dist = (f.w - dot(f.xyz, p)) / max(cosine, 0.0001);',
        '    if (cosine > 0.0001 && dist > 0.00003 && dist < t) { t = dist; n = f.xyz; }',
        '  }',
        '}',
        'void main() {',
        '  vec3 n = normalize(entryNormal);',
        '  vec3 incident = normalize(entryPoint - eyeLocal);',
        '  vec3 reflected = reflect(incident, n);',
        '  vec3 r = refract(incident, n, 1.0 / 2.417);',
        '  vec3 p = entryPoint + r * 0.0004;',
        '  vec3 through = studio(r);',
        '  float pathFound = 0.0;',
        '  for (int bounce = 0; bounce < BOUNCES; ++bounce) {',
        '    vec3 wall;',
        '    float travel;',
        '    exitFace(p, r, wall, travel);',
        '    if (travel > 20.0) break;',
        '    vec3 green = refract(r, -wall, 2.417);',
        '    if (dot(green, green) > 0.5) {',
        '      vec3 red = refract(r, -wall, 2.398);',
        '      vec3 blue = refract(r, -wall, 2.442);',
        '      if (dot(red, red) < 0.5) red = green;',
        '      if (dot(blue, blue) < 0.5) blue = green;',
        '      through = vec3(studio(red).r, studio(green).g, studio(blue).b);',
        '      pathFound = 1.0;',
        '      break;',
        '    }',
        '    p += r * travel;',
        '    r = reflect(r, wall);',
        '    p += r * 0.0004;',
        '    through = mix(studio(r), vec3(0.75, 0.80, 0.87), 0.26);',
        '  }',
        '  float fresnel = 0.17 + 0.83 * pow(1.0 - max(dot(-incident, n), 0.0), 5.0);',
        '  float peak = max(dot(reflected, lightLocal), 0.0);',
        '  float spec = smoothstep(0.946, 0.995, peak);',
        '  vec3 color = mix(through, studio(reflected), fresnel);',
        '  color = mix(color, vec3(1.0), clamp(spec * (0.32 + 0.64 * glint), 0.0, 1.0));',
        '  float alpha = mix(0.78, 0.67, pathFound) + fresnel * 0.19 + spec * 0.12;',
        '  gl_FragColor = vec4(color, min(alpha, 1.0) * strength);',
        '}'
      ].join('\n')
    });
  }

  function sampleFacets(faces, subdivisions) {
    return faces.map(({a, b, c, n}) => {
      const u = b.clone().sub(a);
      const v = c.clone().sub(a);
      const points = [];
      for (let i = 0; i <= subdivisions; i++) {
        const row = [];
        for (let j = 0; j <= subdivisions - i; j++) {
          // Offset from shared edges so there is a unique entrance plane.
          row.push(a.clone().addScaledVector(u, .9996 * i / subdivisions + .00013)
            .addScaledVector(v, .9996 * j / subdivisions + .00013));
        }
        points.push(row);
      }
      return {n, points, area: u.cross(v).length() / (subdivisions * subdivisions)};
    });
  }

  function prepare(THREE, scene, mobile) {
    const gem = new THREE.Group();
    gem.name = 'hue-cut-gem';
    const {geometry, planes, faces} = cutGem(THREE);
    const glass = gemMaterial(THREE, planes, mobile);
    const body = new THREE.Mesh(geometry, glass);
    body.renderOrder = -10;
    gem.add(body);

    const tile = document.createElement('canvas');
    tile.width = tile.height = mobile ? 160 : 224;
    const texture = new THREE.CanvasTexture(tile);
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;
    const receiverMaterial = new THREE.MeshBasicMaterial({
      map: texture, transparent: true, opacity: 0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false
    });
    const receiver = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), receiverMaterial);
    receiver.name = 'hue-gem-caustics';
    receiver.rotation.x = -Math.PI / 2;
    receiver.renderOrder = -9;
    gem.visible = receiver.visible = false;
    scene.add(gem, receiver);
    return {scene, gem, body, glass, receiver, receiverMaterial, texture, ctx: tile.getContext('2d'),
      planes, facets: sampleFacets(faces, mobile ? 6 : 8), axis: new THREE.Vector3(0, 1, 0), incident: new THREE.Vector3(),
      entry: new THREE.Vector3(), inward: new THREE.Vector3(), direction: new THREE.Vector3(),
      exit: new THREE.Vector3(), anchor: new THREE.Vector3(),
      ray: new THREE.Vector3(), pivot: new THREE.Vector3(), top: new THREE.Vector3(), lastSample: -1};
  }

  function refract(direction, normal, eta, result) {
    const cosine = direction.dot(normal);
    const discriminant = 1 - eta * eta * (1 - cosine * cosine);
    if (discriminant < 0) return false;
    result.copy(direction).multiplyScalar(eta).addScaledVector(normal, -eta * cosine - Math.sqrt(discriminant));
    return true;
  }

  function traceToFloor(state, point, normal, ior) {
    const {incident, inward, entry, direction, exit, planes} = state;
    refract(incident, normal, 1 / ior, direction);
    entry.copy(point).addScaledVector(direction, .0003);
    let path = 1;
    for (let bounce = 0; bounce < 6; bounce++) {
      let nearest = Infinity;
      let hit = -1;
      for (let i = 0; i < planes.length; i++) {
        const face = planes[i];
        const cosine = face.n.dot(direction);
        if (cosine < .0001) continue;
        const distance = (face.d - face.n.dot(entry)) / cosine;
        if (distance > .00003 && distance < nearest) { nearest = distance; hit = i; }
      }
      if (hit < 0) return null;
      entry.addScaledVector(direction, nearest);
      const wall = planes[hit].n;
      path = path * 37 + hit + 1;
      if (refract(direction, inward.copy(wall).negate(), ior, exit)) {
        if (exit.y > -.13) return null;
        entry.addScaledVector(exit, entry.y / -exit.y);
        return {x: entry.x, z: entry.z, path, strength: .84 ** bounce};
      }
      direction.reflect(wall);
      entry.addScaledVector(direction, .0003);
    }
    return null;
  }

  function paintCaustics(state, light, spin, groundWidth, groundOffset) {
    const ctx = state.ctx;
    const size = ctx.canvas.width;
    const pixelScale = size / groundWidth;
    const mid = size / 2;
    const centerY = mid - groundOffset * pixelScale;
    ctx.clearRect(0, 0, size, size);
    const shade = ctx.createRadialGradient(mid, centerY, 1, mid, centerY, pixelScale * 1.9);
    shade.addColorStop(0, 'rgba(139,153,173,.21)');
    shade.addColorStop(.38, 'rgba(153,164,180,.15)');
    shade.addColorStop(1, 'rgba(168,177,196,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, size, size);
    const cos = Math.cos(spin);
    const sin = Math.sin(spin);
    const project = hit => hit && ({
      x: mid + (hit.x * cos + hit.z * sin) * pixelScale,
      y: centerY + (hit.z * cos - hit.x * sin) * pixelScale,
      path: hit.path, strength: hit.strength
    });
    const spectrum = [[2.402, 232, 192, 142], [2.417, 249, 252, 255], [2.439, 137, 169, 215]];
    // Rasterize neighboring light samples only when they left through the same
    // sequence of facets. Separate ray paths naturally leave separate shards.
    for (const {n, points, area} of state.facets) {
      const exposure = -state.incident.dot(n);
      if (exposure < .10) continue;
      const inputArea = area * pixelScale * pixelScale;
      const height = points.length - 1;
      for (const [ior, r, g, blue] of spectrum) {
        const rows = points.map(row => row.map(point => project(traceToFloor(state, point, n, ior))));
        const draw = (p, q, t) => {
          if (!p || !q || !t || p.path !== q.path || p.path !== t.path) return;
          const area = Math.abs((q.x - p.x) * (t.y - p.y) - (q.y - p.y) * (t.x - p.x));
          const alpha = Math.min(.93, inputArea / Math.max(.35, area) * exposure * p.strength *
            (ior === 2.417 ? 1.6 : .72) * (.73 + light.low * .66));
          if (alpha < .021) return;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.lineTo(t.x, t.y);
          ctx.closePath();
          ctx.fillStyle = 'rgba(' + [r, g, blue, alpha] + ')';
          ctx.fill();
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = .55;
          ctx.stroke();
        };
        for (let i = 0; i < height; i++) {
          for (let j = 0; j < height - i; j++) {
            draw(rows[i][j], rows[i + 1][j], rows[i][j + 1]);
            if (j + i < height - 1) draw(rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
          }
        }
      }
    }
    state.texture.needsUpdate = true;
  }

  window.__drawHueMajesty = function (ctx, width, height, time, _bass, reduced) {
    const light = lightAt(time, reduced);
    if (ctx.canvas.id === 'huePrismVisual') frame = light;
    const wash = ctx.createLinearGradient(0, 0, 0, height * .65);
    wash.addColorStop(0, '#f5f8fb');
    wash.addColorStop(.56, '#fcfaf5');
    wash.addColorStop(1, '#ffffff');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    return light.cue;
  };

  window.__syncHueMajestyScene = function (THREE, scene, camera, floor, _environment, active, opacity, mobile) {
    if (!active || !frame || opacity <= .002) {
      if (installation) installation.gem.visible = installation.receiver.visible = false;
      return;
    }
    if (!installation || installation.scene !== scene) installation = prepare(THREE, scene, mobile);
    const state = installation;
    const light = frame;
    camera.updateMatrixWorld();
    state.pivot.set(0, floor, 0).project(camera);
    const screenX = mobile ? .32 : .39;
    const screenY = mobile ? -.09 : Math.max(-.34, Math.min(-.24, state.pivot.y + .27));
    state.ray.set(screenX, screenY, .45).unproject(camera).sub(camera.position).normalize();
    const distance = (floor - camera.position.y) / state.ray.y;
    if (!Number.isFinite(distance) || distance <= 0) {
      state.gem.visible = state.receiver.visible = false;
      return;
    }
    state.anchor.copy(camera.position).addScaledVector(state.ray, distance);
    const height = mobile ? 1.01 : 1.15;
    if (state.anchor.distanceToSquared(state.gem.position) > .01 || state.lastHeight !== height ||
        Math.abs(state.lastDistance - distance) > .1 || Math.abs(state.lastFov - camera.fov) > .01) {
      let low = 0;
      let high = distance;
      for (let i = 0; i < 13; i++) {
        const midpoint = (low + high) / 2;
        state.top.copy(state.anchor).addScaledVector(state.axis, midpoint * gemHeight).project(camera);
        if (state.top.y - screenY < height) low = midpoint;
        else high = midpoint;
      }
      const scale = (low + high) / 2;
      state.gem.scale.set(scale * (mobile ? .54 : .96), scale, scale * (mobile ? .49 : .88));
      state.lastHeight = height;
      state.lastDistance = distance;
      state.lastFov = camera.fov;
    }
    state.gem.visible = state.receiver.visible = true;
    state.gem.position.copy(state.anchor);
    const heading = Math.atan2(camera.position.x - state.anchor.x, camera.position.z - state.anchor.z);
    const spin = light.reduced ? -.38 : -.38 + Math.sin(light.time * .17) * .26;
    state.gem.rotation.y = heading + spin;
    state.gem.updateMatrixWorld(true);
    state.body.worldToLocal(state.glass.uniforms.eyeLocal.value.copy(camera.position));
    state.top.copy(state.anchor).addScaledVector(state.ray, state.gem.scale.y * 1.8).project(camera);
    state.glass.uniforms.rearDepth.value = state.top.z;
    state.glass.uniforms.strength.value = opacity;
    state.glass.uniforms.glint.value = .10 + light.high * .74;

    const drift = light.reduced ? 0 : Math.sin(light.time * .21) * .16;
    state.incident.set(.58 + drift, -.72, .38 - drift * .4).normalize().applyAxisAngle(state.axis, -spin);
    state.glass.uniforms.lightLocal.value.copy(state.incident).negate();
    state.receiver.position.copy(state.anchor);
    state.receiver.position.y = floor + .31;
    const offset = .36;
    state.receiver.position.x += Math.sin(heading) * state.gem.scale.y * offset;
    state.receiver.position.z += Math.cos(heading) * state.gem.scale.y * offset;
    state.receiver.rotation.z = heading;
    const width = mobile ? 3.85 : 4.9;
    state.receiver.scale.setScalar(state.gem.scale.y * width);
    state.receiverMaterial.opacity = opacity * (.55 + .41 * light.low);
    const sample = Math.floor(light.time * (mobile ? 8 : 12));
    if (sample !== state.lastSample || light.reduced !== state.lastReduced) {
      paintCaustics(state, light, spin, width, offset);
      state.lastSample = sample;
      state.lastReduced = light.reduced;
    }
  };
})();
