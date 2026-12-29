// movement pass: walk, gallop, tail, playing while he works, back at heel when he moves on
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} };
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const side = async (n, d = 1.5) => { const q = G.rig.root.position, a = G.yaw + 1.57; camera.position.set(q.x + Math.sin(a) * d, q.y + .35, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + .22, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
try {
at(3, 6); run(3); state.camYaw = Math.PI; 
// he walks: it walks at heel
pad.axes[1] = -.55; run(1.2); let fr = []; for (let i = 0; i < 6; i++) { run(.05); await side('g10_walk' + i); fr.push(G.rig.front[0].rotation.x.toFixed(2)); } log.push('walk: speed ' + G.speed.toFixed(1) + ' gallop ' + G.gal.toFixed(2) + ' front leg ' + fr + ' mode ' + G.mode);
at(3, 6); hero.yaw = 0; run(.5);
// it runs to catch up: gallop (he is placed ahead, standing)
G.pos.set(3, groundAt(3, -2, 30), -2); G.rig.root.position.copy(G.pos); run(.4); fr = []; for (let i = 0; i < 6; i++) { run(.04); await side('g10_gallop' + i, 1.7); fr.push(G.rig.front[0].rotation.x.toFixed(2) + '/' + G.rig.back[0].rotation.x.toFixed(2)); } log.push('gallop: speed ' + G.speed.toFixed(1) + ' gallop ' + G.gal.toFixed(2) + ' front/back ' + fr);
pad.axes[1] = 0; run(3);
// tail: biggest change of angle between frames while standing and while pleased
let mx = 0, last = null; for (let i = 0; i < 240; i++) { run(1 / 60); const a = G.rig.tail.map(j => j.rotation.y).reduce((x, y) => x + y, 0); if (last !== null) mx = Math.max(mx, Math.abs(a - last)); last = a; if (i === 100) { G.act = 'proud'; G.actT = 1.5; } } log.push('tail: biggest jump per frame ' + mx.toFixed(3) + ' rad (whole tail)');
// he works: it wanders off and plays, then comes back when he moves on
G.workT = 14; let far = 0, acts = new Set(), n = 0; while (n++ < 200) { run(.1); G.workT = Math.max(G.workT, 5); far = Math.max(far, Math.hypot(G.pos.x - hero.pos.x, G.pos.z - hero.pos.z)); if (G.act) acts.add(G.act); if (n === 60) await side('g10_play', 2.2); } log.push('while working 20 s: went as far as ' + far.toFixed(1) + ' m, did ' + [...acts] + ', roam ' + !!G.roam);
pad.axes[1] = -1; run(.6); log.push('he moves on: roam ' + !!G.roam + ' mode ' + G.mode); n = 0; while (n++ < 50 && G.mode === 'follow' && Math.hypot(G.pos.x - hero.pos.x, G.pos.z - hero.pos.z) > 2.5) run(.1); log.push('back with him after ' + (n * .1).toFixed(1) + ' s: mode ' + G.mode + ' dist ' + Math.hypot(G.pos.x - hero.pos.x, G.pos.z - hero.pos.z).toFixed(1)); pad.axes[1] = 0;
// he jumps off the island
at(3, 6); run(1); G.workT = 14; run(6); hero.pos.y += 3; hero.grounded = false; hero.vel.set(0, 4, 9); run(.8); log.push('he leaves the ground: mode ' + G.mode + ' roam ' + !!G.roam);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[0] = pad.axes[1] = 0;
return { errs, log };
