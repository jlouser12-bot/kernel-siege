// grown griffin: saddle, mounting, walking, take-off, wingbeats and wind, dive, ceiling, spent, landing, dismount, save
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 1, grow: 150, perch: 1, stage: 2, grow2: 300, grow3: 500, noFetch: 1, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 1e9, told: {} };
GRIFFIN.rideOn = true; S.stock.cloudsteel = 5; S.stock.star_iron = 5; S.pack.copper_ore = 3;
const G = griffin, H = G.home, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const view = async (n, d = 6, h = 2, yaw = 2.4, ly = 1.2) => { const q = G.rig.root.position, a = G.yaw + yaw; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + ly, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const press = (i, s = .1) => { B(i, 1); run(s); B(i, 0); run(.05); };
try {
at(H.x - .1, H.z + 1.6); run(1.5); tap(2); run(.4); await shot('g9_panel_saddle'); const hi = UI.rows.findIndex(r => /saddle/.test(r.html)); log.push('row ' + hi); UI.rows[hi].act(); run(.5); log.push('stage ' + S.griffin.stage + ' cloudsteel ' + S.stock.cloudsteel + ' star ' + S.stock.star_iron + ' info ' + JSON.stringify(G.rideInfo()));
at(3, 6); run(4); log.push('mode ' + G.mode); await view('g9_stand', 6, 1.6, 1.2, 1.2);
press(14); log.push('pressed: mode ' + G.mode + ' ride ' + state.ride); run(1); await view('g9_mounted', 5.5, 1.8, 1.0, 1.6); await view('g9_mounted_front', 5, 1.5, .35, 1.6); log.push('hero y above ground ' + (hero.pos.y - groundAt(hero.pos.x, hero.pos.z, 30)).toFixed(2) + ' prompt ' + (nearestStation() || {}).id);
// walk
pad.axes[1] = -1; run(1.5); await view('g9_walk', 6, 1.8, 1.9, 1.5); log.push('walk speed ' + Math.hypot(hero.vel.x, hero.vel.z).toFixed(1)); pad.axes[1] = 0; run(.5);
// take off and beat upward
const y0 = G.pos.y; press(7); log.push('took off air ' + G.ride.air + ' wind ' + G.rs.toFixed(2)); pad.axes[1] = -1; run(.25); await view('g9_takeoff', 7, 1.5, 1.4, 1.5);
let ys = [G.pos.y]; for (let i = 0; i < 3; i++) { B(7, 1); run(.6); ys.push(G.pos.y); } B(7, 0); log.push('heights after beats ' + ys.map(v => (v - y0).toFixed(1)) + ' wind ' + G.rs.toFixed(2) + ' speed ' + G.ride.s.toFixed(1));
await view('g9_fly_side', 8, 1.2, 1.57, 1.5); await view('g9_fly_back', 7, 2.6, 3.14, 1.5); run(.3); B(7, 1); run(.2); await view('g9_beat', 7, 2.2, 2.5, 1.5); B(7, 0);
// turn
pad.axes[0] = 1; pad.axes[1] = 0; run(.8); await view('g9_bank', 7, 2.4, 3.14, 1.5); pad.axes[0] = 0; pad.axes[1] = -1;
// glide sink
let ya = G.pos.y, wa = G.rs; run(4); log.push('glide 4 s: sank ' + (ya - G.pos.y).toFixed(1) + ' m, wind used ' + (wa - G.rs).toFixed(3));
// dive and swoop
ya = G.pos.y; B(6, 1); run(1.2); await view('g9_dive', 7, 1.5, 1.57, 1.5); const yl = G.pos.y; B(6, 0); run(1.6); log.push('dive: lost ' + (ya - yl).toFixed(1) + ' m, speed peak ' + G.ride.s.toFixed(1) + ', after swoop back to ' + (G.pos.y - yl).toFixed(1) + ' m above the low point; airborne ' + G.ride.air);
// ceiling
S.griffin.top = G.pos.y - 9; ya = G.pos.y; const w0 = G.rs; B(7, 1); run(2.5); B(7, 0); log.push('ceiling at ' + G.rideInfo().ceil.toFixed(1) + ' y ' + ya.toFixed(1) + ' -> ' + G.pos.y.toFixed(1) + ' wind ' + w0.toFixed(2) + ' -> ' + G.rs.toFixed(2));
// spent: comes down
S.griffin.top = 200; G.rs = .0001; hero.pos; run(.3); ya = G.pos.y; run(1.5); log.push('spent: sank ' + (ya - G.pos.y).toFixed(1) + ' m in 1.5 s; beats refused: '); B(7, 1); run(.5); B(7, 0); log.push('  vy ' + G.ride.vy.toFixed(1)); await view('g9_spent', 7, 1.5, 1.2, 1.5);
// land back on the home island
G.pos.set(3, groundAt(3, 6, 60) + 6, 6); G.ride.h = 0; G.ride.s = 8; pad.axes[1] = 0; let n = 0; while (G.ride && G.ride.air && n++ < 60) run(.1); log.push('landed: air ' + (G.ride && G.ride.air) + ' after ' + (n * .1).toFixed(1) + ' s, falling ' + state.falling); run(.4); await view('g9_landed', 6, 1.6, 1.0, 1.4);
const wr = G.rs; run(6); log.push('wind back in 6 s on the ground: ' + wr.toFixed(2) + ' -> ' + G.rs.toFixed(2));
tap(2); run(.3); log.push('X: mode ' + G.mode + ' ride ' + state.ride + ' grounded ' + hero.grounded + ' hero on ground ' + Math.abs(hero.pos.y - groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 1)).toFixed(2) + ' rot ' + hero.root.rotation.x.toFixed(2)); run(1); await view('g9_down', 6, 1.6, 1.0, 1.2);
// walk off the edge: it opens its wings; then go below the floor: bucked off
G.rs = 1; press(14); run(1); log.push('remount ' + G.mode); let ex = main.x; while (groundAt(ex, main.z, 60) > -1e3) ex += .5; G.pos.set(ex - 2, groundAt(ex - 2, main.z, 60), main.z); G.ride.h = Math.PI / 2; state.camYaw = Math.PI / 2 + Math.PI; pad.axes[1] = -1; n = 0; while (!G.ride.air && n++ < 40) run(.1); log.push('off the edge: air ' + G.ride.air + ' after ' + (n * .1).toFixed(1) + ' s'); pad.axes[1] = 0;
// mid-air dismount
run(.5); tap(2); run(.2); log.push('jump clear: mode ' + G.mode + ' ride ' + state.ride + ' vel y ' + hero.vel.y.toFixed(1)); B(0, 1); run(.1); B(0, 0); run(.1); B(0, 1); run(1); log.push('his own wings: glide ' + hero.glide.toFixed(2));
// air mount from a glide
press(14); run(.2); log.push('air mount: mode ' + G.mode); run(.8); await view('g9_airmount', 7, 2, 2.2, 1.5); B(0, 0);
G.pos.y = -21; G.ride.vy = -5; run(.5); log.push('below the floor: mode ' + G.mode + ' ride ' + state.ride + ' falling ' + state.falling);
at(H.x - .1, H.z + 1.6); run(3); tap(2); run(.4); await shot('g9_panel_grown'); UI.close();
const back2 = upgradeSave(JSON.parse(JSON.stringify(S))); log.push('save keeps stage ' + back2.griffin.stage + ' top ' + back2.griffin.top);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[0] = pad.axes[1] = 0;
return { errs, log };
