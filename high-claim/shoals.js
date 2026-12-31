'use strict';
// shoals.js: THE SHOALS, a low sky. Thirty-four islands standing in the cloud sea east and south of home, well below it.
// Every other sky is a climb; this one is a glide down, and its roads are travelled at the level of the cloud.
// Held behind HELD.shoals: with the switch off this file and the other shoals files do nothing at all.
//   shoals-east.js   the Ray run        (ride)   nacre
//   shoals-south.js  the Salvage road   (haul)   cloudamber
//   shoals-raft.js   the Reed channel   (steer)  tidewood
//   shoals-vine.js   the Vine road      (grow)   bloomseed
//   shoals-end.js    the hub, the way home, what the materials buy, the showpiece
// Needs ruins.js (decks, spans, items, rocks, cables). Save: S.shoal = { e: {}, s: {}, a: {}, v: {}, hub: {} }; S.seen.shoal*.
// Never rename a key, an island id, an item id or an upgrade id.
window.SH = null;
if (window.HELD && HELD.shoals) window.SH = (() => {
  const open = () => typeof ST !== 'undefined' && ST.beacon >= 2;      // from the second beacon on (the crystal heights are open)
  const bucket = k => { const r = (S.shoal ||= {}); return (r[k] ||= {}); };
  const grp = new T.Group(); scene.add(grp);
  const live = { e: false, s: false, a: false, v: false };

  /* ---------- the cloud sea's height, worked out the same way its shader does ---------- */
  const bd = billow.image.data, BN = billow.image.width;
  const bs = (u, v) => { u = (u - Math.floor(u)) * BN - .5; v = (v - Math.floor(v)) * BN - .5; const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, g = (a, b) => bd[(((b + BN) % BN) * BN + ((a + BN) % BN)) * 4] / 255; return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv; };
  /* round these islands the tallest swells are kept lower (half of what rises above LOW), so one no longer rolls over an island and hides the ground and his legs. The same line goes into the sea's own shader and cloudskim's, before either is made */
  const LOW = -43, st = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); }, lower = (x, z, y) => y > LOW ? y - st(20, 80, x) * (1 - st(570, 640, x)) * st(-230, -160, z) * (1 - st(410, 480, z)) * .5 * (y - LOW) : y;
  const LOWER = ' p.y -= smoothstep(20., 80., p.x) * (1. - smoothstep(570., 640., p.x)) * smoothstep(-230., -160., p.z) * (1. - smoothstep(410., 480., p.z)) * .5 * max(0., p.y + 43.);', seaLine = 'p.y = -62. + seaH(p.xz) * fade;';
  const calm = !!(window.seaMesh && seaMesh.material.vertexShader.includes(seaLine)); if (calm) { seaMesh.material.vertexShader = seaMesh.material.vertexShader.replace(seaLine, seaLine + LOWER); window.SEA_LOWER = LOWER; }
  const seaF = (x, z) => { const y = seaF0(x, z); return calm ? lower(x, z, y) : y; };
  const seaF0 = (x, z) => { const t = U.uTime.value, r = Math.hypot(x, z), f = clamp((1500 - r) / 1000), fade = f * f * (3 - 2 * f); return -62 + (bs((x + t * .9) / 430, (z + t * .35) / 430) * 20 + bs((x + t * 1.44) / 150 + .37, (z + t * .56) / 150 + .37) * 8) * fade; };
  // the sea is drawn as a coarse round net of points, flat between them; so the height that matters is the net's, not the smooth one
  const RINGS = 150, SEG = 220, ringR = i => 4 + 2200 * Math.pow(i / RINGS, 3), vx = [0, 0, 0, 0], vz = [0, 0, 0, 0], vy = [0, 0, 0, 0];
  const tri = (x, z, a, b, c) => { const d = (vz[b] - vz[c]) * (vx[a] - vx[c]) + (vx[c] - vx[b]) * (vz[a] - vz[c]), l1 = ((vz[b] - vz[c]) * (x - vx[c]) + (vx[c] - vx[b]) * (z - vz[c])) / d, l2 = ((vz[c] - vz[a]) * (x - vx[c]) + (vx[a] - vx[c]) * (z - vz[c])) / d; return [l1, l2, 1 - l1 - l2]; };
  const sea = (x, z) => { const r = Math.hypot(x, z); if (r < 5 || r > 2190) return seaF(x, z); let th = Math.atan2(z, x); if (th < 0) th += 6.28318; const i = Math.min(RINGS - 1, Math.floor(RINGS * Math.cbrt((r - 4) / 2200))), j = Math.min(SEG - 1, Math.floor(th / 6.28318 * SEG));
    for (let k = 0; k < 4; k++) { const rr = ringR(i + (k >> 1)), a = (j + (k & 1)) / SEG * 6.28318; vx[k] = Math.cos(a) * rr; vz[k] = Math.sin(a) * rr; vy[k] = seaF(vx[k], vz[k]); }
    let w = tri(x, z, 0, 1, 2); if (w[0] >= -1e-4 && w[1] >= -1e-4 && w[2] >= -1e-4) return w[0] * vy[0] + w[1] * vy[1] + w[2] * vy[2]; w = tri(x, z, 1, 3, 2); return w[0] * vy[1] + w[1] * vy[3] + w[2] * vy[2]; };
  const inZone = (x, z) => x > 66 && x < 570 && z > -160 && z < 410;

  /* ---------- islands ---------- */
  const COL = { hub: C('#8fd6b4'), e: C('#a9bdf0'), s: C('#e6c46e'), a: C('#c2dc78'), v: C('#86d890') };   // strong enough to still read as colour from the air
  const TABLE = [
    // id, road, x, y, z, R, hill
    ['shoal1', 'hub', 150, -32, 44, 18, 0.03, 0.26], ['shoal2', 'hub', 178, -31, 72, 13, 0.5, 0.32],
    ['shoale1', 'e', 226, -32, 56, 10.5, 0.3, 0.26], ['shoale2', 'e', 270, -33, 86, 8.5, 0.2, 0.34], ['shoale3', 'e', 314, -32, 58, 11, 0.5, 0.2], ['shoale4', 'e', 358, -33, 90, 13.5, 0.7, 0.3],
    ['shoale5', 'e', 402, -32, 60, 9, 0.25, 0.4], ['shoale6', 'e', 446, -33, 94, 10.5, 0.45, 0.24], ['shoale7', 'e', 498, -31, 70, 18, 0.55, 0.28], ['shoale8', 'e', 384, -33, 132, 6.5, 0.3, 0.36],
    ['shoals1', 's', 138, -32, 98, 10.5, 0.3, 0.26], ['shoals2', 's', 164, -33, 142, 8.5, 0.2, 0.34], ['shoals3', 's', 130, -32, 184, 11, 0.5, 0.2], ['shoals4', 's', 160, -33, 228, 13.5, 0.7, 0.3],
    ['shoals5', 's', 124, -32, 270, 9, 0.25, 0.4], ['shoals6', 's', 156, -33, 314, 10.5, 0.45, 0.24], ['shoals7', 's', 126, -31, 366, 18, 0.55, 0.28], ['shoals8', 's', 82, -33, 236, 6.5, 0.3, 0.36],
    ['shoala1', 'a', 214, -33, 116, 10.5, 0.3, 0.26], ['shoala2', 'a', 240, -33, 166, 8.5, 0.2, 0.34], ['shoala3', 'a', 290, -33, 192, 11, 0.5, 0.2], ['shoala4', 'a', 306, -33, 244, 13.5, 0.7, 0.3],
    ['shoala5', 'a', 354, -33, 268, 9, 0.25, 0.4], ['shoala6', 'a', 372, -33, 320, 10.5, 0.45, 0.24], ['shoala7', 'a', 422, -32, 352, 18, 0.55, 0.28], ['shoala8', 'a', 250, -33, 262, 6.5, 0.3, 0.36],
    ['shoalv1', 'v', 192, -32, 2, 10.5, 0.3, 0.26], ['shoalv2', 'v', 238, -32.5, -22, 8.5, 0.2, 0.34], ['shoalv3', 'v', 272, -32, -62, 11, 0.5, 0.2], ['shoalv4', 'v', 320, -32.5, -42, 13.5, 0.7, 0.3],
    ['shoalv5', 'v', 354, -32, -86, 9, 0.25, 0.4], ['shoalv6', 'v', 402, -32.5, -68, 10.5, 0.45, 0.24], ['shoalv7', 'v', 446, -31, -112, 18, 0.55, 0.28], ['shoalv8', 'v', 304, -33, -108, 6.5, 0.3, 0.36]];
  const isles = {}, roadOf = {}, mine = [];
  TABLE.forEach(([id, road, x, y, z, R, hill, shape], i) => { y -= 6;
    const isl = makeIsland({ x, y, z, R, depth: R * 1.5, detail: Math.round(6 + R * .7), seed: 500 + i, hill, shape, warm: road === 's' ? .5 : .3, cold: road === 'e' ? .6 : road === 'hub' ? .4 : .5, coldCol: COL[road] });
    isl.y0 = y; isl.solo = true; isl.flavour = 'reef'; isl.lush = 2; isl.far = []; isl.group.traverse(q => { if (q.isMesh) q.castShadow = false; });
    isl.props = []; isl.id = id; isles[id] = isl; roadOf[id] = road; mine.push(isl); ISLES[id] = isl;
  });
  const at = (isl, lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  // the point on an island's rim that faces a place, set back a little from the edge
  const rim = (isl, tx, tz, back = .8) => { const a = Math.atan2(tz - isl.z, tx - isl.x), R = isl.outline(a) - back, x = Math.cos(a) * R, z = Math.sin(a) * R; return V3(isl.x + x, isl.y + isl.local(x, z), isl.z + z); };
  const road = k => [null, 1, 2, 3, 4, 5, 6, 7, 8].map(n => n && isles['shoal' + k + n]);

  /* ---------- plants: grass per island from its own random stream, kept out of the shared sky lists ---------- */
  const patches = [], bare = [], col0 = colliders.length; let planted = false;
  const plant = () => { if (planted) return; planted = true; const Rr = rng(808), grass = [], fl = [], marks = [farPatches.length, hiPatches.ruin.length, hiPatches.ember.length, frostPatches.length, crestPatches.length];
    for (const isl of mine) { const n = Math.round(isl.R * isl.R * 6 * isl.lush), bareNear = bare.filter(b => Math.hypot(isl.x - b.x, isl.z - b.z) < b.r + isl.R + 1); /* only the bare spots that can reach this island are asked about */ for (let i = 0; i < n; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()) * isl.R * .95, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -100 || isl.slope(x, z) > .9 || bareNear.some(b => { const dx = isl.x + x - b.x, dz = isl.z + z - b.z; return Math.abs(dx) < b.r && Math.abs(dz) < b.r && Math.hypot(dx, dz) < b.r; })) continue; const clump = noise(x * .35, 8, z * .35) * .5 + .5; if (Rr() > .28 + clump * .6) continue; const c = isl.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + Rr() * .3); grass.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: (.6 + Rr() * .45 + clump * .35) * .62, ry: Rr() * 6.28, c }); if (Rr() < .075 * isl.lush) fl.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: .8 + Rr() * .6, ry: Rr() * 6.28, c: C(['#ffe3a0', '#ffffff', '#ffb8c8', '#ff9fb4', '#bfe9ff'][Rr() * 5 | 0]) }); } }
    groundShade({ grass, fl }, colliders.slice(col0).filter(q => q.r && q.y0 < -20 && q.y1 > q.y0 && inZone(q.x, q.z)).map(q => ({ x: q.x, y: q.y0 + 1, z: q.z, r: q.r * 1.8 + .7, a: .45 })));
    scatter(tuftGeo, MAT.grass, grass, { cast: false, far: 48, thin: 24 }); scatter(flowerGeo, MAT.plant, fl, { cast: false, far: 80, thin: 38 });
    const mineSet = new Set(farPatches.splice(marks[0]).map(p => (patches.push(p), p.m)));
    for (const [arr, m0] of [[hiPatches.ruin, marks[1]], [hiPatches.ember, marks[2]], [frostPatches, marks[3]], [crestPatches, marks[4]]]) arr.splice(m0).forEach(p => { if (!mineSet.has(p.m)) patches.push({ m: p.m, c: p.m.boundingSphere.center.clone(), d: 105 }); }); };

  /* ---------- props: each road hands its still pieces to the island they stand on; one mesh per island ---------- */
  const moving = [];   // things that move: { o, c (a Vector3 that follows it), d }
  /* Stored as a recipe, built when he comes near. An island's still pieces are one large shape (about 1 MB each, 40 MB for all of them), far too
     much to hold on the console for a place he visits now and then. isl.props therefore takes three kinds of entry: { g, m } (a kit shape and
     where it goes), a function that makes a shape, or a finished shape. bake() keeps those; buildStep() makes the island he is nearing a few
     pieces per frame, exactly the shape it would have been, and frees it again a while after he has gone. The plain far shape stays throughout. */
  const slim = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color' && k !== 'glow') g.deleteAttribute(k); try { if (typeof weld === 'function') weld(g); } catch (e) { } return g; };
  const bake = () => { const kits = new Set(); for (const isl of mine) { if (!isl.props.length) continue; const done = isl.props.filter(q => q.isBufferGeometry); isl.recipe = isl.props.filter(q => !q.isBufferGeometry); if (done.length) isl.recipe.unshift({ g: merge(done), m: null }); for (const q of isl.recipe) if (q.g) kits.add(q.g); isl.props.length = 0;
    if (isl.far && isl.far.length) { const f = new T.Mesh(slim(merge(isl.far)), MAT.prop); f.castShadow = false; grp.add(f); isl.farMesh = f; isl.far.length = 0; } } for (const g of kits) slim(g); };
  const piece = q => typeof q === 'function' ? slim(q()) : q.m ? slim(q.g).clone().applyMatrix4(q.m) : q.g;
  function join(list) { let n = 0, ni = 0; for (const g of list) { const c = g.attributes.position.count; n += c; ni += g.index ? g.index.count : c; }   // one shape out of many, corners shared
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glo = new Float32Array(n), idx = n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let v = 0, w = 0;
    for (const g of list) { const a = g.attributes, c = a.position.count; pos.set(a.position.array, v * 3); nor.set(a.normal.array, v * 3); col.set(a.color.array, v * 3); glo.set(a.glow.array, v); if (g.index) { const s = g.index.array; for (let i = 0; i < s.length; i++) idx[w++] = s[i] + v; } else for (let i = 0; i < c; i++) idx[w++] = v + i; v += c; }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(pos, 3)); o.setAttribute('normal', new T.BufferAttribute(nor, 3)); o.setAttribute('color', new T.BufferAttribute(col, 3)); o.setAttribute('glow', new T.BufferAttribute(glo, 1)); o.setIndex(new T.BufferAttribute(idx, 1)); o.computeBoundingSphere(); return o; }
  const NEAR = 78, NEAR_UP = 120, AHEAD = 24, KEEP = 6; let job = null; const built = { last: 0, worst: 0 };   // drawn in full inside NEAR metres of an island's middle; made AHEAD metres before that; kept KEEP seconds after
  const finish = () => { const isl = job.isl, m = new T.Mesh(join(job.list), MAT.prop); job = null; m.castShadow = false; m.receiveShadow = true; m.name = 'shoalprops'; m._sh = 1; m.layers.set(1); grp.add(m); isl.mesh = m; cullT = 0; };
  const drop = isl => { const m = isl.mesh; isl.mesh = null; grp.remove(m); m.geometry.dispose(); };
  function buildStep(dt) { const cp = camera.position, up = cp.y > -12, yard = up && Math.hypot(cp.x, cp.z) < 44, lim = (up ? NEAR_UP + 15 : NEAR + AHEAD); let best = null, bd = lim;
    for (const i of mine) { if (!i.recipe) continue; const d = yard || cp.y > i.y + 160 ? 1e9 : Math.hypot(cp.x - i.x, cp.z - i.z); if (d < lim + 15) i.idle = 0; else if (i.mesh && (i.idle = (i.idle || 0) + dt) > KEEP) drop(i); if (!i.mesh && d < bd) { bd = d; best = i; } }
    if (job && job.isl.idle === undefined) job = null; if (best && (!job || (job.isl !== best && bd < 40))) job = { isl: best, i: 0, list: [] }; if (!job) return;
    const t0 = performance.now(), ms = bd < job.isl.R + 12 ? 6 : 2, R = job.isl.recipe; if (job.i >= R.length) return finish();   // joined on a frame of its own
    do job.list.push(piece(R[job.i++])); while (job.i < R.length && performance.now() - t0 < ms); }
  const follow = (o, c, d = 200) => { moving.push({ o, c: c || o.position, d }); return o; };
  const setLayer = (o, far) => { const l = far ? 1 : 0; if (o._sh === l) return; o._sh = l; o.traverse(q => q.layers.set(l)); };

  /* ---------- camps: every island he stands on becomes the place a fall brings him back to ---------- */
  const NAMES = {}; let was = null, cullT = 0, here = null, now = 0;
  const islandUnder = p => { for (const i of mine) if (Math.hypot(p.x - i.x, p.z - i.z) < i.R * 1.1 && Math.abs(p.y - i.y) < 9) return i; return null; };
  tick.push((t, dt) => {
    const on = open(); if (on !== was) { was = on; grp.visible = on; for (const i of mine) { i.group.visible = on; i.group.position.y = on ? i.y0 : i.y0 - 20000; } }
    for (const p of patches) p.m.visible = on && p.c.distanceTo(camera.position) < p.d;
    if (!on) return; now += dt; { const t0 = performance.now(); buildStep(dt); built.last = performance.now() - t0; if (built.last > built.worst) built.worst = built.last; }
    if ((cullT -= dt) <= 0) { cullT = .3; const cp = camera.position, yard = cp.y > -12 && Math.hypot(cp.x, cp.z) < 44, up = cp.y > -12 ? 1 : 0;   // in the home yard nothing of the Shoals is drawn at all; from up in the sky only the near islands, without their small things
      grp.visible = !yard; for (const i of mine) { const d = Math.hypot(cp.x - i.x, cp.z - i.z), far = yard || d > (up ? 420 : 330) + i.R || cp.y > i.y + 160; setLayer(i.group, far); const near = !!i.mesh && !(far || d > (up ? NEAR_UP : NEAR)); if (i.mesh) { setLayer(i.mesh, !near); i.mesh.castShadow = d < 10 + i.R; } if (i.farMesh) setLayer(i.farMesh, far || near); } for (const q of moving) setLayer(q.o, up || q.c.distanceTo(cp) > q.d); }
    if (!S || !state.play || !hero.grounded) return; const p = hero.pos; if (!inZone(p.x, p.z)) { here = null; return; }
    const isl = islandUnder(p); here = isl; if (!isl) { if (lastCamp && lastCamp.sh) safe.copy(lastCamp); return; }   // on a raft, a ray or a crossing: a fall drops his ore at the island camp he wakes at, never out in the cloud
    if (isl.camp && (!lastCamp || lastCamp.sh !== isl.id)) { lastCamp = V3(isl.camp.x, isl.camp.y, isl.camp.z); lastCamp.ring = 1; lastCamp.sh = isl.id; safe.copy(lastCamp); }   // safe too: a fall from a ray or the raft, where he never walked, still wakes him on the island he last stood on
    if (NAMES[isl.id] && !S.seen[isl.id]) { S.seen[isl.id] = 1; Save.dirty = true; toast(NAMES[isl.id], 6500); }
  });
  // a camp is the middle of the island unless a road says otherwise
  for (const i of mine) { const [x, y, z] = at(i, 0, 0); i.camp = V3(x, y, z); }

  /* ---------- the cloud does not take him while he is above it here; below it, a fall is a fall, and it ends on the island he last stood on ---------- */
  if (window.roadS && roadS.reel) { const r0 = roadS.reel; roadS.reel = function () { const p = hero.pos; if (open() && inZone(p.x, p.z) && (p.y > sea(p.x, p.z) - 1.4 || groundAt(p.x, p.z, p.y + .5) > p.y - .6)) return true; return r0.apply(this, arguments); }; }

  /* ---------- small shared pieces ---------- */
  const K = { wood: C('#9a6a48'), woodD: C('#6d4836'), rope: C('#d9c79a'), brass: C('#e0b04e'), pale: C('#f3ecd6'), dark: C('#2a2c3a'), shell: C('#f2d9cf'), teal: C('#5fb6a8'), foam: C('#ffffff'), stone: C('#b9b39f'), stoneD: C('#7d7a6c'), red: C('#d8563a') };
  const woodFn = (v, c) => c.copy(K.woodD).lerp(K.wood, clamp(.5 + .5 * noise(v.x * 3, v.y * .6, v.z * 3)));
  // a mooring post with a rope ring: every island has one where its camp is
  function post(isl, lx, lz, tall = 1.5) { const [x, y, z] = at(isl, lx, lz); isl.props.push(paint(move(rough(CYL(.14, .2, tall, 8), .04, 2, 3), x, y + tall / 2, z), woodFn), ...[0, 1, 2].map(i => paint(move(TOR(.2 - i * .012, .045, 5, 12), x, y + tall * (.5 + i * .07), z, 1.5708), K.rope)), paint(move(new T.SphereGeometry(.21, 8, 4, 0, 6.283, 0, 1.5708), x, y + tall, z, 0, 0, 0, 1, .7, 1), (v, c) => c.copy(K.shell).lerp(C('#e6a8b6'), clamp(.5 + .5 * Math.sin(Math.atan2(v.z - z, v.x - x) * 9)))),
      ...[0, 1, 2, 3, 4].map(i => paint(move(ICO(.17, 0), x + Math.cos(i * 1.257) * .33, y + .05, z + Math.sin(i * 1.257) * .33, 0, i, 0, 1, .6, 1), K.stone)), paint(move(new T.BoxGeometry(.55, .06, .06), x + .27, y + tall * .93, z), woodFn), paint(move(CYL(.02, .02, .14, 4), x + .5, y + tall * .93 - .08, z), K.dark), paint(move(CYL(.07, .09, .17, 6), x + .5, y + tall * .93 - .24, z), K.brass), paint(move(ICO(.075, 0), x + .5, y + tall * .93 - .24, z), C('#ffe9a8'), .8)); colliders.push({ x, z, r: .3, y0: y - 1, y1: y + tall }); return [x, y, z]; }
  // a painted board on a post (the text is read at a station)
  function board(isl, lx, lz, ry, id, name, text) { const [x, y, z] = at(isl, lx, lz), cs = Math.cos(ry), sn = Math.sin(ry), Lc = (g, ox, oy, oz = 0, rz = 0) => move(g, x + ox * cs + oz * sn, y + oy, z - ox * sn + oz * cs, 0, ry, rz), ink = C('#2f6f7a');   // two driftwood posts, a framed pale panel with Maren's brushwork, a shell on top, a lamp
    isl.props.push(paint(Lc(rough(CYL(.07, .1, 1.9, 6), .03, 2, 1), -.62, .95), woodFn), paint(Lc(rough(CYL(.07, .1, 1.75, 6), .03, 2, 2), .62, .87), woodFn), paint(Lc(new T.BoxGeometry(1.5, .95, .07), 0, 1.38), woodFn), paint(Lc(new T.BoxGeometry(1.28, .73, .03), 0, 1.38, .045), (v, c) => c.copy(K.pale).lerp(C('#e2d6b8'), clamp(.5 + noise(v.x * 3, v.y * 3, v.z * 3)))),
      ...[0, 1, 2].map(i => paint(Lc(new T.BoxGeometry(.85 - i * .18, .045, .02), -.1 + i * .05, 1.52 - i * .13, .065, (i % 2 ? -.06 : .07)), ink)), paint(Lc(new T.ConeGeometry(.1, .2, 3), .4, 1.2, .065, 0), K.red), paint(Lc(new T.BoxGeometry(.3, .04, .02), .12, 1.14, .065, .05), ink),
      ...[-.62, .62].map(ox => paint(Lc(TOR(.1, .03, 4, 10), ox, 1.74, 0), K.rope)), paint(Lc(new T.SphereGeometry(.24, 9, 4, 0, 6.283, 0, 1.5708), 0, 1.85, 0), (v, c) => c.copy(K.shell).lerp(C('#e6a8b6'), clamp(.5 + .5 * Math.sin((v.x + v.z) * 22)))), paint(Lc(CYL(.06, .08, .15, 6), -.62, 2.0), K.brass), paint(Lc(ICO(.07, 0), -.62, 2.0), C('#ffe9a8'), .8),
      ...[0, 1, 2, 3].map(i => paint(Lc(ICO(.15, 0), (i < 2 ? -.62 : .62) + (i % 2 ? .2 : -.2), .05, .12), K.stone))); colliders.push({ x, z, r: .35, y0: y - 1, y1: y + 2 });
    stations.push({ id, name, x, z, y, r: 1.9, hidden: () => !open(), prompt: () => 'Read the board', use: () => toast(typeof text === 'function' ? text() : text, 10000) }); return [x, y, z]; }
  // cloud banks: heaps of still cloud piled against an island's foot or over something sunk, so nothing here seems to hang in the air
  const bankLo = C('#b9c4dc'), bankHi = C('#ffffff');
  function bank(isl, x, z, r, n, seed, top = -41.5) { const Rr = rng(seed * 13 + 5); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Rr() * .8, d = r * (.75 + Rr() * .5), s = 1.9 + Rr() * 1.9, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = top - s * .35 - Rr() * 1.6, ry = Rr() * 6; isl.props.push(() => { const g = rough(new T.IcosahedronGeometry(1, 2), .16, 1.3, seed + i * 3), gp = g.attributes.position; for (let k = 0; k < gp.count; k++) { const y = gp.getY(k); if (y < -.2) gp.setY(k, -.2 + (y + .2) * .3); }
      return paint(move(g, px, py, pz, 0, ry, 0, s * 1.25, s * .8, s * 1.25), (v, c) => c.copy(bankLo).lerp(bankHi, clamp((v.y - py + s * .2) / (s * .75)))); }); } }
  for (const i of mine) { const n = Math.round(i.R * 1.15); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i.seed, R = i.outline(a) * .93; bank(i, i.x + Math.cos(a) * R, i.z + Math.sin(a) * R, .6, 1, i.seed * 7 + k, i.y - 3.4 - (k % 3) * .7); } }
  // foam: soft white knots of cloud that sit round anything floating. One instanced cloud for the whole layer.
  const FN = 90, foamM = new T.InstancedMesh(paint(rough(ICO(.5, 1), .25, 1.4, 5), (v, c) => c.copy(K.foam).multiplyScalar(.82 + .18 * clamp(v.y + .5))), MAT.prop, FN), fm4 = new T.Matrix4(), fq = new T.Quaternion(), fs = V3(), fp = V3(); foamM.frustumCulled = false; foamM.castShadow = false; foamM.count = 0; grp.add(foamM); let foamN = 0;
  // call each frame for each floating thing: n knots in a ring of radius r round (x, z), riding the surface
  function foam(x, z, r, n, seed = 0, y, k = 1) { for (let i = 0; i < n && foamN < FN; i++) { const a = i / n * 6.283 + seed + Math.sin(now * .3 + i) * .15, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, s = .7 + .5 * Math.sin(i * 2.4 + seed + now * .8); fp.set(px, (y === undefined ? sea(px, pz) : y) + .1 + .12 * s, pz); fs.set(s * 1.3 * k, s * .7 * k, s * 1.3 * k); fm4.compose(fp, fq, fs); foamM.setMatrixAt(foamN++, fm4); } }
  tick.unshift(() => { foamM.count = foamN; if (foamN) foamM.instanceMatrix.needsUpdate = true; foamN = 0; });   // roads add knots during the frame; they are counted at the start of the next

  // a deck out over the cloud keeps him on it while he walks: he may stand against its edge, and only a jump, or the side toward the shore (nx, nz), takes him off
  const hold = (d, nx, nz) => { const p = hero.pos, dx = p.x - d.px, dz = p.z - d.pz, o = Math.hypot(dx, dz), m = d.r - .35, on = L6.onDeck(d); if (on) d.was = state.t; if (!on && !(state.t - d.was < .12 && hero.vel.y <= 0 && o < d.r + 1.2 && Math.abs(p.y - d.py) < 1.3)) return;   // the second half: a quick step can carry him past the edge within one frame
    if (o < m) return; const ux = dx / o, uz = dz / o; if (nx !== undefined && ux * nx + uz * nz > .2) return; p.x = d.px + ux * m; p.z = d.pz + uz * m; if (!on) { p.y = d.py; hero.vel.y = 0; hero.grounded = true; d.was = state.t; } const v = hero.vel.x * ux + hero.vel.z * uz; if (v > 0) { hero.vel.x -= ux * v; hero.vel.z -= uz * v; } };
  return { hold, open, bucket, grp, live, sea, inZone, isles, roadOf, mine, at, rim, road, plant, bare, bake, join, piece, built, follow, moving, NAMES, K, woodFn, post, board, foam, bank, COL, get here() { return here; }, get now() { return now; } };
})();
