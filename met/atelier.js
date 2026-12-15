/* The atelier: repaints a canvas stroke by stroke from the real scan,
   in the order the painter is recorded (or reconstructed) to have worked. */
(function () {
  'use strict';
  const A = (window.Atelier = {});
  const $ = id => document.getElementById(id);
  const el = { root: $('atelier'), cv: $('at-canvas'), brush: $('at-brush'), title: $('at-title'), meta: $('at-meta'), stages: $('at-stages'),
    note: $('at-note'), ev: $('at-ev'), stage: $('at-stage'), pigs: $('at-pigs'), play: $('at-play'), speed: $('at-speed'), scrub: $('at-scrub'),
    time: $('at-time'), restart: $('at-restart'), finish: $('at-finish'), close: $('at-close'), wrap: $('at-easel') };
  const bctx = el.brush.getContext('2d');
  let S = null, ctx = null; // current atelier session and the context being painted on
  const Painter = (window.Painter = {});

  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function blurred(src, f) { const w = Math.max(4, Math.round(src.width * f)), h = Math.max(4, Math.round(src.height * f));
    const a = mk(w, h), ax = a.getContext('2d'); ax.imageSmoothingQuality = 'high'; ax.drawImage(src, 0, 0, w, h);
    const m = mk(Math.round(src.width / 2), Math.round(src.height / 2)), mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(a, 0, 0, m.width, m.height);
    const b = mk(src.width, src.height), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(m, 0, 0, b.width, b.height); return b; }

  function prepare(work, img, size) {
    const sc = (size || 1000) / Math.max(img.width, img.height), W = Math.round(img.width * sc), H = Math.round(img.height * sc);
    const T = mk(W, H); T.getContext('2d').drawImage(img, 0, 0, W, H);
    const B1 = blurred(T, 1 / 40), B2 = blurred(T, 1 / 16);
    // monochrome underpaint from the mid blur
    const Uc = mk(W, H), ux = Uc.getContext('2d'); ux.drawImage(B2, 0, 0);
    const ud = ux.getImageData(0, 0, W, H), up = ud.data, d0 = hex(work.under[0]), d1 = hex(work.under[1]);
    for (let i = 0; i < up.length; i += 4) { const l = Math.pow((0.299 * up[i] + 0.587 * up[i + 1] + 0.114 * up[i + 2]) / 255, 0.85);
      up[i] = d0[0] + (d1[0] - d0[0]) * l; up[i + 1] = d0[1] + (d1[1] - d0[1]) * l; up[i + 2] = d0[2] + (d1[2] - d0[2]) * l; }
    ux.putImageData(ud, 0, 0);
    // small analysis grid: luminance, colour, edge direction and strength
    const q = 5, gw = Math.round(W / q), gh = Math.round(H / q), g = mk(gw, gh), gx = g.getContext('2d');
    gx.imageSmoothingQuality = 'high'; gx.drawImage(T, 0, 0, gw, gh); const gp = gx.getImageData(0, 0, gw, gh).data;
    const lum = new Float32Array(gw * gh), ang = new Float32Array(gw * gh), mag = new Float32Array(gw * gh);
    for (let i = 0; i < gw * gh; i++) lum[i] = (0.299 * gp[i * 4] + 0.587 * gp[i * 4 + 1] + 0.114 * gp[i * 4 + 2]) / 255;
    const sm = new Float32Array(gw * gh); // light smoothing so directions are stable
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let s = 0, n = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) { s += lum[yy * gw + xx]; n++; } } sm[y * gw + x] = s / n; }
    let mx = 0;
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x;
      const dx = sm[i - gw + 1] + 2 * sm[i + 1] + sm[i + gw + 1] - sm[i - gw - 1] - 2 * sm[i - 1] - sm[i + gw - 1];
      const dy = sm[i + gw - 1] + 2 * sm[i + gw] + sm[i + gw + 1] - sm[i - gw - 1] - 2 * sm[i - gw] - sm[i - gw + 1];
      mag[i] = Math.hypot(dx, dy); ang[i] = Math.atan2(dy, dx) + Math.PI / 2; if (mag[i] > mx) mx = mag[i]; }
    for (let i = 0; i < mag.length; i++) mag[i] = Math.min(1, mag[i] / (mx * 0.45));
    const P = { W, H, T, q, gw, gh, lum, ang, mag, gp };
    P.src = { sharp: T, b1: B1, b2: B2, under: Uc };
    return P;
  }

  function buildStrokes(work, P) {
    const R = rng(work.id.length * 7919 + work.title.length * 104729), { W, H, q, gw, gh, lum, ang, mag } = P;
    const gi = (x, y) => Math.min(gh - 1, Math.max(0, (y / q) | 0)) * gw + Math.min(gw - 1, Math.max(0, (x / q) | 0));
    const all = []; let t0 = 0;
    const trace = (x, y, len, w, base, wob) => {
      const st = Math.max(2.5, w * 0.5), n = Math.max(2, Math.round(len / st / 2)); const fw = [], bw = [];
      [1, -1].forEach(dir => { let px = x, py = y, pa = null;
        for (let k = 0; k < n; k++) { const i = gi(px, py); let a = mag[i] > 0.1 ? ang[i] : base; a += (R() - 0.5) * wob;
          if (pa !== null && Math.cos(a - pa) < 0) a += Math.PI; pa = a;
          px += Math.cos(a) * st * dir; py += Math.sin(a) * st * dir; (dir > 0 ? fw : bw).push(px, py); } });
      const pts = []; for (let k = bw.length - 2; k >= 0; k -= 2) pts.push(bw[k], bw[k + 1]); pts.push(x, y); for (let k = 0; k < fw.length; k++) pts.push(fw[k]);
      return pts;
    };
    const wfn = { uniform: () => 1, detail: i => Math.min(1, mag[i] * 1.6 + 0.02), dark: i => 0.12 + 0.88 * Math.pow(1 - lum[i], 1.4), light: i => 0.15 + 0.85 * Math.pow(lum[i], 1.2) };
    const scatter = (o, sIdx, region) => { // one layer of strokes for a paint stage
      const out = [], w0 = o.w * W / 1000 * (W < H ? 1.15 : 1), cell = Math.max(2.6, w0 * 0.6), cov = o.cov || 1;
      const x0 = region ? region.x0 : 0, y0 = region ? region.y0 : 0, x1 = region ? region.x1 : W, y1 = region ? region.y1 : H;
      for (let pass = 0; pass < Math.ceil(cov); pass++) { const keep = Math.min(1, cov - pass);
        for (let y = y0; y < y1; y += cell) for (let x = x0; x < x1; x += cell) {
          if (keep < 1 && R() > keep) { continue; }
          const px = x + R() * cell, py = y + R() * cell, i = gi(px, py); if (R() > wfn[o.weight || 'uniform'](i)) continue;
          const w = w0 * (0.65 + R() * 0.7), base = o.hatchy ? work.hatch + (R() - 0.5) * 0.3 : work.hatch;
          const s = { p: trace(px, py, o.len * W / 1000 * (0.6 + R() * 0.8), w, base, o.hatchy ? 0.25 : 0.7), w, a: o.alpha, src: o.src, s: sIdx, br: !o.soft && w > 5 };
          s.k = o.order === 'y' ? py + R() * H * 0.12 : o.order === 'lum' ? lum[i] + R() * 0.12 : o.order === 'lumrev' ? -lum[i] + R() * 0.12 : o.order === 'pass' ? pass + R() : R();
          out.push(s); } }
      return out.sort((a, b) => a.k - b.k);
    };
    const stages = work.stages.map((st, sIdx) => {
      let list = [];
      if (st.kind === 'ground') { const rows = 7, bh = H / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < 6; c++) { const xa = W * c / 6 - 10, xb = W * (c + 1) / 6 + 10, yy = bh * (r + 0.5);
          list.push({ p: [xa, yy + (R() - 0.5) * 8, (xa + xb) / 2, yy + (R() - 0.5) * 10, xb, yy + (R() - 0.5) * 8], w: bh * 1.25, a: 0.93, col: st.color, s: sIdx }); } }
      else if (st.kind === 'draw') {
        if (st.style === 'grid') { const n = W > H ? 10 : 7, c = W / n;
          for (let x = c; x < W - 1; x += c) list.push({ p: [x, 0, x, H], w: 1, a: 0.45, col: '#8a2d22', s: sIdx });
          for (let y = c; y < H - 1; y += c) list.push({ p: [0, y, W, y], w: 1, a: 0.45, col: '#8a2d22', s: sIdx }); }
        const cell = st.style === 'incise' ? 26 : 6.5, th = st.style === 'incise' ? 0.55 : 0.4, cont = [];
        for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) { const px = x + R() * cell, py = y + R() * cell, i = gi(px, py);
          if (mag[i] < th) continue;
          const len = st.style === 'incise' ? 90 + R() * 80 : 22 + R() * 26;
          cont.push({ p: trace(px, py, len, 5, work.hatch, st.style === 'incise' ? 0.1 : 0.2), w: st.style === 'incise' ? 1.5 : 0.8 + R() * 0.5, a: st.style === 'incise' ? 0.6 : 0.55 + R() * 0.3,
            col: st.color, s: sIdx, dots: st.style === 'pounce', k: py * 0.6 + px * 0.25 + R() * 160 }); }
        cont.sort((a, b) => a.k - b.k); list = list.concat(cont);
        if (st.style === 'pounce' || st.style === 'line') { // shading hatches in the darks, at the painter's hatching angle
          const hs = []; for (let y = 0; y < H; y += 13) for (let x = 0; x < W; x += 13) { const px = x + R() * 13, py = y + R() * 13, i = gi(px, py);
            if (lum[i] > 0.34 || R() > 0.55) continue; const L = 9 + R() * 9, ca = Math.cos(work.hatch), sa = Math.sin(work.hatch);
            hs.push({ p: [px - ca * L, py - sa * L, px + ca * L, py + sa * L], w: 0.9, a: 0.28, col: st.color, s: sIdx, k: py + R() * 120 }); }
          list = list.concat(hs.sort((a, b) => a.k - b.k)); }
      }
      else if (st.kind === 'paint') list = scatter(st, sIdx);
      else if (st.kind === 'sectional') { const cols = W > H ? 5 : 4, rows = W > H ? 4 : 5, cells = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x0: W * c / cols, x1: W * (c + 1) / cols, y0: H * r / rows, y1: H * (r + 1) / rows,
          d: Math.hypot((c + 0.5) / cols - st.focus[0], (r + 0.5) / rows - st.focus[1]) + R() * 0.08 });
        cells.sort((a, b) => a.d - b.d).forEach(cl => {
          list = list.concat(scatter({ src: 'b2', w: 17, len: 36, cov: 1.3, alpha: 0.92, weight: 'uniform', order: 'random' }, sIdx, cl),
            scatter({ src: 'sharp', w: 8, len: 20, cov: 1.3, alpha: 0.95, weight: 'uniform', order: 'random' }, sIdx, cl),
            scatter({ src: 'sharp', w: 3.6, len: 11, cov: 1, alpha: 1, weight: 'detail', order: 'random' }, sIdx, cl)); }); }
      else if (st.kind === 'varnish') for (let i = 0; i < 24; i++) list.push({ full: true, a: 0.2, s: sIdx, p: [W / 2, H / 2] });
      const info = { t0, dur: st.dur, n: list.length, first: all.length };
      list.forEach((s, i) => { s.t = t0 + st.dur * (i + 1) / list.length; all.push(s); }); t0 += st.dur; return info;
    });
    return { all, stages, total: t0 };
  }

  function drawStroke(S, s) {
    const P = S.P;
    if (s.full) { ctx.globalAlpha = s.a; ctx.drawImage(P.T, 0, 0); ctx.globalAlpha = 1; return; }
    const p = s.p;
    if (s.dots) { ctx.fillStyle = s.col; ctx.globalAlpha = s.a; for (let i = 0; i < p.length; i += 2) { ctx.beginPath(); ctx.arc(p[i], p[i + 1], 1.05, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; return; }
    const path = new Path2D(); path.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) path.lineTo(p[i], p[i + 1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s.w; ctx.globalAlpha = s.a; ctx.strokeStyle = s.col || S.pat[s.src]; ctx.stroke(path);
    if (s.br) { const o = s.w * 0.22; ctx.lineWidth = Math.max(0.6, s.w * 0.1); ctx.globalAlpha = s.a * 0.11;
      ctx.setTransform(1, 0, 0, 1, -o, -o); ctx.strokeStyle = '#fff6e0'; ctx.stroke(path); ctx.setTransform(1, 0, 0, 1, o, o); ctx.strokeStyle = '#140c06'; ctx.stroke(path); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.globalAlpha = 1;
  }
  function reset(S) { ctx = S.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = S.work.support; ctx.fillRect(0, 0, S.P.W, S.P.H);
    // faint weave or grain on the bare support
    ctx.globalAlpha = 0.06; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1; ctx.beginPath();
    const panel = /panel/.test(S.work.medium); for (let i = 0; i < (panel ? S.P.W : S.P.H); i += panel ? 7 : 4) { if (panel) { ctx.moveTo(i, 0); ctx.lineTo(i + 3, S.P.H); } else { ctx.moveTo(0, i); ctx.lineTo(S.P.W, i); } }
    ctx.stroke(); ctx.globalAlpha = 1; S.i = 0; }
  function advance(S) { ctx = S.ctx; const a = S.B.all; let last = null; while (S.i < a.length && a[S.i].t <= S.t) { last = a[S.i]; drawStroke(S, last); S.i++; } return last; }
  Painter.create = function (work, img, size, canvas) { const P = prepare(work, img, size), B = buildStrokes(work, P), cvs = canvas || mk(P.W, P.H); cvs.width = P.W; cvs.height = P.H;
    const c = cvs.getContext('2d'), pat = {}; Object.keys(P.src).forEach(k => pat[k] = c.createPattern(P.src[k], 'no-repeat'));
    const s = { work, P, B, pat, canvas: cvs, ctx: c, t: 0, i: 0, tip: null }; reset(s); return s; };
  Painter.to = function (s, t) { t = Math.max(0, Math.min(s.B.total, t)); if (t < s.t) reset(s); s.t = t; const l = advance(s); if (l) s.tip = l; return l; };
  function seek(t) { Painter.to(S, t); ui(true); drawBrush(true); }

  function stageAt(t) { const st = S.B.stages; for (let i = st.length - 1; i >= 0; i--) if (t >= st[i].t0) return i; return 0; }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function ui(force) {
    const si = S.t >= S.B.total ? S.work.stages.length - 1 : stageAt(S.t);
    if (force || si !== S.si) { S.si = si; const st = S.work.stages[si];
      el.stage.textContent = `${si + 1} of ${S.work.stages.length}  ${st.name}`; el.note.textContent = st.note;
      el.ev.textContent = st.ev === 'doc' ? 'Recorded' : 'Reconstructed'; el.ev.className = 'ev ' + st.ev;
      el.ev.title = st.ev === 'doc' ? 'Supported by a technical study, a restoration report or a period account' : 'Inferred from the painter’s known practice and unfinished works';
      el.pigs.innerHTML = ''; (st.pig || []).forEach(k => { const li = document.createElement('li'); const sw = document.createElement('i'); sw.style.background = PIG[k][1]; li.append(sw, PIG[k][0]); el.pigs.append(li); });
      [...el.stages.children].forEach((b, i) => { b.classList.toggle('on', i === si); b.classList.toggle('done', i < si); b.setAttribute('aria-current', i === si ? 'step' : 'false'); }); }
    el.scrub.value = Math.round(S.t / S.B.total * 1000); el.time.textContent = `${fmt(S.t)} / ${fmt(S.B.total)}`;
    el.play.textContent = S.t >= S.B.total ? 'Watch again' : S.playing ? 'Pause' : 'Paint';
  }
  function drawBrush(still) {
    const c = el.brush, W = S.P.W, H = S.P.H; bctx.clearRect(0, 0, c.width, c.height);
    if (!S.tip || S.t >= S.B.total || S.tip.full) return;
    const p = S.tip.p, tx = p[p.length - 2], ty = p[p.length - 1];
    if (!S.bx) { S.bx = tx; S.by = ty; } const k = still ? 1 : 0.38; S.bx += (tx - S.bx) * k; S.by += (ty - S.by) * k;
    const x = S.bx, y = S.by, bw = Math.max(3, Math.min(34, S.tip.w)), i = Math.min(S.P.gh - 1, Math.max(0, (y / S.P.q) | 0)) * S.P.gw + Math.min(S.P.gw - 1, Math.max(0, (x / S.P.q) | 0));
    const col = S.tip.col || `rgb(${S.P.gp[i * 4]},${S.P.gp[i * 4 + 1]},${S.P.gp[i * 4 + 2]})`;
    const hx = 0.58, hy = 0.81, L = Math.max(150, H * 0.24);
    bctx.save(); bctx.translate(x, y); bctx.lineCap = 'round';
    bctx.globalAlpha = 0.22; bctx.strokeStyle = '#000'; bctx.lineWidth = 9; bctx.beginPath(); bctx.moveTo(8, 12); bctx.lineTo(hx * L + 16, hy * L + 22); bctx.stroke(); bctx.globalAlpha = 1;
    bctx.strokeStyle = col; bctx.lineWidth = bw; bctx.beginPath(); bctx.moveTo(0, 0); bctx.lineTo(hx * 22, hy * 22); bctx.stroke();
    bctx.lineCap = 'butt'; bctx.strokeStyle = '#b9b3a6'; bctx.lineWidth = Math.max(6, bw * 0.8); bctx.beginPath(); bctx.moveTo(hx * 20, hy * 20); bctx.lineTo(hx * 44, hy * 44); bctx.stroke();
    bctx.lineCap = 'round'; bctx.strokeStyle = '#6a3f22'; bctx.lineWidth = 7; bctx.beginPath(); bctx.moveTo(hx * 44, hy * 44); bctx.lineTo(hx * L, hy * L); bctx.stroke();
    bctx.strokeStyle = 'rgba(255,230,190,.35)'; bctx.lineWidth = 2; bctx.beginPath(); bctx.moveTo(hx * 46 - 2, hy * 46 - 2); bctx.lineTo(hx * L - 2, hy * L - 2); bctx.stroke();
    bctx.restore();
  }
  let last = 0;
  function frame(now) {
    if (!S) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (S.playing) { const l = Painter.to(S, S.t + dt * S.speed); if (window.Sound) Sound.brush(l ? Math.min(1, l.w / 30 + 0.25) : 0); if (S.t >= S.B.total) { S.playing = false; if (window.Sound) Sound.brush(0); } ui(false); } else if (window.Sound) Sound.brush(0);
    drawBrush(false);
  }

  A.open = function (work, img) {
    el.root.hidden = false; document.body.classList.add('in-atelier');
    el.title.textContent = work.title; el.meta.textContent = `${work.artist}, ${work.date}. ${work.medium}, ${Math.round(work.h * 100)} × ${Math.round(work.w * 100)} cm.`;
    S = Painter.create(work, img, 1000, el.cv); const P = S.P, B = S.B; Object.assign(S, { si: -1, playing: true, speed: +el.speed.value });
    el.brush.width = P.W; el.brush.height = P.H; el.wrap.style.aspectRatio = `${P.W} / ${P.H}`; el.wrap.style.setProperty('--ar', P.W / P.H);
    el.stages.innerHTML = ''; work.stages.forEach((st, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = st.name; b.title = 'Jump to this stage';
      b.style.flexGrow = st.dur; b.addEventListener('click', () => { seek(B.stages[i].t0 + 0.01); S.playing = true; ui(true); }); el.stages.append(b); });
    ui(true); last = performance.now(); requestAnimationFrame(frame); el.play.focus();
    A.session = S;
  };
  A.close = function () { if (window.Sound) Sound.brush(0); S = null; A.session = null; el.root.hidden = true; document.body.classList.remove('in-atelier'); A.onClose && A.onClose(); };
  A.seek = t => S && seek(t);
  el.play.addEventListener('click', () => { if (!S) return; if (S.t >= S.B.total) { seek(0); S.playing = true; } else S.playing = !S.playing; ui(true); });
  el.speed.addEventListener('change', () => { if (S) S.speed = +el.speed.value; });
  el.scrub.addEventListener('input', () => { if (S) seek(el.scrub.value / 1000 * S.B.total); });
  el.restart.addEventListener('click', () => { if (S) { seek(0); S.playing = true; ui(true); } });
  el.finish.addEventListener('click', () => { if (S) { S.playing = false; seek(S.B.total); } });
  el.close.addEventListener('click', A.close);
  addEventListener('keydown', e => { if (!S) return; if (e.code === 'Escape') A.close(); });
})();
