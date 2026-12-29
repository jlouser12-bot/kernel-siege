const TAG = '%TAG%';
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
for (const id of ['g_engine1','g_engine2','g_engine3','g_beacon1', 'g_beacon2', 'a_glider1','a_glider2','a_glider3','a_glider4']) S.up[id] = 1; computeStats(); setLevel(0, 1); state.auto = false;
const at = async (name, lx, lz, yaw, pitch, time) => { S.clock = time; hero.pos.set(lx, main.local(lx, lz) + .1, lz); hero.vel.set(0, 0, 0); hero.yaw = yaw + Math.PI; state.camYaw = yaw; state.camPitch = pitch; run(1.5); renderFrame(); await shot(TAG + '_' + name); };
await at('edge_day', 20, 16, 3.9, .1, .3);

await at('edge_set', 20, 16, 3.9, .1, .8);
await at('edge_night', 20, 16, 3.9, .1, .92);
S.clock = .3; hero.pos.set(main.x + 30, main.y + 45, main.z + 12); hero.vel.set(6, 0, 2); hero.grounded = false; state.camYaw = -1.9; state.camPitch = .42; run(.1); B(0, 1); run(1.6, () => { pad.axes[1] = -1; }); renderFrame(); await shot(TAG + '_glide2'); B(0, 0); pad.axes[1] = 0;
return 1;
