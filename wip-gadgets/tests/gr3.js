const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; S.seen.letter = 1; S.seen.grappleAim = 1;
for (const id of ['a_glider1', 'f_gust', 'f_grapple1']) S.up[id] = 1; computeStats(); const out = { st: [ST.grappleLen, ST.grappleLift] };
// walk off the east side of the home island, fall, turn and fire at the flank
const a = .5, r = main.outline(a) * .9; put(Math.cos(a) * r, Math.sin(a) * r); run(.3); out.start = Pos(); state.camYaw = Math.atan2(-Math.cos(a), -Math.sin(a)); state.camPitch = .1; pad.axes[1] = -1; run(1.1); pad.axes[1] = 0; out.off = Pos().concat(hero.grounded);
let n = 0; while (hero.pos.y > out.start[1] - 6 && n++ < 100) run(.03); out.fell = Pos();
// look back at the island
state.camYaw = Math.atan2(hero.pos.x - main.x, hero.pos.z - main.z); state.camPitch = -.3; n = 0; while (!grapple.aim && n++ < 20) run(.02); out.aim = grapple.aim && grapple.aim.p.toArray().map(v => +v.toFixed(1)); out.atFire = Pos(); await shot('gr3_fall_aim');
tap(5); run(.3); out.on = !!state.grapple; await shot('gr3_caught'); B(7, 1); const tr = []; n = 0; while (state.grapple && n++ < 60) { run(.1); tr.push(Pos().join(',')); if (n === 4) await shot('gr3_haul'); if (state.grapple && state.grapple.L < 4 && !out.m) { out.m = 1; await shot('gr3_near'); } }
B(7, 0); run(.4); out.tr = tr.filter((_, i) => i % 4 === 0); out.end = Pos(); out.grounded = hero.grounded; out.rise = +(hero.pos.y - out.start[1]).toFixed(2); state.camPitch = .2; run(.3); await shot('gr3_back'); out.errs = errs; return out;
