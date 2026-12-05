(() => {
  'use strict';
  // Cue times follow lyrics/01.lrc: first light, reaching, hunger, darkness, and the final embrace.
  const cues = [
    [0, 'glimmer', .28, .22], [43.16, 'light', .50, .36], [73.34, 'reach', .68, .55],
    [89.26, 'hunger', .87, .72], [104.27, 'void', .32, .48], [132.85, 'reach', .70, .57],
    [150.73, 'hunger', .88, .76], [175.67, 'reach', .68, .55], [201.67, 'embrace', .79, .86]
  ];
  let caustic;
  function makeCaustic() {
    const tile = document.createElement('canvas');
    tile.width = 256;
    tile.height = 128;
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(tile.width, tile.height);
    const bell = n => Math.exp(-n * n);
    for (let x = 0; x < tile.width; x++) {
      const u = x / (tile.width - 1);
      const mid = .49 + .12 * Math.sin(u * 9 - 1) + .06 * Math.sin(u * 21);
      const split = .035 + .11 * Math.pow(Math.sin(u * 8), 2);
      const taper = Math.sin(Math.PI * u) ** .65;
      for (let y = 0; y < tile.height; y++) {
        const d = y / tile.height - mid;
        const white = bell(d / .016) + .67 * bell((d + split) / .014);
        const rose = .52 * bell((d - .046) / .066);
        const violet = .43 * bell((d + split + .033) / .061);
        const haze = .19 * bell(d / .23);
        const density = white + rose + violet + haze;
        if (density < .004) continue;
        const i = (y * tile.width + x) * 4;
        pixels.data[i] = (255 * (white + haze) + 209 * rose + 153 * violet) / density;
        pixels.data[i + 1] = (255 * white + 221 * haze + 101 * rose + 130 * violet) / density;
        pixels.data[i + 2] = (255 * white + 227 * haze + 149 * rose + 208 * violet) / density;
        pixels.data[i + 3] = Math.min(1, density) * taper * 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return tile;
  }
  function sweepLight(ctx, x, y, width, height, angle, time, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.transform(1, Math.sin(time) * .10, Math.cos(time * .7) * .16, 1, 0, 0);
    ctx.globalAlpha = opacity;
    ctx.drawImage(caustic, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
  window.__drawHueCaustic = function (ctx, width, height, time, bass, reduced) {
    caustic ??= makeCaustic();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, spreadTo, warmthTo] = cues[index];
    const [, previous, spreadFrom, warmthFrom] = cues[Math.max(0, index - 1)];
    const t = Math.min(1, (time - start) / 5);
    const mix = t * t * (3 - 2 * t);
    const spread = spreadFrom + (spreadTo - spreadFrom) * mix;
    const warmth = warmthFrom + (warmthTo - warmthFrom) * mix;
    const voidMix = cue === 'void' ? mix : previous === 'void' ? 1 - mix : 0;
    const inward = name => name === 'hunger' || name === 'embrace' ? 1 : 0;
    const gather = inward(previous) + (inward(cue) - inward(previous)) * mix;
    const pulse = reduced ? .025 * Math.sin(time * .23) : bass * .22;
    const travel = reduced ? 0 : Math.sin(time * 1.27) * (.30 - gather * .15);
    const phase = reduced ? 0 : time * 1.06;
    const floorY = height * (window.__huePrismFloor?.() ?? .72);
    ctx.fillStyle = '#fcf9fb';
    ctx.fillRect(0, 0, width, height);
    sweepLight(ctx, width * (.48 + travel), floorY * (.37 + .08 * Math.sin(phase)),
      width * (1.40 + spread * .30 + pulse), floorY * (.52 + pulse - voidMix * .11),
      -.52 + gather * .15, phase, .57 + warmth * .24);
    sweepLight(ctx, width * (.65 - travel - gather * .13), floorY * (.54 - .07 * Math.cos(phase)),
      width * 1.22, floorY * .34, .28, -phase * .71, .32 + gather * .27 - voidMix * .16);
    const floor = ctx.createLinearGradient(0, floorY * .64, 0, floorY * .96);
    floor.addColorStop(0, 'rgba(255,255,255,0)');
    floor.addColorStop(1, '#ffffff');
    ctx.fillStyle = floor;
    ctx.fillRect(0, floorY * .64, width, height);
    return cue;
  };
})();
