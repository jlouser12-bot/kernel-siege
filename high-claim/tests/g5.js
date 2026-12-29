// save safety and weight: old save without griffin, save with griffin round trip, triangle cost
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; if (state.panel) UI.close();
try {
log.push('fresh save has griffin key: ' + ('griffin' in S) + ' ver ' + S.v);
run(5); log.push('after 5 s griffin: ' + JSON.stringify(S.griffin || null));
const count = () => { renderFrame(); return renderer.info.render.triangles + '/' + renderer.info.render.calls; };
hero.pos.set(HOME.x + 2, groundAt(HOME.x + 2, HOME.z + 6, 30), HOME.z + 6); hero.grounded = true; run(1); const base = count();
S.griffin = Object.assign(S.griffin || {}, { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 2, scarf: 1, grow: 20, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} }); run(2); log.push('home view tris/calls without chick ' + base + ' with chick ' + count());
const before = JSON.stringify(S.griffin); const txt = JSON.stringify(S); const back = upgradeSave(JSON.parse(txt)); log.push('round trip griffin identical: ' + (JSON.stringify(back.griffin) === before));
const old = JSON.parse(txt); delete old.griffin; const up = upgradeSave(old); log.push('old save without griffin: key after upgrade ' + ('griffin' in up) + ', up count kept ' + (Object.keys(up.up).length === Object.keys(S.up).length) + ', coin ' + (up.coin === S.coin));
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
