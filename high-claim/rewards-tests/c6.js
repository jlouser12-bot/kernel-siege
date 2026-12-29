hud(0); S.clock = .3; setLevel(0, 1);
const w = rewards.save(); for (const id of ['l1', 'l2', 'l3', 'l4', 'l7', 'l8']) { w.got[id] = 1; rewards.defs[id].grant({}); } computeStats(); for (const k in rewards.caskets) rewards.caskets[k].group.visible = false;
run(1); o.table = w.table; o.clock = w.clock; o.l6 = !!rewards.defs.l6; o.l5 = rewards.defs.l5 && rewards.defs.l5.name;
at(main, w.table[0] + 1.9, w.table[1] + 1.7); cam(Math.atan2(2.4, 2.2) + .25, .18, 5.2); run(3); await shot('h_table');
cam(Math.atan2(2.4, 2.2) - .9, .0, 4.2); run(1); await shot('h_table2');
hud(1); tap(2); run(.4); await new Promise(r => setTimeout(r, 400)); o.panel = state.panel; await shot('h_panel'); tap(1); run(.3); hud(0);
S.clock = .9; at(main, 4, 9); cam(1.2, -.2, 7); run(14); await shot('h_aurora'); cam(4.3, -.2, 9); run(6); await shot('h_aurora2');
at(main, w.table[0] + 1.9, w.table[1] + 1.7); cam(Math.atan2(2.4, 2.2) + .25, .18, 5.2); run(1); await shot('h_table_night');
o.trees = ['t0','t1','t2','pine'].map(k => lists[k].length); o.cask = Object.keys(rewards.caskets).map(k => [k, +(rewards.caskets[k].x - main.x).toFixed(1), +(rewards.caskets[k].z - main.z).toFixed(1)]); o.draw = renderer.info.render.calls; o.errs = errs; return o;
