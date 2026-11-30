WP.register('07-wolf-moon', {
  title: 'Wolf Moon',
  mood: 'The Witcher — a lone hunter\'s night: pale moon, two blades, crows',
  accent: '#E1152C',
  seed: 7,
  draw(K) {
    const { W, H } = K;
    K.sky([[0, '#05060d'], [0.38, '#0e1122'], [0.62, '#1d1830'], [0.78, '#33202f'], [1, '#1a1018']]);
    K.stars({ n: 620, seed: 2, y1: 640, color: '#e9e4ff' });
    K.glow(960, 470, 760, '#7a3b4a', 0.28);
    K.moon(960, 430, 252, { color: '#f4e7cb', shade: '#bfa285', glow: '#ffd9b0', glowA: 0.3, seed: 4 });

    // thin cloud bars crossing the moon
    K.cloud({ x: 760, y: 500, w: 900, h: 26, color: '#241a2c', alpha: 0.75, seed: 3, n: 30, puff: [14, 34], blur: 7 });
    K.cloud({ x: 1250, y: 330, w: 700, h: 20, color: '#2a1f33', alpha: 0.6, seed: 5, n: 24, puff: [10, 26], blur: 8 });

    // far ranges
    K.ridge({ base: 720, amp: 210, freq: 0.0021, oct: 6, seed: 11, ridged: true, fill: ['#2a2238', '#191626'] });
    K.fog({ y: 700, h: 90, color: '#5d4a63', alpha: 0.28, seed: 2 });
    const mid = K.ridge({ base: 800, amp: 170, freq: 0.0032, oct: 5, seed: 23, ridged: true, fill: ['#17141f', '#0e0c14'] });
    K.forest({ yf: mid, n: 150, h: [16, 44], fill: '#0e0c14', seed: 4 });

    // a village far below, right of centre
    K.skyline({ base: 842, x0: 1180, x1: 1470, seed: 9, w: [14, 26], h: [10, 24], gap: [2, 10], style: 'village', fill: '#0b0a10', bottom: 846,
      windows: { color: '#ffb35c', p: 0.5, size: [2, 2.4], gx: 6, gy: 7, pad: 3, alpha: [0.5, 1] } });
    K.glow(1320, 836, 190, '#ff9a4a', 0.12);
    K.fog({ y: 850, h: 70, color: '#4a3550', alpha: 0.3, seed: 6 });

    // the crag
    const ink = '#06060a';
    K.poly([[560, 1090], [640, 960], [700, 930], [742, 860], [800, 838], [838, 770], [884, 748], [912, 690], [948, 668], [1004, 664], [1030, 700], [1072, 716], [1100, 778], [1160, 800], [1196, 872], [1262, 900], [1300, 968], [1390, 1000], [1440, 1090], [1500, 1220], [520, 1220]], ink, { y: -104 });
    // rim light on the crag
    K.poly([[912, 690], [948, 668], [1004, 664], [1030, 700], [1010, 696], [990, 676], [950, 680]], K.rgba('#f4e7cb', 0.16), { y: -104 });

    // wolf, howling
    const wolf = [[128, 220], [128, 212], [119, 170], [123, 130], [118, 100], [128, 80], [149, 55], [135, 64], [161, 31], [156, 24], [127, 48], [118, 51], [111, 40], [99, 24], [97, 50], [84, 70], [70, 100], [50, 140], [33, 180], [25, 200], [2, 211], [10, 220], [60, 220], [98, 220], [101, 214], [85, 197], [98, 176], [106, 181], [112, 212], [112, 220]];
    K.poly(wolf, ink, { x: 886, y: 379, scale: 0.84 });

    // two swords planted in the rock (steel and silver)
    const sword = (x, y, len, rot, glint) => {
      const c = K.ctx; c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = ink; c.fillRect(-2, -len, 4, len); c.fillRect(-13, -len - 3, 26, 4); c.fillRect(-1.6, -len - 24, 3.2, 22);
      c.beginPath(); c.arc(0, -len - 26, 3.4, 0, K.TAU); c.fill();
      c.fillStyle = K.rgba(glint, 0.5); c.fillRect(0.6, -len + 4, 1, len * 0.7); c.restore();
    };
    sword(806, 742, 104, -0.2, '#f4e7cb'); sword(842, 676, 96, 0.14, '#cfe0ff');

    // crows
    K.birds({ n: 9, x: 1210, y: 330, spread: [210, 130], size: [7, 15], color: '#08080c', seed: 12 });
    K.birds({ n: 4, x: 700, y: 250, spread: [120, 70], size: [5, 10], color: '#0c0b12', seed: 5 });

    // framing trees + foreground
    K.deadTree(150, 1090, 800, ink, 3, { depth: 6, lean: 0.08 });
    K.deadTree(1790, 1090, 860, ink, 8, { depth: 6, lean: -0.1 });
    K.deadTree(380, 1090, 440, ink, 14, { depth: 5 });
    K.ridge({ base: 1070, amp: 90, freq: 0.006, oct: 4, seed: 31, fill: ink });
    K.particles({ n: 60, y0: 560, y1: 1000, size: [0.6, 1.6], colors: ['#ffd9b0'], alpha: [0.08, 0.35], seed: 4 });

    K.finish({ tint: '#5a1f2e', tintA: 0.22, sides: 0.34, vignette: 0.55, grain: 0.1 });
  },
});
