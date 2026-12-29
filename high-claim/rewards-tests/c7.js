hud(0); S.clock = .3; setLevel(0, 1);
o.cask = Object.keys(rewards.caskets).map(k => [k, +(rewards.caskets[k].x - main.x).toFixed(1), +(rewards.caskets[k].z - main.z).toFixed(1)]);
at(main, 5, 9); cam(.4, .35, 13); run(1.5); o.draw0 = renderer.info.render.calls; await shot('i_yard');
for (const id of ['l1', 'l2', 'l3']) { const k = rewards.caskets[id]; if (!k) { o['no_' + id] = 1; continue; }
  hero.pos.set(k.x + 1.5, 0, k.z + 1.6); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 99); hero.grounded = true; look.copy(hero.pos); cam(.7, .25, 7); run(.6);
  tap(2); run(2.4); if (id === 'l3') await shot('i_open'); run(1.4); if (id === 'l3') await shot('i_rise'); run(3.6); await new Promise(r => setTimeout(r, 1300)); await shot('i_card_' + id); tap(0); run(2.6); await new Promise(r => setTimeout(r, 1100)); }
o.got = Object.keys(rewards.save().got); o.equip = S.equip; o.left = Object.keys(rewards.caskets); o.panel = state.panel;
at(main, 5, 9); cam(.4, .35, 13); run(2); o.draw1 = renderer.info.render.calls; await shot('i_yard2');
Save.tick(true); const j = JSON.parse(JSON.stringify(S.rw)); o.rw = j;
o.errs = errs; return o;
