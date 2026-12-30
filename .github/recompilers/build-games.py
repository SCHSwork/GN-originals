#!/usr/bin/env python3
"""Builds the recompilers-games branch: the ready-to-play games of GN 2.0's
Recompilers page (SCHSwork/math recompilers/games.json).

  build-games.py WINE_BRANCH_CHECKOUT OUT [DOWNLOAD_CACHE]
  build-games.py --only ID,ID,... OUT [DOWNLOAD_CACHE]   (no Wine files, those games only)

Only games whose licenses allow sharing them. Each is the project's own
unchanged Windows download, checked by sha256, laid out as
/pfx/drive_c/<dir>/ in <id>.tar.gz with its license files. Files over
19 MiB are split (NAME.part000...; parts.json), as publish-wine.py does.
Also: wine-loader.tar.gz and wine-lazy.json (Wine's lazy list without the
loader, which the engine needs in a tar). The games in OWN are big, so each
goes in OUT/../<id>/ for a branch of its own (recompilers-game-<id>): jsDelivr
turns away a commit over 150 MB. The games in SETS share a branch per set
(recompilers-<set>, OUT/../<set>/), each kept under that size. The page's service
worker knows which commit has which game (OWN_SHA) and unpacks the .tar.gz
(recompilers/sw.js). An .msi needs msiextract (msitools), an installer .exe 7z
(p7zip-full): they are only unpacked. Nothing downloaded is ever run here.
"""
import gzip, hashlib, io, json, os, subprocess, sys, tarfile, tempfile, urllib.request, zipfile

GAMES = {
  "doom": ("Freedoom", [
    ("https://github.com/chocolate-doom/chocolate-doom/releases/download/chocolate-doom-3.1.0/chocolate-doom-3.1.0-win64.zip", "", ""),
    ("https://github.com/freedoom/freedoom/releases/download/v0.13.0/freedoom-0.13.0.zip", "freedoom-0.13.0/", r"\.pdf$|NEWS|README"),
  ]),
  "powder": ("Powder Toy", [("https://powdertoy.co.uk/Download/powder-win64.zip", "", "")]),
  "brogue": ("Brogue", [("https://github.com/tmewett/BrogueCE/releases/download/v1.15.1/BrogueCE-1.15.1-windows-x86_64.zip", "BrogueCE-windows/", "")]),
  "angband": ("Angband", [("https://github.com/angband/angband/releases/download/4.2.5/angband-4.2.5-win.zip", "Angband-4.2.5/", "")]),
  "nethack": ("NetHack", [("https://www.nethack.org/download/3.6.7/nethack-367-win-x86.zip", "", "")]),
  "cdogs": ("C-Dogs", [("https://github.com/cxong/cdogs-sdl/releases/download/2.1.0/C-Dogs.SDL-2.1.0-win32.zip", "C-Dogs.SDL-2.1.0-win32/", r"cdogs-sdl-editor")]),
  "openttd": ("OpenTTD", [
    ("https://cdn.openttd.org/openttd-releases/14.1/openttd-14.1-windows-win64.zip", "openttd-14.1-windows-win64/", ""),
    ("https://cdn.openttd.org/opengfx-releases/7.1/opengfx-7.1-all.zip", "", "", "baseset/"),
  ]),
  # Engines only: EA opened the code (GPL-3.0), not the game's own files, which
  # players add from their copy (games.json "bring"). The "latest" release moves:
  # when it's gone, take the newest build and its License.txt.
  "redalert": ("Red Alert", [("https://github.com/TheAssemblyArmada/Vanilla-Conquer/releases/download/latest/vanilla-conquer-release-win-msvc-x86_64-9103a8e.zip", "", r"vanillatd"), ("https://raw.githubusercontent.com/TheAssemblyArmada/Vanilla-Conquer/9103a8e5aa9189ac222b74b5e439d0ae2c4fc39a/License.txt", None, "")]),
  "tiberiandawn": ("Tiberian Dawn", [("https://github.com/TheAssemblyArmada/Vanilla-Conquer/releases/download/latest/vanilla-conquer-release-win-msvc-x86_64-9103a8e.zip", "", r"vanillara"), ("https://raw.githubusercontent.com/TheAssemblyArmada/Vanilla-Conquer/9103a8e5aa9189ac222b74b5e439d0ae2c4fc39a/License.txt", None, "")]),
  # LibreQuake: free levels, monsters and art for the Quake engine (BSD-3-Clause)
  "quake": ("Quake", [
    ("https://downloads.sourceforge.net/project/quakespasm/Windows/quakespasm-0.96.3_win64.zip", "quakespasm-0.96.3_win64/", r"-sdl12\.exe$|^SDL\.dll$"),
    ("https://github.com/lavenderdotpet/LibreQuake/releases/download/v0.09-beta/full.zip", "full/", r"^id1/(maps|music)/|\.cfg$"),
  ]),
  # The story (both worlds), without the bonus worlds and the forest's music (70 MB)
  "supertux": ("SuperTux", [
    ("https://github.com/SuperTux/supertux/releases/download/v0.6.3/SuperTux-v0.6.3-win64.msi", "SuperTux/", r"^(include|lib|share)/|^doc/(?!LICENSE)|^data/music/forest/|^data/levels/(bonus\d|christmas2016|community2016|halloween2014|revenge_in_redmond)/"),
  ]),
  # Pangea Software's 3D Mac games, given away (CC BY-NC-SA 4.0) and ported by Iliyas Jorio
  "nanosaur": ("Nanosaur", [("https://github.com/jorio/Nanosaur/releases/download/v1.4.4/Nanosaur-1.4.4-windows-x64.zip", "Nanosaur-1.4.4/", r"\.pdb$|^Documentation/")]),
  "bugdom": ("Bugdom", [("https://github.com/jorio/Bugdom/releases/download/1.3.4/Bugdom-1.3.4-windows-x64.zip", "Bugdom-1.3.4/", r"\.pdb$|^Documentation/")]),
  "ottomatic": ("Otto Matic", [("https://github.com/jorio/OttoMatic/releases/download/4.0.1/OttoMatic-4.0.1-windows-x64.zip", "OttoMatic-4.0.1/", r"\.pdb$|^Documentation/")]),
  "cromagrally": ("Cro-Mag Rally", [("https://github.com/jorio/CroMagRally/releases/download/3.0.1/CroMagRally-3.0.1-windows-x64.zip", "CroMagRally-3.0.1/", r"\.pdb$|^Documentation/")]),
  "mightymike": ("Mighty Mike", [("https://github.com/jorio/MightyMike/releases/download/v3.0.2/MightyMike-3.0.2-windows-x64-hotfix.zip", "MightyMike-3.0.2/", r"\.pdb$|^Documentation/")]),
  # Kenta Cho's shooters: one card, a folder each
  "abagames": ("ABA Games", [(f"https://abagames.sakura.ne.jp/windows/{z}.zip", f"{d}/", r"^(src|import|lib|resource)/|\.bat$|build\.xml$|SDL_d\.dll$|readme(_jp)?\.txt$|\.gitignore", f"{d}/") for z, d in
    (("tt0_22", "tt"), ("rr0_24", "rr"), ("tf0_21", "tf"), ("p47_0_21", "p47"), ("noiz2sa0_52", "noiz2sa"), ("gr0_15", "gr"), ("ttn0_3", "ttn"), ("mcd0_11", "mcd"), ("a7xpg0_11", "a7xpg"))]),
  "blobby": ("Blobby Volley 2", [("https://downloads.sourceforge.net/project/blobby/Blobby%20Volley%202%20%28Win32%29/1.1/blobby2-win32-1.1.zip", "blobby-1.1/", r"^doc/|blobby-server")]),
  "lbreakout": ("LBreakoutHD", [("https://downloads.sourceforge.net/project/lgames/lbreakouthd/lbreakouthd-1.2-win64.zip", "lbreakouthd-1.2/", "")]),
  "crawl": ("Dungeon Crawl", [("https://github.com/crawl/crawl/releases/download/0.35.0/dcss-0.35.0-win32-tiles.zip", "stone_soup-tiles-0.35/", "")]),
  "luanti": ("Luanti", [
    ("https://github.com/luanti-org/luanti/releases/download/5.18.1/luanti-5.18.1-win64.zip", "luanti-5.18.1-win64/", r"^locale/|^doc/(?!LICENSE)"),
  ]),
  # Tyrian itself is freeware since 2004 (licenses/Tyrian.txt); this download has it
  "tyrian": ("OpenTyrian", [("https://github.com/opentyrian/opentyrian/releases/download/v2.1.20260913/opentyrian-v2.1.20260913-windows-x86_64.zip", "opentyrian/", "")]),
  "xmoto": ("X-Moto", [("https://github.com/xmoto/xmoto/releases/download/v0.6.3/xmoto-0.6.3-win32.zip", "xmoto-0.6.3/", r"^share/locale/")]),
  "opensurge": ("Open Surge", [("https://github.com/alemart/opensurge/releases/download/v0.6.1.3/opensurge-0.6.1.3-windows.zip", "opensurge-0.6.1.3-windows/", r"^src/|^screenshots/|CMakeLists")]),
  "neverball": ("Neverball", [("https://neverball.org/neverball-1.6.0.zip", "neverball-1.6.0/", r"^(\.tx|dist|NeverballPack)/|^(curve|mapc)\.exe$|^data/ball/octocat/")]),
  "sopwith": ("Sopwith", [("https://github.com/fragglet/sdl-sopwith/releases/download/sdl-sopwith-2.9.0/sdl-sopwith-2.9.0-win32.zip", "", "")]),
  "lugaru": ("Lugaru", [("https://github.com/osslugaru/lugaru/releases/download/1.2/Lugaru-1.2-Windows64.zip", "Lugaru-1.2-Windows64/", "")]),
  "armagetron": ("Armagetron Advanced", [("https://launchpad.net/armagetronad/0.2.9/0.2.9.3.1/+download/armagetronad-0.2.9.3.1.win32.exe", "", r"^\$PLUGINSDIR|[Uu]ninst")]),
  # ScummVM (one download, "uses" in games.json) and the adventure games its
  # makers gave it to share: each readme allows free distribution with its notices.
  # 2.0.0 is the last small one: today's .exe is 209 MB
  "scummvm": ("ScummVM", [("https://downloads.scummvm.org/frs/scummvm/2.0.0/scummvm-2.0.0-win32.zip", "scummvm-2.0.0-win32/", r"NEWS|NEUES|LIESMICH|PrectiMe|LasMig|Schnell|Demarr|Snabb|Hurtig|Inicio|GuidaR|migration")]),
  "steelsky": ("Beneath a Steel Sky", [("https://downloads.scummvm.org/frs/extras/Beneath%20a%20Steel%20Sky/BASS-Floppy-1.3.zip", "", "")]),
  "amazonqueen": ("Flight of the Amazon Queen", [("https://downloads.scummvm.org/frs/extras/Flight%20of%20the%20Amazon%20Queen/FOTAQ_Floppy.zip", "FOTAQ_Floppy/", "")]),
  "lure": ("Lure of the Temptress", [("https://downloads.scummvm.org/frs/extras/Lure%20of%20the%20Temptress/lure-1.1.zip", "lure/", "")]),
  "drascula": ("Drascula", [("https://downloads.scummvm.org/frs/extras/Drascula_%20The%20Vampire%20Strikes%20Back/drascula-1.0.zip", "", "")]),
  "nippon": ("Nippon Safes", [("https://downloads.scummvm.org/frs/extras/Nippon%20Safes/nippon-1.0.zip", "", "")]),
  "soltys": ("Soltys", [("https://downloads.scummvm.org/frs/extras/Soltys/soltys-en-v1.0.zip", "", "")]),
  "sfinx": ("Sfinx", [("https://downloads.scummvm.org/frs/extras/Sfinx/sfinx-en-v1.1.zip", "sfinx-en-v1.1/", "")]),
  "puzzles": ("Puzzles", [("https://www.chiark.greenend.org.uk/~sgtatham/puzzles/puzzles.zip", "", r"\.(hlp|cnt)$")]),
}
# The one change made to a program itself. Kenta Cho's D games (BSD license) were
# built with a compiler whose startup code uses JCXZ (67 E3), which the page's
# engine doesn't know (it stops with "illegal instruction"), and FNDISI. With the 67 turned
# into a NOP (90) it's JECXZ, which tests the whole counter: the same thing here.
# {game: (file names, old bytes, new bytes, how many in each file)}: any other
# count stops the build.
DMD = [(b"\x67\xe3\x10\x33\xc0\xfc\xf3\xaa", b"\x90\xe3\x10\x33\xc0\xfc\xf3\xaa", 1), (b"\x67\xe3\x0c\x87\xdb\xd1\xe8", b"\x90\xe3\x0c\x87\xdb\xd1\xe8", 1),
  # FNDISI, which has done nothing since the 80287 -> two NOPs
  (b"\xdb\xe1\x9b\xd9\x3d", b"\x90\x90\x9b\xd9\x3d", 1)]
PATCH = {"abagames": (r"^(tt|tf|p47|gr|ttn|mcd|a7xpg)/[a-z0-9]+\.exe$", DMD)}
# Settings files GN 2.0 adds to a game (nothing else in it is changed)
EXTRA = {
  # No update checks (its updater, WinSparkle, is never asked)
  "scummvm": {"scummvm.ini": "[scummvm]\r\nupdates_check=0\r\nversioninfo=2.0.0\r\nfullscreen=false\r\nsubtitles=true\r\n"},
}
SUMS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.sha256.json"))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.sha256.json")) else {}
PART = 19 * 1024 * 1024
OWN = ("quake", "supertux")
# Which branch each of the later games goes in: recompilers-<set>
SETS = {
  "games-2": ("sopwith", "tyrian", "lbreakout"),
  "games-3": ("scummvm", "steelsky", "amazonqueen", "lure", "nippon", "soltys", "bugdom", "opensurge"),
  "games-4": ("abagames", "armagetron", "mightymike", "nanosaur", "crawl"),
  # Not on the page yet: not seen being played (xmoto never showed a window).
  # Built only when asked for by name (--only)
  "trial-1": ("blobby", "drascula", "sfinx", "luanti", "xmoto"),
  "trial-2": ("neverball", "lugaru"),
  "trial-3": ("ottomatic",),
  "trial-4": ("cromagrally",),
}
SET_OF = {g: s for s, ids in SETS.items() for g in ids}
only = None
argv = sys.argv[1:]
if argv[0] == "--only": only = argv[1].split(","); argv = [None] + argv[2:]
wine, out = argv[0], argv[1]
cache = argv[2] if len(argv) > 2 else os.path.join(out, "..", "games-dl")
os.makedirs(out, exist_ok=True); os.makedirs(cache, exist_ok=True)
import re
from urllib.parse import unquote, urlsplit
parts, seen = {}, {}

def download(url):
    f = os.path.join(cache, unquote(urlsplit(url).path).rsplit("/", 1)[1])
    if not os.path.exists(f):
        # SourceForge answers a browser with a web page instead of the file
        req = urllib.request.Request(url, headers={"User-Agent": "gn2-build/1" if "sourceforge.net/" in url else "Mozilla/5.0 (GN 2.0 build)"})
        with urllib.request.urlopen(req) as r: data = r.read()
        open(f, "wb").write(data)
    data = open(f, "rb").read(); digest = hashlib.sha256(data).hexdigest(); seen[url] = digest
    if url in SUMS and SUMS[url] != digest: sys.exit(f"{url}: sha256 is {digest}, expected {SUMS[url]}")
    return data

def pack(name, files, out=out, parts=parts):
    """files: {path: (bytes, mode)} -> NAME.tar.gz, split when it is big"""
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w", format=tarfile.PAX_FORMAT) as t:
        dirs = sorted({"/".join(p.split("/")[:i]) for p in files for i in range(1, p.count("/") + 1)})
        for d in dirs:
            if d in ("pfx", "pfx/drive_c") or d.startswith("wine64"): continue
            i = tarfile.TarInfo(d); i.type = tarfile.DIRTYPE; i.mode = 0o755; i.mtime = 1700000000; t.addfile(i)
        for p in sorted(files):
            data, mode = files[p]
            i = tarfile.TarInfo(p); i.size = len(data); i.mode = mode; i.mtime = 1700000000; t.addfile(i, io.BytesIO(data))
    z = gzip.compress(buf.getvalue(), 9, mtime=0)
    rel = name + ".tar.gz"
    if len(z) <= PART: open(os.path.join(out, rel), "wb").write(z)
    else:
        n = -(-len(z) // PART); parts[rel] = [len(z), n]
        for k in range(n): open(os.path.join(out, f"{rel}.part{k:03d}"), "wb").write(z[k * PART:(k + 1) * PART])
    print(f"{rel}: {len(z) / 1048576:.1f} MB ({len(buf.getvalue()) / 1048576:.0f} MB unpacked)")

def walk(root, skip):
    for at, _, names in os.walk(root):
        for n in names:
            rel = os.path.relpath(os.path.join(at, n), root)
            if not (skip and re.search(skip, rel)) and not os.path.islink(os.path.join(at, n)): yield rel, open(os.path.join(at, n), "rb").read()

def entries(data, strip, skip):
    if data[:2] == b"MZ":  # an installer: unpacked, not run
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, "a.exe"), "wb").write(data)
            subprocess.run(["7z", "x", "-y", "-o" + os.path.join(d, "x"), os.path.join(d, "a.exe")], check=True, stdout=subprocess.DEVNULL)
            yield from walk(os.path.join(d, "x", strip), skip)
        return
    if data[:4] == b"\xd0\xcf\x11\xe0":  # an .msi
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, "a.msi"), "wb").write(data)
            subprocess.run(["msiextract", "-C", os.path.join(d, "x"), os.path.join(d, "a.msi")], check=True, stdout=subprocess.DEVNULL)
            yield from walk(os.path.join(d, "x", strip), skip)
        return
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for i in z.infolist():
            if i.is_dir() or (strip and not i.filename.startswith(strip)): continue
            rel = i.filename[len(strip):]
            if ".." in rel.split("/") or (skip and re.search(skip, rel)): continue
            yield rel, z.read(i)

set_parts, set_seen = {s: {} for s in SETS}, {s: {} for s in SETS}
for gid, (folder, sources) in GAMES.items():
    if gid not in only if only else SET_OF.get(gid, "").startswith("trial-"): continue
    files = {}
    for url, strip, skip, *sub in sources:
        for rel, data in ([(url.rsplit("/", 1)[1], download(url))] if strip is None else entries(download(url), strip, skip)):
            base = f"pfx/drive_c/{folder}/" + (sub[0] if sub else "")
            if rel in ("COPYING.txt", "CREDITS.txt") and len(sources) > 1: rel = "Freedoom-" + rel
            if gid in PATCH and re.search(PATCH[gid][0], (sub[0] if sub else "") + rel):
                for old, new, n in PATCH[gid][1]:
                    if data.count(old) != n: sys.exit(f"{gid} {rel}: {data.count(old)} places to patch, expected {n}")
                    data = data.replace(old, new)
            files[base + rel] = (data, 0o644)
    for rel, text in EXTRA.get(gid, {}).items(): files[f"pfx/drive_c/{folder}/{rel}"] = (text.encode(), 0o644)
    if gid in OWN:
        own, own_parts = os.path.join(out, "..", gid), {}
        os.makedirs(own, exist_ok=True)
        pack(gid, files, own, own_parts)
        json.dump(own_parts, open(os.path.join(own, "parts.json"), "w"))
        json.dump({u[0]: seen[u[0]] for u in sources}, open(os.path.join(own, "SOURCES.json"), "w"), indent=1)
        continue
    if gid in SET_OF:
        name = SET_OF[gid]
        at = os.path.join(out, "..", name)
        os.makedirs(at, exist_ok=True)
        pack(gid, files, at, set_parts[name])
        set_seen[name].update({u[0]: seen[u[0]] for u in sources})
        continue
    pack(gid, files)

for name in SETS:  # each set's own parts.json; with --only, the other games' entries stay
    at = os.path.join(out, "..", name)
    if not os.path.isdir(at): continue
    for f, now in (("parts.json", set_parts[name]), ("SOURCES.json", set_seen[name])):
        was = json.load(open(os.path.join(at, f))) if only and os.path.exists(os.path.join(at, f)) else {}
        for g in only or ():
            if f == "parts.json": was.pop(g + ".tar.gz", None)
        json.dump({**was, **now}, open(os.path.join(at, f), "w"), indent=1)
    print(f"{name}: {sum(os.path.getsize(os.path.join(at, x)) for x in os.listdir(at)) / 1048576:.0f} MB in all")
if only: sys.exit()

lazy = json.load(open(os.path.join(wine, "wine64-lazy.json")))
LOADER = "/wine64/lib/wine/x86_64-unix/wine"
entry = next(f for f in lazy["files"] if f[0] == LOADER)
pack("wine-loader", {LOADER[1:]: (open(os.path.join(wine, entry[2]), "rb").read(), 0o755)})
lazy["base"] = "../wine/"; lazy["files"] = [f for f in lazy["files"] if f[0] != LOADER]
json.dump(lazy, open(os.path.join(out, "wine-lazy.json"), "w"))
json.dump(parts, open(os.path.join(out, "parts.json"), "w"))
json.dump(seen, open(os.path.join(out, "SOURCES.json"), "w"), indent=1)
