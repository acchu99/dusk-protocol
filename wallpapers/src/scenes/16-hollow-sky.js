WP.register('16-hollow-sky', {
  title: 'Hollow Sky',
  mood: 'Jujutsu Kaisen — red and blue spiral into a violet singularity over a night city',
  accent: '#A66BFF',
  seed: 16,
  draw(K) {
    const { W, H } = K;
    const CX = 960, CY = 372;
    const RED = '#ff2b4a', BLUE = '#2f8cff', VIO = '#a35bff';

    K.sky([[0, '#04030c'], [0.3, '#0a0820'], [0.55, '#141038'], [0.74, '#1e1546'], [1, '#120c2a']]);
    K.stars({ n: 260, seed: 2, y1: 520, color: '#d9d4ff', alpha: [0.1, 0.6], max: 1.2 });

    // thin cloud bands dragged into a slow whirl around the centre
    K.layer(() => {
      const c = K.ctx, r = K.rng(3); c.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        const rad = r.range(250, 900), a0 = r.range(0, K.TAU), span = r.range(0.25, 0.8);
        c.strokeStyle = K.rgba(r.pick(['#34287a', '#46349a', '#2a2066']), r.range(0.3, 0.8)); c.lineWidth = r.range(8, 34);
        c.beginPath(); c.ellipse(CX, CY, rad, rad * 0.42, -0.12, a0, a0 + span); c.stroke();
      }
    }, { alpha: 0.9, blur: 14 });
    K.glow(CX, CY, 760, '#5a2fb0', 0.38);
    K.glow(CX - 250, CY - 40, 420, '#b01c3c', 0.2); K.glow(CX + 250, CY + 40, 420, '#1c5ac0', 0.22);

    // the two orbs and their spiral trails
    const spiralPt = (t, phase, R = 250) => {       // t: 0 at the orb, 1 at the centre
      const ang = phase + t * 4.6, rad = R * Math.pow(1 - t, 1.25);
      return [CX + Math.cos(ang) * rad, CY + Math.sin(ang) * rad * 0.62];
    };
    const trail = (phase, col, core) => {
      K.layer(() => {
        const c = K.ctx; c.lineCap = 'round';
        const N = 150;
        for (let i = 0; i < N; i++) {
          const t0 = i / N, t1 = (i + 1.4) / N, p0 = spiralPt(t0, phase), p1 = spiralPt(Math.min(t1, 1), phase);
          const wv = 30 * Math.pow(1 - t0, 0.8) + 2;
          c.strokeStyle = K.rgba(col, 0.75 * (0.35 + 0.65 * (1 - t0))); c.lineWidth = wv;
          c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        }
      }, { alpha: 0.85, blend: 'screen', blur: 8 });
      K.layer(() => {
        const c = K.ctx; c.lineCap = 'round';
        const N = 150;
        for (let i = 0; i < N; i++) {
          const t0 = i / N, p0 = spiralPt(t0, phase), p1 = spiralPt(Math.min((i + 1.4) / N, 1), phase);
          c.strokeStyle = K.rgba(core, 0.9); c.lineWidth = 8 * Math.pow(1 - t0, 0.9) + 0.8;
          c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        }
      }, { alpha: 0.85, blend: 'screen', blur: 1.6 });
      // back-trail behind the orb, fading into the sky
      K.layer(() => {
        const c = K.ctx; c.lineCap = 'round';
        for (let i = 0; i < 60; i++) {
          const t0 = -i / 60 * 0.42, t1 = -(i + 1.4) / 60 * 0.42, k = 1 - i / 60;
          const pt = (t) => { const ang = phase + t * 4.6, rad = 250 * (1 - t * 0.9); return [CX + Math.cos(ang) * rad, CY + Math.sin(ang) * rad * 0.62]; };
          const p0 = pt(t0), p1 = pt(t1);
          c.strokeStyle = K.rgba(col, 0.55 * k * k); c.lineWidth = 20 * k + 1;
          c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        }
      }, { alpha: 0.5, blend: 'screen', blur: 12 });
    };
    const PH_R = Math.PI * 1.08, PH_B = PH_R + Math.PI;
    trail(PH_R, RED, '#ffc0c8'); trail(PH_B, BLUE, '#c8e4ff');
    const orb = (phase, col, core) => {
      const [x, y] = spiralPt(0, phase);
      K.glow(x, y, 190, col, 0.55); K.glow(x, y, 70, col, 0.95); K.glow(x, y, 34, core, 1);
      K.circle(x, y, 15, core); K.circle(x, y, 10.5, '#ffffff');
      return [x, y];
    };
    const ro = orb(PH_R, RED, '#ffd0d6'), bo = orb(PH_B, BLUE, '#d6ecff');

    // lightning filaments reaching out from the merge point
    K.layer(() => {
      const c = K.ctx, r = K.rng(21); c.lineCap = 'round'; c.lineJoin = 'round';
      const bolt = (x, y, ang, len, wd, depth) => {
        const steps = Math.max(3, Math.floor(len / 16)); c.beginPath(); c.moveTo(x, y);
        let px = x, py = y, a = ang;
        for (let i = 0; i < steps; i++) {
          a += r.range(-0.55, 0.55); a = K.lerp(a, ang, 0.35);
          px += Math.cos(a) * len / steps; py += Math.sin(a) * (len / steps) * 0.8; c.lineTo(px, py);
          if (depth > 0 && r() < 0.16) { c.strokeStyle = K.rgba('#e2ccff', 0.8); c.lineWidth = wd; c.stroke(); bolt(px, py, a + r.range(-0.9, 0.9), len * r.range(0.25, 0.45), wd * 0.6, depth - 1); c.beginPath(); c.moveTo(px, py); }
        }
        c.strokeStyle = K.rgba('#e2ccff', 0.8); c.lineWidth = wd; c.stroke();
      };
      for (let i = 0; i < 11; i++) bolt(CX, CY, (i / 11) * K.TAU + r.range(-0.2, 0.2), r.range(120, 300), r.range(0.8, 1.6), 2);
    }, { alpha: 0.62, blend: 'screen', blur: 0.8 });

    // the singularity: violet bloom, white-hot point, thin tilted ring
    K.glow(CX, CY, 340, VIO, 0.7); K.glow(CX, CY, 150, '#c79bff', 0.9);
    const ring = (rx, ry, rot, lw, col, a, a0 = 0, a1 = K.TAU, blur = 1) => K.layer(() => {
      const c = K.ctx; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(CX, CY, rx, ry, rot, a0, a1); c.stroke();
    }, { alpha: a, blend: 'screen', blur });
    ring(176, 26, -0.38, 10, VIO, 0.5, 0, K.TAU, 10);
    ring(176, 26, -0.38, 1.8, '#eadbff', 0.8, Math.PI, K.TAU, 0.7);       // far half, behind the core
    K.glow(CX, CY, 84, '#f1e4ff', 1); K.glow(CX, CY, 40, '#ffffff', 1);
    K.layer(() => {                                                       // lens streaks
      const c = K.ctx;
      [[330, 2.4, -0.38], [150, 2, 1.19]].forEach(([len, wd, rot]) => {
        c.save(); c.translate(CX, CY); c.rotate(rot);
        const g = c.createLinearGradient(-len, 0, len, 0); g.addColorStop(0, 'rgba(240,226,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(240,226,255,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, len, wd, 0, 0, K.TAU); c.fill(); c.restore();
      });
    }, { alpha: 0.8, blend: 'screen', blur: 1.2 });
    K.circle(CX, CY, 12, '#ffffff');
    ring(176, 26, -0.38, 2, '#f6ecff', 1, 0, Math.PI, 0.7);              // near half, in front
    ring(262, 40, -0.38, 1, '#c9a8ff', 0.35, 0, K.TAU, 0.8);
    K.particles({ n: 90, x0: CX - 330, x1: CX + 330, y0: CY - 200, y1: CY + 200, size: [0.6, 1.8], colors: ['#ffffff', '#d7bcff', '#ff8aa0', '#8ac0ff'], alpha: [0.2, 0.9], glow: 5, seed: 6 });

    // the city: far, mid, near, lit from above by the violet light
    const litTop = (arr, col, a, range = 900) => arr.forEach((b) => {
      const cx = b.x + b.w / 2, d = Math.abs(cx - CX); if (d > range) return;
      const k = a * (1 - d / range), tint = cx < CX - 160 ? K.mix(col, RED, 0.45) : cx > CX + 160 ? K.mix(col, BLUE, 0.45) : col;
      K.rect(b.x, b.top, b.w, 2, K.rgba(tint, k));
      const c = K.ctx; c.save(); c.fillStyle = K.grad(0, b.top, 0, b.top + 70, [[0, K.rgba(tint, k * 0.28)], [1, K.rgba(tint, 0)]]); c.fillRect(b.x, b.top, b.w, 70); c.restore();
    });
    const hump = (t) => 0.6 + 0.5 * Math.exp(-Math.pow((t - 0.5) / 0.26, 2));
    const far = K.skyline({ base: 760, seed: 4, w: [22, 56], h: [50, 170], gap: [0, 3], profile: hump, fill: ['#2a2060', '#231b52'],
      windows: { colors: ['#c8b6ff', '#ffb8d0', '#9fd0ff'], p: 0.08, size: [2, 2.6], gx: 7, gy: 10, alpha: [0.15, 0.5] } });
    litTop(far, '#b48cff', 0.5);
    K.fog({ y: 760, h: 100, color: '#4a36a0', alpha: 0.34, seed: 5 });
    const mid = K.skyline({ base: 840, seed: 15, w: [34, 84], h: [80, 240], gap: [0, 4], profile: hump, fill: ['#1a1440', '#15103a'],
      windows: { colors: ['#e8dcff', '#ff9ec0', '#8fd0ff', '#ffd9a8'], p: 0.14, size: [2.6, 3.6], gx: 9, gy: 12, alpha: [0.2, 0.75] } });
    litTop(mid, '#c4a0ff', 0.75);
    K.fog({ y: 850, h: 100, color: '#3b2a86', alpha: 0.32, seed: 9 });

    // near blocks with blank glowing signs: blade signs, rooftop boards, one big screen
    const near = K.skyline({ base: 965, seed: 33, w: [56, 118], h: [70, 190], gap: [2, 8], profile: (t) => 0.66 + 0.5 * Math.pow(Math.abs(2 * t - 1), 1.4), fill: ['#0d0924', '#080518'],
      windows: { colors: ['#e8dcff', '#ffd9a8', '#8fd0ff', '#ff9ec0'], p: 0.15, size: [3, 4.2], gx: 11, gy: 14, alpha: [0.15, 0.7] } });
    litTop(near, '#b890ff', 0.8, 1000);
    {
      const r = K.rng(45), c = K.ctx, cols = ['#ff3d6e', '#3aa0ff', '#b46bff', '#d9ccff', '#ff3d6e', '#3aa0ff'];
      const panel = (x, y, w, h, col) => {
        K.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.7, col, 0.34);
        c.save(); c.fillStyle = K.rgba(col, 0.95); c.fillRect(x, y, w, h);
        c.fillStyle = K.grad(0, y, 0, y + h, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0.12)']]); c.fillRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); c.restore();
      };
      near.forEach((b) => {
        const t = r(), col = r.pick(cols), vis = 960 - b.top;
        if (t < 0.34 && vis > 90) {                 // blade sign down one edge
          const sw = r.range(8, 12), sh = r.range(40, Math.min(84, vis - 40)), left = r() < 0.5;
          panel(left ? b.x + 5 : b.x + b.w - 5 - sw, b.top + r.range(14, 26), sw, sh, col);
        } else if (t < 0.6) {                       // rooftop board on legs
          const sw = r.range(30, Math.min(58, b.w - 14)), sh = r.range(14, 22), sx = b.x + r.range(6, b.w - sw - 6);
          c.save(); c.fillStyle = '#0a071c'; c.fillRect(sx + 5, b.top - 8, 2, 9); c.fillRect(sx + sw - 7, b.top - 8, 2, 9); c.restore();
          panel(sx, b.top - 8 - sh, sw, sh, col);
        }
      });
      const hb = near.reduce((m, b) => (Math.abs(b.x + b.w / 2 - 1010) < Math.abs(m.x + m.w / 2 - 1010) ? b : m), near[0]);
      const pw = Math.min(hb.w - 22, 84); panel(hb.x + (hb.w - pw) / 2, hb.top + 18, pw, 44, '#a98cff');
    }
    K.fog({ y: 975, h: 70, color: '#3a2478', alpha: 0.22, seed: 13 });
    K.glow(700, 965, 300, '#ff3d6e', 0.1); K.glow(1260, 965, 300, '#39b8ff', 0.1);

    // debris lifting off the rooftops toward the light
    K.layer(() => {
      const c = K.ctx, r = K.rng(71);
      for (let i = 0; i < 70; i++) {
        const t = Math.pow(r(), 0.7), a = r.range(Math.PI * 0.2, Math.PI * 0.8), d = K.lerp(140, 470, t);
        const x = CX + Math.cos(a) * d * 1.5, y = CY + Math.sin(a) * d, sz = r.range(1, 3.2) * (0.5 + t * 0.6);
        c.save(); c.translate(x, y); c.rotate(r.range(0, 3)); c.fillStyle = K.rgba('#0a071c', r.range(0.5, 0.95)); c.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); c.restore();
      }
    });

    // foreground: a dark roofline for the dock to sit on, one small watcher
    const ink = '#06040f';
    const roof = K.skyline({ base: 1012, seed: 61, w: [90, 220], h: [8, 44], gap: [0, 0], fill: ink });
    roof.forEach((b) => K.rect(b.x, b.top, b.w, 1.4, 'rgba(184,144,255,0.22)'));
    {
      const b = roof.find((q) => q.x + q.w > 1420), x = Math.min(Math.max(1420, b.x + 14), b.x + b.w - 14), y = b.top, c = K.ctx, h = 34; K.glow(x, y - 18, 70, '#7a50e0', 0.4); c.save(); c.fillStyle = ink;
      c.beginPath(); c.arc(x, y - h + 3, 3, 0, K.TAU); c.fill();
      c.beginPath(); c.moveTo(x - 3.6, y - h + 7); c.lineTo(x + 3.6, y - h + 7); c.lineTo(x + 3.2, y - 13); c.lineTo(x - 3.2, y - 13); c.closePath(); c.fill();
      c.fillRect(x - 3, y - 14, 2.4, 14); c.fillRect(x + 0.6, y - 14, 2.4, 14);
      c.fillStyle = 'rgba(200,170,255,0.5)'; c.fillRect(x - 3.6, y - h + 7, 1, 10); c.restore();
    }

    K.finish({ tint: '#5a2fd0', tintA: 0.14, sides: 0.36, vignette: 0.55, grain: 0.09 });
  },
});
