/* Sound (recorded ambiences, footsteps and score made with ElevenLabs, over a synthesised hall) and the film: a directed camera pass through the rooms
   in which each famous canvas repaints itself on the wall as the camera pushes in. */
(function () {
  'use strict';
  const G = window.Gallery, $ = id => document.getElementById(id);

  /* ---------------- sound ---------------- */
  const Sound = (window.Sound = { on: false, muted: false });
  let ac, master, verb, brushGain, brushTarget = 0, padTimer = null, chordI = 0;
  function noiseBuf(sec, brown) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; }
  Sound.start = function () {
    if (Sound.on) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    Sound.on = true; master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); master.gain.linearRampToValueAtTime(Sound.muted ? 0 : 0.7, ac.currentTime + 3);
    // a long hall reverb from decaying noise
    const len = ac.sampleRate * 4.5, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const e = Math.pow(1 - i / len, 2.6); lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * e; } }
    verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.9; verb.connect(vg); vg.connect(master);
    // room tone
    const tone = ac.createBufferSource(); tone.buffer = noiseBuf(4, true); tone.loop = true; const tf = ac.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 320; const tg = ac.createGain(); tg.gain.value = 0.05; tone.connect(tf); tf.connect(tg); tg.connect(master); tone.start();
    // brush: filtered noise whose level follows the strokes
    const bn = ac.createBufferSource(); bn.buffer = noiseBuf(3, false); bn.loop = true; const bf = ac.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 2400; bf.Q.value = 0.8; brushGain = ac.createGain(); brushGain.gain.value = 0;
    bn.connect(bf); bf.connect(brushGain); brushGain.connect(master); bn.start();
    chord(); padTimer = setInterval(chord, 11000);
    // recorded layers: room ambiences that crossfade as you move, a real footstep, the step-inside whoosh and the film score
    amb = ac.createGain(); amb.gain.value = 1; amb.connect(master);
    const load = n => fetch('../louvre/sound/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { const q = ac.decodeAudioData(b, ok, no); if (q && q.catch) q.catch(() => {}); })).then(buf => (bufs[n] = buf)).catch(() => null);
    ['gallery', 'stair', 'salon'].forEach(n => load(n).then(buf => { if (!buf) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(amb); s.start(0, Math.random() * buf.duration); layers[n] = g; Sound.scene(scene, true); }));
    ['step', 'whoosh'].forEach(load); fetch('sound/score.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { const q = ac.decodeAudioData(b, ok, no); if (q && q.catch) q.catch(() => {}); })).then(buf => (bufs.score = buf)).catch(() => load('score'));
    Sound.music(Sound.musicOn);
  };
  let amb = null, scene = 'gallery', scoreSrc = null, scoreGain = null; const bufs = {}, layers = {}, LEVEL = { gallery: 0.55, stair: 0.6, salon: 0.42 };
  Sound.scene = function (name, force) { if (!Sound.on || (name === scene && !force)) return; scene = name; const t = ac.currentTime;
    Object.keys(layers).forEach(k => layers[k].gain.setTargetAtTime(k === name ? LEVEL[k] : 0, t, 1.2)); };
  Sound.score = function (on) { if (!Sound.on) return; const t = ac.currentTime; filmScore = !!on; if (on) stopTrack(1); else if (Sound.musicOn) musicTimer = setTimeout(nextTrack, 3000);
    if (on && bufs.score && !scoreSrc) { scoreSrc = ac.createBufferSource(); scoreSrc.buffer = bufs.score; scoreGain = ac.createGain(); scoreGain.gain.setValueAtTime(0, t); scoreGain.gain.linearRampToValueAtTime(0.5, t + 3);
      scoreSrc.connect(scoreGain); scoreGain.connect(master); scoreSrc.start(t); scoreSrc.onended = () => { scoreSrc = null; }; amb.gain.setTargetAtTime(0.35, t, 1); }
    if (!on && scoreSrc) { const s = scoreSrc; scoreGain.gain.setTargetAtTime(0, t, 0.8); s.stop(t + 4); scoreSrc = null; amb.gain.setTargetAtTime(1, t, 1.5); } };
  const CHORDS = [[146.8, 220, 261.6, 329.6, 349.2], [116.5, 174.6, 233.1, 293.7, 440], [130.8, 196, 246.9, 329.6, 392], [110, 164.8, 220, 261.6, 392]];
  function chord() { if (!ac || ac.state !== 'running' || (typeof musicEl !== 'undefined' && musicEl)) return; const notes = CHORDS[chordI++ % CHORDS.length], t = ac.currentTime;
    notes.forEach((f, i) => { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700 + i * 120; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.016, t + 4.5); g.gain.setValueAtTime(0.016, t + 9); g.gain.linearRampToValueAtTime(0, t + 16);
      [-4, 5].forEach(det => { const o = ac.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = det + Math.random() * 3; o.connect(lp); o.start(t); o.stop(t + 16.5); });
      lp.connect(g); g.connect(verb); g.connect(master); }); }
  Sound.step = function () { if (!Sound.on || ac.state !== 'running') return; if (bufs.step) { const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs.step; s.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.value = 0.26 + Math.random() * 0.08; s.connect(g); g.connect(master); g.connect(verb); s.start(t); return; }
    const t = ac.currentTime, s = ac.createBufferSource(); s.buffer = noiseBuf(0.09, false); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420 + Math.random() * 200;
    const g = ac.createGain(); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); s.connect(f); f.connect(g); g.connect(master); g.connect(verb); s.start(t);
    const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.08); og.gain.setValueAtTime(0.12, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.12); };
  Sound.whoosh = function () { if (!Sound.on || ac.state !== 'running') return; if (bufs.whoosh) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs.whoosh; g.gain.value = 0.7; s.connect(g); g.connect(master); g.connect(verb); s.start(); return; }
    const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noiseBuf(2, false);
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(3200, t + 1.1); f.frequency.exponentialRampToValueAtTime(500, t + 1.9);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 2); n.connect(f); f.connect(g); g.connect(master); g.connect(verb); n.start(t); n.stop(t + 2.1);
    [523.3, 659.3, 784, 1046.5].forEach((fr, i) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = fr; og.gain.setValueAtTime(0, t + 0.7); og.gain.linearRampToValueAtTime(0.03, t + 1.1 + i * 0.05); og.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
      o.connect(og); og.connect(verb); o.start(t + 0.7); o.stop(t + 4.6); }); };

  /* Music for walking: a few quiet pieces made with ElevenLabs, played in turn under the room sound. Off during the film, which has its own score. */
  const PLAYLIST = ['sound/met-walk-1.mp3', 'sound/met-walk-2.mp3', 'sound/met-walk-3.mp3']; let musicEl = null, musicGain = null, musicI = Math.floor(Math.random() * PLAYLIST.length), musicTimer = null, filmScore = false;
  try { Sound.musicOn = localStorage.getItem('mc-music') !== 'off'; } catch (e) { Sound.musicOn = true; }
  const MUSIC_LEVEL = 0.34;
  function nextTrack() { clearTimeout(musicTimer); if (!Sound.on || !Sound.musicOn || filmScore) return;
    const el = new Audio(PLAYLIST[musicI++ % PLAYLIST.length]); el.crossOrigin = 'anonymous'; el.preload = 'auto'; let src;
    try { src = ac.createMediaElementSource(el); } catch (e) { return; }
    const g = ac.createGain(); g.gain.value = 0; src.connect(g); g.connect(master);
    el.addEventListener('playing', () => g.gain.setTargetAtTime(MUSIC_LEVEL, ac.currentTime, 1.6), { once: true });
    el.addEventListener('timeupdate', () => { if (el.duration && el.duration - el.currentTime < 5 && !el._fading) { el._fading = true; g.gain.setTargetAtTime(0, ac.currentTime, 1.4); } });
    el.addEventListener('ended', () => { if (musicEl === el) { musicEl = null; musicTimer = setTimeout(nextTrack, 7000); } });
    el.addEventListener('error', () => { if (musicEl !== el) return; if (!el._alt) { el._alt = true; el.src = el.src.replace(/sound\/met-walk-/, '../louvre/sound/louvre-walk-').replace('/met/../louvre/', '/louvre/'); el.play().catch(() => {}); return; } musicEl = null; musicTimer = setTimeout(nextTrack, 15000); });
    musicEl = el; musicGain = g; el.play().catch(() => {}); }
  function stopTrack(fade) { clearTimeout(musicTimer); if (!musicEl) return; const el = musicEl, g = musicGain; musicEl = null;
    g.gain.setTargetAtTime(0, ac.currentTime, fade || 0.8); setTimeout(() => { el.pause(); el.src = ''; }, (fade || 0.8) * 5000); }
  Sound.music = function (on) { Sound.musicOn = on; try { localStorage.setItem('mc-music', on ? 'on' : 'off'); } catch (e) {}
    if (!Sound.on) return; if (on && !musicEl && !filmScore) nextTrack(); if (!on) stopTrack(); };
  Sound.playing = () => !!musicEl;
  Sound.brush = function (level) { if (!Sound.on) return; if (level === brushTarget) return; brushTarget = level; brushGain.gain.setTargetAtTime(level * 0.05, ac.currentTime, 0.08); };
  Sound.duck = function (d) { Sound.ducked = d; if (Sound.on && !Sound.muted) master.gain.setTargetAtTime(d ? 0.22 : 0.7, ac.currentTime, 0.4); };
  Sound.mute = function (m) { Sound.muted = m; if (Sound.on) master.gain.setTargetAtTime(m ? 0 : 0.7, ac.currentTime, 0.2); };
  G.onStep = () => Sound.step();

  /* ---------------- film ---------------- */
  const Film = (window.Film = { playing: false });
  const card = $('film-card'), ck = $('fc-kicker'), ct = $('fc-title'), cs = $('fc-sub');
  let shots = [], si = 0, t = 0, session = null, saved = null, uploadTick = 0;
  const lerp = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function roomShot(id, flip) { const r = ROOMS.find(q => q.id === id), alongX = (r.x1 - r.x0) >= (r.z1 - r.z0), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, L = alongX ? r.x1 - r.x0 : r.z1 - r.z0, s = flip ? -1 : 1;
    const p = f => alongX ? [cx + s * L * f, cz + 1.2] : [cx + 1.6, cz + s * L * f], a = p(alongX ? -0.36 : -0.19), b = p(alongX ? -0.05 : 0.1), yaw = alongX ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : (s > 0 ? Math.PI : 0);
    return { kind: 'room', dur: 9, a: { x: a[0], z: a[1], eye: 4.6, yaw: yaw - 0.1, pitch: -0.05, fov: 0.95 }, b: { x: b[0], z: b[1], eye: 2.1, yaw: yaw + 0.08, pitch: 0.06, fov: 0.9 }, kicker: r.no, title: r.name, sub: r.sub }; }
  function workShot(id, side) { const w = WORKS.find(q => q.id === id); if (!w || !w.view || !w.img) return null; const r = ROOMS.find(q => q.id === w.room), d = w.view.dist;
    const inside = (x, z) => [clamp(x, r.x0 + 1.2, r.x1 - 1.2), clamp(z, r.z0 + 1.2, r.z1 - 1.2)];
    const a = inside(w.x + w.nn[0] * d * 2.0 + w.r[0] * side * Math.max(1.2, w.w * 0.3), w.z + w.nn[2] * d * 2.0 + w.r[2] * side * Math.max(1.2, w.w * 0.3)), b = inside(w.x + w.nn[0] * d * 1.15 - w.r[0] * side * 0.25, w.z + w.nn[2] * d * 1.15 - w.r[2] * side * 0.25);
    return { kind: 'work', dur: 13, w, a: { x: a[0], z: a[1], eye: 1.75, fov: 0.92 }, b: { x: b[0], z: b[1], eye: Math.min(w.cy, 2.4), fov: 0.74 }, kicker: w.artist, title: w.title, sub: `${w.date}. ${w.medium}, ${Math.round(w.h * 100)} × ${Math.round(w.w * 100)} cm` }; }
  function hallShot() { return { kind: 'statue', dur: 13, a: { x: 3, z: 26.5, eye: 1.6, fov: 1.05 }, b: { x: -5.5, z: 17.5, eye: 2.6, fov: 0.9 }, target: [0, 6.5, 9], kicker: 'The Metropolitan Museum of Art, New York', title: 'The Great Hall', sub: 'Richard Morris Hunt’s entrance on Fifth Avenue, opened in 1902.' }; }
  function dendurShot() { return { kind: 'statue', dur: 15, a: { x: -12.6, z: 20.6, eye: 1.6, fov: 1.0 }, b: { x: -14.2, z: 25.2, eye: 2.2, fov: 0.85 }, target: [-24, 3.4, 19], kicker: 'The Sackler Wing', title: 'The Temple of Dendur', sub: 'Built on the Nile about 10 B.C. Given by Egypt to the United States in 1965.' }; }
  function crossingShot() { const w = WORKS.find(q => q.id === 'washington-delaware'); if (!w) return null;
    return { kind: 'statue', dur: 14, a: { x: 20, z: -0.8, eye: 1.65, fov: 0.95 }, b: { x: 31.5, z: 0.3, eye: 1.8, fov: 0.8 }, target: [w.x, w.cy, w.z], kicker: 'The American Wing', title: 'Washington Crossing the Delaware', sub: 'Emanuel Leutze, 1851. Almost six and a half metres wide.' }; }
  function innerShot(id) { const w = WORKS.find(q => q.id === id); if (!G.canEnter(w)) return null; return { kind: 'inner', dur: 15, w, kicker: 'Inside the painting', title: w.title, sub: 'The canvas rebuilt in depth from the picture itself' }; }
  /* Film.playOnly(['room:etats', 'work:mona-lisa:-1', 'inner:raft-of-the-medusa', 'special:victory']) plays just those shots (used to record short clips). */
  let only = null; const SPECIAL = { hall: hallShot, dendur: dendurShot, crossing: crossingShot };
  function pick(k) { const [kind, id, x] = String(k).split(':'); if (kind === 'room') return roomShot(id, x === 'flip'); if (kind === 'work') return workShot(id, +x || 1);
    if (kind === 'inner') return innerShot(id); if (kind === 'special' && SPECIAL[id]) return SPECIAL[id](); return null; }
  function plan() { if (only) { const o = only; only = null; return o.map(pick).filter(Boolean); } return [hallShot(), dendurShot(),
      roomShot('masters', false), workShot('harvesters', 1), workShot('juan-de-pareja', -1), workShot('death-of-socrates', 1),
      roomShot('dutch', false), workShot('aristotle-homer', 1), workShot('water-pitcher', -1),
      roomShot('modern', true), workShot('wheat-field-cypresses', 1), workShot('dance-class', -1), workShot('horse-fair', 1),
      crossingShot(), workShot('washington-delaware', 1), workShot('madame-x', -1), workShot('heart-of-the-andes', 1), innerShot('wheat-field-cypresses')].filter(Boolean); }
  function begin(i) { si = i; t = 0; const s = shots[i]; if (session) { G.setImage(session.work, session.work.img); session = null; }
    if (G.isInside()) G.leaveInside(true); if (s.kind === 'inner') { s.cam = G.enterInsideNow(s.w); if (window.Sound) Sound.whoosh(); }
    if (s.kind === 'work') { session = Painter.create(s.w, s.w.img, 600); G.setWorkCanvas(s.w, session.canvas); }
    ck.textContent = s.kicker; ct.textContent = s.title; cs.textContent = s.sub; card.classList.toggle('room', s.kind === 'room'); }
  Film.playOnly = function (list) { only = list; Film.play(); };
  Film.play = function () { if (Film.playing || !G.ready) return; if (G.inspecting()) G.inspect(null); shots = plan(); if (!shots.length) return; saved = Object.assign({}, G.cam); Sound.start(); Sound.score(true); Film.playing = G.film = true; document.body.classList.add('film'); G.setFade(0); begin(0); };
  Film.stop = function () { if (!Film.playing) return; Film.playing = G.film = false; Sound.score(false); if (G.isInside()) G.leaveInside(true); document.body.classList.remove('film'); card.classList.remove('show'); if (window.Sound) Sound.brush(0);
    if (session) { G.setImage(session.work, session.work.img); session = null; } const c = G.cam; c.eye = 1.65; c.fov = 1.05; c.pitch = clamp(c.pitch, -0.3, 0.5);
    const r = G.roomAt(c.x, c.z); c.x = clamp(c.x, r.x0 + 1.6, r.x1 - 1.6); c.z = clamp(c.z, r.z0 + 1.6, r.z1 - 1.6); G.syncLook(); G.setFade(1); };
  G.onTick = function (dt) { if (!Film.playing) return; const s = shots[si], c = G.cam; t += dt; const u = clamp(t / s.dur, 0, 1), e = ease(u);
    if (s.kind === 'inner') { const ic = s.cam, info = G.innerInfo(); if (ic && info) { ic.z = lerp(0.1, -info.D * 0.22, e); ic.x = Math.sin(u * 2.4) * info.Wp * 0.025; ic.y = Math.sin(u * 1.7) * info.Hp * 0.02; ic.yaw = Math.sin(u * 2.1 + 0.4) * 0.05; ic.pitch = (info.p0 || 0) + 0.02; }
      G.setFade(Math.max(0, Math.min(1, t / 0.9, (s.dur - t) / 1.6))); card.classList.toggle('show', t > 1.6 && t < s.dur - 2); if (t >= s.dur) { if (si + 1 < shots.length) begin(si + 1); else Film.stop(); } return; }
    c.fy = s.kind === 'statue' ? G.floorAt(lerp(s.a.x, s.b.x, e), lerp(s.a.z, s.b.z, e)) : 0;
    c.x = lerp(s.a.x, s.b.x, e); c.z = lerp(s.a.z, s.b.z, e); c.eye = lerp(s.a.eye, s.b.eye, e); c.fov = lerp(s.a.fov, s.b.fov, e) * (innerWidth < innerHeight ? 1.22 : 1);
    if (s.kind === 'room') { c.yaw = lerp(s.a.yaw, s.b.yaw, e); c.pitch = lerp(s.a.pitch, s.b.pitch, e); }
    else if (s.kind === 'statue') { const [tx, ty, tz] = s.target, dx = tx - c.x, dz = tz - c.z; c.yaw = Math.atan2(dx, -dz); c.pitch = Math.atan2(ty - (c.eye + c.fy), Math.hypot(dx, dz)); }
    else { const w = s.w, dx = w.x - c.x, dz = w.z - c.z; c.yaw = Math.atan2(dx, -dz); c.pitch = Math.atan2(w.cy - c.eye, Math.hypot(dx, dz));
      const pu = clamp((u - 0.06) / 0.74, 0, 1), l = Painter.to(session, session.B.total * pu); if (window.Sound) Sound.brush(l && pu < 1 ? 0.7 : 0);
      if (l && (uploadTick++ % 2 === 0 || pu >= 1)) G.setWorkCanvas(w, session.canvas); }
    G.setFade(Math.max(0, Math.min(1, t / 0.7, (s.dur - t) / 0.6))); card.classList.toggle('show', t > 1.2 && t < s.dur - 1.4);
    if (t >= s.dur) { if (si + 1 < shots.length) begin(si + 1); else Film.stop(); } };
  addEventListener('keydown', e => { if (Film.playing && e.code === 'Escape') Film.stop(); });
})();
