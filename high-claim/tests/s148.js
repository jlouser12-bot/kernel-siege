const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
for (const id of ['g_beacon1', 'g_beacon2', 'g_engine3', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7', 'n_cable8', 'n_aurora', 'f_sun']) S.up[id] = 1; computeStats(); S.time = .3; run(.5);
const o = {}; let k = 0;
for (const [isl, lx, lz, yaw] of [[frost3, 6, 6, .8], [frost4, 2.5, 4.5, .5], [frost5, -2, 7.5, -.2], [frost1, 0, 0, 0]]) { hero.pos.set(isl.x + lx, isl.y + isl.local(lx, lz) + .1, isl.z + lz); hero.vel.set(0, 0, 0); hero.yaw = yaw + Math.PI; state.camYaw = yaw; state.camPitch = .32; run(1.2); renderFrame(); await shot('f' + k++); }
state.camYaw = 2.6; state.camPitch = -.1; run(.8); renderFrame(); await shot('f4');
o.st = ['find6', 'find7', 'find8'].map(id => !!stations.find(s => s.id === id)); o.errs = errs; return o;
