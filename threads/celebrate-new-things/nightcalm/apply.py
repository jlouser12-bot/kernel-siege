# nightcalm: python3 apply.py <game folder>   safe to run twice
import sys,os,re,shutil
d=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__))
if os.path.exists(os.path.join(here,'nightcalm.js')): shutil.copy(os.path.join(here,'nightcalm.js'),os.path.join(d,'nightcalm.js'))
p=os.path.join(d,'game.js'); s=open(p).read()
if 'HELD.nightcalm' not in s:
    a="clamp((v.y - y) / h)), .5)); colliders.push({ x, z, r: .4, y0: y - 1, y1: y + h }); }"; assert s.count(a)==1
    s=s.replace(a,"clamp((v.y - y) / h) * (NC ? .6 : 1)), NC ? .07 : .5)); if (NC) for (const f of [.42, .62, .8]) { const r = lerp(.34, .16, f) + .012, b = CYL(r - .006, r + .006, .07, 6); b.translate(0, h * (f - .5), 0); P.push(paint(move(b, x, y + h / 2 - .2, z, Math.cos(a) * .07, a, Math.sin(a) * .07), teal, .42)); } colliders.push({ x, z, r: .4, y0: y - 1, y1: y + h }); }")
    a="  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .3, [x, y, z] = at(crest3,"; assert s.count(a)==1
    s=s.replace(a,"  const NC = !!(window.HELD && HELD.nightcalm); /* the stones burnt flat white at night: now they are stone, with three bright rings that sing */\n"+a)
    a="lerp(snow, clamp((v.y - y) / 5)), .25)); colliders.push({ x: x + s * 2.5"; assert s.count(a)==1
    s=s.replace(a,"lerp(snow, clamp((v.y - y) / 5) * (window.HELD && HELD.nightcalm ? .55 : 1)), window.HELD && HELD.nightcalm ? .04 : .25)); colliders.push({ x: x + s * 2.5")
    a="c.copy(teal).lerp(pale, .4), 1.1), paint(move(CYL(.02, .02, .8, 4), x, y + 3.4, z), stone)"; assert s.count(a)==1
    s=s.replace(a,a.replace('1.1)','NC ? .5 : 1.1)'))
    open(p,'w').write(s)
s=open(p).read()
if 'stand in the ground' not in s: # second step, after the looks check: a dark foot and a few stones round each singing stone
    a="colliders.push({ x, z, r: .4, y0: y - 1, y1: y + h }); }"; assert s.count(a)==1
    s=s.replace(a,"if (NC) { const g = P[P.length - 4], q = g.attributes.position, k = g.attributes.color; for (let j = 0; j < q.count; j++) { const u = .45 + .55 * smooth(-.05, .7, q.getY(j) - y); k.setXYZ(j, k.getX(j) * u, k.getY(j) * u, k.getZ(j) * u); } /* they stand in the ground: dark at the foot, a few stones packed round it */ for (let j = 0; j < 6; j++) { const b = j * 1.047 + i, r = .13 + hash3(i, j, 3) * .1, X = Math.cos(a) * 3.1 + Math.cos(b) * .42, Z = Math.sin(a) * 3.1 + Math.sin(b) * .42, w = at(crest3, X, Z); P.push(paint(move(rough(new T.IcosahedronGeometry(r, 1), .25, 3, i * 7 + j), w[0], w[1] + r * .2, w[2], 0, b, 0, 1.25, .75, 1), (v, c) => c.copy(stone).lerp(pale, clamp((v.y - w[1]) / .5) * .35))); } } "+a)
    open(p,'w').write(s)
p=os.path.join(d,'index.html'); s=open(p).read()
if 'nightcalm' not in s:
    m=re.search(r'<script src="main\.js[^"]*"></script>',s); s=s.replace(m[0],'<script src="nightcalm.js?v=1"></script>'+m[0]); s=s.replace('Object.assign({ ','Object.assign({ nightcalm: 1, ',1); open(p,'w').write(s)
print('nightcalm applied')
