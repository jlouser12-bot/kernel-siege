// Lightway: turn each mirror to its good notch, check links and walk every bridge. Pictures.
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2);
for (const id of ['g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7', 'n_aurora']) S.up[id] = 1; S.stock.salt = 5; S.stock.aurora = 6; S.stock.starmetal = 4; computeStats(); run(.5);
const out = {}, F = frostRoad, L = F.L, use = id => stations.find(s => s.id === id).use();
const stand = m => { hero.pos.set(m.x + 1, m.y + .1, m.z + .6); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); };
out.before = L.mirrors.map(m => L.isOn(m));
for (const m of L.mirrors) { stand(m); let n = 0; while (!(L.isOn(m) && L.facing(m) === m.targets[0]) && n++ < 30) { use('mir_' + m.key); run(.1); } out[m.key] = n; }
out.after = L.mirrors.map(m => L.isOn(m)); run(.5); out.links = L.links.map(k => k.up);
// walk every bridge of the road
const walk = (k) => { hero.pos.copy(k.A); hero.pos.y += .2; hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); let t = 0; const tx = k.B.x, tz = k.B.z;
  while (t < 30) { state.camYaw = Math.atan2(hero.pos.x - tx, hero.pos.z - tz); pad.axes[1] = -1; run(.1); t += .1; if (Math.hypot(hero.pos.x - tx, hero.pos.z - tz) < .6) break; if (hero.pos.y < k.B.y - 12) break; } pad.axes[1] = 0; return [+t.toFixed(1), Math.hypot(hero.pos.x - tx, hero.pos.z - tz) < 1, +hero.pos.y.toFixed(1), +k.B.y.toFixed(1)]; };
L.wheelT = 0; out.walks = L.links.filter((k, i) => i !== 3).map(walk);
stand({ x: L.loom.x, y: L.loom.y, z: L.loom.z + 4 }); L.wheelT = 0; use('loom'); out.loom = S.road5.l.loom;
const cam = (x, y, z, yaw, pitch, dist) => { hero.pos.set(x, y, z); look.copy(hero.pos); state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; run(.3); };
state.freeze = false;
cam(frostl3.x + 2, frostl3.y + .2, frostl3.z - 2, 2.4, .25, 11); await shot('l_split');
cam(frostl2.x + 3, frostl2.y + .2, frostl2.z + 3, -2.3, .3, 12); await shot('l_bridge');
cam(frostl7.x - 2, frostl7.y + .2, frostl7.z - 7, 3.14, .15, 13); await shot('l_loom');
cam(frostl6.x, frostl6.y + .2, frostl6.z - 3, 3.3, .25, 12); await shot('l_wheel');
out.errs = errs; return out;
