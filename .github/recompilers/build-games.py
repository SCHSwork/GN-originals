#!/usr/bin/env python3
"""Builds the recompilers-games branch: the ready-to-play games of GN 2.0's
Recompilers page (SCHSwork/math recompilers/games.json).

  build-games.py WINE_BRANCH_CHECKOUT OUT [DOWNLOAD_CACHE]

Only games whose licenses allow sharing them. Each is the project's own
unchanged Windows download, checked by sha256, laid out as
/pfx/drive_c/<dir>/ in <id>.tar.gz with its license files. Files over
19 MiB are split (NAME.part000...; parts.json), as publish-wine.py does.
Also: wine-loader.tar.gz and wine-lazy.json (Wine's lazy list without the
loader, which the engine needs in a tar). The games in OWN are big, so each
goes in OUT/../<id>/ for a branch of its own (recompilers-game-<id>): jsDelivr
turns away a commit over 150 MB. An .msi needs msiextract (msitools). The page's service worker unpacks
the .tar.gz (recompilers/sw.js).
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
  "puzzles": ("Puzzles", [("https://www.chiark.greenend.org.uk/~sgtatham/puzzles/puzzles.zip", "", r"\.(hlp|cnt)$")]),
}
SUMS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.sha256.json"))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.sha256.json")) else {}
PART = 19 * 1024 * 1024
OWN = ("quake", "supertux")
wine, out = sys.argv[1], sys.argv[2]
cache = sys.argv[3] if len(sys.argv) > 3 else os.path.join(out, "..", "games-dl")
os.makedirs(out, exist_ok=True); os.makedirs(cache, exist_ok=True)
import re
parts, seen = {}, {}

def download(url):
    f = os.path.join(cache, url.rsplit("/", 1)[1])
    if not os.path.exists(f):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (GN 2.0 build)"})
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

def entries(data, strip, skip):
    if data[:4] == b"\xd0\xcf\x11\xe0":  # an .msi
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, "a.msi"), "wb").write(data)
            subprocess.run(["msiextract", "-C", os.path.join(d, "x"), os.path.join(d, "a.msi")], check=True, stdout=subprocess.DEVNULL)
            root = os.path.join(d, "x", strip)
            for at, _, names in os.walk(root):
                for n in names:
                    rel = os.path.relpath(os.path.join(at, n), root)
                    if not (skip and re.search(skip, rel)): yield rel, open(os.path.join(at, n), "rb").read()
        return
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for i in z.infolist():
            if i.is_dir() or (strip and not i.filename.startswith(strip)): continue
            rel = i.filename[len(strip):]
            if ".." in rel.split("/") or (skip and re.search(skip, rel)): continue
            yield rel, z.read(i)

for gid, (folder, sources) in GAMES.items():
    files = {}
    for url, strip, skip, *sub in sources:
        for rel, data in ([(url.rsplit("/", 1)[1], download(url))] if strip is None else entries(download(url), strip, skip)):
            base = f"pfx/drive_c/{folder}/" + (sub[0] if sub else "")
            if rel in ("COPYING.txt", "CREDITS.txt") and len(sources) > 1: rel = "Freedoom-" + rel
            files[base + rel] = (data, 0o644)
    if gid in OWN:
        own, own_parts = os.path.join(out, "..", gid), {}
        os.makedirs(own, exist_ok=True)
        pack(gid, files, own, own_parts)
        json.dump(own_parts, open(os.path.join(own, "parts.json"), "w"))
        json.dump({u[0]: seen[u[0]] for u in sources}, open(os.path.join(own, "SOURCES.json"), "w"), indent=1)
        continue
    pack(gid, files)

lazy = json.load(open(os.path.join(wine, "wine64-lazy.json")))
LOADER = "/wine64/lib/wine/x86_64-unix/wine"
entry = next(f for f in lazy["files"] if f[0] == LOADER)
pack("wine-loader", {LOADER[1:]: (open(os.path.join(wine, entry[2]), "rb").read(), 0o755)})
lazy["base"] = "../wine/"; lazy["files"] = [f for f in lazy["files"] if f[0] != LOADER]
json.dump(lazy, open(os.path.join(out, "wine-lazy.json"), "w"))
json.dump(parts, open(os.path.join(out, "parts.json"), "w"))
json.dump(seen, open(os.path.join(out, "SOURCES.json"), "w"), indent=1)
