// the builders' regalia (layer 6 reward): look on each stage, the showing-off, the builder's eye
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, collar: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 0, told: {} }; S.seen.collar = 1;
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
const view = async (n, d, h, yaw) => { const q = G.rig.root.position, a = G.rig.root.rotation.y + yaw; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + h * .5, q.z); camera.updateMatrixWorld(); hero.root.visible = false; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } renderFrame(); await shot(n); hero.root.visible = true; };
try {
at(3, 6); G.senseCd = 999; run(2.5); log.push('api ' + Object.keys(G.regalia).join(',') + ' has ' + G.regalia.has() + ' short before ' + 0);
log.push('grant ' + G.regalia.grant() + ' again ' + G.regalia.grant() + ' has ' + G.regalia.has()); run(1); log.push('visible: regal ' + G.rig.regal.visible + ' mantle ' + G.rig.mantle.visible + ' bell collar ' + G.rig.collar.visible);
await view('g16_hatch', 1.0, .42, .7);
for (const [i, k] of [.05, .2, .42, .7].entries()) { for (let j = 0; j < 12; j++) { G.regalia.show(k); run(.05); } await view('g16_show' + i, 1.5, .55, .6); } G.regalia.show(1); run(1.5); log.push('show over: showK ' + G.showK);
Object.assign(S.griffin, { stage: 1, grow: 150, grow2: 150, perch: 1 }); G.relook(); run(2); await view('g16_fledge', 1.6, .7, .7);
Object.assign(S.griffin, { stage: 3, grow2: 300, grow3: 500, grow4: 300, top: 100 }); G.relook(); run(2); await view('g16_grown', 4.2, 1.9, .8); await view('g16_grown2', 4.2, 3.2, 2.6);
for (let j = 0; j < 14; j++) { G.regalia.show(.42); run(.05); } await view('g16_grownshow', 5, 2.2, .6); G.regalia.show(1); run(1);
// builder's eye: prefers what the next goal lacks
Object.assign(S.griffin, { stage: 0 }); G.relook(); const u = nextGoal(); log.push('next goal ' + (u && u.name) + ' mats ' + JSON.stringify(u && u.mats));
const pick = () => { G.mode = 'follow'; G.target = null; G.recent = []; G.senseCd = .01; G.act = null; G.greetT = 0; G.idle = 0; run(.6); return G.mode === 'point' && G.target ? G.target.d.item : G.mode; };
// stand somewhere with two kinds of rock around
let spot = null; for (const n of nodes) { if (!n.alive || n.type === 'stone') continue; const near = nodes.filter(m => m.alive && m.type !== 'stone' && m.d.item !== n.d.item && Math.hypot(m.x - n.x, m.z - n.z) < 22 && Math.abs(m.y - n.y) < 4); if (near.length && Math.hypot(n.x - HOME.x, n.z - HOME.z) > 24 && near.some(m => { const L = Math.hypot(n.x - m.x, n.z - m.z) || 1; return L > 6 && L < 15 && groundAt(n.x + (n.x - m.x) / L * 7, n.z + (n.z - m.z) / L * 7, n.y + 5) > n.y - 2; })) { spot = [n, near.find(m => { const L = Math.hypot(n.x - m.x, n.z - m.z) || 1; return L > 6 && L < 15 && groundAt(n.x + (n.x - m.x) / L * 7, n.z + (n.z - m.z) / L * 7, n.y + 5) > n.y - 2; })]; break; } }
if (spot) { const [a, b] = spot, L = Math.hypot(a.x - b.x, a.z - b.z) || 1, mx = a.x + (a.x - b.x) / L * 7, mz = a.z + (a.z - b.z) / L * 7; hero.pos.set(mx, groundAt(mx, mz, a.y + 5), mz); hero.grounded = true; G.pos.copy(hero.pos); run(1); log.push('between ' + a.d.item + ' (near, ' + Math.hypot(a.x - mx, a.z - mz).toFixed(0) + ' m) and ' + b.d.item + ' (' + Math.hypot(b.x - mx, b.z - mz).toFixed(0) + ' m)');
  S.stock = {}; S.pack = {}; const real = nextGoal; S.griffin.regalia = 0; log.push('  without regalia points at ' + pick());
  S.griffin.regalia = 1; nextGoal = () => ({ name: 'Test piece', mats: { [RECIPES.find(r => r.in[b.d.item]) ? RECIPES.find(r => r.in[b.d.item]).out : b.d.item]: 3 } }); run(5.5); log.push('  with regalia, short of ' + b.d.item + ': points at ' + pick() + ' | toast "' + document.getElementById('toast').textContent.slice(0, 90) + '"'); nextGoal = real; } else log.push('no test spot');
UI.open('griffin'); run(.2); log.push('nest rows: ' + [...document.querySelectorAll('#panel .row')].map(r => r.textContent.slice(0, 24)).join(' | ')); UI.close();
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
