WP.register('02-arc-core', {
  title: 'Arc Core',
  mood: 'Iron Man — the workshop at 3am: one reactor humming blue on a gunmetal wall',
  accent: '#3FD0FF',
  seed: 2,
  draw(K) {
    const { W, H, TAU } = K;
    const CX = 960, CY = 462, FY = 890;          // reactor centre, floor line
    const D = Math.PI / 180;

    /* ---- local geometry helpers (all centred on the reactor) ---- */
    const ring = (r0, r1, fill) => { const c = K.ctx; c.save(); c.fillStyle = fill; c.beginPath(); c.arc(CX, CY, r1, 0, TAU); c.arc(CX, CY, r0, 0, TAU, true); c.fill('evenodd'); c.restore(); };
    const sector = (r0, r1, a0, a1, fill) => { const c = K.ctx; c.save(); c.fillStyle = fill; c.beginPath(); c.arc(CX, CY, r1, a0, a1); c.arc(CX, CY, r0, a1, a0, true); c.closePath(); c.fill(); c.restore(); };
    const arc = (r, a0, a1, color, lw = 1, dash = null) => { const c = K.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; if (dash) c.setLineDash(dash); c.beginPath(); c.arc(CX, CY, r, a0, a1); c.stroke(); c.restore(); };
    const spoke = (a, r0, r1, color, lw = 1) => K.line(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0, CX + Math.cos(a) * r1, CY + Math.sin(a) * r1, color, lw);
    const conic = (start, stops) => { const g = K.ctx.createConicGradient(start, CX, CY); stops.forEach(([t, col]) => g.addColorStop(t, col)); return g; };
    const radial = (r0, r1, stops) => { const g = K.ctx.createRadialGradient(CX, CY, r0, CX, CY, r1); stops.forEach(([t, col]) => g.addColorStop(t, col)); return g; };
    // machined metal: alternating anisotropic highlights around the ring
    const steel = (start, lo, mid, hi) => conic(start, [[0, mid], [0.07, hi], [0.16, lo], [0.27, mid], [0.4, lo], [0.5, mid], [0.57, hi], [0.66, lo], [0.78, mid], [0.9, lo], [1, mid]]);

    /* ---- the wall ---- */
    K.sky([[0, '#06080b'], [0.45, '#0c1116'], [0.82, '#0a0d11'], [1, '#050608']]);
    // light pooled on the wall behind the reactor
    K.glow(CX, CY, 900, '#1c6f9c', 0.34);
    K.glow(CX, CY, 520, '#38bdf0', 0.22);

    // panel-line grid: a dark seam with a faint lit lip
    const seamsX = [], seamsY = [];
    for (let x = 120; x < W; x += 240) seamsX.push(x);
    for (let y = 118; y < FY; y += 232) seamsY.push(y);
    seamsX.forEach((x) => { K.rect(x - 1.5, 0, 3, FY, 'rgba(0,0,0,0.55)'); K.rect(x + 1.5, 0, 1, FY, 'rgba(150,190,215,0.05)'); });
    seamsY.forEach((y) => { K.rect(0, y - 1.5, W, 3, 'rgba(0,0,0,0.55)'); K.rect(0, y + 1.5, W, 1, 'rgba(150,190,215,0.06)'); });
    seamsX.forEach((x) => seamsY.forEach((y) => {
      [[-16, -16], [16, -16], [-16, 16], [16, 16]].forEach(([dx, dy]) => {
        K.circle(x + dx, y + dy, 3.2, 'rgba(0,0,0,0.6)'); K.circle(x + dx - 0.6, y + dy - 0.6, 1.6, 'rgba(150,185,210,0.10)');
      });
    }));

    // conduit bundle running along the wall through the reactor axis
    [-22, 0, 22].forEach((dy, i) => {
      const y = CY + dy, c = K.ctx;
      c.save(); c.fillStyle = K.grad(0, y - 6, 0, y + 6, [[0, '#2a333c'], [0.35, '#161b21'], [1, '#07090c']]); c.fillRect(0, y - 6, W, 12); c.restore();
    });
    for (let x = 240; x < W; x += 240) {
      if (Math.abs(x - CX) < 360) continue;
      const c = K.ctx; c.save(); c.fillStyle = K.grad(0, CY - 40, 0, CY + 40, [[0, '#262d35'], [1, '#0b0e12']]);
      c.fillRect(x - 13, CY - 40, 26, 80); c.restore();
      K.circle(x, CY - 32, 2.6, 'rgba(0,0,0,0.7)'); K.circle(x, CY + 32, 2.6, 'rgba(0,0,0,0.7)');
      K.rect(x - 13, CY - 40, 26, 1, 'rgba(160,200,225,0.10)');
    }

    /* ---- HUD geometry, projected faintly on the wall ---- */
    K.layer(() => {
      const cy = '#6fdcff', gd = '#e8b85a';
      arc(352, 0, TAU, K.rgba(cy, 0.30), 1);
      for (let i = 0; i < 120; i++) { const a = i * 3 * D, big = i % 5 === 0; spoke(a, 360, big ? 376 : 368, K.rgba(cy, big ? 0.55 : 0.28), big ? 1.4 : 1); }
      arc(394, -168 * D, -102 * D, K.rgba(cy, 0.45), 1.2, [16, 9]);
      arc(394, -78 * D, -12 * D, K.rgba(cy, 0.45), 1.2, [16, 9]);
      arc(394, 12 * D, 78 * D, K.rgba(cy, 0.32), 1.2, [16, 9]);
      arc(394, 102 * D, 168 * D, K.rgba(cy, 0.32), 1.2, [16, 9]);
      arc(418, -150 * D, -118 * D, K.rgba(cy, 0.20), 7);
      arc(418, -52 * D, -24 * D, K.rgba(cy, 0.20), 7);
      arc(418, 34 * D, 50 * D, K.rgba(gd, 0.30), 7);
      arc(418, 128 * D, 160 * D, K.rgba(cy, 0.14), 7);
      arc(418, 0, TAU, K.rgba(cy, 0.10), 1);
      arc(446, 0, TAU, K.rgba(cy, 0.22), 1, [2, 9]);
      arc(480, -205 * D, -155 * D, K.rgba(cy, 0.32), 1.2);
      arc(480, -25 * D, 25 * D, K.rgba(cy, 0.32), 1.2);
      arc(486, -200 * D, -160 * D, K.rgba(gd, 0.30), 2.4, [3, 5]);
      arc(486, -20 * D, 20 * D, K.rgba(gd, 0.30), 2.4, [3, 5]);
      arc(520, -128 * D, -52 * D, K.rgba(cy, 0.16), 1, [30, 6, 4, 6]);
      arc(520, 52 * D, 128 * D, K.rgba(cy, 0.12), 1, [30, 6, 4, 6]);
      // radial hairlines with a node and a short elbow lead, like callouts with nothing to say
      [[-136, 1], [-38, -1], [146, 1], [28, -1]].forEach(([deg, dir], i) => {
        const a = deg * D, r1 = 548, ex = CX + Math.cos(a) * r1, ey = CY + Math.sin(a) * r1;
        spoke(a, 340, r1, K.rgba(cy, 0.38), 1);
        const lead = 70 + i * 14, sx = Math.cos(a) < 0 ? -1 : 1;
        K.line(ex, ey, ex + sx * lead, ey, K.rgba(cy, 0.38), 1);
        K.circle(ex, ey, 3, K.rgba(cy, 0.7));
        const c = K.ctx; c.save(); c.strokeStyle = K.rgba(cy, 0.4); c.lineWidth = 1; c.strokeRect(ex + sx * lead + (sx < 0 ? -10 : 0), ey - 5, 10, 10); c.restore();
        // three little level bars beside the lead
        for (let b = 0; b < 3; b++) K.rect(ex + sx * (14 + b * 16) - (sx < 0 ? 10 : 0), ey + 8, 10, 2, K.rgba(b === i % 3 ? gd : cy, 0.35));
      });
      // crosshair hairlines on the cardinal axes
      [0, 90, 180, 270].forEach((deg) => spoke(deg * D, 340, 352 + 60, K.rgba(cy, 0.22), 1));
      [45, 135, 225, 315].forEach((deg) => { const a = deg * D; K.circle(CX + Math.cos(a) * 446, CY + Math.sin(a) * 446, 2.4, K.rgba(cy, 0.55)); });
    }, { alpha: 0.8, blend: 'screen' });

    /* ---- reactor: cast shadow + mount plate ---- */
    K.blur(26, () => K.circle(CX + 6, CY + 22, 322, 'rgba(0,0,0,0.75)'));
    // conduit collars where the pipes enter the housing
    [-1, 1].forEach((sx) => {
      const c = K.ctx; c.save(); c.fillStyle = K.grad(0, CY - 44, 0, CY + 44, [[0, '#343d47'], [0.4, '#1a2027'], [1, '#07090c']]);
      c.fillRect(sx < 0 ? CX - 356 : CX + 300, CY - 44, 56, 88); c.restore();
      K.rect(sx < 0 ? CX - 356 : CX + 300, CY - 44, 56, 1.5, 'rgba(170,210,235,0.16)');
    });
    K.circle(CX, CY, 320, '#090c10');
    ring(306, 320, steel(-0.6, '#0b0e12', '#1b2128', '#3a444f'));
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) * TAU / 16, x = CX + Math.cos(a) * 313, y = CY + Math.sin(a) * 313;
      K.circle(x, y, 3.6, '#05070a'); K.circle(x - 0.7, y - 0.7, 1.8, 'rgba(160,190,210,0.22)');
    }

    /* ---- outer housing: gunmetal, hot-rod red armour, gold clamps ---- */
    ring(262, 304, steel(0.3, '#10141a', '#262d36', '#4a5562'));
    ring(262, 304, radial(262, 304, [[0, 'rgba(0,0,0,0.5)'], [0.25, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]));
    const redFill = conic(-Math.PI / 2, [[0, '#7a141b'], [0.1, '#c2242f'], [0.2, '#5a0e14'], [0.33, '#8e1a22'], [0.5, '#3d090e'], [0.62, '#6a1218'], [0.72, '#a81e28'], [0.85, '#4a0b10'], [1, '#7a141b']]);
    for (let q = 0; q < 4; q++) {
      const mid = (45 + q * 90) * D, half = 35.5 * D;
      sector(268, 298, mid - half, mid + half, redFill);
      sector(268, 298, mid - half, mid + half, radial(268, 298, [[0, 'rgba(0,0,0,0.45)'], [0.3, 'rgba(0,0,0,0)'], [0.7, 'rgba(255,170,150,0.06)'], [1, 'rgba(0,0,0,0.5)']]));
      arc(294.5, mid - half + 0.01, mid + half - 0.01, 'rgba(255,150,140,0.22)', 1);   // top-edge sheen
      // seam down the middle of each armour plate + two recessed slots
      spoke(mid, 269, 297, 'rgba(0,0,0,0.5)', 1.6);
      [-18, 18].forEach((o) => sector(279, 287, mid + (o - 6) * D, mid + (o + 6) * D, 'rgba(10,2,3,0.75)'));
    }
    const gold = (r0, r1) => radial(r0, r1, [[0, '#6b4a16'], [0.35, '#e0b65a'], [0.6, '#b98a34'], [1, '#4a3310']]);
    for (let q = 0; q < 4; q++) {
      const a = q * 90 * D;
      sector(258, 308, a - 6.5 * D, a + 6.5 * D, gold(258, 308));
      sector(258, 308, a - 6.5 * D, a - 5.6 * D, 'rgba(255,236,170,0.35)');
      sector(258, 308, a + 5.6 * D, a + 6.5 * D, 'rgba(0,0,0,0.4)');
      [274, 292].forEach((r) => { const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r; K.circle(x, y, 3.4, '#2a1c06'); K.circle(x - 0.6, y - 0.6, 1.5, 'rgba(255,240,190,0.5)'); });
    }
    ring(256, 262, conic(0.9, [[0, '#8a6622'], [0.12, '#f0cf7a'], [0.3, '#5d4214'], [0.5, '#9a7428'], [0.62, '#f0cf7a'], [0.8, '#5d4214'], [1, '#8a6622']]));

    /* ---- recessed channel with vent slots ---- */
    ring(236, 256, '#06080b');
    for (let i = 0; i < 60; i++) { const a = i * 6 * D; sector(241, 251, a - 1.7 * D, a + 1.7 * D, 'rgba(70,200,255,0.22)'); }
    ring(236, 256, radial(236, 256, [[0, 'rgba(0,0,0,0.0)'], [1, 'rgba(0,0,0,0.6)']]));

    /* ---- machined steel ring ---- */
    ring(220, 236, steel(1.1, '#161b22', '#38424d', '#7b8a99'));
    for (let i = 0; i < 90; i++) spoke(i * 4 * D, 222, 234, 'rgba(0,0,0,0.22)', 1);
    arc(220.5, 0, TAU, 'rgba(160,235,255,0.55)', 1.2);

    /* ---- coil chamber: light underneath, 10 trapezoid coils on top ---- */
    ring(146, 220, radial(146, 220, [[0, '#ffffff'], [0.3, '#c4f4ff'], [0.7, '#3db9ec'], [1, '#0b4d73']]));
    const N = 10, gap = 4.6 * D, stepA = TAU / N;
    for (let i = 0; i < N; i++) {
      const a0 = -Math.PI / 2 + i * stepA + gap, a1 = -Math.PI / 2 + (i + 1) * stepA - gap, am = (a0 + a1) / 2;
      // trapezoid: straight chords, not arcs, so each segment reads as a wound block
      const P = (r, a) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
      const ri = 154, ro = 213, pinch = 1.6 * D;
      const pts = [P(ri, a0 + pinch), P(ro, a0), P(ro, a1), P(ri, a1 - pinch)];
      const c = K.ctx; c.save();
      c.beginPath(); pts.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.fillStyle = radial(ri, ro, [[0, '#3a4a55'], [0.18, '#1d2228'], [0.6, '#15181d'], [1, '#0a0c0f']]); c.fill();
      c.clip();
      // copper windings across the block
      for (let w = 0; w <= 12; w++) {
        const a = K.lerp(a0, a1, w / 12);
        c.strokeStyle = w % 2 ? 'rgba(214,150,72,0.50)' : 'rgba(92,56,22,0.65)'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(CX + Math.cos(a) * (ri + 9), CY + Math.sin(a) * (ri + 9)); c.lineTo(CX + Math.cos(a) * (ro - 8), CY + Math.sin(a) * (ro - 8)); c.stroke();
      }
      // shading: lit from the core side, dark toward the rim; steel caps at both ends
      c.fillStyle = radial(ri, ro, [[0, 'rgba(160,235,255,0.42)'], [0.22, 'rgba(60,170,220,0.10)'], [0.55, 'rgba(0,0,0,0.18)'], [1, 'rgba(0,0,0,0.6)']]);
      c.fillRect(CX - 230, CY - 230, 460, 460);
      c.restore();
      sector(ri, ri + 8, a0 + pinch, a1 - pinch, 'rgba(26,34,42,0.95)');
      sector(ro - 8, ro, a0 + 0.004, a1 - 0.004, 'rgba(18,22,28,0.95)');
      arc(ri + 0.8, a0 + pinch, a1 - pinch, 'rgba(210,248,255,0.75)', 1.4);
      K.circle(CX + Math.cos(am) * (ro - 4), CY + Math.sin(am) * (ro - 4), 1.8, 'rgba(190,210,225,0.5)');
    }

    /* ---- inner collar ---- */
    ring(122, 146, steel(-1.3, '#1a2028', '#46525e', '#93a4b3'));
    for (let i = 0; i < 30; i++) { const a = i * 12 * D; sector(129, 139, a - 2.2 * D, a + 2.2 * D, 'rgba(4,8,12,0.7)'); }
    ring(122, 146, radial(122, 146, [[0, 'rgba(170,240,255,0.55)'], [0.4, 'rgba(120,220,255,0.10)'], [1, 'rgba(0,0,0,0.35)']]));
    arc(146, 0, TAU, 'rgba(0,0,0,0.6)', 1.5);

    /* ---- the core ---- */
    K.circle(CX, CY, 122, radial(0, 122, [[0, '#ffffff'], [0.5, '#ffffff'], [0.74, '#c9f5ff'], [0.92, '#62d4ff'], [1, '#1f8fc4']]));
    arc(98, 0, TAU, 'rgba(20,110,160,0.6)', 1.6);
    arc(92, 0, TAU, 'rgba(255,255,255,0.7)', 1);
    for (let i = 0; i < 40; i++) spoke(i * 9 * D, 100, 112, 'rgba(15,100,150,0.45)', 1.2);
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * stepA; K.circle(CX + Math.cos(a) * 74, CY + Math.sin(a) * 74, 4.2, 'rgba(40,150,205,0.55)'); }
    arc(54, 0, TAU, 'rgba(60,170,220,0.5)', 1.4); arc(48, 0, TAU, 'rgba(60,170,220,0.3)', 1, [3, 4]);
    /* ---- bloom + spilled light ---- */
    K.glow(CX, CY, 170, '#ffffff', 0.85);
    K.glow(CX, CY, 240, '#a8ebff', 0.45);
    K.glow(CX, CY, 520, '#2fb4f0', 0.22);
    // hub: a small dark cap with a gold ring
    K.circle(CX, CY, 32, radial(0, 32, [[0, '#7d97a8'], [0.6, '#4a606f'], [1, '#22303a']]));
    ring(24, 29, conic(0.4, [[0, '#8a6622'], [0.14, '#f3d684'], [0.33, '#5d4214'], [0.5, '#9a7428'], [0.64, '#f3d684'], [0.83, '#5d4214'], [1, '#8a6622']]));
    for (let i = 0; i < 6; i++) { const a = i * 60 * D + 0.26; K.circle(CX + Math.cos(a) * 15.5, CY + Math.sin(a) * 15.5, 2.2, 'rgba(12,22,30,0.75)'); }
    K.circle(CX, CY, 7, radial(0, 7, [[0, '#ffffff'], [1, '#9fe9ff']]));
    arc(32.5, 0, TAU, 'rgba(255,255,255,0.9)', 1.2);
    K.glow(CX, CY, 60, '#bff2ff', 0.35);
    K.rays({ x: CX, y: CY, n: 28, len: 900, a0: 0, a1: TAU, width: [0.012, 0.05], color: '#8fe2ff', alpha: 0.26, blur: 18, seed: 6 });
    K.rays({ x: CX, y: CY, n: 10, len: 640, a0: 0.2, a1: TAU + 0.2, width: [0.005, 0.014], color: '#ffffff', alpha: 0.16, blur: 7, seed: 11 });
    // anamorphic streak through the core
    K.layer(() => { const c2 = K.ctx; c2.fillStyle = '#bff2ff'; c2.beginPath(); c2.ellipse(CX, CY, 560, 3.2, 0, 0, TAU); c2.fill(); c2.fillStyle = '#ffffff'; c2.beginPath(); c2.ellipse(CX, CY, 250, 2, 0, 0, TAU); c2.fill(); }, { alpha: 0.55, blur: 5, blend: 'screen' });

    /* ---- polished floor: skirting, mirror, light pool ---- */
    const src = K.ctx.canvas, s = K.s;
    K.rect(0, FY, W, H - FY, K.grad(0, FY, 0, H, [[0, '#0a0d11'], [0.5, '#050709'], [1, '#020304']]));
    const c = K.ctx; c.save(); c.beginPath(); c.rect(0, FY, W, H - FY); c.clip();
    K.layer(() => {
      const c2 = K.ctx; c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.translate(0, FY * s); c2.scale(1, -0.36); c2.translate(0, -FY * s);
      c2.drawImage(src, 0, 0, src.width, FY * s, 0, 0, src.width, FY * s); c2.restore();
    }, { alpha: 0.75, blur: 4 });
    c.restore();
    K.rect(0, FY, W, H - FY, K.grad(0, FY, 0, H, [[0, 'rgba(3,5,7,0.0)'], [0.3, 'rgba(3,5,7,0.2)'], [0.6, 'rgba(2,3,4,0.66)'], [1, 'rgba(2,3,4,0.86)']]));
    K.layer(() => { const c2 = K.ctx; c2.fillStyle = '#5fd4ff'; c2.beginPath(); c2.ellipse(CX, FY + 30, 600, 34, 0, 0, TAU); c2.fill(); }, { alpha: 0.3, blur: 30, blend: 'screen' });
    K.rect(0, FY - 2, W, 2, 'rgba(0,0,0,0.8)');
    K.rect(0, FY, W, 1.2, K.grad(0, 0, W, 0, [[0, 'rgba(120,215,255,0)'], [0.3, 'rgba(120,215,255,0.16)'], [0.5, 'rgba(170,235,255,0.5)'], [0.7, 'rgba(120,215,255,0.16)'], [1, 'rgba(120,215,255,0)']]));

    // dust in the light
    K.particles({ n: 90, x0: 440, x1: 1480, y0: 90, y1: 860, size: [0.5, 1.5], colors: ['#bfeeff', '#ffffff', '#ffd9a0'], alpha: [0.06, 0.4], seed: 9 });

    K.finish({ tint: '#103a52', tintA: 0.16, sides: 0.42, vignette: 0.62, grain: 0.09 });
  },
});
