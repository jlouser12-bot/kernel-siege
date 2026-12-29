hud(0); S.clock = .3; setLevel(0, 1); run(3);
const m = stations.find(s => s.id === 'mast'); o.mast = m && [+m.x.toFixed(1), +m.y.toFixed(1), +m.z.toFixed(1), !!(m.hidden && m.hidden())];
let k = rewards.caskets.l4; o.early = k && [k.locked, +k.x.toFixed(1), +k.y.toFixed(1), +k.z.toFixed(1)];
if (m && !k) { hero.pos.set(m.x + 6, m.y + 1, m.z + 6); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; look.copy(hero.pos); run(4); k = rewards.caskets.l4; o.early2 = k && [k.locked, +k.x.toFixed(1), +k.z.toFixed(1)]; }
if (k) { hero.pos.set(k.x + 1.9, 0, k.z + 1.4); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; look.copy(hero.pos); cam(Math.atan2(1.9, 1.4) + .5, .2, 5); run(1.5); hud(1); run(.2); await shot('k_sealed'); hud(0);
  tap(2); run(.3); o.stillThere = !!rewards.caskets.l4 && state.panel !== 'reward'; own(['n_cable7']); run(4); o.unlocked = rewards.caskets.l4 && !rewards.caskets.l4.locked;
  tap(2); run(4.6); await shot('k_rise'); run(2.2); await new Promise(r => setTimeout(r, 1300)); await shot('k_card'); tap(0); run(2.6); o.got = Object.keys(rewards.save().got); }
S.clock = .9; at(main, 4, 9); let tries = 0; while (!rewards.save().starPos && tries++ < 200) run(.25); const sp = rewards.save().starPos; o.sp = sp;
if (sp) { hero.pos.set(sp[0] + 2, sp[1], sp[2] + 1.4); look.copy(hero.pos); cam(Math.atan2(2, 1.4) + .5, .3, 4.2); run(3); await shot('k_star'); }
o.errs = errs; return o;
