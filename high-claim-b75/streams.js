/* ---------- wind streams: a road of rising air from home to a beacon he has planted ----------
   Own file, loaded after thumper.js. The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh, 2026-12-29: getting home is easy (glide), getting out is hard; he wants something "halfway to the Griffin".
   He turned the kite tow down ("I don't want it to be more convenient than having my own griffin to ride") and chose this:
   "make it so that the wind streams are not more convenient than the flying of the griffin. So maybe they take a bit of a
   longer route than a direct one, and they're not faster than the griffin."
   What it is:
     - Pack menu, "Raise a wind beacon here", on any island he is standing on. A wind vane appears in the yard at home.
     - From the vane a stream of air runs out to each beacon in a long bow with bends in it, climbing all the way.
     - He jumps into the updraft at the vane, opens his wings, and FLIES the stream himself. Inside it the air holds him
       up (the game's own updraft rule) and no more than that: it does not push him along, and his speed in it is held
       under the griffin's. If he drifts out of it he is simply gliding again and sinks.
   Why it cannot skip anything: the stream never rises above its beacon, and a beacon stands only where he has stood.
   It never runs through the north road's sinking air unless the beacon itself is on that road.
   No new button. No flash, no camera shake. Streaks are read by motion and shape, not colour. */
const STREAM = {
  upgrades: [
    { id: 'n_stream1', track: 'network', name: 'Wind beacons', desc: 'A wind vane for the yard and two beacons to raise wherever you have got to (pack menu). A stream of rising air runs from the vane to each beacon by a long, winding way. Jump into the updraft at the vane, open your wings and fly along it: the air holds you up as long as you stay inside. It is no faster than your own wings, and it only leads where you have already stood.', mats: { stormsilver: 6, skyglass: 6, gear: 2 }, fx: { stream: 1 } },
    { id: 'n_stream2', track: 'network', name: 'Third beacon', desc: 'One more beacon, and wider streams that are easier to stay inside.', mats: { cloudsteel: 5, prism: 2, stormsilver: 4 }, needs: 'n_stream1', fx: { stream: 2 } },
  ], after: 'n_drum2',
  beacons: [0, 2, 3],     // how many he can have standing, by tier
  radius: [0, 7, 9],      // how far from the middle of the stream the air still holds him, by tier (metres)
  cap: 12,                // his speed over the ground inside a stream never passes this (griffin cruise is 16 to 19 m/s)
  bow: .26,               // the route swings out sideways by this share of the straight distance (about 1.2 times as long)
  bends: .05,             // and weaves by this share on top
  rise: 9,                // height of the updraft at the vane, where every stream begins
  above: 6,               // the stream ends this far above its beacon
  minFar: 60,             // a beacon must be at least this far from the vane
  gap: 30,                // and this far from another beacon
  yard: [[6, -20], [-6.5, -9], [10.5, 4.5], [-9, 3], [12, -9], [-3, 12], [14, 10], [-14, -4], [-12, 14], [18, -2], [0, 16]], // home island spots tried for the vane, first clear one wins
};
{ for (const u of STREAM.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === (u.needs || STREAM.after)); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const streams = (() => {
  const tier = () => ST.stream || 0, beacons = () => S.streams || (S.streams = []);
  const SKY = [['crest', 'the crystal heights'], ['frost', 'the frost crown'], ['belt', 'the storm belt'], ['reef', 'the canyon reefs'], ['ruin', 'the old houses'], ['ember', 'the ember sky'], ['quiet', 'the quiet sky'], ['wreck', 'the wrecks']];
  const skyOf = k => { for (const [p, n] of SKY) if (k && k.startsWith(p)) return n; return 'the home isles'; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };

  /* ----- models ----- */
  const red = C('#d8433a'), cream = C('#f6ecd8'), wood = C('#6d4440'), dark = C('#3d3346'), brass = C('#d9a441');
  // a windsock: a striped cone lying along +z, mouth at the origin
  const sockGeo = s => merge([0, 1, 2, 3].map(i => paint(move(CYL(.3 * s * (1 - i * .2), .3 * s * (1 - (i + 1) * .2), .5 * s, 8, 1, true), 0, 0, (.25 + i * .5) * s, 1.5708), i % 2 ? cream : red, .1)).concat([paint(move(TOR(.3 * s, .035 * s, 5, 14), 0, 0, 0), dark)]));
  const sockS = sockGeo(1), sockB = sockGeo(1.7);
  const beaconGeo = merge([paint(move(CYL(.06, .09, 3.4, 6), 0, 1.7, 0), wood), paint(move(CYL(.24, .3, .2, 8), 0, .1, 0), dark), paint(move(ICO(.1, 0), 0, 3.5, 0), brass, .4), paint(move(CYL(.02, .02, .5, 4), 0, 3.2, .2, 1.5708), dark)]);
  const vaneGeo = merge([paint(move(CYL(.1, .15, 5.4, 8), 0, 2.7, 0), wood), paint(move(CYL(.6, .72, .24, 10), 0, .12, 0), dark), paint(move(TOR(.5, .05, 6, 18), 0, .3, 0, 1.5708), brass, .2), paint(move(ICO(.14, 0), 0, 5.6, 0), brass, .5)]);
  // the turning head of the vane: four cups on arms
  const cupsGeo = merge([0, 1, 2, 3].flatMap(i => { const a = i * 1.5708; return [paint(move(CYL(.02, .02, .8, 4), Math.sin(a) * .4, 0, Math.cos(a) * .4, 1.5708, a), dark), paint(move(new T.SphereGeometry(.16, 8, 6, 0, 3.1416), Math.sin(a) * .8, 0, Math.cos(a) * .8, 0, a + 1.5708), i % 2 ? cream : red, .1)]; }));

  /* ----- the vane at home ----- */
  const vane = { x: 0, y: 0, z: 0 };
  { let ok = false; for (const [lx, lz] of STREAM.yard) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100 || [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([u, v]) => Math.abs(main.at(x + u, z + v) - y) > .7)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 3) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.2) || Math.hypot(HOME.x - x, HOME.z - z) < 4) continue; Object.assign(vane, { x, y, z }); ok = true; break; }
    if (!ok) { const x = main.x + STREAM.yard[0][0], z = main.z + STREAM.yard[0][1]; Object.assign(vane, { x, y: main.at(x, z), z }); } }
  const live = () => tier() > 0 && beacons().length > 0;
  const vaneM = new T.Mesh(vaneGeo, MAT.prop); vaneM.castShadow = true; vaneM.position.set(vane.x, vane.y, vane.z); vaneM.visible = false; scene.add(vaneM);
  const cups = new T.Mesh(cupsGeo, MAT.prop); cups.position.set(vane.x, vane.y + 5.3, vane.z); cups.visible = false; scene.add(cups);
  const vaneSock = new T.Mesh(sockB, MAT.prop); vaneSock.position.set(vane.x, vane.y + 4.6, vane.z); vaneSock.visible = false; scene.add(vaneSock);
  const vaneCol = { x: vane.x, z: vane.z, r: .3, y0: vane.y - 1, y1: vane.y - 6 }; colliders.push(vaneCol);
  // the foot of every stream: an ordinary updraft beside the vane (the game draws and runs it)
  const foot = { x: vane.x + 2.4, z: vane.z + 1.2 }; const footVent = mkVent(foot.x, foot.z, vane.y - 1, vane.y + STREAM.rise, live); footVent.seen = 1; vents.push(footVent);
  stations.push({ id: 'windvane', name: 'Wind vane', x: vane.x, z: vane.z, y: vane.y, r: 2.2, hidden: () => !tier(), prompt: () => { const n = beacons().length; return !n ? 'Wind vane: raise a beacon somewhere first (pack menu)' : `Wind vane: ${n} stream${n > 1 ? 's' : ''} out. Jump into the updraft and open your wings`; },
    use: () => { const R = routes.filter(r => r.ok); toast(!beacons().length ? 'No wind beacon stands anywhere yet. Raise one from the pack menu on an island far from home.' : R.length ? 'Streams from here: ' + R.map(r => `${skyOf(r.b.k)}, ${Math.round(r.len / 10) * 10} m`).join('; ') + '. The air holds you up while you stay inside. It will not hurry you.' : 'The wind cannot find a way to your beacons from here.', 7000); } });

  /* ----- routes ----- */
  const inRock = (x, y, z, cl = 7) => { for (const i of islands) { if (!i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const h = i.at(x, z); if (h > -100) { if (y < h + cl && y > i.y - i.R * 1.8) return true; } else if (Math.hypot(x - i.x, z - i.z) < i.R * 1.15 && y < i.y + 2 && y > i.y - i.R * 1.8) return true; } return false; };
  const N = 96, routes = [];
  // the path from the top of the foot updraft to above the beacon: bowed out to one side with bends in it, climbing all the way
  function trace(b, side, k) {
    const ax = foot.x, ay = vane.y + STREAM.rise - 1, az = foot.z, bx = b.x, by = b.y + STREAM.above, bz = b.z, dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), px = -dz / d, pz = dx / d, P = new Float32Array((N + 1) * 3);
    const north = b.k && b.k.startsWith('crestn'); let ok = true, len = 0, bad = -1, lane = 0;
    for (let i = 0; i <= N; i++) { const u = i / N, off = side * k * d * (STREAM.bow * Math.sin(Math.PI * u) + STREAM.bends * Math.sin(Math.PI * 4 * u) * Math.sin(Math.PI * u)), x = ax + dx * u + px * off, z = az + dz * u + pz * off, y = ay + (by - ay) * smooth(0, 1, u);
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; if (i) len += Math.hypot(x - P[i * 3 - 3], y - P[i * 3 - 2], z - P[i * 3 - 1]);
      if (i > 1 && i < N - 1 && (u < .12 || u > .88 ? inRock(x, y, z, 1.5) : inRock(x, y, z) || inRock(x, y - 5, z))) { ok = false; if (bad < 0) bad = i; } /* near either end it only has to clear the ground it starts from and ends over */
      if (!north && typeof roadN !== 'undefined' && roadN.lane && roadN.lane({ x, y, z })) { ok = false; lane++; } }
    return { b, P, len, ok, d, side, k, bad, lane };
  }
  function route(b) { let last = null; for (const k of [1, 1.5, .6, 2, .3, 2.7, 3.4]) for (const side of [1, -1]) { const r = trace(b, (hash3(b.x, b.z, 7) > .5 ? 1 : -1) * side, k); if (r.ok) return r; last = r; } return last; }
  function rebuild() { routes.length = 0; if (!S) return; for (const b of beacons()) routes.push(route(b)); dirty = true; }
  let dirty = true, sig = '';

  /* ----- beacons ----- */
  const nearBeacon = () => { const p = hero.pos; return beacons().find(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.6 && Math.abs(q.y - p.y) < 3); };
  function plant() {
    if (!tier()) return false; const p = hero.pos, near = nearBeacon();
    if (near) { beacons().splice(beacons().indexOf(near), 1); sfx('pick'); toast('Wind beacon taken down. It is back in your pack.', 3500); Save.dirty = true; Save.tick && Save.tick(true); return true; }
    if (!hero.grounded || state.zip || state.skiff || state.falling || state.launch) { toast('Stand on the ground to raise a wind beacon.'); return false; }
    if (beacons().length >= STREAM.beacons[tier()]) { toast(`All ${STREAM.beacons[tier()]} of your wind beacons are standing. Take one down first: stand at it and open the pack menu.`, 6000); return false; }
    const k = isleAt(p.x, p.z, p.y); if (!k) { toast('A wind beacon needs an island under it.'); return false; }
    if (typeof roadN !== 'undefined' && roadN.lane && roadN.lane(p)) { toast('The sinking air here would swallow a stream. Raise the beacon on still ground.', 4500); return false; }
    const x = p.x + Math.sin(hero.yaw) * 1.4, z = p.z + Math.cos(hero.yaw) * 1.4, y = groundAt(x, z, p.y + 1.2);
    if (Math.abs(y - p.y) > .9 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .6 && y < c.y1 && y > c.y0 - 2) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - x, s.z - z) < Math.min(s.r || 2, 2.2) + .6)) { toast('No room for a wind beacon here. Stand on open, level ground.'); return false; }
    if (Math.hypot(x - vane.x, z - vane.z) < STREAM.minFar) { toast('Too close to home for a stream. Raise the beacon somewhere far off.', 4500); return false; }
    if (beacons().some(q => Math.hypot(q.x - x, q.z - z) < STREAM.gap)) { toast('Too close to another of your beacons.', 4000); return false; }
    const r2 = n => Math.round(n * 100) / 100, b = { x: r2(x), y: r2(y), z: r2(z), k }, rt = route(b);
    if (!rt.ok) { toast('The wind cannot find a clear way from home to here. Try another spot or another island.', 5500); return false; }
    beacons().push(b); sfx('drop'); sfx('ding', 1.2, .5); S.stats.windBeacons = (S.stats.windBeacons || 0) + 1; Save.dirty = true; Save.tick && Save.tick(true);
    toast(S.seen.windBeacon ? `Wind beacon raised on ${skyOf(k)}. The stream is ${Math.round(rt.len / 10) * 10} m long.` : `Wind beacon raised on ${skyOf(k)}. A stream now runs here from the wind vane in your yard at home. Fly it with your wings open.`, 7000); S.seen.windBeacon = 1; return true;
  }
  const packRow = close => { const near = S && nearBeacon(), n = beacons().length, max = STREAM.beacons[tier()];
    return { img: 'n_stream1', html: near ? 'Take down this wind beacon' : 'Raise a wind beacon here', sub: near ? 'It goes back in your pack to raise somewhere else.' : `A stream of rising air will run here from the vane at home. ${n} of ${max} standing.`, act: () => { close(); plant(); } }; };

  /* ----- beacon models ----- */
  const pool = []; const model = i => { while (pool.length <= i) { const g = new T.Group(), m = new T.Mesh(beaconGeo, MAT.prop), s = new T.Mesh(sockS, MAT.prop); m.castShadow = true; s.position.y = 3.2; g.add(m, s); g.sock = s; g.col = { x: 0, z: 0, r: .25, y0: 0, y1: 0 }; colliders.push(g.col); scene.add(g); pool.push(g); } return pool[i]; };

  /* ----- the streaks: curled ribbons that run along each stream ----- */
  const PER = 46, MAXS = 3, ribGeo = (() => { const g = new T.PlaneGeometry(.42, 8, 1, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - Math.abs(y) / 3.6) + Math.sin(y * 1.5) * .5); p.setZ(i, Math.cos(y * 1.5) * .5); } g.rotateX(1.5708); return g; })();
  const ribMat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .72, depthWrite: false, fog: false, side: T.DoubleSide });
  const ribs = new T.InstancedMesh(ribGeo, ribMat, PER * MAXS); ribs.frustumCulled = false; ribs.count = 0; ribs.renderOrder = 5; scene.add(ribs);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), A = V3(), B = V3(), ONE = V3(1, 1, 1);
  const at = (r, u, out) => { const f = clamp(u) * N, i = Math.min(N - 1, f | 0), k = f - i, P = r.P; return out.set(lerp(P[i * 3], P[i * 3 + 3], k), lerp(P[i * 3 + 1], P[i * 3 + 4], k), lerp(P[i * 3 + 2], P[i * 3 + 5], k)); };

  /* ----- the air that holds him: one updraft that follows him while he is inside a stream ----- */
  const hold = { x: 0, z: 0, y0: -9999, y1: -9999, r: 4, seen: 1, gate: () => tier() > 0 }; vents.push(hold);
  let inside = null, insideT = 0, told = 0;
  function nearest(r, p) { let bi = 0, bd = 1e9; const P = r.P; for (let i = 0; i <= N; i++) { const d = (P[i * 3] - p.x) ** 2 + (P[i * 3 + 2] - p.z) ** 2 + ((P[i * 3 + 1] - p.y) * .5) ** 2; if (d < bd) { bd = d; bi = i; } }
    // refine on the two neighbouring segments
    let best = null; for (const i of [Math.max(0, bi - 1), Math.min(N - 1, bi)]) { const ax = P[i * 3], ay = P[i * 3 + 1], az = P[i * 3 + 2], bx = P[i * 3 + 3], by = P[i * 3 + 4], bz = P[i * 3 + 5], ex = bx - ax, ez = bz - az, t = clamp(((p.x - ax) * ex + (p.z - az) * ez) / (ex * ex + ez * ez || 1)), cx = ax + ex * t, cz = az + ez * t, cy = lerp(ay, by, t), h = Math.hypot(p.x - cx, p.z - cz); if (!best || h < best.h) best = { h, cy, u: (i + t) / N }; }
    return best; }

  tick.push((t, dt) => {
    if (!S) return; const on = tier() > 0, B0 = beacons();
    const s2 = on ? B0.map(b => b.x + ',' + b.z).join('|') + '#' + tier() : ''; if (s2 !== sig) { sig = s2; rebuild(); }
    vaneM.visible = cups.visible = vaneSock.visible = on; vaneCol.y1 = on ? vane.y + 5.4 : vane.y - 6;
    if (on) { cups.rotation.y = t * (live() ? 3.2 : .6); const r0 = routes.find(r => r.ok); if (r0) vaneSock.rotation.y = Math.atan2(r0.P[9] - r0.P[0], r0.P[11] - r0.P[2]); vaneSock.rotation.x = -.12 + Math.sin(t * 2.3) * .06; }
    for (let i = 0; i < pool.length || i < B0.length; i++) { const g = model(i), b = on ? B0[i] : null; g.visible = !!b; if (b) { g.position.set(b.x, b.y, b.z); const r = routes[i]; g.sock.rotation.y = r ? Math.atan2(r.P[N * 3] - r.P[N * 3 - 9], r.P[N * 3 + 2] - r.P[N * 3 - 7]) : 0; g.sock.rotation.x = -.1 + Math.sin(t * 2.6 + i) * .08; Object.assign(g.col, { x: b.x, z: b.z, y0: b.y - 1, y1: b.y + 3.4 }); } else g.col.y1 = g.col.y0 = -9999; }
    /* streaks */
    let n = 0; if (on) for (let ri = 0; ri < routes.length && ri < MAXS; ri++) { const r = routes[ri]; if (!r.ok) continue; const R = STREAM.radius[tier()];
      const hq = nearest(r, hero.pos), nearby = hq.h < 140, span = 80 / r.len; /* a third of the streaks mark the whole way; the rest gather around him so the stream ahead is easy to read */
      for (let j = 0; j < PER; j++) { const far = j < 16 || !nearby, u0 = ((j + hash3(j, ri, 1)) / (far ? 16 : PER - 16) + t * 9 / r.len / (far ? 1 : span * 1.4)) % 1, u = far ? u0 : hq.u + (u0 - .3) * span * 1.4; if (u < 0 || u > 1) continue; const a = hash3(j, ri, 2) * 6.283 + t * .5, rad = R * .75 * Math.sqrt(hash3(j, ri, 3)); at(r, u, A); at(r, Math.min(1, u + .01), B); B.sub(A); const yaw = Math.atan2(B.x, B.z), pit = -Math.atan2(B.y, Math.hypot(B.x, B.z));
        A.x += Math.cos(yaw) * Math.cos(a) * rad; A.z -= Math.sin(yaw) * Math.cos(a) * rad; A.y += Math.sin(a) * rad * .6; E.set(pit, yaw, t * 1.4 + j, 'YXZ'); Q.setFromEuler(E); const fade = smooth(0, .04, u) * (1 - smooth(.96, 1, u)); M4.compose(A, Q, ONE.set(1, 1, 1).multiplyScalar(.25 + .75 * fade)); ribs.setMatrixAt(n++, M4); } }
    ribs.count = n; if (n) ribs.instanceMatrix.needsUpdate = true;
    /* holding him */
    const p = hero.pos; let got = null; if (on && !hero.grounded && hero.wantGlide && !state.zip && !state.launch && !state.falling && !state.ride) { const R = STREAM.radius[tier()]; for (const r of routes) { if (!r.ok) continue; const q = nearest(r, p); if (q.h < R && p.y > q.cy - 16 && p.y < q.cy + 5 && q.u < .995 && (!got || q.h < got.h)) { got = q; got.r = r; } } }
    if (got) { hold.x = p.x; hold.z = p.z; hold.y0 = p.y - 20; hold.y1 = got.cy + .6; inside = got.r; insideT += dt;
      const v = hero.vel, h = Math.hypot(v.x, v.z); if (h > STREAM.cap) { const k = (1 - STREAM.cap / h) * dt; p.x -= v.x * k; p.z -= v.z * k; } // never faster than the griffin
      if (!S.seen.windRide && insideT > 1.2) { S.seen.windRide = 1; Save.dirty = true; toast('You are in the stream. Follow the streaks: the air holds you up while you stay among them.', 7000); }
      told = 0; }
    else { hold.y0 = hold.y1 = -9999; if (inside && insideT > 2 && !hero.grounded && !told) { told = 1; const q = nearest(inside, p); if (q.u < .97) toast('You have drifted out of the stream. Steer back among the streaks.', 3500); } if (hero.grounded) { if (inside && insideT > 6) S.stats.windRides = (S.stats.windRides || 0) + 1; inside = null; insideT = 0; } }
  });

  function preview() { const g = new T.Group(), m = new T.Mesh(beaconGeo, MAT.prop), s = new T.Mesh(sockB, MAT.prop); m.scale.setScalar(.36); s.scale.setScalar(.36); s.position.y = 1.15; s.rotation.y = .9; g.add(m, s); return [g, .7, .45]; }
  return { plant, packRow, preview, route, rebuild, vane, foot, routes, beacons, hold, nearest, at, get inside() { return inside; } };
})();
