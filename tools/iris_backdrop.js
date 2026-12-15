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
        const spread = bend * (0.52 + t);
        const veinMask = fall ? .28 + .72 * bell((t - .49) / .33) : .58;
        const vein = (Math.sin(spread * 25 + t * 9) * .038 +
          Math.sin(spread * 53 - t * 13) * .013) * veinMask;
        const signal = fall ? .64 * bell((t - .34) / .142) * bell((bend + .1) / .22) : 0;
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

  // 擬真高空「七彩祥雲／珍珠母貝彩雲」多層 Domain-Warped FBM 雜訊工具（僅於啟動時生成一次，60fps 零負擔）
  function hash2(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise2(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function cloudFbm(x, y, seed, octaves = 5) {
    let v = 0, a = .52, f = 1;
    for (let i = 0; i < octaves; i++) {
      v += a * vnoise2(x * f, y * f, seed + i * 17);
      const nx = x * .80 - y * .60 + 2.3;
      const ny = x * .60 + y * .80 + 1.7;
      x = nx; y = ny;
      f *= 2.02; a *= .50;
    }
    return v;
  }

  // 生成「同體雙層」擬真高空雲霧（base = 常駐普通銀白／霧灰立體雲霧；irid = 光照到時才亮起的淡雅珍珠母貝彩虹火雲）
  function makeCloudPair(type = 'cirrus', seed = 11) {
    const w = 380, h = 190;
    const baseCanvas = surface(w, h), iridCanvas = surface(w, h);
    const baseCtx = baseCanvas.getContext('2d'), iridCtx = iridCanvas.getContext('2d');
    const baseImg = baseCtx.createImageData(w, h), iridImg = iridCtx.createImageData(w, h);
    const isPlume = type === 'plume', isWisp = type === 'wisp';
    const puffs = isPlume
      ? [[-.32, .12, .44, .42], [-.06, -.10, .48, .48], [.24, .06, .46, .44], [.44, .18, .34, .32], [-.18, .22, .38, .30]]
      : isWisp
      ? [[-.46, .04, .46, .22], [-.08, -.06, .52, .26], [.34, .06, .48, .22]]
      : [[-.44, .10, .42, .26], [-.14, -.04, .50, .32], [.18, -.08, .52, .30], [.46, .06, .40, .24], [.02, .16, .46, .22]];

    for (let y = 0; y < h; y++) {
      const ny = (y - h * .5) / (h * .5);
      for (let x = 0; x < w; x++) {
        const nx = (x - w * .5) / (w * .5);
        let mask = 0;
        for (let p = 0; p < puffs.length; p++) {
          const [px, py, rx, ry] = puffs[p];
          const d = Math.hypot((nx - px) / rx, (ny - py) / ry);
          if (d < 1.35) mask = Math.max(mask, 1 - soften((d - .18) / 1.12));
        }
        if (mask <= .01) continue;

        const sx = nx * (isPlume ? 2.7 : isWisp ? 2.0 : 2.3);
        const sy = ny * (isPlume ? 2.6 : isWisp ? 5.0 : 4.2);

        const qx = cloudFbm(sx, sy, seed, 4);
        const qy = cloudFbm(sx + 3.7, sy + 1.9, seed + 53, 4);
        const wx = sx + (qx - .5) * (isPlume ? 1.45 : 1.95);
        const wy = sy + (qy - .5) * (isPlume ? 1.25 : .92);

        const n = cloudFbm(wx * 1.25, wy * 1.25, seed + 101, 5);
        const nUp = cloudFbm(wx * 1.25, (wy - .16) * 1.25, seed + 101, 4);
        const fine = cloudFbm(wx * 3.8, wy * 3.4, seed + 211, 3);

        const raw = (n * .68 + fine * .32) * (.35 + .65 * mask) * mask;
        const density = soften((raw - .23) / .24);
        if (density <= .004) continue;

        // 1) 常駐普通雲霧本體：受光銀白雲頂 ＋ 柔和霧藍灰雲腹，具真實雲朵體積感
        const sunLit = clamp(.50 + (n - nUp) * 2.7 - ny * .18 + (fine - .5) * .28);
        const cloudR = lerp(.67, .97, sunLit);
        const cloudG = lerp(.71, .98, sunLit);
        const cloudB = lerp(.79, .99, sunLit);

        const i = (y * w + x) * 4;
        const alphaBase = clamp(density * (.62 + .22 * fine));
        baseImg.data[i]     = 255 * cloudR;
        baseImg.data[i + 1] = 255 * cloudG;
        baseImg.data[i + 2] = 255 * cloudB;
        baseImg.data[i + 3] = 255 * alphaBase;

        // 2) 光照彩虹火雲層：沿同一套雲體厚薄等高線與薄邊絲縷透出淡雅珍珠母貝七彩（平時不顯示，光照到才浮現）
        const contour = raw * 8.4 + qx * 3.8 + (isPlume ? ny * 1.8 : nx * 1.6 - ny * 2.0);
        const iridR = .76 + .24 * Math.cos(contour);
        const iridG = .76 + .24 * Math.cos(contour - 2.094);
        const iridB = .76 + .24 * Math.cos(contour - 4.188);
        const iridRidge = clamp(soften(density / .42) * (1 - soften((density - .58) / .42) * .42) * (.50 + .50 * sunLit));

        iridImg.data[i]     = 255 * clamp(lerp(cloudR, iridR, .78));
        iridImg.data[i + 1] = 255 * clamp(lerp(cloudG, iridG, .78));
        iridImg.data[i + 2] = 255 * clamp(lerp(cloudB, iridB, .78));
        iridImg.data[i + 3] = 255 * clamp(density * iridRidge * .92);
      }
    }
    baseCtx.putImageData(baseImg, 0, 0);
    iridCtx.putImageData(iridImg, 0, 0);
    return { base: baseCanvas, irid: iridCanvas };
  }

  // 常駐 5 朵錯落高空流雲參數：貼圖鍵名、初始相位、風速、基準高度、寬度比例、高度比例、微傾角
  const skyClouds = [
    { key: 'cloudCirrus', off: .08, speed: .018, y: .16, w: .68, h: .34, ang: -.08, depth: .92 },
    { key: 'cloudPlume',  off: .34, speed: .013, y: .26, w: .62, h: .38, ang:  .06, depth: .86 },
    { key: 'cloudWisp',   off: .58, speed: .024, y: .12, w: .74, h: .26, ang: -.05, depth: .78 },
    { key: 'cloudCirrus', off: .77, speed: .016, y: .32, w: .66, h: .32, ang:  .09, depth: .84 },
    { key: 'cloudPlume',  off: .91, speed: .020, y: .21, w: .56, h: .34, ang: -.06, depth: .88 },
  ];

  // Screen-space composition. Large drops stay apart, with smaller clusters nearby.
  const screenBeads = [
    [.067,.131,.43,0], [.079,.146,.20,1], [.050,.158,.12,2], [.116,.105,.23,2],
    [.183,.237,.57,1], [.207,.250,.16,0], [.217,.216,.25,2], [.044,.482,.36,0],
    [.064,.513,.18,1], [.141,.728,.43,2], [.163,.739,.14,1], [.087,.834,.19,0],
    [.897,.126,.60,1], [.923,.151,.17,0], [.851,.125,.26,2], [.944,.202,.22,2],
    [.800,.303,.35,2], [.835,.321,.14,0], [.914,.505,.53,1], [.929,.529,.15,2],
    [.855,.609,.28,0], [.943,.714,.40,1], [.925,.736,.18,2], [.825,.829,.17,0],
    [.358,.106,.14,0], [.660,.082,.23,2]
  ];
  const wetWordCue = 190.09; // Recorded beat near the sung “淋濕”.
  const waterSlides = [
    // Onset, screen x/y, volume scale, travel, duration, initial drift.
    [73.55,.825,.206,.61,.24,4.9,-1],
    [76.40,.157,.188,.53,.23,3.6,1],
    [77.33,.906,.234,.41,.27,3.4,-1],
    [78.63,.084,.306,.64,.31,4.0,1],
    [92.80,.224,.220,1.14,.45,6.6,-1],
    [116.72,.86,.283,.76,.29,4.8,1],
    [171.8,.902,.233,.57,.29,4.4,-1],
    [183.48,.134,.218,.69,.31,4.3,1],
    [185.37,.862,.169,.68,.32,4.1,-1],
    [187.57,.212,.273,.78,.29,3.2,1],
    [wetWordCue,.280,.173,1.24,.46,4.9,-1],
    [190.41,.809,.184,1.02,.51,5.2,1],
    [191.35,.094,.242,.83,.40,4.0,1],
    [192.59,.691,.118,.91,.39,4.3,-1],
    [194.33,.935,.265,.76,.48,4.1,1],
    [196.41,.175,.164,1.05,.53,4.8,-1],
    [198.61,.891,.191,.66,.24,3.8,-1],
    [225.15,.912,.255,.72,.28,4.6,-1],
    [239.67,.142,.216,.76,.42,5.7,1],
    [266.20,.825,.241,1.04,.27,9.1,1],
    [269.47,.137,.152,.83,.23,8.2,-1,1.12],
    [273.40,.691,.099,.56,.205,6.3,1],
    [346.22,.130,.201,.66,.33,5.6,1]
  ];

  function beadOutline(ctx, shape) {
    ctx.beginPath();
    ctx.moveTo(-.74, -.08);
    ctx.bezierCurveTo(-.77, -.48, -.47 + shape*.06, -.78, -.07, -.76);
    ctx.bezierCurveTo(.40, -.79 - shape*.06, .72, -.49, .80, -.06);
    ctx.bezierCurveTo(.84, .31, .51, .66 + shape*.13, .06, .72);
    ctx.bezierCurveTo(-.35, .79, -.78, .54, -.74, -.08);
    ctx.closePath();
  }

  function makeScreenBead(shape) {
    const canvas = surface(96, 96);
    const ctx = canvas.getContext('2d');
    ctx.translate(48, 48);
    ctx.scale(48, 48);
    const contact = ctx.createRadialGradient(.03,.14,.55,.08,.12,1.01);
    contact.addColorStop(0, 'rgba(42,67,95,0)');
    contact.addColorStop(.48, 'rgba(57,79,107,.32)');
    contact.addColorStop(.78, 'rgba(62,88,111,.10)');
    contact.addColorStop(1, 'rgba(62,88,111,0)');
    ctx.fillStyle = contact;
    ctx.fillRect(-1,-1,2,2);
    beadOutline(ctx, shape);
    ctx.clip();
    const depth = ctx.createRadialGradient(.14,.33,.025,.07,.22,.98);
    depth.addColorStop(0, 'rgba(251,255,255,.32)');
    depth.addColorStop(.40, 'rgba(254,255,255,.04)');
    depth.addColorStop(.58, 'rgba(106,143,168,.12)');
    depth.addColorStop(.78, 'rgba(39,67,111,.41)');
    depth.addColorStop(.94, 'rgba(37,55,86,.63)');
    depth.addColorStop(1, 'rgba(132,161,199,.47)');
    ctx.fillStyle = depth;
    ctx.fillRect(-1,-1,2,2);
    // The inverted distant horizon and a small caustic along the lower meniscus.
    const rim = ctx.createLinearGradient(-.70,.41,.66,.40);
    rim.addColorStop(0, 'rgba(110,136,188,0)');
    rim.addColorStop(.18, 'rgba(135,199,255,.61)');
    rim.addColorStop(.47, 'rgba(251,254,255,.96)');
    rim.addColorStop(.68, 'rgba(255,253,225,.91)');
    rim.addColorStop(.83, 'rgba(250,184,161,.50)');
    rim.addColorStop(1, 'rgba(94,143,169,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.moveTo(-.68, .22);
    ctx.bezierCurveTo(-.42,.88,.49,.75,.67,.19);
    ctx.bezierCurveTo(.34,.50,-.31,.68,-.68,.22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,65,103,.56)';
    ctx.lineWidth = .056;
    beadOutline(ctx, shape);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.87)';
    ctx.beginPath();
    ctx.ellipse(-.32,-.445,.213,.08,-.50,0,2*Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-.56,-.21,.044,0,2*Math.PI);
    ctx.fill();
    return canvas;
  }

  function makeWetGlint() {
    const canvas = surface(54, 54);
    const ctx = canvas.getContext('2d');
    ctx.translate(27, 27);
    ctx.rotate(-.46);
    ctx.scale(1.40, 1);
    const highlight = ctx.createRadialGradient(0, 0, 0, 0, 0, 23);
    highlight.addColorStop(0, 'rgba(255,255,255,1)');
    highlight.addColorStop(.26, 'rgba(255,255,255,.77)');
    highlight.addColorStop(.56, 'rgba(245,251,255,.28)');
    highlight.addColorStop(1, 'rgba(245,251,255,0)');
    ctx.fillStyle = highlight;
    ctx.fillRect(-27,-27,54,54);
    return canvas;
  }

  function makeRainDrop() {
    const canvas = surface(28, 80);
    const ctx = canvas.getContext('2d');
    const streak = ctx.createLinearGradient(0, 0, 0, 78);
    streak.addColorStop(0, 'rgba(232,238,247,0)');
    streak.addColorStop(.50, 'rgba(232,243,251,.18)');
    streak.addColorStop(.84, 'rgba(255,255,255,.88)');
    streak.addColorStop(1, 'rgba(221,234,248,0)');
    ctx.fillStyle = streak;
    ctx.beginPath();
    ctx.ellipse(14, 39, 3.2, 37, 0, 0, Math.PI * 2);
    ctx.fill();
    const drop = ctx.createRadialGradient(12, 65, 0, 14, 66, 10);
    drop.addColorStop(0, 'rgba(255,255,255,.96)');
    drop.addColorStop(.39, 'rgba(237,248,255,.40)');
    drop.addColorStop(.70, 'rgba(98,130,159,.22)');
    drop.addColorStop(1, 'rgba(98,130,159,0)');
    ctx.fillStyle = drop;
    ctx.fillRect(0, 51, 28, 29);
    return canvas;
  }

  function wetWindow(time, start, rise, end, fall) {
    return soften((time - start) / rise) * (1 - soften((time - end) / fall));
  }

  function drawBead(ctx, x, y, radius, shape, stretch, amount, light, sx, sy, focus, emitLens) {
    if (amount < .015 || radius < .75) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(radius,radius * stretch);
    ctx.globalAlpha = clamp(amount);
    const sample = textures.waterSample;
    if (focus) {
      if (emitLens) emitLens(x, y, .765 * radius, stretch, clamp(amount));
      // Invert the field across the focus. A second, wider sample compresses
      // the outer edge of the lens. No per-frame CPU readback of the scene.
      ctx.save();
      beadOutline(ctx, shape * .5);
      ctx.clip();
      ctx.scale(-1,-1);
      const reach = radius * 3.4;
      ctx.drawImage(sample,(x - reach)*sx,(y - reach)*sy,2*reach*sx,2*reach*sy,-1,-1,2,2);
      ctx.beginPath();
      ctx.ellipse(-.015,-.08,.63,.57,.12,0,Math.PI*2);
      ctx.clip();
      ctx.drawImage(sample,(x - radius * 1.23)*sx,(y - radius * 1.5)*sy,
        radius*2.64*sx,radius*2.64*sy,-.73,-.73,1.46,1.46);
      ctx.restore();
    }
    ctx.drawImage(textures.beads[shape], -1,-1,2,2);
    ctx.globalAlpha = clamp(amount * light);
    ctx.drawImage(textures.wetGlint, -.73,-.74,.81,.59);
    ctx.restore();
  }

  // Distance along the glass is a function of audio time. Capillary adhesion
  // briefly pins a bead at two points, then the added mass pulls it free.
  function slideDistance(t) {
    return t * t * (.79 + .21 * t)
      + .026 * Math.sin(11 * t) * Math.sin(Math.PI * t) * t;
  }

  function slideX(d, side, seed) {
    return side * (.67 * d + .22 * Math.sin(9.5 * d) + .056 * Math.sin(22 * d + seed) - .056 * Math.sin(seed));
  }

  // A narrow meniscus forms before the two lenses overlap. Work in a
  // coordinate system along their line of centres so it follows the glass.
  function waterNeck(ctx, x, y, ax, ay, r, pressure, opacity) {
    if (pressure < .025 || r < 3.5) return;
    const dx = ax-x, dy = ay-y, d = Math.sqrt(dx*dx + dy*dy);
    if (d < .43*r || d > 1.9*r) return;
    const half = r*(.075 + .32*pressure);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(dy,dx));
    ctx.globalAlpha = clamp(opacity * pressure * soften((d/r-.43)/.32));
    const g = ctx.createLinearGradient(0,-half,0,half);
    g.addColorStop(0,'rgba(92,123,164,.38)');
    g.addColorStop(.32,'rgba(255,255,255,.89)');
    g.addColorStop(.74,'rgba(182,203,234,.51)');
    g.addColorStop(1,'rgba(71,98,138,.38)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0,-half*1.6);
    ctx.bezierCurveTo(d*.44,-half*.32,d*.62,-half*.48,d,-half);
    ctx.lineTo(d,half);
    ctx.bezierCurveTo(d*.62,half*.48,d*.44,half*.32,0,half*1.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Taper the ribbon towards its older end. A horizontally inverted sample
  // of the neighbouring sky bends through it like a narrow cylinder.
  function waterTrail(ctx, startX, startY, run, travel, fall, head, side, seed, alpha, sx, sy) {
    const origin = slideDistance(Math.max(0,fall-.31));
    const top = startY + run*origin, len = (travel-origin)*run;
    if (len < 1) return;
    const n = head > 12 ? 13 : 8;
    const low = startX - head*1.35, high = startX + head*1.35;
    ctx.save();
    ctx.beginPath();
    for (let j=0;j<=2*n+1;j++) {
      const p = j<=n ? j/n : (2*n+1-j)/n;
      const d = lerp(origin,travel,p);
      const width = head*(.044+.118*p+.16*p*p*p*p+.029*Math.sin(31*d+seed));
      const x = startX + head*slideX(d,side,seed) + (j<=n ? -width : width);
      if (!j) ctx.moveTo(x,top);
      else ctx.lineTo(x,top+p*len);
    }
    ctx.closePath();
    const film = ctx.createLinearGradient(0,top,0,top+len);
    film.addColorStop(0,'rgba(103,133,169,0)');
    film.addColorStop(.48,'rgba(103,133,169,.24)');
    film.addColorStop(1,'rgba(85,113,157,.45)');
    ctx.globalAlpha = clamp(alpha);
    ctx.lineWidth = Math.max(.42,head*.068);
    ctx.strokeStyle = film;
    ctx.stroke();
    ctx.clip();
    if (head > 6 && len > head) {
      ctx.save();
      ctx.translate(high+low,0);
      ctx.scale(-1,1);
      ctx.globalAlpha = clamp(alpha*.51*soften((len-head)/head));
      ctx.drawImage(textures.waterSample,(startX-head*3)*sx,top*sy,head*6*sx,len*sy,low,top,high-low,len);
      ctx.restore();
    }
    const frost = ctx.createLinearGradient(0,top,0,top+len);
    frost.addColorStop(0,'rgba(248,250,255,0)');
    frost.addColorStop(.35,'rgba(232,241,255,.33)');
    frost.addColorStop(.82,'rgba(253,255,255,.58)');
    frost.addColorStop(1,'rgba(193,217,246,.57)');
    ctx.fillStyle = frost;
    ctx.fillRect(low,top,high-low,len);
    ctx.restore();
  }

  function drawWaterSlide(ctx, width, height, time, slide, gain, sx, sy, glint, emitLens) {
    const [at,u,v,size,length,duration,side,hold=.71] = slide;
    const age = time - at;
    if (age < 0 || age > duration + 3.6) return;
    const seed = u*18+v*7;
    const startX = width*u, startY = height*v;
    const head = Math.min(26,Math.min(width,height) * (.011 + size*.023));
    const join = soften((age-.18)/.61);
    const fall = clamp((age-hold)/(duration-hold));
    const travel = slideDistance(fall);
    const run = height*length;
    const x = startX + head * slideX(travel,side,seed);
    const y = startY + run * travel;
    const appear = soften(age/.23);
    const fade = 1 - soften((age - duration + .47)/.63);
    const volume = gain * appear * (1-.63*soften((y/height-.44)/.15));
    const trailLife = 1 - soften((age-duration+.07)/1.24);
    if (travel > .002 && trailLife > .01) {
      waterTrail(ctx,startX,startY,run,travel,fall,head,side,seed,volume*trailLife,sx,sy);
    }
    for (let i=0;i<8;i++) {
      const key = Math.round(u*1000);
      const position = .15 + i*.104 + .04*hash2(key,i,35);
      const residualAge = age - (hold + position*(duration-hold));
      if (residualAge <= 0) continue;
      const release = wetWindow(residualAge,0,.32,1.12+hash2(key,i,14)*.61,1.83);
      const d = slideDistance(position);
      const beadX = startX + head * (slideX(d,side,seed) + (hash2(key,i,88)-.5)*.29);
      const r = head * (.132+.118*hash2(key,i,10)) * (.73+.27*release);
      drawBead(ctx,beadX,startY+run*d,r,i%3,1.15,release*.56,.6,sx,sy,false);
    }
    if (fade < .005) return;
    // Pair of buds briefly touch, recoil and then start falling as a single lens.
    if (join < 1) {
      const split = 1-join;
      const ax=x-side*head*1.08*split, ay=y-head*1.69*split;
      waterNeck(ctx,x,y,ax,ay,head,soften((join-.09)/.51),volume);
      drawBead(ctx,ax,ay,head*.62*(1-.29*join),2,1+.36*join,
        volume*(1-soften((join-.41)/.42)),.71,sx,sy,true,emitLens);
    }
    const stop = slideDistance(.57);
    const collect = soften(1-(stop-travel)*run/(head*1.95));
    if (collect < 1) {
      const ax = lerp(startX+head*slideX(stop,side,seed),x,collect*.44);
      const ay = lerp(startY+run*stop,y,collect*.44);
      waterNeck(ctx,x,y,ax,ay,head,soften(collect/.58),volume);
      drawBead(ctx,ax,ay,head*.5,1,1.11+.21*collect,
        volume * (1-collect)*.83,.82,sx,sy,false);
    }
    const tug = bell((fall-.57)/.049);
    const neck = bell((age-hold)/.19);
    const recoil = .063*Math.sin(19*(age-.62))*bell((age-.72)/.31);
    const stretch = .97 + .47*fall + .32*neck - .18*tug + recoil;
    // Conserve the projected body while stretching, including absorbed pearls.
    const radius = head*(.76+.17*join+.07*collect)/stretch;
    drawBead(ctx,x,y,radius,0,stretch*stretch,volume*fade,
      .66+.48*glint+.25*tug,sx,sy,true,emitLens);
  }

  function drawScreenWater(ctx, width, height, time, bloom, low, glintStrength, reduced, emitLens) {
    if (time < 3 || width < 72 || height < 72) return;
    const first = wetWindow(time, 73, 5, 119, 8);
    const strain = wetWindow(time, 163.94, 5, wetWordCue, 9);
    const downpour = wetWindow(time, wetWordCue - .30, .72, wetWordCue + 6, 11);
    const returning = wetWindow(time, 221.8, 7, 245, 8);
    const suspended = wetWindow(time, 260, 5, 280, 14);
    const rain = Math.max(first * .32, strain * .46, downpour, returning * .38, suspended*.23);
    const smallView = width < height;
    const span = Math.min(width, height);
    const sample = textures.waterSample;
    const sampleScale = Math.min(1, 560 / Math.max(width, height));
    const sampleWidth = Math.max(1, Math.round(width * sampleScale));
    const sampleHeight = Math.max(1, Math.round(height * sampleScale));
    if (sample.width !== sampleWidth || sample.height !== sampleHeight) {
      sample.width = sampleWidth;
      sample.height = sampleHeight;
    }
    textures.waterContext.drawImage(ctx.canvas, 0, 0, sampleWidth, sampleHeight);
    const sx = sampleWidth / width, sy = sampleHeight / height;
    if (!reduced) {
      for (const slide of textures.waterSlides) {
        drawWaterSlide(ctx,width,height,time,slide,.77 + low*.19,sx,sy,glintStrength,emitLens);
      }
    }
    const focalRangeA = wetWindow(time, 101.42, .35, 103.95, 1.45);
    const focalRangeB = wetWindow(time, 223.30, .42, 225.85, 1.30);
    const lastLight = wetWindow(time, 336.04, 3.6, 386.32, 3.86);
    const focalRadius = Math.min(28, span * .039);
    const light = reduced ? .55 + .41*glintStrength : .68 + .52*glintStrength;
    if (!reduced && time >= 101.42 && time < 234) {
      const firstChorus = time < 223.30;
      const spot = firstChorus
        ? [101.42,smallView ? .378 : .538,smallView ? .244 : .288,1.27,.205,6.72,-1,1.63]
        : [223.30,smallView ? .633 : .662,smallView ? .273 : .326,1.16,.186,6.40,1,1.42];
      if (time < spot[0]+spot[5]+3.6) drawWaterSlide(ctx,width,height,time,spot,.88,sx,sy,glintStrength,emitLens);
    }
    if (reduced && focalRangeA > .015) drawBead(ctx, width * (smallView ? .378 : .538), height * (smallView ? .244 : .288), focalRadius, 1, .94,
      focalRangeA * .87, light, sx, sy, true, emitLens);
    if (reduced && focalRangeB > .015) drawBead(ctx, width * (smallView ? .633 : .662), height * (smallView ? .273 : .326), focalRadius * .91, 2, 1.08,
      focalRangeB * .83, light, sx, sy, true, emitLens);
    if (lastLight > .015) drawBead(ctx, width * .778, height * .272,
      focalRadius * (.89-.26*soften((time-354)/28)), 0, .93,
      lastLight * .74, .64 + .37*glintStrength, sx, sy, true, emitLens);

    for (const [index, [u,v,size,shape]] of screenBeads.entries()) {
      if (smallView && index % 5 === 2 && size < .30) continue;
      const form = soften((time-3.46-hash2(index,9,4)*15)/4.3);
      const dew = index===5 || index===14 || index===18;
      const drying = soften((time-(dew ? 338 : 305)-11*hash2(index,1,5))/(dew ? 7 : 11));
      const life = form*(1-drying);
      if (life <= .005) continue;
      const hue = light + (index%3 === 0 ? .17 : -.1);
      const material = (.42+.15*bloom+.25*rain)*life;
      const radius = Math.min(17,span*(.0026+.024*size)) * (.46+.54*life);
      drawBead(ctx,width*u,height*v,radius,shape,.84 + (index%5)*.086,
        material,hue,sx,sy,size > .35,size >= .53 ? emitLens : null);
    }
    if (rain < .015) return;
    // A spray striking the glass on “淋濕”. Handled as deterministic cohorts
    // so a seek directly to a collision works without persistent particle state.
    if (downpour > .002) {
      const count = smallView ? 36 : 58;
      for (let i=0;i<count;i++) {
        const u = .04 + .92*hash2(i,81,3);
        const v = .097 + .53*hash2(i,28,4);
        const at = wetWordCue + (i%3)*.32 + hash2(i,4,8)*.23;
        const life = wetWindow(time,at,reduced ? .75 : .14,at+3+hash2(i,27,6)*6,4.3);
        const size = hash2(i,3,58);
        const radius = Math.min(9,span*(.003+.014*size)) * (.72+.28*life);
        const displacement = reduced ? 0 : soften((time-at-.42)/6.8)*radius*1.55;
        drawBead(ctx,u*width,v*height+displacement,radius,i%3,1+size*.1,
          life*downpour*(.38+.3*size),light,sx,sy,false);
      }
    }
    if (reduced) return;
    const count = smallView ? 8 : 12;
    for (let i = 0; i < count; i++) {
      const speed = .105 + hash2(i, 3, 13) * .18;
      const elapsed = time * speed + hash2(i, 4, 19);
      const cycle = Math.floor(elapsed);
      const age = elapsed - cycle;
      const spread = hash2(i, cycle, 26);
      const x = width * ((i % 2 ? .74 : .028) + spread * .19 + age * .022 + Math.sin(age * 6) * .006);
      const y = height * (.085 + age * (.48 + hash2(i, cycle, 29) * .33));
      const size = span * (.62 + hash2(i, cycle, 39) * .69);
      const life = soften(age / .18) * (1 - soften((age - .76) / .24));
      const light = rain * life * (.42 + .15 * bloom + glintStrength * .18);
      drift(ctx, textures.rain, x, y, size * .021, size * .086, -.068, light);
    }
  }



  function softTile(source,w,h){
    const tile=surface(w,h), scaled=surface(w*4,h*4);
    const bokeh=w<=10, inset=bokeh?1:0;
    tile.getContext('2d').drawImage(source,inset,inset,w-inset*2,h-inset*2);
    const ctx=scaled.getContext('2d');
    ctx.drawImage(tile,0,0,w*4,h*4);
    if(bokeh){
      ctx.scale(w*2,h*2);
      const mask=ctx.createRadialGradient(1,1,.47,1,1,.99);
      mask.addColorStop(0,'#fff');mask.addColorStop(1,'rgba(255,255,255,0)');
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=mask;
      ctx.fillRect(0,0,2,2);
    }
    return scaled;
  }
  function prepare() {
    const standards = makePetal([104, 105, 161], [200, 190, 232], 'standard');
    const blue = makePetal([58, 75, 145], [143, 163, 220], 'fall');
    const pink = makePetal([127, 73, 117], [225, 168, 193], 'fall');
    const ivory = makePetal([140, 150, 148], [234, 223, 190], 'fall');
    const waterSample = surface(1, 1);
    return {
      bend: [0, .25, .50, .75, 1].map(flex => makeIris(blue, standards, flex)),
      rose: makeIris(pink, standards),
      ivory: makeIris(ivory, standards),
      leaf: makePetal([72, 111, 101], [166, 200, 166], 'leaf'),
      sage: makeVeil('#b2d9cc'),
      violet: makeVeil('#c2b5e5'),
      amber: makeVeil('#f6dfb0'),
      glint: makeVeil('#f6bf65'),
      rain: makeRainDrop(),
      beads: [0, .5, 1].map(makeScreenBead),
      wetGlint: makeWetGlint(),
      waterSlides: waterSlides.map(([at,...shape]) => [at === wetWordCue ? at : waterSlideOnBeat(at),...shape]),
      roseLight: makeVeil('#e799ae'),
      distant: [blue,ivory].map(petal=>softTile(makeIris(petal,standards),17,17)),
      bokeh: [blue,ivory].map(petal=>softTile(petal,10,14)),
      nearGlass: [blue,ivory].map(petal => {
        const image=surface(32,32);
        image.getContext('2d').drawImage(makeIris(petal,standards),0,0,32,32);
        return image;
      }),
      waterSample,
      waterContext: waterSample.getContext('2d'),
      cloudCirrus: makeCloudPair('cirrus', 19),
      cloudPlume: makeCloudPair('plume', 47),
      cloudWisp: makeCloudPair('wisp', 83),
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

  function waterSlideOnBeat(time) {
    const events = HUE_IRIS_AUDIO_EVENTS.low;
    const target = time * 100;
    let pick = time;
    let best = 0;
    for (let i = lastOnset(events, target - 24) + 1; i < events.length; i++) {
      const [onset, strength] = events[i];
      if (onset > target + 24) break;
      const score = strength - Math.abs(onset - target) * .85;
      if (strength >= 65 && score > best) {
        best = score;
        pick = onset / 100;
      }
    }
    return pick;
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

  // The same wind bends the far bank, the bloom and the shafts between clouds.
  function lightGarden(ctx, w, h, floor, q) {
    const { clock, t, garden, call, word, hit, warm, sink, thorn, river, sustain, vanish, dawn, memory } = q;
    const field = soften((t - 83) / 5) * (1 - soften((t - 122) / 10));
    const {glassWind,autumn,lift,gather,radiance,silent,calm}=q;
    const light = (.19 + .19 * call + .14 * word + .08 * hit + .52 * warm + .48*dawn
                   +.18*glassWind+.24*lift+.12*gather+.16*radiance)*(1-.78*calm)*(1-silent);
    const wind = Math.sin(.19 * clock);
    ctx.save();
    const dusk = ctx.createLinearGradient(0,0,0,floor*.9);
    dusk.addColorStop(0, '#58568e');
    dusk.addColorStop(1, '#c8daeb00');
    ctx.globalAlpha = (.18 + .32 * Math.max(thorn,.74*autumn) + .18 * river + .15 * vanish+.21*sink+.22*calm) * (1 - .8*warm);
    ctx.fillStyle = dusk;
    ctx.fillRect(0,0,w,floor*.9);
    if(autumn+calm>.001)drift(ctx,textures.violet,w*.39,h*.13,1.45*w,.92*h,-.34,.63*calm+.52*autumn);
    if(gather+lift+radiance>.001)drift(ctx,textures.amber,w*(.52+.22*wind),h*.24,1.06*w,.82*h,-.59,
      .57*gather+.24*lift+.34*radiance);
    if(memory>.001 || sink>.001 || dawn>.001) {
      drift(ctx,textures.roseLight,w*(.59+.06*wind),h*.29,w*.89,h*.69,-.36,memory*.51);
      drift(ctx,textures.violet,w*.74,h*.17,w*1.02,h*.62,.31,sink*.51);
      drift(ctx,textures.amber,w*(.24+.20*dawn),h*(.09+.19*dawn),w*1.16,h*.68,-.58,.54*sink+.32*dawn);
    }
    for (let j=0; j<5; j++) {
      ctx.save();
      const x = w * (.19 + .064*j + .169*wind + .043*Math.sin(clock*.36+j) - .12*dawn
        + (.085*lift+.043*glassWind)*Math.sin(clock*.55-.4*j));
      const tilt=.48+.055*j+.074*wind;
      ctx.transform(1,0,tilt,1,x,0);
      const spread = w*(j===2? .18:.038+.024*Math.cos(j*5.2));
      const ray=ctx.createLinearGradient(-spread,0,spread,0);
      ray.addColorStop(0,'#fffef000');
      ray.addColorStop(.5,'rgb(255,'+Math.round(255-6*warm)+','+Math.round(255-39*warm)+')');
      ray.addColorStop(1,'#fffffb00');
      ctx.fillStyle=ray;
      ctx.globalAlpha=clamp(light*(.41+.22*Math.sin(clock*.52+j*2.1)+.35*sustain+
        .42*lift*q.power[j%3]));
      ctx.fillRect(-spread,0,2*spread,floor);
      ctx.restore();
    }
    if(field+garden>.001){
      const count=w<h?15:27;
      for(let j=0;j<count;j++) {
        const seed=j*2.399;
        const side=(j*.61803399)%1, depth=.5+.5*Math.cos(seed);
        const wave=soften((t-342.92-Math.abs(side-.49)*5.4-depth*1.7)/3.7);
        const strength=clamp(.56*field+wave);
        const size=Math.min(h,w)*(.059+.108*depth)*(.38+.62*strength);
        const breeze=garden*Math.sin(clock*.79-side*7.2);
        const x=w*side+size*(.13*Math.sin(clock*.43+seed)+.12*breeze);
        const y=floor*(.64-.18*Math.sin(seed*1.63)-.12*strength+.072*depth);
        const angle=.18*Math.cos(seed)+.07*Math.sin(clock*.47+seed)+.091*breeze;
        const a=strength*(.18+.35*depth)*(1-.19*garden);
        ctx.globalAlpha=a*(1-.6*garden);
        ctx.lineWidth=size*.022;
        ctx.strokeStyle='#57877c';
        ctx.beginPath();
        ctx.moveTo(x,y+size*.022);
        ctx.quadraticCurveTo(x-angle*size+size*.23*wave,y+size*.86,w*side,floor*.98);
        ctx.stroke();
        if(garden>.01){
          ctx.save();
          ctx.translate(x+size*(.07*wave-.31*angle),y+.83*size);
          petal(ctx,textures.leaf,-.26+angle,size*.31,size*.68,a*.56*garden);
          petal(ctx,textures.leaf,.38+angle,size*.28,size*.51,a*.44*garden);
          ctx.restore();
        }
        ctx.globalAlpha=1;
        drift(ctx, garden>0?textures.distant[j%2]:j%5===3?textures.ivory:textures.bend[1],
          x,y,size,size*.89,angle+.033*hit*(1-garden),a);
      }
    }
    if(garden>.001){
      // Stagger the banks on opposite sides. Near blooms keep a clear
      // center for the iris; their leaves move more than the distant field.
      for(let j=0;j<10;j++){
        const pair=Math.floor(j/2),side=(j%2)*2-1;
        const near=pair>=3, seed=1.95*j;
        const progress=soften((t-345.46-pair*1.86-(j%2)*.91)/5.25);
        if(progress<.002)continue;
        const scope=Math.min(w,h);
        const wave=Math.sin(clock*.79-3.6-side*(2+.45*pair));
        const angle=side*(.27+.16*Math.sin(seed))+.088*Math.sin(clock*.43+seed)+.082*wave;
        const x=w*(.50+side*(.276+.064*pair+.042*Math.sin(seed)))+
                scope*((near? .036:.019)*Math.sin(clock*.23+seed)+.012*wave);
        const y=floor*(.51+.13*Math.sin(seed+.87)+.34*(1-progress)+(near? .16:0));
        const s=scope*(near? .48:.26)*(.53+.47*progress)*(.94+.12*Math.cos(seed));
        const a=(near? .59:.48)*progress*(.95+.09*wave+.08*radiance);
        ctx.save();
        ctx.translate(x,y+s*.53);
        petal(ctx,textures.leaf,-.24+angle,s*.34,s*.78,a*.82);
        petal(ctx,textures.leaf,.36+angle,s*.38,s*.73,a*.68);
        ctx.restore();
        drift(ctx,near?textures.nearGlass[j%2]:j%3?textures.bend[1]:textures.ivory,
          x,y,s,s*.92,angle,a);
        drift(ctx,textures.glint,x,y,s*.32,s*.26,angle,a*(.32+hit+.32*sustain));
      }
    }
    ctx.fillStyle='#fff';
    for(let j=0;j<24;j++){
      const progress=(j*.638+clock*.032)%1;
      ctx.globalAlpha=clamp((.10+.48*sustain+.26*hit+.26*warm+.55*sink+.25*memory)*Math.sin(progress*Math.PI));
      ctx.beginPath();
      ctx.arc(w*((j*.414+.12*Math.cos(clock*.29+j)+1)%1),floor*(.72-.65*progress),
        (.0009+.0015*(.5+.5*Math.sin(j*21))+.0016*sink)*Math.min(w,h),0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Deliberately outside the focus plane, under the water on the screen.
  // Tiny prefiltered petal textures avoid a full-frame blur on mobile.
  function gardenEdges(ctx,w,h,floor,q) {
    if(q.t<353)return;
    const narrow=w<h;
    for(let i=0;i<3;i++){
      const entry=soften((q.t-353-i*3.7)/6.8);
      if(entry<.002)continue;
      const right=i!==1;
      const phase=.28*q.clock+2.18*i;
      const width=Math.min(w,h)*(i===2? .33:.49);
      const x=(right?w:0)+width*((right?1:-1)*.14+.103*Math.sin(phase));
      const y=floor*((i===2? .30:i? .64:.74)+.052*Math.cos(phase*.69));
      const angle=(right? .93:-.87)+.154*Math.sin(phase*.83);
      const opacity=entry*(narrow? .27:.35)*(.87+.11*Math.sin(phase)+.12*q.sustain);
      drift(ctx,textures.bokeh[i%2],x,y,width,1.39*width,angle,opacity);
    }
  }


  window.__drawHueIris = function (ctx, width, height, time, _bass, reduced) {
    if (!textures) textures = prepare();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, ...to] = cues[index];
    const from = cues[Math.max(0, index - 1)];
    const blend = soften((time - start) / 5);
    const [bloom, distance, rose, warm] = to.map((value, i) => lerp(from[i + 2], value, blend));
    const story = window.__irisCue(time,reduced);
    const phase = story.clock * .12;
    const bendStrength = response(HUE_IRIS_AUDIO_EVENTS.low, time, .22, .75, 2.1);
    const flutter = petalFlutter(time, reduced);
    if(window.__hueResponse)window.__hueResponse.cue(2,time,bendStrength,bloom,story.vanish);
    const glintStrength = response(HUE_IRIS_AUDIO_EVENTS.high, time, reduced ? .36 : .16, reduced ? .88 : .49, reduced ? 2.4 : 1.6);
    const rawFloor = typeof window.__huePrismFloor === 'function' ? window.__huePrismFloor() : null;
    const floor = height * (rawFloor == null ? .72 : rawFloor);
    // 秒數劇情：2:44「帶刺的枝葉」微冷紫暮色；5:36「成了一座花園」尾奏彩虹火雲滿開＋金色夕陽餘暉
    const thornTwilight = soften((time - 163.5) / 3.5) * (1 - soften((time - 203.0) / 4.0));
    const gardenFinale = soften((time - 335.5) / 4.5);

    ctx.fillStyle = '#fafbf9';
    ctx.fillRect(0, 0, width, height);

    drift(ctx, textures.sage, width * (.38 + .15 * Math.sin(phase * .43)), floor * .38, width * 1.18, floor * .76, -.37, .64 * (1 - thornTwilight * .25));
    drift(ctx, textures.violet, width * (.72 - .17 * Math.sin(phase * .57)), floor * .23, width * 1.09, floor * .87, .30, clamp(.44 + bloom * .23 + thornTwilight * .28));
    drift(ctx, textures.amber, width * (.16 + .18 * Math.sin(phase * .25)), floor * .49, width * .96, floor * .53, -.56, clamp(warm * .72 + gardenFinale * .38));

    // 常駐多層次飄逸雲霧（嚴格在鳶尾花圖層下方！平時銀白飄散，陽光掃過與 5:36 尾奏花園滿開時點亮彩虹火雲）
    const windMul = reduced ? 0 : 1;
    const sunBeamCycle = Math.max(soften((Math.sin(time * (reduced ? .26 : .48) + .4) - .28) / .42), gardenFinale * .95);
    const sunX = .16 + .68 * (.5 + .5 * Math.sin(time * (reduced ? .11 : .21) + .9));
    for (let ci = 0; ci < skyClouds.length; ci++) {
      const c = skyClouds[ci];
      const u = (time * c.speed * windMul + c.off) % 1;
      // 左側凝聚進場 -> 中段飄逸舒展 -> 右側順風拉長羽化飄散
      const lifeAlpha = soften(u / .22) * (1 - soften((u - .64) / .36)) * (1-.66*story.calm);
      if (lifeAlpha <= .01) continue;
      const cx = lerp(-.14, 1.16, u);
      const cy = c.y + .026 * Math.sin(u * Math.PI * 2 + ci * 1.7) - (reduced ? 0 : .014 * bendStrength);
      const stretchX = lerp(.86, 1.38, u);
      const stretchY = lerp(1.06, .82, u);
      const cw = width * c.w * stretchX;
      const ch = floor * c.h * stretchY;
      const cAng = c.ang + .04 * Math.sin(u * Math.PI * 2 + ci);
      const pair = textures[c.key];

      // 1) 常駐普通銀白／淡藍灰立體雲霧
      const baseAlpha = lifeAlpha * c.depth * (.48 + .13 * bloom + thornTwilight * .14);
      drift(ctx, pair.base, width * cx, floor * cy, cw, ch, cAng, baseAlpha);

      // 2) 陽光斜射掃過雲層（或 5:36 花園終段全面展開）時點亮成淡雅彩虹火雲
      const distToSun = Math.abs(cx - sunX);
      const sunHit = Math.max(sunBeamCycle * Math.exp(-distToSun * distToSun * 10.5), gardenFinale * .82);
      const fireAlpha = lifeAlpha * c.depth * sunHit * (.62 + .19 * bloom + .22 * glintStrength) * (1 - thornTwilight * .45);
      if (fireAlpha > .012) {
        drift(ctx, pair.irid, width * cx, floor * cy, cw, ch, cAng, fireAlpha);
      }
    }

    lightGarden(ctx,width,height,floor,story);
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
      const opacity = cluster.fade * (.27 + bloom * .72) * (.76 - .39*story.vanish - .45*story.sink - .29*story.garden);
      ctx.save();
      ctx.translate(x + size * .035, y + size * .61);
      petal(ctx, textures.leaf, -.30 - rise * .045, size * .35, size * .73, opacity * .67);
      petal(ctx, textures.leaf,  .37 + rise * .055, size * .29, size * .56, opacity * .51);
      ctx.restore();
      const base = opacity * (1 - rose * .29);
      const amount = reduced ? bendStrength * .19 + flutter * .21 : bendStrength * .68 + flutter * .38;
      const bend = index < 2 ? 4 * clamp(amount * (index ? .79 : 1)) : 0;
      const lower = Math.floor(bend), blendPose = bend - lower;
      const backOpacity = base * (1 - blendPose);
      drift(ctx, textures.bend[lower], x, y, size, size * .89, angle, backOpacity);
      if (blendPose > 0) {
        const frontOpacity = base * blendPose / Math.max(0.001, 1 - backOpacity);
        drift(ctx, textures.bend[lower + 1], x, y, size, size * .89, angle, frontOpacity);
      }
      drift(ctx, textures.rose, x + size * .15, y + size * .04, size * .91, size * .82,
        angle + .24, opacity * rose * .69);
      drift(ctx, textures.ivory, x + size * .12, y - size * .07, size * .88, size * .79,
        angle - .19, opacity * warm * .63);
      if (index < 2 && glintStrength > .02) {
        drift(ctx, textures.glint, x - size * .027, y + size * .03, size * .41, size * .25,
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
    gardenEdges(ctx,width,height,floor,story);
    const lenses=[];
    drawScreenWater(ctx, width, height, time, bloom, bendStrength, glintStrength, reduced,
      (x,y,r,stretch,gain)=>{ if(lenses.length<9) lenses.push([x,y,r,stretch,gain]); });
    if(story.silent>0){
      ctx.save();
      ctx.fillStyle='#ffffff';
      ctx.globalAlpha=story.silent;
      ctx.fillRect(0,0,width,height);
      ctx.restore();
    }
    window.__irisGlassFrame(ctx.canvas,story,lenses);
    return cue;
  };
})();
