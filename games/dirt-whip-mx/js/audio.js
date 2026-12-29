/* Dirt Whip MX - all sound is made on the fly with WebAudio. No samples. */
(function () {
  'use strict';
  var MX = window.MX, clamp = MX.clamp, A = MX.audio = { muted: false, vol: 0.8, ok: false };
  var ctx, master, noise, eng, others = [], crowd, windG, windF, skid, rainG;

  function curve(k) { var n = 512, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i / n * 2 - 1; c[i] = Math.tanh(x * k); } return c; }
  function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to || master); return g; }
  function engine(rich) {
    var e = { g: gain(0) }, f = ctx.createBiquadFilter(), sh = ctx.createWaveShaper(), pre = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 1.1; sh.curve = curve(rich ? 3.2 : 2); pre.gain.value = 0.55;
    pre.connect(sh); sh.connect(f);
    var body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 170; body.Q.value = 0.9; body.gain.value = 7; f.connect(body); body.connect(e.g);
    e.o1 = ctx.createOscillator(); e.o1.type = 'sawtooth'; e.o1.connect(pre);
    e.o2 = ctx.createOscillator(); e.o2.type = 'square'; var g2 = gain(0.55, pre); e.o2.connect(g2);
    e.o1.start(); e.o2.start();
    if (rich) { // breathy exhaust pulse: noise chopped by the firing rate
      var n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.7; e.ng = gain(0, e.g); var ch = ctx.createGain(); ch.gain.value = 0.5; e.o3 = ctx.createOscillator(); e.o3.type = 'sawtooth'; e.o3.connect(ch.gain); n.connect(bp); bp.connect(ch); ch.connect(e.ng); n.start(); e.o3.start(); e.bp = bp;
    }
    e.f = f; return e;
  }
  function loop(type, freq, q) { var n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; var g = gain(0); n.connect(f); f.connect(g); n.start(0, Math.random()); return { f: f, g: g }; }

  A.start = function () {
    if (A.ok) { if (ctx.state === 'suspended') ctx.resume().catch(function () {}); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      ctx = new C(); var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = A.muted ? 0 : A.vol; master.connect(comp);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      eng = engine(true); others = [engine(false), engine(false)];
      crowd = loop('bandpass', 750, 0.6); windG = loop('lowpass', 500, 0.4); skid = loop('bandpass', 1500, 0.7); rainG = loop('highpass', 3200, 0.3);
      A.ok = true;
    } catch (e) { A.ok = false; }
  };
  A.setMute = function (m) { A.muted = m; if (A.ok) master.gain.setTargetAtTime(m ? 0 : A.vol, ctx.currentTime, 0.03); };
  function to(p, v, t) { p.setTargetAtTime(v, ctx.currentTime, t || 0.03); }
  /* rpm 0..1.05, thr 0..1 */
  A.engine = function (rpm, thr, air, on) {
    if (!A.ok) return; var f = 24 + rpm * 98; to(eng.o1.frequency, f); to(eng.o2.frequency, f * 0.5); to(eng.o3.frequency, f);
    to(eng.f.frequency, 380 + thr * 1500 + rpm * 1100, 0.04); to(eng.bp.frequency, 600 + rpm * 1500); to(eng.ng.gain, 0.25 + thr * 0.5); to(eng.g.gain, on ? 0.1 + thr * 0.09 + rpm * 0.03 : 0, 0.05);
  };
  A.other = function (i, rpm, thr, vol) { if (!A.ok) return; var e = others[i], f = 26 + rpm * 92 + i * 3; to(e.o1.frequency, f); to(e.o2.frequency, f * 0.5); to(e.f.frequency, 400 + thr * 900 + rpm * 500); to(e.g.gain, vol * 0.09, 0.08); };
  A.ambient = function (speed, air, hype, sk, rain) { if (!A.ok) return; to(windG.g.gain, clamp(speed / 30, 0, 1) * (air ? 0.16 : 0.07), 0.12); to(windG.f.frequency, 350 + speed * 26, 0.1); to(crowd.g.gain, hype, 0.18); to(crowd.f.frequency, 650 + hype * 1500, 0.2); to(skid.g.gain, sk * 0.075, 0.05); to(rainG.g.gain, rain ? 0.022 : 0, 0.3); };
  A.quiet = function () { if (!A.ok) return; A.engine(0, 0, false, false); A.other(0, 0, 0, 0); A.other(1, 0, 0, 0); A.ambient(0, false, 0, 0, false); };

  function burst(type, freq, q, vol, t, sweep, delay) { var n = ctx.createBufferSource(); n.buffer = noise; var f = ctx.createBiquadFilter(), g = ctx.createGain(), T = ctx.currentTime + (delay || 0); f.type = type; f.frequency.setValueAtTime(freq, T); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, T + t); f.Q.value = q; g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(0.0005, T + t); n.connect(f); f.connect(g); g.connect(master); n.start(T, Math.random()); n.stop(T + t + 0.05); }
  function tone(type, f0, f1, vol, t, delay) { var o = ctx.createOscillator(), g = ctx.createGain(), T = ctx.currentTime + (delay || 0); o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + t); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(vol, T + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, T + t); o.connect(g); g.connect(master); o.start(T); o.stop(T + t + 0.05); }
  A.play = function (n, v) {
    if (!A.ok) return; v = v === undefined ? 1 : v;
    if (n === 'land') { tone('sine', 120, 38, 0.2 + 0.4 * v, 0.2 + v * 0.1); burst('lowpass', 900, 0.5, 0.12 + 0.28 * v, 0.16, 160); burst('bandpass', 2600, 1.5, 0.05 * v, 0.07); }
    else if (n === 'crash') { tone('sine', 150, 30, 0.6, 0.4); burst('lowpass', 1600, 0.4, 0.5, 0.45, 120); burst('bandpass', 3400, 4, 0.22, 0.25, 1500, 0.05); burst('bandpass', 2100, 5, 0.16, 0.2, 900, 0.25); }
    else if (n === 'bounce') { tone('sine', 110, 40, 0.3, 0.16); burst('bandpass', 2400, 4, 0.12, 0.14, 1200); }
    else if (n === 'preload') { burst('bandpass', 500, 1.2, 0.2, 0.16, 1500); tone('triangle', 180, 420, 0.12, 0.12); }
    else if (n === 'gate') { burst('bandpass', 1700, 3, 0.5, 0.18, 700); burst('lowpass', 500, 1, 0.5, 0.2, 100, 0.06); tone('square', 210, 90, 0.14, 0.12, 0.03); }
    else if (n === 'beep') tone('square', 520, 520, 0.09, 0.12);
    else if (n === 'ui') tone('triangle', 660, 760, 0.08, 0.06);
    else if (n === 'go') { tone('square', 660, 880, 0.1, 0.16); tone('square', 990, 1180, 0.1, 0.24, 0.12); }
    else if (n === 'score') { [523, 659, 784].forEach(function (f, i) { tone('triangle', f, f, 0.09 + v * 0.05, 0.16, i * 0.055); }); }
    else if (n === 'sheesh') { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone('sawtooth', f, f * 1.005, 0.06, 0.26, i * 0.06); }); burst('bandpass', 900, 0.8, 0.3, 1.1, 1900); }
    else if (n === 'horn') { tone('sawtooth', 311, 311, 0.13, 0.5); tone('sawtooth', 392, 392, 0.11, 0.5); }
    else if (n === 'unlock') { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, f, 0.12, 0.3, 0.1 + i * 0.09); }); }
  };
})();
