hud(0); S.clock = .3; setLevel(0, 1);
const k = rewards.caskets.l1; const face = (dx, dz, yawOff, pitch, dist) => { hero.pos.set(k.x + dx, 0, k.z + dz); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 99); hero.grounded = true; look.copy(hero.pos); cam(Math.atan2(dx, dz) + yawOff, pitch, dist); };
face(1.9, 1.2, .5, .22, 3.6); run(1.5); await shot('j_idle');
tap(2); for (const [nm, d] of [['j_a', .7], ['j_b', .7], ['j_c', .9], ['j_d', .9], ['j_e', .9], ['j_f', .9], ['j_g', .9]]) { run(d); await shot(nm); }
run(1.5); await new Promise(r => setTimeout(r, 1200)); tap(0); run(2.6);
const w = rewards.save(); for (const id of ['l2', 'l3', 'l4']) { w.got[id] = 1; rewards.defs[id].grant({}); } computeStats(); for (const q in rewards.caskets) rewards.caskets[q].group.visible = false;
at(main, 6, 12); hero.yaw = 0; cam(Math.PI + .9, .1, 2.1); run(1); await shot('j_hipL'); cam(Math.PI - .9, .1, 2.1); run(.5); await shot('j_hipR');
const c = w.clock; at(main, c[0] + 1.6, c[1] + 1.4); cam(Math.atan2(1.6, 1.4) + .3, .12, 3.2); run(1); await shot('j_clock');
o.errs = errs; return o;
