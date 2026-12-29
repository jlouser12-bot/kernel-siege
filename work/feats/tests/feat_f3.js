tap(0); run(.5); tap(0); run(2); await new Promise(r => setTimeout(r, 1600)); document.getElementById('toast').style.display = 'none';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const BASEUP = ['t_pick1','t_pick2','t_pick3','t_pick4','t_pick5','t_pick6','p_pack1','p_pack2','p_pack3','p_pack4','p_pack5','p_pack6','g_engine1','g_engine2','g_engine3','g_beacon1','g_beacon2','a_glider1','a_glider2','a_glider3','a_glider4','a_balloon','a_storm','f_spring','f_trail','f_gust','f_stride','f_storm','f_gale'];
own(BASEUP); S.clock = .3; const o = {};
window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
own(['a_meteor']);
// METEOR: start 40 m above a cluster of storm rocks on belt1, glide, dive onto them
const ns = nodes.filter(n => n.isle === 'belt1' && n.alive && nodeOpen(n) && n.d.tier <= ST.pickTier); 
const c = ns.map(a => [a, ns.filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 7).length]).sort((a, b) => b[1] - a[1])[0]; const n = c[0]; o.cluster = c[1];
let tx = n.x, tz = n.z; for (const [ox, oz] of [[2.2, 1.5], [-2.2, 1.5], [1.5, -2.2], [-1.5, -2.2]]) if (groundAt(n.x + ox, n.z + oz, 999) > n.y - 2) { tx = n.x + ox; tz = n.z + oz; break; } const gy = n.y; o.g = [groundAt(tx, tz, 999), n.y];
const fly = async (back, pic) => { hero.pos.set(tx, gy + 45, tz - back); hero.vel.set(0, 0, 0); hero.grounded = false; hero.yaw = 0; state.camYaw = Math.PI; state.camPitch = 1.2; look.copy(hero.pos); run(.05);
  run(.2); tap(0); run(.1); B(0, 1); run(.7); o.glide = +hero.glide.toFixed(2); B(6, 1); pad.axes[1] = -1; let t = 0, vmax = 0, shotA = false;
  while (!hero.grounded && t < 9) { run(1 / 60); t += 1 / 60; vmax = Math.max(vmax, -hero.vel.y); if (pic && !shotA && hero.pos.y - gy < 9) { shotA = true; await shot('f3_dive'); } } o.vmax = +vmax.toFixed(1); return t; };
S.up.a_meteor = 0; computeStats(); let t = await fly(12); const off = hero.pos.z - tz; B(6, 0); B(0, 0); pad.axes[1] = 0; run(.3); S.up.a_meteor = 1; computeStats(); o.off = +off.toFixed(1); t = await fly(12 + off, true);
o.t = +t.toFixed(2); o.land = Pos(); o.dist = +Math.hypot(hero.pos.x - n.x, hero.pos.z - n.z).toFixed(1);
B(6, 0); B(0, 0); pad.axes[1] = 0; state.camPitch = .45; state.dist = 10; run(.1); await shot('f3_impact'); run(.15); await shot('f3_impact2'); run(.5); await shot('f3_after');
o.hp = ns.filter(b => Math.hypot(hero.pos.x - b.x, hero.pos.z - b.z) < 10).map(b => [+(Math.hypot(hero.pos.x - b.x, hero.pos.z - b.z)).toFixed(1), +(Math.max(0, b.hp) / b.d.hp).toFixed(2)]);
run(3); o.pack = packCount(); o.met = S.stats.meteors;
// a plain glide landing and a plain fall must not trigger it
hero.pos.y += 12; hero.grounded = false; run(.05); B(0, 1); run(3); B(0, 0); run(1); o.metAfterGlide = S.stats.meteors;
return o;
