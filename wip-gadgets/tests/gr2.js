const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; S.seen.letter = 1; S.seen.grappleAim = 1;
for (const id of ['a_glider1', 'a_glider2', 'a_glider3', 'f_gust', 'f_grapple1', 'f_grapple2']) S.up[id] = 1; computeStats(); const out = {};
// drop him in open air beside the spire's underside, and fire at it
const side = (yaw, pit, d) => { state.camYaw = yaw; state.camPitch = pit; state.dist = d; };
hero.pos.set(spire.x + 12, 8, spire.z + 2); hero.vel.set(0, 0, 0); hero.grounded = false; look.copy(hero.pos); grapple.baseY = 2;
state.camYaw = Math.atan2(hero.pos.x - spire.x, hero.pos.z - spire.z); state.camPitch = -.25; run(.05); let n = 0; while (!grapple.aim && n++ < 30) run(.02); out.aim = grapple.aim && grapple.aim.p.toArray().map(v => +v.toFixed(1)); out.at = Pos();
tap(5); run(.12); await shot('gr2_throw'); run(.3); out.on = !!state.grapple; out.L = state.grapple && +state.grapple.L.toFixed(1);
const ys = []; for (let i = 0; i < 6; i++) { run(.35); ys.push(Pos().join(',')); side(state.camYaw + .0, .1, 7.5); if (i === 1) { side(Math.atan2(hero.pos.x - spire.x, hero.pos.z - spire.z) + 1.4, .12, 8); run(.02); await shot('gr2_swing_side'); } }
out.swing = ys; pad.axes[1] = -1; B(7, 1); run(.8); await shot('gr2_reel'); B(7, 0); pad.axes[1] = 0; run(1.2); side(state.camYaw, .25, 6.5); run(.4); await shot('gr2_hang'); out.hang = Pos(); out.top = state.grapple && state.grapple.top;
// pump the swing then leap off with the wings
let maxY = -1e9; for (let i = 0; i < 50; i++) { const v = hero.vel; pad.axes[1] = (v.x * Math.sin(state.camYaw) + v.z * Math.cos(state.camYaw)) > 0 ? 1 : -1; run(.1); maxY = Math.max(maxY, hero.pos.y); } out.pumpTop = +maxY.toFixed(2); out.speed = +hero.vel.length().toFixed(1); await shot('gr2_pump');
B(0, 1); run(.4); await shot('gr2_leap'); let top2 = -1e9; for (let i = 0; i < 30; i++) { run(.1); top2 = Math.max(top2, hero.pos.y); } out.leapTop = +top2.toFixed(2); out.glide = +hero.glide.toFixed(2); await shot('gr2_glide'); B(0, 0); pad.axes[1] = 0;
out.errs = errs; return out;
