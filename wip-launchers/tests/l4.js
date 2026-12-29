const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.5); tap(0); run(2.5); const o = {};
for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = 1; S.seen.summit = 1; computeStats(); run(.2); if (state.panel) UI.close();
window.put = (x, z) => { hero.pos.set(x, groundAt(x, z, 900), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
// for each pair and each tier: can some aim from the near edge reach the far island, and how many aims do?
const reach = (A, B, pw) => { ST.drumPower = pw; const a = ISLES[A], b = ISLES[B], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); let hits = 0, best = null, n = 0;
  for (const back of [.55, .7, .85]) { put(a.x + dx / d * a.R * back - dx / d * 2.5, a.z + dz / d * a.R * back - dz / d * 2.5); if (hero.pos.y < -1000) continue; const want = Math.atan2(dx, dz); S.drums.length = 0; launchers.begin(); 
    for (let yaw = want - .25; yaw <= want + .25; yaw += .05) for (let cp = -.25; cp <= .65; cp += .045) { state.camYaw = yaw + Math.PI; state.camPitch = cp; advance(1 / 60); const m = launchers.aim; if (!m) continue; n++; if (m.ok && m.land && m.land.ground && Math.hypot(m.land.p.x - b.x, m.land.p.z - b.z) < b.R) { hits++; best = [m.d.tilt, +m.land.t.toFixed(1), Math.round(m.land.p.y - m.d.y)]; } } launchers.cancel(); run(.1); }
  return `${hits}/${n}` + (best ? ' tilt ' + best[0] + ' t ' + best[1] + ' rise ' + best[2] : ''); };
for (const [A, B] of [['crest1', 'crest2'], ['crest1', 'crest3'], ['crest1', 'crest4'], ['crest1', 'crest5'], ['crest4', 'crest1'], ['crest5', 'crest1'], ['crest3', 'crest1'], ['crest2', 'crest1'], ['belt2', 'crest1'], ['belt1', 'belt2'], ['belt2', 'belt1'], ['crest2', 'frost1'], ['reef3', 'belt1']]) o[A + '>' + B] = [reach(A, B, 30), reach(A, B, 34)];
o.errs = errs; return o;
