hud(0); S.clock = .3; setLevel(0, 1); run(2); const w = rewards.save(); for (const id of ['l1', 'l2', 'l3', 'l4', 'l5']) { w.got[id] = 1; } own(['n_cable7', 'g_gate2']); computeStats();
const c = rewards.LAYERS.find(q => q.id === 'l6').near(); hero.pos.set(c.x + 7, c.y + 2, c.z + 7); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; look.copy(hero.pos); run(6); rewards.sync(); run(1);
const k = rewards.caskets.l6; hero.pos.set(k.x + 1.5, k.y, k.z + 1.6); look.copy(hero.pos); cam(.7, .25, 7); run(16);
o.g = griffin.rig && griffin.rig.root ? [griffin.rig.root.visible, +Math.hypot(griffin.rig.root.position.x - hero.pos.x, griffin.rig.root.position.z - hero.pos.z).toFixed(1)] : null; o.stage = S.griffin && S.griffin.stage;
tap(2); run(6.9); await new Promise(r => setTimeout(r, 1300)); tap(0); await new Promise(r => setTimeout(r, 1000)); run(1.9); await shot('n_show1'); run(1.2); await shot('n_show2'); run(1.2); await shot('n_show3'); run(3); await shot('n_show4');
o.reg = S.griffin.regalia; o.gd = griffin.rig && +Math.hypot(griffin.rig.root.position.x - hero.pos.x, griffin.rig.root.position.z - hero.pos.z).toFixed(1); o.errs = errs; return o;
