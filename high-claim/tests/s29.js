tap(0); run(.5); tap(0); run(2.5); const o = {};
renderFrame(); o.lockedVis = [belt1.group.visible, beltPatches.length, beltPatches.filter(p => p.m.visible).length, nodes.filter(n => n.isle.startsWith('belt') && n.mesh.visible).length]; o.triLocked = renderer.info.render.triangles;
for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); run(.3); o.openVis = [belt1.group.visible, beltPatches.filter(p => p.m.visible).length, nodes.filter(n => n.isle.startsWith('belt') && n.mesh.visible).length]; o.st = [ST.pickTier, ST.packCap, ST.beacon, ST.skylift, ST.extraDrop];
const ride = stat => { const c = cables.find(q => q.stat === stat); hero.pos.set(c.A.x, c.A.y - 3, c.A.z); hero.grounded = true; state.zip = { t: 0, dir: 1, c }; run(14); return [Pos(), hero.grounded]; };
o.lift = ride('skylift'); state.camYaw += 2.6; run(.6); await shot('belt1'); renderFrame(); o.tri1 = renderer.info.render.triangles;
o.c4 = ride('cable4'); state.camYaw += 2.6; run(.6); await shot('belt2'); renderFrame(); o.tri2 = renderer.info.render.triangles;
const n = nodes.find(q => q.type === 'heart'); put(n.x + 1.2, n.z); hero.yaw = Math.atan2(-1.2, 0); S.pack = {}; run(.3); B(7, 1); run(3); B(7, 0); run(1); o.heart = [n.alive, S.pack];
o.steelRec = canSmelt(RECIPES.find(r => r.id === 'stormsilver')); S.stock.storm_ore = 3; run(30); o.silver = S.stock.stormsilver;
UI.open('catalog'); o.err = []; for (const u of UPGRADES) { const s = Preview.get(u.id, !!u.locked); if (!s || s.length < 2000) o.err.push(u.id); }
hero.pos.y = -60; run(2); o.fall = Pos();
return o;
