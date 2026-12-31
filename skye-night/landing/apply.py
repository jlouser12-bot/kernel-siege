# softland: Skye touches down instead of dropping the last 0.3 m in one frame. python3 apply.py <game folder>   (griffin.js only, five asserted edits)
import sys, os
f = os.path.join(sys.argv[1], 'griffin.js'); s = open(f, encoding='utf-8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("if (d < .3) { o.pos.copy(o.flyTo); o.flyTo = null; o.mode = 'follow'; o.land = .25;",
  "if (d < .3) { (o.sink = o.sink || V3()).subVectors(o.pos, o.flyTo); /* what is left of the way down: shown for a fifth of a second more (softland) */ o.pos.copy(o.flyTo); o.flyTo = null; o.mode = 'follow'; o.land = .25;")
r("if (o.mode !== 'hop') { R.root.position.set(o.pos.x, o.pos.y, o.pos.z); }",
  "if (o.mode !== 'hop') { R.root.position.set(o.pos.x, o.pos.y, o.pos.z); if (o.sink) { if (o.mode !== 'follow' || !play || o.sink.lengthSq() < 1e-5) o.sink = null; else { o.sink.multiplyScalar(Math.exp(-12 * dt)); R.root.position.add(o.sink); } } }")
r("G_ = o.gait || 0; o.land = Math.max(0, (o.land || 0) - dt);",
  "G_ = o.gait || 0, aK = o.airK = snap ? (air ? 1 : 0) : ease(o.airK || 0, air ? 1 : 0, 16, dt), wK = o.wngK = ease(o.wngK || 0, flying || loft ? 1 : 0, 16, dt); o.land = Math.max(0, (o.land || 0) - dt);")
r("(air ? -.7 : 0)", "-.7 * aK"); r("(air ? .8 : 0)", ".8 * aK")
r("slow = o.mode === 'mount' && o.ride && o.ride.air ? o.ride.wb : Math.sin(t * (flying || loft ? 9 : 13)), beat",
  "slow = o.mode === 'mount' && o.ride && o.ride.air ? o.ride.wb : lerp(Math.sin(t * 13), Math.sin(t * 9), wK), beat")
r("w.rotation.set(-.08 + (flying || loft ? 0 : -.5),", "w.rotation.set(-.08 - .5 * (1 - wK),")
r("Math.cos(t * (flying || loft ? 9 : 13)) * Pf * .3", "lerp(Math.cos(t * 13), Math.cos(t * 9), wK) * Pf * .3")
open(f, 'w', encoding='utf-8').write(s); print('softland ok')
