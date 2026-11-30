WP.register('01-vigil', {
  title: 'Vigil',
  mood: 'The Dark Knight Rises — night rain over a gothic city, one searchlight on the clouds',
  accent: '#F0A03A',
  seed: 1,
  draw(K) {
    const { W, H } = K;
    K.sky([[0, '#03050a'], [0.3, '#08101c'], [0.58, '#122033'], [0.76, '#1d3048'], [1, '#182536']]);

    // low cloud ceiling, lit from below by the city
    K.fog({ y: 90, h: 260, color: '#1a2638', alpha: 0.9, seed: 3, n: 22, blur: 46 });
    K.fog({ y: 250, h: 150, color: '#2a3b55', alpha: 0.42, seed: 8, n: 16, blur: 40 });
    K.cloud({ x: 1080, y: 250, w: 1000, h: 60, color: '#22324a', alpha: 0.55, seed: 4, n: 34, puff: [30, 80], blur: 16 });
    K.cloud({ x: 520, y: 330, w: 760, h: 40, color: '#1e2d44', alpha: 0.5, seed: 9, n: 26, puff: [22, 60], blur: 16 });
    K.cloud({ x: 1540, y: 360, w: 700, h: 40, color: '#1e2d44', alpha: 0.45, seed: 12, n: 24, puff: [22, 60], blur: 16 });
    K.glow(960, 800, 900, '#35506f', 0.4);

    // the searchlight: a soft cone from behind the centre towers to a plain disc on the cloud base
    const SX = 1060, SY = 800, DX = 1216, DY = 212, RX = 122, RY = 46;
    const beam = (x, y, dx, dy, rx, alpha, blur) => K.layer(() => {
      const c = K.ctx, g = c.createLinearGradient(x, y, dx, dy);
      g.addColorStop(0, 'rgba(214,230,255,0.95)'); g.addColorStop(0.45, 'rgba(190,214,250,0.42)'); g.addColorStop(1, 'rgba(190,214,250,0.3)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(dx - rx, dy); c.lineTo(dx + rx, dy); c.lineTo(x + 5, y); c.closePath(); c.fill();
    }, { alpha, blend: 'screen', blur });
    beam(SX, SY, DX, DY, RX * 0.92, 0.46, 6);
    beam(SX, SY, DX, DY, RX * 0.45, 0.2, 14);
    K.layer(() => {
      const c = K.ctx; c.fillStyle = '#dce9ff';
      c.beginPath(); c.ellipse(DX, DY, RX, RY, -0.05, 0, K.TAU); c.fill();
    }, { alpha: 0.42, blend: 'screen', blur: 15 });
    K.layer(() => {
      const c = K.ctx; c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(DX - 6, DY + 2, RX * 0.72, RY * 0.66, -0.05, 0, K.TAU); c.fill();
    }, { alpha: 0.3, blend: 'screen', blur: 22 });
    K.glow(DX, DY, 420, '#8fb0e0', 0.2);
    // cloud wisps drifting across the lit patch
    K.cloud({ x: DX - 110, y: DY + 50, w: 300, h: 16, color: '#16233a', alpha: 0.5, seed: 17, n: 16, puff: [12, 24], blur: 10 });
    K.cloud({ x: DX + 130, y: DY - 40, w: 220, h: 12, color: '#182740', alpha: 0.3, seed: 19, n: 12, puff: [10, 20], blur: 10 });
    // a second, far-off beam for depth
    K.layer(() => {
      const c = K.ctx, g = c.createLinearGradient(1392, 760, 1300, 300);
      g.addColorStop(0, 'rgba(200,220,255,0.7)'); g.addColorStop(1, 'rgba(200,220,255,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(1390, 760); c.lineTo(1276, 300); c.lineTo(1322, 300); c.lineTo(1394, 760); c.fill();
    }, { alpha: 0.12, blend: 'screen', blur: 8 });

    // skyline, far to near; tallest in the centre
    const peak = (t) => 0.42 + 0.72 * Math.exp(-Math.pow((t - 0.5) / 0.2, 2));
    K.skyline({ base: 770, seed: 11, w: [26, 62], h: [90, 250], gap: [0, 3], style: 'gothic', profile: peak, fill: ['#2a3f5c', '#243650'],
      windows: { color: '#f2b25e', p: 0.1, size: [2, 3], gx: 8, gy: 11, alpha: [0.15, 0.45] } });
    K.fog({ y: 760, h: 130, color: '#3f5a7d', alpha: 0.4, seed: 5 });
    K.skyline({ base: 820, seed: 23, w: [34, 78], h: [130, 330], gap: [0, 4], style: 'gothic', profile: peak, fill: ['#1b2b43', '#17243a'],
      windows: { color: '#f5b257', p: 0.17, size: [2.4, 3.6], gx: 9, gy: 12, alpha: [0.25, 0.75] } });
    K.fog({ y: 830, h: 120, color: '#35506f', alpha: 0.34, seed: 14 });

    // three hero towers: stepped art-deco shafts with crowns and spires
    const reds = [];
    const tower = (cx, base, w, h, sd, o = {}) => {
      const c = K.ctx, r = K.rng(sd), top = base - h;
      c.save();
      c.fillStyle = K.grad(0, top - w * 2, 0, base + 60, [[0, o.top || '#0c1524'], [1, o.bot || '#142033']]);
      c.fillRect(cx - w / 2, top, w, h + 300);
      // buttress shoulders
      c.fillRect(cx - w / 2 - w * 0.16, top + h * 0.34, w * 0.17, h); c.fillRect(cx + w / 2 - 1, top + h * 0.34, w * 0.17, h);
      c.fillRect(cx - w / 2 - w * 0.3, top + h * 0.6, w * 0.15, h); c.fillRect(cx + w / 2 + w * 0.15, top + h * 0.6, w * 0.15, h);
      // setbacks
      let sw = w, sy = top; const steps = o.steps || 3;
      for (let i = 1; i <= steps; i++) {
        const nw = w * (1 - i * 0.2), sh = w * (0.3 + 0.12 * i); sy -= sh; c.fillRect(cx - nw / 2, sy, nw, sh + 1);
        c.fillRect(cx - sw / 2, sy + sh - 9, 4, 10); c.fillRect(cx + sw / 2 - 4, sy + sh - 9, 4, 10); sw = nw;
      }
      // crown + spire
      const ch = w * (o.crown || 0.95); c.beginPath(); c.moveTo(cx - sw / 2, sy); c.lineTo(cx - sw * 0.12, sy - ch); c.lineTo(cx + sw * 0.12, sy - ch); c.lineTo(cx + sw / 2, sy); c.fill();
      c.fillRect(cx - sw / 2, sy - 8, 3, 9); c.fillRect(cx + sw / 2 - 3, sy - 8, 3, 9);
      const sp = w * (o.spire || 0.9); c.fillRect(cx - 1.4, sy - ch - sp, 2.8, sp + 2);
      // windows in vertical piers
      const gx = 9, cols = Math.floor((w - 12) / gx), ox = cx - (cols * gx - (gx - 3.4)) / 2;
      for (let i = 0; i < cols; i++) {
        let lit = r() < 0.5;
        for (let y = top + 12; y < base - 4; y += 12) {
          if (r() < 0.16) lit = !lit;
          if (lit && r() < 0.62) { c.fillStyle = K.rgba(r.pick(['#ffbe63', '#ffbe63', '#ffd494', '#f79a3e']), r.range(0.3, 0.95)); c.fillRect(ox + i * gx, y, 3.4, 5.4); }
        }
      }
      // a few lit slots in the crown
      for (let i = -1; i <= 1; i++) { c.fillStyle = K.rgba('#ffca7a', 0.55); c.fillRect(cx + i * sw * 0.2 - 1, sy + 8, 2, w * 0.2); }
      c.restore();
      reds.push([cx, sy - ch - sp]);
    };
    tower(792, 880, 86, 330, 31, { steps: 2, spire: 0.7 });
    tower(1146, 880, 96, 286, 37, { steps: 2, crown: 0.7, spire: 0.6 });
    tower(962, 880, 112, 400, 41, { steps: 3, crown: 0.9, spire: 0.75, top: '#0a121f' });
    K.glow(962, 720, 380, '#ffa94d', 0.04);

    K.fog({ y: 890, h: 110, color: '#2f4662', alpha: 0.42, seed: 21 });
    K.glow(960, 900, 620, '#f0a04a', 0.14);

    // near blocks, low in the centre so the towers read
    const dip = (t) => 0.55 + 0.6 * Math.pow(Math.abs(2 * t - 1), 1.5);
    const near = K.skyline({ base: 950, seed: 52, w: [46, 104], h: [70, 190], gap: [0, 5], style: 'gothic', profile: dip, fill: ['#0c1422', '#090f1a'],
      windows: { colors: ['#ffb650', '#ffb650', '#ffd08a', '#f08f38'], p: 0.2, size: [3, 4.6], gx: 10, gy: 13, alpha: [0.3, 0.95] } });
    K.fog({ y: 960, h: 90, color: '#263a54', alpha: 0.4, seed: 33 });

    // aircraft warning lights
    const red = (x, y, k = 1) => { K.glow(x, y, 46 * k, '#ff2a36', 0.5); K.glow(x, y, 12 * k, '#ff5a5a', 0.9); K.circle(x, y, 2 * k, '#ffd0c8'); };
    reds.forEach(([x, y]) => red(x, y - 1));
    red(602, near.find((b) => b.x + b.w > 602).top - 2, 0.8);
    red(1352, 594, 0.6); red(498, 640, 0.55); red(1588, 668, 0.5); red(258, 700, 0.5);

    // rain behind the foreground
    K.rain({ n: 900, angle: 0.16, len: [10, 30], color: '#bcd3f5', alpha: [0.03, 0.14], seed: 2, width: [0.5, 1] });

    // foreground rooftop: parapet, water tower, stone finial
    const ink = '#04070c', rim = 'rgba(150,185,235,0.28)';
    K.rect(-10, 998, W + 20, 100, ink); K.rect(-10, 986, W + 20, 14, '#060a11');
    K.rect(-10, 986, W + 20, 1.6, rim);
    {
      const c = K.ctx;
      // water tower, left of centre
      const wx = 486, wb = 986; c.save(); c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round';
      [-36, -12, 12, 36].forEach((d) => { c.beginPath(); c.moveTo(wx + d * 1.12, wb); c.lineTo(wx + d, wb - 78); c.stroke(); });
      c.lineWidth = 1.8; c.beginPath(); c.moveTo(wx - 39, wb - 8); c.lineTo(wx + 37, wb - 70); c.moveTo(wx + 39, wb - 8); c.lineTo(wx - 37, wb - 70); c.stroke();
      c.fillRect(wx - 46, wb - 84, 92, 7);
      c.fillRect(wx - 41, wb - 176, 82, 94);
      c.beginPath(); c.moveTo(wx - 47, wb - 174); c.lineTo(wx, wb - 216); c.lineTo(wx + 47, wb - 174); c.closePath(); c.fill();
      c.fillRect(wx - 1.5, wb - 228, 3, 14);
      c.fillStyle = 'rgba(150,185,235,0.13)'; c.fillRect(wx - 43, wb - 150, 86, 2); c.fillRect(wx - 43, wb - 118, 86, 2);
      c.fillStyle = 'rgba(150,185,235,0.2)'; c.fillRect(wx + 37, wb - 174, 2, 92);
      c.beginPath(); c.moveTo(wx + 47, wb - 174); c.lineTo(wx, wb - 216); c.lineTo(wx + 3, wb - 216); c.lineTo(wx + 47, wb - 177); c.fill();
      c.restore();
      // stone finial on the ledge corner, right
      const fx = 1430, fb = 986; c.save(); c.fillStyle = ink;
      c.fillRect(fx - 34, fb - 16, 68, 18); c.fillRect(fx - 26, fb - 30, 52, 16); c.fillRect(fx - 17, fb - 96, 34, 68);
      c.fillRect(fx - 22, fb - 104, 44, 10);
      c.beginPath(); c.moveTo(fx - 15, fb - 102); c.lineTo(fx, fb - 178); c.lineTo(fx + 15, fb - 102); c.closePath(); c.fill();
      c.beginPath(); c.arc(fx, fb - 180, 5.5, 0, K.TAU); c.fill(); c.fillRect(fx - 1, fb - 196, 2, 14);
      c.fillStyle = 'rgba(150,185,235,0.2)'; c.fillRect(fx - 17, fb - 96, 1.6, 66);
      c.beginPath(); c.moveTo(fx - 15, fb - 102); c.lineTo(fx, fb - 178); c.lineTo(fx - 12, fb - 102); c.fill();
      c.restore();
      // parapet blocks
      c.save(); c.fillStyle = ink;
      for (let x = -20; x < W + 20; x += 148) c.fillRect(x, 976, 40, 12);
      c.fillStyle = rim; for (let x = -20; x < W + 20; x += 148) c.fillRect(x, 976, 40, 1.4);
      c.restore();
    }

    // near rain + wet haze
    K.rain({ n: 520, angle: 0.16, len: [26, 70], color: '#d3e2ff', alpha: [0.04, 0.2], seed: 6, width: [0.7, 1.5] });
    K.fog({ y: 640, h: 300, color: '#3a5578', alpha: 0.1, seed: 44, n: 10, blur: 60 });

    K.finish({ tint: '#2f5f9a', tintA: 0.16, sides: 0.32, vignette: 0.55, grain: 0.1 });
  },
});
