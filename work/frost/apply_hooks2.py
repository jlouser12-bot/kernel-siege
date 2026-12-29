#!/usr/bin/env python3
"""Second, small set of frost crown hooks: catalog pictures (the map already fits itself since qol.js). Usage: python3 apply_hooks2.py <game dir>. Safe to run twice."""
import sys, os
root = sys.argv[1]; bad = []
def patch(name, marker, anchor, text):
    p = os.path.join(root, name); s = open(p).read()
    if marker in s: return
    if anchor not in s: bad.append(f'{name}: anchor not found: {anchor[:70]!r}'); return
    open(p, 'w').write(s.replace(anchor, text, 1))
A1 = "typeof feats !== 'undefined' && feats.models[id] ? feats.models[id]() :"
patch('previews.js', 'frostRoad.models[id]', A1, "typeof frostRoad !== 'undefined' && frostRoad.models[id] && !locked ? frostRoad.models[id]() : " + A1)
def patch_w(marker, anchor, text):
    patch('world.js', marker, anchor, text)
patch_w('const FROST_SHADE', "const AURORAS = [", 'const FROST_SHADE = [[244, 178.6, -158, 7.5, .42], [-108, 197, -211, 5, .4], [-52, 190.1, 173, 4.5, .4], [-95.5, 198.1, -18.5, 2.8, .42], [-97, 197.2, -13.5, 2.4, .4], [-119.5, 185, -51.5, 1.6, .4], [-121.5, 184.4, -42.5, 1.6, .4], [-103.5, 185, -52, 1.6, .4], [-126.2, 192.4, 73.2, 2.5, .36], [-145.4, 184.1, -169.6, 2.5, .36], [145.5, 180.8, -99.6, 3, .36], [-125.4, 203.6, -13.8, 1.6, .4], [-118, 198.9, 18, 1.6, .4], [-96, 196, 46, 1.6, .4], [-64.5, 198, 73, 1.4, .4], [-76, 193.2, 108, 1.6, .4], [-44, 195.2, 134, 1.6, .4]].map(([x, y, z, r, a]) => ({ x, y, z, r, a })); // soft shade under the big road props (frost.js)\n' + "const AURORAS = [")
patch_w('...FROST_SHADE', "groundShade(lists, [{ x: 8, y: main.local(8, -9), z: -9, r: 6.2, a: .42 }", "groundShade(lists, [{ x: 8, y: main.local(8, -9), z: -9, r: 6.2, a: .42 }, ...FROST_SHADE")
patch_w('(i.R >= 12 ? 2 : 1)', "Math.round((lean ? 9 : 26) * i.R * i.R)); steps.forEach", "Math.round((lean ? 9 : 26) * i.R * i.R * (i.R >= 12 ? 2 : 1))); steps.forEach")
print('\n'.join(bad) if bad else 'all hooks applied')
