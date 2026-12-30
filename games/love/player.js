// Plays one LOVE game (window.GN_LOVE: id, title, help, w, h) with love.js in ../engine/. Nothing here talks to another site.
(function () {
    "use strict";
    var G = window.GN_LOVE, at = function (p) { return new URL(p, document.baseURI).href; };
    var st = document.createElement("style");
    st.textContent = "html,body{margin:0;height:100%;background:#0d0d10;color:#eee;font:16px/1.4 system-ui,sans-serif;overflow:hidden}" +
        "body{display:flex;flex-direction:column;align-items:center;justify-content:center}#box{position:relative;background:#000}#canvas{display:block;outline:0;image-rendering:" + (G.pixel ? "pixelated" : "auto") + "}" +
        "#start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0d0d10;text-align:center;cursor:pointer;padding:12px;box-sizing:border-box}" +
        "#start h1{font-size:28px;margin:0}#start table{border-spacing:14px 3px;text-align:left}#start td:first-child{text-align:right;font-weight:600}#start b{margin-top:6px;padding:8px 18px;background:#e11d48;border-radius:6px}" +
        "#bar{height:36px;display:flex;align-items:center;gap:14px;font-size:14px;color:#b9b9c4;white-space:nowrap}[hidden]{display:none!important}";
    document.head.appendChild(st);
    var el = function (t, x, p, id) { var e = document.createElement(t); if (x) e.textContent = x; if (id) e.id = id; p.appendChild(e); return e; };
    var box = el("div", "", document.body, "box"), cv = el("canvas", "", box, "canvas"), start = el("div", "", box, "start");
    cv.width = G.w; cv.height = G.h; cv.tabIndex = 0;
    el("h1", G.title, start); var tb = el("table", "", start);
    G.help.forEach(function (h) { var r = el("tr", "", tb); el("td", h[0], r); el("td", h[1], r); });
    var go = el("b", "Loading...", start);
    var bar = el("div", G.help.map(function (h) { return h[0] + ": " + h[1].toLowerCase(); }).join("  |  "), document.body, "bar");
    function fit() {
        var w = cv.width || G.w, h = cv.height || G.h, s = Math.min(innerWidth / w, (innerHeight - 36) / h);
        cv.style.width = box.style.width = Math.floor(w * s) + "px"; cv.style.height = box.style.height = Math.floor(h * s) + "px";
    }
    addEventListener("resize", fit); fit(); setInterval(function () { if (cv.style.width !== box.style.width || Math.abs(parseFloat(cv.style.width) / parseFloat(cv.style.height) - cv.width / cv.height) > .02) fit(); }, 500);
    var data = null, eng = false, started = false;
    function ready() { if (data && eng) { go.textContent = "Press any key or click to start"; window.GN_READY = true; } }
    function bad() { go.textContent = "Couldn't download the game. Close it and try again."; }
    fetch(at("game.love")).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); }).then(function (b) { data = new Uint8Array(b); ready(); }).catch(bad);
    var s = document.createElement("script"); s.src = at("../engine/love.js"); s.onload = function () { eng = true; ready(); }; s.onerror = bad; document.head.appendChild(s);
    function run() {
        if (started || !data || !eng) return; started = true; start.hidden = true; cv.focus();
        window.Love({
            arguments: ["./game.love"], INITIAL_MEMORY: G.mem || 100663296, canvas: cv,
            locateFile: function (p) { return at("../engine/" + p); },
            preRun: [function (M) { M.FS_createDataFile("/", "game.love", data, true, false, true); }],
            print: function (t) { if (window.GN_LOG) window.GN_LOG.push(t); }, printErr: function (t) { if (window.GN_LOG) window.GN_LOG.push("E " + t); }
        });
    }
    start.addEventListener("click", run);
    addEventListener("keydown", function (e) { if (!started && e.key !== "Tab" && e.key !== "Escape") { e.preventDefault(); run(); } else if (/^(Arrow|Space|Page|Home|End|F5$|Backspace|Tab)/.test(e.code)) e.preventDefault(); });
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    window.focus();
})();
