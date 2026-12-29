// asking for food: bubble, reminder, feeding by hand in every mode, from the stockpile at home
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'hud']) document.getElementById(id).style.display = 'none';
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} };
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const bub = () => scene.children.find(c => c.isGroup && c.children.length === 2 && c.children[1].geometry && Object.values(chunkGeo).includes(c.children[1].geometry) && c.children[0].geometry.type === 'BufferGeometry' && c !== G.rig.root);
const snap = async (n, d = 2.6) => { const q = G.rig.root.position, a = hero.yaw + .9; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + 1.5, hero.pos.z + Math.cos(a) * d); camera.lookAt((q.x + hero.pos.x) / 2, q.y + .7, (q.z + hero.pos.z) / 2); camera.updateMatrixWorld(); bub().quaternion.copy(camera.quaternion); renderFrame(); await shot(n); };
const toastTxt = () => (document.getElementById('toast').textContent || '').slice(0, 70);
try {
at(-30, 40); if (groundAt(-30, 40, 60) < -1e3) at(3, 6); const homeD = Math.hypot(hero.pos.x - HOME.x, hero.pos.z - HOME.z); S.pack = {}; S.stock.copper_ore = 5; run(3); const b = bub(); log.push('found bubble ' + !!b + ' home dist ' + homeD.toFixed(0));
S.griffin.fedAt = 0; run(4); log.push('hungry, food only in stockpile, ' + (homeD < 30 ? 'at home' : 'away') + ': bubble ' + b.visible + ' prompt "' + ((nearestStation() || {}).prompt ? nearestStation().prompt() : '') + '"');
S.pack.tin_ore = 2; run(4); log.push('tin ore in pack: bubble ' + b.visible + ' prompt "' + (nearestStation() ? nearestStation().prompt() : 'none') + '" toast "' + toastTxt() + '" dist ' + Math.hypot(G.pos.x - hero.pos.x, G.pos.z - hero.pos.z).toFixed(1)); await snap('g13_ask');
tap(2); run(.5); log.push('X: tin left ' + (S.pack.tin_ore || 0) + ' hungry again in ' + Math.round(S.griffin.fedAt - S.playtime) + ' s, bubble ' + b.visible + ' swift ' + ((S.griffin.build || {}).swift || 0)); run(3);
// riding on his pack (hatchling) while hungry: can still be fed once he stops
S.griffin.fedAt = 0; G.mode = 'ride'; G.onT = 0; run(1.5); log.push('on his pack: mode ' + G.mode + ' bubble ' + b.visible + ' prompt "' + (nearestStation() ? nearestStation().prompt() : 'none') + '"'); await snap('g13_ask_pack', 2.2); tap(2); run(.4); log.push('  fed: tin left ' + (S.pack.tin_ore || 0) + ' bubble ' + b.visible);
// nothing to eat: no bubble
S.griffin.fedAt = 0; S.pack = {}; S.stock.copper_ore = homeD < 30 ? 0 : 5; run(3); log.push('hungry with nothing in reach: bubble ' + b.visible);
// at home with stockpile food
at(HOME.x + 3, HOME.z + 3); S.stock.copper_ore = 5; run(5); log.push('at home, copper ore in the stockpile: bubble ' + b.visible + ' prompt "' + (nearestStation() ? nearestStation().id + ': ' + nearestStation().prompt() : 'none') + '"');
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
