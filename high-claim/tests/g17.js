// riding pictures and the updraft wheel
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, grow: 150, grow2: 300, grow3: 500, grow4: 400, stage: 3, perch: 1, top: 200, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 1e9, told: {} };
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const view = async (n, d, h, yaw) => { const q = G.rig.root.position, a = G.rig.root.rotation.y + yaw; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + 1.2, q.z); camera.updateMatrixWorld(); for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } renderFrame(); await shot(n); };
try {
{ let best = null; for (let a = 0; a < 6.3; a += .2) for (const R of [34, 28, 24]) { const x = HOME.x + Math.sin(a) * R, z = HOME.z + Math.cos(a) * R; if (!best && groundAt(x, z, 40) > -1000 && Math.abs(groundAt(x, z, 40) - HOME.y) < 4) best = [x, z]; } at(best[0], best[1]); } S.griffin.stay = 1; run(2); const far0 = G.pos.distanceTo(hero.pos); B(14, 1); run(.1); B(14, 0); run(4); log.push('called from ' + far0.toFixed(0) + ' m: mode ' + G.mode + ' ride ' + !!state.ride + ' stay ' + S.griffin.stay); if (state.ride) { tap(2); run(1); }
at(3, 6); run(3); B(14, 1); run(.1); B(14, 0); run(1.2); log.push('mode ' + G.mode);
await view('g17_stand', 6, 2.2, .9); run(5.2); await view('g17_lookback', 5, 2.4, .5);
state.camYaw = 0; pad.axes[1] = -1; run(.8); await view('g17_walk1', 6, 2, 1.5); run(.13); await view('g17_walk2', 6, 2, 1.5); const q0 = G.pos.clone(); run(1); log.push('ground speed ' + (G.pos.distanceTo(q0)).toFixed(1) + ' m/s');
B(7, 1); run(.1); B(7, 0); run(.25); await view('g17_takeoff', 7, 2, 1.2); run(.5); B(7, 1); run(.1); B(7, 0); run(.12); await view('g17_beat', 7, 2.5, 2.4); run(.6); B(7, 1); run(.1); B(7, 0); run(.8);
await view('g17_glide', 8, 3, 2.2); await view('g17_glide_game', 0, 0, 0).catch(() => { });
pad.axes[0] = 1; run(.8); await view('g17_bank', 8, 1.5, 3.14); pad.axes[0] = 0; run(.5);
B(6, 1); run(.7); await view('g17_dive', 8, 1, 1.6); B(6, 0); run(.5); await view('g17_swoop', 8, 1, 1.6);
pad.axes[1] = 0; run(8); if (state.ride) { tap(2); run(1); } at(3, 6); run(2); B(14, 1); run(.1); B(14, 0); run(1.5); if (G.ride) G.ride.h = Math.atan2(HOME.x - 3, HOME.z - 6); B(7, 1); run(.1); B(7, 0); let fl = 0; for (let i = 0; i < 160 && G.ride && (G.ride.air || i < 5); i++) { run(.05); if (G.ride.flare > .7 && !fl) { fl = 1; await view('g17_flare', 7, 1.2, 1.5); } } log.push('flare seen ' + fl + ' landed ' + (G.ride && !G.ride.air)); log.push('air ' + (G.ride && G.ride.air));
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[0] = pad.axes[1] = 0;
return { errs, log };

