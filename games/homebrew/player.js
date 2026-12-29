// Starts a homebrew game (GN_ROM: file, console, name, parts) in the shared emulator folder.
// ROMs over jsDelivr's 20 MB limit are kept in pieces and joined here.
(function () {
    var R = window.GN_ROM, at = function (p) { return new URL(p, document.baseURI).href; };
    window.EJS_player = "#game";
    window.EJS_core = R.core;
    window.EJS_gameName = R.name;
    window.EJS_gameID = R.id;
    window.EJS_pathtodata = at("../emulator/");
    window.EJS_startOnLoaded = true;
    window.EJS_threads = false;
    window.EJS_color = "#e11d48";
    window.EJS_backgroundColor = "#111";
    window.EJS_volume = 0.5;
    window.EJS_language = "en-US";
    window.EJS_disableAutoLang = false;
    window.EJS_Buttons = { netplay: false, cacheManager: false, contextMenu: false };
    function start(url) {
        window.EJS_gameUrl = url;
        var s = document.createElement("script");
        s.src = at("../emulator/loader.js");
        document.body.appendChild(s);
    }
    if (!R.parts) return start(at(R.file));
    var all = [];
    for (var i = 0; i < R.parts; i++) all.push(fetch(at(R.file + ".part" + i)).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); }));
    Promise.all(all).then(function (b) { start(URL.createObjectURL(new File(b, R.file))); })
        .catch(function () { document.getElementById("game").textContent = "Couldn't download the game. Close it and try again."; });
})();
