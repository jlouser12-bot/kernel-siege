const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2); S.seen.wings = 1; S.seen.letter = 1;
for (const id of ['a_glider1', 'f_grapple1', 'f_grapple2']) S.up[id] = 1; computeStats(); const out = {};
const dx = spire.x - main.x, dz = spire.z - main.z, a = Math.atan2(dz, dx), r = main.outline(a) * .86; put(Math.cos(a) * r, Math.sin(a) * r); run(.3);
const sa = Math.atan2(-dz, -dx), sr = spire.outline(sa) * .98, tx = spire.x + Math.cos(sa) * sr, tz = spire.z + Math.sin(sa) * sr; const p = hero.pos; state.camYaw = Math.atan2(p.x - tx, p.z - tz);
let bestY = -1e9, bestP = 0; for (let pi = -.6; pi < .5; pi += .02) { state.camPitch = pi; run(.12); if (grapple.aim && grapple.aim.p.y > bestY) { bestY = grapple.aim.p.y; bestP = pi; } } state.camPitch = bestP; run(.3);
tap(5); run(.5); out.on = !!state.grapple; B(7, 1); run(1.2); B(7, 0); out.air = !hero.grounded && !!state.grapple; const y0 = hero.pos.y;
tap(5); run(.1); out.offAfterRB = !state.grapple; run(.3); out.falling = hero.pos.y < y0; 
let got = false; for (let i = 0; i < 20 && !got; i++) { run(.05); if (grapple.aim) { tap(5); run(.4); got = !!state.grapple; } } out.refiredInAir = got; out.errs = errs; return out;
