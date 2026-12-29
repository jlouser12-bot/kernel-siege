tap(0); run(.5); tap(0); run(2.5); const errs = []; window.addEventListener('error', e => errs.push(e.message)); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); S.seen.whole = S.seen.summit = 1; run(.5); await shot('zz');
const st = stations.find(q => q.id === 'jaw'), f = ISLES.frostw7; const cam = (yaw, pitch, dist) => { state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; run(.15); };
hero.pos.set(f.x + 6, groundAt(f.x + 6, f.z + 6, 500), f.z + 6); hero.grounded = true; run(.3); let i = 0; for (const a of [.8, 2.4, -2.2, -.8]) { cam(a, .45, 24); await shot('sk' + i++); }
const l = ISLES.frostl7; hero.pos.set(l.x + 3, groundAt(l.x + 3, l.z - 3, 500), l.z - 3); run(.3); cam(.6, .5, 16); await shot('sk4');
const h = stations.find(q => q.id === 'hoist'); hero.pos.set(h.x + 2, groundAt(h.x + 2, h.z + 2, 500), h.z + 2); run(.3); cam(2.6, .55, 10); await shot('sk5');
return { errs };
