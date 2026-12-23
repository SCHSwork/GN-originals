"""Lay out 64-bit Wine for GN 2.0's Recompilers page, as files jsDelivr serves.

    python3 publish-wine.py WINE64.TAR WINE64-LAZY.JSON DIST PFX OUT

WINE64.TAR and WINE64-LAZY.JSON are stellite-gex's test/fixtures/wine/pack.py
output: the small files in the tar, each bigger file a lazy entry whose rel is
`dist/...` (under DIST) or `pfx/...` (under PFX). OUT gets:

  wine64.tar          the tar
  wine64-lazy.json    the list, its base made relative (`./`)
  dist/..., pfx/...   only the lazy files (the rest of the dist is in the tar)
  parts.json          { rel: [size, parts] } for each file split in pieces

jsDelivr serves files up to 20 MiB, so any file over PART bytes is cut into
`NAME.part000`, `NAME.part001`, ... and left out whole; the page's service
worker joins them again (and answers part-of-file requests from them).
"""
import json, os, shutil, sys

PART = 19 * 1024 * 1024
tar_in, lazy_in, dist, pfx, out = sys.argv[1:6]
roots = {'dist': os.path.realpath(dist), 'pfx': os.path.realpath(pfx)}
os.makedirs(out, exist_ok=True)
parts = {}


def put(src, rel):
    size = os.path.getsize(src)
    dst = os.path.join(out, rel)
    os.makedirs(os.path.dirname(dst) or out, exist_ok=True)
    if size <= PART:
        shutil.copyfile(src, dst)
        return
    n = 0
    with open(src, 'rb') as f:
        while True:
            chunk = f.read(PART)
            if not chunk:
                break
            with open(f'{dst}.part{n:03d}', 'wb') as p:
                p.write(chunk)
            n += 1
    parts[rel] = [size, n]


put(tar_in, 'wine64.tar')
lazy = json.load(open(lazy_in))
for entry in lazy['files']:
    rel = entry[2]
    top, _, rest = rel.partition('/')
    if top not in roots:
        sys.exit(f'publish-wine: a lazy file outside dist/ and pfx/: {rel}')
    put(os.path.join(roots[top], rest), rel)
# The list sits beside the files it names
lazy['base'] = './'
json.dump(lazy, open(os.path.join(out, 'wine64-lazy.json'), 'w'), separators=(',', ':'))
json.dump(parts, open(os.path.join(out, 'parts.json'), 'w'), indent=0)

total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs)
print(f'publish-wine: {len(lazy["files"])} lazy files, {len(parts)} split, '
      f'tar {os.path.getsize(tar_in) / 1048576:.0f} MiB, {total / 1048576:.0f} MiB in all')
