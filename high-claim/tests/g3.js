// behaviour gallery: one picture of each thing the hatchling does. window.COAT / window.MARK choose its looks.
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 1, scarf: 1, grow: 20, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: { point: 1, dig: 1, fed: 1, hungry: 1, mined: 1, smelter: 1, cold: 1, storm: 1, sulk: 1 } };
const G = griffin, at = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 30); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.pos.copy(hero.pos); G.pos.x += .9; G.mode = 'follow'; G.act = ''; G.senseCd = 999; };
const snapAt = async (n, dx = .9, dy = .35, dz = 1.3, focus) => { const q = focus || G.rig.root.position; camera.position.set(q.x + dx, q.y + dy, q.z + dz); camera.lookAt(q.x, q.y + .22, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const both = async (n, dist = 2.6, h = .9, side = 1.2) => { const q = G.rig.root.position, m = hero.pos.clone().add(q).multiplyScalar(.5); camera.position.set(m.x + side, m.y + h, m.z + dist); camera.lookAt(m.x, m.y + .6, m.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
try {
at(3, 6); run(3); log.push('idle mode ' + G.mode); await both('g3_idle'); await snapAt('g3_idle_close');
for (const [a, T] of [['preen', 1.3], ['scratch', .9], ['flap', .7], ['pounce', .75], ['sniff', 1], ['stretch', .6], ['proud', .8]]) { G.act = a; G.actT = 2.4; run(T); await snapAt('g3_' + a); G.act = ''; run(.6); }
// walking in the grass
state.camYaw = 0; pad.axes[0] = 1; run(1.2); await both('g3_walk', 2.4, .7, 0); pad.axes[0] = 0; run(1.5);
// petting
at(3, 6); run(1.5); log.push('pet: ' + nearestStation()?.prompt()); tap(2); run(1.1); await snapAt('g3_pet', .7, .3, 1.0); await both('g3_pet_both', 2.2, .7, .6); run(3);
// riding: stood still, running, gliding
at(3, 6); run(.5); G.hopTo(null, 'ride', .42, true); run(.2); await snapAt('g3_hop', 1.4, .5, 1.8, hero.pos.clone().setY(hero.pos.y + 1)); run(.8); log.push('ride mode ' + G.mode);
const back = async (n, d = 2.0, h = 1.5, yaw = 2.6) => { const a = hero.yaw + yaw; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + h, hero.pos.z + Math.cos(a) * d); camera.lookAt(hero.pos.x, hero.pos.y + 1.25, hero.pos.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
B(4, 1); pad.axes[1] = -1; run(1.5); await back('g3_ride_run'); await back('g3_ride_run_side', 2.2, 1.3, 1.6); pad.axes[1] = 0; B(4, 0);
log.push('after run mode ' + G.mode);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
