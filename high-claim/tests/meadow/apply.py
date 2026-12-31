#!/usr/bin/env python3
"""python3 apply.py <game folder> : puts meadow.js in. Safe to run twice. Works with or without canopy.js."""
import sys,os,re,shutil
d=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__)); p=lambda f:os.path.join(d,f)
s=open(p('world.js')).read()
def r(a,b):
    global s
    if b in s: return
    assert s.count(a)==1,('not found once in world.js:',a); s=s.replace(a,b)
r("last = scatterOne(geo, mat, keep.concat(l.filter((o, i) => !(i % 2))), cast, depth, parent, far);","last = scatterOne(geo, mat, tidyCells(keep).concat(tidyCells(l.filter((o, i) => !(i % 2)))), cast, depth, parent, far);")
r("else last = scatterOne(geo, mat, l, cast, depth, parent, far);","else last = scatterOne(geo, mat, tidyCells(l), cast, depth, parent, far);")
if 'const SCATTER = []' not in s:
    r("const farPatches = [];","""const SCATTER = []; // every scattered patch, for meadow.js, which draws all patches of one kind together
const tidyCells = l => l.map(o => [Math.floor(o.x / 5) * 4096 + Math.floor(o.z / 5), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]); // the places in a patch in order of 5 m squares of ground, so meadow.js can leave out a square at a time
const farPatches = [];""")
r("function patchStep(m, keep, thin) {\n","function patchStep(m, keep, thin) { if (m.userData.scat) Object.assign(m.userData.scat, { keep, thin });\n")
r("parent.add(m); if (far) farPatches.push(","parent.add(m); if (parent === scene) SCATTER.push(m.userData.scat = { m, mat, keep: list.length, thin: 0 }); if (far) farPatches.push(")
open(p('world.js'),'w').write(s)
h=open(p('index.html')).read()
if 'meadow.js' not in h:
    h,n=re.subn(r'(<script src="seethru\.js(\?v=\d+)?"></script>)',lambda m:m.group(1)+'<script src="meadow.js%s"></script>'%(m.group(2) or ''),h); assert n==1; open(p('index.html'),'w').write(h)
shutil.copy(os.path.join(here,'meadow.js'),p('meadow.js')); print('meadow in',d)
