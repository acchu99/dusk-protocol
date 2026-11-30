WP.register('18-abduction-hour', {
  title: 'Abduction Hour',
  mood: 'Dandadan — a sleepy suburb, sagging wires, and a saucer with its beam on the street',
  accent: '#3FE0A8',
  seed: 18,
  draw(K) {
    const { W, H } = K;
    const UX = 1176, UY = 392, GY = 930;      // saucer centre, street level under the beam
    const BEAM = '#7dffb0', ink = '#050a12';

    K.sky([[0, '#030915'], [0.26, '#07182c'], [0.46, '#0c2c42'], [0.6, '#1f3a5c'], [0.7, '#5a3a74'], [0.78, '#a8457c'], [0.84, '#d0607e'], [1, '#d0607e']], { y1: 940 });
    K.stars({ n: 620, seed: 4, y1: 620, color: '#dff5ff', max: 1.5 });

    // moon
    K.glow(596, 262, 520, '#2f8f96', 0.22);
    K.moon(596, 262, 112, { color: '#f2f6e4', shade: '#b4c8b8', glow: '#bff2e4', glowA: 0.26, seed: 6 });
    K.cloud({ x: 470, y: 326, w: 520, h: 16, color: '#143246', alpha: 0.7, seed: 3, n: 20, puff: [9, 22], blur: 6 });
    K.cloud({ x: 1480, y: 250, w: 560, h: 16, color: '#102a40', alpha: 0.6, seed: 8, n: 20, puff: [9, 22], blur: 7 });
    K.cloud({ x: 1500, y: 650, w: 760, h: 26, color: ['#c4587e', '#6a3a74'], alpha: 0.55, seed: 11, n: 26, puff: [12, 30], blur: 6 });
    K.cloud({ x: 330, y: 676, w: 600, h: 22, color: ['#b24c7c', '#5c3672'], alpha: 0.45, seed: 14, n: 22, puff: [10, 26], blur: 6 });

    // far ridge + the hill behind the town
    K.ridge({ base: 800, amp: 64, freq: 0.0026, oct: 4, seed: 9, fill: ['#4a3270', '#33285a'] });
    const hill = K.ridge({ base: 850, amp: 470, freq: 0.0016, oct: 4, gain: 0.42, seed: 22, fill: ['#14263e', '#101c30'],
      shape: (t) => 0.1 + 0.9 * Math.exp(-Math.pow((t - 0.27) / 0.19, 2)) });
    K.forest({ yf: hill, x0: 40, x1: 1120, n: 130, h: [16, 44], fill: '#0f1b2e', seed: 5 });
    {
      const r = K.rng(12);
      for (let i = 0; i < 16; i++) { const x = r.range(300, 860), y = Math.min(hill(x) + r.range(40, 190), 800); K.glow(x, y, 16, '#ffc87a', 0.4); K.circle(x, y, 1.4, K.rgba('#ffd89a', r.range(0.6, 1))); }
    }
    K.fog({ y: 800, h: 90, color: '#7a4a86', alpha: 0.26, seed: 7 });

    // houses: hip roofs, some with a narrower upper floor
    const house = (x, base, w, h, o) => {
      const c = K.ctx, r = o.r, s = o.s, top = base - h; c.save();
      const roofOf = (rx, ry, rw, rh, ov = 7) => {
        c.fillStyle = o.roof; c.beginPath(); c.moveTo(rx - ov, ry + 2); c.lineTo(rx - ov, ry - 1.5); c.lineTo(rx + rw * 0.2, ry - rh); c.lineTo(rx + rw * 0.8, ry - rh); c.lineTo(rx + rw + ov, ry - 1.5); c.lineTo(rx + rw + ov, ry + 2); c.closePath(); c.fill();
        if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = 1.3; c.beginPath(); c.moveTo(rx - ov, ry - 1.5); c.lineTo(rx + rw * 0.2, ry - rh); c.lineTo(rx + rw * 0.8, ry - rh); c.lineTo(rx + rw + ov, ry - 1.5); c.stroke(); }
      };
      const win = (wx, wy, ww, wh) => {
        if (r() < o.lit) {
          const col = r() < 0.16 ? '#9fd8ff' : r.pick(['#ffd28a', '#ffc470', '#ffe0a8']);
          K.glow(wx + ww / 2, wy + wh / 2, ww * 2.6, col, 0.3); c.fillStyle = col; c.fillRect(wx, wy, ww, wh); c.fillStyle = o.fill; c.fillRect(wx + ww / 2 - 0.6, wy, 1.2, wh);
        } else { c.fillStyle = o.glass; c.fillRect(wx, wy, ww, wh); }
      };
      const ww = s * 0.3, wh = s * 0.27;
      const wins = (bx, bw, wy, k = 1) => { const n = Math.max(1, Math.floor(bw / (ww * 2.7))); for (let i = 0; i < n; i++) if (r() < 0.82) win(bx + (bw / n) * (i + 0.5) - ww / 2, wy, ww, wh * k); };
      if (h > s * 1.5) {
        const uw = w * r.range(0.6, 0.8), ux = r() < 0.5 ? x : x + w - uw, mid = top + h * 0.5;
        c.fillStyle = o.fill; c.fillRect(x, mid, w, h * 0.5 + 40);
        roofOf(x, mid, w, s * 0.2, 6);
        c.fillStyle = o.fill; c.fillRect(ux, top, uw, h * 0.5 - s * 0.14);
        roofOf(ux, top, uw, s * 0.42);
        wins(ux, uw, top + s * 0.22); wins(x, w, mid + s * 0.24, 1.2);
      } else {
        c.fillStyle = o.fill; c.fillRect(x, top, w, h + 40);
        roofOf(x, top, w, s * 0.46); wins(x, w, top + h * 0.32, 1.2);
      }
      if (r() < 0.35) { c.fillStyle = o.roof; const ax = x + w * r.range(0.25, 0.75), ay = top - s * 0.4; c.fillRect(ax, ay - s * 0.5, 1.2, s * 0.5); c.fillRect(ax - 5, ay - s * 0.46, 11, 1); c.fillRect(ax - 3.5, ay - s * 0.36, 8, 1); }
      c.restore();
    };
    const row = (base, x0, x1, s, sd, o) => {
      const r = K.rng(sd); let x = x0;
      while (x < x1) {
        const w = s * r.range(1.6, 2.6), h = s * (r() < 0.62 ? r.range(1.8, 2.0) : r.range(0.95, 1.1));
        const d = Math.abs(x + w / 2 - UX), rim = d < 560 ? K.rgba(BEAM, o.rimA * (1 - d / 560)) : null;
        house(x, base, w, h, Object.assign({ r, s, rim }, o));
        x += w + s * r.range(0.2, 0.7);
      }
    };
    row(848, -30, W + 40, 30, 3, { fill: '#17263f', roof: '#101c31', glass: '#24395a', lit: 0.3, rimA: 0.4 });
    K.fog({ y: 862, h: 60, color: '#3a5a78', alpha: 0.24, seed: 17 });
    row(906, -50, W + 40, 42, 8, { fill: '#0f1a2c', roof: '#09111e', glass: '#1b2c46', lit: 0.3, rimA: 0.7 });

    // street
    {
      const c = K.ctx; c.save();
      c.fillStyle = K.grad(0, 906, 0, 966, [[0, '#17243a'], [1, '#0e1727']]); c.fillRect(0, 906, W, 200);
      c.fillStyle = 'rgba(160,200,220,0.14)'; c.fillRect(0, 906, W, 1.5);
      c.fillStyle = 'rgba(220,235,240,0.16)'; for (let x = 20; x < W; x += 92) c.fillRect(x, 936, 40, 2);
      c.restore();
    }

    // utility poles and their wires
    const pole = (x, base, h, k, col) => {
      const c = K.ctx, t = base - h; c.save(); c.fillStyle = col;
      c.fillRect(x - 2.4 * k, t, 4.8 * k, h + 4);
      c.fillRect(x - 27 * k, t + 14 * k, 54 * k, 2.8 * k); c.fillRect(x - 20 * k, t + 36 * k, 40 * k, 2.8 * k);
      [-25, -13, 13, 25].forEach((d) => c.fillRect(x + d * k - 1.3 * k, t + 8 * k, 2.6 * k, 6.5 * k));
      [-18, 18].forEach((d) => c.fillRect(x + d * k - 1.3 * k, t + 30 * k, 2.6 * k, 6.5 * k));
      c.fillRect(x + 4 * k, t + 52 * k, 11 * k, 19 * k); c.fillRect(x - 9 * k, t + 78 * k, 9 * k, 2.4 * k);
      c.restore();
    };
    const span = (xa, xb, base, h, k, col, r) => {
      const t = base - h;
      [-25, -13, 13, 25].forEach((d) => K.wire(xa + d * k, t + 8 * k, xb + d * k, t + 8 * k, r.range(14, 26) * k, col, 1 * k));
      [-18, 18].forEach((d) => K.wire(xa + d * k, t + 30 * k, xb + d * k, t + 30 * k, r.range(16, 26) * k, col, 1 * k));
      K.wire(xa, t + 80 * k, xb, t + 80 * k, 13 * k, col, 1.8 * k);
    };
    {
      const xs = [-190, 196, 588, 968, 1404, 1790, 2180], r = K.rng(31), col = '#060b14';
      for (let i = 0; i < xs.length - 1; i++) span(xs[i], xs[i + 1], 912, 262, 1, col, r);
      xs.forEach((x) => pole(x, 912, 262, 1, col));
      // a street lamp on one pole, and a vending machine glowing by the kerb
      const lx = 1404 - 20, ly = 912 - 262 + 108; K.rect(lx, ly - 2, 20, 2, col); K.rect(lx - 6, ly - 3, 9, 3.4, col);
      K.layer(() => { const c = K.ctx, g = c.createLinearGradient(0, ly, 0, 912); g.addColorStop(0, 'rgba(226,255,240,0.9)'); g.addColorStop(1, 'rgba(226,255,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(lx - 4, ly); c.lineTo(lx - 74, 916); c.lineTo(lx + 70, 916); c.lineTo(lx, ly); c.fill(); }, { alpha: 0.16, blend: 'screen', blur: 8 });
      K.glow(lx - 2, ly + 1, 70, '#dcfff0', 0.5); K.circle(lx - 2, ly + 1, 2.2, '#ffffff'); K.glow(lx, 916, 90, '#bfeedd', 0.14);
      const vx = 812, vy = 874, c = K.ctx;
      K.glow(vx + 10, vy + 14, 80, '#a8dcff', 0.4);
      c.save(); c.fillStyle = '#0b1320'; c.fillRect(vx - 1.5, vy - 2, 23, 36); c.fillStyle = '#d6efff'; c.fillRect(vx, vy, 20, 20); c.fillStyle = '#7fb4d8'; c.fillRect(vx, vy + 21, 20, 11);
      const rv = K.rng(5); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { c.fillStyle = rv.pick(['#ff6b8a', '#ffb347', '#4fc3c8', '#6a8dff']); c.fillRect(vx + 2 + i * 4.5, vy + 2.5 + j * 6, 2.6, 3.6); }
      c.restore(); K.glow(vx + 10, 914, 60, '#a8dcff', 0.2);
    }

    // tractor beam
    const cone = (w0, w1, a, blur) => K.layer(() => {
      const c = K.ctx, g = c.createLinearGradient(0, UY + 20, 0, GY);
      g.addColorStop(0, 'rgba(190,255,214,1)'); g.addColorStop(0.5, 'rgba(110,255,170,0.6)'); g.addColorStop(1, 'rgba(70,240,180,0.38)');
      c.fillStyle = g; c.beginPath(); c.moveTo(UX - w0, UY + 20); c.lineTo(UX + w0, UY + 20); c.lineTo(UX + w1, GY); c.lineTo(UX - w1, GY); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(UX, GY, w1, w1 * 0.13, 0, 0, K.TAU); c.fill();
    }, { alpha: a, blend: 'screen', blur });
    cone(40, 150, 0.2, 26); cone(30, 118, 0.42, 5); cone(13, 56, 0.28, 8);
    K.layer(() => { const c = K.ctx; c.fillStyle = '#c8ffdc'; c.beginPath(); c.ellipse(UX, GY, 118, 15, 0, 0, K.TAU); c.fill(); }, { alpha: 0.5, blend: 'screen', blur: 5 });
    K.glow(UX, GY, 330, '#38e0a0', 0.22); K.glow(UX, UY + 60, 260, '#38e0a0', 0.25);
    K.particles({ n: 70, x0: UX - 84, x1: UX + 84, y0: UY + 120, y1: GY - 6, size: [0.7, 2.2], colors: ['#eafff2', '#a8ffcc'], alpha: [0.3, 0.95], glow: 4, seed: 9, bias: 0.8 });
    {
      const c = K.ctx, r = K.rng(77), dk = '#07131a';
      // loose things drifting up the beam: leaves, and somebody's umbrella
      for (let i = 0; i < 16; i++) { const y = r.range(UY + 150, GY - 30), k = (y - UY) / (GY - UY), x = UX + r.range(-1, 1) * (26 + 80 * k), sz = r.range(1.6, 3.6); c.save(); c.translate(x, y); c.rotate(r.range(0, 3)); c.fillStyle = dk; c.beginPath(); c.ellipse(0, 0, sz * 1.5, sz * 0.6, 0, 0, K.TAU); c.fill(); c.restore(); }
      c.save(); c.translate(UX + 22, 716); c.rotate(0.5); c.fillStyle = dk; c.strokeStyle = dk; c.lineWidth = 1.5; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 0, 17, Math.PI, 0); c.quadraticCurveTo(12.7, -3.6, 8.5, 0); c.quadraticCurveTo(4.2, -3.6, 0, 0); c.quadraticCurveTo(-4.2, -3.6, -8.5, 0); c.quadraticCurveTo(-12.7, -3.6, -17, 0); c.fill();
      c.beginPath(); c.moveTo(0, -19); c.lineTo(0, 17); c.arc(-3, 17, 3, 0, Math.PI); c.stroke(); c.restore();
      // a small figure on the street, looking up
      const px = UX - 186, py = 932, h = 36; c.save(); c.fillStyle = ink;
      c.beginPath(); c.arc(px, py - h + 3.4, 3.4, 0, K.TAU); c.fill();
      c.beginPath(); c.moveTo(px - 4, py - h + 8); c.lineTo(px + 4, py - h + 8); c.lineTo(px + 3.6, py - 15); c.lineTo(px - 3.6, py - 15); c.closePath(); c.fill();
      c.fillRect(px - 3.4, py - 16, 2.7, 16); c.fillRect(px + 0.7, py - 16, 2.7, 16);
      c.fillStyle = K.rgba(BEAM, 0.7); c.fillRect(px + 3.2, py - h + 8, 1, 22); c.beginPath(); c.arc(px, py - h + 3.4, 3.4, -1.2, 1.2); c.lineTo(px + 2.2, py - h + 3.4); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(px - 16, py + 1, 18, 2.2, 0, 0, K.TAU); c.fill();
      c.restore();
    }

    // the saucer
    {
      const c = K.ctx; c.save(); c.translate(UX, UY); c.rotate(-0.06);
      // dome
      let g = c.createLinearGradient(0, -52, 0, 0); g.addColorStop(0, '#d9fff0'); g.addColorStop(1, '#3f9f98');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, -8, 47, 42, 0, Math.PI, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-17, -30, 12, 5, -0.6, 0, K.TAU); c.fill();
      // hull
      g = c.createLinearGradient(0, -22, 0, 26); g.addColorStop(0, '#8fa9b4'); g.addColorStop(0.45, '#42586a'); g.addColorStop(1, '#141f2e');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 126, 24, 0, 0, K.TAU); c.fill();
      c.fillStyle = 'rgba(225,255,245,0.6)'; c.beginPath(); c.ellipse(0, -3, 124, 20, 0, Math.PI * 1.08, Math.PI * 1.92); c.ellipse(0, -1.4, 124, 20, 0, Math.PI * 1.92, Math.PI * 1.08, true); c.fill();
      c.fillStyle = '#101a28'; c.beginPath(); c.ellipse(0, 11, 78, 15, 0, 0, K.TAU); c.fill();
      c.fillStyle = '#baffd6'; c.beginPath(); c.ellipse(0, 18, 38, 7.5, 0, 0, K.TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 18, 22, 4, 0, 0, K.TAU); c.fill();
      c.restore();
      // rim lights
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.1 + 0.8 * (i / 6)), lx = Math.cos(a) * 106, ly = Math.sin(a) * 15 + 3;
        const x = UX + lx * Math.cos(-0.06) - ly * Math.sin(-0.06), y = UY + lx * Math.sin(-0.06) + ly * Math.cos(-0.06), col = i % 2 ? '#ff6fb4' : '#fff2a8';
        K.glow(x, y, 20, col, 0.8); K.circle(x, y, 2.6, '#ffffff');
      }
      K.glow(UX, UY + 20, 90, '#aaffd0', 0.7);
    }

    // low mist over the street
    K.fog({ y: 896, h: 70, color: '#7fe6cc', alpha: 0.13, seed: 23, blur: 40 });
    K.fog({ y: 800, h: 60, color: '#8fd8d0', alpha: 0.07, seed: 29, blur: 44 });
    K.fog({ y: 950, h: 50, color: '#2a5a66', alpha: 0.22, seed: 27, blur: 34 });

    // foreground: garden wall and hedges, one big pole close by
    K.ridge({ base: 1000, amp: 120, freq: 0.012, oct: 3, seed: 41, fill: ink, shape: (t) => 0.1 + 0.9 * Math.pow(Math.abs(2 * t - 1), 2.2) });
    K.rect(-10, 990, W + 20, 100, ink); K.rect(-10, 990, W + 20, 1.4, 'rgba(125,255,176,0.14)');
    {
      const col = ink, px = 262, base = 1090, h = 960, k = 2.7;
      pole(px, base, h, k, col);
      const t = base - h;
      [-25, -13, 13, 25].forEach((d, i) => { K.wire(px + d * k, t + 8 * k, 2100, -30 - i * 22, 70 + i * 6, col, 1.7); K.wire(px + d * k, t + 8 * k, -300, 20 + i * 10, 30, col, 1.7); });
      [-18, 18].forEach((d, i) => { K.wire(px + d * k, t + 30 * k, 2100, 60 + i * 26, 84, col, 1.7); K.wire(px + d * k, t + 30 * k, -300, 150 + i * 10, 30, col, 1.7); });
    }

    K.finish({ tint: '#1f8f8a', tintA: 0.12, sides: 0.32, vignette: 0.5, grain: 0.09 });
  },
});
