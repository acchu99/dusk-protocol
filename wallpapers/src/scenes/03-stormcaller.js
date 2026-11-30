WP.register('03-stormcaller', {
  title: 'Stormcaller',
  mood: 'Thor — a hammer waits on the summit while the storm answers',
  accent: '#5AA9FF',
  seed: 3,
  draw(K) {
    const { W, H } = K;
    const PX = 960, PY = 566;                       // the summit

    /* ---------- local helpers ---------- */
    const path = (pts, close) => { const c = K.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };
    // midpoint-displaced lightning polyline
    const boltPts = (x0, y0, x1, y1, rough, sd, iters = 6) => {
      const r = K.rng(sd); let pts = [[x0, y0], [x1, y1]];
      for (let k = 0; k < iters; k++) {
        const nx = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = r.range(-1, 1) * rough;
          nx.push([(a[0] + b[0]) / 2 - (dy / l) * d, (a[1] + b[1]) / 2 + (dx / l) * d], b);
        }
        pts = nx; rough *= 0.52;
      }
      return pts;
    };
    const stroke = (pts, lw, color, taper) => {
      const c = K.ctx; c.save(); c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
      if (!taper) { c.lineWidth = lw; path(pts); c.stroke(); }
      else for (let i = 0; i < pts.length - 1; i++) { c.lineWidth = lw * (1 - 0.8 * (i / pts.length)); c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke(); }
      c.restore();
    };
    // roughen a hand-set outline with a little midpoint displacement
    const crag = (pts, sd, amt = 0.09, iters = 2) => {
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

    /* ---------- sky ---------- */
    K.sky([[0, '#04061a'], [0.26, '#0b1338'], [0.48, '#17245a'], [0.62, '#2a326f'], [0.71, '#4a3166'], [0.77, '#6a2f52'], [1, '#2a1c3c']]);
    K.stars({ n: 420, seed: 4, y1: 520, color: '#dfe8ff', max: 1.4 });
    K.glow(960, 800, 900, '#8a2f4a', 0.22); K.glow(560, 740, 520, '#c43a52', 0.2); K.glow(1420, 740, 460, '#c43a52', 0.16);               // crimson ember of a buried sunset

    // the light bridge: a faint prismatic streak, high and far
    K.layer(() => {
      const c = K.ctx, cols = ['#ff5a6a', '#ffa64a', '#ffe76a', '#6affa0', '#5ad0ff', '#7a7aff', '#c77aff'];
      c.translate(1650, -34); c.rotate(Math.PI - 0.4);
      cols.forEach((col, i) => {
        const g = c.createLinearGradient(0, 0, 1050, 0);
        g.addColorStop(0, K.rgba(col, 0.9)); g.addColorStop(0.55, K.rgba(col, 0.5)); g.addColorStop(1, K.rgba(col, 0));
        c.fillStyle = g; c.beginPath(); c.moveTo(0, i * 6 - 21); c.lineTo(1050, i * 2.4 - 8.4); c.lineTo(1050, i * 2.4 - 6); c.lineTo(0, i * 6 - 15); c.fill();
      });
    }, { alpha: 0.2, blend: 'screen', blur: 5 });
    K.particles({ n: 14, x0: 1200, y0: 50, x1: 1500, y1: 170, size: [0.5, 1.3], colors: ['#fff', '#bfe0ff', '#ffd9f0'], alpha: [0.2, 0.7], glow: 4, seed: 6 });

    /* ---------- thunderhead ---------- */
    const bank = (o, rim, rimA = 0.55) => { K.cloud({ ...o, y: o.y - 7, color: rim, alpha: rimA }); K.cloud(o); };
    bank({ x: 800, y: 372, w: 1320, h: 470, color: ['#3c4c92', '#1a2350'], alpha: 1, seed: 3, n: 80, puff: [70, 170], blur: 7 }, '#8fa4ee', 0.45);
    K.glow(960, 240, 560, '#7fa8ff', 0.42);               // lightning inside the cloud
    K.glow(1000, 250, 240, '#e6f0ff', 0.5);
    bank({ x: 700, y: 384, w: 1100, h: 250, color: ['#2a3672', '#0e1433'], alpha: 0.97, seed: 8, n: 54, puff: [55, 130], blur: 6 }, '#9db4ff', 0.5);
    bank({ x: 1200, y: 394, w: 1000, h: 170, color: ['#1f2a5e', '#090d26'], alpha: 0.97, seed: 13, n: 44, puff: [45, 105], blur: 6 }, '#b4c8ff', 0.55);
    K.fog({ y: 398, h: 46, color: '#080b22', alpha: 0.9, seed: 3, n: 16, x0: 220, x1: 1700, blur: 20 });
    K.glow(1000, 350, 300, '#86a8ff', 0.5); K.glow(1002, 330, 110, '#eaf2ff', 0.6);

    /* ---------- rain veils under the cloud base ---------- */
    K.layer(() => {
      const c = K.ctx, r = K.rng(21);
      for (let i = 0; i < 16; i++) {
        const x = r.range(260, 1660), w = r.range(50, 190), top = 380, bot = r.range(660, 780), sl = -70;
        const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, K.rgba('#a8bcf0', r.range(0.25, 0.6))); g.addColorStop(1, K.rgba('#a8bcf0', 0));
        c.fillStyle = g; c.beginPath(); c.moveTo(x, top); c.lineTo(x + w, top); c.lineTo(x + w * 0.8 + sl, bot); c.lineTo(x + w * 0.2 + sl, bot); c.fill();
      }
    }, { alpha: 0.3, blur: 16, blend: 'screen' });

    /* ---------- far ranges ---------- */
    K.ridge({ base: 800, amp: 190, freq: 0.0022, oct: 6, seed: 12, ridged: true, fill: ['#3a3f7c', '#2a2a5c'] });
    K.fog({ y: 770, h: 90, color: '#6a5a96', alpha: 0.3, seed: 5 });
    K.ridge({ base: 850, amp: 200, freq: 0.003, oct: 6, seed: 27, ridged: true, fill: ['#232a5c', '#191c44'] });
    K.fog({ y: 830, h: 80, color: '#4a4a86', alpha: 0.3, seed: 9 });

    /* ---------- the summit ---------- */
    const left = [[-640, 470], [-540, 452], [-470, 418], [-398, 404], [-340, 352], [-296, 342], [-246, 286], [-204, 268], [-168, 204], [-128, 186], [-104, 132], [-70, 112], [-48, 58], [-30, 46], [-20, 8], [-15, 0]];
    const right = [[15, 0], [24, 16], [42, 30], [64, 88], [90, 98], [112, 156], [150, 178], [172, 236], [226, 262], [252, 322], [318, 348], [356, 398], [440, 424], [520, 458], [640, 476]];
    const wide = (p) => [p[0] * (1 + 0.5 * Math.min(1, Math.abs(p[0]) / 200)), p[1]];
    const pk = crag(left.map(wide), 5, 0.12, 3).concat(crag(right.map(wide), 6, 0.12, 3)).map((p) => [PX + p[0], PY + p[1]]).concat([[PX + 960, 1300], [PX - 960, 1300]]);
    { const c = K.ctx; c.save(); path(pk, true); c.fillStyle = K.grad(0, PY, 0, 1000, [[0, '#1b2350'], [0.5, '#111636'], [1, '#090b20']]); c.fill(); c.clip();
      // shadow facet falling to the right of a zig-zag arete
      const r = K.rng(40), ar = [[PX + 8, PY]]; let ax = PX + 8, ay = PY;
      while (ay < 1020) { ay += r.range(28, 60); ax += r.range(-34, 52); ar.push([ax, ay]); }
      path(ar.concat([[1700, 1100], [1700, PY - 100]]), true); c.fillStyle = 'rgba(4,5,18,0.5)'; c.fill();
      // secondary ribs catching light
      for (let i = 0; i < 9; i++) {
        const side = i < 5 ? -1 : 1, j = i < 5 ? i : i - 5, p0 = pk[Math.max(0, Math.min(pk.length - 3, (side < 0 ? 0.5 - 0.05 - j * 0.075 : 0.5 + 0.09 + j * 0.08) * (pk.length - 2) | 0))];
        let x = p0[0], y = p0[1] - 2; const rib = [[x, y]];
        for (let k = 0; k < 9; k++) { x += side * r.range(-6, 30) - 6; y += r.range(30, 58); rib.push([x, y]); }
        for (let k = rib.length - 1; k >= 0; k--) rib.push([rib[k][0] + 10 + k * r.range(9, 15), rib[k][1] + 14]);
        path(rib, true); c.fillStyle = side < 0 ? 'rgba(4,5,20,0.3)' : 'rgba(70,96,190,0.10)'; c.fill();
      }
      K.glow(PX, PY - 20, 330, '#9fc0ff', 0.6); K.glow(PX, PY, 120, '#eef4ff', 0.55);   // strike light on the rock
      c.restore(); }

    /* ---------- lightning ---------- */
    const main = boltPts(1002, 318, PX + 6, PY - 63, 46, 11);
    const forks = [];
    { const r = K.rng(17);
      [[0.22, -1, 190], [0.4, 1, 230], [0.58, -1, 130], [0.72, 1, 90]].forEach(([t, side, len], i) => {
        const p = main[Math.floor(t * (main.length - 1))], a = Math.PI / 2 + side * r.range(0.55, 0.95);
        const f = boltPts(p[0], p[1], p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len * 0.8, len * 0.16, 30 + i, 5);
        forks.push(f);
        if (i === 1) { const q = f[Math.floor(f.length * 0.55)]; forks.push(boltPts(q[0], q[1], q[0] + 40, q[1] + 120, 16, 44, 4)); }
      }); }
    K.layer(() => { stroke(main, 26, '#4f86ff'); forks.forEach((f) => stroke(f, 12, '#4f86ff')); }, { blur: 26, blend: 'screen', alpha: 0.85 });
    K.layer(() => { stroke(main, 9, '#a8c8ff'); forks.forEach((f) => stroke(f, 4, '#a8c8ff')); }, { blur: 5, blend: 'screen', alpha: 0.95 });
    forks.forEach((f) => stroke(f, 1.8, '#e4eeff', true));
    stroke(main, 3.6, '#ffffff');

    /* ---------- the hammer ---------- */
    { const c = K.ctx; c.save(); c.translate(PX, PY + 2); c.rotate(0.1);
      K.glow(0, -63, 90, '#ffffff', 0.9); K.glow(0, -30, 190, '#9cc0ff', 0.55);
      c.fillStyle = '#2a1d1c'; c.fillRect(-3, -62, 6, 40);                            // haft
      c.fillStyle = 'rgba(236,244,255,0.85)'; c.fillRect(-3, -62, 1.3, 38); c.fillRect(1.7, -62, 1.3, 38);
      c.fillStyle = '#e9b64f'; c.fillRect(-4, -65, 8, 5); c.fillRect(-4, -31, 8, 3.4); c.fillRect(-4, -48, 8, 2);   // gold bands
      const head = [[-22, -22], [-18, -27], [18, -27], [22, -22], [22, -3], [19, 0], [-19, 0], [-22, -3]];
      path(head, true); c.fillStyle = '#0b0f26'; c.fill();
      path([[-22, -22], [-18, -27], [18, -27], [22, -22]], true); c.fillStyle = '#cfe0ff'; c.fill();    // top face catches the strike
      c.fillStyle = '#2a376e'; c.fillRect(-22, -22, 44, 3);
      c.fillStyle = 'rgba(214,230,255,0.9)'; c.fillRect(-22, -22, 1.8, 19); c.fillRect(20.2, -22, 1.8, 19);   // rim light
      c.fillStyle = 'rgba(120,150,230,0.35)'; c.fillRect(-13, -15, 26, 1.4); c.fillRect(-13, -8, 26, 1.4);
      c.restore();
      K.glow(PX + 6, PY - 62, 26, '#ffffff', 1); }

    /* ---------- near ground ---------- */
    K.fog({ y: 905, h: 90, color: '#3a4384', alpha: 0.34, seed: 14 });
    const bowl = (t) => 0.3 + 0.7 * Math.pow(Math.abs(2 * t - 1), 1.5);
    const hill = K.ridge({ base: 1030, amp: 300, freq: 0.0028, oct: 5, seed: 33, shape: bowl, fill: ['#0c1030', '#060819'] });
    { const c = K.ctx, r = K.rng(6);                       // a few cabins riding out the storm
      [[512, 20], [541, 15], [586, 22], [628, 16], [661, 19]].forEach(([x, w]) => {
        const y = hill(x + w / 2) + 3, h = w * r.range(0.5, 0.65);
        c.fillStyle = '#060818'; c.fillRect(x, y - h, w, h + 6); path([[x - 3, y - h], [x + w / 2, y - h - w * 0.5], [x + w + 3, y - h]], true); c.fill();
        if (r.chance(0.8)) { const wx = x + r.range(3, w - 6); c.fillStyle = K.rgba('#ffc46a', r.range(0.75, 1)); c.fillRect(wx, y - h * 0.62, 2.4, 2.8); K.glow(wx + 1, y - h * 0.5, 13, '#ffb060', 0.4); }
      });
      K.glow(590, hill(590) - 6, 150, '#ffb060', 0.1); }
    K.forest({ yf: hill, n: 130, h: [26, 76], fill: '#070a1e', seed: 8 });
    K.ridge({ base: 1075, amp: 150, freq: 0.004, oct: 4, seed: 61, shape: (t) => 0.5 + 0.5 * Math.pow(Math.abs(2 * t - 1), 2), fill: '#03040e' });

    K.rain({ n: 900, angle: 0.22, len: [16, 54], color: '#c4d6ff', alpha: [0.03, 0.16], seed: 5, y0: 300 });
    K.particles({ n: 14, x0: 890, y0: 440, x1: 1040, y1: 590, size: [0.5, 1.3], colors: ['#fff', '#bcd4ff'], alpha: [0.3, 0.9], glow: 4, seed: 19 });

    K.finish({ tint: '#2f49b8', tintA: 0.16, sides: 0.32, vignette: 0.55, grain: 0.1 });
  },
});
