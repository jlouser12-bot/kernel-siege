/* ---------- thumper: a brass pile-driver he sets down, and the island answers ----------
   Own file, loaded after grapple.js. The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   What it is: Pack menu, "Thump the ground here". A brass piston stands up in front of him and pounds three times.
   The third blow sends a ring rolling out over the ground of THIS island:
     - every rock the ring passes jumps;
     - rocks he has broken, which are still growing back, come up at once (not buried caches and other dig spots);
     - geodes heave up out of the ground near the piston: cracked boulders full of the best thing this island grows that
       his pick can cut. They break like any rock, last a while, and are saved;
     - deep thumper only: standing rocks are shaken loose and give more pieces for a short while (they tremble).
   Then that island needs a rest (THUMP.rest seconds of play) before it answers again. Thumping a resting island still
   rings it, for the fun of it, but gives nothing and costs nothing.
   No movement comes from it at all: it does not lift, push or throw him, so it does not touch the mobility budget.
   No flash and no camera shake (Josh had the storm lightning removed for that). */
const THUMP = {
  upgrades: [
    { id: 't_thumper1', track: 'tools', name: 'Thumper', desc: 'A brass pile-driver you carry folded in the pack. Set it down (pack menu) and it pounds the ground three times: the island rings, the nearest few rocks you have broken come straight back up, and a geode heaves out of the ground for you to crack. Its spring takes ten minutes to wind again, and an island needs most of an hour before it answers a second time.', mats: { steel: 8, stormsilver: 4, gear: 2 }, fx: { thump: 1 } },
    { id: 't_thumper2', track: 'tools', name: 'Deep thumper', desc: 'A heavier weight on a longer stroke. The ring crosses the whole island, more rocks come back, two geodes come up, and for a short while every rock it passed is shaken loose and gives three more pieces.', mats: { cloudsteel: 6, glacier: 3, heart: 2 }, needs: 't_thumper1', fx: { thump: 2 } },
  ], after: 't_pearl',
  rest: 3000,            // seconds of play before the same island answers again (Josh, 15:35 ET: "make it have a long cooldown")
  wind: 600,             // seconds of play before the thumper itself can be set down again, anywhere
  reach: [0, 22, 70],    // how far the ring wakes rocks, by tier (70 covers any island)
  geodes: [0, 1, 2],     // geodes per thump, by tier
  wake: [0, 4, 6],       // at most this many broken rocks come back per thump (the nearest first), by tier
  life: 900,             // seconds of play a geode waits to be cracked
  loose: 20,            // deep thumper: seconds a shaken rock gives extra pieces (the game's own "charged" bonus, +3)
  speed: 12,             // ring speed, m/s
  skip: ['bellquartz', 'glowsilk', 'lodestone', 'geyserite', 'northlight', 'ivory', 'skycoral', 'cogstone', 'runeslate', 'anchorlead'], // road-end materials are never handed out by a geode or woken early
};
{ for (const u of THUMP.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === (u.needs || THUMP.after)); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const thumper = (() => {
  const tier = () => ST.thump || 0;
  const store = () => { const s = S.thump || (S.thump = { rest: {}, geo: [] }); s.rest = s.rest || {}; s.geo = s.geo || []; return s; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const mins = s => s >= 90 ? `${Math.round(s / 60)} minutes` : s >= 45 ? 'a minute' : 'a few seconds';

  /* ----- the piston ----- */
  const brass = C('#d9a441'), pale = C('#ffe3a0'), iron = C('#4a4458'), dark = C('#2f2a3a');
  function model() {
    const g = new T.Group(), P = [];
    P.push(paint(move(CYL(.62, .72, .14, 10), 0, .07, 0), iron));                                   // foot plate
    P.push(paint(move(TOR(.62, .05, 6, 20), 0, .15, 0, 1.5708), brass, .15));
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; P.push(paint(move(CYL(.045, .06, 2.1, 6), Math.sin(a) * .5, .98, Math.cos(a) * .5, Math.cos(a) * .27, 0, -Math.sin(a) * .27), iron)); // three legs leaning in
      P.push(paint(move(new T.BoxGeometry(.3, .08, .22), Math.sin(a) * .8, .05, Math.cos(a) * .8, 0, a, 0), dark)); }
    P.push(paint(move(CYL(.09, .09, 2.3, 8), 0, 1.25, 0), (v, c) => c.copy(brass).lerp(pale, clamp(Math.sin(v.y * 14) * .5 + .2)), .12)); // the rod, banded
    P.push(paint(move(CYL(.3, .22, .22, 8), 0, 2.02, 0), brass, .15), paint(move(TOR(.26, .05, 6, 16), 0, 2.3, 0), brass, .2), paint(move(ICO(.1, 0), 0, 2.3, 0), pale, .5)); // head with a carrying ring
    const frame = new T.Mesh(merge(P), MAT.prop); frame.castShadow = true; g.add(frame);
    const W = []; W.push(paint(CYL(.46, .52, .56, 10), (v, c) => c.copy(iron).lerp(dark, clamp(-v.y * 2))));     // the weight: a dark drum with brass hoops and a striking face
    W.push(paint(move(TOR(.5, .06, 6, 20), 0, .18, 0, 1.5708), brass, .2), paint(move(TOR(.53, .06, 6, 20), 0, -.18, 0, 1.5708), brass, .2), paint(move(CYL(.34, .3, .1, 10), 0, -.3, 0), pale, .25));
    for (let i = 0; i < 4; i++) W.push(paint(move(new T.BoxGeometry(.12, .3, .08), Math.sin(i * 1.571) * .52, 0, Math.cos(i * 1.571) * .52, 0, i * 1.571, 0), brass, .2)); // four lugs, so it reads as a weight from any side
    const weight = new T.Mesh(merge(W), MAT.prop); weight.castShadow = true; g.add(weight);
    return { g, frame, weight };
  }
  const pis = model(); pis.g.visible = false; scene.add(pis.g);
  const HITS = [.8, 1.35, 2.0], HI = 1.6, LO = .56;
  // the weight climbs, hangs for a breath and drops; the last stroke is the long one
  const weightY = t => { let p = .25, k = 0; for (; k < 3 && t > HITS[k]; k++) p = HITS[k]; if (k > 2) return LO + Math.max(0, .1 * Math.exp(-(t - HITS[2]) * 9) * Math.cos((t - HITS[2]) * 30)); const u = clamp((t - p) / (HITS[k] - p)), top = LO + (HI - LO) * (k === 2 ? 1 : .55); return u < .8 ? lerp(LO, top, smooth(0, .8, u)) : lerp(top, LO, Math.pow((u - .8) / .2, 2)); };

  /* ----- the ring: lumps of dust that roll out over the ground and follow it ----- */
  const N = 84, lumps = new T.InstancedMesh(paint(rough(ICO(.5, 0), .3, 2.2, 7), (v, c) => c.set('#e9dcc6').lerp(C('#fff6e0'), clamp(v.y + .4))), MAT.prop, N * 2); lumps.frustumCulled = false; lumps.visible = false; lumps.castShadow = false; scene.add(lumps);
  const M4 = new T.Matrix4(), Q0 = new T.Quaternion(), P3 = V3(), S3 = V3(), E3 = new T.Euler();
  function drawRing(r, cx, cy, cz, reach, t) {
    const fade = clamp(1 - r / (reach + 3)) * .75 + .25;
    for (let j = 0; j < N * 2; j++) { const back = j >= N, i = j % N, rr = r - (back ? 1.5 : 0), a = (i + (back ? .5 : 0)) / N * 6.2832 + hash3(i, 1, back ? 2 : 3) * .05, x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr;
      const g = rr > .8 ? groundAt(x, z, cy + 7) : -1e4, ok = g > cy - 9, hop = Math.abs(Math.sin(t * 11 + i * 1.7)) * .3, s = ok ? (back ? .32 : .55) * (.6 + hash3(i, 5, 7) * .7) * fade * Math.min(1, rr / 3 + .3) : 0;
      E3.set(t * 3 + i, i * 2.4, t * 2); Q0.setFromEuler(E3); M4.compose(P3.set(x, ok ? g + .18 + hop : cy, z), Q0, S3.set(s, s * .8, s)); lumps.setMatrixAt(j, M4); }
    lumps.instanceMatrix.needsUpdate = true;
  }

  /* ----- geodes: real rocks in the game's own list, so the pick, the charge and the griffin all treat them as rocks ----- */
  const shell = [0, 1].map(s => { const tone = (v, c) => { const crack = 1 - smooth(0, .07, Math.abs(noise(v.x * 2.4 + s * 5, v.y * 2.4, v.z * 2.4))); return c.set('#4d4258').lerp(C('#8d7f96'), clamp(v.y * .6 + .3)).lerp(C('#2a2433'), crack * .6); };
    const bowl = new T.SphereGeometry(1, 14, 9, 0, 6.2832, 1.05, 2.1), p = bowl.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > .38) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, y + .26 * Math.sin(a * 5 + s * 2) + .12 * Math.sin(a * 11 + s)); } } // a broken edge: five big teeth
    move(rough(bowl, .12, 2.6, 31 + s * 9), 0, .5, 0, 0, 0, 0, 1, .8, 1); const inner = bowl.clone(), ix = inner.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } inner.scale(.93, 1, .93); /* the inside of the wall, so the far teeth show */
    const parts = [paint(bowl, tone), paint(inner, (v, c) => c.set('#cdbfe0').lerp(C('#f4ead8'), clamp(v.y - .5)), .2), paint(move(CYL(.86, .6, .1, 12), 0, .86, 0), (v, c) => c.set('#f4ead8').lerp(C('#cdbfe0'), clamp(Math.hypot(v.x, v.z) - .3)), .3)];
    [[1.25, .9, .5], [-1.1, -1.0, 2.2]].forEach(([x, z, r], j) => parts.push(paint(move(rough(new T.SphereGeometry(.62, 8, 5, 0, 2.2, .5, 1.3), .15, 3, j + s), x, .12, z, 1.9, r, .3), tone))); // two pieces of the lid, lying where they fell
    return merge(parts); });
  const gd = {}; // one rock type per material: softer than the ordinary rock, same yield
  const typeOf = t => gd[t] || (gd[t] = { ...NODE_TYPES[t], name: NODE_TYPES[t].name + ' geode', hp: Math.max(6, NODE_TYPES[t].hp * .6), drops: NODE_TYPES[t].drops, regrow: 1e9, loot: null });
  const built = [];
  function build(q, fresh) {
    const isl = ISLES[q.k]; if (!isl || !NODE_TYPES[q.t]) return null; const h = isl.local(q.x, q.z); if (h < -100) return null;
    const d = typeOf(q.t), wx = isl.x + q.x, wz = isl.z + q.z, wy = isl.y + h, size = 1.15, i = built.length;
    const mesh = new T.Mesh(shell[(Math.abs(q.x * 7 + q.z * 3) | 0) % 2], MAT.prop); mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(wx, wy - .12, wz); mesh.rotation.y = hash3(q.x, q.z, 4) * 6.28;
    // the crown: big pieces of what is inside, in that material's own shape, standing in the open top (shape tells him what it holds, not colour)
    for (let j = 0; j < 6; j++) { const a = j * 1.047 + .3, r = j ? .42 : 0, c = new T.Mesh(chunkGeo[d.item], MAT.prop), k = j ? 2.1 + hash3(j, i, 2) * .7 : 2.9; c.position.set(Math.sin(a) * r, j ? 1.0 : 1.2, Math.cos(a) * r); c.rotation.set(Math.cos(a) * .85, a, -Math.sin(a) * .85); c.scale.setScalar(k * .85); c.castShadow = true; mesh.add(c); }
    scene.add(mesh);
    const col = { x: wx, z: wz, r: 1.05, y0: wy - 1, y1: wy + 1.4 * size }; colliders.push(col);
    const n = { id: `geode@${q.k}:${q.x},${q.z}`, isl, lx: q.x, lz: q.z, type: q.t, d, isle: q.k, x: wx, y: wy, z: wz, size, r: 1.05, mesh, col, hp: d.hp, alive: true, given: 0, shake: fresh ? 1 : 0, grow: fresh ? 0 : 1, geode: q };
    nodes.push(n); setNodeAlive(n, true); const b = { q, n }; built.push(b); return b;
  }
  function unbuild(b) { const n = b.n; scene.remove(n.mesh); let i = colliders.indexOf(n.col); if (i >= 0) colliders.splice(i, 1); i = nodes.indexOf(n); if (i >= 0) nodes.splice(i, 1); built.splice(built.indexOf(b), 1); if (S) { delete S.nodes[n.id]; if (S.nodePos) delete S.nodePos[n.id]; } }
  function syncGeodes() {
    const L = store().geo;
    for (let i = built.length - 1; i >= 0; i--) { const b = built[i], gone = !L.includes(b.q); if (gone || !b.n.alive || S.playtime > b.q.u) { if (!gone) { L.splice(L.indexOf(b.q), 1); Save.dirty = true; } unbuild(b); } }
    for (const q of L) if (!built.some(b => b.q === q)) { if (S.playtime > q.u || !build(q, false)) { L.splice(L.indexOf(q), 1); break; } }
  }
  // what this island's geodes hold: the hardest thing growing here that his pick can cut (crystal first on a tie), stone if nothing does
  function prize(k) { const g = K(); let best = prizeOn(k, g); if (!best && g) best = prizeOn(null, g); /* a geode never holds the ore of the highest sky he has reached: then it brings up the best from the skies below */ return best ? best.t : 'stone'; }
  function prizeOn(k, g) { let best = null; for (const n of nodes) { if ((k && n.isle !== k) || (g && !g.old(n.d.item)) || n.geode || n.d.dig || THUMP.skip.includes(n.type) || n.d.tier > ST.pickTier || !nodeOpen(n)) continue; const sc = n.d.tier * 1000 + (n.d.crystal ? 500 : 0) + (ITEMS[n.d.item] ? ITEMS[n.d.item].price : 0); if (!best || sc > best.sc) best = { sc, t: n.type }; } return best; }
  function spots(k, cx, cz, want) {
    const isl = ISLES[k], wy0 = isl.y, out = [], lx0 = cx - isl.x, lz0 = cz - isl.z, h0 = isl.local(lx0, lz0);
    for (let t = 0; t < 240 && out.length < want; t++) { const a = hash3(t, S.playtime | 0, 3) * 6.283, d = 3.6 + hash3(t, S.playtime | 0, 8) * (t < 120 ? 7 : 12), lx = +(lx0 + Math.sin(a) * d).toFixed(1), lz = +(lz0 + Math.cos(a) * d).toFixed(1), h = isl.local(lx, lz);
      if (h < -100 || Math.abs(h - h0) > 2.5 || [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([u, v]) => Math.abs(isl.local(lx + u, lz + v) - h) > 1.1)) continue; const wx = isl.x + lx, wz = isl.z + lz;
      if (colliders.some(c => Math.hypot(c.x - wx, c.z - wz) < c.r + 1.7 && wy0 + h < c.y1 + 1 && wy0 + h > c.y0 - 3) || nodes.some(o => o.isl === isl && Math.hypot(o.x - wx, o.z - wz) < 2.8) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - wx, s.z - wz) < (s.r || 2) + 1.5) || Math.hypot(HOME.x - wx, HOME.z - wz) < 5 || Math.hypot(hero.pos.x - wx, hero.pos.z - wz) < 2.5 || out.some(o => Math.hypot(o.x - lx, o.z - lz) < 3.2)) continue;
      out.push({ x: lx, z: lz, d }); }
    return out;
  }

  /* ----- one thump ----- */
  let run = null; const loose = [];
  function begin() {
    if (!tier() || run) return false; if (!hero.grounded || state.zip || state.skiff || state.falling || state.launch || state.grapple) { toast('Stand on the ground to set the thumper down.'); return false; }
    const p = hero.pos, k = isleAt(p.x, p.z, p.y); if (!k) { toast('The thumper needs an island under it.'); return false; }
    let x = p.x + Math.sin(hero.yaw) * 1.7, z = p.z + Math.cos(hero.yaw) * 1.7, y = groundAt(x, z, p.y + 1.2); const blocked = () => Math.abs(y - p.y) > 1 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .7 && y < c.y1 && y > c.y0 - 2); if (blocked()) { x = p.x + Math.sin(hero.yaw) * .9; z = p.z + Math.cos(hero.yaw) * .9; y = groundAt(x, z, p.y + 1.2); if (blocked()) { toast('No room for the thumper here. Stand on level ground.'); return false; } }
    const st = store(), left = (st.rest[k] || 0) - S.playtime, wait = (st.next || 0) - S.playtime; if (wait > 0) { sfx('ui', .6); toast(`The thumper's spring is still winding. It is ready in ${mins(wait)}.`, 4000); return false; }
    run = { x, y, z, k, t: 0, hit: 0, ready: left <= 0, left, reach: THUMP.reach[tier()], woke: 0, up: 0, shook: new Set(), geo: null, done: false };
    pis.g.position.set(x, y, z); pis.g.rotation.y = hero.yaw; pis.g.visible = true; pis.g.scale.setScalar(.01); sfx('drop', .7); S.stats.thumps = (S.stats.thumps || 0) + 1;
    if (!S.seen.thump) { S.seen.thump = 1; Save.dirty = true; toast('The thumper pounds three times. Watch the ring roll out on the third.', 6000); }
    return true;
  }
  const K = () => typeof gkit !== 'undefined' ? gkit : null, dustC = C('#cfc6bb'), brassC = C('#d9a441'); // the gadget effects kit, when it is loaded: dust at each blow, chips where the island answers
  function strike(k) {
    const r = run, big = k === 2, near = Math.hypot(hero.pos.x - r.x, hero.pos.z - r.z) < 6 && hero.grounded;
    sfx('break', big ? .45 : .7, big ? 1 : .55); if (big) sfx('blast', .55, .5); if (near) hero.squashV = big ? -4.5 : -2;
    for (let i = 0; i < (big ? 9 : 4); i++) spawnChunk('stone', r.x, r.y + .25, r.z, null, true);
    { const g = K(); if (g) { const n = big ? 9 : 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = big ? 4.2 : 2.4; g.puff(r.x + Math.sin(a) * .9, r.y + .25, r.z + Math.cos(a) * .9, big ? 1 : .6, big ? 1.3 : .8, Math.sin(a) * v, .5, Math.cos(a) * v); } if (big) g.burst(r.x, r.y + .4, r.z, brassC, 14, 3.4, .1, 4.2); } }
    if (!big) return;
    if (r.ready) { // decide now what the island gives, so the ring only has to deliver it
      r.wake = nodes.filter(n => n.isle === r.k && !n.geode && !n.alive && !n.d.dig && !THUMP.skip.includes(n.type) && !(K() && K().scarce(n.d.item)) && S.nodes[n.id] !== undefined && Math.hypot(n.x - r.x, n.z - r.z) <= r.reach).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z)).slice(0, THUMP.wake[tier()]);
      const t = prize(r.k); r.geo = spots(r.k, r.x, r.z, THUMP.geodes[tier()]).map(o => ({ k: r.k, x: o.x, z: o.z, t, u: Math.round(S.playtime + THUMP.life), d: o.d }));
      const any = r.wake.length || r.geo.length || (tier() > 1 && nodes.some(n => n.isle === r.k && n.alive && !n.d.dig && nodeOpen(n)));
      if (any) { store().rest[r.k] = Math.round(S.playtime + THUMP.rest); store().next = Math.round(S.playtime + THUMP.wind); Save.dirty = true; } else r.ready = false, r.empty = true;
    }
  }
  function ringPass(r, rad) {
    for (const n of nodes) { if (n.isle !== r.k || r.shook.has(n)) continue; const d = Math.hypot(n.x - r.x, n.z - r.z); if (d > rad) continue; r.shook.add(n);
      if (n.alive) { if (nodeOpen(n)) { n.shake = 1; if (r.ready && tier() > 1 && !n.d.dig && !n.geode && d <= r.reach) { n.charged = S.playtime + THUMP.loose; if (!loose.includes(n)) loose.push(n); } } }
      else if (r.ready && r.wake.includes(n)) { delete S.nodes[n.id]; setNodeAlive(n, true); n.grow = 0; n.shake = 1; r.woke++; if (tier() > 1) { n.charged = S.playtime + THUMP.loose; loose.push(n); } if (nodeOpen(n)) { for (let i = 0; i < 3; i++) spawnChunk('stone', n.x, n.y + .2, n.z, null, true); sfx('pick', .7 + r.woke * .04, .35); const g = K(); if (g) { g.burst(n.x, n.y + .5, n.z, dustC, 9, 2, .09, 2.6); g.puff(n.x, n.y + .3, n.z, .8, .9, 0, .8, 0); } } } }
    if (r.ready && r.geo) for (const q of r.geo) { if (q.in || q.d > rad) continue; q.in = 1; const L = store().geo, e = { k: q.k, x: q.x, z: q.z, t: q.t, u: q.u }, b = build(e, true); if (!b) continue; L.push(e); r.up++; for (let i = 0; i < 7; i++) spawnChunk('stone', b.n.x, b.n.y + .3, b.n.z, null, true); sfx('break', .8, .6); const g = K(); if (g) { g.burst(b.n.x, b.n.y + .5, b.n.z, brassC, 16, 2.8, .1, 4); for (let i = 0; i < 5; i++) g.puff(b.n.x + (Math.random() - .5) * 1.2, b.n.y + .3, b.n.z + (Math.random() - .5) * 1.2, .9, 1.1, (Math.random() - .5) * 2.4, .9, (Math.random() - .5) * 2.4); } }
  }
  tick.push((t, dt) => {
    if (!S || !state.play) return; syncGeodes();
    for (let i = loose.length - 1; i >= 0; i--) { const n = loose[i]; if (!n.alive || !(n.charged > S.playtime)) { loose.splice(i, 1); continue; } if (n.shake < .05 && Math.sin(t * 5 + i * 2.1) > .93) n.shake = .45; } // loosened rocks tremble now and then: motion, not colour, says they give more
    if (!run) return; const r = run; r.t += dt;
    const k = smooth(0, .25, r.t) * (1 - smooth(4.6, 5, r.t)); pis.g.scale.setScalar(Math.max(.01, k * 1.2)); pis.weight.position.y = weightY(r.t);
    while (r.hit < 3 && r.t >= HITS[r.hit]) strike(r.hit++);
    if (r.hit === 3) { const rad = (r.t - HITS[2]) * THUMP.speed, end = Math.min(r.reach, 45) + 4;
      if (rad < end) { lumps.visible = true; drawRing(rad, r.x, r.y, r.z, end - 3, t); ringPass(r, rad); }
      else if (!r.done) { r.done = true; lumps.visible = false; ringPass(r, 1e3);
        if (r.ready) { const bits = []; if (r.woke) bits.push(`${r.woke} rock${r.woke > 1 ? 's' : ''} back up`); if (r.up) bits.push(`${r.up} geode${r.up > 1 ? 's' : ''} out of the ground`); if (tier() > 1 && loose.length) bits.push('every rock shaken loose'); toast(`The island answers: ${bits.join(', ')}. It rests for ${mins(THUMP.rest)}, and the spring winds for ${mins(THUMP.wind)}.`, 7000); Save.tick && Save.tick(true); }
        else toast(r.empty ? 'The island rings, but there is nothing under here to shake up.' : `The island rings, but it has given what it had. It answers again in ${mins(r.left)}.`, 5000); } }
    if (r.t > 5) { pis.g.visible = false; lumps.visible = false; run = null; }
  });

  const packRow = close => { const k = hero.grounded ? isleAt(hero.pos.x, hero.pos.z, hero.pos.y) : null, left = k ? (store().rest[k] || 0) - S.playtime : 0, wait = (store().next || 0) - S.playtime;
    return { img: 't_thumper1', html: 'Thump the ground here', sub: wait > 0 ? `Its spring is still winding: ready in ${mins(wait)}.` : !k ? 'Stand on an island first.' : left > 0 ? `This island is resting. It answers again in ${mins(left)}. (It will still ring.)` : 'This island is ready.', act: () => { close(); begin(); } }; };
  function preview() { const m = model(); m.weight.position.y = 1.1; m.g.scale.setScalar(.62); const g = new T.Group(); g.add(m.g); return [g, .7, .3]; }
  return { begin, packRow, preview, built, get run() { return run; }, isleAt, prize, model };
})();
