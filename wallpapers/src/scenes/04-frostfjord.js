WP.register('04-frostfjord', {
  title: 'Frostfjord',
  mood: 'God of War — a father and son row a silent fjord while something vast sleeps in the mist',
  accent: '#5CC8E0',
  seed: 4,
  draw(K) {
    const { W, H } = K;
    const WL = 690;                                   // waterline

    /* ---------- local helpers ---------- */
    const path = (pts, close) => { const c = K.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };
    // snow lying on the high parts of a ridge (yf from K.ridge)
    const snowcap = (yf, line, color, sd, o = {}) => {
      const c = K.ctx, n = K.fbm(sd, 3, 0.6), x0 = o.x0 || 0, x1 = o.x1 || W, k = o.k || 0.55, top = [], bot = [];
      for (let x = x0; x <= x1; x += 4) {
        const y = yf(x), d = Math.max(0, line - y) * k * (0.35 + 0.9 * n(x * 0.05));
        top.push([x, y - 0.5]); bot.push([x + d * 0.25, y + d]);
      }
      c.save(); c.fillStyle = color; path(top.concat(bot.reverse()), true); c.fill(); c.restore();
    };
    const snowPine = (x, y, h, dark, snow, o) => { K.pine(x - h * 0.028, y - h * 0.035, h, snow, o); K.pine(x, y, h, dark, o); };
    const woods = (o) => {
      const r = K.rng(o.seed), xs = []; for (let i = 0; i < o.n; i++) xs.push(r.range(o.x0, o.x1));
      xs.sort((a, b) => a - b).forEach((x) => {
        const far = K.clamp(Math.abs(x - 960) / 960), h = K.lerp(o.h[0], o.h[1], Math.pow(far, 1.2)) * r.range(0.7, 1.15);
        snowPine(x, (o.yf ? o.yf(x) : o.y) + 3, h, o.fill, o.snow, { tiers: r.int(5, 7), spread: r.range(0.3, 0.4) });
      });
    };

    /* ---------- sky ---------- */
    K.sky([[0, '#061320'], [0.3, '#0f2e46'], [0.6, '#2f6079'], [0.8, '#6f9fae'], [0.94, '#b4d2d4'], [1, '#d3e6e2']], { y1: WL });
    K.stars({ n: 260, seed: 3, y1: 330, color: '#e6f6ff', max: 1.3, alpha: [0.1, 0.7] });
    K.glow(960, 640, 760, '#d8f2f0', 0.42);            // the last light at the fjord's mouth
    K.glow(960, 660, 300, '#ffffff', 0.35);

    /* ---------- the world serpent, a coil in the haze ---------- */
    const coil = (x0, x1, base, top, th0, th1, alpha, skew = 0.75) => K.layer(() => {
      const c = K.ctx, N = 120, up = [], dn = [], belly = [];
      const P = (u) => [x0 + (x1 - x0) * u, base - (base - top) * Math.pow(Math.sin(Math.PI * Math.pow(u, skew)), 0.9)];
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = P(u), q = P(Math.min(1, u + 0.004)), q0 = P(Math.max(0, u - 0.004));
        let nx = -(q[1] - q0[1]), ny = q[0] - q0[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const th = K.lerp(th0, th1, u) / 2;
        up.push([p[0] - nx * th, p[1] - ny * th, nx, ny, th]); dn.push([p[0] + nx * th, p[1] + ny * th]); belly.push([p[0] + nx * th * 0.8, p[1] + ny * th * 0.8]);
      }
      c.fillStyle = '#03131f';
      path(up.map((p) => [p[0], p[1]]).concat(dn.slice().reverse()), true); c.fill();
      for (let i = 3; i < N - 2; i += 3) {            // dorsal spines
        const a = up[i], b = up[i + 2], h = a[4] * 0.36 * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.37)) * Math.abs(Math.sin(i * 0.31 + 1)));
        path([[a[0], a[1]], [(a[0] + b[0]) / 2 - a[2] * h - a[3] * h * 0.5, (a[1] + b[1]) / 2 - a[3] * h + a[2] * h * 0.5], [b[0], b[1]]], true); c.fill();
      }
      c.strokeStyle = 'rgba(150,200,214,0.42)'; c.lineWidth = th0 * 0.2; path(belly); c.stroke();     // pale belly band
    }, { alpha, blur: 2 });
    coil(1270, 1650, 720, 410, 50, 36, 0.2, 0.9);
    coil(440, 1400, 740, 232, 112, 70, 0.3, 0.72);
    K.fog({ y: 440, h: 160, color: '#8fb8c4', alpha: 0.2, seed: 4, n: 12 });
    K.fog({ y: 610, h: 110, color: '#cfe6e4', alpha: 0.45, seed: 7, n: 14 });

    /* ---------- peaks ---------- */
    const far = K.ridge({ base: WL, amp: 210, freq: 0.0034, oct: 6, seed: 12, ridged: true, fill: ['#9dbfc9', '#86abb7'] });
    snowcap(far, 640, 'rgba(240,250,250,0.75)', 3);
    K.fog({ y: 660, h: 70, color: '#dff0ee', alpha: 0.5, seed: 9 });

    const wallA = (t) => 0.06 + 0.94 * Math.pow(Math.abs(2 * t - 1), 1.25);
    const mid = K.ridge({ base: WL, amp: 520, freq: 0.0036, oct: 6, seed: 23, ridged: true, shape: wallA, fill: ['#5f8a9c', '#44697b'] });
    snowcap(mid, 600, 'rgba(232,246,248,0.8)', 5, { k: 0.5 });
    K.fog({ y: 650, h: 80, color: '#cfe6e6', alpha: 0.35, seed: 13 });

    const wallB = (t) => Math.pow(Math.abs(2 * t - 1), 1.9);
    const near = K.ridge({ base: WL, amp: 640, freq: 0.0041, oct: 6, seed: 31, ridged: true, shape: wallB, fill: ['#345a6d', '#1f3d4e'] });
    snowcap(near, 560, 'rgba(214,236,242,0.7)', 8, { k: 0.42 });

    /* ---------- wooded shores ---------- */
    const shore = (t) => Math.pow(Math.abs(2 * t - 1), 1.5);
    const bankFar = K.ridge({ base: WL, amp: 120, freq: 0.006, oct: 4, seed: 41, shape: shore, fill: ['#86aab6', '#5d8595'] });
    woods({ seed: 5, n: 150, x0: -20, x1: 760, yf: bankFar, h: [9, 58], fill: '#1d3d4c', snow: '#d5e8ec' });
    woods({ seed: 6, n: 150, x0: 1160, x1: 1940, yf: bankFar, h: [9, 58], fill: '#1d3d4c', snow: '#d5e8ec' });
    const shore2 = (t) => Math.pow(Math.abs(2 * t - 1), 2.6);
    const bankNear = K.ridge({ base: WL + 2, amp: 150, freq: 0.005, oct: 4, seed: 47, shape: shore2, fill: ['#5b8494', '#335868'] });
    woods({ seed: 9, n: 70, x0: -20, x1: 520, yf: bankNear, h: [20, 96], fill: '#0e2530', snow: '#b9d6de' });
    woods({ seed: 10, n: 70, x0: 1400, x1: 1940, yf: bankNear, h: [20, 96], fill: '#0e2530', snow: '#b9d6de' });
    K.fog({ y: WL - 8, h: 36, color: '#e4f2f0', alpha: 0.5, seed: 21, n: 18, blur: 22 });

    /* ---------- the lake ---------- */
    K.reflect({ y: WL, h: 330, alpha: 0.8, squash: 0.74, ripple: 3, seed: 2, tint: [[0, 'rgba(26,60,76,0.2)'], [0.5, 'rgba(12,34,48,0.55)'], [1, 'rgba(5,16,24,0.85)']] });
    K.rect(0, WL - 1, W, 2.5, 'rgba(230,246,246,0.4)');
    K.fog({ y: WL + 18, h: 40, color: '#e4f2f0', alpha: 0.4, seed: 25, n: 16, blur: 26 });
    K.fog({ y: WL + 90, h: 50, color: '#bcd9dc', alpha: 0.18, seed: 28, n: 12, blur: 34 });

    /* ---------- the boat ---------- */
    { const c = K.ctx, bx = 950, by = 806, ink = '#06141c';
      // wake + ripples
      c.save(); c.strokeStyle = 'rgba(214,238,240,0.28)'; c.lineWidth = 1.2; c.lineCap = 'round';
      [[-150, 5, 70], [-196, 11, 44], [-96, 9, 150], [60, 12, 64], [-60, 16, 110], [-230, 17, 30], [84, 6, 26]].forEach(([dx, dy, l]) => { c.beginPath(); c.moveTo(bx + dx, by + dy); c.lineTo(bx + dx + l, by + dy); c.stroke(); });
      c.restore();
      const boat = () => {
        c.fillStyle = ink;
        path([[-58, -11], [-50, -1], [-36, 4], [34, 4], [50, -2], [62, -15], [44, -8], [-40, -8]], true); c.fill();      // hull
        // tall figure, seated astern, rowing
        c.beginPath(); c.arc(-14, -40, 4.6, 0, K.TAU); c.fill();
        path([[-22, -34], [-7, -34], [-6, -8], [-22, -8]], true); c.fill(); path([[-24, -33], [-5, -33], [-7, -27], [-22, -27]], true); c.fill();
        path([[-9, -30], [8, -18], [7, -15], [-10, -25]], true); c.fill();                // arm to the oar
        // small figure at the bow
        c.beginPath(); c.arc(27, -27, 3.4, 0, K.TAU); c.fill();
        path([[22, -23], [31, -23], [33, -8], [21, -8]], true); c.fill();
        // oar
        c.strokeStyle = ink; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -17); c.lineTo(-30, 8); c.stroke();
      };
      c.save(); c.translate(bx, by); boat(); c.restore();
      c.save(); c.translate(bx, by + 8); c.scale(1, -0.75); c.globalAlpha = 0.42; boat(); c.restore();     // reflection
      // a small lantern at the prow
      K.glow(bx + 58, by - 20, 70, '#ffb060', 0.55); K.circle(bx + 58, by - 20, 2.2, '#ffe2b0');
      K.glow(bx + 58, by + 22, 46, '#ff9a4a', 0.2); }

    /* ---------- foreground bank + rune stone ---------- */
    const lip = (t) => 0.25 + 0.75 * Math.pow(Math.abs(2 * t - 1), 1.7);
        const fg = K.ridge({ base: 1020, amp: 200, freq: 0.0032, oct: 4, seed: 61, shape: lip, fill: [[0, '#2a5364'], [0.22, '#0f2530'], [1, '#040d14']] });

    { const c = K.ctx, sx = 1416, sy = fg(1416) + 14;
      const stone = [[-34, 0], [-38, -70], [-30, -150], [-22, -214], [-6, -236], [14, -228], [26, -190], [34, -100], [40, 0]];
      K.glow(sx, sy - 120, 230, '#ff7a30', 0.2);
      c.save(); c.translate(sx, sy); c.rotate(0.05);
      path(stone, true); c.fillStyle = K.grad(0, -236, 0, 0, [[0, '#16303c'], [1, '#050e15']]); c.fill();
      path([[-22, -214], [-6, -236], [14, -228], [8, -222], [-6, -226], [-18, -208]], true); c.fillStyle = '#bcd8e0'; c.fill();     // snow on its crown
      path([[-38, -70], [-30, -150], [-22, -214], [-18, -208], [-25, -150], [-32, -70], [-30, 0], [-34, 0]], true); c.fillStyle = 'rgba(150,190,204,0.22)'; c.fill();
      // runes: abstract strokes
      const runes = [
        [[[-6, 0], [-6, 26]], [[-6, 4], [7, 12]], [[7, 12], [-6, 20]]],
        [[[6, 0], [-6, 9]], [[-6, 9], [6, 17]], [[6, 17], [-6, 26]]],
        [[[0, 0], [0, 26]], [[-9, 9], [0, 0]], [[9, 9], [0, 0]]],
        [[[0, 0], [0, 26]], [[-8, 7], [8, 19]]],
        [[[0, 0], [0, 26]], [[0, 14], [-8, 4]], [[0, 14], [8, 4]]],
      ];
      const draw = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
        runes.forEach((g, i) => g.forEach(([a, b]) => { c.beginPath(); c.moveTo(a[0] + 1, a[1] - 196 + i * 36); c.lineTo(b[0] + 1, b[1] - 196 + i * 36); c.stroke(); })); };
      c.save(); c.filter = `blur(${5 * K.s}px)`; c.globalCompositeOperation = 'screen'; draw(7, 'rgba(255,110,40,0.9)'); c.restore();
      draw(2.6, '#ff8a3d'); draw(1, '#ffd9a8');
      c.restore(); }

    // big framing pines
    snowPine(96, 1170, 600, '#040d14', '#6f97a6', { tiers: 8, spread: 0.36 });
    snowPine(250, 1140, 360, '#05121a', '#6f97a6', { tiers: 7, spread: 0.36 });
    snowPine(1806, 1180, 650, '#040d14', '#6f97a6', { tiers: 8, spread: 0.36 });
    snowPine(1655, 1130, 330, '#05121a', '#6f97a6', { tiers: 7, spread: 0.38 });

    /* ---------- snowfall ---------- */
    K.particles({ n: 420, y0: -10, y1: H, size: [0.6, 1.7], colors: ['#ffffff', '#dff2f5'], alpha: [0.15, 0.7], seed: 14 });
    K.particles({ n: 90, y0: -10, y1: H, size: [1.8, 3], colors: ['#ffffff'], alpha: [0.15, 0.5], seed: 17 });
    K.blur(3, () => K.particles({ n: 26, y0: 0, y1: H, size: [3.5, 6.5], colors: ['#ffffff'], alpha: [0.1, 0.28], seed: 19 }));

    K.finish({ tint: '#2f8fa8', tintA: 0.12, sides: 0.3, vignette: 0.55, grain: 0.09 });
  },
});
