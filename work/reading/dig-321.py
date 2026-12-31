# row 321: python3 dig-321.py <build folder>. dig.js: what lies behind the hatch is his from the turn of the wheel, not 2.6 s later. Safe twice.
import sys, os
f = os.path.join(sys.argv[1], 'dig.js'); s = open(f).read()
E = [("use: () => { slot(true).o = 1; openT = .001; Save.tick('big');", "use: () => { slot(true).o = 1; openT = .001; give(S.stock, 'gear', 3); give(S.stock, 'relic', 3); /* his at once: a page that reloads while the hatch swings must not cost him the gift */ Save.tick('big');"),
     ("const pay = () => { give(S.stock, 'gear', 3); give(S.stock, 'relic', 3); Save.tick('big');", "const pay = () => { Save.tick('big');")]
for a, b in E:
    if b in s: continue
    assert s.count(a) == 1, a[:50]
    s = s.replace(a, b)
open(f, 'w').write(s); print('ok')
