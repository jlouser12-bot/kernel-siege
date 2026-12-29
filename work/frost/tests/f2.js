// Frozen falls: climb every face, open six cocks, thaw the Cauldron. Also: grip runs out, blowhole throws him off.
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2);
for (const id of ['g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7']) S.up[id] = 1; computeStats(); run(.5); S.seen.iceClimb = 1;
const out = {}, F = frostRoad, N = F.N, st = id => stations.find(s => s.id === id), W = k => N.walls.find(w => w.key === k);
const stand = (x, y, z) => { hero.pos.set(x, y + .1, z); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); };
out.walls = N.walls.map(w => [w.key, +w.len.toFixed(1), +(w.B.y - w.A.y).toFixed(1), +Math.hypot(w.B.x - w.A.x, w.B.z - w.A.z).toFixed(1)]);
// 1 grip: hang on w4 without moving
stand(W('w4').A.x, W('w4').A.y, W('w4').A.z); out.near = nearestStation()?.id; st('ice_w4').use(); let t = 0; while (state.frostMove && t < 40) { run(.1); t += .1; } out.gripSeconds = +t.toFixed(1); run(3); out.afterSlip = Pos();
// climb helper: go to (t,u) in metres
const go = (tt, uu, lim = 20) => { let k = 0; while (state.frostMove && k++ < lim * 10) { const z = state.frostMove; const dt_ = tt - z.t, du = uu - z.u; if (Math.abs(dt_) < .15 && Math.abs(du) < .15) break; pad.axes[1] = Math.abs(dt_) > .1 ? -Math.sign(dt_) : 0; pad.axes[0] = Math.abs(du) > .1 ? Math.sign(du) : 0; run(.1); } pad.axes[0] = pad.axes[1] = 0; return !!state.frostMove; };
const doWall = (key, ck, viaShelf, wait) => { const w = W(key); stand(w.A.x, w.A.y, w.A.z); if (wait) { let k = 0; while (!w.blow.on && k++ < 400) run(.05); while (w.blow.on && k++ < 800) run(.05); } st('ice_' + key).use(); const c = N.cocks.find(q => q.key === ck); const r = { on: !!state.frostMove };
  if (viaShelf) { const s = w.shelves[0]; go(s.t, s.u); run(1.5); }
  r.atCock = go(c.t, c.u); r.grip = +(state.frostMove?.g ?? -1).toFixed(2); r.st = nearestStation()?.id; nearestStation()?.use(); r.open = S.road5.n[ck];
  if (w.top) { go(w.len + 1, 0); run(.3); r.top = hero.grounded && Math.abs(hero.pos.y - w.B.y) < 1.2; } else { B(0, 1); run(.1); B(0, 0); run(2.5); r.let = !state.frostMove; } return r; };
out.w1 = doWall('w1', 'k1'); out.w2 = doWall('w2', 'k2'); out.w3 = doWall('w3', 'k3'); out.w4 = doWall('w4', 'k4', true); out.w5 = doWall('w5', 'k5');
// blowhole: first go straight in while it blows
{ const w = W('w6'); stand(w.A.x, w.A.y, w.A.z); st('ice_w6').use(); let k = 0; while (w.blow.on && k++ < 200) run(.05); while (!w.blow.warn && k++ < 600) run(.05); go(w.len * .56, 0, 6); run(1.5); out.blown = !state.frostMove; run(3); }
stand(frostn7.x + 6.3, frostn7.y + frostn7.local(6.3, 3.6), frostn7.z + 3.6); st('cauldron').use(); out.early = S.road5.n.boil || 0;
out.w6 = doWall('w6', 'k6', false, true);
stand(frostn7.x + 6.3, frostn7.y + frostn7.local(6.3, 3.6), frostn7.z + 3.6); st('cauldron').use(); out.boil = S.road5.n.boil; out.opened = N.opened();
// pictures
const cam = (x, y, z, yaw, pitch, dist) => { hero.pos.set(x, y, z); look.copy(hero.pos); state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; run(.3); };
state.freeze = false; S.road5.n = { k1: 1 }; 
{ const w = W('w4'); stand(w.A.x, w.A.y, w.A.z); st('ice_w4').use(); go(w.len * .5, -1.5); pad.axes[1] = -1; run(.25); state.camYaw = Math.atan2(-w.dh.x, -w.dh.z) + .5; state.camPitch = .1; state.dist = 9; look.copy(hero.pos); run(.1); await shot('n_climb'); pad.axes[1] = 0; state.dist = 16; state.camYaw += .5; run(.1); await shot('n_wall'); B(0, 1); run(.1); B(0, 0); run(.5); }
S.road5.n = { k1: 1, k2: 1, k3: 1, k4: 1, k5: 1, k6: 1, boil: 1 }; cam(frostn7.x + 7, frostn7.y + .3, frostn7.z + 7, .8, .3, 14); await shot('n_cauldron');
cam(frostn3.x - 3, frostn3.y + .3, frostn3.z + 3, -.8, .15, 13); await shot('n_organ');
out.errs = errs; return out;
