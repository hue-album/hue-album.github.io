// Measured from audio/09.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_DEVOUR_AUDIO = {
  low:
    '0000000000000000005636684201314618111347777700141361B11126578366112446499795879835413132021997557668' +
    '5401214629111255747720021462A11115899468011435687786698855A3155aMNVNLKwXaopY-ThhaVyjYbndTrbWlxWtXaob' +
    'XxgcZqYOySWVuWwUcmYZwlbUsVWybZooSwYZpVMoiSQpRUtdUppSsWXoZYyhXXtcarXZvtVsXZqZXvgaJnZPvWYroWuQcsTQvlVT' +
    'sVWpTZjoSTfbmVPOqaOQNZjVD98pO592ayHFUeOUQiJ7Q6rE6M2vpCHTcPmKbVGKIwPLIFyq99QhJHMjMEUBpLGT6_rLNSfPPNmU' +
    'G87sT683yxBERgLMQcL8bAgO7W6wtOLQeJuJdWJEJrQCHA_oDCRhEQJcOUVOrXHSQuCLYVATvNZWLE9iVL72upEBSjLPPaQFhNdM' +
    '5QMvjPKQePsSaYN9DaTK82ymAARiJOKhMAeGgVESQwrOORhSTUXbG97bU862wlEPWlRKMaQ9fHdV8U6wjD8XdLpMUYGADfSD72wk' +
    'KUUpIEKVYcPQlSSSRvnTP8aIKLTYSoPQPTilQQTdlUVTOTZXquRNThlRWTQjTOpRUhT_WSRSwzTPQQnUQqVYpWsOPRUevPLfQWMR' +
    'vNObQVUPOWgpRRSehUSUQVWTtlPSYgpROSUkTTwTaUZSbROUZyuNkVXZP-NcVOsPPTatiLldUPbjKNRbTnpNYWVlQNaXaStQQTeZ' +
    'yqRdfV_URaZbSyQYRZMplPYdXwONYdiQvQRVhS_mQajX_8JcZfT_ZSVXTplQXeXvTQWaeSoOTbtWtuTYlZ_TZXdbUwWNRnUyoSVe' +
    'U-RSZeiUzQRcoUwqRVavrRLUXqPyXVVfN9AecF63xT8BWsPINPb6OHPS4N7rO99XmRNJJpRMMWZK66vR9WLoGINOh7MIQV8NDsRF' +
    '7SnHKNCmNC6KaH64tPDIVlMGMLh9TPGd3XDpU6KbqLFORqPJNNgOAIyTDEUlROPPglKNYKZNNwVNKOuPRSJoQNHUZNNInLOaUlNO' +
    'ULoXRJNjPJKiMObTqLQSXmbNMUcURSsRTOPqWUWKmUVMVYQSQjRScYoSVRKoYUMQbLLJkLIVVjTUTKnSVMMdNLKiSQaXjWKWRmVS' +
    'QSdVTShSSeYgWUVRjjQgWPiOiaQN8FKJI78mNtUWVVyjPcTdxSTVVTwNphWTVrtOXaRyTNkaPtPxWXTTRwmbVkRTScZT_PQUYYVR' +
    'kfSRkJQNWZNnMNQXROvpRVSZ_MOTPTlQmbbXTwpPQZT_ONfcWsRSPbNRQwnSWiSXTZbSwOngaUT_fTPbnMobTRUwTqXOSRtkJKbB' +
    'rFD9IWxrSdPHLvnGKbGtFKRUMyrQVY97_nFIfAsNHBFKmjDYaPV_iJNYhnA558DxnROWE8xmHEhCxF8GMIwmKOTFG_iMEjBvGKXS' +
    'Jw-KTUB6znHIdDsKICFJxtNPRMTypQCPycUcSGF-WhTZohxXeNPhneoOLK_PKJEJ855666785887356956F86575786377IBJRQP' +
    'OOSRPPMOPMLLLKIFDDEFAKEnbHIwNOcaKXlPZPTDtMYqFGwOOdTSOwXeRVFuQVoGJyFQbUGJ_RZOXFwLVfECyJJYWWW_RXZNIzNk' +
    'UWYTjYIZcO-SdSbGrNXkOTyOGYV8O_QcOXOtLvbRcOMoePRT_HbPaHnPxhLQuHKpNQLuNePOwKiTSgLrNYUTmHxRTWWVRmfWQUV_' +
    'TTYQVsQahkQQrgcWZQtXWVtQvPTZaXRQiccWxRSOaqYuRWVaUQrbajSoNOQUdQsNLWXVRlcWTXe_QNXLOmRYflVSjaXSMMtPJIzR' +
    'uTUbXVPNUeeQwWOYTmMwMRUiJMrWbNjJMI9KONprYVoQtQWbigQvXXhS_mqZZtRsVbjhgsbabepffxZUrQoQXcifPlORfXqjhWcv' +
    'PvLWfermWZW_OTptRQsOpXfmtYUpiRbeahcRYuQoOZghjOdQQvTOjwWPtQpXfrnTvifTebeslViySnPVTddkVbfTkcUD31100000' +
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
  spark:
    '000000000000000000G0100P000709700450140000E700A07080303700000900070B102004040000D00080H001300130000I' +
    '500C076204410500109400C044502009000006100706800205020050550050V600F004A0007A1003I004060080000A600410' +
    '002070000600450300A00007010700215502020900H01424000E0070A0111200080000C0060H006029001G00076001205003' +
    '01054000502032070040200000EA01020G9DC0000J00D0Q000C0RL00D00060000K00080202060B080050I000G0A000813050' +
    '08BE090R006906060N00PF8020B0NP018040W0022D700D000031050500009000780620F000A00JJT080000290H0I7500R0N0' +
    '00G0AQ7L0081400C0K000I20001707030040D000B1500050B0200IA0000C0018B60T0N00B0F080I20Q00P000500J0H000N00' +
    '01590020B0L0308D013z0000C04F0001070020140_00020Aq0000530ED0085AA40000U0E04V00000007040089i0G1D40Y000' +
    '413120250600200C0_0000B0y000V0005S00OHM0C000750D0400A8000F_00003004009601020A0H03070E00G04I00J0K0900' +
    '203707070000G0100C0900270901000A000050110701260000T00063000090025000840020000A020400806M0300F00000F0' +
    '0710000D4020C0000500301000N002100O06A00B00H20W001J00b0970H000090X0602B00213107000619050200005200E001' +
    '00F040c0F00O001000I00I030G00M0D6050000D0F0I01000037060406F09010210412006000060A00034BW09Wl00Q0095601' +
    '0700e0J_0l0000S07000C00R00P0J0U000FD0TJ0F2U0G70V08F0208000090m0AYGK0v00D6A050100_000000A0170C020501N' +
    '07nV003006JJ0BP0LH03B00K04D0N0E0210A620A00200F050_0000440_000F00A500650L0X0002i0109I0B06506070003p0E' +
    'AD40q00060850700203050020wU00046OP0I0L004140GAF10A0010G003405m0050m00000009090100BA060002H00_M00R700' +
    '800402A0Q08_000CB0L80000390703Ja008F00J00EQ802N00K0T0CG0190002720I00WI00VY01100100B70_03000280000100' +
    '0D0200TeB00N70G2j0f0F07A0F0H00OY09m0300e00000020900B7n0P00F00230403000600040030B80006002054004006014' +
    '1300001026005009025200B00L00K003B060070620007054001B07040400010B064100D040200380016070400E051400D002' +
    '070H0000C2D0080340A0308040090905010010290J0000W060060210005007001C0E00101040430l0E017040414080000420' +
    'XT00050Cy0O0H0009B00C0O0M0000G0046R0E00039060080c60i8F0g008004B2000701204208H_0303ECk04D90109200OK50' +
    '90009R0B0800U0040OR00000E4000J050J0001350Pa0U0n000YG008j0004s0Jq000m000070_0020Ey00000G0CV000N000Er0' +
    '0Mj00y00F0_0D2000S_000FF00Sn00Cl0000_02_0X08Y000O0-0010Z8C000004jb040U0000_00Rd00jZ0002B_Hh000000001' +
    '010101010000000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 09.lrc 歌詞）：時間、段落名、吞沒融合度、膨脹張力、二向色虹彩邊光強度
  const cues = [
    [0,      'spread',   0.32, 0.35, 0.28], // 前奏／明明說好別再擴散、偏偏蔓延開來
    [59.6,   'invade',   0.65, 0.62, 0.52], // 來 狠狠扎進肉裡、慢慢入侵到底
    [76.3,   'meInYou1', 0.92, 0.88, 0.85], // 副歌一：啃著我 一口一口把我消化成新的世界 活在你裡面
    [116.5,  'whisper',  0.48, 0.45, 0.40], // 主歌二：緊緊把我含在嘴裡、熟悉的慢動作
    [153.5,  'meInYou2', 0.94, 0.92, 0.88], // 副歌二：緩緩地吞沒、活在你裡面
    [222.5,  'climax',   1.00, 1.00, 1.00], // 終段：啃著我／狠狠扎進肉裡 牢牢佔據神經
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
    const blend = smooth((time - cur[0]) / 2.4);

    const lowRaw = sampleTrack(HUE_DEVOUR_AUDIO.low, time, 0.07);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_DEVOUR_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 108 BPM 催眠低頻脈動偵測
    const recentLow = (
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.28), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.56), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.84), 0.07)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.50 * Math.max(0, low - recentLow));
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      merge: lerp(prev[2], cur[2], blend),
      swell: lerp(prev[3], cur[3], blend),
      dichroic: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（NASA SXS 雙黑洞合併：16 階液態聲波邊界 + 即時鼓點重力波環 + 吞嚥引力脈動 + 漩渦吸波共振）
  // ---------------------------------------------------------------------------
  function buildDevourWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uOrbitPhase: { value: 0 },
        uInflowPhase: { value: 0 },
        uCyclePhase: { value: 0 },
        uMerge: { value: 0.5 },
        uMergerBurst: { value: 0 },
        uSwell: { value: 0.5 },
        uDichroic: { value: 0.5 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uHigh: { value: 0 },
        uKick: { value: 0 },
        uShockR: { value: new THREE.Vector4(9, 9, 9, 9) },
        uShockA: { value: new THREE.Vector4(0, 0, 0, 0) },
        uSpec: { value: new Float32Array(16) },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uOrbitPhase;
        uniform float uInflowPhase;
        uniform float uCyclePhase;
        uniform float uMerge;
        uniform float uMergerBurst;
        uniform float uSwell;
        uniform float uDichroic;
        uniform float uBass;
        uniform float uMid;
        uniform float uHigh;
        uniform float uKick;
        uniform vec4 uShockR;
        uniform vec4 uShockA;
        uniform float uSpec[16];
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

        // 3 層旋轉脊狀 FBM（銳利絲縷狀電漿吸積紋理，60fps 極省 GPU）
        float filamentFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            float n = vnoise(p);
            v += a * (1.0 - abs(n * 2.0 - 1.0));
            p = rot * p * 2.08 + vec2(3.1, 1.7);
            a *= 0.50;
          }
          return v;
        }

        // 二維旋轉工具（純向量旋轉，徹底杜絕 +-PI 水平接縫）
        vec2 rot2d(vec2 v, float ang) {
          float c = cos(ang), s = sin(ang);
          return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
        }

        // 平滑連續取樣 16 階對數頻譜（僅用常數索引，相容 WebGL1/WebGL2 且呈現流體有機曲線）
        float sampleSpec(float u) {
          float x = clamp(u, 0.0, 1.0) * 15.0;
          float sum = 0.0;
          float wSum = 0.0;
          for (int i = 0; i < 16; i++) {
            float d = x - float(i);
            float w = exp(-0.85 * d * d);
            sum += uSpec[i] * w;
            wSum += w;
          }
          return sum / max(wSum, 1e-4);
        }

        // 平滑最小值函式（Smooth Minimum）：讓兩顆黑洞的事件視界真正拉出黑色引力頸、融合成花生形共同視界
        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        // 單顆黑洞專屬 Gargantua 真實相對論光學結構：
        // x = 重力透鏡上下彎折光拱（後側吸積盤光線繞過黑洞上下方）
        // y = 斜向赤道吸積光帶（橫切黑洞正前方，具高速纖維絲縷與聲波熱浪）
        // z = 都卜勒單側增亮權重（左側逼近端更熾白、右側遠離端呈暖銅琥珀）
        vec3 gargantuaHalo(vec2 q, float rBH, float phase, float seed, float shockWarp, float specGain) {
          float r = length(q) + shockWarp;
          vec2 uDir = q / max(length(q), 1e-4);

          // 1) 重力透鏡上下彎折光拱（外圍漩渦隨旋律 uMid 與 16 階即時頻譜產生立體徑向起伏與呼吸張縮！）
          float logR = log(max(r, rBH * 0.65));
          vec2 sDir = rot2d(uDir, 1.95 / (r + 0.13) - phase * 0.88);
          float rFreq = logR * 10.5 + phase * 1.45;
          float a1 = filamentFbm(sDir * 2.35 + vec2(rFreq + seed, -phase * 0.34));
          float a2 = filamentFbm(sDir * 4.65 + vec2(rFreq * 1.58 + seed + 2.9, phase * 0.28));
          float archFibers = pow(clamp(a1 * 0.56 + a2 * 0.54, 0.0, 1.25), 1.38);

          // 旋律頻譜映射到外圍漩渦 360° 方位角（純向量點積零接縫），帶動外圈光拱波浪式起伏！
          vec2 melAxis = vec2(cos(phase * 0.42 + seed), sin(phase * 0.42 + seed));
          float melU = 0.5 + 0.5 * dot(uDir, melAxis);
          float melSpec = sampleSpec(melU);
          float melLift = (melSpec - 0.12) * rBH * (0.46 + 0.38 * uMid) + sin(dot(uDir, melAxis) * 6.0 - phase * 2.4) * rBH * 0.08 * uMid;
          float rMel = r - melLift - rBH * (0.18 * uMid + 0.10 * uKick);

          // 聲波沿光拱與螺旋徑向高速奔騰的熱浪共振
          float waveCoord = abs(fract(logR * 0.50 + phase * 0.24 + seed * 0.05) * 2.0 - 1.0);
          float acousticWave = sampleSpec(waveCoord);
          archFibers *= (0.72 + 1.05 * acousticWave * specGain) * (0.78 + 0.42 * melSpec);

          // 上方重力透鏡主拱 + 下方重力透鏡副拱 + 外圍旋律呼吸光暈（柔化脈動，護眼不閃爍）
          float archBreath = 1.0 + 0.16 * uMid + 0.07 * uKick;
          float innerGap = smoothstep(rBH * 1.04, rBH * 1.18, r);
          float upperArch = exp(-pow((rMel - rBH * 1.44) / (rBH * 0.54 * archBreath), 2.0)) * smoothstep(-rBH * 0.32, rBH * 0.24, q.y);
          float lowerArch = exp(-pow((rMel - rBH * 1.28) / (rBH * 0.34 * archBreath), 2.0)) * smoothstep(rBH * 0.20, -rBH * 0.20, q.y) * 0.78;
          float outerHaze = exp(-pow((rMel - rBH * (1.76 + 0.14 * uMid)) / (rBH * 0.88 * archBreath), 2.0)) * (0.28 + 0.20 * uMid + 0.16 * melSpec);
          // 保留明暗絲縷間隙，避免整片糊成單色塊
          float lensedArch = (upperArch + lowerArch + outerHaze) * innerGap * (0.22 + 1.18 * archFibers) * (0.86 + 0.24 * uMid);

          // 2) 斜向赤道吸積光帶（橫切黑洞正前方，明顯絲帶狀聲波上下擺動，流暢不刺眼）
          float beltWave = sampleSpec(abs(fract(abs(q.x) * 1.45 - phase * 0.30) * 2.0 - 1.0));
          float xNorm = abs(q.x) / max(rBH, 0.02);
          float ribbonEnv = 0.65 + 0.55 * smoothstep(0.4, 2.6, xNorm);
          float primarySway = sin(q.x * 9.5 - phase * 3.2 + seed * 0.7) * rBH * (0.36 + 0.26 * uMid + 0.20 * uKick) * (0.45 + 0.85 * beltWave);
          float secondaryRipple = sin(q.x * 18.0 - phase * 5.0 - seed) * rBH * (0.12 + 0.10 * uKick) * beltWave;
          float acousticDisp = (primarySway + secondaryRipple) * ribbonEnv;
          float yCurve = q.y + 0.040 * rBH * exp(-pow(q.x / (rBH * 1.55), 2.0)) + acousticDisp;
          float beatFlare = 1.0 + 0.14 * uKick + 0.08 * uBass;
          float beltThickness = rBH * (0.105 + 0.032 * smoothstep(1.2, 4.0, xNorm)) * (1.0 + 0.10 * uKick);
          float beltCore = exp(-pow(yCurve / beltThickness, 2.0));
          float beltFlare = exp(-pow(yCurve / (rBH * 0.32 + abs(q.x) * 0.048), 2.0)) * 0.54;
          // 以柔和高斯漸隱取代尖銳三角切尾
          float beltSpan = exp(-pow(xNorm / (3.15 + 0.24 * uKick), 2.2));

          // 高拉伸比橫向高速電漿絲縷（還原《星際效應》清晰拉絲紋理，不糊成實心長條）
          float flowX = (q.x + shockWarp * 1.6) * 5.2 - phase * 2.75 + seed;
          float flowY = yCurve * 34.0;
          float b1 = filamentFbm(vec2(flowX * 0.30, flowY * 0.34));
          float b2 = filamentFbm(vec2(flowX * 0.68 + 4.3, flowY * 0.72 - phase * 0.38));
          float beltFibers = pow(clamp(b1 * 0.56 + b2 * 0.54, 0.0, 1.25), 1.62);

          float innerHeat = exp(-pow(xNorm / 1.85, 2.0));
          float frontBelt = (beltCore * (0.34 + 0.42 * innerHeat) + beltFlare * 0.30 + (beltCore * 0.96 + beltFlare * 0.74) * beltFibers) * beltSpan * beatFlare * (0.78 + 0.90 * beltWave * specGain);

          // 相對論都卜勒單側增亮（左側朝鏡頭旋轉更熾白、右側遠離端呈暖琥珀／深海藍）
          float doppler = smoothstep(rBH * 2.5, -rBH * 1.8, q.x);
          float dopplerBoost = 0.62 + 0.68 * pow(doppler, 1.35);

          return vec3(lensedArch * dopplerBoost, frontBelt * dopplerBoost, doppler);
        }

        // 單顆黑洞專屬吸入微細星塵（沿重力透鏡與赤道光帶飛掠）
        float bhDust(vec2 q, float rBH, float phase, float seed) {
          float r = length(q);
          vec2 uDir = q / max(r, 1e-4);
          vec2 sDir = rot2d(uDir, 2.2 / (r + 0.12) - phase * 0.85);
          float logR = log(max(r, rBH * 0.65));
          vec2 dustCoord = sDir * 4.4 + vec2(logR * 5.6 + phase * 2.3 + seed, seed * 0.37);
          vec2 dc = floor(dustCoord);
          vec2 df = fract(dustCoord) - 0.5;
          float drnd = hash21(dc);
          return step(0.85, drnd) * smoothstep(0.13, 0.02, length(df)) * smoothstep(rBH * 3.8, rBH * 1.08, r);
        }

        // 黑洞 A：Gargantua 暖琥珀金黑體光譜（深焙銅煙 -> 熔岩琥珀橘 -> 暖香檳金 -> 熾熱奶油白）
        vec3 gargantuaWarmColor(float energy, float doppler) {
          vec3 espressoSmoke = vec3(0.24, 0.13, 0.09);
          vec3 burntCopper   = vec3(0.76, 0.34, 0.13);
          vec3 moltenAmber   = vec3(0.96, 0.62, 0.25);
          vec3 champGold     = vec3(1.00, 0.84, 0.54);
          vec3 creamWhite    = vec3(1.00, 0.97, 0.90);

          vec3 col = mix(espressoSmoke, burntCopper, smoothstep(0.06, 0.34, energy));
          col = mix(col, moltenAmber, smoothstep(0.28, 0.68, energy));
          col = mix(col, champGold, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, creamWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 黑洞 B：先前版本的高級冰霧藍黑體光譜（深靛藍 -> 鈷藍電漿 -> 冰霧青 -> 銀白高熱）
        vec3 gargantuaBlueColor(float energy, float doppler) {
          vec3 deepNavy   = vec3(0.11, 0.17, 0.36);
          vec3 cobaltBlue = vec3(0.22, 0.46, 0.86);
          vec3 iceCyan    = vec3(0.46, 0.78, 0.99);
          vec3 frostGlow  = vec3(0.76, 0.92, 1.00);
          vec3 iceWhite   = vec3(0.96, 0.99, 1.00);

          vec3 col = mix(deepNavy, cobaltBlue, smoothstep(0.06, 0.34, energy));
          col = mix(col, iceCyan, smoothstep(0.28, 0.68, energy));
          col = mix(col, frostGlow, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, iceWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 依雙黑洞勢能權重平滑混合暖琥珀金（A）與冰霧藍（B），融合時呈現冷暖雙色星蝕交融！
        vec3 dualGargantuaColor(float energy, float doppler, float blueMix) {
          return mix(gargantuaWarmColor(energy, doppler), gargantuaBlueColor(energy, doppler), clamp(blueMix, 0.0, 1.0));
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.76)) * asp;

          // 2) NASA SXS 雙黑洞合併週期：前奏維持雙核互繞，副歌高潮（uMerge > 0.7）＋ uMergerBurst 毫秒精準撞擊合體！
          float rawCycle = 0.5 + 0.5 * sin(uCyclePhase);
          float chorusLock = smoothstep(0.62, 0.92, clamp(uMerge, 0.0, 1.0));
          float mergeAmt = max(
            mix(smoothstep(0.55, 0.95, rawCycle) * 0.28, smoothstep(0.28, 0.88, rawCycle), chorusLock),
            clamp(uMergerBurst, 0.0, 1.0)
          );

          // 縮小黑洞尺寸與大幅柔化拍點拉近幅度，呈現深邃克制的引力呼吸（不劇烈彈跳）
          float maxSepX = uAspect < 1.0 ? 0.20 : 0.31;
          float maxSepY = uAspect < 1.0 ? 0.058 : 0.078;
          float beatPull = 1.0 - clamp(0.08 * uKick + 0.04 * uBass, 0.0, 0.14);
          float sepScale = pow(max(0.0, 1.0 - mergeAmt), 1.12) * beatPull;
          float orbAng = uOrbitPhase + mergeAmt * 1.35;
          vec2 bhA = vec2(cos(orbAng) * maxSepX * sepScale, sin(orbAng) * maxSepY * sepScale);
          vec2 bhB = -bhA * 0.92;

          // 雙黑洞縮小約 24%，並以極柔和幅度隨重拍微幅呼吸（不刺眼不彈跳）
          float baseR = uAspect < 1.0 ? 0.062 : 0.078;
          float rA = baseR * (1.00 + 0.16 * mergeAmt + 0.065 * uKick + 0.045 * uBass + 0.03 * uSwell);
          float rB = baseR * (0.84 + 0.15 * mergeAmt + 0.075 * uKick + 0.050 * uBass + 0.03 * uSwell);

          // 3) 統一雙黑洞事件視界距離場（Common Horizon SDF）
          vec2 dVecA = p - bhA;
          vec2 dVecB = p - bhB;
          float distA = length(dVecA);
          float distB = length(dVecB);
          float dA = distA - rA;
          float dB = distB - rB;

          float proximity = smoothstep(maxSepX * 1.35, 0.02, length(bhA - bhB));
          float kNeck = (0.042 + 0.095 * proximity + 0.082 * uKick + 0.038 * uBass) * (uAspect < 1.0 ? 0.82 : 1.0);
          float dBase = smin(dA, dB, kNeck);

          // 無接縫方位單位向量 ＋ 冷暖雙黑洞歸屬權重（0 = 暖金黑洞 A，1 = 冰藍黑洞 B）
          vec2 unitA = dVecA / max(distA, 1e-4);
          vec2 unitB = dVecB / max(distB, 1e-4);
          float wA = exp(-distA * 4.6);
          float wB = exp(-distB * 4.6);
          vec2 horDir = normalize(unitA * wA + unitB * wB + vec2(1e-5, 0.0));
          // 分開時左右冷暖截然分明；合體時透過方位角自然呈現半金半藍交融光環！
          float spatialBlue = wB / max(wA + wB, 1e-4);
          float mergedSplit = smoothstep(-0.35, 0.35, -dot(horDir, vec2(cos(orbAng), sin(orbAng))));
          float blueMix = mix(spatialBlue, mergedSplit, smoothstep(0.65, 0.98, mergeAmt) * 0.72);

          // 4) 強化版事件視界「16 階液態聲波邊界（Horizon Acoustic Ripples）」
          vec2 orbAxis = vec2(cos(orbAng), sin(orbAng));
          vec2 orbPerp = vec2(-orbAxis.y, orbAxis.x);
          float uAx = 0.5 + 0.5 * dot(horDir, orbAxis);
          float uPr = 0.5 + 0.5 * dot(horDir, orbPerp);
          float specAx = sampleSpec(uAx);
          float specPr = sampleSpec(uPr);
          float specLocal = specAx * 0.62 + specPr * 0.38;

          float fineWave = cos(dot(horDir, orbAxis) * 9.5 - uInflowPhase * 5.2) * (specAx - specPr) * (0.015 + 0.012 * uKick);
          float horizonRipple = ((specLocal - 0.12) * (0.032 + 0.028 * uKick + 0.015 * uMid) + fineWave);
          float horNear = exp(-pow(dBase / (baseR * 1.40), 2.0));

          float centerAng = atan(p.y, p.x);
          float ringdownGate = smoothstep(0.62, 0.96, mergeAmt) * (0.48 + 0.85 * uKick);
          float ringdown = cos(2.0 * (centerAng - orbAng) - uInflowPhase * 5.4) * (0.011 + 0.012 * uKick) * ringdownGate;
          float dMerged = dBase + ringdown - horizonRipple * horNear;

          // 5) 強化版真實鼓點觸發「4 組雙波峰重力聲波擴散環（主波＋跟隨餘波）」＋ 空間折射扭曲
          float shockGlow = 0.0;
          float shockWarp = 0.0;

          float dr0 = dBase - uShockR.x;
          shockGlow += (exp(-pow(dr0 / 0.017, 2.0)) + exp(-pow((dr0 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.x;
          shockWarp += sin(dr0 * 80.0) * exp(-pow(dr0 / 0.036, 2.0)) * uShockA.x * 0.056;

          float dr1 = dBase - uShockR.y;
          shockGlow += (exp(-pow(dr1 / 0.017, 2.0)) + exp(-pow((dr1 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.y;
          shockWarp += sin(dr1 * 80.0) * exp(-pow(dr1 / 0.036, 2.0)) * uShockA.y * 0.056;

          float dr2 = dBase - uShockR.z;
          shockGlow += (exp(-pow(dr2 / 0.017, 2.0)) + exp(-pow((dr2 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.z;
          shockWarp += sin(dr2 * 80.0) * exp(-pow(dr2 / 0.036, 2.0)) * uShockA.z * 0.056;

          float dr3 = dBase - uShockR.w;
          shockGlow += (exp(-pow(dr3 / 0.017, 2.0)) + exp(-pow((dr3 + 0.044) / 0.012, 2.0)) * 0.54) * uShockA.w;
          shockWarp += sin(dr3 * 80.0) * exp(-pow(dr3 / 0.036, 2.0)) * uShockA.w * 0.056;

          // 6) Gargantua 雙色（暖金 A ＋ 冰藍 B）外圍光環（加大赤道吸積盤立體傾角擺動幅度）
          float tiltAng = -0.31 + 0.14 * sin(orbAng * 0.75 + uInflowPhase * 0.16);
          vec2 qA = rot2d(dVecA, tiltAng);
          vec2 qB = rot2d(dVecB, tiltAng);
          float specGain = 0.90 + 0.65 * uMid + 0.65 * uKick;

          vec3 gA = gargantuaHalo(qA, rA, uInflowPhase, 0.0, shockWarp, specGain);
          vec3 gB = gargantuaHalo(qB, rB, uInflowPhase * 1.05, 5.1, shockWarp, specGain);

          float mergeNorm = 1.0 / (1.0 + 0.72 * proximity);
          float archA = gA.x * mergeNorm;
          float archB = gB.x * 0.94 * mergeNorm;
          float beltA = gA.y * mergeNorm;
          float beltB = gB.y * 0.94 * mergeNorm;
          float doppler = clamp((gA.z * wA + gB.z * wB) / max(wA + wB, 1e-4), 0.0, 1.0);

          // 飛掠星塵（隨高頻瞬態 uHigh 微閃）
          float dustDot = (bhDust(qA, rA, uInflowPhase, 0.0) + bhDust(qB, rB, uInflowPhase * 1.05, 4.7)) * mergeNorm * (0.48 + 1.35 * uHigh);

          // 7) 內圈「雙層極細白熱／冰白光子球細線」（隨重拍 uKick 明顯脈動銳化）
          float dRing1 = abs(dMerged - 0.0038);
          float dRing2 = abs(dMerged - 0.0155);
          float dopplerRim = 0.66 + 0.64 * pow(doppler, 1.25);

          float razorLine1 = exp(-pow(dRing1 / (0.0022 + 0.0010 * uKick + 0.0008 * specLocal), 2.0)) * (1.18 + 0.32 * uKick + 0.28 * uHigh);
          float razorLine2 = exp(-pow(dRing2 / 0.0034, 2.0)) * (0.46 + 0.15 * uKick + 0.16 * uMid);
          float innerGlow  = exp(-pow(dRing1 / 0.017, 2.0)) * (0.36 + 0.14 * uKick);
          float photonRing = (razorLine1 + razorLine2 + innerGlow) * dopplerRim;

          // 鼓點擴散重力聲波環（依冷暖勢能帶出更鮮明的金／藍雙色波紋）
          float shockRing = shockGlow * smoothstep(-0.01, 0.022, dBase) * (0.68 + 0.32 * doppler);

          // 8) 立體前後層次合成（分別著色暖金 A 與冰藍 B 再自然融合，色彩純淨不髒）
          float musicGain = 0.78 + 0.24 * uMid + 0.16 * uKick;
          float backA = clamp(archA * 1.04 * musicGain, 0.0, 1.9);
          float backB = clamp(archB * 1.04 * musicGain, 0.0, 1.9);
          float backExtra = clamp(dustDot * musicGain, 0.0, 1.2);
          float backEnergy = clamp(backA + backB + backExtra, 0.0, 2.0);

          // 偶發重力透鏡彩虹色散（每 15 秒自然泛起，且在副歌合體爆發時額外點亮七彩重力震波！）
          float rbGate = clamp(max(smoothstep(0.72, 0.95, sin(uTime * 0.42 + 1.4)), chorusLock * smoothstep(0.72, 0.98, mergeAmt) * 0.92), 0.0, 1.0);
          vec3 prismLensing = 0.62 + 0.38 * cos(dot(horDir, orbAxis) * 4.8 + dBase * 18.0 - uInflowPhase * 1.6 + vec3(0.0, 2.094, 4.188));

          vec3 colBackA = gargantuaWarmColor(backA * 0.88, gA.z);
          vec3 colBackB = gargantuaBlueColor(backB * 0.88, gB.z);
          vec3 colExtra = mix(dualGargantuaColor(backExtra * 0.95, doppler, blueMix), prismLensing, rbGate * 0.78);
          float wBackSum = max(backA + backB + backExtra, 1e-4);
          vec3 backCol = (colBackA * backA + colBackB * backB + colExtra * backExtra) / wBackSum;
          backCol = backCol / (vec3(0.88) + backCol * 0.22);
          float backAlpha = clamp(backEnergy * 0.66, 0.0, 0.84);

          // 半透明深炭灰雙黑洞共同事件視界（冰藍黑洞核心微帶深靛冷韻，暖金黑洞微帶炭褐）
          float coreMask = smoothstep(0.006, -0.006, dMerged);
          float coreDepth = clamp(-dMerged / max(baseR * 1.15, 0.02), 0.0, 1.0);
          vec3 coreEdgeCol = mix(vec3(0.17, 0.16, 0.19), vec3(0.13, 0.18, 0.26), blueMix);
          vec3 charcoalCore = mix(coreEdgeCol, vec3(0.04, 0.048, 0.072), pow(coreDepth, 0.74));

          vec3 col = mix(backCol, charcoalCore, coreMask);
          float alpha = max(backAlpha, coreMask * (0.76 + 0.12 * coreDepth));

          // 疊加「內圈雙色極細光子球細線」＋「前方橫切暖金／冰藍斜向赤道吸積光帶」
          float fBeltA = clamp(beltA * musicGain * 0.98, 0.0, 1.95);
          float fBeltB = clamp(beltB * musicGain * 0.98, 0.0, 1.95);
          float beltEnergy = clamp(fBeltA + fBeltB, 0.0, 2.0);
          float frontTotal = beltEnergy + photonRing * 0.90;

          vec3 colBeltA = gargantuaWarmColor(fBeltA * 0.88, gA.z);
          vec3 colBeltB = gargantuaBlueColor(fBeltB * 0.88, gB.z);
          vec3 colRim   = mix(dualGargantuaColor(photonRing * 0.95, doppler, blueMix), prismLensing, rbGate * 0.72);
          float wFrontSum = max(fBeltA + fBeltB + photonRing * 0.85, 1e-4);
          vec3 frontCol = (colBeltA * fBeltA + colBeltB * fBeltB + colRim * photonRing * 0.85) / wFrontSum;

          vec3 hotWhite = mix(vec3(1.00, 0.98, 0.93), vec3(0.95, 0.99, 1.00), blueMix);
          frontCol = mix(frontCol, hotWhite, clamp(razorLine1 * 0.56 + smoothstep(1.15, 1.85, beltEnergy) * 0.45, 0.0, 0.85));

          float frontMix = clamp(beltEnergy * 0.68 + photonRing * 0.66, 0.0, 0.95);
          col = mix(col, frontCol, frontMix);
          alpha = max(alpha, clamp(frontTotal * 0.64, 0.0, 0.91));

          // 獨立疊加「重拍重力震波環」（無論分開、融合中或合體成巨型黑洞，皆清晰穿透吸積光環向外擴散！）
          float shockVis = clamp(shockRing * (0.95 + 0.45 * mergeAmt), 0.0, 1.35) * (1.0 - coreMask);
          vec3 shockCol = mix(dualGargantuaColor(shockVis * 1.15, doppler, blueMix), hotWhite, 0.36);
          shockCol = mix(shockCol, prismLensing, rbGate * 0.65);
          col = mix(col, shockCol, clamp(shockVis * 0.72, 0.0, 0.85));
          alpha = max(alpha, clamp(shockVis * 0.78, 0.0, 0.88));

          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92) * bottomFade * uOpacity);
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

    const wallMat = buildDevourWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-devour-wall';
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
      orbitPhase: 0.28,
      inflowPhase: 0,
      cyclePhase: -0.65,
      smoothBass: 0,
      smoothMid: 0,
      smoothHigh: 0,
      smoothKick: 0,
      smoothMotion: 0,
      beatDensity: 0,
      lastPulseMs: 0,
      tempoSpeed: 0.35,
      lastMergerCue: -1,
      avgBass: 0.22,
      prevBass: 0,
      prevLiveHigh: 0,
      beatKick: 0,
      lastBeatMs: 0,
      activeAge: 0,
      wasActive: false,
      shockR: [9, 9, 9, 9],
      shockA: [0, 0, 0, 0],
      shockNext: 0,
      specSmooth: new Float32Array(16),
      fftData: null,
    };
    return rig;
  }

  // 即時 Web Audio 16 階對數頻譜與低／中／高頻能量分析
  const SPEC_EDGES_HZ = [35, 52, 75, 110, 155, 220, 310, 440, 620, 880, 1250, 1750, 2450, 3400, 4700, 6400, 8800];

  function readLiveSpectrum(r) {
    const an = window.__hueAudioAnalyser;
    if (!an || !an.frequencyBinCount) return null;
    if (!r.fftData || r.fftData.length !== an.frequencyBinCount) {
      r.fftData = new Uint8Array(an.frequencyBinCount);
    }
    an.getByteFrequencyData(r.fftData);

    const sr = (an.context && an.context.sampleRate) || 48000;
    const binHz = sr / (an.fftSize || (an.frequencyBinCount * 2));
    const bandAvg = (loHz, hiHz) => {
      const i0 = Math.max(1, Math.floor(loHz / binHz));
      const i1 = Math.min(r.fftData.length - 1, Math.ceil(hiHz / binHz));
      if (i1 < i0) return 0;
      let sum = 0;
      for (let i = i0; i <= i1; i++) sum += r.fftData[i];
      return sum / ((i1 - i0 + 1) * 255);
    };

    const bins = new Float32Array(16);
    let total = 0;
    for (let k = 0; k < 16; k++) {
      const v = bandAvg(SPEC_EDGES_HZ[k], SPEC_EDGES_HZ[k + 1]);
      bins[k] = v;
      total += v;
    }
    if (total <= 0.008) return null;

    const low = (bins[0] + bins[1] + bins[2] + bins[3]) * 0.25;
    const mid = (bins[5] + bins[6] + bins[7] + bins[8] + bins[9] + bins[10]) / 6;
    const high = (bins[11] + bins[12] + bins[13] + bins[14] + bins[15]) * 0.20;
    return { low, mid, high, bins };
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡淡紫微白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueDevour = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.merge > 0.7 ? '#fcf6fb' : '#faf7fc');
    g.addColorStop(0.55, '#fbf9fc');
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
  window.__syncHueDevourScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wasActive = false;
        rig.activeAge = 0;
        rig.beatKick = 0;
        rig.smoothKick = 0;
        rig.shockA[0] = rig.shockA[1] = rig.shockA[2] = rig.shockA[3] = 0;
        rig.shockR[0] = rig.shockR[1] = rig.shockR[2] = rig.shockR[3] = 9;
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

    // 1) 結合即時 Web Audio 16 階對數頻譜與實測音軌（暫停／未播放時完全靜止不誤觸發震波！）
    const isAudioPlaying = !!(window.audioPlayer && !window.audioPlayer.paused && !window.audioPlayer.ended);
    const live = isAudioPlaying ? readLiveSpectrum(r) : null;
    const damp = s.reduced ? 0.30 : 1.0;

    let bassInstant = isAudioPlaying ? s.pulse : 0;
    let midTarget = isAudioPlaying ? clamp(s.low * 0.72 + s.swell * 0.28) : 0;
    let highTarget = isAudioPlaying ? s.spark : 0;

    // 進場首幀暖啟動：同步基準線與濾波狀態，徹底根除黑洞剛出現時的大幅跳動與抖動！
    if (!r.wasActive) {
      r.wasActive = true;
      r.activeAge = 0;
      const initLow = live ? clamp(live.low * 1.2 * damp) : bassInstant;
      r.prevBass = initLow;
      r.avgBass = Math.max(0.22, initLow);
      r.prevLiveHigh = live ? live.high : 0;
      r.beatKick = 0;
      r.smoothKick = 0;
      r.lastBeatMs = nowMs;
      r.shockA[0] = r.shockA[1] = r.shockA[2] = r.shockA[3] = 0;
      r.shockR[0] = r.shockR[1] = r.shockR[2] = r.shockR[3] = 9;
    } else {
      r.activeAge = Math.min(10, r.activeAge + dt);
    }

    // 進場前 0.85 秒平滑拉起聲波與拍點幅度，確保黑洞優雅浮現不劇烈抖動
    const enterRamp = smooth(r.activeAge / 0.85);

    const specAtk = 1 - Math.exp(-dt / 0.048);
    const specRel = 1 - Math.exp(-dt / 0.22);

    if (live) {
      const highHit = Math.max(0, live.high - r.prevLiveHigh);
      r.prevLiveHigh = lerp(r.prevLiveHigh, live.high, 0.30);

      // 有即時音訊頻譜時以真實低頻為主，避免靜音或輕柔段落誤觸發重拍震波
      const liveLowScaled = clamp(live.low * 1.25 * damp);
      bassInstant = live.low < 0.06 ? liveLowScaled : clamp(Math.max(s.pulse * 0.62, liveLowScaled));
      midTarget = clamp(Math.max(midTarget * 0.45, live.mid * 1.38 * damp));
      highTarget = clamp(Math.max(s.spark * 0.65, (live.high * 1.18 + highHit * 2.15) * damp));

      for (let k = 0; k < 16; k++) {
        const tilt = 1.0 + (k / 15) * 0.55;
        const targetBin = clamp(Math.pow(live.bins[k] * tilt, 0.92) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    } else {
      for (let k = 0; k < 16; k++) {
        const u = k / 15;
        const harmonic = 0.5 + 0.5 * Math.sin(u * 9.42 - s.time * 4.2 + k * 0.45);
        const lowPart = s.pulse * (1.0 - u) * 1.05;
        const midPart = s.low * Math.sin(u * Math.PI) * 0.90;
        const hiPart = s.spark * u * 1.10;
        const targetBin = clamp((lowPart + midPart + hiPart) * (0.68 + 0.48 * harmonic) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    }

    // 2) 自適應動態基準線 ＋ 精準上升沿鼓點偵測（僅在真實鼓點起音時觸發，杜絕持續音連環抖動）
    const baseRate = 1 - Math.exp(-dt / 1.6);
    r.avgBass += (bassInstant - r.avgBass) * baseRate;
    const bassFlux = Math.max(0, bassInstant - r.prevBass);
    const relBass = Math.max(0, bassInstant - r.avgBass * 0.85);
    r.prevBass = lerp(r.prevBass, bassInstant, 0.32);

    // 秒數劇情：1:16（副歌一）、2:33（副歌二）、3:42（終段）對齊歌詞瞬間引爆超大圈七彩重力震波環！
    const mergerMarks = [76.3, 153.5, 222.5];
    let hitMergerIdx = -1;
    if (isAudioPlaying) {
      for (let mi = 0; mi < mergerMarks.length; mi++) {
        if (s.time >= mergerMarks[mi] && s.time < mergerMarks[mi] + 1.2) {
          hitMergerIdx = mi;
          break;
        }
      }
    }
    if (hitMergerIdx >= 0 && r.lastMergerCue !== hitMergerIdx) {
      r.lastMergerCue = hitMergerIdx;
      const slot = r.shockNext % 4;
      r.shockNext = (r.shockNext + 1) % 4;
      r.shockR[slot] = 0.008;
      r.shockA[slot] = 0.88 * damp;
      r.beatKick = 0.72 * damp;
      r.lastBeatMs = nowMs;
    } else if (hitMergerIdx < 0) {
      r.lastMergerCue = -1;
    }

    // 嚴格門檻＋長冷卻（620ms / 950ms）：只在大重拍從容釋放波紋，徹底避免高頻連跳刺眼
    const onsetHit =
      isAudioPlaying &&
      r.activeAge > 0.40 && (
        (bassFlux > 0.058 && relBass > 0.065 && bassInstant > 0.34 && (nowMs - r.lastBeatMs > 620)) ||
        (s.merge > 0.62 && bassInstant > 0.62 && (nowMs - r.lastBeatMs > 950))
      );

    if (onsetHit) {
      r.lastBeatMs = nowMs;
      const slot = r.shockNext % 4;
      r.shockNext = (r.shockNext + 1) % 4;
      r.shockR[slot] = 0.008;
      r.shockA[slot] = clamp(0.50 + relBass * 0.95 + bassFlux * 1.10) * damp * enterRamp;
      r.beatKick = Math.max(r.beatKick, clamp(0.45 + relBass * 0.85 + bassFlux * 1.00) * damp * enterRamp);
    }

    // 推進最多 4 組雙波峰同時擴散淡出的重力聲波環（放慢速度與衰減，呈現慢動作深邃暈開感）
    for (let k = 0; k < 4; k++) {
      if (r.shockA[k] > 0.004) {
        r.shockR[k] += dt * (0.21 + 0.08 * r.smoothMid) * (s.reduced ? 0.35 : 1.0);
        r.shockA[k] *= Math.exp(-dt * 1.15);
      } else {
        r.shockA[k] = 0;
        r.shockR[k] = 9;
      }
    }

    // 護眼溫潤脈衝：慢起（110ms）＋ 柔彈長收尾（420ms），消除任何生硬彈跳與閃爍感
    r.beatKick *= Math.exp(-dt / 0.26);
    const kAtk = 1 - Math.exp(-dt / 0.11);
    const kRel = 1 - Math.exp(-dt / 0.42);
    r.smoothKick += (r.beatKick - r.smoothKick) * (r.beatKick > r.smoothKick ? kAtk : kRel);

    const bassTarget = clamp((bassInstant + relBass * 0.85) * enterRamp);
    const midScaled = clamp(midTarget * enterRamp);
    const highScaled = clamp(highTarget * enterRamp);
    const bAtk = 1 - Math.exp(-dt / 0.042);
    const bRel = 1 - Math.exp(-dt / 0.23);
    const mAtk = 1 - Math.exp(-dt / 0.075);
    const mRel = 1 - Math.exp(-dt / 0.32);
    const hAtk = 1 - Math.exp(-dt / 0.032);
    const hRel = 1 - Math.exp(-dt / 0.18);

    r.smoothBass += (bassTarget - r.smoothBass) * (bassTarget > r.smoothBass ? bAtk : bRel);
    r.smoothMid += (midScaled - r.smoothMid) * (midScaled > r.smoothMid ? mAtk : mRel);
    r.smoothHigh += (highScaled - r.smoothHigh) * (highScaled > r.smoothHigh ? hAtk : hRel);

    // 3) 單調遞增累積相位：沒音樂／靜音段時優雅煞停至完全靜止休息，有音樂才公轉、流動與合併！
    let targetMotion = 0;
    if (isAudioPlaying) {
      if (live) {
        const liveTotal = live.low + live.mid + live.high;
        targetMotion = liveTotal < 0.04 ? 0 : smooth((liveTotal - 0.04) / 0.16);
      } else {
        const trackTotal = s.low + s.pulse + s.spark;
        targetMotion = trackTotal < 0.05 ? 0 : smooth((trackTotal - 0.05) / 0.18);
      }
    }
    const motAtk = 1 - Math.exp(-dt / 0.08);
    const motRel = 1 - Math.exp(-dt / 0.42);
    r.smoothMotion += (targetMotion - r.smoothMotion) * (targetMotion > r.smoothMotion ? motAtk : motRel);

    // 節奏密度與速度偵測（緊咬 108 BPM 節奏快慢：慢拍從容漂流，副歌／密打段高速奔流）
    const rhythmPulse = isAudioPlaying && (
      (bassFlux > 0.020 && bassInstant > 0.14) ||
      (s.spark > 0.22) ||
      (r.smoothHigh > 0.30 && highTarget > r.smoothHigh + 0.03)
    );
    if (rhythmPulse && (nowMs - r.lastPulseMs > 95)) {
      const gapSec = Math.max(0.095, Math.min(1.5, (nowMs - r.lastPulseMs) / 1000));
      r.lastPulseMs = nowMs;
      // 拍距越短（節奏越快、鼓點越密）則 instantRate 越高
      const instantRate = clamp((1.20 - gapSec) / 0.85);
      r.beatDensity = clamp(r.beatDensity * 0.56 + instantRate * 0.64 + 0.20);
    } else {
      r.beatDensity *= Math.exp(-dt / 0.85);
    }
    const rhythmEnergy = clamp(r.beatDensity * 0.55 + r.smoothMid * 0.28 + r.smoothHigh * 0.26 + s.spark * 0.22 + s.merge * 0.18);
    const targetFlowRate = 0.55 + 2.45 * Math.pow(rhythmEnergy, 0.85) + 0.55 * r.smoothKick;
    const flowTau = targetFlowRate > r.tempoSpeed ? 0.14 : 0.48;
    r.tempoSpeed += (targetFlowRate - r.tempoSpeed) * (1 - Math.exp(-dt / flowTau));

    const motionScale = (s.reduced ? 0.30 : 1.0) * r.smoothMotion;
    r.orbitPhase += dt * (0.16 + 0.14 * s.merge + 0.20 * r.smoothMid + 0.14 * r.smoothKick) * motionScale;
    r.inflowPhase += dt * r.tempoSpeed * motionScale;
    r.cyclePhase += dt * (0.17 + 0.10 * s.merge + 0.10 * r.smoothBass) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uOrbitPhase.value = r.orbitPhase;
    wu.uInflowPhase.value = r.inflowPhase;
    wu.uCyclePhase.value = r.cyclePhase;
    // 計算三個副歌高潮的毫秒精準合體鎖定包絡（確保在 1:16 / 2:33 / 3:42 準時撞擊合體！）
    const mergerBurst = Math.max(
      smooth((s.time - 75.2) / 1.2) * (1 - smooth((s.time - 86.0) / 3.5)),
      smooth((s.time - 152.4) / 1.2) * (1 - smooth((s.time - 164.0) / 3.5)),
      smooth((s.time - 221.4) / 1.2) * (1 - smooth((s.time - 242.0) / 4.0))
    );
    wu.uMerge.value = s.merge;
    wu.uMergerBurst.value = mergerBurst;
    wu.uSwell.value = s.swell;
    wu.uDichroic.value = s.dichroic;
    wu.uBass.value = r.smoothBass;
    wu.uMid.value = r.smoothMid;
    wu.uHigh.value = r.smoothHigh;
    wu.uKick.value = r.smoothKick;
    wu.uShockR.value.set(r.shockR[0], r.shockR[1], r.shockR[2], r.shockR[3]);
    wu.uShockA.value.set(r.shockA[0], r.shockA[1], r.shockA[2], r.shockA[3]);
    wu.uSpec.value.set(r.specSmooth);
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();
