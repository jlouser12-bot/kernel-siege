// fledgling: perch, first flight, flying beside him, landing, fetching, catching a falling piece, tiring
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (/^(a_glider1|a_glider2|t_pick1|t_pick2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 1, grow: 150, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: { point: 1, dig: 1, fed: 1, hungry: 1, mined: 1, smelter: 1, cold: 1, storm: 1, sulk: 1 } };
S.stock.bronze = 8; S.stock.iron = 6;
const G = griffin, H = G.home, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const snapAt = async (n, dx = 1.2, dy = .5, dz = 1.8, focus) => { const q = focus || G.rig.root.position; camera.position.set(q.x + dx, q.y + dy, q.z + dz); camera.lookAt(q.x, q.y + .3, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const back = async (n, d = 2.0, h = 1.5, yaw = 2.6, ly = 1.3) => { const a = hero.yaw + yaw; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + h, hero.pos.z + Math.cos(a) * d); camera.lookAt(hero.pos.x, hero.pos.y + ly, hero.pos.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
try {
at(H.x - .1, H.z + 1.6); run(1.5); log.push('prompt ' + nearestStation()?.prompt()); tap(2); run(.4); log.push('panel ' + state.panel + ' rows ' + UI.rows.map(r => String(r.html).replace(/<[^>]+>/g, '').slice(0, 28)).join(' | '));
await shot('g6_panel_perch'); const pi = UI.rows.findIndex(r => /perch/.test(r.html)); UI.rows[pi].act(); run(.3); log.push('perch ' + S.griffin.perch + ' bronze ' + S.stock.bronze + ' iron ' + S.stock.iron); UI.close(); run(1); await snapAt('g6_perch', 0, 2.6, 3.6, V3(H.x, H.y + .6, H.z));
// first flight
at(3, 6); run(1); hero.pos.set(3, groundAt(3, 6, 30) + 16, 6); hero.grounded = false; hero.vel.set(0, 0, 6); hero.yaw = 0; G.mode = 'ride'; B(0, 1); run(.2); B(0, 0); run(.1); B(0, 1); run(.1); B(0, 0); run(.05); B(0, 1); run(.6); log.push('glide ' + hero.glide.toFixed(2) + ' mode ' + G.mode + ' stage ' + (S.griffin.stage | 0)); run(1.5); log.push('after: mode ' + G.mode + ' stage ' + S.griffin.stage + ' gap ' + G.pos.distanceTo(hero.pos).toFixed(1));
await back('g6_first_flight', 3.4, 1.8, 2.6, 1.3); await snapAt('g6_flight_side', 1.2, .9, 1.8); await snapAt('g6_flight_top', -1.5, 1.6, -2.2); run(1); await back('g6_flight_front', 3.2, 1.6, .5, 1.3); B(0, 0); run(4); log.push('landed? mode ' + G.mode + ' grounded ' + hero.grounded + ' gap ' + G.pos.distanceTo(hero.pos).toFixed(1));
run(3); log.push('then mode ' + G.mode + ' gap ' + G.pos.distanceTo(hero.pos).toFixed(1)); G.rig.root.updateMatrixWorld(true); await snapAt('g6_fledgling_stand', Math.cos(G.yaw) * 1.6, .35, -Math.sin(G.yaw) * 1.6); await back('g6_with_him', 3, 1.4, .7, .8);
// fetch a piece lying out of reach
at(2, 4); run(2); const hp = hero.pos, before = packCount(); spawnChunk('copper_ore', hp.x + 9, hp.y + .5, hp.z + 2, null); run(2.2); G.fetchCd = 0; run(.8); log.push('fetch mode ' + G.mode + ' st ' + (G.fetch && G.fetch.st)); await snapAt('g6_fetch_out', 1.5, .6, 2.2); let n = 0; while (G.mode === 'fetch' && n++ < 40) { run(.25); if (G.fetch && G.fetch.st === 1 && !snapAt.done) { snapAt.done = 1; await snapAt('g6_fetch_back', 1.3, .4, 1.8); } } log.push('delivered pack ' + before + ' to ' + packCount() + ' wind ' + G.wind.toFixed(2) + ' fetched ' + S.griffin.fetched + ' mode ' + G.mode); run(3); log.push('settled mode ' + G.mode);
// a piece going over the edge
const m = main; let ex = m.x + m.R - 6; while (groundAt(ex, m.z, 60) > -1e3) ex += .5; at(ex - 3, m.z); run(3); const b2 = packCount(); spawnChunk('tin_ore', ex + 1.5, hero.pos.y + 1, m.z, null); { const c = chunks[chunks.length - 1]; c.v.set(1.5, 1, 0); c.age = 2; } G.fetchCd = 0; let n2 = 0; while (G.mode !== 'fetch' && n2++ < 12) run(.25); log.push('catch mode ' + G.mode + ' fall ' + (G.fetch && G.fetch.fall)); run(.5); await snapAt('g6_dive', 2.5, 1.5, 3); n = 0; while (G.mode === 'fetch' && n++ < 60) run(.25); log.push('caught pack ' + b2 + ' to ' + packCount() + ' wind ' + G.wind.toFixed(2)); at(2, 4); run(4);
// tiring
G.wind = .1; spawnChunk('stone', hero.pos.x + 8, hero.pos.y + .5, hero.pos.z, null); run(4); log.push('tired: mode ' + G.mode + ' (should not fetch) wind ' + G.wind.toFixed(2)); await snapAt('g6_tired', 1.2, .4, 1.6);
// stay on the perch
at(G.home.x + 2, G.home.z + 2.5); run(3); S.griffin.stay = 1; run(6); log.push('stay mode ' + G.mode + ' perched ' + G.perched); await snapAt('g6_on_perch', 0, 1.2, 3.2); S.griffin.stay = 0; run(4); log.push('called: mode ' + G.mode);
// panel
at(H.x - .1, H.z + 1.6); run(2); tap(2); run(.4); await shot('g6_panel_fledgling'); log.push('rows ' + UI.rows.map(r => String(r.html).replace(/<[^>]+>/g, '').slice(0, 22)).join(' | ')); UI.close();
const back2 = upgradeSave(JSON.parse(JSON.stringify(S))); log.push('save keeps stage ' + back2.griffin.stage + ' perch ' + back2.griffin.perch);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
