// no dithering: count how often it gets on and off his pack (hatchling) or takes off and lands (fledgling)
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
let on = 0, off = 0, was = '';
const tick = s => { for (let i = 0; i < s * 20; i++) { run(.05); const up = ['ride', 'fly', 'hop', 'fetch'].includes(G.mode); if (up && was === 'down') on++; if (!up && was === 'up') off++; was = up ? 'up' : 'down'; } };
const scene1 = (name) => { on = off = 0; at(3, 6); state.camYaw = Math.PI; run(3); was = ''; tick(.1);
  // potter about: short walks, stops, and a lot of jumping, for 30 s
  for (let k = 0; k < 15; k++) { pad.axes[1] = k % 3 === 2 ? 0 : (k % 2 ? .6 : -.6); pad.axes[0] = k % 4 === 1 ? .6 : 0; B(0, 1); tick(.15); B(0, 0); tick(.85); B(0, 1); tick(.15); B(0, 0); tick(.85); }
  log.push(name + ' pottering and jumping 30 s: on ' + on + ' off ' + off + ' mode ' + G.mode); on = off = 0; pad.axes[0] = 0;
  // sprint in bursts: 3 s run, 1 s stop, six times (LB is run)
  at(3, 6); run(2); was = ''; tick(.1); for (let k = 0; k < 6; k++) { B(4, 1); pad.axes[1] = k % 2 ? 1 : -1; tick(3); B(4, 0); pad.axes[1] = 0; tick(1); } log.push(name + ' six sprints with 1 s stops: on ' + on + ' off ' + off + ' mode ' + G.mode);
  on = off = 0; tick(8); log.push(name + ' then standing 8 s: on ' + on + ' off ' + off + ' mode ' + G.mode);
  on = off = 0; B(4, 1); pad.axes[1] = -1; tick(.8); B(4, 0); pad.axes[1] = 0; tick(3); log.push(name + ' a short dash right after: on ' + on + ' off ' + off + ' mode ' + G.mode); };
try {
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} }; scene1('hatchling');
S.griffin.stage = 1; S.griffin.perch = 1; S.griffin.grow = 150; S.griffin.grow2 = 50; S.griffin.noFetch = 1; G.relook(); scene1('fledgling');
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[0] = pad.axes[1] = 0;
return { errs, log };
