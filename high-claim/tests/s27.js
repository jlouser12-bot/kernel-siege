tap(0); run(.5); tap(0); run(2.5); const o = {}; for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats();
const st = stations.find(s => s.id === 'cart'); S.pack = { iron_ore: 9, sunstone: 2 }; put(st.x, st.z); run(.3); o.prompt = st.prompt(); st.use(); o.p2 = st.prompt(); o.pack = packCount(); const L = cables.find(c => c.stat === 'homeline'); state.camYaw = Math.atan2(L.A.x - L.B.x, L.A.z - L.B.z) + 3.14; state.camPitch = .15; run(2.5); await shot('cart'); run(20.5); o.stock = [S.stock.iron_ore, S.stock.sunstone, S.cart && S.cart.back]; run(12); o.done = S.cart; o.p3 = st.prompt();
// vent: glide into the home vent
const v = vents[0]; hero.pos.set(v.x, v.y0 + 2, v.z); hero.grounded = false; hero.vel && hero.vel.set(0, 0, 0); B(0, 1); const y0 = hero.pos.y; for (let i = 0; i < 40; i++) { hero.wantGlide = true; run(.1); } o.vent = [+y0.toFixed(1), +hero.pos.y.toFixed(1)]; await shot('vent'); B(0, 0);
const n = nodes.find(q => q.type === 'vault'); put(n.x + 1.5, n.z); hero.yaw = Math.atan2(-1.5, 0); state.camYaw = hero.yaw; state.camPitch = .4; run(1); await shot('vault'); S.pack = {}; B(7, 1); run(4); B(7, 0); run(1); o.vault = [n.alive, n.hp, S.pack, Math.hypot(hero.pos.x - n.x, hero.pos.z - n.z).toFixed(1)];
UI.open('catalog'); for (const u of UPGRADES) { const s = Preview.get(u.id, !!u.locked); if (!s || s.length < 2000) (o.err ||= []).push(u.id); }
return o;
