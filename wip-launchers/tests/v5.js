tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = S.seen.summit = 1; computeStats(); run(.2); if (state.panel) UI.close();
const c = ISLES.belt2, o = { lift: ST.ventLift, power: ST.drumPower }; const G = (x, z) => groundAt(x, z, 900);
let hiG = -1e9; for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) { const g = G(c.x + x, c.z + z); if (g > c.y - 6) hiG = Math.max(hiG, g); } o.hiGround = +hiG.toFixed(1);
const A = { x: c.x - 4, z: c.z }, Bq = { x: c.x + 4, z: c.z }; S.vents = [{ ...A, y: G(A.x, A.z) }, { ...Bq, y: G(Bq.x, Bq.z) }]; S.drums = []; run(.2);
// 1: ride A to the top, glide over to B, keep holding; then let go and re-press several times inside B
let top = -1e9; const tr = () => { top = Math.max(top, hero.pos.y); };
hero.pos.set(A.x + .5, S.vents[0].y, A.z); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); tap(0); run(.12); tap(0); run(.12); B(0, 1); run(6, tr);
state.camYaw = Math.atan2(-(Bq.x - A.x), -(Bq.z - A.z)); pad.axes[1] = -1; for (let k = 0; k < 600; k++) { advance(1 / 60); tr(); if (Math.hypot(hero.pos.x - Bq.x, hero.pos.z - Bq.z) < 1) pad.axes[1] = 0; if (k % 50 === 25) { B(0, 0); advance(1 / 60); B(0, 1); } } pad.axes[1] = 0; B(0, 0); run(4);
o.twoBellows = +(top - hiG).toFixed(1);
// 2: a drum that throws straight at column B at 70 degrees, jump held all the way (wings open as soon as allowed)
S.vents = [{ ...Bq, y: G(Bq.x, Bq.z) }]; const dx = c.x - 7, dy = G(dx, c.z); S.drums = [{ x: dx, y: dy, z: c.z, yaw: Math.PI / 2, tilt: 70 }]; run(.2);
for (const mode of ['hold', 'pressAtTop', 'mash']) { top = -1e9; o.latch = 0; hero.pos.set(dx, dy + .2, c.z); hero.vel.set(0, 0, 0); state.falling = false; pad.axes[1] = 0;
  for (let k = 0; k < 900; k++) { if (mode === 'hold') B(0, k > 20); else if (mode === 'mash') B(0, k % 8 < 4); else { if (hero.pos.y - dy > 17) o.latch = 1; B(0, !!o.latch); } advance(1 / 60); if (!state.launch && k > 40) tr(); if (!state.launch && k > 40) { const ddx = Bq.x - hero.pos.x, ddz = Bq.z - hero.pos.z; state.camYaw = Math.atan2(-ddx, -ddz); pad.axes[1] = Math.hypot(ddx, ddz) > 1 ? -1 : 0; } if (state.falling) break; }
  B(0, 0); pad.axes[1] = 0; o['drum_' + mode] = +(top - hiG).toFixed(1); put(c.x, c.z); state.falling = false; run(1); }
return o;
