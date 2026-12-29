/* Dirt Whip MX - game loop, camera, modes, HUD, menus and saves. */
(function () {
  'use strict';
  var MX = window.MX, T = THREE, clamp = MX.clamp, lerp = MX.lerp, smooth = MX.smooth, PI = Math.PI, STEP = MX.STEP, au = MX.audio;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- saves ---------- */
  var KEY = 'gnmx-';
  function load(k, d) { try { var v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var save = load('save', null) || {};
  save = { lap: save.lap || {}, rlap: save.rlap || {}, fs: save.fs || {}, pos: save.pos || {}, win: save.win || {}, race: save.race || {}, unl: save.unl || [], kit: save.kit || 0, mode: save.mode || 'race', track: save.track || 'meadow', cls: save.cls === undefined ? 0 : save.cls, seen: !!save.seen, mute: !!save.mute, gfx: save.gfx || 'auto', low: save.low || 0, combo: save.combo || 0, cam: save.cam || 0 };
  function persist() { store('save', save); }

  /* ---------- bikes to pick, and how the locked ones are earned ---------- */
  var KITS = [
    { name: 'Ember', plastic: '#ff5410', jersey: '#ff5410', pants: '#23262e', helmet: '#f6f6f4', num: '27' },
    { name: 'Cobalt', plastic: '#1767e8', jersey: '#1767e8', pants: '#eceef2', helmet: '#1767e8', num: '14' },
    { name: 'Lime', plastic: '#4cc718', jersey: '#20242b', pants: '#4cc718', helmet: '#4cc718', num: '61' },
    { name: 'Redline', plastic: '#dc1a1a', jersey: '#f4f4f2', pants: '#dc1a1a', helmet: '#dc1a1a', num: '5', backFg: '#dc1a1a', backBg: '#ffffff', how: 'Finish a race in the top 3' },
    { name: 'Bogwater', plastic: '#6b7a2c', jersey: '#c4b27a', pants: '#3f3524', helmet: '#6b7a2c', num: '38', how: 'Finish top 3 at Blackwater Woods' },
    { name: 'Mirage', plastic: '#12a89d', jersey: '#f0d9a8', pants: '#12a89d', helmet: '#f0d9a8', num: '80', backFg: '#0c6d66', backBg: '#ffffff', how: 'Win at Dune Basin' },
    { name: 'Blackout', plastic: '#1c1d22', jersey: '#1c1d22', pants: '#1c1d22', helmet: '#e8b021', num: '66', plateBg: '#e8b021', backFg: '#e8b021', how: 'Win at Floodlight Arena' },
    { name: 'Dusk', plastic: '#ee3f8c', jersey: '#6a3bd1', pants: '#2a1b52', helmet: '#ee3f8c', num: '93', how: 'Score 24,000 in Freestyle at Sundown Quarry' },
    { name: 'Glacier', plastic: '#e9f4fb', jersey: '#5fd0ff', pants: '#e9f4fb', helmet: '#5fd0ff', num: '9', plateBg: '#1b3b5a', plateFg: '#ffffff', how: 'Set a gold lap in Time Trial' },
    { name: 'Sheesh', plastic: '#8b2bff', jersey: '#d9ff1f', pants: '#8b2bff', helmet: '#d9ff1f', num: '100', backFg: '#8b2bff', backBg: '#ffffff', how: 'Land a single jump worth 4,000' },
    { name: 'Number One', plastic: '#e3ab22', jersey: '#ffffff', pants: '#e3ab22', helmet: '#e3ab22', num: '1', plateBg: '#c81e1e', plateFg: '#ffffff', backFg: '#b8860b', backBg: '#201a08', how: 'Win a race on every track' }
  ];
  var RIVALS = [
    { name: 'Knobby', plastic: '#ffd21a', jersey: '#ffd21a', pants: '#1d1f26', helmet: '#1d1f26', num: '22', backFg: '#111318', backBg: '#ffffff' }, { name: 'Rutabaga', plastic: '#7d2fd0', jersey: '#f0f0ee', pants: '#7d2fd0', helmet: '#7d2fd0', num: '48', backFg: '#7d2fd0', backBg: '#fff' },
    { name: 'Kickstand', plastic: '#e02424', jersey: '#e02424', pants: '#ffffff', helmet: '#ffffff', num: '3' }, { name: 'Loam Ranger', plastic: '#1f9a4c', jersey: '#1f9a4c', pants: '#e8e8e4', helmet: '#f2c21a', num: '71' },
    { name: 'Big Cheddar', plastic: '#ff8a14', jersey: '#262932', pants: '#ff8a14', helmet: '#ff8a14', num: '55' }, { name: 'Muddy Wells', plastic: '#f2f2f0', jersey: '#2456c4', pants: '#2456c4', helmet: '#f2f2f0', num: '12' }, { name: 'Tess Torque', plastic: '#15b4d8', jersey: '#15b4d8', pants: '#17344a', helmet: '#ff4f8b', num: '88' }
  ];
  var CLASSES = [{ name: 'Rookie', sub: 'Easy going', a: 0.75, b: 0.885, rb: 0.035 }, { name: 'Expert', sub: 'A real fight', a: 0.87, b: 0.97, rb: 0.03 }, { name: 'Pro', sub: 'No mercy', a: 0.955, b: 1.03, rb: 0.02 }];
  var MODES = [{ id: 'race', name: 'Race', sub: '3 laps, 8 riders' }, { id: 'tt', name: 'Time Trial', sub: 'Beat your ghost' }, { id: 'free', name: 'Freestyle', sub: '90 seconds of tricks' }];

  /* ---------- renderer ---------- */
  var cv = $('view'), low = save.gfx === 'low' || (save.gfx === 'auto' && save.low >= 2), renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: !low, powerPreference: 'high-performance' }); }
  catch (e) { $('load').textContent = 'This game needs WebGL, and this browser has it turned off.'; return; }
  renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = false;
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, 0.15, 900), q = { level: 0, t: 0, n: 0, skip: 3 };
  function pixelRatio() { var d = window.devicePixelRatio || 1; if (save.gfx === 'high') return Math.min(d, 1.5); var base = Math.min(d, 1.25); if (save.gfx === 'low') return Math.min(base, 0.7); return Math.min(base, [1.25, 0.85, 0.66, 0.55][q.level]); }
  function resize() { var w = window.innerWidth || 1, h = window.innerHeight || 1; renderer.setPixelRatio(pixelRatio()); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (dust) dust.u.uH.value = h * pixelRatio() * 0.9; }
  function setLevel(l) { q.level = clamp(l, 0, 3); applyDetail(); resize(); }
  function applyDetail() { if (!world) return; var lv = save.gfx === 'low' ? 2 : save.gfx === 'high' ? 0 : q.level; world.group.children.forEach(function (m) { if (m.userData.extra) m.visible = lv < 2; if (m.userData.full) m.count = Math.ceil(m.userData.full * [1, 1, 0.6, 0.4][lv]); }); }
  window.addEventListener('resize', resize);

  /* ---------- game state ---------- */
  var track, world, fleet, ghostFleet, dust, shadows, marker, riders = [], ais = [], poses = [], prev = [], me, state = 'boot', mode = 'race', paused = false, auto = false, acc = 0, clock = 0, simT = 0;
  var lapStart = 0, lapTimes = [], started = false, gateT = 0, gateAt = 0, finishers = [], finishedAt = 0, holeshot = false, timer = 90, rec = null, ghost = null, ghostPose = MX.newPose(), camS = {}, thrAt = -9, timeScale = 1, hudT = 0, frame = 0, calls = 0, camYawOff = 0, menuA = 0.6, rideCount = 0, resultsShown = false, ttFresh = false;

  function trackDef(id) { return MX.TRACKS.filter(function (t) { return t.id === id; })[0] || MX.TRACKS[0]; }
  var tracks = {}; function getTrack(id) { return tracks[id] || (tracks[id] = new MX.Track(trackDef(id))); }

  function buildWorld(id) {
    if (track && track.id === id && world) return;
    if (world) world.dispose();
    track = getTrack(id); world = new MX.World(scene, track); applyDetail(); q.skip = 3;
  }
  function kitList() { return [KITS[save.kit]].concat(RIVALS); }
  function setup() { // put everyone on the gate for the current mode
    var n = mode === 'race' ? 8 : 1, i, sp = 1.5 * track.W / 6.2, slots = [3, 4, 2, 5, 1, 6, 0, 7], c = CLASSES[save.cls];
    riders = []; ais = []; finishers = []; lapTimes = []; started = false; holeshot = false; simT = 0; acc = 0; finishedAt = 0; timer = 90; resultsShown = false; auto = false; rec = null; timeScale = 1;
    for (i = 0; i < 8; i++) {
      if (i >= n) { fleet.hide(i); shadows.alpha.array[i] = 0; continue; }
      var r = new MX.Rider(track, i); riders.push(r); r.name = i ? RIVALS[i - 1].name : 'You';
      if (mode === 'tt') { r.reset(track.wrap(-Math.min(150, trackRun())), 0, 9); r.lap = -1; }
      else r.reset(track.gate, (slots[i] - 3.5) * sp, 0);
      ais.push(new MX.AI(r, i ? lerp(c.a, c.b, (i - 1) / 6) : 1, (rideCount * 31 + i * 7 + 3) | 0)); ais[i].react = 0.06 + ((i * 37 + rideCount * 11) % 10) * 0.028;
    }
    rideCount++; me = riders[0]; me.safe = 0;
    while (poses.length < 8) { poses.push(MX.newPose()); prev.push(MX.newPose()); }
    riders.forEach(function (r, i) { r.lift = 0; makePose(r, poses[i]); copyPose(poses[i], prev[i]); });
    gateT = 0; gateAt = mode === 'race' ? 2.6 + Math.random() * 1.1 : 1.6; thrAt = -9; started = mode === 'tt'; world.setGate(mode === 'tt' ? 1 : 0); lapStart = 0; ttFresh = true;
    ghost = mode === 'tt' ? load('ghost-' + track.id, null) : null; if (ghost && (!ghost.d || !ghost.t)) ghost = null;
    dust.clear(); camS = {}; chainShow = 0; callClear(); $('live').textContent = ''; $('warn').textContent = '';
    if (ghostFleet) ghostFleet.group.visible = false;
  }
  function trackRun() { var f = track.obs.filter(function (o) { return o.type === 'finish'; })[0]; return f.lip + 74; }

  /* ---------- pose from physics ---------- */
  var tp3 = { x: 0, z: 0, th: 0 };
  function copyPose(a, b) { for (var k in a) if (k !== 'tp') b[k] = a[k]; for (var i = 0; i < 4; i++) b.tp[i] = a.tp[i]; }
  function makePose(r, p) {
    track.pos(r.s, r.d, tp3); p.x = tp3.x; p.z = tp3.z; p.y = r.y; p.yaw = tp3.th + r.psi; p.vyaw = p.yaw;
    var tl = r.air && r.airT > 0.07 ? 1 : 0; r.lift = (r.lift || 0) + (tl - (r.lift || 0)) * (tl ? 0.11 : 0.2); p.lift = r.lift < 0.01 ? 0 : r.lift;
    p.pitch = r.pitch + r.flip; p.whip = r.w + r.slide * 0.62; p.lay = r.w * 0.76; p.lean = r.lean + Math.sin(r.wobT) * r.wobble * 0.13;
    p.steer = clamp(r.st * 0.3 * (1 - r.v / 45) - r.w * 0.38 - r.slide * 0.8 + Math.sin(r.wobT + 1) * r.wobble * 0.3, -0.6, 0.6);
    p.sf = r.sf; p.sr = r.sr; p.wheel = r.wheel; p.brake = r.brakeV; p.thr = r.air ? 0.2 : r.thrV; p.flipA = r.flipV * 0.25;
    var cor = !r.air && Math.abs(r.lean) > 0.34 && r.v > 5 ? 1 : 0; r.sitA = (r.sitA || 0) + (cor - (r.sitA || 0)) * 0.06; p.sit = r.sitA; r.legA = (r.legA || 0) + ((cor ? Math.sign(r.lean) : 0) - (r.legA || 0)) * 0.06; p.leg = r.legA;
    var cg = (r.pl > 0 && r.plRel > 8 ? r.pl * 0.95 : 0) + Math.max(0, (r.sf + r.sr) * 0.5 - 0.26) * 1.1 + (r.air ? 0.05 : 0.18); r.crA = (r.crA || 0) + (cg - (r.crA || 0)) * 0.14; p.crouch = r.crA;
    for (var i = 0; i < 4; i++) p.tp[i] = smooth(r.tp[i]);
    p.time = simT + r.id; p.cr = null; p.gone = false;
    if (r.crash > 0) {
      var c = r.crashData, sn = Math.sin(tp3.th + r.psi), cs = Math.cos(tp3.th + r.psi);
      p.cr = c; c.rx = tp3.x + sn * c.rs + cs * c.rd; c.rzz = tp3.z + cs * c.rs - sn * c.rd; c.ryy = r.y + c.ry;
      p.x += sn * c.bs + cs * c.bd; p.z += cs * c.bs - sn * c.bd; p.y = r.y + c.by + 0.12; p.pitch = -c.brx; p.whip = c.bry; p.lay = -c.brz; p.lean = 0; p.sf = p.sr = 0.1;
    }
  }
  var mix = MX.newPose();
  var LK = ['x', 'y', 'z', 'yaw', 'pitch', 'whip', 'lay', 'lean', 'lift', 'steer', 'sf', 'sr', 'wheel', 'crouch', 'sit', 'leg', 'brake', 'thr', 'flipA'];
  function mixPose(a, b, k) {
    if (a.cr !== b.cr || Math.abs(a.x - b.x) > 5 || Math.abs(a.z - b.z) > 5) { copyPose(b, mix); return mix; }
    for (var i = 0; i < LK.length; i++) { var n = LK[i], d = b[n] - a[n]; if ((n === 'yaw' || n === 'pitch') && Math.abs(d) > 3) d -= Math.round(d / (2 * PI)) * 2 * PI; mix[n] = a[n] + d * k; }
    for (i = 0; i < 4; i++) mix.tp[i] = lerp(a.tp[i], b.tp[i], k); mix.cr = b.cr; mix.time = b.time; return mix;
  }

  /* ---------- input ---------- */
  var key = {}, MAP = { KeyW: 'thr', ArrowUp: 'thr', KeyS: 'brk', ArrowDown: 'brk', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'pre', ShiftLeft: 'scrub', ShiftRight: 'scrub', KeyQ: 'fb', KeyE: 'ff', KeyJ: 't0', KeyZ: 't0', KeyK: 't1', KeyX: 't1', KeyL: 't2', KeyC: 't2', KeyI: 't3', KeyV: 't3' };
  function codeOf(e) { if (e.code) return e.code; var k = e.key || ''; return k === ' ' ? 'Space' : k.length === 1 ? 'Key' + k.toUpperCase() : k; }
  function held(a) { for (var c in MAP) if (MAP[c] === a && key[c]) return true; return false; }
  function readInput(inp) {
    inp.thr = held('thr') ? 1 : 0; inp.brk = held('brk') ? 1 : 0; inp.steer = (held('l') ? 1 : 0) - (held('r') ? 1 : 0); inp.pre = held('pre'); inp.scrub = held('scrub'); inp.flip = (held('fb') ? 1 : 0) - (held('ff') ? 1 : 0);
    for (var i = 0; i < 4; i++) inp.t[i] = held('t' + i);
  }
  window.addEventListener('keydown', function (e) {
    var c = codeOf(e); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (c === 'Space' || c.indexOf('Arrow') === 0) e.preventDefault();
    au.start();
    if (c === 'KeyM' && !e.repeat) { mute(); return; }
    if (state === 'menu' || paused || !$('results').classList.contains('hide') || !$('controls').classList.contains('hide')) { uiKey(c, e); return; }
    if (!e.repeat && c && MAP[c] === 'thr' && !held('thr')) thrAt = gateT;
    key[c] = true; if (e.repeat) return;
    if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); setPause(true); }
    else if (c === 'KeyR') restart();
    else if (c === 'KeyB') { save.cam = (save.cam + 1) % 3; persist(); }
  });
  window.addEventListener('keyup', function (e) { key[codeOf(e)] = false; if (state !== 'menu' && codeOf(e) === 'Space') e.preventDefault(); });
  window.addEventListener('blur', function () { key = {}; if (state === 'play' && !paused) setPause(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { key = {}; if (state === 'play' && !paused) setPause(true); } });
  document.addEventListener('pointerdown', function () { au.start(); try { window.focus(); } catch (e) {} });

  /* ---------- simulation ---------- */
  function rank() { return riders.slice().sort(function (a, b) { return (a.fin || 1e9) - (b.fin || 1e9) || b.dist() - a.dist(); }); }
  var order = [];
  function step() {
    var i, r;
    gateT += STEP;
    if (!started) {
      if (mode === 'race') { if (gateT > 0.6 && gateT - STEP <= 0.6) { call('READY', 'big', 1.4); au.play('beep'); } }
      if (gateT >= gateAt) { started = true; simT = 0; lapStart = 0; au.play('gate'); if (mode === 'race') { au.play('go'); callClear(); call('GO', 'big', 0.8); } else call('90 SECONDS. MAKE IT COUNT', 'mid', 2); world.hype.value = 0.9; }
      for (i = 0; i < riders.length; i++) { r = riders[i]; if (i || auto) { r.inp.thr = 1; } else readInput(r.inp); r.thrV += (r.inp.thr - r.thrV) * 0.1; r.rpm += (0.2 + r.thrV * 0.75 + Math.sin(gateT * 30 + i) * 0.03 * r.thrV - r.rpm) * 0.06; r.springs(STEP); }
      if (!started) return;
      if (mode === 'race' && !auto && held('thr') && gateT - thrAt < 0.32 && gateT - thrAt >= 0) { me.v = 3.4; call('PERFECT START', 'mid ok', 1.2); }
    }
    simT += STEP;
    if (mode === 'race' && !auto && me.v < 1 && thrAt > gateAt && thrAt - gateAt < 0.22 && !me.startB) { me.startB = 1; me.v += 3.2; call('PERFECT START', 'mid ok', 1.2); }
    if (world.gateA < 1) world.setGate(Math.min(1, world.gateA + STEP * 5));
    for (i = 0; i < riders.length; i++) {
      r = riders[i];
      if (i === 0 && !auto) readInput(r.inp);
      else {
        var rub = 1; if (mode === 'race' && i && !me.fin) { var gap = me.dist() - r.dist(), c = CLASSES[save.cls]; rub = 1 + clamp(gap / 260, -1, 1) * c.rb; }
        if (i && simT < ais[i].react) continue;
        ais[i].think(STEP, riders, r.fin ? 0.8 : rub);
      }
      r.step(STEP);
    }
    if (riders.length > 1) MX.collide(riders, STEP);
    if (mode === 'free' && !me.fin) { timer -= STEP; if (timer <= 0) { timer = 0; if (!me.air && me.crash <= 0) endRun(); } }
    if (rec) record();
    for (i = 0; i < riders.length; i++) { r = riders[i]; if (r.events.length) { for (var j = 0; j < r.events.length; j++) onEvent(r, r.events[j]); r.events.length = 0; } }
    if (me.fin && !resultsShown && simT - finishedAt > (mode === 'race' ? 3.2 : 1.8)) { resultsShown = true; showResults(); }
  }

  function record() {
    rec.a += STEP; if (rec.a < rec.n * 0.0833) return; rec.n++;
    var r = me; rec.d.push(Math.round(track.wrap(r.s) * 20), Math.round(r.d * 50), Math.round(r.y * 50), Math.round(r.psi * 200), Math.round((r.pitch + r.flip) * 100), Math.round(r.w * 100), Math.round(r.lean * 100), r.air ? 1 : 0);
  }
  function onEvent(r, e) {
    var mine = r === me;
    if (e.type === 'line') {
      if (mode === 'race') {
        if (r.lap >= 1 && !r.fin) { if (mine) { var lt = simT - lapStart; if (r.lap > 1) lapTimes.push(lt); lapStart = simT; if (r.lap > 1) lapDone(lt, false); } }
        if (r.lap === 3 && !r.fin) { r.fin = simT; finishers.push(r); if (mine) { finishedAt = simT; auto = true; ais[0].skill = 0.92; ais[0].show = 0; r.place = finishers.length; callClear(); if (r.place === 1) { call('WINNER', 'big', 3); } else call('FINISHED ' + ord(r.place), 'big', 3); au.play('horn'); world.hype.value = 1.4; } }
        else if (mine && r.lap === 2) { call('FINAL LAP', 'mid', 1.8); au.play('beep'); }
      } else if (mode === 'tt' && mine) {
        if (!ttFresh && rec) { var t = simT - lapStart; lapTimes.push(t); lapDone(t, true); }
        lapStart = simT; ttFresh = false; rec = { d: [], n: 0, a: 0 };
      }
      return;
    }
    if (e.type === 'land') {
      var k = clamp(e.a / 14, 0, 1);
      if (mine) { if (e.a > 2.5) au.play('land', k); camS.shake = Math.max(camS.shake || 0, clamp((e.a - 5) / 11, 0, 1)); $('live').textContent = ''; $('warn').textContent = ''; }
      if (e.a > 4) puff(r, 4 + k * 12, 1 + k * 2.2);
    } else if (e.type === 'crash') { puff(r, 16, 3); if (mine) { au.play('crash'); callClear(); call(e.a, 'bad', 1.2); camS.shake = 1; $('live').textContent = ''; $('warn').textContent = ''; world.hype.value = 0.5; } }
    else if (e.type === 'bounce') { puff(r, 5, 1.6); if (mine) au.play('bounce'); }
    else if (mine && e.type === 'preload') { au.play('preload'); if (e.a > 0.85) call('PERFECT PRELOAD', 'mid ok', 0.9); }
    else if (mine && e.type === 'combo') combo(e.a);
    else if (mine && e.type === 'flip') { world.hype.value = Math.max(world.hype.value, 0.8); }
    else if (e.type === 'combo' && e.a.total > 700) world.hype.value = Math.max(world.hype.value, 0.45);
  }
  var chainShow = 0;
  function combo(c) {
    if (me.fin && auto) return;
    if (!c.list.length) { if (c.q === 2 && c.air > 1.2) call('SMOOTH LANDING', 'mid ok', 0.8); else if (c.impact > 12.5) call('HEAVY LANDING', 'mid', 0.8); return; }
    callClear();
    var names = c.list.map(function (x) { return x.n; }), sheesh = names.join().indexOf('SHEESH') >= 0 || c.total >= 4000;
    call(c.list.length === 1 && names[0] === 'SHEESH WHIP' ? 'SHEESH!' : names.length > 2 ? names.length + ' TRICK COMBO' : names.join(' + '), 'big', 1.7);
    if (names.length > 2) call(names.join(' + '), 'mid', 1.7);
    call('+' + fmt(c.total) + (c.mult > 1.01 ? '  (x' + (Math.round(c.mult * 100) / 100) + ')' : '') + (c.sk > 0.3 ? '   SKETCHY' : c.q === 2 ? '   SMOOTH' : ''), 'mid' + (c.q === 2 ? ' ok' : ''), 1.7);
    au.play(sheesh ? 'sheesh' : 'score', clamp(c.total / 3000, 0, 1)); world.hype.value = Math.max(world.hype.value, clamp(0.5 + c.total / 3500, 0, 1.4));
    if (c.total > save.combo) { save.combo = c.total; if (c.total >= 4000) unlock(9); persist(); }
  }
  function lapDone(t, tt) { // race laps have their own best, so a tow in traffic never replaces a time trial lap
    var book = tt ? save.lap : save.rlap, b = book[track.id], best = !b || t < b;
    if (best) { book[track.id] = Math.round(t * 1000) / 1000; call((b ? 'BEST LAP  ' : 'LAP  ') + time(t) + (b ? '  -' + (b - t).toFixed(2) : ''), 'mid ok', 2.2); au.play('score', 1); }
    else call('LAP  ' + time(t) + '  +' + (t - b).toFixed(2), 'mid', 2);
    if (tt) {
      if (rec && (!ghost || t < ghost.t)) { ghost = { t: Math.round(t * 1000) / 1000, d: rec.d }; if (rec.d.length < 16000) store('ghost-' + track.id, ghost); }
      if (t <= track.def.tt[0]) unlock(8);
    }
    persist();
  }
  var newUnlocks = [];
  function unlocked(i) { return !KITS[i].how || save.unl.indexOf(i) >= 0; }
  function unlock(i) { if (unlocked(i)) return; save.unl.push(i); newUnlocks.push(KITS[i].name); persist(); au.play('unlock'); }
  function endRun() { me.fin = simT; finishedAt = simT; auto = true; au.play('horn'); call('TIME', 'big', 2); world.hype.value = 1.3; }

  /* ---------- dust ---------- */
  var dustC = new T.Color(), clodC = new T.Color();
  function groundVel(r) { track.pos(r.s, r.d, tp3); var a = tp3.th + r.psi; return [Math.sin(a) * r.v, Math.cos(a) * r.v, Math.cos(a), -Math.sin(a)]; }
  function puff(r, n, size) { var g = groundVel(r); n = n * (q.level > 1 ? 0.5 : 1); for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, s = 1 + Math.random() * 3; dust.emit(tp3.x + Math.cos(a) * 0.5, r.y + 0.3 + Math.random() * 0.35, tp3.z + Math.sin(a) * 0.4, Math.cos(a) * s + g[0] * 0.35, 0.8 + Math.random() * 1.6, Math.sin(a) * s + g[1] * 0.35, 0.4 + size * 0.22, 0.5 + Math.random() * 0.5, dustC, world.th.rain ? 0.3 : 0.4, 0.3, 1.6 + size * 0.8); } }
  function roost(r, dt) {
    if (r.air || r.crash > 0 || r.v < 2) return; var rate = (r.thrV * (r.id ? 11 : 26) + Math.abs(r.slide) * 42 + (r.wet ? 45 : 0) + (r.railing ? 14 : 0)) * dt * (q.level > 1 ? 0.5 : 1); if (r.id && Math.abs(r.dist() - me.dist()) > 70) return;
    var g = null; r.dst = (r.dst || 0) + rate;
    while (r.dst > 1) {
      r.dst--; g = g || groundVel(r); var bx = tp3.x - g[0] / Math.max(1, r.v) * 0.85, bz = tp3.z - g[1] / Math.max(1, r.v) * 0.85, side = (Math.random() - 0.5) * 1.6 - r.slide * 5;
      if (Math.random() < 0.55) dust.emit(bx, r.y + 0.24, bz, g[0] * 0.25 + g[2] * side, 0.7 + Math.random() * 1.2, g[1] * 0.25 + g[3] * side, 0.3 + Math.random() * 0.3, 0.55 + Math.random() * 0.5, dustC, world.th.rain ? 0.16 : 0.3, 0.2, 2.2);
      else dust.emit(bx, r.y + 0.15, bz, g[0] * (0.1 + Math.random() * 0.3) + g[2] * side, 2 + Math.random() * 3.4, g[1] * (0.1 + Math.random() * 0.3) + g[3] * side, 0.06 + Math.random() * 0.09, 0.7, r.wet ? dustC : clodC, 1, 11, 0);
    }
  }

  /* ---------- camera ---------- */
  var cp = new T.Vector3(), cl = new T.Vector3(), CAM = [[5.1, 2.2, 62], [7.4, 2.9, 60], [3.9, 1.7, 66]];
  function follow(p, r, dt) {
    var c = CAM[save.cam], air = r.air && r.big ? 1 : 0, first = camS.x === undefined;
    var ty = p.yaw, aw = Math.abs(r.w); if (r.crash > 0) ty = track.thAt(r.s) + r.psi;
    if (first) { camS.yaw = ty; camS.air = 0; camS.v = r.v; camS.x = 1; camS.shake = 0; camS.y = p.y; camS.side = 0; camS.tr = 0; }
    var dy = ty - camS.yaw; dy -= Math.round(dy / (2 * PI)) * 2 * PI; camS.yaw += dy * (1 - Math.exp(-dt * 6.5));
    camS.air += (air - camS.air) * (1 - Math.exp(-dt * 3.2)); camS.v += (r.v - camS.v) * (1 - Math.exp(-dt * 3)); camS.y += (p.y - camS.y) * (1 - Math.exp(-dt * (r.air ? 13 : 16)));
    camS.side += ((air ? -Math.sign(r.w) * smooth((aw - 0.3) / 1.2) : 0) - camS.side) * (1 - Math.exp(-dt * 3));
    // swing round to three-quarter view for flips and tricks, back behind in time to land
    var tr = air && r.tLand > 0.5 && aw < 0.5 && (Math.max(r.tp[0], r.tp[1], r.tp[2], r.tp[3]) > 0.3 || Math.abs(r.flip) > 0.9) ? 1 : 0; if (tr && Math.abs(camS.tr) < 0.02) camS.ts = r.d > 0 ? 1 : -1;
    camS.tr += (tr * 0.85 * (camS.ts || 1) - camS.tr) * (1 - Math.exp(-dt * (tr ? 4 : 7))); var sn = Math.sin(camS.yaw + camS.tr), cs = Math.cos(camS.yaw + camS.tr);
    var dist = c[0] + camS.v * 0.02 - camS.air * 0.25, h = c[1] - camS.air * 1.0, fx = Math.sin(camS.yaw), fz = Math.cos(camS.yaw), sd = camS.side * 1.3;
    cp.set(p.x - sn * dist + cs * sd, camS.y + h, p.z - cs * dist - sn * sd);
    var gy = track.terrain(cp.x, cp.z) + track.obAt(r.s - dist) * (Math.abs(r.d) < track.W + 2 ? 1 : 0) + 0.85; if (!r.air || cp.y < gy) cp.y = Math.max(cp.y, gy);
    camS.shake *= Math.exp(-dt * 6); var sh = camS.shake * 0.22; cam.position.set(cp.x + (Math.random() - 0.5) * sh, cp.y + (Math.random() - 0.5) * sh, cp.z + (Math.random() - 0.5) * sh);
    cl.set(p.x + fx * (3.4 - camS.air * 2.3), camS.y + 1.05 + camS.air * 0.3, p.z + fz * (3.4 - camS.air * 2.3)); cam.lookAt(cl); cam.rotateZ(clamp(-r.lean * 0.06, -0.06, 0.06) * (r.air ? 0 : 1));
    var fov = c[2] + clamp((camS.v - 10) / 18, 0, 1) * 10 - camS.air * 6; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  function orbit(p, dt, a, dist, h, off) { cam.position.set(p.x + Math.sin(a) * dist, p.y + h, p.z + Math.cos(a) * dist); cl.set(p.x, p.y + 0.75, p.z); cam.lookAt(cl); if (off) { cam.setViewOffset(window.innerWidth, window.innerHeight, -window.innerWidth * off, 0, window.innerWidth, window.innerHeight); } var f = 40; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }

  /* ---------- drawing one frame ---------- */
  var SM = new T.Matrix4(), sX = new T.Vector3(), sY = new T.Vector3(), sZ = new T.Vector3();
  function decalAt(mesh, i, s, d, yaw, w, l, alpha) {
    track.pos(s, d, tp3); var e = 0.4, th = tp3.th, y = track.h(s, d), gd = (track.h(s, d + e) - track.h(s, d - e)) / (2 * e), gs = (track.h(s + e, d) - track.h(s - e, d)) / (2 * e), cs = Math.cos(th), sn = Math.sin(th);
    var gx = cs * gd + sn * gs, gz = -sn * gd + cs * gs, a = Math.sin(yaw), b = Math.cos(yaw); // slope in world space
    sZ.set(a, a * gx + b * gz, b); sX.set(b, b * gx - a * gz, -a); sY.set(-gx, 1, -gz).normalize(); SM.makeBasis(sX.multiplyScalar(w), sY, sZ.multiplyScalar(l)); SM.setPosition(tp3.x, y + 0.05, tp3.z); mesh.setMatrixAt(i, SM); mesh.alpha.array[i] = alpha;
  }
  function draw(dt, k) {
    var i, r, p, mp = null;
    for (i = 0; i < riders.length; i++) {
      r = riders[i]; p = mixPose(prev[i], poses[i], k); if (i === 0) { mp = MP; copyPose(p, MP); }
      if (r.safe > 0 && r.crash <= 0 && ((simT * 14) | 0) % 2 && !r.fin && r.respawned) fleet.hide(i); else fleet.pose(i, p);
      var hh = Math.max(0, r.y - track.h(r.s, r.d)); decalAt(shadows, i, r.s, r.d, p.yaw + p.whip * p.lift, 1.0 + hh * 0.09, 2.3 + hh * 0.09, r.crash > 0 ? 0.45 : clamp(0.95 - hh * 0.05, 0.4, 0.95));
      if (state !== 'menu' && !paused) roost(r, dt);
    }
    fleet.flush(); shadows.instanceMatrix.needsUpdate = true; shadows.alpha.needsUpdate = true;
    // where you are going to touch down, green for the ramp and red for flat ground
    var show = state === 'play' && me.air && me.big && me.airT > 0.12 && me.landS !== undefined && me.tLand > 0.05; marker.visible = show;
    if (show) { camS.ls = camS.lsOn ? camS.ls + (track.wrap(me.landS) - camS.ls) * 0.35 : track.wrap(me.landS); if (Math.abs(camS.ls - track.wrap(me.landS)) > 8) camS.ls = track.wrap(me.landS); camS.lsOn = 1; var im = me.landImp; marker.material.uniforms.col.value.set(im < 7.5 ? 0x5dff8f : im < 11 ? 0xffd23c : 0xff4a3a); decalAt(marker, 0, camS.ls, me.landD, track.thAt(camS.ls), 2.1, 2.1, clamp(me.airT * 3, 0, 0.85)); marker.instanceMatrix.needsUpdate = true; marker.alpha.needsUpdate = true; } else camS.lsOn = 0;
    drawGhost();
    if (state === 'menu') { menuA += dt * 0.22; orbit(mp, dt, mp.yaw + menuA, 4.7, 1.25, 0.21); }
    else { if (cam.view && cam.view.enabled) { cam.clearViewOffset(); } if (me.fin && simT - finishedAt > 0.9 && mode !== 'tt') { camYawOff += dt * 0.5; follow(mp, me, dt); } else follow(mp, me, dt); }
    world.update(paused ? 0 : dt, cam); if (!paused) dust.update(dt);
    renderer.render(scene, cam); calls = renderer.info.render.calls;
  }
  var MP = MX.newPose();
  function drawGhost() {
    if (!ghostFleet) return; var on = mode === 'tt' && state === 'play' && ghost && !ttFresh, t = simT - lapStart, i, f, g = ghost && ghost.d;
    if (on) { f = t / 0.0833; i = Math.floor(f); f -= i; if ((i + 2) * 8 > g.length) on = false; }
    ghostFleet.group.visible = !!on; if (!on) return;
    var a = i * 8, b = a + 8, L = track.L, s0 = g[a] / 20, s1 = g[b] / 20; if (s1 < s0 - L / 2) s1 += L; var s = lerp(s0, s1, f), gp = ghostPose; function v(n, q) { return lerp(g[a + n], g[b + n], f) / q; }
    track.pos(s, v(1, 50), tp3); gp.x = tp3.x; gp.z = tp3.z; gp.y = v(2, 50); gp.yaw = tp3.th + v(3, 200); var pi = v(4, 100); if (Math.abs(g[a + 4] - g[b + 4]) > 300) pi = g[b + 4] / 100; gp.pitch = pi; gp.whip = v(5, 100); gp.lay = gp.whip * 0.76; gp.lean = v(6, 100); gp.lift = v(7, 1); gp.wheel = s * 3; gp.thr = 0.4;
    ghostFleet.pose(0, gp); ghostFleet.flush();
  }

  /* ---------- HUD ---------- */
  var cache = {}; function txt(id, v) { if (cache[id] !== v) { cache[id] = v; $(id).innerHTML = v; } }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function time(t) { if (t === undefined || t === null) return '--'; var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  var calls_ = []; function call(t, cls, dur) { var d = document.createElement('div'); d.className = 'c ' + cls; d.textContent = t; $('call').appendChild(d); calls_.push({ e: d, t: dur }); while (calls_.length > 4) { var o = calls_.shift(); o.e.remove(); } }
  function callClear() { calls_.forEach(function (c) { c.e.remove(); }); calls_ = []; }
  var mapBase = null, gctx = $('gauge').getContext('2d'), mctx = $('map').getContext('2d'), gaugeOn = -1;
  function mapFit(t, w, h, pad) { var s = Math.min((w - pad * 2) / (t.bx * 2), (h - pad * 2) / (t.bz * 2)); return function (x, z) { return [w / 2 - x * s, h / 2 - z * s]; }; }
  function mapPath(c, t, f) { c.beginPath(); for (var i = 0; i < t.N; i += 6) { var p = f(t.px[i], t.pz[i]); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.closePath(); }
  function drawMap() {
    var f = mapFit(track, 300, 300, 26);
    if (!mapBase || mapBase.id !== track.id) { var b = document.createElement('canvas'); b.width = b.height = 300; var c = b.getContext('2d'); c.lineJoin = 'round'; mapPath(c, track, f); c.lineWidth = 17; c.strokeStyle = 'rgba(12,10,8,.65)'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#f5f0e6'; c.stroke(); track.obs.forEach(function (o) { if (!o.jump) return; c.beginPath(); for (var u = 0; u <= o.len; u += 4) { var p = track.pos(o.s + u, 0, {}), z = f(p.x, p.z); if (u) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); } c.strokeStyle = o.type === 'finish' ? '#e03030' : '#d08a3c'; c.lineWidth = 9; c.stroke(); }); mapBase = b; b.id = track.id; }
    mctx.clearRect(0, 0, 300, 300); mctx.drawImage(mapBase, 0, 0);
    for (var i = riders.length - 1; i >= 0; i--) { var p = track.pos(riders[i].s, riders[i].d, {}), z = f(p.x, p.z); mctx.beginPath(); mctx.arc(z[0], z[1], i ? 8 : 12, 0, 7); mctx.fillStyle = i ? RIVALS[i - 1].plastic : KITS[save.kit].plastic; mctx.fill(); mctx.lineWidth = i ? 3 : 5; mctx.strokeStyle = i ? '#14110e' : '#fff'; mctx.stroke(); }
  }
  function drawGauge() {
    var on = me.air && me.big && !me.fin ? 1 : 0; if (on !== gaugeOn) { gaugeOn = on; $('gauge').style.opacity = on; } if (!on) return;
    var c = gctx, cx = 240, cy = 226, R = 180, w = clamp(me.w, -1.9, 1.9), need = 0.2 + Math.abs(w) * 0.26, hot = Math.abs(w) > 0.3 && me.tLand < need + 0.24, k = 0.82;
    c.clearRect(0, 0, 480, 256); c.lineCap = 'butt';
    c.beginPath(); c.arc(cx, cy, R, -PI / 2 - 1.9 * k, -PI / 2 + 1.9 * k); c.lineWidth = 30; c.strokeStyle = 'rgba(12,10,8,.6)'; c.stroke();
    c.beginPath(); c.arc(cx, cy, R, -PI / 2 - 0.27 * k, -PI / 2 + 0.27 * k); c.lineWidth = 20; c.strokeStyle = '#4fd67a'; c.stroke();
    if (Math.abs(w) > 0.02) { c.beginPath(); c.arc(cx, cy, R, -PI / 2 - (w > 0 ? w * k : 0), -PI / 2 - (w < 0 ? w * k : 0)); c.lineWidth = 12; c.strokeStyle = hot ? '#ff4a3a' : '#ffcf1f'; c.stroke(); }
    var a = -PI / 2 - w * k; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - 34), cy + Math.sin(a) * (R - 34)); c.lineTo(cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22)); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke();
    // time left before touching down
    var f = clamp(me.tLand / Math.max(0.6, me.air0), 0, 1); c.fillStyle = 'rgba(12,10,8,.6)'; c.fillRect(110, 214, 260, 18); c.fillStyle = hot ? '#ff4a3a' : '#f5f0e6'; c.fillRect(113, 217, 254 * f, 12);
    txt('warn', hot ? 'STRAIGHTEN UP' : '');
    var l = '', ang = Math.abs(w) * 180 / PI; if (ang > 24) l = Math.round(ang) + '&deg; WHIP'; for (var i = 0; i < 4; i++) if (me.tp[i] > 0.4) l = (l ? l + ' + ' : '') + MX.TRICKS[i].name; if (Math.abs(me.flip) > 1) l = (l ? l + ' + ' : '') + (me.flip > 0 ? 'BACKFLIP' : 'FRONTFLIP') + (Math.abs(me.flips) > 1 ? ' x' + Math.abs(me.flips) : ''); txt('live', l);
  }
  function hud(dt) {
    for (var i = calls_.length - 1; i >= 0; i--) { calls_[i].t -= dt; if (calls_[i].t <= 0) { calls_[i].e.remove(); calls_.splice(i, 1); } }
    frame++; drawGauge(); if (!me.air && cache.live) { txt('live', ''); txt('warn', ''); }
    if (frame % 2) return;
    drawMap(); txt('spd', Math.round(me.v * 3.6 * 0.62) + '<small>mph</small>'); $('flow').lastElementChild.firstElementChild.style.transform = 'scaleX(' + me.flow.toFixed(3) + ')';
    if (mode === 'race') {
      order = rank(); var pl = order.indexOf(me) + 1, su = ord(pl).slice(-2); txt('pos', pl + '<sup>' + su + '</sup>'); txt('lap', me.fin ? 'Finished' : 'Lap ' + clamp(me.lap + 1, 1, 3) + ' of 3'); txt('clock', time(me.fin || simT * (started ? 1 : 0))); txt('sub', me.style ? 'Style ' + fmt(me.style) : '');
      txt('stand', order.map(function (r, i) { return r === me ? '<b><span>' + (i + 1) + '</span>You</b>' : '<span>' + (i + 1) + '</span>' + r.name; }).join('<br>'));
      if (!holeshot && started && simT > 2) { var lead = order[0]; if (Math.abs(track.kAt(lead.s)) > 0.03) { holeshot = true; if (lead === me) { call('HOLESHOT', 'mid ok', 1.6); me.style += 300; world.hype.value = 1; } } }
    } else if (mode === 'tt') {
      txt('pos', ''); txt('stand', ''); txt('lap', lapTimes.length ? 'Last ' + time(lapTimes[lapTimes.length - 1]) : ''); txt('clock', ttFresh ? 'Out lap' : time(simT - lapStart));
      var m = track.def.tt, b = save.lap[track.id]; txt('sub', (b ? 'Best ' + time(b) + '. ' : '') + (!b || b > m[2] ? 'Bronze ' + time(m[2]) : b > m[1] ? 'Silver ' + time(m[1]) : b > m[0] ? 'Gold ' + time(m[0]) : 'Gold lap done'));
    } else { txt('pos', '<small>Score</small><br>' + fmt(me.score)); txt('stand', ''); txt('lap', ''); txt('clock', Math.ceil(timer) + 's'); txt('sub', 'Best ' + fmt(save.fs[track.id] || 0) + (me.chain > 1 ? '. Chain ' + me.chain : '')); }
    var h = ''; if (!started) h = 'Hold W or Up. Hit it just as the gate drops for a perfect start.'; else if (mode === 'tt' && ttFresh) h = 'Your lap starts at the finish line.'; txt('hint', h);
  }

  /* ---------- sound each frame ---------- */
  function sounds() {
    if (state !== 'play' || paused) { au.quiet(); return; }
    au.engine(me.rpm, me.thrV, me.air, me.crash <= 0.0 || me.crash > 0.9);
    var near = riders.slice(1).map(function (r) { var p = Math.abs(r.dist() - me.dist()) % track.L; return [Math.min(p, track.L - p), r]; }).sort(function (a, b) { return a[0] - b[0]; });
    for (var i = 0; i < 2; i++) { var n = near[i]; if (n) au.other(i, n[1].rpm, n[1].thrV, clamp(1 - n[0] / 34, 0, 1)); else au.other(i, 0, 0, 0); }
    var o = track.nextJump(me.s), cr = clamp(1 - Math.min(track.nextDist, 90) / 90, 0, 1);
    au.ambient(me.v, me.air, (world.th.night ? 0.05 : 0.018) + cr * 0.02 + clamp(world.hype.value, 0, 1.3) * 0.16, me.air ? 0 : clamp(Math.abs(me.slide) * 1.6 + (me.wet ? 0.5 : 0), 0, 1), !!world.th.rain);
  }

  /* ---------- main loop ---------- */
  var last = 0, noRender = false;
  function tick(now) {
    requestAnimationFrame(tick); if (state === 'boot') return;
    var real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
    if (state === 'play' && !paused) run(dt); else if (state === 'menu') { riders.forEach(function (r) { r.springs(dt); r.rpm = 0.2; }); }
    if (!noRender) draw(dt, state === 'play' ? acc / STEP : 1);
    if (state === 'play') { hud(paused ? 0 : dt); }
    sounds(); quality(Math.min(1, real));
  }
  function run(dt) {
    acc += dt * timeScale; var n = 0;
    while (acc >= STEP) { acc -= STEP; step(); n++; for (var i = 0; i < riders.length; i++) { if (acc < STEP) copyPose(poses[i], prev[i]); makePose(riders[i], poses[i]); var r = riders[i]; if (r.crash > 0) r.respawned = true; } if (paused || state !== 'play') break; }
  }
  function quality(dt) {
    if (save.gfx !== 'auto' || document.hidden || (state === 'play' && paused)) return;
    if (q.skip > 0) { q.skip -= dt; q.t = q.n = 0; return; } q.t += dt; q.n++; if (q.t < 2.5) return;
    var fps = q.n / q.t; q.t = q.n = 0; q.fps = fps; if (fps < 43 && q.level < 3 && !q.lock) { setLevel(q.level + 1); q.skip = 0.6; if (q.level > save.low) { save.low = q.level; persist(); } }
  }

  /* ---------- screens ---------- */
  function show(id, on) { $(id).classList.toggle('hide', !on); }
  function toMenu() { state = 'menu'; paused = false; ['hud', 'pause', 'results', 'controls'].forEach(function (i) { show(i, false); }); show('menu', true); mode = save.mode; key = {}; callClear(); fleet.setKits(kitList()); setup(); standBike(); renderMenu(); $('go').focus({ preventScroll: true }); }
  function standBike() { for (var i = 1; i < 8; i++) { fleet.hide(i); shadows.alpha.array[i] = 0; } var r = riders[0]; riders = [r]; r.reset(track.gate, 0, 0); r.inp = new MX.Input(); r.sitA = r.legA = 0; r.crA = 0.15; r.lift = 0; makePose(r, poses[0]); copyPose(poses[0], prev[0]); world.setGate(1); ttFresh = true; }
  function begin() { mode = save.mode; persist(); if (!save.seen) { save.seen = true; persist(); openControls(ride); return; } ride(); }
  function ride() { ['menu', 'pause', 'results', 'controls'].forEach(function (i) { show(i, false); }); show('hud', true); cache = {}; ['live', 'warn', 'hint', 'pos', 'lap', 'stand', 'sub'].forEach(function (i) { $(i).textContent = ''; }); key = {}; paused = false; state = 'play'; gaugeOn = -1; newUnlocks = []; $('flow').style.display = ''; setup(); cv.focus({ preventScroll: true }); q.skip = 2; if (mode === 'tt') call('ROLLING START', 'mid', 1.4); }
  function restart() { ride(); }
  function setPause(on) { if (state !== 'play' || resultsShown) return; paused = on; key = {}; show('pause', on); if (on) { au.quiet(); labels(); $('presume').focus(); } else { cv.focus({ preventScroll: true }); q.skip = 1; } }
  var afterControls = null; function openControls(f) { afterControls = f || null; show('controls', true); $('cgo').textContent = f ? 'Ride' : 'Got it'; $('cgo').focus(); }
  function closeControls() { show('controls', false); var f = afterControls; afterControls = null; if (f) f(); else if (paused) $('presume').focus(); else if (state === 'menu') $('bcontrols').focus(); }
  function mute() { save.mute = !save.mute; au.setMute(save.mute); persist(); labels(); }
  function labels() { $('bsound').textContent = $('psound').textContent = save.mute ? 'Sound: off' : 'Sound: on'; $('bgfx').textContent = 'Graphics: ' + save.gfx; }

  function showResults() {
    var id = track.id, t = '', st = '', title, m; 
    if (mode === 'race') {
      var o = rank(), pl = me.place || o.indexOf(me) + 1, lead = o[0].fin || simT, prevT = lead;
      title = pl === 1 ? 'You won at ' + track.def.name : ord(pl) + ' at ' + track.def.name;
      t = '<table>' + o.map(function (r, i) { var tm = r.fin || simT + (3 * track.L - r.dist()) / 19; tm = Math.max(tm, prevT + (r.fin ? 0 : 0.05)); prevT = tm; return '<tr' + (r === me ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td>' + r.name + '</td><td>' + (i ? '+' + (tm - lead).toFixed(2) : time(tm)) + '</td></tr>'; }).join('') + '</table>';
      var bl = lapTimes.length ? Math.min.apply(null, lapTimes) : null; st = 'Best lap <b>' + time(bl) + '</b><br>Style <b>' + fmt(me.style) + '</b><br>Biggest air <b>' + me.bestAir.toFixed(1) + ' s</b><br>Crashes <b>' + me.crashes + '</b><br>Class <b>' + CLASSES[save.cls].name + '</b>';
      if (!save.pos[id] || pl < save.pos[id]) save.pos[id] = pl; if (pl === 1) save.win[id] = Math.max(save.win[id] || 0, save.cls + 1); if (!save.race[id] || me.fin < save.race[id]) save.race[id] = Math.round(me.fin * 100) / 100;
      if (pl <= 3) unlock(3); if (pl <= 3 && id === 'woods') unlock(4); if (pl === 1 && id === 'dunes') unlock(5); if (pl === 1 && id === 'arena') unlock(6); if (MX.TRACKS.every(function (x) { return save.win[x.id]; })) unlock(10);
    } else {
      var b = save.fs[id] || 0, sc = me.score; m = track.def.fs; title = fmt(sc) + ' points'; if (sc > b) save.fs[id] = sc;
      st = (sc > b ? '<b>New best</b> at ' + track.def.name : 'Best at ' + track.def.name + ' <b>' + fmt(b) + '</b>') + '<br>' + (sc >= m[2] ? '<b>Gold</b>' : sc >= m[1] ? '<b>Silver.</b> Gold is ' + fmt(m[2]) : sc >= m[0] ? '<b>Bronze.</b> Silver is ' + fmt(m[1]) : 'Bronze is ' + fmt(m[0])) + '<br>Biggest air <b>' + me.bestAir.toFixed(1) + ' s</b><br>Crashes <b>' + me.crashes + '</b>';
      if (id === 'quarry' && sc >= 24000) unlock(7);
    }
    persist(); $('rtitle').textContent = title; $('rtable').innerHTML = t; $('rstats').innerHTML = st; $('rnew').textContent = newUnlocks.length ? 'New kit unlocked: ' + newUnlocks.join(', ') : ''; show('results', true); $('ragain').focus();
  }

  /* menu */
  function el(cls, html, f, title) { var b = document.createElement('button'); b.className = cls; b.innerHTML = html; if (title) b.title = title; b.addEventListener('click', f); return b; }
  function click() { au.start(); au.play('ui'); }
  var buildT = 0;
  function pickTrack(id) { if (save.track === id) return; save.track = id; persist(); renderMenu(); clearTimeout(buildT); buildT = setTimeout(function () { useTrack(); }, 260); }
  function useTrack() { clearTimeout(buildT); if (track.id === save.track) return; buildWorld(save.track); themeDust(); if (state === 'menu') { setup(); standBike(); } }
  function themeDust() { dustC.set(world.th.dust); clodC.set(world.th.dirt2); }
  function medal(id) { var d = trackDef(id); if (save.mode === 'race') return save.pos[id] ? 'Best: ' + ord(save.pos[id]) : 'Not raced'; if (save.mode === 'tt') return save.lap[id] ? time(save.lap[id]) : 'No time'; return save.fs[id] ? fmt(save.fs[id]) : 'No score'; }
  function renderMenu() {
    var act = document.activeElement, rowId = act && act.parentNode && act.parentNode.id, ix = rowId ? [].indexOf.call(act.parentNode.children, act) : -1, r;
    r = $('modes'); r.innerHTML = ''; MODES.forEach(function (m) { r.appendChild(el('opt kf' + (save.mode === m.id ? ' on' : ''), '<span>' + m.name + '</span><small>' + m.sub + '</small>', function () { save.mode = m.id; mode = m.id; persist(); click(); renderMenu(); })); });
    r = $('tracks'); r.innerHTML = ''; MX.TRACKS.forEach(function (d) { var b = el('trk kf' + (save.track === d.id ? ' on' : ''), '<canvas width="180" height="150"></canvas><b>' + d.name + '</b><span>' + medal(d.id) + '</span>', function () { click(); pickTrack(d.id); }); r.appendChild(b); mini(b.firstChild, getTrack(d.id), save.track === d.id); });
    var td = trackDef(save.track), goals = save.mode === 'tt' ? ' Gold ' + time(td.tt[0]) + ', silver ' + time(td.tt[1]) + ', bronze ' + time(td.tt[2]) + '.' : save.mode === 'free' ? ' Gold ' + fmt(td.fs[2]) + ', silver ' + fmt(td.fs[1]) + ', bronze ' + fmt(td.fs[0]) + '.' : ''; $('tdesc').textContent = td.tag + goals;
    $('clsrow').style.display = save.mode === 'race' ? '' : 'none'; r = $('classes'); r.innerHTML = ''; CLASSES.forEach(function (c, i) { r.appendChild(el('opt kf' + (save.cls === i ? ' on' : ''), '<span>' + c.name + '</span><small>' + c.sub + '</small>', function () { save.cls = i; persist(); click(); renderMenu(); })); });
    r = $('kits'); r.innerHTML = ''; KITS.forEach(function (k, i) { var b = el('kit kf' + (save.kit === i ? ' on' : '') + (unlocked(i) ? '' : ' lock'), '<i style="background:' + k.plastic + '"></i><u style="background:' + k.jersey + '"></u>', function () { if (unlocked(i)) { save.kit = i; persist(); click(); fleet.setKits(kitList()); renderMenu(); } kitText(i); }, k.name); b.style.background = k.pants; b.setAttribute('aria-label', k.name + (unlocked(i) ? '' : ', locked')); b.addEventListener('mouseenter', function () { kitText(i); }); b.addEventListener('focus', function () { kitText(i); }); r.appendChild(b); }); kitText(save.kit); labels();
    if (ix >= 0 && $(rowId) && $(rowId).children[ix]) $(rowId).children[ix].focus();
  }
  function kitText(i) { $('kdesc').textContent = KITS[i].name + (unlocked(i) ? '' : '. Locked: ' + KITS[i].how); }
  function mini(c, t, on) { var x = c.getContext('2d'), f = mapFit(t, 180, 150, 14); x.lineJoin = 'round'; mapPath(x, t, f); x.lineWidth = 7; x.strokeStyle = on ? '#14110e' : '#f5f0e6'; x.stroke(); t.obs.forEach(function (o) { if (!o.jump) return; x.beginPath(); for (var u = 0; u <= o.len; u += 5) { var p = t.pos(o.s + u, 0, {}), z = f(p.x, p.z); if (u) x.lineTo(z[0], z[1]); else x.moveTo(z[0], z[1]); } x.strokeStyle = '#ff5a1f'; x.stroke(); }); }
  /* arrow keys walk the rows, Enter presses */
  function uiKey(c, e) {
    var open = !$('controls').classList.contains('hide') ? 'controls' : !$('results').classList.contains('hide') ? 'results' : paused ? 'pause' : 'menu';
    if (c === 'Escape' || (c === 'KeyP' && open === 'pause')) { e.preventDefault(); if (open === 'controls') closeControls(); else if (open === 'pause') setPause(false); else if (open === 'results') toMenu(); return; }
    if (c === 'KeyR' && (open === 'pause' || open === 'results')) { restart(); return; }
    if (c === 'Space' && document.activeElement && document.activeElement.tagName === 'BUTTON') { document.activeElement.click(); return; }
    if (c.indexOf('Arrow') !== 0 && c !== 'KeyW' && c !== 'KeyA' && c !== 'KeyS' && c !== 'KeyD') { if (c === 'Enter' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); if (open === 'menu') begin(); } return; }
    var dx = c === 'ArrowLeft' || c === 'KeyA' ? -1 : c === 'ArrowRight' || c === 'KeyD' ? 1 : 0, dy = c === 'ArrowUp' || c === 'KeyW' ? -1 : c === 'ArrowDown' || c === 'KeyS' ? 1 : 0;
    var rows = open === 'menu' ? [$('modes').children, $('tracks').children, save.mode === 'race' ? $('classes').children : null, $('kits').children, [$('go')], document.querySelectorAll('#menu .foot button')].filter(Boolean).map(function (r) { return [].slice.call(r); }) : [[].slice.call(document.querySelectorAll('#' + open + ' .btns button'))];
    var a = document.activeElement, y = -1, x = 0; rows.forEach(function (r, i) { var k = r.indexOf(a); if (k >= 0) { y = i; x = k; } }); if (y < 0) { y = rows.length > 4 ? rows.length - 2 : 0; rows[y][0].focus(); return; }
    if (dy) { y = clamp(y + dy, 0, rows.length - 1); var on = rows[y].filter(function (b) { return b.classList.contains('on'); })[0]; (on || rows[y][0]).focus(); }
    if (dx) { x = clamp(x + dx, 0, rows[y].length - 1); var b = rows[y][x], pid = b.parentNode.id; b.focus(); if (pid === 'modes' || pid === 'tracks' || pid === 'classes' || (pid === 'kits' && !b.classList.contains('lock'))) b.click(); }
  }

  /* logo, drawn as shapes so it looks the same on every machine */
  function logo() {
    var L = { D: ['M0 0H4L6 2V6L4 8H0ZM2 2V6H3.4L4 5.4V2.6L3.4 2Z', 6], I: ['M0 0H2V8H0Z', 2], R: ['M0 0H4.6L6 1.4V4L5 5L6 8H3.9L3 5.4H2V8H0ZM2 1.9V3.7H3.7L4 3.4V2.2L3.7 1.9Z', 6], T: ['M0 0H6V2H4V8H2V2H0Z', 6], W: ['M0 0H2V5.2L3.2 4H4.8L6 5.2V0H8V8H6.2L4 5.9L1.8 8H0Z', 8], H: ['M0 0H2V3H4V0H6V8H4V5H2V8H0Z', 6], P: ['M0 0H4.6L6 1.4V4L4.6 5.4H2V8H0ZM2 1.9V3.7H3.7L4 3.4V2.2L3.7 1.9Z', 6], M: ['M0 0H1.8L4 2.6L6.2 0H8V8H6V3.4L4 5.6L2 3.4V8H0Z', 8], X: ['M0 0H2.3L3.5 2.2L4.7 0H7L4.7 4L7 8H4.7L3.5 5.8L2.3 8H0L2.3 4Z', 7] };
    function word(w, x, y, k, col) { var s = ''; w.split('').forEach(function (c) { s += '<path fill-rule="evenodd" fill="' + col + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="' + L[c][0] + '"/>'; x += (L[c][1] + 0.75) * k; }); return s; }
    $('logo').innerHTML = '<g transform="skewX(-11) translate(3 0)">' + word('DIRT', 0, 0, 1.06, '#f5f0e6') + word('WHIP', 0, 9.6, 1.45, '#ffcf1f') + '<path fill="#ff5a1f" d="M27.2 0H46V8.5H27.2Z"/>' + word('MX', 28.7, 1.3, 0.74, '#fff') + '<path fill="#ff5a1f" d="M42.5 9.6H49L45 21.2H42.5Z"/><path fill="#ff5a1f" opacity=".55" d="M50.5 9.6H53L49 21.2H46.5Z"/></g>';
  }

  /* ---------- boot ---------- */
  function boot() {
    logo(); au.muted = save.mute; if (!unlocked(save.kit) || !KITS[save.kit]) save.kit = 0; save.track = trackDef(save.track).id;
    dust = new MX.Dust(scene, 420); fleet = new MX.Fleet(scene, 8, kitList()); ghostFleet = new MX.Fleet(scene, 1, [KITS[0]], true); ghostFleet.group.visible = false;
    shadows = MX.decals('bike', 8, 0); scene.add(shadows); marker = MX.decals('ring', 1, 0x5dff8f); scene.add(marker); marker.visible = false;
    buildWorld(save.track); themeDust(); resize(); toMenu();
    var bind = { go: function () { useTrack(); begin(); }, cgo: closeControls, bcontrols: function () { openControls(null); }, pcontrols: function () { openControls(null); }, bsound: mute, psound: mute, bgfx: function () { save.gfx = save.gfx === 'auto' ? 'low' : save.gfx === 'low' ? 'high' : 'auto'; q.level = 0; q.skip = 2; persist(); labels(); applyDetail(); resize(); }, presume: function () { setPause(false); }, prestart: restart, pmenu: toMenu, ragain: restart, rmenu: toMenu, rnext: function () { var i = MX.TRACKS.indexOf(trackDef(save.track)); save.track = MX.TRACKS[(i + 1) % MX.TRACKS.length].id; persist(); useTrack(); ride(); } };
    Object.keys(bind).forEach(function (k) { $(k).addEventListener('click', function () { click(); bind[k](); }); });
    $('load').style.opacity = 0; setTimeout(function () { show('load', false); }, 320);
  }
  requestAnimationFrame(function (t) { last = t; setTimeout(function () { boot(); }, 30); }); requestAnimationFrame(tick);
})();
