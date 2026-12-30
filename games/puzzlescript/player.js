// Shows one PuzzleScript game (window.GN_PS: id, title) with the shared engine. Nothing here talks to another site.
(function () {
    var G = window.GN_PS, at = function (p) { return new URL(p, document.baseURI).href; };
    window.GN_SAVE = "gn-puzzlescript-" + G.id;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = at("../engine/player.css"); document.head.appendChild(l);
    document.body.className = "player-shell";
    document.body.innerHTML = '<header class="player-toolbar" id="playerToolbar" aria-label="Game controls"><div class="player-identity"><h1 id="gametitle"></h1></div></header>' +
        '<div class="gameContainer"><canvas id="gameCanvas"></canvas></div><span id="errormessage" style="color:#f66" role="alert"></span>' +
        '<div class="footer-links"><span>Arrow keys: move &nbsp;|&nbsp; X or Space: action &nbsp;|&nbsp; Z: undo &nbsp;|&nbsp; R: restart the level &nbsp;|&nbsp; Esc: menu</span></div>';
    document.getElementById("gametitle").textContent = G.title;
    var src = null, ready = false;
    function go() { if (src === null || !ready) return; window.focus(); window.GN_START(src); window.GN_READY = true; }
    function bad() { document.getElementById("errormessage").textContent = "Couldn't download the game. Close it and try again."; }
    fetch(at("game.txt")).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(function (t) { src = t; go(); }).catch(bad);
    var s = document.createElement("script"); s.src = at("../engine/engine.js"); s.onload = function () { ready = true; go(); }; s.onerror = bad; document.head.appendChild(s);
})();
