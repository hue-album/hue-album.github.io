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
    return cue;
  };
})();
