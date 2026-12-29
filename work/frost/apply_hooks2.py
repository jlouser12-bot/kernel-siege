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
print('\n'.join(bad) if bad else 'all hooks applied')
