WP.register('20-last-page', {
  title: 'Last Page',
  mood: 'Death Note — one cold shaft from a lancet window, a red apple on a blank page, black feathers falling',
  accent: '#E5354A',
  seed: 20,
  draw(K) {
    const { W, H, TAU } = K;
    const s = K.s, FLOOR = 640;

    /* ---- local helpers ---- */
    const offscreen = (fn) => {      // paint fn() on a spare canvas and hand it back (for masks)
      const old = K.ctx, cv = document.createElement('canvas'); cv.width = old.canvas.width; cv.height = old.canvas.height;
      const c2 = cv.getContext('2d'); c2.scale(s, s); K.ctx = c2; try { fn(); } finally { K.ctx = old; } return cv;
    };
    const stamp = (cv, o = {}) => { const c = K.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = o.alpha == null ? 1 : o.alpha; if (o.blend) c.globalCompositeOperation = o.blend; if (o.blur) c.filter = `blur(${o.blur * s}px)`; c.drawImage(cv, 0, 0); c.restore(); };
    const G = 1.2, PX = 960, PY = 800;                          // the still life and its light are staged 1.2x about this pivot
    const Z = () => { const c = K.ctx; c.translate(PX, PY); c.scale(G, G); c.translate(-PX, -PY); };
    const pathOf = (pts) => { const c = K.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

    /* ---- the window, as it lands on the floor ----
       window space: h = 0 (sill) .. 1 (apex) along its height, t = -1 .. 1 across its width.
       The light rakes in from high on the left, so the window lies stretched along the floor, apex to the right. */
    const X0 = 520, LEN = 940, YC = 806, HD = 80, HS = 0.72, RISE = (1 - HS) / Math.sqrt(3);
    const M = (h, t) => [X0 + h * LEN - t * 34, YC + HD * (t + 0.1 * t * t) + h * 22 - 11];
    // one lancet light: centre tc, half-width hw (in t), from sill up to its pointed head
    const lancet = (tc, hw, h0 = 0) => {
      const pts = [M(h0, tc - hw), M(HS, tc - hw)];
      for (let i = 1; i <= 14; i++) { const a = (i / 14) * (Math.PI / 3); pts.push(M(HS + RISE * hw * 2 * Math.sin(a), tc + hw - 2 * hw * Math.cos(a))); }
      for (let i = 13; i >= 0; i--) { const a = (i / 14) * (Math.PI / 3); pts.push(M(HS + RISE * hw * 2 * Math.sin(a), tc - hw + 2 * hw * Math.cos(a))); }
      pts.push(M(h0, tc + hw)); return pts;
    };
    const oculus = () => { const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; pts.push(M(0.905 + RISE * 0.27 * Math.sin(a), 0.27 * Math.cos(a))); } return pts; };
    const BARS = [0.16, 0.40, 0.64];
    const windowLight = offscreen(() => {
      const c = K.ctx; Z();
      K.blur(2.2, () => {
        c.fillStyle = '#fff';
        pathOf(lancet(-0.53, 0.47)); c.fill(); pathOf(lancet(0.53, 0.47)); c.fill(); pathOf(oculus()); c.fill();
        c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineWidth = 4.6;
        BARS.forEach((h) => { const a = M(h, -1.1), b = M(h, 1.1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
      });
    });

    /* ---- the dark room ---- */
    K.sky([[0, '#030304'], [0.5, '#060608'], [0.6, '#0a0a0d'], [1, '#050506']]);
    K.glow(700, 560, 760, '#3d4c66', 0.16);
    // back wall: faint coursed stone and two shallow pilasters
    for (let y = 96; y < FLOOR - 30; y += 84) K.rect(0, y, W, 1.5, 'rgba(150,165,190,0.028)');
    for (let row = 0, y = 96; y < FLOOR - 30; y += 84, row++) for (let x = (row % 2) * 130 - 40; x < W; x += 260) K.rect(x, y, 1.5, 84, 'rgba(150,165,190,0.022)');
    [[430, 1], [1470, -1]].forEach(([x, d]) => {
      K.rect(x - 34, 0, 68, FLOOR, K.grad(x - 34, 0, x + 34, 0, d > 0 ? [[0, 'rgba(160,175,200,0.06)'], [0.25, 'rgba(160,175,200,0.02)'], [1, 'rgba(0,0,0,0.35)']] : [[0, 'rgba(160,175,200,0.045)'], [0.3, 'rgba(160,175,200,0.012)'], [1, 'rgba(0,0,0,0.35)']]));
      K.rect(x - 42, FLOOR - 44, 84, 44, 'rgba(14,15,19,0.9)'); K.rect(x - 42, FLOOR - 44, 84, 1.5, 'rgba(160,175,200,0.07)');
    });
    K.rect(0, FLOOR - 16, W, 16, 'rgba(0,0,0,0.5)'); K.rect(0, FLOOR - 16, W, 1.2, 'rgba(160,175,200,0.05)');

    // floor: big flagstones in perspective
    K.rect(0, FLOOR, W, H - FLOOR, K.grad(0, FLOOR, 0, H, [[0, '#0b0b0e'], [0.5, '#09090b'], [1, '#040405']]));
    K.rect(0, FLOOR, W, 1.5, 'rgba(0,0,0,0.9)');
    const joints = (dark, light) => {
      const VX = 940, VY = 250;
      [656, 692, 744, 810, 888, 978].forEach((y) => { K.rect(0, y, W, 2, dark); if (light) K.rect(0, y + 2, W, 1, light); });
      for (let bx = -1130; bx < 3200; bx += 230) {
        const xt = VX + (bx - VX) * (FLOOR - VY) / (H - VY);
        K.line(xt, FLOOR, bx, H, dark, 2); if (light) K.line(xt + 2, FLOOR, bx + 2.6, H, light, 1);
      }
    };
    joints('rgba(0,0,0,0.5)', 'rgba(150,165,190,0.03)');

    /* ---- light on the floor ---- */
    K.layer(() => {
      K.rect(0, 0, W, H, K.grad(X0, 0, X0 + LEN, 0, [[0, '#b9c6d8'], [0.45, '#dde4ec'], [1, '#aab8cc']]));
      const c = K.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(windowLight, 0, 0); c.restore();
    }, { alpha: 0.36 });
    stamp(windowLight, { alpha: 0.10, blur: 26, blend: 'screen' });   // bounce haze around the patch
    // joints again so the stones read inside the lit patch
    K.layer(() => {
      joints('#000', null);
      const c = K.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(windowLight, 0, 0); c.restore();
    }, { alpha: 0.55 });

    /* ---- the shaft in the air ---- */
    const DX = -0.62, DY = -0.78, FAR = 1700;
    K.layer(() => {
      Z(); const c = K.ctx, cols = [[0, 0.16, 0.75], [0.16, 0.40, 1], [0.40, 0.64, 0.82], [0.64, 0.86, 0.6]];
      cols.forEach(([h0, h1, a], i) => {
        const p = M(h0 + 0.012, 1), q = i === 3 ? M(0.84, -0.5) : M(h1 - 0.012, -1);
        const g = c.createLinearGradient(p[0], p[1], p[0] + DX * 1150, p[1] + DY * 1150);
        g.addColorStop(0, K.rgba('#c9d5e6', 0.5 * a)); g.addColorStop(0.3, K.rgba('#c9d5e6', 0.95 * a)); g.addColorStop(0.7, K.rgba('#c9d5e6', 0.5 * a)); g.addColorStop(1, K.rgba('#c9d5e6', 0.12 * a));
        c.fillStyle = g; pathOf([p, q, [q[0] + DX * FAR, q[1] + DY * FAR], [p[0] + DX * FAR, p[1] + DY * FAR]]); c.fill();
      });
      // finer streaks inside the shaft
      const r = K.rng(4);
      for (let i = 0; i < 16; i++) {
        const h = r.range(0.02, 0.8), p = M(h, r.range(-1, 1)), w = r.range(4, 22);
        c.fillStyle = K.rgba('#e6eefa', r.range(0.12, 0.4)); pathOf([p, [p[0] + w, p[1]], [p[0] + w + DX * FAR, p[1] + DY * FAR], [p[0] + DX * FAR, p[1] + DY * FAR]]); c.fill();
      }
    }, { alpha: 0.115, blend: 'screen', blur: 9 });

    /* ---- the notebook ---- */
    K.ctx.save(); Z();
    const SX = 940, YF = 746, YN = 862;                        // spine x, far edge y, near edge y
    const pagePath = (side) => {                                // side: -1 left, +1 right
      const c = K.ctx; c.beginPath();
      c.moveTo(SX + side * 218, YF); c.bezierCurveTo(SX + side * 140, YF, SX + side * 40, YF - 5, SX, YF + 3);
      c.lineTo(SX, YN + 4); c.bezierCurveTo(SX + side * 50, YN - 12, SX + side * 150, YN, SX + side * 254, YN); c.closePath();
    };
    // shadow thrown to the right and toward us
    K.blur(9, () => { pathOf([[SX - 240, YN + 10], [SX + 262, YN + 8], [SX + 300, YN + 16], [SX + 262, YF + 6], [SX + 226, YF - 2], [SX + 290, YN + 22], [SX - 236, YN + 22]]); K.ctx.fillStyle = 'rgba(0,0,0,0.7)'; K.ctx.fill(); });
    // cover
    pathOf([[SX - 227, YF - 6], [SX + 227, YF - 6], [SX + 265, YN + 9], [SX - 265, YN + 9]]); K.ctx.fillStyle = '#060607'; K.ctx.fill();
    K.line(SX - 227, YF - 6, SX + 227, YF - 6, 'rgba(190,205,225,0.22)', 1.2);
    K.line(SX - 227, YF - 6, SX - 265, YN + 9, 'rgba(190,205,225,0.3)', 1.4);
    // page block: the stack of page edges seen along the near side and the lit left side
    (() => {
      const c = K.ctx; c.save();
      [-1, 1].forEach((side) => {
        c.beginPath(); c.moveTo(SX, YN + 4); c.bezierCurveTo(SX + side * 50, YN - 12, SX + side * 150, YN, SX + side * 254, YN);
        c.lineTo(SX + side * 256, YN + 6); c.bezierCurveTo(SX + side * 150, YN + 6, SX + side * 50, YN - 5, SX, YN + 9); c.closePath();
        c.fillStyle = side < 0 ? '#7f7a70' : '#57534c'; c.fill();
      });
      for (let k = 1; k <= 2; k++) { c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 0.8; [-1, 1].forEach((side) => { c.beginPath(); c.moveTo(SX, YN + 4 + k * 2); c.bezierCurveTo(SX + side * 50, YN - 12 + k * 2, SX + side * 150, YN + k * 2, SX + side * 255, YN + k * 2); c.stroke(); }); }
      pathOf([[SX - 218, YF], [SX - 254, YN], [SX - 260, YN + 5], [SX - 223, YF + 1]]); c.fillStyle = '#cfc9bb'; c.fill();
      c.restore();
    })();
    // pages in shadow (what you see under the mullion bars), then the lit pages cut by the window shape
    [-1, 1].forEach((side) => { pagePath(side); K.ctx.fillStyle = side < 0 ? '#3b3a38' : '#32312f'; K.ctx.fill(); });
    K.layer(() => {
      const c = K.ctx;
      Z(); pagePath(-1); c.fillStyle = K.grad(SX - 254, 0, SX, 0, [[0, '#f2ecdf'], [0.7, '#e6dfd0'], [0.93, '#c3bcae'], [1, '#8a857a']]); c.fill();
      pagePath(1); c.fillStyle = K.grad(SX, 0, SX + 254, 0, [[0, '#55514a'], [0.035, '#a39d90'], [0.1, '#e9e3d5'], [0.5, '#e0d9ca'], [1, '#cfc8b9']]); c.fill();
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(windowLight, 0, 0); c.restore();
    });
    // gutter line, far-edge falloff, faint paper tooth
    K.line(SX, YF + 3, SX, YN + 4, 'rgba(0,0,0,0.55)', 1.4);
    [-1, 1].forEach((side) => { K.ctx.save(); pagePath(side); K.ctx.clip(); K.rect(SX - 260, YF - 8, 520, 40, K.grad(0, YF - 8, 0, YF + 32, [[0, 'rgba(8,10,16,0.35)'], [1, 'rgba(8,10,16,0)']])); K.ctx.restore(); });

    // ribbon bookmark: down the gutter, over the near edge, out onto the stone
    (() => {
      const c = K.ctx; c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
      const draw = (lw, style) => {
        c.strokeStyle = style; c.lineWidth = lw; c.beginPath(); c.moveTo(SX + 4, YN + 2);
        c.bezierCurveTo(SX + 5, YN + 12, SX + 3, YN + 14, SX + 8, YN + 20); c.bezierCurveTo(SX + 20, YN + 40, SX + 66, YN + 34, SX + 60, YN + 64); c.stroke();
      };
      K.rect(SX + 1.2, YF + 3, 4.2, YN - YF, K.grad(0, YF, 0, YN, [[0, '#5e0b15'], [0.5, '#a31526'], [1, '#c41a2e']]));
      K.blur(3, () => draw(11, 'rgba(0,0,0,0.5)'));
      draw(8.5, K.grad(0, YF, 0, YN + 66, [[0, '#7e0f1c'], [0.3, '#d21f33'], [0.62, '#c41a2e'], [0.8, '#8a0f1d'], [1, '#3a060d']]));
      draw(1.2, 'rgba(255,170,170,0.22)');
      // swallowtail end
      c.fillStyle = '#060607'; c.beginPath(); c.moveTo(SX + 53, YN + 68); c.lineTo(SX + 60, YN + 58); c.lineTo(SX + 67, YN + 66); c.closePath(); c.fill();
      c.restore();
    })();

    /* ---- cast shadows of the apple and the pen ---- */
    const AX = 846, AY = 747, AR = 64;
    K.layer(() => {
      Z(); const c = K.ctx; c.fillStyle = '#000';
      c.save(); c.translate(AX + 6, AY + AR * 0.93); c.rotate(0.035); c.beginPath(); c.ellipse(96, 2, 122, 21, 0, 0, TAU); c.fill(); c.restore();
      c.beginPath(); c.ellipse(AX + 4, AY + AR * 0.95, AR * 0.86, 10, 0, 0, TAU); c.fill();
    }, { alpha: 0.78, blur: 5 });

    /* ---- the pen ---- */
    const pen = (x, y, len, rot) => {
      const c = K.ctx;
      K.layer(() => { Z(); const c2 = K.ctx; c2.save(); c2.translate(x + 13, y + 7); c2.rotate(rot); c2.fillStyle = '#000'; c2.beginPath(); c2.roundRect(0, -5, len, 10, 5); c2.fill(); c2.restore(); }, { alpha: 0.6, blur: 3 });
      c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = K.grad(0, -4, 0, 4, [[0, '#e8edf2'], [0.5, '#8f98a3'], [1, '#30343a']]); c.beginPath(); c.moveTo(0, 0.4); c.lineTo(20, -3.4); c.lineTo(20, 3.6); c.closePath(); c.fill();
      c.fillStyle = K.grad(0, -6, 0, 6, [[0, '#3a3e46'], [0.3, '#15161a'], [1, '#020203']]); c.beginPath(); c.moveTo(20, -3.6); c.lineTo(46, -5.4); c.lineTo(46, 5.6); c.lineTo(20, 3.8); c.closePath(); c.fill();
      c.beginPath(); c.roundRect(46, -5.8, len - 46, 11.6, [1, 5.8, 5.8, 1]); c.fillStyle = K.grad(0, -6, 0, 6, [[0, '#454a54'], [0.22, '#17181c'], [0.7, '#050506'], [1, '#000']]); c.fill();
      c.fillStyle = 'rgba(225,233,245,0.7)'; c.fillRect(50, -4.1, len - 60, 1.1);
      c.fillStyle = K.grad(0, -6, 0, 6, [[0, '#f1f4f8'], [0.5, '#9aa3ae'], [1, '#3a3e45']]); c.fillRect(len * 0.56, -6, 4.5, 12); c.fillRect(len * 0.56 + 4, -7.6, len * 0.3, 1.9);
      c.restore();
    };
    pen(1012, 850, 178, -0.42);

    /* ---- the apple ---- */
    const apple = (cx, cy, r) => {
      const c = K.ctx;
      const path = () => {
        c.beginPath(); c.moveTo(cx, cy - 0.76 * r);
        c.bezierCurveTo(cx + 0.34 * r, cy - 1.06 * r, cx + 1.06 * r, cy - 0.86 * r, cx + 1.03 * r, cy - 0.12 * r);
        c.bezierCurveTo(cx + 1.0 * r, cy + 0.56 * r, cx + 0.6 * r, cy + 0.99 * r, cx + 0.24 * r, cy + 0.95 * r);
        c.quadraticCurveTo(cx, cy + 0.88 * r, cx - 0.24 * r, cy + 0.95 * r);
        c.bezierCurveTo(cx - 0.6 * r, cy + 0.99 * r, cx - 1.0 * r, cy + 0.56 * r, cx - 1.03 * r, cy - 0.12 * r);
        c.bezierCurveTo(cx - 1.06 * r, cy - 0.86 * r, cx - 0.34 * r, cy - 1.06 * r, cx, cy - 0.76 * r); c.closePath();
      };
      c.save(); path(); c.clip();
      let g = c.createRadialGradient(cx - 0.44 * r, cy - 0.5 * r, r * 0.04, cx - 0.12 * r, cy - 0.05 * r, r * 1.5);
      g.addColorStop(0, '#ff6f60'); g.addColorStop(0.12, '#ee2d3e'); g.addColorStop(0.4, '#b51327'); g.addColorStop(0.7, '#640b18'); g.addColorStop(1, '#25040b');
      c.fillStyle = g; c.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
      // core shadow sweeping round the lower right
      c.fillStyle = K.grad(cx - r * 0.5, cy - r * 0.6, cx + r * 0.9, cy + r * 0.8, [[0, 'rgba(10,0,3,0)'], [0.5, 'rgba(10,0,3,0)'], [1, 'rgba(10,0,3,0.72)']]); c.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
      // warm bounce from the paper underneath
      g = c.createRadialGradient(cx - 0.1 * r, cy + 1.2 * r, 0, cx - 0.1 * r, cy + 1.2 * r, r * 0.85); g.addColorStop(0, 'rgba(255,190,170,0.24)'); g.addColorStop(1, 'rgba(255,196,176,0)');
      c.fillStyle = g; c.fillRect(cx - r * 1.2, cy, r * 2.4, r * 1.2);
      // stem dimple
      K.blur(4, () => { c.fillStyle = 'rgba(40,3,9,0.8)'; c.beginPath(); c.ellipse(cx + 1, cy - 0.79 * r, r * 0.3, r * 0.1, 0, 0, TAU); c.fill(); });
      K.blur(2.5, () => { c.strokeStyle = 'rgba(255,150,140,0.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx - 2, cy - 0.74 * r, r * 0.3, r * 0.1, 0, Math.PI * 0.05, Math.PI * 0.8); c.stroke(); });
      // broad sheen, then the window itself mirrored small in the skin: two tall lights and a mullion
      K.blur(7, () => { c.fillStyle = 'rgba(255,225,220,0.32)'; c.beginPath(); c.ellipse(cx - 0.45 * r, cy - 0.42 * r, r * 0.2, r * 0.4, 0.42, 0, TAU); c.fill(); });
      K.blur(0.9, () => {
        c.fillStyle = 'rgba(248,246,240,0.92)';
        [[-0.555, 0.1], [-0.435, 0.04]].forEach(([ox, oy]) => {
          c.beginPath(); c.moveTo(cx + (ox - 0.045) * r, cy + (-0.2 + oy) * r);
          c.quadraticCurveTo(cx + (ox - 0.035) * r, cy + (-0.5 + oy) * r, cx + (ox + 0.07) * r, cy + (-0.68 + oy) * r);
          c.quadraticCurveTo(cx + (ox + 0.075) * r, cy + (-0.42 + oy) * r, cx + (ox + 0.04) * r, cy + (-0.2 + oy) * r); c.closePath(); c.fill();
        });
      });
      // cold rim on the lit edge
      K.blur(1.6, () => { c.strokeStyle = K.grad(cx - r, 0, cx - r * 0.3, 0, [[0, 'rgba(215,226,242,0.75)'], [1, 'rgba(215,226,242,0)']]); c.lineWidth = 3.4; path(); c.stroke(); });
      c.restore();
      // stem
      c.save(); c.lineCap = 'round';
      c.strokeStyle = '#17100c'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(cx + 1, cy - 0.74 * r); c.quadraticCurveTo(cx + 2, cy - 1.0 * r, cx + 13, cy - 1.17 * r); c.stroke();
      c.strokeStyle = 'rgba(205,190,170,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 0.6, cy - 0.78 * r); c.quadraticCurveTo(cx, cy - 1.0 * r, cx + 11, cy - 1.18 * r); c.stroke();
      c.restore();
    };
    K.glow(AX - 10, AY, 210, '#c2192c', 0.12);
    apple(AX, AY, AR);

    /* ---- black feathers ---- */
    const feather = (x, y, L, rot, o = {}) => {
      const c = K.ctx, wu = L * 0.1, wl = L * 0.068, bend = o.bend == null ? 0.12 : o.bend, lit = o.lit || 0;
      const cv = (px) => bend * L * Math.pow(px / L, 2);
      const up = [], lo = [], N = 30;
      for (let i = 0; i <= N; i++) {
        const t = i / N, px = L * (0.2 + 0.8 * t);
        const fu = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.5)), 0.55), fl = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.6);
        if (i === 11 || i === 19 || i === 25) up.push([px - L * 0.04, -wu * fu * 0.22 + cv(px)]);   // splits in the vane
        up.push([px, -wu * fu + cv(px)]);
        if (i === 15 || i === 23) lo.push([px - L * 0.04, wl * fl * 0.25 + cv(px)]);
        lo.push([px, wl * fl + cv(px)]);
      }
      const shaft = []; for (let i = 0; i <= 14; i++) { const px = L * i / 14; shaft.push([px, cv(px)]); }
      const run = () => {
        c.save(); c.translate(x, y); c.rotate(rot); if (o.flip) c.scale(1, -1);
        // downy barbs at the base
        c.strokeStyle = o.fill || K.rgba('#8f9bb0', 0.25 + lit); c.lineWidth = Math.max(0.8, L * 0.009); c.lineCap = 'round';
        for (let k = 0; k < 6; k++) {
          const px = L * (0.13 + k * 0.022), len = L * (0.035 + k * 0.007);
          c.beginPath(); c.moveTo(px, cv(px)); c.quadraticCurveTo(px + len * 0.3, -len * 0.7, px + len * 0.9, -len * 0.75); c.stroke();
          c.beginPath(); c.moveTo(px, cv(px)); c.quadraticCurveTo(px + len * 0.3, len * 0.6, px + len * 0.9, len * 0.6); c.stroke();
        }
        pathOf(up.concat(lo.slice().reverse())); c.fillStyle = o.fill || '#050507'; c.fill();
        if (!o.fill) { c.strokeStyle = K.rgba('#aab6cc', 0.13 + lit * 0.75); c.lineWidth = 1; c.lineJoin = 'round'; c.stroke(); }
        if (lit) {
          // the vane facing the window takes a dull sheen
          c.save(); pathOf(up.concat(shaft.slice(3).reverse())); c.clip();
          c.fillStyle = K.grad(0, -wu, 0, wu * 0.4, [[0, K.rgba('#b4c0d6', lit * 0.85)], [1, K.rgba('#b4c0d6', lit * 0.1)]]); c.fillRect(0, -L, L, L * 2);
          c.restore();
          c.strokeStyle = K.rgba('#c5d0e2', 0.1 + lit * 1.2); c.lineWidth = 1.1; c.lineJoin = 'round'; c.beginPath(); up.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
        }
        c.strokeStyle = K.rgba('#d3dbe8', 0.22 + lit * 1.5); c.lineWidth = Math.max(0.9, L * 0.014); c.lineCap = 'round';
        c.beginPath(); shaft.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
        c.restore();
      };
      o.blur ? K.blur(o.blur, run) : run();
    };
    // one already landed in the light, by the window's apex
    K.layer(() => { Z(); feather(1200, 850, 124, 0.08, { fill: '#000', bend: 0.04 }); }, { alpha: 0.6, blur: 4 });
    feather(1190, 842, 124, 0.06, { lit: 0.3, bend: 0.04 });
    K.ctx.restore();                                            // end of the staged group
    // drifting down through the shaft and the dark beside it
    feather(588, 236, 190, 1.0, { lit: 0.26, bend: 0.14 });
    feather(1010, 404, 150, -0.62, { lit: 0.22, bend: 0.16, flip: true });
    feather(752, 540, 104, 2.4, { lit: 0.2, bend: 0.12 });
    feather(1290, 548, 120, 2.75, { lit: 0.1, bend: 0.18, flip: true });
    feather(1168, 190, 100, 0.5, { lit: 0.07, bend: 0.14 });
    feather(1424, 372, 78, -1.05, { lit: 0.05, bend: 0.12 });

    // dust held in the shaft
    (() => {
      const r = K.rng(12); K.ctx.save(); Z();
      for (let i = 0; i < 150; i++) {
        const h = r.range(0, 0.86), k = r.range(40, 1150), p = M(h, r.range(-1, 1)), x = p[0] + DX * k, y = p[1] + DY * k;
        if (PY + (y - PY) * G < 64) continue;
        K.circle(x, y, r.range(0.5, 1.3), K.rgba('#dfe7f2', r.range(0.08, 0.5)));
      }
      K.ctx.restore();
    })();
    K.glow(900, 790, 380, '#8fa3c4', 0.07);

    K.finish({ tint: '#26324a', tintA: 0.2, sides: 0.42, vignette: 0.66, grain: 0.1 });
  },
});
