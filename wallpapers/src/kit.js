/* Dusk Protocol wallpaper kit — tiny Canvas 2D toolkit for layered lofi scenes.
 * Scenes draw in a fixed 1920x1080 logical space; the canvas is pre-scaled, so
 * the same scene renders at 1080p, 1440p or 4K without changes.
 *
 * A scene file calls:  WP.register('id', { title, mood, accent, draw(K) { ... } })
 * Inside draw, always paint through K.ctx (it is swapped inside K.layer()).
 */
(function () {
  const WP = (window.WP = { scenes: {} });
  WP.register = (id, def) => { WP.scenes[id] = def; };

  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  WP.makeKit = function (ctx, s, seed) {
    const W = 1920, H = 1080;
    const K = { W, H, s, ctx, TAU: Math.PI * 2 };
    seed = seed || 1;

    /* ---------- random + noise ---------- */
    K.rng = (sd) => {
      const r = mulberry((sd | 0) * 9973 + seed * 131);
      const f = () => r();
      f.range = (a, b) => a + (b - a) * r();
      f.int = (a, b) => Math.floor(a + (b - a + 1) * r());
      f.pick = (arr) => arr[Math.floor(r() * arr.length)];
      f.chance = (p) => r() < p;
      return f;
    };
    K.noise = (sd) => {            // smooth 1D value noise, returns 0..1
      const r = mulberry((sd | 0) * 7919 + seed * 17), tbl = [];
      for (let i = 0; i < 1024; i++) tbl.push(r());
      return (x) => {
        const xi = Math.floor(x), t = x - xi, u = t * t * (3 - 2 * t);
        const a = tbl[((xi % 1024) + 1024) % 1024], b = tbl[(((xi + 1) % 1024) + 1024) % 1024];
        return a + (b - a) * u;
      };
    };
    K.fbm = (sd, oct = 4, gain = 0.5) => {
      const n = K.noise(sd);
      return (x) => { let v = 0, a = 1, f = 1, tot = 0; for (let i = 0; i < oct; i++) { v += n(x * f + i * 37.1) * a; tot += a; a *= gain; f *= 2; } return v / tot; };
    };
    K.lerp = (a, b, t) => a + (b - a) * t;
    K.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

    /* ---------- colour ---------- */
    K.rgba = (hex, a = 1) => {
      if (hex.startsWith('rgb')) return hex;
      let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
      const n = parseInt(h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    };
    K.mix = (h1, h2, t) => {
      const p = (h) => { h = h.replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
      const a = p(h1), b = p(h2);
      return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
    };
    K.grad = (x0, y0, x1, y1, stops) => {
      const g = K.ctx.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(([t, c]) => g.addColorStop(t, c)); return g;
    };
    const fillOf = (fill, top, bottom) => Array.isArray(fill)
      ? K.grad(0, top, 0, bottom, fill.map((c, i) => (Array.isArray(c) ? c : [i / (fill.length - 1), c])))
      : fill;

    /* ---------- compositing helpers ---------- */
    K.blur = (px, fn) => { const c = K.ctx; c.save(); c.filter = `blur(${px * s}px)`; fn(); c.restore(); };
    K.layer = (fn, o = {}) => {     // draw fn() on its own layer, then composite with alpha / blend / blur
      const old = K.ctx, cv = document.createElement('canvas');
      cv.width = old.canvas.width; cv.height = old.canvas.height;
      const c2 = cv.getContext('2d'); c2.scale(s, s); K.ctx = c2;
      try { fn(); } finally { K.ctx = old; }
      old.save(); old.setTransform(1, 0, 0, 1, 0, 0);
      old.globalAlpha = o.alpha == null ? 1 : o.alpha;
      if (o.blend) old.globalCompositeOperation = o.blend;
      if (o.blur) old.filter = `blur(${o.blur * s}px)`;
      old.drawImage(cv, 0, 0); old.restore();
    };

    /* ---------- sky + light ---------- */
    K.sky = (stops, o = {}) => {
      const c = K.ctx; c.save();
      c.fillStyle = K.grad(o.x0 || 0, o.y0 || 0, o.x1 || 0, o.y1 == null ? H : o.y1, stops);
      c.fillRect(0, 0, W, H); c.restore();
    };
    K.glow = (x, y, r, color, alpha = 1, blend = 'screen') => {
      const c = K.ctx; c.save(); c.globalCompositeOperation = blend;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, K.rgba(color, alpha)); g.addColorStop(0.4, K.rgba(color, alpha * 0.35)); g.addColorStop(1, K.rgba(color, 0));
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
    };
    K.stars = (o = {}) => {
      const { n = 500, seed: sd = 1, x0 = 0, x1 = W, y0 = 0, y1 = H * 0.7, color = '#ffffff', min = 0.35, max = 1.5, alpha = [0.15, 0.9], fade = true } = o;
      const r = K.rng(sd), c = K.ctx; c.save();
      for (let i = 0; i < n; i++) {
        const x = r.range(x0, x1), y = y0 + (y1 - y0) * Math.pow(r(), fade ? 1.6 : 1);
        const big = r() < 0.04, rad = big ? r.range(max, max * 1.7) : r.range(min, max) * (r() < 0.8 ? 0.6 : 1);
        const a = r.range(alpha[0], alpha[1]) * (fade ? 1 - 0.75 * ((y - y0) / (y1 - y0)) : 1);
        c.fillStyle = K.rgba(color, a); c.beginPath(); c.arc(x, y, rad, 0, K.TAU); c.fill();
        if (big) K.glow(x, y, rad * 7, color, a * 0.35);
      }
      c.restore();
    };
    K.moon = (x, y, r, o = {}) => {
      const { color = '#f1e8d6', shade = '#b9ad98', glow = color, glowR = 3.2, glowA = 0.35, craters = true, seed: sd = 3, shadow = null, shadowOff = [0.35, -0.1] } = o;
      const c = K.ctx;
      if (glowA > 0) { K.glow(x, y, r * glowR, glow, glowA); K.glow(x, y, r * 1.5, glow, glowA * 0.8); }
      c.save(); c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.clip();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.05);
      g.addColorStop(0, color); g.addColorStop(1, shade); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      if (craters) {       // soft maria, not bubbles
        const rr = K.rng(sd), cx = c;
        cx.save(); cx.filter = `blur(${r * 0.035 * s}px)`;
        for (let i = 0; i < 11; i++) {
          const a = rr.range(0, K.TAU), d = Math.sqrt(rr()) * r * 0.8, cr = rr.range(r * 0.05, r * 0.19);
          cx.fillStyle = K.rgba(shade, rr.range(0.12, 0.3)); cx.beginPath();
          cx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, cr, cr * rr.range(0.55, 0.9), rr.range(0, 3), 0, K.TAU); cx.fill();
        }
        cx.restore();
        for (let i = 0; i < 9; i++) {
          const a = rr.range(0, K.TAU), d = Math.sqrt(rr()) * r * 0.85, cr = rr.range(r * 0.012, r * 0.035);
          c.fillStyle = K.rgba(shade, rr.range(0.15, 0.35)); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, cr, 0, K.TAU); c.fill();
        }
      }
      if (shadow) { c.fillStyle = shadow; c.beginPath(); c.arc(x + r * shadowOff[0], y + r * shadowOff[1], r * 1.02, 0, K.TAU); c.fill(); }
      c.restore();
    };
    K.rays = (o = {}) => {       // soft light shafts fanning out from (x,y)
      const { x, y, n = 9, len = 900, a0 = 0.2, a1 = 2.9, width = [0.02, 0.07], color = '#fff', alpha = 0.12, blur = 14, seed: sd = 5 } = o;
      const r = K.rng(sd);
      K.layer(() => {
        const c = K.ctx;
        for (let i = 0; i < n; i++) {
          const a = K.lerp(a0, a1, (i + r.range(0.15, 0.85)) / n), w = r.range(width[0], width[1]);
          const g = c.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
          g.addColorStop(0, K.rgba(color, r.range(0.5, 1))); g.addColorStop(1, K.rgba(color, 0));
          c.fillStyle = g; c.beginPath(); c.moveTo(x, y);
          c.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len);
          c.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); c.closePath(); c.fill();
        }
      }, { alpha, blend: 'screen', blur });
    };

    /* ---------- terrain ---------- */
    K.ridge = (o = {}) => {      // fractal silhouette, filled down to `bottom`. returns y(x)
      const { base = 700, amp = 200, freq = 0.003, oct = 5, gain = 0.5, seed: sd = 1, fill = '#111', ridged = false, x0 = -10, x1 = W + 10, step = 3, bottom = H, shape = null } = o;
      const f = K.fbm(sd, oct, gain);
      const yf = (x) => {
        let v = f(x * freq); if (ridged) v = 1 - Math.abs(2 * v - 1);
        if (shape) v *= shape((x - x0) / (x1 - x0));
        return base - amp * v;
      };
      const c = K.ctx; c.save(); c.fillStyle = fillOf(fill, base - amp, bottom);
      c.beginPath(); c.moveTo(x0, bottom);
      for (let x = x0; x <= x1; x += step) c.lineTo(x, yf(x));
      c.lineTo(x1, bottom); c.closePath(); c.fill(); c.restore();
      return yf;
    };
    K.ground = (y, fill) => { const c = K.ctx; c.save(); c.fillStyle = fillOf(fill, y, H); c.fillRect(0, y, W, H - y); c.restore(); };

    /* ---------- architecture ---------- */
    K.skyline = (o = {}) => {    // row of buildings standing on `base`. returns [{x,w,h,top}]
      const { base = 800, x0 = -20, x1 = W + 20, seed: sd = 1, w = [28, 90], h = [60, 260], gap = [0, 4], fill = '#0b0b10', profile = null,
        style = 'modern', windows = null, bottom = H } = o;
      const r = K.rng(sd), c = K.ctx, out = []; c.save(); c.fillStyle = fillOf(fill, base - h[1], bottom);
      let x = x0;
      while (x < x1) {
        const bw = r.range(w[0], w[1]); let bh = r.range(h[0], h[1]) * (r() < 0.12 ? 1.35 : 1);
        if (profile) bh *= profile((x + bw / 2 - x0) / (x1 - x0));
        const top = base - bh; c.fillRect(x, top, bw, bottom - top);
        const cx = x + bw / 2, t = r();
        if (style === 'gothic') {
          if (t < 0.3) { c.beginPath(); c.moveTo(cx - bw * 0.22, top); c.lineTo(cx, top - bh * r.range(0.18, 0.4)); c.lineTo(cx + bw * 0.22, top); c.fill(); }
          else if (t < 0.55) { const st = r.int(2, 3); for (let i = 1; i <= st; i++) c.fillRect(x + bw * 0.14 * i, top - 9 * i, bw - bw * 0.28 * i, 10); c.fillRect(cx - 1, top - 9 * st - r.range(14, 46), 2, 60); }
          else if (t < 0.75) { c.fillRect(x + 2, top - 7, 5, 8); c.fillRect(x + bw - 7, top - 7, 5, 8); c.fillRect(cx - 2.5, top - 12, 5, 13); }
        } else if (style === 'modern') {
          if (t < 0.25) c.fillRect(cx - 1, top - r.range(14, 60), 2, 62);
          else if (t < 0.45) c.fillRect(x + bw * 0.2, top - r.range(6, 16), bw * 0.6, 18);
          else if (t < 0.55) { c.fillRect(x + bw * 0.1, top - 5, bw * 0.3, 6); c.fillRect(x + bw * 0.62, top - 9, bw * 0.2, 10); }
        } else if (style === 'domes') {
          if (t < 0.16) { c.beginPath(); c.arc(cx, top, bw * 0.42, Math.PI, 0); c.fill(); c.fillRect(cx - 2, top - bw * 0.42 - 12, 4, 14); }
          else if (t < 0.3) { c.beginPath(); c.moveTo(x + bw * 0.25, top); c.lineTo(cx, top - bw * 0.7); c.lineTo(x + bw * 0.75, top); c.fill(); }
          else if (t < 0.65) { c.beginPath(); c.moveTo(x - 3, top); c.lineTo(cx, top - bw * r.range(0.16, 0.3)); c.lineTo(x + bw + 3, top); c.fill(); }
        } else if (style === 'village') {
          c.beginPath(); c.moveTo(x - 4, top); c.lineTo(cx, top - bw * r.range(0.35, 0.6)); c.lineTo(x + bw + 4, top); c.fill();
          if (t < 0.3) c.fillRect(x + bw * 0.68, top - bw * 0.45, 5, bw * 0.4);
        }
        if (windows) {
          const { color = '#ffd98a', p = 0.3, size = [3, 5], gx = 9, gy = 12, alpha = [0.35, 0.95], pad = 6, colors = null } = windows;
          c.save();
          for (let wy = top + pad + 2; wy < Math.min(base, bottom) - pad; wy += gy)
            for (let wx = x + pad; wx < x + bw - pad - size[0]; wx += gx)
              if (r() < p) { c.fillStyle = K.rgba(colors ? r.pick(colors) : color, r.range(alpha[0], alpha[1])); c.fillRect(wx, wy, size[0], size[1]); }
          c.restore();
        }
        out.push({ x, w: bw, h: bh, top });
        x += bw + r.range(gap[0], gap[1]);
      }
      c.restore(); return out;
    };

    /* ---------- flora ---------- */
    K.pine = (x, y, h, fill, o = {}) => {
      const c = K.ctx, tiers = o.tiers || 6, w = h * (o.spread || 0.36); c.save(); c.fillStyle = fill;
      c.fillRect(x - h * 0.02, y - h * 0.16, h * 0.04, h * 0.18);
      for (let i = 0; i < tiers; i++) {
        const t = i / tiers, ty = y - h * 0.1 - t * h * 0.9, tw = w * (1 - t * 0.86), th = (h * 0.9 / tiers) * 1.9;
        c.beginPath(); c.moveTo(x, ty - th); c.lineTo(x + tw / 2, ty); c.lineTo(x + tw * 0.2, ty - th * 0.12); c.lineTo(x - tw * 0.2, ty - th * 0.12); c.lineTo(x - tw / 2, ty); c.closePath(); c.fill();
      }
      c.restore();
    };
    K.deadTree = (x, y, h, color, sd = 1, o = {}) => {   // bare branching tree, trunk height ~h
      const r = K.rng(sd), c = K.ctx; c.save(); c.strokeStyle = color; c.lineCap = 'round';
      const spread = o.spread || 0.55;
      const branch = (bx, by, len, ang, wd, depth) => {
        const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
        const mx = (bx + ex) / 2 + Math.cos(ang + 1.57) * len * r.range(-0.12, 0.12), my = (by + ey) / 2 + Math.sin(ang + 1.57) * len * r.range(-0.12, 0.12);
        c.lineWidth = Math.max(wd, 0.7); c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
        if (depth <= 0) return;
        const side = r() < 0.5 ? 1 : -1;
        branch(ex, ey, len * r.range(0.66, 0.8), ang + side * r.range(0.15, spread), wd * 0.68, depth - 1);
        branch(ex, ey, len * r.range(0.55, 0.72), ang - side * r.range(0.3, spread * 1.3), wd * 0.6, depth - 1);
        if (r() < 0.45) branch(K.lerp(bx, ex, 0.6), K.lerp(by, ey, 0.6), len * r.range(0.4, 0.55), ang + (r() < 0.5 ? 1 : -1) * r.range(0.6, 1.0), wd * 0.45, depth - 2);
      };
      branch(x, y, h * 0.36, -Math.PI / 2 + (o.lean || 0), h * 0.05, o.depth || 5); c.restore();
    };
    K.forest = (o = {}) => {     // pines planted along a height function
      const { yf, x0 = 0, x1 = W, n = 60, h = [40, 110], fill = '#0a0f14', seed: sd = 1, sink = 4 } = o;
      const r = K.rng(sd), xs = []; for (let i = 0; i < n; i++) xs.push(r.range(x0, x1));
      xs.sort((a, b) => a - b).forEach((x) => K.pine(x, (yf ? yf(x) : o.y) + sink, r.range(h[0], h[1]), fill, { tiers: r.int(5, 7), spread: r.range(0.3, 0.42) }));
    };

    /* ---------- weather + atmosphere ---------- */
    K.fog = (o = {}) => {
      const { y = 700, h = 120, color = '#fff', alpha = 0.3, seed: sd = 1, n = 16, blur = 38, x0 = -200, x1 = W + 200 } = o;
      const r = K.rng(sd);
      K.layer(() => {
        const c = K.ctx; c.fillStyle = color;
        for (let i = 0; i < n; i++) { c.globalAlpha = r.range(0.35, 1); c.beginPath(); c.ellipse(r.range(x0, x1), y + r.range(-h, h) * 0.5, r.range(180, 520), r.range(h * 0.25, h * 0.6), 0, 0, K.TAU); c.fill(); }
      }, { alpha, blur, blend: o.blend });
    };
    K.cloud = (o = {}) => {      // one puffy cloud bank
      const { x = 960, y = 300, w = 600, h = 140, color = '#fff', alpha = 0.6, seed: sd = 1, n = 26, blur = 10, puff = [40, 110], flat = true, blend } = o;
      const r = K.rng(sd);
      K.layer(() => {
        const c = K.ctx; c.fillStyle = fillOf(color, y - h, y + h * 0.3);
        for (let i = 0; i < n; i++) {
          const px = x + r.range(-0.5, 0.5) * w, k = 1 - Math.abs((px - x) / (w / 2)), pr = r.range(puff[0], puff[1]) * (0.45 + k * 0.75);
          const py = y - r() * h * k; c.beginPath(); c.arc(px, flat ? Math.min(py, y - pr * 0.25) : py, pr, 0, K.TAU); c.fill();
        }
        if (flat) c.fillRect(x - w / 2, y - puff[0] * 0.5, w, puff[0] * 0.5);
      }, { alpha, blur, blend });
    };
    K.rain = (o = {}) => {
      const { n = 1100, angle = 0.2, len = [14, 46], color = '#cfe1ff', alpha = [0.04, 0.22], seed: sd = 1, width = [0.6, 1.3], y0 = -40, y1 = H } = o;
      const r = K.rng(sd), c = K.ctx; c.save(); c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = r.range(-120, W + 120), y = r.range(y0, y1), l = r.range(len[0], len[1]);
        c.strokeStyle = K.rgba(color, r.range(alpha[0], alpha[1])); c.lineWidth = r.range(width[0], width[1]);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.sin(angle) * l, y + Math.cos(angle) * l); c.stroke();
      }
      c.restore();
    };
    K.particles = (o = {}) => {  // embers, snow, petals, dust
      const { n = 200, x0 = 0, y0 = 0, x1 = W, y1 = H, size = [0.8, 2.6], colors = ['#fff'], alpha = [0.2, 0.9], glow = 0, seed: sd = 1, shape = 'dot', bias = 1 } = o;
      const r = K.rng(sd), c = K.ctx; c.save();
      for (let i = 0; i < n; i++) {
        const x = r.range(x0, x1), y = y0 + (y1 - y0) * Math.pow(r(), bias), sz = r.range(size[0], size[1]), a = r.range(alpha[0], alpha[1]), col = r.pick(colors);
        if (glow) K.glow(x, y, sz * glow, col, a * 0.5);
        c.fillStyle = K.rgba(col, a); c.beginPath();
        if (shape === 'petal') c.ellipse(x, y, sz * 1.9, sz * 0.8, r.range(0, 3.14), 0, K.TAU);
        else if (shape === 'streak') c.ellipse(x, y, sz * 0.5, sz * 3.5, r.range(-0.5, 0.5), 0, K.TAU);
        else c.arc(x, y, sz, 0, K.TAU);
        c.fill();
      }
      c.restore();
    };
    K.birds = (o = {}) => {
      const { n = 12, x = 960, y = 300, spread = [300, 120], size = [6, 14], color = '#0b0b10', seed: sd = 1, lw = 1.6 } = o;
      const r = K.rng(sd), c = K.ctx; c.save(); c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < n; i++) {
        const bx = x + r.range(-1, 1) * spread[0], by = y + r.range(-1, 1) * spread[1], sz = r.range(size[0], size[1]), tilt = r.range(-0.35, 0.35), fl = r.range(0.25, 0.75);
        c.save(); c.translate(bx, by); c.rotate(tilt); c.lineWidth = lw * (sz / 10);
        c.beginPath(); c.moveTo(-sz, -sz * fl * 0.4); c.quadraticCurveTo(-sz * 0.45, -sz * fl, 0, 0); c.quadraticCurveTo(sz * 0.45, -sz * fl, sz, -sz * fl * 0.4); c.stroke(); c.restore();
      }
      c.restore();
    };
    K.reflect = (o = {}) => {    // mirror everything above waterline `y` into the `h` px below it
      const { y = 760, h = 260, alpha = 0.55, squash = 0.7, ripple = 5, tint = null, seed: sd = 1, strip = 2 } = o;
      const c = K.ctx, src = c.canvas, r = K.rng(sd), ph = r.range(0, 6);
      const snap = document.createElement('canvas'); snap.width = src.width; snap.height = src.height; snap.getContext('2d').drawImage(src, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      for (let row = 0; row < h; row += strip) {
        const t = row / h, sy = y - row / squash - strip; if (sy < 0) break;
        const dx = Math.sin(row * 0.33 + ph) * ripple * (0.3 + t) + Math.sin(row * 0.071 + ph * 2) * ripple * 1.6 * t;
        c.globalAlpha = alpha * (1 - t * 0.55);
        c.drawImage(snap, 0, sy * s, src.width, strip * s, dx * s, (y + row) * s, src.width, strip * s + 1);
      }
      c.restore();
      if (tint) { c.save(); c.fillStyle = fillOf(tint, y, y + h); c.fillRect(0, y, W, h); c.restore(); }
    };

    /* ---------- shapes ---------- */
    K.poly = (pts, fill, o = {}) => {  // pts in local units; o: x,y,scale,flip,smooth,stroke,lw,rot
      const c = K.ctx, sc = o.scale || 1; c.save(); c.translate(o.x || 0, o.y || 0); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -sc : sc, sc);
      c.beginPath();
      if (o.smooth) {
        const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
        const m0 = mid(n - 1); c.moveTo(m0[0], m0[1]);
        for (let i = 0; i < n; i++) { const m = mid(i); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
      } else { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); }
      c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = (o.lw || 1) / sc; c.stroke(); }
      c.restore();
    };
    K.rect = (x, y, w, h, fill) => { const c = K.ctx; c.save(); c.fillStyle = fill; c.fillRect(x, y, w, h); c.restore(); };
    K.circle = (x, y, r, fill) => { const c = K.ctx; c.save(); c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.fill(); c.restore(); };
    K.line = (x0, y0, x1, y1, color, lw = 1) => { const c = K.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); };
    K.wire = (x0, y0, x1, y1, sag, color, lw = 1) => { const c = K.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke(); c.restore(); };

    /* ---------- finishing (call these last, in this order) ---------- */
    K.tint = (color, alpha = 0.2, blend = 'soft-light') => { const c = K.ctx; c.save(); c.globalCompositeOperation = blend; c.globalAlpha = alpha; c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore(); };
    K.sides = (strength = 0.35, width = 0.24, color = '#000') => {   // calm the left/right bands where the desktop panels sit
      const c = K.ctx; c.save();
      let g = c.createLinearGradient(0, 0, W * width, 0); g.addColorStop(0, K.rgba(color, strength)); g.addColorStop(1, K.rgba(color, 0)); c.fillStyle = g; c.fillRect(0, 0, W * width, H);
      g = c.createLinearGradient(W, 0, W * (1 - width), 0); g.addColorStop(0, K.rgba(color, strength)); g.addColorStop(1, K.rgba(color, 0)); c.fillStyle = g; c.fillRect(W * (1 - width), 0, W * width, H);
      c.restore();
    };
    K.vignette = (strength = 0.5, color = '#000') => {
      const c = K.ctx; c.save(); const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.35, W / 2, H * 0.5, W * 0.72);
      g.addColorStop(0, K.rgba(color, 0)); g.addColorStop(1, K.rgba(color, strength)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    };
    K.grain = (amount = 0.09, sd = 7) => {   // film grain, the lofi finish
      const c = K.ctx, r = K.rng(sd), tile = document.createElement('canvas'); tile.width = tile.height = 256;
      const t = tile.getContext('2d'), img = t.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) { const v = Math.floor(r() * 255); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      t.putImageData(img, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.globalAlpha = amount;
      const p = c.createPattern(tile, 'repeat'), k = Math.max(1, s * 0.7); p.setTransform(new DOMMatrix().scale(k, k));
      c.fillStyle = p; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
    };
    K.finish = (o = {}) => {     // standard finishing chain
      if (o.tint) K.tint(o.tint, o.tintA == null ? 0.18 : o.tintA, o.tintBlend || 'soft-light');
      K.sides(o.sides == null ? 0.3 : o.sides); K.vignette(o.vignette == null ? 0.5 : o.vignette); K.grain(o.grain == null ? 0.09 : o.grain);
    };
    return K;
  };
})();
