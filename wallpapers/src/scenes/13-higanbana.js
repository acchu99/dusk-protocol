WP.register('13-higanbana', {
  title: 'Higanbana',
  mood: 'Tokyo Ghoul — a monochrome city under a veiled moon, and a field of red spider lilies',
  accent: '#E5283C',
  seed: 13,
  draw(K) {
    const { W, H } = K;
    const HZ = 772;
    K.sky([[0, '#030304'], [0.3, '#09090b'], [0.52, '#121215'], [0.66, '#1d1d21'], [0.715, '#2b2b31'], [0.8, '#19191c'], [1, '#0a0a0b']]);
    K.stars({ n: 260, seed: 4, y1: 520, color: '#e8e8ee', max: 1.2, alpha: [0.08, 0.55] });

    // long soft stratus streaks (smoother than puff clouds against a bright disc)
    const streak = (x, y, w, h, color, alpha, sd, blur = 9) => {
      const r = K.rng(sd);
      K.layer(() => {
        const c = K.ctx; c.fillStyle = color;
        for (let i = 0; i < 22; i++) {
          const u = r.range(-0.5, 0.5), k = 1 - Math.pow(Math.abs(u) * 2, 1.6);
          c.globalAlpha = r.range(0.45, 1); c.beginPath();
          c.ellipse(x + u * w, y + r.range(-0.5, 0.5) * h * k, w * r.range(0.1, 0.24), Math.max(1.5, h * r.range(0.16, 0.42) * (0.3 + 0.7 * k)), 0, 0, K.TAU); c.fill();
        }
      }, { alpha, blur });
    };

    // the moon, bone white, half lost in cloud
    const MX = 960, MY = 398, MR = 292;
    K.glow(MX, MY, 880, '#8c8c96', 0.2);
    K.moon(MX, MY, MR, { color: '#efebe0', shade: '#aeaaa0', glow: '#d9d9e2', glowR: 2.3, glowA: 0.26, craters: false });
    K.layer(() => {                                   // soft maria
      const c = K.ctx, r = K.rng(6); c.beginPath(); c.arc(MX, MY, MR, 0, K.TAU); c.clip(); c.fillStyle = '#8d897f';
      [[-90, -110, 92, 60, 0.3], [40, -40, 70, 86, 0.9], [110, -150, 56, 40, 0.2], [-150, 30, 60, 78, 1.2], [120, 90, 84, 50, 0.4], [-20, 130, 60, 40, 0.1], [180, -20, 36, 50, 0.6]]
        .forEach(([dx, dy, rx, ry, rot]) => { c.globalAlpha = r.range(0.35, 0.7); c.beginPath(); c.ellipse(MX + dx, MY + dy, rx, ry, rot, 0, K.TAU); c.fill(); });
    }, { alpha: 0.5, blur: 20 });
    K.fog({ y: 610, h: 130, color: '#0c0c0e', alpha: 0.8, seed: 3, n: 12, blur: 30, x0: 260, x1: 1010 });        // heavy veil, lower left
    streak(770, 520, 980, 54, '#101013', 0.94, 3, 9);
    streak(1250, 286, 760, 34, '#141417', 0.85, 5, 9);
    streak(650, 206, 540, 24, '#131316', 0.75, 9, 9);
    streak(1090, 392, 400, 11, '#1c1c20', 0.5, 12, 6);
    streak(1560, 560, 620, 30, '#101013', 0.7, 17, 12);
    streak(330, 380, 560, 26, '#0e0e11', 0.6, 19, 12);
    K.fog({ y: 300, h: 60, color: '#bdbdc6', alpha: 0.06, seed: 8, n: 10, blur: 40, x0: 500, x1: 1500 });

    // ---- the far city, grey in the haze ----
    K.skyline({ base: HZ, seed: 7, w: [16, 44], h: [24, 96], gap: [0, 26], style: 'modern', fill: ['#242428', '#2b2b31'],
      profile: (t) => 0.4 + 0.9 * Math.exp(-Math.pow((t - 0.42) / 0.2, 2)) });
    K.fog({ y: HZ - 20, h: 50, color: '#77777f', alpha: 0.16, seed: 2, blur: 30 });
    K.skyline({ base: HZ, seed: 3, w: [14, 40], h: [14, 78], gap: [-4, 2], style: 'modern', fill: ['#1d1d21', '#25252a'],
      profile: (t) => 0.55 + 0.75 * Math.exp(-Math.pow((t - 0.6) / 0.22, 2)) });
    K.fog({ y: HZ - 16, h: 50, color: '#77777f', alpha: 0.2, seed: 6, blur: 30 });

    // lattice broadcast tower
    const tower = (x, base, h, col) => {
      const c = K.ctx, hw = (t) => 2.2 + h * 0.165 * Math.pow(1 - t, 2.5), yy = (t) => base - h * 0.8 * t;
      c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
      [-1, 1].forEach((sg) => { c.lineWidth = 2.1; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; c[i ? 'lineTo' : 'moveTo'](x + sg * hw(t), yy(t)); } c.stroke(); });
      const lv = []; let t = 0.07, dt = 0.085; while (t < 1) { lv.push(t); t += dt; dt *= 0.93; } lv.push(1);
      c.lineWidth = 0.9;
      for (let i = 0; i < lv.length; i++) {
        const a = lv[i], b = i ? lv[i - 1] : 0;
        c.beginPath(); c.moveTo(x - hw(a), yy(a)); c.lineTo(x + hw(a), yy(a));
        if (i) { c.moveTo(x - hw(b), yy(b)); c.lineTo(x + hw(a), yy(a)); c.moveTo(x + hw(b), yy(b)); c.lineTo(x - hw(a), yy(a)); }
        c.stroke();
      }
      // base arch + the two decks
      c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - hw(0) + 3, base); c.quadraticCurveTo(x, yy(0.2), x + hw(0) - 3, base); c.stroke();
      c.fillRect(x - hw(0.3) - 5, yy(0.3) - 3, hw(0.3) * 2 + 10, 7); c.fillRect(x - hw(0.3) - 2, yy(0.3) - 8, hw(0.3) * 2 + 4, 5);
      c.fillRect(x - hw(0.62) - 3.5, yy(0.62) - 2, hw(0.62) * 2 + 7, 5);
      // mast
      c.fillRect(x - 1.6, base - h * 0.88, 3.2, h * 0.09); c.fillRect(x - 0.8, base - h, 1.6, h * 0.13);
      c.fillRect(x - 3.4, base - h * 0.88, 6.8, 1.6); c.fillRect(x - 2.6, base - h * 0.93, 5.2, 1.3);
      c.restore();
    };
    const TX = 1158, TH = 336; tower(TX, HZ + 4, TH, '#141417');
    K.glow(TX, HZ + 4 - TH, 44, '#ff2638', 0.75); K.glow(TX, HZ + 4 - TH, 12, '#ff5a66', 0.9);
    K.circle(TX, HZ + 4 - TH, 2.3, '#ff3344'); K.circle(TX, HZ + 4 - TH, 0.9, '#ffd0d4');

    K.skyline({ base: HZ + 8, seed: 14, w: [22, 62], h: [16, 92], gap: [-6, 2], style: 'modern', fill: ['#111114', '#17171b'],
      profile: (t) => 0.5 + 0.7 * Math.exp(-Math.pow((t - 0.36) / 0.2, 2)) + 0.4 * Math.exp(-Math.pow((t - 0.8) / 0.1, 2)),
      windows: { color: '#d9d9de', p: 0.07, size: [1.4, 1.8], gx: 7, gy: 9, pad: 4, alpha: [0.15, 0.6] } });
    K.fog({ y: HZ + 6, h: 46, color: '#5c5c64', alpha: 0.3, seed: 9, blur: 28 });

    // ---- the field ----
    const gy = K.ridge({ base: HZ + 30, amp: 26, freq: 0.0016, oct: 3, seed: 21, fill: ['#0b0b0d', '#040405'] });
    const stemCol = '#0b130d';
    const lily = (x, y, S, r, pal, stamen, lean, foot) => {
      const c = K.ctx; c.save(); c.lineCap = 'round';
      // stem
      c.strokeStyle = stemCol; c.lineWidth = Math.max(0.8, S * 0.075);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - lean * (foot - y) * 0.55, (y + foot) / 2, x - lean * (foot - y) * 0.4 + r.range(-0.1, 0.1) * S, foot); c.stroke();
      c.translate(x, y); c.rotate(lean * 0.5); c.scale(1, 0.84);
      const nf = S < 8 ? 4 : S < 16 ? 5 : 6, np = S < 8 ? 3 : 5;
      const draw = [];
      for (let f = 0; f < nf; f++) {
        const a = -Math.PI / 2 + ((f + 0.5) / nf - 0.5) * Math.PI * 1.32 + r.range(-0.12, 0.12);
        const ox = Math.cos(a) * S * 0.16, oy = Math.sin(a) * S * 0.12;
        for (let p = 0; p < np; p++) {
          const u = (p + 0.5) / np - 0.5, b = a + u * 2.1 + r.range(-0.1, 0.1), L = S * r.range(0.62, 0.98), sg = u < 0 ? -1 : 1;
          const dx = Math.cos(b), dy = Math.sin(b), px = -dy * sg, py = dx * sg, k = L * r.range(0.3, 0.46);
          draw.push({ t: 'p', pts: [ox, oy, ox + dx * L * 0.62, oy + dy * L * 0.62 - L * 0.08, ox + dx * L * 1.08 + px * k * 0.2, oy + dy * L * 1.08 + py * k * 0.2, ox + dx * L * 0.8 + px * k, oy + dy * L * 0.8 + py * k], col: r.pick(pal), w: Math.max(0.75, S * r.range(0.055, 0.085)) });
        }
        const ns = S < 8 ? 1 : 3;
        for (let q = 0; q < ns; q++) {
          const b = a + r.range(-0.3, 0.3), L = S * r.range(1.25, 1.7), dx = Math.cos(b), dy = Math.sin(b);
          const ex = ox + dx * L * 0.9, ey = oy + dy * L * 0.72 - L * 0.42;
          draw.push({ t: 's', pts: [ox, oy, ox + dx * L * 0.75, oy + dy * L * 0.8 + L * 0.1, ex, ey] });
        }
      }
      draw.forEach((d) => {
        if (d.t !== 's') return; const q = d.pts;
        c.strokeStyle = stamen; c.lineWidth = Math.max(0.45, S * 0.018); c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke();
        c.fillStyle = stamen; c.beginPath(); c.arc(q[4], q[5], Math.max(0.6, S * 0.03), 0, K.TAU); c.fill();
      });
      draw.forEach((d) => {
        if (d.t !== 'p') return; const q = d.pts;
        c.strokeStyle = d.col; c.lineWidth = d.w; c.beginPath(); c.moveTo(q[0], q[1]); c.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); c.stroke();
        c.lineWidth = d.w * 1.7; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2] * 0.6 + q[0] * 0.4, q[3] * 0.6 + q[1] * 0.4, (q[2] + q[4]) / 2, (q[3] + q[5]) / 2); c.stroke();
      });
      c.fillStyle = pal[0]; c.beginPath(); c.arc(0, 0, S * 0.13, 0, K.TAU); c.fill();
      c.restore();
    };

    // rows from far to near; the far ones melt into a red haze
    const r = K.rng(31), haze = '#2a2327';
    const palNear = ['#c9142a', '#a80f20', '#e2233a', '#8a0c19', '#d81b30'];
    K.fog({ y: HZ + 26, h: 22, color: '#7a0f1c', alpha: 0.4, seed: 4, n: 26, blur: 14 });            // red haze where the field meets the city
    const ROWS = 11;
    for (let i = 0; i < ROWS; i++) {
      const d = i / (ROWS - 1), dd = Math.pow(d, 1.5);
      const S = K.lerp(3.2, 60, Math.pow(d, 1.7)), foot0 = K.lerp(HZ + 34, 1150, dd), sh = K.lerp(10, 215, Math.pow(d, 1.35));
      const n = Math.round(K.lerp(210, 9, Math.pow(d, 0.55)));
      const fade = K.clamp(1 - d * 2.4), pal = palNear.map((col) => K.mix(K.mix(col, haze, fade * 0.7), '#000000', d > 0.75 ? (d - 0.75) * 0.9 : 0));
      const stamen = K.mix(K.mix('#ff5266', haze, fade * 0.6), '#000000', d > 0.75 ? (d - 0.75) * 0.9 : 0);
      const blurPx = d > 0.95 ? 9 : d > 0.85 ? 4.5 : d > 0.7 ? 1.6 : 0;
      const row = () => {
        const xs = []; for (let k = 0; k < n; k++) xs.push((k + r.range(0.1, 0.9)) / n * (W + 240) - 120);
        xs.forEach((x) => {
          // keep the dock zone quiet: the nearest rows stay out of the centre
          if (d > 0.8 && x > 500 && x < 1420) { r(); r(); r(); return; }
          if (d > 0.62 && d <= 0.8 && x > 640 && x < 1280 && r() < 0.6) return;
          const foot = (d < 0.25 ? gy(x) + 4 + dd * 300 : foot0) + r.range(-6, 6) * (1 + d * 4), hh = sh * r.range(0.72, 1.18);
          lily(x, foot - hh, S * r.range(0.78, 1.2), r, pal, stamen, r.range(-0.22, 0.22), foot);
        });
      };
      if (blurPx) K.layer(row, { blur: blurPx }); else row();
      if (i === 3) K.fog({ y: HZ + 60, h: 30, color: '#3a2a2e', alpha: 0.22, seed: 15, blur: 24 });
      if (i === 7) { const c = K.ctx; c.save(); c.fillStyle = K.grad(0, 880, 0, 1080, [[0, 'rgba(3,3,4,0)'], [1, 'rgba(3,3,4,0.82)']]); c.fillRect(0, 880, W, 200); c.restore(); }
    }

    // petals on the wind
    K.particles({ n: 46, x0: 300, x1: 1700, y0: 250, y1: 900, size: [1.2, 3.2], colors: ['#c9142a', '#e2233a', '#9a0f1e'], alpha: [0.5, 0.95], seed: 18, shape: 'petal', bias: 0.8 });
    K.layer(() => K.particles({ n: 9, x0: 200, x1: 1750, y0: 420, y1: 980, size: [5, 10], colors: ['#b01224', '#d81b30'], alpha: [0.6, 0.9], seed: 35, shape: 'petal' }), { blur: 5 });

    K.finish({ tint: '#30262a', tintA: 0.1, sides: 0.36, vignette: 0.6, grain: 0.11 });
  },
});
