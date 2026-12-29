tap(0); run(.5); tap(0); run(2); await new Promise(r => setTimeout(r, 1600)); document.getElementById('toast').style.display = 'none';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const BASEUP = ['t_pick1','t_pick2','t_pick3','t_pick4','t_pick5','t_pick6','p_pack1','p_pack2','p_pack3','p_pack4','p_pack5','p_pack6','g_engine1','g_engine2','g_engine3','g_beacon1','g_beacon2','a_glider1','a_glider2','a_glider3','a_glider4','a_balloon','a_storm','f_spring','f_trail','f_gust','f_stride','f_storm','f_gale'];
own(BASEUP); S.clock = .3; const o = {};
window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
own(['t_pick7', 'n_cable5']);
const ns = nodes.filter(n => n.isle === 'crest1' && n.d.item === 'prism' && n.alive && nodeOpen(n)); o.cnt = ns.length; const n = ns[0];
let ax = 0, az = 0; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, x = n.x + Math.sin(a) * 9, z = n.z + Math.cos(a) * 9; if (groundAt(x, z, 999) > n.y - 2 && Math.abs(groundAt(x, z, 999) - n.y) < 2 && nodes.every(m => !m.alive || Math.hypot(m.x - x, m.z - z) > 3.5)) { ax = Math.sin(a); az = Math.cos(a); break; } }
put(n.x + ax * 9, n.z + az * 9); hero.yaw = Math.atan2(-ax, -az); state.camYaw = hero.yaw + Math.PI; state.camPitch = .3; state.dist = 6; run(.4);
o.near = !!findTarget(); o.hp0 = n.hp; B(7, 1); run(.5); await shot('f2_lance'); state.camYaw += 1.25; state.dist = 9; run(.2); await shot('f2_lance_side'); state.camYaw -= 1.25;
let t = 0; while (n.alive && t < 20) { run(.1); t += .1; } o.breakT = +t.toFixed(1); run(2.5); B(7, 0); run(.3); o.pack = packCount(); o.swing = hero.swing; o.moved = Pos();
// compare: time to break the same kind of rock by hand
const m = ns[1]; put(m.x + m.r + .8, m.z); hero.yaw = -Math.PI / 2; state.camYaw = hero.yaw + Math.PI; run(.3); B(7, 1); t = 0; while (m.alive && t < 20) { run(.1); t += .1; } B(7, 0); o.handT = +t.toFixed(1);
return o;
