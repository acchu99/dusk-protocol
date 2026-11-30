WP.register('15-wisteria-night', {
  title: 'Wisteria Night',
  mood: 'Demon Slayer — a moonlit mountain stair under wisteria, lanterns holding the dark back',
  accent: '#B58CFF',
  seed: 15,
  draw(K) {
    const { W, H } = K;
    const CX = 960, TOP = 476;                        // stair axis and the crest where it tops out

    /* ---------- sky + moon ---------- */
    K.sky([[0, '#080720'], [0.26, '#151240'], [0.46, '#2c2268'], [0.62, '#4c3a8c'], [1, '#2c2458']]);
    K.stars({ n: 520, seed: 2, y1: 540, color: '#ece6ff', max: 1.4 });
    K.glow(CX, 262, 640, '#8f7ae0', 0.3);
    K.moon(CX, 256, 112, { color: '#fbf7ff', shade: '#c9bfe6', glow: '#d9ccff', glowA: 0.36, glowR: 3.4, seed: 6 });
    K.cloud({ x: 790, y: 312, w: 600, h: 16, color: '#2a2260', alpha: 0.55, seed: 3, n: 26, puff: [8, 22], blur: 7 });
    K.cloud({ x: 1180, y: 204, w: 500, h: 13, color: '#30286a', alpha: 0.45, seed: 5, n: 22, puff: [7, 18], blur: 7 });

    /* ---------- far mountains ---------- */
    const bowl = (p, lo) => (t) => lo + (1 - lo) * Math.pow(Math.abs(2 * t - 1), p);
    const mound = (w, lo) => (t) => lo + (1 - lo) * Math.exp(-Math.pow((t - 0.5) / w, 2));
    K.ridge({ base: 700, amp: 300, freq: 0.0019, oct: 5, seed: 12, ridged: true, fill: ['#57469a', '#3b3078'] });
    K.fog({ y: 600, h: 110, color: '#a48fe0', alpha: 0.24, seed: 2 });
    const m1 = K.ridge({ base: 760, amp: 300, freq: 0.0026, oct: 5, seed: 22, shape: bowl(1.3, 0.35), fill: ['#3a3484', '#27236a'] });
    K.forest({ yf: m1, n: 150, h: [14, 34], fill: '#27236a', seed: 3 });
    K.fog({ y: 650, h: 100, color: '#b9a4f0', alpha: 0.3, seed: 5 });
    K.glow(CX, TOP - 20, 360, '#d6c6ff', 0.4);

    /* ---------- the forested hill the stair climbs, in tiers ---------- */
    const tier = (base, amp, w, sd, f0, f1, n, h) => {
      const yf = K.ridge({ base, amp, freq: 0.003, oct: 4, gain: 0.42, seed: sd, shape: mound(w, 0.2), fill: [f0, f1] });
      K.forest({ yf, n, h, fill: f0, seed: sd + 1 });
      return yf;
    };
    tier(820, 600, 0.3, 31, '#1f2258', '#151a44', 150, [22, 52]);
    K.fog({ y: 600, h: 70, color: '#9f8ee0', alpha: 0.2, seed: 7 });
    tier(960, 590, 0.36, 36, '#13203f', '#0c172c', 120, [34, 78]);
    K.fog({ y: 730, h: 80, color: '#9a8ad8', alpha: 0.22, seed: 9 });
    tier(1130, 600, 0.44, 41, '#0a1a28', '#06111a', 90, [50, 118]);

    /* ---------- the stair ---------- */
    const hw = (y) => 9 + (y - TOP) * 0.21;
    {
      const c = K.ctx;
      c.fillStyle = K.grad(0, TOP, 0, H, [[0, '#a79ad8'], [0.14, '#6a61a6'], [0.5, '#322f5c'], [1, '#0f0f22']]);
      c.beginPath(); c.moveTo(CX - hw(TOP), TOP); c.lineTo(CX + hw(TOP), TOP); c.lineTo(CX + hw(H), H); c.lineTo(CX - hw(H), H); c.closePath(); c.fill();
      const N = 44;
      for (let i = 1; i < N; i++) {
        const t = i / N, y = TOP + (H - TOP) * Math.pow(t, 1.7), h2 = 0.8 + 2.6 * t;
        c.fillStyle = `rgba(6,6,20,${0.22 + 0.3 * t})`; c.fillRect(CX - hw(y), y, hw(y) * 2, h2);
        c.fillStyle = `rgba(222,210,255,${0.13 * (1 - t)})`; c.fillRect(CX - hw(y), y + h2, hw(y) * 2, 1);
      }
      c.fillStyle = 'rgba(8,10,24,0.6)';               // stone kerbs
      [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(CX + d * hw(TOP), TOP); c.lineTo(CX + d * (hw(TOP) + 2), TOP); c.lineTo(CX + d * (hw(H) + 22), H); c.lineTo(CX + d * hw(H), H); c.closePath(); c.fill(); });
    }

    /* ---------- torii + lanterns, far to near ---------- */
    const WARM = '#ffb060';
    const torii = (y, depth) => {                     // depth 0 = nearest, 1 = farthest
      const c = K.ctx, u = hw(y) * 1.2 / 50, col = K.mix('#3a121c', '#6e5290', depth * 0.85), hi = K.mix('#b84a3c', '#b9a4e6', depth);
      c.save(); c.translate(CX, y); c.scale(u, u);
      const post = (d) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(d * 50 - 5, 2); c.lineTo(d * 47.5 - 4, -100); c.lineTo(d * 47.5 + 4, -100); c.lineTo(d * 50 + 5, 2); c.closePath(); c.fill();
        c.fillStyle = K.mix('#0a0a16', '#4a3f74', depth * 0.8); c.fillRect(d * 50 - 6.5, -7, 13, 9);
        const g = c.createLinearGradient(0, -84, 0, 0); g.addColorStop(0, K.rgba(WARM, 0)); g.addColorStop(0.62, K.rgba(WARM, 0.42 * (1 - depth * 0.5))); g.addColorStop(1, K.rgba(WARM, 0.1));
        c.fillStyle = g; c.fillRect(d * 50 + (d > 0 ? 1.4 : -5), -84, 3.6, 80);    // lantern light on the outer face
      };
      post(-1); post(1);
      c.fillStyle = col; c.fillRect(-60, -80, 120, 6.5); c.fillRect(-3, -93, 6, 14);          // tie beam + strut
      c.fillRect(-58, -95, 116, 5);
      c.beginPath(); c.moveTo(-74, -108); c.quadraticCurveTo(0, -99, 74, -108); c.lineTo(70, -97.5); c.quadraticCurveTo(0, -92, -70, -97.5); c.closePath(); c.fill();
      c.fillStyle = K.rgba(hi, 0.6); c.beginPath(); c.moveTo(-74, -108); c.quadraticCurveTo(0, -99, 74, -108); c.lineTo(73.6, -106); c.quadraticCurveTo(0, -97, -73.6, -106); c.closePath(); c.fill();   // moonlit top edge
      c.restore();
    };
    const lantern = (x, y, h, depth) => {
      const c = K.ctx, u = h / 100, col = K.mix('#0a0c18', '#4a4478', depth * 0.8);
      K.glow(x, y - 66 * u, h * 1.8, '#ff9a4a', 0.3 * (1 - depth * 0.3));
      c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = col;
      c.fillRect(-15, -7, 30, 9); c.fillRect(-10, -12, 20, 5);
      c.beginPath(); c.moveTo(-6.5, -12); c.lineTo(-5, -50); c.lineTo(5, -50); c.lineTo(6.5, -12); c.closePath(); c.fill();
      c.fillRect(-14, -55, 28, 5.5); c.fillRect(-10.5, -78, 21, 23);
      c.beginPath(); c.moveTo(-24, -76); c.quadraticCurveTo(-13, -82, -4, -93); c.lineTo(4, -93); c.quadraticCurveTo(13, -82, 24, -76); c.lineTo(22, -78.5); c.closePath(); c.fill();
      c.fillRect(-24, -79, 48, 3.2); c.beginPath(); c.arc(0, -96, 3.6, 0, K.TAU); c.fill();
      c.fillStyle = '#ffd28a'; c.fillRect(-6.5, -74, 13, 15.5);
      c.fillStyle = '#fff3d0'; c.fillRect(-3.4, -71, 6.8, 10);
      c.fillStyle = col; c.fillRect(-0.7, -74, 1.4, 15.5);
      c.restore();
      K.glow(x, y - 66 * u, h * 0.5, '#ffd9a0', 0.7 * (1 - depth * 0.35));
    };
    const NG = 8, rows = [], lrows = [];
    for (let i = 0; i < NG; i++) rows.push(TOP + 20 + (H - 112 - TOP - 20) * Math.pow(i / (NG - 1), 1.6));
    for (let i = 0; i < NG - 1; i++) lrows.push(K.lerp(rows[i], rows[i + 1], 0.52));
    for (let i = 0; i < NG; i++) {
      const depth = 1 - i / (NG - 1);
      torii(rows[i], depth);
      if (i < lrows.length) {
        const y = lrows[i], d2 = 1 - (i + 0.5) / (NG - 1), off = hw(y) * 1.95 + 8, h = hw(y) * 1.05 + 8;
        lantern(CX - off, y + 2, h, d2); lantern(CX + off, y + 2, h, d2);
      }
    }
    K.layer(() => {                                    // warm light pooled on the steps
      const c = K.ctx;
      lrows.forEach((y) => { c.fillStyle = K.rgba('#ff9a4a', 0.55); c.beginPath(); c.ellipse(CX, y + 6, hw(y) * 1.5, hw(y) * 0.22 + 3, 0, 0, K.TAU); c.fill(); });
    }, { alpha: 0.26, blur: 12, blend: 'screen' });
    K.fog({ y: TOP + 16, h: 40, color: '#d6c6ff', alpha: 0.3, seed: 12, x0: 700, x1: 1220, n: 9, blur: 24 });
    K.fog({ y: 870, h: 90, color: '#8576c8', alpha: 0.17, seed: 14 });
    K.fog({ y: 560, h: 50, color: '#cdbcff', alpha: 0.16, seed: 16, n: 12 });

    // dark shoulders of the path + deep foreground
    const sh = K.ridge({ base: 1120, amp: 400, freq: 0.004, oct: 4, seed: 58, shape: bowl(1.25, 0.0), fill: ['#06101a', '#03080d'] });
    K.forest({ yf: sh, n: 16, x0: -40, x1: 420, h: [150, 330], fill: '#040b10', seed: 61, sink: 20 });
    K.forest({ yf: sh, n: 16, x0: 1500, x1: W + 40, h: [150, 330], fill: '#040b10', seed: 63, sink: 20 });
    K.rect(0, 930, W, 150, K.grad(0, 930, 0, 1080, [[0, 'rgba(4,5,12,0)'], [1, 'rgba(4,5,12,0.75)']]));

    /* ---------- wisteria, hanging in from the top ---------- */
    const side = (x) => Math.min(1, Math.abs(x - CX) / CX);          // 0 centre .. 1 edges
    const cn = K.fbm(71, 3);
    const canopy = (x) => 16 + 190 * Math.pow(side(x), 1.7) * (0.65 + 0.7 * cn(x * 0.006));
    const raceme = (x, y0, len, w, r, pal, a) => {
      const c = K.ctx, sway = r.range(-0.04, 0.1) * len, bend = r.range(-0.25, 0.25) * w;
      const ax = (t) => x + sway * t * t + bend * Math.sin(t * Math.PI);
      const n = Math.max(6, Math.floor(len / (w * 0.17)));
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
        const t = i / (n - 1), y = y0 + t * len * (pass ? 1 : 0.94), ww = w * 0.52 * Math.pow(1 - t * 0.96, 0.6) * (0.55 + 0.45 * Math.min(1, t * 7)), k = 1 + Math.floor(ww / (w * 0.17));
        for (let j = 0; j < k; j++) {
          const rad = w * K.lerp(0.23, 0.085, Math.pow(t, 0.8)) * r.range(0.8, 1.2) * (pass ? 1 : 1.25);
          const col = pass === 0 ? pal[2] : ((r() < 0.07 && t < 0.7) ? pal[3] : (r() < t * 0.85 + 0.05 ? pal[2] : (r() < 0.5 ? pal[0] : pal[1])));
          c.fillStyle = K.rgba(col, a * (pass ? 1 : 0.85)); c.beginPath(); c.ellipse(ax(t) + r.range(-ww, ww), y + r.range(-2.5, 2.5), rad, rad * 0.8, r.range(0, 3.1), 0, K.TAU); c.fill();
        }
      }
    };
    const hang = (n, sd, pal, lenK, wK, drop) => {
      const r = K.rng(sd), c = K.ctx, list = [];
      for (let i = 0; i < n; i++) {
        const x = r.range(-30, W + 30), sdv = side(x);
        if (r() > 0.2 + sdv * 1.1) continue;
        list.push([x, canopy(x) * r.range(0.25, 1) * drop, K.lerp(44, 250, Math.pow(sdv, 1.15)) * r.range(0.55, 1.1) * lenK, K.lerp(13, 30, sdv) * r.range(0.8, 1.15) * wK]);
      }
      list.sort((p, q) => p[1] - q[1]).forEach(([x, y0, len, w]) => {
        raceme(x, y0, len, w, r, pal, 1);
      });
    };
    K.layer(() => hang(150, 81, ['#6f58c0', '#5c46ac', '#42308c', '#8a74d4'], 0.9, 0.85, 1.25), { alpha: 0.62, blur: 2.2 });
    {                                                  // leafy canopy + vines along the top edge
      const c = K.ctx, r = K.rng(83); c.fillStyle = '#070a16';
      for (let i = 0; i < 520; i++) {
        const x = r.range(-30, W + 30), y = canopy(x) * Math.pow(r(), 1.2) - 12;
        c.beginPath(); c.ellipse(x, y, r.range(12, 30), r.range(5, 12), r.range(-0.8, 0.8), 0, K.TAU); c.fill();
      }
      c.strokeStyle = '#070a16'; c.lineCap = 'round';
      [[-20, 150, 560, 22, 6], [1940, 170, 1340, 26, 6], [-20, 70, 800, 4, 3.5], [1940, 60, 1120, 6, 3.5]].forEach(([x0, y0, x1, y1, lw]) => {
        c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 30, x1, y1); c.stroke();
      });
    }
    hang(170, 87, ['#bd9cf2', '#a380e6', '#6f4cc4', '#dcc8ff'], 1, 1, 1);
    K.glow(150, 230, 460, '#8a63e0', 0.13); K.glow(1770, 230, 460, '#8a63e0', 0.13);

    /* ---------- drifting petals ---------- */
    K.particles({ n: 110, y0: 140, y1: 1000, size: [1.1, 2.6], colors: ['#d9c2ff', '#b99af2', '#f0e4ff'], alpha: [0.2, 0.8], shape: 'petal', seed: 21 });
    K.layer(() => K.particles({ n: 12, y0: 240, y1: 1000, size: [3.5, 6.5], colors: ['#c9aef8', '#a88ae6'], alpha: [0.3, 0.6], shape: 'petal', seed: 23 }), { blur: 3 });
    K.particles({ n: 36, x0: 700, x1: 1220, y0: 560, y1: 980, size: [0.6, 1.4], colors: ['#ffc98a'], alpha: [0.2, 0.7], glow: 5, seed: 25 });

    K.finish({ tint: '#7a52d8', tintA: 0.14, sides: 0.3, vignette: 0.55, grain: 0.09 });
  },
});
