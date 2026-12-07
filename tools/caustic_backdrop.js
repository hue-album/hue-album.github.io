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
  '000000000000004adaYVXYWWYZXWYYWYYZYWYaaZXXXYYZZYXXXYZZYXYYYXWXXXYYYXWXYYXXXXYZYZYXXYZZYXXYYYYZZY' +
  'ddabZhkeaZbeecYYlmabdecYYXklZZadfcZZkleacfdZYXjkbZZbcdcYckjZYdljddaegihgklnoqsrprqoqpqrutqqpootu' +
  'pttqqrtrrrrruvssrqvvrruvuupqqppovvppqqssqruvsrtusqrruvrqponuwtsvwtyzvrqpqvurqrsuurrutqquvtrrrvvs' +
  'srrrttrrutturrqrrqvvqppqtusstvtsttsrrruvsutrruuruuqqpqroligmnfaZgkhZTklYUbhifefmnhcYgibRSkmcUVhm' +
  'mjhmngYZffedVRlmZabilieanpkjknomigooecchlmlknngacghhfWhlgbZfnnghkpqhbchjfVQkmdXZfhdfgmpkfjmkdegl' +
  'mfghhkkgXfooonfimnjfnpjedhgbbaZZYZabaYYZYabZYYZaaZajmmjfmqonkknmkgjpqomidaYYYZYaakqqqprrooopqsts' +
  'tuuuvwvsponvywvvyxstwyzywuxytsvxxwvuxwqtvxyyvvyxsxzxtrqpuyzzzzz--xsxzwvvvwwsqy---z---yvxyvwvvyyw' +
  'vxxutuxyyxwvwwtuuwxxwtxzwuuvwxxwyzwxyxutsrw-ywxyz-zwtyyvvvvutsty_-yz---yvxzyyyyusqqvwrrsrqqpruur' +
  'qrtsssssuussrqvvrquvuurrrqrquvqqststsswxsqrsssssuurrrpowwqttvxxututtstpfeilmlmorroonprsrsuupghkl' +
  'ihjqtssroprtrorronpqppqqsrnqoptrqqstssrrvwtqttqsroqrtuutojggklnnpsronoqsssuvtmihmmkinuvsssrpnsuu' +
  'tpmnssnrvxxvuuuvvvupruwxvvxyxtuxyxtspgdbZbaZaaaYYaZZZZZZbcbZZhllnllqqonqttrnprpomkigecaXXaabqvup' +
  'glnnopqrtuvvvvwwxwrpowywvvyxuuwy-zxwwyvttvyxvvxywtwzzzxvuwvuxwuusqry-zzzz--yvxzxvwxwvsqwz---z-_-' +
  'xwzyyzyyyxwxyvuxz--yxvwxuuuwywvsvxwuxyzxvwxzyxzwtutrvzzxxy--zytxzwxxvvussy-zzz-__yvy-yyzzzzywyxu' +
  'rrsppqrvvustwusssttssrqpvvrrtuqprrqqpquvtsqpqqqqtvsrvurrttuurrsrrvvtruvstuuttsrvvrstrrstruwursut' +
  'rrruvrssrqtussvvvvrrrqruusuurruusruurrrrvxvsvvrqstrrtuty-ywusobQ4YZQXdebXYTOUWaXXcaQFIZZTadebYUO' +
  'QOYaTWSCFEYdZRXaTF0002JQPQPF00quruutuwyzyz-yy-zxxwzzttxzz_-xvxzwuux-ywwyxttwyzyvuxywyxvtrqquyzzz' +
  'zz_-vvyzxvwvwvrqx--z-__--z-_-zwwwttswxstwxy-zwvwvrtwwxxurwwuvxzzywvz-zyxwxxtrx_zwy--_zwwzyzzxywt' +
  'rx_-z_-zzz-z____--zyyyxvqprrrrolrrjiloooppuupopssqnlrrmmnqwyxywwvrqrrrqomrsnnopnmoouvpoonsttuwwt' +
  'z_--wmaB000000000000000000000000000000000000';
const HUE_MORE_ENVELOPE_LEVELS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

// Dominant melodic pitch estimated from the harmonic spectrogram of audio/01.mp3.
// Smoothed and normalized from the 12th to 88th percentile at the same 8 Hz as the RMS curve.
const HUE_MORE_MELODY =
  '_______________________________-xpcNB3000000000000000001110000000000000000000000000000000127GSem' +
  'qtuwxvqgTH86AKWgkjcSH942211110000149EGE941000000000028JWhmjcRG720015BJRXbddedbWOG831001111000001' +
  '11111111001111111001112358ACDEFFGGHHHHHHHHHHGFEDDCCCCCB9645CLUZbbaZVOG84221111111111111111111111' +
  '11112235788779BEGHHGEA6446BGNTYbcbbaaaaZWTQPPNJE9646DPcox_______-z-_____________________________' +
  '____xriXLFEKTbfhhhiknqtvvwwwvurniecdegjpv___________________________________-xpdRKLTdntvqfRGDHQY' +
  'dfgilosuvwwwwwvurniecbabbdfjnswz-___________________-___________________________________________' +
  '______vZKB6311111111111111111111111111111111111000259DFHHHHHHHHIIIJKJGB63222236CHLLHC63211000000' +
  '00000011111110000000000000000000000147BEGHHILTix__paQKIIIIJMOQRSSSSSQMG8200000000011111111111111' +
  '111111111110011123579BCEFGHHIIJMRWabbYUQNMOSWYXSLD7203BMUacdcaWPG8421000000000000000001111222222' +
  '46BFKNQSWadgkosrkXLCABCDC9669HPVaejpttofTLILQVWTMD6113BNbllcOB300000000003BNbllbNC78DIMPQSWZdfhk' +
  'ptvtoifddddccbbaaabbcddbVMB2019JTcjrw-_____________-yqfTNTfry___________________________________' +
  '________________qRB42111111111111110000001110000000001122358BDFGHHIJNUgu___ugUMIGEA6311136BHNQSS' +
  'SSQMF8200111111111111111111111111224677520001248BEGHIJMRWbeghiiiheZTPOPRSSSRPLF8200005BED9531100' +
  '0011110011111100000000001111111236AEGGGGGGHHHHHHHHGEB743211100148CDBADIMOMG941000000001111111000' +
  '000000000000000136AGKLKJIILPUWUQLIGFFFGIKPVbhkkgZQH810000029HMOKE72002467510000018EJJE710037ABB9' +
  '51000028GOUXXVSOLIE9500000259EILNPQRSTUVXacdZSI942211111111110000000111111111111122357ADFHHHHHHI' +
  'IIKOUZefebXTRRRRRSSSSSTVYbdcYSORgy__tbLB532111111111111001111111112368BDFGHHHHHHHHHHHHHHIJMOPQRS' +
  'SRRTZp_______xfSI94236CGGC7421000123322126DKNKE730000123458BFIKNQQNLIHFDA9BEILMOPRSUURLC62112222' +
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
    if (accentHits.length && event[0] - accentHits[accentHits.length - 1][0] < 48) continue;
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

  // 偶發日暈七彩稜鏡光柱貼圖（清晰可見但柔霧高級的大氣光譜色散）
  function makePrismShaft(width = 224, height = 84) {
    const canvas = buffer(width, height);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const along = x / (canvas.width - 1);
      const taper = soften(along / .08) * (1 - soften((along - .26) / .74));
      const spread = .14 + .32 * along;
      for (let y = 0; y < canvas.height; y++) {
        const across = 2 * y / (canvas.height - 1) - 1;
        const env = bell(across / (spread * 1.48)) * (1 - soften((Math.abs(across) - .80) / .20));
        const hue = across * 4.2 + along * 2.0;
        const i = (y * canvas.width + x) * 4;
        image.data[i]     = 255 * (.62 + .38 * Math.cos(hue));
        image.data[i + 1] = 255 * (.62 + .38 * Math.cos(hue - 2.094));
        image.data[i + 2] = 255 * (.62 + .38 * Math.cos(hue - 4.188));
        image.data[i + 3] = 255 * clamp(env * taper * .90);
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
    if (!textures) {
      textures = {
        shaft: makeShaft(), accent: makeShaft(160, 64, true), cloudRay: makeShaft(144, 56),
        prism: makePrismShaft(),
        cloud: makeCloud(), mist: fog('cecece'), shadow: fog('92949a'),
        glow: fog('ffffff'), glint: fog('fff8e9', 96)
      };
    }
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
    const rawFloor = typeof window.__huePrismFloor === 'function' ? window.__huePrismFloor() : null;
    const floorY = height * (rawFloor == null ? .72 : rawFloor);
    const span = Math.min(width, floorY);
    const rays = width < height ? portraitRays : landscapeRays;
    const clouds = cloudsAt(reduced ? 0 : time);
    // 秒數劇情：1:44–2:12「看我 嘴裡的黑洞」連續漸變暗沉；2:12 雲開日出瞬間綻放金色柔暈＋七彩日暈
    const voidEclipse = soften((time - 103.5) / 3.5) * (1 - soften((time - 130.0) / 3.2));
    const returnBurst = soften((time - 132.5) / 1.8) * (1 - soften((time - 146.0) / 6.0));

    const bgR = Math.round(mix(252, 238, voidEclipse));
    const bgG = Math.round(mix(252, 240, voidEclipse));
    const bgB = Math.round(mix(252, 245, voidEclipse));
    ctx.fillStyle = `rgb(${bgR},${bgG},${bgB})`;
    ctx.fillRect(0, 0, width, height);

    drawTexture(ctx, textures.shadow, width * (.47 + flow * .20), floorY * (.19 + flow * .064),
      width * 1.52, floorY * .86, clamp(.39 + opening * .23 + .12 * energy + voidEclipse * .28));
    drawTexture(ctx, textures.mist, width * (.63 - flow * .16), floorY * (.33 + flow * .08),
      width * 1.31, floorY * .82, clamp(.14 + haze * .18 + .11 * trailingEnergy + voidEclipse * .16));
    drawTexture(ctx, textures.glow, width * (.79 + flow * .08 + melody * .17 + sway * .17), -floorY * .03,
      width * 1.39, floorY * .72, opening * (.14 + haze * .15 + energy * .17) * (1 - voidEclipse * .65) + returnBurst * .22);
    if (returnBurst > .01) {
      drawTexture(ctx, textures.glint, width * .76, floorY * .12, width * 1.15, floorY * .78, returnBurst * .34);
    }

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
      const shaftWidth = span * widthRatio * (.31 + opening * .17 + wave * 1.01 + pulse * .79) * (1 - voidEclipse * .42 + returnBurst * .18);
      ctx.save();
      ctx.translate(originX, originY);
      ctx.rotate(angle);
      ctx.globalAlpha = strength * presence * transmission * clamp(.18 + opening * .20 + wave * .51 + pulse * .32) * (1 - voidEclipse * .58);
      ctx.drawImage(textures.shaft, 0, -shaftWidth / 2, shaftLength, shaftWidth);
      // 偶發雲隙日暈七彩折射（2:12 雲開回歸瞬間強制綻放彩虹日暈！）
      const prismGate = Math.max(
        soften((Math.sin(time * (reduced ? .28 : .50) - .2) - .48) / .38) * soften((opening - .28) / .34),
        returnBurst * .92
      ) * (1 - voidEclipse * .85);
      if (prismGate > .01 && rayIndex < 2) {
        ctx.globalAlpha = strength * presence * transmission * prismGate * (.56 + .28 * wave + .22 * pulse);
        ctx.drawImage(textures.prism, 0, -shaftWidth * .68, shaftLength, shaftWidth * 1.36);
      }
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
