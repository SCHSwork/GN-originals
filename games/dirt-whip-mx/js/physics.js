/* Dirt Whip MX - bike physics, tricks, scoring and the computer riders. No rendering in here. */
(function (root) {
  'use strict';
  var MX = root.MX = root.MX || {}, G = MX.G, clamp = MX.clamp, PI = Math.PI;
  var STEP = MX.STEP = 1 / 120;
  var GEARS = [8, 13, 18, 23.5, 30];
  var PULL = [12.5, 11.2, 9.4, 7.8, 6.4];
  var MAXWHIP = 1.86;

  MX.TRICKS = [
    { name: 'SUPERMAN', pts: 420 },
    { name: 'NO-HANDER', pts: 300 },
    { name: 'NAC-NAC', pts: 320 },
    { name: 'HEEL CLICKER', pts: 380 }
  ];

  function Input() { this.thr = 0; this.brk = 0; this.steer = 0; this.pre = false; this.scrub = false; this.flip = 0; this.t = [false, false, false, false]; }
  MX.Input = Input;

  function Rider(track, id) {
    this.track = track; this.id = id; this.inp = new Input(); this.events = [];
    this.power = 1; this.assist = 1;
    this.reset(track.gate, 0, 0);
  }
  var P = Rider.prototype;

  P.reset = function (s, d, v) {
    this.s = s; this.d = d; this.psi = 0; this.v = v; this.y = this.track.h(s, d); this.vy = 0;
    this.lap = 0; this.air = false; this.airT = 0; this.big = false; this.maxH = 0; this.launchS = s;
    this.st = 0; this.slide = 0; this.gear = 0; this.rpm = 0.2; this.shift = 0; this.clutch = 0; this.offT = 1;
    this.pitch = this.slopeP(s, d); this.pitchV = 0; this.flip = 0; this.flipV = 0; this.flips = 0;
    this.w = 0; this.wv = 0; this.lean = 0; this.scrubbed = 0; this.scrubDir = 1;
    this.tp = [0, 0, 0, 0]; this.tHold = [0, 0, 0, 0]; this.tPts = [0, 0, 0, 0];
    this.pl = 0; this.plHeld = 0; this.plRel = 9; this.plWas = 0;
    this.sf = 0.25; this.sfv = 0; this.sr = 0.25; this.srv = 0; // suspension travel 0..1
    this.crash = 0; this.safe = 0; this.wheel = 0; this.flow = 0; this.brakeV = 0; this.thrV = 0;
    this.combo = null; this.score = 0; this.style = 0; this.tLand = 9; this.landQ = 1; this.wobble = 0; this.wobT = 0;
    this.off = false; this.wet = false; this.slopeN = 0; this.crashes = 0; this.crashData = null; this.bestAir = 0; this.lastTrick = {};
    this.chain = 0; this.chainT = 0;
  };
  P.dist = function () { return this.lap * this.track.L + this.s; };
  P.ev = function (type, a, b) { this.events.push({ type: type, a: a, b: b }); };

  P.slopeP = function (s, d) {
    var t = this.track, e = 0.72, c = Math.cos(this.psi || 0), n = Math.sin(this.psi || 0);
    return Math.atan2(t.h(s + e * c, d + e * n) - t.h(s - e * c, d - e * n), 2 * e);
  };

  /* Follow the current flight path until it meets the ground. */
  P.predict = function (out) {
    var t = this.track, s = this.s, d = this.d, psi = this.psi, y = this.y, vy = this.vy, v = this.v, dt = 0.04, time = 0, th = t.thAt(s) + psi;
    for (var i = 0; i < 130; i++) {
      var c = Math.cos(psi), k = t.kAt(s), den = Math.max(0.35, 1 - d * k), ds = v * c / den * dt;
      s += ds; d += v * Math.sin(psi) * dt; psi -= k * ds; d = clamp(d, -t.W - 1.6, t.W + 1.6);
      vy -= G * dt; y += vy * dt; time += dt;
      if (y <= t.h(s, d) && (vy < 0 || time > 0.3)) break;
    }
    out.t = time; out.s = s; out.d = d; out.vy = vy;
    out.slope = Math.atan2(t.h(s + 0.5, d) - t.h(s - 0.5, d), 1);
    out.impact = v * Math.sin(out.slope) - vy * Math.cos(out.slope);
    return out;
  };
  var pr = { t: 0, s: 0, d: 0, vy: 0, slope: 0, impact: 0 };

  P.advance = function (vh, dt) {
    var t = this.track, k = t.kAt(this.s), den = Math.max(0.35, 1 - this.d * k), ds = vh * Math.cos(this.psi) / den * dt;
    this.s += ds; this.d += vh * Math.sin(this.psi) * dt; this.psi -= k * ds;
    if (this.s >= t.L) { this.s -= t.L; this.lap++; this.ev('line'); }
    else if (this.s < 0) { this.s += t.L; this.lap--; }
    // the edge of the course: a soft bank that rubs speed off and turns you back in
    var lim = t.W + 1.6;
    if (this.d > lim) { this.d = lim; if (this.psi > 0) { this.edge = Math.sin(this.psi); this.psi *= 0.9; } }
    else if (this.d < -lim) { this.d = -lim; if (this.psi < 0) { this.edge = -Math.sin(this.psi); this.psi *= 0.9; } }
    else this.edge = 0;
  };

  P.step = function (dt) {
    var inp = this.inp, t = this.track, i;
    if (this.safe > 0) this.safe -= dt;
    if (this.chainT > 0 && !this.air) { this.chainT -= dt; if (this.chainT <= 0) this.chain = 0; }
    if (this.crash > 0) { this.stepCrash(dt); return; }
    this.st += (inp.steer - this.st) * Math.min(1, dt * (inp.steer === 0 ? 11 : 8));
    this.thrV += (inp.thr - this.thrV) * Math.min(1, dt * 14);
    this.brakeV += (inp.brk - this.brakeV) * Math.min(1, dt * 14);
    this.flow = Math.max(0, this.flow - dt * 0.035);

    // preload: squash the suspension, let go at the lip
    if (inp.pre && !this.air) { this.pl = Math.min(1, this.pl + dt / 0.32); this.plHeld += dt; this.plRel = 9; }
    else if (this.pl > 0 && !this.air) {
      if (this.plRel > 8) { this.plRel = 0; this.plWas = this.pl; }
      this.plRel += dt; if (this.plRel > 0.34) { this.pl = 0; this.plHeld = 0; }
    }
    if (this.air) this.stepAir(dt); else this.stepGround(dt);

    // tricks blend in and out
    for (i = 0; i < 4; i++) {
      var on = this.air && this.big && inp.t[i] && this.airT > 0.1 && !this.landing;
      if (on) for (var j = 0; j < 4; j++) if (j !== i && this.tp[j] > 0.35) on = false;
      this.tp[i] = clamp(this.tp[i] + (on ? dt / 0.24 : -dt / 0.2), 0, 1);
      if (this.air && this.tp[i] > 0.85) this.tHold[i] += dt;
    }
    this.springs(dt);
    this.wheel += this.v * dt / 0.34;
    if (this.wobble > 0) { this.wobble = Math.max(0, this.wobble - dt * 1.3); this.wobT += dt * 26; }
  };

  P.springs = function (dt) {
    var rest = this.air ? 0.0 : 0.26 + (this.pl > 0 && this.plRel > 8 ? this.pl * 0.5 : 0);
    var f = rest + (this.air ? 0 : this.brakeV * 0.2 - this.thrV * 0.12), r = rest + (this.air ? 0 : this.thrV * 0.12 - this.brakeV * 0.12);
    this.sfv += ((f - this.sf) * 210 - this.sfv * 17) * dt; this.sf += this.sfv * dt;
    this.srv += ((r - this.sr) * 190 - this.srv * 15) * dt; this.sr += this.srv * dt;
    if (this.sf > 1) { this.sf = 1; this.sfv *= -0.2; } if (this.sf < 0) { this.sf = 0; if (this.sfv < 0) this.sfv = 0; }
    if (this.sr > 1) { this.sr = 1; this.srv *= -0.2; } if (this.sr < 0) { this.sr = 0; if (this.srv < 0) this.srv = 0; }
  };

  P.engine = function (dt, thr) {
    var v = Math.max(0, this.v), top = GEARS[this.gear], want = v / top;
    if (this.shift > 0) this.shift -= dt;
    else if (want > 0.97 && this.gear < 4) { this.gear++; this.shift = 0.1; this.ev('shift'); }
    else if (this.gear > 0 && v < GEARS[this.gear - 1] * 0.72) this.gear--;
    // clutch: feeding the throttle back in after rolling off gives a hit of drive
    if (thr < 0.1) this.offT += dt;
    else { if (this.offT > 0.35) this.clutch = 1; this.offT = 0; }
    this.clutch = Math.max(0, this.clutch - dt / 0.55);
    var slip = this.air ? 0 : this.clutch * 0.28 * thr + (v < 6 ? (1 - v / 6) * 0.5 * thr : 0);
    var goal = this.air ? 0.45 + thr * 0.6 : clamp(want + slip, 0.16, 1.05);
    this.rpm += (goal - this.rpm) * Math.min(1, dt * (this.air ? 7 : 16));
    if (this.shift > 0) return 0.25;
    var x = clamp(want, 0.25, 1);
    return (0.72 + 0.32 * Math.sin(x * PI * 0.86)) * (1 + this.clutch * 0.3);
  };

  P.stepGround = function (dt) {
    var inp = this.inp, t = this.track, v = this.v, thr = this.thrV, brk = this.brakeV;
    var e = 0.25, c = Math.cos(this.psi), n = Math.sin(this.psi);
    var hF = t.h(this.s + e * c, this.d + e * n), hB = t.h(this.s - e * c, this.d - e * n);
    var m = (hF - hB) / (2 * e), inv = 1 / Math.sqrt(1 + m * m);
    var hL = t.h(this.s, this.d + 0.5), hR = t.h(this.s, this.d - 0.5), side = hL - hR;
    this.slopeN = side;
    this.wet = t.inPuddle(this.s, this.d);
    var grip = t.grip * (this.wet ? 0.72 : 1);
    var turnDir = this.st > 0 ? 1 : -1, bank = clamp(-side * turnDir, 0, 0.75);
    this.railing = bank > 0.18 && Math.abs(this.st) > 0.4;
    var latMax = 14.5 * grip + bank * 22, slideOn = brk > 0.3 && Math.abs(this.st) > 0.3 && v > 6;
    this.slide += ((slideOn ? this.st * 0.5 : this.st * thr * 0.16 * (v < 20 ? 1 : 0.5)) - this.slide) * Math.min(1, dt * 6);
    var rate = Math.min(2.5, latMax * (slideOn ? 1.22 : 1) / Math.max(v, 4)) * clamp(v / 3, 0, 1);
    var yaw = this.st * rate, k = t.kAt(this.s);
    // light steering help: the bike wants to follow the track, but you still ride it
    var help = this.assist * (Math.abs(inp.steer) < 0.1 ? 1 : 0.3);
    yaw += help * (clamp(k * v, -0.5, 0.5) * 0.45 - this.psi * 1.5);
    this.psi = clamp(this.psi + yaw * dt, -1.25, 1.25);
    this.yawRate = yaw;

    var torque = this.engine(dt, thr), flow = 1 + this.flow * 0.07;
    var acc = thr * PULL[this.gear] * torque * this.power * flow * (0.45 + 0.55 * Math.min(1.1, grip));
    var drag = 0.0070 / (flow * flow) * v * v + 0.5 + (1 - thr) * 1.3;
    if (this.wet) drag += v * 0.42;
    if (t.def.theme === 'desert') drag += 0.4;
    var ad = Math.abs(this.d); this.off = ad > t.W + 0.7;
    if (this.off && !this.railing) drag += Math.max(0, v - 11) * 0.9;
    if (this.edge > 0) drag += this.edge * v * 2.5;
    acc -= brk * 16 * Math.min(1, grip) + (v > 0.2 ? drag : 0) + Math.abs(this.st) * v * 0.055;
    v += (acc - G * 0.8 * m * inv) * dt;
    if (inp.pre) v -= v * 0.02 * dt;
    if (v < 0) v = 0;
    this.v = v;
    var vh = v * inv, y0 = this.y;
    this.advance(vh, dt);
    var g = t.h(this.s, this.d), yb = y0 + this.vy * dt - 0.5 * G * dt * dt;
    if (yb > g + 0.0015 && v > 2) {
      // over whoops and rollers the rider soaks the bump up, unless they preload to pop off it
      if (!t.atLip(this.s) && !inp.pre && this.plRel > 0.3) this.vy *= this.vy > 0 ? 0.3 : 1;
      this.air = true; this.airT = 0; this.y = yb; this.v = vh; this.launch(); return;
    }
    var nvy = (g - y0) / dt, hit = nvy - this.vy;
    if (hit > 0.35) { this.sfv += hit * 0.42; this.srv += hit * 0.36; } // G-out in ramp faces and whoops
    this.y = g; this.vy = nvy;
    this.airT = 0;
    // attitude
    var tp = this.slopeP(this.s, this.d);
    var wheelie = thr * (this.gear === 0 ? 0.3 : this.gear === 1 ? 0.12 : 0.03) * clamp(1 - v / 14, 0, 1) + this.clutch * thr * 0.08;
    this.pitch += (tp + wheelie - brk * 0.05 * clamp(v / 8, 0, 1) - this.pitch) * Math.min(1, dt * 26);
    this.w += (0 - this.w) * Math.min(1, dt * 14); this.wv = 0; this.flip = 0; this.flipV = 0;
    var lat = this.yawRate * v;
    var want = clamp(Math.atan2(lat, G) * 0.86, -0.95, 0.95);
    this.lean += (want - this.lean) * Math.min(1, dt * 9);
  };

  P.launch = function () {
    this.predict(pr);
    this.big = pr.t > 0.62; this.tLand = pr.t; this.maxH = 0; this.launchS = this.dist(); this.launchY = this.y;
    this.flips = 0; this.flip = 0; this.flipV = 0; this.scrubbed = 0; this.peakW = 0; this.whipHold = 0; this.whipPts = 0; this.landing = false; this.whipCount = 0; this.peaks = []; this.lastDir = 0;
    this.tHold = [0, 0, 0, 0]; this.preQ = 0; this.air0 = 0;
    if (!this.big) return;
    if (this.pl > 0.15) {
      var held = this.plRel > 8, q = held ? this.pl * 0.62 : this.plWas * (1 - this.plRel * 0.5);
      this.vy += 3.3 * q; this.preQ = q; this.pl = 0; this.plHeld = 0; this.plRel = 9;
      if (this.id === 0) this.ev('preload', q);
    } else if (this.inp.scrub) {
      this.vy *= 0.56; this.v *= 1.035; this.scrubbed = 1; this.scrubDir = this.inp.steer ? Math.sign(this.inp.steer) : (this.d > 0 ? -1 : 1);
    }
    this.predict(pr); this.tLand = pr.t; this.air0 = pr.t;
    this.wv = -0; this.ev('launch', pr.t);
  };

  P.stepAir = function (dt) {
    var inp = this.inp, t = this.track;
    this.airT += dt;
    this.engine(dt, this.thrV);
    var y1 = this.y + this.vy * dt - 0.5 * G * dt * dt; this.vy -= G * dt;
    this.v -= this.v * 0.012 * dt;
    if (!this.big) { this.psi = clamp(this.psi + (this.st * 0.7 - this.psi * 0.8 * this.assist) * dt, -1.2, 1.2); }
    else this.psi += (this.st * 0.05 - this.psi * 0.5 * this.assist) * dt;
    this.advance(this.v, dt);
    var g = t.h(this.s, this.d);
    this.y = y1; this.maxH = Math.max(this.maxH, y1 - g);
    this.tLand -= dt;
    this.look = (this.look || 0) - dt;
    if (this.look <= 0) { this.look = 0.05; this.predict(pr); this.tLand = pr.t; this.landSlope = pr.slope; this.landS = pr.s; this.landD = pr.d; this.landImp = pr.impact; }

    if (this.big) {
      // whip: throw it while the key is down, spring back when it is let go
      var tg = 0, om = 8.6;
      if (this.scrubbed && this.airT < 0.42 && !inp.steer) tg = this.scrubDir * 0.75;
      else if (Math.abs(inp.steer) > 0.2 && this.airT > 0.05) { tg = inp.steer * MAXWHIP; om = 4.3; if (tg * this.w < 0) om = 6.5; }
      this.wv += ((tg - this.w) * om * om - this.wv * 2 * om) * dt; this.w += this.wv * dt;
      var aw = Math.abs(this.w);
      if (aw > 0.4) { this.whipHold += dt; this.whipPts += aw * aw * dt * 330; }
      if (aw > this.peakW) this.peakW = aw;
      if (aw > 0.5 && Math.sign(this.w) !== this.lastDir) { this.lastDir = Math.sign(this.w); this.whipCount++; }
      // flips and nose attitude
      var f = inp.flip;
      if (f) this.flipV += (f * 5.6 - this.flipV) * Math.min(1, dt * 6);
      else {
        var tot = this.flip + this.pitch, ls = this.landSlope === undefined ? 0 : clamp(this.landSlope, -0.6, 0.5);
        var near = Math.round((tot - ls + this.flipV * 0.16) / (2 * PI)) * 2 * PI + ls;
        var err = near - tot, mx = Math.abs(err) > 0.6 ? 5.2 : 2.3;
        this.flipV += (clamp(err * 5, -mx, mx) - this.flipV) * Math.min(1, dt * 9);
      }
      this.flip += this.flipV * dt;
      var fl = Math.floor((Math.abs(this.flip + this.pitch * 0.5) + 0.9) / (2 * PI)) * Math.sign(this.flip);
      if (Math.abs(fl) > Math.abs(this.flips)) { this.flips = fl; this.ev('flip', fl); }
      this.lean += (0 - this.lean) * Math.min(1, dt * 5);
    } else {
      var target = this.airT < 0.1 ? this.pitch : Math.atan2(this.vy, Math.max(4, this.v)) * 0.6;
      this.pitch += (target - this.pitch) * Math.min(1, dt * 5);
    }
    if (this.y <= g) this.land(g);
  };

  P.land = function (g) {
    var t = this.track, e = 0.35, c = Math.cos(this.psi), n = Math.sin(this.psi);
    var m = (t.h(this.s + e * c, this.d + e * n) - t.h(this.s - e * c, this.d - e * n)) / (2 * e), a = Math.atan(m), sa = Math.sin(a), ca = Math.cos(a);
    var impact = this.v * sa - this.vy * ca, vt = this.v * ca + this.vy * sa;
    this.y = g; this.air = false;
    var big = this.big; this.big = false;
    var att = this.pitch + this.flip; att -= Math.round(att / (2 * PI)) * 2 * PI;
    var slope = this.slopeP(this.s, this.d), pe = att - slope, crook = Math.abs(this.w), pose = Math.max(this.tp[0], this.tp[1], this.tp[2], this.tp[3]);
    var why = '';
    if (big) {
      if (crook > 0.86) why = 'LANDED SIDEWAYS';
      else if (pe < -0.95) why = 'OVER THE BARS'; else if (pe > 1.05) why = 'LOOPED OUT';
      else if (pose > 0.62) why = 'STILL MID-TRICK';
      else if (impact > 18) why = m > 0.12 ? 'CASED IT' : 'WAY TOO FLAT';
    } else if (impact > 18.5) why = 'CASED IT';
    this.sfv += impact * 0.62 + 0.4; this.srv += impact * 0.66 + 0.4;
    if (why && this.safe <= 0) { this.v = Math.max(3, vt * 0.7); this.doCrash(why, impact); return; }
    this.pitch = att; this.flip = 0; this.flipV = 0;
    var loss = impact < 8 ? 0 : clamp((impact - 8) * 0.042, 0, 0.42);
    if (!big) loss = clamp((impact - 5) * 0.012, 0, 0.12);
    var sk = big ? Math.max(clamp((crook - 0.24) / 0.6, 0, 1), clamp((Math.abs(pe) - 0.45) / 0.6, 0, 1), pose > 0.2 ? 0.6 : 0) : 0;
    loss = Math.min(0.55, loss + sk * 0.28);
    this.v = Math.max(0, vt * (1 - loss)); this.vy = this.v * sa;
    // land a little sideways and it kicks you that way
    if (big && crook > 0.12) { this.psi = clamp(this.psi + this.w * 0.12, -0.5, 0.5); this.wobble = Math.max(this.wobble, clamp(crook, 0, 0.9)); }
    if (sk > 0.3) this.wobble = 1;
    if (big) {
      var q = sk > 0.15 ? 0 : impact < 7.3 ? 2 : impact < 11 ? 1 : 0;
      this.landQ = q; this.bestAir = Math.max(this.bestAir, this.airT);
      this.finishCombo(q, impact, m, sk);
    }
    this.ev('land', impact, big ? this.landQ : -1);
  };

  P.finishCombo = function (q, impact, m, sk) {
    var list = [], base = 0, self = this, len = this.dist() - this.launchS;
    function add(name, pts, key) {
      var rep = self.lastTrick[key] || 0; self.lastTrick[key] = rep + 1;
      pts = Math.round(pts * (rep > 2 ? 0.55 : rep > 0 ? 0.8 : 1) / 10) * 10; list.push({ n: name, p: pts }); base += pts;
    }
    for (var kk in this.lastTrick) this.lastTrick[kk] = Math.max(0, this.lastTrick[kk] - 0.34);
    if (this.scrubbed && this.peakW < 0.95) add('SCRUB', 150, 'scrub');
    else if (this.peakW > 0.42) {
      var p = this.peakW * 180 / PI, h = this.whipHold;
      var nm = p > 100 && h > 1.3 ? 'SHEESH WHIP' : p > 80 ? 'FLAT WHIP' : p > 50 ? 'BIG WHIP' : 'WHIP';
      if (this.whipCount > 1) nm = 'SWITCH ' + nm;
      add(nm, 60 + this.whipPts * (this.whipCount > 1 ? 1.35 : 1) + p, 'whip' + this.lastDir);
    }
    if (this.flips) { var c = Math.abs(this.flips), fn = this.flips > 0 ? 'BACKFLIP' : 'FRONTFLIP'; add((c > 2 ? 'TRIPLE ' : c > 1 ? 'DOUBLE ' : '') + fn, (this.flips > 0 ? 600 : 750) * c * (0.7 + c * 0.3), fn); }
    for (var i = 0; i < 4; i++) if (this.tHold[i] > 0.12) add(MX.TRICKS[i].name, MX.TRICKS[i].pts * (0.55 + Math.min(1.6, this.tHold[i])), 't' + i);
    var n = list.length;
    if (this.airT > 1.5) base += Math.round((this.airT - 1.5) * 12) * 10;
    if (!n) { if (q === 2) { this.flow = Math.min(1, this.flow + 0.08); } this.combo = { list: [], total: 0, q: q, air: this.airT, len: len, sk: sk, impact: impact }; this.ev('combo', this.combo); return; }
    this.chain++; this.chainT = 5;
    var mult = n + (q === 2 ? 0.5 : 0) + Math.min(4, this.chain - 1) * 0.25;
    if (sk > 0.3) mult *= 0.6;
    var total = Math.round(base * mult / 10) * 10;
    this.score += total; this.style += total;
    this.flow = Math.min(1, this.flow + clamp(total / 3200, 0.1, 0.6));
    this.combo = { list: list, base: base, mult: mult, total: total, q: q, air: this.airT, len: len, chain: this.chain, sk: sk, impact: impact };
    this.ev('combo', this.combo);
  };

  P.doCrash = function (why, impact) {
    this.crash = 1.15; this.air = false; this.big = false; this.crashes++; this.flow = 0; this.chain = 0; this.pl = 0; this.crashWhy = why;
    this.tp = [0, 0, 0, 0];
    var s = this.w >= 0 ? 1 : -1, kick = clamp(impact || 6, 5, 13);
    var att = this.pitch + this.flip;
    this.crashData = {
      by: 0.1, bvy: kick * 0.34, brx: -att, brv: 3 + this.v * 0.22, brz: -this.w * 0.5, brzv: s * (4 + kick * 0.3), bry: this.w, bryv: s * 2.4, bs: 0, bd: 0, bdv: -s * 1.6,
      ry: 0.75, rvy: 2.4 + kick * 0.3, rrx: 0.5, rrv: 5 + this.v * 0.25, rz: 0, rzv: s * 2.5, rs: 0.4, rd: 0, rdv: s * 2.2, t: 0, vr: this.v * 1.08, vb: this.v * 0.86, bn: 0
    };
    this.ev('crash', why);
  };

  P.stepCrash = function (dt) {
    var c = this.crashData, t = this.track;
    c.t += dt; this.crash -= dt;
    this.st *= 0.95; this.rpm += (0.18 - this.rpm) * dt * 5; this.thrV *= 0.9; this.wobble = 0; this.edge = 0;
    this.advance(this.v * 0.9, dt); this.v = Math.max(0, this.v - (9 + this.v * 0.5) * dt);
    var g = t.h(this.s, this.d); this.y += (g - this.y) * Math.min(1, dt * 18); this.vy = 0;
    // bike
    c.bvy -= G * 1.5 * dt; c.by += c.bvy * dt; c.bd += c.bdv * dt; c.bs += (c.vb - this.v) * 0.4 * dt; c.vb *= 1 - dt * 1.6;
    if (c.by < 0) { c.by = 0; if (c.bvy < -1.6) { this.ev('bounce', -c.bvy); c.bvy *= -0.36; } else c.bvy = 0; c.brv *= 0.55; c.brzv *= 0.7; c.bryv *= 0.6; }
    c.brx += c.brv * dt; c.brz += c.brzv * dt; c.bry += c.bryv * dt;
    if (c.t > 0.5) { var goal = Math.sign(c.brz || 1) * 1.45; c.brz += (goal - c.brz) * dt * 7; c.brzv *= 0.9; c.brx += (Math.round(c.brx / (2 * PI)) * 2 * PI - c.brx) * dt * 6; c.brv *= 0.92; }
    // rider
    c.rvy -= G * 1.35 * dt; c.ry += c.rvy * dt; c.rd += c.rdv * dt; c.rs += (c.vr - this.v * 0.9) * 0.45 * dt; c.vr *= 1 - dt * 1.9;
    if (c.ry < 0.28) { c.ry = 0.28; if (c.rvy < -1.4) c.rvy *= -0.4; else c.rvy = 0; c.rrv *= 0.75; c.rzv *= 0.7; c.rdv *= 0.7; }
    c.rrx += c.rrv * dt; c.rz += c.rzv * dt;
    if (this.crash <= 0) this.respawn();
  };

  P.respawn = function () {
    var t = this.track;
    this.crash = 0; this.crashData = null; this.psi = 0; this.d = clamp(this.d, -t.W * 0.55, t.W * 0.55);
    // never put someone back halfway up a lip or in a hole: roll on to the next open bit
    for (var i = 0; i < 60; i++) { var a = t.obAt(this.s), b = t.obAt(this.s + 1.5); if (b - a <= 0.12) break; this.s = t.wrap(this.s - 1); }
    this.y = t.h(this.s, this.d); this.v = 10; this.vy = 0; this.w = 0; this.wv = 0; this.lean = 0; this.flip = 0; this.flipV = 0; this.pitch = this.slopeP(this.s, this.d);
    this.sf = this.sr = 0.3; this.sfv = this.srv = 0; this.safe = 1.6; this.gear = 1; this.air = false; this.st = 0; this.slide = 0;
    this.ev('respawn');
  };
  MX.Rider = Rider;

  /* ---------- bikes touching ---------- */
  MX.collide = function (rs, dt) {
    for (var i = 0; i < rs.length; i++) for (var j = i + 1; j < rs.length; j++) {
      var a = rs[i], b = rs[j]; if (a.crash > 0 || b.crash > 0 || a.safe > 0 || b.safe > 0) continue;
      var L = a.track.L, ds = a.s - b.s; if (ds > L / 2) ds -= L; else if (ds < -L / 2) ds += L;
      if (Math.abs(ds) > 1.9 || Math.abs(a.y - b.y) > 1.1) continue;
      var dd = a.d - b.d, need = 0.95 * (1 - Math.max(0, Math.abs(ds) - 1.2) / 0.9);
      if (Math.abs(dd) >= need) continue;
      var push = (need - Math.abs(dd)) * (dd >= 0 ? 1 : -1), rate = Math.min(1, dt * 14);
      a.d += push * 0.5 * rate; b.d -= push * 0.5 * rate;
      if (!a.air) a.psi += push * dt * 0.9; if (!b.air) b.psi -= push * dt * 0.9;
      if (Math.abs(ds) > 0.9) { // rear wheel to front wheel: the bike behind checks up
        var back = ds < 0 ? a : b, front = ds < 0 ? b : a;
        if (back.v > front.v) { var dv = (back.v - front.v) * Math.min(1, dt * 7); back.v -= dv; front.v += dv * 0.3; }
      }
      if (!a.bump || a.bump <= 0) { a.bump = 0.4; if (a.id === 0 || b.id === 0) (a.id === 0 ? a : b).ev('bump', Math.abs(a.v - b.v)); }
    }
    for (i = 0; i < rs.length; i++) if (rs[i].bump > 0) rs[i].bump -= dt;
  };

  /* ---------- computer riders ---------- */
  function AI(rider, skill, seed) {
    this.r = rider; this.skill = skill; this.rnd = MX.rng(seed || 1); this.lane = 0; this.laneT = 0; this.whipDir = 0; this.whipEnd = 0; this.oops = 0; this.tr = -1; this.show = 1;
  }
  AI.prototype.think = function (dt, riders, rubber) {
    var r = this.r, t = r.track, inp = r.inp, W = t.W, i;
    inp.pre = false; inp.scrub = false; inp.flip = 0; inp.t[0] = inp.t[1] = inp.t[2] = inp.t[3] = false;
    if (r.crash > 0) { inp.thr = 0; inp.brk = 0; inp.steer = 0; return; }
    r.power = this.skill * (rubber || 1);
    if (r.air && r.big) {
      inp.thr = 1; inp.brk = 0; inp.steer = 0;
      if (!this.planned) {
        this.planned = true; this.whipDir = 0; this.tr = -1;
        if (r.air0 > 1.05 && !r.scrubbed) {
          if (this.show && this.rnd() < 0.028) { this.oops = 1; this.whipDir = 1; this.whipEnd = -1; }
          var q = this.rnd();
          if (this.oops) this.oops = 0;
          else if (q < 0.45 * this.show) { this.whipDir = this.rnd() < 0.5 ? 1 : -1; this.whipEnd = 0.62 + this.rnd() * 0.25; }
          else if (q < 0.55 * this.show) { this.tr = (this.rnd() * 4) | 0; }
        }
      }
      if (this.whipDir && r.tLand > this.whipEnd) inp.steer = this.whipDir * (0.4 + 0.6 * this.show);
      if (this.tr >= 0 && r.tLand > 0.5) inp.t[this.tr] = true;
      return;
    }
    this.planned = false;
    // how fast can we be going here?
    var v = Math.max(r.v, 3), vmax = 40, x;
    for (x = 0; x < 52; x += 4) {
      var kk = Math.abs(t.kAt(r.s + x)); if (kk < 0.008) continue;
      var bank = Math.min(0.6, Math.abs(t.bermAt(r.s + x)) * 0.5), vc = Math.sqrt((14.5 * t.grip + bank * 22) * 0.9 / kk) * (0.9 + 0.1 * this.skill);
      vmax = Math.min(vmax, Math.sqrt(vc * vc + 2 * 10.5 * x));
    }
    var o = t.nextJump(r.s), dl = t.nextDist, need = 0;
    if (o && dl < 42) {
      need = o.v;
      var over = need * 1.04, climb = 2 * G * 0.8 * Math.max(0, o.h(o.lip) - Math.max(0, t.obAt(r.s)));
      if (!this.flat) vmax = Math.min(vmax, Math.sqrt(over * over + climb + 2 * 2.5 * Math.max(0, dl - 2)));
      var at = Math.sqrt(Math.max(1, r.v * r.v - climb + 2 * 3.5 * dl));
      if ((o.pre || at < need * 0.97) && dl < r.v * 0.42 && dl > r.v * 0.07) inp.pre = true;
      if (at > need * 1.16 && dl < 6) inp.scrub = true;
    }
    inp.thr = r.v < vmax - 0.3 ? 1 : r.v < vmax + 0.4 ? 0.4 : 0; inp.brk = r.v > vmax + 1.2 ? clamp((r.v - vmax) * 0.35, 0.2, 1) : 0;
    // line choice
    this.laneT -= dt;
    if (this.laneT <= 0) { this.laneT = 2 + this.rnd() * 3; this.lane = (this.rnd() - 0.5) * W * 1.1; }
    var bend = t.bermAt(r.s + v * 0.55), tgt = this.lane * (1 - Math.abs(bend) * 0.7) - bend * W * 0.55;
    if (riders) for (i = 0; i < riders.length; i++) {
      var b = riders[i]; if (b === r) continue;
      var ds = b.s - r.s; if (ds < -t.L / 2) ds += t.L; if (ds > 0.5 && ds < 9 && Math.abs(b.d - r.d) < 1.5 && (b.v < r.v + 0.5 || b.crash > 0)) { tgt = b.d + (r.d >= b.d ? 2.1 : -2.1); if (Math.abs(tgt) > W - 0.5) tgt = b.d + (r.d >= b.d ? -2.1 : 2.1); }
    }
    if (t.puddles.length) for (i = 0; i < t.puddles.length; i++) { var p = t.puddles[i], dp = p[0] - r.s; if (dp > -3 && dp < 18 && tgt > p[2] - 0.6 && tgt < p[3] + 0.6) tgt = (p[2] + p[3]) / 2 > 0 ? p[2] - 1 : p[3] + 1; }
    tgt = clamp(tgt, -W + 0.4, W - 0.4);
    var psiD = clamp((tgt - r.d) * 0.13, -0.42, 0.42);
    if (o && dl < 7) psiD *= 0.25; // straighten up for the lip
    var rate = Math.min(2.5, 15 * t.grip / Math.max(v, 4)), ks = t.kAt(r.s + v * 0.06);
    inp.steer = clamp(((psiD - r.psi) * 4.2 + ks * v / Math.max(0.4, 1 - r.d * ks)) / rate, -1, 1);
  };
  MX.AI = AI;
})(typeof window !== 'undefined' ? window : globalThis);
