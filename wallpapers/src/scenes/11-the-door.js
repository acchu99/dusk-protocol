WP.register('11-the-door', {
  title: 'The Door',
  mood: 'Suzume — a lone door ajar in a drowned ruin, another sky waiting behind it',
  accent: '#FFC470',
  seed: 11,
  draw(K) {
    const { W, H, s } = K;
    const HZ = 692;                                   // horizon / far waterline

    /* ---------- sky ---------- */
    K.sky([[0, '#04051a'], [0.3, '#0a1038'], [0.52, '#0f2550'], [0.64, '#1b4a66'], [1, '#1b4a66']]);

    // nebula band, rising from lower left to upper right
    const band = (t) => 470 - 310 * t - 70 * Math.sin(t * Math.PI);
    const nb = K.fbm(31, 3);
    const gauss = (r) => (r() + r() + r() - 1.5) / 1.5;
    K.layer(() => {
      const c = K.ctx, r = K.rng(21);
      for (let i = 0; i < 150; i++) {
        const t = r.range(-0.08, 1.08), d = gauss(r), dens = 0.3 + nb(t * 5);
        c.globalAlpha = K.clamp(r.range(0.25, 0.8) * dens * (1 - Math.abs(d) * 0.6));
        c.fillStyle = r.pick(['#d24f9a', '#8d4fd6', '#5a52d8', '#ff7fb8', '#6a3fb0', '#3f6fd0']);
        c.beginPath(); c.ellipse(t * W, band(t) + d * 130, r.range(70, 200), r.range(30, 84), -0.16, 0, K.TAU); c.fill();
      }
    }, { alpha: 0.5, blur: 46, blend: 'screen' });
    K.layer(() => {
      const c = K.ctx, r = K.rng(22);
      for (let i = 0; i < 70; i++) {
        const t = r.range(0, 1), d = gauss(r), dens = 0.2 + nb(t * 5 + 0.3);
        c.globalAlpha = K.clamp(r.range(0.2, 0.7) * dens);
        c.fillStyle = r.pick(['#ffc2e2', '#e0b0ff', '#ff9fcf']);
        c.beginPath(); c.ellipse(t * W, band(t) + d * 46, r.range(40, 120), r.range(12, 34), -0.16, 0, K.TAU); c.fill();
      }
    }, { alpha: 0.34, blur: 24, blend: 'screen' });

    K.layer(() => {                                    // dust lanes threading the band
      const c = K.ctx, r = K.rng(24); c.fillStyle = '#060a24';
      for (let i = 0; i < 26; i++) {
        const t = r.range(0.05, 0.95);
        c.globalAlpha = r.range(0.3, 0.8) * nb(t * 7 + 4);
        c.beginPath(); c.ellipse(t * W, band(t) + 14 + gauss(r) * 34, r.range(50, 150), r.range(6, 18), -0.16 + r.range(-0.15, 0.15), 0, K.TAU); c.fill();
      }
    }, { alpha: 0.55, blur: 14 });
    K.stars({ n: 950, seed: 2, y1: HZ, color: '#eaf2ff', max: 1.5 });
    {                                                  // star dust crowding the band
      const r = K.rng(23), c = K.ctx;
      for (let i = 0; i < 900; i++) {
        const t = r.range(0, 1), y = band(t) + gauss(r) * 110;
        if (y > HZ - 30) continue;
        c.fillStyle = K.rgba(r.pick(['#ffffff', '#ffe0f0', '#d8e4ff']), r.range(0.15, 0.85));
        c.beginPath(); c.arc(t * W, y, r.range(0.3, 1.05), 0, K.TAU); c.fill();
      }
    }
    K.glow(960, HZ, 760, '#2f8f9a', 0.22);

    /* ---------- far shore ---------- */
    K.ridge({ base: HZ + 2, amp: 64, freq: 0.0021, oct: 4, seed: 12, fill: ['#1a4660', '#143a52'], bottom: HZ + 2 });
    K.skyline({ base: HZ + 2, bottom: HZ + 2, seed: 4, w: [8, 22], h: [5, 30], gap: [40, 150], style: 'modern', fill: '#103048' });

    /* ---------- the water: mirror of the sky ---------- */
    K.reflect({ y: HZ, h: H - HZ, alpha: 0.86, squash: 0.62, ripple: 2.2, seed: 3,
      tint: [[0, 'rgba(8,26,44,0.18)'], [0.5, 'rgba(5,14,30,0.5)'], [1, 'rgba(2,5,14,0.9)']] });
    K.rect(0, HZ - 1, W, 2, 'rgba(160,225,235,0.2)');
    K.fog({ y: HZ - 4, h: 26, color: '#7fd0d8', alpha: 0.12, seed: 3, blur: 20 });

    /* ---------- helper: draw things standing in the water, with their own reflection ---------- */
    const standing = (baseY, fn, o = {}) => {
      const old = K.ctx, cv = document.createElement('canvas');
      cv.width = old.canvas.width; cv.height = old.canvas.height;
      const c2 = cv.getContext('2d'); c2.scale(s, s); K.ctx = c2;
      try { fn(); } finally { K.ctx = old; }
      const h = o.h || 300, alpha = o.alpha == null ? 0.6 : o.alpha, squash = o.squash || 0.9, ripple = o.ripple == null ? 2 : o.ripple, strip = 2;
      const ph = (o.seed || 1) * 1.7;
      old.save(); old.setTransform(1, 0, 0, 1, 0, 0);
      for (let row = 0; row < h && baseY + row < H; row += strip) {
        const t = row / h, sy = baseY - row / squash - strip; if (sy < 0) break;
        const dx = Math.sin(row * 0.83 + ph) * ripple * 0.35 * (0.3 + t) + Math.sin(row * 0.11 + ph * 2) * ripple * t;
        old.globalAlpha = alpha * Math.pow(1 - t, 1.25);
        old.drawImage(cv, 0, sy * s, cv.width, strip * s, dx * s, (baseY + row) * s, cv.width, strip * s + 1);
      }
      old.globalAlpha = 1; old.drawImage(cv, 0, 0); old.restore();
    };

    /* ---------- ruin pieces ---------- */
    const WARM = '#ffbe7a';
    const column = (x, base, w, h, lean, fill, sd, o = {}) => {
      const c = K.ctx, r = K.rng(sd); c.save(); c.translate(x, base + 4); c.rotate(lean); c.fillStyle = fill;
      c.fillRect(-w * 0.72, -w * 0.3, w * 1.44, w * 0.3 + 8);           // plinth
      c.fillRect(-w * 0.6, -w * 0.46, w * 1.2, w * 0.18);
      const tw = w * 0.43, n = 5; c.beginPath(); c.moveTo(-w / 2, 0);
      if (o.cap) {
        c.lineTo(-tw, -h); c.lineTo(tw, -h);
      } else {                                                           // snapped off at a slant
        const drop = r.range(0.3, 0.75) * w, dir = r() < 0.5, top = (t) => -h + drop * (dir ? t : 1 - t);
        c.lineTo(-tw, top(0));
        for (let i = 1; i < n; i++) c.lineTo(K.lerp(-tw, tw, i / n), top(i / n) + r.range(-0.09, 0.09) * w);
        c.lineTo(tw, top(1));
      }
      c.lineTo(w / 2, 0); c.closePath(); c.fill();
      if (o.cap) { c.fillRect(-w * 0.56, -h - w * 0.16, w * 1.12, w * 0.18); c.fillRect(-w * 0.72, -h - w * 0.4, w * 1.44, w * 0.26); }
      // drum joints + fluting
      c.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = -h * r.range(0.18, 0.3); y > -h + w * 0.4; y -= h * r.range(0.2, 0.32)) c.fillRect(-w / 2, y, w, Math.max(1, w * 0.03));
      if (o.lit) {                                                       // warm rim from the door
        const sx = o.lit > 0 ? tw - w * 0.1 : -tw;
        const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, K.rgba(WARM, 0)); g.addColorStop(0.5, K.rgba(WARM, o.litA || 0.22)); g.addColorStop(1, K.rgba(WARM, (o.litA || 0.22) * 1.3));
        c.fillStyle = g; c.fillRect(sx, -h + w * 0.3, w * 0.1, h - w * 0.3);
      }
      c.restore();
    };
    const wall = (x, base, sc, fill, flip) => {
      const c = K.ctx; c.save(); c.translate(x, base + 4); c.scale(flip ? -sc : sc, sc); c.fillStyle = fill;
      c.beginPath();
      [[-130, 4], [-130, -196], [-112, -214], [-104, -190], [-84, -236], [-52, -262], [-30, -258], [-8, -232], [14, -244], [40, -228], [58, -180], [66, -150], [92, -142], [104, -88], [126, -70], [140, -30], [146, 4]]
        .forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.moveTo(-76, -60); c.lineTo(-76, -150); c.arc(-46, -150, 30, Math.PI, 0); c.lineTo(-16, -60); c.closePath();
      c.fill('evenodd');
      c.fillRect(-84, -62, 76, 7);                                       // sill
      c.restore();
    };
    const block = (x, base, w, h, rot, fill) => { const c = K.ctx; c.save(); c.translate(x, base); c.rotate(rot); c.fillStyle = fill; c.fillRect(-w / 2, -h, w, h + 6); c.restore(); };

    // far pieces
    const farC = '#0f2c42';
    standing(708, () => {
      column(520, 708, 13, 74, 0.05, farC, 1); column(566, 708, 12, 40, -0.03, farC, 2);
      column(1338, 708, 13, 84, -0.07, farC, 3, { cap: true }); column(1392, 708, 12, 52, 0.02, farC, 4); column(1262, 708, 12, 24, 0.0, farC, 5);
      wall(1580, 708, 0.44, farC, true); wall(318, 708, 0.5, farC, false);
      column(770, 708, 9, 46, 0.03, farC, 6); column(1136, 708, 9, 34, -0.05, farC, 7);
    }, { h: 120, alpha: 0.6, seed: 1 });

    // middle pieces
    const midC = '#0a1c2e';
    standing(752, () => {
      column(648, 752, 28, 206, -0.055, midC, 11, { lit: 1, litA: 0.16 });
      column(1286, 752, 28, 164, 0.09, midC, 12, { lit: -1, litA: 0.16 });
      column(1196, 752, 26, 52, -0.02, midC, 13, { lit: -1, litA: 0.14 });
      wall(236, 756, 1.0, '#081828', false);
      wall(1668, 754, 0.84, '#081828', true);
      column(752, 752, 24, 22, 0.03, midC, 14, { lit: 1, litA: 0.12 });
    }, { h: 230, alpha: 0.62, seed: 2 });

    /* ---------- the door ---------- */
    const DX = 960, DB = 806, DS = 1.12;
    K.glow(DX + 42 * DS, DB - 130 * DS, 520, '#ff9d5a', 0.3);
    K.glow(DX + 42 * DS, DB - 130 * DS, 210, '#ffd9a8', 0.42);
    standing(DB, () => {
      const c = K.ctx;
      c.save(); c.translate(DX, DB); c.scale(DS, DS);
      // the other sky, seen through the frame
      const g = c.createLinearGradient(0, -280, 0, 0);
      g.addColorStop(0, '#2b3f93'); g.addColorStop(0.4, '#7d68c4'); g.addColorStop(0.66, '#f79a9a'); g.addColorStop(0.86, '#ffd49a'); g.addColorStop(1, '#fff0c8');
      c.fillStyle = g; c.fillRect(-58, -280, 116, 284);
      const r = K.rng(77);
      for (let i = 0; i < 46; i++) {
        const y = -278 + 170 * Math.pow(r(), 1.4);
        c.fillStyle = K.rgba('#ffffff', r.range(0.5, 1) * (1 - (y + 278) / 200)); c.beginPath(); c.arc(r.range(16, 57), y, r.range(0.5, 1.3), 0, K.TAU); c.fill();
      }
      // frame
      const frame = '#060d18';
      c.fillStyle = frame;
      c.fillRect(-73, -294, 15, 300); c.fillRect(58, -294, 15, 300); c.fillRect(-79, -306, 158, 14); c.fillRect(-83, -311, 166, 6); c.fillRect(-90, -2, 180, 12);
      // door leaf, hinged left, swung a little toward us
      c.fillStyle = '#0b1726';
      c.beginPath(); c.moveTo(-58, -280); c.lineTo(14, -289); c.lineTo(14, 9); c.lineTo(-58, 2); c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.38)';                                  // inset panels
      c.beginPath(); c.moveTo(-48, -262); c.lineTo(4, -268); c.lineTo(4, -158); c.lineTo(-48, -156); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-48, -140); c.lineTo(4, -141); c.lineTo(4, -14); c.lineTo(-48, -18); c.closePath(); c.fill();
      // lit edge of the leaf + lit inner jamb
      c.fillStyle = '#ffe6ba'; c.beginPath(); c.moveTo(14, -289); c.lineTo(18.5, -288); c.lineTo(18.5, 8.5); c.lineTo(14, 9); c.closePath(); c.fill();
      c.fillStyle = K.rgba('#ffd9a0', 0.75); c.fillRect(56, -280, 2.4, 280); c.fillRect(18, -281.5, 40, 2);
      c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(5, -138, 3, 0, K.TAU); c.fill();
      c.restore();
    }, { h: 250, alpha: 0.8, squash: 1, ripple: 1.5, seed: 5 });
    K.glow(DX + 40 * DS, DB - 6, 150, '#ffe2b0', 0.45);

    // warm light laid on the water toward us
    K.layer(() => {
      const c = K.ctx, x0 = DX + 18 * DS, x1 = DX + 58 * DS;
      const g = c.createLinearGradient(0, DB, 0, 1010); g.addColorStop(0, K.rgba('#ffcf96', 0.95)); g.addColorStop(0.5, K.rgba('#ff9d5a', 0.4)); g.addColorStop(1, K.rgba('#ff9d5a', 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, DB + 4); c.lineTo(x1, DB + 4); c.lineTo(x1 + 190, 1010); c.lineTo(x0 - 150, 1010); c.closePath(); c.fill();
    }, { alpha: 0.42, blur: 16, blend: 'screen' });
    {                                                  // glints on small ripples
      const r = K.rng(41), c = K.ctx; c.save(); c.lineCap = 'round';
      for (let i = 0; i < 90; i++) {
        const t = Math.pow(r(), 1.3), y = DB + 8 + t * 190, half = 30 + t * 190, x = DX + 44 + gauss(r) * half, l = r.range(6, 30) * (0.5 + t);
        c.strokeStyle = K.rgba(r.pick(['#ffe2b4', '#ffc07a', '#fff2d8']), r.range(0.1, 0.55) * (1 - t * 0.75)); c.lineWidth = r.range(0.8, 1.6);
        c.beginPath(); c.moveTo(x - l / 2, y); c.lineTo(x + l / 2, y); c.stroke();
      }
      for (let i = 0; i < 120; i++) {                  // cool glints elsewhere
        const y = HZ + 6 + Math.pow(r(), 1.5) * 300, x = r.range(0, W), l = r.range(8, 46);
        c.strokeStyle = K.rgba('#9fe0ea', r.range(0.03, 0.14)); c.lineWidth = 1;
        c.beginPath(); c.moveTo(x - l / 2, y); c.lineTo(x + l / 2, y); c.stroke();
      }
      c.restore();
    }

    // a small figure, ankle deep, facing the door
    standing(836, () => {
      const c = K.ctx, x = 842, y = 838, h = 60; c.fillStyle = '#04080f';
      c.beginPath(); c.arc(x, y - h + h * 0.085, h * 0.085, 0, K.TAU); c.fill();
      c.beginPath(); c.moveTo(x - h * 0.1, y - h * 0.8); c.lineTo(x + h * 0.1, y - h * 0.8); c.lineTo(x + h * 0.14, y - h * 0.4); c.lineTo(x - h * 0.14, y - h * 0.4); c.closePath(); c.fill();
      c.fillRect(x - h * 0.07, y - h * 0.42, h * 0.055, h * 0.43); c.fillRect(x + h * 0.02, y - h * 0.42, h * 0.055, h * 0.43);
      c.fillStyle = K.rgba(WARM, 0.5); c.fillRect(x + h * 0.085, y - h * 0.78, 1.4, h * 0.36);
    }, { h: 70, alpha: 0.6, squash: 1, ripple: 1.6, seed: 7 });

    /* ---------- near framing ruins ---------- */
    const nearC = '#040a14';
    standing(900, () => {
      column(118, 900, 64, 560, 0.045, nearC, 21, { lit: 1, litA: 0.1 });
      column(1806, 900, 60, 450, -0.085, nearC, 22, { lit: -1, litA: 0.1 });
      column(330, 904, 54, 120, -0.03, nearC, 23, { lit: 1, litA: 0.1 });
      column(1596, 904, 50, 64, 0.06, nearC, 24, { lit: -1, litA: 0.1 });
    }, { h: 180, alpha: 0.7, seed: 9 });

    // broken ground breaking the surface in front
    K.ridge({ base: 1092, amp: 70, freq: 0.004, oct: 4, seed: 51, fill: '#02050b', shape: (t) => 0.35 + 0.65 * Math.pow(Math.abs(2 * t - 1), 1.5) });

    // drifting motes of light
    K.particles({ n: 46, x0: 700, x1: 1260, y0: 400, y1: 800, size: [0.6, 1.7], colors: ['#ffd9a0', '#ffb870', '#fff0d0'], alpha: [0.2, 0.85], glow: 6, seed: 15 });
    K.particles({ n: 50, y0: 500, y1: 1000, size: [0.5, 1.4], colors: ['#bfeaf0'], alpha: [0.06, 0.3], seed: 16 });

    K.finish({ tint: '#1b6a7a', tintA: 0.12, sides: 0.3, vignette: 0.55, grain: 0.09 });
  },
});
