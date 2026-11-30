WP.register('17-divergence', {
  title: 'Divergence',
  mood: 'Steins;Gate — a back-room lab after midnight: eight nixie tubes holding one number',
  accent: '#FF8A3D',
  seed: 17,
  draw(K) {
    const { W, H, TAU } = K;
    const BENCH = 694, BASE_T = 640, BASE_B = 724, EDGE = 946;   // bench back edge, base front-face top/bottom, bench front edge
    const TUBE_B = 630, PITCH = 122, X0 = 960 - PITCH * 3.5;     // tube foot line, spacing, first tube centre
    const READ = ['1', '.', '0', '4', '8', '5', '9', '6'];

    /* ---------- wall ---------- */
    K.sky([[0, '#070504'], [0.4, '#0f0a07'], [0.64, '#150e09'], [1, '#0b0705']]);
    K.glow(960, 520, 820, '#a8481a', 0.22);
    K.glow(960, 560, 420, '#e0661e', 0.12);

    // large clock gears, barely there
    const gear = (x, y, r, teeth, rot, spokes) => {
      const c = K.ctx, th = r * 0.085, da = TAU / teeth; c.save(); c.translate(x, y); c.rotate(rot);
      c.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a = i * da, rr = r - th, P = (rad, ang) => c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        P(rr, a); P(rr, a + da * 0.22); P(r, a + da * 0.34); P(r, a + da * 0.66); P(r, a + da * 0.78); P(rr, a + da);
      }
      c.closePath(); c.moveTo(r * 0.8, 0); c.arc(0, 0, r * 0.8, 0, TAU); c.fill('evenodd');
      for (let k = 0; k < spokes; k++) { c.save(); c.rotate(k * TAU / spokes); c.beginPath(); c.moveTo(-r * 0.055, -r * 0.2); c.lineTo(-r * 0.035, -r * 0.82); c.lineTo(r * 0.035, -r * 0.82); c.lineTo(r * 0.055, -r * 0.2); c.closePath(); c.fill(); c.restore(); }
      c.beginPath(); c.arc(0, 0, r * 0.24, 0, TAU); c.moveTo(r * 0.09, 0); c.arc(0, 0, r * 0.09, 0, TAU); c.fill('evenodd');
      c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke();
      c.restore();
    };
    K.layer(() => {
      const c = K.ctx; c.fillStyle = '#b07a3e'; c.strokeStyle = '#b07a3e';
      gear(1250, 236, 300, 36, 0.05, 6);
      gear(820, 322, 150, 18, 0.26, 5);
      gear(586, 196, 130, 16, 0.02, 4);
      gear(1602, 462, 120, 14, 0.33, 4);
      gear(352, 398, 118, 14, 0.1, 4);
    }, { alpha: 0.075, blur: 1.2 });
    // the gears catch a little of the tube light from below
    K.layer(() => {
      const c = K.ctx; c.fillStyle = '#ff9a4a'; c.strokeStyle = '#ff9a4a';
      gear(1250, 236, 300, 36, 0.05, 6); gear(820, 322, 150, 18, 0.26, 5);
      c.globalCompositeOperation = 'destination-in';
      const g = c.createRadialGradient(960, 600, 60, 960, 600, 520); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }, { alpha: 0.07, blend: 'screen', blur: 1 });

    // world lines: threads that braid, converge at nodes and split again
    const nodeA = 566, nodeB = 1354, span = nodeB - nodeA;
    const Yc = (x) => 232 + 26 * Math.sin(x / 330 + 0.6);
    const thread = (off, wob, ph, color, lw) => {
      const c = K.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
      for (let x = -20; x <= W + 20; x += 8) {
        const t = (x - nodeA) / span * Math.PI;
        const y = Yc(x) + off * 150 * Math.sin(t) + wob * 26 * Math.sin(t * 2 + ph) * Math.sin(t);
        x === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke(); c.restore();
    };
    K.layer(() => {
      const r = K.rng(31);
      for (let i = 0; i < 26; i++) {
        const off = (i / 25) * 2 - 1 + r.range(-0.03, 0.03);
        thread(off, r.range(-1, 1), r.range(0, 6), K.rgba(r.pick(['#ffb46a', '#ff9440', '#e8d0a8']), r.range(0.18, 0.5)), r.range(0.7, 1.2));
      }
      thread(-0.27, 0.5, 1.3, 'rgba(255,170,90,0.95)', 1.6);     // the one line that matters
      [nodeA, nodeB].forEach((x) => { K.glow(x, Yc(x), 46, '#ff9a4a', 0.5); K.circle(x, Yc(x), 3, 'rgba(255,214,160,0.95)'); });
    }, { alpha: 0.36, blend: 'screen', blur: 0.6 });

    /* ---------- old CRT off to the left, and its green cast ---------- */
    K.glow(250, 560, 620, '#2fd98a', 0.085);
    (() => {
      const c = K.ctx, bx = -70, by = 430, bw = 400, bh = 276;
      c.save(); c.fillStyle = K.grad(0, by, 0, by + bh, [[0, '#1a1611'], [1, '#0a0806']]);
      c.beginPath(); c.roundRect(bx, by, bw, bh, 16); c.fill();
      K.rect(bx + 10, by, bw - 20, 1.5, 'rgba(200,180,150,0.12)');
      // screen
      const sx = bx + 60, sy = by + 28, sw = bw - 96, sh = bh - 74;
      c.beginPath(); c.roundRect(sx - 8, sy - 8, sw + 16, sh + 16, 22); c.fillStyle = '#050504'; c.fill();
      c.beginPath(); c.roundRect(sx, sy, sw, sh, 28); c.clip();
      const g = c.createRadialGradient(sx + sw * 0.55, sy + sh * 0.5, 10, sx + sw * 0.5, sy + sh * 0.5, sw * 0.7);
      g.addColorStop(0, '#216643'); g.addColorStop(0.6, '#123a27'); g.addColorStop(1, '#06140d'); c.fillStyle = g; c.fillRect(sx, sy, sw, sh);
      // phosphor rows: bars of light, nothing legible
      const r = K.rng(77);
      for (let row = 0; row < 11; row++) {
        let x = sx + 26; const y = sy + 24 + row * 15, end = sx + 26 + r.range(0.25, 0.95) * (sw - 60);
        while (x < end) { const w = r.range(5, 30); c.fillStyle = K.rgba('#8dffc4', r.range(0.18, 0.45)); c.fillRect(x, y, w, 3.4); x += w + r.range(5, 9); }
      }
      for (let y = sy; y < sy + sh; y += 3) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(sx, y, sw, 1); }
      c.fillStyle = K.grad(sx, sy, sx + sw, sy + sh, [[0, 'rgba(220,255,235,0.10)'], [0.35, 'rgba(220,255,235,0)'], [1, 'rgba(0,0,0,0.25)']]); c.fillRect(sx, sy, sw, sh);
      c.restore();
      K.circle(bx + bw - 22, by + bh - 26, 5, '#060504'); K.circle(bx + bw - 22, by + bh - 50, 2.4, 'rgba(255,90,50,0.7)');
      K.rect(bx + 70, by + bh - 28, 190, 8, 'rgba(0,0,0,0.5)');
    })();
    K.glow(190, 560, 300, '#3dffa0', 0.07);

    /* ---------- bench ---------- */
    K.rect(0, BENCH, W, EDGE - BENCH, K.grad(0, BENCH, 0, EDGE, [[0, '#1c120b'], [0.5, '#170e08'], [1, '#100905']]));
    K.rect(0, BENCH - 1, W, 2, 'rgba(0,0,0,0.75)');
    (() => {      // wood grain + plank seams
      const c = K.ctx, r = K.rng(5), n = K.noise(9); c.save();
      for (let i = 0; i < 90; i++) {
        const y0 = r.range(BENCH + 4, EDGE - 2), x0 = r.range(-100, W), len = r.range(160, 760), k = r.range(0.002, 0.006), amp = r.range(1, 3.5);
        c.strokeStyle = r.chance(0.5) ? K.rgba('#3a2412', r.range(0.25, 0.6)) : K.rgba('#050302', r.range(0.25, 0.55)); c.lineWidth = r.range(0.6, 1.5);
        c.beginPath(); for (let x = x0; x < x0 + len; x += 12) { const y = y0 + (n(x * k + i * 13.7) - 0.5) * amp * 2; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      }
      c.restore();
      [778, 868].forEach((y) => { K.rect(0, y, W, 2, 'rgba(0,0,0,0.5)'); K.rect(0, y + 2, W, 1, 'rgba(120,80,40,0.10)'); });
    })();
    // warm pool on the bench
    K.layer(() => { const c = K.ctx; c.fillStyle = '#ff7a22'; c.beginPath(); c.ellipse(960, 752, 640, 84, 0, 0, TAU); c.fill(); }, { alpha: 0.26, blur: 40, blend: 'screen' });
    K.layer(() => { const c = K.ctx; c.fillStyle = '#3dffa0'; c.beginPath(); c.ellipse(250, 740, 330, 50, 0, 0, TAU); c.fill(); }, { alpha: 0.07, blur: 34, blend: 'screen' });

    /* ---------- the instrument base ---------- */
    const BX0 = 484, BX1 = 1436;
    // contact shadow
    K.blur(10, () => K.rect(BX0 - 6, BASE_B - 6, BX1 - BX0 + 12, 16, 'rgba(0,0,0,0.8)'));
    // top face (seen from slightly above)
    K.poly([[BX0 + 16, 614], [BX1 - 16, 614], [BX1, BASE_T], [BX0, BASE_T]], K.grad(0, 614, 0, BASE_T, [[0, '#231911'], [1, '#34241a']]));
    // front face
    K.rect(BX0, BASE_T, BX1 - BX0, BASE_B - BASE_T, K.grad(0, BASE_T, 0, BASE_B, [[0, '#1d1611'], [0.12, '#15100c'], [1, '#080605']]));
    K.rect(BX0, BASE_T, BX1 - BX0, BASE_B - BASE_T, K.grad(BX0, 0, BX1, 0, [[0, 'rgba(0,0,0,0.45)'], [0.12, 'rgba(0,0,0,0)'], [0.88, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]));
    K.rect(BX0, BASE_T, BX1 - BX0, 1.6, K.grad(BX0, 0, BX1, 0, [[0, 'rgba(255,170,95,0.12)'], [0.5, 'rgba(255,190,120,0.6)'], [1, 'rgba(255,170,95,0.12)']]));
    K.rect(BX0, BASE_B - 7, BX1 - BX0, 7, 'rgba(0,0,0,0.55)');
    // front panel furniture: screws, trim pots under each tube, vents, a toggle, a pilot lamp, a blank brass plate
    [[BX0 + 14, BASE_T + 14], [BX1 - 14, BASE_T + 14], [BX0 + 14, BASE_B - 20], [BX1 - 14, BASE_B - 20]].forEach(([x, y]) => {
      K.circle(x, y, 4.2, '#050403'); K.circle(x, y, 3, '#3a2d20'); K.line(x - 2, y - 1.4, x + 2, y + 1.4, 'rgba(0,0,0,0.8)', 1);
    });
    for (let i = 0; i < 8; i++) {
      const x = X0 + i * PITCH, y = BASE_T + 26;
      K.circle(x, y, 6.5, '#060504'); K.circle(x, y, 4.6, '#4a3a28'); K.circle(x - 1, y - 1, 2, 'rgba(255,200,140,0.25)');
      K.line(x - 3, y + 2, x + 3, y - 2, 'rgba(0,0,0,0.85)', 1.2);
    }
    for (let i = 0; i < 9; i++) K.rect(532 + i * 12, BASE_T + 46, 5, 20, 'rgba(0,0,0,0.6)');
    K.rect(876, BASE_T + 46, 168, 20, K.grad(0, BASE_T + 46, 0, BASE_T + 66, [[0, '#8a6a34'], [0.5, '#5e4622'], [1, '#3a2a12']]));
    K.rect(876, BASE_T + 46, 168, 1, 'rgba(255,225,170,0.4)');
    K.circle(882, BASE_T + 56, 1.6, '#1a1208'); K.circle(1038, BASE_T + 56, 1.6, '#1a1208');
    K.circle(1330, BASE_T + 56, 9, '#060504'); K.circle(1330, BASE_T + 56, 6.4, '#3d3023');
    K.line(1330, BASE_T + 56, 1335, BASE_T + 44, '#9a8468', 3.4); K.circle(1335, BASE_T + 43, 2.6, '#c9b594');
    K.circle(1378, BASE_T + 56, 4.6, '#060504'); K.circle(1378, BASE_T + 56, 3, '#ff5a2a'); K.glow(1378, BASE_T + 56, 22, '#ff5a2a', 0.6);

    /* ---------- nixie tubes ---------- */
    const TW = 46, DOME = 440, TOP = DOME - TW;                  // half-width, dome start y, glass top y
    const glass = (cx) => { const c = K.ctx; c.beginPath(); c.moveTo(cx - TW, TUBE_B); c.lineTo(cx - TW, DOME); c.arc(cx, DOME, TW, Math.PI, 0); c.lineTo(cx + TW, TUBE_B); c.closePath(); };
    const GW = 44, GH = 94, GY = 484;                             // glyph box
    // numerals as plain stroked line shapes (unit box, built under a transform, stroked outside it)
    const glyph = (ch, cx) => {
      const c = K.ctx; c.beginPath();
      if (ch === '.') { c.arc(cx + 15, GY + GH - 4, 1.2, 0, TAU); return; }
      c.save(); c.translate(cx - GW / 2, GY); c.scale(GW, GH);
      if (ch === '1') { c.moveTo(0.3, 0.2); c.lineTo(0.56, 0); c.lineTo(0.56, 1); }
      else if (ch === '0') { c.ellipse(0.5, 0.5, 0.44, 0.5, 0, 0, TAU); }
      else if (ch === '4') { c.moveTo(0.72, 1); c.lineTo(0.72, 0); c.lineTo(0.02, 0.7); c.lineTo(1, 0.7); }
      else if (ch === '8') { c.ellipse(0.5, 0.245, 0.37, 0.245, 0, 0, TAU); c.moveTo(0.95, 0.745); c.ellipse(0.5, 0.745, 0.45, 0.255, 0, 0, TAU); }
      else if (ch === '5') { c.moveTo(0.9, 0); c.lineTo(0.2, 0); c.lineTo(0.1, 0.44); c.bezierCurveTo(0.42, 0.3, 0.96, 0.36, 0.96, 0.68); c.bezierCurveTo(0.96, 0.9, 0.72, 1, 0.48, 1); c.bezierCurveTo(0.28, 1, 0.12, 0.93, 0.04, 0.8); }
      else if (ch === '9') { c.ellipse(0.5, 0.3, 0.44, 0.3, 0, 0, TAU); c.moveTo(0.94, 0.3); c.bezierCurveTo(0.94, 0.7, 0.72, 0.96, 0.24, 1); }
      else if (ch === '6') { c.ellipse(0.5, 0.7, 0.44, 0.3, 0, 0, TAU); c.moveTo(0.06, 0.7); c.bezierCurveTo(0.06, 0.3, 0.28, 0.04, 0.76, 0); }
      else if (ch === '3') { c.moveTo(0.08, 0); c.lineTo(0.9, 0); c.lineTo(0.45, 0.4); c.bezierCurveTo(0.8, 0.4, 0.96, 0.55, 0.96, 0.72); c.bezierCurveTo(0.96, 0.9, 0.72, 1, 0.48, 1); c.bezierCurveTo(0.28, 1, 0.12, 0.93, 0.04, 0.8); }
      else if (ch === '2') { c.moveTo(0.06, 0.25); c.bezierCurveTo(0.1, 0.05, 0.3, 0, 0.5, 0); c.bezierCurveTo(0.8, 0, 0.94, 0.14, 0.94, 0.28); c.bezierCurveTo(0.94, 0.5, 0.4, 0.7, 0.04, 1); c.lineTo(0.98, 1); }
      else if (ch === '7') { c.moveTo(0.04, 0); c.lineTo(0.96, 0); c.lineTo(0.4, 1); }
      c.restore();
    };
    const stroke = (color, lw) => { const c = K.ctx; c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
    const centres = READ.map((_, i) => X0 + i * PITCH);

    // halo on the wall behind each tube
    centres.forEach((cx) => K.glow(cx, 540, 150, '#ff6a1a', 0.2));

    // 1) interior: dark glass volume, inner glow, mica spacers, support rods, the unlit cathode stack
    centres.forEach((cx, i) => {
      const c = K.ctx; c.save(); glass(cx); c.clip();
      c.fillStyle = 'rgba(5,3,2,0.5)'; c.fillRect(cx - TW, TOP, TW * 2, TUBE_B - TOP);
      const g = c.createRadialGradient(cx, GY + GH / 2, 4, cx, GY + GH / 2, 96); g.addColorStop(0, 'rgba(255,120,30,0.42)'); g.addColorStop(0.5, 'rgba(255,100,20,0.14)'); g.addColorStop(1, 'rgba(255,90,10,0)');
      c.fillStyle = g; c.fillRect(cx - TW, TOP, TW * 2, TUBE_B - TOP);
      K.rect(cx - 36, 462, 72, 3, 'rgba(230,190,150,0.20)'); K.rect(cx - 36, 600, 72, 3.5, 'rgba(230,190,150,0.24)');
      K.rect(cx - 33, 465, 1.4, 136, 'rgba(210,170,130,0.22)'); K.rect(cx + 31.6, 465, 1.4, 136, 'rgba(210,170,130,0.22)');
      K.rect(cx - 5, 604, 10, 26, 'rgba(120,95,70,0.25)');
      const ghosts = [['8', 3, -2], ['3', -3, 2], ['0', 2, 3], ['2', -2, -3], ['7', 4, 1]];
      ghosts.forEach(([ch, dx, dy]) => { if (ch === READ[i]) return; c.save(); c.translate(dx, dy); glyph(ch, cx); c.restore(); stroke('rgba(190,140,100,0.11)', 1.3); });
      c.restore();
    });

    // 2) the lit cathodes
    K.layer(() => { centres.forEach((cx, i) => { glyph(READ[i], cx); stroke('#ff5208', READ[i] === '.' ? 12 : 15); }); }, { alpha: 0.75, blend: 'screen', blur: 13 });
    K.layer(() => { centres.forEach((cx, i) => { glyph(READ[i], cx); stroke('#ff7417', READ[i] === '.' ? 11 : 9); }); }, { alpha: 0.9, blend: 'screen', blur: 3.5 });
    centres.forEach((cx, i) => {
      const dot = READ[i] === '.';
      glyph(READ[i], cx); stroke('#ff8a2e', dot ? 8 : 5);
      glyph(READ[i], cx); stroke('#ffc98c', dot ? 5.4 : 2.7);
      glyph(READ[i], cx); stroke('#fff0d6', dot ? 3 : 1.1);
    });

    // 3) anode mesh in front of the digits, then the glass itself
    centres.forEach((cx, i) => {
      const c = K.ctx; c.save(); c.beginPath(); c.rect(cx - 32, 466, 64, 134); c.clip();
      c.strokeStyle = 'rgba(255,200,150,0.085)'; c.lineWidth = 0.8; c.beginPath();
      for (let k = -30; k < 40; k++) { const o = k * 7; c.moveTo(cx - 32 + o, 466); c.lineTo(cx - 32 + o + 78, 600); c.moveTo(cx + 32 - o, 466); c.lineTo(cx + 32 - o - 78, 600); }
      c.stroke(); c.restore();

      // glass: edge darkening, cool/green kick on the left, warm on the right, long specular streaks
      const green = K.clamp(1 - i / 4);
      c.save(); glass(cx);
      c.fillStyle = K.grad(cx - TW, 0, cx + TW, 0, [[0, K.rgba(K.mix('#ffd9b0', '#8dffc4', green * 0.8), 0.20)], [0.1, 'rgba(255,220,180,0.05)'], [0.28, 'rgba(255,220,180,0)'], [0.8, 'rgba(255,200,150,0)'], [0.93, 'rgba(255,190,140,0.05)'], [1, 'rgba(255,190,140,0.15)']]);
      c.fill();
      c.strokeStyle = 'rgba(255,214,170,0.26)'; c.lineWidth = 1.2; c.stroke(); c.restore();
      c.save(); c.lineCap = 'round';
      c.strokeStyle = K.rgba(K.mix('#fff0dc', '#b6ffd8', green * 0.7), 0.30); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - TW + 9, DOME - 6); c.lineTo(cx - TW + 9, TUBE_B - 26); c.stroke();
      c.strokeStyle = 'rgba(255,240,220,0.12)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - TW + 15, DOME + 6); c.lineTo(cx - TW + 15, TUBE_B - 60); c.stroke();
      c.strokeStyle = 'rgba(255,225,190,0.13)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + TW - 8, DOME + 10); c.lineTo(cx + TW - 8, TUBE_B - 30); c.stroke();
      c.strokeStyle = 'rgba(255,240,220,0.34)'; c.lineWidth = 2.4; c.beginPath(); c.arc(cx, DOME, TW - 8, -2.75, -2.05); c.stroke();
      c.restore();
      // sealed tip
      c.save(); c.fillStyle = 'rgba(40,28,20,0.9)'; c.strokeStyle = 'rgba(255,214,170,0.26)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(cx - 6.5, TOP + 2); c.quadraticCurveTo(cx - 4, TOP - 14, cx, TOP - 16); c.quadraticCurveTo(cx + 4, TOP - 14, cx + 6.5, TOP + 2); c.fill(); c.stroke(); c.restore();
      // socket collar on the base
      K.rect(cx - 52, TUBE_B - 13, 104, 16, K.grad(cx - 52, 0, cx + 52, 0, [[0, '#0b0806'], [0.2, '#4a3828'], [0.45, '#241a12'], [0.85, '#3a2b1e'], [1, '#090705']]));
      K.rect(cx - 52, TUBE_B - 13, 104, 1.2, 'rgba(255,190,120,0.5)');
      K.rect(cx - 52, TUBE_B + 1, 104, 2.4, 'rgba(0,0,0,0.6)');
    });

    // light gathering over the whole row
    K.glow(960, 540, 560, '#ff6a1a', 0.14);
    centres.forEach((cx) => K.glow(cx, GY + GH / 2, 74, '#ff8a3a', 0.22));

    /* ---------- a few things left on the bench ---------- */
    // power lead trailing off to the right
    K.wire(BX1 - 2, BASE_B - 22, 1560, 742, 22, '#060403', 6); K.wire(1560, 742, 1930, 726, -10, '#060403', 6);
    K.wire(BX1 - 2, BASE_B - 24, 1560, 740, 22, 'rgba(255,150,80,0.16)', 1.2);
    // screwdriver
    (() => {
      const c = K.ctx; c.save(); c.translate(1120, 824); c.rotate(-0.07);
      K.blur(5, () => { c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(-4, 6, 236, 9); });
      c.fillStyle = K.grad(0, -3, 0, 3, [[0, '#8a7a66'], [0.5, '#4a4036'], [1, '#1c1814']]); c.fillRect(0, -2.6, 132, 5.2);
      c.fillStyle = K.grad(0, -10, 0, 10, [[0, '#6e1f12'], [0.35, '#4a140b'], [1, '#1a0704']]); c.beginPath(); c.roundRect(128, -9.5, 98, 19, 8); c.fill();
      c.fillStyle = 'rgba(255,170,120,0.25)'; c.fillRect(138, -7, 78, 1.6);
      c.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 5; i++) c.fillRect(146 + i * 14, -9.5, 2, 19);
      c.restore();
    })();
    // loose components: resistors and a capacitor
    const resistor = (x, y, rot, bands) => {
      const c = K.ctx; c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(-30, 5, 60, 3);
      c.fillStyle = '#8f8674'; c.fillRect(-32, -0.7, 64, 1.4);
      c.fillStyle = K.grad(0, -5, 0, 5, [[0, '#b08a58'], [1, '#4d3a22']]); c.beginPath(); c.roundRect(-13, -5, 26, 10, 4); c.fill();
      bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(-9 + i * 5.5, -5, 2.6, 10); });
      c.restore();
    };
    resistor(640, 806, 0.22, ['#7a2a14', '#1a1410', '#b8651c']); resistor(712, 838, -0.3, ['#1a1410', '#7a2a14', '#c9a13a']); resistor(596, 850, 0.06, ['#b8651c', '#b8651c', '#1a1410']);
    (() => {
      const c = K.ctx, x = 800, y = 812;
      K.blur(5, () => K.rect(x - 16, y + 2, 44, 8, 'rgba(0,0,0,0.6)'));
      c.save(); c.fillStyle = K.grad(x - 13, 0, x + 13, 0, [[0, '#0c0806'], [0.3, '#4a3320'], [0.6, '#24170d'], [1, '#080504']]); c.fillRect(x - 13, y - 34, 26, 38);
      c.beginPath(); c.ellipse(x, y + 4, 13, 4, 0, 0, TAU); c.fill();
      c.fillStyle = '#6b5236'; c.beginPath(); c.ellipse(x, y - 34, 13, 4, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(230,200,160,0.3)'; c.fillRect(x + 5, y - 31, 3, 33);
      c.fillStyle = 'rgba(255,150,80,0.3)'; c.fillRect(x - 12, y - 32, 1.4, 34);
      c.restore();
    })();

    /* ---------- lacquer reflection on the bench ---------- */
    const src = K.ctx.canvas, s = K.s;
    (() => {
      const c = K.ctx; c.save(); c.beginPath(); c.rect(BX0 - 80, BASE_B + 1, BX1 - BX0 + 160, EDGE - BASE_B - 1); c.clip();
      K.layer(() => {
        const c2 = K.ctx; c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0);
        c2.translate(0, BASE_B * s); c2.scale(1, -0.62); c2.translate(0, -BASE_B * s);
        c2.drawImage(src, 0, 0, src.width, BASE_B * s, 0, 0, src.width, BASE_B * s); c2.restore();
        c2.globalCompositeOperation = 'destination-in';
        const g = c2.createLinearGradient(0, BASE_B, 0, EDGE); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.75, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c2.fillStyle = g; c2.fillRect(0, 0, W, H);
        const g2 = c2.createLinearGradient(BX0 - 80, 0, BX1 + 80, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.1, 'rgba(0,0,0,1)'); g2.addColorStop(0.9, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
        c2.fillStyle = g2; c2.fillRect(0, 0, W, H);
      }, { alpha: 0.5, blur: 5, blend: 'screen' });
      c.restore();
    })();

    /* ---------- bench front edge, and the dark under it ---------- */
    K.rect(0, EDGE, W, H - EDGE, K.grad(0, EDGE, 0, H, [[0, '#0c0705'], [0.2, '#060403'], [1, '#020101']]));
    K.rect(0, EDGE, W, 2, K.grad(0, 0, W, 0, [[0, 'rgba(255,150,80,0)'], [0.3, 'rgba(255,150,80,0.12)'], [0.5, 'rgba(255,170,100,0.32)'], [0.7, 'rgba(255,150,80,0.12)'], [1, 'rgba(255,150,80,0)']]));
    K.rect(0, EDGE + 2, W, 10, 'rgba(0,0,0,0.5)');

    // dust in the glow
    K.particles({ n: 80, x0: 430, x1: 1490, y0: 120, y1: 700, size: [0.5, 1.4], colors: ['#ffb070', '#ffd9b0'], alpha: [0.05, 0.35], seed: 21 });

    K.finish({ tint: '#7a3a12', tintA: 0.2, sides: 0.4, vignette: 0.6, grain: 0.1 });
  },
});
