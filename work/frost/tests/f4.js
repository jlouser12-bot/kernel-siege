// materials, gate, cables, trolley, mirror posts, ice claws, posts
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2);
for (const id of ['g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7', 'n_cable8', 'a_glider1', 'a_glider2', 't_pick7', 't_pick8']) S.up[id] = 1; computeStats(); run(.5);
const out = {}, U = id => UPGRADES.find(u => u.id === id), nd = t => nodes.filter(n => n.type === t);
out.nodes = ['geyserite', 'northlight', 'ivory'].map(t => [t, nd(t).length, nd(t).filter(n => n.mesh.visible).length]);
out.ruinNeeds0 = U('n_cable9').needs; out.blocker = blockerOf(U('n_cable9'))?.id;
S.road5 = { n: { boil: 1 }, l: { loom: 1 }, w: { jaw: 1 } }; for (const n of nodes) if (n.d.road5) setNodeAlive(n, true); run(.3); out.nodesOpen = ['geyserite', 'northlight', 'ivory'].map(t => nd(t).filter(n => n.mesh.visible).length);
// mine one geyserite rock
{ const n = nd('geyserite')[0]; hero.pos.set(n.x + 1.6, n.y + .1, n.z); hero.grounded = true; S.pack = {}; ST.packCap = 50; let k = 0; while (n.alive && k++ < 400) { hitNode(n, 40); run(.05); } run(3); out.mined = [!n.alive, S.pack.geyserite || 0, k]; }
S.up.g_hoist_boiler = 1; out.needs1 = U('n_cable9').needs; S.up.g_hoist_lamp = 1; S.up.g_hoist_drum = 1; out.needs3 = U('n_cable9').needs; out.blocker3 = blockerOf(U('n_cable9'))?.id || null; S.up.n_cable9 = 1; out.ownedNeeds = U('n_cable9').needs; delete S.up.n_cable9;
// cables
for (const id of ['n_kettle', 'n_loom', 'n_jaw']) S.up[id] = 1; computeStats(); run(.3);
out.cables = ['kettleLine', 'loomLine', 'jawLine'].map(st => { const c = cables.find(q => q.stat === st); return [st, +c.A.distanceTo(c.B).toFixed(0), +(groundAt(c.B.x, c.B.z, c.B.y + 1) - c.B.y).toFixed(1), +(groundAt(c.A.x, c.A.z, c.A.y + 1) - c.A.y).toFixed(1)]; });
const rideT = (trol) => { if (trol) S.up.n_trolley = 1; else delete S.up.n_trolley; computeStats(); const c = cables.find(q => q.stat === 'kettleLine'); hero.pos.copy(c.A); state.zip = { t: 0, dir: 1, c }; let t = 0; while (state.zip && t < 60) { run(.1); t += .1; } return [+t.toFixed(1), Pos()]; };
out.ride = rideT(false); out.rideTrolley = rideT(true);
{ const c = cables.find(q => q.stat === 'kettleLine'); hero.pos.copy(c.A); state.zip = { t: 0, dir: 1, c }; run(3); B(0, 1); run(.1); out.letGo = !state.zip; run(.5); B(0, 0); out.afterLetGo = [hero.glide > .2, Pos()]; run(2); }
// mirror posts
S.up.n_lightpost = 1; computeStats(); S.pack = { northlight: 4, cloudsteel: 4 }; S.stock.northlight = 0; S.stock.cloudsteel = 0;
const stand = (isl, lx, lz) => { hero.pos.set(isl.x + lx, isl.y + isl.local(lx, lz) + .05, isl.z + lz); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); };
const d = Math.hypot(frostn4.x - frostn3.x, frostn4.z - frostn3.z), ux = (frostn4.x - frostn3.x) / d, uz = (frostn4.z - frostn3.z) / d;
stand(frostn3, ux * 4.5, uz * 4.5); let rows = frostRoad.packRows(() => {}); out.row1 = rows[0].html; rows[0].act(); out.post1 = !!S.lpost;
stand(frostn4, -ux * 5, -uz * 5); rows = frostRoad.packRows(() => {}); out.row2 = rows[0].sub; rows[0].act(); run(.3); out.bridges = S.lbridges.length; out.packAfter = { ...S.pack };
{ const b = S.lbridges[0]; let t = 0; const tx = b.a[0], tz = b.a[2]; while (t < 30) { state.camYaw = Math.atan2(hero.pos.x - tx, hero.pos.z - tz); pad.axes[1] = -1; run(.1); t += .1; if (Math.hypot(hero.pos.x - tx, hero.pos.z - tz) < .8) break; if (hero.pos.y < b.b[1] - 10) break; } pad.axes[1] = 0; out.walkOwn = [+t.toFixed(1), Pos(), b.a[1]]; run(.3); out.near = nearestStation()?.id; nearestStation()?.use(); out.afterTake = [S.lbridges.length, { ...S.pack }]; }
// ice claws: glide into a face
S.up.f_claws = 1; S.up.f_sky = 1; computeStats(); { const w = frostRoad.N.walls[3], p = w.pos(w.len * .5, 0, 2.5); hero.pos.copy(p); hero.grounded = false; hero.vel.set(-w.n.x * 5, -1, -w.n.z * 5); run(.6); out.claws = !!state.frostMove; out.grip = frostRoad.N.gripMax(); state.frostMove = null; }
for (const id of ['fpost_Falls', 'fpost_Light', 'fpost_Whale', 'hoist', 'jaw', 'loom', 'cauldron']) stations.find(s => s.id === id).use();
out.errs = errs; return out;
