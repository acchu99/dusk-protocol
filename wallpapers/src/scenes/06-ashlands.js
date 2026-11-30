WP.register('06-ashlands', {
  title: 'Ashlands',
  mood: 'Shadow of Mordor — a burning mountain, a black spire, and one cold wraith-light on the plain',
  accent: '#FF6A2B',
  seed: 6,
  draw(K) {
    const { W, H } = K;
    const VX = 770, VY = 452;                         // crater

    /* ---------- local helpers ---------- */
    const path = (pts, close) => { const c = K.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };
    const jag = (pts, sd, amt = 0.1, iters = 2) => {           // midpoint displacement
      const r = K.rng(sd); let out = pts;
      for (let k = 0; k < iters; k++) {
        const nx = [out[0]];
        for (let i = 0; i < out.length - 1; i++) {
          const a = out[i], b = out[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = r.range(-1, 1) * amt;
          nx.push([(a[0] + b[0]) / 2 - dy * d, (a[1] + b[1]) / 2 + dx * d], b);
        }
        out = nx; amt *= 0.7;
      }
      return out;
    };
    const smooth = (pts, per = 10) => {                          // Catmull-Rom resample
      const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) {
        const t = k / per, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        out.push([f(0), f(1)]);
      }
      out.push(pts[pts.length - 1]); return out;
    };
    const stroke = (pts, lw, color, taper) => {
      const c = K.ctx; c.save(); c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
      if (!taper) { c.lineWidth = lw; path(pts); c.stroke(); }
      else for (let i = 0; i < pts.length - 1; i++) { c.lineWidth = lw * (1 - taper * (i / pts.length)); c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke(); }
      c.restore();
    };

    /* ---------- sky ---------- */
    K.sky([[0, '#060404'], [0.3, '#120908'], [0.52, '#2a100b'], [0.68, '#5c1d0e'], [0.8, '#96330f'], [0.9, '#c2541a'], [1, '#c2541a']], { y1: 800 });
    K.glow(VX, 640, 900, '#ff5a1a', 0.3);
    K.glow(VX, VY + 20, 420, '#ff8a2a', 0.45);

    /* ---------- the smoke plume, lit from below ---------- */
    const plume = (sd, n, spread, rad, a, dark) => {
      const r = K.rng(sd), puffs = [];
      for (let i = 0; i < n; i++) {
        const t = Math.pow(r(), 0.8), sp = spread * (0.2 + t);
        puffs.push([VX + 12 + 520 * Math.pow(t, 1.35) + r.range(-1, 1) * sp, VY - 16 - 530 * t + r.range(-0.4, 0.4) * sp, (rad[0] + (rad[1] - rad[0]) * Math.pow(t, 0.8)) * r.range(0.6, 1.1), t]);
      }
      puffs.sort((p, q) => q[3] - p[3]);
      K.layer(() => { const c = K.ctx;
        puffs.forEach(([x, y, pr]) => {
          const d = K.clamp(Math.hypot(x - VX, y - VY) / 620), lit = d < 0.5 ? K.mix('#ffae4a', '#a8401a', d * 2) : K.mix('#a8401a', '#4a211a', (d - 0.5) * 2);
          const body = K.mix(K.mix('#6a2a18', '#2a1614', K.clamp(d * 1.6)), '#0c0606', dark);
          const g = c.createLinearGradient(x + pr * 0.25, y - pr, x - pr * 0.25, y + pr); g.addColorStop(0, body); g.addColorStop(0.55, body); g.addColorStop(1, lit);
          c.fillStyle = g; c.beginPath(); c.arc(x, y, pr, 0, K.TAU); c.fill();
        }); }, { alpha: a, blur: 3.5 });
    };
    plume(3, 44, 240, [34, 220], 0.92, 0.1);
    plume(8, 40, 170, [26, 160], 0.96, 0);
    plume(15, 34, 100, [18, 110], 1, 0);
    // smoke ceiling drifting off to the right
    K.cloud({ x: 1500, y: 150, w: 1300, h: 120, color: ['#1a0d0c', '#2e1410'], alpha: 0.85, seed: 5, n: 40, puff: [50, 120], blur: 14 });
    K.cloud({ x: 380, y: 110, w: 900, h: 80, color: ['#120908', '#24100c'], alpha: 0.8, seed: 9, n: 30, puff: [40, 100], blur: 16 });

    /* ---------- far hills ---------- */
    K.ridge({ base: 790, amp: 130, freq: 0.0026, oct: 5, seed: 12, ridged: true, fill: ['#6a2410', '#4a180c'] });
    K.fog({ y: 760, h: 70, color: '#ff7a2a', alpha: 0.16, seed: 4 });

    /* ---------- the volcano ---------- */
    const flank = (side, n = 14) => { const pts = []; for (let i = 0; i <= n; i++) { const d = i / n; pts.push([VX + side * (52 + 470 * d), VY + 350 * Math.pow(d, 0.7) - (i === 0 ? 6 : 0)]); } return pts; };
    const L = jag(flank(-1), 21, 0.07).reverse(), R = jag(flank(1), 22, 0.07);
    const rim = [[VX - 52, VY - 6], [VX - 30, VY + 9], [VX - 6, VY + 4], [VX + 22, VY + 12], [VX + 52, VY - 6]];
    const cone = L.concat(rim.slice(1, -1), R, [[VX + 560, 900], [VX - 560, 900]]);
    K.glow(VX, VY, 150, '#ffd98a', 0.85);                       // fire in the throat
    { const c = K.ctx; c.save(); path(cone, true); c.fillStyle = K.grad(0, VY, 0, 800, [[0, '#3a1610'], [0.4, '#281009'], [1, '#1c0b07']]); c.fill(); c.clip();
      path([[VX + 10, VY], [VX + 40, VY + 90], [VX + 22, VY + 180], [VX + 70, VY + 280], [VX + 60, VY + 400], [VX + 700, VY + 400], [VX + 700, VY - 50]], true); c.fillStyle = 'rgba(8,3,3,0.42)'; c.fill();
      K.glow(VX, VY, 230, '#ff7a2a', 0.5); c.restore(); }
    // lava threads down the flank
    const thread = (pts, sd, w) => {
      const p = jag(smooth(jag(pts, sd, 0.12, 1), 6), sd + 1, 0.05, 1);
      K.layer(() => stroke(p, w * 5, '#ff4a12', 0.5), { blur: 10, blend: 'screen', alpha: 0.85 });
      stroke(p, w, '#ff7422', 0.7); stroke(p.slice(0, Math.floor(p.length * 0.6)), w * 0.42, '#ffe08a', 0.9);
    };
    thread([[VX - 8, VY + 6], [VX - 40, VY + 96], [VX - 62, VY + 190], [VX - 128, VY + 280], [VX - 150, VY + 348]], 31, 6.5);
    thread([[VX + 24, VY + 12], [VX + 66, VY + 80], [VX + 112, VY + 150], [VX + 150, VY + 236]], 32, 4.6);
    thread([[VX - 30, VY + 9], [VX - 96, VY + 70], [VX - 150, VY + 128]], 33, 3.4);
    K.glow(VX, VY + 2, 60, '#fff0c0', 0.9);
    K.particles({ n: 40, x0: VX - 120, y0: VY - 260, x1: VX + 190, y1: VY + 10, size: [0.7, 2], colors: ['#ffb040', '#ff7a22', '#ffe08a'], alpha: [0.4, 1], glow: 5, seed: 3, bias: 0.6 });

    K.fog({ y: 800, h: 80, color: '#c2461a', alpha: 0.3, seed: 8 });

    /* ---------- the plain ---------- */
    K.ridge({ base: 840, amp: 70, freq: 0.004, oct: 5, seed: 27, ridged: true, fill: ['#2a100b', '#1a0a07'] });

    // the black spire on its crag
    const TX = 1262, TB = 842, TH = 500;
    const half = [[0, 0], [0.012, 0.11], [0.05, 0.14], [0.062, 0.05], [0.082, 0.17], [0.07, 0.3], [0.1, 0.33], [0.128, 0.27], [0.116, 0.38], [0.104, 0.55], [0.148, 0.58], [0.178, 0.5], [0.166, 0.63], [0.16, 0.8], [0.21, 0.84], [0.25, 0.75], [0.24, 0.9], [0.3, 1]];
    const tower = (cx, base, h, fill, sd, lean = 0) => {
      const r = K.rng(sd), jit = () => r.range(0.92, 1.08) * 0.86;
      const l = half.map(([dx, t]) => [cx - dx * h * jit() + lean * (1 - t) * h, base - h + t * h]).reverse(), rr = half.slice(1).map(([dx, t]) => [cx + dx * h * jit() + lean * (1 - t) * h, base - h + t * h]);
      path(l.concat(rr), true); K.ctx.fillStyle = fill; K.ctx.fill();
    };
    const crag = (t) => Math.exp(-Math.pow((t - 0.5) * 3.2, 2));
    const fortress = (dx, fill) => {
      tower(TX - 118 + dx, TB - 20, TH * 0.5, fill, 2, -0.03); tower(TX + 104 + dx, TB - 30, TH * 0.6, fill, 3, 0.02); tower(TX + 188 + dx, TB - 8, TH * 0.32, fill, 4);
      tower(TX + dx, TB, TH, fill, 1);
      K.rect(TX - 118 + dx, TB - 150, 118, 7, fill); K.rect(TX + dx, TB - 196, 104, 7, fill);                // bridges
      K.ridge({ base: TB + 34, amp: 150, freq: 0.012, oct: 4, seed: 44, x0: TX - 460 + dx, x1: TX + 460 + dx, shape: crag, fill, bottom: TB + 120 });
    };
    fortress(-3, '#7a2a10'); fortress(0, '#0f0706');           // ember rim on the side facing the mountain
    { const r = K.rng(71), c = K.ctx;                           // slit windows
      [[0, 0.3], [-3, 0.42], [4, 0.47], [-2, 0.6], [5, 0.66], [-8, 0.72], [102, 0.72], [108, 0.8], [-120, 0.82]].forEach(([dx, t]) => {
        const x = TX + dx, y = TB - TH + t * TH; c.fillStyle = K.rgba(r.pick(['#ff8a30', '#ff5a1a']), r.range(0.6, 1)); c.fillRect(x, y, 2.2, 7); K.glow(x + 1, y + 3, 16, '#ff6a20', 0.35);
      }); }

    // lava seams across the plain
    K.ridge({ base: 880, amp: 40, freq: 0.006, oct: 4, seed: 35, fill: ['#1c0b08', '#110605'] });
    const seam = (x0, y0, x1, y1, sd, w) => { const p = jag([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 6], [x1, y1]], sd, 0.06, 4);
      K.layer(() => stroke(p, w * 6, '#ff4a12'), { blur: 10, blend: 'screen', alpha: 0.7 }); stroke(p, w, '#ff7a22'); stroke(p, w * 0.4, '#ffd27a'); };
    seam(1010, 884, 1180, 876, 52, 1.8); seam(1120, 902, 1340, 894, 54, 2.4); seam(430, 888, 560, 894, 55, 1.6);
    { const river = smooth([[622, 800], [652, 812], [676, 824], [650, 836], [632, 846], [690, 858], [744, 868], [716, 880], [690, 892], [790, 906], [872, 918], [846, 932], [830, 946], [960, 968]], 8);    // the lava river, winding toward us
      K.layer(() => stroke(river.slice().reverse(), 44, '#ff4a12', 0.85), { blur: 14, blend: 'screen', alpha: 0.8 });
      stroke(river.slice().reverse(), 13, '#ff7422', 0.86); stroke(river.slice().reverse(), 5.5, '#ffd27a', 0.86); }
    K.glow(800, 900, 420, '#ff5a1a', 0.22);

    // a ruined arch in the middle distance, and the wraith-light under it
    { const c = K.ctx, ax = 1010, ay = 905, ink = '#0a0404';
      K.glow(ax, ay - 30, 210, '#2fd8cc', 0.42); K.glow(ax, ay - 32, 64, '#9ffff0', 0.7);
      c.save(); c.filter = `blur(${1.2 * K.s}px)`; c.fillStyle = '#e4fffa'; c.beginPath(); c.moveTo(ax, ay - 56); c.quadraticCurveTo(ax + 6, ay - 34, ax + 2.5, ay - 12); c.lineTo(ax - 2.5, ay - 12); c.quadraticCurveTo(ax - 6, ay - 34, ax, ay - 56); c.fill(); c.restore();
      c.fillStyle = ink; c.strokeStyle = ink;
      path([[ax - 44, ay + 6], [ax - 43, ay - 56], [ax - 28, ay - 56], [ax - 27, ay + 6]], true); c.fill();                  // standing pier
      path([[ax + 27, ay + 6], [ax + 28, ay - 40], [ax + 33, ay - 50], [ax + 38, ay - 42], [ax + 43, ay - 46], [ax + 44, ay + 6]], true); c.fill();   // broken pier
      c.lineWidth = 13; c.lineCap = 'butt'; c.beginPath(); c.arc(ax, ay - 56, 35.5, Math.PI, Math.PI * 1.62); c.stroke();                 // what is left of the arch
      c.fillRect(ax - 47, ay - 60, 21, 6);
      path([[ax - 96, ay + 6], [ax - 96, ay - 18], [ax - 88, ay - 28], [ax - 80, ay - 20], [ax - 70, ay - 22], [ax - 68, ay + 6]], true); c.fill();
      path([[ax + 66, ay + 6], [ax + 68, ay - 12], [ax + 84, ay - 16], [ax + 92, ay - 28], [ax + 98, ay - 14], [ax + 102, ay + 6]], true); c.fill();
      K.layer(() => { K.ctx.fillStyle = '#35e0d0'; K.ctx.beginPath(); K.ctx.ellipse(ax, ay + 5, 64, 4, 0, 0, K.TAU); K.ctx.fill(); }, { alpha: 0.4, blur: 5, blend: 'screen' }); }

    K.fog({ y: 915, h: 60, color: '#8a2e12', alpha: 0.32, seed: 16 });
    K.ridge({ base: 985, amp: 80, freq: 0.005, oct: 4, seed: 63, fill: ['#1d0b08', '#0c0504'] });
    K.fog({ y: 960, h: 50, color: '#5a1d0e', alpha: 0.3, seed: 18 });

    /* ---------- foreground: ruins and palisades ---------- */
    const ink = '#040202';
    const fg = K.ridge({ base: 1050, amp: 150, freq: 0.0026, oct: 4, seed: 77, shape: (t) => 0.3 + 0.7 * Math.pow(Math.abs(2 * t - 1), 1.6), fill: ink });
    const stake = (x, y, h, lean, w = 9) => { const c = K.ctx; c.save(); c.translate(x, y); c.rotate(lean); c.fillStyle = ink; path([[-w / 2, 12], [-w / 2, -h + w * 2.2], [0, -h], [w / 2, -h + w * 2.2], [w / 2, 12]], true); c.fill(); c.restore(); };
    const palisade = (x0, x1, sd, hh) => { const r = K.rng(sd); for (let x = x0; x < x1; x += r.range(16, 34)) { const y = fg(x) + 6; stake(x, y, r.range(hh[0], hh[1]), r.range(-0.36, 0.36), r.range(10, 15)); if (r.chance(0.3)) stake(x + 8, y, r.range(hh[0], hh[1]) * 0.8, r.range(-0.8, 0.8), 9); }
      K.ctx.save(); K.ctx.strokeStyle = ink; K.ctx.lineWidth = 8; K.ctx.beginPath(); for (let x = x0 - 10; x <= x1 + 10; x += 20) K.ctx.lineTo(x, fg(x) - hh[0] * 0.45 + Math.sin(x * 0.05) * 5); K.ctx.stroke(); K.ctx.restore(); };
    palisade(30, 400, 5, [110, 220]); palisade(1530, 1900, 9, [110, 230]);
    // broken columns and a wall stub
    const column = (x, h, w, sd) => { const r = K.rng(sd), y = fg(x) + 10, c = K.ctx; c.fillStyle = ink;
      path([[x - w / 2, y], [x - w / 2, y - h + r.range(0, 16)], [x - w * 0.2, y - h - r.range(4, 16)], [x + w * 0.1, y - h + r.range(2, 12)], [x + w / 2, y - h - r.range(0, 10)], [x + w / 2, y]], true); c.fill();
      c.fillRect(x - w * 0.68, y - 10, w * 1.36, 14);
      const lit = x < 960 ? x + w / 2 - 2.5 : x - w / 2; c.fillStyle = 'rgba(255,106,40,0.3)'; c.fillRect(lit, y - h + 18, 2.5, h - 30); };
    column(452, 190, 40, 1); column(520, 84, 34, 2); column(1452, 230, 42, 3); column(1392, 110, 34, 4); column(1508, 64, 30, 5);

    /* ---------- embers and ash ---------- */
    K.particles({ n: 240, y0: 100, y1: H, size: [0.6, 1.5], colors: ['#8a7a72', '#5c4a44'], alpha: [0.1, 0.45], seed: 21 });
    K.particles({ n: 130, x0: 300, x1: 1640, y0: 240, y1: 1040, size: [0.8, 2.2], colors: ['#ff8a2a', '#ff5a1a', '#ffc060'], alpha: [0.3, 1], glow: 5, seed: 23, bias: 0.8 });
    K.particles({ n: 34, x0: 300, x1: 1640, y0: 300, y1: 1000, size: [1, 1.8], colors: ['#ffa040'], alpha: [0.3, 0.8], glow: 4, seed: 29, shape: 'streak' });

    K.finish({ tint: '#b8431a', tintA: 0.14, sides: 0.34, vignette: 0.6, grain: 0.1 });
  },
});
