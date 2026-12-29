tap(0); run(.5); tap(0); run(2); for (const u of UPGRADES) if (!u.locked && u.id !== 'n_drum2') S.up[u.id] = 1; S.seen.whole = S.seen.summit = 1; S.seen.drum = S.seen.drumAim = 1; S.stats.crest = 1; S.clock = .3; computeStats(); run(.3); if (state.panel) UI.close(); setLevel(2, 1);
document.getElementById('toast').style.display = 'none'; document.getElementById('guide').style.display = 'none';
window.put = (x, z) => { hero.pos.set(x, groundAt(x, z, 900), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.fade = 1; state.falling = false; };
document.getElementById('title').style.display = 'none'; S.pack = { steel: 6, stormsilver: 3 };
// find an open spot on the hub with a clean throw to another reach: no tree or rock near the hero or the camera
let pick = null; for (const B of ['crest5', 'crest3', 'crest2']) { const c1 = ISLES.crest1, b = ISLES[B]; for (let lx = -10; lx <= 10 && !pick; lx += 1) for (let lz = -10; lz <= 10 && !pick; lz += 1) { const x = c1.x + lx, z = c1.z + lz, g = groundAt(x, z, 900); if (g < -1000) continue; const w = Math.atan2(b.x - x, b.z - z);
    const clear = (px, pz, r) => !colliders.some(c => Math.hypot(c.x - px, c.z - pz) < c.r + r) && !canopies.some(c => Math.hypot(c.x - px, c.z - pz) < c.r + r);
    if (!clear(x, z, 2.2) || !clear(x - Math.sin(w) * 5, z - Math.cos(w) * 5, 2) || !clear(x + Math.sin(w) * 4, z + Math.cos(w) * 4, 1.5)) continue;
    put(x, z); state.camYaw = w + Math.PI + .1; launchers.begin(); for (const cp of [.1, .15, .2, .05, .25, 0, .3, -.05, .35, -.1, .4, -.15, -.2, .45, .5]) { state.camPitch = cp; run(.1); const m = launchers.aim; if (m && m.ok && m.land && m.land.ground && Math.hypot(m.land.p.x - b.x, m.land.p.z - b.z) < b.R - .8) { pick = [x, z, w, B, cp]; break; } } launchers.cancel(); run(.1); } if (pick) break; }
const c5 = ISLES[pick[3]]; put(pick[0], pick[1]); const want = pick[2]; hero.yaw = want;
state.camYaw = want + Math.PI + .1; state.camPitch = pick[4]; launchers.begin(); run(1.2); await shot('aim'); 

tap(0); run(.6); const d = S.drums[0];
// beside the built drum
{ const c = ISLES.crest1, dx = c.x - d.x, dz = c.z - d.z, k = Math.hypot(dx, dz); put(d.x + dx / k * 2.4, d.z + dz / k * 2.4); hero.yaw = Math.atan2(-dx, -dz) + .5; state.camYaw = Math.atan2(dx, dz) + .55; state.camPitch = .28; state.dist = 6; } run(1); await shot('built');
// thrown
state.dist = 7.5; state.camYaw = want + Math.PI - .5; state.camPitch = .15; B(0, 1); hero.pos.set(d.x, d.y + .2, d.z); run(.2); for (let i = 0; i < 58; i++) advance(1 / 60); await shot('thrown'); B(0, 0); run(4);
return { pick, pos: Pos(), on5: Math.hypot(hero.pos.x - c5.x, hero.pos.z - c5.z) < 9 };
