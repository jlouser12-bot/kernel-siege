tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); run(1);
renderer.info.autoReset = false; const o = {};
const meas = () => { let t = 0, c = 0; for (let i = 0; i < 4; i++) { renderer.info.reset(); renderFrame(); t = Math.max(t, renderer.info.render.triangles); c = Math.max(c, renderer.info.render.calls); } return [t, c]; };
const mine = scene.children.filter(c => c.type === 'Group' && c.children.length > 120 && c.children.length < 200);
o.mineN = mine.length;
for (const [k, key, tx, tz] of [['hubN', 'frost1', -118, -200], ['hubL', 'frost1', -52, 172], ['hubW', 'frost1', 244, -158], ['w4', 'frostw4', 244, -158], ['l3', 'frostl3', -52, 172], ['n4', 'frostn4', -114, -213], ['crest', 'crest1', -100, -40]]) {
  const p = ISLES[key]; hero.pos.set(p.x, groundAt(p.x, p.z, 500), p.z); hero.grounded = true; state.camYaw = Math.atan2(p.x - tx, p.z - tz); state.camPitch = .15; run(1.5);
  const a = meas(); for (const i of FROSTROAD) i.group.visible = false; frostRoad.grp && (frostRoad.grp.visible = false); for (const g of mine) g.visible = false; const b = meas(); for (const g of mine) g.visible = true; for (const i of FROSTROAD) i.group.visible = true;  o[k] = [a, b]; }
return o;
