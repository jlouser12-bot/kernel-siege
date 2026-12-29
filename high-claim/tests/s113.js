const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; ['a_glider1', 'a_glider2', 'a_glider3'].forEach(id => S.up[id] = 1); S.seen.wings = 1; computeStats(); for (const id of ['hud', 'guide', 'goal', 'toast']) document.getElementById(id).style.display = 'none';
// trails: glide then stoop
hero.pos.set(5, 70, 19); hero.vel.set(0, 0, 0); hero.grounded = false; state.camYaw = hero.yaw + Math.PI; state.camPitch = .3; run(.3); B(0, 1); run(.05); B(0, 0); run(.05); B(0, 1); run(2); B(7, 1); run(1.2); renderFrame(); await shot('t_trail'); B(7, 0); run(.6); renderFrame(); await shot('t_trail2');
// vent seen from a little way off
B(0, 0); hero.pos.set(-18 + 9, 14, -38 + 9); hero.vel.set(0, 0, 0); camera.position.set(-18 + 13, 12, -38 + 13); camera.lookAt(-18, 16, -38); camera.updateMatrixWorld(); for (const f of tick) f(performance.now() / 1000, .016); renderFrame(); await shot('t_vent');
return { errs };
