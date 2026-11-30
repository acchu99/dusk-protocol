WP.register('14-sawtooth-sun', {
  title: 'Sawtooth Sun',
  mood: 'Chainsaw Man — a saw-blade sun grinding down behind a grimy city, chains in the foreground',
  accent: '#FF6A1F',
  seed: 14,
  draw(K) {
    const { W, H } = K;
    K.sky([[0, '#0d0302'], [0.16, '#260705'], [0.34, '#641206'], [0.48, '#a82808'], [0.58, '#d2480a'], [0.66, '#ea680f'], [0.72, '#f98a1a'], [1, '#ff9a22']]);

    // ---- the sun: a circular saw blade ----
    const SX = 960, SY = 700, SR = 240, ST = 33, SN = 34;
    K.glow(SX, SY, 1000, '#ff6a10', 0.4);
    K.glow(SX, SY, 560, '#ffb030', 0.3);
    const blade = (R, T, rot) => {
      const c = K.ctx, da = K.TAU / SN, P = (a, rad) => [SX + Math.cos(a) * rad, SY + Math.sin(a) * rad];
      c.beginPath();
      for (let i = 0; i < SN; i++) {
        const a = rot + i * da;
        [[0, 0.02], [0.3, 0.2], [0.62, 0.62], [0.84, 1], [0.8, 0.5], [0.83, 0.12]].forEach(([u, v], j) => { const p = P(a + u * da, R + T * v); c[i + j ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      }
      c.closePath();
    };
    K.layer(() => { const c = K.ctx; blade(SR + 4, ST + 8, 0.05); c.fillStyle = '#ff7a10'; c.fill(); }, { blur: 14, alpha: 0.55 });    // hot halo behind the teeth
    (() => {
      const c = K.ctx; c.save(); blade(SR, ST, 0.05);
      const g = c.createRadialGradient(SX, SY - 40, 20, SX, SY, SR + ST);
      g.addColorStop(0, '#fff7cf'); g.addColorStop(0.55, '#ffe884'); g.addColorStop(0.86, '#ffcf4a'); g.addColorStop(1, '#ffad28');
      c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(255,150,30,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(SX, SY, SR - 16, 0, K.TAU); c.stroke();
      c.strokeStyle = 'rgba(255,160,40,0.22)'; c.lineWidth = 1.4; c.beginPath(); c.arc(SX, SY, SR * 0.6, 0, K.TAU); c.stroke();
      c.restore();
    })();
    K.glow(SX, SY, 300, '#ffe9a0', 0.22);

    // ---- smoke-streak clouds ----
    const streak = (x, y, w, h, color, alpha, sd, blur = 8, rot = 0) => {
      const r = K.rng(sd);
      K.layer(() => {
        const c = K.ctx; c.fillStyle = color; c.translate(x, y); c.rotate(rot);
        for (let i = 0; i < 24; i++) {
          const u = r.range(-0.5, 0.5), k = 1 - Math.pow(Math.abs(u) * 2, 1.6);
          c.globalAlpha = r.range(0.45, 1); c.beginPath();
          c.ellipse(u * w, r.range(-0.5, 0.5) * h * k, w * r.range(0.08, 0.22), Math.max(1.5, h * r.range(0.14, 0.4) * (0.3 + 0.7 * k)), 0, 0, K.TAU); c.fill();
        }
      }, { alpha, blur });
    };
    streak(520, 250, 1100, 60, '#140403', 0.85, 2, 12, -0.03);
    streak(1450, 170, 900, 50, '#160503', 0.8, 4, 12, -0.02);
    streak(1330, 372, 820, 38, '#2c0905', 0.82, 6, 8, -0.035);
    streak(560, 452, 760, 30, '#3a0c05', 0.78, 8, 8, -0.03);
    streak(1010, 548, 620, 20, '#4a1206', 0.8, 10, 5, -0.03);      // across the blade
    streak(840, 612, 380, 11, '#6a1c08', 0.7, 12, 4, -0.03);
    streak(1560, 560, 520, 24, '#5a1606', 0.7, 14, 7, -0.03);
    streak(300, 600, 520, 22, '#641a07', 0.65, 16, 7, -0.03);
    // under-lit edges on two of them
    streak(1330, 392, 760, 10, '#ff7a1a', 0.3, 7, 6, -0.035);
    streak(560, 468, 700, 8, '#ff8a22', 0.3, 9, 6, -0.03);

    // ---- far city in the furnace haze ----
    const HZ = 778;
    K.skyline({ base: HZ, seed: 3, w: [16, 44], h: [16, 80], gap: [-3, 3], style: 'modern', fill: ['#c0500e', '#e07a1a'] });
    K.fog({ y: HZ - 6, h: 44, color: '#ffb23a', alpha: 0.32, seed: 3, blur: 26 });
    K.skyline({ base: HZ + 18, seed: 9, w: [26, 70], h: [28, 128], gap: [-4, 4], style: 'modern', fill: ['#75210a', '#a43c0c'],
      profile: (t) => 0.55 + 0.6 * Math.pow(Math.abs(2 * t - 1), 1.3) });
    K.fog({ y: HZ + 22, h: 50, color: '#ff8a22', alpha: 0.26, seed: 5, blur: 30 });

    // smoke plumes drifting right
    const plume = (x, y, len, col, alpha, sd) => { const r = K.rng(sd); K.layer(() => { const c = K.ctx; c.fillStyle = col;
      for (let i = 0; i < 34; i++) { const t = i / 33, px = x + len * (t * t * 0.9 + t * 0.25) + r.range(-6, 6) * t * 4, py = y - len * 0.5 * Math.pow(t, 0.62) + r.range(-5, 5) * t * 3;
        c.globalAlpha = (1 - t) * 0.9 + 0.08; c.beginPath(); c.arc(px, py, 5 + t * len * 0.11 * r.range(0.7, 1.2), 0, K.TAU); c.fill(); } }, { alpha, blur: 7 }); };

    // ---- mid blocks ----
    const mid = K.skyline({ base: HZ + 70, seed: 21, w: [50, 120], h: [50, 150], gap: [-6, 6], style: 'modern', fill: ['#3a0e06', '#521808'],
      profile: (t) => 0.42 + 0.75 * Math.pow(Math.abs(2 * t - 1), 1.2),
      windows: { colors: ['#ff9a2a', '#ffc24a', '#ff7a1a'], p: 0.07, size: [2.6, 3.6], gx: 11, gy: 15, pad: 8, alpha: [0.5, 0.95] } });
    plume(1318, 752, 250, '#200704', 0.74, 8); K.rect(1313, 752, 10, 60, '#3a0e06'); K.rect(1311, 750, 14, 4, '#3a0e06');
    K.fog({ y: HZ + 96, h: 56, color: '#d24a10', alpha: 0.22, seed: 12, blur: 34 });

    // ---- near apartment blocks, black, with roof clutter ----
    const ink = '#090403';
    const antenna = (x, y, h) => { const c = K.ctx; c.fillRect(x - 1, y - h, 2, h); for (let i = 0; i < 4; i++) { const w = 15 - i * 2.6; c.fillRect(x - w, y - h + 5 + i * 6.5, w * 2, 1.5); } c.fillRect(x - 1, y - h + 12, 13, 1.4); };
    const tank = (x, y, w) => { const c = K.ctx, h = w * 0.86; c.fillRect(x - w / 2, y - h - 11, w, h); c.beginPath(); c.ellipse(x, y - h - 11, w / 2, w * 0.15, 0, Math.PI, 0); c.fill();
      c.fillRect(x - w / 2 - 1.5, y - h * 0.62 - 11, w + 3, 1.8);
      [-0.42, 0, 0.42].forEach((u) => c.fillRect(x + u * w - 1.3, y - 12, 2.6, 13)); c.fillRect(x - w / 2, y - 6, w, 1.6); };
    const tops = [];
    const blocks = (seedN) => {
      const r = K.rng(seedN), c = K.ctx; c.save(); let x = -60;
      while (x < W + 40) {
        const bw = r.range(120, 230), mx = x + bw / 2, side = Math.pow(K.clamp(Math.abs(mx - 960) / 900), 1.25);
        const top = 868 - side * 190 + r.range(-34, 30);
        c.fillStyle = K.grad(0, top, 0, H, [[0, '#110605'], [0.5, ink], [1, '#050202']]);
        c.fillRect(x, top, bw + 1, H - top); c.fillRect(x - 3, top - 5, bw + 7, 6);
        c.fillStyle = ink;
        // roof clutter
        const bx = x + r.range(0.08, 0.5) * bw, bwid = r.range(30, 54), bh = r.range(18, 32);
        c.fillRect(bx, top - 5 - bh, bwid, bh); c.fillRect(bx - 2, top - 7 - bh, bwid + 4, 3);
        if (r() < 0.75) tank(x + r.range(0.62, 0.86) * bw, top - 5, r.range(22, 32));
        if (r() < 0.8) antenna(bx + bwid * r.range(0.2, 0.8), top - 5 - bh, r.range(34, 66));
        if (r() < 0.45) antenna(x + r.range(0.1, 0.9) * bw, top - 5, r.range(26, 44));
        if (r() < 0.6) { const rx0 = x + 4, rx1 = x + bw - 4; c.fillRect(rx0, top - 17, rx1 - rx0, 1.3); for (let px = rx0; px <= rx1; px += 11) c.fillRect(px, top - 17, 1.2, 12); }
        // windows: a dim grid, a few lit
        const gx = 19, gy = 25, cols = Math.floor((bw - 22) / gx), ox = x + (bw - cols * gx) / 2 + 4;
        for (let wy = top + 20; wy < 960; wy += gy) for (let k = 0; k < cols; k++) {
          const lit = r() < 0.085, wx = ox + k * gx;
          c.fillStyle = lit ? K.rgba(r.pick(['#ff9a2a', '#ffc24a', '#ff6f1a', '#ffb03a']), r.range(0.6, 1)) : 'rgba(48,16,8,0.55)';
          c.fillRect(wx, wy, 8, 11); if (lit && r() < 0.3) { c.fillStyle = ink; c.fillRect(wx + 3.5, wy, 1, 11); }
        }
        tops.push({ x, w: bw, top });
        x += bw + (r() < 0.3 ? r.range(16, 38) : -1);
      }
      c.restore();
    };
    blocks(41);
    (() => { const c = K.ctx; c.save(); c.fillStyle = K.grad(0, 880, 0, H, [[0, 'rgba(5,2,2,0)'], [0.55, 'rgba(5,2,2,0.8)'], [1, 'rgba(5,2,2,0.96)']]); c.fillRect(0, 880, W, 200); c.restore(); })();
    // sunset catching the parapets nearest the blade
    tops.forEach((b) => { const k = 1 - K.clamp(Math.abs(b.x + b.w / 2 - SX) / 640); if (k > 0.05) K.line(b.x - 2, b.top - 5.4, b.x + b.w + 3, b.top - 5.4, K.rgba('#ff9a30', 0.55 * k), 1.3); });

    // ---- utility poles + tangled wires ----
    const pole = (x, y0, y1, sc) => {
      const c = K.ctx; c.save(); c.fillStyle = ink; c.fillRect(x - 3.2 * sc, y0, 6.4 * sc, y1 - y0);
      [0, 26, 60].forEach((dy, i) => { const w = (i === 2 ? 30 : 44) * sc; c.fillRect(x - w, y0 + (14 + dy) * sc, w * 2, 3.4 * sc);
        for (let k = -1; k <= 1; k += (i === 2 ? 2 : 1)) c.fillRect(x + k * (w - 4 * sc) - 1.5 * sc, y0 + (8 + dy) * sc, 3 * sc, 6 * sc); });
      c.fillRect(x + 6 * sc, y0 + 84 * sc, 15 * sc, 26 * sc); c.fillRect(x + 4.5 * sc, y0 + 82 * sc, 18 * sc, 3 * sc);       // transformer can
      c.restore();
    };
    const wireCol = 'rgba(9,4,3,0.92)';
    const P1 = [452, 628], P2 = [1458, 596], P3 = [938, 808];
    pole(P1[0], P1[1], H, 1); pole(P2[0], P2[1], H, 1.08); pole(P3[0], P3[1], H, 0.5);
    [[-40, 22], [0, 16], [40, 22], [-40, 48], [40, 48]].forEach(([dx, dy], i) => {
      K.wire(P1[0] + dx, P1[1] + dy, P3[0] + dx * 0.5, P3[1] + dy * 0.5, 34 + i * 5, wireCol, 1.5);
      K.wire(P3[0] + dx * 0.5, P3[1] + dy * 0.5, P2[0] + dx * 1.08, P2[1] + dy * 1.08, 40 + i * 5, wireCol, 1.5);
      K.wire(-40, P1[1] - 60 + dy * 1.4 + i * 4, P1[0] + dx, P1[1] + dy, 30 + i * 3, wireCol, 1.7);
      K.wire(P2[0] + dx * 1.08, P2[1] + dy * 1.08, W + 40, P2[1] - 80 + dy * 1.5 + i * 5, 32 + i * 3, wireCol, 1.8);
    });
    // stray drops and a slack tangle
    K.wire(P1[0] + 24, P1[1] + 74, 640, 742, 30, wireCol, 1.2); K.wire(P1[0] - 30, P1[1] + 74, 250, 700, 26, wireCol, 1.2);
    K.wire(P2[0] - 28, P2[1] + 78, 1290, 760, 30, wireCol, 1.2); K.wire(P2[0] + 14, P2[1] + 100, 1660, 690, 34, wireCol, 1.2);
    K.wire(P3[0], P3[1] + 34, 780, 870, 16, wireCol, 1); K.wire(P3[0], P3[1] + 34, 1120, 866, 18, wireCol, 1);
    K.wire(P1[0], P1[1] + 16, P2[0], P2[1] + 18, 92, 'rgba(9,4,3,0.8)', 1.2);
    K.birds({ n: 5, x: 720, y: 400, spread: [130, 60], size: [5, 9], color: '#120403', seed: 5 });

    // ---- chains hanging in the foreground ----
    const chain = (x, yEnd, lw, sway, sunDir) => {
      const c = K.ctx, Lw = lw * 3.8, Lh = lw * 6.2, pitch = Lh - lw * 2.05, n = Math.ceil((yEnd + 40) / pitch);
      c.save(); c.translate(x, -30); c.rotate(sway); c.lineJoin = 'round';
      const rr = (cx, cy, w, h) => { c.beginPath(); c.roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(w, h) / 2); };
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
        const cy = i * pitch + Lh / 2, front = i % 2 === 0; if ((pass === 0) === front) continue;      // edge-on links first, face-on links over them
        const k = K.clamp((cy - 60) / 420, 0.25, 1);                                                // rim light grows toward the sun
        if (front) {
          rr(0, cy, Lw - lw, Lh - lw); c.lineWidth = lw; c.strokeStyle = K.rgba('#ff7a1c', 0.95 * k); c.stroke();
          rr(-sunDir * lw * 0.24, cy - lw * 0.16, Lw - lw, Lh - lw); c.strokeStyle = '#070302'; c.stroke();
        } else {
          rr(0, cy, lw * 1.05, Lh - lw * 3.6); c.fillStyle = K.rgba('#ff7a1c', 0.95 * k); c.fill();
          rr(-sunDir * lw * 0.24, cy - lw * 0.1, lw * 1.05, Lh); c.fillStyle = '#070302'; c.fill();
        }
      }
      c.restore();
    };
    K.layer(() => { chain(262, 640, 15, 0.012, 1); chain(1668, 500, 16, -0.016, -1); }, { blur: 0.6 });
    K.layer(() => { chain(1838, 800, 19, -0.02, -1); }, { blur: 2.4 });

    // embers and ash
    K.particles({ n: 70, x0: 380, x1: 1540, y0: 300, y1: 960, size: [0.7, 2], colors: ['#ffb040', '#ff7a1a', '#ffd070'], alpha: [0.25, 0.9], glow: 4, seed: 6, bias: 0.8 });
    K.particles({ n: 90, y0: 120, y1: 900, size: [0.6, 1.6], colors: ['#120403'], alpha: [0.2, 0.6], seed: 11 });

    K.finish({ tint: '#ff3a10', tintA: 0.12, sides: 0.42, vignette: 0.66, grain: 0.13 });
  },
});
