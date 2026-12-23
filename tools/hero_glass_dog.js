// Dalmatian by vinish.dev (CC BY 4.0), adapted to clear glass with asymmetric ears.
(() => {
  'use strict';

  const assetBase = new URL('./hero-dog/', document.currentScript.src);
  const maskLayer = 7;
  const backdropLayer = 8;
  const reflectionLayer = 9;
  let rig;
  let loaderPromise;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Song seconds, edge light, moving layers, arcs, backlight, foot shadows, open space.
  const scenes = [
    [0,      .22, .15, 0,   .18, .26, .32],
    [20.51,  .26, .23, 0,   .08, .64, .24],
    [47.03,  .56, .46, 0,   .44, .60, .35],
    [68,     .36, .82, 0,   .23, .46, .61],
    [101.25, .32, .39, 0,   .15, .62, .28],
    [110.09, .38, .46, 0,   .27, .57, .83],
    [154,    .49, .68, .18, .34, .59, .92],
    [159.15, .62, .78, .79, .47, .65, .85],
    [176.97, .77, .89, .84, .65, .67, .97],
    [190.03, .95, .94, .65, .94, .58, 1],
    [197,    .71, .76, .47, .62, .53, .90],
    [206,    .47, .42, .18, .36, .33, .87],
    [222.06, .14, .09, 0,   .08, .13, .96]
  ];
  const accents = [60.25, 172.77, 190.03];
  const firstChorus = [47.03, 51.49, 56.25, 60.25];
  const secondChorus = [159.15, 163.85, 168.39, 172.77];
  // Integrate cadence once so a tempo change never resets a stride.
  const gaitHz=60;
  const strideClock=new Float64Array(225*gaitHz+1);
  // 07 stereo mix: 20 ms spectral flux peaks, same packing as heroDogLastHit.
  const midOnsets=[
    2209,2786,3064,3345,3926,4747,5049,5584,6166,6445,6705,7266,7545,7845,8408,
    9225,9509,9686,10045,10625,11726,12889,13745,14006,14165,14546,15127,15405,16246,16525,
    16805,17365,18208,18488,19026,19606,19885,20066,20469,20647,20906,21028,21309,21745,22085,
    22406,22745,23026,23449,23766,24086,24384,24545,24665,25765,26345,27186,27448,27625,28006,
    28206,28446,28586,28869,29408,29689,29965,30345,30466,30728,30845,31105,31385,31704,31965,
    32145,32408,32586,32786,33065,33324,33565,33685,34204,34765,35326,36145,36445,36984,37567,
    38407,38666,38845,39006,39229,39425,39805,40205,40366,40646,40929,41145,41446,41886,42046,
    42986,43166,43445,43727,43924,44144,44266,44568,44746,45405,45985,46445,46564,47069,47686,
    48225,48645,48765,48985,49205,49325,49665,49905,50366,50885,51568,52125,52667,52864,53145,
    54105,54367,54825,55105,55486,55945,56307,56626,57168,57626,58285,58866,59045,59285,59705,
    59965,60305,60826,61107,61525,61668,62065,62405,62584,62769,63085,63328,63444,63565,63865,
    64184,64426,64665,64966,65586,66705,67844,68947,69225,70085,71206,73185,73345,74568,75305,
    76424,76785,77906,78366,79066,79605,80446,80727,81548,82426,82607,83528,83805,84086,84646,
    85485,86048,86906,87185,88025,88584,89149,89704,89966,90246,90525,90687,91366,91927,92225,
    92486,92785,93648,94386,94748,94927,95847,96046,96987,97266,97565,98127,98668,98849,99129,
    99248,99509,99767,100269,100907,101168,101505,101686,102069,102528,102826,103165,103725,104169,104284,
    104565,104844,105125,105669,105844,105967,106125,106248,106528,106685,106987,107269,107425,107626,107905,
    108207,108666,109327,109464,109748,110149,110447,110746,111027,111265,111428,111727,112129,112386,112525,
    112706,112986,113187,113525,113646,113806,114667,114947,115226,115488,115785,116049,116205,116348,116525,
    117185,117724,118287,119965,121084,121369,122249,122786,123207,123345,124046,124305,124486,124945,125605,
    126708,127246,127768,127965,128085,128244,128366,128825,128946,129504,130564,131188,132286,132864,133005,
    133346,134504,134846,135325,135685,135946,136224,136605,136767,137064,137185,137325,137627,137745,137866,
    138704,139307,139824,140169,140325,140606,140905,141346,141545,141825,142368,142665,142805,142965,143085,
    143546,144084,144646,145225,145725,146887,147126,148285,148425,148685,149066,149667,149946,150249,150525,
    150805,151225,155304,155588,155887,156149,156326,156629,156989,157849,158247,158366,158665,158865,159228,
    159786,160346,160585,160845,161105,161345,161467,161764,162027,162506,162645,162786,163689,164326,164524,
    164847,165025,165585,165905,166245,166509,166987,168105,168486,168766,169287,169466,169769,169885,170145,
    170304,170466,171007,171185,171446,171885,172126,172426,172626,172966,173267,173565,173826,174204,174345,
    174525,174927,175245,175485,175625,175965,176327,176607,176885,177148,177726,178025,178288,178485,178745,
    178865,179145,179285,179425,180025,180466,180684,180804,181106,181649,182225,182564,182808,183285,183545,
    183885,184185,184465,184966,185084,185305,186024,186389,186709,187247,187465,187706,188045,188366,188666,
    188927,189086,189405,189665,189785,190046,190346,190565,190907,191168,191484,191767,192145,192465,192889,
    193024,193186,193467,193585,194006,194325,194565,195686,196628,196904,197925,198644,199046,199225,200185,
    201206,201485,202405,204249,204368,204668,205646,205905,206885,208006,208286,208465,208584,209147,209686,
    210107,210325,210825,210986,211227,211545,211949,212369,212667
  ];
  const airOnsets=[
    2228,2789,3086,3369,3645,3929,4746,5049,5585,6169,6424,6709,7269,7545,7829,
    8106,8409,9228,9509,9783,10065,10344,10609,10906,11168,11728,12004,12289,12889,13624,
    13745,14009,14566,14864,15129,15686,16246,16527,16809,17389,18104,18227,18489,19026,19229,
    19588,19867,20068,20423,20608,20884,21026,21304,21484,21728,22289,22409,22585,23445,24066,
    24344,24544,25205,25487,25769,26044,26329,27166,27449,28029,28209,28589,28869,29045,29388,
    29666,29846,30266,30725,31028,31369,31506,31928,32386,32765,33044,33245,33645,34188,34486,
    34768,35024,35309,35885,36146,36429,36966,37168,37569,37824,38107,38348,38668,38967,39226,
    39426,39609,39807,40147,40346,40644,40886,41086,41287,41624,42027,42304,42465,42605,42805,
    43146,43348,43709,44165,44548,44744,45224,45405,45684,45844,47086,47625,47924,48204,48489,
    48644,48766,49305,49487,49865,50287,50624,50984,51644,52125,52384,52547,52864,53046,53785,
    53927,54365,54763,55105,55485,55764,55944,56584,57104,57384,57745,57924,58167,58286,58567,
    58868,59005,59265,59604,59964,60805,61105,61524,61646,62225,62765,63024,63327,63626,63765,
    64664,65026,65605,66144,66344,66707,67263,67463,67847,68948,69225,69404,70087,70824,71208,
    71944,72327,72604,73344,73805,73987,74289,74569,75306,75666,76264,76427,76786,77344,77544,
    77909,78184,78365,78765,79066,79246,79605,80449,80725,81284,81549,82428,82606,82966,83524,
    84089,84649,85487,85784,86049,86889,87185,87466,88026,88589,89149,89708,89987,90249,90544,
    90825,91087,91369,91644,91929,92488,92784,93069,93649,94205,94367,94749,95289,95649,95844,
    96048,96409,96989,97284,97549,98129,98667,98847,99129,99246,99509,99765,100268,100907,101504,
    101625,102006,102324,102485,102784,103069,103724,104285,104847,105406,105744,105965,106209,106445,106806,
    107086,107266,107505,107885,108165,108365,108784,109328,109608,109805,110425,110705,111264,111545,111785,
    112107,112387,112565,112724,113264,113806,114423,114564,114946,115104,115469,115705,116048,116327,116624,
    116865,117325,117704,118289,118885,119464,119965,120545,120824,121686,122249,122824,123185,123305,123744,
    124165,124304,124487,125084,125605,126146,126708,127269,127665,127865,128104,128244,128505,128624,128784,
    128949,129524,130085,130645,131189,131805,132083,132305,132885,133447,134004,134564,134844,135084,135524,
    135948,136665,136845,137084,137204,137345,137504,137927,138544,139065,139606,140168,140765,141004,141325,
    141544,141704,141825,142365,142664,142805,142964,143546,144083,144649,145149,145766,146324,146905,147465,
    148147,148287,148425,148729,148868,149004,149126,149284,149668,149945,150245,150784,151066,151205,155024,
    155304,155588,155886,156149,156325,156627,156989,157467,157849,158668,158864,159285,159785,160606,160764,
    160905,161465,161625,162028,162425,162785,163164,164265,164685,165025,165225,165543,166085,166505,166946,
    167264,167626,168105,168764,169624,169885,170064,170344,170585,171008,171745,172125,172684,172925,173264,
    173805,174364,174524,174786,175188,175486,175744,176325,176606,176887,177068,177725,178484,178864,179244,
    179604,179906,180145,180364,180723,181105,181624,182223,183904,184186,184445,184625,185484,185864,186029,
    186345,186645,187503,187824,187984,188525,188944,189684,190063,190724,190886,191164,191343,191745,192184,
    192448,192826,193129,193429,193766,194564,195107,195685,196627,196944,197364,197904,198484,198944,199344,
    199509,199644,200185,200804,201185,202404,202964,203424,203543,203806,203985,204105,204386,204669,205644,
    205905,206885,208005,208284,208465,209148,209689,210109,210224,210805,211224,211564,211945,212084,212369,
    212669
  ];
  function ramp(t,a,b) {
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function gaitAt(t) {
    return ramp(t,45.6,47.6)-ramp(t,66.8,69.2)+ramp(t,157,159.4)+ramp(t,175.9,177.45);
  }
  for(let i=1;i<strideClock.length;i++) {
    const t=(i-.5)/gaitHz;
    const brake=.24*bell((t-41.12)/.4)+.38*(bell((t-48.92)/.49)+bell((t-161.07)/.47))+.22*bell((t-58.65)/.51);
    const rate=1.33+.23*bell((t-85.24)/3.5)-brake+.15*ramp(t,177,179)+.08*ramp(t,0,19)+.18*ramp(t,101,156)+.23*gaitAt(t)+.25*(ramp(t,190.03,196.8)-ramp(t,206,217))-.92*ramp(t,199,222);
    strideClock[i]=strideClock[i-1]+rate/gaitHz;
  }
  function cycleAt(t,speed) {
    const x=Math.min(strideClock.length-1.001,Math.max(0,t*gaitHz));
    const i=Math.floor(x);
    return speed*(strideClock[i]+(strideClock[i+1]-strideClock[i])*(x-i));
  }
  // Front left/right, hind left/right. The canter shares one diagonal beat.
  const phases=[[.5,0,0,.5],[.57,.28,0,.28],[.66,.49,0,.16]];
  function offsetAt(i,g) {
    const j=g<1?0:1;
    return phases[j][i]+(phases[j+1][i]-phases[j][i])*(g-j);
  }
  function legCycle(i,t,speed) { return cycleAt(t,speed)-offsetAt(i,gaitAt(t)); }
  function stance(g) { return .408-.101*g; }
  function reach(i,g) { return (i<2 ? .242:-.279)+.110+.018*g; }
  function torso(state,phase,g) {
    const b=state.bones;
    const a=phase*Math.PI*2;
    const bend=Math.sin(a-.52)*g;
    b.Root.position.z=0;
    b.Root.position.y=-.025+.011*Math.cos(2*a+.52)+.004*bend;
    b.Hips.rotation.set(.042*bend,0,0);
    b.Spine.rotation.set(-.069*bend,0,0);
    b.Chest.rotation.set(.018*bend+.018*Math.sin(2*a-.6),0,0);
  }
  // Solve the elbow/knee in the sagittal plane after choosing the wrist/hock
  // angle. Bone lengths and the outward spacing of the four paws stay intact.
  function poseLeg(leg,i,clock,g,rootY,touch,retreat,extension,pressure) {
    const phase=clock-Math.floor(clock);
    const duty=stance(g);
    const u=Math.max(0,(phase-duty)/(1-duty));
    const arc=Math.sin(Math.PI*u);
    const lift=arc*arc;
    const stride=.22+.036*g+extension;
    const fore=i<2;
    // A planted paw travels linearly with the floor. Ease forward during
    // recovery and spread the two swing paths away from the belly.
    let z=reach(i,g)-stride*phase/duty+stride/duty*u*u*(3-2*u)
      +(fore ? .054 : -.024)*lift;
    let y=.017+(fore ? .062+.018*g : .076+.021*g)*lift;
    if(i===0){z+=(.42-z)*touch-.127*retreat;y+=(.148-y)*touch-pressure+.103*retreat;}
    let baseY=rootY,baseZ=0,pitch=0;
    for(const joint of leg.chain) {
      baseY+=joint.position.y*Math.cos(pitch)-joint.position.z*Math.sin(pitch);
      baseZ+=joint.position.z*Math.cos(pitch)+joint.position.y*Math.sin(pitch);
      if(joint!==leg.upper) pitch+=joint.rotation.x;
    }
    const dz=z-baseZ, down=baseY-y;
    const footAngle=Math.atan2(dz,down)+(fore ? .09:.27)-(fore ? .87 : .39)*lift*(1.21-u);
    const x=dz-leg.c*Math.sin(footAngle), h=down-leg.c*Math.cos(footAngle);
    const d=Math.max(.001,Math.hypot(x,h));
    const cosine=(leg.a*leg.a+d*d-leg.b*leg.b)/(2*leg.a*d);
    const first=Math.atan2(x,h)+(fore?-1:1)*Math.acos(Math.max(-1,Math.min(1,cosine)));
    const second=Math.atan2(x-leg.a*Math.sin(first),h-leg.a*Math.cos(first));
    const upper=leg.alpha-first, lower=leg.beta-second, ankle=leg.gamma-footAngle;
    leg.upper.rotation.set(upper-pitch,0,0);
    leg.lower.rotation.set(lower-upper,0,0);
    leg.ankle.rotation.set(ankle-lower,0,0);
    leg.paw.rotation.set(-ankle+.24*lift*(1-2*u),0,0);
  }

  const pawNames = ['Front_Paw_L', 'Front_Paw_R', 'Hind_Paw_L', 'Hind_Paw_R'];

  const motionStep = .125;
  const motionLength = Math.ceil(scenes[scenes.length - 1][0] / motionStep) + 2;
  const energyByTime = new Float32Array(motionLength);
  const driftByTime = new Float32Array(motionLength);
  for (let i = 1; i < motionLength; i++) {
    const time = i * motionStep;
    const lowAge = heroDogHitAge(heroDogLastHit(HUE_HERO_DOG_EVENTS.low, time), time);
    const highAge = heroDogHitAge(heroDogLastHit(HUE_HERO_DOG_EVENTS.attack, time), time);
    const quietAge = Math.min(lowAge, highAge);
    const target = 1 - Math.min(1, Math.max(0, (quietAge - .28) / .89));
    const previous = energyByTime[i - 1];
    energyByTime[i] = previous + (target - previous) * (target > previous ? .46 : .25);
    driftByTime[i] = driftByTime[i - 1] + (.26 + .74 * energyByTime[i]) * motionStep;
  }

  function timeSinceLine(lines, seconds) {
    for (let i = lines.length - 1; i >= 0; i--) {
      if (seconds >= lines[i]) return seconds - lines[i];
    }
    return Infinity;
  }

  function sceneAt(THREE, state, seconds, reduced, light) {
    let next = 1;
    while (next < scenes.length - 1 && seconds >= scenes[next][0] + 1.1) next++;
    const from = scenes[next - 1];
    const to = scenes[next];
    const boundary = to[0];
    const blend = next === scenes.length - 1
      ? THREE.MathUtils.smoothstep(seconds, from[0] + 1.1, boundary)
      : THREE.MathUtils.smoothstep(seconds, Math.max(from[0], boundary - 1.3), boundary + 1.1);
    for (let i = 1; i < from.length; i++) {
      state.sceneValues[i - 1] = THREE.MathUtils.lerp(from[i], to[i], blend);
    }
    let accent = 0;
    for (const at of accents) {
      const elapsed = seconds - at;
      const pulse = THREE.MathUtils.smoothstep(elapsed, 0, .26) *
        (1 - THREE.MathUtils.smoothstep(elapsed, .58, at === 190.03 ? 3.1 : 1.8));
      accent = Math.max(accent, pulse);
    }
    const lastLine = seconds - 190.03;
    const sweep = THREE.MathUtils.smoothstep(lastLine, 0, 2.15);
    const [rim, layers, arcs, backlight, ground, open] = state.sceneValues;
    const motionIndex = Math.min(motionLength - 1, seconds / motionStep);
    const index = Math.min(motionLength - 2, Math.floor(motionIndex));
    const mix = motionIndex - index;
    const energy = THREE.MathUtils.lerp(energyByTime[index], energyByTime[index + 1], mix);
    const drift = THREE.MathUtils.lerp(driftByTime[index], driftByTime[index + 1], mix);
    const litRim = rim * (.52 + .48 * energy) + accent * (reduced ? .11 : .30);
    state.rimLight.value = Math.min(1, THREE.MathUtils.lerp(.15, litRim, light));
    state.sideLight.value = THREE.MathUtils.lerp(.59, (.70 + .20 * rim) * (.45 + .55 * energy), light);

    const firstAge = timeSinceLine(firstChorus, seconds);
    const firstSweep = THREE.MathUtils.smoothstep(firstAge, 0, 1.15);
    const firstGlow = THREE.MathUtils.smoothstep(firstAge, 0, .16) *
      (1 - THREE.MathUtils.smoothstep(firstAge, .65, 1.45));
    const finalGlow = lastLine >= 0 && lastLine < 3.1 ? accent : 0;
    state.lightSweep.value.set(finalGlow > 0 ? sweep : firstSweep,
      (finalGlow > 0 ? finalGlow : firstGlow * (reduced ? .23 : .59)) * light);
    const secondAge = timeSinceLine(secondChorus, seconds);
    const secondWeight = 1 - THREE.MathUtils.smoothstep(seconds, 176.4, 178.1);
    const scenery = state.scenery.material.uniforms;
    scenery.uAtmosphere.value.set(layers * (.54 + .46 * energy), arcs, backlight, open);
    scenery.uMotion.value.set(seconds * (reduced ? .20 : 1), accent * light * (reduced ? .3 : 1));
    scenery.uBeamGain.value = .57 * light;
    state.soundLight.value = light;
    scenery.uDrift.value = drift * (reduced ? .20 : 1);
    scenery.uChorusArcs.value.set(Number.isFinite(secondAge) ? secondAge * (reduced ? .48 : 1) : 0,
      Number.isFinite(secondAge) ? secondWeight : 0);
    const attack = heroDogLastHit(HUE_HERO_DOG_EVENTS.attack, seconds);
    const attackAge = heroDogHitAge(attack, seconds);
    const damp = reduced ? .27 : 1;
    const edgePulse = heroDogHitEnvelope(attack, attackAge, .055, .32) * damp;
    state.edgeBeat.value.set(edgePulse * light * (.24 + .48 * rim), Math.min(1, attackAge / .32));
    const mid=heroDogLastHit(midOnsets,seconds),air=heroDogLastHit(airOnsets,seconds);
    const hit=heroDogHitEnvelope(mid,heroDogHitAge(mid,seconds),.04,.49)*light*damp;
    const spark=heroDogHitEnvelope(air,heroDogHitAge(air,seconds),.028,.23)*light*damp;
    const push=ramp(seconds,60.25,63.72)*(1-ramp(seconds,97,101.25));
    const struggle=ramp(seconds,118.24,123.88)*(1-ramp(seconds,156.1,159.15));
    const free=ramp(seconds,190.03,192.14)*(1-ramp(seconds,204.62,219));
    const force=push*.73+struggle+free;
    scenery.uScore.value.set(force*light*damp,seconds>=190.03?1:0,hit,spark);
    scenery.uEcho.value.set(seconds,light*damp);
    scenery.uBeamGain.value*=1-.78*ramp(seconds,174.5,176.74)*(1-ramp(seconds,176.97,177.58));
    state.edgeBeat.value.x+=.47*spark;
    state.sideLight.value+=.24*hit;
    state.groundStrength = ground*(1+.23*light*edgePulse);
  }

  function makeScenery(THREE, state) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uOpacity: state.opacity,
        uAtmosphere: { value: new THREE.Vector4() },
        uMotion: { value: new THREE.Vector2() },
        uBeamGain: { value: 0 },
        uScore: { value: new THREE.Vector4() },
        uEcho: { value: new THREE.Vector2() },
        uChorusArcs: { value: new THREE.Vector2() },
        uDrift: { value: 0 },
        uFloor: { value: new THREE.Vector4() },
        uPaws: { value: state.contacts },
        uAspect: { value: 1 }
      },
      vertexShader: `
        varying vec2 screenUV;
        void main() {
          screenUV = uv;
          gl_Position = vec4(position.xy, .99996, 1.);
        }
      `,
      fragmentShader: `
        varying vec2 screenUV;
        uniform vec4 uAtmosphere, uFloor, uScore;
        uniform vec4 uPaws[4];
        uniform vec2 uMotion, uChorusArcs, uEcho;
        uniform float uAspect, uOpacity, uDrift, uBeamGain;
        float falloff(float x) { return exp(-x * x); }

        void main() {
          float layers = uAtmosphere.x;
          float arches = uAtmosphere.y * uBeamGain;
          float key = uAtmosphere.z * uBeamGain;
          float openness = uAtmosphere.w;
          float t = uDrift;
          float accent = uMotion.y;
          vec2 uv = screenUV;
          vec2 p = (uv - vec2(uFloor.x, uFloor.y)) * vec2(uAspect, 1.);
          float under = max(0., -p.y);

          // The close ground drifts quicker than the distant illumination.
          float farRibbon = falloff((p.y - .17 - .115 * sin(p.x * 1.8 - t * .22)) / .105);
          float nearerRibbon = falloff((p.y - .044 - .05 * sin(p.x * 2.7 - t * .59)) / .052);
          float track = pow(.5 + .5 * cos(p.x * 23. - t * 4.25 + under * 12.), 3.);
          track *= smoothstep(.015, .07, under) * (1. - smoothstep(.17, .36, under)) * falloff(p.x * .91);
          vec3 paper = vec3(.985, .990, .999);
          paper -= vec3(.052, .043, .025) * farRibbon * (.35 + layers * .57) * uBeamGain;
          paper -= vec3(.076, .046, .022) * nearerRibbon * layers * uBeamGain;
          paper -= vec3(.027, .020, .010) * track * layers * uBeamGain;
          float boundary = smoothstep(.24 + openness * .35, 1.42, abs(p.x + .12));
          paper -= vec3(.070, .053, .034) * boundary * (1. - openness) * falloff((p.y - .09) * 3.);

          // Pale glass arches expand toward the viewer during the second chorus.
          if (arches > .01) {
            for (int i = 0; i < 3; i++) {
              float continuousPhase = fract(t * .19 + float(i) / 3.);
              float phrasePhase = clamp((uChorusArcs.x - float(i) * .37) / 2.35, 0., 1.);
              float phase = mix(continuousPhase, phrasePhase, uChorusArcs.y);
              vec2 center = vec2(-.19 + phase * .27, .035);
              float distanceToArch = length((p - center) * vec2(.91, 1.45)) - (.11 + phase * 1.23);
              float fade = smoothstep(0., .18, phase) * (1. - smoothstep(.66, 1., phase));
              float arch = falloff(distanceToArch / (.014 + phase * .014));
              paper -= vec3(.054, .045, .028) * arch * fade * arches;
              paper += vec3(.025, .023, .021) *
                falloff((distanceToArch + .014) / .012) * fade * arches;
            }
          }

          float beam = falloff((p.x + (p.y - .19) * .80 - .21 + .18 * sin(t * .35)) / (.17 + .22 * key));
          float wash = .68 * key * beam * falloff((p.y - .20) / .34);
          paper = mix(paper, vec3(1., .999, .994), min(.96, wash + accent * beam * .32));

          // Defocused memories on the floor, moving with its perspective.
          if(uEcho.x>118. && uEcho.x<159. && under>.003){
            vec2 q=vec2(p.x,under*3.8);
            q.x+=.013*sin(under*160.+t*5.);
            for(int i=0;i<3;i++){
              float age=uEcho.x-(i==0?123.88:(i==1?139.84:156.1));
              if(abs(age)>2.6)continue;
              vec2 v=q-vec2(age*.26,.25+.032*sin(t));
              v.y-=.15*v.x;
              vec2 a=abs(v);
              float ring=abs(length(v)-.108);
              float shaft=max(a.x-.127,a.y-.021);
              float tip=length(vec2(a.x-.121,abs(a.y-.026)))-.033;
              float bone=min(shaft,tip);
              float cup=max(a.x-.095+.35*v.y,a.y-.043);
              float dist=i==0?bone:(i==1?ring:cup);
              float weight=falloff(age*.69)*uEcho.y;
              paper-=vec3(.17,.135,.078)*falloff(max(dist,0.)/.026)*weight;
              paper+=.08*weight*falloff((dist+.006)/.015);
            }
          }
          // Two translucent, curved surfaces with different depth and speed.
          float mist=falloff((p.y-.225-.079*sin(2.7*p.x+.39*t))/.244);
          paper-=mix(vec3(.106,.057,.012),vec3(.01,.071,.088),.5+.47*sin(p.x*3.+t*.36))*mist*uBeamGain;
          for(int j=0;j<2;j++){
            float l=float(j);
            float height=.15+.18*l+.108*sin(2.3*p.x+t*.43+l*2.4)+.034*sin(t*.9-p.x*3.2);
            float v=p.y-height;
            float body=falloff(v/(.031+l*.041));
            float edge=falloff((v-.016)/(.004+.006*l));
            float reach=falloff((p.x-.46*sin(.41*t+3.*l))*.97);
            paper+=reach*uBeamGain*(.19*edge-vec3(.156,.113,.05)*body)*(.62+.65*uScore.z);
          }
          float pass=fract(t*.137);
          float veil=falloff((p.x+.53*p.y+1.6-3.2*pass)/.138)*mist;
          paper=mix(paper,vec3(1.,.985,.946),veil*.75*uBeamGain);
          // Opposing light runs against the dog until release. The same strips
          // are sampled through the body in the background pass.
          if(uScore.x>.001){
            float spread=smoothstep(190.,196.,uEcho.x);
            float h=p.y-.19;
            float focus=falloff(h*3.9);
            for(int j=0;j<4;j++){
              float i=float(j);
              float slope=mix(.65,-.48,uScore.y)+.21*sin(i*4.+t*.52);
              float flight=smoothstep(196.,198.,uEcho.x)*(1.-smoothstep(207.,214.,uEcho.x));
              float x=p.x+h*slope;
              float drive=t*(.49+i*.09);
              // Crossfade the two fields. Never scale an accumulated phase by a fade.
              float axis=fract((x+mix(-drive,drive,uScore.y))*.61+i*.287)-.5;
              float fan=(i-1.5)*spread;
              float stream=h*1.67-.10*p.x+.028*sin(3.3*p.x+i+t)-.034+fan*(.16+.085*p.x);
              axis+=.048*spread*fan*falloff(h*2.6);
              float trail=falloff((p.x-.95+1.8*fract(t*.73+i*.38))/.49);
              stream+=.02*sin(i*3.+t*.61);
              float width=.022+i*.009+.018*uScore.z;
              float bar=mix(falloff(axis/width),falloff(stream/width),flight);
              vec3 ink=mix(vec3(.43,.22,.056),vec3(.04,.29,.35),.5+.5*cos(3.7*i+t*.73));
              float amp=focus*uScore.x*(.36+.28*uScore.z)*mix(1.,.31+trail*1.8,flight);
              paper-=ink*amp*(bar+.31*mix(falloff(axis/(width*2.35)),falloff(stream/(width*2.35)),flight));
              paper+=amp*(.14+.31*uScore.w)*mix(falloff((axis-width*.54)/.005),falloff((stream-width*.54)/.005),flight);
            }
          }
          float lift=falloff((uEcho.x-182.86)*2.7)*uEcho.y;
          paper+=vec3(.12,.11,.075)*lift*falloff((p.y-.34)*3.)*falloff(p.x*2.6);
          float groundShadow = falloff(p.x / max(.02, uFloor.z)) * falloff(p.y / .024);
          float paws = 0.;
          for (int i = 0; i < 4; i++) {
            vec2 delta = (uv - uPaws[i].xy) * vec2(uAspect, 1.);
            float width = max(.009, uPaws[i].w);
            paws += uPaws[i].z * falloff(delta.x / width) * falloff(delta.y / (width * .38));
          }
          paper -= vec3(.16, .14, .11) * (groundShadow * uFloor.w * .42 + min(1., paws) * .64);
          float layoutFade = smoothstep(0., .22, uv.y) * (1. - smoothstep(.83, 1., uv.y));
          paper=mix(paper,vec3(1.),smoothstep(208.,221.8,uEcho.x));
          gl_FragColor = vec4(clamp(paper, 0., 1.), uOpacity * layoutFade);
        }
      `
    }));
    mesh.frustumCulled = false;
    // Draw the white scenery beneath the original wall ribbons in both render passes.
    mesh.renderOrder = -2.2;
    mesh.layers.enable(backdropLayer);
    return mesh;
  }

  function smoothRunClip(THREE, clip) {
    const previous = new THREE.Quaternion();
    const current = new THREE.Quaternion();
    const following = new THREE.Quaternion();
    for (const track of clip.tracks) {
      const keys = track.times.length - 1;
      if (keys < 3) continue;
      const source = track.values.slice();
      if (track.ValueTypeName === 'quaternion') {
        const limbs = /(?:Front|Hind)_(?:Upper|Lower|Pastern)/.test(track.name);
        const blend = limbs ? .38 : .30;
        for (let step = 0; step < keys; step++) {
          previous.fromArray(source, ((step + keys - 1) % keys) * 4);
          following.fromArray(source, ((step + 1) % keys) * 4);
          current.fromArray(source, step * 4);
          current.slerp(previous.slerp(following, .5), blend).normalize().toArray(track.values, step * 4);
        }
        track.values.set(track.values.subarray(0, 4), keys * 4);
      } else if (track.name === 'Root.position') {
        let mean = 0;
        for (let step = 0; step < keys; step++) mean += source[step * 3 + 1] / keys;
        for (let step = 0; step < keys; step++) {
          const before = source[((step + keys - 1) % keys) * 3 + 1];
          const after = source[((step + 1) % keys) * 3 + 1];
          const filtered = source[step * 3 + 1] * .6 + (before + after) * .2;
          track.values[step * 3 + 1] = mean + (filtered - mean) * .58;
        }
        track.values[keys * 3 + 1] = track.values[1];
      }
    }
  }


  function railRunning(){
    return !document.hidden && window.__hueCurrentTrack && window.__hueCurrentTrack.num==='06';
  }
  function nextRailSlice(){
    // Yield to rendering between chunks even on platforms without idle events.
    return new Promise(done=>setTimeout(done,18));
  }
  async function calibrateStance(THREE, state, dog, clip) {
    const samples = 96;
    state.neckTrace=new Float32Array(samples*3*3);
    state.bones={};
    for(const name of ['Root','Hips','Spine','Chest']) state.bones[name]=dog.getObjectByName(name);
    const length=b=>Math.hypot(b.position.y,b.position.z);
    const angle=b=>Math.atan2(b.position.z,-b.position.y);
    state.legs=state.paws.map(paw=>{
      const ankle=paw.parent,lower=ankle.parent,upper=lower.parent;
      const chain=[upper];
      while(chain[0].parent!==state.bones.Root) chain.unshift(chain[0].parent);
      return {paw,ankle,lower,upper,chain,a:length(lower),b:length(ankle),c:length(paw),
        alpha:angle(lower),beta:angle(ankle),gamma:angle(paw)};
    });
    const body = state.body;
    const attrs = body.geometry.attributes;
    // r128 CPU getters expose raw UNORM16 weights. Match the normalized GPU skin.
    const weights = new THREE.Vector4().fromBufferAttribute(attrs.skinWeight,state.clasp);
    weights.divideScalar(weights.x+weights.y+weights.z+weights.w);
    const indices = new THREE.Vector4().fromBufferAttribute(attrs.skinIndex,state.clasp);
    const bind = new THREE.Vector3().fromBufferAttribute(attrs.position,state.clasp).applyMatrix4(body.bindMatrix);
    // Read the clasp from the actual pose while connected. Keep the sampled
    // trace for delayed link motion and deterministic post-break trajectories.
    state.liveClasp=()=>{
      state.anchor.set(0,0,0);
      for(let j=0;j<4;j++){
        const bone=indices.getComponent(j);
        state.foot.copy(bind).applyMatrix4(body.skeleton.boneInverses[bone])
          .applyMatrix4(body.skeleton.bones[bone].matrixWorld);
        state.anchor.addScaledVector(state.foot,weights.getComponent(j));
      }
    };
    let since=performance.now();
    for(let mode=0;mode<3;mode++) for(let step=0;step<samples;step++) {
      if(step%6===0 && railRunning() && performance.now()-since>=2.7){
        await nextRailSlice();since=performance.now();
      }
      state.mixer.setTime(clip.duration*step/samples);
      torso(state,step/samples,mode);
      dog.updateMatrixWorld(true);
      state.liveClasp();
      state.anchor.toArray(state.neckTrace,(mode*samples+step)*3);
    }
    state.groundLevel=0;
    state.runDuration=clip.duration;
    state.landings=state.legs.map(leg=>({z:leg.upper.position.x+leg.lower.position.x+leg.ankle.position.x+leg.paw.position.x}));
  }

  function neckAt(state,t,speed,axis) {
    const size=state.neckTrace.length/9;
    const phase=cycleAt(t,speed);
    const f=(phase-Math.floor(phase))*size;
    const i=Math.floor(f),j=(i+1)%size;
    const g=gaitAt(t),mode=g<1?0:1;
    const trace=state.neckTrace;
    const a=(mode*size+i)*3+axis,b=(mode*size+j)*3+axis;
    const v=trace[a]+(trace[b]-trace[a])*(f-i);
    const w=trace[a+size*3]+(trace[b+size*3]-trace[a+size*3])*(f-i);
    return v+(w-v)*(g-mode);
  }

  // World-space glass floor. Local XY in the plane maps to the dog's X and -Z.
  function makeGround(THREE, state) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      uniforms: {
        exitRing:{value:0},impacts:{value:state.impacts},song:state.song, prints: { value: state.prints }, opacity: state.opacity, light: state.soundLight,
        floorUV: state.scenery.material.uniforms.uFloor, reflection: { value: state.reflection.texture },
        size: state.lensSize, pixel: state.pixelStep
      },
      vertexShader: `
        varying vec2 point;
        varying vec4 clip;
        void main() {
          point = vec2(position.x + .6,-position.y);
          clip = projectionMatrix * modelViewMatrix * vec4(position,1.);
          gl_Position = clip;
        }
      `,
      fragmentShader: `
        varying vec2 point;
        varying vec4 clip;
        uniform vec4 prints[8], floorUV;
        uniform vec3 impacts[6]; uniform float exitRing;
        uniform float opacity, light, size, song;
        uniform vec2 pixel;
        uniform sampler2D reflection;
        float bell(float x) { return exp(-x*x); }
        void main() {
          vec2 uv = clip.xy / clip.w * .5 + .5;
          float width = clamp(pixel.y / size * 2.4,.010,.026);
          float shade = .085 * bell(point.y * 4.) * bell(point.x * 1.95);
          vec2 rippleSlope=vec2(0.);
          float crestSum=0.,interference=0.;
          float shine = 0.;
          vec3 tint = vec3(0.);
          for(int i=0;i<8;i++){
            vec4 hit = prints[i];
            if(hit.w <= 0.) continue;
            vec2 d = point - hit.xy;
            float r = length(d);
            r*=1.+.031*sin(5.*atan(d.y,d.x+.000001)+float(i/2))+.026*d.x;
            float age = hit.z;
            float wave = (.32 + .26 * hit.w + .11*smoothstep(118.,157.,song)) * age * (1.7 - .7 * age);
            if(r > wave + .10) continue;
            float fade = hit.w * (1. - smoothstep(.12,1.,age));
            float crest = (r - wave) / width;
            float grazing = d.x / max(.001,r);
            float arc = .30 + .70 * abs(grazing * .68 - .72 * d.y / max(.001,r));
            float weight = fade * arc;
            float echo = smoothstep(.60,.94,hit.w) * smoothstep(.17,.32,age);
            float ridge = bell(crest) + echo * .55 * bell(crest + 3.8);
            float crestEnergy=weight*ridge;
            interference+=crestSum*crestEnergy;
            crestSum+=crestEnergy;
            rippleSlope+=weight*d/max(.002,r)*crest*bell(crest*.78);
            float spot = bell(d.x/.074) * bell(d.y/.048) * bell(age/.15);
            spot+=.62*bell((r-.039)/.012)*bell(age/.16)*abs(grazing);
            shade += weight * (.57 * bell((crest - 1.65)*.69) + .21 * bell((crest + 1.8)*.54));
            float afterglow=smoothstep(190.,192.,song)*(1.-smoothstep(209.,215.,song))*fade*1.34;
            float printGlow=afterglow*bell(d.x/.094)*bell(d.y/.059);
            tint+=printGlow*vec3(bell((d.x+.042)*20.),bell(d.x*21.),bell((d.x-.042)*20.))*1.8;
            shine += printGlow*.74 + weight * ridge + spot * fade * 1.25;
            tint += weight * vec3(bell(crest-1.1),bell(crest),bell(crest+1.1)) * (.38 + .62 * abs(grazing))*(1.+.68*smoothstep(118.,157.,song)+.58*smoothstep(190.,191.,song));
          }
          shine+=min(.45,interference*1.62);
          tint+=vec3(.48,.64,.9)*min(.38,interference);
          float propAge=song<50.?song-21.92:(song<100.?song-59.06:song-183.33);
          if(propAge>0. && propAge<.52){
            vec2 origin=song<50.?vec2(-.309,.049):(song<100.?vec2(-.22,.12):vec2(.52,.16));
            float k=(length(point-origin-vec2(.58*propAge,0.))-.49*propAge)/width;
            float a=1.-smoothstep(.04,.52,propAge);
            shade+=.33*a*bell(k+1.2);
            shine+=.45*a*bell(k);
          }
          float impact=min(abs(song-22.68),min(abs(song-170.72),abs(song-183.29)));
          if(impact<.57 && ((song>=22.68&&song<24.)||(song>=170.72&&song<172.)||song>=183.29)){
            float k=(length(point-vec2(-.31+impact*.6,.05))-.68*impact)/width;
            tint+=vec3(bell(k-1.),bell(k),bell(k+1.))*(1.-smoothstep(.04,.57,impact));
          }
          if(song>188.72 && song<190.03){
            for(int i=0;i<6;i++){
              vec2 origin=impacts[i].xy;
              float a=impacts[i].z;
              if(a<0. || a>.68)continue;
              float k=(length(point-origin)-a*.54)/width;
              float weight=(1.-smoothstep(.05,.68,a))*.62;
              shine+=weight*bell(k);
              shade+=weight*.55*bell(k+1.9);
            }
          }
          float release = song-190.03;
          if(release>0. && release<1.65){
            float r = length(point-vec2(-.23,0.));
            float k = (r - 1.34*release/(.56+release))/width;
            float strength = (1.-smoothstep(.22,1.65,release)) * smoothstep(.0,.04,release);
            shade += .64*strength*bell((k-2.)*.52);
            shine += strength*(bell(k)+.36*bell(k+5.));
            tint += strength*vec3(bell(k-1.),bell(k),bell(k+1.));
          }
          float below=(floorUV.y-uv.y)/size;
          float reflectionWeight=0.;
          vec3 reflected=vec3(0.);
          if(below>0. && below<.56) {
            // Narrow, contact-sharp footprint widening in the rough floor.
            vec2 centre=vec2(uv.x,floorUV.y+size*below*1.57);
            vec2 unit=size*vec2(pixel.x/pixel.y,1.);
            centre+=unit*.057*rippleSlope;
            centre+=unit*vec2(.012*sin(point.x*24.+point.y*18.),.032)*(shine-.35*shade);
            vec2 radius=unit*(.004+.108*below);
            vec4 frost=.28*texture2D(reflection,centre);
            for(int i=0;i<6;i++){
              float a=float(i)*2.39996;
              frost+=.12*texture2D(reflection,centre+radius*vec2(cos(a),sin(a))*(.62+.16*float(i)));
            }
            reflected=mix(vec3(.38,.48,.62),frost.rgb/max(.01,frost.a),.46);
            reflectionWeight=frost.a*.29*(1.-smoothstep(.012,.49,below))*smoothstep(0.,.014,below);
          }
          float edge = (1.-smoothstep(2.28,2.68,abs(point.y))) * (1.-smoothstep(1.44,1.79,abs(point.x-.6)));
          float alpha = min(.88,shade + shine + .32*length(tint));
          vec3 col = mix(vec3(.23,.32,.45),vec3(1.),min(1.,shine*1.65));
          col += tint * .94;
          float quiet=smoothstep(211.,217.,song);
          alpha*=light;
          float wet=reflectionWeight*(1.-alpha)*max(light,.69*quiet);
          col=(col*alpha+reflected*wet)/max(.001,alpha+wet);
          float coverage=(alpha+wet)*edge*opacity;
          if(song>218.1){
            float age=song-218.1;
            float arc=(length(point-vec2(-.13,.04))-.105-.24*age)/width;
            float echo=exitRing*smoothstep(0.,.43,age)*(1.-smoothstep(1.01,3.61,age));
            float last=echo*(.37*bell(arc)+.14*bell((arc-2.2)*.67))*edge;
            col=mix(col,vec3(.36,.55,.76)+.19*vec3(bell(arc-1.),bell(arc),bell(arc+1.)),last/max(.001,last+coverage));
            coverage+=last;
          }
          gl_FragColor=vec4(col,min(1.,coverage));
        }
      `
    }));
    ground.name = 'hue-dog-ground';
    ground.rotation.x = -Math.PI / 2;
    ground.renderOrder = -1.5;
    // The floor samples the current reflection after the refracted backdrop pass.
    return ground;
  }

  function updateGround(state, seconds, speed, reduced) {
    let contact=-1,weight=0;
    for(let i=0;i<4;i++) {
      const paw=state.landings[i];
      const cycle=Math.floor(legCycle(i,seconds,speed));
      for(let n=0;n<2;n++) {
        // Invert the same continuous paw clock used by the IK solver.
        const print=state.prints[i*2+n];
        print.w=0;
        if(cycle-n < legCycle(i,0,speed)) continue;
        let lo=Math.max(0,seconds-1.3), hi=seconds;
        for(let k=0;k<14;k++) {
          const mid=(lo+hi)*.5;
          if(legCycle(i,mid,speed)<cycle-n) lo=mid;
          else hi=mid;
        }
        const at=hi;
        const age = seconds - at;
        if (age > .94 || jump(at)>.025 || (i===0 && (Math.abs(at-48.92)<.42||Math.abs(at-161.07)<.42))) continue;
        const kick = heroDogLastHit(HUE_HERO_DOG_EVENTS.low,at + .045);
        const strength = kick ? (kick % 10) / 9 * Math.exp(-Math.abs(heroDogHitAge(kick,at)) * 8) : 0;
        const power = (.34 + .66 * strength) * (reduced ? .45 : 1);
        const duration = Math.min(.94,.68 + .55 * power);
        if (age >= duration) continue;
        const g=gaitAt(at);
        const elapsed=cycleAt(seconds,speed)-cycleAt(at,speed);
        const travel=(.22+.036*g+freeStride(at,reduced))*(Math.min(1,elapsed/stance(g)) +
          Math.max(0,elapsed-stance(g))*2.45);
        print.set(-reach(i,g)+travel,paw.z,age / duration,power);
        if(at>contact){contact=at;weight=power;}
      }
    }
    if(window.__hueResponse)window.__hueResponse.cue(7,seconds,contact,weight,seconds-176.97);
  }

  // Each bevelled tile stays in the same instance slot through fitting and release.
  function makeCollar(T,s,parent){
    const collar=s.collar=new T.Group();
    collar.name='hue-crystal-collar';
    parent.add(collar);
    const radius=.086, count=9, step=Math.PI/count;
    const profile=[[.006,-.014],[.006,.014],[.003,.019],[-.004,.019],
      [-.006,.015],[-.006,-.015],[-.004,-.019],[.003,-.019]];
    const vertices=[];
    function vertex(i,j){
      const [dr,y]=profile[j%8],a=(i-.5)*(step-.004);
      return [(radius+dr)*Math.cos(a)-radius,y,(radius+dr)*Math.sin(a)];
    }
    for(let j=0;j<8;j++){
      const a=vertex(0,j),b=vertex(1,j),c=vertex(1,j+1),d=vertex(0,j+1);
      vertices.push(...a,...d,...b,...b,...d,...c);
      if(j>0 && j<7)vertices.push(...vertex(0,0),...d,...a,...vertex(1,0),...b,...c);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const fit={value:0},mat=new T.ShaderMaterial({
      uniforms:{song:s.song,beat:s.edgeBeat,opacity:s.opacity,fit,wall:{value:s.background.texture}},
      transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`
        varying vec3 N,P;
        varying vec4 screen;
        void main(){
          P=position;
          vec4 q=vec4(position,1.);
          vec3 n=normal;
          #ifdef USE_INSTANCING
            q=instanceMatrix*q;
            n=mat3(instanceMatrix)*n;
          #endif
          N=normalMatrix*n;
          screen=projectionMatrix*modelViewMatrix*q;
          gl_Position=screen;
        }`,
      fragmentShader:`
        varying vec3 N,P;
        varying vec4 screen;
        uniform sampler2D wall;
        uniform float song,opacity,fit;
        uniform vec2 beat;
        void main(){
          vec3 n=normalize(N);
          vec2 uv=.5+.5*screen.xy/screen.w;
          vec3 bg=texture2D(wall,clamp(uv-.031*n.xy,.001,.999)).rgb;
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float l=dot(r,vec3(-.45,.81,.33))+.092*sin(song*2.);
          float key=exp(-99.*(l-.56)*(l-.56));
          float bevel=smoothstep(.013,.018,abs(P.y));
          float edge=1.-smoothstep(.0003,.002,abs(abs(P.z)-.014));
          float facet=exp(-abs(P.z+.42*P.y-.005*sin(song*3.4))*390.);
          vec3 f=vec3(l)-vec3(-.51,-.42,-.33);
          float lock=exp(-abs(song-30.43)*15.);
          float stress=smoothstep(60.,168.,song)*.26+.55*smoothstep(186.6,190.,song);
          float cut=abs(P.y+.004*sin(P.z*274.)+.002*sin(P.z*682.));
          vec3 c=mix(bg*vec3(.68,.87,.99),vec3(.09,.22,.36),.41+.29*r.x);
          c+=vec3(.23,.29,.34)*(facet+.52*edge)+vec3(.23,.14,.049)*bevel*key;
          c+=vec3(.91,.97,1.)*(.38*bevel+.61*key+.26*lock+stress*(1.-smoothstep(.0003,.0016,cut)));
          c+=exp(-146.*f*f)*(.29+.36*beat.x);
          gl_FragColor=vec4(c,opacity*fit*(.86+.13*bevel));
        }`
    });
    const halves=[-1,1].map(side=>{
      const m=new T.InstancedMesh(geo,mat,count);
      m.name=side<0?'collar-far':'collar-near';
      m.frustumCulled=false;
      m.renderOrder=side<0?-1.38:-1.14;
      m.layers.enable(reflectionLayer);
      collar.add(m);
      return m;
    });
    const bail=new T.Mesh(new T.TorusGeometry(.019,.0055,8,24),mat);
    bail.name='collar-bail';bail.renderOrder=-1.12;
    collar.add(bail);
    const obj=new T.Object3D();
    const throat=new T.Vector3(),rear=new T.Vector3();
    let index=0,best=Infinity;
    const attrs=s.body.geometry.attributes;
    for(let i=0;i<attrs.position.count;i++){
      throat.fromBufferAttribute(attrs.position,i);
      const d=Math.hypot(throat.x,throat.y-.552,throat.z-.346);
      if(d<best){index=i;best=d;}
    }
    const bind=throat.fromBufferAttribute(attrs.position,index).applyMatrix4(s.body.bindMatrix).clone();
    const ids=new T.Vector4().fromBufferAttribute(attrs.skinIndex,index);
    const w=new T.Vector4().fromBufferAttribute(attrs.skinWeight,index);
    w.divideScalar(w.x+w.y+w.z+w.w);
    s.poseCollar=(t,scale,reduced)=>{
      const age=Math.max(0,t-190.03);
      collar.visible=age<1.32;
      if(!collar.visible)return;
      const damp=reduced ? .29:1;
      // The leash carries the open collar. Its final tug travels through the links.
      const approach=Math.pow(1-ramp(t,29.19,30.22),1.32);
      const open=1-ramp(t,29.73,30.43);
      const tug=bell((t-30.64)/.105)-.43*bell((t-30.86)/.14);
      fit.value=ramp(t,29.19,29.48)*(1-ramp(age,.91,1.32));
      if(age<.12){
        s.liveClasp();rear.copy(s.root.worldToLocal(s.anchor)).divideScalar(scale);
        throat.set(0,0,0);
        for(let j=0;j<4;j++){
          const b=ids.getComponent(j);
          s.foot.copy(bind).applyMatrix4(s.body.skeleton.boneInverses[b]).applyMatrix4(s.body.skeleton.bones[b].matrixWorld);
          throat.addScaledVector(s.foot,w.getComponent(j));
        }
        s.root.worldToLocal(throat).divideScalar(scale);
      }
      if(age>0){
        const speed=reduced ? .55:1;
        const freeze=ramp(age,0,.12);
        s.foot.set(-neckAt(s,190.03,speed,2),neckAt(s,190.03,speed,1),neckAt(s,190.03,speed,0));
        rear.lerp(s.foot,freeze);s.foot.x-=.157;s.foot.y-=.061;throat.lerp(s.foot,freeze);
      }
      const angle=Math.atan2(rear.y-throat.y,rear.x-throat.x);
      const r=Math.max(.078,Math.min(.105,throat.distanceTo(rear)*.5+.007));
      collar.position.lerpVectors(rear,throat,.5);
      collar.position.x+=damp*(approach*.306+age*.83+.006*tug);
      collar.position.y+=damp*(approach*.116+.031*Math.sin(approach*Math.PI)+.004*tug);
      const tilt=angle+damp*(approach*.24+.044*Math.sin(approach*5)+.035*tug);
      const pitch=(.095+.86*(1-ramp(t,29.67,30.37)))*(1-ramp(age,0,.11));
      collar.rotation.set(pitch,0,tilt,'ZXY');
      collar.scale.x=r/radius;
      for(let k=0;k<2;k++){
        const side=k*2-1, swing=side*open*.79;
        for(let i=0;i<count;i++){
          const a=side*(i+.5)*step;
          const center=a-swing,seed=(k*count+i)*2.4;
          const dt=Math.max(0,age-.004*i)*damp;
          const x=radius*(1-Math.cos(swing)+Math.cos(center));
          const z=radius*(Math.sin(swing)+Math.sin(center));
          obj.position.set(x,0,z);
          if(dt>0){
            // Gravity and bounce are vertical in stage space even when the neck tilts.
            const cs=Math.cos(tilt),sn=Math.sin(tilt);
            const h=collar.position.y+x*collar.scale.x*sn-.018;
            const vy=.34+.48*Math.sin(seed);
            const land=(vy+Math.sqrt(vy*vy+8.4*h))/4.2;
            const air=Math.min(dt,land),bounce=Math.max(0,dt-land);
            const dy=air*(vy-2.1*air)+Math.max(0,bounce*(.34-2.1*bounce));
            const dx=(air+.08*(1-Math.exp(-8*bounce)))*.51*Math.cos(seed);
            obj.position.set(x+(cs*dx+sn*dy)/collar.scale.x,cs*dy-sn*dx,z+air*.38*Math.sin(seed+.83));
          }
          obj.rotation.set(dt*(5+3*Math.cos(seed)),-center+dt*(4+i),dt*side*5);
          const settle=.5+.5*Math.sin(seed*4.13);
          obj.scale.setScalar(1-ramp(age,.64+.28*settle,1.03+.28*settle));
          obj.updateMatrix();halves[k].setMatrixAt(i,obj.matrix);
        }
        halves[k].instanceMatrix.needsUpdate=true;
      }
      const elapsed=age*damp;
      const fall=Math.max(elapsed*(.34-2.1*elapsed),.023-collar.position.y-.102*collar.scale.x*Math.sin(tilt));
      bail.position.set(.102+fall*Math.sin(tilt)/collar.scale.x,.002+fall*Math.cos(tilt),.011);
      bail.scale.setScalar(1-ramp(age,.63,1.23));
      bail.rotation.y=.34*Math.sin(t*5)*damp+age*7;
      bail.rotation.x=age*8;
      if(t<176.97){
        s.anchor.copy(bail.position).multiply(collar.scale).applyQuaternion(collar.quaternion).add(collar.position);
      }
    };
  }

  function makeTether(THREE,state) {
    const group = state.tether = new THREE.Group();
    group.userData.rackSubject=true;state.root.add(group);
    const pos = state.body.geometry.attributes.position;
    const point = state.anchor = new THREE.Vector3();
    let best = Infinity;
    for (let i=0;i<pos.count;i++) {
      point.fromBufferAttribute(pos,i);
      const distance = Math.hypot(point.x,point.y-.61,point.z-.175);
      if (distance < best) { best = distance; state.clasp = i; }
    }
    makeCollar(THREE,state,group);
    // Stretch the ring centreline into an oval while keeping a round glass tube.
    const geometry = new THREE.TorusGeometry(.026,.0086,8,24);
    const vertices = geometry.attributes.position;
    for (let i=0;i<vertices.count;i++) {
      const angle=geometry.attributes.uv.getX(i)*Math.PI*2;
      vertices.setX(i,vertices.getX(i)+.026*Math.cos(angle));
    }
    geometry.computeVertexNormals();
    geometry.setAttribute('linkNumber',new THREE.InstancedBufferAttribute(Float32Array.from({length:44},(_,i)=>i),1));
    const cord = state.cord = new THREE.InstancedMesh(geometry,new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, toneMapped:false,
      uniforms:{song:state.song,opacity:state.opacity,beat:state.edgeBeat,wall:{value:state.background.texture}},
      vertexShader:`
        varying vec3 face;
        varying vec4 clip;
        varying float along; varying vec3 ringCoord; attribute float linkNumber;
        void main(){
          face=normalMatrix*mat3(instanceMatrix)*normal;
          ringCoord=vec3(uv,linkNumber); along=instanceMatrix[3].x;
          clip=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
          gl_Position=clip;
        }`,
      fragmentShader:`
        varying vec3 face;
        varying vec4 clip;
        varying float along; varying vec3 ringCoord;
        uniform float song,opacity;
        uniform vec2 beat;
        uniform sampler2D wall;
        void main(){
          vec3 n=normalize(face);
          vec2 uv=clip.xy/clip.w*.5+.5;
          vec2 shift=n.xy*.018;
          vec3 behind=vec3(texture2D(wall,uv-shift*.78).r,texture2D(wall,uv-shift).g,texture2D(wall,uv-shift*1.22).b);
          float rim=1.-smoothstep(.08,.78,abs(n.z));
          float strip=dot(reflect(vec3(0.,0.,-1.),n),vec3(-.48,.83,.28));
          float sparkle=pow(max(0.,strip),14.);
          vec3 offsets=vec3(strip)-vec3(-.46,-.30,-.14);
          vec3 fire=exp(-52.*offsets*offsets);
          float snap=exp(-abs(song-176.97)*21.)*exp(-abs(along-.15)*8.);
          vec3 col=mix(behind*vec3(.58,.73,.88),vec3(.10,.22,.39),.82*rim);
          col+=fire*(.32+.24*beat.x)+vec3(.89,.97,1.)*(sparkle+.82*snap);
          float stress=smoothstep(60.25,63.72,song)*.42+smoothstep(118.24,156.1,song)*.58;
          float band=ringCoord.x+.022*sin(ringCoord.y*12.56)+.01*sin(ringCoord.y*31.4);
          float split=1.-smoothstep(.006,.034,min(abs(band-.23),abs(band-.71)));
          float fissure=(1.-step(.5,abs(ringCoord.z-4.)))*stress*(.15+split*(.83+smoothstep(174.,176.97,song)));
          float tension=smoothstep(175.78,176.64,song)*(1.-smoothstep(176.97,177.22,song));
          col+=split*fire*.3*stress+vec3(.84,.94,1.)*tension*(split+.51)*exp(-abs(along-.15)*14.);
          float sweep=exp(-abs(along+.17-1.72*fract(song*.79)) * 12.);
          float wave=abs(abs(ringCoord.z-4.)-max(0.,song-176.97)*46.);
          col+=vec3(.83,.95,1.)*exp(-wave*1.43)*smoothstep(176.93,176.99,song);
          float focus=exp(-abs(along-.15-(176.97-song)*2.)*16.)*smoothstep(176.32,176.68,song);
          col+=vec3(.84,.96,1.)*(fissure*(.32+beat.x)+sweep*beat.x+.82*focus);
          float fade=smoothstep(29.19,29.48,song)*(1.-smoothstep(177.54,177.98,song));
          gl_FragColor=vec4(col,opacity*fade*(.83+.16*rim));
        }`
    }),44);
    cord.name='hue-crystal-chain';
    cord.renderOrder=-1.35;
    cord.frustumCulled=false;
    group.add(cord);
    state.snapPoint=new THREE.Vector3();
    const gem = new THREE.OctahedronGeometry(1);
    const chips = state.chips = new THREE.InstancedMesh(gem,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{opacity:state.opacity,fade:{value:0}},
      vertexShader:`
        varying vec3 face;
        void main(){
          face=normalMatrix*mat3(instanceMatrix)*normal;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 face;
        uniform float opacity,fade;
        void main(){
          vec3 n=normalize(face);
          float f=dot(n,normalize(vec3(-.6,.7,.35)));
          vec3 col=mix(vec3(.19,.32,.48),vec3(.94,.99,1.),abs(f));
          vec3 d=vec3(f)-vec3(.52,.64,.76);
          gl_FragColor=vec4(col+exp(-65.*d*d)*.52,opacity*fade*(.56+.39*abs(f)));
        }`
    }),36);
    state.dummy = new THREE.Object3D();
    state.linkPose = new THREE.Object3D();
    chips.frustumCulled=false;
    chips.renderOrder=-1.06;
    group.add(chips);
  }

  // Sample the measured neck motion with a propagation delay. Absolute song time
  // reconstructs the same tension and recoil after a seek, even at low frame rates.
  function neckY(state,time,speed) {
    return neckAt(state,time,speed,1)+jump(time);
  }

  function updateChain(state,t,reduced) {
    const cord=state.cord, obj=state.linkPose, a=state.anchor;
    const speed=reduced ? .55 : 1;
    const age=Math.max(0,t-176.97);
    const clock=Math.min(t,176.97);
    const damp=reduced ? .26 : 1;
    const pull=Math.max(0,Math.min(1,(clock-159.15)/17.82));
    const strain=.66*ramp(clock,60.25,85.44)*(1-ramp(clock,95,101.25))
      +.81*ramp(clock,118.24,156.1)*(1-ramp(clock,157.14,164));
    const taut=Math.max(strain,pull*pull*(3-2*pull),bell((t-147.46)/.35));
    const gap=.084;
    let x=a.x-.009, y=a.y, z=a.z-.006;
    const fall=Math.max(0,age-.07);
    const recoil=1-Math.exp(-age*9);
    const neck=neckY(state,clock,speed);
    // Accumulate the intact pivots separately so the shard origin stays fixed
    // even if playback jumps straight into the middle of the break.
    state.snapPoint.set(x,y,z);
    // Consecutive links share a pivot, so the chain bends without stretching.
    for(let i=0;i<cord.count;i++) {
      const length=i*gap;
      const delay=length*(.34-.19*taut);
      const time=clock-delay;
      const lag=neckY(state,time,speed);
      const velocity=(lag-neckY(state,time-.065,speed))/.065;
      const rebound=(neckY(state,time-.13,speed)-lag)*Math.exp(-length*.42);
      const kick=heroDogLastHit(HUE_HERO_DOG_EVENTS.low,time);
      const impulse=heroDogHitEnvelope(kick,heroDogHitAge(kick,time),.06,.36);
      const slack=(1-taut)*Math.exp(-length*.6);
      let angle=.215+slack*(.32*Math.tanh((length-.55)*2.6)
        +damp*(2.6*rebound-.22*velocity+.115*impulse));
      const phaseLag=time-.017*Math.sin(i*1.81);
      angle+=damp*((lag-neck)*.42+slack*(.077*Math.sin(phaseLag*8.-length*2.8)+.046*Math.sin(phaseLag*4.6-length*6.)));
      const travel=clock-.22*length;
      const load=bell((travel-30.63)/.116)-.56*bell((travel-30.88)/.153);
      angle+=damp*(.31*load-.16*bell((travel-30.29)/.28)+.27*(1-ramp(clock,29.39,30.12)));
      // Support the loose links above the moving back as the clasp settles.
      const clearance=.074-.042*Math.tanh((length-.44)*5);
      const support=(1-ramp(clock,30.75,31.2))*ramp(clock,29.68,30.22);
      angle+=support*Math.max(0,clearance-angle);
      if(i<=4) {
        const step=gap*(i===4 ? .5 : 1);
        state.snapPoint.x+=step*Math.cos(angle);
        state.snapPoint.y+=step*Math.sin(angle);
      }
      if(age>0 && i===4) {
        // One link shatters. Rebuild the far half from the cut, not the loose tip.
        obj.scale.setScalar(0);
        obj.updateMatrix();
        cord.setMatrixAt(i,obj.matrix);
        obj.scale.setScalar(1);
        x=state.snapPoint.x+.041+age*(1.28+age*2.1);
        y=state.snapPoint.y+.009+recoil*.08-Math.sin(age*14)*Math.exp(-age*4)*.076*damp;
        continue;
      }
      if(age>0 && i<4) {
        angle+=damp*(.95*recoil*(1.-i*.13)+.36*Math.sin(age*18-i*.3)*recoil*Math.exp(-age*3.)-fall*1.7);
      } else if(age>0) {
        const wave=Math.max(0,age-(i-5)*.022);
        angle+=damp*.56*Math.sin(wave*21)*Math.exp(-wave*5);
      }
      const dx=gap*Math.cos(angle), dy=gap*Math.sin(angle);
      const loose=age>0 && i<4;
      obj.position.set(x+dx*.5+(loose ? fall*1.49 : 0),
        y+dy*.5+(loose ? fall*(.98-1.54*fall)*damp : 0),z);
      obj.rotation.set(.56+(i%2)*Math.PI*.5+damp*((.07+.24*slack)*Math.sin(phaseLag*5.3-i*.17)+velocity*.13+age*3+.14*slack*Math.sin(i*2.8+phaseLag*4.)),0,angle,'ZYX');
      obj.updateMatrix();
      cord.setMatrixAt(i,obj.matrix);
      x+=dx;
      y+=dy;
    }
    cord.instanceMatrix.needsUpdate=true;
  }

  function updateTether(state,t,scale,reduced) {
    state.song.value = t;
    const group=state.tether, cord=state.cord, chips=state.chips;
    group.visible=t>=29.19 && t<193.4;
    if(!group.visible) return;
    group.scale.setScalar(scale);
    const a=state.anchor;
    const sampleTime = t>=190.03 ? 190.03 : Math.min(t,176.97);
    const speed=reduced ? .55 : 1;
    state.poseCollar(t,scale,reduced);
    if(t>=176.97)a.set(.018-neckAt(state,sampleTime,speed,2),neckAt(state,sampleTime,speed,1)+jump(sampleTime)+.009,neckAt(state,sampleTime,speed,0)+.011);
    const damp=reduced ? .28 : 1;
    cord.visible=t>=29.19 && t<177.98;
    if(cord.visible) updateChain(state,t,reduced);
    const final=t>=190.03, age=t-(final?190.03:176.97);
    chips.visible=age>=0 && age<(final?3.3:1.35);
    if(!chips.visible) return;
    chips.count=final?17:26;
    const origin=final ? a : state.snapPoint;
    chips.material.uniforms.fade.value=Math.min(1,Math.max(0,((final?3.3:1.35)-age)*1.8));
    const obj=state.dummy;
    for(let i=0;i<chips.count;i++) {
      const angle=i*2.39996, k=(i*17%37)/37, dt=age*damp*(.4+.6*ramp(age,.06,.63));
      const size=final ? .003+.008*k : .009+.019*k;
      const vy=(final ? .28 : .43)+.78*Math.sin(angle);
      const start=origin.y-(final ? .025 : 0);
      const h=start+vy*dt-1.35*dt*dt;
      const impact=(vy+Math.sqrt(vy*vy+5.4*start))/2.7;
      const bounce=Math.max(0,dt-impact);
      obj.position.set(origin.x + (final ? -.075+.075*Math.cos(angle):.024*Math.cos(angle)) + dt*(final ? .39+k*.92 : -.47+k*1.98),
        Math.max(.012,h)+Math.max(0,.43*bounce-1.35*bounce*bounce),
        origin.z+.039*Math.sin(angle)+dt*.21*Math.cos(angle));
      obj.rotation.set(angle+dt*5.,i+dt*(2.+k*7.),dt*4.+i);
      obj.scale.set(size*.51,size*1.5,size*.76);
      obj.updateMatrix();
      chips.setMatrixAt(i,obj.matrix);
    }
    chips.instanceMatrix.needsUpdate=true;
  }

  // A tiny late-90s workstation. Bake the casing, keys and convex CRT into one draw.
  function roadsideCRT(T,body,fade,flash,clock){
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=192;
    const ctx=canvas.getContext('2d');
    ctx.strokeStyle='#fff';ctx.lineWidth=14;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.translate(128,96);ctx.transform(1,-.16,0,1,-128,-96);
    ctx.beginPath();
    ctx.moveTo(18,44);ctx.lineTo(40,102);ctx.lineTo(52,47);
    ctx.moveTo(40,102);ctx.lineTo(37,144);
    ctx.moveTo(69,48);ctx.bezierCurveTo(57,179,102,173,99,47);
    ctx.moveTo(146,56);ctx.bezierCurveTo(109,13,99,178,146,133);
    ctx.moveTo(167,46);ctx.lineTo(163,144);
    ctx.moveTo(196,50);ctx.lineTo(166,100);ctx.lineTo(198,145);
    ctx.moveTo(224,48);ctx.lineTo(219,113);ctx.moveTo(219,140);ctx.lineTo(219,142);
    ctx.stroke();
    const letters=new T.CanvasTexture(canvas);
    const xyz=[],rgb=[],uv=[];
    function bake(g,x,y,z,color,tilt=0,screen=false){
      g.rotateX(tilt);g.translate(x,y,z);
      const p=g.attributes.position,tex=g.attributes.uv;
      for(let i=0;i<(g.index?g.index.count:p.count);i++){
        const k=g.index?g.index.getX(i):i;
        xyz.push(p.getX(k),p.getY(k),p.getZ(k));
        rgb.push(...color);
        uv.push(screen?tex.getX(k):-1,screen?tex.getY(k):-1);
      }
      g.dispose();
    }
    const shell=[.92,.91,.78],trim=[.41,.48,.43],dark=[.14,.22,.22];
    function box(w,h,d,x,y,z,c,tilt=0){
      bake(new T.BoxGeometry(w,h,d),x,y,z,c,tilt);
    }
    function casing(w,h,d,y,z,r,c){
      const a=w/2,b=h/2,p=new T.Shape();
      p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);
      p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);
      p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);
      p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);
      bake(new T.ExtrudeGeometry(p,{depth:d,curveSegments:5,bevelSegments:3,
        bevelThickness:.005,bevelSize:.005}),0,y,z-d,c);
    }
    casing(.312,.044,.278,.027,.135,.006,shell);
    box(.112,.011,.004,-.008,.03,.141,dark);
    box(.09,.003,.005,-.008,.031,.143,shell);
    bake(new T.SphereGeometry(.009,10,8),.122,.027,.141,[1,.37,.06]);
    bake(new T.CylinderGeometry(.101,.114,.028,32),0,.065,0,trim);
    casing(.249,.193,.173,.206,.004,.032,[.76,.80,.72]);
    casing(.309,.243,.117,.207,.119,.026,shell);
    casing(.27,.204,.007,.207,.126,.022,dark);
    const glass=new T.PlaneGeometry(.266,.201,24,18),v=glass.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i)/.133,y=v.getY(i)/.1005;
      v.setXYZ(i,.133*x*(1-.054*y*y),.1005*y*(1-.07*x*x),.017*(1-x*x)*(1-y*y));
    }
    bake(glass,0,.207,.128,trim,0,true);
    box(.322,.019,.126,0,.022,.222,shell,.145);
    box(.304,.004,.105,0,.033,.222,dark,.145);
    for(let j=0;j<4;j++)for(let k=0;k<12;k++){
      if(j===3 && k>=3 && k<9)continue;
      box(.022,.006,.021,(k-5.5)*.025,.043-j*.0036,.185+j*.025,[.77,.80,.68],.145);
    }
    box(.147,.006,.021,0,.032,.26,shell,.145);
    const geo=new T.BufferGeometry();
    for(const [name,data,n] of [['position',xyz,3],['paint',rgb,3],['uv',uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
    geo.computeVertexNormals();
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{fade,flash,clock,letters:{value:letters}},
      vertexShader:`
        attribute vec3 paint;
        varying vec3 col,n;
        varying vec2 st;
        void main(){
          col=paint;n=normalMatrix*normal;st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float fade,flash,clock;
        uniform sampler2D letters;
        varying vec3 col,n;
        varying vec2 st;
        void main(){
          vec3 N=normalize(n);
          float lit=max(0.,dot(N,normalize(vec3(-.55,.85,.64))));
          vec3 color=col*(.65+.49*lit)+.11*pow(1.-abs(N.z),3.);
          if(st.x>=0.){
            vec2 p=st*2.-1.;
            float on=smoothstep(93.98,94.14,clock)*(1.-smoothstep(97.03,97.36,clock));
            float ink=texture2D(letters,st).a;
            color=mix(vec3(.045,.25,.25),vec3(.08,.72,.62),(.56+.44*on)*(1.-.29*dot(p,p)));
            color+=.12*smoothstep(.46,.86,st.y)+.016*sin(126.*st.y);
            color=mix(color,vec3(1.,.98,.54),on*ink)+.08*flash;
          }
          gl_FragColor=vec4(color,fade);
        }`
    });
    const m=new T.Mesh(geo,mat);
    m.renderOrder=-1.42;m.layers.enable(reflectionLayer);m.layers.enable(backdropLayer);
    body.add(m);
  }

  // Cue time is the gesture, not the first frame. All prop coordinates use the
  // dog's running plane; absolute time also reconstructs a mid-shot seek.
  const cues = [
    ['bone',21.92,2,2.55],
    ['whistle',40.90,2.4,1.9], ['mask',44.12,1.8,2.45],
    ['shake',48.92,1.9,1.85], ['spray',53.21,.22,1.55], ['can',58.84,2.3,2.35],
    ['computer',95.25,2.25,3.1],
    ['reach',103.85,2.65,1.72], ['sign',106.51,1.45,2.98],
    ['bowl',110.43,1.75,2.46], ['cup',114.92,1.8,2.66],
    ['shake',161.07,1.95,1.8], ['spray',165.58,.22,1.8], ['hurdle',170.05,1.82,1.95],
    ['crown',145,9,7.3], ['crown',182.50,1.65,2.24], ['house',188.64,2.81,1.39]
  ];
  function bell(x) { return Math.exp(-x*x); }
  function jump(t) {
    return .135*bell((t-22.29)/.37)+.28*bell((t-170.25)/.39)+.114*bell((t-177.61)/.36)+.285*bell((t-182.86)/.46);
  }
  function freeStride(t,reduced) {
    return (reduced ? .008:.033)*ramp(t,190.03,193.6)*(1-ramp(t,207,216));
  }
  function gesture(state,t,reduced,phase) {
    const angle=phase*Math.PI*2, freed=ramp(t,176.97,180),damp=reduced ? .25:1;
    const listen=bell((t-41.18)/.46);
    const bark=bell((t-186.66)/.19)+bell((t-188.23)/.27);
    // A landing compresses the chest before the ears and tail settle.
    const contact=(i,lag)=>{
      const p=phase-offsetAt(i,gaitAt(t))-lag;
      return bell((p-Math.round(p))/.112);
    };
    const load=damp*(1-Math.min(1,jump(t)*9));
    const sink=(contact(0,.075)+contact(1,.075))*load;
    state.bones.Root.position.y-=.0036*sink;
    state.bones.Chest.rotation.x+=.021*sink+.014*Math.sin(t*4.1+Math.sin(t*.71))*damp;
    for(let i=0;i<2;i++){
      state.ears[i].rotation.x+=load*(.137*contact(i,.145)-.077*contact(i,.264));
    }
    for(let i=0;i<5;i++)state.tail[i].rotation.x+=load*(.017+.004*i)*Math.sin(angle*2-i*.87-1.43);
    state.jaw.rotation.x+=.38*bark*damp;
    const braced=ramp(t,172.5,176.67)*(1-ramp(t,176.97,177.35));
    const loose=ramp(t,190.03,191.48)*(1-ramp(t,211,219));
    const pull=bell((t-30.64)/.14)-.48*bell((t-30.94)/.18);
    const accept=bell((t-48.85)/.49), resist=bell((t-160.77)/.35);
    const uneasy=bell((t-30.21)/.56);
    state.face.rotation.x+=damp*(.105*pull+.065*uneasy-.13*accept-.105*resist+.143*braced-.19*loose);
    state.face.rotation.z+=damp*(.078*accept-.132*resist);
    state.bones.Chest.rotation.x+=damp*(.053*pull+.045*braced-.023*loose);
    state.bones.Root.position.z+=damp*(.022*braced-.018*pull);
    for(let i=0;i<2;i++){
      state.ears[i].rotation.x+=damp*((.33-i*.06)*uneasy+.16*pull+.32*braced-.11*loose);
    }
    for(let i=0;i<5;i++){
      state.tail[i].rotation.x+=damp*(.042*braced-.062*loose)*(1-i*.14);
      state.tail[i].rotation.y+=damp*.053*loose*Math.sin(t*6.8-i*.52);
    }
    const sniff=bell((t-21.41)/.42),flinch=bell((t-30.43)/.21);
    const retreat=bell((t-161.34)/.22);
    state.face.rotation.x+=damp*(.13*sniff+.17*flinch-.12*retreat-.16*bell((t-103.54)/.35));
    state.ears[0].rotation.x-=damp*(.22*sniff+.18*freed);
    state.ears[1].rotation.x-=damp*(.16*sniff+.14*freed);
    state.bones.Chest.rotation.x+=damp*(.058*flinch-.05*bark+.091*bell((t-177.08)/.31));
    state.bones.Spine.rotation.y+=damp*.077*(Math.sin((t-53.29)*19)*bell((t-53.29)/.41)+Math.sin((t-165.66)*19)*bell((t-165.66)/.4));
    state.face.rotation.x-=(.12*listen+.24*bark)*damp;
    for(let j=0;j<5;j++){
      state.tail[j].rotation.y+=damp*(.034+.049*freed+.098*bell((t-25.42)/1.47))*Math.sin(angle-j*.52);
      state.tail[j].rotation.x+=damp*(.04*Math.sin(angle-j*.43-.68)-.036*freed);
    }
    for(let j=0;j<2;j++)state.ears[j].rotation.x+=damp*(.12*Math.sin(angle*2-1.33-j*.35)-.38*listen);
    const nod=bell((t-21.6)/.48)+.76*bell((t-58.56)/.38)+bell((t-110.13)/.42)+.66*bell((t-103.88)/.36);
    const shake=(at)=>Math.sin((t-at)*19)*bell((t-at)/.38);
    const twist=(shake(53.21)+1.24*shake(165.58))*(reduced ? .24 : 1);
    // Mixer has already sampled the original head and ear tracks.
    state.face.rotation.x+=.28*nod-.09*bell((t-103.35)/.4);
    const watch=bell((t-70.7)/1.97),reach=bell((t-145.46)/2.38),tug=bell((t-147.57)/.23);
    const scent=bell((t-15.62)/.77),wind=bell((t-85.5)/3.4),quiet=bell((t-125)/8);
    state.face.rotation.x+=damp*(.23*scent+.086*quiet-.15*bell((t-72.86)/.8)-.104*bell((t-177.41)/.49));
    state.face.rotation.z+=damp*(.105*scent-.127*bell((t-16.98)/.51));
    state.bones.Chest.rotation.x+=damp*(.046*quiet-.054*wind);
    for(let j=0;j<2;j++)state.ears[j].rotation.x+=damp*(wind*(.29+.055*Math.sin(t*9-j))-.19*bell((t-17.36-j*.09)/.22));
    state.face.rotation.x+=damp*(.11*bell((t-8.04)/.94)-.22*watch-.24*reach+.21*tug-.11*bell((t-85)/2));
    state.face.rotation.y+=twist*.46+damp*(.24*watch+.12*bell((t-86)/2.7));
    state.bones.Chest.rotation.x+=damp*(.084*tug-.059*reach);
    state.ears[0].rotation.z+=damp*(.18*watch+.21*tug);
    state.face.rotation.z+=twist*.22;
    state.ears[0].rotation.z+=twist*.28;
    state.ears[1].rotation.z-=twist*.28;
  }

  // Route coordinates are in dog lengths. Rear objects enter the same optical
  // capture as the landscape, so the moving dog refracts their actual silhouettes.
  function makeRoute(T,s,stage){
    const shots=[],unit=new T.SphereGeometry(1,20,12);
    function shot(name,start,end,depth){
      const g=new T.Group();
      g.name='road-'+name;g.position.z=depth;stage.add(g);
      const fade={value:0};
      const o={g,start,end,fade};
      shots.push(o);
      o.mesh=(geo,mat,order=-1.72)=>{
        const m=new T.Mesh(geo,mat);
        m.layers.enable(backdropLayer);m.renderOrder=order;g.add(m);return m;
      };
      o.glass=(color,amount,skin='')=>new T.ShaderMaterial({
        transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
        uniforms:{fade,tint:{value:new T.Color(color)},power:{value:amount},clock:s.song,beat:s.edgeBeat},
        vertexShader:`varying vec3 N,P;varying vec2 V;uniform float clock;
          void main(){vec3 p=position; V=uv; P=p; N=normalMatrix*normal;
          ${skin}
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader:`varying vec3 N,P;varying vec2 V;uniform float fade,power,clock;
        uniform vec2 beat;uniform vec3 tint;
        void main(){
          vec3 n=normalize(N);float rim=pow(1.-min(1.,abs(n.z)),1.4);
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float v=dot(r,vec3(.64,.72,.24))+.115*sin(clock*1.7+P.y);
          float silk=exp(-abs(v-.4)*15.);
          float glint=pow(max(0.,dot(r,normalize(vec3(-.36,.64,.68)))),38.);
          vec3 c=mix(tint,vec3(.89,.96,1.),.29+.31*silk);
          c*=.88+.12*r.y-.31*rim;
          c+=vec3(.89,.95,1.)*(.48*silk+glint*(.7+beat.x));
          vec3 fire=vec3(v)-vec3(-.37,-.29,-.21);
          c+=.49*exp(-235.*fire*fire)*(.34+rim);
          gl_FragColor=vec4(c,fade*min(1.,power*(.46+.65*rim+.32*silk+.24*glint)));
        }`
      });
      o.plane=(w,h,code,order=-1.75)=>o.mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
        transparent:true,depthWrite:false,toneMapped:false,
        uniforms:{fade,clock:s.song,beat:s.edgeBeat},
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`${o===prism?window.__huePrismBand:""} varying vec2 v; uniform float fade,clock; uniform vec2 beat;
          float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
          void main(){${code}}`
      }),order);
      o.contact=(w,x=0)=>{
        const m=o.plane(w,.38,`
          vec2 p=v-.5;
          gl_FragColor=vec4(.17,.26,.42,fade*.37*exp(-17.*p.x*p.x-39.*p.y*p.y));`,-1.8);
        m.rotation.x=-Math.PI*.5;m.position.x=x;return m;
      };
      return o;
    }
    const prism=shot('spectrum',4.35,14.4,-.16);
    prism.contact(.83);
    // Sample the road capture only after it has finished rendering.
    const lens=window.__huePrismGlass(T,s.background.texture),crystal=lens.solid;
    const optics=crystal.material.uniforms;
    crystal.name='road-prism-glass';
    crystal.scale.setScalar(.383);
    crystal.renderOrder=-1.68;
    crystal.material.depthWrite=false;
    crystal.layers.enable(reflectionLayer);
    prism.g.add(crystal);
    crystal.onBeforeRender=(renderer,scene,camera)=>{
      renderer.getDrawingBufferSize(optics.pixel.value);
      optics.pixel.value.set(1/Math.max(1,optics.pixel.value.x),1/Math.max(1,optics.pixel.value.y));
      camera.getWorldPosition(optics.eye.value);
      crystal.worldToLocal(optics.eye.value);
    };
    const fan=prism.plane(4,1.56,`
      vec2 p=(v-.5)*vec2(4.,1.56);
      float d=p.y-.21*p.x;
      float w=.016+max(0.,p.x)*(.125+.028*sin(clock*2.)+.055*beat.x);
      float f=d/w;
      vec4 band=hueBand(f,p.x);
      vec3 color=band.rgb;
      float strength=band.a, split=smoothstep(.03,.25,p.x);
      gl_FragColor=vec4(mix(vec3(1.),color,split),fade*(.77+.24*beat.x)*strength*(1.-smoothstep(1.25,2.,abs(p.x))));`);
    fan.position.y=.227;
    const iris=shot('iris',11.9,20.2,-.27);
    const flower=new T.Group(),screen=new T.Vector2(),ear=new T.Vector3();
    iris.g.add(flower);iris.contact(.91);
    const bloom=window.__hueRouteIris(T,s.mobile,s.background.texture,screen,flower);
    flower.position.y=.49;flower.scale.setScalar(.203);
    bloom.head.rotation.set(.265,-.12,0,'ZXY');
    const resize=renderer=>renderer.getDrawingBufferSize(screen);
    const blades=bloom.foliage.concat(bloom.petals);
    blades.forEach((p,i)=>{
      p.renderOrder=-1.67+.001*i;p.onBeforeRender=resize;
      if(i>=4)return;
      p.rotation.z=[0,.39,-.32,-.14][i];
      p.rotation.y=[0,.72,-1.2,2.4][i];
      p.position.set(1.75*Math.sin(-p.rotation.z),i===0?0:-2.4+1.9*Math.cos(p.rotation.z),-.04);
    });
    function shade(p,i,t,alpha,free){
      const u=p.material.uniforms,beat=s.edgeBeat.value.x;
      u.opacity.value=alpha;u.open.value=1;u.phase.value=.69*t+2.09*i;
      u.wind.value=free ? .03:i<4 ? .018:.11;u.warmth.value=.21;
      u.impulse.value=free||i<4?0:.22*beat;
      u.luminance.value=.36*beat;u.beam.value=.5+.5*Math.sin(t*2+i);
      u.blaze.value=.23+.41*beat;u.airLight.value.set(free ? .53:0,.45,0,0);
    }
    function drifting(o,k){
      const m=bloom.panel(0,k%3,o.g);m.onBeforeRender=resize;m.renderOrder=k===0?-1.02:-1.61;
      return (u,t)=>{
        m.visible=u>0&&u<1;if(!m.visible)return;
        m.position.set(-1.22+2.74*u,.11+.69*Math.sin(Math.PI*u)+.09*Math.sin(6*u+k),.12*Math.cos(k));
        const touch=k===0?ramp(t,15.65,16.52)*(1-ramp(t,17.29,18.18)):0;
        if(touch){
          s.ears[0].getWorldPosition(ear);o.g.worldToLocal(ear);
          ear.x+=.026;ear.y+=.058;ear.z+=.085;m.position.lerp(ear,touch);
        }
        m.rotation.set(k+u*5,.5*Math.sin(t+k),k+u*7);
        m.scale.setScalar((.084-.033*touch)*Math.sin(Math.PI*u));
        shade(m,k,t,o.fade.value,true);
      };
    }
    const petalsAir=shot('petals',15,22.3,-.09);
    const drift=[0,1,2,3,4].map(k=>drifting(petalsAir,k));
    const tank=shot('aquarium',63.4,78.2,-.37);
    tank.contact(1.07);
    const contour=new T.SplineCurve([[.26,0],[.32,.031],[.422,.20],[.44,.36],[.40,.51],[.31,.64]].map(v=>new T.Vector2(...v)));
    tank.mesh(new T.LatheGeometry(contour.getPoints(32),56),tank.glass(0x79cbdc,.38));
    const rim=tank.mesh(new T.TorusGeometry(.31,.007,8,64),tank.glass(0x94bdd9,1.18));
    rim.position.y=.64;rim.rotation.x=1.57;
    const wake=tank.mesh(new T.TorusGeometry(1,.012,6,48),tank.glass(0x6ba9cf,1.1));
    wake.rotation.x=-1.57;wake.position.y=.58;
    const water=tank.mesh(new T.CircleGeometry(.36,48),tank.glass(0x52b7dc,.65));
    water.position.y=.568;water.rotation.x=-1.57;
    const fish=shot('reef',64.1,78.5,-.21);
    function loadReef(){
      const img=new Image();img.src=new URL('../tank04/reef.webp',assetBase).href;
      return Promise.all([window.__hueFxAsset(new URL('../tank04/reef.bin',assetBase)).then(r=>r.arrayBuffer()),img.decode()]).then(([buf])=>{
        const [n,count]=new Uint32Array(buf,0,2);
        if(8+14*n+2*count!==buf.byteLength)throw Error('reef data');
        const data=new Int16Array(buf,8,7*n),norm=new Int8Array(buf,8,14*n);
        const g=new T.BufferGeometry(),pos=new Float32Array(n*3),uv=new Float32Array(n*2),ns=new Float32Array(n*3);
        for(let i=0;i<n;i++){
          for(let j=0;j<3;j++){
            pos[3*i+j]=data[7*i+j]/32767;
            ns[3*i+j]=norm[14*i+6+j]/127;
          }
          for(let j=0;j<2;j++)uv[i*2+j]=(data[i*7+5+j]&65535)/65535;
        }
        g.setIndex(new T.BufferAttribute(new Uint16Array(buf,8+14*n,count),1));
        g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(ns,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
        const tex=new T.Texture(img);tex.flipY=false;tex.needsUpdate=true;
        const mat=fish.glass(0xffa066,1.48,'p.x+=.22*sin(11.*clock+5.*p.z)*(1.-smoothstep(-.95,.3,p.z));');
        mat.side=T.FrontSide;mat.uniforms.paint={value:tex};
        mat.fragmentShader='uniform sampler2D paint;'+mat.fragmentShader.replace('mix(tint,','mix(max(texture2D(paint,V).rgb,vec3(.23,.21,.18)),');
        const m=fish.mesh(g,mat,-1.65);m.rotation.y=-Math.PI/2;m.scale.setScalar(.16);
      });
    }
    const splash=shot('ripples',74.6,78.4,-.18);
    for(let i=0;i<3;i++)splash.mesh(new T.TorusGeometry(1,.014,5,56),splash.glass(0x77bad6,.98)).rotation.x=1.57;
    const rail=shot('rail',78,92.85,-1.04);
    const car=rail.plane(6.4,.64,`
      vec2 q=vec2(v.x*10.,v.y);
      float edge=min(q.x,10.-q.x);
      float hull=box(q-vec2(5.,.51),vec2(4.99,.414),.13);
      hull=max(hull,.08+.88*q.y*q.y-edge);
      float x=mod(q.x,2.);
      float door=box(vec2(x-.23,q.y-.49),vec2(.12,.347),.036);
      float pane=box(vec2(mod(x-.45,.36)-.18,q.y-.6),vec2(.145,.161),.046);
      pane=max(pane,max(.45-x,x-1.9));
      pane=min(pane,box(vec2(x-.23,q.y-.61),vec2(.073,.129),.02));
      vec3 c=mix(vec3(.42,.54,.67),vec3(1.,.99,.94),smoothstep(.05,.4,q.y));
      c-=.1*exp(-abs(q.y-.855)*40.)+.32*exp(-abs(door)*190.)+.36*exp(-min(x,2.-x)*89.);
      c=mix(c,vec3(.15,.34,.49),1.-smoothstep(.012,.02,abs(q.y-.323)));
      vec3 sky=mix(vec3(.23,.39,.54),vec3(.98,.79,.57),.37+.29*sin(floor(q.x*3.)*8.)+.29*q.y);
      float seat=box(vec2(mod(x-.45,.18)-.09,q.y-.424),vec2(.065,.126),.042);
      sky=mix(sky,vec3(.18,.29,.39),.72*(1.-smoothstep(-.012,.014,seat))*step(.45,x));
      sky+=vec3(.35,.24,.13)*exp(-abs(q.y-.732)*62.);
      c=mix(c,sky,1.-smoothstep(-.007,.008,pane));
      c+=.2*exp(-abs(q.y-.73)*18.)+.2*pow(.5+.5*cos(16.*q.x-3.*q.y+clock),8.);
      float cab=max(max(edge-.97,.42-q.y),max(q.y-.82,.19+.9*q.y*q.y-edge));
      c=mix(c,vec3(.79,.84,.89),1.-smoothstep(.98,1.04,edge));
      c=mix(c,vec3(.13,.26,.41)+.18*q.y,1.-smoothstep(-.015,.02,cab));
      c+=.98*exp(-length(vec2(edge-.29,q.y-.283))*22.);
      c+=.18*exp(-abs(q.y-.88)*91.)-.14*exp(-abs(q.y-.20)*74.);
      float a=1.-smoothstep(-.01,.01,hull);
      if(q.y<.10){
        c=vec3(.24,.32,.44);
        a=.86*(1.-smoothstep(.044,.079,abs(q.y-.09)))*smoothstep(.5,.56,edge);
      }
      gl_FragColor=vec4(c,fade*a*.81);`);
    car.position.y=.32;
    const tracks=rail.plane(10,.074,`
      float track=abs(v.y-.68);
      gl_FragColor=vec4(.28,.41,.55,fade*(.53*exp(-track*12.)+.24*exp(-track*3.)));`);
    tracks.position.y=.005;
    const gallery=shot('gallery',114.9,137.5,-.86);
    const figures=[];
    function loadGallery(){
      return Promise.all(['david','venus','thinker'].map(async(id,i)=>{
        const geo=await window.__hueRouteGeometry(T,id);
        const mat=gallery.glass([0xe44566,0x18ad85,0x3455cf][i],.78);
        mat.side=T.FrontSide;
        const statue=gallery.mesh(geo,mat);
        statue.scale.setScalar([.52,.497,.39][i]);statue.rotation.y=[-.16,0,-.60][i];
        const item={statue,i,base:gallery.contact(i===2?1.25:.96)};figures.push(item);
        const skeleton=await window.__hueRouteGeometry(T,id+'-skeleton');
        const bone=gallery.glass(0xf6ffff,.86);bone.side=T.FrontSide;
        item.bone=gallery.mesh(skeleton,bone,-1.69);
        item.bone.scale.copy(statue.scale);item.bone.rotation.copy(statue.rotation);
      }));
    }
    // Echoes of the journey pass in succession after the leash breaks.
    const air=shot('release',191,215,-.29);
    const feather=drifting(air,2),lastPetal=drifting(air,4);
    const pearls=Array.from({length:9},(_,i)=>air.mesh(unit,air.glass(i%3?0x92cfef:0xb8e6e8,.85)));
    const cut=new T.OctahedronGeometry(.021);
    const facets=Array.from({length:6},(_,i)=>air.mesh(cut,air.glass(i===1?0xf65866:0x8eb3ec,1.5)));
    const echo=air.plane(3.5,1.5,`
      float f=clock-191.;
      float d=v.y-.31-.43*v.x+.09*sin(f*.83);
      vec3 c=.54+.44*cos(d*18.+vec3(0.,2.,4.));
      float m=smoothstep(9.,13.,f);
      float panes=1.-smoothstep(.27,.49,abs(fract(v.x*8.+clock*1.83)-.5));
      c=mix(c,vec3(.98,.77,.55),smoothstep(15.,19.,f));
      gl_FragColor=vec4(c,fade*(.36+.18*beat.x)*exp(-d*d*mix(100.,10.,m))*smoothstep(0.,.17,min(v.y,1.-v.y))*smoothstep(0.,.1,min(v.x,1.-v.x))*
        (1.-smoothstep(4.,6.,f)+smoothstep(10.,13.,f))*mix(1.,panes,smoothstep(15.,18.,f))); `);
    echo.position.y=.51;
    function preload(o,at,load,t){
      if(t<at||t>=o.end||o.pending)return;
      o.pending=true;
      load().catch(e=>console.warn('07 route',o.g.name,e));
    }
    return function(t,reduced){
      preload(fish,56,loadReef,t);preload(gallery,103,loadGallery,t);
      let visible=false;
      for(const o of shots){
        o.g.visible=t>o.start&&t<o.end;
        if(o.g.visible)visible=true;
        if(o.g.visible)o.fade.value=s.opacity.value*ramp(t,o.start,o.start+1.05)*(1-ramp(t,o.end-1.24,o.end));
      }
      if(!visible)return;
      const k=reduced ? .24:1;
      prism.g.position.x=(t-9.08)*.38;
      if(prism.g.visible){
        const beat=s.edgeBeat.value.x,angle=.08*Math.sin(t*.93)*k;
        crystal.rotation.y=-.32+.13*Math.sin(t*.78)*k;
        fan.rotation.z=angle;
        const slope=Math.tan(angle+Math.atan(.21));
        const center=fan.position.y/crystal.scale.y;
        const left=(.69-.58*center)/(1-.58*slope),right=(.69-.58*center)/(1+.58*slope);
        optics.entry.value.set(-left,center-slope*left,0);
        optics.exitPoint.value.set(right,center+slope*right,0);
        lens.opacity.value=prism.fade.value;
        lens.power.value=.47+.43*beat;
        lens.edgeLight.value=.22+.6*beat;
        lens.cloudLight.value=.75;
        lens.glintSweep.value=.5+.48*Math.sin(t*1.37)*k;
        lens.facetPath.value.set(.52+.35*Math.sin(1.25*t)*k,.5);
        lens.facetFlash.value=.52*beat;
      }
      iris.g.position.x=(t-16.88)*.39;
      if(s.mobile)iris.g.position.x+=.18*bell((t-14.64)/.86);
      iris.g.rotation.z=-.27*bell((t-16.43)/.54)+.07*bell((t-17.08)/.34);
      if(iris.g.visible)blades.forEach((p,i)=>shade(p,i,t,iris.fade.value,false));
      if(petalsAir.g.visible)drift.forEach((fn,i)=>fn(ramp(t,15+i*.41,19+i*.76),t));
      tank.g.position.x=.23*(t-71.96)+.41*ramp(t,71.5,76);
      const leap=Math.min(1,Math.max(0,(t-70.05)/5.07));
      // Stay inside the rim until the fish clears it, then overtake the muzzle before descending.
      const swim=tank.g.position.x-.089*Math.sin((t-66)*1.55)*(1-leap);
      fish.g.position.set(swim+(-.79-swim)*ramp(t,70.92,73.53)+.045*ramp(t,74.22,75.15),
        .335+.045*Math.sin(t*3)+.67*Math.sin(Math.PI*leap)-.32*leap*leap,.12*leap-.21);
      wake.visible=t>70.61&&t<71.7;
      wake.scale.setScalar(.002+.32*ramp(t,70.61,71.7));
      wake.material.uniforms.power.value=1.12*(1-ramp(t,71.07,71.7));
      fish.g.rotation.z=-.46*Math.sin(Math.PI*2*leap)+.07*Math.sin(5*t);
      splash.g.position.x=-.745+.3*(t-75.12);
      fish.fade.value*=1-ramp(t,74.88,75.24);
      fish.g.visible=fish.g.visible&&t<75.24;
      splash.g.children.forEach((m,i)=>m.scale.setScalar(.002+.45*ramp(t,75.08+.23*i,76.8+.53*i)));
      car.position.x=4.98-.5*(t-78)-.016*(t-78)*(t-78);
      if(gallery.g.visible)for(const item of figures){
        const {i,statue,bone}=item;
        statue.position.x=.269*(t-120.14-5.55*i);
        item.base.position.x=statue.position.x;
        item.base.position.z=statue.position.z=-.16*Math.abs(i-1);
        if(bone){
          bone.position.copy(statue.position);
          const tap=heroDogLastHit(HUE_HERO_DOG_EVENTS.low,t);
          const pulse=heroDogHitEnvelope(tap,heroDogHitAge(tap,t),.05,.31);
          const glow=bell((statue.position.x+.37)/.48)*(.09+1.64*pulse*s.soundLight.value*k);
          bone.visible=glow>.034&&Math.abs(statue.position.x)<1.2;
          bone.material.uniforms.power.value=glow;
        }
      }
      if(!air.g.visible)return;
      feather(ramp(t,194,200),t);lastPetal(ramp(t,205,214.7),t);
      facets.forEach((m,i)=>{
        const u=ramp(t,195.32+i*.33,197.86+i*.33);
        m.visible=u>0&&u<1;
        m.position.set(-1+2*u,.17+.41*Math.sin(i*2.1+u*2)+.44*u,.08*i);
        m.rotation.set(6*u,i+9*u,2*i+4*u);
        m.scale.setScalar(Math.sin(Math.PI*u)*(.76+s.edgeBeat.value.x));
      });
      pearls.forEach((m,i)=>{
        const u=ramp(t,197.2+i*.48,200.9+i*.62);
        m.visible=u>0&&u<1;
        m.position.set(-1.08+2.46*u,.024+.96*u+.12*Math.sin(i+3*u),.15*Math.cos(i));
        m.scale.setScalar((.019+.013*(i%3))*Math.sin(Math.PI*u));
      });
    };
  }


  function makeStage(T,s) {
    const stage=new T.Group(), items={};
    stage.name='hue-hero-story';
    s.root.add(stage);
    const route=makeRoute(T,s,stage);
    // Share the open WebXR hand mesh between touches. Keep the procedural
    // silhouette as a local fallback while the optional asset is in flight.
    let hand;
    new T.GLTFLoader().load(new URL('left.glb',assetBase).href,model=>{
      model.scene.traverse(m=>{
        if(!m.isMesh||hand)return;
        hand=m.geometry;
        const v=hand.attributes.position;
        for(let i=0;i<v.count;i++){
          const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
          v.setXYZ(i,1.94*(z-.012+y*.04),-.024-1.99*y,1.96*(x+.034)+.12*y);
        }
        hand.computeVertexNormals();hand.computeBoundingSphere();
      });
    },undefined,()=>console.warn('Using procedural glass hand'));
    function create(kind) {
      const rear=['mask','sign','house','cup','reach','hurdle'].includes(kind);
      const group=new T.Group(), body=new T.Group();
      group.name='hero-'+kind;
      group.add(body);
      stage.add(group);
      const fade={value:0}, crack={value:0}, flash={value:0};
      const mats={};
      function material(style) {
        if(mats[style]) return mats[style];
        const color={ice:0xb6d5ec,pearl:0xf2dfbd,gold:0xf6d9a7,steel:0x9bb7ce,
          ruby:0xf18a96,jade:0x82d7b4,blue:0x89a9ec}[style];
        const metal=style==='steel';
        return mats[style]=new T.ShaderMaterial({
          transparent:true,depthWrite:false,toneMapped:false,
          uniforms:{tint:{value:new T.Color(color)},fade,crack,flash,
            metal:{value:metal?1:0}, beat:s.edgeBeat, clock:s.song,
            wall:{value:rear?null:s.background.texture}},
          defines:Object.assign({},rear?{REAR_PROP:1}:{},
            kind==='sign'?{SIGN:1}:{},kind==='house'?{HOUSE:1}:{},
            kind==='mask'?{MASK_PROP:1}:{},kind==='hurdle'?{WALL_PROP:1}:{},
            kind==='reach'||kind==='shake'?{HAND:1}:{}),
          vertexShader:`
            varying vec3 N,P; varying vec4 clip;
            uniform float flash;
            void main(){
              N=normalMatrix*normal; P=position;
              vec3 local=position;
              #ifdef HAND
                float curl=smoothstep(.052,.218,P.y);
                local.z+=curl*(.012+.052*flash);
                local.y-=.015*flash*curl;
              #endif
              clip=projectionMatrix*modelViewMatrix*vec4(local,1.);
              gl_Position=clip;
            }`,
          fragmentShader:`
            varying vec3 N,P; varying vec4 clip;
            uniform vec3 tint;
            uniform vec2 beat;
            uniform float fade,crack,flash,metal,clock;
            uniform sampler2D wall;
            void main(){
              vec3 n=normalize(N);
              vec3 r=reflect(vec3(0.,0.,-1.),n);
              vec3 light=vec3(.94,.97,1.);
              #ifndef REAR_PROP
                vec2 uv=clip.xy/clip.w*.5+.5;
                vec2 bend=n.xy*(.026+.025*abs(n.z));
                light=vec3(texture2D(wall,uv-bend*.77).r,texture2D(wall,uv-bend).g,texture2D(wall,uv-bend*1.24).b);
              #endif
              float edge=pow(max(0.,1.-abs(n.z)),.72);
              float l=dot(r,vec3(-.51,.79,.31))+.09*sin(clock*1.6);
              float strip=1.-smoothstep(.024,.105,abs(l-.53));
              float dark=(1.-smoothstep(.07,.25,abs(l+.39)))*.32+edge*.70;
              vec3 d=vec3(l)-vec3(-.21,-.10,.02);
              vec3 fire=exp(-116.*d*d);
              vec3 col=mix(light*tint,vec3(.10,.21,.36)*tint,min(.94,dark));
              vec3 chrome=mix(vec3(.22,.31,.43),light,.42+.34*r.y);
              col=mix(col,chrome,metal*.54);
              #if !defined(HOUSE) && !defined(HAND)
                col=mix(col,light*(.79+.21*tint),.36*(1.-edge));
                float gleam=dot(r,normalize(vec3(.43,.67,.57)));
                col+=vec3(.99,.92,.8)*pow(max(0.,gleam),30.)*(.65+.27*beat.x);
              #endif
              col+=fire*(.39+.26*beat.x)+strip*(.64+.45*flash)+.1*flash;
              #ifndef HOUSE
              if(crack>0.){
                float vein=abs(fract(11.*P.y+P.x*4.+.18*sin(P.x*90.)+.08*sin(P.x*187.))-.5);
                col+=crack*(1.-smoothstep(.015,.066,vein))*.82;
              }
              #endif
              float alpha=fade*min(1.,.60+edge*.5+.22*strip+metal*.31);
              #ifdef HOUSE
                float glint=exp(-abs(P.x+.37*P.y-.4*sin(clock*3.))*46.);
                float facet=pow(max(0.,dot(r,normalize(vec3(.38,.62,.72)))),22.);
                col=mix(vec3(.78,.91,.98),col,.29+edge*.26)+glint*.22+facet*.87+fire*.27*edge;
                col+=vec3(.84,.95,1.)*edge*flash*.66;
                vec3 glints=vec3(dot(r,vec3(.68,.63,.35)))-vec3(.88,.925,.97);
                col+=exp(-980.*glints*glints)*(.12+.46*edge+.23*flash);
                alpha*=.21+.52*edge+.24*strip+.36*facet;
                if(crack>.001){
                  vec2 v=P.xy+vec2(.076,-.011);
                  float a=atan(v.y,v.x+.00001)*1.59155;
                  float dist=length(v);
                  float branch=fract(a+.08*sin(7.*a)+.046*sin(dist*77.+a)+.024*sin(dist*189.))-.5;
                  float line=min(abs(branch),abs(branch+.64*max(0.,dist-.079))*1.8)*dist;
                  float cut=(1.-smoothstep(.0008,.0045,line))*(1.-smoothstep(crack*.42,crack*.42+.052,dist))*crack;
                  col=mix(col,vec3(.56,.84,1.)+.63*fire,cut);
                  alpha+=fade*cut*.68;
                }
              #endif
              #ifdef WALL_PROP
                col+=.22*fire+.13*strip; alpha*=.39+edge*.58;
              #endif
              #ifdef SIGN
                float scan=exp(-abs(P.x-.18*sin(clock*5.))*62.);
                if(metal<.5){
                  float bevel=smoothstep(.16,.68,edge);
                  col=mix(col,tint,.14+.40*bevel)+.19*scan+.1*strip;
                  col+=vec3(.08,.11,.14)*exp(-abs(P.y-.022)*290.);
                  alpha*=.56+.44*bevel;
                }
              #endif
              #ifdef MASK_PROP
                float filigree=abs(length((abs(P.xy)-vec2(.114,.002))*vec2(1.,1.7))-.089);
                col+=vec3(.78,.52,.14)*exp(-filigree*310.);
              #endif
              #ifdef HAND
                col=mix(col,light*vec3(.96,.98,1.),.53*(1.-edge));
                alpha*=smoothstep(-.19,-.055,P.y)*(.77+.23*edge);
              #endif
              gl_FragColor=vec4(col,alpha);
            }`
        });
      }
      function add(geo,x,y,z,style='ice',parent=body) {
        const m=new T.Mesh(geo,material(style));
        m.position.set(x,y,z);
        m.renderOrder=rear?-1.42:-1.02;
        if(parent===body && !['reach','mask','spray','whistle'].includes(kind))
          m.layers.enable(reflectionLayer);
        if(rear)m.layers.enable(backdropLayer);
        parent.add(m);
        return m;
      }
      function ring(radius,tube,x,y,z,style='ice'){
        return add(new T.TorusGeometry(radius,tube,8,36),x,y,z,style);
      }
      function lathe(profile,style='ice'){
        const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),36);
        return add(g,0,0,0,style);
      }
      function shape(path,depth,style='ice',round=.005) {
        return add(new T.ExtrudeGeometry(path,{depth,bevelEnabled:round>0,bevelThickness:round,
          bevelSize:round,bevelSegments:3,curveSegments:10}),0,0,-depth*.5,style);
      }
      function polygon(points){
        const path=new T.Shape();
        points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
        path.closePath();
        return path;
      }
      function oval(x,y,z,w,h,d,style){
        const part=add(new T.SphereGeometry(1,20,14),x,y,z,style);
        part.scale.set(w,h,d);
        return part;
      }
      const parts=[],rings=[];
      let facade;
      let width=.17;
      if(kind==='computer'){
        roadsideCRT(T,body,fade,flash,s.song);width=.23;
      }else if(kind==='bone'){
        // One continuous hourglass with two gently indented knuckles.
        const bone=new T.SphereGeometry(1,36,32);
        const v=bone.attributes.position;
        for(let i=0;i<v.count;i++){
          const u=v.getY(i),h=v.getX(i),z=v.getZ(i);
          const end=bell((Math.abs(u)-.816)/.176);
          const radius=.022+.071*end;
          v.setXYZ(i,-u*(.164-.014*end*z*z),h*radius*(1+.07*u),
            z*(.024+.039*end)*(1-.25*end*bell(h/.18)));
        }
        bone.computeVertexNormals();
        add(bone,0,0,0,'pearl');
      } else if(kind==='whistle'){
        const p=new T.Shape();
        p.moveTo(-.04,.065);p.lineTo(.13,.055);p.lineTo(.13,.017);p.lineTo(.024,.007);
        p.bezierCurveTo(.023,-.094,-.122,-.078,-.105,.016);
        p.quadraticCurveTo(-.093,.065,-.04,.065);
        shape(p,.06,'ice',.007);
        ring(.048,.006,-.043,.001,.039,'steel');
        ring(.025,.005,-.123,.025,0,'pearl');
        add(new T.BoxGeometry(.038,.007,.049),.037,.064,0,'steel');
      } else if(kind==='mask'){
        const p=new T.Shape();
        p.moveTo(-.245,.125);p.quadraticCurveTo(0,.035,.245,.125);
        p.bezierCurveTo(.227,-.13,.08,-.08,0,-.151);
        p.bezierCurveTo(-.08,-.08,-.227,-.13,-.245,.125);
        for(const side of [-1,1]){
          const eye=new T.Path();eye.absellipse(side*.112,.002,.067,.031,0,Math.PI*2,false,side*.27);p.holes.push(eye);
        }
        const mask=shape(p,.018,'pearl',.009).geometry;
        const pos=mask.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i),y=pos.getY(i);
          pos.setZ(i,pos.getZ(i)-1.58*x*x+.056*bell(x/.047)*bell((y+.06)/.11));
        }
        for(const side of [-1,1]){
          const v=[];
          for(let i=0;i<=18;i++){
            const u=i/18,x=side*(.024+.193*u),y=.044+.043*u+.016*Math.sin(u*5.6);
            v.push(new T.Vector3(x,y,.016-1.58*x*x+.033*bell(x/.047)));
          }
          add(new T.TubeGeometry(new T.CatmullRomCurve3(v),20,.0036,5,false),0,0,0,'gold');
        }
        mask.computeVertexNormals();
      } else if(kind==='shake'||kind==='reach'){
        if(hand) add(hand,0,0,0);
        else {
        // Elliptical cross sections along wrist, palm, knuckles and tapered finger pads.
        function skin(rows){
          const data=[],idx=[],sides=14;
          rows.forEach(([x,y,z,w,h],i)=>{
            for(let j=0;j<sides;j++){
              const a=j*Math.PI*2/sides;
              data.push(x+w*Math.cos(a),y,z+h*Math.sin(a));
              const k=i*sides+j,l=i*sides+(j+1)%sides;
              if(i)idx.push(k-sides,k,l,l,l-sides,k-sides);
            }
          });
          const geo=new T.BufferGeometry();
          geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.setIndex(idx);geo.computeVertexNormals();
          add(geo,0,0,0);
        }
        skin([[0,-.20,0,0,0],[0,-.19,0,.064,.039],[0,-.102,0,.056,.033],
          [.002,-.061,0,.074,.041],[0,.018,0,.087,.037],[0,.064,.005,.083,.027],[0,.074,.008,.064,.018]]);
        for(let j=0;j<4;j++){
          const w=.0205-j*.001,x=(j-1.5)*.041,L=[.148,.166,.15,.112][j];
          skin([0,.12,.38,.51,.72,.87,.95,1].map((f,k)=>{
            const r=w*[.99,1,.88,.93,.78,.74,.54,0][k];
            return [x*(1+.26*f),.052+L*f,.006+.054*f*f+.008*j*f,r,r*.92];
          }));
        }
        skin([[-.046,-.075,.006,.016,.023],[-.065,-.038,.023,.033,.031],
          [-.089,-.008,.041,.029,.027],[-.116,.025,.055,.023,.022],
          [-.121,.052,.079,.019,.018],[-.124,.065,.084,0,0]]);
        }
        width=.23;
      } else if(kind==='can'){
        lathe([[0,-.096],[.074,-.096],[.074,.096],[0,.096]]);
        for(const y of [-.094,.094]){
          ring(.074,.006,0,y,0,'steel').rotation.x=Math.PI/2;
          add(new T.CylinderGeometry(.073,.073,.006,32),0,y,0,'steel');
        }
        for(const y of [-.066,-.056,-.046,.046,.056,.066]) ring(.074,.002,0,y,0).rotation.x=Math.PI/2;
        ['ruby','jade','blue'].forEach((color,i)=>oval((i-1)*.026,0,.072,.011,.011,.005,color));
        ring(.018,.004,0,.10,.02,'steel').rotation.x=Math.PI/2;
        ring(.058,.002,0,.098,0,'steel').rotation.x=Math.PI/2;
        oval(0,.101,-.003,.006,.004,.006,'steel');
      } else if(kind==='sign'){
        add(new T.CylinderGeometry(.009,.015,.64,12),0,.32,0,'steel');
        for(let i=0;i<3;i++){
          const arrow=shape(polygon([[-.139,-.027],[.082,-.027],[.082,-.055],[.155,0],[.082,.055],[.082,.027],[-.139,.027]]),.031,['ruby','jade','blue'][i],.008);
          arrow.position.set(i===1?-.06:.06,.60-i*.106,.034);arrow.rotation.z=i===1?Math.PI-.12:.1-i*.13;
        }
      } else if(kind==='bowl'){
        lathe([[0,0],[.167,0],[.17,.012],[.133,.096],[.119,.099],[.105,.089],[.092,.043],[.066,.025],[0,.024]]);
        ring(.123,.007,0,.095,0,'pearl').rotation.x=Math.PI/2;
        ring(.162,.005,0,.023,0).rotation.x=Math.PI/2;
      } else if(kind==='cup'){
        lathe([[0,0],[.117,0],[.118,.03],[.082,.046],[.026,.065],[.018,.15],[.078,.205],
          [.112,.263],[.122,.353],[.112,.357],[.096,.275],[.069,.22],[0,.186]],'gold');
        for(const side of [-1,1])ring(.058,.011,side*.118,.278,0,'gold').scale.y=1.14;
        ring(.121,.007,0,.35,0,'pearl').rotation.x=Math.PI/2;
      } else if(kind==='hurdle'){
        const wall=shape(polygon([[-.012,0],[.012,0],[.012,.148],[-.012,.148]]),.35,'ice',.008);
        wall.position.z=0;wall.geometry.translate(0,0,-.175);wall.rotation.y=.54;
        add(new T.BoxGeometry(.025,.006,.351),0,.151,0,'pearl').rotation.y=.54;
      } else if(kind==='crown'){
        const crown=window.__hueRouteCrown(T,s.mobile);
        body.add(crown);crown.layers.enable(reflectionLayer);crown.renderOrder=-1.02;
        width=.22;
      } else if(kind==='house'){
        // Shared contours: each bevel becomes the exact edge of a moving shard.
        const arch=new T.Shape();
        arch.moveTo(-.56,0);arch.lineTo(-.56,.648);arch.lineTo(0,.984);
        arch.lineTo(.56,.648);arch.lineTo(.56,0);arch.lineTo(.225,0);
        arch.lineTo(.225,.36);arch.absarc(0,.36,.225,0,Math.PI,false);
        arch.lineTo(-.225,0);arch.closePath();
        facade=shape(arch,.031,'ice',.004);
        // One draw for all fragments of suspended glass dust.
        const dustGeo=new T.BufferGeometry();
        const seeds=new Float32Array((s.mobile?64:112)*3);
        for(let k=0;k<seeds.length;k++)seeds[k]=.5+.5*Math.sin(78.212*k+4.63*k*k);
        dustGeo.setAttribute('position',new T.BufferAttribute(seeds,3));
        const dust=new T.Points(dustGeo,new T.ShaderMaterial({
          transparent:true,depthWrite:false,uniforms:{clock:s.song,fade},
          vertexShader:`
            uniform float clock; varying float energy;
            void main(){
              float age=clock-188.64-position.z*.14;
              float t=max(0.,age);
              float angle=position.x*6.283;
              vec2 dir=vec2(cos(angle),sin(angle));
              vec2 q=vec2(-.17,.60)+dir*(.08+t*(.27+position.y)) + vec2(.22*t,t*(.49-(.58+.77*position.x)*t));
              gl_Position=projectionMatrix*modelViewMatrix*vec4(q,position.z*t*.32,1.);
              energy=smoothstep(0.,.046,age)*(1.-smoothstep(.34,1.16,age))*step(.01,q.y);
              gl_PointSize=1.+2.6*pow(.5+.5*sin(t*21.+angle*9.),6.);
            }`,
          fragmentShader:`
            uniform float fade; varying float energy;
            void main(){
              gl_FragColor=vec4(.58,.83,1.,energy*fade*(1.-smoothstep(.19,.5,length(gl_PointCoord-.5))));
            }`
        }));
        dust.frustumCulled=false; dust.renderOrder=-1.42; group.add(dust);
        const spokes=s.mobile?12:20;
        const splinter=new T.OctahedronGeometry(1);
        for(let i=0;i<(s.mobile?14:27);i++){
          const theta=i*2.4;
          const m=add(splinter,0,0,0,i%2?'ice':'pearl');
          m.layers.disable(backdropLayer);
          m.layers.disable(reflectionLayer);
          parts.push({m,
            cx:.27*Math.cos(theta),cy:.64+.105*Math.sin(theta),chip:true});
        }
        function shard(points,roof){
          const cx=points.reduce((v,p)=>v+p[0],0)/points.length;
          const cy=points.reduce((v,p)=>v+p[1],0)/points.length;
          const m=shape(polygon(points.map(([x,y])=>[x-cx,y-cy])),roof? .057:.031,roof?'pearl':'ice',.0014);
          m.geometry.computeBoundingSphere();
          parts.push({m,cx,cy,roof,radius:m.geometry.boundingSphere.radius});
        }
        for(const side of [-1,1]){
          const path=[];
          for(let i=0;i<=spokes/2;i++){
            const u=2*i/spokes,a=u*Math.PI*.5+.059*Math.sin(39*i+side)*Math.sin(Math.PI*u);
            const x=.56*Math.sin(a),y=.984-.6*x;
            const b=a+(.103*Math.sin(i*4+side)+.049*side)*Math.sin(2*a);
            path.push([[side*.225*Math.sin(a),.36+.225*Math.cos(a)],
              [side*(.366+.069*Math.cos(i*4+side))*Math.sin(b),.36+(.395+.076*Math.sin(i*5)*side)*Math.cos(b)],
              [side*x,y]]);
          }
          for(let j=1;j<=3;j++){
            path.push([[side*.225,.36-.12*j],[side*(.37+.038*Math.sin(j*2)),.32-.10666*j],
              [side*.56,.648-.216*j]]);
          }
          // Fan terminates at the wall corner.
          path[spokes/2][1][1]=.46;
          for(let j=1;j<path.length;j++)for(let k=0;k<2;k++){
            const A=path[j-1],B=path[j];
            if((j+side+k)%3===0){
              shard([A[k],A[k+1],B[k]]);
              shard([A[k+1],B[k+1],B[k]]);
            }else shard([A[k],A[k+1],B[k+1],B[k]]);
          }
          for(let j=0;j<3;j++){
            const x=.202*j,y=.984-x*.60;
            shard([[side*x,y],[side*(x+.202),y-.1212],[side*(x+.202),y-.0812],[side*x,y+.04]],true);
          }
        }
        let impactSlot=0;
        for(const part of parts){
          if(part.chip)continue;
          // Only the principal shards need separate impact rings and reflected silhouettes.
          if(part.roof||part.radius>.095){
            if(impactSlot<6 && (impactSlot<3 ? part.cx<0:part.cx>0))part.impact=impactSlot++;
          }else part.m.layers.disable(reflectionLayer);
        }
        width=.57;
      } else if(kind==='spray'){
        const cut=new T.OctahedronGeometry(.012);
        for(let i=0;i<18;i++)parts.push(add(cut,0,0,0,i%3?'ice':'pearl'));
      }

      if(kind==='whistle'||kind==='reach'||kind==='house'){
        const circle=new T.TorusGeometry(1,.023,6,48);
        for(let i=0;i<3;i++){
          const m=add(circle,0,0,0,'ice',group);
          m.material=new T.ShaderMaterial({vertexShader:m.material.vertexShader,fragmentShader:m.material.fragmentShader,
            defines:m.material.defines,transparent:true,depthWrite:false,toneMapped:false});
          m.material.uniforms=Object.assign({},material('ice').uniforms,{fade:{value:0}});
          rings.push(m);
        }
      }
      const shadow=new T.Mesh(new T.PlaneGeometry(width*3,.32),new T.ShaderMaterial({
        uniforms:{fade},transparent:true,depthWrite:false,
        vertexShader:'varying vec2 xy; void main(){xy=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 xy; uniform float fade; void main(){gl_FragColor=vec4(.19,.27,.41,fade*.34*exp(-20.*dot(xy,xy)));}'
      }));
      shadow.rotation.x=-Math.PI/2;
      shadow.renderOrder=-1.44;
      shadow.visible=!['shake','reach','spray','whistle','mask'].includes(kind);
      group.add(shadow);
      return items[kind]={group,body,shadow,facade,parts,rings,fade,flash,crack};
    }
    return function(t,scale,reduced){
      stage.scale.setScalar(scale);
      route(t,reduced);
      for(const k in items)items[k].group.visible=false;
      for(const [kind,at,lead,tail] of cues){
        const d=t-at;
        if(d< -lead||d>tail)continue;
        const {group,body,facade,parts,rings,fade,flash,crack}=items[kind]||create(kind);
        group.visible=true;
        const after=Math.max(0,d),hit=ramp(d,-.04,.32),approach=ramp(d,-lead,-.08);
        fade.value=s.opacity.value*ramp(d,-lead,-lead+.33)*(1-ramp(d,tail-Math.min(.54,tail),tail));
        flash.value=bell(d/.125)*(reduced? .22:1);
        let x=-.36+.59*Math.min(0,d),y=0,z=.12,rx=0,ry=0,rz=0,size=1;
        if(kind==='computer'){
          // Ease through the readable gap ahead of the paws, then pass behind the dog.
          const u=d+.42;
          x=-.55+.21*(d+1)+.165*(Math.sqrt(u*u+.09)+u)-.35*Math.pow(Math.min(0,d+1.12),2);
          z=-.28;ry=-.33;size=.89;
        }else if(kind==='bone'){
          const roll=1-Math.exp(-3.3*after);
          x=-.309+.56*d+.19*roll;
          y=.051+.028*Math.max(0,Math.sin(Math.min(1,after/.246)*Math.PI))+.008*Math.abs(Math.sin(roll*7));
          ry=-.24+.69*roll;rx=roll*6.5;rz=.18*Math.sin(16*after)*Math.exp(-3*after);
          z=.049+.078*roll;
        }else if(kind==='whistle'){
          x=-.60+.058*d;y=.36+.052*Math.sin(2*d);rz=.18-.35*hit;ry=-.32;
        }else if(kind==='mask'){
          x=.46*d;y=.81+.085*Math.cos(d*2);z=-.3;ry=d*.94;rz=-.16;size=1.22;
        }else if(kind==='shake'){
          const foot=s.root.worldToLocal(s.paws[0].getWorldPosition(s.foot)).divideScalar(scale);
          const contact=bell(d/(at>100 ? (d>0 ? .112:.18):.31));
          x=-.61-.45*(1-approach+ ramp(d,.18,1.7));
          x+=(foot.x-.072-x)*contact;
          const rebound=at>100 ? .015*bell((d-.23)/.1):.009*bell((d-.34)/.12);
          y=.147+(foot.y-.239)*contact+.009*Math.sin(7*d)*(1-contact)+rebound;
          z=.08+(foot.z-.097)*contact;
          rz=-1.27-.245*contact-.09*hit;rx=-.63-.43*contact;
          crack.value=at>100?hit:0;
        }else if(kind==='spray'){
          x=-.31;y=.68;z=.06;
          parts.forEach((m,i)=>{
            const age=Math.max(0,d+.19-(i%6)*.063),v=1.05+.65*Math.cos(i*7.71);
            m.visible=age>0;
            m.position.set(age*(.32+.58*Math.sin(i*17)),age*(v-1.75*age),.2*Math.sin(i*6.8)*age);
            m.rotation.z=i+age*6;m.scale.setScalar((.98+i%3*.28)*(1-ramp(age,.29,.95)));
            if(m.scale.x<.01)m.visible=false;
          });
        }else if(kind==='can'){
          x=-.43+.46*d+.34*after;y=.10-.025*hit+.038*bell((d-.16)/.1);
          rz=-1.57*hit;ry=-.26+after*5.8*hit;
        }else if(kind==='reach'){
          x=-.36+.13*d-.34*ramp(d,.01,.42);y=1.39-.32*approach-.75*ramp(d,.02,.52);z=-.23;
          size=1.46;rz=3.02;ry=.32;
        }else if(kind==='sign'){
          x=.43*d;y=0;z=-.36;ry=.54*Math.sin(2.4*d);size=1.59;
        }else if(kind==='bowl'){
          x=-.42+.6*d;rz=-.42*Math.sin(after*13)*Math.exp(-after*2.4);y=.16*Math.abs(rz);ry=after*3;
        }else if(kind==='cup'){
          x=-.38+.52*d;z=-.13;size=1.23;
          rz=-1.52*ramp(d,.04,.55)+.14*Math.abs(Math.sin(15*(after-.55)))*ramp(d,.55,.58)*Math.exp(-2*(after-.55));
          y=.14*Math.abs(Math.sin(rz));crack.value=hit;
        }else if(kind==='hurdle'){
          x=-.29+1.2*d;z=-.04;body.scale.y=.04+1.16*approach;
        }else if(kind==='crown'&&at===145){
          const hover=ramp(t,136,143.5),drop=ramp(t,147.46,148.62);
          x=-1.35+.97*hover-.46*drop+1.93*ramp(t,148.55,152.31);
          y=1.04+.085*Math.sin(hover*Math.PI)-.052*hover-.811*drop+.087*bell((t-148.91)/.16);
          ry=t*.84;rz=.18-.21*hover+1.17*drop+.12*bell((t-148.91)/.23);
          z=.09;size=.97;
          flash.value=.29*s.edgeBeat.value.x+.78*bell((t-147.42)/.22);
        }else if(kind==='crown'){
          // The trailing foot clips the far point on the descent.
          const dt=Math.max(0,d-.50),tilt=ramp(dt,0,.33);
          x=-.428+1.045*d+.083*(1-Math.exp(-5*dt));
          y=.119+.014*bell((d-.495)/.074)+.042*tilt+.044*Math.sin(tilt*Math.PI)+.016*bell((dt-.46)/.062);
          z=.064+.096*tilt;ry=d*.29+.47*tilt;
          rz=-.08-1.44*tilt+.17*Math.sin(24*dt)*tilt*Math.exp(-3*dt);rx=.09;
        }else if(kind==='house'){
          x=.22*Math.min(0,d);z=-.41;ry=-.12+.16*Math.min(d,0);
          const spread=ramp(d,-.62,-.025);
          facade.visible=d<-.125;
          crack.value=spread*(1-ramp(d,0,.31));
          parts.forEach(({m,cx,cy,roof,chip,impact:slot},i)=>{
            const radial=Math.hypot(cx+.27,cy-.57);
            const a=Math.max(0,d-.094*radial)*(reduced? .51:1);
            const side=cx<0?-1:1;
            if(chip){
              m.visible=a>0&&a<1.18;
              const k=(.005+.011*Math.abs(Math.sin(i*5.4)))*(1-ramp(a,.41+.24*Math.cos(i),1.18));
              m.position.set(cx+side*a*(.49+.39*Math.cos(i*62)),cy+a*(.15+.49*Math.sin(38*i)-.82*a),a*.39);
              if(m.position.y<0)m.visible=false;
              m.scale.set(k*.46,k*(1.35+.66*Math.sin(i)),k*.4);
              m.rotation.set(a*7,i+a*9,i+a*12);
              return;
            }
            // Ballistic flight, one damped impact and a short slide. Use song time
            // throughout so seeking to the middle of the burst gives the same pose.
            const speed=.19+.29*cy+.125*Math.sin(39*i);
            const v=.26+.23*cy+.175*Math.sin(i*73);
            const base=roof? .029:.019,gravity=2.31;
            const impact=(v+Math.sqrt(v*v+4*gravity*(cy-base)))/(2*gravity);
            if(slot!==undefined){
              const dx=cx+side*(.002+impact*speed),dz=-.015+impact*.39*Math.sin(i*64);
              s.impacts[slot].set(x+dx*Math.cos(ry)+dz*Math.sin(ry),z+dz*Math.cos(ry)-dx*Math.sin(ry),a-impact);
            }
            const elapsed=Math.max(0,a-impact),flying=Math.min(a,impact);
            const bounce=elapsed<.22 ? .047*Math.sin(Math.PI*elapsed/.22):0;
            const skid=(.042+.083*Math.abs(Math.sin(7*i)))*(1-Math.exp(-elapsed*8));
            const shiver=bell((radial-1.12*spread)/.22);
            const open=spread*(.002+.007*shiver);
            const spin=flying+.31*skid;
            const rest=ramp(a,impact-.16,impact+.04);
            const linger=.5+.5*Math.sin(i*18.61);
            const shrink=Math.max(.001,1-ramp(elapsed,.068+.125*linger,.26+.26*linger));
            m.rotation.set((1-rest)*spin*Math.cos(i)*4+rest*1.57,
              (1-rest)*spin*side*2.1,-side*spin*(.85+i%3));
            const y=cy+flying*(v-gravity*flying)+bounce+open*(cy-.48);
            m.position.set(cx+side*(open+(flying+skid)*speed),Math.max(base*shrink,y*shrink),
              -.015+(flying+skid)*.39*Math.sin(i*64));
            m.visible=(roof||d>=-.62+radial*.42)&&shrink>.001;
            m.scale.setScalar(shrink);
          });
        }
        group.position.set(x,0,z);
        if(kind==='crown'){
          const u=body.children[0].material.uniforms,shine=flash.value+.38*s.edgeBeat.value.x;
          u.uOpacity.value=fade.value;u.uTime.value=t;u.uLow.value=s.edgeBeat.value.x;
          u.glint.value=shine;u.uLights.value.fill(.65+.36*shine);u.uCrowning.value.set(.78,shine,.14,1);
          const shadow=items[kind].shadow;
          shadow.visible=true;shadow.scale.y=Math.max(.001,1-ramp(y,.19,.68));
          shadow.scale.x=1+Math.min(.9,y);
        }
        body.position.y=y;body.rotation.set(rx,ry,rz);if(kind!=='hurdle')body.scale.setScalar(size);
        rings.forEach((m,i)=>{
          const air=kind==='whistle',howl=kind==='house';
          const u=howl?(d+1.98-i*.14)/1.42:(d-i*.18-(air?0:.52))/.84;
          m.visible=u>=0&&u<1;
          m.material.uniforms.fade.value=fade.value*ramp(u,0,.12)*(1-ramp(u,.52,1));
          if(!m.visible)return;
          if(howl){
            m.position.set(-.53-x,.58,.39-u*.36);
            m.scale.setScalar(.028+.97*u);
            return;
          }
          m.rotation.x=air?0:Math.PI/2;m.rotation.y=air?1.14:0;
          m.position.set(air? .12+.37*u:0,air?y:.008,0);
          m.scale.setScalar(.046+u*(air? .18:.5));
        });
      }
    };
  }

  function reshapeEars(THREE, mesh) {
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const left = mesh.skeleton.bones.findIndex(bone => bone.name === 'Ear_L');
    const right = mesh.skeleton.bones.findIndex(bone => bone.name === 'Ear_R');
    const center = new THREE.Vector3();
    const rest = new THREE.Matrix4();
    for (const [boneIndex, side] of [[left, 1], [right, -1]]) {
      if (boneIndex < 0) throw new Error('Missing ear bone');
      rest.copy(mesh.skeleton.boneInverses[boneIndex]).invert().premultiply(mesh.bindMatrixInverse);
      center.setFromMatrixPosition(rest);
      for (let i = 0; i < position.count; i++) {
        if (skinIndex.getX(i) !== boneIndex || skinWeight.getX(i) < .5) continue;
        const x = position.getX(i) - center.x;
        const y = position.getY(i) - center.y;
        const z = position.getZ(i) - center.z;
        const tip = THREE.MathUtils.smoothstep(-y, .014, .085);
        const attach = THREE.MathUtils.smoothstep(Math.hypot(x, y, z), .014, .046);
        const angle = side * attach * (side > 0 ? 2.26 : 2.20 - .98 * tip);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        position.setXYZ(i, center.x + x * cos - y * sin,
          center.y + x * sin + y * cos + tip * (side > 0 ? .016 : .004),
          center.z + z - tip * (side > 0 ? .002 : .014));
      }
    }
    position.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  const outlineSampling = `
    vec2 edgeDirection(float index) {
      float angle = index * .78539816;
      return vec2(cos(angle), sin(angle));
    }
  `;

  function makeOutlineMask(THREE, rimLight, sideLight, lightSweep, edgeBeat) {
    return new THREE.ShaderMaterial({
      skinning: true,
      uniforms: { rimLight, sideLight, lightSweep, edgeBeat },
      vertexShader: `
        varying vec3 viewNormal;
        varying vec2 profilePosition;
        #include <common>
        #include <skinning_pars_vertex>
        void main() {
          #include <beginnormal_vertex>
          #include <skinbase_vertex>
          #include <skinnormal_vertex>
          #include <defaultnormal_vertex>
          viewNormal = transformedNormal;
          #include <begin_vertex>
          #include <skinning_vertex>
          profilePosition = transformed.yz;
          #include <project_vertex>
        }
      `,
      fragmentShader: `
        varying vec3 viewNormal;
        varying vec2 profilePosition;
        uniform float rimLight;
        uniform float sideLight;
        uniform vec2 lightSweep, edgeBeat;
        void main() {
          vec3 normal = normalize(viewNormal);
          float grazing = 1. - clamp(normal.z, 0., 1.);
          vec3 softbox = normalize(vec3(-.46, .86, .22));
          float acrossLight = dot(normal, softbox);
          // Offset each channel's response across the studio strip, as at a prism edge.
          vec3 distanceToStrip = vec3(acrossLight) - vec3(.21, .37, .52);
          vec3 split = exp(-36. * distanceToStrip * distanceToStrip);
          float response = pow(grazing, 1.85) * (.18 + .82 * rimLight);

          // Light the top of the back and tail when the dog presents a side profile.
          float back = smoothstep(.20, .42, profilePosition.x) *
            (1. - smoothstep(.09, .33, profilePosition.y));
          float tail = 1. - smoothstep(-.47, -.32, profilePosition.y);
          float upperEdge = smoothstep(.04, .52, normal.y);
          float sideStrip = max(back * upperEdge, .68 * tail * smoothstep(-.20, .43, normal.y));
          float sideAngle = .63 * normal.y + .27 * normal.x - .30 * profilePosition.y;
          vec3 sideDistance = vec3(sideAngle) - vec3(.36, .56, .76);
          vec3 sideSpectrum = exp(-24. * sideDistance * sideDistance);
          vec3 profileRim = sideSpectrum * (sideStrip * sideLight * .66 * pow(grazing, 1.42));
          float distanceFromSweep = (profilePosition.y - mix(.61, -.69, lightSweep.x)) / .22;
          float sweep = exp(-distanceFromSweep * distanceFromSweep) * pow(grazing, 1.3) * lightSweep.y;
          float beatDistance = (profilePosition.y - mix(.34, -.48, edgeBeat.y)) / .19;
          float rimAccent = exp(-beatDistance * beatDistance) * pow(grazing, 1.6) * edgeBeat.x;
          gl_FragColor = vec4(max(split * response, profileRim) + sideSpectrum * sweep * .58
            + sideSpectrum * rimAccent * .56, 1.);
        }
      `
    });
  }

  function makeOutlineSpill(THREE, state) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        outline: { value: state.mask.texture },
        background: { value: state.background.texture },
        pixelStep: state.pixelStep,
        spillBounds: state.spillBounds,
        rimLight: state.rimLight,
        lensSize: state.lensSize,
        opacity: state.opacity,
        soundLight: state.soundLight
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: `
        varying vec2 screenUV;
        void main() {
          screenUV = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }
      `,
      fragmentShader: `
        varying vec2 screenUV;
        uniform sampler2D outline, background;
        uniform vec2 pixelStep;
        uniform vec4 spillBounds;
        uniform float rimLight, opacity, soundLight, lensSize;
        ${outlineSampling}
        void main() {
          if (any(greaterThan(abs(screenUV - spillBounds.xy), spillBounds.zw))) discard;
          float inside = texture2D(outline, screenUV).a;
          if (inside > .52) discard;
          float spread = smoothstep(.20, .92, rimLight);
          float bandScale = mix(.72, 1.12, smoothstep(.20, .55, lensSize));
          vec3 spill = vec3(0.);
          for (int tap = 0; tap < 8; ++tap) {
            vec2 stepUV = edgeDirection(float(tap)) * pixelStep;
            vec2 angledStep = edgeDirection(float(tap) + .5) * pixelStep;
            spill += .36 * texture2D(outline, screenUV + stepUV * bandScale * mix(3.6, 6.2, spread)).rgb;
            spill += .40 * texture2D(outline, screenUV + angledStep * bandScale * mix(8.0, 13.4, spread)).rgb;
            spill += .24 * texture2D(outline, screenUV + stepUV * bandScale * mix(14.0, 21.5, spread)).rgb;
          }
          spill *= .125;
          float intensity = max(max(spill.r, spill.g), spill.b);
          vec3 tint = mix(vec3(.91, .955, 1.), spill / max(intensity, .001), .74);
          float glow = intensity * .53 + sqrt(intensity) * (.13 + .40 * spread);
          if (intensity > .015 && soundLight > .01) {
            vec2 scatter = pixelStep * vec2(5., 10.);
            vec3 a = texture2D(background, screenUV + scatter).rgb;
            vec3 b = texture2D(background, screenUV - scatter).rgb;
            float contrast = length(a - b);
            float separation = smoothstep(.018, .15, contrast) * soundLight;
            vec3 transmitted = vec3(a.r, (a.g + b.g) * .5, b.b);
            float mean = dot(transmitted, vec3(.3333));
            tint = mix(tint, clamp(.68 + (transmitted - mean) * 3.4, 0., 1.), .37 * separation);
            glow += separation * min(.10, intensity * .52);
          }
          gl_FragColor = vec4(tint, min(.22, glow * .42) * opacity);
          #include <encodings_fragment>
        }
      `
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    spill.frustumCulled = false;
    spill.renderOrder = -1.1;
    return spill;
  }

  function makeGlassMaterial(THREE, state) {
    return new THREE.ShaderMaterial({
      skinning: true,
      transparent: true,
      depthWrite: false,
      uniforms: {
        song: state.song,
        floorOrigin: state.scenery.material.uniforms.uFloor,
        motion: state.scenery.material.uniforms.uMotion,
        edgeBeat: state.edgeBeat,
        lightSweep: state.lightSweep,
        background: { value: state.background.texture },
        pixelStep: state.pixelStep,
        rimLight: state.rimLight,
        lensSize: state.lensSize,
        opacity: state.opacity
      },
      vertexShader: `
        varying vec3 viewNormal;
        varying vec4 screenPoint;
        varying vec3 eyePosition;
        varying vec3 lensPosition;
        #include <common>
        #include <skinning_pars_vertex>
        void main() {
          #include <beginnormal_vertex>
          #include <skinbase_vertex>
          #include <skinnormal_vertex>
          #include <defaultnormal_vertex>
          viewNormal = transformedNormal;
          #include <begin_vertex>
          #include <skinning_vertex>
          #include <project_vertex>
          lensPosition = position;
          eyePosition = -mvPosition.xyz;
          screenPoint = gl_Position;
        }
      `,
      fragmentShader: `
        varying vec3 viewNormal;
        varying vec4 screenPoint;
        varying vec3 eyePosition;
        varying vec3 lensPosition;
        uniform sampler2D background;
        uniform vec2 pixelStep, motion, edgeBeat, lightSweep;
        uniform vec4 floorOrigin;
        uniform float song;
        uniform float rimLight, opacity, lensSize;

        // Project the rear softboxes through the same lens as the moving backdrop.
        vec3 transmit(vec2 uv, vec2 p, vec2 scale, vec2 bend, float phase) {
          vec3 wall = texture2D(background, clamp(uv + bend * scale, .001, .999)).rgb;
          vec2 q = p + bend;
          float x = q.x + .17 * q.y + phase + .058 * sin(q.y * 8. + phase * 5.);
          float edge = smoothstep(.012,.14,abs(bend.y) + abs(bend.x));
          float panel = smoothstep(.076,.099,abs(x + .25)) *
                        (1. - smoothstep(.155,.215,abs(x + .25)));
          float flag = 1. - smoothstep(.072,.108,abs(x - .165));
          float slit = 1. - smoothstep(.009,.022,abs(x - .195));
          float shade = max(panel,flag * (1. - slit)) * smoothstep(.04,.24,q.y);
          // Preserve the transmitted scene even where a studio flag is visible.
          wall = clamp(vec3(.94) + (wall - .94) * 1.42, 0., 1.);
          return wall * (1. - vec3(.162,.137,.105) * shade * (.65 + .35 * edge));
        }
        void main() {
          vec3 normal = normalize(viewNormal);
          vec3 incident = -normalize(eyePosition);
          float grazing = 1. - clamp(dot(normal, -incident), 0., 1.);
          vec2 viewport = screenPoint.xy / screenPoint.w * .5 + .5;
          float torso = smoothstep(.22, .44, lensPosition.y) *
            (1. - smoothstep(.30, .56, abs(lensPosition.z - .025)));
          float cheekOffset = lensPosition.z - .48;
          float cheek = exp(-48. * cheekOffset * cheekOffset) * smoothstep(.41, .69, lensPosition.y);
          // Ellipsoidal optical thickness follows the bind pose, independent of gait.
          vec2 shoulder=(lensPosition.zy-vec2(.208,.377))/vec2(.132,.164);
          vec2 haunch=(lensPosition.zy-vec2(-.246,.369))/vec2(.142,.149);
          float muscle=max(exp(-dot(shoulder,shoulder)),exp(-dot(haunch,haunch)));
          float bulk = max(torso*(.79+.43*muscle), cheek * .70);
          vec2 scale = vec2(pixelStep.x / pixelStep.y, 1.) * max(.01,lensSize);
          vec2 p = (viewport - floorOrigin.xy) / scale;
          vec3 ray = refract(incident, normal, 1. / 1.51);
          vec2 bend = (ray.xy - incident.xy) * (.38 + .84 * bulk);
          float sweep = lightSweep.y * exp(-38. * pow(abs(p.x + .52 - lightSweep.x), 2.));
          float phase = .115 * sin(motion.x * .88) + .042 * sin(motion.x * .39);
          float pulse = min(1., edgeBeat.x + sweep + motion.y * .35);
          float curve=smoothstep(.09,.46,grazing)*(1.-smoothstep(.72,.96,grazing));
          float split = .066 + .052 * rimLight + .046 * pulse + .083*curve;
          vec2 fringe = bend * split + vec2(.014,.004) * bulk;
          vec3 red = transmit(viewport,p,scale,bend - fringe,phase);
          vec3 green = transmit(viewport,p,scale,bend,phase);
          vec3 blue = transmit(viewport,p,scale,bend + fringe,phase);
          // Amplify spectral differences only where rays cross a light boundary.
          vec3 delta = vec3(red.r - green.r, 0., blue.b - green.b);
          float passing=smoothstep(78.,82.,song)*(1.-smoothstep(88.,92.,song));
          delta*=1.-.52*passing+.19*smoothstep(190.,194.,song);
          vec3 clearView=texture2D(background,viewport).rgb;
          vec3 glass = mix(green,clearView,.26*torso*(1.-curve))+delta;
          vec2 internal=viewport-scale*bend*(.28+.29*muscle);
          vec3 bounce=texture2D(background,clamp(internal,.001,.999)).rgb;
          glass=mix(glass,bounce*vec3(.91,.965,1.),muscle*(.088+.18*curve));
          float path=normal.x*.48+normal.y*.75+normal.z*.13-.39+.18*sin(motion.x*1.41+lensPosition.z*4.);
          glass+=muscle*vec3(.19,.21,.24)*exp(-path*path*512.)*(.65+.35*pulse);
          glass += (delta - vec3(dot(delta,vec3(.299,.587,.114)))) * (.72 + .38 * pulse)*(.50+.50*smoothstep(.03,.29,grazing));
          glass = clamp(glass,0.,1.);
          // Polished edges pick up alternating dark flags and long white strip lights.
          vec3 r = reflect(incident,normal);
          float incidence = dot(r,vec3(.36,.88,.29)) + phase;
          float key = 1. - smoothstep(.026,.10,abs(incidence - .61));
          float rail = 1. - smoothstep(.009,.032,abs(incidence + .54));
          float silver = smoothstep(.62,.99,abs(r.x + .15*r.z));
          float dark = smoothstep(.19,.69,grazing);
          float flash = pow(max(0.,dot(r,normalize(vec3(-.48,.68,.56)))),36.);
          float shine = max(key,rail) * (.67 + .32 * rimLight) + flash * (.60 + pulse);
          vec3 studio = vec3(.074,.115,.18) + vec3(.25,.32,.45) * silver;
          glass = mix(glass,studio,dark * (.128 + .31 * smoothstep(.48,.76,grazing)));
          glass = mix(glass,vec3(.94,.98,1.),clamp(shine * (.32 + dark * .63) + pulse * silver * .24,0.,1.));
          glass += vec3(.56,.74,1.) * smoothstep(.70,.96,grazing);
          float sweepAngle=.12*sin(motion.x*.72);
          float glancing=abs(dot(normal,normalize(vec3(.13+sweepAngle,.91,.39)))+.032*sin(motion.x*.89+p.x*3.)-.69);
          float ribbon=1.-smoothstep(.009,.045,glancing);
          glass=mix(glass,vec3(.98,.996,1.),ribbon*(.34+.39*pulse));
          float freeAge = song-190.03;
          float release = smoothstep(-.03,.1,freeAge)*(1.-smoothstep(.12,1.1,freeAge));
          float front = abs(length(p-vec2(-.27,.53))-freeAge*1.2);
          float neckFlash=release*(1.-smoothstep(.008,.105,front))*rimLight;
          glass=mix(glass,vec3(.95,.99,1.),min(.56,neckFlash*.56));
          // Fade unstable grazing samples instead of leaving hard dark pixels.
          float support=smoothstep(.005,.18,abs(normal.z));
          glass=mix(max(glass,vec3(.55,.69,.81)),glass,support);
          gl_FragColor = vec4(glass, opacity*(.28+.72*support));
          #include <encodings_fragment>
        }
      `
    });
  }

  function loadModel(THREE) {
    if (!loaderPromise) {
      const loadScript = THREE.GLTFLoader ? Promise.resolve() : new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('GLTFLoader-r128.js', assetBase).href;
        script.onload = resolve;
        script.onerror = () => reject(new Error('GLTFLoader did not load'));
        document.head.appendChild(script);
      });
      const modelURL = new URL('dalmatian-run.glb', assetBase).href;
      loaderPromise = Promise.all([
        loadScript,
        window.__hueFxAsset(modelURL).then(response => {
          if (!response.ok) throw new Error('Dog model HTTP ' + response.status);
          return response.arrayBuffer();
        })
      ]).then(([, binary]) => new Promise((resolve, reject) => {
        new THREE.GLTFLoader().parse(binary, assetBase.href, resolve, reject);
      }));
    }
    return loaderPromise;
  }

  window.__prepareDog=function(T,scene,prelink,view,wall){
    if(!rig)rig=createRig(T,scene);
    if(!railRunning()||!prelink||!view||!wall)return rig.loaded;
    const r=rig;
    return r.loaded.then(()=>{
      if(!r.body||!r.dog||r.scene!==scene||!window.__hueCurrentTrack)return;
      if(!railRunning() && window.__hueCurrentTrack.num!=='07')return;
      const mask=Object.create(r.body);
      mask.material=r.maskMaterial;
      const probe=view.clone(false);
      probe.layers.set(maskLayer);
      prelink(scene,probe,[mask,r.scenery,wall,r.body],r.mask);
    });
  };
  function createRig(THREE, scene) {
    const root = new THREE.Group();
    root.name = 'hue-glass-dog';
    root.visible = false;
    scene.add(root);

    const state = {
      scene, root, song: { value: 0 },
      impacts:Array.from({length:6},()=>new THREE.Vector3(0,0,-1)),
      mask: new THREE.WebGLRenderTarget(1, 1),
      reflection: new THREE.WebGLRenderTarget(1,1),
      background: new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }),
      rimLight: { value: 0 },
      lensSize: { value: .26 },
      soundLight: { value: 0 },
      sideLight: { value: 0 },
      lightSweep: { value: new THREE.Vector2() },
      prints: Array.from({ length: 8 }, () => new THREE.Vector4(0,0,2,0)),
      edgeBeat: { value: new THREE.Vector2() },
      opacity: { value: 0 },
      pixelStep: { value: new THREE.Vector2() },
      spillBounds: { value: new THREE.Vector4() },
      size: new THREE.Vector2(),
      clear: new THREE.Color(),
      forward: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      projected: new THREE.Vector3(),
      sceneValues: new Float32Array(6),
      contacts: pawNames.map(() => new THREE.Vector4()),
      up: new THREE.Vector3(),
      foot: new THREE.Vector3(),
      groundStrength: 0,
      center: 0,
      lastTime: 0,
      readyAt: 0,
      mobile: false
    };
    state.maskMaterial = makeOutlineMask(THREE, state.rimLight, state.sideLight, state.lightSweep, state.edgeBeat);
    state.scenery = makeScenery(THREE, state);
    root.add(state.scenery);
    state.ground = makeGround(THREE, state);
    root.add(state.ground);
    const spill = makeOutlineSpill(THREE, state);
    root.add(spill);

    const glass = makeGlassMaterial(THREE, state);
    state.details = new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,skinning:true,
      uniforms:{opacity:state.opacity,beat:state.edgeBeat},
      vertexShader:glass.vertexShader,
      fragmentShader:`
        varying vec3 viewNormal;
        uniform float opacity;
        uniform vec2 beat;
        void main(){
          vec3 n=normalize(viewNormal);
          float glint=pow(max(0.,dot(n,normalize(vec3(-.37,.52,.8)))),29.);
          float edge=1.-abs(n.z);
          vec3 c=vec3(.035,.083,.154)+vec3(.26,.43,.63)*edge*edge+glint*(1.24+.54*beat.x)+.47*pow(max(0.,dot(n,normalize(vec3(.58,.3,.76)))),57.);
          gl_FragColor=vec4(c,opacity*(.59+.34*glint));
          #include <encodings_fragment>
        }`
    });
    state.loaded=loadModel(THREE).then(async gltf => {
      if(railRunning())await nextRailSlice();
      gltf.scene.updateMatrixWorld(true);
      let hasBody = false;
      gltf.scene.traverse(mesh => {
        if (!mesh.isSkinnedMesh) return;
        mesh.frustumCulled = false;
        if (mesh.material.name === 'Fur') {
          reshapeEars(THREE, mesh);
          mesh.material = glass;
          state.body = mesh;
          mesh.layers.enable(maskLayer);
          mesh.layers.enable(reflectionLayer);
          mesh.renderOrder = -1.2;
          hasBody = true;
        } else {
          mesh.material = state.details;
          mesh.renderOrder = -1.05;
        }
      });
      if(railRunning())await nextRailSlice();
      const clip = THREE.AnimationClip.findByName(gltf.animations, 'Run');
      if (!hasBody || !clip) throw new Error('The dog rig or Run clip is missing');
      const dog = new THREE.Group();
      dog.add(gltf.scene);
      dog.userData.rackSubject=true;root.add(dog);
      state.mixer = new THREE.AnimationMixer(gltf.scene);
      smoothRunClip(THREE, clip);
      state.mixer.clipAction(clip).play();
      state.paws = pawNames.map(name => gltf.scene.getObjectByName(name));
      if (state.paws.some(paw => !paw)) throw new Error('The dog paw bones are missing');
      if(railRunning())await nextRailSlice();
      makeTether(THREE,state);
      if(railRunning())await nextRailSlice();
      await calibrateStance(THREE, state, dog, clip);
      // The active renderer checks state.dog. Publish only after the last yield.
      if(railRunning())await nextRailSlice();
      state.dog = dog;
      state.face=dog.getObjectByName('Head');
      state.ears=['Ear_L','Ear_R'].map(n=>dog.getObjectByName(n));
      state.tail=[1,2,3,4,5].map(i=>dog.getObjectByName('Tail'+i));
      state.jaw=dog.getObjectByName('Jaw');
      state.rest=[state.face,state.jaw,...state.tail,...state.ears].map(b=>({b,q:b.quaternion.clone()}));
      state.story=makeStage(THREE,state);
      state.readyAt = performance.now();
      if (window.__wakeHue3D) window.__wakeHue3D(1000);
    }).catch(problem => {
      console.warn('玻璃狗模型載入失敗，保留原有的 07 背景。', problem);
    });
    return state;
  }

  function renderOptics(state, scene, camera, renderer, wall) {
    renderer.getSize(state.size);
    const width = Math.max(1, state.size.x);
    const height = Math.max(1, state.size.y);
    state.pixelStep.value.set(1 / width, 1 / height);
    const maskScale = state.mobile ? .92 : 1;
    const frost=Math.min(state.mobile ? .46:.39,640/Math.max(width,height));
    state.reflection.setSize(Math.max(1,Math.round(width*frost)),Math.max(1,Math.round(height*frost)));
    const bgScale = state.mobile ? .55 : .75;
    state.mask.setSize(Math.max(1, Math.round(width * maskScale)), Math.max(1, Math.round(height * maskScale)));
    state.background.setSize(Math.max(1, Math.round(width * bgScale)), Math.max(1, Math.round(height * bgScale)));

    const target = renderer.getRenderTarget();
    const clearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(state.clear);
    const layers = camera.layers.mask;
    const wallLayers = wall.layers.mask;
    const background = scene.background;
    const override = scene.overrideMaterial;
    const autoClear = renderer.autoClear;
    try {
      scene.background = null;
      renderer.autoClear = true;
      camera.layers.set(maskLayer);
      scene.overrideMaterial = state.maskMaterial;
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(state.mask);
      renderer.render(scene, camera);

      camera.layers.set(backdropLayer);
      scene.overrideMaterial = null;
      wall.layers.enable(backdropLayer);
      renderer.setClearColor(0xffffff, 1);
      renderer.setRenderTarget(state.background);
      renderer.render(scene, camera);

      // Capture the posed glass and the active props, never the album or floor.
      camera.layers.set(reflectionLayer);
      renderer.setClearColor(0x000000,0);
      renderer.setRenderTarget(state.reflection);
      renderer.render(scene,camera);
    } finally {
      wall.layers.mask = wallLayers;
      camera.layers.mask = layers;
      scene.background = background;
      scene.overrideMaterial = override;
      renderer.setClearColor(state.clear, clearAlpha);
      renderer.setRenderTarget(target);
      renderer.autoClear = autoClear;
    }
  }

  function animate(THREE, state, camera, seconds, reduced) {
    const pure = document.body.classList.contains('hue-prism-only');
    const now = performance.now();
    const elapsed = state.lastTime ? Math.min(.06, (now - state.lastTime) / 1000) : 1 / 60;
    state.lastTime = now;
    state.center += ((pure ? 1 : 0) - state.center) * (1 - Math.exp(-elapsed * 6));
    const depth = Math.max(12, camera.position.length()) * 1.30;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * depth / (camera.zoom || 1);
    const halfW = halfH * camera.aspect;
    const approach=reduced?1:.68+.32*ramp(seconds,0,16);
    // Frame the rig in song time, without changing the album camera or accumulating drift.
    const elapsedBreak=seconds-188.64;
    const impulse=elapsedBreak>0 ? Math.sin(64*elapsedBreak)*Math.exp(-elapsedBreak*17):0;
    const zoom=reduced?1:1+.012*Math.sin(seconds*.54)+.046*(bell((seconds-48.92)/1.24)+bell((seconds-161.07)/1.06))
      +.055*bell((seconds-176.42)/1.12)-.048*bell((seconds-179.52)/1.83)
      -.052*ramp(seconds,192,205)-.39*ramp(seconds,206,221);
    const phone=window.__hueCinemaFX.portraitFrame();
    // Pull back over the approach, keeping the statue heads and airborne crown clear.
    const framing=1-(state.mobile ? .087:.21)*ramp(seconds,112,117)*(1-ramp(seconds,149,155))
      -(state.mobile ? .19:0)*bell((seconds-14.88)/2.25)
      -.094*ramp(seconds,66,70)*(1-ramp(seconds,74,78))-.084*bell((seconds-182.8)/1.54);
    const scale = framing*(1+.092*phone.solo)*zoom*approach*Math.min(halfH * (1.02 + .12 * state.center), halfW * (state.mobile ? .9 + .29 * state.center : .82));
    const placement = (state.mobile ? .39 : .40) * (1 - state.center) + .12 * state.center+.165*phone.caption;
    camera.getWorldDirection(state.forward);
    // Keep a shallow view across the plane even when the rig is raised behind the CD.
    state.root.quaternion.copy(camera.quaternion);
    state.root.rotateX(.205 + Math.atan2(halfH * placement - scale * (.35 - state.groundLevel), depth));
    state.ground.scale.setScalar(scale);
    state.ground.position.set(.6 * scale, state.groundLevel * scale, 0);
    // Leave space ahead of the muzzle for the returning fish on narrow screens.
    const leadRoom=state.mobile ? .115*ramp(seconds,67,70)*(1-ramp(seconds,75.4,78)):0;
    state.offset.set(halfW * (.06+leadRoom+.88*(1-approach)), halfH * placement - scale * .35 + (reduced?0:impulse*.009*halfH), 0);
    state.root.position.copy(camera.position).addScaledVector(state.forward, depth)
      .add(state.offset.applyQuaternion(camera.quaternion));
    state.dog.scale.setScalar(scale);
    state.dog.rotation.set(0, -Math.PI / 2, 0);
    const speed=reduced ? .55 : 1;
    const clock=cycleAt(seconds,speed),phase=clock-Math.floor(clock),g=gaitAt(seconds);
    for(const {b,q} of state.rest)b.quaternion.copy(q);
    state.mixer.setTime(phase*state.runDuration);
    for(const {b,q} of state.rest)q.copy(b.quaternion);
    torso(state,phase,g);
    gesture(state,seconds,reduced,phase);
    state.dog.position.y=jump(seconds)*scale;
    const touch=bell((seconds-48.92)/.32)+bell((seconds-161.07)/.21);
    const pressure=.023*bell((seconds-49.02)/.12)+.009*bell((seconds-161.11)/.07);
    const retreat=bell((seconds-161.29)/.144);
    for(let i=0;i<4;i++) poseLeg(state.legs[i],i,clock-offsetAt(i,g),g,state.bones.Root.position.y,touch,retreat,freeStride(seconds,reduced),pressure);
    state.root.updateMatrixWorld(true);

    state.up.set(0, 1, 0).applyQuaternion(state.root.quaternion);
    const groundHeight = state.groundLevel * scale;
    const groundWidth = scale / (2 * halfH);
    state.lensSize.value = groundWidth;
    state.projected.copy(state.root.position).addScaledVector(state.up, groundHeight).project(camera);
    state.scenery.material.uniforms.uFloor.value.set(
      state.projected.x * .5 + .5, state.projected.y * .5 + .5,
      .63 * groundWidth, state.groundStrength);
    state.scenery.material.uniforms.uAspect.value = camera.aspect;
    for (let i = 0; i < state.paws.length; i++) {
      const foot = state.paws[i].getWorldPosition(state.foot);
      const lift = foot.sub(state.root.position).dot(state.up) - groundHeight;
      const contact = 1 - THREE.MathUtils.smoothstep(lift / scale, .019, .091);
      foot.add(state.root.position).addScaledVector(state.up, -lift).project(camera);
      state.contacts[i].set(foot.x * .5 + .5, foot.y * .5 + .5,
        state.groundStrength * contact, (.056 + .064 * (1 - contact)) * groundWidth);
    }

    updateGround(state, seconds, speed, reduced);
    updateTether(state,seconds,scale,reduced);
    state.story(seconds,scale,reduced);
    state.projected.copy(state.root.position).addScaledVector(state.up, scale * .38).project(camera);
    const radius = scale;
    state.spillBounds.value.set(
      state.projected.x * .5 + .5, state.projected.y * .5 + .5,
      radius / (2 * halfW) + 26 * state.pixelStep.value.x,
      radius / (2 * halfH) + 26 * state.pixelStep.value.y);
  }

  window.__syncHueGlassDog = function (THREE, scene, camera, renderer, wall, selected, opacity, mobile, time) {
    if (!selected || !wall || !renderer) {
      if (rig) {
        if(rig.hasOptics){
          rig.hasOptics=false;
          rig.mask.dispose();rig.background.dispose();rig.reflection.dispose();
        }
        rig.root.visible = false;
        rig.lastTime = 0;
      }
      return;
    }
    if (!rig) rig = createRig(THREE, scene);
    const state = rig;
    if (!state.dog || opacity <= .002 || state.scene !== scene) {
      state.root.visible = false;
      return;
    }
    state.mobile = mobile;
    state.root.visible = true;


    const seconds = Number.isFinite(time) ? Math.max(0, time) : 0;
    const reduced = reduceMotion.matches;
    state.opacity.value = opacity * Math.min(1,(performance.now()-state.readyAt)/420)*(1-ramp(seconds,215.6,219.84));
    state.ground.material.uniforms.exitRing.value=opacity*(reduced ? .35:1);
    sceneAt(THREE, state, seconds, reduced, wall.material.uniforms.uLightLevel.value);
    animate(THREE, state, camera, seconds, reduced);
    state.hasOptics=true;
    renderOptics(state, scene, camera, renderer, wall);
  };
})();
