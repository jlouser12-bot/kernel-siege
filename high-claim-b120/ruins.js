'use strict';
// ruins.js: LAYER SIX, the sunken ruins, as four long roads (east water, north clockwork, south the Sleeper, down the Plumb line).
// This file holds everything the four road files share: the 32 new islands, their plants, the data (items, rocks, recipes,
// upgrades), moving decks he can stand on, rest rings, the hub posts and the builders' gate rule.
// Load order: after roads.js (and frost.js), before previews.js. Then ruins-east.js, ruins-north.js, ruins-south.js, ruins-down.js.
// Save: S.ruin = { e: {}, n: {}, s: {}, d: {} }. Never rename a key, an island id or an upgrade id.
const L6 = (() => {
  const open = () => typeof ST !== 'undefined' && !!ST.cable9;      // he has arrived on the ruins by the Ruin line
  const bucket = k => { const r = (S.ruin ||= {}); return (r[k] ||= {}); };
  const at = (isl, lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  const grp = new T.Group(); scene.add(grp); let tgt = grp; const groups = [grp], into = g => { tgt = g || grp; if (g && !groups.includes(g)) groups.push(g); };   // a later layer builds into its own group with the same helpers
  const live = { e: false, n: false, s: false, d: false };          // each road file sets its flag when it loads

  /* ---------- islands ---------- */
  const COL = { e: C('#a9c9a6'), n: C('#cdb679'), s: C('#b3ada0'), d: C('#8d93a3') };
  const TABLE = [
    // id, road, x, y, z, R, hill
    ['ruin11', 'e', -26, 221, -4, 8.5, .12], ['ruin12', 'e', 8, 217, 14, 7.5, .1], ['ruin13', 'e', 42, 213, 2, 8, .12], ['ruin14', 'e', 78, 209, 22, 9.5, .08],
    ['ruin15', 'e', 112, 205, 6, 7, .1], ['ruin16', 'e', 146, 202, 26, 7.5, .08], ['ruin17', 'e', 200, 198, 14, 13, .1], ['ruin18', 'e', 124, 203, 44, 5, .15],
    ['ruin21', 'n', -6, 227, -100, 7.5, .1], ['ruin22', 'n', 32, 225, -146, 8, .08], ['ruin23', 'n', 62, 226, -170, 6.5, .08], ['ruin24', 'n', 58, 224, -222, 8, .08],
    ['ruin25', 'n', 92, 226, -254, 7.5, .08], ['ruin26', 'n', 130, 225, -282, 6.5, .08], ['ruin27', 'n', 160, 227, -322, 13, .06], ['ruin28', 'n', 20, 222, -232, 4.5, .15],
    ['ruin31', 's', -58, 220, 22, 10, .1], ['ruin32', 's', -84, 219, 66, 8, .12], ['ruin33', 's', -50, 221, 100, 8.5, .1], ['ruin34', 's', -74, 218, 138, 7.5, .1],
    ['ruin35', 's', -22, 220, 176, 8, .1], ['ruin36', 's', -66, 219, 212, 7, .1], ['ruin37', 's', -40, 222, 256, 13, .1], ['ruin38', 's', -112, 216, 150, 5, .15],
    ['ruin41', 'd', 40, 212, 92, 9, .1], ['ruin42', 'd', 46.6, 199, 106, 4.6, .06], ['ruin43', 'd', 40, 186, 112.6, 4.6, .06], ['ruin44', 'd', 33.4, 173, 106, 4.6, .06],
    ['ruin45', 'd', 40, 160, 99.4, 4.6, .06], ['ruin46', 'd', 46.6, 147, 106, 4.6, .06], ['ruin47', 'd', 40, 132, 112, 10.5, .1], ['ruin48', 'd', 78, 176, 122, 4.5, .12],
  ];
  const isles = {}, roadOf = {}, mine = [];
  TABLE.forEach(([id, road, x, y, z, R, hill], i) => {
    const isl = makeIsland({ x, y, z, R, depth: R * 1.9, detail: Math.round(5 + R * .62), seed: 300 + i, hill, warm: road === 'e' ? .25 : 0, cold: road === 'e' ? .5 : .72, coldCol: COL[road] });
    isl.lush = /[17]$/.test(id) ? 2 : 1; isl.y0 = y; isl.group.traverse(q => { if (q.isMesh) q.castShadow = false; }); isles[id] = isl; roadOf[id] = road; mine.push(isl); ISLES[id] = isl;
  });
  // plants: a little grass and a few flowers per island, from their own random stream so nothing else in the world shifts
  const patches = [];
  const col0 = colliders.length, bare = []; let planted = false;   // bare: {x, z, r} rounds where no grass grows (lava, water)
  const plant = () => { if (planted) return; planted = true; const Rr = rng(606), lean = matchMedia('(pointer:coarse)').matches && !/xbox/i.test(navigator.userAgent), grass = [], fl = [], marks = [farPatches.length, hiPatches.ruin.length, frostPatches.length, crestPatches.length];
    for (const isl of mine) { const n = Math.round(isl.R * isl.R * (lean ? 4 : 7) * (isl.lush || 1)); for (let i = 0; i < n; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()) * isl.R * .95, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -100 || isl.slope(x, z) > .9 || bare.some(b => Math.hypot(isl.x + x - b.x, isl.z + z - b.z) < b.r)) continue; const clump = noise(x * .35, 6, z * .35) * .5 + .5; if (Rr() > .3 + clump * .6) continue; const c = isl.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + Rr() * .3); grass.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: (.6 + Rr() * .45 + clump * .35) * .62, ry: Rr() * 6.28, c }); if (Rr() < .02) fl.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: .8 + Rr() * .6, ry: Rr() * 6.28, c: C(['#ffe3a0', '#ffffff', '#c9b0ff'][Rr() * 3 | 0]) }); } }
    groundShade({ grass, fl }, colliders.slice(col0).filter(q => q.r && q.y0 > 100 && q.y1 > q.y0).map(q => ({ x: q.x, y: q.y0 + 1, z: q.z, r: q.r * 1.8 + .7, a: .45 })));
    scatter(tuftGeo, MAT.grass, grass, { cast: false, far: 48, thin: 24 }); scatter(flowerGeo, MAT.plant, fl, { cast: false, far: 80, thin: 38 });
    // take our patches out of the shared sky lists (they sort by height, and the Plumb line hangs through three of them)
    const mineSet = new Set(farPatches.splice(marks[0]).map(p => (patches.push(p), p.m)));
    for (const [arr, m0] of [[hiPatches.ruin, marks[1]], [frostPatches, marks[2]], [crestPatches, marks[3]]]) arr.splice(m0).forEach(p => { if (!mineSet.has(p.m)) patches.push({ m: p.m, c: p.m.boundingSphere.center.clone(), d: 105 }); }); };

  /* ---------- decks: flat round platforms that can move, and carry him when they do ---------- */
  const decks = [], g0 = groundAt;
  const spans = [];   // straight walkable strips (aqueduct troughs, chains): { ax, ay, az, bx, by, bz, w, on }
  groundAt = function (x, z, feet) { let b = g0(x, z, feet); for (const d of decks) { if (!d.on) continue; const dx = x - d.x, dz = z - d.z; if (dx * dx + dz * dz < d.r * d.r && d.y <= feet && d.y > b) b = d.y; }
    for (const s of spans) { if (!s.on) continue; const ux = s.bx - s.ax, uz = s.bz - s.az, L2 = ux * ux + uz * uz, t = ((x - s.ax) * ux + (z - s.az) * uz) / L2; if (t < 0 || t > 1) continue; const ox = x - s.ax - ux * t, oz = z - s.az - uz * t; if (ox * ox + oz * oz > s.w * s.w) continue; const y = s.ay + (s.by - s.ay) * t; if (y <= feet && y > b) b = y; } return b; };
  function span(o) { const s = { on: true, w: .8, ...o }; spans.push(s); return s; }
  // a new material: its record, and the shape of a loose piece (the shape is what tells it apart, in the hand and in menus)
  function item(id, def, geo) { ITEMS[id] = def; const c = C(def.color); chunkGeo[id] = paint(geo, (v, col) => col.copy(c).multiplyScalar(.75 + .5 * clamp(v.y * 3 + .5)), def.glow ? .8 : 0); }
  // put new upgrades into the catalog straight after an existing one, so each ladder keeps its order
  function upgrades(after, list) { const i = UPGRADES.findIndex(u => u.id === after); UPGRADES.splice(i < 0 ? UPGRADES.length : i + 1, 0, ...list); }
  function deck(o) { const d = { x: 0, y: 0, z: 0, r: 1.5, on: true, px: 0, py: 0, pz: 0, spin: 0, ...o }; d.px = d.x; d.py = d.y; d.pz = d.z; decks.push(d); return d; }
  const onDeck = d => d.on && hero.grounded && Math.hypot(hero.pos.x - d.px, hero.pos.z - d.pz) < d.r && Math.abs(hero.pos.y - d.py) < .5;
  // call once a frame after the road has moved its decks: whoever stands on a deck goes with it
  function carry() { if (typeof hero === 'undefined' || !state.play) { for (const d of decks) { d.px = d.x; d.py = d.y; d.pz = d.z; d.spin = 0; } return; }
    for (const d of decks) { if (onDeck(d)) { const p = hero.pos; let rx = p.x - d.px, rz = p.z - d.pz; if (d.spin) { const c = Math.cos(d.spin), s = Math.sin(d.spin), nx = rx * c + rz * s, nz = -rx * s + rz * c; rx = nx; rz = nz; hero.yaw += d.spin; } p.x = d.x + rx; p.z = d.z + rz; p.y = d.y; if (hero.vel.y < 0) hero.vel.y = 0; L6.riding = d; }
      d.px = d.x; d.py = d.y; d.pz = d.z; d.spin = 0; } }

  /* ---------- small shared builders ---------- */
  const stone = C('#b9ad92'), stoneD = C('#7d745f'), brass = Object.assign(C('#e0b04e'), { green: 1 }), dark = C('#2a2c3a'), pale = C('#f3ecd6'), wood = C('#8d583f');
  // old stone: a dark damp foot, a slow climb to sun-bleached tops, big weather blotches and moss low down on the shaded grain
  const old = (f, y0, h) => { f.old = [y0, h]; return f; }; /* ruinstone.js knows builders' stone by this mark */
  const stoneT = C('#d9cba6'), moss = C('#6d7a4f'), stoneFn = (y0, h) => old((v, c) => { const d = v.y - y0, t = clamp(d / h), n1 = noise(v.x * .45, v.y * .3, v.z * .45), n2 = noise(v.x * 1.7 + 9, v.y * 1.7, v.z * 1.7 + 4);
    c.copy(stoneD).lerp(stone, Math.pow(t, .7)); if (t > .72) c.lerp(stoneT, (t - .72) / .28 * .55); const m = clamp((n1 - .05) * 2.2) * clamp(1.15 - t * 2.1); if (m > 0) c.lerp(moss, m * .5);
    return c.multiplyScalar((.86 + .16 * (n1 * .5 + .5) + .07 * n2) * (.62 + .38 * clamp(d / .5))); }, y0, h);
  // a builders' column: drum, shaft with flutes cut as rings, capital. Broken ones are short and leaning.
  function column(P, x, y, z, h = 4, r = .42, lean = 0, cap = true) { const f = stoneFn(y, h); P.push(paint(move(CYL(r * 1.35, r * 1.5, .3, 10), x, y + .1, z), f), paint(move(CYL(r * .88, r, h, 10), x, y + .25 + h / 2, z, lean, 0, lean * .6), f)); for (let i = 1; i < h / 1.1; i++) P.push(paint(move(TOR(r * .97, .035, 5, 14), x, y + .25 + i * 1.1, z, 1.5708), stoneD)); if (cap) P.push(paint(move(new T.BoxGeometry(r * 2.7, .28, r * 2.7), x, y + .4 + h, z), f)); if (cap && h > 3 && typeof RSTONE !== 'undefined' && RSTONE) RSTONE.hang(P, x, y, z, h, r); colliders.push({ x, z, r: r * 1.25, y0: y - 1, y1: y + h + .5 }); }
  // rest ring: eight pale stones and a brass stud. Standing in one makes it the place a fall returns him to.
  const rings = [];
  function ring(P, isl, lx, lz) { const [x, y, z] = at(isl, lx, lz); for (let i = 0; i < 8; i++) { const a = i * .785; P.push(paint(move(rough(ICO(.26, 1), .2, 2, 900 + i), x + Math.cos(a) * 1.3, y + .1, z + Math.sin(a) * 1.3, 0, a, 0, 1, .7, 1), pale)); } P.push(paint(move(CYL(.12, .12, .05, 8), x, y + .03, z), brass)); rings.push({ x, y, z, told: -99 }); }
  // a wheel he turns: a spoked brass wheel on a stone stand. Returns the mesh so the road can spin it.
  function wheel(x, y, z, ry = 0, R = .8) { const g = [paint(TOR(R, .07, 6, 20), brass)]; for (let i = 0; i < 6; i++) g.push(paint(move(CYL(.035, .035, R * 2, 5), 0, 0, 0, 0, 0, i * .5236), brass)); for (let i = 0; i < 6; i++) g.push(paint(move(ICO(.09, 1), Math.cos(i * 1.047) * R, Math.sin(i * 1.047) * R, .1), pale)); const m = new T.Mesh(merge(g), MAT.prop); m.position.set(x, y + 1.25, z); m.rotation.y = ry; m.castShadow = true; tgt.add(m); return m; }
  function wheelStand(P, x, y, z) { P.push(paint(move(new T.BoxGeometry(.5, 1.3, .5), x, y + .6, z), stoneFn(y, 1.3)), paint(move(new T.BoxGeometry(.8, .16, .8), x, y + .05, z), stoneD)); colliders.push({ x, z, r: .45, y0: y - 1, y1: y + 1.4 }); }
  // a carved post with marks that fill in as shapes (a disc sits in each hollow when that stop is done)
  function post(P, x, y, z, n, done, glyphGeo) { P.push(paint(move(CYL(.2, .3, 3.3, 6), x, y + 1.6, z), wood), ...(window.ROADSIGN && ROADSIGN(x, y, z) || [paint(move(glyphGeo, x, y + 3.5, z), brass)])); const marks = []; for (let i = 0; i < n; i++) { P.push(paint(move(TOR(.1, .025, 5, 10), x, y + .7 + i * .32, z + .27), dark)); const m = new T.Mesh(paint(ICO(.085, 1), pale, .6), MAT.prop); m.position.set(x, y + .7 + i * .32, z + .27); tgt.add(m); marks.push(m); } tick.push(() => { if (!S) return; const k = done(); for (let i = 0; i < n; i++) marks[i].visible = i < k; }); colliders.push({ x, z, r: .35, y0: y - 1, y1: y + 3.4 }); }
  // road props are merged per island, not per road, so what is far away or behind him is not drawn
  const mesh = (P, cast = true) => { const bins = new Map(), bb = new T.Box3(), c = V3(); let lost = 0; for (const g of P) { bb.setFromBufferAttribute(g.attributes.position); bb.getCenter(c); if (bb.min.y < -1000) { lost++; continue; } let best = null, bd = 1e9; for (const i of mine) { const d = Math.hypot(c.x - i.x, c.z - i.z) + Math.abs(c.y - i.y) * .5; if (d < bd) { bd = d; best = i; } } (bins.get(best) || bins.set(best, []).get(best)).push(g); } let last = null; for (const l of bins.values()) { const m = new T.Mesh(merge(l), MAT.prop); m.castShadow = cast; m.receiveShadow = true; tgt.add(m); last = m; } if (lost) console.log('L6 props off the ground, left out:', lost); return last; };
  // far things go on a layer the camera does not draw; each road keeps its own say over .visible
  const culls = [], cullAt = V3(0, -1e6, 0); let cullT = 0, cullN = -1;
  const setLayer = (o, far) => { const l = far ? 1 : 0; if (o._l6 === l) return; o._l6 = l; o.traverse(q => q.layers.set(l)); };
  function cullScan() { culls.length = 0; for (const i of mine) culls.push({ o: i.group, c: V3(i.x, i.y, i.z), d: 300 + i.R }); for (const ch of groups.flatMap(g => g.children)) { if (ch.isInstancedMesh && ch.position.lengthSq() === 0) { /* many copies placed out in the world from one mesh that itself stands at nought: judged by the nearest copy. Empty for now, or moved in play, means its owner fills and shows it (causeways, sparks), so it is left alone */ const A = ch.instanceMatrix.array, n = ch.count; if (n > 0 && !ch.frustumCulled && ch.instanceMatrix.usage !== T.DynamicDrawUsage) culls.push({ o: ch, d: 180, c: { y: A[13], distanceTo: p => { let m = 1e9; for (let i = 0; i < n; i++) m = Math.min(m, Math.hypot(A[i * 16 + 12] - p.x, A[i * 16 + 13] - p.y, A[i * 16 + 14] - p.z)); return m; } } }); continue; } const b = ch.isMesh && !ch.isInstancedMesh && ch.position.lengthSq() === 0 && (ch.geometry.boundingSphere || (ch.geometry.computeBoundingSphere(), ch.geometry.boundingSphere)); /* built in place: its own middle says where it is. A shape made round the origin has just not been put anywhere yet, so it is followed */ if (b && b.center.lengthSq() > 1e4) { if (b.radius < 60) culls.push({ o: ch, c: b.center.clone(), d: 180 + b.radius }); } else if (ch.isMesh || ch.position.lengthSq() > 1) culls.push({ o: ch, c: ch.position, d: 180 }); } for (const n of nodes) if (roadOf[n.isle]) culls.push({ o: n.mesh, c: n.mesh.position, d: 140 }); cullN = groups.reduce((n, g) => n + g.children.length, 0); }
  // shock ring borrowed from the chime road when it is there
  const shock = (x, y, z, k = 1) => { if (typeof road !== 'undefined' && road.shock) road.shock(x, y, z, k); };

  /* ---------- rocks of our own (same shape of record as game.js buildNodes) ---------- */
  function node(type, isle, lx, lz, size, geo) { const isl = ISLES[isle], d = NODE_TYPES[type], h = isl.local(lx, lz); if (h < -100) { console.log('L6 node off the ground', type, isle, lx, lz); return null; }
    const wx = isl.x + lx, wz = isl.z + lz, wy = isl.y + h, m = new T.Mesh(geo, d.crystal ? MAT.crystal : MAT.prop); m.castShadow = m.receiveShadow = true; m.position.set(wx, wy - .12, wz); m.rotation.y = hash3(nodes.length, 3, 9) * 6.28; scene.add(m);
    const r = d.crystal ? .55 * size : .95 * size, col = { x: wx, z: wz, r, y0: wy - 1, y1: wy + 1.4 * size }; colliders.push(col);
    const n = { id: `${type}@${isle}:${lx},${lz}`, isl, lx, lz, type, d, isle, x: wx, y: wy, z: wz, size: d.crystal ? size * .62 : size, r, mesh: m, col, hp: d.hp, alive: true, given: 0, shake: 0, grow: 1 }; nodes.push(n); return n; }
  // ordinary rocks on the new islands reuse the shapes game.js already made
  const plain = (type, isle, lx, lz, size = 1) => node(type, isle, lx, lz, size, nodeGeo[type][nodes.length % nodeGeo[type].length]);

  /* ---------- a cable home, same record as the ones in game.js ---------- */
  function cable(stat, isA, ax, az, isB, bx, bz, name) { const q = (isl, lx, lz) => { for (let i = 0; i < 12 && !(isl.local(lx * 1.12, lz * 1.12) > -100); i++) { lx *= .92; lz *= .92; } const v = V3(isl.x + lx, 0, isl.z + lz); v.y = isl.y + isl.local(lx, lz) + 3.2; return v; }, a = q(isA, ax, az), b = q(isB, bx, bz), c = { group: new T.Group(), A: a, B: b, stat }; c.sag = Math.min(5, a.distanceTo(b) * .06); cables.push(c); const Z = [];
    for (const p of [a, b]) Z.push(paint(move(CYL(.1, .15, 3.4, 6), p.x, p.y - 1.6, p.z), C('#6d4440')), paint(move(new T.BoxGeometry(.9, .12, .12), p.x, p.y, p.z, 0, Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2), C('#6d4440')), paint(move(ICO(.14, 1), p.x, p.y + .2, p.z), C('#ffc45e'), 1.4));
    const pts = []; for (let i = 0; i <= 24; i++) pts.push(zipPoint(i / 24, V3(), c)); Z.push(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .035, 5), C('#e0b483'))); const zm = new T.Mesh(merge(Z), MAT.prop); zm.castShadow = true; zm.frustumCulled = false; c.group.add(zm); c.group.visible = false; scene.add(c.group);
    for (const [p, dir] of [[a, 1], [b, -1]]) stations.push({ id: 'zip' + dir, name, x: p.x, z: p.z, y: p.y - 3.2, r: 2.2, hidden: () => !ST[stat], prompt: () => 'Ride the ' + name.toLowerCase(), use: () => { state.zip = { t: dir > 0 ? 0 : 1, dir, c }; hero.grounded = false; sfx('zip'); } }); return c; }

  /* ---------- names said once on first landing, rest rings, opening and closing the sky ---------- */
  const NAMES = {}; let now = 0, wasOpen = null;
  tick.push((t, dt) => { const on = open(); if (on !== wasOpen) { wasOpen = on; grp.visible = on; } for (const i of mine) { const io = i.gate ? i.gate() : on; if (io !== i._on) { i._on = io; i.group.visible = io; i.group.position.y = io ? i.y0 : i.y0 - 20000; } }   // closed islands are not there to land on
    for (const p of patches) p.m.visible = on && p.c.distanceTo(camera.position) < p.d;
    if (on && ((cullT -= dt) <= 0 || cullAt.distanceToSquared(camera.position) > 900)) { cullT = .3; cullAt.copy(camera.position); /* after a jump (a fall, a load, a ride that sets him down far off) the check runs at once, so no island is a moment late under its own grass */ if (cullN !== groups.reduce((n, g) => n + g.children.length, 0)) cullScan(); for (const q of culls) setLayer(q.o, q.c.distanceTo(camera.position) > q.d || camera.position.y < q.c.y - 125); }
    L6.riding = null; carry(); if (!S || !state.play) return; now += dt; if (!on || !hero.grounded) return; const p = hero.pos;
    for (const k in NAMES) { const isl = ISLES[k]; if (!S.seen[k] && Math.hypot(p.x - isl.x, p.z - isl.z) < isl.R && Math.abs(p.y - isl.y) < 14) { S.seen[k] = 1; Save.dirty = true; toast(NAMES[k], 6500); } }
    for (const r of rings) if (Math.hypot(p.x - r.x, p.z - r.z) < 1.5 && Math.abs(p.y - r.y) < 2) { if (!lastCamp || !lastCamp.ring || lastCamp.distanceTo(p) > 3) { lastCamp = V3(r.x, r.y, r.z); lastCamp.ring = 1; if (now - r.told > 30) { r.told = now; sfx('clink', 1.6, .5); toast('Rest ring. If you fall anywhere near here, you wake in this ring instead of at home.', 4500); } } } });

  // keep every rock that carries its own `open` rule in step with that rule, however the save got into its state
  { let acc = 0, list = null; tick.push((t, dt) => { if (!S || (acc += dt) < .5) return; acc = 0; if (!list || list.n !== nodes.length) { list = nodes.filter(n => n.d && n.d.open); list.n = nodes.length; } for (const n of list) if (n.alive && !!n.d.open(n) !== n.mesh.visible) setNodeAlive(n, n.alive); }); }
  return { plant, bare, groups, into, COL, open, bucket, at, grp, live, isles, roadOf, mine, patches, decks, deck, onDeck, carry, spans, span, item, upgrades, column, ring, rings, wheel, wheelStand, post, mesh, shock, node, plain, cable, NAMES, stoneFn, COLS: { stone, stoneD, brass, dark, pale, wood }, riding: null, get now() { return now; } };
})();
window.L6 = L6;

/* ================= A HAND ON THE HARD STEPS, AND A QUIET MOMENT AT EACH ROAD'S END (skies 6 and 7) =================
   STEPS. A road names its hard surfaces: L6.step(id, { line, goal, when }) and sets .step = id on the decks and spans that belong
   to it. Coming off one of them and landing well below it, or falling out of the sky, counts one failure. After three the step is
   "helped" for good: L6.helped(id) turns true, the line is said once, and the road does the rest in its own way. On a helped surface
   his feet stop at the edge unless he jumps. Nothing he earns changes. Save: S.ruin.help = { id: count }.
   MOMENTS. L6.moment({ id, x, y, z, ... }) once per road end: the camera draws back to show what has just woken, he turns to look at
   it, and nothing else happens for a few seconds. Any button ends it. Save: S.seen['end_' + id]. For sound: window event 'hc-moment'
   with detail { id, phase: 'start' | 'end' }; three soft bells play unless a listener calls preventDefault() on the start event. */
{
  const help = () => { const r = (S.ruin ||= {}); return (r.help ||= {}); }, steps = {}; let cur = null, topY = 0, offT = 0, gt = 0;
  L6.step = (id, o = {}) => { steps[id] = o; return id; };
  L6.helped = id => !!S && (S.ruin && S.ruin.help && S.ruin.help[id] | 0) >= 3;
  L6.fail = id => { if (!S || L6.helped(id)) return; const h = help(); h[id] = (h[id] | 0) + 1; Save.dirty = true; if (h[id] >= 3) { const s = steps[id]; Save.tick('big'); setTimeout(() => { sfx('ding', .8, .8); if (s && s.line) toast(s.line, 9000); }, 900); } };
  L6.fails = id => S && S.ruin && S.ruin.help ? S.ruin.help[id] | 0 : 0;
  const soft = new Set(), REACH = .6;   // helped steps: the ground reaches a little past their edge, and the tick below brings him back inside it, so he never stumbles
  const inside = (s, x, z) => { if (s.r !== undefined) return Math.hypot(x - s.x, z - s.z) < s.r ? s.y : null; const ux = s.bx - s.ax, uz = s.bz - s.az, t = ((x - s.ax) * ux + (z - s.az) * uz) / (ux * ux + uz * uz); return t < 0 || t > 1 || Math.hypot(x - s.ax - ux * t, z - s.az - uz * t) > s.w ? null : s.ay + (s.by - s.ay) * t; };
  const tagged = []; let seenN = -1; const list = () => { const n = L6.decks.length + L6.spans.length; if (n !== seenN) { seenN = n; tagged.length = 0; for (const q of [...L6.decks, ...L6.spans]) if (q.step) tagged.push(q); } return tagged; };
  const under = p => { for (const s of list()) if (s.on) { const y = inside(s, p.x, p.z); if (y !== null && Math.abs(p.y - y) < .5) return s; } return null; };
  // the nearest point that is still on the surface
  const pull = (s, x, z, out) => { if (s.r !== undefined) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, s.r - .03); out.set(s.x + dx / d * r, s.y, s.z + dz / d * r); return out; } const ux = s.bx - s.ax, uz = s.bz - s.az, t = clamp(((x - s.ax) * ux + (z - s.az) * uz) / (ux * ux + uz * uz)), cx = s.ax + ux * t, cz = s.az + uz * t, dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1, r = Math.min(d, s.w - .03); out.set(cx + dx / d * r, s.ay + (s.by - s.ay) * t, cz + dz / d * r); return out; };
  let bare = false; { const g1 = groundAt; groundAt = function (x, z, feet) { const b = g1(x, z, feet); if (bare || !soft.size || typeof hero === 'undefined') return b; const hy = hero.pos.y; if (b > hy - .9 || Math.abs(feet - hy) > 2.5) return b; let y = b, bd = 9; for (const s of list()) if (s.on && soft.has(s.step)) { pull(s, x, z, kP); const d = Math.hypot(kP.x - x, kP.z - z); if (kP.y <= feet && kP.y > b && d < REACH && d + 3 * Math.abs(kP.y - hy) < bd) { bd = d + 3 * Math.abs(kP.y - hy); y = kP.y; } } return y; }; }
  const kP = V3(), kB = V3();
  tick.push((t, dt) => { if (!S || !state.play || !L6.open()) { cur = null; soft.clear(); return; } const p = hero.pos, v = hero.vel; for (const id in steps) if (L6.helped(id)) soft.add(id); else soft.delete(id);
    // the kerb: he is standing on the reach of a helped surface and not on anything real
    if (soft.size && hero.grounded && !state.falling && !state.ride) { bare = true; const real = groundAt(p.x, p.z, p.y + .5); bare = false; if (real < p.y - .6) { let bd = 9; for (const s of list()) if (s.on && soft.has(s.step)) { pull(s, p.x, p.z, kP); const d = Math.hypot(kP.x - p.x, kP.z - p.z); if (Math.abs(kP.y - p.y) < .8 && d < bd) { bd = d; kB.copy(kP); } } if (bd < 1.5) { const nx = p.x - kB.x, nz = p.z - kB.z, n = Math.hypot(nx, nz) || 1, out = (v.x * nx + v.z * nz) / n; if (out > 0) { v.x -= nx / n * out; v.z -= nz / n * out; } p.copy(kB); } } }
    const s = hero.grounded ? under(p) : null, def = s && steps[s.step];
    if (cur && s && p.y < topY - 1.6 && offT > .25 && !(steps[cur].goal && steps[cur].goal())) L6.fail(cur);
    if (s) { cur = (def && def.when && !def.when()) || (def && def.goal && def.goal()) ? null : s.step; topY = p.y; offT = gt = 0; return; }
    if (!cur) return; offT += dt; const c = steps[cur];
    if (c && c.goal && c.goal()) cur = null; else if (state.falling || (hero.grounded && p.y < topY - 1.6)) { L6.fail(cur); cur = null; } else if ((hero.grounded && (gt += dt) > .8) || state.zip || state.launch || state.skiff || state.ride || offT > 30) cur = null; });

  // MADE ON THE SPOT. A station that has turned him away three times for want of bars takes the ore those bars are made from, at the smelter's own rate.
  L6.forge = list => { for (const [id, mats] of list) { const s = stations.find(q => q.id === id); if (!s) { console.log('L6.forge: no station', id); continue; } const use = s.use, key = 'bars_' + id;
      s.use = function () { const short = Object.keys(mats).filter(k => have(k) < mats[k]); if (!short.length || (s.ready && !s.ready())) return use.apply(this, arguments);
        const raw = {}, smelt = (k, n) => { const r = RECIPES.find(q => q.out === k); if (!r) return void (raw[k] = (raw[k] || 0) + n); for (const i in r.in) { const need = r.in[i] * n, bar = RECIPES.some(q => q.out === i), use2 = bar ? Math.min(need, Math.max(0, have(i) - (raw[i] || 0) - (mats[i] || 0))) : 0; if (use2) raw[i] = (raw[i] || 0) + use2; if (need > use2) bar ? smelt(i, need - use2) : raw[i] = (raw[i] || 0) + need; } };
        const bars = short.filter(k => RECIPES.some(r => r.out === k)), other = short.filter(k => !bars.includes(k)); if (!bars.length) return use.apply(this, arguments);
        if (!L6.helped(key)) { L6.fail(key); return use.apply(this, arguments); }
        for (const k of bars) smelt(k, mats[k] - have(k)); if (other.length || Object.keys(raw).some(k => have(k) < raw[k] + (bars.includes(k) ? 0 : mats[k] || 0))) return use.apply(this, arguments);
        for (const k in raw) take(k, raw[k]); for (const k of bars) give(S.stock, k, mats[k] - have(k)); sfx('blast', 1.4, .35); toast(`No bars, so you melt what you need right here: ${Object.keys(raw).map(k => raw[k] + ' ' + ITEMS[k].name.toLowerCase()).join(', ')}.`, 7000); return use.apply(this, arguments); }; } };

  /* ---------- the quiet moment ---------- */
  let mo = null, hooked = false; const cP = V3(), cA = V3(), q0 = new T.Quaternion(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), say = (id, phase) => { const e = new CustomEvent('hc-moment', { detail: { id, phase }, cancelable: true }); return window.dispatchEvent(e); };
  const free = () => state.play && !state.panel && !state.falling && !state.zip && !state.skiff && !state.launch && !state.ride && !state.frostMove && hero.grounded;
  L6.moment = o => { if (!S || (!o.again && S.seen['end_' + o.id]) || mo) return false; if (!o.again) { S.seen['end_' + o.id] = 1; Save.dirty = true; } mo = { secs: 6, look: 2.5, back: 8, up: 2.6, side: .42, min: 12, t: 0, k: 0, wait: 0, on: false, ...o }; return true; };
  Object.defineProperty(L6, 'inMoment', { get: () => mo && mo.on ? mo : null });
  const css = document.createElement('style'); css.textContent = '#hud,#goal,#guide,#prompt{transition:opacity .8s}body.still #hud,body.still #goal,body.still #guide,body.still #prompt{opacity:0!important}'; document.head.appendChild(css);
  function hook() { if (hooked) return; hooked = true;
    const mc = moveCamera; moveCamera = function (dt, t) { mc(dt, t); if (mo && mo.on) shot(dt); };
    const ui = UI.input.bind(UI); UI.input = function (i) { if (state.panel === 'still') { if (mo && mo.t > .9 && (i.a || i.b || i.x)) mo.t = Math.max(mo.t, mo.secs); return; } return ui(i); };
    const ur = UI.render.bind(UI); UI.render = function () { if (state.panel === 'still') return; return ur(); };
    const uc = UI.close.bind(UI); UI.close = function () { if (state.panel === 'still') { if (mo) mo.t = Math.max(mo.t, mo.secs); return; } return uc(); }; }
  // he stands in front, small, with his back to the camera; the thing that woke stands over him. The side with the clearer view is chosen once.
  function frame() { const p = hero.pos, dx = p.x - mo.x, dz = p.z - mo.z, d = Math.hypot(dx, dz), ax = d > 1 ? Math.atan2(dx, dz) : state.camYaw, R = Math.max(mo.min, d + mo.back), y = Math.max(p.y, mo.y); let best = 1e9;
    for (const off of [mo.side, -mo.side, mo.side * .4, -mo.side * .4, mo.side * 1.5, -mo.side * 1.5, mo.side * 2.2, -mo.side * 2.2, .05]) { const a = ax + off, x = mo.x + Math.sin(a) * R, z = mo.z + Math.cos(a) * R, cy = y + mo.up; let sc = Math.abs(off) * .3 + Math.abs(wrap(a - state.camYaw)) * .1; const L = R, dirTo = q => Math.atan2(q.x - x, q.z - z), aH = dirTo(p), aT = dirTo(mo), dH = Math.hypot(p.x - x, p.z - z); /* no cable post in line with him or with the thing itself */ for (const c of cables) if (!c.stat || ST[c.stat]) for (const q of [c.A, c.B]) { const dq = Math.hypot(q.x - x, q.z - z); if (dq > L + 2 || dq < .5 || Math.abs(q.y - y) > 8) continue; const v = dirTo(q); if (Math.abs(wrap(v - aH)) < .05 + .3 / dq && dq < dH + 9) sc += 1.6; if (Math.abs(wrap(v - aT)) < .03 + .2 / dq) sc += .8; }
      for (let s = 1; s < L - 1.5; s += .7) { const k = s / L, qx = lerp(x, mo.x, k), qz = lerp(z, mo.z, k), qy = lerp(cy, mo.y + mo.look, k); if (L - s < (mo.r || 3)) break; for (const c of colliders) if (Math.hypot(c.x - qx, c.z - qz) < c.r + .25 && c.y1 > qy - .3 && c.y0 < qy) { sc += s < 5 ? 1.2 : .5; break; } if (typeof rewards !== 'undefined' && !rewards.treeFree(qx, qz, 1.1) && Math.abs(qy - y) < 9) sc += .6; for (const c of cables) for (const q of [c.A, c.B]) if (s < 14 && Math.hypot(q.x - qx, q.z - qz) < .55 && q.y > qy - .4 && q.y - 4 < qy) sc += 1.1; const g = groundAt(qx, qz, qy + 8); if (g > qy - .2) sc += .8; }
      if (sc < best) { best = sc; mo.a = a; mo.R = R; mo.dir = Math.sign(off) || 1; } } mo.py = y; }
  function shot(dt) { const k = smooth(0, 1, mo.k), a = mo.a - mo.dir * .022 * mo.t, R = mo.R - .16 * Math.min(mo.t, mo.secs); cP.set(mo.x + Math.sin(a) * R, mo.py + mo.up, mo.z + Math.cos(a) * R); const g = groundAt(cP.x, cP.z, cP.y + 6); if (g > -1e3 && cP.y < g + 1.1) cP.y = g + 1.1; cA.set(mo.x, mo.y + mo.look, mo.z);
    q0.copy(camera.quaternion); camera.position.lerp(cP, k); camera.lookAt(cA); q0.slerp(camera.quaternion, k); camera.quaternion.copy(q0); }
  tick.push((t, dt) => { if (!mo || !S) return; if (!mo.on) { if (window.stage && free() && !(mo.ready && !mo.ready()) && !stage.ask('ruins')) return; if (!free() || (mo.ready && !mo.ready())) { if ((mo.wait += dt) > (mo.patience || 8)) mo = null; return; } hook(); mo.on = true; state.panel = 'still'; UI.rows = []; UI.bump(); document.body.classList.add('still'); hero.vel.set(0, 0, 0); frame(); if (say(mo.id, 'start') && typeof rewards !== 'undefined' && rewards.bell) [0, 4, 9].forEach((s, i) => rewards.bell(rewards.SCALE[s], .5 + i * .55, .055, 3)); }
    mo.t += dt; const out = mo.t >= mo.secs; mo.k = clamp(mo.k + (out ? -dt / 1.3 : dt / 1.7)); const w = Math.atan2(mo.x - hero.pos.x, mo.z - hero.pos.z); if (Math.hypot(mo.x - hero.pos.x, mo.z - hero.pos.z) > 1) hero.yaw += wrap(w - hero.yaw) * (1 - Math.exp(-4 * dt)); mo.tick && mo.tick(mo, dt);
    if (out && state.panel === 'still' && mo.k < .55) { state.panel = null; UI.bump(); document.body.classList.remove('still'); } if (out && mo.k <= 0) { const m = mo; mo = null; document.body.classList.remove('still'); say(m.id, 'end'); m.done && m.done(); } });
  { const sg = startGame; startGame = function (s) { if (mo && mo.on && state.panel === 'still') state.panel = null; mo = null; document.body.classList.remove('still'); cur = null; return sg.apply(this, arguments); }; }
}
