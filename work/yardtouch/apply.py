"""python3 apply.py <game folder>   yardtouch (row 259): five small finishes in the home yard. Every edit must be found once; safe twice. No switch, no save, no new file."""
import sys, os
R = sys.argv[1]; F = {}
def rd(f): return F.setdefault(f, open(os.path.join(R, f)).read())
if '/* yardtouch' in rd('world.js'): sys.exit('already in')
def ed(f, a, b):
    s = rd(f); assert s.count(a) == 1, (f, s.count(a), a[:70]); F[f] = s.replace(a, b)
# 1 the lamp post before the cabin: a bare yellow ball hung in the air beside the arm. Now a lantern on a hook under it
ed('world.js', "P.push(paint(move(ICO(.2, 1), 1.98, 2.4, 4.2), C('#ffc45e'), 1.5));",
 "/* yardtouch: a lantern hangs there, not a ball */ { const x = 1.98, y = 2.34, z = 4.2, ir = C('#4b3a4c'), L = (g, a, b, c, ry = 0) => P.push(paint(move(g, x + a, y + b, z + c, 0, ry, 0), ir)); P.push(paint(move(ICO(.135, 1), x, y, z, 0, 0, 0, 1, 1.3, 1), C('#ffc45e'), 1.5)); L(CYL(.012, .012, .16, 4), 0, .34, 0); L(CYL(.04, .2, .11, 6), 0, .22, 0); L(CYL(.17, .14, .05, 6), 0, -.2, 0); for (let i = 0; i < 6; i++) L(CYL(.011, .011, .38, 4), Math.cos(i * 1.0472) * .15, 0, Math.sin(i * 1.0472) * .15); }")
# 2 the lamp on the workbench: the same bare ball
ed('game.js', "Wb.push(paint(move(ICO(.13, 1), 1.05, 1.2, -.3), C('#ffc45e'), 1.6));",
 "{ /* yardtouch: a small bench lantern, not a ball */ const x = 1.02, z_ = -.32, ir = C('#4b3a4c'); Wb.push(paint(move(ICO(.085, 1), x, 1.2, z_, 0, 0, 0, 1, 1.35, 1), C('#ffc45e'), 1.6), cylp(.11, .13, .05, x, 1.085, z_, ir, 6), cylp(.03, .13, .08, x, 1.355, z_, ir, 6), paint(move(new T.TorusGeometry(.07, .01, 4, 10, Math.PI), x, 1.38, z_), ir)); for (let i = 0; i < 4; i++) Wb.push(cylp(.008, .008, .22, x + Math.cos(i * 1.571 + .785) * .1, 1.21, z_ + Math.sin(i * 1.571 + .785) * .1, ir, 4)); }")
# 3 the plan on the workbench: two loose strokes. Now a drawing: a border, a toothed wheel, a side view, two lines of writing
ed('game.js', "Wb.push(rbox(.5, .02, .03, -.45, 1.085, .1, C('#3b7f86'), .15)); Wb.push(rbox(.3, .02, .03, -.55, 1.085, -.1, C('#e2664f'), .15));",
 "{ /* yardtouch: something is drawn on the plan */ const ca = Math.cos(.15), sa = Math.sin(.15), ink = C('#3b7f86'), dr = (w, d, u, v, a = 0, c = ink) => Wb.push(paint(move(new T.BoxGeometry(w, .006, d), -.45 + u * ca + v * sa, 1.083, -u * sa + v * ca, 0, .15 + a), c)); dr(.8, .012, 0, -.25); dr(.8, .012, 0, .25); dr(.012, .5, -.4, 0); dr(.012, .5, .4, 0); for (const [r, t] of [[.15, .014], [.05, .012]]) for (let i = 0; i < 12; i++) { const a = i * .5236; dr(r * .53, t, -.18 + Math.cos(a) * r, Math.sin(a) * r, Math.PI / 2 - a); } for (let i = 0; i < 8; i++) { const a = i * .7854; dr(.045, .03, -.18 + Math.cos(a) * .175, Math.sin(a) * .175, -a); } dr(.03, .36, .1, 0); dr(.1, .012, .1, -.18); dr(.1, .012, .1, .18); dr(.16, .012, .27, -.12, 0, C('#e2664f')); dr(.12, .012, .25, -.07); dr(.16, .012, .27, -.02); }")
# 4 the flag of the trade post: its stripes were painted on a plate with corners only, so they never showed: one flat red board. Now stripes, a fold and a forked end
ed('game.js', "Tp.push(paint(move(new T.BoxGeometry(1.2, .7, .03), .62, 3.75, 0), (v, c) => c.copy(C(Math.floor(v.x * 5) % 2 ? '#f2dcbc' : '#e2664f'))));",
 "for (let s = 0; s < 5; s++) { /* yardtouch: a striped flag in the wind */ const w = 1.25 / 5, g = new T.BoxGeometry(w, .72, .025, 2, 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + w * (s + .5), k = u / 1.25, y = p.getY(i); p.setXYZ(i, .06 + u * .97 - (s === 4 && Math.abs(y) < .01 && k > .99 ? .2 : 0), 3.75 + y * (1 - .12 * k) - .1 * k * k + .03 * Math.sin(u * 5), p.getZ(i) + .13 * k * Math.sin(u * 5.4 + y * .8)); } g.computeVertexNormals(); Tp.push(paint(g, C(s % 2 ? '#f2dcbc' : '#e2664f'))); }")
# 5 the outline of an offered bar rack: fat white eggs in the air. The same dashes, a third as thick
ed('base.js', "w = .34 + .05 * Math.sin(clock * 2.2);", "w = .13 + .02 * Math.sin(clock * 2.2); /* yardtouch: thin, so it reads as an outline */")
for f, s in F.items(): open(os.path.join(R, f), 'w').write(s)
print('ok')
