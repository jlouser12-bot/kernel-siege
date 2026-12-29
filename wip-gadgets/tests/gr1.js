const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2); S.seen.wings = 1; S.seen.letter = 1;
for (const id of ['a_glider1', 'a_glider2', 'a_glider3', 'f_gust', 'f_grapple1', 'f_grapple2']) S.up[id] = 1; computeStats(); const out = { st: [ST.grapple, ST.grappleLen, ST.grappleLift] };
window.aimAt = (x, y, z) => { const p = hero.pos; state.camYaw = Math.atan2(p.x - x, p.z - z); state.camPitch = clamp(-Math.atan2(y - (p.y + 1.35), Math.hypot(x - p.x, z - p.z)), -.6, 1.3); };
// stand on the home island at the edge facing the spire
const dx = spire.x - main.x, dz = spire.z - main.z, a = Math.atan2(dz, dx), r = main.outline(a) * .86; put(Math.cos(a) * r, Math.sin(a) * r); run(.3); out.start = Pos();
const sa = Math.atan2(-dz, -dx), sr = spire.outline(sa) * .98, tx = spire.x + Math.cos(sa) * sr, tz = spire.z + Math.sin(sa) * sr, ty = spire.at(tx, tz) - 1.2; out.target = [tx, ty, tz].map(v => +v.toFixed(1));
aimAt(tx, ty, tz); let bestY = -1e9, bestP = 0; for (let pi = -.6; pi < .5; pi += .02) { state.camPitch = pi; run(.12); if (grapple.aim && grapple.aim.p.y > bestY) { bestY = grapple.aim.p.y; bestP = pi; } } state.camPitch = bestP; run(.3); out.aim = grapple.aim && grapple.aim.p.toArray().map(v => +v.toFixed(1)); await shot('gr1_aim');
tap(5); out.shot = !!grapple.shot; run(.3); out.on = !!state.grapple; B(7, 1); const tr = [];
for (let i = 0; i < 25 && state.grapple; i++) { run(.1); tr.push(Pos().concat(+state.grapple?.L.toFixed(1) || 0).join(',')); if (i === 6) await shot('gr1_reel'); }
B(7, 0); run(.6); out.tr = tr.filter((_, i) => i % 4 === 0); out.hang = Pos(); await shot('gr1_hang');
// second shot from the line: look up at the rim
bestY = -1e9; for (let pi = -.6; pi < .3; pi += .02) { state.camPitch = pi; run(.1); if (grapple.aim && grapple.aim.p.y > bestY) { bestY = grapple.aim.p.y; bestP = pi; } } state.camPitch = bestP; run(.2); out.aim2 = grapple.aim && grapple.aim.p.toArray().map(v => +v.toFixed(1)); await shot('gr1_aim2');
tap(5); run(.3); B(7, 1); const tr2 = []; for (let i = 0; i < 40 && state.grapple; i++) { run(.1); tr2.push(Pos().concat(+state.grapple?.L.toFixed(1) || 0).join(',')); } B(7, 0); out.tr2 = tr2.filter((_, i) => i % 4 === 0); run(.5);
out.end = Pos(); out.grounded = hero.grounded; out.onSpire = +(hero.pos.y - spire.at(hero.pos.x, hero.pos.z)).toFixed(2); out.top = [grapple.baseY]; await shot('gr1_top'); out.errs = errs; return out;
