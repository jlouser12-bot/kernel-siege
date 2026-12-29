// look pass: standard play views. window.TAG and window.LV set by env via t.js? use location hash fallback
const TAG = '%TAG%', LV = +'%LV%';
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
for (const id of ['g_engine1','g_engine2','g_engine3','g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'a_glider1','a_glider2','a_glider3','a_glider4']) S.up[id] = 1; computeStats(); setLevel(LV, 1); state.auto = false;
const at = async (name, isl, lx, lz, yaw, pitch, time) => { S.clock = time; hero.pos.set(isl.x + lx, isl.y + isl.local(lx, lz) + .1, isl.z + lz); hero.vel.set(0, 0, 0); hero.yaw = yaw + Math.PI; state.camYaw = yaw; state.camPitch = pitch; run(1.5); renderFrame(); await shot(TAG + '_' + name); };
await at('home_day', main, 2, 6, .5, .28, .3);
await at('home_far', main, 14, 14, 2.4, .12, .3);
await at('home_sunset', main, 2, 6, 3.6, .2, .62);
await at('home_night', main, 2, 6, .5, .28, .8);
await at('belt', belt1, 2, 3, 1.0, .25, .3);
await at('crystal', crest1, 1, 2, .6, .25, .3);
await at('reef', reef1, 0, 2, 2.2, .22, .45);
// a glide off the home island
S.clock = .3; hero.pos.set(main.x + 26, main.y + 30, main.z + 10); hero.vel.set(6, 0, 2); hero.grounded = false; state.camYaw = -1.9; state.camPitch = .3; run(.1); B(0, 1); run(1.6, () => { pad.axes[1] = -1; }); renderFrame(); await shot(TAG + '_glide'); B(0, 0); pad.axes[1] = 0;
return { tris: renderer.info.render.triangles, calls: renderer.info.render.calls, level: LEVELS[level].name };
