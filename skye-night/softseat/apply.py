# softseat (SECRET: riding): he gets on and off Skye without his arms, legs and body jumping to another pose in one frame.
# python3 apply.py <game folder>   griffin.js only, asserted, safe twice. HELD softseat: 0 brings the old way back.
import sys, os
f = os.path.join(sys.argv[1], 'griffin.js'); s = open(f, encoding='utf-8').read()
if 'softseat' in s: print('softseat already in'); sys.exit()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("  const heroAnimate = hero.animate;\n", """  /* softseat: he climbs up to Skye and hops down again in a quarter of a second. Before, he was two to three metres further in one frame, in another pose. The very first climb has its own way up (frSeat). */
  const SEAT = window.HELD && window.HELD.softseat === 0 ? null : { J: null, on: false, k: 1, T: .24, arc: 0, d: V3(), was: V3(), from: V3(), rq: new T.Quaternion() };
  function seatBlend(dt) { const r = o.mode === 'mount' ? o.ride : null, on = !!r && (r.in <= .2 || !!r.q), own = !!r && !!r.q && r.in > 0, R = hero.root;
    if (!SEAT.J) SEAT.J = [hero.aL, hero.aR, hero.lL, hero.lR].flatMap(q => [q, q.low, q.foot]).concat([hero.torso, hero.hips]).filter(Boolean).map(q => ({ q, w: q.quaternion.clone() }));
    if (on !== SEAT.on) { SEAT.on = on; if (!own) { SEAT.d.subVectors(SEAT.was, R.position); const l = SEAT.d.length(); SEAT.k = l < 6 ? 0 : 1; SEAT.from.copy(SEAT.was); SEAT.T = on || hero.grounded ? .24 : .17; SEAT.arc = on ? .25 : hero.grounded ? .3 : 0; } }
    if (SEAT.k < 1 && !own) { const k0 = SEAT.k, k = SEAT.k = Math.min(1, k0 + dt / SEAT.T), s1 = smooth(0, 1, k), e = 1 - (1 - s1) / Math.max(1e-4, 1 - smooth(0, 1, k0));
      for (const j of SEAT.J) { sadQ.copy(j.q.quaternion); j.q.quaternion.copy(j.w).slerp(sadQ, e); }
      const m = hero.scarves && hero.scarves[0] && hero.scarves[0].m; if (m) m.position.sub(R.position); /* the scarf was worked out for the other place */
      if (SEAT.on) { R.position.lerpVectors(SEAT.from, SEAT.d.copy(R.position), s1); sadQ.copy(R.quaternion); R.quaternion.copy(SEAT.rq).slerp(sadQ, e); } else R.position.addScaledVector(SEAT.d, 1 - s1); /* up: from where he stood; down: he may already be moving on */ R.position.y += Math.sin(k * Math.PI) * SEAT.arc; if (m) { m.position.add(R.position); m.updateMatrixWorld(true); } R.updateMatrixWorld(true); }
    if (r || SEAT.k < 1 || !SEAT.on) { for (const j of SEAT.J) j.w.copy(j.q.quaternion); SEAT.was.copy(R.position); SEAT.rq.copy(R.quaternion); } }
  const heroAnimate = hero.animate;
""")
r("if (o.sad) sadPost(); };", "if (SEAT && dt > 0) seatBlend(dt); if (o.sad) sadPost(); };")
r("* (k < .3 ? 1 : 0); hero.vel.set(0, 0, 0);", "* (SEAT ? 1 - smooth(.12, .62, k) : k < .3 ? 1 : 0); hero.vel.set(0, 0, 0);") # caught in a fall: the three metres of give ended in one frame
open(f, 'w', encoding='utf-8').write(s); print('softseat ok')
