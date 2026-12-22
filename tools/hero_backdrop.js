// Measured from audio/07.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_HERO_AUDIO = {
  low:
    '00000000000000000iF83932t8iHB87510201WI35935tA9Bi89qAxA92A24q4vCB97600303tB64Bg3s8ARO8HaBjB87B4dIAlB' +
    'B87510103jF62A53u89DU3IUApA85C4GZ4qBCB9210203r86285YcB8mC997CfA110010011010101000100001101315153CZ96' +
    '783lDJYAB89301104s876A5cZ9AjE478MUA9AFC9742100010111001100200342A9EARNB8A53nBQTCD8740200GZ849AamDA7s' +
    'B9y9sFB9A54y8lF998641211KS85965hD8AgABBDvBA39377Fv8WI829BAtAdF79898s8aHHWEODyGEHIEKHjtBkFIABJcrDsECF' +
    '7JRkDrCEAC8CmEFGIDGJWfCsBGBBJXjEtFDHBJUfLsDD7CBEiGoCFFIFdmDpEKAEKfiEtECFDISZKqED78AFgHGGDMKCDfIpFIFC' +
    'FDdEt8AlAPQEEKJGEOFLfOGAHGLPnXAoHLGLIpRAsKB98BoRJeBDECBbQCw9FHNQiOClLMDGKoLLYKF8BEeSFBDA6BQqIJgFBBHK' +
    'pHHbKLFGQqFGdKC8GaxJVRFEF89_NOHAGKLmNERRAqAGHHMeQMiHKKIGHFCEBLAuBA3954v6vB985210202jH35r9388fH621uAx' +
    '994A25o4wCCB52212q3fC734o3l5s878JV4n335716o3u66341012053n615SFh6FaA55LJaB9563CY3oAB8920234606414344C' +
    'cm9644BkA4764292BDu878WASP8gA88e2fd99BA89BHd92984894D9q66AQ2bNTHcCMR5fU999A994LV842968839Bj77X8Sg8SI' +
    'UHIRBaG5557957lIA7497ADfEHW96997iCMH7AA79jkChhGDA9_98FFSOyBIOVSIi8_A89OTX84_F7NXYF_Bt8fFWJIlQbXOVURH' +
    'nH_A47chF8TaNIGcrDNPJIs7VbF4BrFB46AVSOpF76jiI6RXBHTRIjVRkFu8glB8Ek87633gILXDxEFrHEOYB7yA7BFFHJnLbu86' +
    'WN89CDFtKVQQPJoqD8WT5855Cz9ZLIb5nxA9Fi56976mFQWCGSku9BeO47EeSKJMNSYMhvDDpF73222_FfBKTVXK-KKkOAFsg9DG' +
    'NKIQJMLGHC7666679EDGB400000000000000000390G2M5JBAU7j6n366tAvCgHHXEpDqBCAAkHCEEGILTrFWOJDGKPtFQRFFBIS' +
    'rHRRCADADqFEHGMIHYtBcLGCDKYvGhJD89Fcv9kEE9BCE_FcKCHKOesAfHMDCMdvGlKDHCBjpDuKN7AIB_CvCCMLPIwHpFJAHYg9' +
    'C-BBDDC9j68CF9C8DkFtDBNKLckArHJCDMZfCxFFJGHYlDsGHGEIEgDFFEKKNWcFmKNKHPSdIvJMKDIMcHtCtEZPOYGiDkJHGbXI' +
    'oGOHGLdSHmIICCKePDcABDDHoJTWGFJJKgKHFxGNSrME9AG5554645695459rSGADLJEJuMRd8CBGQuNRcFMLGPyDTW9yBLHvMaU' +
    'JNEEI_FQcDCFHb-HeOG9BGg-JiHSbM_N_BWT7_JDX-LqOAIAIg_LnJKIMCk_JvIWOOFJ_CEfuLP-HHK_KKGFPtGqzDCIBCrUO-KL' +
    'KuNRRA54332221111110000000000000000000000000000000000000000000000000000000000',
  spark:
    '00000000000000000x000770A0b0001W00020L50O000I0007F0T0R00054030l0008F00100P030000J005h0004P004H0202S0' +
    '02E200020O016001J004E00K0L000F0000W000H000101f060003j000P0007G0_0p00h0100860800D20G0052003R0P0200500' +
    '6D0807D010S000505d0Q000D640HE0M0542y000o0Bv004010710100O080O04N060303D000J0B0J0002S00070CH0R000G0008' +
    'O0N0K04v0r004S000V07V0040_010J0Y0050E00BD09U000i0B00F0_0000000EC000H04007000_A0N00040OIA0I0B00b00019' +
    '00B060A100099J2G000A0ZJ0640701B040C040A04709000110B0J006A1RA000e0000B0S000403C0D002000X0Z0000BY0n060' +
    '0A7040z00000005BM0000060A0000900C603007001G0030150BL00G60000E0001430A802007303K003002030021000W0i000' +
    '0740D008005A07A02102500708000002F0503K00100M03040900c1200074004000080020a0005800020L000BG07090D80M0W' +
    '000530B0d00036000A0L0G0020Q060I03Q0U00170080j0007200360O0B0500Y00A50F00P003E0060a000C0004M504H013060' +
    '06I0007z0pn00010_000i0G00C0J0M060I503090250M0_0S0X00i00e0060Q06K090B000400U010730yG00000_02400L00T0_' +
    '0rL00k0J000070G41i000J00B0_0jC0006000V000N1050h021g9000Q000N00002009P0H00C000t5000f925U000003E080000' +
    '0060a000Ce005B500600H000004U000B60000001m0G035004_000Y50325270J200Ca0008000900A04001H30Q0000215700O0' +
    '00K900001003P0J0I0303-0A001006K0009000P407C00005Z000B000D_000xU00gH000C200KM001050050TD05000_0000_08' +
    '0A3006004008000000640000000000000000000220A0G08034707E0M000E0CE00GOa0A065AG0o000900DP0N021103300900E' +
    '04509A0F0I0JQ010H0Ao00J0A00a0C0900090H009700310W006003Fo1000N003000H000G004C7004000O0H5000GKP0c0000u' +
    '080WX00E0F50L000D803C00080QR0700k0O0000S00040H03B00088L0609000WS0830404D000N05040B06001390JC0M00590_' +
    '0H0LD0C0803E20040E00E0340206ASA003Hf0X0C00g20k0XOm0C0002N057B5000F0030630F0A0077006F0100D00800606600' +
    '9H0000E00U0100D4030C0687000C000800o00O000040001E0008030E0000C00D00D930020F705D50OO0000I00DD0I00A00A2' +
    '0_000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 07.lrc 歌詞）：時間、段落名、流光速度強度、反咬斜切力道、咆哮震波強度
  const cues = [
    [0,      'leash',  0.48, 0.20, 0.25], // 前奏／啃骨頭、項圈束縛（平順破曉流光蓄勢）
    [47.0,   'bite1',  0.88, 0.85, 0.80], // 副歌一：握個手／甩個頭／反咬一口
    [68.0,   'groove', 0.62, 0.36, 0.40], // 間奏與主歌二：叫好叫滿、放風
    [159.1,  'bite2',  0.92, 0.90, 0.86], // 副歌二：反咬一口 動口別動手
    [176.9,  'hero',   1.00, 1.00, 1.00], // 終段爆發：別再讓人牽著走／Hey Yo 吼一吼／當條狗英雄
    [206.0,  'outro',  0.52, 0.28, 0.30], // 尾奏收束：破曉流光柔緩拉長
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 1.8);

    const lowRaw = sampleTrack(HUE_HERO_AUDIO.low, time, 0.06);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_HERO_AUDIO.spark, time, 0.03);
    const spark = Math.pow(sparkRaw, 1.15);

    // 138 BPM 爽快重拍衝擊偵測（短窗高靈敏度）
    const recentLow = (
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.24), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.48), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.72), 0.06)
    ) / 3;
    const pulse = clamp(low * 0.84 + 1.55 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，推出短促俐落的咆哮音浪震波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 8); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 0.92) continue;
      const rise = sampleTrack(HUE_HERO_AUDIO.low, at, 0.06) - sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, at - 0.20), 0.06);
      const vis = smooth(age / 0.09) * (1 - smooth((age - 0.22) / 0.65));
      const w = clamp((rise - 0.024) * 7.6) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 0.88);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      rush: lerp(prev[2], cur[2], blend),
      bite: lerp(prev[3], cur[3], blend),
      roar: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? 0.30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（方案 C：破曉變形寬銀幕疾馳流光 × 反咬斜切光痕 × 短促咆哮震波）
  // ---------------------------------------------------------------------------
  function buildHeroWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uStreakPhase: { value: 0 },
        uSlashPhase: { value: 0 },
        uRush: { value: 0.5 },
        uBite: { value: 0.3 },
        uRoar: { value: 0.3 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
        uLightLevel: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uStreakPhase;
        uniform float uSlashPhase;
        uniform float uRush;
        uniform float uBite;
        uniform float uRoar;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        // 單道電影寬銀幕水平流光（平時俐落平順，遇 138 BPM 重拍與音波時產生電吉他弦般的震動與色散爆發！）
        float anamorphicStreak(vec2 uv, float yPos, float speedMul, float phaseOff, float thick, float pulse, float waveE, float spark, float phase, float t, float vibSeed) {
          // 音樂驅動的橫向音波弦震（平時幾乎平直，重拍與高頻瞬態時上下高頻彈震！）
          float x=uv.x-.5;
          float drift=t*.64+vibSeed;
          float arc=sin(x*4.2+drift)*(.022+.011*waveE)+.029*x*cos(drift*.73);
          float dy=uv.y-yPos-arc-.007*sin(x*8.3-phase*1.8+vibSeed)*(pulse+.38*spark);
          float headX = fract(phase * speedMul + phaseOff) * 1.9 - 0.45;
          float dx = uv.x - headX;
          float tailLen = 0.28 + 0.26 * pulse + 0.18 * waveE;
          float envX = dx < 0.0
            ? exp(dx / tailLen)
            : exp(-dx * dx * 24.0);
          // 重拍時整條水平流光同步閃出一道全寬弦震基準光（讓每次鼓點都看得見整條線震動！）
          float beatSpan = (0.28 * pulse + 0.42 * waveE) * exp(-pow((uv.x - 0.5) * 1.15, 2.0));
          float xVis = clamp(envX + beatSpan, 0.0, 1.35);

          float q=dy/(thick*(1.35+.62*pulse+.42*waveE));
          float ridge=exp(-q*q*2.);
          float band=exp(-.086*(q+1.8)*(q+1.8));
          return (ridge*.68+band*.76)*xVis;
        }

        // 俐落斜切光痕（反咬瞬間的動感斜切刀光：核心銳利＋漸層尾跡）
        float kineticSlash(vec2 p, vec2 origin, float angle, float progress, float width) {
          vec2 d = p - origin;
          float c = cos(angle), s = sin(angle);
          vec2 r = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
          float sweep = mix(-0.85, 0.85, progress);
          float along = r.x - sweep;
          float seg = smoothstep(0.42, -0.02, abs(along)) * smoothstep(0.0, 0.14, progress) * smoothstep(1.0, 0.22, progress);
          float taper = width * (0.45 + 0.85 * smoothstep(0.45, 0.0, abs(along)));
          float blade = exp(-pow(r.y / max(taper, 0.002), 2.0));
          float glow = exp(-pow(r.y / max(taper * 4.5, 0.008), 2.0)) * 0.30;
          return (blade + glow) * seg;
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (uOpacity <= 0.001 || bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.72)) * asp;

          // 2) 6 道 RGB 三原色水平震動流光（R 紅／G 綠／B 藍三通道錯落疾馳，遇 138 BPM 重拍同步弦震與色散爆發！）
          float splitY = 0.005 + 0.012 * uPulse + 0.009 * uWaveEnergy;
          float stR = 0.0;
          float stG = 0.0;
          float stB = 0.0;

          // R 紅通道流光
          stR += anamorphicStreak(vUv, 0.67, 0.44, 0.10, 0.0055, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 1.1) * 1.00;
          // G 綠通道流光
          stG += anamorphicStreak(vUv, 0.747, 0.62, 0.34, 0.0060, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 2.3) * 1.00;
          // B 藍通道流光
          stB += anamorphicStreak(vUv, 0.827, 0.50, 0.22, 0.0066, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 4.3) * 1.05;

          // 重拍瞬間的 RGB 水平寬銀幕爆閃光帶（三原色微錯位震開）
          float flareDy = (vUv.y - 0.75) - sin(vUv.x * 5.0 - uStreakPhase * 1.5) * 0.010 * uWaveEnergy;
          float burstGain = uWaveEnergy * (0.50 + 0.45 * uRoar);
          stR += exp(-pow((flareDy - splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;
          stG += exp(-pow(flareDy / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.85;
          stB += exp(-pow((flareDy + splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;

          float streakGain = 0.46 + 0.36 * uRush + 0.58 * uPulse + 0.28 * uWaveEnergy;
          stR = clamp(stR * streakGain, 0.0, 1.40);
          stG = clamp(stG * streakGain, 0.0, 1.35);
          stB = clamp(stB * streakGain, 0.0, 1.40);

          // 3) 偶爾出現的一條彩虹震動流光（保留！約每 10~12 秒柔和掠過一次，同樣隨音樂弦震）
          float rbGate = smoothstep(0.72, 0.94, sin(uTime * 0.52 + 0.6));
          float rbY = 0.76 + sin(uTime * 0.25) * 0.06;
          float rbStreak = anamorphicStreak(vUv, rbY, 0.46, 0.35, 0.0068, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 8.8) * rbGate * (0.75 + 0.45 * uPulse);
          float rbPhase = vUv.x * 5.2 - uStreakPhase * 1.4 + uTime * 0.6;
          vec3 rainbowCol = 0.62 + 0.38 * cos(rbPhase + vec3(0.0, 2.094, 4.188));
          rainbowCol = mix(rainbowCol, vec3(1.0, 0.99, 1.0), 0.22);

          // 4) 反咬斜切光痕（3 道 RGB 交錯斜切，隨高頻瞬態與副歌爆發俐落劃過）
          float p1 = fract(uSlashPhase * 0.46 + 0.10);
          float p2 = fract(uSlashPhase * 0.38 + 0.55);
          float p3 = fract(uSlashPhase * 0.52 + 0.82);

          float sl1 = kineticSlash(p, vec2(-0.18, 0.04),  0.46, p1, 0.008 + 0.006 * uPulse);
          float sl2 = kineticSlash(p, vec2( 0.22, 0.08), -0.42, p2, 0.007 + 0.006 * uSpark);
          float sl3 = kineticSlash(p, vec2( 0.02, 0.02),  0.28, p3, 0.007 + 0.005 * uPulse);

          float slashGate = 0.20 + 0.72 * uBite + 0.52 * uSpark + 0.30 * uPulse;
          float slashR = clamp(sl1 * 0.95 * slashGate, 0.0, 1.25);
          float slashG = clamp(sl3 * 0.90 * slashGate, 0.0, 1.20);
          float slashB = clamp(sl2 * 0.95 * slashGate, 0.0, 1.25);

          // 5) 清透高明度 RGB 三原色調色（整體淡化 50%，保留偶發彩虹流光）
          vec3 rgbRed   = vec3(0.92, 0.36, 0.44); // R 紅
          vec3 rgbGreen = vec3(0.28, 0.72, 0.53); // G 綠
          vec3 rgbBlue  = vec3(0.32, 0.52, 0.90); // B 藍

          float wR = (stR * 0.21 + slashR * 0.18);
          float wG = (stG * 0.19 + slashG * 0.16);
          float wB = (stB * 0.21 + slashB * 0.18);
          float wRain = clamp(rbStreak * 0.34, 0.0, 0.38);

          float totalW = max(wR + wG + wB + wRain, 1e-4);
          vec3 col = (rgbRed * wR + rgbGreen * wG + rgbBlue * wB + rainbowCol * wRain) / totalW;
          float sharedCore = min(stR, min(stG, stB));
          float lensWhite = smoothstep(0.24, 1.18, sharedCore) * (0.44 + 0.32 * uWaveEnergy);
          col = mix(col, vec3(0.97, 0.98, 1.0), 0.22 + 0.78 * lensWhite);

          float alpha = clamp(wR + wG + wB + wRain, 0.0, 0.32);
          gl_FragColor = vec4(col, alpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;
  let observedAudio = null;

  function wakeHeroLights() {
    if (window.__hueCurrentTrack && window.__hueCurrentTrack.num === '07' &&
        document.body.classList.contains('hue-prism-layer') && window.__wakeHue3D) {
      window.__wakeHue3D(900);
    }
  }

  function watchHeroAudio(audio) {
    if (!audio || observedAudio === audio) return;
    const events = ['playing', 'pause', 'ended', 'volumechange', 'seeked'];
    for (const event of events) {
      if (observedAudio) observedAudio.removeEventListener(event, wakeHeroLights);
      audio.addEventListener(event, wakeHeroLights);
    }
    observedAudio = audio;
  }

  window.__hueFXFactories['07']=function(T,scene,mobile,renderer,prelink,view){
    const hero=ensureRig(T,scene);
    return window.__prepareDog(T,scene,prelink,view,hero.wallMesh);
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildHeroWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-hero-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      streakPhase: 0,
      slashPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡破曉暖白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueHero = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.48;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.bite > 0.65 ? '#fff8f4' : '#fbf9f8');
    g.addColorStop(0.55, '#faf8f7');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueHeroScene = function (THREE, scene, camera, floor, active, opacity, mobile, audio) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wallMat.uniforms.uLightLevel.value = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    watchHeroAudio(audio);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const elapsed = r.lastMs ? Math.max(0.001, (nowMs - r.lastMs) * 0.001) : 1 / 60;
    const dt = Math.min(0.05, elapsed);
    r.lastMs = nowMs;

    // 138 BPM 爽快搖滾包絡（38ms 快攻／220ms 俐落回彈）
    const atk = 1 - Math.exp(-dt / 0.038);
    const rel = 1 - Math.exp(-dt / 0.22);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：0:47 & 2:39「反咬一口」銳利閃光衝擊；2:57「當條狗英雄」終段滿屏彩虹流光高速奔馳！
    const biteFlash = Math.max(
      Math.exp(-Math.pow((s.time - 47.2) / 1.4, 2)),
      Math.exp(-Math.pow((s.time - 159.3) / 1.4, 2))
    );
    const heroClimax = smooth((s.time - 176.5) / 2.2) * (1 - smooth((s.time - 205.5) / 3.5));

    // 單調遞增累積相位：流光與斜切永遠順向高速推進、終段高潮再提速！
    const wu = r.wallMat.uniforms;
    const audible = audio && !audio.paused && !audio.ended && !audio.muted && audio.volume > 0 && audio.readyState >= 2;
    const target = audible ? heroDogSoundLevel(audio.currentTime) : 0;
    const light = wu.uLightLevel;
    light.value += (target - light.value) * (1 - Math.exp(-elapsed / (target > light.value ? .17 : .105)));
    if (target === 0 && light.value < .014) light.value = 0;
    if (target === 0 && light.value > 0 && window.__wakeHue3D) window.__wakeHue3D(550);
    const motionScale = (s.reduced ? 0.30 : 1.0) * light.value;
    const kick = heroDogLastHit(HUE_HERO_DOG_EVENTS.low, s.time);
    const beatPush = heroDogHitEnvelope(kick, heroDogHitAge(kick, s.time), .045, .31);
    r.streakPhase += dt * (0.58 + 0.55 * s.rush + 0.85 * r.smoothPulse + 0.72 * heroClimax + .27 * beatPush) * motionScale;
    r.slashPhase += dt * (0.52 + 0.65 * s.bite + 1.05 * r.smoothSpark + 0.45 * r.smoothPulse + 0.85 * biteFlash + 0.60 * heroClimax) * motionScale;

    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uStreakPhase.value = r.streakPhase;
    wu.uSlashPhase.value = r.slashPhase;
    wu.uRush.value = clamp(s.rush + 0.35 * heroClimax);
    wu.uBite.value = clamp(s.bite + 0.65 * biteFlash);
    wu.uRoar.value = clamp(s.roar + 0.48 * heroClimax);
    wu.uPulse.value = clamp(r.smoothPulse + 0.55 * biteFlash);
    wu.uSpark.value = clamp(r.smoothSpark + 0.65 * biteFlash + 0.28 * heroClimax);
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity * light.value * .62 * clamp((221.6-s.time)/10);

    r.wallMesh.visible = true;
    return r.wallMesh;
  };
})();
