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
    [92.80,.171,.248,.70,.26,4.2,1],
    [171.8,.902,.233,.53,.24,4.4,-1],
    [wetWordCue,.210,.176,1.26,.48,4.8,1],
    [wetWordCue+1.12,.850,.184,1.13,.55,5.2,-1],
    [225.10,.901,.255,.67,.28,4.6,-1]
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
    const canvas = surface(64, 64);
    const ctx = canvas.getContext('2d');
    ctx.translate(32, 32);
    ctx.scale(32, 32);
    const contact = ctx.createRadialGradient(.03,.14,.55,.08,.12,1.01);
    contact.addColorStop(0, 'rgba(42,67,95,0)');
    contact.addColorStop(.48, 'rgba(57,79,107,.23)');
    contact.addColorStop(.78, 'rgba(62,88,111,.12)');
    contact.addColorStop(1, 'rgba(62,88,111,0)');
    ctx.fillStyle = contact;
    ctx.fillRect(-1,-1,2,2);
    beadOutline(ctx, shape);
    ctx.clip();
    const depth = ctx.createLinearGradient(-.12,-.82,.21,.87);
    depth.addColorStop(0, 'rgba(74,98,131,.36)');
    depth.addColorStop(.24, 'rgba(91,114,146,.16)');
    depth.addColorStop(.51, 'rgba(238,248,255,.035)');
    depth.addColorStop(.72, 'rgba(230,245,250,.15)');
    depth.addColorStop(1, 'rgba(244,252,255,.81)');
    ctx.fillStyle = depth;
    ctx.fillRect(-1,-1,2,2);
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

  function drawBead(ctx, x, y, radius, shape, stretch, amount, light, sx, sy, focus) {
    if (amount < .015 || radius < .75) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(radius,radius * stretch);
    ctx.globalAlpha = clamp(amount);
    const sample = textures.waterSample;
    if (focus) {
      // A five-strip bulge samples the scene behind the glass without reading pixels back.
      ctx.save();
      beadOutline(ctx, shape * .5);
      ctx.clip();
      for (let strip = 0; strip < 5; strip++) {
        const dy = -.8 + strip * .34;
        const curvature = Math.abs(dy + .17);
        const crop = radius * (.84 + curvature * .33);
        ctx.drawImage(sample, (x - crop * .5 + radius * .07) * sx,
          (y + (dy * .59 - .11) * radius * stretch) * sy,
          crop * sx, radius * .235 * stretch * sy, -.95, dy, 1.9, .365);
      }
      ctx.restore();
    }
    ctx.drawImage(textures.beads[shape], -1,-1,2,2);
    ctx.globalAlpha = clamp(amount * light);
    ctx.drawImage(textures.wetGlint, -.66,-.70,.69,.55);
    ctx.restore();
  }

  function drawWaterSlide(ctx, width, height, time, slide, gain, sx, sy, glint) {
    const [at,u,v,size,length,duration,side] = slide;
    const age = time - at;
    const keep = 1 - soften((age - duration + .95) / .95);
    if (age < 0 || keep <= .005) return;
    const join = soften(age / .69);
    const falling = clamp((age - .56) / (duration - .56));
    const travel = falling * falling * (.72 + .28 * falling);
    const x = width * (u + side * (.017 * travel + .004 * Math.sin(travel * Math.PI)));
    const y = height * (v + length * travel);
    const head = Math.min(23, Math.min(width,height) * (.012 + size * .022));
    const reveal = soften(age / .23) * keep * gain;
    const split = 1 - join;
    if (split > .04) {
      drawBead(ctx, x - side * width * .018 * split, y - height * .022 * split,
        head * .64, 2, .89, reveal * split, .59, sx, sy, false);
    }
    if (travel > .014) {
      const tailLength = Math.min(height * .23, height * length * travel);
      const tailY = y - tailLength;
      const trail = ctx.createLinearGradient(0,tailY,0,y);
      trail.addColorStop(0, 'rgba(154,180,210,0)');
      trail.addColorStop(.43, 'rgba(153,178,205,.13)');
      trail.addColorStop(1, 'rgba(132,161,191,.54)');
      ctx.save();
      ctx.globalAlpha = reveal * (.58 + .42 * travel);
      ctx.strokeStyle = trail;
      ctx.lineWidth = Math.max(1.3, head * .33);
      ctx.beginPath();
      ctx.moveTo(x - side * tailLength * .08, tailY);
      ctx.quadraticCurveTo(x + side * tailLength * .033, y - tailLength * .50, x, y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth *= .33;
      ctx.stroke();
      ctx.restore();
    }
    drawBead(ctx, x, y, head * lerp(.68,1,join), 0, .88 + .40 * falling,
      reveal * (1 - soften((age - duration + .62) / .62)), .71 + glint * .25, sx, sy, true);
  }

  function drawScreenWater(ctx, width, height, time, bloom, low, glintStrength, reduced) {
    const first = wetWindow(time, 83, 4, 119, 8);
    const strain = wetWindow(time, 163.94, 5, wetWordCue, 9);
    const downpour = wetWindow(time, wetWordCue - .30, .72, wetWordCue + 5.5, 12);
    const returning = wetWindow(time, 221.8, 7, 245, 8);
    const drying = soften((time - 326.04) / 18);
    const rain = Math.max(first * .29, strain * .42, downpour, returning * .24) * (1 - drying);
    const smallView = width < height;
    const span = Math.min(width, height);
    const sample = textures.waterSample;
    const sampleScale = Math.min(1, 480 / Math.max(width, height));
    const sampleWidth = Math.max(1, Math.round(width * sampleScale));
    const sampleHeight = Math.max(1, Math.round(height * sampleScale));
    if (sample.width !== sampleWidth || sample.height !== sampleHeight) {
      sample.width = sampleWidth;
      sample.height = sampleHeight;
    }
    textures.waterContext.drawImage(ctx.canvas, 0, 0, sampleWidth, sampleHeight);
    const sx = sampleWidth / width, sy = sampleHeight / height;

    for (const [index, [u,v,size,shape]] of screenBeads.entries()) {
      if (smallView && index % 5 === 2 && size < .30) continue;
      const hue = reduced ? .43 : .62 + glintStrength * (index % 3 === 0 ? .72 : .27) + drying * .21;
      const material = (.33 + .17 * bloom + .18 * rain) * (1 - drying * (size >= .55 ? .29 : .78));
      const radius = Math.min(14, span * (.0021 + .021 * size));
      drawBead(ctx, width * u, height * v, radius, shape, .84 + (index % 5) * .086,
        material, hue, sx, sy, size > .35);
    }

    const focalRangeA = wetWindow(time, 101.42, .35, 103.95, 1.45);
    const focalRangeB = wetWindow(time, 223.30, .42, 225.85, 1.30);
    const lateSun = wetWindow(time, 336.04, 2.8, 348.4, 7.0);
    const focalRadius = Math.min(28, span * .039);
    if (focalRangeA > .015) drawBead(ctx, width * .244, height * .212, focalRadius, 1, .94,
      focalRangeA * .83, reduced ? .51 : .85 + glintStrength * .33, sx, sy, true);
    if (focalRangeB > .015) drawBead(ctx, width * .822, height * .228, focalRadius * .87, 2, 1.08,
      focalRangeB * .72, reduced ? .50 : .84 + glintStrength * .32, sx, sy, true);
    if (lateSun > .015) drawBead(ctx, width * .846, height * .210, focalRadius * .78, 0, .96,
      lateSun * .56, .91, sx, sy, true);

    if (reduced) return;
    for (const slide of textures.waterSlides) {
      drawWaterSlide(ctx, width, height, time, slide, .74 + low * .26, sx, sy, glintStrength);
    }
    if (rain < .015) return;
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

  window.__drawHueIris = function (ctx, width, height, time, _bass, reduced) {
    if (!textures) textures = prepare();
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
      const lifeAlpha = soften(u / .22) * (1 - soften((u - .64) / .36));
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
    drawScreenWater(ctx, width, height, time, bloom, bendStrength, glintStrength, reduced);
    return cue;
  };
})();
