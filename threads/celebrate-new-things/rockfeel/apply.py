# rockfeel: python3 -I apply.py <game folder>   safe to run twice
import sys,os,re,shutil
d=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__))
shutil.copy(os.path.join(here,'rockfeel.js'),os.path.join(d,'rockfeel.js'))
p=os.path.join(d,'minefeel.js'); s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
if 'rockFeel' not in s:
    r("if (window.HELD && window.HELD.ice && window.ICE) window.ICE.late();","if (window.rockFeel) window.rockFeel.kinds(MINEFEEL.KIND);\nif (window.HELD && window.HELD.ice && window.ICE) window.ICE.late();")
    r("  const MAXC = 12, q3","  const RF = window.rockFeel || null; // rockfeel.js: prism, northlight and stormsilver answer the pick in their own way\n  const MAXC = 12, q3")
    r("if (MINEFEEL.KIND[n.type]) { c.rock","if (MINEFEEL.KIND[n.type] && n.d.crystal) { c.rock")
    # chips: shape, weight and number by kind
    r("add(x, y, z, s, life, vx, vy, vz, g, c, floor) { if (L.length >= N) L.shift(); L.push({ x, y, z, s,","add(x, y, z, s, life, vx, vy, vz, g, c, floor, w = 1, h = 1) { if (L.length >= N) L.shift(); L.push({ w, h, x, y, z, s,")
    r("dm.scale.set(p.s * k, p.s * k * (spin ? 1 : .5), p.s * k)","dm.scale.set(p.s * k * p.w, p.s * k * (spin ? p.h : .5), p.s * k * p.w)")
    r("{ const c = tone(n), g = n.y + .03; for (let i = 0; i < k; i++)","{ const c = tone(n), g = n.y + .03, F = RF && RF.KIND[n.type] && RF.KIND[n.type].chip; if (F) k = Math.round(k * F.n); for (let i = 0; i < k; i++)")
    r("v = sp * (.5 + Math.random() * .8), s = .035","v = sp * (.5 + Math.random() * .8) * (F ? F.sp : 1), s = .035")
    r("z + Math.cos(a) * .1, s, .45 + Math.random() * .35, dx * v + Math.sin(a) * v * .8, 1.8 + Math.random() * 2.6, dz * v + Math.cos(a) * v * .8, 16, i % 3 ? c.rock : c.ore, g); }","z + Math.cos(a) * .1, s, (.45 + Math.random() * .35) * (F ? F.life : 1), dx * v + Math.sin(a) * v * .8, (1.8 + Math.random() * 2.6) * (F ? F.up : 1), dz * v + Math.cos(a) * v * .8, F ? F.g : 16, i % 3 ? c.rock : c.ore, g, F ? F.w : 1, F ? F.h : 1); }")
    # which piece goes next, how it leaves, falls and lands
    r("- c[i].c.y * (s.n.d.crystal ? 1.1 : .45)","- c[i].c.y * (s.K && s.K.top || (s.n.d.crystal ? 1.1 : .45))")
    r("p.stay = K.life * (.75 + hash3(i, 6, 1) * .45); }","p.stay = K.life * (.75 + hash3(i, 6, 1) * .45); if (RF && K.feel) RF.off(s, i, n, k, kick); }")
    r("      p.v.y -= g * dt; p.t.addScaledVector(p.v, dt);","      p.v.y -= g * dt; if (RF && K && K.feel) RF.air(s, i, k, dt); p.t.addScaledVector(p.v, dt);")
    r("if (!p.down) { p.down = 1; if (hit > 1.4 && !s.soft)","if (!p.down) { p.down = 1; if (!(RF && K.feel && RF.land(s, i, n, hit)) && hit > 1.4 && !s.soft)")
    # the blow
    r("if (kind === 'break') held.push([p, v]); else keep.apply(this, arguments); };","if (kind === 'break') held.push([p, v]); else if (!(RF && RF.KIND[n.type] && RF.hit(RF.KIND[n.type], kind, p, v, keep))) keep.apply(this, arguments); };")
    r("if (lost > .45 && !s.soft) sfx('drop', s.K.v * .7, .35);","if (RF && s.K.feel) RF.blow(s, n, mine); else if (lost > .45 && !s.soft) sfx('drop', s.K.v * .7, .35);")
    r("s.ph = 0; s.K = wayOf(n); s.soft = byHand(n); s.dusty = 2;","s.ph = 0; s.K = wayOf(n); s.pins = 2; s.soft = byHand(n); s.dusty = 2;")
    r("s.grip = s.want = 0;","s.grip = s.want = 0; s.ringing = s.dent = s.bx = s.bz = s.bvx = s.bvz = 0;")
    r("* .05 * (1 - .4 * Math.min(1, n.size - .5));","* .05 * (1 - .4 * Math.min(1, n.size - .5)) * (s.K && s.K.still || 1);")
    r("          if (s.fell) fall(s, dt); place(s); }","          if (RF && s.K && s.K.feel) RF.stand(s, n, dt); if (s.fell) fall(s, dt); place(s); }")
    r("    if (s.loud) { sfx('break',","    if (RF && K.feel) RF.broke(s, n, s.loud); else if (s.loud) { sfx('break',")
    r("roughnessFactor = 1.; // a broken face is matte: it never glints')","roughnessFactor = 1.; // a broken face is matte: it never glints' + (RF ? '\\nroughnessFactor = max(roughnessFactor, .6); // and a fallen blade lying toward the sun does not flash' : ''))")
    open(p,'w').write(s)
p=os.path.join(d,'index.html'); s=open(p).read()
if 'rockfeel' not in s:
    m=re.search(r'<script src="minefeel\.js[^"]*"></script>',s); s=s.replace(m[0],'<script src="rockfeel.js?v=1"></script>'+m[0]); r("minefeel: 1","minefeel: 1, rockfeel: 1"); open(p,'w').write(s)
print('rockfeel applied')
