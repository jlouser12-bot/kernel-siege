// sinking air: no rise, no wingbeats; and the seat on the winged hero
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 1e9, told: {} };
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const view = async (n, d, h, yaw, ly) => { const a = hero.yaw + yaw; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + h, hero.pos.z + Math.cos(a) * d); camera.lookAt(hero.pos.x, hero.pos.y + ly, hero.pos.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const realLane = roadN.lane; let fake = false; roadN.lane = q => fake || realLane(q);
try {
at(3, 6); run(2); G.mode = 'ride'; G.onT = 0; B(4, 1); pad.axes[1] = -1; state.camYaw = Math.PI; run(1.5); await view('g14_seat_back', 2.4, 1.5, 2.6, 1.2); await view('g14_seat_side', 2.4, 1.3, 1.4, 1.2); B(4, 0); pad.axes[1] = 0; run(.3); log.push('seat mode ' + G.mode);
S.griffin.egg = 1; const eggShot = JSON.parse(JSON.stringify(S.griffin)); S.griffin = { egg: 1 }; run(.5); await view('g14_egg', 2.2, 1.4, 2.6, 1.2); S.griffin = eggShot;
// grown: beats refused in a lane, and it sinks
Object.assign(S.griffin, { stage: 3, grow: 150, grow2: 300, grow3: 500, perch: 1, top: 200 }); G.relook(); at(3, 6); run(3); B(14, 1); run(.1); B(14, 0); run(1); B(7, 1); run(.1); B(7, 0); pad.axes[1] = -1; run(1); const y0 = G.pos.y, w0 = G.rs; fake = true; B(7, 1); run(2); B(7, 0); log.push('in a lane 2 s holding RT: height change ' + (G.pos.y - y0).toFixed(1) + ' m, wind ' + w0.toFixed(2) + ' -> ' + G.rs.toFixed(2) + ', riding ' + state.ride); fake = false; const y1 = G.pos.y; B(7, 1); run(1.2); B(7, 0); log.push('out of the lane: height change ' + (G.pos.y - y1).toFixed(1)); pad.axes[1] = 0;
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
roadN.lane = realLane; pad.axes[1] = 0;
return { errs, log };
