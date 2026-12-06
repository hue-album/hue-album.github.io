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

  // 生成擬真立體雲霧＋淡雅珍珠母貝虹彩的「七彩祥雲」（具受光面、雲底柔影與絲縷雲絮，非平面光暈）
  function makeRainbowCloud(type = 'cirrus', seed = 11) {
    const w = 420, h = 210;
    const canvas = surface(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const isPlume = type === 'plume';
    // 多團錯落的有機雲朵輪廓（徹底打破橢圓光暈感）
    const puffs = isPlume
      ? [[-.32, .12, .44, .42], [-.06, -.10, .48, .48], [.24, .06, .46, .44], [.44, .18, .34, .32], [-.18, .22, .38, .30]]
      : [[-.44, .10, .42, .26], [-.14, -.04, .50, .32], [.18, -.08, .52, .30], [.46, .06, .40, .24], [.02, .16, .46, .22]];

    for (let y = 0; y < h; y++) {
      const ny = (y - h * .5) / (h * .5);
      for (let x = 0; x < w; x++) {
        const nx = (x - w * .5) / (w * .5);
        // 計算多團雲朵的聯合柔邊遮罩
        let mask = 0;
        for (let p = 0; p < puffs.length; p++) {
          const [px, py, rx, ry] = puffs[p];
          const d = Math.hypot((nx - px) / rx, (ny - py) / ry);
          if (d < 1.35) mask = Math.max(mask, 1 - soften((d - .18) / 1.12));
        }
        if (mask <= .01) continue;

        const sx = nx * (isPlume ? 2.8 : 2.3);
        const sy = ny * (isPlume ? 2.6 : 4.4);

        // 二階 Domain Warping + 細碎卷雲邊緣亂流，刻畫真實雲絮絲縷
        const qx = cloudFbm(sx, sy, seed, 4);
        const qy = cloudFbm(sx + 3.7, sy + 1.9, seed + 53, 4);
        const wx = sx + (qx - .5) * (isPlume ? 1.45 : 1.85);
        const wy = sy + (qy - .5) * (isPlume ? 1.25 : .95);

        const n = cloudFbm(wx * 1.25, wy * 1.25, seed + 101, 5);
        const nUp = cloudFbm(wx * 1.25, (wy - .16) * 1.25, seed + 101, 4);
        const fine = cloudFbm(wx * 3.8, wy * 3.4, seed + 211, 3);

        // 較銳利的雲團密度過渡，讓雲朵蓬鬆邊緣與撕裂雲絲清晰可辨
        const raw = (n * .68 + fine * .32) * (.35 + .65 * mask) * mask;
        const density = soften((raw - .22) / .24);
        if (density <= .004) continue;

        // 雲體立體光影：頂部受光呈銀白珍珠雲、雲腹與底部帶柔和藍灰雲影（在淺白底上呈現真實雲霧體積！）
        const sunLit = clamp(.50 + (n - nUp) * 2.6 - ny * .18 + (fine - .5) * .28);
        const cloudR = lerp(.66, .97, sunLit);
        const cloudG = lerp(.70, .98, sunLit);
        const cloudB = lerp(.78, .99, sunLit);

        // 淡雅珍珠母貝虹彩（色調大幅調淺、僅沿雲絮薄邊與氣流摺痕自然滲出，絕不搶過雲體本色）
        const contour = raw * 8.2 + qx * 3.8 + (isPlume ? ny * 1.8 : nx * 1.6 - ny * 2.0);
        const iridR = .78 + .22 * Math.cos(contour);
        const iridG = .78 + .22 * Math.cos(contour - 2.094);
        const iridB = .78 + .22 * Math.cos(contour - 4.188);

        const iridMask = clamp(soften(density / .45) * (1 - soften((density - .58) / .42) * .48) * (.55 + .45 * sunLit)) * .62;
        const rCol = clamp(lerp(cloudR, iridR, iridMask));
        const gCol = clamp(lerp(cloudG, iridG, iridMask));
        const bCol = clamp(lerp(cloudB, iridB, iridMask));

        const i = (y * w + x) * 4;
        img.data[i]     = 255 * rCol;
        img.data[i + 1] = 255 * gCol;
        img.data[i + 2] = 255 * bCol;
        img.data[i + 3] = 255 * clamp(density * (.74 + .22 * fine));
      }
    }
    ctx.putImageData(img, 0, 0);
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
      prismCirrus: makeRainbowCloud('cirrus', 19),
      prismPlume: makeRainbowCloud('plume', 47),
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

    // 偶發飄過的擬真「淺彩七彩雲霧」（純位於鳶尾花後方天際，具立體雲霧結構與淡雅彩虹折光）
    const cloudGate = reduced ? 0 : soften((Math.sin(time * .66 + .3) - .24) / .42);
    if (cloudGate > .01) {
      const cloudAlpha = cloudGate * (.78 + .16 * bloom + .10 * glintStrength);
      drift(ctx, textures.prismCirrus, width * (.26 + .10 * Math.sin(phase * .46)), floor * .20, width * .82, floor * .46, -.10, cloudAlpha);
      drift(ctx, textures.prismPlume,  width * (.76 - .09 * Math.cos(phase * .38)), floor * .25, width * .68, floor * .44, .10, cloudAlpha * .92);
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
