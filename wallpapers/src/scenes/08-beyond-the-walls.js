WP.register('08-beyond-the-walls', {
  title: 'Beyond the Walls',
  mood: 'Attack on Titan — a town asleep under a wall too tall to be kind, and birds that leave anyway',
  accent: '#F6A945',
  seed: 8,
  draw(K) {
    const { W, H } = K;
    const fall = (x) => 1 - Math.exp(-(x + 20) / 800);
    const top = (x) => 196 + 372 * fall(x), foot = (x) => 1000 - 250 * fall(x);       // the wall's crest and base, receding to the right
    const SX = 1190, SY = top(1190) - 14;                                              // the sun, sinking behind the crest
    const path = (pts, close) => { const c = K.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };
    const along = (f, x0 = -20, x1 = W + 20, step = 12) => { const o = []; for (let x = x0; x <= x1; x += step) o.push([x, f(x)]); return o; };

    /* ---------- sky ---------- */
    K.sky([[0, '#131a2a'], [0.16, '#2c1a30'], [0.34, '#6e1f28'], [0.52, '#b83a22'], [0.68, '#e96a2a'], [0.8, '#f9a54a'], [1, '#ffcf7a']], { y1: 640 });
    K.stars({ n: 90, seed: 2, y1: 200, color: '#ffe6d0', max: 1.1, alpha: [0.1, 0.5] });
    K.glow(SX, SY, 900, '#ff8a3a', 0.5); K.glow(SX, SY, 380, '#ffd27a', 0.6);
    K.rays({ x: SX, y: SY, n: 11, len: 900, a0: Math.PI * 1.05, a1: Math.PI * 1.95, width: [0.02, 0.06], color: '#ffb070', alpha: 0.13, blur: 18, seed: 4 });
    K.circle(SX, SY, 46, '#fff1c8'); K.glow(SX, SY, 120, '#fff1c8', 0.8);

    // heroic clouds, backlit: a bright lining behind a darker body
    const bank = (o, lining, la = 0.8) => { K.cloud({ ...o, y: o.y - 7, color: lining, alpha: la, blur: o.blur + 2 }); K.cloud({ ...o, y: o.y + 8 }); K.cloud(o); K.cloud({ ...o, seed: o.seed + 40, w: o.w * 0.8, h: o.h * 0.45, alpha: 0.9 }); };
    bank({ x: 600, y: 322, w: 1040, h: 190, color: ['#4a1c34', '#7a2630', '#c85028'], alpha: 0.97, seed: 16, n: 70, puff: [26, 72], blur: 4 }, '#ffc888');
    bank({ x: 1580, y: 356, w: 800, h: 140, color: ['#521d32', '#8a2c2c', '#d05a2a'], alpha: 0.97, seed: 19, n: 52, puff: [22, 60], blur: 4 }, '#ffd296');
    bank({ x: 1130, y: 196, w: 600, h: 54, color: ['#32193a', '#8a2a30'], alpha: 0.9, seed: 11, n: 30, puff: [14, 36], blur: 5 }, '#f09458', 0.75);
    K.cloud({ x: 280, y: 132, w: 760, h: 34, color: ['#241a32', '#62222e'], alpha: 0.75, seed: 14, n: 30, puff: [12, 30], blur: 7 });
    K.cloud({ x: 1720, y: 150, w: 600, h: 28, color: ['#241a32', '#62222e'], alpha: 0.65, seed: 17, n: 24, puff: [10, 26], blur: 7 });

    // steam climbing from whatever is on the far side
    K.fog({ y: 360, h: 130, color: '#ffe2b8', alpha: 0.2, seed: 21, n: 9, x0: 150, x1: 1000, blur: 40 });
    K.layer(() => { const c = K.ctx, r = K.rng(31); c.fillStyle = '#ffe9cc';
      for (let i = 0; i < 9; i++) { const x = r.range(260, 1040), h = r.range(120, 300); c.globalAlpha = r.range(0.3, 0.8); c.beginPath(); c.ellipse(x + h * 0.12, top(x) - h * 0.3, r.range(22, 46), h * 0.6, 0.14, 0, K.TAU); c.fill(); } }, { alpha: 0.3, blur: 26, blend: 'screen' });

    /* ---------- the wall ---------- */
    { const c = K.ctx, crest = along(top), base = along(foot).reverse(), sc = (x) => (foot(x) - top(x)) / 800;
      c.save(); path(crest.concat(base), true);
      c.fillStyle = K.grad(0, 0, W, 0, [[0, '#170d10'], [0.3, '#24131a'], [0.58, '#43201c'], [0.8, '#6e3020'], [1, '#8e4426']]); c.fill(); c.clip();
      // shadow gathering toward the foot, a little teal in it
      c.fillStyle = K.grad(0, 200, 0, 1000, [[0, 'rgba(16,40,46,0)'], [0.45, 'rgba(16,40,46,0.2)'], [1, 'rgba(8,26,32,0.62)']]); c.fillRect(0, 0, W, H);
      // stone courses
      K.fog({ y: 560, h: 520, color: '#050307', alpha: 0.22, seed: 41, n: 22, blur: 44 }); K.fog({ y: 520, h: 420, color: '#c8683a', alpha: 0.07, seed: 43, n: 16, blur: 40 });
      { const r = K.rng(47);                                         // weather streaks under the parapet
        for (let i = 0; i < 90; i++) { const x = r.range(0, W), k = sc(x), l = r.range(60, 380) * k, w = r.range(3, 14) * k, g = c.createLinearGradient(0, top(x), 0, top(x) + l);
          g.addColorStop(0, `rgba(5,3,6,${r.range(0.1, 0.3)})`); g.addColorStop(1, 'rgba(5,3,6,0)'); c.fillStyle = g; c.fillRect(x, top(x), w, l); } }
      const NC = 26;
      for (let i = 1; i < NC; i++) { const f = i / NC; c.strokeStyle = `rgba(8,4,6,${i % 5 === 0 ? 0.2 : 0.1})`; c.lineWidth = 1; path(along((x) => top(x) + f * (foot(x) - top(x)))); c.stroke(); }
      c.strokeStyle = 'rgba(8,4,6,0.09)'; c.lineWidth = 1; c.beginPath();                    // block joints, staggered
      for (let i = 0; i < NC; i++) { let x = -40 + (i % 2) * 34; while (x < W + 20) { const y0 = top(x) + (i / NC) * (foot(x) - top(x)), y1 = top(x) + ((i + 1) / NC) * (foot(x) - top(x)); c.moveTo(x, y0); c.lineTo(x, y1); x += Math.max(9, 68 * sc(x)); } }
      c.stroke();
      // buttresses, crowding together as the wall runs away
      for (let i = 0; i < 26; i++) {
        const x = 2400 * (1 - Math.pow(0.9, i)) - 80, w = 54 * Math.pow(0.9, i);
        const g = c.createLinearGradient(x - w * 0.9, 0, x, 0); g.addColorStop(0, 'rgba(5,3,6,0)'); g.addColorStop(1, 'rgba(5,3,6,0.34)');
        c.fillStyle = g; c.fillRect(x - w * 0.9, 0, w * 0.9, H);                                  // cast shadow
        c.fillStyle = 'rgba(255,160,96,0.045)'; c.fillRect(x, 0, w * 0.55, H);                    // the buttress face
        c.fillStyle = 'rgba(255,176,104,0.16)'; c.fillRect(x + w * 0.55 - 1.2, top(x), 1.4, foot(x) - top(x));
      }
      // sun bleeding over the crest
      K.glow(SX, SY, 520, '#ff8a3a', 0.4); K.glow(SX, SY + 10, 180, '#ffd08a', 0.45);
      c.restore();
      // parapet and its lit edge
      const cap = along((x) => top(x) - 9 * sc(x)); path(cap.concat(along((x) => top(x) + 5 * sc(x)).reverse()), true); c.fillStyle = '#1c0e10'; c.fill();
      for (let i = 0; i < 26; i++) { const x = 2400 * (1 - Math.pow(0.9, i)) - 80 + 15 * Math.pow(0.9, i), k = sc(x); c.fillStyle = '#1c0e10'; c.fillRect(x - 11 * k, top(x) - 24 * k, 22 * k, 18 * k); c.fillRect(x - 14 * k, top(x) - 27 * k, 28 * k, 5 * k); }    // watch posts
      c.save(); c.lineWidth = 2; c.strokeStyle = K.grad(0, 0, W, 0, [[0, 'rgba(255,170,90,0.25)'], [0.45, 'rgba(255,196,120,0.75)'], [0.62, 'rgba(255,236,190,1)'], [0.8, 'rgba(255,196,120,0.7)'], [1, 'rgba(255,170,90,0.4)']]); path(cap); c.stroke(); c.restore(); }

    /* ---------- birds, up and over ---------- */
    K.birds({ n: 7, x: 1010, y: 330, spread: [90, 46], size: [3, 6], color: '#2a0f14', seed: 3, lw: 1.3 });
    K.birds({ n: 9, x: 880, y: 262, spread: [110, 54], size: [5, 9], color: '#200b10', seed: 5, lw: 1.5 });
    K.birds({ n: 8, x: 730, y: 196, spread: [120, 50], size: [8, 14], color: '#16080c', seed: 9, lw: 1.7 });
    K.birds({ n: 5, x: 1130, y: 396, spread: [60, 30], size: [2, 4], color: '#3a1418', seed: 13, lw: 1.2 });

    /* ---------- the town ---------- */
    { const c = K.ctx; path(along(foot).concat([[W + 20, H], [-20, H]]), true); c.fillStyle = K.grad(0, 740, 0, 1000, [[0, '#4a2420'], [0.4, '#2c1616'], [1, '#120a0c']]); c.fill(); }
    K.fog({ y: 790, h: 110, color: '#d8643a', alpha: 0.24, seed: 5 });
    K.fog({ y: 840, h: 90, color: '#2f6a6c', alpha: 0.22, seed: 8 });
    const lamp = ['#ffcf7a', '#ffb45a', '#ffe3a8'];
    const smoke = (list, sd, n, col, a) => { const r = K.rng(sd);
      K.layer(() => { const c = K.ctx; c.strokeStyle = col; c.lineCap = 'round';
        for (let i = 0; i < n; i++) { const b = r.pick(list), x = b.x + b.w * 0.7, y = b.top - b.w * 0.3, h = r.range(34, 80) * (b.w / 40 + 0.5), d = r.range(16, 50);
          for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6; c.globalAlpha = (1 - t0) * 0.9; c.lineWidth = 2.5 + t0 * b.w * 0.45;
            c.beginPath(); c.moveTo(x + d * t0 * t0 + Math.sin(t0 * 5 + i) * 5, y - h * t0); c.lineTo(x + d * t1 * t1 + Math.sin(t1 * 5 + i) * 5, y - h * t1); c.stroke(); } } }, { alpha: a, blur: 8 }); };
    const spire = (x, base, h, w, fill) => { const c = K.ctx; c.fillStyle = fill; c.fillRect(x - w / 2, base - h, w, h + 30); path([[x - w / 2 - 3, base - h], [x, base - h - w * 1.9], [x + w / 2 + 3, base - h]], true); c.fill(); c.fillRect(x - 0.8, base - h - w * 1.9 - 10, 1.6, 12); };
    // one street of houses = two staggered passes, so roofs overlap instead of lining up like a fence
    const street = (base, x0, sd, w, h, back, front, win, drop) => {
      const a = K.skyline({ base: base - h[1] * 0.45, x0: x0 - 13, x1: W + 30, seed: sd, w, h: [h[0], h[1] * 0.9], gap: [0, w[0] * 0.5], style: 'village', fill: back, bottom: base + drop, windows: { ...win, p: win.p * 0.7 } });
      const b = K.skyline({ base, x0, x1: W + 30, seed: sd + 50, w: [w[0] * 1.1, w[1] * 1.25], h, gap: [0, w[0] * 0.3], style: 'village', fill: front, bottom: base + drop, windows: win });
      return a.concat(b);
    };

    const r1 = street(842, 330, 4, [16, 30], [5, 15], '#52282200'.slice(0, 7), '#44201e', { colors: lamp, p: 0.3, size: [1.6, 2], gx: 6, gy: 6, pad: 3, alpha: [0.4, 0.9] }, 60);
    spire(1392, 838, 40, 9, '#44201e'); spire(1010, 840, 30, 8, '#44201e');
    smoke(r1, 2, 10, '#f0b890', 0.2);
    K.fog({ y: 856, h: 44, color: '#c8603a', alpha: 0.2, seed: 12, blur: 24 });

    const r2 = street(900, 90, 9, [26, 46], [8, 24], '#3a1c1c', '#301618', { colors: lamp, p: 0.3, size: [2.4, 3], gx: 9, gy: 9, pad: 4, alpha: [0.5, 1] }, 70);
    spire(742, 896, 70, 13, '#301618'); spire(1268, 896, 52, 11, '#301618');
    smoke(r2, 6, 10, '#e8ac86', 0.26);
    K.glow(980, 880, 520, '#ff9a4a', 0.1);
    K.fog({ y: 916, h: 44, color: '#8a4030', alpha: 0.24, seed: 15, blur: 22 });

    const r3 = street(972, -30, 14, [40, 70], [12, 38], '#231214', '#1a0d10', { colors: lamp, p: 0.26, size: [3.4, 4.4], gx: 13, gy: 13, pad: 6, alpha: [0.55, 1] }, 90);
    smoke(r3, 11, 8, '#c89078', 0.2);
    K.fog({ y: 992, h: 40, color: '#4a2424', alpha: 0.3, seed: 19, blur: 20 });

    street(1076, -40, 22, [80, 140], [20, 70], '#0f080a', '#090507', { colors: lamp, p: 0.08, size: [5, 7], gx: 26, gy: 28, pad: 14, alpha: [0.5, 0.95] }, 60);

    K.particles({ n: 60, y0: 560, y1: 1000, size: [0.6, 1.6], colors: ['#ffd9a8', '#ffb070'], alpha: [0.08, 0.4], seed: 6 });
    K.finish({ tint: '#c8431f', tintA: 0.14, sides: 0.32, vignette: 0.55, grain: 0.1 });
  },
});
