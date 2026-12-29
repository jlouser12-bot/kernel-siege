const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 120)));
tap(0); run(.5); tap(0); run(2.5); const o = {}; for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.equip = []; computeStats(); run(.3); o.park = S.skiff;
put(S.skiff.x + 1, S.skiff.z + 1); run(.3); o.prompt = document.querySelector('#prompt').textContent; state.camYaw = 0; state.camPitch = .25; run(.4); await shot('skiff0'); tap(2); run(.3); o.on = state.skiff;
// rise 6 s, then steer toward reef1
B(0, 1); run(6); B(0, 0); o.up = Pos(); const dx = reef1.x - hero.pos.x, dz = reef1.z - hero.pos.z; state.camYaw = Math.atan2(-dx, -dz); pad.axes = [0, -1, 0, 0]; run(2); await shot('skiff1'); let n = 0; while (Math.hypot(reef1.x - hero.pos.x, reef1.z - hero.pos.z) > 3 && n++ < 400) { const ddx = reef1.x - hero.pos.x, ddz = reef1.z - hero.pos.z; state.camYaw = Math.atan2(-ddx, -ddz); if (hero.pos.y < 34) B(0, 1); else B(0, 0); run(.1); }
pad.axes = [0, 0, 0, 0]; B(0, 0); o.over = Pos(); tap(2); run(.2); o.stillOn = state.skiff; B(4, 1); run(6); B(4, 0); o.low = Pos(); tap(2); run(.4); o.off = [state.skiff, Pos(), hero.grounded, S.skiff]; run(2); o.stand = Pos();
put(reef1.x - 4, reef1.z - 3); run(.3); skiff.whistle(); run(.3); o.whistle = S.skiff; o.pv = Preview.get('a_ship').length; o.errs = errs; return o;
