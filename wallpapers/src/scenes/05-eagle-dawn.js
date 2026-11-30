WP.register('05-eagle-dawn', {
  title: 'Eagle Dawn',
  mood: 'Assassin\'s Creed — first light over a city of domes: one eagle, one empty perch',
  accent: '#E9A23B',
  seed: 5,
  draw(K) {
    const { W, H } = K;
    const HZ = 664;                                   // horizon line
    K.sky([[0, '#030c14'], [0.22, '#071d2b'], [0.40, '#0c3a4b'], [0.52, '#1d5f69'], [0.60, '#6a8a70'], [0.645, '#c9a258'], [0.675, '#f0be62'], [1, '#f0be62']], { y1: 984 });
    K.stars({ n: 300, seed: 2, y1: 400, color: '#dff3ff', max: 1.3, alpha: [0.1, 0.7] });

    // the light breaking behind the dome
    K.glow(960, HZ, 980, '#f2b24e', 0.33);
    K.glow(960, HZ, 520, '#ffd27a', 0.55);
    K.rays({ x: 960, y: HZ + 10, n: 12, len: 980, a0: -2.92, a1: -0.22, width: [0.018, 0.06], color: '#ffe2a6', alpha: 0.11, blur: 20, seed: 4 });
    K.glow(960, HZ - 6, 190, '#fff3c8', 0.95);

    // long cloud bars, teal above and lit gold from beneath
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
    const bar = (x, y, w, h, sd, a, lit) => { streak(x, y, w, h, '#123846', a, sd, 9, -0.012); streak(x + 20, y + h * 0.42, w * 0.9, h * 0.34, '#f0b060', a * lit, sd + 1, 6, -0.012); };
    bar(450, 520, 900, 40, 3, 0.8, 0.8);
    bar(1490, 468, 860, 36, 7, 0.75, 0.75);
    bar(1150, 398, 520, 20, 11, 0.6, 0.5);
    bar(700, 322, 460, 16, 15, 0.5, 0.3);
    bar(1560, 250, 520, 18, 19, 0.45, 0.15);
    bar(300, 210, 480, 18, 23, 0.4, 0.12);

    // far hills and the hazy far city
    K.ridge({ base: HZ + 8, amp: 58, freq: 0.0019, oct: 4, seed: 12, fill: ['#c79a55', '#d9ad62'] });
    K.skyline({ base: HZ + 12, seed: 21, w: [7, 20], h: [5, 22], gap: [0, 2], style: 'domes', fill: '#b98c4f', bottom: 720 });
    K.fog({ y: HZ + 22, h: 34, color: '#f3cd86', alpha: 0.5, seed: 2, blur: 22 });
    K.skyline({ base: 704, seed: 33, w: [12, 30], h: [12, 44], gap: [0, 3], style: 'domes', fill: ['#96693c', '#b38650'], bottom: 760 });
    K.fog({ y: 716, h: 36, color: '#eec27a', alpha: 0.42, seed: 5, blur: 26 });

    // ---- the great cathedral ----
    const stone = '#50301c', stoneLo = '#86592f';
    const cathedral = (cx, B) => {
      const c = K.ctx; c.save();
      c.fillStyle = K.grad(0, B - 300, 0, B + 20, [[0, '#3f2415'], [0.7, stone], [1, stoneLo]]);
      // nave and aisles
      c.fillRect(cx - 250, B - 52, 400, 80);
      c.beginPath(); c.moveTo(cx - 256, B - 52); c.lineTo(cx - 240, B - 66); c.lineTo(cx - 96, B - 66); c.lineTo(cx - 96, B - 52); c.fill();
      c.fillRect(cx - 118, B - 84, 236, 100);
      // apse half-domes either side of the drum
      [-106, 106].forEach((dx) => { c.beginPath(); c.arc(cx + dx, B - 84, 30, Math.PI, 0); c.fill(); c.fillRect(cx + dx - 1.5, B - 122, 3, 10); });
      // drum
      c.fillRect(cx - 80, B - 132, 160, 60); c.fillRect(cx - 86, B - 137, 172, 6);
      // dome, slightly pointed
      c.beginPath(); c.moveTo(cx - 80, B - 136);
      c.bezierCurveTo(cx - 80, B - 206, cx - 46, B - 252, cx - 10, B - 264);
      c.lineTo(cx + 10, B - 264);
      c.bezierCurveTo(cx + 46, B - 252, cx + 80, B - 206, cx + 80, B - 136); c.closePath(); c.fill();
      // lantern
      c.fillRect(cx - 13, B - 268, 26, 5); c.fillRect(cx - 8, B - 290, 16, 24);
      c.beginPath(); c.moveTo(cx - 11, B - 290); c.lineTo(cx, B - 312); c.lineTo(cx + 11, B - 290); c.fill();
      c.beginPath(); c.arc(cx, B - 315, 3.4, 0, K.TAU); c.fill(); c.fillRect(cx - 0.9, B - 330, 1.8, 14);
      // bell tower
      const tx = cx + 196;
      c.fillRect(tx - 17, B - 236, 34, 260); c.fillRect(tx - 20, B - 240, 40, 5); c.fillRect(tx - 20, B - 176, 40, 3); c.fillRect(tx - 20, B - 116, 40, 3);
      c.beginPath(); c.moveTo(tx - 18, B - 240); c.lineTo(tx, B - 268); c.lineTo(tx + 18, B - 240); c.fill();
      c.fillRect(tx - 0.8, B - 280, 1.6, 14);
      // faint ribs + drum eyes + belfry openings, lit by the sky behind
      c.strokeStyle = 'rgba(255,214,150,0.13)'; c.lineWidth = 1.4;
      [-1, 1].forEach((sgn) => { c.beginPath(); c.moveTo(cx + sgn * 40, B - 136); c.bezierCurveTo(cx + sgn * 40, B - 200, cx + sgn * 24, B - 246, cx + sgn * 5, B - 264); c.stroke(); });
      c.beginPath(); c.moveTo(cx, B - 136); c.lineTo(cx, B - 264); c.stroke();
      c.fillStyle = 'rgba(255,205,120,0.5)';
      [-52, -18, 18, 52].forEach((dx) => { c.beginPath(); c.arc(cx + dx, B - 106, 4, 0, K.TAU); c.fill(); });
      [[-226], [-166], [-106]].forEach(([dy]) => { [-7, 4].forEach((dx) => { c.beginPath(); c.arc(tx + dx + 1.5, B + dy + 12, 2.6, Math.PI, 0); c.fill(); c.fillRect(tx + dx - 1.1, B + dy + 12, 5.2, 12); }); });
      c.restore();
    };
    cathedral(960, 742);
    K.glow(960, HZ - 10, 230, '#ffdc8c', 0.2);     // bloom wrapping the dome
    K.birds({ n: 7, x: 1090, y: 520, spread: [70, 34], size: [3, 5.5], color: '#3d2a1c', seed: 6, lw: 1.5 });   // doves, far off
    K.birds({ n: 4, x: 790, y: 590, spread: [50, 20], size: [2.6, 4.5], color: '#4a3220', seed: 16, lw: 1.5 });

    // ---- rooftops, nearer and darker ----
    const flag = (x, y, sz, dir) => {
      const c = K.ctx; c.save(); c.fillStyle = '#1d120d'; c.fillRect(x - 0.7, y - sz * 2.2, 1.4, sz * 2.2);
      c.fillStyle = '#c0202c'; c.beginPath(); c.moveTo(x, y - sz * 2.2);
      c.quadraticCurveTo(x + dir * sz * 0.7, y - sz * 2.5, x + dir * sz * 1.5, y - sz * 2.05);
      c.lineTo(x + dir * sz * 1.15, y - sz * 1.75); c.lineTo(x + dir * sz * 1.5, y - sz * 1.4);
      c.quadraticCurveTo(x + dir * sz * 0.7, y - sz * 1.75, x, y - sz * 1.45); c.closePath(); c.fill(); c.restore();
    };
    // overlapping tiled roofs, towers and cupolas merged into one silhouette (no fence gaps)
    const roofs = (o) => {
      const { base, seed, w, h, fill, x0 = -60, x1 = W + 60, profile = null, rim = 0 } = o;
      const r = K.rng(seed), c = K.ctx, out = []; c.save();
      c.fillStyle = K.grad(0, base - h[1] * 1.3, 0, base + 70, fill.map((col, i) => [i / (fill.length - 1), col]));
      c.fillRect(x0, base - h[0] * 0.6, x1 - x0, H - base + h[0]);
      let x = x0;
      while (x < x1) {
        const t = r(); let bw = r.range(w[0], w[1]), bh = r.range(h[0], h[1]);
        const kind = t < 0.1 ? 'tower' : t < 0.21 ? 'cupola' : t < 0.62 ? 'hip' : 'gable';
        if (profile) bh = h[0] * 0.7 + (bh - h[0] * 0.7) * profile(x + bw / 2);
        if (kind === 'tower') { bw *= 0.36; bh *= profile ? 1 + 0.6 * profile(x) : 1.6; }
        const top = base - bh, cx = x + bw / 2; let apex = top;
        c.fillRect(x, top, bw, H - top);
        c.beginPath();
        if (kind === 'hip') {
          const rh = bw * r.range(0.09, 0.15), ins = bw * r.range(0.14, 0.26); apex = top - rh;
          c.moveTo(x - 5, top); c.lineTo(x + ins, apex); c.lineTo(x + bw - ins, apex); c.lineTo(x + bw + 5, top); c.fill();
          if (r() < 0.6) { const chx = x + bw * r.range(0.25, 0.75); c.fillRect(chx, apex - bw * 0.07, bw * 0.05 + 2, bw * 0.09); c.fillRect(chx - 1.5, apex - bw * 0.07 - 2, bw * 0.05 + 5, 2.4); }
        } else if (kind === 'gable') {
          apex = top - bw * r.range(0.17, 0.27);
          c.moveTo(x - 5, top); c.lineTo(cx, apex); c.lineTo(x + bw + 5, top); c.fill();
        } else if (kind === 'tower') {
          c.fillRect(x - 3, top - 4, bw + 6, 5); apex = top - 4 - bw * r.range(0.55, 0.95);
          c.moveTo(x - 2, top - 4); c.lineTo(cx, apex); c.lineTo(x + bw + 2, top - 4); c.fill(); c.fillRect(cx - 0.8, apex - bw * 0.3, 1.6, bw * 0.3 + 2);
        } else {
          const dr = bw * 0.3; c.fillRect(cx - dr - 2, top - dr * 0.42, dr * 2 + 4, dr * 0.42 + 1);
          c.arc(cx, top - dr * 0.4, dr, Math.PI, 0); c.fill();
          c.fillRect(cx - dr * 0.12, top - dr * 1.62, dr * 0.24, dr * 0.3); apex = top - dr * 1.9;
          c.beginPath(); c.moveTo(cx - dr * 0.17, top - dr * 1.6); c.lineTo(cx, apex); c.lineTo(cx + dr * 0.17, top - dr * 1.6); c.fill();
        }
        out.push({ x, w: bw, top, apex, cx, kind });
        x += bw * r.range(0.7, 1.0);
      }
      if (rim) {                                   // a breath of dawn on the ridgelines
        c.strokeStyle = K.rgba('#ffcf8a', rim); c.lineWidth = 1.1;
        out.forEach((b) => { if (b.kind === 'gable') { c.beginPath(); c.moveTo(b.x - 5, b.top); c.lineTo(b.cx, b.apex); c.lineTo(b.x + b.w + 5, b.top); c.stroke(); } });
      }
      c.restore(); return out;
    };
    const lights = (list, sd, p, size, base) => {
      const r = K.rng(sd);
      list.forEach((b) => { for (let i = 0; i < 3; i++) if (r() < p && b.w > 30) {
        const lx = b.x + r.range(0.2, 0.8) * b.w, ly = b.top + r.range(8, Math.max(12, base - b.top - 10));
        K.rect(lx, ly, size, size * 1.4, K.rgba('#ffc873', r.range(0.45, 0.9)));
      } });
    };

    const l3 = K.skyline({ base: 772, seed: 41, w: [22, 54], h: [24, 72], gap: [-8, 0], style: 'domes', fill: ['#5a3a25', '#8a6240'],
      windows: { color: '#ffd28a', p: 0.03, size: [1.8, 2.6], gx: 8, gy: 11, pad: 5, alpha: [0.4, 0.8] } });
    l3.filter((b, i) => i % 7 === 3 && b.x > 380 && b.x < 1540 && Math.abs(b.x - 960) > 200).forEach((b) => flag(b.x + b.w * 0.5, b.top - 2, 5, 1));
    K.fog({ y: 792, h: 50, color: '#e2ab66', alpha: 0.4, seed: 8, blur: 30 });

    const l4 = roofs({ base: 858, seed: 52, w: [50, 108], h: [34, 104], fill: ['#39241a', '#402a1d', '#6a4930'], rim: 0.1 });
    lights(l4, 3, 0.14, 2.6, 858);
    l4.filter((b, i) => b.kind !== 'hip' && i % 3 === 1 && b.cx > 660 && b.cx < 1560).forEach((b) => flag(b.cx, b.apex + 2, 7, -1));
    K.fog({ y: 880, h: 54, color: '#c78d55', alpha: 0.36, seed: 11, blur: 34 });

    const l5 = roofs({ base: 968, seed: 67, w: [96, 190], h: [30, 104], fill: ['#1b110d', '#150d0b', '#0b0707'], rim: 0.12,
      profile: (x) => 0.35 + 0.65 * K.clamp(Math.abs(x - 900) / 620) });
    lights(l5, 8, 0.1, 3.2, 968);

    // ---- the eagle ----
    const eagle = (x, y, span, rot, col) => {
      const half = [[0, -17], [3, -15.5], [4.6, -10.5], [9, -12], [22, -16], [38, -17.5], [50, -15], [58, -9.5], [62.5, -4], [57.5, -3.2], [62, 2.5], [56, 2], [59.5, 8], [53, 6], [54.5, 12.5], [47.5, 8.5], [38, 9.5], [26, 10.5], [14, 9], [7, 8.5], [11, 22], [6, 25.5], [0, 24.5]];
      const pts = half.concat(half.slice(1, -1).reverse().map(([px, py]) => [-px, py]));
      const c = K.ctx, k = span / 122; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k * 0.78);
      c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.restore();
    };
    eagle(1206, 352, 126, -0.17, '#0a0b0d');

    // ---- the perch: a tower top with a beam over the drop ----
    const ink = '#0b0808';
    K.layer(() => {
      const c = K.ctx; c.fillStyle = K.grad(0, 690, 0, 1080, [[0, '#150e0b'], [1, '#070505']]);
      c.beginPath(); c.moveTo(436, 742); c.lineTo(528, 684); c.lineTo(620, 742); c.closePath(); c.fill();       // roof
      c.fillRect(526.8, 664, 2.4, 24);
      c.fillRect(442, 742, 172, 9); c.fillRect(452, 751, 152, 74);                                               // belfry
      c.fillRect(440, 825, 176, 14); c.fillRect(450, 839, 156, 260);                                             // cornice + shaft
      c.fillRect(604, 827, 182, 9);                                                                              // the beam
      c.save(); c.strokeStyle = '#0b0808'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(606, 884); c.lineTo(690, 836); c.stroke(); c.restore();
      // punch the belfry arches through
      c.globalCompositeOperation = 'destination-out';
      [478, 546].forEach((ax) => { c.beginPath(); c.arc(ax + 16, 782, 16, Math.PI, 0); c.lineTo(ax + 32, 825); c.lineTo(ax, 825); c.closePath(); c.fill(); });
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = ink; c.fillRect(476, 812, 104, 3);                                                           // arch rail
    });
    // warm rim light on the edges facing the dawn
    K.line(617, 827.6, 785, 827.6, 'rgba(255,196,110,0.6)', 1.4);
    K.line(785.4, 828, 785.4, 835.5, 'rgba(255,196,110,0.4)', 1.2);
    K.line(529, 685, 619, 741.5, 'rgba(255,196,110,0.28)', 1.3);
    K.line(615.4, 826, 615.4, 838, 'rgba(255,196,110,0.3)', 1.2);
    K.line(605.4, 840, 605.4, 1080, 'rgba(255,196,110,0.1)', 1.2);
    // a long banner on the tower face
    K.poly([[0, 0], [20, 0], [20, 96], [10, 84], [0, 96]], K.grad(0, 856, 0, 952, [[0, '#8f1822'], [1, '#5e0f18']]), { x: 566, y: 856 });
    K.rect(562, 853, 28, 3, '#050404');

    K.particles({ n: 80, y0: 420, y1: 980, x0: 420, x1: 1500, size: [0.6, 1.7], colors: ['#ffe0a6', '#ffd08a'], alpha: [0.08, 0.4], seed: 9 });
    K.finish({ tint: '#e8a04a', tintA: 0.1, sides: 0.38, vignette: 0.56, grain: 0.09 });
  },
});
