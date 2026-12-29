hud(0); S.clock = .3; setLevel(0, 1); document.getElementById('toast').style.visibility = '';
const w = rewards.save(); for (const id of ['l1', 'l2', 'l3', 'l4']) { w.got[id] = 1; rewards.defs[id].grant({}); } computeStats(); for (const k in rewards.caskets) rewards.caskets[k].group.visible = false;
let n = nodes.filter(q => q.alive && !q.d.dig && q.isle === main.id && q.mesh.visible).sort((a, b) => Math.hypot(a.x - main.x, a.z - main.z) - Math.hypot(b.x - main.x, b.z - main.z))[2] || nodes.find(q => q.alive && !q.d.dig && q.mesh.visible);
o.node = [n.type, n.isle, +n.x.toFixed(1), +n.z.toFixed(1)];
hero.pos.set(n.x + 2.2, 0, n.z + 1.4); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; look.copy(hero.pos); cam(.6, .3, 6); run(1.2); await shot('f_hip');
hitNode(n, 1e6); run(.4); o.dead = !n.alive; o.moved = [+n.x.toFixed(1), +n.z.toFixed(1)]; hero.pos.set(n.x + 2.6, 0, n.z + 1.8); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); look.copy(hero.pos); cam(Math.atan2(hero.pos.x - n.x, hero.pos.z - n.z) + .5, .2, 5.2);
run(.8); await shot('f_fly'); run(2.5); o.pk = rewards.mods[2].peek(); o.n = [n.x, n.y, n.z, n.size].map(v => +v.toFixed(1)); o.hero = hero.pos.toArray().map(v => +v.toFixed(1)); await shot('f_rain1'); run(4); await shot('f_rain2'); run(3.9); await shot('f_back'); o.alive = n.alive; o.left = w.sg.n; run(2);
cam(state.camYaw, .2, 2.6); run(.5); await shot('f_close');
/* starfall */
at(main, 4, 10); cam(1.2, -.12, 7); S.clock = .9; run(1.5); o.night = +U.uNight.value.toFixed(2); 
let tries = 0, k2 = 0; while (!rewards.save().starPos && tries++ < 160) { run(.25); if (rewards.mods[3].peek() === 'fall') { const q = rewards.mods[3].peek(1); state.camYaw = Math.atan2(hero.pos.x - q.x, hero.pos.z - q.z); k2++; if (k2 === 10) await shot('g_fall1'); if (k2 === 12) await shot('g_fall2'); } }
o.starPos = rewards.save().starPos; run(.4); await shot('g_land'); const sp = o.starPos;
if (sp) { hero.pos.set(sp[0] + 1.8, sp[1], sp[2] + 1.2); look.copy(hero.pos); cam(Math.atan2(1.8, 1.2) + .6, .5, 6); run(2.5); await shot('g_star'); const coin = S.coin; o.near = stations.filter(q => !(q.hidden && q.hidden()) && Math.hypot(q.x - hero.pos.x, q.z - hero.pos.z) < (q.r || 2.5)).map(q => q.id); o.hy = [+hero.pos.y.toFixed(2), hero.grounded, state.panel]; tap(2); run(.5); await shot('g_crack'); run(2); o.coin = S.coin - coin; o.pos2 = rewards.save().starPos || null; o.stars = rewards.save().stars; await shot('g_after'); }
o.draw = renderer.info.render.calls; o.errs = errs; return o;
