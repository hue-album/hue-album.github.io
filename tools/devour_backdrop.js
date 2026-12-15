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
    [76.34,   'meInYou1', 0.92, 0.88, 0.85], // 副歌一：啃著我 一口一口把我消化成新的世界 活在你裡面
    [116.5,  'whisper',  0.48, 0.45, 0.40], // 主歌二：緊緊把我含在嘴裡、熟悉的慢動作
    [153.52,  'meInYou2', 0.94, 0.92, 0.88], // 副歌二：緩緩地吞沒、活在你裡面
    [222.53,  'climax',   1.00, 1.00, 1.00], // 終段：啃著我／狠狠扎進肉裡 牢牢佔據神經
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

  // Integrate the recorded bass envelope once. Orbit and stream positions
  // depend on the score, even after a seek or a change of view.
  let score09;
  function scoreAt(t, reduced, uniforms) {
    if (!score09) {
      score09 = new Float32Array(2200);
      for (let i = 1; i < score09.length; i++) {
        const low = sampleTrack(HUE_DEVOUR_AUDIO.low, i / 8, .07);
        const edge = sampleTrack(HUE_DEVOUR_AUDIO.spark, i / 8, .04);
        score09[i] = score09[i-1] + (.32 + 1.58*low + .78*edge) / 8;
      }
    }
    const at = Math.min(2198, Math.max(0, t*8)), i = Math.floor(at);
    const flow = lerp(score09[i],score09[i+1],at-i);
    const go = (a,b) => smooth((t-a)/(b-a));
    const span = (a,b,c,d) => go(a,b)*(1-go(c,d));
    const calm = span(193,196,200,205);
    const rush = span(212,220,222.53,225);
    const intake = span(135.7,142,153.52,160);

    const end = go(261.34,264.2);
    const slow = reduced ? .26 : 1;
    const fusion = span(72,76.34,87.66,97)+span(148,153.52,163.76,174)+go(215.7,222.53);
    const reach = .32*span(40.5,52.18,59.66,65)+.88*span(59.66,69.14,75.9,76.34)
      +.45*span(87.8,94,109,116)+.64*span(116.56,128.18,135.7,142)+intake
      +.84*span(163.76,174,189,195)+span(201,214,221,222.53);
    let answer = 0;
    for (const a of [59.66,62.26,69.14,71.84,118.8,125.82,128.18,140.42,144.8,149.92,
                     173.58,178.24,183.04,187.96,242.57,245.25,247.11,250.13,252.09,254.77,256.71,259.51]) {
      const age=t-a;
      if (age>=0 && age<1.55) answer=Math.max(answer,smooth(age/.12)*(1-smooth((age-.12)/1.43)));
    }
    // Estimated onsets inside the four sung lines, after each lead-in.
    const calls=[245.93,250.68,255.44,260.16];
    let intakeBeat=0, strike=0, countIn=0, since=-1;
    for (let j=0;j<calls.length;j++) {
      const age=t-calls[j], gain=.57+j*.14;
      intakeBeat+=gain*smooth((age+.37)/.36)*(1-smooth(age/.52));
      strike+=gain*smooth(age/.075)*(1-smooth((age-.075)/.91));
      if(age>=0) since=age;
      countIn+=smooth(age/.32);
    }
    uniforms.uVoice.value.set(intakeBeat*slow,strike*slow,countIn,slow);
    uniforms.uScore.value.set(t,reach,answer*slow,calm);
    uniforms.uArc.value.set(go(87.66,96)*.16+go(153.52,165)*.44, intake, rush, end);
    uniforms.uOrbitPhase.value=.31+slow*(.109*Math.min(t,261.34)+.052*flow
      +1.55*go(70,76.34)+2.36*go(145,153.52)+4.85*go(212,222.53)
      -.89*go(193,202)+1.3*go(242,261.34));
    uniforms.uMergerBurst.value=fusion;
    // Different numbers of wavefronts for each encounter, with a final release.
    const event = t>=260.16 ? 260.16 : t>=222.53 ? 222.53 : t>=153.52 ? 153.52 : 76.34;
    const count = event===76.34 ? 1 : event===153.52 ? 2 : 3;
    for(let k=0;k<3;k++){
      const age=t-event-k*(count===3 ? .42:.56);
      const power=age>=0 && k<count ? slow*smooth(age/(count===1 ? .21:.085))*Math.exp(-age*(count===1 ? .65:.82))*(.62+.19*count) : 0;
      uniforms.uShockA.value.setComponent(k,power);
      uniforms.uShockR.value.setComponent(k,power>.001 ? .008+age*(.15+.045*count-.026*k) : 9);
    }
    // Four progressively broader responses; arrive at the rim on the sung accent.

    uniforms.uShockA.value.w=since<0?0:slow*(.32+.16*countIn)*smooth(since/.12)*(1-smooth(since/1.36));
    uniforms.uShockR.value.w=.006+.185*Math.max(0,since);
    return slow*(flow+.74*go(59,76.34)+2.4*go(145,153.52)+6*go(211,222.53)+8*go(242,262));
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
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uOrbitPhase: { value: 0 },
        uInflowPhase: { value: 0 },
        uVoice: { value: new THREE.Vector4() }, uScore: { value: new THREE.Vector4() }, uArc: { value: new THREE.Vector4() },
        uMerge: { value: 0.5 },
        uMergerBurst: { value: 0 },
        uSwell: { value: 0.5 },
        uDichroic: { value: 0.5 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uHigh: { value: 0 },
        uKick: { value: 0 },
        uShockR: { value: new THREE.Vector4(9, 9, 9, 9) },
        uAfterA: { value: new THREE.Vector4() }, uAfterB: { value: new THREE.Vector4() },
        uInkA: { value: new THREE.Vector4() }, uInkB: { value: new THREE.Vector4() },
        uShockA: { value: new THREE.Vector4(0, 0, 0, 0) },
        uSpec: { value: new Float32Array(16) },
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
        uniform float uOrbitPhase;
        uniform float uInflowPhase;
        uniform vec4 uScore, uArc, uVoice;
        uniform float uMerge;
        uniform float uMergerBurst;
        uniform float uSwell;
        uniform float uDichroic;
        uniform float uBass;
        uniform float uMid;
        uniform float uHigh;
        uniform float uKick;
        uniform vec4 uShockR;
        uniform vec4 uShockA, uInkA, uInkB, uAfterA, uAfterB;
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
          // The innermost filaments pass the slower outer arcs. Use periodic direction
          // coordinates instead of a polar seam through the back of the disk.
          float radiusRatio=r/max(rBH,.001);
          float winding=phase*(.68+1.46/(1.+radiusRatio*radiusRatio));
          float strandPhase=logR*64.+3.2*a1+2.3*a2+2.8*dot(sDir,uDir)+winding;
          float thread=pow(max(0.,cos(strandPhase)),8.);
          float filament=pow(max(0.,cos(1.54*strandPhase+6.*a2-phase*.52)),6.);
          archFibers*=.79+(.59*thread+.47*filament)*(.6+.43*melSpec);
          float archBreath = 1.0 + 0.12 * uMid + 0.07 * uKick;
          float innerGap = smoothstep(rBH * 1.04, rBH * 1.18, r);
          float upperArch = exp(-pow((rMel - rBH * 1.44) / (rBH * 0.54 * archBreath), 2.0)) * smoothstep(-rBH * 0.32, rBH * 0.24, q.y);
          float lowerArch = exp(-pow((rMel - rBH * 1.28) / (rBH * 0.34 * archBreath), 2.0)) * (1.-smoothstep(-rBH*.20,rBH*.20,q.y)) * 0.78;
          float outerHaze = exp(-pow((rMel - rBH * (1.76 + 0.14 * uMid)) / (rBH * 0.73 * archBreath), 2.0)) * (0.28 + 0.20 * uMid + 0.16 * melSpec);
          // 保留明暗絲縷間隙，避免整片糊成單色塊
          float lensedArch = (upperArch + lowerArch + outerHaze) * innerGap * (0.22 + 1.18 * archFibers) * (0.86 + 0.24 * uMid);

          // 2) 斜向赤道吸積光帶（純淨經典 Gargantua 平直赤道吸積盤，僅保留極柔和聲波微紋）
          float beltWave = sampleSpec(abs(fract(abs(q.x) * 1.45 - phase * 0.30) * 2.0 - 1.0));
          float acousticDisp = (beltWave - 0.15) * rBH * (0.085 + 0.06 * uKick) * sin(q.x * 16.0 - phase * 4.2);
          float yCurve = q.y + 0.025 * rBH * exp(-pow(q.x / (rBH * 1.55), 2.0)) + acousticDisp;
          float xNorm = abs(q.x) / max(rBH, 0.02);
          float beatFlare = 1.0 + 0.23 * uKick + 0.11 * uBass;
          float beltThickness = rBH * (0.078 + 0.032 * smoothstep(1.2, 4.0, xNorm)) * (1.0 + 0.10 * uKick);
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
          float hairline=exp(-pow(abs(yCurve/beltThickness)-1.68,2.)*12.);
          // Narrow, foreshortened far edge; near edge passes in front of the horizon.
          float nearLip=1.-smoothstep(-1.25,.48,yCurve/beltThickness);
          float relief=mix(.77,1.18,nearLip);
          float frontBelt = relief*(hairline*(.14+.24*beltWave)+beltCore * (0.34 + 0.42 * innerHeat) + beltFlare * 0.30 + (beltCore * 0.96 + beltFlare * 0.74) * beltFibers) * beltSpan * beatFlare * (0.78 + 0.90 * beltWave * specGain);

          // 相對論都卜勒單側增亮（左側朝鏡頭旋轉更熾白、右側遠離端呈暖琥珀／深海藍）
          float doppler = 1.-smoothstep(-rBH*1.8,rBH*2.5,q.x);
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
          return step(0.85, drnd) * (1.-smoothstep(.02,.13,length(df)))*(1.-smoothstep(rBH*1.08,rBH*3.8,r));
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
          float t=uScore.x, linkPower=uScore.y, reply=uScore.z, hush=uScore.w;
          float memory=uArc.x, tide=uArc.y, rush=uArc.z, endFade=uArc.w;
          float emerge=smoothstep(.3,18.,t);
          float inhale=uVoice.x, hit=uVoice.y, layers=uVoice.z;
          float hushBefore=smoothstep(221.12,222.26,t)*(1.-smoothstep(222.50,222.75,t))*uVoice.w;
          float release=smoothstep(222.53,222.76,t)*(1.-smoothstep(222.78,223.86,t))*uVoice.w;
          float remnant=smoothstep(222.53,223.38,t)*(1.-smoothstep(259.9,264.,t));
          float musicIn=smoothstep(19.85,21.4,t);
          float finale=smoothstep(242.57,243.4,t)*(1.-endFade);
          float collapse=smoothstep(264.12,269.98,t);
          // Leave a gap until the final approach, preserving the impact cue.
          float before=max(max(1.-smoothstep(75.70,76.34,t),
            smoothstep(96.,115.,t)*(1.-smoothstep(152.88,153.52,t))),
            smoothstep(173.,188.,t)*(1.-smoothstep(221.89,222.53,t)));
          float mergeAmt=mix(.31*uMergerBurst+.69*smoothstep(.83,1.,uMergerBurst),
            .19*uMergerBurst,before);
          float chorusLock=smoothstep(.62,.92,uMerge);
          float portrait=1.-smoothstep(.68,1.25,uAspect);
          // Leave room on both sides of each core, including narrow portrait screens.
          float fit=min(1.,uAspect/.5);
          float zoom=fit*(.91+.072*musicIn+.052*mergeAmt-.105*hush+.04*rush);
          zoom*=1.+.124*remnant-.057*inhale+.047*hit;
          p/=zoom;
          vec2 pointUV=p;
          // A breath of white, then the top shelf's 6px dots and 5px gaps, scaled together.
          if(t>=269.85){
            float light=smoothstep(270.22,270.56,t)*(1.-smoothstep(272.02,273.04,t));
            float split=smoothstep(270.48,271.39,t);
            float radius=mix(.008,.0055,portrait);
            vec3 x=pointUV.x/radius+vec3(1.,0.,-1.)*(11./3.)*split;
            float y=pointUV.y/radius;
            vec3 d=sqrt(x*x+y*y);
            vec3 dots=(1.-smoothstep(.81,1.14,d))+.13*exp(-d*d*.38);
            vec3 rgb=(dots.r*vec3(232.,34.,50.)+dots.g*vec3(38.,195.,103.)+dots.b*vec3(70.,122.,236.))/255.;
            float amount=dot(dots,vec3(1.));
            gl_FragColor=vec4(mix(vec3(.61,.70,.81),rgb/max(.001,amount),smoothstep(.05,.67,split)),
              min(1.,amount)*uOpacity*light);
            return;
          }
          p/=max(.046,1.-.954*collapse);
          float maxSepX=mix(.293,min(.142,uAspect*.282/fit),portrait);
          float maxSepY=mix(.113,.117,portrait);
          float beatPull = 1.0 - clamp(0.08 * uKick + 0.04 * uBass, 0.0, 0.14);
          float sepScale = pow(max(0.0, 1.0 - mergeAmt), 1.12) * beatPull;
          float orbAng = uOrbitPhase;
          vec2 bhA = vec2(cos(orbAng) * maxSepX * sepScale, sin(orbAng) * maxSepY * sepScale);
          vec2 bhB;

          // 雙黑洞縮小約 24%，並以極柔和幅度隨重拍微幅呼吸（不刺眼不彈跳）
          float baseR = mix(.076,.054,portrait)*(.37+.63*emerge);
          baseR*=1.+.17*mergeAmt*portrait;
          float rA = baseR * (1.00 + 0.16 * mergeAmt + 0.065 * uKick + 0.045 * uBass + 0.03 * uSwell);
          float rB = baseR * (0.84 - .24*tide*(1.-mergeAmt) + 0.15 * mergeAmt + 0.075 * uKick + 0.050 * uBass + 0.03 * uSwell);

          // 3) 統一雙黑洞事件視界距離場（Common Horizon SDF）
          // In projection the short orbital axis can close the gap a beat early.
          // Ease through a minimum apparent radius until the last half-second.
          float minSep=(rA+rB+.073)/1.92;
          float projected=length(bhA);
          float safeRadius=projected-smin(0.,projected-minSep,.035);
          bhA*=mix(1.,safeRadius/max(.0001,projected),before);
          bhB=-bhA*.92;
          vec2 dVecA = p - bhA;
          vec2 dVecB = p - bhB;
          float distA = length(dVecA);
          float distB = length(dVecB);
          float dA = distA - rA;
          float dB = distB - rB;

          float proximity = 1.-smoothstep(.02,maxSepX*1.35,length(bhA-bhB));
          float kNeck = (0.025 + 0.119 * proximity + 0.032 * uKick + 0.019 * uBass) * (uAspect < 1.0 ? 0.82 : 1.0);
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
          // Keep the silhouette steady; shift beat energy into the orbiting filaments.
          float dMerged = dBase + .65*(ringdown*.34 - horizonRipple*horNear*.48)*(1.-endFade);
          // Local arrivals couple the actual lettering to the disc and horizon.
          vec2 arrival=vec2(0.);
          if(uInkA.z+uInkB.z>.001){
            vec2 alignment=max(vec2(0.),vec2(dot(unitA,uInkA.xy),dot(unitB,uInkB.xy)));
            vec2 width=mix(vec2(48.),vec2(8.),vec2(uInkA.w,uInkB.w));
            arrival=pow(alignment,width)*vec2(uInkA.z,uInkB.z);
            arrival*=1.-smoothstep(vec2(.006),vec2(.067),vec2(dA,dB)-dBase);
          }
          float bite=max(arrival.x,arrival.y);
          dMerged+=.003575*bite*horNear;
          float meet=max(uShockA.x,max(uShockA.y,uShockA.z));

          // 5) 強化版真實鼓點觸發「4 組雙波峰重力聲波擴散環（主波＋跟隨餘波）」＋ 空間折射扭曲
          float shockGlow = 0.0;
          float shockWarp = 0.0;

          // Wavefronts displace the background; highlights remain thin.
          vec3 dr=vec3(dBase)-uShockR.xyz;
          vec3 wave=exp(-dr*dr*650.)*uShockA.xyz;
          shockWarp=dot(wave,sin(dr*76.))*.044;
          shockGlow=dot(exp(-dr*dr*12200.),uShockA.xyz);
          float wake=dBase-uShockR.w;
          float echoForce=uShockA.w*exp(-wake*wake*860.);
          shockWarp+=.033*echoForce*sin(74.*wake);
          shockGlow+=.7*echoForce*exp(-wake*wake*9400.);
          float warp=.62*shockWarp+.008*bite*horNear;
          float lensBend=(.082+.077*linkPower+.12*bite)*horNear*(1.-endFade);
          float tiltAng = -.31+.05*sin(orbAng*.5);
          float crossing=smoothstep(213.,221.7,t)*(1.-smoothstep(222.53,227.,t));
          vec2 qA = rot2d(dVecA+warp*unitA, tiltAng+lensBend);
          vec2 qB = rot2d(dVecB+warp*unitB, tiltAng+lensBend+.105*mergeAmt*finale+.48*crossing);
          float specGain=.90+.65*uMid+.65*uKick+.42*reply;
          float feed=(1.-.89*hushBefore+.27*release)*(.13+.48*emerge+.39*musicIn)*(1.-.91*hush)*(1.-endFade);
          float pass=(1.-smoothstep(260.1,263.95,t))*(1.-.86*hushBefore);
          float shell=feed*(.78+.16*uMid+.43*meet+.32*hit+.11*uKick);
          float blueTrail=memory*(.5+.5*cos(3.*centerAng-uInflowPhase*2.6));


          vec3 gA = gargantuaHalo(qA, rA, uInflowPhase, 0.0, shockWarp, specGain);
          vec3 gB = gargantuaHalo(qB, rB, uInflowPhase * 1.05, 5.1, shockWarp, specGain);

          float mergeNorm = 1.0 / (1.0 + 0.72 * proximity);
          float archA = shell*gA.x * mergeNorm;
          float archB = shell*gB.x * 0.94 * mergeNorm;
          float beltA = feed*gA.y * mergeNorm;
          float beltB = feed*gB.y * 0.94 * mergeNorm;
          float doppler = clamp((gA.z * wA + gB.z * wB) / max(wA + wB, 1e-4), 0.0, 1.0);

          // 飛掠星塵（隨高頻瞬態 uHigh 微閃）
          // Deflect dust by both lens centres, then advect it through the wave.
          vec2 sky=p-(.68+.16*horNear+.08*bite)*(unitA*rA*rA/max(distA,.02)+unitB*rB*rB/max(distB,.02))+horDir*shockWarp;
          float dustDot = pass*(bhDust(sky-bhA, rA, uInflowPhase*.41, 0.0) + bhDust(sky-bhB, rB, uInflowPhase*.44, 4.7)) * mergeNorm * (0.48 + 1.35 * uHigh);

          // 7) 內圈「雙層極細白熱／冰白光子球細線」（隨重拍 uKick 明顯脈動銳化）
          // Background rays sample the same displaced coordinates as the dust.
          // Each sparse star stretches along the tangent near the photon ring.
          vec2 field=sky*27.+vec2(.018,-.014)*uInflowPhase;
          vec2 cell=floor(field), offset=fract(field)-.5;
          float starID=hash21(cell);
          vec2 axisDust=vec2(-horDir.y,horDir.x);
          float stretch=1.+5.1*exp(-abs(dBase)*12.);
          vec2 grain=vec2(dot(axisDust,offset)/stretch,dot(horDir,offset));
          float pin=exp(-dot(grain,grain)*310.)*smoothstep(.83,.99,starID);
          float farLight=pin*(.31+.36*uHigh+4.*abs(shockWarp))*(1.-smoothstep(.13,.39,dBase))*pass;
          float dRing1 = abs(dMerged - 0.0038);
          float dRing2 = abs(dMerged - 0.0155);
          float dopplerRim = 0.66 + 0.64 * pow(doppler, 1.25);

          float razorLine1 = exp(-pow(dRing1 / (.0016 + .00065*uKick + .0005*specLocal), 2.0)) * (1.18 + 0.32 * uKick + 0.28 * uHigh);
          float razorLine2 = exp(-pow(dRing2 / 0.0034, 2.0)) * (0.46 + 0.15 * uKick + 0.16 * uMid);
          float innerGlow  = exp(-pow(dRing1 / 0.017, 2.0)) * (0.36 + 0.14 * uKick);
          float glint=pow(max(0.,dot(horDir,vec2(cos(uInflowPhase*1.4),sin(uInflowPhase*1.4)))),22.);
          float photonRing=(razorLine1+razorLine2+innerGlow)*dopplerRim*(1.+glint*(uHigh*2.4+reply+finale)+meet*.82);

          // 鼓點擴散重力聲波環（依冷暖勢能帶出更鮮明的金／藍雙色波紋）
          float shockRing = shockGlow * smoothstep(-0.01, 0.022, dBase) * (0.68 + 0.32 * doppler);

          // 8) 立體前後層次合成（分別著色暖金 A 與冰藍 B 再自然融合，色彩純淨不髒）
          // Attenuate the far belt where the nearer disc passes across it.
          // Ease the occlusion away as the pair becomes one horizon.
          float depthOrder=smoothstep(-.28,.28,orbAxis.y);
          float separate=1.-smoothstep(.26,.89,mergeAmt);
          beltA*=1.-.86*separate*(1.-depthOrder)*(1.-smoothstep(-.004,.015,dB));
          beltB*=1.-.86*separate*depthOrder*(1.-smoothstep(-.004,.015,dA));
          float nearBand=smoothstep(.16,1.1,max(beltA,beltB));
          photonRing*=(1.-.58*nearBand)*(1.-.64*hushBefore+.25*release);
          float musicGain = 0.78 + 0.24 * uMid + 0.16 * uKick;
          float backA = clamp(archA * 1.04 * musicGain, 0.0, 1.9);
          float backB = clamp(archB * 1.04 * musicGain, 0.0, 1.9);
          float backExtra = clamp(dustDot * musicGain, 0.0, 1.2);
          float backEnergy = clamp(backA + backB + backExtra, 0.0, 2.0);

          // 偶發重力透鏡彩虹色散（每 15 秒自然泛起，且在副歌合體爆發時額外點亮七彩重力震波！）
          float rbGate = uDichroic*clamp(max(smoothstep(0.72, 0.95, sin(uTime * 0.42 + 1.4)), chorusLock * smoothstep(0.72, 0.98, mergeAmt) * 0.92), 0.0, 1.0);
          vec3 prismLensing = 0.62 + 0.38 * cos(dot(horDir, orbAxis) * 4.8 + dBase * 18.0 - uInflowPhase * 1.6 + vec3(0.0, 2.094, 4.188));

          vec3 colBackA = gargantuaWarmColor(backA * 0.88, gA.z);
          vec3 colBackB = gargantuaBlueColor(backB * 0.88, gB.z);
          colBackA=mix(colBackA,vec3(.26,.7,.98),blueTrail*.82);
          colBackB=mix(colBackB,vec3(1.,.74,.33),(.72*memory-blueTrail*.6));
          vec3 colExtra = mix(dualGargantuaColor(backExtra * 0.95, doppler, blueMix), prismLensing, rbGate * 0.45);
          float wBackSum = max(backA + backB + backExtra, 1e-4);
          vec3 backCol = (colBackA * backA + colBackB * backB + colExtra * backExtra) / wBackSum;
          backCol = backCol / (vec3(0.88) + backCol * 0.22);
          float backAlpha = clamp(backEnergy * 0.66, 0.0, 0.84);

          // 半透明深炭灰雙黑洞共同事件視界（冰藍黑洞核心微帶深靛冷韻，暖金黑洞微帶炭褐）
          vec3 frost=mix(vec3(1.,.89,.66),vec3(.72,.93,1.),blueMix);
          float highlight=clamp(farLight/(backAlpha+farLight+.0001),0.,1.);
          backCol=mix(backCol,1.12*frost,highlight);
          backAlpha=max(backAlpha,farLight*.65);
          float coreMask = 1.-smoothstep(-.003,.003,dMerged);
          float coreDepth = clamp(-dMerged / max(baseR * 1.15, 0.02), 0.0, 1.0);
          vec3 coreEdgeCol = mix(vec3(0.17, 0.16, 0.19), vec3(0.13, 0.18, 0.26), blueMix);
          vec3 charcoalCore = mix(coreEdgeCol, vec3(.006,.009,.018),smoothstep(.0,.39,coreDepth));

          vec3 col = mix(backCol, charcoalCore, coreMask);
          float alpha = max(backAlpha, coreMask*(.89+.105*smoothstep(.0,.24,coreDepth)));

          // 疊加「內圈雙色極細光子球細線」＋「前方橫切暖金／冰藍斜向赤道吸積光帶」
          float fBeltA = clamp(beltA * musicGain * 0.98, 0.0, 1.95);
          float fBeltB = clamp(beltB * musicGain * 0.98, 0.0, 1.95);
          float beltEnergy = clamp(fBeltA + fBeltB, 0.0, 2.0);
          float frontTotal = beltEnergy + photonRing * 0.90;

          vec3 colBeltA = gargantuaWarmColor(fBeltA * 0.88, gA.z);
          vec3 colBeltB = gargantuaBlueColor(fBeltB * 0.88, gB.z);
          colBeltA=mix(colBeltA,vec3(.44,.82,1.),blueTrail*.56);
          vec3 colRim   = mix(dualGargantuaColor(photonRing * 0.95, doppler, blueMix), prismLensing, rbGate * 0.56);
          float wFrontSum = max(fBeltA + fBeltB + photonRing * 0.85, 1e-4);
          vec3 frontCol = (colBeltA * fBeltA + colBeltB * fBeltB + colRim * photonRing * 0.85) / wFrontSum;

          vec3 hotWhite = mix(vec3(1.00, 0.98, 0.93), vec3(0.95, 0.99, 1.00), blueMix);
          float narrowCore = smoothstep(0.20, 0.91, razorLine1);
          frontCol = mix(frontCol, hotWhite, clamp(narrowCore * 0.64 + smoothstep(1.22, 1.85, beltEnergy) * 0.34, 0.0, 0.81));

          float frontMix = clamp(beltEnergy * 0.68 + photonRing * 0.66, 0.0, 0.95);
          col = mix(col, frontCol, frontMix);
          alpha = max(alpha, clamp(frontTotal * 0.64, 0.0, 0.91));

          // 獨立疊加「重拍重力震波環」（無論分開、融合中或合體成巨型黑洞，皆清晰穿透吸積光環向外擴散！）
          float shockVis = clamp(shockRing * (.27+.12*tide+.19*rush+.13*release), 0.0, 1.35) * (1.0 - coreMask);
          vec3 shockCol = mix(dualGargantuaColor(shockVis * 1.15, doppler, blueMix), hotWhite, 0.36);
          shockCol = mix(shockCol, prismLensing, rbGate * 0.48);
          col = mix(col, shockCol, clamp(shockVis * 0.72, 0.0, 0.85));
          alpha = max(alpha, clamp(shockVis * 0.78, 0.0, 0.88));

          // A curved stream leaves the blue lobe and grazes the warm rim.
          // The narrowing head and travelling hot knots show the direction of transfer.
          if(linkPower>.001 && mergeAmt<.97){
            vec2 axis=bhA-bhB;
            float size=max(.001,length(axis));
            axis/=size;
            vec2 side=vec2(-axis.y,axis.x);
            float u=dot(p-bhB,axis)/size;
            float arc=sin(clamp(u,0.,1.)*3.14159);
            float y=dot(p-bhB,side)-mix(-rB,rA,smoothstep(.10,.90,u))*1.135
              -arc*arc*(.013+.011*uMid+.009*tide)*sin(4.9*u+uInflowPhase*.57);
            float tail=clamp(u,0.,1.);
            float width=mix(.0037,.00115,tail)*(.91+.25*uMid);
            float strand=y/width;
            float knot=pow(.5+.5*cos(12.5*u-4.9*uInflowPhase),6.);
            float ribbons=0.;
            for(int k=-2;k<=2;k++){
              float id=float(k);
              float bend=arc*(2.25*id+1.3*sin(5.*u+id*1.7-.83*uInflowPhase));
              float q=(strand-bend)*(.91+.24*abs(id));
              float motes=.5+.5*cos(11.*tail-3.45*uInflowPhase+id*1.36);
              ribbons+=exp(-q*q)*(.36+.64*motes)/(1.+.36*abs(id));
            }
            float jet=(ribbons+.16*exp(-strand*strand*.026))*smoothstep(-.06,.18,u)
              *(1.-smoothstep(.89,1.09,u))*linkPower*(.85+.44*knot+.21*reply)*(1.-.86*hushBefore)
              *smoothstep(-.002,.006,dMerged)*(1.-smoothstep(.42,.94,mergeAmt));
            // A fine counterstream feeds the cool disc ahead of each collision.
            float exchange=(1.-.86*hushBefore)*linkPower*arc*(.46+.72*tide+.98*rush)*(1.-smoothstep(.36,.86,mergeAmt));
            float back=dot(p-bhB,side)-mix(rB,-rA,smoothstep(.03,.96,tail))*1.09
              -.019*arc*sin(5.6*tail+uInflowPhase*.89);
            float stream=back/(.00125+.00165*tail);
            float thread=exp(-stream*stream)+.41*exp(-abs(stream+3.2*arc));
            float bead=pow(.5+.5*cos(16.*tail+4.6*uInflowPhase),5.);
            float counter=exchange*thread*(.49+.72*bead)*(1.-coreMask);
            col=mix(col,mix(vec3(.93,.55,.16),hotWhite,.31+.63*bead),min(.91,counter));
            alpha=max(alpha,min(.88,counter));
            vec3 ice=mix(vec3(.075,.47,.84),vec3(.92,.99,1.),.21+.59*knot);
            col=mix(col,ice,min(.97,jet));alpha=max(alpha,min(.93,jet));
          }
          // Traces circulate at different radii; only the near rim crosses the disc.
          float traces=clamp(memory*.7+tide+.65*rush+finale,0.,1.)*feed;
          if(traces>.001){
            float phi=atan(qA.y,qA.x);
            float a=phi*2.-uInflowPhase*2.2;
            float track=distA/rA-1.38+.32*inhale-.22*hit-.16*sin(phi*3.-uInflowPhase*.76);
            float heat=pow(.5+.5*cos(a+7.*track),4.);
            float path=exp(-track*track*620.)*(.16+.84*heat);
            // A second, trailing strand winds onto the warm disc before capture.
            float wrap=fract(phi*.15915494+.5);
            float trail=distA/rA-1.08-.72*wrap;
            path+=tide*1.4*exp(-trail*trail*560.)*sin(wrap*3.14159)*(.64+.32*cos(phi*4.-uInflowPhase*4.));
            float b=track-.19-.13*cos(a*.5);
            float c2=track-.39-.1*sin(phi*2.+uInflowPhase);
            path+=exp(-b*b*920.)*(.24+.63*heat)*(tide+smoothstep(.0,1.,layers));
            path+=exp(-c2*c2*860.)*(1.-heat)*smoothstep(1.,2.,layers);
            float echo=track-.59-.12*cos(phi*3.+uInflowPhase*.8);
            path+=smoothstep(2.,3.,layers)*exp(-echo*echo*730.)*(.17+.68*heat);
            path+=hit*exp(-pow(abs(track+.17)*7.,2.))*(.48+.48*cos(phi*4.-uInflowPhase));
            float ray=clamp(path*traces*(.58+.72*reply+.62*uHigh+.78*hit)*(1.-coreMask),0.,.92);
            vec3 silk=mix(vec3(.14,.58,.94),vec3(.96,.66,.21),.5+.5*cos(a));
            silk=mix(silk,vec3(.14,.55,.97),tide*.92);
            col=mix(col,mix(silk,hotWhite,heat*.77),ray);
            alpha=max(alpha,ray);
          }
          // A short, tapered afterglow survives the lettering, hugging the common rim.
          if(uAfterA.z+uAfterB.z>.001 && abs(dMerged)<.055){
            vec2 along=vec2(dot(unitA,uAfterA.xy),dot(unitB,uAfterB.xy));
            vec2 across=vec2(dot(unitA,vec2(-uAfterA.y,uAfterA.x)),dot(unitB,vec2(-uAfterB.y,uAfterB.x)));
            vec2 age=vec2(uAfterA.w,uAfterB.w);
            vec2 band=vec2(dMerged-.009)-.011*age+.008*across;
            vec2 falloff=exp(-abs(band)*285.)+.23*exp(-abs(band)*80.);
            vec2 glimmer=falloff*vec2(uAfterA.z,uAfterB.z)*smoothstep(vec2(.64),vec2(.995),along);
            glimmer*=1.-smoothstep(vec2(.008),vec2(.055),vec2(dA,dB)-dBase);
            float strand=min(.9,max(glimmer.x,glimmer.y))*(1.-coreMask);
            vec3 sheen=mix(vec3(1.,.74,.39),vec3(.41,.82,1.),smoothstep(-.08,.08,glimmer.y-glimmer.x));
            col=mix(col,mix(sheen,hotWhite,.53),strand);
            alpha=max(alpha,strand);
          }
          if(bite>.001){
            float band=dMerged-.006-.019*max(arrival.x*uInkA.w,arrival.y*uInkB.w);
            float hot=bite*(.84*exp(-band*band*51000.)+.31*exp(-band*band*2600.));
            vec3 tint=mix(vec3(1.,.69,.32),vec3(.35,.79,1.),smoothstep(-.2,.2,arrival.y-arrival.x));
            col=mix(col,mix(tint,hotWhite,.72),min(.94,hot));
            alpha=max(alpha,hot*.88);
          }
          float slit=meet*exp(-abs(qA.y)*115.)*exp(-qA.x*qA.x*24.);
          float crest=min(1.25,meet+.92*hit)*exp(-abs(dMerged-.008)*59.);
          float cut=exp(-abs(qA.y+.25*qA.x)*350.)*exp(-qA.x*qA.x*14.);
          slit+=cut*remnant*meet*1.35;
          col=mix(col,hotWhite,crest*.68);
          alpha=max(alpha,crest);
          col=mix(col,hotWhite,min(1.,slit));
          alpha=max(alpha,slit);
          // The last swallowed word leaves a single point in the white field.
          float ember=smoothstep(267.,269.55,t);
          col=mix(col,vec3(.58,.71,.78),smoothstep(.83,.95,collapse));
          float pinEnd=1.-smoothstep(.001,.006,length(pointUV));
          alpha=mix(alpha,pinEnd,ember);
          col=mix(col,vec3(.32,.45,.59),ember);
          gl_FragColor = vec4(col,clamp(alpha,0.,.99)*bottomFade*uOpacity*smoothstep(0.,5.5,t)*(1.-smoothstep(269.46,269.85,t)));
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  // Track 09 only. Project the same orbital coordinates as the wall shader,
  // after cinema_fx has applied the current view offset and parallax.
  function horizons(wall,camera,t) {
    const u=wall.material.uniforms, a=u.uAspect.value, f=u.uMergerBurst.value;
    const ramp=(l,h)=>smooth((t-l)/(h-l));
    const before=Math.max(1-ramp(75.70,76.34),ramp(96,115)*(1-ramp(152.88,153.52)),ramp(173,188)*(1-ramp(221.89,222.53)));
    const m=lerp(.31*f+.69*smooth((f-.83)/.17),.19*f,before);
    const portrait=1-smooth((a-.68)/.57), fit=Math.min(1,a/.5);
    const arc=u.uArc.value, voice=u.uVoice.value, k=u.uKick.value,b=u.uBass.value;
    const zoom=fit*(.91+.072*ramp(19.85,21.4)+.052*m-.105*u.uScore.value.w+.04*arc.z)*
      (1+.124*ramp(222.53,223.38)*(1-ramp(259.9,264))-.057*voice.x+.047*voice.y);
    const scale=Math.pow(Math.max(0,1-m),1.12)*(1-Math.min(.14,.08*k+.04*b));
    const angle=u.uOrbitPhase.value;
    const x=Math.cos(angle)*lerp(.293,Math.min(.142,a*.282/fit),portrait)*scale;
    const y=Math.sin(angle)*lerp(.113,.117,portrait)*scale;
    const base=lerp(.076,.054,portrait)*(.37+.63*ramp(.3,18))*(1+.17*m*portrait);
    const ra=base*(1+.16*m+.065*k+.045*b+.03*u.uSwell.value);
    const rb=base*(.84-.24*arc.y*(1-m)+.15*m+.075*k+.05*b+.03*u.uSwell.value);
    const d=Math.hypot(x,y),gap=d-(ra+rb+.073)/1.92,h=clamp(.5+.5*gap/.035);
    const safe=d-gap*(1-h)+.035*h*(1-h);
    const extent=zoom*lerp(1,safe/Math.max(.0001,d),before);
    const holes=[1,-.92].map((side,i)=>{
      const p=wall.position.clone().set(side*x*extent/a,.26-u.uPrismOffsetY.value+side*y*extent,0)
        .applyMatrix4(wall.matrixWorld).project(camera);
      // Match rot2d(q, tilt) and the phase in gargantuaHalo's sDir.
      // Projected canvas Y points down. Both discs rotate counterclockwise.
      const tilt=-.31+.05*Math.sin(angle*.5)+(i ? .105*m*ramp(242.57,243.4)*(1-arc.w)
        +.48*ramp(213,221.7)*(1-ramp(222.53,227)):0);
      const phase=.88*u.uInflowPhase.value*(i?1.05:1)-tilt;
      return {phase,ink:i?u.uInkB.value:u.uInkA.value,x:(1+p.x)*innerWidth*.5,y:(1-p.y)*innerHeight*.5,r:(i?rb:ra)*zoom*innerHeight*1.2};
    });
    // Match the smooth union of the two event horizons, including the enlarged remnant.
    const sep=1.92*Math.hypot(x,y)*extent/zoom;
    const near=1-smooth((sep-.02)/(lerp(.293,Math.min(.142,a*.282/fit),portrait)*1.35-.02));
    holes.neck=(.025+.119*near+.032*k+.019*b)*(a<1 ? .82:1)*zoom*innerHeight*1.2;
    return holes;
  }

  function rimAt(holes,index,theta){
    const p=holes[index],other=holes[1-index],k=holes.neck;
    const dx=p.x-other.x,dy=p.y-other.y;
    if(Math.hypot(dx,dy)>p.r+other.r+k)return p.r;
    const cx=Math.cos(theta),sy=Math.sin(theta);
    let r=p.r;
    for(let j=0;j<5;j++){
      const d1=r-p.r,d2=Math.hypot(dx+r*cx,dy+r*sy)-other.r;
      const h=clamp(.5+.5*(d2-d1)/k);
      r-=lerp(d2,d1,h)-k*h*(1-h);
    }
    return r;
  }

  let capture=null;
  function releaseLyrics(){
    if(!capture)return;
    capture.hidden.forEach(el=>el.removeAttribute('data-devoured'));
    capture.css.remove();
    if(capture.layer)capture.layer.remove();
    capture=null;
  }

  // Preserve line wrapping and spacing, including clauses split across spans.
  function takeLine(c,line,t,holes,last){
    const style=getComputedStyle(line), fs=parseFloat(style.fontSize);
    const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
    const range=document.createRange(), letters=[];
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      let j=0;
      for(const ch of n.data){
        range.setStart(n,j); j+=ch.length;
        if(!ch.trim())continue;
        range.setEnd(n,j);
        const box=range.getBoundingClientRect();
        if(box.width)letters.push({ch,x:box.left+box.width/2,y:box.top+box.height/2});
      }
    }
    if(!letters.length)return;
    const cell=Math.ceil(fs*1.5), atlas=document.createElement('canvas');
    atlas.width=2*cell*letters.length; atlas.height=cell*2;
    const ink=atlas.getContext('2d');
    ink.scale(2,2);ink.textAlign='center';ink.textBaseline='middle';
    ink.font=style.fontWeight+' '+fs+'px '+style.fontFamily;
    ink.fillStyle='#253049';
    const duet=t>=76 && t<105, braid=t>=153 && t<176;
    const lift=line.classList.contains('active')?0:Math.min(line.clientHeight,fs*3.1);
    const dist=(g,p)=>Math.hypot(g.x-p.x,g.y-p.y);
    letters.forEach((g,i)=>{
      g.i=i;
      ink.fillText(g.ch,(i+.5)*cell,cell*.54);
      g.core=duet?Number((i<letters.length/2)===(holes[1].x<holes[0].x)):
        braid?i%2:t>=222?0:Number(dist(g,holes[1])<dist(g,holes[0]));
      g.dist=dist(g,holes[g.core]);
    });
    // Leave room for the next line in the short verse pairs and closing call/response.
    // Reserve time for the next departure in the rapid call-and-response.
    const next=[42.72,52.18,62.26,71.84,118.80,128.18,153.52,
      245.25,247.11,250.13,252.09,254.77,256.71,259.51,261.34].find(at=>at>t+.55);
    const remaining=window.audioPlayer.duration-t;
    const budget=last ? (Number.isFinite(remaining)?Math.max(1,Math.min(4.15,remaining-.15)):3.45)
      : Math.min(3.82,next ? next-t-.14:3.82);
    if(!last)letters.sort((x,y)=>x.dist-y.dist);
    letters.forEach((g,i)=>{
      const rank=i/Math.max(1,letters.length-1);
      // Stable per-glyph timing: the same phrase replays identically after seeking.
      const drift=Math.sin(g.ch.charCodeAt(0)*.79+g.i*2.41);
      g.delay=rank*(last ? .55:.31)+.025*(1+drift);
      g.span=budget-g.delay-.16*(1-rank)-.04*(1-drift);
      const p=holes[g.core];
      g.start=Math.atan2(g.y-lift-p.y,g.x-p.x);
      g.radius=Math.hypot(g.x-p.x,g.y-lift-p.y);
      g.phase=p.phase;
      g.arc=(braid?2.5:duet?2.25:2.02)+rank*.34+.19*drift;
      g.lane=1.24+.28*rank+.043*drift+(braid ? .08*(i%2):0);
    });
    // Fan each stream into an arc; retain the signed spin across the +/- pi seam.
    for(let core=0;core<2;core++){
      const group=letters.filter(g=>g.core===core);
      if(group.length<2)continue;
      const origin=group[0].start;
      const step=Math.min(3.65/group.length,Math.max(.13,1.52*fs/Math.max(1,holes[core].r)));
      group.forEach((g,i)=>{
        const delta=g.start-origin;
        g.arc=Math.max(.46,2.36+Math.atan2(Math.sin(delta),Math.cos(delta))
          +step*((group.length-1)*.5-i));
      });
    }
    if(!c.layer){
      c.layer=document.createElement('canvas');
      c.layer.id='devour-ink';
      c.layer.setAttribute('aria-hidden','true');
      c.layer.style.cssText='pointer-events:none;position:fixed;left:0;top:0;width:100%;height:100%;z-index:31';
      const ratio=Math.min(devicePixelRatio||1,1.5);
      c.layer.width=innerWidth*ratio;c.layer.height=innerHeight*ratio;
      c.ctx=c.layer.getContext('2d');c.ctx.scale(ratio,ratio);
      document.body.appendChild(c.layer);
    }
    c.flight={letters,cell,atlas,t,last,lift};
  }
  function paintFlight(c,t,holes,mobile){
    const ctx=c.ctx,{letters,cell,atlas,last}=c.flight;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    let live=false;
    for(const g of letters){
      const p=holes[g.core], u=clamp((t-c.flight.t-g.delay)/g.span);
      if(u>=1)continue;
      live=true;
      // Approach in seconds, drift with the disc, then plunge through its rim.
      const age=u*g.span, entry=Math.min(1.03,g.span*.405);
      const attach=smooth(age/(entry*.69)),fall=smooth(age/entry);
      // Carry angular momentum through capture. Never ease to a stop on the rim.
      const inward=clamp((u-.68)/.32);
      const plunge=inward*inward;
      const sweep=.26*g.span*(u*u)+.74*plunge;
      const theta=g.start-g.arc*smooth(age/(entry*1.52))-(p.phase-g.phase)*fall-sweep;
      const rim=rimAt(holes,g.core,theta);
      const lane=lerp(g.lane,.48,plunge);
      const r=lerp(Math.max(g.radius,rim*lane),rim*lane,fall);
      const lift=c.flight.lift*smooth((t-c.flight.t)/.28);
      const x=lerp(g.x,p.x+Math.cos(theta)*r,attach);
      const y=lerp(g.y-lift,p.y+Math.sin(theta)*r,attach);
      // The glyph crosses the horizon before the last strokes vanish.
      const sink=smooth((1.14-lane)/.47);
      const stretch=.31*fall+.69*smooth(inward), fade=.28*fall+.72*sink;
      const tangent=smooth((age/entry-.36)/.75);
      const phi=theta+tangent*(Math.PI*.5-.59*plunge);
      const rot=Math.atan2(Math.sin(phi),Math.cos(phi));
      if(g.angle!==undefined){
        g.offset+=(rot-g.angle>Math.PI?-2:rot-g.angle < -Math.PI?2:0)*Math.PI;
      }else g.offset=0;
      g.angle=rot;
      const a=(rot+g.offset)*fall;
      const hue=g.core?'111,196,252':'255,166,119';
      if(u>.32){
        // A faint curved wake remains on the rotating rim after the ink vanishes.
        const length=Math.min(r*.92,(mobile?52:91))*stretch;
        const trail=ctx.createLinearGradient(x,y,x+length*Math.cos(phi),y+length*Math.sin(phi));
        trail.addColorStop(0,'#fff');trail.addColorStop(.29,'rgba('+hue+',.96)');trail.addColorStop(1,'rgba('+hue+',0)');
        ctx.save();ctx.strokeStyle=trail;ctx.lineCap='round';
        ctx.globalAlpha=smooth((u-.25)/.27)*(1-smooth((u-.72)/.28))*(last ? .87:.67);
        for(let i=0;i<(mobile?1:2);i++){
          ctx.lineWidth=i ? .55:1.35;ctx.beginPath();ctx.moveTo(x,y);
          for(let k=1;k<=8;k++){
            const d=k*length/8, angle=theta+d*tangent/Math.max(1,r);
            const radial=r+d*(1-tangent)+d*(.10+i*.07)*tangent;
            ctx.lineTo(p.x+Math.cos(angle)*radial,p.y+Math.sin(angle)*radial);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      if(fade<1){
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        ctx.scale((1+1.35*stretch)*(1-.73*sink),1-.93*stretch);
        ctx.globalAlpha=(1-fade)*(.9-.17*stretch);
        if(stretch>.06){
          ctx.shadowBlur=2.5;ctx.shadowColor='rgba('+hue+',.92)';
          ctx.shadowOffsetY=2.5*stretch;
        }
        const strips=stretch<.04?1:mobile?6:10,w=cell/strips;
        for(let j=0;j<strips;j++){
          const offset=j*w-cell*.5;
          // Local -X is closest to the hole: accelerate the leading strokes first.
          const left=offset-.68*stretch*offset*offset/cell;
          const width=w*(1-.68*stretch*(2*offset+w)/cell);
          // Bend the leading strokes more strongly near the photon ring.
          const lens=clamp(cell/Math.max(1,r)*2.6)*tangent;
          const curve=(.34+1.35*lens)*stretch*(offset+w*.5)*(offset+w*.5)/cell;
          ctx.drawImage(atlas,2*(g.i*cell+j*w),0,2*w,2*cell,left,curve-cell*.5,width+.32,cell);
        }
        ctx.restore();
      }
      if(u>.79){
        const flash=smooth((1.19-lane)/.19)*(1-smooth((.99-lane)/.32));
        // Circular mean avoids a discontinuity when a stream passes through +/- pi.
        const weight=flash*(last?1.5:1);
        p.ink.x+=weight*Math.cos(theta);p.ink.y-=weight*Math.sin(theta);
        p.ink.z+=weight;p.ink.w+=weight*clamp((u-.79)/.21);
        ctx.save();ctx.translate(x,y);
        ctx.rotate(theta);ctx.scale(1,3.6);
        const size=p.r*(last ? .15:.10);
        const glow=ctx.createRadialGradient(0,0,0,0,0,size);
        glow.addColorStop(0,'#fff');glow.addColorStop(.3,'rgba('+hue+',.52)');glow.addColorStop(1,'rgba('+hue+',0)');
        ctx.globalAlpha=flash*.26;ctx.fillStyle=glow;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore();
      }
    }
    for(const p of holes){
      const v=p.ink, mag=Math.hypot(v.x,v.y);
      if(mag<.0001){v.set(0,0,0,0);continue;}
      v.x/=mag;v.y/=mag;v.w/=v.z;v.z=1-Math.exp(-.53*mag);
    }
    if(!live){c.flight=null;c.layer.remove();c.layer=null;c.ctx=null;}
  }

  // A seek or late entry can skip any number of lines. Rebuild the hidden
  // prefix from the live lyric cursor, independent of which flights ran.
  function syncInkHistory(c,scroll,line,rest){
    if(c.cursor===line && c.rest===rest)return;
    c.cursor=line;c.rest=rest;
    const end=Array.prototype.indexOf.call(scroll.children,line)+(rest?1:0);
    while(c.hidden.length>end)c.hidden.pop().removeAttribute('data-devoured');
    while(c.hidden.length<end){
      const row=scroll.children[c.hidden.length];
      row.setAttribute('data-devoured','');
      c.hidden.push(row);
    }
  }

  // Store impact directions in the rotating disc frame. Audio time freezes on pause.
  function carryLight(c,t,holes,uniforms){
    for(let i=0;i<2;i++){
      const p=holes[i],v=p.ink,tail=c.tails[i];
      if(v.z>.035){
        tail.direction=Math.atan2(v.y,v.x)-p.phase;
        tail.time=t;
        tail.power=Math.max(v.z,tail.power);
      }
      const age=t-tail.time;
      if(age>=1.04 || age<0){tail.power=0;continue;}
      const angle=tail.direction+p.phase;
      const power=tail.power*(1-smooth(age/1.04))*(1-.56*v.z);
      (i?uniforms.uAfterB:uniforms.uAfterA).value.set(Math.cos(angle),Math.sin(angle),power,age/1.04);
    }
  }

  function swallowLyrics(wall,camera,mobile,holes){
    const body=document.body.classList, audio=window.audioPlayer;
    if(!audio || document.hidden || latest.reduced || !body.contains('hue-prism-active') ||
       body.contains('hue-visual-only') || body.contains('rgb-lightbox-open') ||
       !(body.contains('music-mode') || body.contains('hue-captions-set')))return releaseLyrics();
    const t=audio.currentTime;
    const view=(body.contains('hue-prism-only')?'prism':body.contains('music-mode')?'music':'home')+innerWidth+'/'+innerHeight;
    const jump=capture && (audio.seeking || capture.view!==view || t<capture.t-.05 || t>capture.t+.55);
    if(jump)capture.tails=null;
    if(jump && capture.layer){
      capture.layer.remove();capture.layer=null;capture.ctx=null;capture.flight=null;
    }
    const scroll=document.getElementById('playerLyricsScroll');
    const line=scroll && scroll.querySelector('.ig-lyric-line.active');
    if(!line || line.parentNode!==scroll)return releaseLyrics();
    if(capture && !capture.line.isConnected)releaseLyrics();
    if(!capture){
      const css=document.createElement('style');
      css.textContent='#playerLyricsScroll .ig-lyric-line[data-devoured]{visibility:hidden!important}';
      document.head.appendChild(css);
      capture={css,line,hidden:[],view,t};
    }
    const c=capture;
    // The two long instrumental gaps and final line have no immediate next cue.
    const tail=t<116.4?98.3:t<222.38?192.6:261.34;
    const changed=c.line!==line;
    const inRest=t>=tail;
    if(c.cursor && c.t===t && !changed && !c.flight && !c.tails)return;
    const departed=changed && c.line.nextElementSibling===line;
    const rest=c.t<tail && t>=tail;
    if(!jump && !audio.seeking && !audio.paused && (departed||rest) && !c.line.hasAttribute('data-devoured') &&
       getComputedStyle(scroll).visibility!=='hidden' && parseFloat(getComputedStyle(scroll).opacity)>.12){
      if(!holes)holes=horizons(wall,camera,latest.time);
      takeLine(c,c.line,t,holes,tail===261.34 && rest);
    }
    syncInkHistory(c,scroll,line,inRest);
    c.line=line;c.t=t;
    if(c.flight || c.tails){
      if(!holes)holes=horizons(wall,camera,latest.time);
      if(!c.tails)c.tails=[{time:-2,power:0},{time:-2,power:0}];
      if(c.flight)paintFlight(c,t,holes,mobile);
      carryLight(c,t,holes,wall.material.uniforms);
      if(!c.flight && !c.tails[0].power && !c.tails[1].power)c.tails=null;
    }
  }

  let rig = null;

  window.__hueFXFactories['09']=function(T,scene,mobile,renderer){
    ensureRig(T,scene,mobile);
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildDevourWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-devour-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    wallMesh.onBeforeRender = function(renderer, scene, camera){
      const u=this.material.uniforms;
      u.uAfterA.value.set(0,0,0,0);u.uAfterB.value.set(0,0,0,0);
      u.uInkA.value.set(0,0,0,0);u.uInkB.value.set(0,0,0,0);
      const trace=window.__hueResponse;
      const holes=this.userData.measureFocus || (trace && trace.railVisible()) ? horizons(this,camera,latest.time) : null;
      if(trace && holes)trace.cue(9,latest.time,holes[0].x/innerWidth,holes[1].x/innerWidth,holes[0].r/innerHeight);
      swallowLyrics(this,camera,camera.aspect<1,holes);
      if(this.userData.measureFocus){
        const [h,other]=holes;
        this.userData.measureFocus.uHole.value.set(h.x/innerWidth,1-h.y/innerHeight,h.r/innerHeight);
        this.userData.measureFocus.uTwin.value.set(other.x/innerWidth,1-other.y/innerHeight,other.r/innerHeight);
      }
    };
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      smoothBass: 0,
      smoothMid: 0,
      smoothHigh: 0,
      smoothKick: 0,
      avgBass: 0.22,
      prevBass: 0,
      prevLiveHigh: 0,
      beatKick: 0,
      lastBeatMs: 0,
      activeAge: 0,
      wasActive: false,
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
    ctx.globalAlpha *= 1-smooth((time-267)/2.65);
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
      if(capture)releaseLyrics();
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wasActive = false;
        rig.activeAge = 0;
        rig.beatKick = 0;
        rig.smoothKick = 0;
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
    if (!r.wasActive || Math.abs(s.time-r.lastSongTime)>.65) {
      r.specSmooth.fill(0);
      r.smoothBass=r.smoothHigh=r.smoothMid=0;
      r.wasActive = true;
      r.activeAge = 0;
      const initLow = live ? clamp(live.low * 1.2 * damp) : bassInstant;
      r.prevBass = initLow;
      r.avgBass = Math.max(0.22, initLow);
      r.prevLiveHigh = live ? live.high : 0;
      r.beatKick = 0;
      r.smoothKick = 0;
      r.lastBeatMs = nowMs;
    } else {
      r.activeAge = Math.min(10, r.activeAge + dt);
    }

    // 進場前 0.85 秒平滑拉起聲波與拍點幅度，確保黑洞優雅浮現不劇烈抖動
    r.lastSongTime=s.time;
    const enterRamp = smooth(r.activeAge / 0.36);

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
    const onsetHit =
      isAudioPlaying &&
      r.activeAge > 0.40 && (
        (bassFlux > 0.058 && relBass > 0.065 && bassInstant > 0.34 && (nowMs - r.lastBeatMs > 620)) ||
        (s.merge > 0.62 && bassInstant > 0.62 && (nowMs - r.lastBeatMs > 950))
      );

    if (onsetHit) {
      r.lastBeatMs = nowMs;
      r.beatKick = Math.max(r.beatKick, clamp(0.45 + relBass * 0.85 + bassFlux * 1.00) * damp * enterRamp);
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

    // 主體軌道取自歌曲時間，暫停時固定；局部反光跟隨即時頻譜收斂。
    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uInflowPhase.value = scoreAt(s.time,s.reduced,wu);
    wu.uMerge.value = s.merge;

    wu.uSwell.value = s.swell;
    wu.uDichroic.value = s.dichroic;
    wu.uBass.value = r.smoothBass;
    wu.uMid.value = r.smoothMid;
    wu.uHigh.value = r.smoothHigh;
    wu.uKick.value = r.smoothKick;
    wu.uSpec.value.set(r.specSmooth);
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();
