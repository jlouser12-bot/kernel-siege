const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2); S.seen.wings = 1; S.seen.letter = 1;
for (const id of ['t_thumper1']) S.up[id] = 1; computeStats(); const out = { st: ST.thump, nodes0: nodes.length };
put(4, 6); run(.4); state.camYaw = 2.4; state.camPitch = .32; state.camDist = 13; run(.3);
const near = nodes.filter(n => n.isle === 'main' && !n.d.dig && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) < 20); out.near = near.length;
near.slice(0, 5).forEach(n => hitNode(n, 1e6)); run(1.5); out.broken = nodes.filter(n => n.isle === 'main' && !n.alive).length; S.pack = {};
out.row = thumper.packRow(() => {}).sub; out.began = thumper.begin(); run(.6); await shot('th1_a_up');
run(.95); await shot('th1_b_hit2'); run(.5); await shot('th1_c_big'); run(.35); await shot('th1_d_ring'); run(.5); await shot('th1_e_ring2'); run(1.2); await shot('th1_f_after');
run(2); out.geo = S.thump.geo.map(q => q.t + ' ' + q.x + ',' + q.z); out.built = thumper.built.length; out.alive = nodes.filter(n => n.isle === 'main' && !n.alive).length; out.rest = Math.round(S.thump.rest.main - S.playtime);
out.row2 = thumper.packRow(() => {}).sub;
// walk to a geode and look at it, then break it
if (!thumper.built.length) return out; const g = thumper.built[0].n; hero.pos.set(g.x + 2.6, g.y, g.z + 1.5); run(.3); state.camYaw = Math.atan2(hero.pos.x - g.x, hero.pos.z - g.z) + .5; state.camPitch = .3; state.camDist = 7; run(.5); await shot('th1_g_geode');
const before = JSON.stringify(S.pack); let hits = 0; while (g.alive && hits < 50) { hitNode(g, 1); hits++; run(.25); } run(2.5); out.hits = hits; out.pack = S.pack; out.built2 = thumper.built.length; out.geoLeft = S.thump.geo.length; out.savedNodeKeys = Object.keys(S.nodes).filter(k => k.startsWith('geode')).concat(Object.keys(S.nodePos).filter(k => k.startsWith('geode')));
// a second thump on the resting island
out.wound = thumper.begin(); out.rowWind = thumper.packRow(() => {}).sub; S.thump.next = 0; out.again = thumper.begin(); run(5.5); out.builtAfterRest = thumper.built.length; out.nodes1 = nodes.length;
out.errs = errs; return out;
