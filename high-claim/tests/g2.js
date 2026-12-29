// the whole first stage, start to finish: find the egg, build the nest, tend it, watch it hatch, name it, walk, run, glide, point, dig, pet
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
const hide = on => { for (const id of ['guide', 'goal', 'toast']) document.getElementById(id).style.display = on ? 'none' : ''; }; hide(true);
const cam = (x, y, z, dx, dy, dz, n) => { camera.position.set(x + dx, y + dy, z + dz); camera.lookAt(x, y, z); camera.updateMatrixWorld(); renderFrame(); return shot(n); };
const view = async (n, yaw = .6, pitch = .22, dist = 3.2) => { state.camYaw = hero.yaw + Math.PI + yaw; state.camPitch = pitch; state.dist = dist; camD = dist; look.copy(hero.pos); run(.05); await shot(n); };
try {
const W = griffin.wild, H = griffin.home; S.stock.stone = 40; S.stock.copper = 10; S.stock.skyglass = 6; S.stock.copper_ore = 9; S.stock.tin_ore = 5; S.stats.spire = 1;
// 1 the wild nest
hero.pos.set(W.x - 1.5, W.y, W.z + .5); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, W.y + 2); log.push("at " + Pos() + " wild " + [W.x, W.y, W.z].map(v => +v.toFixed(1))); hero.yaw = Math.atan2(1.5, -.5); run(.5); log.push('wild prompt: ' + nearestStation()?.prompt()); await cam(W.x, W.y + .5, W.z, -2.6, 1.3, 2.2, "g2_wildnest");
tap(2); run(.3); log.push("egg " + S.griffin?.egg + " near " + nearestStation()?.id + " at " + Pos()); await view('g2_carry', 2.6, .25, 3);
// 2 home: build the nest
hero.pos.set(H.x - .1, H.y, H.z + 1.6); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, H.y + 2); hero.yaw = Math.PI; run(.4); log.push('home prompt: ' + nearestStation()?.prompt()); tap(2); run(.2); await new Promise(r => setTimeout(r, 600)); await shot('g2_panel_build'); tap(0); run(.3); log.push('nest ' + S.griffin.nest + ' stone ' + S.stock.stone); UI.close(); run(1);
await cam(H.x, H.y + .5, H.z, -1.6, 1.2, 2.4, 'g2_nest1');
// 3 time passes: first gate
run(20); const h20 = S.griffin.hatch; S.griffin.hatch = 299; run(2); log.push('after 20 s near: ' + h20.toFixed(1) + ', at gate: ' + S.griffin.hatch + ' prompt: ' + nearestStation()?.prompt());
tap(2); run(.2); await new Promise(r => setTimeout(r, 600)); await shot('g2_panel_gate1'); tap(0); run(.3); UI.close(); S.griffin.hatch = 599; run(2); tap(2); run(.2); tap(0); run(.3); UI.close(); log.push('gate ' + S.griffin.gate + ' copper ' + S.stock.copper + ' skyglass ' + S.stock.skyglass);
S.griffin.hatch = 820; run(3); await cam(H.x, H.y + .6, H.z, -1.3, .9, 2.0, 'g2_nest3');
// 4 hatching
S.griffin.hatch = 899.9; run(.4); log.push('hatching ' + (griffin.hatching || 0).toFixed(2) + ' hatch ' + S.griffin.hatch); run(1.5); await cam(H.x, H.y + .6, H.z, -1.0, .7, 1.6, 'g2_hatch_0'); run(1.6); await cam(H.x, H.y + .6, H.z, -1.0, .7, 1.6, 'g2_hatch_a'); run(1.6); await cam(H.x, H.y + .6, H.z, -.8, .6, 1.3, 'g2_hatch_b'); run(2.5); log.push('panel ' + state.panel + ' naming ' + griffin.naming);
await new Promise(r => setTimeout(r, 700)); await shot('g2_panel_name'); UI.input({ down: 1 }); UI.input({ right: 1 }); UI.input({ down: 1 }); UI.input({ right: 1 }); UI.sel = UI.rows.length - 1; UI.input({ a: 1 }); run(.2); log.push('born ' + S.griffin.born + ' ' + S.griffin.name + ' mark ' + S.griffin.mark + ' coat ' + S.griffin.coat + ' mode ' + griffin.mode);
run(1.2); await cam(H.x + .9, H.y + .3, H.z + 1.1, 1.4, .6, 1.4, 'g2_born'); run(4);
// 5 walking: it follows
hide(true); const walkTo = (ax, ay, s) => { pad.axes[0] = ax; pad.axes[1] = ay; run(s); pad.axes[0] = pad.axes[1] = 0; };
state.camYaw = 0; walkTo(0, 1, 2.5); log.push('walk: mode ' + griffin.mode + ' gap ' + Math.hypot(hero.pos.x - griffin.pos.x, hero.pos.z - griffin.pos.z).toFixed(2)); run(.05); await view('g2_follow', .9, .18, 2.6);
run(4); await view('g2_idle', .5, .12, 2.2); run(6); await view('g2_idle2', -.6, .12, 2.2);
// 6 running: it rides
griffin.senseCd = 999; if (griffin.mode === 'point') griffin.mode = 'follow'; B(4, 1); pad.axes[1] = -1; run(1.6); log.push('run: mode ' + griffin.mode); run(.6); await view('g2_ride', 2.5, .2, 2.6); pad.axes[1] = 0; B(4, 0); run(.3); await view('g2_ride_still', 2.7, .15, 2.0); run(2.2); log.push('stopped: mode ' + griffin.mode);
// 7 petting and feeding
griffin.senseCd = 999; if (griffin.mode === 'point') griffin.mode = 'follow'; run(3.5); const st = nearestStation(); log.push('near: ' + st?.id + ' / ' + st?.prompt() + ' mode ' + griffin.mode + ' act ' + griffin.act + ' gap ' + Math.hypot(hero.pos.x - griffin.pos.x, hero.pos.z - griffin.pos.z).toFixed(2) + ' hero ' + Pos() + ' others ' + stations.filter(s => !s.id.startsWith('g') && !(s.hidden && s.hidden()) && Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z) < s.r).map(s => s.id) + ' vis ' + griffin.rig.root.visible + ' v ' + hero.vel.length().toFixed(2)); S.griffin.fedAt = S.playtime + 999; run(.1); log.push('pet prompt: ' + nearestStation()?.prompt()); tap(2); run(1); await view('g2_pet', .3, .1, 1.9); run(3);
S.griffin.fedAt = 0; S.pack.copper_ore = 2; run(.2); log.push('feed prompt: ' + nearestStation()?.prompt()); tap(2); run(.6); log.push('fed: build ' + JSON.stringify(S.griffin.build) + ' pack ' + JSON.stringify(S.pack)); run(3);


} catch (e) { log.push('STOPPED: ' + e.message); }
return { errs, log, g: S.griffin };
