setLevel(0, .6); const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; S.seen.letter = 1; S.seen.windRide = 1;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); run(.5);
const I = ISLES.crestw7; let bk = null; for (const [dx, dz] of [[3, 3], [-4, 2], [5, -4], [0, 6]]) { const y = groundAt(I.x + dx, I.z + dz, 999); if (y > -50 && Math.abs(y - I.y) < 25) { bk = { x: I.x + dx, y, z: I.z + dz, k: 'crestw7' }; break; } }
S.streams = [bk]; run(.3); const r = streams.routes[0], A = new THREE.Vector3();
hero.pos.set(streams.foot.x, 0, streams.foot.z); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; hero.vel.set(0, 0, 0); run(.4); tap(0); run(.15); tap(0); run(.15); B(0, 1);
let T = 0; while (T < 14) { const q = streams.nearest(r, hero.pos); streams.at(r, Math.min(1, q.u + .035), A); state.camYaw = Math.atan2(hero.pos.x - A.x, hero.pos.z - A.z); pad.axes[1] = T < 1.5 ? 0 : -1; run(.1); T += .1; }
state.camPitch = .12; state.dist = 9; run(.05); for (let i = 0; i < 8; i++) { renderFrame(); await new Promise(r => setTimeout(r, 900)); } await shot(NAME); state.camYaw += .9; state.camPitch = .3; run(.03); await shot(NAME + '_side');
return { inside: !!streams.inside, errs };
