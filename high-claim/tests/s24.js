tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats();
const e = stations.find(s => s.id === 'engine'); hero.pos.set(e.x + 5, reef3.at(e.x + 5, e.z + 5), e.z + 5); hero.grounded = true; state.camYaw = Math.atan2(5, 5); state.camPitch = -.1; run(1.5); await shot('engine');
renderFrame(); const o = { tri: renderer.info.render.triangles };
hero.pos.set(0, main.at(0, 0), 0); state.camYaw = 2.2; run(1); await shot('home16'); renderFrame(); o.triHome = renderer.info.render.triangles; return o;
