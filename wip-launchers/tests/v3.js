tap(0); run(.5); tap(0); run(2); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = S.seen.summit = 1; S.seen.ventAim = S.seen.wings = 1; S.stats.crest = 1; S.clock = .3; computeStats(); run(.3); if (state.panel) UI.close(); setLevel(2, 1);
document.getElementById('toast').style.display = 'none'; document.getElementById('guide').style.display = 'none'; document.getElementById('title').style.display = 'none';
window.put = (x, z) => { hero.pos.set(x, groundAt(x, z, 900), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.fade = 1; state.falling = false; };
S.pack = { steel: 6, stormsilver: 6 }; const c1 = ISLES.crest1, c5 = ISLES.crest5;
const clear = (px, pz, r) => groundAt(px, pz, 900) > c1.y - 4 && !colliders.some(c => Math.hypot(c.x - px, c.z - pz) < c.r + r) && !canopies.some(c => Math.hypot(c.x - px, c.z - pz) < c.r + r);
let best = null;
for (let lx = -10; lx <= 10; lx += 1) for (let lz = -10; lz <= 10; lz += 1) { const x = c1.x + lx, z = c1.z + lz; if (Math.hypot(lx + 3, lz + 15) < 9) continue; let r = 0; while (r < 6 && [0, 1, 2, 3, 4, 5, 6, 7].every(i => clear(x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r, .3))) r += .5; if (!best || r > best[2]) best = [x, z, r]; }
const P = best, w = Math.atan2(c5.x - P[0], c5.z - P[1]), cam = w + Math.PI + .2, fx = -Math.sin(cam), fz = -Math.cos(cam);
put(P[0] - fx * 2.6 + fz * 1.6, P[1] - fz * 2.6 - fx * 1.6); hero.yaw = Math.atan2(fx, fz); state.camYaw = cam; state.camPitch = -.1; state.dist = 9; launchers.beginV(); run(1.2); const ok = launchers.aim.ok; await shot('vent_place');
tap(0); run(.8); const d = S.vents[0]; if (!d) return { best, ok };
state.camYaw = cam + .5; state.camPitch = .12; state.dist = 6.5; run(1.2); await shot('vent_built');
hero.pos.set(d.x + .6, d.y, d.z); hero.vel.set(0, 0, 0); hero.grounded = true; state.dist = 12; state.camYaw = cam + .35; state.camPitch = .0; run(.3); tap(0); run(.12); tap(0); run(.12); B(0, 1); run(.8); await shot('vent_ride'); run(4); const top = +(hero.pos.y - d.y).toFixed(1);
pad.axes[1] = -1; state.camYaw = w + Math.PI; let t = 0; while (t < 25 && !hero.grounded) { advance(1 / 60); t += 1 / 60; if (Math.hypot(hero.pos.x - c5.x, hero.pos.z - c5.z) < 4) pad.axes[1] = 0; } B(0, 0); pad.axes[1] = 0;
return { best, ok, top, t: +t.toFixed(1), pos: Pos(), on5: Math.hypot(hero.pos.x - c5.x, hero.pos.z - c5.z) < 10, lift: ST.ventLift };
