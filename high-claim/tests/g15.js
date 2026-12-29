// griffin gear at the workbench
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const mk = id => { const u = UPGRADES.find(q => q.id === id); if (!u) return 'missing'; for (const k in u.mats) { if (!ITEMS[k]) return 'BAD ITEM ' + k; S.stock[k] = (S.stock[k] || 0) + u.mats[k]; } return craft(u); };
const view = async (n, d, h, yaw) => { const q = G.rig.root.position, a = G.rig.root.rotation.y + yaw; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + h * .45, q.z); camera.updateMatrixWorld(); hero.root.visible = false; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } renderFrame(); await shot(n); hero.root.visible = true; };
try {
log.push('before hatching: tab ' + TRACKS.some(t => t.id === 'griffin') + ' gear ' + UPGRADES.filter(u => u.track === 'griffin').length);
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 0, told: {} };
at(3, 6); run(2.5); log.push('hatchling: tab ' + TRACKS.map(t => t.id).join(',') + ' | gear ' + UPGRADES.filter(u => u.track === 'griffin').map(u => u.id).join(',') + ' | toast "' + document.getElementById('toast').textContent.slice(0, 60) + '"');
const cap0 = ST.packCap; log.push('larder blocked before pouch: ' + (mk('c_larder') === false)); log.push('make pouch ' + mk('c_pouch') + ' whistle ' + mk('c_whistle') + ' scent ' + mk('c_scent'));
// pouch: fill at the nest, eats by itself
S.stock.tin_ore = 9; UI.open('griffin'); run(.2); const rows = [...document.querySelectorAll('#panel .row')].map(r => r.textContent.slice(0, 60)); log.push('nest rows: ' + rows.filter(r => /pouch/i.test(r)).join(' | ')); await shot('g15_nest');
const fillRow = UI.rows ? UI.rows.findIndex(r => /Fill the pouch with tin/.test(r.html)) : -1; if (fillRow >= 0) { UI.rows[fillRow].act(); } else log.push('NO UI.rows; keys ' + Object.keys(UI).join(','));
UI.close(); log.push('pouch ' + S.griffin.pouchN + ' ' + S.griffin.pouchI + ' tin ore left ' + S.stock.tin_ore);
S.griffin.fedAt = S.playtime; run(10); const mid = S.griffin.pouchN; run(22); log.push('hungry: after 10 s pouch ' + mid + ', after 32 s pouch ' + S.griffin.pouchN + ' next meal in ' + Math.round(S.griffin.fedAt - S.playtime) + ' s, swift ' + (S.griffin.build || {}).swift);
log.push('larder ' + mk('c_larder') + ' pouch holds ' + ST.gPouch);
// whistle from the nest
S.griffin.stay = 1; run(3); at(-20, 30); run(2); const d0 = G.pos.distanceTo(hero.pos); B(14, 1); run(.1); B(14, 0); run(4); log.push('whistle: waiting at the nest ' + d0.toFixed(0) + ' m away -> ' + G.pos.distanceTo(hero.pos).toFixed(1) + ' m, stay ' + S.griffin.stay + ' mode ' + G.mode);
await view('g15_pouch', 1.1, .45, .8);
// fledgling goggles
Object.assign(S.griffin, { stage: 1, grow: 150, grow2: 100, perch: 1 }); G.relook(); run(2.5); { const hx = HOME.x, q = G.rig.root.position; } log.push('fledgling gear ' + UPGRADES.filter(u => u.track === 'griffin').length + ' goggles ' + mk('c_goggles')); run(1); await view('g15_goggles', 1.5, .7, .6); log.push('bedding ' + mk('c_bedding')); run(1); { const n = stations.find(q => q.id === 'gnest'); for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } hero.root.visible = false; let k = 0; for (const [dx, dy, dz] of [[0, 2.4, 3.4], [-2.4, 2.2, 2.4], [2.4, 2.2, 2.4], [-3.2, 2.0, -.6]]) { camera.position.set(n.x + dx, n.y + dy, n.z + dz); camera.lookAt(n.x, n.y + .7, n.z - .3); camera.updateMatrixWorld(); renderFrame(); await shot('g15_nestup' + k++); } hero.root.visible = true; }
// young: bags and straps
Object.assign(S.griffin, { stage: 2, grow2: 300, grow3: 100 }); G.relook(); run(2.5); log.push('young: bags ' + mk('c_bags') + ' straps ' + mk('c_straps') + ' pack ' + cap0 + ' -> ' + ST.packCap); S.griffin.stay = 1; run(2.5); log.push('  waiting at the nest: pack ' + ST.packCap); S.griffin.stay = 0; run(2.5); await view('g15_bags', 2.3, 1.1, 2.3);
Object.assign(S.griffin, { stage: 3, grow3: 500, top: 100 }); G.relook(); run(2.5); log.push('grown: tack ' + mk('c_tack') + ' all ' + GRIFFIN.gear.every(q => owned(q.id))); run(1); await view('g15_grown', 4.4, 2.0, 1.2);
state.panel || UI.open('catalog'); UI.tab = TRACKS.findIndex(t => t.id === 'griffin'); UI.render(); run(.2); await shot('g15_tab'); UI.close();
const u2 = UPGRADES.find(q => q.id === 'c_goggles'); delete S.up.c_goggles; delete S.up.c_tack; computeStats(); UI.open('catalog'); UI.tab = TRACKS.findIndex(t => t.id === 'griffin'); UI.render(); run(.2); await shot('g15_tab2'); UI.close();
const sv = JSON.parse(JSON.stringify(S)); log.push('save keeps pouch ' + sv.griffin.pouchN + ' up ' + Object.keys(sv.up).filter(k => k.startsWith('c_')).length);
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
