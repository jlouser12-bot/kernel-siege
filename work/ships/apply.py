"""python3 apply.py <game folder>   Faults found in the barge, the merchant ship and the order board (row 192). Exact changes only."""
import sys, os
R = sys.argv[1]
def patch(f, pairs):
    p = os.path.join(R, f); s = open(p).read()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, a[:70], s.count(a)); s = s.replace(a, b)
    open(p, 'w').write(s)
# a short hop at home shot 9.5 m up and down again in a second: the way over the trees is only for real trips
patch('game.js', [("lift_ = flying ? 9.5 * smooth(.2, 3.4, hd)", "lift_ = flying ? 9.5 * smooth(6, 30, dist(b)) * smooth(.2, 3.4, hd)")])
# called while standing next to it, the barge was moved up to 6 m in one frame when its berth had been looked for: it now goes there from where it is
patch('cargo.js', [("t => { c.t = t.map(r2); });", "t => { if (c.k > 0) { const q = grp.position; c.f = [q.x, q.y, q.z].map(r2); c.k = 0; } c.t = t.map(r2); });")])
# a parcel still in the air when the page was left was lost: it is written down until it has opened, and comes down again after a load
patch('orders.js', [("drop = { t: 0, it, n }; sfx('fanfare');", "drop = { t: 0, it, n }; s.due = [it, n]; sfx('fanfare');"),
  ("drop = null; parcel.visible = false; } }", "drop = null; delete s.due; Save.dirty = true; parcel.visible = false; } }"),
  ("const on = tier() > 0; G.visible = on;", "const on = tier() > 0; if (who !== S) { who = S; const d = S.orders && S.orders.due; drop = d && ITEMS[d[0]] ? { t: 0, it: d[0], n: d[1] } : null; parcel.visible = false; } G.visible = on;"),
  ("let drop = null, age = 0;", "let drop = null, age = 0, who = null;")])
print('ok')
