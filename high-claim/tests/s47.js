tap(0); run(.5); tap(0); run(4); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); run(.2);
const view = async (name, st, dx, dz, pitch) => { const s = stations.find(q => q.id === st); const x = s.x + dx, z = s.z + dz; hero.pos.set(x, groundAt(x, z, 500), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.camYaw = Math.atan2(dx, dz); state.camPitch = pitch; hero.yaw = state.camYaw + 3.14; run(1.2); await shot(name); };
await view('v_beacon', 'beacon', -2, -5, .12); await view('v_engine2', 'engine', 4, 5, .15); return 1;
