# solidrock (from row 189): python3 -I apply.py <game folder>   exact text, all or nothing, safe to run twice
import sys,os
d=sys.argv[1]; F={}
def r(f,a,b):
    p=os.path.join(d,f); s=F.get(f) or open(p).read()
    if b in s: F[f]=s; return
    assert s.count(a)==1,(f,s.count(a),a[:60]); F[f]=s.replace(a,b)
r('world.js',"const isl = { x, y, z, R, group,","const isl = { x, y, z, R, depth, group,")
r('main.js',"p.y > i.y + 1 || p.y < i.y - i.R * .9) continue; const lim = i.outline(Math.atan2(dzz, dx)) * (1.16 + .02 * (p.y - i.y) / i.R) + .5; ","p.y > i.y + 1 || p.y < i.y - (ROCK ? Math.max(i.R * .9, i.depth || 0) : i.R * .9)) continue; const lim = p.y < i.y - i.R * .9 ? 0 : i.outline(Math.atan2(dzz, dx)) * (1.16 + .02 * (p.y - i.y) / i.R) + .5; ")
r('main.js',"if (r < lim) { const q = Math.min(lim - r, 9 * dt) / Math.max(r, .01); p.x += dx * q; p.z += dzz * q; } }","if (r < lim) { const q = Math.min(lim - r, 9 * dt) / Math.max(r, .01); p.x += dx * q; p.z += dzz * q; } if (ROCK && i.depth && r > .5) { /* the rock itself is solid: gliding into a cliff he slides along it instead of sinking in. Its body narrows downward, so the open air under a rim stays open */ const k = clamp(Math.pow(clamp((i.y - .6 - p.y) / (i.depth * .85 + 1.5)), .87)), body = i.outline(Math.atan2(dzz, dx)) * Math.pow(1 - k, .72) * .98 + .35, nx = dx / r, nz = dzz / r, r2 = Math.hypot(p.x - i.x, p.z - i.z); if (r2 < body) { const out = Math.min(body - r2, 45 * dt); p.x += nx * out; p.z += nz * out; const vn = v.x * nx + v.z * nz; if (vn < 0) { v.x -= vn * nx; v.z -= vn * nz; } } } }")
r('main.js',"/* ---------- camera ---------- */","const ROCK = window.HELD && HELD.solidrock;\n/* ---------- camera ---------- */")
p=os.path.join(d,'index.html'); s=open(p).read()
if 'solidrock' not in s: assert s.count('Object.assign({ ')==1; F['index.html']=s.replace('Object.assign({ ','Object.assign({ solidrock: 1, ')
for f,s in F.items(): open(os.path.join(d,f),'w').write(s)
print('solidrock applied')
