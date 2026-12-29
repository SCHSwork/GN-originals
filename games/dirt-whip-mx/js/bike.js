/* Dirt Whip MX - the bikes and riders. Everything is built from code and drawn with
   instancing, so eight riders cost about the same number of draw calls as one. */
(function () {
  'use strict';
  var MX = window.MX, T = THREE, clamp = MX.clamp, lerp = MX.lerp, PI = Math.PI;

  MX.lin = function (hex) { return new T.Color(hex).convertSRGBToLinear(); };

  /* ---------- small geometry kit ---------- */
  function Geo() { this.p = []; this.n = []; this.c = []; this.u = []; }
  Geo.prototype.add = function (g, hex, m, warp) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) g.applyMatrix4(m);
    var p = g.attributes.position, i;
    if (warp) { for (i = 0; i < p.count; i++) { var v = warp(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v[0], v[1], v[2]); } g.computeVertexNormals(); }
    var n = g.attributes.normal, uv = g.attributes.uv, col = typeof hex === 'function' ? null : MX.lin(hex);
    for (i = 0; i < p.count; i++) {
      this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i));
      var c = col || hex(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); this.c.push(c.r, c.g, c.b);
      if (uv) this.u.push(uv.getX(i), uv.getY(i)); else this.u.push(0, 0);
    }
    return this;
  };
  Geo.prototype.box = function (w, h, d, x, y, z, hex, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), hex, mat(x, y, z, rx, ry, rz)); };
  Geo.prototype.cyl = function (r0, r1, h, x, y, z, hex, rx, ry, rz, seg) { return this.add(new T.CylinderGeometry(r0, r1, h, seg || 10), hex, mat(x, y, z, rx, ry, rz)); };
  Geo.prototype.ball = function (r, x, y, z, hex, sx, sy, sz, seg) { return this.add(new T.SphereGeometry(r, seg || 12, Math.round((seg || 12) * 0.7)), hex, new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(sx || 1, sy || 1, sz || 1))); };
  Geo.prototype.tube = function (a, b, r, hex, r2, seg) {
    var A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), l = d.length();
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return this.add(new T.CylinderGeometry(r2 === undefined ? r : r2, r, l, seg || 8), hex, new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1)));
  };
  /* A flat side-on outline in (z, y), pushed out sideways to a thickness. */
  Geo.prototype.side = function (pts, thick, x, hex, warp, bevel) {
    var s = new T.Shape(); pts.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); });
    var b = bevel === undefined ? 0.012 : bevel;
    var g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, thick - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 6 });
    var m = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0)); m.setPosition(x + thick / 2 - b, 0, 0);
    return this.add(g, hex, m, warp);
  };
  Geo.prototype.build = function () {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    return g;
  };
  function mat(x, y, z, rx, ry, rz) { var m = new T.Matrix4(); if (rx || ry || rz) m.makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)); return m.setPosition(x, y, z); }
  MX.Geo = Geo; MX.mat = mat;

  var HEAD = [0, 1.02, 0.42], FA = [0, 0.35, 0.76], RA = [0, 0.335, -0.73], PIV = [0, 0.45, -0.13];
  var STEEL = '#aeb4bb', DARK = '#1b1d20', BLACK = '#0d0e10', GREY = '#5d636b';

  function parts() {
    var g = {}, b, i, a, s;
    /* chassis: frame, engine, seat, exhaust */
    b = new Geo();
    [1, -1].forEach(function (q) {
      b.tube([q * 0.05, 0.98, 0.4], [q * 0.135, 0.72, 0.02], 0.027, STEEL); b.tube([q * 0.135, 0.72, 0.02], [q * 0.12, 0.42, -0.14], 0.03, STEEL);
      b.tube([q * 0.11, 0.33, 0.12], [q * 0.12, 0.4, -0.14], 0.02, STEEL); b.tube([q * 0.09, 0.78, -0.05], [q * 0.07, 0.88, -0.62], 0.014, GREY); b.tube([q * 0.1, 0.5, -0.14], [q * 0.07, 0.86, -0.55], 0.012, GREY);
      b.box(0.075, 0.3, 0.05, q * 0.135, 0.72, 0.27, '#2b2f34', -0.25, 0, 0); // radiators
      for (i = 0; i < 5; i++) b.box(0.08, 0.008, 0.055, q * 0.137, 0.61 + i * 0.05, 0.268 - i * 0.012, '#8d949c', -0.25, 0, 0);
      b.box(0.11, 0.022, 0.085, q * 0.235, 0.415, -0.06, '#c3c8ce'); b.box(0.05, 0.03, 0.03, q * 0.165, 0.43, -0.06, GREY); // pegs
    });
    b.tube([0, 0.95, 0.42], [0, 0.4, 0.27], 0.028, STEEL); b.tube([0, 0.4, 0.27], [0, 0.31, 0.1], 0.028, STEEL);
    b.tube([0, 0.9, 0.445], [0, 1.05, 0.405], 0.04, DARK);
    b.box(0.21, 0.2, 0.3, 0, 0.44, 0.06, '#3a3e44'); b.cyl(0.1, 0.1, 0.25, 0, 0.42, 0.1, '#4a4f56', 0, 0, PI / 2, 14); b.cyl(0.085, 0.085, 0.245, 0, 0.47, -0.05, '#42464c', 0, 0, PI / 2, 14);
    b.cyl(0.065, 0.065, 0.27, 0, 0.42, 0.1, '#c79a3f', 0, 0, PI / 2, 14);
    b.box(0.15, 0.17, 0.16, 0, 0.62, 0.12, '#6d737b', -0.18); for (i = 0; i < 4; i++) b.box(0.165, 0.012, 0.175, 0, 0.565 + i * 0.036, 0.13 - i * 0.006, '#9aa0a8', -0.18);
    b.box(0.13, 0.08, 0.17, 0, 0.74, 0.1, '#33373d', -0.18);
    b.box(0.2, 0.02, 0.34, 0, 0.315, 0.09, '#24272b', 0.08); // skid plate
    b.tube([-0.03, 0.66, 0.2], [-0.07, 0.58, 0.31], 0.024, '#d8c49a'); b.tube([-0.07, 0.58, 0.31], [-0.11, 0.42, 0.25], 0.024, '#c9b184'); b.tube([-0.11, 0.42, 0.25], [-0.15, 0.55, -0.05], 0.024, '#b79f78'); b.tube([-0.15, 0.55, -0.05], [-0.13, 0.73, -0.34], 0.024, '#a9a9a9');
    b.tube([-0.135, 0.72, -0.32], [-0.145, 0.87, -0.8], 0.047, '#c9ced4', 0.043, 10); b.tube([-0.145, 0.866, -0.79], [-0.146, 0.885, -0.85], 0.04, BLACK, 0.026, 10);
    b.tube([0.02, 0.8, -0.18], [0.02, 0.5, -0.24], 0.018, '#d9d9d9'); for (i = 0; i < 6; i++) b.add(new T.TorusGeometry(0.045, 0.011, 5, 10), '#e8e8e8', mat(0.02, 0.57 + i * 0.036, -0.225 + i * 0.007, PI / 2 + 0.2));
    b.side([[0.2, 1.0], [0.02, 0.945], [-0.3, 0.945], [-0.62, 0.985], [-0.66, 0.945], [-0.5, 0.88], [0, 0.85], [0.2, 0.9]], 0.17, 0, '#17181b', function (x, y, z) { return [x * (z > 0 ? 0.85 : 1), y - Math.abs(x) * 0.22, z]; }, 0.03);
    for (i = 0; i < 5; i++) b.box(0.15, 0.006, 0.012, 0, 0.953 + (i > 2 ? (i - 2) * 0.012 : 0), -0.05 - i * 0.11, '#34373c');
    b.cyl(0.05, 0.05, 0.012, 0, 1.035, 0.22, '#d5d9dd', -0.1);
    [1, -1].forEach(function (q) { // white flash on the shrouds
      b.side([[0.4, 0.8], [0.34, 0.68], [0.02, 0.83], [0.05, 0.885]], 0.012, q * 0.215, '#f4f4f2', shroudWarp(q, 0.017), 0);
      b.side([[0.47, 0.88], [0.45, 0.85], [0.06, 0.915], [0.06, 0.93]], 0.012, q * 0.215, '#101114', shroudWarp(q, 0.017), 0);
    });
    g.body = b.build();

    /* coloured plastics */
    b = new Geo();
    b.side([[0.34, 0.985], [0.24, 1.03], [0.06, 0.965], [0.03, 0.82], [0.32, 0.8]], 0.24, 0, '#ffffff', function (x, y, z) { return [x * (y > 0.97 ? 0.62 : 1), y, z]; }, 0.03);
    [1, -1].forEach(function (q) {
      b.side([[0.44, 0.97], [0.53, 0.86], [0.42, 0.66], [0.3, 0.56], [0.24, 0.62], [0.02, 0.8], [-0.02, 0.92], [0.2, 0.985]], 0.026, q * 0.2, '#ffffff', shroudWarp(q, 0), 0.008);
      b.side([[-0.12, 0.87], [-0.52, 0.9], [-0.66, 0.86], [-0.5, 0.64], [-0.24, 0.6], [-0.14, 0.7]], 0.022, q * 0.13, '#ffffff', function (x, y, z) { return [x + q * (0.02 - (z + 0.4) * 0.05 + (y - 0.75) * -0.05), y, z]; }, 0.008);
    });
    b.side([[-0.42, 0.93], [-0.7, 0.99], [-1.08, 1.055], [-1.1, 1.035], [-0.8, 0.92], [-0.5, 0.87]], 0.2, 0, '#ffffff', function (x, y, z) { var k = z < -0.6 ? 1 - (-0.6 - z) * 0.75 : 1; return [x * k, y - Math.abs(x) * 0.35, z]; }, 0.012);
    g.plastic = b.build();

    /* steering: clamps, bars, plate, front fender */
    b = new Geo();
    b.box(0.25, 0.035, 0.07, 0, 1.03, 0.425, '#c7ccd2', -0.47); b.box(0.25, 0.04, 0.075, 0, 0.87, 0.505, '#c7ccd2', -0.47);
    [1, -1].forEach(function (q) {
      b.tube([q * 0.1, 1.05, 0.415], [q * 0.1, 0.66, 0.61], 0.031, '#c9a24a', 0.031, 10);
      b.tube([q * 0.04, 1.05, 0.41], [q * 0.05, 1.11, 0.4], 0.018, GREY);
      b.tube([q * 0.05, 1.11, 0.4], [q * 0.17, 1.175, 0.365], 0.0145, '#d5d9dd'); b.tube([q * 0.17, 1.175, 0.365], [q * 0.44, 1.19, 0.28], 0.0145, '#d5d9dd');
      b.tube([q * 0.3, 1.185, 0.325], [q * 0.445, 1.191, 0.278], 0.022, BLACK, 0.022, 9); b.tube([q * 0.28, 1.18, 0.37], [q * 0.42, 1.165, 0.36], 0.007, '#dfe3e6', 0.007, 5);
    });
    b.tube([-0.05, 1.11, 0.4], [0.05, 1.11, 0.4], 0.0145, '#d5d9dd'); b.tube([-0.15, 1.165, 0.37], [0.15, 1.165, 0.37], 0.028, '#22252a');
    g.fork = b.build();
    b = new Geo();
    b.side([[0.5, 0.86], [0.66, 0.92], [0.95, 0.88], [1.2, 0.74], [1.2, 0.72], [0.95, 0.835], [0.68, 0.86], [0.52, 0.8]], 0.2, 0, '#ffffff', function (x, y, z) { var k = z > 0.8 ? 1 - (z - 0.8) * 0.8 : 1; return [x * k, y - Math.abs(x) * 0.4, z]; }, 0.012);
    b.side([[0.475, 1.16], [0.5, 1.17], [0.61, 0.93], [0.585, 0.92]], 0.22, 0, '#ffffff', function (x, y, z) { return [x * (y > 1.05 ? 0.8 : 1.05), y, z - Math.abs(x) * 0.35]; }, 0.006);
    g.forkP = b.build();
    b = new Geo();
    [1, -1].forEach(function (q) {
      b.tube([q * 0.1, 0.72, 0.575], [q * 0.1, 0.35, 0.76], 0.026, '#4c5057', 0.024); b.box(0.05, 0.08, 0.06, q * 0.1, 0.35, 0.765, '#33363b');
      b.side([[0.585, 0.7], [0.65, 0.7], [0.825, 0.36], [0.755, 0.34]], 0.02, q * 0.135, '#ffffff', null, 0.005);
    });
    b.tube([-0.12, 0.35, 0.76], [0.12, 0.35, 0.76], 0.014, STEEL);
    g.lower = b.build();

    /* swingarm + chain */
    b = new Geo();
    [1, -1].forEach(function (q) { b.side([[0, 0.06], [0, -0.06], [-0.6, -0.04], [-0.67, 0], [-0.6, 0.045]], 0.035, q * 0.105, '#b9bfc6', null, 0.008); b.box(0.022, 0.09, 0.1, q * 0.105, 0, -0.6, '#7d848c'); });
    b.box(0.2, 0.09, 0.07, 0, 0, -0.04, '#b9bfc6'); b.box(0.018, 0.016, 0.6, 0.075, 0.066, -0.3, '#b08d3c'); b.box(0.018, 0.016, 0.6, 0.075, -0.066, -0.3, '#b08d3c');
    b.tube([-0.12, 0, -0.6], [0.12, 0, -0.6], 0.014, STEEL);
    g.swing = b.build();

    /* wheel */
    b = new Geo();
    b.add(new T.TorusGeometry(0.288, 0.052, 6, 22), '#131313', mat(0, 0, 0, 0, PI / 2, 0));
    for (i = 0; i < 24; i++) {
      a = i / 24 * PI * 2;
      for (s = -1; s <= 1; s++) {
        if (s === 0 && i % 2) continue;
        var r = s ? 0.327 : 0.342, kn = new T.Matrix4().makeRotationX(a).multiply(mat(s * 0.036, r, 0, 0, 0, -s * 0.55));
        b.add(new T.BoxGeometry(0.03, 0.026, 0.036), '#232120', kn);
      }
    }
    b.add(new T.TorusGeometry(0.243, 0.016, 4, 22), '#d4d8dc', mat(0, 0, 0, 0, PI / 2, 0));
    for (i = 0; i < 14; i++) { a = i / 14 * PI * 2; var sp = new T.Matrix4().makeRotationX(a).multiply(mat(0, 0.14, 0, 0, 0, i % 2 ? 0.17 : -0.17)); b.add(new T.BoxGeometry(0.006, 0.215, 0.006), '#e6e9ec', sp); }
    b.cyl(0.042, 0.042, 0.12, 0, 0, 0, '#5b6169', 0, 0, PI / 2, 10);
    b.add(new T.TorusGeometry(0.105, 0.018, 4, 18), '#8f969d', mat(0.055, 0, 0, 0, PI / 2, 0));
    g.wheel = b.build();

    /* ---------- rider ---------- */
    function lathe(pts, sx, sz, seg) { return new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 14).applyMatrix4(new T.Matrix4().makeScale(sx, 1, sz)); }
    var W0 = MX.lin('#ffffff'), W1 = MX.lin('#c9c9c9'), BK = MX.lin('#1a1b1f');
    b = new Geo();
    b.add(lathe([[0, -0.03], [0.125, -0.02], [0.14, 0.08], [0.15, 0.2], [0.18, 0.34], [0.175, 0.43], [0.12, 0.5], [0.06, 0.53], [0, 0.54]], 1.12, 0.68, 16), function (x, y, z) { return y < 0.03 ? BK : Math.abs(x) > 0.135 && y < 0.36 ? BK : y > 0.44 ? W1 : W0; });
    g.torso = b.build();
    b = new Geo(); b.ball(0.15, 0, -0.01, -0.01, '#ffffff', 1.12, 0.9, 0.95); b.box(0.3, 0.035, 0.2, 0, 0.09, 0, '#1a1b1f'); g.pelvis = b.build();
    b = new Geo();
    b.ball(0.142, 0, 0.15, 0, '#ffffff', 0.92, 1.0, 1.1, 16);
    b.side([[-0.1, 0.03], [-0.11, 0.16], [0.05, 0.12], [0.13, 0.105], [0.176, 0.092], [0.184, 0.05], [0.155, 0.012], [0.03, -0.005]], 0.225, 0, '#ffffff', function (x, y, z) { return [x * (z > 0.11 ? 0.66 : z > 0.03 ? 0.97 : z < -0.06 ? 0.7 : 1), y, z]; }, 0.03);
    b.side([[0.0, 0.283], [0.12, 0.292], [0.285, 0.318], [0.29, 0.305], [0.14, 0.255], [0.1, 0.225]], 0.2, 0, function (x) { return Math.abs(x) > 0.072 ? BK : W0; }, function (x, y, z) { return [x * (z > 0.2 ? 0.78 : 1), y - x * x * 2.6, z]; }, 0.008);
    g.helmet = b.build();
    b = new Geo();
    b.add(new T.CylinderGeometry(0.143, 0.139, 0.098, 16, 1, false, -1.15, 2.3), '#0c0d10', new T.Matrix4().makeScale(0.95, 1, 1.12).setPosition(0, 0.162, 0));
    b.add(new T.CylinderGeometry(0.147, 0.144, 0.064, 14, 1, false, -0.86, 1.72), '#f0a01c', new T.Matrix4().makeScale(0.95, 1, 1.12).setPosition(0, 0.164, 0));
    b.add(new T.TorusGeometry(0.139, 0.0085, 4, 20), '#e89a1a', mat(0, 0.158, -0.004, PI / 2, 0, 0), function (x, y, z) { return [x * 0.93, 0.158 + (y - 0.158) * 2.2, z * 1.1]; });
    b.add(new T.TorusGeometry(0.141, 0.008, 4, 12, 1.15), '#17181b', new T.Matrix4().makeRotationY(-PI / 2).multiply(new T.Matrix4().makeRotationZ(1.05)), function (x, y, z) { return [x * 3.4, 0.15 + y, z * 1.1]; });
    [-0.022, 0, 0.022].forEach(function (q) { b.box(0.012, 0.035, 0.012, q, 0.055, 0.188, '#0c0d10'); });
    g.helmetN = b.build();
    function limb(l, r0, r1, f) { b = new Geo(); b.cyl(r1, r0, l, 0, l / 2, 0, f, 0, 0, 0, 9); b.ball(r0, 0, 0, 0, f, 1, 1, 1, 9); b.ball(r1, 0, l, 0, f, 1, 1, 1, 9); return b; }
    g.uarm = limb(0.29, 0.066, 0.05, function (x, y) { return y < 0.06 ? BK : W0; }).build();
    b = limb(0.27, 0.052, 0.036, function (x, y) { return y > 0.23 ? BK : W0; }); b.box(0.075, 0.07, 0.1, 0, 0.285, 0, '#17181c'); g.farm = b.build();
    g.thigh = limb(0.42, 0.093, 0.068, function (x, y, z) { return x > 0.055 || x < -0.055 ? W1 : W0; }).build();
    b = limb(0.42, 0.069, 0.056, function (x, y) { return y > 0.1 ? BK : W0; }); b.cyl(0.062, 0.078, 0.27, 0, 0.27, 0.0, '#17181c', 0, 0, 0, 10);
    b.box(0.045, 0.2, 0.012, 0, 0.27, 0.073, '#d9d9d9', 0.05); b.box(0.13, 0.025, 0.02, 0, 0.2, 0.05, '#b9b9b9'); b.box(0.12, 0.025, 0.02, 0, 0.32, 0.045, '#b9b9b9');
    b.box(0.095, 0.09, 0.28, 0, 0.45, 0.06, '#17181c'); b.box(0.1, 0.025, 0.29, 0, 0.5, 0.06, '#8a8a8a'); g.shin = b.build();
    return g;
  }
  function shroudWarp(q, out) { return function (x, y, z) { return [x + q * (out + (z - 0.2) * 0.13 - Math.max(0, 0.75 - y) * 0.22 - Math.max(0, y - 0.92) * 0.5), y, z]; }; }

  /* ---------- number plates ---------- */
  function numberTexture(kits) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512; var x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < 8; i++) {
      var k = kits[i % kits.length], X = i * 128;
      x.fillStyle = k.plateBg || '#f6f6f4'; round(x, X + 6, 10, 116, 108, 18); x.fill();
      x.fillStyle = k.plateFg || '#111'; x.font = 'italic 900 84px "Arial Narrow",Arimo,Roboto,Arial,sans-serif'; x.fillText(k.num, X + 62, 70, 104);
      x.fillStyle = k.backFg || '#fff'; x.strokeStyle = k.backBg || '#111'; x.lineWidth = 9; x.lineJoin = 'round'; x.font = '900 100px "Arial Narrow",Arimo,Roboto,Arial,sans-serif';
      x.strokeText(k.num, X + 64, 200, 104); x.fillText(k.num, X + 64, 200, 104);
    }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function round(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

  /* ---------- fleet ---------- */
  var MULT = { wheel: 2, uarm: 2, farm: 2, thigh: 2, shin: 2 }, geoCache = null;
  var TINT = { plastic: 'plastic', forkP: 'plastic', lower: 'plastic', torso: 'jersey', uarm: 'jersey', farm: 'jersey', pelvis: 'pants', thigh: 'pants', shin: 'pants', helmet: 'helmet' };

  function Fleet(scene, n, kits, ghost) {
    var g = geoCache || (geoCache = parts()), self = this, key;
    this.n = n; this.m = {}; this.group = new T.Group(); scene.add(this.group);
    var mt = ghost ? new T.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.3, depthWrite: false })
      : new T.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0x33363a });
    this.mat = mt; var cloth = ghost ? mt : this.cloth = new T.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: 0x0c0c0e });
    for (key in g) {
      var im = new T.InstancedMesh(g[key], /^(torso|pelvis|uarm|farm|thigh|shin)$/.test(key) ? cloth : mt, n * (MULT[key] || 1)); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.m[key] = im; this.group.add(im);
    }
    if (!ghost) {
      var q = new T.PlaneGeometry(1, 1), cnt = n * 4, off = new Float32Array(cnt * 2);
      this.tex = numberTexture(kits); this.numMat = new T.MeshLambertMaterial({ map: this.tex, alphaTest: 0.4, side: T.DoubleSide });
      for (var i = 0; i < n; i++) for (var j = 0; j < 4; j++) { off[(i * 4 + j) * 2] = i / 8; off[(i * 4 + j) * 2 + 1] = j === 3 ? 0.5 : 0.75; }
      q.setAttribute('aOff', new T.InstancedBufferAttribute(off, 2));
      this.numMat.onBeforeCompile = function (s) { s.vertexShader = 'attribute vec2 aOff;\n' + s.vertexShader.replace('#include <uv_vertex>', 'vUv = uv * vec2(0.125, 0.25) + aOff;'); };
      this.num = new T.InstancedMesh(q, this.numMat, cnt); this.num.frustumCulled = false; this.group.add(this.num);
    }
    this.setKits(kits);
  }
  var white = new T.Color(1, 1, 1);
  Fleet.prototype.setKits = function (kits) {
    var self = this;
    if (this.mat.isMeshBasicMaterial) return;
    for (var key in this.m) {
      var im = this.m[key], mu = MULT[key] || 1;
      for (var i = 0; i < this.n; i++) for (var j = 0; j < mu; j++) im.setColorAt(i * mu + j, TINT[key] ? MX.lin(kits[i % kits.length][TINT[key]]) : white);
      im.instanceColor.needsUpdate = true;
    }
    if (this.tex) { var old = this.tex; this.tex = this.numMat.map = numberTexture(kits); old.dispose(); }
  };
  Fleet.prototype.dispose = function () { this.group.parent && this.group.parent.remove(this.group); this.mat.dispose(); if (this.cloth) this.cloth.dispose(); for (var k in this.m) this.m[k].dispose(); if (this.tex) { this.tex.dispose(); this.numMat.dispose(); this.num.dispose(); } };

  /* ---------- posing ---------- */
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var B = new T.Matrix4(), C = new T.Matrix4(), F = new T.Matrix4(), M = new T.Matrix4(), M2 = new T.Matrix4(), R = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler();
  var axis = V(0, FA[1] - HEAD[1], FA[2] - HEAD[2]).normalize().negate(), one = V(1, 1, 1);
  var hip = V(), neck = V(), dir = V(), sh = V(), hand = V(), el = V(), hj = V(), foot = V(), kn = V(), pole = V(), t1 = V(), t2 = V(), t3 = V(), X = V(), Y = V(), Z = V();
  var headM = mat(0, HEAD[1], HEAD[2]), headI = mat(0, -HEAD[1], -HEAD[2]);

  function ik(a, b, l1, l2, pol, out) {
    t1.copy(b).sub(a); var d = t1.length(); if (d < 1e-4) d = 1e-4; t1.divideScalar(d);
    var dd = Math.min(d, (l1 + l2) * 0.999), x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    t2.copy(pol).addScaledVector(t1, -pol.dot(t1)).normalize();
    out.copy(a).addScaledVector(t1, x * d / dd).addScaledVector(t2, h);
  }
  function limbM(a, b, len, fwd, root, im, idx) {
    Y.copy(b).sub(a); var l = Y.length() || 1e-4; Y.divideScalar(l);
    Z.copy(fwd).addScaledVector(Y, -fwd.dot(Y)); if (Z.lengthSq() < 1e-5) Z.set(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); X.crossVectors(Y, Z);
    Y.multiplyScalar(l / len); M.makeBasis(X, Y, Z); M.setPosition(a); M.premultiply(root); im.setMatrixAt(idx, M);
  }
  var HIDE = new T.Matrix4().makeScale(0, 0, 0);
  Fleet.prototype.hide = function (i) {
    for (var k in this.m) { var mu = MULT[k] || 1; for (var j = 0; j < mu; j++) this.m[k].setMatrixAt(i * mu + j, HIDE); }
    if (this.num) for (j = 0; j < 4; j++) this.num.setMatrixAt(i * 4 + j, HIDE);
  };
  /* p: x y z yaw pitch whip lay lean lift(0 ground..1 air) steer sf sr wheel crouch sit leg brake thr tp[] cr time look */
  Fleet.prototype.pose = function (i, p) {
    var m = this.m, c = p.cr, lift = c ? 1 : p.lift, ph = 0.72 * lift, j, q;
    // bike frame: yaw, pitch, throw it sideways, lay it over, about the middle of the bike once it is flying
    B.makeRotationY(p.yaw); R.makeRotationX(-p.pitch); B.multiply(R);
    if (p.whip) { R.makeRotationY(p.whip); B.multiply(R); }
    R.makeRotationZ(-(p.lay + p.lean)); B.multiply(R);
    B.setPosition(p.x, p.y + (c ? 0.25 : ph), p.z); M.makeTranslation(0, c ? -0.45 : -ph, 0); B.multiply(M);
    var df = p.sf * 0.27, dr = p.sr * 0.27;
    C.makeRotationX(Math.atan2(df - dr, 1.49)); C.setPosition(0, -(df + dr) / 2, 0); C.premultiply(B);
    m.body.setMatrixAt(i, C); m.plastic.setMatrixAt(i, C);
    R.makeRotationAxis(axis, p.steer); F.copy(headM).multiply(R).multiply(headI);
    M.copy(C).multiply(F); m.fork.setMatrixAt(i, M); m.forkP.setMatrixAt(i, M);
    var FM = M2.copy(M);
    M.makeTranslation(0, 0.35 - 0.35, 0); M.premultiply(F).premultiply(B); m.lower.setMatrixAt(i, M);
    M.makeRotationX(p.wheel); M.setPosition(0, FA[1], FA[2]); M.premultiply(F).premultiply(B); m.wheel.setMatrixAt(i * 2, M);
    M.makeRotationX(p.wheel * 1.03); M.setPosition(0, RA[1], RA[2]); M.premultiply(B); m.wheel.setMatrixAt(i * 2 + 1, M);
    var pvY = PIV[1] - dr * 0.85; // swingarm joins the chassis pivot to the rear axle
    M.makeRotationX(-Math.atan2(RA[1] - pvY, -(RA[2] - PIV[2])) * -1); M.setPosition(0, pvY, PIV[2]); M.premultiply(B); m.swing.setMatrixAt(i, M);
    if (this.num) {
      M.makeRotationFromEuler(E.set(0, PI / 2, 0)); M.scale(t3.set(0.25, 0.2, 1)); M.setPosition(0.166, 0.765, -0.36); M.premultiply(C); this.num.setMatrixAt(i * 4, M);
      M.makeRotationFromEuler(E.set(0, -PI / 2, 0)); M.scale(t3.set(0.25, 0.2, 1)); M.setPosition(-0.166, 0.765, -0.36); M.premultiply(C); this.num.setMatrixAt(i * 4 + 1, M);
      M.makeRotationFromEuler(E.set(-0.42, 0, 0)); M.scale(t3.set(0.2, 0.2, 1)); M.setPosition(0, 1.05, 0.572); M.premultiply(FM); this.num.setMatrixAt(i * 4 + 2, M);
    }

    // rider
    var root = C, tp = p.tp, sup = tp[0], noh = tp[1], nac = tp[2], heel = tp[3], sit = p.sit, tilt = Math.sin(p.lay + p.lean) * (0.34 + 0.3 * lift), leanF;
    if (c) { // thrown clear
      root = R; root.makeRotationY(p.yaw); M.makeRotationFromEuler(E.set(c.rrx, 0, c.rz)); root.multiply(M);
      root.setPosition(c.rx, c.ryy, c.rzz); M.makeTranslation(0, -1.15, 0.05); root.multiply(M);
      sup = noh = nac = heel = sit = 0; tilt = 0;
    }
    var cr = p.crouch; // 0 tall .. 1 squashed
    hip.set(-tilt * 0.35, 1.2 - cr * 0.16 + lift * 0.03 - sit * 0.17, -0.25 - p.brake * 0.09 + p.thr * 0.03 + sit * 0.12 - lift * 0.05);
    leanF = 0.86 + p.thr * 0.08 - p.brake * 0.12 + cr * 0.14 - sit * 0.2 - lift * 0.1;
    hip.x += nac * 0.12; hip.y += sup * 0.12 + noh * 0.05 + heel * 0.16; hip.z += -sup * 0.4 - noh * 0.06 - heel * 0.17;
    leanF += sup * 0.5 - noh * 0.62 - heel * 0.12;
    if (c) { hip.set(0, 1.15, -0.05); leanF = 0.25 + Math.sin(p.time * 9) * 0.3; }
    dir.set(-tilt * 0.75 + nac * 0.12, Math.cos(leanF), Math.sin(leanF)).normalize();
    neck.copy(hip).addScaledVector(dir, 0.5);
    // torso
    Y.copy(dir); X.set(1, 0, 0).addScaledVector(Y, -Y.x).normalize(); Z.crossVectors(X, Y);
    var tw = clamp(-p.whip * 0.22, -0.4, 0.4); t1.copy(X); X.multiplyScalar(Math.cos(tw)).addScaledVector(Z, -Math.sin(tw)); Z.multiplyScalar(Math.cos(tw)).addScaledVector(t1, Math.sin(tw));
    M.makeBasis(X, Y, Z); M.setPosition(hip); M.premultiply(root); m.torso.setMatrixAt(i, M);
    if (this.num) { M2.makeRotationFromEuler(E.set(0.13, PI, 0)); M2.scale(t3.set(0.27, 0.26, 1)); M2.setPosition(0, 0.29, -0.13); M2.premultiply(M); this.num.setMatrixAt(i * 4 + 3, M2); }
    var sx = t3.copy(X).multiplyScalar(0.185); var sX = sx.x, sY = sx.y, sZ = sx.z;
    M.makeRotationX(0.35); M.setPosition(hip); M.premultiply(root); m.pelvis.setMatrixAt(i, M);
    // head looks where the bike is travelling, not where it is pointing
    var hy = clamp(-p.whip * 0.8 + (p.look || 0), -1.15, 1.15), hp = c ? 0.3 : clamp(0.16 - (p.flipA || 0) * 0.25, -0.5, 0.6);
    M.makeRotationFromEuler(E.set(hp, hy, tilt * 0.55, 'YXZ')); M.setPosition(neck); M.premultiply(root);
    if (!c) { // keep the eyes level through a whip
      var lvl = 0.85 * lift * (1 - MX.smooth((Math.abs(p.pitch) - 0.7) / 0.8)); if (lvl > 0.01) { Q.setFromRotationMatrix(M); Q2.setFromEuler(E.set(0.14, p.yaw, -tilt * 0.12, 'YXZ')); Q.slerp(Q2, lvl); t1.setFromMatrixPosition(M); M.compose(t1, Q, one); } } m.helmet.setMatrixAt(i, M); m.helmetN.setMatrixAt(i, M);
    for (j = 0; j < 2; j++) {
      q = j ? -1 : 1;
      // arms
      sh.copy(hip).addScaledVector(dir, 0.43); sh.x += sX * q; sh.y += sY * q; sh.z += sZ * q;
      hand.set(q * 0.375, 1.19, 0.285); M.copy(F); hand.applyMatrix4(M);
      if (noh > 0) { hand.lerp(t3.set(q * 0.86, 1.72, -0.12), noh); }
      if (c) hand.set(q * (0.5 + 0.15 * Math.sin(p.time * 11 + j)), 1.55 + 0.35 * Math.sin(p.time * 13 + j * 2), 0.25 + 0.2 * Math.cos(p.time * 8 + j));
      pole.set(q * 1.1, 0.35, -0.55 + sup * 0.4); ik(sh, hand, 0.3, 0.3, pole, el);
      limbM(sh, el, 0.29, pole, root, m.uarm, i * 2 + j); t2.set(0, 0, 1); limbM(el, hand, 0.29, t2, root, m.farm, i * 2 + j);
      // legs
      hj.copy(hip); hj.x += q * 0.1; hj.y -= 0.03;
      foot.set(q * 0.245, 0.5, -0.1);
      var out = p.leg * q > 0 ? Math.abs(p.leg) : 0;
      if (out) foot.lerp(t3.set(q * 0.62, 0.36 + dr, 0.42), out);
      if (sup) foot.lerp(t3.set(q * 0.13, 1.28, -1.42), sup);
      if (heel) foot.lerp(t3.set(q * 0.07, 1.6, 0.55), heel);
      if (nac && j === 1) foot.lerp(t3.set(0.5, 1.02, -0.72), nac);
      if (c) foot.set(q * (0.25 + 0.15 * Math.sin(p.time * 7 + j)), 0.42 + 0.2 * Math.sin(p.time * 10 + j * 3), 0.15 * Math.cos(p.time * 9 + j * 2));
      pole.set(q * (0.34 + heel * 1.1 + out * 0.3), 0.25, 1 - heel * 0.4); if (nac && j === 1) pole.set(0.1, 0.8, 0.5);
      ik(hj, foot, 0.42, 0.42, pole, kn);
      t2.set(q * 0.1, 0.2, 1); if (sup) t2.y += sup * 2; limbM(hj, kn, 0.42, pole, root, m.thigh, i * 2 + j); limbM(kn, foot, 0.42, sup > 0.5 ? t2.set(0, -1, -0.2) : t2, root, m.shin, i * 2 + j);
    }
  };
  Fleet.prototype.flush = function () { for (var k in this.m) this.m[k].instanceMatrix.needsUpdate = true; if (this.num) this.num.instanceMatrix.needsUpdate = true; };
  MX.Fleet = Fleet;
  MX.newPose = function () { return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, whip: 0, lay: 0, lean: 0, lift: 0, steer: 0, sf: 0.26, sr: 0.26, wheel: 0, crouch: 0.2, sit: 0, leg: 0, brake: 0, thr: 0, tp: [0, 0, 0, 0], cr: null, time: 0, look: 0, flipA: 0 }; };
})();
