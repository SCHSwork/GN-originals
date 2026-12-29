/* Dirt Whip MX - the places: ground, track surface, sky, trees, crowd, banners. All drawn by code. */
(function () {
  'use strict';
  var MX = window.MX, T = THREE, clamp = MX.clamp, lerp = MX.lerp, smooth = MX.smooth, PI = Math.PI, mat = MX.mat, Geo = MX.Geo, lin = MX.lin;

  MX.THEMES = {
    meadow: { sky: ['#2f7fd6', '#8cc4ee', '#dcecf2'], fog: '#cfe3ea', fogD: [120, 520], sun: '#fff0cf', sunI: 1.12, sunDir: [0.55, 0.62, 0.35], hemi: ['#cfe6ff', '#8a7650', 0.72], dirt: '#a8683a', dirt2: '#7c4726', edge: '#8e6a3c', ground: '#5f9438', ground2: '#83ab4a', hill: '#4f7f45', clouds: 0.95, dust: '#b98455', spec: 0.1 },
    desert: { sky: ['#3d86c6', '#a9cfe0', '#f7e3bd'], fog: '#f0dcb8', fogD: [140, 620], sun: '#fff0cc', sunI: 1.2, sunDir: [-0.6, 0.7, 0.25], hemi: ['#dcebff', '#c69a62', 0.72], dirt: '#d79c5c', dirt2: '#b1703a', edge: '#d39a5d', ground: '#dca867', ground2: '#c98a4c', hill: '#b86c40', clouds: 0.3, dust: '#e2b47c', spec: 0.05 },
    arena: { sky: ['#04050c', '#0a0e1f', '#1a2140'], fog: '#0d1226', fogD: [90, 330], sun: '#e8f0ff', sunI: 1.05, sunDir: [0.25, 0.9, 0.3], hemi: ['#9fb6ff', '#6d4a32', 0.62], dirt: '#94603c', dirt2: '#65402a', edge: '#6f4a31', ground: '#4e3a2c', ground2: '#5c4433', hill: '#10142a', clouds: 0, dust: '#a77c58', spec: 0.1, night: true },
    forest: { sky: ['#5d6f7c', '#8a9a9f', '#b3bdb9'], fog: '#a3b0ae', fogD: [45, 270], sun: '#dfe8ea', sunI: 0.62, sunDir: [0.3, 0.85, -0.4], hemi: ['#cfdde2', '#54503c', 0.95], dirt: '#6b4a30', dirt2: '#432d1d', edge: '#4d432a', ground: '#4a6a36', ground2: '#5c7540', hill: '#5c7468', clouds: 0.9, dust: '#5b3f29', spec: 0.5, rain: true },
    quarry: { sky: ['#2a3a78', '#c9607a', '#ffb36b'], fog: '#e79b78', fogD: [120, 560], sun: '#ffb872', sunI: 1.25, sunDir: [-0.75, 0.33, 0.45], hemi: ['#b9a4dc', '#8d5a48', 0.72], dirt: '#b06a48', dirt2: '#7f432f', edge: '#96614a', ground: '#9c7058', ground2: '#b38567', hill: '#7d4c55', clouds: 0.7, dust: '#d2906c', spec: 0.1 }
  };

  var WIDE = 5.4; // how far the track mesh reaches past the riding width

  function canvas(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function tex(c, rx, ry, aniso) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; if (rx) t.repeat.set(rx, ry); t.anisotropy = aniso || 4; return t; }
  function speckle(x, w, h, n, r, a0, a1, size, tall) { for (var i = 0; i < n; i++) { var v = r() < 0.5 ? 0 : 255, s = size * (0.5 + r()); x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (a0 + r() * (a1 - a0)) + ')'; x.fillRect(r() * w, r() * h, s, s * (tall || 1)); } }

  function dirtTexture(wet) {
    var r = MX.rng(5), c = canvas(512, 1024, function (x, w, h) {
      x.fillStyle = '#c6c6c6'; x.fillRect(0, 0, w, h);
      var i, j;
      for (i = 0; i < 70; i++) { var cx = r() * w, cy = r() * h, rad = 30 + r() * 90, dk = r() < 0.55; for (j = -1; j <= 1; j++) { var g = x.createRadialGradient(cx, cy + j * h, 0, cx, cy + j * h, rad); g.addColorStop(0, dk ? 'rgba(60,55,50,.17)' : 'rgba(255,250,240,.16)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.fillRect(cx - rad, cy + j * h - rad, rad * 2, rad * 2); } }
      // ruts: wandering lines that run with the track, dark bottom with a lit shoulder
      for (i = 0; i < 62; i++) {
        var bx = w * (0.23 + 0.54 * r()), amp = 2 + r() * 8, ph = r() * 7, k = r() < 0.75 ? 1 : 2, lw = 1.5 + r() * 4, al = 0.07 + r() * 0.16;
        for (j = 0; j < 2; j++) { x.beginPath(); for (var y = 0; y <= h; y += 16) { var X = bx + Math.sin(y / h * PI * 2 * k + ph) * amp + (j ? lw : 0); if (y) x.lineTo(X, y); else x.moveTo(X, y); } x.lineWidth = lw; x.strokeStyle = j ? 'rgba(255,246,232,' + al * 0.6 + ')' : 'rgba(38,28,20,' + al + ')'; x.stroke(); }
      }
      // tyre knob prints
      for (i = 0; i < 16; i++) { var px = w * (0.25 + 0.5 * r()), p2 = r() * 7; for (y = 0; y < h; y += 9) { x.fillStyle = 'rgba(30,22,16,.16)'; var q = px + Math.sin(y / h * PI * 2 + p2) * 12; x.fillRect(q - 5, y, 4, 5); x.fillRect(q + 1, y + 3, 4, 5); } }
      speckle(x, w, h, 12000, r, 0.03, 0.13, 1.4, 3); speckle(x, w, h, 500, r, 0.1, 0.24, 2.2, 3);
    });
    return tex(c, 1, 1, 8);
  }
  function groundTexture() {
    var r = MX.rng(9);
    return tex(canvas(512, 512, function (x, w, h) {
      x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) { var a = r() * w, b = r() * h, q = 20 + r() * 60; for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) { var g = x.createRadialGradient(a + dx * w, b + dy * h, 0, a + dx * w, b + dy * h, q); g.addColorStop(0, r() < 0.5 ? 'rgba(40,40,40,.09)' : 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.fillRect(a + dx * w - q, b + dy * h - q, q * 2, q * 2); } }
      for (i = 0; i < 5200; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(20,20,20,.13)' : 'rgba(255,255,255,.14)'; x.beginPath(); var u = r() * w, v = r() * h; x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 5, v - 3 - r() * 7); x.stroke(); }
    }), 1, 1, 4);
  }

  function skyTexture(th, seed) {
    var r = MX.rng(seed);
    return tex(canvas(1024, 512, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h * 0.52); g.addColorStop(0, th.sky[0]); g.addColorStop(0.62, th.sky[1]); g.addColorStop(1, th.sky[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = th.fog; x.fillRect(0, h * 0.515, w, h);
      var i, j, a = Math.atan2(th.sunDir[0], th.sunDir[2]), el = Math.asin(th.sunDir[1] / Math.hypot(th.sunDir[0], th.sunDir[1], th.sunDir[2]));
      if (th.night) { for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(210,225,255,' + (0.1 + r() * 0.25) + ')'; x.fillRect(r() * w, r() * h * 0.4, 1, 1); } }
      else {
        // three's sphere: u = 0.5 + atan2(z, -x)/2pi .. worked out for a BackSide dome
        var su = (((Math.atan2(Math.cos(a), -Math.sin(a)) / (2 * PI)) % 1) + 1) % 1, sx = su * w, sy = (0.5 - el / PI) * h, big = th.rain ? 0 : 1;
        if (big) { g = x.createRadialGradient(sx, sy, 0, sx, sy, 190); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(0.07, 'rgba(255,246,214,.95)'); g.addColorStop(0.12, 'rgba(255,226,165,.42)'); g.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = g; x.fillRect(sx - 190, sy - 190, 380, 380); x.fillRect(sx - 190 - w, sy - 190, 380, 380); x.fillRect(sx - 190 + w, sy - 190, 380, 380); }
        for (i = 0; i < 26 * th.clouds; i++) {
          var cx = r() * w, cy = h * (0.16 + r() * 0.27), s = 14 + r() * 34, fl = 0.45 + (cy / h) * -0.3;
          for (j = 0; j < 16; j++) { var qx = cx + (r() - 0.5) * s * 5, qy = cy + (r() - 0.65) * s * 0.8, q = s * (0.35 + r() * 0.6); for (var o = -1; o <= 1; o++) { g = x.createRadialGradient(qx + o * w, qy, 0, qx + o * w, qy, q); g.addColorStop(0, th.rain ? 'rgba(200,208,210,.16)' : th.sky[2] === '#ffb36b' ? 'rgba(255,190,160,.2)' : 'rgba(255,255,255,' + 0.34 * (1 - fl * 0.3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(qx + o * w - q, qy - q * 0.5, q * 2, q); } }
        }
      }
      // distant ranges, hazier the further back they are
      if (!th.night) for (var L = 0; L < 3; L++) {
        var c1 = new T.Color(th.fog), c2 = new T.Color(th.hill), c = c1.clone().lerp(c2, 0.22 + L * 0.24), base = h * 0.516, amp = [34, 26, 17][L] * (seed === 23 || seed === 77 ? 1.25 : 1);
        x.fillStyle = '#' + c.getHexString(); x.beginPath(); x.moveTo(0, h); var p1 = r() * 9, p2 = r() * 9, mesa = seed === 23 || seed === 77;
        for (i = 0; i <= w; i += 4) { var u = i / w * PI * 2, v = 0.5 + 0.28 * Math.sin(u * (3 + L) + p1) + 0.22 * Math.sin(u * (7 + L * 2) + p2) + 0.08 * Math.sin(u * 19 + p1); if (mesa) v = smooth((v - 0.35) * 3.2) * 0.85 + v * 0.15; x.lineTo(i, base - amp * v); }
        x.lineTo(w, h); x.fill();
      }
    }), 0, 0, 1);
  }

  var ADS = [['DIRT WHIP MX', '#111318', '#ffcf1f'], ['LOAM & CO', '#e9e2d0', '#2d5d2f'], ['HOLESHOT SODA', '#d42121', '#ffffff'], ['BIG AIR SOCKS', '#1b4fd0', '#ffffff'], ['MUD PIE CAFE', '#f4b21a', '#3a2312'], ['TACKY TYRES', '#15171b', '#ffffff'], ['SEND IT', '#ff5a1f', '#111318'], ['BERM BURGERS', '#ffffff', '#c22b16']];
  function adTexture() {
    return tex(canvas(1024, 512, function (x) {
      x.textAlign = 'center'; x.textBaseline = 'middle';
      ADS.forEach(function (a, i) {
        var X = (i % 2) * 512, Y = (i >> 1) * 104; x.fillStyle = a[1]; x.fillRect(X, Y, 512, 104); x.fillStyle = a[2];
        x.globalAlpha = 0.18; x.beginPath(); x.moveTo(X + 380, Y); x.lineTo(X + 512, Y); x.lineTo(X + 512, Y + 104); x.lineTo(X + 330, Y + 104); x.fill(); x.globalAlpha = 1;
        x.font = 'italic 900 66px "Arial Narrow",Arimo,Roboto,Arial,sans-serif'; x.fillText(a[0], X + 256, Y + 56, 470);
      });
      // finish board
      x.fillStyle = '#f6f6f2'; x.fillRect(0, 416, 1024, 96); x.fillStyle = '#111';
      for (var i = 0; i < 64; i++) for (var j = 0; j < 6; j++) if ((i + j) % 2 && (i < 16 || i >= 48)) x.fillRect(i * 16, 416 + j * 16, 16, 16);
      x.fillStyle = '#d42121'; x.fillRect(256, 416, 512, 96); x.fillStyle = '#fff'; x.font = 'italic 900 88px "Arial Narrow",Arimo,Roboto,Arial,sans-serif'; x.fillText('FINISH', 512, 468);
    }), 0, 0, 4);
  }
  function crowdTexture() {
    var r = MX.rng(3), cols = ['#d8413a', '#f0f0ee', '#2b63c9', '#f2b530', '#2a2d35', '#38a05c', '#e97a2b', '#8a4fc0', '#c9cdd4'], skin = ['#e9b995', '#c98d63', '#8a5a3a', '#f2cfae'];
    return tex(canvas(512, 256, function (x, w, h) {
      x.fillStyle = '#15171f'; x.fillRect(0, 0, w, h);
      for (var j = 0; j < 8; j++) for (var i = 0; i < 32; i++) {
        if (r() < 0.06) continue; var X = i * 16 + r() * 4, Y = j * 32 + 6 + r() * 5; x.fillStyle = cols[r() * cols.length | 0]; x.fillRect(X, Y + 9, 13, 18); if (r() < 0.35) { x.fillRect(X - 1, Y - 3, 3, 14); x.fillRect(X + 11, Y - 3, 3, 14); }
        x.fillStyle = skin[r() * 4 | 0]; x.beginPath(); x.arc(X + 6.5, Y + 5, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X, Y + 22, 13, 5);
      }
    }), 1, 1, 4);
  }

  /* Soft dark decals: bike shadows, tree shadows, the landing ring. */
  function decalMaterial(kind, color) {
    return new T.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { col: { value: new T.Color(color || 0) } },
      vertexShader: 'attribute float aA; varying vec2 vU; varying float vA; void main(){ vU=uv*2.0-1.0; vA=aA; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 col; varying vec2 vU; varying float vA; void main(){ ' + (kind === 'ring'
        ? 'float r=length(vU); float a=smoothstep(.62,.70,r)*(1.0-smoothstep(.9,.98,r)); a+=(1.0-smoothstep(.0,.16,r))*.8; gl_FragColor=vec4(col,a*vA);'
        : kind === 'bike' ? 'float a=(1.0-smoothstep(.35,1.0,length(vU*vec2(2.6,1.0))))*.75 + (1.0-smoothstep(.1,1.0,length((vU-vec2(0.,.05))*vec2(1.25,2.4))))*.5; gl_FragColor=vec4(col,min(a,.82)*vA);'
          : 'float a=1.0-smoothstep(.2,1.0,length(vU)); gl_FragColor=vec4(col,a*vA);') + ' }'
    });
  }
  MX.decals = function (kind, n, color) {
    var g = new T.PlaneGeometry(1, 1); g.rotateX(-PI / 2); var a = new T.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aA', a);
    var m = new T.InstancedMesh(g, decalMaterial(kind, color), n); m.frustumCulled = false; m.renderOrder = 1; m.alpha = a; return m;
  };

  /* ---------- world ---------- */
  function World(scene, track, quality) {
    var th = this.th = MX.THEMES[track.def.theme], self = this, r = MX.rng(track.def.seed * 7 + 1), g;
    this.track = track; this.scene = scene; this.group = new T.Group(); scene.add(this.group); this.trash = [];
    this.time = { value: 0 }; this.hype = { value: 0 };
    scene.fog = new T.Fog(lin(th.fog), th.fogD[0], th.fogD[1]); scene.background = lin(th.fog);
    this.hemi = new T.HemisphereLight(lin(th.hemi[0]), lin(th.hemi[1]), th.hemi[2]); this.sun = new T.DirectionalLight(lin(th.sun), th.sunI); this.sun.position.set(th.sunDir[0], th.sunDir[1], th.sunDir[2]).multiplyScalar(100);
    this.group.add(this.hemi, this.sun);
    this.dirtTex = this.own(dirtTexture()); this.groundTex = this.own(groundTexture()); this.adTex = this.own(adTexture());
    this.sky(th, track.def.seed); this.trackMesh(th, r); this.land(th, r); this.solid = new Geo(); this.boards = new Geo(); this.props(th, r); this.trees(th, r); this.people(th, r);
    if (th.night) this.stadium(th, r);
    if (th.rain) this.rain();
    g = this.own(this.solid.build()); this.add(new T.Mesh(g, this.own(new T.MeshLambertMaterial({ vertexColors: true }))));
    g = this.own(this.boards.build()); this.add(new T.Mesh(g, this.own(new T.MeshLambertMaterial({ map: this.adTex, emissive: th.night ? 0x555555 : 0x181818, emissiveMap: this.adTex }))));
    this.gate(); this.solid = this.boards = null;
  }
  var W = World.prototype;
  W.own = function (o) { this.trash.push(o); return o; };
  W.add = function (o) { this.group.add(o); return o; };
  W.dispose = function () { this.scene.remove(this.group); this.trash.forEach(function (o) { o.dispose && o.dispose(); }); this.trash = []; };
  W.groundY = function (x, z) { return this.track.terrain(x, z) + this.hill(x, z); };
  W.hill = function (x, z) {
    var t = this.track, d = Math.max(0, Math.max(Math.abs(x) - t.bx, Math.abs(z) - t.bz)), s = t.def.seed;
    if (this.th.night) return 0;
    var k = smooth((d - 26) / 150); if (k <= 0) return 0;
    return k * (this.th.dirt === MX.THEMES.quarry.dirt ? 34 : 24) * (0.55 + 0.45 * Math.sin(x * 0.021 + s) * Math.cos(z * 0.018 + s * 2) + 0.18 * Math.sin(x * 0.06 + z * 0.05));
  };

  W.sky = function (th, seed) {
    var t = this.own(skyTexture(th, seed)), m = this.own(new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })), g = this.own(new T.SphereGeometry(700, 32, 20));
    this.dome = this.add(new T.Mesh(g, m)); this.dome.renderOrder = 2; this.dome.frustumCulled = false;
  };

  W.trackMesh = function (th, r) {
    var t = this.track, W0 = t.W, HW = W0 + WIDE, rows = [], i, j, s = 0, cols = [-HW - 0.7, -HW, -W0 - 3.6, -W0 - 2.2, -W0 - 1.2, -W0 - 0.3, -W0 * 0.78, -W0 * 0.5, -W0 * 0.22, 0];
    for (i = 8; i >= 0; i--) cols.push(-cols[i]);
    while (s < t.L - 0.4) { rows.push(s); var busy = t.obAt(s) > 0.01 || t.obAt(s + 1) > 0.01 || Math.abs(t.kAt(s)) > 0.01; s += busy ? t.ds * 2 : t.ds * 5; if (busy) s = Math.round(s / t.ds) * t.ds; }
    // make sure every lip has its own row, so the edge is crisp
    t.obs.forEach(function (o) { if (o.jump) { var l = t.wrap(o.s + o.lip); rows.push(Math.round(l / t.ds) * t.ds % t.L); } });
    rows.sort(function (a, b) { return a - b; }); rows = rows.filter(function (v, i) { return !i || v - rows[i - 1] > 0.2; });
    var n = rows.length, cw = cols.length, base = lin(th.dirt), dark = lin(th.dirt2), edge = lin(th.edge), gr = lin(th.ground), gr2 = lin(th.ground2), chalk = lin(th.night ? '#ffffff' : '#f3e6cf'), chunks = 14, self = this;
    var mt = this.own(new T.MeshLambertMaterial({ vertexColors: true, map: this.dirtTex })), q = { x: 0, z: 0 }, c = new T.Color();
    var lips = t.obs.filter(function (o) { return o.jump; }).map(function (o) { return [t.wrap(o.s + o.lip), t.wrap(o.s + o.land)]; });
    for (var ch = 0; ch < chunks; ch++) {
      var a = Math.floor(ch * n / chunks), b = Math.floor((ch + 1) * n / chunks), P = [], N = [], C = [], U = [], I = [];
      for (i = a; i <= b; i++) {
        s = i < n ? rows[i] : t.L; var ob = t.obAt(s), up = (t.obAt(s + 0.6) - t.obAt(s - 0.6)) / 1.2, bend = Math.abs(t.bermAt(s)), lipD = 9; // ob slope
        for (j = 0; j < lips.length; j++) { var dl = Math.abs(lips[j][0] - s); lipD = Math.min(lipD, dl, t.L - dl); }
        for (j = 0; j < cw; j++) {
          var d = cols[j], ad = Math.abs(d), y = t.h(s, d) + 0.012; t.pos(s, d, q);
          if (ad > HW + 0.1) y -= 1.3; else if (ad > HW - 0.1) y = t.terrain(q.x, q.z) - 0.06;
          P.push(q.x, y, q.z); U.push(d / (2 * HW) + 0.5, s / 13);
          var e = 0.3, gx, sx, cs = Math.cos(q.th), sn = Math.sin(q.th), dd = clamp(d, -HW, HW);
          gx = (t.h(s, dd + e) - t.h(s, dd - e)) / (2 * e); sx = (t.h(s + e, dd) - t.h(s - e, dd)) / (2 * e);
          var nx = -(cs * gx + sn * sx) * 1.25, nz = -(-sn * gx + cs * sx) * 1.25, l = 1 / Math.sqrt(nx * nx + nz * nz + 1); N.push(nx * l, l, nz * l);
          // colour: packed racing groove, loose dirt outside it, grass creeping in at the edges
          var groove = 1 - smooth((Math.abs(d + t.bermAt(s) * W0 * 0.45) - 0.8) / 3.2), nse = 0.5 + 0.5 * Math.sin(s * 0.31 + d * 1.7) * Math.sin(s * 0.13 - d * 0.6);
          c.copy(base).lerp(dark, 0.15 + groove * 0.42 + nse * 0.16);
          if (ob > 0.05) c.lerp(base, 0.35); if (up > 0.12) c.multiplyScalar(1 + Math.min(0.24, up * 0.45)); if (up < -0.7) c.multiplyScalar(0.62); else if (up < -0.1) c.multiplyScalar(1.1);
          if (ad > W0 - 0.2) c.lerp(edge, smooth((ad - W0 + 0.2) / 1.6) * 0.75);
          if (ad > W0 + 1.5) { var gg = gr.clone().lerp(gr2, nse); c.lerp(gg, smooth((ad - W0 - 1.7 - nse * 0.6) / 1.7)); }
          if (lipD < 0.3 && ad < W0 + 0.6) c.lerp(chalk, 0.82);
          C.push(c.r, c.g, c.b);
        }
        if (i < b) for (j = 0; j < cw - 1; j++) { var v = (i - a) * cw + j; I.push(v, v + cw, v + 1, v + 1, v + cw, v + cw + 1); }
      }
      var g = this.own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
      this.add(new T.Mesh(g, mt));
    }
    // puddles
    if (t.puddles.length) {
      var G2 = { p: [], n: [], u: [], i: [] };
      t.puddles.forEach(function (p) {
        var o = G2.p.length / 3, cx = (p[0] + p[1]) / 2, cd = (p[2] + p[3]) / 2, rs = (p[1] - p[0]) / 2 * 1.1, rd = (p[3] - p[2]) / 2 * 1.15, k; var yy = -99;
        for (k = 0; k <= 22; k++) { var an = k / 22 * PI * 2, w = k === 22 ? 0 : 1; var rr = 0.82 + 0.18 * Math.sin(an * 3 + p[0]) + 0.08 * Math.sin(an * 5); var ss = cx + Math.cos(an) * rs * rr * w, dd = cd + Math.sin(an) * rd * rr * w; t.pos(ss, dd, q); G2.p.push(q.x, t.h(ss, dd) + 0.05, q.z); G2.n.push(0, 1, 0); if (k < 22) G2.i.push(o + 22, o + k, o + (k + 1) % 22); }
      });
      g = this.own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(G2.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(G2.n, 3)); g.setIndex(G2.i);
      this.add(new T.Mesh(g, this.own(new T.MeshPhongMaterial({ color: lin('#3c3a35'), specular: lin('#c9d6da'), shininess: 30, transparent: true, opacity: 0.86, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: T.DoubleSide }))));
    }
  };

  W.land = function (th, r) {
    var t = this.track, pad = th.night ? 60 : 210, X = t.bx + pad, Z = t.bz + pad, cell = 4.2, nx = Math.ceil(X * 2 / cell), nz = Math.ceil(Z * 2 / cell), P = [], C = [], U = [], I = [], i, j;
    // finer near the circuit, stretched out towards the hills
    function warp(u, half, b) { var a = u * 2 - 1, core = b + 24, s = Math.sign(a), m = Math.abs(a), k = 0.62; return s * (m < k ? m / k * core : core + Math.pow((m - k) / (1 - k), 1.4) * (half - core)); }
    nx = Math.min(130, Math.ceil((t.bx + 24) * 2 / 3.7 / 0.62)); nz = Math.min(150, Math.ceil((t.bz + 24) * 2 / 3.7 / 0.62));
    var a = lin(th.ground), b = lin(th.ground2), hc = lin(th.hill), c = new T.Color(), self = this;
    for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) {
      var x = warp(i / nx, X, t.bx), z = warp(j / nz, Z, t.bz), y = this.groundY(x, z), d = t.dist(x, z);
      if (d < t.W + WIDE + 0.6) y -= 1.5 * (1 - smooth((d - t.W - WIDE + 1.9) / 2.5));
      P.push(x, y, z); U.push(x / 9, z / 9);
      var n = 0.5 + 0.28 * Math.sin(x * 0.06 + 1) * Math.cos(z * 0.052) + 0.22 * Math.sin(x * 0.19 + z * 0.23);
      c.copy(a).lerp(b, n); c.lerp(hc, smooth((Math.max(Math.abs(x) - t.bx, Math.abs(z) - t.bz) - 45) / 110) * 0.7); C.push(c.r, c.g, c.b);
    }
    for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var v = j * (nx + 1) + i; I.push(v, v + nx + 1, v + 1, v + 1, v + nx + 1, v + nx + 2); }
    var g = this.own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    this.add(new T.Mesh(g, this.own(new T.MeshLambertMaterial({ vertexColors: true, map: this.groundTex }))));
  };

  /* is this spot clear of every part of the track? */
  W.clear = function (x, z, gap) { return this.track.dist(x, z) > this.track.W + gap; };

  W.tris = function () { var o = []; this.group.traverse(function (m) { if (m.geometry) { var g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); o.push(Math.round(n)); } }); return o; };
  W.inst = function (geo, list, mt) {
    if (!list.length) return null;
    var m = new T.InstancedMesh(this.own(geo), mt || this.vmat || (this.vmat = this.own(new T.MeshLambertMaterial({ vertexColors: true }))), list.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), white = new T.Color(1, 1, 1);
    list.forEach(function (o, i) { q.setFromEuler(e.set(o.rx || 0, o.ry || 0, o.rz || 0)); M.compose(new T.Vector3(o.x, o.y, o.z), q, new T.Vector3(o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1)); m.setMatrixAt(i, M); m.setColorAt(i, o.c || white); });
    m.frustumCulled = false; this.own({ dispose: function () { m.dispose(); } }); return this.add(m);
  };

  W.props = function (th, r) {
    var t = this.track, self = this, L = t.L, i, j, s, q = { x: 0, z: 0, th: 0 }, bales = [], tyres = [], flags = [], S = this.solid, Bd = this.boards;
    function at(s, d) { t.pos(s, d, q); return q; }
    function free(s, d) { at(s, d); return t.dist(q.x, q.z) > Math.abs(d) - 0.6; }
    // hay bales on the inside of corners, tyre stacks at the entry
    for (s = 0; s < L; s += 1.5) {
      var b = t.bermAt(s); if (Math.abs(b) < 0.45) continue;
      var inn = Math.sign(b) * (t.W + 1.9); if (((s / 1.5) | 0) % 2 === 0 && free(s, inn)) { at(s, inn); bales.push({ x: q.x, y: t.h(s, inn) + 0.3, z: q.z, ry: q.th + (r() - 0.5) * 0.25 }); if (r() < 0.3) bales.push({ x: q.x, y: t.h(s, inn) + 0.9, z: q.z, ry: q.th + (r() - 0.5) * 0.6 }); }
    }
    for (s = 0; s < L; s += 1) { var b0 = Math.abs(t.bermAt(s)), b1 = Math.abs(t.bermAt(s + 1)); if ((b0 < 0.35 && b1 >= 0.35) || (b0 >= 0.35 && b1 < 0.35)) for (j = -2; j <= 2; j++) { var dd = Math.sign(t.bermAt(s + 1) || 1) * (t.W + 1.8); if (free(s + j * 1.1, dd)) { at(s + j * 1.1, dd); tyres.push({ x: q.x, y: t.h(s + j * 1.1, dd), z: q.z, ry: r() * 6, c: lin(j % 2 ? '#ffffff' : th.night ? '#ff4a2a' : '#ff5a2a') }); } } }
    // jump flags at every lip
    t.obs.forEach(function (o) {
      if (!o.jump) return;
      [1, -1].forEach(function (k) {
        var ls = o.s + o.lip, d = k * (t.W + 1.5); at(ls, d); flags.push({ x: q.x, y: t.h(ls, d) - 0.1, z: q.z, ry: q.th, c: lin(o.type === 'finish' ? '#ffffff' : o.type === 'triple' ? '#ff3b2f' : '#ffd21f') });
        ls = o.s + o.land; at(ls, d); flags.push({ x: q.x, y: t.h(ls, d) - 0.1, z: q.z, ry: q.th, s: 0.8, c: lin('#39c26d') });
      });
    });
    // sponsor boards along straights and the outside of corners
    var bi = 0;
    for (s = 6; s < L; s += 5.2) {
      var bk = t.bermAt(s), side = Math.abs(bk) > 0.5 ? [-Math.sign(bk)] : (Math.floor(s / 42) % 3 === 0 ? [1, -1] : Math.floor(s / 42) % 3 === 1 ? [1] : []);
      side.forEach(function (k) {
        var onB = Math.abs(bk) > 0.5, off = k * (t.W + (onB ? 2.8 : 5.1)), a = {}, b2 = {}, ss = s; t.pos(ss - 2.3, off, a); t.pos(ss + 2.3, off, b2);
        if (!free(ss - 2.3, off) || !free(ss + 2.3, off)) return;
        var ya = onB ? t.h(ss - 2.3, off) - 0.15 : self.groundY(a.x, a.z), yb = onB ? t.h(ss + 2.3, off) - 0.15 : self.groundY(b2.x, b2.z), ad = (bi++) % 8, u0 = (ad % 2) * 0.5, v1 = 1 - (ad >> 1) * 104 / 512, v0 = v1 - 104 / 512, H = 1.0, lift = 0.12;
        var A = k > 0 ? a : b2, B = k > 0 ? b2 : a, yA = k > 0 ? ya : yb, yB = k > 0 ? yb : ya; // text faces the track
        var nx = -k * Math.cos(q.th), nz = k * Math.sin(q.th);
        [[A, yA, 0, 0], [B, yB, 1, 0], [B, yB, 1, 1], [A, yA, 0, 0], [B, yB, 1, 1], [A, yA, 0, 1]].forEach(function (p) { Bd.p.push(p[0].x, p[1] + lift + p[3] * H, p[0].z); Bd.n.push(nx, 0.3, nz); Bd.c.push(1, 1, 1); Bd.u.push(u0 + p[2] * 0.5, lerp(v0, v1, p[3])); });
        [[B, yB, 0, 0], [A, yA, 1, 0], [A, yA, 1, 1], [B, yB, 0, 0], [A, yA, 1, 1], [B, yB, 0, 1]].forEach(function (p) { Bd.p.push(p[0].x - nx * 0.05, p[1] + lift + p[3] * H, p[0].z - nz * 0.05); Bd.n.push(-nx, 0.3, -nz); Bd.c.push(1, 1, 1); Bd.u.push(u0 + p[2] * 0.5, lerp(v0, v1, p[3])); }); // and reads properly from behind
        [a, b2].forEach(function (p, n) { S.box(0.07, 1.4, 0.07, p.x - nx * 0.025, (n ? yb : ya) + 0.5, p.z - nz * 0.025, '#3b3e44'); });
      });
    }
    // finish arch in front of the take-off
    var f = t.obs.filter(function (o) { return o.type === 'finish'; })[0], fs = f.s - 2.5; at(fs, 0); var fx = q.x, fz = q.z, fth = q.th, ty = t.h(fs, 0), span = t.W + 2.9, FM = mat(fx, ty, fz, 0, fth, 0);
    function truss(x0, y0, x1, y1) { var w = 0.28; [[-w, -w], [w, -w], [-w, w], [w, w]].forEach(function (o) { S.add(tubeG(x0 + (y0 === y1 ? 0 : o[0]), y0 + (y0 === y1 ? o[0] : 0), o[1], x1 + (y0 === y1 ? 0 : o[0]), y1 + (y0 === y1 ? o[0] : 0), o[1], 0.05), '#c9ced6', FM); }); var n = 12; for (var i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n; [-w, w].forEach(function (z) { S.add(tubeG(lerp(x0, x1, a) + (y0 === y1 ? 0 : (i % 2 ? w : -w)), lerp(y0, y1, a) + (y0 === y1 ? (i % 2 ? w : -w) : 0), z, lerp(x0, x1, b) + (y0 === y1 ? 0 : (i % 2 ? -w : w)), lerp(y0, y1, b) + (y0 === y1 ? (i % 2 ? -w : w) : 0), z, 0.028), '#aab0b9', FM); }); } }
    truss(-span, -1.5, -span, 8.6); truss(span, -1.5, span, 8.6); truss(-span, 8.4, span, 8.4);
    [1, -1].forEach(function (k) { // both faces of the FINISH board
      var pts = [[-1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1], [-1, 0, 0, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
      pts.forEach(function (p) { var v = new T.Vector3(-k * p[0] * (span - 0.6) * -1, 6.55 + p[1] * 1.7, k * 0.36).applyMatrix4(FM), n = new T.Vector3(0, 0.25, k).transformDirection(FM); Bd.p.push(v.x, v.y, v.z); Bd.n.push(n.x, n.y, n.z); Bd.c.push(1, 1, 1); Bd.u.push(p[2], p[3] * 96 / 512); });
    });
    // side towers with inflatable look at the gate
    var gs = t.gate + 1.2; at(gs, 0); var GM = mat(q.x, t.h(gs, 0), q.z, 0, q.th, 0);
    [1, -1].forEach(function (k) { S.add(new T.CylinderGeometry(0.42, 0.55, 4.2, 12), '#ffcf1f', new T.Matrix4().copy(GM).multiply(mat(k * (t.W + 2.4), 2, 0))); S.add(new T.SphereGeometry(0.44, 12, 8), '#ffcf1f', new T.Matrix4().copy(GM).multiply(mat(k * (t.W + 2.4), 4.1, 0))); S.add(new T.CylinderGeometry(0.5, 0.52, 0.5, 12), '#15171b', new T.Matrix4().copy(GM).multiply(mat(k * (t.W + 2.4), 1.6, 0))); });
    var g = new Geo(); g.box(1.25, 0.6, 0.62, 0, 0, 0, function (x, y, z, ny) { return lin(ny > 0.5 ? '#e4c477' : '#c9a24f'); }); g.box(1.27, 0.04, 0.64, 0, 0.12, 0, '#8d5f2b'); g.box(1.27, 0.04, 0.64, 0, -0.12, 0, '#8d5f2b'); g.box(0.05, 0.62, 0.64, 0.3, 0, 0, '#a27a38'); g.box(0.05, 0.62, 0.64, -0.3, 0, 0, '#a27a38');
    var gb = g.build(); gb.rotateY(PI / 2); this.inst(gb, bales);
    g = new Geo(); for (i = 0; i < 3; i++) g.add(new T.TorusGeometry(0.33, 0.14, 6, 12), i === 1 ? '#f2f2f2' : '#26272b', mat(0, 0.13 + i * 0.25, 0, PI / 2)); this.inst(g.build(), tyres);
    g = new Geo(); g.cyl(0.025, 0.03, 2.7, 0, 1.35, 0, '#777777', 0, 0, 0, 5); var fl = new T.BufferGeometry(); fl.setAttribute('position', new T.Float32BufferAttribute([0, 2.7, 0, 0, 1.95, 0, -0.55, 2.5, -0.75, 0, 1.95, 0, 0, 2.7, 0, -0.55, 2.5, -0.75], 3)); fl.setAttribute('normal', new T.Float32BufferAttribute([0.7, 0.5, -0.5, 0.7, 0.5, -0.5, 0.7, 0.5, -0.5, -0.7, 0.5, 0.5, -0.7, 0.5, 0.5, -0.7, 0.5, 0.5], 3)); g.add(fl, '#ffffff'); this.inst(g.build(), flags);
  };
  function tubeG(x0, y0, z0, x1, y1, z1, r) { var a = new T.Vector3(x0, y0, z0), d = new T.Vector3(x1, y1, z1).sub(a), l = d.length(), g = new T.CylinderGeometry(r, r, l, 5); g.applyMatrix4(new T.Matrix4().compose(a.clone().addScaledVector(d, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); return g; }

  function blob(g, r, x, y, z, sy, c0, c1, rnd, detail) { // lumpy ball, lit from above
    var geo = new T.IcosahedronGeometry(r, detail === undefined ? 1 : detail), a = lin(c0), b = lin(c1), s = rnd() * 9;
    g.add(geo, function (px, py) { var k = clamp((py - y) / (r * sy) * 0.5 + 0.5, 0, 1); return a.clone().lerp(b, k); }, mat(x, y, z), function (px, py, pz) { var k = 1 + 0.16 * Math.sin(px * 5 + s) * Math.cos(pz * 5 + s) + 0.09 * Math.sin(py * 9 + s); return [x + (px - x) * k, y + (py - y) * k * sy, z + (pz - z) * k]; });
  }
  W.trees = function (th, r) {
    var t = this.track, self = this, name = t.def.theme, kinds = [], n, i, g, tries = 0, shadow = [], want;
    function pine(k) { var g = new Geo(); g.cyl(0.14, 0.24, 2.2, 0, 1, 0, '#4a3524', 0, 0, 0, 6); var c = ['#1d3a22', '#24482a', '#2c5531', '#37663a'], a, b; for (var i = 0; i < 4; i++) { a = lin(c[i]).multiplyScalar(0.6); b = lin(c[i]).multiplyScalar(1.25); (function (a, b, y0, h) { g.add(new T.ConeGeometry(1.75 - i * 0.38 + (k ? 0.2 : 0), 2.5, 8), function (x, y) { return a.clone().lerp(b, clamp((y - y0) / h, 0, 1)); }, mat(0, y0 + 1.25, 0, 0, i, 0)); })(a, b, 1.5 + i * 1.35, 2.2); } return g.build(); }
    function oak() { var g = new Geo(); g.cyl(0.16, 0.28, 2.4, 0, 1.1, 0, '#5b4330', 0, 0, 0, 6); blob(g, 1.55, 0, 3.4, 0, 0.92, '#2f5a22', '#7fb044', r); blob(g, 1.1, 0.95, 2.8, 0.4, 0.9, '#2c5520', '#74a53e', r); blob(g, 1.0, -0.8, 2.9, -0.55, 0.9, '#2c5520', '#74a53e', r); return g.build(); }
    function bush(a, b) { var g = new Geo(); blob(g, 0.7, 0, 0.35, 0, 0.75, a, b, r); blob(g, 0.5, 0.55, 0.25, 0.2, 0.75, a, b, r, 0); return g.build(); }
    function cactus() { var g = new Geo(), c = '#4b7a45', d = '#5d9152'; g.cyl(0.26, 0.3, 3.4, 0, 1.7, 0, c, 0, 0, 0, 8); g.ball(0.26, 0, 3.4, 0, d, 1, 1, 1, 8); [[1, 1.5, 1.2], [-1, 1.9, 0.9]].forEach(function (a) { g.cyl(0.16, 0.16, 0.7, a[0] * 0.45, a[1], 0, c, 0, 0, PI / 2, 7); g.cyl(0.16, 0.17, a[2], a[0] * 0.78, a[1] + a[2] / 2, 0, d, 0, 0, 0, 7); g.ball(0.165, a[0] * 0.78, a[1] + a[2], 0, d, 1, 1, 1, 7); g.ball(0.17, a[0] * 0.78, a[1], 0, c, 1, 1, 1, 7); }); return g.build(); }
    function rock(a, b) { var g = new Geo(); blob(g, 1, 0, 0.3, 0, 0.72, a, b, r, 1); blob(g, 0.6, 0.9, 0.15, 0.5, 0.7, a, b, r, 0); return g.build(); }
    function mesa(a, b) { var g = new Geo(), A = lin(a), B = lin(b); [[9, 7, 5], [7, 5.6, 6.5], [5.4, 4.6, 3]].reduce(function (y, l) { g.add(new T.CylinderGeometry(l[1], l[0], l[2], 11, 2), function (x, py) { return (Math.floor(py * 0.9) % 2 ? A : B).clone(); }, mat(0, y + l[2] / 2, 0, 0, l[0], 0), function (x, y, z) { var k = 1 + 0.14 * Math.sin(x * 1.3 + y) * Math.cos(z * 1.1); return [x * k, y, z * k]; }); return y + l[2]; }, -1); return g.build(); }
    if (name === 'meadow') kinds = [[oak(), 150, 1.1, 2.0, 9, 150, 2], [bush('#3a6627', '#82ad47'), 90, 0.8, 1.5, 6.5, 70, 1], [pine(), 90, 1.2, 2.2, 45, 170, 1.8]];
    if (name === 'desert') kinds = [[cactus(), 80, 0.8, 1.5, 7, 140, 0.8], [rock('#8e5532', '#d49a62'), 110, 0.6, 2.4, 7, 150, 1.3], [bush('#7d7440', '#b5a760'), 120, 0.5, 1.0, 6.5, 100, 0.8], [mesa('#a65a36', '#c97f4c'), 11, 1.1, 2.6, 75, 190, 0]];
    if (name === 'forest') kinds = [[pine(), 430, 1.1, 2.3, 7.2, 130, 1.8], [pine(1), 120, 1.6, 2.7, 9, 120, 1.9], [bush('#2f4c26', '#5d7a3a'), 150, 0.7, 1.4, 6.2, 60, 0.9], [rock('#474b48', '#7f8580'), 50, 0.5, 1.5, 6.5, 70, 1.2]];
    if (name === 'quarry') kinds = [[rock('#6e3f38', '#c0826a'), 130, 0.7, 3.2, 7.5, 150, 1.3], [mesa('#7c4340', '#a8655a'), 16, 1.0, 2.4, 60, 180, 0], [bush('#5a5a35', '#8f8a50'), 90, 0.6, 1.1, 6.5, 90, 0.8], [pine(), 60, 1.1, 1.8, 20, 150, 1.7]];
    kinds.forEach(function (k) {
      var list = []; tries = 0; want = k[1];
      while (list.length < want && tries++ < want * 14) {
        var far = Math.pow(r(), 1.3) * k[5], x = (r() * 2 - 1) * (t.bx + far), z = (r() * 2 - 1) * (t.bz + far); if (r() < 0.5) { if (r() < 0.5) x = Math.sign(x) * (t.bx + far); else z = Math.sign(z) * (t.bz + far); }
        if (!self.clear(x, z, k[4])) continue;
        var s = k[2] + r() * (k[3] - k[2]), sh = 0.82 + r() * 0.36; list.push({ x: x, y: self.groundY(x, z) - 0.12, z: z, ry: r() * 6.28, s: s, sy: s * (0.88 + r() * 0.3), c: new T.Color(sh, sh, sh * (0.92 + r() * 0.1)) });
        if (k[6] && far < 90) shadow.push([x, z, s * k[6]]);
      }
      var im = self.inst(k[0], list); if (im) im.userData.full = list.length;
    });
    if (shadow.length) {
      var m = MX.decals('blob', shadow.length, th.night ? 0 : 0x0a0d08), M = new T.Matrix4(), dx = -th.sunDir[0] / th.sunDir[1] * 0.7, dz = -th.sunDir[2] / th.sunDir[1] * 0.7;
      shadow.forEach(function (o, i) { var x = o[0] + dx * o[2], z = o[1] + dz * o[2], e = 1, sx = (self.groundY(x + e, z) - self.groundY(x - e, z)) / 2, sz = (self.groundY(x, z + e) - self.groundY(x, z - e)) / 2; M.makeBasis(new T.Vector3(1, sx, 0).multiplyScalar(o[2] * 2.7), new T.Vector3(-sx, 1, -sz), new T.Vector3(0, sz, 1).multiplyScalar(o[2] * 2.7)); M.setPosition(x, self.groundY(x, z) + 0.07, z); m.setMatrixAt(i, M); m.alpha.array[i] = th.rain ? 0.28 : 0.42; });
      this.own(m.geometry); this.own(m.material); m.userData.extra = true; this.add(m);
    }
  };

  /* spectators: one draw call, bouncing in the vertex shader */
  W.people = function (th, r) {
    var t = this.track, self = this, list = [], q = { x: 0, z: 0, th: 0 }, cols = ['#d8413a', '#f0f0ee', '#2b63c9', '#f2b530', '#30343d', '#38a05c', '#e97a2b', '#8a4fc0', '#59c0d8'], max = 260;
    var spots = t.obs.filter(function (o) { return o.jump; }).map(function (o) { return [o.s - 4, o.s + o.len + 4]; }); spots.push([t.gate - 8, t.gate + 26]);
    for (var pass = 0; pass < 3 && list.length < max; pass++) spots.forEach(function (sp) {
      for (var s = sp[0]; s < sp[1] && list.length < max; s += 1.6 + r() * 2.6) {
        var k = r() < 0.5 ? 1 : -1, d = k * (t.W + 5.9 + pass * 1.0 + r() * 0.9); t.pos(s, d, q); if (t.dist(q.x, q.z) < Math.abs(d) - 0.5) continue;
        list.push({ x: q.x, y: self.groundY(q.x, q.z), z: q.z, ry: q.th - k * PI / 2 + (r() - 0.5) * 0.7, s: 0.92 + r() * 0.2, c: lin(cols[r() * cols.length | 0]) });
      }
    });
    var g = new Geo(); // white shirt takes the instance colour, the rest is dark enough to stay neutral
    g.box(0.15, 0.8, 0.17, 0.1, 0.4, 0, '#33363f'); g.box(0.15, 0.8, 0.17, -0.1, 0.4, 0, '#33363f'); g.add(new T.CylinderGeometry(0.21, 0.17, 0.62, 7), '#ffffff', mat(0, 1.1, 0)); g.add(new T.CylinderGeometry(0.1, 0.11, 0.26, 6), '#d9a982', mat(0, 1.56, 0)); g.add(new T.CylinderGeometry(0.09, 0.13, 0.11, 6), '#3b2a1f', mat(0, 1.7, -0.01));
    [1, -1].forEach(function (k) { g.tube([k * 0.22, 1.32, 0], [k * 0.38, 1.62, 0.1], 0.05, '#ffffff', 0.045, 4); g.tube([k * 0.38, 1.62, 0.1], [k * 0.3, 1.95, 0.12], 0.042, '#d9a982', 0.04, 4); });
    var m = this.own(new T.MeshLambertMaterial({ vertexColors: true })), time = this.time, hype = this.hype;
    m.onBeforeCompile = function (s) {
      s.uniforms.uT = time; s.uniforms.uH = hype;
      s.vertexShader = 'uniform float uT; uniform float uH;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; float ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7; float j=max(0.0,sin(uT*(6.0+sin(ph)*1.5)+ph)); transformed.y+=j*(0.06+uH*0.34); if(position.y>1.4&&abs(position.x)>0.2) transformed.y-=(1.0-uH)*0.32*(0.5+0.5*sin(ph*2.0));');
    };
    var im = this.inst(g.build(), list, m); if (im) im.userData.full = list.length;
  };

  W.stadium = function (th, r) {
    var t = this.track, X = t.bx + 24, Z = t.bz + 24, P = [], N = [], U = [], C = [], self = this;
    function quad(a, b, c, d, u0, v0, u1, v1, n, col) { [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]].forEach(function (p) { P.push(p[0][0], p[0][1], p[0][2]); N.push(n[0], n[1], n[2]); U.push(p[1], p[2]); C.push(col, col, col * 1.05); }); }
    // two tiers all the way round, corners cut off
    var cut = 22, ring = [[-X + cut, -Z], [X - cut, -Z], [X, -Z + cut], [X, Z - cut], [X - cut, Z], [-X + cut, Z], [-X, Z - cut], [-X, -Z + cut]], S = this.solid;
    for (var i = 0; i < 8; i++) {
      var a = ring[i], b = ring[(i + 1) % 8], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      var out = function (p, d) { var k = 1 + d / Math.hypot(p[0], p[1]) * 1.12; return [p[0] * k, p[1] * k]; };
      [[0, 2.2, 17, 11, 0.62], [19, 13, 36, 24.5, 0.36]].forEach(function (q) {
        var a0 = out(a, q[0]), b0 = out(b, q[0]), a1 = out(a, q[2]), b1 = out(b, q[2]), nx = -(a[0] + b[0]), nz = -(a[1] + b[1]), nl = Math.hypot(nx, nz);
        quad([a0[0], q[1], a0[1]], [b0[0], q[1], b0[1]], [b1[0], q[3], b1[1]], [a1[0], q[3], a1[1]], 0, 0, Math.round(l / 17), 1.5, [nx / nl * 0.6, 0.8, nz / nl * 0.6], q[4]);
      });
      // walls and the light ribbon between tiers
      [[0, -0.5, 2.2, '#1d2233'], [17.6, 11, 12.2, th.sky[2]], [18.4, 12.1, 13.1, '#2a7bff']].forEach(function (q) { var a0 = out(a, q[0]), b0 = out(b, q[0]), mx = (a0[0] + b0[0]) / 2, mz = (a0[1] + b0[1]) / 2, L = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]); S.box(L, q[2] - q[1], 0.4, mx, (q[1] + q[2]) / 2, mz, q[3], 0, -Math.atan2(b0[1] - a0[1], b0[0] - a0[0]), 0); });
    }
    var g = this.own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    var ct = this.own(crowdTexture()); this.add(new T.Mesh(g, this.own(new T.MeshBasicMaterial({ map: ct, vertexColors: true, side: T.DoubleSide, fog: false }))));
    // floodlight towers with glow
    var glow = this.own(tex(canvas(128, 128, function (x) { var q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.16, 'rgba(220,235,255,.75)'); q.addColorStop(0.45, 'rgba(120,160,255,.16)'); q.addColorStop(1, 'rgba(80,120,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }), 0, 0, 1)), pts = [];
    [[-1, -1], [1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0]].forEach(function (k) { var x = k[0] * (X + 25), z = k[1] * (Z + 22), an = Math.atan2(-x, -z); S.cyl(0.5, 0.8, 34, x, 17, z, '#3a4154', 0, 0, 0, 7); var M = mat(x, 35, z, 0, an, 0); S.add(new T.BoxGeometry(9, 5, 0.6), '#262b3a', M); for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) { S.add(new T.BoxGeometry(1.6, 1.6, 0.3), '#ffffff', new T.Matrix4().copy(M).multiply(mat(-3.3 + i * 2.2, -1.1 + j * 2.2, 0.4))); var v = new T.Vector3(-3.3 + i * 2.2, -1.1 + j * 2.2, 1).applyMatrix4(M); pts.push(v.x, v.y, v.z); } });
    var pg = this.own(new T.BufferGeometry()); pg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); this.add(new T.Points(pg, this.own(new T.PointsMaterial({ map: glow, size: 17, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))));
    // camera flashes in the stands
    var fp = [], fa = []; for (i = 0; i < 260; i++) { var s = r() * 8 | 0, u = r(), a2 = ring[s], b2 = ring[(s + 1) % 8], bx = lerp(a2[0], b2[0], u), bz = lerp(a2[1], b2[1], u), up = r(), tier = r() < 0.5, d = tier ? up * 17 : 19 + up * 17, k = 1 + d / Math.hypot(bx, bz) * 1.1; fp.push(bx * k, (tier ? 2.8 + up * 8.6 : 13.6 + up * 11.4), bz * k); fa.push(r() * 100); }
    var fg = this.own(new T.BufferGeometry()); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('aP', new T.Float32BufferAttribute(fa, 1));
    var fm = this.own(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: this.time, uH: this.hype }, vertexShader: 'attribute float aP; uniform float uT,uH; varying float a; void main(){ float c=fract(uT*(.13+uH*.35)+aP); a=smoothstep(.03,.0,c); vec4 p=modelViewMatrix*vec4(position,1.0); gl_PointSize=a*900.0/-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.0; gl_FragColor=vec4(vec3(.9,.95,1.0),a*(1.0-smoothstep(.0,1.0,r))); }' }));
    var f = new T.Points(fg, fm); f.frustumCulled = false; this.add(f);
  };

  W.rain = function () {
    var n = 700, p = new Float32Array(n * 6), e = new Float32Array(n * 2), r = MX.rng(4); for (var i = 0; i < n; i++) { var x = (r() - 0.5) * 44, y = r() * 22, z = (r() - 0.5) * 44; p.set([x, y, z, x, y, z], i * 6); e[i * 2] = 0; e[i * 2 + 1] = 1; }
    var g = this.own(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aE', new T.BufferAttribute(e, 1));
    this.rainU = { uT: this.time, uC: { value: new T.Vector3() } };
    var m = this.own(new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.rainU, vertexShader: 'attribute float aE; uniform float uT; uniform vec3 uC; varying float a; void main(){ vec3 p=position; p.y=mod(p.y-uT*19.0-uC.y,22.0)-8.0; p.x=mod(p.x-uC.x+22.0,44.0)-22.0; p.z=mod(p.z-uC.z+22.0,44.0)-22.0; p+=vec3(.05,.62,.02)*aE; a=1.0-aE*.7; gl_Position=projectionMatrix*viewMatrix*vec4(p+uC,1.0); }', fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(.8,.87,.92,a*.34); }' }));
    this.rainMesh = this.add(new T.LineSegments(g, m)); this.rainMesh.frustumCulled = false;
  };

  /* starting gate: drops backwards when the race starts */
  W.gate = function () {
    var t = this.track, g = new Geo(), sp = 1.5 * t.W / 6.2, i, q = t.pos(t.gate + 1.15, 0, {}), y = t.h(t.gate + 1.15, 0);
    for (i = 0; i < 8; i++) { var x = (i - 3.5) * sp; [0.12, 0.34, 0.56].forEach(function (h) { g.box(sp * 0.78, 0.045, 0.045, x, h, 0, i % 2 ? '#ffcf1f' : '#f4f4f2'); }); g.box(0.05, 0.6, 0.05, x - sp * 0.39, 0.3, 0, '#d42121'); g.box(0.05, 0.6, 0.05, x + sp * 0.39, 0.3, 0, '#d42121'); }
    this.gateMesh = this.add(new T.Mesh(this.own(g.build()), this.own(new T.MeshLambertMaterial({ vertexColors: true })))); this.gateMesh.position.set(q.x, y + 0.03, q.z); this.gateMesh.rotation.order = 'YXZ'; this.gateMesh.rotation.y = q.th; this.gateA = 0; this.setGate(0);
  };
  W.setGate = function (a) { this.gateA = a; this.gateMesh.rotation.x = a * PI / 2 * 0.97; };
  W.update = function (dt, cam) { this.time.value += dt; this.hype.value = Math.max(0, this.hype.value - dt * 0.4); this.dome.position.copy(cam.position); if (this.rainMesh) this.rainU.uC.value.copy(cam.position); };
  MX.World = World;

  /* ---------- dirt, dust, sparks: one points object ---------- */
  function Dust(scene, n) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n); this.g = new Float32Array(n); this.a0 = new Float32Array(n); this.grow = new Float32Array(n);
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('aC', new T.BufferAttribute(this.c, 4)); g.setAttribute('aS', new T.BufferAttribute(this.s, 1));
    this.u = { uH: { value: 700 } };
    var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'attribute vec4 aC; attribute float aS; uniform float uH; varying vec4 c; void main(){ c=aC; vec4 p=modelViewMatrix*vec4(position,1.0); gl_PointSize=min(160.0,aS*uH/max(.5,-p.z)); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec4 c; void main(){ float r=length(gl_PointCoord-.5)*2.0; float k=max(0.0,1.0-r*r); float a=c.a*mix(k*k,min(1.0,k*3.0),step(.75,c.a)); if(a<.01) discard; gl_FragColor=vec4(c.rgb,a); }' });
    this.mesh = new T.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
  }
  Dust.prototype.emit = function (x, y, z, vx, vy, vz, size, life, col, a, grav, grow) {
    var i = this.i; this.i = (i + 1) % this.n; this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz; this.s[i] = size; this.life[i] = this.max[i] = life; this.c[i * 4] = col.r; this.c[i * 4 + 1] = col.g; this.c[i * 4 + 2] = col.b; this.a0[i] = a; this.g[i] = grav; this.grow[i] = grow || 0;
  };
  Dust.prototype.update = function (dt) {
    for (var i = 0; i < this.n; i++) { if (this.life[i] <= 0) { this.c[i * 4 + 3] = 0; continue; } this.life[i] -= dt; var k = Math.max(0, this.life[i] / this.max[i]); this.v[i * 3 + 1] -= this.g[i] * dt; var dr = this.grow[i] ? 1 - dt * 1.8 : 1; this.v[i * 3] *= dr; this.v[i * 3 + 2] *= dr; this.p[i * 3] += this.v[i * 3] * dt; this.p[i * 3 + 1] += this.v[i * 3 + 1] * dt; this.p[i * 3 + 2] += this.v[i * 3 + 2] * dt; this.s[i] += this.grow[i] * dt; this.c[i * 4 + 3] = this.a0[i] * k; }
    var a = this.mesh.geometry.attributes; a.position.needsUpdate = a.aC.needsUpdate = a.aS.needsUpdate = true;
  };
  Dust.prototype.clear = function () { this.life.fill(0); this.c.fill(0); };
  MX.Dust = Dust;
})();
