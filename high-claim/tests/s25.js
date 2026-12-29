tap(0); run(.5); tap(0); run(2.5); const o = {};
o.dig = nodes.filter(n => n.type === 'dig').map(n => [n.isle, n.alive]).length;
const n = nodes.find(q => q.type === 'dig'); put(n.x + 1.3, n.z + 1.3); hero.yaw = Math.atan2(-1.3, -1.3); state.camYaw = hero.yaw; state.camPitch = .35; run(1.2); await shot('dig'); B(7, 1); run(4); B(7, 0); run(1); o.got = [n.alive, S.pack, S.nodes[n.id] | 0];
const before = S.nodes[n.id]; S.playtime = 700; run(3); o.rain = [rain.on, +(before - S.nodes[n.id]).toFixed(1)]; state.camPitch = .1; run(.5); await shot('rain'); S.playtime = 20; run(4); o.after = [rain.on, rain.amt];
return o;
