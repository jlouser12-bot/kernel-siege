/* ---------- cloud line: fishing the drift under the islands ----------
   Own file, loaded after thumper.js. The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new things to acquire so he is "consistently entertained"; the coordinator's steer after
   he removed the dash and the grapple: lean toward mining, hauling, base and discovery, not movement.
   What it is: stand at the rim of any island and a prompt offers to cast. The line drops a lure into the wind below the
   island. When something takes it the lure jerks down three times and the line snaps taut: press X to reel in.
   Up come a few pieces of what that island grows, or a drift crate of coins, or a CURIO: one of 18 odd lost things, three
   to each sky, that go on a rack in the yard at home. A full set of three pays a gift.
   It is a side thing on purpose: an island's drift is fished out after a few catches and needs a rest.
   No movement comes from it. No new button (X at a prompt). Walking away reels the line in. No flash, no shake.
   The bite is read by motion (the lure jerks, the rod bows) and sound, never by colour. */
const CLOUD = {
  upgrades: [
    { id: 't_line1', track: 'tools', name: 'Cloud line', desc: 'A rod, a long line and a lure that rides the wind under the islands. Stand at the rim of any island and cast. Things drift down there: ore shaken loose, crates off old barges, and stranger things worth keeping. An island gives up a few catches and then needs a rest.', mats: { steel: 4, stormsilver: 3, gear: 1 }, fx: { cloudLine: 1 } },
    { id: 't_line2', track: 'tools', name: 'Deep sinker', desc: 'A heavier lure on twice the line. Bites come sooner, catches are bigger, and the stranger things turn up more often.', mats: { cloudsteel: 4, prism: 2, gear: 2 }, needs: 't_line1', fx: { cloudLine: 2 } },
  ], after: 't_thumper2',
  wait: [[0, 0], [4, 9], [2.5, 6]],   // seconds before a bite, by tier
  window: 1.9,                        // seconds he has to press X once it bites
  perIsle: 4,                         // catches before an island's drift is fished out
  rest: 900,                          // seconds of play before it gives again
  curio: [0, .2, .3],                 // chance of a curio per catch, by tier (while that sky still has one he lacks)
  crate: .22,                         // chance of a coin crate
  pieces: [[0, 0], [2, 3], [3, 4]],   // pieces of ore per catch, by tier
  skip: ['bellquartz', 'glowsilk', 'lodestone'], // road-end materials never come up on a line
  yard: [[-6.5, -9], [10.5, 4.5], [-9, 3], [12, -9], [-3, 12], [14, 10], [-14, -4], [-12, 14], [18, -2], [0, 16], [-18, 8]], // home island spots tried for the curio rack
  heights: [20, 70, 100, 160, 215],   // island height where each next band of curios begins (reefs, storm belt, crystal heights, frost crown, above)
  // three curios to a sky; the band is chosen by the height of the island he fishes from
  sets: [
    { sky: 'the home isles', items: ['a bent weathervane', 'a sailor\'s brass button', 'a blue glass float'] },
    { sky: 'the canyon reefs', items: ['a shell whistle', 'a painted oar blade', 'a diver\'s bell'] },
    { sky: 'the storm belt', items: ['a key fused by lightning', 'a petrel-feather quill', 'a brass barometer'] },
    { sky: 'the crystal heights', items: ['a tuning fork', 'a crystal chess knight', 'a prism monocle'] },
    { sky: 'the frost crown', items: ['a skate blade', 'a frosted hourglass', 'one wool mitten'] },
    { sky: 'the high skies', items: ['a clockwork sparrow', 'a teacup that is still warm', 'a scrap of a star chart'] },
  ],
};
{ for (const u of CLOUD.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === (u.needs || CLOUD.after)); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_pearl'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const cloudline = (() => {
  const tier = () => ST.cloudLine || 0;
  const store = () => { const s = S.cloud || (S.cloud = {}); s.n = s.n || {}; s.rest = s.rest || {}; s.got = s.got || {}; s.paid = s.paid || {}; return s; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const band = k => { const y = ISLES[k] ? ISLES[k].y : 0; let b = 0; for (let i = 0; i < CLOUD.heights.length; i++) if (y >= CLOUD.heights[i]) b = i + 1; return b; }; /* by height, so skies added later fall into a band by themselves */
  const found = () => Object.keys(store().got).length, total = CLOUD.sets.length * 3;

  /* ----- models ----- */
  const red = C('#d8433a'), cream = C('#f6ecd8'), wood = C('#6d4440'), dark = C('#3d3346'), brass = C('#d9a441'), glass = C('#8fd0e6');
  const rodGeo = merge([paint(move(CYL(.012, .035, 2.6, 6), 0, 1.3, 0), wood), paint(move(CYL(.045, .045, .34, 6), 0, .1, 0), dark), paint(move(CYL(.09, .09, .06, 10), .07, .42, 0, 0, 0, 1.5708), brass, .2)]);
  // the lure: a little striped drogue that rides the wind, with a brass weight under it
  const lureGeo = merge([paint(move(CYL(.02, .26, .5, 8, 1, true), 0, .25, 0), red, .1), paint(move(CYL(.26, .3, .12, 8, 1, true), 0, .56, 0), cream, .1), paint(move(TOR(.3, .03, 5, 14), 0, .62, 0, 1.5708), dark), paint(move(ICO(.09, 0), 0, -.12, 0), brass, .3)]);
  const crateGeo = merge([paint(new T.BoxGeometry(.5, .4, .4), wood), paint(move(new T.BoxGeometry(.54, .06, .44), 0, .12, 0), dark), paint(move(new T.BoxGeometry(.54, .06, .44), 0, -.12, 0), dark), paint(move(ICO(.06, 0), 0, 0, .21), brass, .4)]);
  // eighteen curios out of six plain shapes; each sky uses the shapes in a different size and metal so no two match
  const SH = [() => TOR(.14, .045, 6, 14), () => CYL(.05, .12, .3, 8), () => ICO(.14, 0), () => new T.BoxGeometry(.2, .26, .08), () => CYL(.13, .13, .07, 10), () => new T.ConeGeometry(.12, .3, 6)];
  const TINT = [brass, glass, cream, C('#b9a6f0'), C('#dfe9f5'), C('#e58a5a')];
  const curioGeo = [], curioAt = (b, i) => b * 3 + i;
  for (let b = 0; b < CLOUD.sets.length; b++) for (let i = 0; i < 3; i++) curioGeo.push(merge([paint(move(SH[(b * 2 + i) % 6](), 0, .16, 0, i * .5, b * .7, (i - 1) * .4), TINT[(b + i) % 6], .15), paint(move(CYL(.03, .05, .08, 6), 0, .02, 0), dark)]));
  const rackGeo = (() => { const P = [paint(move(new T.BoxGeometry(.1, 2.1, .1), -1.25, 1.05, 0), wood), paint(move(new T.BoxGeometry(.1, 2.1, .1), 1.25, 1.05, 0), wood), paint(move(new T.BoxGeometry(2.7, .08, .5), 0, 2.14, 0), dark)]; for (let r = 0; r < 3; r++) P.push(paint(move(new T.BoxGeometry(2.5, .05, .34), 0, .55 + r * .55, 0), wood)); return merge(P); })();
  const lineMat = new T.LineBasicMaterial({ color: '#f6ecd8', fog: false }), NL = 14;
  const lineG = new T.BufferGeometry(); lineG.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NL * 3), 3)); const line = new T.Line(lineG, lineMat); line.frustumCulled = false; line.visible = false; scene.add(line);
  const rod = new T.Mesh(rodGeo, MAT.prop); rod.visible = false; rod.castShadow = true; scene.add(rod);
  const lure = new T.Mesh(lureGeo, MAT.prop); lure.visible = false; lure.frustumCulled = false; scene.add(lure);
  const prize = new T.Mesh(crateGeo, MAT.prop); prize.visible = false; prize.frustumCulled = false; scene.add(prize);

  /* ----- the curio rack at home ----- */
  const rack = { x: 0, y: 0, z: 0, yaw: 0 };
  { let ok = false; for (const [lx, lz] of CLOUD.yard) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100 || [[1.4, 0], [-1.4, 0], [0, 1.2], [0, -1.2]].some(([u, v]) => Math.abs(main.at(x + u, z + v) - y) > .6)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.6) || Math.hypot(HOME.x - x, HOME.z - z) < 4) continue; Object.assign(rack, { x, y, z, yaw: Math.atan2(HOME.x - x, HOME.z - z) }); ok = true; break; }
    if (!ok) { const x = main.x + CLOUD.yard[0][0], z = main.z + CLOUD.yard[0][1]; Object.assign(rack, { x, y: main.at(x, z), z }); } }
  const rackG = new T.Group(); rackG.position.set(rack.x, rack.y, rack.z); rackG.rotation.y = rack.yaw; rackG.visible = false; scene.add(rackG);
  { const m = new T.Mesh(rackGeo, MAT.prop); m.castShadow = true; rackG.add(m); }
  const onRack = curioGeo.map((g, n) => { const m = new T.Mesh(g, MAT.prop), b = n / 3 | 0, i = n % 3; m.position.set(-1.02 + b * .41, .58 + i * .55, 0); m.scale.setScalar(1.6); m.visible = false; rackG.add(m); return m; });
  const rackCol = { x: rack.x, z: rack.z, r: 1.1, y0: rack.y - 1, y1: rack.y - 6 }; colliders.push(rackCol);
  stations.push({ id: 'curiorack', name: 'Curio rack', x: rack.x + Math.sin(rack.yaw) * 1.3, z: rack.z + Math.cos(rack.yaw) * 1.3, y: rack.y, r: 2.2, hidden: () => !tier() || !!fish, prompt: () => `Curio rack: ${found()} of ${total} found`,
    use: () => { const s = store(), miss = CLOUD.sets.map((q, b) => [q.sky, 3 - q.items.filter((_, i) => s.got[curioAt(b, i)]).length]).filter(q => q[1] > 0); toast(!found() ? 'Nothing on the rack yet. Odd things drift under the islands: cast a line from any rim.' : miss.length ? 'Still out there: ' + miss.slice(0, 3).map(q => `${q[1]} under ${q[0]}`).join(', ') + (miss.length > 3 ? ', and more higher up.' : '.') : 'Every curio is home. The rack is full.', 7000); } });

  /* ----- where he can cast: a rim with open air beyond it ----- */
  const spot = { ok: false, dx: 0, dz: 0, k: null }; let scanT = 0;
  function scan() {
    spot.ok = false; const p = hero.pos; if (!tier() || !hero.grounded || state.zip || state.skiff || state.falling || state.launch || state.panel || state.ride) return;
    const k = isleAt(p.x, p.z, p.y); if (!k) return; const open = (dx, dz) => { let rim = 0; for (const d of [1.2, 2.2, 3.2]) { if (groundAt(p.x + dx * d, p.z + dz * d, p.y + 2) < p.y - 12) { rim = d; break; } } if (!rim) return false; for (const d of [5, 8, 11]) if (groundAt(p.x + dx * d, p.z + dz * d, p.y + 2) > p.y - 14) return false; return true; };
    const f = [Math.sin(hero.yaw), Math.cos(hero.yaw)]; if (open(f[0], f[1])) { spot.ok = true; spot.dx = f[0]; spot.dz = f[1]; spot.k = k; return; }
    for (let a = 0; a < 8; a++) { const dx = Math.sin(a * .7854), dz = Math.cos(a * .7854); if (dx * f[0] + dz * f[1] > .3 && open(dx, dz)) { spot.ok = true; spot.dx = dx; spot.dz = dz; spot.k = k; return; } }
  }
  const crowded = () => stations.some(s => s !== st && !(s.hidden && s.hidden()) && Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z) < (s.r || 2) + .4 && Math.abs((s.y ?? hero.pos.y) - hero.pos.y) < 3);

  /* ----- fishing ----- */
  let fish = null; const rnd = (a, b) => a + Math.random() * (b - a);
  const resting = k => { const s = store(), left = (s.rest[k] || 0) - S.playtime; return left > 0 ? left : 0; };
  const st = { id: 'cloudline', name: 'Cloud line', x: 0, z: 0, y: 0, r: 1.6, hidden: () => !(fish || (spot.ok && !crowded())),
    prompt: () => { if (fish) return fish.phase === 'bite' ? 'Reel in!' : fish.phase === 'reel' ? 'Reeling in' : 'Waiting for a bite. Walk away to reel in'; const r = resting(spot.k); return r ? `The drift under this island is fished out (${Math.ceil(r / 60)} min)` : 'Cast the cloud line'; },
    use: () => { if (!fish) return cast(); if (fish.phase === 'bite') return hook(); if (fish.phase === 'wait' && fish.t > .6) { toast('Nothing on it yet.', 1800); stop(); } } };
  stations.push(st);
  function cast() { const r = resting(spot.k); if (r) { toast(`Nothing is drifting under this island for now. Try another, or come back in ${Math.ceil(r / 60)} minutes.`, 4500); return false; } if (!spot.ok) return false;
    const p = hero.pos, w = CLOUD.wait[tier()]; fish = { k: spot.k, x: p.x, y: p.y, z: p.z, dx: spot.dx, dz: spot.dz, t: 0, phase: 'out', next: rnd(w[0], w[1]), depth: tier() > 1 ? 17 : 11, jerk: 0, missed: 0 }; hero.yaw = Math.atan2(spot.dx, spot.dz); sfx('zip', 1.3, .5);
    if (!S.seen.cloudCast) { S.seen.cloudCast = 1; Save.dirty = true; toast('The lure is out. When it jerks down and the line snaps tight, press X to reel in.', 7000); } return true; }
  function stop() { fish = null; rod.visible = line.visible = lure.visible = prize.visible = false; }
  function localItem(k) { const pool = []; for (const n of nodes) { if (n.isle !== k || n.geode || n.d.dig || CLOUD.skip.includes(n.type) || n.d.tier > ST.pickTier || !nodeOpen(n) || !ITEMS[n.d.item]) continue; pool.push(n.d.item); } return pool.length ? pool[Math.random() * pool.length | 0] : 'stone'; }
  function hook() { const s = store(), b = band(fish.k), T = tier(), miss = [0, 1, 2].filter(i => !s.got[curioAt(b, i)]), r = Math.random(); let c;
    if (miss.length && (!found() || r < CLOUD.curio[T])) c = { kind: 'curio', n: curioAt(b, miss[Math.random() * miss.length | 0]) };
    else if (r > 1 - CLOUD.crate) c = { kind: 'crate', coin: Math.round((8 + b * 9) * rnd(1, 2) * (T > 1 ? 1.4 : 1)) };
    else { const it = localItem(fish.k), q = CLOUD.pieces[T]; c = { kind: 'ore', item: it, n: Math.round(rnd(q[0], q[1])) }; }
    fish.catch = c; fish.phase = 'reel'; fish.t = 0; prize.geometry = c.kind === 'curio' ? curioGeo[c.n] : c.kind === 'crate' ? crateGeo : chunkGeo[c.item] || crateGeo; prize.scale.setScalar(c.kind === 'curio' ? 2 : 1); sfx('zip', .9, .6); }
  function land() { const c = fish.catch, s = store(), k = fish.k, p = hero.pos; S.stats.cloudCatches = (S.stats.cloudCatches || 0) + 1;
    if (c.kind === 'ore') { for (let i = 0; i < c.n; i++) spawnChunk(c.item, p.x - fish.dx * .9 + rnd(-.4, .4), p.y + 1.2, p.z - fish.dz * .9 + rnd(-.4, .4)); sfx('pick'); toast(`Up comes ${c.n} ${ITEMS[c.item].name.toLowerCase()}.`, 2600); }
    else if (c.kind === 'crate') { S.coin += c.coin; S.stats.earned = (S.stats.earned || 0) + c.coin; sfx('coin'); toast(`A drift crate. ${c.coin} coins inside.`, 3000); }
    else { const b = c.n / 3 | 0, q = CLOUD.sets[b]; s.got[c.n] = 1; sfx('ding', 1.1, .6); const have = [0, 1, 2].filter(i => s.got[curioAt(b, i)]).length;
      if (have === 3 && !s.paid[b]) { s.paid[b] = 1; const gift = 60 * (b + 1); S.coin += gift; S.stats.earned = (S.stats.earned || 0) + gift; sfx('fanfare'); toast(`You fished up ${q.items[c.n % 3]}. That is all three from ${q.sky}: someone left ${gift} coins tucked in with it. (${found()} of ${total} curios)`, 8000); }
      else toast(`You fished up ${q.items[c.n % 3]}. It goes on the curio rack at home. (${found()} of ${total})`, 6000); }
    s.n[k] = (s.n[k] || 0) + 1; if (s.n[k] >= CLOUD.perIsle) { s.n[k] = 0; s.rest[k] = S.playtime + CLOUD.rest; } Save.dirty = true; Save.tick && Save.tick(true); stop(); }

  const A = V3(), Bv = V3(), tip = V3();
  tick.push((t, dt) => {
    if (!S) return; const on = tier() > 0; rackG.visible = on; rackCol.y1 = on ? rack.y + 2.2 : rack.y - 6; if (on) { const s = store(); for (let i = 0; i < onRack.length; i++) onRack[i].visible = !!s.got[i]; }
    if (!on) { if (fish) stop(); spot.ok = false; return; }
    if (!fish) { scanT -= dt; if (scanT <= 0) { scanT = .2; scan(); } if (spot.ok) { st.x = hero.pos.x + spot.dx * .5; st.z = hero.pos.z + spot.dz * .5; st.y = hero.pos.y; } return; }
    const f = fish, p = hero.pos; st.x = f.x; st.z = f.z; st.y = f.y;
    if (!hero.grounded || Math.hypot(p.x - f.x, p.z - f.z) > .7 || state.zip || state.skiff || state.launch || state.falling) return stop(); // walking off reels it in
    f.t += dt; hero.yaw = Math.atan2(f.dx, f.dz);
    if (f.phase === 'out' && f.t > .9) { f.phase = 'wait'; f.t = 0; }
    else if (f.phase === 'wait' && f.t > f.next) { f.phase = 'bite'; f.t = 0; sfx('clink', 1.2, .8); }
    else if (f.phase === 'bite' && f.t > CLOUD.window) { const w = CLOUD.wait[tier()]; f.phase = 'wait'; f.t = 0; f.next = rnd(w[0], w[1]) * .7; f.missed++; if (f.missed === 1) toast('It got away. Wait for the next one.', 2200); }
    else if (f.phase === 'reel' && f.t > 1) return land();
    /* draw: rod from his hands, line out over the rim and down, lure riding the wind */
    const out = f.phase === 'out' ? smooth(0, .9, f.t) : 1, up = f.phase === 'reel' ? smooth(0, 1, f.t) : 0, bite = f.phase === 'bite' ? Math.max(0, Math.sin(f.t * 10.5)) * (f.t < .9 ? 1 : .35) : 0;
    const bend = .75 + bite * .28 + (f.phase === 'reel' ? .2 : 0); rod.visible = line.visible = lure.visible = true; rod.position.set(p.x + f.dx * .35, p.y + .95, p.z + f.dz * .35); rod.rotation.set(0, Math.atan2(f.dx, f.dz), 0); rod.rotateX(bend);
    tip.set(0, 2.6, 0).applyQuaternion(rod.quaternion).add(rod.position);
    const sway = Math.sin(t * .9) * 1.2 + Math.sin(t * 2.3) * .3, reach = 6.5, lx = p.x + f.dx * reach * out - f.dz * sway * out, lz = p.z + f.dz * reach * out + f.dx * sway * out, ly = lerp(tip.y, p.y - f.depth * out - bite * 1.3 + Math.sin(t * 1.7) * .25, out); A.set(lx, ly, lz); if (up) A.lerp(tip, up);
    lure.position.copy(A); lure.rotation.set(Math.sin(t * 1.3) * .25, t * .6, Math.cos(t * 1.1) * .25); lure.visible = !up || up < .9;
    const arr = lineG.attributes.position.array, sag = (1 - bite) * (f.phase === 'reel' ? .2 : 1.6) * out; for (let i = 0; i < NL; i++) { const u = i / (NL - 1); arr[i * 3] = lerp(tip.x, A.x, u); arr[i * 3 + 1] = lerp(tip.y, A.y, u) - Math.sin(Math.PI * u) * sag * (1 - u * .5); arr[i * 3 + 2] = lerp(tip.z, A.z, u); } lineG.attributes.position.needsUpdate = true;
    prize.visible = f.phase === 'reel'; if (prize.visible) { prize.position.copy(A); prize.position.y -= .5; prize.rotation.y = t * 3; }
  });

  function preview() { const g = new T.Group(), r = new T.Mesh(rodGeo, MAT.prop), l = new T.Mesh(lureGeo, MAT.prop); r.scale.setScalar(.5); r.rotation.z = -.5; r.position.set(-.3, 0, 0); l.scale.setScalar(.8); l.position.set(.45, .35, 0); g.add(r, l); return [g, .7, .5]; }
  return { preview, cast, hook, stop, scan, spot, rack, store, band, st, get fish() { return fish; }, found };
})();
