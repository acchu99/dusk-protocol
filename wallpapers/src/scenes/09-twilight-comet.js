WP.register('09-twilight-comet', {
  title: 'Twilight Comet',
  mood: 'Your Name — kataware-doki: a comet splitting over a crater lake town',
  accent: '#FF7A90',
  seed: 9,
  draw(K) {
    const { W, H } = K;
    K.sky([[0, '#070b24'], [0.22, '#14205a'], [0.42, '#3b3a8c'], [0.56, '#8a4f9a'], [0.66, '#e0708a'], [0.72, '#f7a878'], [1, '#f7a878']], { y1: 980 });
    K.stars({ n: 700, seed: 3, y1: 520, color: '#eaf0ff', max: 1.6 });

    // comet: main body + split fragment, each with a long tail
    const tail = (hx, hy, ang, len, width, colA, colB, alpha) => K.layer(() => {
      const c = K.ctx, ex = hx + Math.cos(ang) * len, ey = hy + Math.sin(ang) * len;
      const g = c.createLinearGradient(hx, hy, ex, ey); g.addColorStop(0, colA); g.addColorStop(0.35, K.rgba(colB, 0.55)); g.addColorStop(1, K.rgba(colB, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(hx, hy);
      c.quadraticCurveTo((hx + ex) / 2 - Math.sin(ang) * width * 0.4, (hy + ey) / 2 + Math.cos(ang) * width * 0.4, ex - Math.sin(ang) * width, ey + Math.cos(ang) * width);
      c.lineTo(ex + Math.sin(ang) * width, ey - Math.cos(ang) * width);
      c.quadraticCurveTo((hx + ex) / 2 + Math.sin(ang) * width * 0.4, (hy + ey) / 2 - Math.cos(ang) * width * 0.4, hx, hy); c.fill();
    }, { alpha, blend: 'screen', blur: 5 });
    tail(1010, 318, -0.50, 1250, 120, '#ffffff', '#7fc4ff', 0.75);
    tail(1010, 318, -0.60, 1050, 60, '#ffffff', '#ff9ad0', 0.55);
    tail(1010, 318, -0.50, 620, 16, '#ffffff', '#ffffff', 0.9);
    tail(905, 420, -0.36, 760, 34, '#ffffff', '#ffc0a8', 0.6);
    tail(905, 420, -0.36, 360, 7, '#ffffff', '#ffffff', 0.85);
    K.glow(1010, 318, 150, '#bfe2ff', 0.9); K.circle(1010, 318, 5, '#fff');
    K.glow(905, 420, 90, '#ffd9c7', 0.8); K.circle(905, 420, 3.2, '#fff');
    K.particles({ n: 46, x0: 930, y0: 150, x1: 1500, y1: 430, size: [0.5, 1.6], colors: ['#fff', '#cfe6ff', '#ffd0e4'], alpha: [0.3, 0.9], glow: 5, seed: 8 });

    // sunset clouds
    K.cloud({ x: 420, y: 640, w: 900, h: 70, color: ['#ffb08a', '#b05a90'], alpha: 0.8, seed: 2, n: 34, puff: [22, 64], blur: 5 });
    K.cloud({ x: 1500, y: 610, w: 820, h: 60, color: ['#ffc09a', '#a8548f'], alpha: 0.75, seed: 6, n: 30, puff: [20, 58], blur: 5 });
    K.cloud({ x: 980, y: 560, w: 520, h: 28, color: ['#f59aa6', '#7b4a96'], alpha: 0.6, seed: 9, n: 20, puff: [12, 30], blur: 6 });
    K.glow(960, 720, 900, '#ffb37a', 0.35);

    // crater rim mountains
    K.ridge({ base: 722, amp: 150, freq: 0.0024, oct: 5, seed: 12, ridged: true, fill: ['#5b4a8e', '#3a2f6b'] });
    K.ridge({ base: 730, amp: 96, freq: 0.004, oct: 5, seed: 20, fill: ['#3a2f66', '#2a2352'] });

    // the lake
    K.reflect({ y: 728, h: 250, alpha: 0.72, squash: 0.62, ripple: 4, seed: 3, tint: [[0, 'rgba(30,26,74,0.25)'], [1, 'rgba(14,12,40,0.7)']] });
    K.rect(0, 726, W, 3, 'rgba(255,214,190,0.35)');
    // town lights on the far shore
    const r = K.rng(5);
    for (let i = 0; i < 260; i++) {
      const cl = r.pick([520, 700, 1180, 1330, 1420]), x = cl + r.range(-110, 110) * r(), y = 724 - r() * r() * 26;
      K.circle(x, y, r.range(0.7, 1.5), K.rgba(r.pick(['#ffd08a', '#ffe6b8', '#ff9f6b']), r.range(0.5, 1)));
    }
    K.glow(640, 722, 220, '#ffb070', 0.22); K.glow(1320, 722, 240, '#ffb070', 0.22);

    // near shore hills, high at the sides and low in the middle
    const bowl = (t) => 0.2 + 0.8 * Math.pow(Math.abs(2 * t - 1), 1.6);
    const hill = K.ridge({ base: 1010, amp: 360, freq: 0.0028, oct: 4, seed: 41, shape: bowl, fill: ['#221c4a', '#120f2c'] });
    K.forest({ yf: hill, n: 120, h: [26, 70], fill: '#120f2c', seed: 6 });
    const near = K.ridge({ base: 1040, amp: 190, freq: 0.0022, oct: 4, seed: 52, shape: (t) => 0.55 + 0.45 * Math.pow(Math.abs(2 * t - 1), 2), fill: ['#0e0b22', '#070614'] });

    // two small figures on the ridge, apart
    const person = (x, h, skirt) => {
      const y = near(x) + 2, c = K.ctx; c.save(); c.fillStyle = '#060512';
      c.beginPath(); c.arc(x, y - h + h * 0.09, h * 0.09, 0, K.TAU); c.fill();
      c.beginPath(); c.moveTo(x - h * 0.11, y - h * 0.8); c.lineTo(x + h * 0.11, y - h * 0.8);
      if (skirt) { c.lineTo(x + h * 0.15, y - h * 0.36); c.lineTo(x - h * 0.15, y - h * 0.36); }
      else { c.lineTo(x + h * 0.09, y - h * 0.42); c.lineTo(x - h * 0.09, y - h * 0.42); }
      c.closePath(); c.fill();
      c.fillRect(x - h * 0.075, y - h * 0.44, h * 0.06, h * 0.45); c.fillRect(x + h * 0.015, y - h * 0.44, h * 0.06, h * 0.45); c.restore();
    };
    person(870, 46, true); person(1052, 50, false);

    K.particles({ n: 70, y0: 600, y1: 1040, size: [0.6, 1.8], colors: ['#ffd9c2', '#ffc0d8'], alpha: [0.1, 0.5], seed: 14 });
    K.finish({ tint: '#ff7ab0', tintA: 0.1, sides: 0.3, vignette: 0.5, grain: 0.09 });
  },
});
