WP.register('10-sunbreak', {
  title: 'Sunbreak',
  mood: 'Weathering With You — one hole in the rain clouds, gold light on a rooftop shrine',
  accent: '#FFD166',
  seed: 10,
  draw(K) {
    const { W, H } = K;
    const HX = 985, HY = 196;          // the hole in the clouds
    const RX = 960, RY = 716;          // the lit rooftop

    // rainy daylight behind everything: dark overhead, pale slate at the horizon
    K.sky([[0, '#151a2a'], [0.3, '#2a3147'], [0.44, '#5a6582'], [0.58, '#7682a0'], [0.68, '#5d6884'], [1, '#3a4358']]);
    // the cumulonimbus ceiling: rows of hanging puffs, far rows (low in frame) lighter and smaller
    const row = (y, rad, col, lit, sd, blur) => K.layer(() => {
      const c = K.ctx, r = K.rng(sd);
      c.fillStyle = K.grad(0, y - rad[1] * 2.2, 0, y + rad[1], [[0, col], [1, lit]]);
      c.fillRect(-20, -20, W + 40, y + 20);
      for (let x = -80; x < W + 80;) { const pr = r.range(rad[0], rad[1]); c.beginPath(); c.ellipse(x, y + r.range(-0.3, 0.3) * pr, pr * r.range(1.15, 1.6), pr, 0, 0, K.TAU); c.fill(); x += pr * r.range(0.8, 1.5); }
    }, { blur });
    row(432, [16, 34], '#48506e', '#7882a2', 31, 4);
    K.fog({ y: 436, h: 60, color: '#6f7a96', alpha: 0.3, seed: 12 });
    row(380, [24, 48], '#363d5c', '#667092', 32, 3.5);
    row(320, [34, 66], '#2a3049', '#586284', 33, 3.5);
    row(248, [46, 86], '#20253a', '#4a5272', 34, 3.5);
    row(160, [60, 110], '#181c2c', '#3c435e', 35, 4);
    row(60, [70, 130], '#111522', '#2a3048', 36, 6);
    K.glow(HX, HY + 40, 760, '#ffc878', 0.5, 'overlay');

    // the hole: blazing sky, ringed by sunlit cloud edges
    K.glow(HX, HY, 520, '#f5c873', 0.3);
    K.layer(() => {
      const c = K.ctx, g = c.createRadialGradient(HX, HY, 10, HX, HY, 170);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#fff2c8'); g.addColorStop(1, '#f6c56e');
      c.fillStyle = g; c.beginPath(); c.ellipse(HX, HY, 168, 74, 0, 0, K.TAU); c.fill();
    }, { blur: 5 });
    const ringOf = (sd, N, ex0, ey0, rad, stops, m0, m1, blur) => K.layer(() => {
      const c = K.ctx, r = K.rng(sd);
      for (let i = 0; i < N; i++) {
        const a = (i + r.range(-0.3, 0.3)) / N * K.TAU, pr = r.range(rad[0], rad[1]) * (Math.sin(a) > 0.3 ? 0.85 : 1), k = 0.55 + r.range(0, 0.2);
        const ex = HX + Math.cos(a) * ex0, ey = HY + Math.sin(a) * ey0, px = ex + Math.cos(a) * pr * k * 1.5, py = ey + Math.sin(a) * pr * k;
        const g = c.createLinearGradient(px - Math.cos(a) * pr * 1.4, py - Math.sin(a) * pr, px + Math.cos(a) * pr * 1.4, py + Math.sin(a) * pr);
        stops.forEach(([t, col]) => g.addColorStop(t, col));
        c.fillStyle = g; c.beginPath(); c.ellipse(px, py, pr * 1.4, pr, 0, 0, K.TAU); c.fill();
      }
      // melt the outer side of the ring into the ceiling
      c.save(); c.globalCompositeOperation = 'destination-in'; c.translate(HX, HY); c.scale(1, 0.5);
      const m = c.createRadialGradient(0, 0, m0, 0, 0, m1); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = m; c.fillRect(-900, -900, 1800, 1800); c.restore();
    }, { blur });
    ringOf(5, 13, 270, 120, [60, 100], [[0, '#4c4758'], [0.2, '#33374e'], [0.6, '#22273b'], [1, '#1c2032']], 300, 520, 4);
    ringOf(7, 17, 168, 74, [34, 66], [[0, '#fff0c4'], [0.1, '#f3c57a'], [0.28, '#746a78'], [0.55, '#33384f'], [1, '#262b40']], 215, 330, 2.5);
    K.glow(HX, HY, 300, '#ffe9b0', 0.35);

    // light shafts falling to the rooftop
    const shaft = (x0, w0, x1, w1, a, blur, y1 = RY + 30) => K.layer(() => {
      const c = K.ctx, g = c.createLinearGradient(0, HY, 0, y1);
      g.addColorStop(0, 'rgba(255,240,196,1)'); g.addColorStop(0.5, 'rgba(255,216,134,0.7)'); g.addColorStop(1, 'rgba(255,200,110,0.42)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x0 - w0, HY + 30); c.lineTo(x0 + w0, HY + 30); c.lineTo(x1 + w1, y1); c.lineTo(x1 - w1, y1); c.closePath(); c.fill();
    }, { alpha: a, blend: 'screen', blur });
    shaft(HX, 136, RX, 214, 0.36, 12);
    shaft(HX - 62, 40, RX - 110, 62, 0.22, 7);
    shaft(HX + 4, 50, RX - 10, 78, 0.34, 8);
    shaft(HX + 76, 34, RX + 124, 52, 0.22, 7);
    shaft(HX + 30, 12, RX + 50, 18, 0.22, 4);
    shaft(HX - 22, 9, RX - 52, 14, 0.2, 4);

    // the city, far to near
    const win = (p, a) => ({ colors: ['#ffd9a0', '#ffcf8a', '#ffe2b4'], p, size: [2, 3], gx: 8, gy: 11, alpha: a });
    K.skyline({ base: 640, seed: 4, w: [18, 46], h: [20, 90], gap: [0, 2], fill: ['#5a6681', '#55617b'] });
    K.fog({ y: 640, h: 70, color: '#8591ab', alpha: 0.4, seed: 2 });
    K.skyline({ base: 700, seed: 12, w: [24, 60], h: [40, 150], gap: [0, 3], fill: ['#46516b', '#414c65'], windows: win(0.04, [0.15, 0.4]) });
    K.fog({ y: 705, h: 80, color: '#76829c', alpha: 0.34, seed: 6 });
    K.skyline({ base: 770, seed: 25, w: [30, 74], h: [50, 170], gap: [0, 4], fill: ['#343d55', '#2f384e'], windows: win(0.06, [0.2, 0.55]) });
    K.fog({ y: 780, h: 80, color: '#5f6b86', alpha: 0.3, seed: 9 });
    K.glow(RX, RY + 30, 360, '#ffcf7a', 0.2);

    // rain, everywhere but inside the shaft
    const rainLayer = (opts, alpha) => K.layer(() => {
      K.rain(opts);
      const c = K.ctx; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
      K.blur(30, () => { c.beginPath(); c.moveTo(HX - 150, HY - 80); c.lineTo(HX + 150, HY - 80); c.lineTo(RX + 230, RY + 60); c.lineTo(RX + 190, RY + 260); c.lineTo(RX - 190, RY + 260); c.lineTo(RX - 230, RY + 60); c.closePath(); c.fill(); });
      c.restore();
    }, { alpha });
    rainLayer({ n: 1500, angle: 0.1, len: [12, 34], color: '#dbe6ff', alpha: [0.05, 0.2], seed: 2, width: [0.5, 1], y0: 300 }, 1);

    // nearer blocks, in shadow, dipping in the middle; edges facing the light catch a little gold
    const dip = (t) => 1 - 0.62 * Math.exp(-Math.pow((t - 0.5) / 0.1, 2));
    const mid = K.skyline({ base: 860, seed: 31, w: [44, 96], h: [60, 170], gap: [1, 6], profile: dip, fill: ['#252d42', '#1f2638'], windows: win(0.05, [0.2, 0.55]) });
    mid.forEach((b) => {
      const cx = b.x + b.w / 2, d = Math.abs(cx - RX); if (d > 560) return;
      const a = 0.6 * (1 - d / 560);
      K.rect(b.x, b.top, b.w, 1.8, K.rgba('#ffd68a', a)); if (d > 90) K.rect(cx < RX ? b.x + b.w - 2 : b.x, b.top, 2, Math.min(b.h, 80), K.rgba('#ffd68a', a * 0.6));
    });
    K.fog({ y: 870, h: 80, color: '#4a556f', alpha: 0.3, seed: 15 });
    // the one sunlit building, with its rooftop shrine
    {
      const c = K.ctx, bw = 190, bx = RX - bw / 2, top = RY;
      c.save();
      c.fillStyle = K.grad(0, top, 0, 900, [[0, '#4a4a58'], [0.25, '#353a4e'], [1, '#262d40']]); c.fillRect(bx, top, bw, 400);
      // sunlit side strip + window rows
      c.fillStyle = K.grad(0, top, 0, top + 190, [[0, 'rgba(255,206,120,0.46)'], [1, 'rgba(255,206,120,0)']]); c.fillRect(bx, top, bw, 170);
      const r = K.rng(8);
      for (let y = top + 26; y < 900; y += 15) for (let x = bx + 10; x < bx + bw - 10; x += 12)
        { c.fillStyle = r() < 0.12 ? K.rgba('#ffe2a8', r.range(0.4, 0.8)) : 'rgba(18,22,36,0.4)'; c.fillRect(x, y, 6, 8); }
      // roof slab, parapet lit gold
      c.fillStyle = '#ffd98c'; c.fillRect(bx - 4, top - 5, bw + 8, 6);
      c.fillStyle = '#fff3cf'; c.fillRect(bx - 4, top - 5, bw + 8, 1.6);
      // stair hut + tank
      c.fillStyle = '#6b6252'; c.fillRect(bx + 14, top - 31, 36, 27); c.fillStyle = '#ffe2a2'; c.fillRect(bx + 14, top - 31, 36, 2.4);
      c.fillStyle = '#3a3a48'; c.fillRect(bx + 26, top - 21, 9, 17);
      // scrub around the shrine
      c.fillStyle = '#5d7a3a'; [[98, 7], [110, 9], [152, 8], [165, 6]].forEach(([dx, rr]) => { c.beginPath(); c.arc(bx + dx, top - 5, rr, Math.PI, 0); c.fill(); });
      c.fillStyle = '#a4c060'; [[98, 7], [110, 9], [152, 8], [165, 6]].forEach(([dx, rr]) => { c.beginPath(); c.arc(bx + dx - 1.5, top - 7.5, rr * 0.55, Math.PI, 0); c.fill(); });
      // torii
      const tx = RX + 28, ty = top - 5, red = '#e2452f', hi = '#ff8a5c';
      c.fillStyle = red;
      c.fillRect(tx - 13, ty - 34, 3.6, 34); c.fillRect(tx + 9.4, ty - 34, 3.6, 34);
      c.fillRect(tx - 15.5, ty - 27, 31, 3);
      c.beginPath(); c.moveTo(tx - 21, ty - 41); c.quadraticCurveTo(tx, ty - 36, tx + 21, ty - 41); c.lineTo(tx + 19.5, ty - 35.5); c.quadraticCurveTo(tx, ty - 32, tx - 19.5, ty - 35.5); c.closePath(); c.fill();
      c.fillStyle = '#3a2a2e'; c.beginPath(); c.moveTo(tx - 22, ty - 42.5); c.quadraticCurveTo(tx, ty - 37.5, tx + 22, ty - 42.5); c.lineTo(tx + 21, ty - 40.2); c.quadraticCurveTo(tx, ty - 35.6, tx - 21, ty - 40.2); c.closePath(); c.fill();
      c.fillStyle = hi; c.fillRect(tx - 13, ty - 34, 1.2, 34); c.fillRect(tx + 9.4, ty - 34, 1.2, 34);
      c.fillRect(tx - 1.4, ty - 33, 2.8, 6);
      // a tiny figure before the gate
      { const px = tx - 56; c.fillStyle = '#2a2633'; c.beginPath(); c.arc(px, ty - 18.6, 2.6, 0, K.TAU); c.fill(); c.fillRect(px - 2.6, ty - 15.4, 5.2, 8.4); c.fillRect(px - 2.4, ty - 7.4, 1.9, 7.4); c.fillRect(px + 0.5, ty - 7.4, 1.9, 7.4); c.fillStyle = '#ffe2a2'; c.fillRect(px + 1.8, ty - 15.4, 0.9, 8); }
      c.restore();
      K.glow(tx, ty - 20, 110, '#ffe2a0', 0.4); K.glow(RX, top - 4, 260, '#ffc864', 0.22);
    }

    const near = K.skyline({ base: 965, seed: 47, w: [60, 130], h: [50, 140], gap: [2, 8], profile: (t) => 1 - 0.4 * Math.exp(-Math.pow((t - 0.5) / 0.12, 2)), fill: ['#161c2b', '#111622'],
      windows: { colors: ['#ffd9a0', '#ffcf8a'], p: 0.04, size: [3, 4.4], gx: 11, gy: 14, alpha: [0.25, 0.7] } });
    near.forEach((b) => { const d = Math.abs(b.x + b.w / 2 - RX); if (d < 700) K.rect(b.x, b.top, b.w, 1.6, K.rgba('#d9c9a0', 0.25 * (1 - d / 700))); });
    K.fog({ y: 985, h: 70, color: '#2c354a', alpha: 0.4, seed: 22 });

    // foreground rooftop with a railing: dark and simple under the dock
    {
      const c = K.ctx, ink = '#080b13'; c.save(); c.fillStyle = ink;
      c.fillRect(-10, 1012, W + 20, 90);
      c.fillRect(-10, 968, W + 20, 2.6); c.fillRect(-10, 990, W + 20, 1.6);
      for (let x = 14; x < W; x += 86) c.fillRect(x, 968, 2.6, 46);
      // rooftop clutter at the sides
      c.fillRect(96, 950, 150, 64); c.fillRect(110, 938, 46, 14); c.fillRect(186, 942, 36, 10);
      c.fillRect(300, 880, 3, 134); c.fillRect(288, 896, 27, 2); c.fillRect(292, 908, 19, 2);
      c.fillRect(1640, 936, 120, 78); c.fillRect(1660, 924, 80, 14);
      c.fillRect(1820, 870, 3, 144); c.fillRect(1806, 886, 31, 2); c.fillRect(1811, 899, 21, 2);
      c.fillStyle = 'rgba(200,212,238,0.16)'; c.fillRect(-10, 1012, W + 20, 1.4); c.fillRect(96, 950, 150, 1.4); c.fillRect(1640, 936, 120, 1.4);
      c.restore();
    }

    rainLayer({ n: 420, angle: 0.1, len: [30, 76], color: '#e6eeff', alpha: [0.05, 0.2], seed: 5, width: [0.8, 1.6] }, 1);
    K.particles({ n: 50, x0: RX - 170, x1: RX + 170, y0: 330, y1: RY, size: [0.6, 1.6], colors: ['#fff3cf', '#ffe09a'], alpha: [0.15, 0.6], seed: 4 });

    K.finish({ tint: '#2f3f6a', tintA: 0.16, sides: 0.36, vignette: 0.6, grain: 0.09 });
  },
});
