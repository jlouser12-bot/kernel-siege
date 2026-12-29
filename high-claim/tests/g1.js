// griffin model sheet: every coat and marking, close up, held in the air clear of the grass
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3;
for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) document.getElementById(id).style.display = 'none';
const cam = (x, y, z, dx, dy, dz, n) => { camera.position.set(x + dx, y + dy, z + dz); camera.lookAt(x, y, z); camera.updateMatrixWorld(); renderFrame(); return shot(n); };
const bx = 8, bz = 12, by = groundAt(bx, bz, 99) + 9; hero.pos.set(bx - 6, by - 9, bz - 6); run(.2);
const rigs = []; for (let i = 0; i < 5; i++) { const r = griffin.build(i, i % 4, i === 2); r.root.position.set(bx + (i - 2) * .62, by, bz); r.root.rotation.y = .5; r.neck.rotation.y = -.3; if (i === 4) r.wings.forEach((w, k) => { const s = k ? -1 : 1; w.rotation.set(.15, -s * 1.25, s * .45); w.hand.rotation.y = -s * .5; }); scene.add(r.root); rigs.push(r); }
await cam(bx, by + .25, bz, .6, .35, 2.3, 'g_sheet_front'); await cam(bx, by + .25, bz, -1.9, .5, 1.2, 'g_sheet_side'); await cam(bx, by + .25, bz, 1.2, .9, -2.0, 'g_sheet_back');
const r = rigs[2]; await cam(r.root.position.x, by + .3, bz, .35, .12, .75, 'g_close'); rigs.forEach((q, i) => { q.root.position.set(bx + (i - 2) * .7, by, bz); q.root.rotation.y = -1.57; }); await cam(bx, by + .25, bz, -.2, .5, 2.2, 'g_profile'); await cam(bx, by + .25, bz, 0, 2.4, .3, 'g_top');
rigs.forEach((q, i) => { q.root.position.set(bx + (i - 2) * 3, by, bz); q.root.rotation.y = -1.1; }); for (const i of [0, 1, 3]) await cam(rigs[i].root.position.x, by + .22, bz, -.25, .12, .85, 'g_three' + i);
rigs[0].root.rotation.y = -1.57; rigs[0].tail.forEach((j, i) => j.rotation.set(i ? .25 : -.5, 0, 0)); await cam(rigs[0].root.position.x, by + .2, bz, 0, .05, .95, 'g_side'); rigs[0].root.rotation.y = -.7; await cam(rigs[0].root.position.x, by + .2, bz, 0, .25, .95, 'g_q');
return errs;
