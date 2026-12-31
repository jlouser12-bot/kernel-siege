# fullyard (row 232): python3 -I apply.py <game folder>   exact text, all or nothing, safe to run twice. No switch: fixes only.
import sys,os
d=sys.argv[1]; F={}
def r(f,a,b):
    p=os.path.join(d,f); s=F.get(f) or open(p).read()
    if b in s: F[f]=s; return
    assert s.count(a)==1,(f,s.count(a),a[:60]); F[f]=s.replace(a,b)
# a piece of ore that stood in the yard on the title screen (a planted garden bed) was stored in the small form of slim.js; the crate and the barge read
# those lists as plain numbers, drew it tens of thousands of times too bright, and the glow made the whole picture dark
r('game.js',"it.glow ? .8 : (id.includes('ore') ? .12 : 0));","it.glow ? .8 : (id.includes('ore') ? .12 : 0)); chunkGeo[id].userData.noWeld = true; /* haul.js, cargo.js and others read these lists: they stay full numbers */")
# the same for the ores that later files bring or reshape (ice.js, ruins.js, shoals): marked in one go just before the world is packed
r('slim.js',"weldScene = function () { const r = old.apply(this, arguments);","weldScene = function () { if (typeof chunkGeo !== 'undefined') for (const k in chunkGeo) chunkGeo[k].userData.noWeld = true; /* the crate, the barge and others read these lists as plain numbers */ const r = old.apply(this, arguments);")
if 'noWeld = true; /* join()' not in open(os.path.join(d,'mill.js')).read() and 'list.length > 1 ? T.mergeGeometries(list) : list[0];' in open(os.path.join(d,'mill.js')).read(): # only where mill.js has not been mended already
  # the corner saver could reach a mill part while it was still going up; joining the parts then failed and nothing was drawn any more
  r('mill.js',"mk = (geo, mat = MAT.prop) => { const m = new T.Mesh(geo, mat);","mk = (geo, mat = MAT.prop) => { geo.userData.noWeld = true; /* join() needs all parts of one kind */ const m = new T.Mesh(geo, mat);")
  r('mill.js',"mTower.geometry = list.length > 1 ? T.mergeGeometries(list) : list[0];","mTower.geometry = list.length > 1 ? T.mergeGeometries(list) || list[0] : list[0];")
for f,s in F.items(): open(os.path.join(d,f),'w').write(s)
print('fullyard applied')
