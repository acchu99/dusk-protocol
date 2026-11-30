WP.register('12-seaside-crossing', {
  title: 'Seaside Crossing',
  mood: 'Rascal Does Not Dream — a coast-road level crossing at dusk, one red lamp blinking at the sea',
  accent: '#FF8FA3',
  seed: 12,
  draw(K) {
    const { W, H } = K;
    const HZ = 600, SUNX = 1030, SUNY = 558;
    const gauss = (r) => (r() + r() + r() - 1.5) / 1.5;

    /* ---------- sky ---------- */
    K.sky([[0, '#14133a'], [0.22, '#2a2764'], [0.44, '#5b4a9c'], [0.62, '#a66aa8'], [0.78, '#e2848f'], [0.92, '#fbb088'], [1, '#ffcf9c']], { y1: HZ });
    K.stars({ n: 260, seed: 3, y1: 300, color: '#f0eaff', max: 1.3, alpha: [0.1, 0.7] });
    K.glow(SUNX, SUNY, 760, '#ff9d7a', 0.32);

    // long thin dusk clouds, lit from below
    K.cloud({ x: 520, y: 430, w: 980, h: 34, color: ['#c97aa6', '#5d4a94'], alpha: 0.62, seed: 2, n: 34, puff: [14, 40], blur: 7 });
    K.cloud({ x: 1480, y: 372, w: 820, h: 30, color: ['#b873a8', '#544590'], alpha: 0.55, seed: 5, n: 30, puff: [12, 36], blur: 8 });
    K.cloud({ x: 1150, y: 492, w: 620, h: 20, color: ['#ffb894', '#c2709c'], alpha: 0.6, seed: 8, n: 24, puff: [9, 24], blur: 5 });
    K.cloud({ x: 300, y: 528, w: 560, h: 18, color: ['#f7a590', '#a8649e'], alpha: 0.5, seed: 11, n: 22, puff: [8, 22], blur: 5 });

    // a young moon following the sun down
    K.glow(1300, 216, 70, '#ffe0d0', 0.16);
    K.layer(() => {
      const c = K.ctx; c.fillStyle = '#fff1dc'; c.beginPath(); c.arc(1306, 214, 19, 0, K.TAU); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(1314, 209, 18.5, 0, K.TAU); c.fill();
    });

    // the sun, low over the water
    K.glow(SUNX, SUNY, 230, '#ffd9a8', 0.75);
    K.circle(SUNX, SUNY, 30, '#fff0d2');
    K.glow(SUNX, SUNY, 70, '#ffffff', 0.5);

    /* ---------- horizon: island with a lighthouse, far headland ---------- */
    const far = '#6b5194';
    const isle = K.ridge({ base: HZ + 2, bottom: HZ + 2, amp: 96, freq: 0.0075, oct: 4, gain: 0.45, seed: 33, x0: 300, x1: 860, step: 2, fill: [far, '#7a5a9a'],
      shape: (t) => Math.pow(Math.sin(Math.PI * K.clamp(t)), 0.9) * (0.55 + 0.45 * Math.exp(-Math.pow((t - 0.5) / 0.2, 2))) });
    K.ridge({ base: HZ + 2, bottom: HZ + 2, amp: 16, freq: 0.02, oct: 3, seed: 34, x0: 880, x1: 950, step: 2, fill: far, shape: (t) => Math.sin(Math.PI * K.clamp(t)) });
    {                                                  // lighthouse
      const c = K.ctx, lx = 596, ly = isle(596) + 2;
      c.fillStyle = '#5a427f';
      c.beginPath(); c.moveTo(lx - 3.6, ly); c.lineTo(lx - 2.4, ly - 36); c.lineTo(lx + 2.4, ly - 36); c.lineTo(lx + 3.6, ly); c.closePath(); c.fill();
      c.fillRect(lx - 4, ly - 38, 8, 2.4); c.fillRect(lx - 2.2, ly - 44, 4.4, 6);
      c.beginPath(); c.moveTo(lx - 3.2, ly - 44); c.lineTo(lx, ly - 49); c.lineTo(lx + 3.2, ly - 44); c.closePath(); c.fill();
      K.layer(() => {                                  // faint sweeping beam
        const cc = K.ctx, g = cc.createLinearGradient(lx, ly - 41, lx - 330, ly - 70);
        g.addColorStop(0, 'rgba(255,244,214,0.9)'); g.addColorStop(1, 'rgba(255,244,214,0)');
        cc.fillStyle = g; cc.beginPath(); cc.moveTo(lx, ly - 41); cc.lineTo(lx - 330, ly - 96); cc.lineTo(lx - 330, ly - 44); cc.closePath(); cc.fill();
      }, { alpha: 0.2, blur: 5, blend: 'screen' });
      K.glow(lx, ly - 41, 46, '#fff2cc', 0.9); K.circle(lx, ly - 41, 1.9, '#fffbe8');
      const r = K.rng(9);
      for (let i = 0; i < 16; i++) K.circle(r.range(400, 780), HZ - r.range(1, 12), r.range(0.6, 1.1), K.rgba('#ffd9a0', r.range(0.4, 0.9)));
    }
    // headland curving in from the right
    K.ridge({ base: HZ + 2, bottom: HZ + 2, amp: 170, freq: 0.005, oct: 4, gain: 0.45, seed: 37, x0: 1400, x1: W + 10, step: 2, fill: ['#5a4488', '#6a4f92'], shape: (t) => Math.pow(K.clamp(t), 1.25) });
    {
      const r = K.rng(10);
      for (let i = 0; i < 26; i++) { const x = r.range(1500, 1920); K.circle(x, HZ - r.range(1, 6 + (x - 1500) * 0.1), r.range(0.6, 1.2), K.rgba('#ffd9a0', r.range(0.4, 0.9))); }
    }
    K.fog({ y: HZ - 4, h: 30, color: '#ffc7a0', alpha: 0.2, seed: 4, blur: 22 });

    /* ---------- the sea ---------- */
    const SEA1 = 748;
    {
      const c = K.ctx;
      c.fillStyle = K.grad(0, HZ, 0, SEA1, [[0, '#f0a08e'], [0.12, '#c97c9c'], [0.5, '#6f52a0'], [1, '#33295f']]); c.fillRect(0, HZ, W, SEA1 - HZ);
      K.glow(SUNX, HZ, 520, '#ffb48a', 0.3);
      const r = K.rng(14); c.save(); c.lineCap = 'round';
      for (let i = 0; i < 420; i++) {                  // swell lines
        const t = Math.pow(r(), 0.8), y = HZ + 3 + t * (SEA1 - HZ - 4), l = r.range(14, 90) * (0.35 + t);
        const x = r.range(-40, W + 40), dark = r() < 0.55;
        c.strokeStyle = dark ? K.rgba('#2a2158', r.range(0.08, 0.3)) : K.rgba('#ffc9c0', r.range(0.05, 0.22)); c.lineWidth = 0.8 + t * 1.2;
        c.beginPath(); c.moveTo(x - l / 2, y); c.lineTo(x + l / 2, y); c.stroke();
      }
      c.restore();
    }
    K.layer(() => {                                    // sun path
      const c = K.ctx, r = K.rng(15);
      const g = c.createLinearGradient(0, HZ, 0, SEA1); g.addColorStop(0, 'rgba(255,214,170,0.75)'); g.addColorStop(1, 'rgba(255,170,130,0.12)');
      c.fillStyle = g; c.beginPath(); c.moveTo(SUNX - 26, HZ); c.lineTo(SUNX + 26, HZ); c.lineTo(SUNX + 120, SEA1); c.lineTo(SUNX - 120, SEA1); c.closePath();
      c.save(); c.filter = `blur(${12 * K.s}px)`; c.fill(); c.restore();
      c.lineCap = 'round';
      for (let i = 0; i < 300; i++) {
        const t = Math.pow(r(), 0.85), y = HZ + 2 + t * (SEA1 - HZ - 3), half = 16 + t * 96, x = SUNX + gauss(r) * half, l = (5 + t * 44) * r.range(0.4, 1);
        c.strokeStyle = K.rgba(r.pick(['#fff0d2', '#ffd3a6', '#ffe4c0']), r.range(0.3, 0.95)); c.lineWidth = 1 + t * 1.6;
        c.beginPath(); c.moveTo(x - l / 2, y); c.lineTo(x + l / 2, y); c.stroke();
      }
    }, { alpha: 0.85, blend: 'screen' });
    K.rect(0, HZ - 0.5, W, 1.5, 'rgba(255,225,200,0.4)');
    K.birds({ n: 6, x: 860, y: 470, spread: [150, 44], size: [5, 10], color: '#2a2158', seed: 6, lw: 1.5 });

    /* ---------- shore: sea wall, coast road, the line ---------- */
    const ink = '#0b0920', dusk = '#191536';
    K.rect(0, SEA1 - 6, W, 30, K.grad(0, SEA1 - 6, 0, SEA1 + 24, [[0, '#2c2358'], [1, '#1c1740']]));     // sea wall + far kerb
    K.rect(0, SEA1 - 7, W, 1.6, 'rgba(255,190,170,0.3)');
    {                                                  // guard rail along the wall
      const c = K.ctx; c.fillStyle = '#17123a';
      c.fillRect(0, SEA1 - 20, W, 2.4); c.fillRect(0, SEA1 - 13, W, 1.6);
      for (let x = 14; x < W; x += 46) c.fillRect(x, SEA1 - 20, 2.4, 16);
    }
    // ballast bed and rails
    K.rect(0, SEA1 + 20, W, 52, K.grad(0, SEA1 + 20, 0, SEA1 + 72, [[0, '#1d1840'], [1, '#141030']]));
    {
      const c = K.ctx;
      for (let x = -6; x < W; x += 17) { c.fillStyle = 'rgba(8,6,24,0.5)'; c.fillRect(x, SEA1 + 32, 7, 30); }   // sleepers
      const rail = (y, lw) => {
        c.fillStyle = '#0e0b26'; c.fillRect(0, y, W, lw + 2.2);
        const g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(210,160,200,0.25)'); g.addColorStop(SUNX / W - 0.14, 'rgba(255,190,170,0.5)'); g.addColorStop(SUNX / W, 'rgba(255,236,206,1)'); g.addColorStop(SUNX / W + 0.14, 'rgba(255,190,170,0.5)'); g.addColorStop(1, 'rgba(210,160,200,0.25)');
        c.fillStyle = g; c.fillRect(0, y, W, lw);
      };
      rail(SEA1 + 36, 1.6); rail(SEA1 + 56, 2);
    }

    /* ---------- the road, falling toward the sea ---------- */
    const VPX = 960, k = 0.8, RY0 = SEA1 + 2;          // road half-width = k * (y - HZ)
    const hw = (y) => k * (y - HZ);
    {
      const c = K.ctx;
      K.rect(0, SEA1 + 72, W, H - SEA1 - 72, K.grad(0, SEA1 + 72, 0, H, [[0, '#120e2c'], [1, '#080616']]));  // verges
      c.fillStyle = K.grad(0, RY0, 0, H, [[0, '#2a2252'], [0.3, '#1e1942'], [1, '#0d0a20']]);
      c.beginPath(); c.moveTo(VPX - hw(RY0), RY0); c.lineTo(VPX + hw(RY0), RY0); c.lineTo(VPX + hw(H), H); c.lineTo(VPX - hw(H), H); c.closePath(); c.fill();
      // rails set into the crossing deck
      const deck = (y, lw) => { c.fillStyle = 'rgba(255,214,190,0.75)'; c.fillRect(VPX - hw(y), y, hw(y) * 2, lw); };
      c.fillStyle = '#231c48'; c.fillRect(VPX - hw(SEA1 + 46), SEA1 + 26, hw(SEA1 + 46) * 2, 42);
      deck(SEA1 + 36, 1.6); deck(SEA1 + 56, 2);
      // low sun sheen down the tarmac
      K.layer(() => {
        const cc = K.ctx, g = cc.createLinearGradient(0, RY0, 0, 1010); g.addColorStop(0, 'rgba(255,170,140,0.9)'); g.addColorStop(1, 'rgba(255,170,140,0)');
        cc.fillStyle = g; cc.beginPath(); cc.moveTo(SUNX - 40, RY0); cc.lineTo(SUNX + 40, RY0); cc.lineTo(SUNX + 190, 1010); cc.lineTo(SUNX - 150, 1010); cc.closePath(); cc.fill();
      }, { alpha: 0.2, blur: 26, blend: 'screen' });
      // markings: edge lines, stop line, centre dashes
      c.strokeStyle = 'rgba(214,190,240,0.2)'; c.lineWidth = 2.2;
      [-0.93, 0.93].forEach((m) => { c.beginPath(); c.moveTo(VPX + m * hw(SEA1 + 74), SEA1 + 74); c.lineTo(VPX + m * hw(H), H); c.stroke(); });
      c.fillStyle = 'rgba(224,204,246,0.26)';
      c.beginPath(); c.moveTo(VPX - hw(856) * 0.93, 856); c.lineTo(VPX - 4, 856); c.lineTo(VPX - 4, 866); c.lineTo(VPX - hw(866) * 0.93, 866); c.closePath(); c.fill();
      for (let i = 0; i < 4; i++) {
        const y0 = 884 + i * 52 + i * i * 6, y1 = y0 + 24 + i * 7, w0 = (y0 - HZ) * 0.012, w1 = (y1 - HZ) * 0.012;
        c.globalAlpha = 1 - i * 0.2; c.beginPath(); c.moveTo(VPX - w0, y0); c.lineTo(VPX + w0, y0); c.lineTo(VPX + w1, y1); c.lineTo(VPX - w1, y1); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
    }

    /* ---------- overhead line: poles + catenary ---------- */
    const POLES = [-380, 500, 1380, 2260], PB = SEA1 + 26;
    {
      const c = K.ctx;
      const span = (xa, xb) => {
        K.wire(xa, 408, xb, 408, 9, ink, 1.3);                       // feeder
        K.wire(xa, 466, xb, 466, 15, ink, 1.5);                      // messenger
        K.line(xa, 502, xb, 502, ink, 1.7);                          // contact wire
        c.save(); c.strokeStyle = ink; c.lineWidth = 1;
        for (let i = 1; i < 11; i++) { const t = i / 11, x = K.lerp(xa, xb, t), y = 466 + 60 * t * (1 - t); c.beginPath(); c.moveTo(x, y); c.lineTo(x, 502); c.stroke(); }
        c.restore();
      };
      for (let i = 0; i < POLES.length - 1; i++) span(POLES[i], POLES[i + 1]);
      POLES.forEach((x) => {
        c.fillStyle = ink;
        c.beginPath(); c.moveTo(x - 5.5, PB); c.lineTo(x - 3.6, 392); c.lineTo(x + 3.6, 392); c.lineTo(x + 5.5, PB); c.closePath(); c.fill();
        c.fillRect(x - 22, 405, 44, 4);                              // feeder crossarm
        c.fillRect(x - 21, 398, 3, 8); c.fillRect(x + 18, 398, 3, 8);
        c.save(); c.strokeStyle = ink; c.lineWidth = 2.4; c.lineCap = 'round';   // cantilever bracket
        c.beginPath(); c.moveTo(x, 452); c.lineTo(x + 30, 466); c.moveTo(x, 510); c.lineTo(x + 30, 466); c.moveTo(x, 510); c.lineTo(x + 26, 502); c.stroke(); c.restore();
        c.fillRect(x - 9, PB - 6, 18, 8);
      });
    }

    /* ---------- crossing furniture ---------- */
    const AMBER = '#e2b65a';
    const stripes = (x, y, w, h, n, a = 0.6) => { const c = K.ctx; c.fillStyle = K.rgba(AMBER, a); const sw = w / (n * 2 - 1); for (let i = 0; i < n; i++) c.fillRect(x + i * 2 * sw, y, sw, h); };
    const gate = (x, base, dir, sc) => {               // lowered half-barrier; dir = +1 arm reaches right
      const c = K.ctx; c.save(); c.translate(x, base); c.scale(dir * sc, sc);
      c.fillStyle = ink; c.fillRect(-5, -66, 10, 68); c.fillRect(-9, -76, 18, 26); c.fillRect(-26, -66, 20, 7);   // post, drive box, counterweight
      c.fillRect(-12, 0, 24, 4);
      c.save(); c.translate(0, -62); c.rotate(0.022);
      c.fillStyle = '#17122e'; c.fillRect(0, -2.6, 178, 5.2);
      stripes(8, -2.6, 166, 5.2, 7, 0.62);
      c.restore();
      c.restore();
      [0.42, 0.82].forEach((t) => { const lx = x + dir * 178 * sc * t, ly = base - 62 * sc + 178 * sc * t * 0.022 + 5; K.glow(lx, ly, 18, '#ff4a3a', 0.8); K.circle(lx, ly, 1.8, '#ffb0a0'); });
    };
    const signal = (x, base, sc, lit) => {
      const c = K.ctx; c.save(); c.translate(x, base); c.scale(sc, sc);
      c.fillStyle = ink; c.fillRect(-3.6, -272, 7.2, 274); c.fillRect(-10, 0, 20, 5);
      stripes(-3.6, -92, 7.2, 88, 1, 0); c.fillStyle = K.rgba(AMBER, 0.55); for (let i = 0; i < 4; i++) c.fillRect(-3.6, -88 + i * 22, 7.2, 11);
      // crossbuck
      [0.58, -0.58].forEach((a) => {
        c.save(); c.translate(0, -246); c.rotate(a); c.fillStyle = '#17122e'; c.fillRect(-40, -5, 80, 10);
        c.fillStyle = K.rgba(AMBER, 0.6); for (let i = 0; i < 4; i++) c.fillRect(-36 + i * 20, -5, 10, 10);
        c.restore();
      });
      c.fillStyle = ink; c.beginPath(); c.arc(0, -246, 6, 0, K.TAU); c.fill();
      // lamp bar
      c.fillRect(-27, -190, 54, 5);
      [-25, 25].forEach((lx) => {
        c.fillStyle = ink; c.beginPath(); c.arc(lx, -188, 15.5, 0, K.TAU); c.fill();
        c.fillStyle = '#3a0f1c'; c.beginPath(); c.arc(lx, -188, 9, 0, K.TAU); c.fill();
        c.fillStyle = ink; c.beginPath(); c.arc(lx, -191, 13, Math.PI * 1.08, Math.PI * 1.92); c.lineTo(lx + 11, -202); c.lineTo(lx - 11, -202); c.closePath(); c.fill();   // hood
      });
      c.fillRect(-7, -164, 14, 20);                                   // bell box
      c.restore();
      if (lit != null) {
        const lx = x + lit * 25 * sc, ly = base - 188 * sc;
        K.glow(lx, ly, 190, '#ff3340', 0.36); K.glow(lx, ly, 56, '#ff5a48', 0.85);
        K.circle(lx, ly, 9 * sc, '#ff4b3e'); K.circle(lx - 1, ly - 1, 4.6 * sc, '#ffd9c8');
      }
    };
    // far side (seen from behind, smaller), then near side
    signal(1164, SEA1 + 22, 0.8, null);
    K.glow(1164 - 20, SEA1 + 22 - 150, 60, '#ff3340', 0.22);
    gate(VPX + hw(SEA1 + 20) + 16, SEA1 + 22, -1, 0.74);
    gate(VPX - hw(SEA1 + 78) - 20, SEA1 + 80, 1, 1);
    signal(VPX - hw(SEA1 + 84) - 52, SEA1 + 86, 1, -1);
    {                                                  // low wire fence beside the line
      const c = K.ctx; c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 1;
      const run = (xa, xb) => { for (let x = xa; x <= xb; x += 44) c.fillRect(x, SEA1 + 62, 2.6, 24); [66, 74].forEach((dy) => { c.beginPath(); c.moveTo(xa, SEA1 + dy); c.lineTo(xb, SEA1 + dy); c.stroke(); }); };
      run(-10, 660); run(1240, W + 10);
    }

    {                                                  // roadside mirror + grass along the verges
      const c = K.ctx, mx = 1262, my = SEA1 + 96;
      c.fillStyle = ink; c.fillRect(mx - 2.4, my - 150, 4.8, 152);
      c.fillStyle = '#c9772e'; c.beginPath(); c.arc(mx, my - 150, 19, 0, K.TAU); c.fill();
      c.fillStyle = K.grad(0, my - 166, 0, my - 134, [[0, '#8a6aa8'], [0.55, '#f0a090'], [0.6, '#3a2f66'], [1, '#1c1740']]); c.beginPath(); c.arc(mx, my - 150, 15.5, 0, K.TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(mx - 5, my - 157, 5, 2.4, -0.6, 0, K.TAU); c.fill();
      const r = K.rng(71); c.strokeStyle = '#0b0920'; c.lineCap = 'round';
      const tuft = (x, y, sc) => { const n = r.int(4, 7); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + r.range(-0.7, 0.7), l = r.range(8, 24) * sc; c.lineWidth = r.range(1, 1.8) * sc; c.beginPath(); c.moveTo(x + r.range(-4, 4) * sc, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y - l * 0.7, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } };
      for (let i = 0; i < 70; i++) { const x = r.range(300, 1640); if (Math.abs(x - VPX) < hw(SEA1 + 90) + 10) continue; tuft(x, SEA1 + 88 + r.range(-3, 3), 0.9); }
      for (let i = 0; i < 60; i++) { const y = r.range(SEA1 + 100, H), side = r() < 0.5 ? -1 : 1, x = VPX + side * (hw(y) + r.range(4, 60) * (y - HZ) / 200), sc = (y - HZ) / 220; tuft(x, y, sc); }
    }

    /* ---------- foreground framing: hedges, a roof, a utility pole ---------- */
    const dark = '#080616';
    {
      const c = K.ctx;
      // house on the left
      c.fillStyle = dark;
      c.beginPath(); c.moveTo(-20, 668); c.lineTo(150, 584); c.lineTo(338, 676); c.lineTo(338, 690); c.lineTo(312, 684); c.lineTo(312, 960); c.lineTo(-20, 960); c.closePath(); c.fill();
      c.fillRect(214, 560, 16, 60); c.fillRect(100, 520, 2, 90); c.fillRect(84, 536, 34, 2); c.fillRect(90, 548, 22, 2);
      K.rect(214, 730, 44, 52, '#ffbf78'); K.rect(235, 730, 2.4, 52, dark); K.rect(214, 754, 44, 2.4, dark);
      K.glow(236, 756, 120, '#ffac5c', 0.3);
      // utility pole on the right
      const px = 1668;
      c.fillStyle = dark; c.fillRect(px - 5, 300, 10, 700); c.fillRect(px - 44, 330, 88, 5); c.fillRect(px - 32, 362, 64, 4.4);
      c.fillRect(px + 8, 420, 16, 34); [-40, -14, 14, 40].forEach((d) => c.fillRect(px + d - 1.5, 322, 3, 9));
      [-40, -14, 14, 40].forEach((d, i) => K.wire(px + d, 324, 2100, 250 + i * 14, 26, dark, 1.3));
      [-28, 28].forEach((d, i) => K.wire(px + d, 362, 2100, 330 + i * 12, 22, dark, 1.2));
      K.wire(px, 440, 2000, 640, 30, dark, 1.2);
    }
    K.ridge({ base: 1100, amp: 520, freq: 0.011, oct: 4, gain: 0.55, seed: 61, fill: dark, x0: -10, x1: 640, shape: (t) => Math.pow(1 - t, 1.25) });
    K.ridge({ base: 1100, amp: 470, freq: 0.012, oct: 4, gain: 0.55, seed: 67, fill: dark, x0: 1300, x1: W + 10, shape: (t) => Math.pow(t, 1.3) });

    K.particles({ n: 50, y0: 520, y1: 1000, size: [0.6, 1.6], colors: ['#ffd9c2', '#ffc0d8'], alpha: [0.08, 0.4], seed: 14 });
    K.finish({ tint: '#ff7a9a', tintA: 0.1, sides: 0.32, vignette: 0.52, grain: 0.09 });
  },
});
