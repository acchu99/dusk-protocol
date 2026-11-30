WP.register('19-after-school', {
  title: 'After School',
  mood: 'Horimiya — an empty classroom at golden hour, the last light lying across the floor',
  accent: '#FF9668',
  seed: 19,
  draw(K) {
    const { W, H } = K;
    // one-point perspective: the window wall faces us
    const VX = 960, VY = 470, WL = 400, WR = 1520, CT = 196, FL = 700;
    const WX0 = 448, WY0 = 250, WY1 = 596, UW = 244, UG = 16, NU = 4;      // window band: 4 units
    const SX = 1092, SY = 430;                                            // the sun, low over the town
    const ink = '#0d080f';

    K.sky([[0, '#0a070c'], [1, '#0a070c']]);

    /* ---------- the view outside ---------- */
    {
      const c = K.ctx; c.save(); c.beginPath(); c.rect(WX0, WY0, (UW + UG) * NU - UG, WY1 - WY0); c.clip();
      c.fillStyle = K.grad(0, WY0, 0, VY + 6, [[0, '#3f5a78'], [0.3, '#7d6490'], [0.56, '#d0787c'], [0.8, '#f5a070'], [1, '#ffd098']]); c.fillRect(WX0, WY0, W, WY1 - WY0);
      K.glow(SX, SY, 520, '#ffb070', 0.5);
      K.cloud({ x: 640, y: 352, w: 520, h: 34, color: ['#f3a184', '#8d5f8e'], alpha: 0.8, seed: 3, n: 26, puff: [12, 34], blur: 4 });
      K.cloud({ x: 1330, y: 322, w: 460, h: 30, color: ['#ee9a86', '#84608f'], alpha: 0.75, seed: 6, n: 24, puff: [11, 30], blur: 4 });
      K.cloud({ x: 980, y: 392, w: 420, h: 16, color: ['#ffc892', '#d47c7c'], alpha: 0.8, seed: 9, n: 20, puff: [7, 18], blur: 3 });
      K.cloud({ x: 560, y: 428, w: 330, h: 12, color: ['#ffc490', '#d9807a'], alpha: 0.7, seed: 12, n: 16, puff: [6, 14], blur: 3 });
      K.glow(SX, SY, 150, '#ffe2b0', 0.85); K.circle(SX, SY, 23, '#fff3d6'); K.glow(SX, SY, 60, '#ffffff', 0.5);
      K.birds({ n: 5, x: 800, y: 318, spread: [90, 26], size: [4, 8], color: '#5a3a5c', seed: 4, lw: 1.4 });
      // town falling away below eye level: far hills, then roofs, nearer and darker
      K.ridge({ base: VY + 8, amp: 46, freq: 0.004, oct: 4, seed: 15, fill: ['#b0647a', '#a05a76'], x0: WX0, x1: 1480 });
      K.fog({ y: VY + 4, h: 26, color: '#ffc59a', alpha: 0.4, seed: 2, blur: 14, x0: 400, x1: 1500, n: 10 });
      K.skyline({ base: VY + 30, x0: WX0 - 10, x1: 1490, seed: 5, w: [8, 26], h: [3, 14], gap: [0, 3], style: 'plain', fill: ['#8f4d6c', '#7c4264'] });
      K.skyline({ base: VY + 62, x0: WX0 - 10, x1: 1490, seed: 7, w: [14, 34], h: [8, 26], gap: [0, 5], style: 'village', fill: ['#6a3558', '#58294c'],
        windows: { color: '#ffd08a', p: 0.12, size: [1.8, 2.2], gx: 6, gy: 7, pad: 3, alpha: [0.5, 0.95] } });
      K.fog({ y: VY + 60, h: 30, color: '#ff9f7a', alpha: 0.22, seed: 5, blur: 14, x0: 400, x1: 1500, n: 10 });
      K.skyline({ base: VY + 104, x0: WX0 - 10, x1: 1490, seed: 9, w: [30, 96], h: [12, 46], gap: [0, 6], style: 'plain', fill: ['#48203f', '#3a1834'],
        windows: { color: '#ffc57a', p: 0.14, size: [2.6, 3.2], gx: 10, gy: 11, pad: 6, alpha: [0.5, 0.95] } });
      {                                                  // a few tree crowns between the roofs
        const r = K.rng(17); c.fillStyle = '#3a1834';
        for (let i = 0; i < 9; i++) { const tx = r.range(WX0, 1470), ty = VY + r.range(74, 96); for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(tx + r.range(-12, 12), ty + r.range(-7, 7), r.range(6, 11), 0, K.TAU); c.fill(); } c.fillRect(tx - 14, ty, 28, 40); }
      }
      // a utility pole and its wires out there
      c.fillStyle = '#3a1834'; c.fillRect(1296, VY - 36, 4, 170); c.fillRect(1280, VY - 28, 36, 3); c.fillRect(1284, VY - 14, 28, 2.4);
      [-14, 0, 14].forEach((d, i) => { K.wire(1298 + d, VY - 27, 1500, VY - 60 + i * 5, 8, '#3a1834', 1); K.wire(1298 + d, VY - 27, 900, VY + 30 + i * 4, 10, '#4a2040', 1); });
      c.restore();
    }

    /* ---------- the room shell ---------- */
    const persp = (x, yAtWall) => VY + (yAtWall - VY) * (VX - x) / (VX - WL);          // y on the left wall for a height given at the corner
    {
      const c = K.ctx;
      // back wall with the window openings cut out
      c.fillStyle = K.grad(0, CT, 0, FL, [[0, '#231521'], [0.75, '#1c111c'], [1, '#150c15']]);
      c.beginPath(); c.rect(WL, CT, WR - WL, FL - CT);
      for (let i = 0; i < NU; i++) c.rect(WX0 + i * (UW + UG), WY0, UW, WY1 - WY0);
      c.fill('evenodd');
      // ceiling
      c.fillStyle = K.grad(0, 0, 0, CT, [[0, '#0b070c'], [1, '#1c1119']]);
      c.beginPath(); c.moveTo(WL, CT); c.lineTo(WR, CT); c.lineTo(W, persp(0, CT)); c.lineTo(W, 0); c.lineTo(0, 0); c.lineTo(0, persp(0, CT)); c.closePath(); c.fill();
      [-1, 1].forEach((d) => {                          // unlit ceiling lamps
        c.fillStyle = 'rgba(255,214,190,0.045)';
        [150, 420].forEach((o) => { const q = (k) => [VX + d * o * k, VY - (VY - CT) * k]; const a = q(1.12), b = q(1.9), b2 = [VX + d * (o + 16) * 1.9, b[1]], a2 = [VX + d * (o + 16) * 1.12, a[1]]; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...b2); c.lineTo(...a2); c.closePath(); c.fill(); });
      });
      // side walls
      const sideWall = (d) => {
        const xe = d < 0 ? 0 : W, xc = d < 0 ? WL : WR;
        c.fillStyle = K.grad(xe, 0, xc, 0, [[0, '#0c070d'], [1, '#22141f']]);
        c.beginPath(); c.moveTo(xc, CT); c.lineTo(xe, persp(0, CT)); c.lineTo(xe, persp(0, FL)); c.lineTo(xc, FL); c.closePath(); c.fill();
      };
      sideWall(-1); sideWall(1);
      // notice board on the left wall, blackboard on the right (a hint of teal)
      const quad = (xa, xb, yt, yb, fill) => {
        const m = (x) => (x > VX ? W - x : x);
        c.fillStyle = fill; c.beginPath(); c.moveTo(xa, persp(m(xa), yt)); c.lineTo(xb, persp(m(xb), yt)); c.lineTo(xb, persp(m(xb), yb)); c.lineTo(xa, persp(m(xa), yb)); c.closePath(); c.fill();
      };
      quad(70, 330, 300, 510, '#1d1220'); quad(84, 320, 308, 502, '#2a1a26');
      quad(1570, 1880, 286, 520, '#150d18');
      quad(1582, 1868, 294, 510, K.grad(1582, 0, 1868, 0, [[0, '#1b4442'], [0.5, '#123030'], [1, '#0b1f20']]));
      quad(1570, 1880, 520, 528, '#3a2430');
      // floor
      c.fillStyle = K.grad(0, FL, 0, H, [[0, '#3b2230'], [0.3, '#2a1824'], [1, '#120a13']]);
      c.beginPath(); c.moveTo(WL, FL); c.lineTo(WR, FL); c.lineTo(W, persp(0, FL)); c.lineTo(W, H); c.lineTo(0, H); c.lineTo(0, persp(0, FL)); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(8,4,10,0.28)'; c.lineWidth = 1.2;                              // floorboards
      for (let d = -1500; d <= 1500; d += 75) { c.beginPath(); c.moveTo(VX + d, FL); c.lineTo(VX + d * (H - VY) / (FL - VY), H); c.stroke(); }
    }

    /* ---------- window frames, sill, curtain rail ---------- */
    {
      const c = K.ctx, frame = '#140c15';
      for (let i = 0; i < NU; i++) {
        const x = WX0 + i * (UW + UG);
        c.fillStyle = frame;
        c.fillRect(x - 1, WY0 - 1, UW + 2, 6); c.fillRect(x - 1, WY0, 6, WY1 - WY0); c.fillRect(x + UW - 5, WY0, 6, WY1 - WY0);
        c.fillRect(x + UW / 2 - 2.5, WY0, 5, WY1 - WY0); c.fillRect(x, WY0 + 92, UW, 5);
        c.fillStyle = 'rgba(255,196,150,0.35)';         // light catching the frame edges
        c.fillRect(x + 5, WY0 + 5, 1.2, WY1 - WY0 - 5); c.fillRect(x + UW / 2 + 2.5, WY0 + 5, 1.2, WY1 - WY0 - 5);
      }
      c.fillStyle = '#2a1820'; c.fillRect(WL + 20, WY1, WR - WL - 40, 9);
      c.fillStyle = 'rgba(255,190,140,0.6)'; c.fillRect(WX0 - 6, WY1, (UW + UG) * NU - UG + 12, 1.8);
      c.fillStyle = frame; c.fillRect(WL + 20, WY0 - 12, WR - WL - 40, 4);               // curtain rail
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(WL, FL - 16, WR - WL, 16);             // skirting
      // a small plant on the sill
      const px = 1356, py = WY1;
      c.fillStyle = frame; c.beginPath(); c.moveTo(px - 11, py - 20); c.lineTo(px + 11, py - 20); c.lineTo(px + 8, py); c.lineTo(px - 8, py); c.closePath(); c.fill();
      [[-0.9, 30], [-0.45, 40], [0, 46], [0.4, 38], [0.85, 30], [-1.3, 20], [1.25, 20]].forEach(([a, l]) => {
        c.save(); c.translate(px, py - 20); c.rotate(a); c.beginPath(); c.ellipse(0, -l / 2, 4.6, l / 2, 0, 0, K.TAU); c.fill(); c.restore();
      });
    }
    K.glow(SX, SY, 700, '#ff9a5a', 0.2);                // bloom spilling over the frames

    /* ---------- light bars across the floor ---------- */
    const P = (x, y) => [SX + (x - SX) * (y - VY) / (FL - VY), y];      // floor point for wall-x, along the sun's direction
    K.layer(() => {
      const c = K.ctx, y0 = 724, y1 = H + 40;
      for (let i = 0; i < NU; i++) for (let j = 0; j < 2; j++) {
        const xa = WX0 + i * (UW + UG) + (j ? UW / 2 + 4 : 6), xb = xa + UW / 2 - 10;
        c.fillStyle = K.grad(0, y0, 0, H, [[0, 'rgba(255,176,104,0.95)'], [0.35, 'rgba(255,150,96,0.62)'], [1, 'rgba(240,120,100,0.2)']]);
        c.beginPath(); c.moveTo(...P(xa, y0)); c.lineTo(...P(xb, y0)); c.lineTo(...P(xb, y1)); c.lineTo(...P(xa, y1)); c.closePath(); c.fill();
      }
      c.globalCompositeOperation = 'destination-out';   // shadow of the transom
      c.fillStyle = 'rgba(0,0,0,0.8)'; c.fillRect(0, 880, W, 13);
    }, { alpha: 0.6, blend: 'screen', blur: 1.6 });
    K.layer(() => {                                      // hazy shafts in the air
      const c = K.ctx;
      for (let i = 0; i < NU; i++) {
        const xa = WX0 + i * (UW + UG), xb = xa + UW, g = c.createLinearGradient(0, WY0, 0, H);
        g.addColorStop(0, 'rgba(255,190,130,0.0)'); g.addColorStop(0.25, 'rgba(255,180,120,0.5)'); g.addColorStop(1, 'rgba(255,160,110,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(xa, WY0 + 60); c.lineTo(xb, WY0 + 60); c.lineTo(...P(xb, H)); c.lineTo(...P(xa, H)); c.closePath(); c.fill();
      }
    }, { alpha: 0.13, blend: 'screen', blur: 22 });

    /* ---------- the curtain, lifting on the draught ---------- */
    K.layer(() => {
      const c = K.ctx;
      c.fillStyle = K.grad(440, 0, 760, 0, [[0, '#a8626a'], [0.3, '#f0a98a'], [0.62, '#ffd3a2'], [1, '#e89a86']]);
      c.beginPath(); c.moveTo(444, 240); c.lineTo(606, 240); c.bezierCurveTo(612, 380, 660, 520, 748, 628);
      c.quadraticCurveTo(724, 660, 692, 652); c.quadraticCurveTo(664, 646, 640, 660); c.quadraticCurveTo(615, 674, 588, 662);
      c.quadraticCurveTo(560, 650, 536, 666); c.quadraticCurveTo(510, 680, 486, 664); c.quadraticCurveTo(466, 654, 444, 666); c.closePath(); c.fill();
      c.save(); c.clip(); c.lineCap = 'round';
      const folds = [[466, 465, 452, 486, 664], [496, 500, 516, 536, 666], [528, 540, 568, 588, 662], [558, 580, 618, 640, 660], [584, 610, 668, 692, 652]];
      c.filter = `blur(${5 * K.s}px)`;
      folds.forEach(([x0, x1, x2, x3, yb]) => {
        c.strokeStyle = 'rgba(110,50,70,0.5)'; c.lineWidth = 15; c.beginPath(); c.moveTo(x0, 240); c.bezierCurveTo(x1, 380, x2, 520, x3, yb); c.stroke();
        c.strokeStyle = 'rgba(255,238,206,0.45)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x0 + 15, 240); c.bezierCurveTo(x1 + 17, 380, x2 + 20, 520, x3 + 24, yb); c.stroke();
      });
      c.filter = 'none';
      c.fillStyle = K.grad(0, 240, 0, 690, [[0, 'rgba(60,24,44,0.55)'], [0.3, 'rgba(60,24,44,0.1)'], [0.75, 'rgba(60,24,44,0)'], [1, 'rgba(60,24,44,0.3)']]); c.fillRect(430, 236, 340, 470);
      c.restore();
    }, { alpha: 0.9 });
    {                                                  // its tied-back twin on the right
      const c = K.ctx;
      c.fillStyle = K.grad(1420, 0, 1480, 0, [[0, '#8a4a5a'], [0.5, '#c9806f'], [1, '#6a3448']]);
      c.beginPath(); c.moveTo(1416, 240); c.lineTo(1476, 240); c.lineTo(1476, 640); c.quadraticCurveTo(1462, 628, 1444, 640);
      c.quadraticCurveTo(1470, 520, 1458, 452); c.quadraticCurveTo(1434, 360, 1416, 240); c.closePath(); c.fill();
      c.fillStyle = '#3a1c2c'; c.fillRect(1453, 446, 25, 7);
    }

    /* ---------- desks and chairs ---------- */
    const rowDefs = [
      { y: 752, sc: 1.22, xs: [530, 716, 1250, 1436], tone: '#160d16' },
      { y: 850, sc: 1.65, xs: [420, 668, 1370, 1620], tone: '#100a11' },
      { y: 1004, sc: 2.3, xs: [250, 590, 1530, 1870], tone: '#0a060b' },
    ];
    K.layer(() => {                                      // long shadows thrown toward us
      const c = K.ctx; c.fillStyle = 'rgba(10,4,12,0.9)';
      rowDefs.forEach(({ y, sc, xs }) => xs.forEach((x) => {
        const xa = x - 108 * sc, xb = x + 40 * sc, y1 = y + 150 * sc, k = (y1 - VY) / (y - VY);
        c.beginPath(); c.moveTo(xa, y - 2); c.lineTo(xb, y - 2); c.lineTo(SX + (xb - SX) * k, y1); c.lineTo(SX + (xa - SX) * k, y1); c.closePath(); c.fill();
      }));
    }, { alpha: 0.5, blur: 7 });
    const deskSet = (x, y, sc, tone) => {
      const c = K.ctx; c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = tone;
      // chair (left of the desk, facing right)
      c.fillRect(-104, -70, 47, 5); c.fillRect(-102, -66, 4, 66); c.fillRect(-63, -66, 4, 66); c.fillRect(-102, -27, 42, 3);
      c.fillRect(-106, -3, 12, 3); c.fillRect(-67, -3, 12, 3);
      c.beginPath(); c.moveTo(-104, -68); c.lineTo(-109, -138); c.lineTo(-105, -138); c.lineTo(-100, -68); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-112, -142); c.lineTo(-105.5, -142); c.lineTo(-103.5, -108); c.lineTo(-110, -108); c.closePath(); c.fill();
      // desk
      c.fillRect(-37, -118, 78, 6); c.fillRect(-32, -112, 68, 15); c.fillRect(-30, -98, 4, 98); c.fillRect(30, -98, 4, 98);
      c.fillRect(-30, -36, 64, 3); c.fillRect(-36, -3, 16, 3); c.fillRect(24, -3, 16, 3);
      // light skimming the tops
      c.fillStyle = 'rgba(255,198,140,0.8)'; c.fillRect(-37, -118, 78, 1.5 / Math.sqrt(sc) + 0.4);
      c.fillStyle = 'rgba(255,198,140,0.45)'; c.fillRect(-104, -70, 47, 1.1); c.fillRect(-112, -142, 6.5, 1.1);
      c.restore();
    };
    rowDefs.forEach(({ y, sc, xs, tone }, i) => {
      xs.forEach((x) => deskSet(x, y, sc, tone));
      if (i < 2) K.fog({ y: y + 30, h: 40, color: '#ff9a6a', alpha: 0.05, seed: 30 + i, blur: 30 });
    });

    /* ---------- air ---------- */
    K.particles({ n: 90, x0: 440, x1: 1500, y0: 300, y1: 980, size: [0.6, 1.8], colors: ['#ffd9b0', '#ffc090', '#fff0d8'], alpha: [0.12, 0.7], glow: 4, seed: 41 });
    K.rect(0, 860, W, 220, K.grad(0, 860, 0, 1080, [[0, 'rgba(8,4,9,0)'], [0.6, 'rgba(8,4,9,0.5)'], [1, 'rgba(8,4,9,0.78)']]));
    K.finish({ tint: '#ff8a6a', tintA: 0.1, sides: 0.34, vignette: 0.56, grain: 0.09 });
  },
});
