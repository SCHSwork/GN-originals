/* Dirt Whip MX - track building. Pure maths, no rendering, so it can be tested outside a browser. */
(function (root) {
  'use strict';
  var MX = root.MX = root.MX || {};
  var G = MX.G = 11.5;
  var DS = 0.5;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  MX.clamp = clamp; MX.smooth = smooth; MX.lerp = lerp;
  MX.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------- obstacles ----------
     Jumps are described by the speed (v) a rider should carry off the lip. The gap is
     worked out from that speed, so the landing ramp is always where a good jump ends. */
  var CURVE = 1.55;
  function ramp(u, L, H) { return H * Math.pow(clamp(u / L, 0, 1), CURVE); }

  // landing ramps: rounded at the top and bottom, straight in the middle
  function slopeDown(t) {
    t = clamp(t, 0, 1); var e = 0.16, k = 1 / (1 - e);
    return t < e ? k * t * t / (2 * e) : t > 1 - e ? 1 - k * (1 - t) * (1 - t) / (2 * e) : k * (t - e / 2);
  }
  function gapFor(H, up, v, H2, down, pre, where) {
    var a = Math.atan(CURVE * H / up), vy = v * Math.sin(a) + (pre || 0), vh = v * Math.cos(a);
    where = where === undefined ? 0.33 : where;
    var hl = H2 * (1 - slopeDown(where));
    var t = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * (H - hl)))) / G;
    return Math.max(4, vh * t - down * where);
  }

  function makeObstacle(type, p) {
    var o = { type: type, v: p.v || 0, pre: 0, jump: true }, H = p.H, up = p.up, down = p.down;
    if (type === 'table' || type === 'finish') {
      var top = gapFor(H, up, p.v, H, down, 0, p.w);
      o.lip = up; o.land = up + top; o.len = up + top + down;
      o.h = function (u) {
        if (u <= 0 || u >= o.len) return 0;
        if (u < up) return ramp(u, up, H);
        if (u < up + top) return H;
        return H * (1 - slopeDown((u - up - top) / down));
      };
    } else if (type === 'double' || type === 'triple') {
      var H2 = p.H2 || H * 0.92;
      o.pre = type === 'triple' ? 1 : 0;
      var gap = gapFor(H, up, p.v, H2, down, p.pre || 0, p.w);
      o.lip = up; o.land = up + gap; o.len = up + gap + down;
      var rise = Math.min(gap * 0.42, H2 * 1.9), fall = Math.min(gap * 0.3, H * 1.1);
      var floor = gap < 14 ? H * 0.35 : 0, mid = type === 'triple' ? H * 0.62 : 0;
      o.h = function (u) {
        if (u <= 0 || u >= o.len) return 0;
        if (u < up) return ramp(u, up, H);
        var g = u - up;
        if (g < gap) {
          var y = floor;
          y = Math.max(y, floor + (H - floor) * (1 - smooth(g / fall)));
          y = Math.max(y, floor + (H2 - floor) * smooth((g - gap + rise) / rise));
          if (mid) y = Math.max(y, mid * smooth(1 - Math.abs(g - gap * 0.47) / (mid * 2.1)));
          return y;
        }
        return H2 * (1 - slopeDown((g - gap) / down));
      };
    } else if (type === 'whoops' || type === 'rollers') {
      var n = p.n, w = p.wave;
      o.jump = false; o.len = n * w; o.lip = 0; o.land = 0;
      o.h = function (u) {
        if (u <= 0 || u >= o.len) return 0;
        var c = 0.5 - 0.5 * Math.cos(u / w * Math.PI * 2);
        return H * (type === 'whoops' ? Math.pow(c, 0.85) : c);
      };
    }
    return o;
  }

  /* ---------- the five tracks ---------- */
  MX.TRACKS = [
    {
      id: 'meadow', name: 'Meadow Park', tag: 'Sunny outdoor. Tabletops and big berms.', diff: 1,
      theme: 'meadow', W: 6.2, grip: 1.0, amp: 2.6, freq: 0.017, seed: 11,
      gate: [0, 14], free: [8, 10], tt: [48, 50.5, 55], fs: [6000, 14000, 24000],
      segs: [
        { L: 150, o: [['table', 66, { H: 2.6, up: 9, v: 23.9, down: 18 }]] },
        { R: 16, A: 180 },
        { L: 128, o: [['double', 24, { H: 2.5, up: 8.5, v: 21.2, down: 17 }], ['rollers', 86, { H: 1.1, n: 3, wave: 11 }]] },
        { R: 16, A: -180 },
        { L: 138, o: [['table', 32, { H: 3.4, up: 11, v: 21.5, down: 20 }]] },
        { R: 18, A: 90 },
        { L: 42 },
        { R: 18, A: 90 },
        { L: 190, o: [['whoops', 22, { H: 0.7, n: 7, wave: 6.5 }], ['finish', 84, { H: 4.6, up: 13, v: 18.5, down: 24 }]] },
        { R: 18, A: 90 },
        { L: 60, o: [] },
        { R: 18, A: 90 }
      ]
    },
    {
      id: 'dunes', name: 'Dune Basin', tag: 'Wide open desert. Fast, sandy, huge triples.', diff: 2,
      theme: 'desert', W: 7, grip: 0.9, amp: 5.2, freq: 0.0125, seed: 23,
      gate: [0, 14], free: [8, 10], tt: [60, 63, 68], fs: [6000, 14000, 24000],
      segs: [
        { L: 210, o: [['rollers', 62, { H: 1.4, n: 3, wave: 14 }], ['table', 122, { H: 3.2, up: 11, v: 19.2, down: 21 }]] },
        { R: 24, A: 135 },
        { L: 120, o: [['whoops', 26, { H: 0.8, n: 9, wave: 7 }]] },
        { R: 22, A: -90 },
        { L: 128, o: [['triple', 40, { H: 3.8, up: 12, v: 22, down: 23, pre: 3 }]] },
        { R: 24, A: 90 },
        { L: 96, o: [['double', 30, { H: 2.8, up: 9.5, v: 21.6, down: 19 }]] },
        { R: 26, A: 90 },
        { L: 250, o: [['table', 40, { H: 3.4, up: 11, v: 22.1, down: 21 }], ['finish', 140, { H: 5.2, up: 14.5, v: 22.3, down: 26 }]] },
        { R: 28, A: 90 },
        { L: 80, o: [] },
        { R: 26, A: 45 }
      ]
    },
    {
      id: 'arena', name: 'Floodlight Arena', tag: 'Stadium at night. Tight rhythm lanes.', diff: 3,
      theme: 'arena', W: 5.6, grip: 1.1, amp: 0.0, freq: 0.02, seed: 37,
      gate: [0, 8], free: [6, 8], tt: [38.5, 41, 45], fs: [8000, 18000, 30000],
      segs: [
        { L: 134, o: [['table', 52, { H: 2.6, up: 8.5, v: 24.6, down: 17 }]] },
        { R: 14, A: 180 },
        { L: 106, o: [['double', 10, { H: 2.2, up: 7.5, v: 20.9, down: 14 }], ['whoops', 53, { H: 0.75, n: 7, wave: 5.6 }]] },
        { R: 14, A: -180 },
        { L: 106, o: [['triple', 24, { H: 3.3, up: 10, v: 21.9, down: 19, pre: 2.6 }]] },
        { R: 14, A: 180 },
        { L: 134, o: [['double', 12, { H: 2.3, up: 7.5, v: 21.3, down: 14 }], ['finish', 60, { H: 4.4, up: 12, v: 21.9, down: 22 }]] },
        { R: 14, A: 90 },
        { L: 58, o: [['rollers', 14, { H: 0.9, n: 3, wave: 9 }]] },
        { R: 14, A: 90 }
      ]
    },
    {
      id: 'woods', name: 'Blackwater Woods', tag: 'Rain, mud and roots. Slippery and hilly.', diff: 3,
      theme: 'forest', W: 5.8, grip: 0.82, amp: 6.0, freq: 0.0165, seed: 51,
      gate: [0, 12], free: [8, 10], tt: [52.5, 55, 60], fs: [6000, 14000, 24000],
      segs: [
        { L: 128, o: [['table', 60, { H: 2.6, up: 9, v: 22.2, down: 18 }]] },
        { R: 17, A: 120 },
        { L: 84, o: [['double', 24, { H: 2.4, up: 8.5, v: 21.1, down: 17 }]] },
        { R: 16, A: -150 },
        { L: 116, o: [['rollers', 24, { H: 1.3, n: 5, wave: 10 }]] },
        { R: 17, A: 120 },
        { L: 100, o: [['table', 30, { H: 3.2, up: 10, v: 21.3, down: 20 }]] },
        { R: 20, A: 90 },
        { L: 210, o: [['double', 30, { H: 2.6, up: 9, v: 21.2, down: 18 }], ['finish', 134, { H: 4.4, up: 13, v: 22.4, down: 24 }]] },
        { R: 18, A: 90 },
        { L: 70, o: [] },
        { R: 18, A: 90 }
      ],
      puddles: 9
    },
    {
      id: 'quarry', name: 'Sundown Quarry', tag: 'Massive jumps at sunset. Built for whips.', diff: 2,
      theme: 'quarry', W: 7, grip: 1.02, amp: 2.2, freq: 0.014, seed: 77,
      gate: [0, 14], free: [6, 8], tt: [51.5, 54.5, 60], fs: [10000, 24000, 38000],
      segs: [
        { L: 215, o: [['table', 74, { H: 4.6, up: 13, v: 24.6, down: 25 }]] },
        { R: 20, A: 180 },
        { L: 170, o: [['triple', 42, { H: 4.6, up: 13, v: 22.6, down: 26, pre: 3 }]] },
        { R: 20, A: -180 },
        { L: 180, o: [['table', 46, { H: 5.2, up: 14, v: 23, down: 27 }]] },
        { R: 22, A: 180 },
        { L: 250, o: [['double', 34, { H: 3.8, up: 12, v: 22.7, down: 23 }], ['finish', 126, { H: 6.0, up: 16, v: 22.5, down: 30 }]] },
        { R: 22, A: 90 },
        { L: 90, o: [] },
        { R: 22, A: 90 }
      ]
    }
  ];

  /* ---------- build ---------- */
  function Track(def) {
    this.def = def; this.id = def.id; this.W = def.W; this.grip = def.grip;
    var segs = def.segs.map(function (s) { return { L: s.L, R: s.R, A: s.A, o: s.o || [] }; });
    var self = this, i, j, n, raw;

    // Lengths of the two "free" straights are solved so the lap closes on itself.
    function integrate() {
      var total = 0; segs.forEach(function (s) { s.len = s.R ? s.R * Math.abs(s.A) * Math.PI / 180 : s.L; s.s0 = total; total += s.len; });
      var N = Math.round(total / DS), ds = total / N, k = new Float64Array(N);
      segs.forEach(function (s) { // share of each sample covered by a corner, so angles come out exact
        if (!s.R) return;
        var e0 = s.s0 / ds, e1 = (s.s0 + s.len) / ds;
        for (var q = Math.floor(e0); q < e1 && q < N; q++) k[q] += Math.max(0, Math.min(e1, q + 1) - Math.max(e0, q)) * Math.sign(s.A) / s.R;
      });
      // soften corner entries and exits
      var ks = new Float64Array(N), w = 7, sum = 0, a;
      for (var pass = 0; pass < 2; pass++) {
        sum = 0; for (a = -w; a <= w; a++) sum += k[(a + N) % N];
        for (a = 0; a < N; a++) { ks[a] = sum / (2 * w + 1); sum += k[(a + w + 1) % N] - k[(a - w + N) % N]; }
        k.set(ks);
      }
      var x = 0, z = 0, th = 0, px = new Float64Array(N + 1), pz = new Float64Array(N + 1), t = new Float64Array(N + 1);
      for (a = 0; a < N; a++) { px[a] = x; pz[a] = z; t[a] = th; var m = th + k[a] * ds / 2; x += Math.sin(m) * ds; z += Math.cos(m) * ds; th += k[a] * ds; }
      px[N] = x; pz[N] = z; t[N] = th;
      return { N: N, ds: ds, k: k, px: px, pz: pz, th: t, total: total, ex: x, ez: z };
    }
    function headingOf(ix) { var h = 0; for (var q = 0; q < ix; q++) if (segs[q].R) h += segs[q].A * Math.PI / 180; return h; }
    var f = def.free, h1 = headingOf(f[0]), h2 = headingOf(f[1]);
    for (i = 0; i < 12; i++) {
      raw = integrate();
      if (Math.abs(raw.ex) + Math.abs(raw.ez) < 0.01) break;
      var a1 = Math.sin(h1), b1 = Math.sin(h2), a2 = Math.cos(h1), b2 = Math.cos(h2), det = a1 * b2 - b1 * a2;
      segs[f[0]].L += (-raw.ex * b2 + raw.ez * b1) / det;
      segs[f[1]].L += (-raw.ez * a1 + raw.ex * a2) / det;
    }
    this.closeError = Math.hypot(raw.ex, raw.ez);
    this.segLens = segs.map(function (s) { return s.len; });
    n = this.N = raw.N; this.ds = raw.ds; this.L = raw.total;

    // obstacles in raw distance
    var obs = [], finish = 0;
    segs.forEach(function (s) {
      s.o.forEach(function (q) {
        var o = makeObstacle(q[0], q[2]); o.raw = s.s0 + q[1]; obs.push(o);
        if (o.type === 'finish') finish = o.raw + o.lip;
        o.room = s.len - q[1] - o.len;
      });
    });
    var shift = Math.round(finish / this.ds); // sample index that becomes s = 0
    var L = this.L;
    obs.forEach(function (o) { o.s = ((o.raw - shift * self.ds) % L + L) % L; });
    obs.sort(function (a, b) { return a.s - b.s; });
    this.obs = obs;
    this.gate = ((segs[def.gate[0]].s0 + def.gate[1] - shift * this.ds) % L + L) % L;

    // closing error is spread around the lap, then everything is centred on the origin
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    this.px = new Float32Array(n + 2); this.pz = new Float32Array(n + 2); this.th = new Float32Array(n + 2);
    this.k = new Float32Array(n + 2); this.ob = new Float32Array(n + 2); this.berm = new Float32Array(n + 2); this.lip = new Uint8Array(n + 2);
    for (i = 0; i < n; i++) {
      j = (i + shift) % n;
      var ff = j / n;
      this.px[i] = raw.px[j] - raw.ex * ff; this.pz[i] = raw.pz[j] - raw.ez * ff;
      this.th[i] = raw.th[j]; this.k[i] = raw.k[j];
      x0 = Math.min(x0, this.px[i]); x1 = Math.max(x1, this.px[i]); z0 = Math.min(z0, this.pz[i]); z1 = Math.max(z1, this.pz[i]);
    }
    var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    for (i = 0; i < n; i++) { this.px[i] -= cx; this.pz[i] -= cz; }
    this.bx = (x1 - x0) / 2; this.bz = (z1 - z0) / 2;
    for (i = 1; i < n; i++) { while (this.th[i] - this.th[i - 1] > Math.PI) this.th[i] -= Math.PI * 2; while (this.th[i] - this.th[i - 1] < -Math.PI) this.th[i] += Math.PI * 2; }

    for (i = 0; i < n; i++) {
      var s = i * this.ds, hh = 0;
      for (j = 0; j < obs.length; j++) { var u = s - obs[j].s; if (u < 0) u += L; if (u < obs[j].len) hh = Math.max(hh, obs[j].h(u)); }
      this.ob[i] = hh;
      this.lip[i] = 0;
    }
    for (j = 0; j < obs.length; j++) if (obs[j].jump) for (i = -8; i <= 8; i++) this.lip[((Math.round((obs[j].s + obs[j].lip) / this.ds) + i) % n + n) % n] = 1;
    var win = 12;
    for (i = 0; i < n; i++) {
      var acc = 0; for (j = -win; j <= win; j++) acc += this.k[(i + j + n) % n];
      acc /= (2 * win + 1);
      this.berm[i] = clamp(acc / 0.042, -1, 1);
    }
    // wrap samples so linear interpolation never needs a modulo
    var turn = this.th[n - 1] + this.k[n - 1] * this.ds;
    for (j = 0; j < 2; j++) {
      this.px[n + j] = this.px[j]; this.pz[n + j] = this.pz[j]; this.k[n + j] = this.k[j]; this.ob[n + j] = this.ob[j]; this.berm[n + j] = this.berm[j];
      this.th[n + j] = turn + (this.th[j] - this.th[0]);
    }
    this.lapTurn = turn - this.th[0];

    // mud puddles: [s0, s1, d0, d1]
    this.puddles = [];
    if (def.puddles) {
      var r = MX.rng(def.seed), tries = 0;
      while (this.puddles.length < def.puddles && tries++ < 400) {
        var ps = r() * L, len = 5 + r() * 5, pd = (r() - 0.5) * 7, wd = 1.3 + r() * 0.9, ok = true;
        for (var q = -8; q < len + 8; q += 1) if (this.ob[Math.floor(((ps + q + L) % L) / this.ds)] > 0.02) ok = false;
        for (q = 0; q < this.puddles.length; q++) if (Math.abs(this.puddles[q][0] - ps) < 25) ok = false;
        if (Math.abs(ps - this.gate) < 30) ok = false;
        if (ok) this.puddles.push([ps, ps + len, pd - wd, pd + wd]);
      }
    }
  }

  Track.prototype.terrain = function (x, z) {
    var d = this.def, a = d.amp, f = d.freq, p = d.seed;
    if (!a) return 0;
    return a * (0.62 * Math.sin(x * f + p) * Math.cos(z * f * 1.13 + p * 2) + 0.38 * Math.sin(x * f * 1.7 - z * f * 1.3 + p * 3));
  };
  Track.prototype.wrap = function (s) { s %= this.L; return s < 0 ? s + this.L : s; };
  function samp(arr, t, s) { var f = s / t.ds, i = f | 0; if (i >= t.N) i = t.N - 1; f -= i; return arr[i] + (arr[i + 1] - arr[i]) * f; }
  Track.prototype.kAt = function (s) { return samp(this.k, this, this.wrap(s)); };
  Track.prototype.thAt = function (s) { return samp(this.th, this, this.wrap(s)); };
  Track.prototype.obAt = function (s) { return samp(this.ob, this, this.wrap(s)); };
  Track.prototype.bermAt = function (s) { return samp(this.berm, this, this.wrap(s)); };
  Track.prototype.pos = function (s, d, out) {
    s = this.wrap(s);
    var th = samp(this.th, this, s);
    out.x = samp(this.px, this, s) + Math.cos(th) * d;
    out.z = samp(this.pz, this, s) - Math.sin(th) * d;
    out.th = th;
    return out;
  };
  /* Height that belongs to the track itself (jumps, berms, edges) on top of the land. */
  Track.prototype.shape = function (s, d) {
    var W = this.W, ad = Math.abs(d), h = samp(this.ob, this, s), b = samp(this.berm, this, s);
    var fade = ad < W + 0.9 ? 1 : 1 - smooth((ad - W - 0.9) / 3.6);
    h *= fade;
    var out = b > 0 ? -d : d, B = Math.abs(b);
    var e = 0.45 * smooth((ad - W + 0.6) / 1.8) * (ad > W + 2 ? 1 - smooth((ad - W - 2) / 3) : 1);
    if (B > 0.02 && out > 0.5) {
      var t = clamp((out - 0.5) / (W + 1.4), 0, 1);
      var bh = 2.7 * B * Math.pow(t, 1.9);
      if (out > W + 1.9) bh *= 1 - smooth((out - W - 1.9) / 3.4);
      e = Math.max(e, bh);
    }
    return h + e;
  };
  var tmp = { x: 0, z: 0, th: 0 };
  Track.prototype.h = function (s, d) {
    s = this.wrap(s);
    this.pos(s, d, tmp);
    return this.terrain(tmp.x, tmp.z) + this.shape(s, d);
  };
  Track.prototype.atLip = function (s) { return this.lip[(this.wrap(s) / this.ds) | 0] === 1; };
  Track.prototype.inPuddle = function (s, d) {
    for (var i = 0; i < this.puddles.length; i++) { var p = this.puddles[i]; if (s > p[0] && s < p[1] && d > p[2] && d < p[3]) return true; }
    return false;
  };
  /* Distance to the closest bit of centre line (used to place scenery and shape the land). */
  Track.prototype.dist = function (x, z) {
    var best = 1e12, st = 6, n = this.N, i, bi = 0;
    for (i = 0; i < n; i += st) { var a = this.px[i] - x, b = this.pz[i] - z, q = a * a + b * b; if (q < best) { best = q; bi = i; } }
    this.near = bi * this.ds;
    return Math.sqrt(best);
  };
  Track.prototype.nextJump = function (s) {
    s = this.wrap(s); var best = null, bd = 1e9;
    for (var i = 0; i < this.obs.length; i++) {
      var o = this.obs[i]; if (!o.jump) continue;
      var d = o.s + o.lip - s; if (d < -0.5) d += this.L;
      if (d < bd) { bd = d; best = o; }
    }
    this.nextDist = bd; return best;
  };
  MX.Track = Track;
})(typeof window !== 'undefined' ? window : globalThis);
