const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 0, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} }; S.seen.collar = 1;
const G = griffin, H = G.home; const at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const snap = async (n, d) => { const q = G.rig.root.position, a = G.yaw + .5; camera.position.set(q.x + Math.sin(a) * d, q.y + .35 * d, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + .22 * d, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
try { at(H.x - .1, H.z + 1.6); run(1.5); tap(2); run(.4); const i = UI.rows.findIndex(r => /collar/.test(r.html)); log.push('row ' + i); if (i < 0) { const j = UI.rows.findIndex(r => /look|name|Change/i.test(r.html)); log.push('rows ' + UI.rows.map(r => r.html.replace(/<[^>]+>/g, '').slice(0, 24)).join(' | ')); } else { UI.rows[i].act(); } await shot('g12_panel'); UI.close(); S.griffin.collar = 1;
at(3, 6); run(4); await snap('g12_collar', 1.1); S.griffin.scarf = 1; G.relook(); run(.5); await snap('g12_both', 1.1); S.griffin.stage = 2; S.griffin.scarf = 0; G.relook(); run(1); await snap('g12_young', 2.4);
} catch (e) { log.push('STOPPED: ' + e.message); }
return { errs, log };
