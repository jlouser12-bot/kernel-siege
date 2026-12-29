const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (!u.locked && ['g_beacon1', 'g_beacon2', 'g_engine1', 'g_engine2', 'g_engine3', 'n_cable4', 'n_cable5', 'n_chime', 't_pick6', 't_pick5'].includes(u.id)) S.up[u.id] = 1; computeStats(); S.playtime = 300; run(1);
const out = { beacon: ST.beacon, placed: nodes.filter(n => /crest[345]/.test(n.isle)).length };
const view = async (isl, name, back = 16, up = 7, yaw = 0) => { hero.pos.set(isl.x + Math.sin(yaw) * 5, isl.y + isl.local(Math.sin(yaw) * 5, Math.cos(yaw) * 5) + .1, isl.z + Math.cos(yaw) * 5); hero.vel.set(0, 0, 0); hero.yaw = yaw + Math.PI; state.camYaw = yaw; state.camPitch = .32; state.dist = back; run(1.2); renderFrame(); await shot(name); };
await view(crest3, 'c3'); await view(crest4, 'c4'); await view(crest5, 'c5');
// hub view toward each
hero.pos.set(crest1.x, crest1.y + crest1.local(0, 0) + .1, crest1.z); state.dist = 9; for (const [n, isl] of [['h3', crest3], ['h4', crest4], ['h5', crest5]]) { state.camYaw = Math.atan2(crest1.x - isl.x, crest1.z - isl.z); state.camPitch = .12; run(.8); renderFrame(); await shot(n); }
out.seen = [S.seen.c3, S.seen.c4, S.seen.c5]; for (const id of ['find3', 'find4', 'find5']) stations.find(s => s.id === id).use(); out.stock = [S.stock.gear, S.stock.star_iron]; out.errs = errs; return out;
