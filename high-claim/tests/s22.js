tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1); const o = {};
o.nodes = nodes.length; o.byIsle = {}; nodes.forEach(n => o.byIsle[n.isle] = (o.byIsle[n.isle] || 0) + 1);
o.cables = cables.map(c => [c.stat, Math.round(c.A.distanceTo(c.B)), +c.A.y.toFixed(1), +c.B.y.toFixed(1)]);
for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.equip = ['p_magnet']; computeStats(); o.st = [ST.pickTier, ST.packCap, ST.engine, ST.lift];
// ride the chain: hill zip, reef cable, cable2, cable3
const ride = stat => { const c = cables.find(q => q.stat === stat); hero.pos.set(c.A.x, c.A.y - 3, c.A.z); hero.grounded = true; state.zip = { t: 0, dir: 1, c }; run(12); return [Pos(), hero.grounded, !!state.zip]; };
o.lift = ride('lift'); await shot('reef1'); o.c2 = ride('cable2'); await shot('reef2'); o.c3 = ride('cable3'); state.camYaw += 2.5; run(.4); await shot('reef3');
renderFrame(); o.tri = renderer.info.render.triangles;
const n = nodes.find(q => q.type === 'sunstone'); put(n.x + 1.2, n.z + 1.2); hero.yaw = Math.atan2(-1.2, -1.2); run(.3); B(7, 1); run(2.5); B(7, 0); o.sun = [n.alive, S.pack];
hero.pos.y = -40; run(2); o.fall = Pos();
return o;
