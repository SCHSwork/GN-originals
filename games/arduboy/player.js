// Plays one Arduboy game (window.GN_ARDUBOY: id, name, rom, how, help) with the Ardens emulator in ../emulator/.
// Nothing here talks to another site. Saves are kept by Ardens in this browser, one file per game.
(function () {
    "use strict";
    var G = window.GN_ARDUBOY;
    var at = function (p) { return new URL(p, document.baseURI).href; };
    var css = "html,body{margin:0;height:100%;background:#0d0d10;color:#eee;font:16px/1.4 system-ui,sans-serif;overflow:hidden}" +
        "body{display:flex;flex-direction:column;align-items:center;justify-content:center}" +
        "#box{position:relative;line-height:0;background:#000}#canvas{display:block;width:100%;height:100%;image-rendering:pixelated;outline:0}" +
        "#start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;" +
        "background:#0d0d10;line-height:1.4;text-align:center;cursor:pointer;padding:12px;box-sizing:border-box}" +
        "#start h1{font-size:28px;margin:0}#start p{margin:0;max-width:640px;color:#cfcfd6}#start table{border-spacing:14px 3px;text-align:left}" +
        "#start td:first-child{text-align:right;font-weight:600;color:#fff}#start b.go{margin-top:6px;padding:8px 18px;background:#e11d48;border-radius:6px;color:#fff}" +
        "#bar{height:44px;display:flex;align-items:center;gap:14px;font-size:14px;color:#b9b9c4;max-width:100vw;padding:0 10px;box-sizing:border-box}" +
        "#bar button{font:inherit;color:#eee;background:#26262e;border:1px solid #44444f;border-radius:5px;padding:4px 10px;cursor:pointer}[hidden]{display:none!important}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var el = function (tag, text, parent, id) { var e = document.createElement(tag); if (text) e.textContent = text; if (id) e.id = id; parent.appendChild(e); return e; };
    var HELP = [["Arrow keys", "Move and choose"], ["Z or Space", "A button"], ["X", "B button"]];
    var box = el("div", "", document.body, "box"), cv = el("canvas", "", box, "canvas"), start = el("div", "", box, "start");
    cv.tabIndex = 0;
    el("h1", G.name, start); if (G.how) el("p", G.how, start);
    var tb = el("table", "", start);
    HELP.forEach(function (h) { var r = el("tr", "", tb); el("td", h[0], r); el("td", h[1], r); });
    var goB = el("b", "Loading...", start); goB.className = "go";
    var bar = el("div", "", document.body, "bar");
    el("span", HELP.map(function (h) { return h[0] + ": " + h[1].replace("Move and", "move and"); }).join("  |  "), bar);
    var bR = el("button", "Restart (Backspace)", bar), bM = el("button", "Sound on (M)", bar);
    bR.tabIndex = bM.tabIndex = -1;
    function fit() {
        var w = Math.min(innerWidth, (innerHeight - 44) * 2), r = devicePixelRatio || 1, s = w * r / 128;
        s = (s >= 2 ? Math.floor(s) : s) / r;
        box.style.width = 128 * s + "px"; box.style.height = 64 * s + "px";
    }
    addEventListener("resize", fit); fit();

    /* ---- keys: ours only; the emulator's own shortcuts (snapshots, recording, pause) are not passed on ---- */
    var MAP = { ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight", KeyW: "ArrowUp", KeyS: "ArrowDown", KeyA: "ArrowLeft", KeyD: "ArrowRight",
        KeyZ: "KeyZ", Space: "KeyZ", Enter: "KeyZ", KeyX: "KeyX" };
    var CODE = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, KeyZ: 90, KeyX: 88 };
    var down = {}, downAt = {}, running = false, ready = false, rom = null, muted = false;
    function send(type, k) { window.dispatchEvent(new KeyboardEvent(type, { code: k, key: k.indexOf("Key") ? k : k[3].toLowerCase(), keyCode: CODE[k], which: CODE[k], bubbles: true, cancelable: true })); }
    function up(code) { var k = MAP[code]; delete down[code]; for (var c in down) if (MAP[c] === k) return; send("keyup", k); }
    window.addEventListener("keydown", function (e) {
        if (!e.isTrusted) return;
        e.stopImmediatePropagation();
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.code === "KeyM") { if (!e.repeat) mute(); return; }
        if (!running) { if (e.key === "Escape" || e.key === "Tab" || e.key === "Shift" || e.repeat) return; e.preventDefault(); go(); return; }
        if (e.code === "Backspace") { e.preventDefault(); boot(); return; }
        var k = MAP[e.code]; if (!k) return;
        e.preventDefault(); if (down[e.code]) return;
        down[e.code] = 1; downAt[e.code] = performance.now(); send("keydown", k);
    }, true);
    window.addEventListener("keyup", function (e) {
        if (!e.isTrusted) return;
        e.stopImmediatePropagation();
        if (!down[e.code]) return;
        e.preventDefault();
        // a quick tap always lasts at least two frames, so no game misses it
        var left = 40 - (performance.now() - downAt[e.code]);
        if (left > 0) setTimeout(up, left, e.code); else up(e.code);
    }, true);
    window.addEventListener("blur", function () { for (var c in down) up(c); });

    /* ---- emulator ---- */
    var M = window.Module = {
        canvas: cv,
        locateFile: function (p) { return at("../emulator/" + p); },
        print: function () { }, printErr: function () { },
        onRuntimeInitialized: function () { ready = true; set("v", "50"); set("g", "none"); set("z", "1"); check(); }
    };
    function set(k, v) { M.ccall("setparam", "number", ["string", "string"], [k, v]); }
    function boot() {
        var p = M._malloc(rom.length); M.HEAPU8.set(rom, p);
        M.ccall("load_file", "number", ["string", "string", "number", "number"], ["file", G.id + "." + G.rom.split(".").pop(), p, rom.length]);
        M._free(p); window.focus();
    }
    function check() { if (ready && rom) { goB.textContent = "Press any key to start"; window.GN_READY = true; } }
    function go() { if (!ready || !rom || running) return; running = true; start.hidden = true; if (muted) set("v", "0"); boot(); }
    function mute() { muted = !muted; bM.textContent = muted ? "Sound off (M)" : "Sound on (M)"; if (ready) set("v", muted ? "0" : "50"); window.focus(); }
    function bad() { start.textContent = "Couldn't download the game. Close it and try again."; }
    start.addEventListener("click", go);
    bR.addEventListener("click", function () { if (running) boot(); });
    bM.addEventListener("click", mute);
    fetch(at(G.rom)).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
        .then(function (b) { rom = new Uint8Array(b); check(); }).catch(bad);
    var s = document.createElement("script"); s.src = at("../emulator/ArdensPlayer.js"); s.onerror = bad; document.head.appendChild(s);
    window.focus();
})();
