#!/usr/bin/env python3
"""Apply the frost crown road hooks to a copy of the game. Usage: python3 apply_hooks.py <game dir>
Every hook is a text insert at a named anchor; a missing anchor is reported and nothing is written for that file.
Safe to run twice (each hook checks for its own marker)."""
import sys, re, os
root = sys.argv[1]
bad = []
def patch(name, hooks):
    p = os.path.join(root, name); s = open(p).read(); ok = True
    for marker, anchor, text, where in hooks:
        if marker in s: continue
        i = s.find(anchor)
        if i < 0: bad.append(f'{name}: anchor not found: {anchor[:70]!r}'); ok = False; continue
        if where == 'after': i += len(anchor)
        elif where == 'replace': s = s[:i] + text + s[i + len(anchor):]; continue
        s = s[:i] + text + s[i:]
    if ok: open(p, 'w').write(s)

WORLD_ISLES = '''// The frost crown's long roads (frost.js). Keys start with "frost"; all ground stays between 176 and 200 m.
const mkF = (x, y, z, R, seed, hill = .2, cold = .9, col = FROST) => makeIsland({ x, y, z, R, depth: R * 1.8, detail: Math.round(6 + R * .75), seed, hill, warm: 0, cold, coldCol: col });
const frostn2 = mkF(-122.8, 183, -104.7, 6.5, 131), frostn3 = mkF(-114.1, 189, -119.8, 7, 132, .25), frostn4 = mkF(-123, 187, -148.5, 7.5, 133, .3, .8, new T.Color('#bfdcf5')), frostn5 = mkF(-112.7, 196, -164.1, 7.5, 134, .2), frostn6 = mkF(-123.2, 189, -192.3, 7, 135, .25), frostn7 = mkF(-114.2, 197, -213, 12, 136, .08, .7, new T.Color('#cfe8e4')), frostnx = mkF(-146, 184, -170, 4.5, 137, .3);
const frostl2 = mkF(-118, 199, 18, 6, 141, .15), frostl3 = mkF(-96, 196, 46, 7, 142, .2), frostlx = mkF(-128, 192, 72, 5.5, 143, .3, .7, new T.Color('#cfe0ff')), frostl4 = mkF(-66, 189, 72, 6.5, 144, .25), frostl4t = makeIsland({ x: -64.5, y: 198, z: 73, R: 2.3, depth: 2.8, detail: 7, seed: 145, hill: .04, warm: 0, cold: .95, coldCol: FROST }), frostl5 = mkF(-76, 193, 108, 6.5, 146, .2), frostl6 = mkF(-44, 195, 134, 7, 147, .2), frostl7 = mkF(-52, 190, 172, 12, 148, .1);
const frostw2 = mkF(-44, 196, -112, 7, 151, .12), frostw3 = mkF(10, 192.5, -136, 6.5, 152, .12), frostw4 = mkF(68, 189, -120, 7, 153, .12), frostw5 = mkF(124, 185.5, -146, 7.5, 154, .12), frostwx = mkF(146, 181, -98, 5, 155, .25), frostw6 = mkF(182, 182, -172, 7, 156, .12), frostw7 = mkF(244, 178.5, -158, 12, 157, .1, .85, new T.Color('#e6e9f2'));
const FROSTROAD = [frostn2, frostn3, frostn4, frostn5, frostn6, frostn7, frostnx, frostl2, frostl3, frostlx, frostl4, frostl4t, frostl5, frostl6, frostl7, frostw2, frostw3, frostw4, frostw5, frostwx, frostw6, frostw7];
const walks = []; // extra ground other files add (frost.js light bridges): { at(x, z) } returning a height or -1e4
'''
patch('world.js', [
  ('const FROSTROAD', "const AURORAS = [", WORLD_ISLES, 'before'),
  ('for (const i of FROSTROAD) dress', "steps.forEach(s => dress(s, 0, 1, 160));", "for (const i of FROSTROAD) dress(i, 0, i.R > 3 ? 1 + (i.R / 4 | 0) : 0, Math.round((lean ? 9 : 26) * i.R * i.R)); ", 'before'),
  ('for (const i of FROSTROAD) i.group.visible', "frost5.group.visible = fr;", " for (const i of FROSTROAD) i.group.visible = fr;", 'after'),
  ('for (const w of walks)', "const h = bridge.at(x, z); if (h <= feet && h > b) b = h; return b; }", "const h = bridge.at(x, z); if (h <= feet && h > b) b = h; for (const w of walks) { const q = w.at(x, z); if (q <= feet && q > b) b = q; } return b; }", 'replace'),
])
ISL = 'frostn2, frostn3, frostn4, frostn5, frostn6, frostn7, frostnx, frostl2, frostl3, frostlx, frostl4, frostl4t, frostl5, frostl6, frostl7, frostw2, frostw3, frostw4, frostw5, frostwx, frostw6, frostw7, '
patch('game.js', [
  ('frostn2, frostn3', "frost5, ruin1,", "frost5, " + ISL + "ruin1,", 'replace'),
])
patch('main.js', [
  ('frostRoad.move', "if (state.launch) return launchers.fly(dt, held);", " if (state.frostMove) return frostRoad.move(dt, held, mx, mz); /* climbing ice or sliding a chute (frost.js) */", 'after'),
])

patch('game.js', [
  ('FROST_NODEGEO()', "nodeGeo.aurora = AURORAS;", " Object.assign(nodeGeo, FROST_NODEGEO());", 'after'),
  ('frostNodeOpen(n)', "const nodeOpen = n => ", "const nodeOpen = n => n.d.road5 ? frostNodeOpen(n) : ", 'replace'),
  ('...FROST_FORMS()', "    lump: id => rough(ICO(.17, 0), .35, 2.5, id.length * 3),", "    ...FROST_FORMS(),\n", 'before'),
  ("more('kettleLine'", "  more('cable9',", "  more('kettleLine', post(frost1, .5, -11.5), post(frostn7, 4.5, 8.5), 'Kettle line'); more('loomLine', post(frost1, 2, 9), post(frostl7, -8, -4), 'Loom line'); more('jawLine', post(frost1, 9.3, -1.5), post(frostw7, -3.5, 7), 'Jaw line');\n", 'before'),
])
patch('main.js', [
  ('frostRoad.zip(', "z.t += z.dir * dt * Math.max(15, len / 6) / len;", " if (ST.trolley && frostRoad.zip(z, zc, len, dt, held)) return;", 'after'),
])
patch('ui.js', [
  ('frostRoad.mapKnown', "quiet1: S.up.n_cable13 || S.stats.quietSeen };", " Object.assign(known, frostRoad.mapKnown());", 'after'),
  ('frostRoad.MAPNAMES', "      const X = x => (x + 185) * 2.05,", "      Object.assign(NAMES, frostRoad.MAPNAMES); for (const k in frostRoad.MAPNAMES) COL[k] = '#eaf4ff';\n", 'before'),
  ('frostRoad.packRows', "if (ST.drumPower) rows.push(launchers.packRow(() => this.close()));", " if (ST.lightPosts) rows.push(...frostRoad.packRows(() => this.close()));", 'after'),
])
s = open(os.path.join(root, 'index.html')).read()
if 'frost.js' not in s:
    m = re.search(r'<script src="roads\.js\?v=(\d+)"></script>', s)
    if m: s = s.replace(m.group(0), m.group(0) + f'<script src="frost.js?v={m.group(1)}"></script>'); open(os.path.join(root, 'index.html'), 'w').write(s)
    else: bad.append('index.html: roads.js script tag not found')
s = open(os.path.join(root, 'index.html')).read()
if 'frost-data.js' not in s:
    m = re.search(r'<script src="data\.js\?v=(\d+)"></script>', s)
    if m: s = s.replace(m.group(0), m.group(0) + f'<script src="frost-data.js?v={m.group(1)}"></script>'); open(os.path.join(root, 'index.html'), 'w').write(s)
    else: bad.append('index.html: data.js script tag not found')
print('\n'.join(bad) if bad else 'all hooks applied')
