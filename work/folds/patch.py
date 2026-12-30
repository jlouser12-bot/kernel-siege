p='/root/hc/game/feats.js'; s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:80]); s=s.replace(a,b)
# --- hooks into the existing parts (all inert unless folds.has(...) is true)
rep("on = ST.magnetMul > 1, p = hero.pos; let rang = false;","on = ST.magnetMul > 1, p = hero.pos, high = on && hero.glide > .5 && folds.has('veils'), reach = high ? FEAT.veilRange : FEAT.loopRange; let rang = false;")
rep("Math.hypot(n.x - p.x, n.z - p.z) < FEAT.loopRange && Math.abs(n.y - p.y) < 40","Math.hypot(n.x - p.x, n.z - p.z) < reach && Math.abs(n.y - p.y) < (high ? 90 : 40)")
rep("if (boots === FEAT.slipBoots && hero.grounded","const wake = boots === 'f_last' && folds.has('hearth'); if ((boots === FEAT.slipBoots || wake) && hero.grounded")
rep("< FEAT.slipRange) { c.fly = 1;","< (wake ? FEAT.wakeRange : FEAT.slipRange)) { c.fly = 1;")
rep("(g.pack === FEAT.flapPack || g.pack === FEAT.kilnPack) && packRoom() <= 0","(g.pack === FEAT.flapPack || (g.pack === FEAT.kilnPack && !folds.hold())) && packRoom() <= 0")
rep("if (g.pack === FEAT.kilnPack) { c.rest = false;","if (g.pack === FEAT.kilnPack) { if (folds.has('sail') && typeof SCARCE !== 'undefined' && SCARCE.has(c.item)) continue; c.rest = false;")
rep("more.step(dt); streakStep(dt);","more.step(dt); folds.step(t, dt); streakStep(dt);")
rep("  return { gear, more, earnWings","  if (folds.on) Object.assign(models, folds.models(PV, boot));\n  return { folds, gear, more, earnWings")
# --- tunables and texts
rep("  pickNotes: {\n", open('/root/hc/foldcfg.js').read()+"  pickNotes: {\n")
rep("  tick.push((t, dt) => {\n    if (!wrapped", open('/root/hc/foldmod.js').read()+"\n  tick.push((t, dt) => {\n    if (!wrapped")
open(p,'w').write(s)
