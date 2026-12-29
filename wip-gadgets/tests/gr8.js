const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2); S.seen.wings = 1; S.seen.letter = 1;
for (const id of ['f_grapple1', 'f_grapple2']) S.up[id] = 1; computeStats(); const out = {};
const dx = spire.x - main.x, dz = spire.z - main.z, a = Math.atan2(dz, dx), r = main.outline(a) * .86; put(Math.cos(a) * r, Math.sin(a) * r); run(.3);
const sa = Math.atan2(-dz, -dx), sr = spire.outline(sa) * .98, tx = spire.x + Math.cos(sa) * sr, tz = spire.z + Math.sin(sa) * sr, ty = spire.at(tx, tz) - 1.2; const p = hero.pos; state.camYaw = Math.atan2(p.x - tx, p.z - tz);
const sweep = () => { let any = 0; for (let pi = -.6; pi < .5; pi += .04) { state.camPitch = pi; run(.12); if (grapple.aim) any++; } return any; };
out.open = sweep(); let calls = 0; grapple.block = (f, t) => { calls++; return true; }; out.blocked = sweep(); out.calls = calls > 0; grapple.block = null; out.openAgain = sweep(); out.errs = errs; return out;
