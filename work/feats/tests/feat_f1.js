tap(0); run(.5); tap(0); run(2); await new Promise(r => setTimeout(r, 1600)); document.getElementById('toast').style.display = 'none';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const BASEUP = ['t_pick1','t_pick2','t_pick3','t_pick4','t_pick5','t_pick6','p_pack1','p_pack2','p_pack3','p_pack4','p_pack5','p_pack6','g_engine1','g_engine2','g_engine3','g_beacon1','g_beacon2','a_glider1','a_glider2','a_glider3','a_glider4','a_balloon','a_storm','f_spring','f_trail','f_gust','f_stride','f_storm','f_gale'];
own(BASEUP); S.clock = .3; const o = {};
window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
const ns = nodes.filter(n => n.isle === 'belt1' && n.d.item === 'storm_ore' && n.alive);
// the rock with the closest two neighbours
const n = ns.map(a => [a, ns.filter(b => b !== a).map(b => Math.hypot(a.x - b.x, a.z - b.z)).sort((x, y) => x - y)[1]]).sort((a, b) => a[1] - b[1])[0][0];
const others = ns.filter(b => b !== n).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, 2);
const mx = (others[0].x + others[1].x) / 2 - n.x, mz = (others[0].z + others[1].z) / 2 - n.z, L = Math.hypot(mx, mz);
put(n.x - mx / L * (n.r + .9), n.z - mz / L * (n.r + .9)); hero.yaw = Math.atan2(mx, mz); state.camYaw = hero.yaw + Math.PI - .9; state.camPitch = .5; state.dist = 7; run(.4);
o.d = others.map(b => +Math.hypot(b.x - n.x, b.z - n.z).toFixed(1));
o.pack0 = packCount(); B(7, 1); let broke = -1;
for (let i = 0; i < 600; i++) { run(1 / 60); if (!n.alive && broke < 0) { broke = i; } if (broke >= 0 && i === broke + 6) await shot('f1_arc'); if (broke >= 0 && i === broke + 30) await shot('f1_burst'); if (broke >= 0 && i === broke + 46) await shot('f1_streak'); if (broke >= 0 && i > broke + 200) break; }
B(7, 0); o.broke = broke; o.pack1 = packCount(); o.alive = ns.map(m => +(m.hp / m.d.hp).toFixed(2)); o.chunks = chunks.filter(c => !c.debris).length;
return o;
