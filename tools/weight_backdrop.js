// Measured from audio/06.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_WEIGHT_AUDIO = {
  low:
    '0000000000000000000000000000001111111111111111111111111111111111111111111111111112111111001221211112' +
    '1222111121111112112111111101222111111111112221112222211111111111122222121112222211111111111111111111' +
    '2221111112111111222111121111123421222151111111111122111111116112223222222222221111142111114333211422' +
    '1212243322100137755455523321232122112252212243322112222222333322222282133351121122222443321242222233' +
    '3433382113333544332211144966557764444335433443234322334563223322124444322234433565541144433333333444' +
    '4444443334221221122144444211123323423423323323453443454356335455423444333333444322212223444532211222' +
    '243344576775444543433433456644555A53446653367433556564344554340000002D4B100sPIIOQPSLIGMnKJKK_IEFKHFM' +
    'MOzQQSeNNRJKKJ_MQOOhOMMOML_IHeYQNNMOLJHJUgSKLPZLDFURSTQOnSPMqKKPLJJHkNRSUeQOQRQUyRQTUIJJHGHQOMJeOJLO' +
    'VRGGKIHHOecMJIzPNMPMLOrKKLLTWOLMKJ_JGZRIHLNPMRNNSrPMNMeVNNMKMJQMfQTPtMLNLKJNzOMJKKIiMMuOvZPeJ8776565' +
    '5554444444444333222211233221101123333222222221111221111123332222222322221222222211232252442128222217' +
    'XMKKKJJIJJJJJJIIGLLLMKLLJGBbLJhKHGDDDDDCCBA6KJIJHHPHCClIGFFDCCCCBA98888IIHHGGCBA8eKHnJFEDDBABA9877GI' +
    'HHFFECBCmSRQPPOOMMLJJIHGEASQQOPONMLhIIUNIHGEEEDDDBB7IMKLIJNPGFlFFFBCBCDAAABA876EJIFJHCDBAfIFZJEDEABD' +
    'B9AA97LHFHEWPMPKpSQePPPONNNJUVMAAoPOPNNMLKKiMIPPHJKHGGETLT7AwOJIHIIJHHZHFITABD9998SIc9B-LHFDCDBA9nGE' +
    'PLBBEA999VLPCClFDMNLJNMMrPNPdNMKIHHFcRU89tRPPPPOOONqOKHVILHHGEFVLW87oMJKLKHgFGeJEFYECEAA97PHa78hMIKC' +
    'EEGHJaOIInGFILLSPNLHDK21VS42075GdNDBGFFPIFGNgONNPfOLKLGEGGJnOQIrNMQPNMRqQOJJhQNLPNN_JKcZPPNNPSFEDMdK' +
    'OPLnUOKQRNJIJaWTT_QSRKJHPiSJMJUaOPORQ_NNMfJIJNMNOMKHcIHIKNSGFDEEHLMYPHJ_RQOKNKOcULJHVWMQMKL_HHMfPLLH' +
    'GLNPOPVaKNLJmPNILLHMRWXKLmHfLDEGgQVPQchQ_KHeQEB8_aST_URSMONMLmPQVNpORSPOKNSLkMP_QMLIGIReVOHGOaOPLLJh' +
    'QKJsTTyOOSQQPLOlMQPOpONQSRXQPTtPRrQLHINNIMcMSOEceTQIqLclO_LMoLDFJHHMNtHLQLuIHJFFEHGJuOKXULNLLOGMmHML' +
    'KyNLPNNSbJP_SSdTNQNUYPM_IRNY_VXMJJKFFRtOLVM_QNaP_NQSJKPLgmTbeheSRoFGGCEEGFGEDhEHJEtJEHB99HHFtJJUNGGH' +
    'GEIHjINPKiHFLFFEQnMlNNqJHFMMIKLdJNMHpPNOIKEHJGSaLLHpHPPPLLmNLQHTfROKeRZmMrLLHDGDHHGEBqBILHsDCHD9CHFH' +
    'oILUSKJEGDDHgFIHEHUHLCiFLFNoHGIJJJJMLNMuFLNKhJfKJJOIGPrMLIeNUHCuKFtCtCGgOkHBzPhcOyLIJGHGJGKHGSPFDXZI' +
    'DEDZKB7LNOFIcLUKGHFHWLHGHUHsJikQNGDHgNJNFNLCKKFQRNKNJQsPLbKIMPmOuMGKZPIrCIjLlIJLZcOGSKYPLUYpL_LrOSKO' +
    'PONNMLKJHGNYHE7fJYRLqJuMeNPQQPNOJDdIJQOQgTRTxPQmNJJPNQPTnRPPN_ROVRQPOOKlMPqRPOPMMQRnOMCALlHGWKWVXebc' +
    'IyJkQPKNLLKLLDFIHGJKUNVpKlROxKtQdNPPOQKAABQOkSNqCaVYmSOcSPONMKJDlLONNsLGPOKLLLJkOPOReJOIAJEgcMJIIqHE' +
    'FoO111wHKiIHGKDKIE_JHHEyFFMIGFPRRsLQnUMPRLMOO-OGHMkJcMJwMXmQ_OTsYPPPNNMO_TRMFjSbMRtPWeZvUOgVOSMQNLT_' +
    'JIOIaHdNIwHTnM_IHmLKCJDDJGuKJHEkCmHHwITQXwLMSaLNUWINYzKJOHfRdPNxPZeU_VVfTLOLGMKP-KLNGlUvQLJKfYWuKGHX' +
    'rXjLXyRHJEJ_ZdZTgXfq_j_LFB98765433333322333322222112221122222343333233222221133331221112223223323443' +
    '331233332122132212122132321211522222222222222121224222DA1212332344444332222334325DA13AAA988777885554' +
    '443565554449ADDBBCA8AA978975686686644422111111111111111251162251112222111211101721311188756335234555' +
    '2655422221389BDDAA5343344223332223433221643453145444434443333322822355411155555544321112222211368873' +
    '43312333554321322222228A8755443234343344323432343545554510000000000000000000000000000000000000000000' +
    '00000',
  spark:
    '0000000000000000000000000000000001000000000410000000010000001000000000600000000010000001000000000510' +
    '0000101000000010000001005300000100000000010000001003200000000000000010000001003100000002000000010000' +
    '00100420000010100000001320001Q001214M00000140000010000005100Z0090016000000000800000G0008080000106D00' +
    '0004600100040022060140000000001710000F000002C00001050000024000014000N0A00L0000000000130000IJ00E00C00' +
    'I0004000000800020025003B030750100000001B00000O0S5003F0004000000K7000009430E5000804061044000P70004811' +
    '373000900B0006770000HF0505020010061004000000000H0000090DE0005202b004000000L0004450I40008001H003CK00A' +
    '60003B07A050004200C3090770095005262A80c0000000200400100E00A00PL5b0000wX0_00qo00000H000D00H008005J00J' +
    '007002G00K008000o008B00N00PA0NV0H000C0006002309A01300C4A0040002E004900n530000ZO0_006O0A000D010e00A00' +
    'fY40100M000002200I000D00bMVv000N00u0I10054701010030_80L000E00_000H0Y0008057000j00G000I0060T000000000' +
    '000012000101010001800000000000001003300000102000000000000001002400000100000010013000049100000P000002' +
    '51000094000012406I00Q000L400009004A00000010740HH00C020000010Y0007000801I00E000D00200700880000B520600' +
    '5l000002P000005O0048001Z0000D00L0300008800O005000300JC0F0030E00004800L007005E04K0090002050005000I002' +
    '480B0C90090070A06F000B10001A52e000009208CE0012006BQ0008C0QA00004000d0HMA10300m00AH00000K60CG00902A04' +
    '0000T0010B8k009600000E029B30004Q0300G0BE0B100000B00C4C0D00n0000J0l00FD70101DLF0000003O00D0_000230J02' +
    '0_003C401020400060An2L8000xc0_0D0rT00006030E00E005000L00_G00C80000O001803u000000cR0v108SA00004000D30' +
    'A00BG018007N000007007000I00nS9000C3A0f00J63E0003000_000H00_00_0Bf00B700703G000F00LPBJ000J00FRE000F00' +
    '00300B00z0NF000R00t050020A001H10000RZ04_00fC000M0l00830IFA0_00O0C0W00R000_00l00D0C0P00F00OB09B00i0AC' +
    '000E00F000F03600DIJ2I00Q0_0f0b1000000L00M004J00p00q05J000F02H000U00p00jS00a00F360D004000F00Z00eY0T40' +
    '0P00R000H70900C090J00KA0EL10F00R000F516007100D0050M0F0D0300S0A008J000000f000500DN0D0QA200000IL0B0000' +
    '0040i6K0L0090000240a0L00KD50H000EE3001B0C70000K50E0880022M0A00G0B0D00000G0001CE074P0G0H04XX0D0T60MN0' +
    '0000N0c00D00B030000000L100BX0F00A030I1C003U0000L0000H004000Q0K00L1000071003000J00T2J0FX0t0MH0087000_' +
    '0030HM4000D0cD06JB000b0300OM0505U00090I2001900605F7008040S63700QD0D00100D000ZV0060020m4700a06B040700' +
    'C0B501C0B0P0f0i00J080r00_0080C5A00G00L50E210R001240730q0Q00900C09031c000J00D0X000m0N004F000I00kQ00Ef' +
    '00_03Pj0L05EH00L00O0j4000G019_00_00A3F007M000070_000C006300J00X00_000I00L_00F00W050Mx00_00000q00S04_' +
    'H00100_600Y00R000H00G0070B0B00b00T00D0A0L090300U00H00A900M00V000H00O0g0010F70I004AS0C0b0050000D0H800' +
    '0K10920QC00700L008T00T00O10Cb00BE06B2000I0E00100C0M0700A000056A00F00B010F00A000D00A00C000O00502B1009' +
    '00I0084F0B07E07D002K05000000000000004002027002010000010010000006000010000200000000010100107000010000' +
    '1000010100101001060000002200002100000101000070000100000002010000102000060000010000100000100101000060' +
    '0001000000000001001010000P0B0000U1000027000001000023000Fj00P00A7001000003300000B000B46000040JC000005' +
    '40010001000405009100000000A000001G909000H00003020000007000036000o003003500000000520000090003U00000I0' +
    '00000004D00B00802005V0000900000000060000000000024400202000000000000000000000000000000000000000000000' +
    '00000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 06.lrc 歌詞）：時間、段落名、光環重力感、藍白風浪強度、風速推進、無框微光散開度
  const cues = [
    [0,      'light',     0.55, 0.26, 0.30, 0.15], // 前奏／我看過一道光 被點亮
    [69.6,   'weight',    0.82, 0.45, 0.42, 0.22], // 這是我的重量 這是我的迴響
    [83.0,   'sea',       0.72, 0.85, 0.62, 0.35], // 海一般的眼淚／沙一般的願望／追不完的浪花
    [123.1,  'dream',     0.62, 0.48, 0.38, 0.25], // 我做過一個夢 真的美
    [177.6,  'sea2',      0.78, 0.90, 0.68, 0.42], // 第二段副歌：海與浪花 在也不在
    [203.4,  'wind',      0.85, 0.95, 0.96, 0.55], // 我是一陣風不停下就不會散／全向妳出發
    [272.8,  'climax',    0.95, 1.00, 1.00, 0.68], // 快跟我說妳要什麼／情緒大爆發
    [352.9,  'frameless', 0.45, 0.58, 0.42, 1.00], // 我看著一幅畫 沒了框 多閃亮（無框銀藍餘暉）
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
    const blend = smooth((time - cur[0]) / 2.6);

    const lowRaw = sampleTrack(HUE_WEIGHT_AUDIO.low, time, 0.08);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.48);
    const sparkRaw = sampleTrack(HUE_WEIGHT_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 72 BPM 沉穩低頻重拍偵測
    const recentLow = (
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.34), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.68), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 1.02), 0.08)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.48 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，從重力光環向外推出同心迴響波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 11); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.35) continue;
      const rise = sampleTrack(HUE_WEIGHT_AUDIO.low, at, 0.08) - sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, at - 0.28), 0.08);
      const vis = smooth(age / 0.14) * (1 - smooth((age - 0.35) / 0.95));
      const w = clamp((rise - 0.022) * 7.2) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.30);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      gravity: lerp(prev[2], cur[2], blend),
      tide: lerp(prev[3], cur[3], blend),
      wind: lerp(prev[4], cur[4], blend),
      frameless: lerp(prev[5], cur[5], blend),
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
  // 1. 全畫面牆面材質（方案 C：光環重力波 × 藍白絲綢風浪 × 銀藍微光流沙）
  // ---------------------------------------------------------------------------
  function buildWeightWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uFlowPhase: { value: 0 },
        uHaloPhase: { value: 0 },
        uGravity: { value: 0.6 },
        uTide: { value: 0.4 },
        uWind: { value: 0.4 },
        uFrameless: { value: 0.2 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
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
        uniform float uFlowPhase;
        uniform float uHaloPhase;
        uniform float uGravity;
        uniform float uTide;
        uniform float uWind;
        uniform float uFrameless;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // 3 層旋轉 FBM（絲綢風浪與潮汐紋理，極省 GPU、60fps 流暢）
        float silkFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.04 + vec2(2.7, 1.4);
            a *= 0.50;
          }
          return v;
        }

        // 單層順風飄散的閃爍銀色流沙（帶微細星芒十字閃光，一閃一閃發光！）
        // 回傳 vec2(metallicBase, sparkleFlash)
        vec2 sandLayer(vec2 wp, float gridScale, float speedMul, float densityCut, float flowPhase, float t) {
          vec2 sp = vec2(
            wp.x * gridScale - flowPhase * speedMul,
            (wp.y - wp.x * 0.14) * gridScale + sin(wp.x * 3.6 - flowPhase * 0.85) * 0.95
          );
          vec2 cell = floor(sp);
          vec2 f = fract(sp) - 0.5;
          float r1 = hash21(cell);
          if (r1 < densityCut) return vec2(0.0);
          vec2 jitter = vec2(hash21(cell + 19.3), hash21(cell + 47.1)) - 0.5;
          vec2 d = f - jitter * 0.64;

          // 每顆銀沙獨立的「一閃一閃」高反差閃爍節奏
          float speed = 3.2 + fract(r1 * 13.7) * 4.8;
          float wave = 0.5 + 0.5 * sin(t * speed + r1 * 57.0);
          float flash = pow(wave, 3.8); // 明顯一閃一閃發光峰值！

          // 銀沙微粒本體（略微隨風拉伸）
          vec2 dGrain = vec2(d.x * 0.68, d.y * 1.22);
          float dist = length(dGrain);
          float sz = mix(0.052, 0.098, fract(r1 * 17.3));
          float grain = smoothstep(sz, sz * 0.16, dist) * (0.35 + 0.65 * wave);

          // 閃光峰值時綻放細緻微距銀白星芒（半徑縮為原本三分之一，更精緻如細沙微閃）
          float starH = exp(-abs(d.y) * 78.0) * exp(-abs(d.x) * 19.5);
          float starV = exp(-abs(d.x) * 78.0) * exp(-abs(d.y) * 19.5);
          float coreGlow = exp(-dot(d, d) * 430.0);
          float sparkle = (starH + starV + coreGlow * 1.35) * flash;

          return vec2(grain, sparkle);
        }

        // 俐落風切絲帶：纖細清晰核心＋柔和氣流尾韻
        float windRibbon(vec2 uv, float baseY, float freq, float phaseMul, float amp, float coreW, float haloW, float flowPhase, float turb) {
          // 微微向右上吹拂的動態斜度
          float tilt = (uv.x - 0.5) * 0.16;
          float wave = sin(uv.x * freq - flowPhase * phaseMul) * amp
                     + cos(uv.x * (freq * 0.52) - flowPhase * (phaseMul * 0.68) + 1.3) * (amp * 0.45)
                     + (turb - 0.5) * 0.055;
          float dy = uv.y - (baseY + tilt + wave);
          // 沿 X 軸自然明暗斷續，像一陣陣吹過的風線而非死板長條
          float gustEnvelope = 0.42 + 0.58 * sin(uv.x * 2.6 - flowPhase * (phaseMul * 0.55) + baseY * 14.0);
          float core = exp(-pow(dy / coreW, 2.0));
          float halo = exp(-pow(dy / haloW, 2.0)) * 0.34;
          return (core * 0.92 + halo) * (0.45 + 0.85 * turb) * clamp(gustEnvelope, 0.18, 1.0);
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          // 重力光環中心：柔和懸浮於 CD 後上方，隨「重量」微微下沉與呼吸托起
          float weightSink = sin(uHaloPhase * 0.65) * 0.020 - uPulse * 0.024;
          vec2 haloCenter = vec2(
            0.50 + sin(uHaloPhase * 0.32) * 0.032,
            (uAspect < 1.0 ? 0.74 : 0.72) + weightSink
          );
          vec2 hp = (vUv - haloCenter) * asp;
          float r = length(hp);

          // 2) 重力微彎力場：光環與迴響波輕微壓彎周圍的風線與流沙
          float echoRadius = 0.14 + uWavePos * (uAspect < 1.0 ? 0.54 : 0.82);
          float echoRing = exp(-pow((r - echoRadius) / (0.022 + 0.020 * uWavePos), 2.0)) * uWaveEnergy;
          float gravLens = exp(-r * r * 5.8) * (0.028 + 0.035 * uPulse) + echoRing * 0.032;
          vec2 warpedUv = vUv - (hp / max(r, 0.08)) * gravLens;

          // 3) 各向異性水平拉絲風場（橫向拉長、縱向收細，呈現俐落風吹絲縷質感！）
          vec2 wp = (warpedUv - vec2(0.5, 0.68)) * asp;
          vec2 windUv = vec2(wp.x * 1.15 - uFlowPhase * 1.35, wp.y * 5.4 + sin(wp.x * 2.2 - uFlowPhase * 0.7) * 0.35);
          float q1 = silkFbm(windUv);
          float q2 = silkFbm(windUv * 1.55 + vec2(q1 * 1.45 - uFlowPhase * 0.45, 0.6));

          // 5 道俐落錯落的藍白風浪線條（主風線纖細銳利 + 柔霧氣流陪襯）
          float beatAmp = 0.028 * uPulse + 0.024 * uWaveEnergy;
          float wSoft = mix(1.0, 2.2, uFrameless);
          float r1 = windRibbon(warpedUv, 0.64, 4.6, 1.35, 0.036 + beatAmp, 0.0085 * wSoft, 0.042 * wSoft, uFlowPhase, q2);
          float r2 = windRibbon(warpedUv, 0.71, 3.8, 1.12, 0.044 + beatAmp, 0.0110 * wSoft, 0.052 * wSoft, uFlowPhase + 1.2, q1);
          float r3 = windRibbon(warpedUv, 0.77, 5.4, 1.52, 0.032 + beatAmp, 0.0075 * wSoft, 0.036 * wSoft, uFlowPhase + 2.5, q2);
          float r4 = windRibbon(warpedUv, 0.83, 3.2, 0.96, 0.040 + beatAmp, 0.0100 * wSoft, 0.048 * wSoft, uFlowPhase + 3.8, q1);
          float r5 = windRibbon(warpedUv, 0.89, 4.8, 1.28, 0.028 + beatAmp, 0.0080 * wSoft, 0.038 * wSoft, uFlowPhase + 5.1, q2);

          float ribbonSharp = clamp(
            (r1 * 0.88 + r2 * 0.95 + r3 * 0.82 + r4 * 0.78 + r5 * 0.70) * (0.58 + 0.48 * uTide + 0.38 * uPulse),
            0.0, 1.35
          );
          // 細緻風絲微紋（讓風帶之間有空氣流動的微弱斜向氣絲）
          float airStreaks = smoothstep(0.56, 0.88, q2) * 0.24 * (0.45 + 0.55 * uWind + 0.35 * uPulse);
          float silkField = clamp(ribbonSharp + airStreaks, 0.0, 1.45);

          // 4) 俐落銀藍重力光環與同心迴響波（纖細光環＋柔暈，不搶走風線清晰度）
          float haloR = (uAspect < 1.0 ? 0.20 : 0.25) + 0.032 * uPulse + 0.04 * uFrameless;
          float ringCore = exp(-pow((r - haloR) / mix(0.012, 0.085, uFrameless), 2.0)) * (0.42 + 0.38 * uGravity + 0.36 * uPulse);
          float ringSoft = exp(-pow((r - haloR) / mix(0.042, 0.140, uFrameless), 2.0)) * (0.18 + 0.20 * uGravity);
          float haloRing = ringCore + ringSoft;
          float innerGlow = exp(-r * r / (0.055 + 0.08 * uFrameless)) * (0.14 + 0.24 * uFrameless + 0.18 * uPulse);
          float echoVis = echoRing * (0.58 + 0.42 * uGravity);

          // 5) 三層大量飄散的純銀色微光流沙（帶一閃一閃星芒閃光！）
          vec2 sandNear = sandLayer(wp, 17.0, 4.2, 0.54, uFlowPhase, uTime);
          vec2 sandMid  = sandLayer(wp + vec2(0.37, 0.19), 26.0, 3.1, 0.50, uFlowPhase, uTime * 1.15);
          vec2 sandFar  = sandLayer(wp + vec2(0.71, 0.43), 38.0, 2.2, 0.54, uFlowPhase, uTime * 0.85);

          float sandGrain = clamp(sandNear.x * 0.95 + sandMid.x * 0.78 + sandFar.x * 0.60, 0.0, 1.35);
          float sandFlash = clamp(sandNear.y * 1.15 + sandMid.y * 0.92 + sandFar.y * 0.68, 0.0, 1.60);

          float sandEnv = 0.52 + 0.48 * clamp(silkField, 0.0, 1.0);
          float grainVis = sandGrain * sandEnv * (0.37 + 0.32 * uSpark + 0.20 * uPulse + 0.22 * uFrameless);
          float flashVis = sandFlash * (0.37 + 0.72 * uSpark + 0.34 * uPulse + 0.26 * uFrameless);

          // 6) 色彩合成：極淡冷霧藍底襯托「純白俐落風帶」＋「B 藍重力光環」＋「一閃一閃純銀流沙」
          vec3 mistBg      = vec3(0.91, 0.94, 0.98); // 冷藍薄霧襯托白色風帶
          vec3 haloBlue    = vec3(0.35, 0.52, 0.82); // B 藍重力光環與迴響波
          vec3 pureWhite   = vec3(1.00, 1.00, 1.00); // 純白風帶
          vec3 silverMetal = vec3(0.56, 0.58, 0.62); // 純銀色流沙金屬本體（零藍偏）
          vec3 silverGlint = vec3(1.00, 1.00, 1.00); // 一閃一閃亮銀白星芒

          // 先鋪極淡薄霧＋B 藍重力光環
          vec3 col = mistBg;
          float a = 0.36;

          float haloMix = clamp(haloRing * 0.36 + innerGlow * 0.16 + echoVis * 0.34, 0.0, 0.52);
          col = mix(col, haloBlue, haloMix);
          a = clamp(a + haloMix * 0.35, 0.0, 0.62);

          // 疊上純白俐落風帶（白色絲帶在淡藍霧與光環上自然透亮發光！）
          float whiteWind = clamp(silkField * 0.78, 0.0, 0.94);
          col = mix(col, pureWhite, whiteWind);
          a = clamp(a + whiteWind * 0.28, 0.0, 0.76);

          // 偶發珍珠母貝虹彩折光（約每 14 秒在重力迴響波與風切絲帶上短暫流過七彩再恢復純白冷藍）
          float rbGate = smoothstep(0.70, 0.94, sin(uTime * 0.44 + 0.8));
          vec3 pearlRainbow = 0.64 + 0.36 * cos(vUv.x * 5.6 + r * 6.5 - uFlowPhase * 1.4 + vec3(0.0, 2.094, 4.188));
          float rbMask = clamp((r2 * 0.65 + r3 * 0.55 + echoVis * 0.85 + haloRing * 0.35) * rbGate, 0.0, 0.72);
          vec3 pearlEdge = mix(vec3(0.85, 0.91, 0.97), pearlRainbow, 0.47);
          col = mix(col, pearlEdge, rbMask * 0.58);
          a = clamp(a + rbMask * 0.20, 0.0, 0.84);

          // 疊上純銀色流沙金屬顆粒（清楚的銀灰微粒質感）
          float gMix = clamp(grainVis * 0.72, 0.0, 0.78);
          col = mix(col, silverMetal, gMix);
          a = clamp(a + gMix * 0.32, 0.0, 0.86);

          // 最後疊上一閃一閃的亮銀白星芒高光（真正發光閃爍！）
          float fMix = clamp(flashVis * 0.92, 0.0, 0.98);
          col = mix(col, silverGlint, fMix);
          a = clamp(a + fMix * 0.38, 0.0, 0.95);

          gl_FragColor = vec4(col, a * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildWeightWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-weight-wall';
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
      flowPhase: 0,
      haloPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡冷白微光基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueWeight = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.frameless > 0.6 ? '#f5f9ff' : '#f4f7fc');
    g.addColorStop(0.55, '#f7f9fc');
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
  window.__syncHueWeightScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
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
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 快攻（~55ms）慢收（~320ms）音訊包絡：平時溫柔流動，72 BPM 節奏落下時沉穩彈性呼應
    const atk = 1 - Math.exp(-dt / 0.055);
    const rel = 1 - Math.exp(-dt / 0.32);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：3:23「我是一陣風 不停下就不會散」風勢拖尾加速；5:52「一幅畫 沒了框 多閃亮」無框珍珠母貝彩虹全面浮現！
    const windRush = smooth((s.time - 203.0) / 3.0) * (1 - smooth((s.time - 270.0) / 4.0));
    const framelessGlow = smooth((s.time - 352.0) / 3.5);

    // 單調遞增累積相位：藍白風浪與銀藍流沙永遠平順順風吹拂、絕不跳格或倒退
    const motionScale = s.reduced ? 0.32 : 1.0;
    r.flowPhase += dt * (0.62 + 0.65 * s.wind + 0.85 * windRush + 0.68 * r.smoothPulse + 0.32 * r.smoothWave) * motionScale;
    r.haloPhase += dt * (0.68 + 0.42 * r.smoothPulse + 0.55 * framelessGlow) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.32 : s.time;
    wu.uFlowPhase.value = r.flowPhase;
    wu.uHaloPhase.value = r.haloPhase;
    wu.uGravity.value = s.gravity * (1 - 0.35 * framelessGlow);
    wu.uTide.value = s.tide;
    wu.uWind.value = clamp(s.wind + 0.45 * windRush);
    wu.uFrameless.value = clamp(Math.max(s.frameless, framelessGlow));
    wu.uPulse.value = r.smoothPulse;
    wu.uSpark.value = r.smoothSpark;
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();
