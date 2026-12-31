#!/usr/bin/env python3
"""nextten (row 164): python3 apply.py <game folder>. Edits feats.js (2 lines of text) and qol.js (where-to-find lines, pack sizes).
Stops without writing if an anchor is missing. Running it twice changes nothing."""
import sys, os
root = sys.argv[1]
E = {
 'feats.js': [
  ("Land hard in the pearl cleats and loose pieces nearby jump into your pack.", "Land hard with the pearl studs on your boots and loose pieces nearby jump into your pack."),
  ("The aurora loop is ringing: a rock nearby has grown back.", "The glass ring at your belt is ringing: a rock nearby has grown back."),
 ],
 'qol.js': [
  (" t_thumper1: 'Set it down from the pack menu.',",
   " t_thumper1: 'Set it down from the pack menu.', t_thumper2: 'Set it down from the pack menu, as before.',"
   " n_lightpost: 'Set the posts down from the pack menu.', w_gems: 'It stands in the yard: walk up to the wheel and press X.', a_log: 'It stands in the yard, with the landing mark on the grass.',"
   " t_cairn: 'A stake now stands at the top of every island in the high skies: climb to one and press X.', a_hoops: 'Look for a post at the edge of an island in the high skies and press X.',"
   " t_starnet: 'It works by itself after dark in the high skies. The jar stands in the yard.', t_maps: 'It works by itself while you mine in the high skies.',"
   " n_lowline: 'It starts on the east isle of home.', n_gardenline: 'It starts on the first hub isle of the Shoals.', n_breakline: 'It starts on the first hub isle of the Shoals.', n_driftline: 'It starts on the second hub isle of the Shoals.', n_rayline: 'It starts on the second hub isle of the Shoals.',"),
  ("    catalog(p) {",
   """    catalog(p) {
      // a pack's line names the number he will really carry: pockets, straps and the like count on top, and "Carry 130" read as a loss to someone who carries 155
      { const base = {}; let own = 0; for (const u of UPGRADES) if (/^p_pack\\d+$/.test(u.id) && u.fx && u.fx.packCap) { base[u.id] = u.fx.packCap; if (S.up[u.id]) own = Math.max(own, u.fx.packCap); }
        if (own) for (const r of p.rows) { const n = base[r.img]; if (!n || !r.sub || n < own) continue; r.sub = r.sub.replace(`Carry ${n} pieces`, () => `Carry ${n + ST.packCap - own} pieces${n > own ? ` (you carry ${ST.packCap} now)` : ''}`); } }"""),
 ],
}
out = {}
for f, eds in E.items():
    p = os.path.join(root, f); s = open(p, encoding='utf8').read()
    for a, b in eds:
        if b in s: continue
        if s.count(a) != 1: sys.exit(f'{f}: anchor found {s.count(a)} times: {a[:60]}')
        s = s.replace(a, b)
    out[p] = s
for p, s in out.items(): open(p, 'w', encoding='utf8').write(s)
print('nextten applied')
