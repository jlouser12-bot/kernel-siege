// young griffin: harness, fall catch, lift in a glide, rests
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Pip', nameI: 0, coat: 0, mark: 0, scarf: 1, grow: 150, perch: 1, stage: 1, grow2: 300, noFetch: 1, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, told: {} };
S.stock.steel = 5; S.stock.stormsilver = 4; S.pack.copper_ore = 3;
const G = griffin, H = G.home, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const snapAt = async (n, dx = 1.2, dy = .5, dz = 1.8, focus) => { const q = focus || G.rig.root.position; camera.position.set(q.x + dx, q.y + dy, q.z + dz); camera.lookAt(q.x, q.y + .3, q.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const back = async (n, d = 2.0, h = 1.5, yaw = 2.6, ly = 1.3) => { const a = hero.yaw + yaw; camera.position.set(hero.pos.x + Math.sin(a) * d, hero.pos.y + h, hero.pos.z + Math.cos(a) * d); camera.lookAt(hero.pos.x, hero.pos.y + ly, hero.pos.z); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
try {
at(H.x - .1, H.z + 1.6); run(1.5); tap(2); run(.4); await shot('g8_panel_harness'); const hi = UI.rows.findIndex(r => /harness/.test(r.html)); log.push('row ' + hi); UI.rows[hi].act(); run(.5); log.push('stage ' + S.griffin.stage + ' steel ' + S.stock.steel + ' silver ' + S.stock.stormsilver + ' panel ' + state.panel);
at(3, 6); run(4); log.push('mode ' + G.mode); await snapAt('g8_young_stand', Math.cos(G.yaw) * 2.2, .5, -Math.sin(G.yaw) * 2.2); await back('g8_with_him', 4, 1.6, .7, .9);
// lift in a glide
const y0 = groundAt(3, 6, 30) + 10; hero.pos.set(3, y0, 6); hero.grounded = false; hero.vel.set(0, 0, 6); hero.yaw = 0; B(0, 1); run(.2); B(0, 0); run(.1); B(0, 1); run(.1); B(0, 0); run(.05); B(0, 1); run(1.5); log.push('glide ' + hero.glide.toFixed(2) + ' mode ' + G.mode + ' liftOK ' + G.liftOK);
const yb = hero.pos.y; B(14, 1); run(.1); B(14, 0); log.push('after press mode ' + G.mode); run(.9); await back('g8_lift', 3.6, 1.2, 2.4, 1.6); await back('g8_lift_side', 3.4, .6, 1.4, 1.6); let n = 0; while (G.mode === 'carry' && n++ < 40) run(.2); log.push('lifted ' + (hero.pos.y - yb).toFixed(1) + ' m, liftAt in ' + Math.round(S.griffin.liftAt - S.playtime) + ' s, mode ' + G.mode);
B(14, 1); run(.1); B(14, 0); run(.3); log.push('second press mode ' + G.mode + ' (should stay fly)'); B(0, 0); run(5); log.push('landed ' + hero.grounded + ' pack copper ' + S.pack.copper_ore);
// fall catch: run off the edge with wings shut
at(3, 6); run(2); const safeBefore = safe.clone(); let ex = main.x; while (groundAt(ex, main.z, 60) > -1e3) ex += .5; hero.pos.set(ex + 4, hero.pos.y, main.z); hero.grounded = false; hero.vel.set(3, 0, 0); n = 0; let seen = 0; while (n++ < 80) { run(.1); if (G.mode === 'carry' && !seen) { seen = 1; log.push('caught at y ' + hero.pos.y.toFixed(1) + ' after ' + (n * .1).toFixed(1) + ' s, falling ' + state.falling); run(.5); await back('g8_catch', 4.5, 2.2, 2.4, 1.6); await back('g8_catch_side', 4, .5, 1.2, 1.8); } if (seen && G.mode !== 'carry') break; }
log.push('after: grounded ' + hero.grounded + ' pos ' + hero.pos.toArray().map(v => v.toFixed(1)) + ' safe ' + safeBefore.toArray().map(v => v.toFixed(1)) + ' pack copper ' + S.pack.copper_ore + ' falling ' + state.falling + ' catch rest ' + Math.round(S.griffin.catchAt - S.playtime)); run(3); log.push('mode ' + G.mode); await back('g8_after_catch', 3.5, 1.4, .7, .9);
// second fall while it rests: the normal fall happens
hero.pos.set(ex + 4, hero.pos.y, main.z); hero.grounded = false; hero.vel.set(3, 0, 0); n = 0; let fell = 0; while (n++ < 80) { run(.1); if (state.falling) fell = 1; if (fell && !state.falling) break; } log.push('second fall: normal fall ' + fell + ' mode ' + G.mode + ' pack copper ' + (S.pack.copper_ore || 0));
at(H.x - .1, H.z + 1.6); run(2.5); tap(2); run(.4); await shot('g8_panel_young'); UI.close();
const back2 = upgradeSave(JSON.parse(JSON.stringify(S))); log.push('save keeps stage ' + back2.griffin.stage + ' catchAt ' + (back2.griffin.catchAt === S.griffin.catchAt));
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
return { errs, log };
