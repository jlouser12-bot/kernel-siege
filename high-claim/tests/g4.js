// riding, gliding, pointing, digging, napping, night
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (/^(a_glider1|a_glider2|t_pick1|t_pick2|n_zip|n_bridge)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: window.COAT | 0, mark: window.MARK ?? 2, scarf: 0, grow: 20, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: { point: 1, dig: 1, fed: 1, hungry: 1, mined: 1, smelter: 1, cold: 1, storm: 1, sulk: 1 } };
const G = griffin, at = (x, z, y = 30) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, y); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.pos.copy(hero.pos); G.pos.x += .9; G.mode = 'follow'; G.act = ''; G.senseCd = 999; };
const snapAt = async (n, dx = .9, dy = .35, dz = 1.3, focus) => { const q = focus || G.rig.root.position; camera.position.set(q.x + dx, q.y + dy, q.z + dz); camera.lookAt(q.x, q.y + .22, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const back = async (n, d = 2.0, h = 1.5, yaw = 2.6, ly = 1.3) => { const a = hero.yaw + yaw; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + h, hero.pos.z + Math.cos(a) * d); camera.lookAt(hero.pos.x, hero.pos.y + ly, hero.pos.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const game = async (n, yaw = .5, pitch = .22, dist = 6.2) => { state.camYaw = hero.yaw + Math.PI + yaw; state.camPitch = pitch; state.dist = dist; camD = dist; look.copy(hero.pos); run(.05); await shot(n); };
try {
at(3, 6); run(1); G.hopTo(null, 'ride', .42, true); run(1.2); log.push('ride ' + G.mode); await back('g4_ride_back', 1.7, 1.6, 2.7); await back('g4_ride_front', 1.7, 1.5, .5); await game('g4_ride_game');
// gliding from the hilltop
hero.pos.set(3, groundAt(3, 6, 30) + 14, 6); hero.grounded = false; hero.vel.set(0, 0, 6); hero.yaw = 0; hero.wantGlide = true; B(0, 1); run(.2); B(0, 0); run(.1); B(0, 1); run(.1); B(0, 0); run(.05); B(0, 1); run(1.2); log.push('glide ' + hero.glide.toFixed(2) + ' mode ' + G.mode); await back('g4_glide_back', 2.6, 1.9, Math.PI, 1.2); await back('g4_glide_side', 2.4, 1.2, 1.7, 1.2); B(0, 0); run(3);
// pointing at ore
const n = nodes.find(q => q.alive && q.type === 'copper' && q.isle === 'main'); hero.pos.set(n.x + 7, 0, n.z + 3); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 30); hero.vel.set(0, 0, 0); hero.grounded = true; hero.yaw = 2; run(2.5); log.push('before point ' + G.mode); G.mode = 'point'; G.target = n; G.pointT = 11; G.arrived = 0; run(2.5); log.push('point arrived ' + G.arrived + ' gap ' + G.pos.distanceTo(hero.pos).toFixed(1));
{ const q = G.rig.root.position, dx = n.x - q.x, dz = n.z - q.z, l = Math.hypot(dx, dz); camera.position.set(q.x - dx / l * 1.6 + dz / l * 1.3, q.y + .7, q.z - dz / l * 1.6 - dx / l * 1.3); camera.lookAt(q.x + dx * .4, q.y + .4, q.z + dz * .4); camera.updateMatrixWorld(); renderFrame(); await shot('g4_point'); } await snapAt('g4_point_close', 1.1, .3, .6);
G.mode = 'follow'; G.target = null; run(.5);
// digging
at(-8, 12); run(1); S.griffin.digAt = 0; G.senseCd = .01; hero.pos.set(-8, groundAt(-8, 12, 30), 12); const far = Math.hypot(hero.pos.x - HOME.x, hero.pos.z - HOME.z); run(2); log.push('dig mode ' + G.mode + ' find ' + !!G.find + ' homeD ' + far.toFixed(1)); run(4); log.push('ready ' + (G.find && G.find.ready));
if (G.find) { await snapAt('g4_dig', 1.3, .6, 1.5); hero.pos.set(G.find.x + 1.2, G.find.y, G.find.z + .8); run(.6); log.push('dig prompt: ' + nearestStation()?.prompt()); await snapAt('g4_dig_wait', 1.5, .7, 1.8, V3(G.find.x, G.find.y, G.find.z)); tap(2); run(.4); log.push('chunks ' + chunks.length + ' dug ' + S.griffin.dug); await snapAt('g4_dig_done', 1.5, .8, 1.8); }
// napping
at(3, 6); run(1); G.mode = 'nap'; G.idle = 40; run(2.5); await snapAt('g4_nap', .8, .45, 1.0);
// night on the pack
at(3, 6); S.clock = .92; run(1); G.hopTo(null, 'ride', .42, true); run(3); log.push('night ' + U.uNight.value.toFixed(2)); await back('g4_night_doze', 1.6, 1.6, .6);
log.push('tris ' + renderer.info.render.triangles + ' calls ' + renderer.info.render.calls);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
