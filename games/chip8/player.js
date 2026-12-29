// Plays one CHIP-8 game (window.GN_CHIP8: id, name, rom, options, keys, help) with the Octo
// emulator core in emulator.js. Nothing here talks to another site.
(function () {
    "use strict";
    var G = window.GN_CHIP8;
    var at = function (p) { return new URL(p, document.baseURI).href; };
    var SAVE = "gn-chip8-" + G.id;

    /* ---- page ---- */
    var css = "html,body{margin:0;height:100%;background:#0d0d10;color:#eee;font:16px/1.4 system-ui,sans-serif;overflow:hidden}" +
        "body{display:flex;flex-direction:column;align-items:center;justify-content:center}" +
        "#box{position:relative;line-height:0}#cv{display:block;image-rendering:pixelated;background:#000}" +
        "#start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;" +
        "background:rgba(13,13,16,.94);line-height:1.4;text-align:center;cursor:pointer;padding:12px;box-sizing:border-box;min-width:340px;left:50%;right:auto;width:100%;transform:translateX(-50%)}" +
        "#start h1{font-size:28px;margin:0}#start p{margin:0;max-width:640px;color:#cfcfd6}#start table{border-spacing:14px 3px;text-align:left}" +
        "#start td:first-child{text-align:right;font-weight:600;color:#fff}#start b.go{margin-top:6px;padding:8px 18px;background:#e11d48;border-radius:6px;color:#fff}" +
        "#bar{height:44px;display:flex;align-items:center;gap:14px;font-size:14px;color:#b9b9c4;max-width:100vw;padding:0 10px;box-sizing:border-box}" +
        "#bar button{font:inherit;color:#eee;background:#26262e;border:1px solid #44444f;border-radius:5px;padding:4px 10px;cursor:pointer}[hidden]{display:none!important}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var el = function (tag, text, parent, id) { var e = document.createElement(tag); if (text) e.textContent = text; if (id) e.id = id; parent.appendChild(e); return e; };
    var box = el("div", "", document.body, "box"), cv = el("canvas", "", box, "cv"), start = el("div", "", box, "start");
    var ROT = G.options.rotate ? 1 : 0, W = ROT ? 64 : 128, H = ROT ? 128 : 64; // one game holds the screen upright
    cv.width = W; cv.height = H;
    el("h1", G.name, start); if (G.how) el("p", G.how, start);
    var tb = el("table", "", start);
    G.help.forEach(function (h) { var r = el("tr", "", tb); el("td", h[0], r); el("td", h[1], r); });
    el("b", "Press any key to start", start).className = "go";
    var bar = el("div", "", document.body, "bar");
    el("span", G.help.map(function (h) { return h[0] + ": " + h[1].toLowerCase(); }).join("  |  "), bar);
    var bR = el("button", "Restart (Backspace)", bar), bM = el("button", "Sound on (M)", bar);
    bR.tabIndex = bM.tabIndex = -1;
    function fit() {
        var w = Math.min(innerWidth, (innerHeight - 44) * W / H), s = w / W;
        s = s >= 2 ? Math.floor(s * (devicePixelRatio || 1)) / (devicePixelRatio || 1) : s;
        cv.style.width = box.style.width = W * s + "px"; cv.style.height = box.style.height = H * s + "px";
    }
    addEventListener("resize", fit); fit();

    /* ---- emulator ---- */
    window.STATIC_KEYMAP = {}; for (var i = 0; i < 16; i++) { STATIC_KEYMAP[i] = {}; STATIC_KEYMAP[i][i] = 1; }
    window.haltBreakpoint = function (why) { emu.halted = true; stopped("The game stopped (" + why + ")."); };
    var emu, rom, running = false, muted = false;
    var CODES = { Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 12, KeyQ: 4, KeyW: 5, KeyE: 6, KeyR: 13, KeyA: 7, KeyS: 8, KeyD: 9, KeyF: 14, KeyZ: 10, KeyX: 0, KeyC: 11, KeyV: 15,
        ArrowUp: 5, ArrowDown: 8, ArrowLeft: 7, ArrowRight: 9, Space: 6, Enter: 6 };
    Object.keys(G.keys || {}).forEach(function (k) { CODES[k] = G.keys[k]; });
    function boot() {
        held = {}; quiet();
        emu = new Emulator();
        var o = G.options || {};
        ["tickrate", "fillColor", "fillColor2", "blendColor", "backgroundColor", "buzzColor", "quietColor", "shiftQuirks", "loadStoreQuirks", "vfOrderQuirks",
            "clipQuirks", "vBlankQuirks", "jumpQuirks", "logicQuirks", "fontStyle"].forEach(function (k) { if (k in o) emu[k] = o[k]; });
        emu.tickrate = +emu.tickrate;
        emu.importFlags = function () { try { return JSON.parse(localStorage.getItem(SAVE)) || emu.flags; } catch (e) { return emu.flags; } };
        emu.exportFlags = function (f) { try { localStorage.setItem(SAVE, JSON.stringify(f)); } catch (e) { } };
        emu.buzzTimer = function (t) { if (t && !tone) phase = 0; buzz(t); };
        emu.buzzBuffer = function (b) { pattern = b.slice(); if (tone) { stopTone(); buzz(1); } };
        emu.buzzPitch = function (p) { pitch = p; if (tone) tone.src.playbackRate.value = rate(); };
        emu.exitVector = function () { stopped("The game has ended."); };
        pattern = null; pitch = 64;
        emu.init({ rom: rom }); emu.keys = held;
        old = null;
    }
    function stopped(msg) {
        running = false; quiet(); draw();
        start.textContent = ""; el("h1", msg, start); el("b", "Press Enter to play again", start).className = "go";
        start.hidden = false; again = true;
    }
    var again = false;
    function go() { if (!rom) return; if (again || !emu) boot(); again = false; start.hidden = true; running = true; last = performance.now(); sound(); }

    /* ---- keyboard: a quick tap always lasts at least two frames so no game misses it ---- */
    var held = {}, down = {}, downAt = {};
    addEventListener("keydown", function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.code === "KeyM") { if (!e.repeat) mute(); return; }
        if (!start.hidden) {
            if (e.key === "Escape" || e.key === "Tab" || e.key === "Shift" || e.repeat) return;
            if (again && e.code !== "Enter") return;
            e.preventDefault(); go(); return;
        }
        if (e.code === "Backspace") { e.preventDefault(); boot(); running = true; return; }
        var k = CODES[e.code]; if (k === undefined) return;
        e.preventDefault(); if (down[e.code]) return;
        down[e.code] = 1; downAt[e.code] = performance.now(); held[k] = 1; sound();
    });
    function release(code, k) {
        delete down[code];
        for (var c in down) if (CODES[c] === k) return;
        delete held[k];
        if (emu && emu.waiting) { emu.waiting = false; emu.v[emu.waitReg] = k; }
    }
    addEventListener("keyup", function (e) {
        var k = CODES[e.code]; if (k === undefined || !down[e.code]) return;
        e.preventDefault();
        var left = 40 - (performance.now() - downAt[e.code]);
        if (left > 0) setTimeout(release, left, e.code, k); else release(e.code, k);
    });
    addEventListener("blur", function () { for (var c in down) release(c, CODES[c]); quiet(); });
    start.addEventListener("click", go);
    bR.addEventListener("click", function () { if (rom && emu) { boot(); start.hidden = true; running = true; again = false; } window.focus(); });
    bM.addEventListener("click", mute);

    /* ---- sound: the 128-bit XO-CHIP pattern as a looping buffer; plain CHIP-8 games get a square wave ---- */
    var ac, gain, tone, pattern, pitch = 64, phase = 0;
    var BEEP = [0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255];
    function sound() {
        var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        if (!ac) { try { ac = new A(); gain = ac.createGain(); gain.gain.value = muted ? 0 : .08; gain.connect(ac.destination); } catch (e) { return; } }
        if (ac.state === "suspended") ac.resume();
    }
    function rate() { return Math.pow(2, (pitch - 64) / 48); }
    function buzz(t) {
        if (!ac || !running) return;
        if (!t) { stopTone(); return; }
        if (tone) return;
        var b = ac.createBuffer(1, 1024, 32000), d = b.getChannelData(0), p = pattern || BEEP;
        for (var i = 0; i < 128; i++) { var v = (p[i >> 3] >> (7 - (i & 7)) & 1) ? 1 : -1; for (var j = 0; j < 8; j++) d[i * 8 + j] = v; }
        var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate(); s.connect(gain);
        s.start(0, phase % .032); tone = { src: s, at: ac.currentTime };
    }
    function stopTone() { if (tone) { phase += (ac.currentTime - tone.at) * tone.src.playbackRate.value; try { tone.src.stop(); } catch (e) { } tone.src.disconnect(); tone = null; } }
    function quiet() { stopTone(); phase = 0; }
    function mute() { muted = !muted; bM.textContent = muted ? "Sound off (M)" : "Sound on (M)"; if (gain) gain.gain.value = muted ? 0 : .08; window.focus(); }

    /* ---- screen ---- */
    var g = cv.getContext("2d"), img = g.createImageData(W, H), out = new Uint32Array(img.data.buffer), px = ROT ? new Uint32Array(8192) : out, old = null;
    function rgb(c) { g.fillStyle = "#000"; g.fillStyle = c; var h = g.fillStyle; return (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0; }
    function draw() {
        if (!emu) return;
        if (!old) old = [rgb(emu.backgroundColor), rgb(emu.fillColor), rgb(emu.fillColor2), rgb(emu.blendColor)];
        var a = emu.p[0], b = emu.p[1], x, y, z = 0;
        if (emu.hires) for (z = 0; z < 8192; z++) px[z] = old[a[z] + 2 * b[z]];
        else for (y = 0; y < 32; y++) for (x = 0; x < 64; x++, z++) { var o = y * 256 + x * 2; px[o] = px[o + 1] = px[o + 128] = px[o + 129] = old[a[z] + 2 * b[z]]; }
        if (ROT) for (y = 0; y < 64; y++) for (x = 0; x < 128; x++) out[(127 - x) * 64 + y] = px[y * 128 + x];
        g.putImageData(img, 0, 0);
    }

    /* ---- 60 frames a second, whatever the monitor does ---- */
    var last = 0, F = 1000 / 60;
    function frame(now) {
        requestAnimationFrame(frame);
        if (!running || !emu) return;
        if (now - last > 200) last = now - F;
        var n = 0;
        while (now - last >= F - 1 && n++ < 3 && running) {
            last += F;
            for (var z = 0; z < emu.tickrate && !emu.waiting && !emu.halted; z++) {
                if (emu.vBlankQuirks && (emu.m[emu.pc] & 0xF0) === 0xD0) z = emu.tickrate;
                emu.tick();
            }
            if (emu.halted && running) { stopped("The game has ended."); return; }
            if (emu.dt > 0) emu.dt--;
            if (emu.st > 0 && --emu.st === 0) quiet();
        }
        if (n) draw();
    }
    var s = document.createElement("script"); s.src = at("../emulator/emulator.js");
    s.onload = function () {
        fetch(at(G.rom)).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
            .then(function (b) { rom = new Uint8Array(b); window.GN_READY = true; requestAnimationFrame(frame); }).catch(bad);
    };
    function bad() { start.textContent = "Couldn't download the game. Close it and try again."; }
    s.onerror = bad; document.head.appendChild(s);
    window.focus();
})();
