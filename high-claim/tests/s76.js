tap(0); run(.5); tap(0); run(4); document.getElementById('title').style.display = 'none'; S.up.t_pick1 = 1; computeStats();
const at = async (name, isl, lx, lz, yaw, clock) => { S.clock = clock; const x = isl.x + lx, z = isl.z + lz; hero.pos.set(x, groundAt(x, z, 500), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.camYaw = yaw; state.camPitch = .2; hero.yaw = yaw + 3.14; run(3); await shot(name); };
await at('n_home', main, 2, 6, .4, .86); await at('n_home2', main, -14, -8, 2.5, .86); await at('n_spire', spire, 1, 2, .6, .86); return [state.look, state.mix];
