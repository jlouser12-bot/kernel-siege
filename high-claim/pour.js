/* pour.js (switch HELD.pour): the smelter pours what it makes.
   A small casting bench stands beside the furnace mouth. The crucible hangs in the mouth on a wall crane and glows brighter as the
   batch nears ready; then it swings out, tips, a thread of metal runs into the mould, steam, and the bar slides along the bench in
   its own shape and cools. The bars stand there in a row until he has been to the smelter, then they hop into the stockpile. With a
   belt from the smelter to a rack they go on to the belt instead.
   LOOKS ONLY. The bars are counted by game.js as before and at the same moment; this file only watches S.smelt. Nothing is saved.
   One full pour at most every GAP seconds, everything else slides out quietly. What was made while he was away is already in the row,
   and the last of it is poured as he walks up.
   Drawing: the bench is one still mesh; everything that moves is one mesh of a fixed size, made at load and only ever refilled.
   No light of its own: it leans on the furnace's light a little. The bench replaces the small table that stood in front of the mouth. */
const pour = (() => {
  if (!(window.HELD && HELD.pour) || typeof previewSrc === 'undefined' || !previewSrc.smelter) return null;
  const sm = previewSrc.smelter, GAP = 6, FAR = 26, NEAR = 17, LEAD = 1;
  const wood = C('#a56a48'), woodD = C('#6d4440'), iron = C('#66708a'), ironL = C('#8a94aa'), dark = C('#38303f'), brass = C('#e0b04e'), stoneL = C('#8f7886'), stoneD = C('#5f4a5a'), sand = C('#b99a78'), HOT = C('#ffffff').setRGB(1.05, .42, .1), HOTTER = C('#ffffff').setRGB(1.15, .66, .22), CLAY = C('#6a5058');
  const box = (w, h, d, x, y, z, c, ry = 0, r = .02, rx = 0, rz = 0) => paint(move(r < .013 ? new T.BoxGeometry(w, h, d) : new T.RoundedBoxGeometry(w, h, d, 1, r), x, y, z, rx, ry, rz), c), rod = (a, b, h, n, x, y, z, c, rx = 0, ry = 0, rz = 0) => paint(move(new T.CylinderGeometry(a, b, h, n), x, y, z, rx, ry, rz), c), ring = (R, r, a, b, x, y, z, c, rx = 0, ry = 0, rz = 0) => paint(move(new T.TorusGeometry(R, r, a, b), x, y, z, rx, ry, rz), c), ball = (r, x, y, z, c) => paint(move(new T.SphereGeometry(r, 8, 6), x, y, z), c);

  /* the old little table goes: its three pieces are the last ones in the furnace's own shape */
  { const g = sm.geometry, p = g.attributes.position; let cut = p.count; while (cut > 0 && p.getX(cut - 1) > .95 && p.getY(cut - 1) < .62 && Math.abs(p.getZ(cut - 1)) < .95) cut--; /* bricks never come last, so this stops at the chimney cap */
    if (p.count - cut > 100 && p.count - cut < 2000) for (const k in g.attributes) { const a = g.attributes[k]; g.setAttribute(k, new T.BufferAttribute(a.array.slice(0, cut * a.itemSize), a.itemSize)); } }

  /* ----- where things are. The mouth looks along +z, the bench stands to the +x side; the whole rig is mirrored when that side is taken ----- */
  const MOUTH = 2 / 9 * 6.28 + .17, TH = .5, TX = Math.cos(TH), TZ = -Math.sin(TH), CX = 1.34, CZ = 1.24, TOP = .62, MU = -.56; // bench: middle, direction, top, and where on it the mould sits
  const at = (u, y, w = 0) => V3(CX + TX * u - TZ * w, y, CZ + TZ * u + TX * w); // along the bench, up, and out from the furnace
  const REST = V3(0, 0, 1.2), OUT = at(MU - .29, 0), PIV = (() => { const mx = (REST.x + OUT.x) / 2, mz = (REST.z + OUT.z) / 2, dx = OUT.x - REST.x, dz = OUT.z - REST.z, L = Math.hypot(dx, dz); return V3(mx + dz / L * .3, 0, mz - dx / L * .3); })(), ARM = Math.hypot(REST.x - PIV.x, REST.z - PIV.z), A0 = Math.atan2(REST.x - PIV.x, REST.z - PIV.z), A1 = (() => { let a = Math.atan2(OUT.x - PIV.x, OUT.z - PIV.z); while (a < A0) a += 6.2832; return a > A0 + Math.PI ? a - 6.2832 : a; })();
  const HANGY = 1.56, CUPY = .9, RISE = .34, CUPR = .25, CK = 1.25;

  /* ----- the bench, one still shape ----- */
  const bench = (() => { const P = [], put = g => { g.rotateY(TH); g.translate(CX, 0, CZ); return g; }, st = (x, y, z, w, h, d, k) => put(paint(move(new T.RoundedBoxGeometry(w, h, d, 1, .05), x, y, z, 0, k * .2, 0), (v, c) => c.copy(stoneD).lerp(stoneL, clamp(.6 + .5 * hash3(k, 1, 2) + v.y * .3))));
    for (const s of [-1, 1]) { P.push(st(s * .58, .02, 0, .34, .72, .5, s), st(s * .58, .38, .01, .3, .26, .46, s * 2.4)); }
    P.push(put(box(1.74, .1, .3, 0, TOP - .05, -.155, wood)), put(box(1.74, .1, .29, 0, TOP - .05, .155, (v, c) => c.copy(wood).multiplyScalar(.86))));
    for (const w of [-.3, .3]) P.push(put(box(1.78, .13, .035, 0, TOP - .04, w * 1.02, iron, 0, .012)));
    for (const w of [-.1, .1]) P.push(put(box(1.12, .022, .03, .28, TOP + .011, w, ironL, 0, .008))); // the rails a bar slides on
    P.push(put(box(.03, .1, .5, .855, TOP + .05, 0, iron, 0, .01))); // the stop at the far end
    for (const u of [-.8, -.25, .3, .82]) P.push(put(ball(.024, u, TOP - .04, .33, brass)));
    /* the mould: a sand bed, four iron walls, a brass lip and two handles */
    P.push(put(box(.44, .03, .52, MU, TOP + .012, 0, sand)));
    for (const s of [-1, 1]) { P.push(put(box(.05, .13, .46, MU + s * .15, TOP + .075, 0, iron, 0, .012)), put(box(.3, .13, .05, MU, TOP + .075, s * .205, iron, 0, .012)), put(box(.02, .02, .47, MU + s * .15, TOP + .145, 0, brass, 0, .006)), put(ring(.05, .014, 5, 10, MU, TOP + .09, s * .245, ironL, 0, 0, 0))); }
    P.push(put(box(.26, .012, .37, MU, TOP + .032, 0, dark, 0, .004)));
    /* the wall crane's post, its two brackets with bolts, and its cap */
    P.push(rod(.034, .034, 1.06, 9, PIV.x, 1.55, PIV.z, iron)); for (const y of [1.1, 2.0]) { const a = Math.atan2(PIV.x, PIV.z), L = .34, r = Math.hypot(PIV.x, PIV.z) - L / 2; P.push(box(.1, .07, L, Math.sin(a) * r, y, Math.cos(a) * r, dark, a, .015), ring(.05, .02, 5, 12, PIV.x, y, PIV.z, brass, Math.PI / 2)); } P.push(ball(.055, PIV.x, 2.1, PIV.z, brass));
    /* tongs hung on the end of the bench */
    P.push(put(rod(.012, .012, .5, 5, .93, .4, .1, ironL, .06, 0, .06)), put(rod(.012, .012, .5, 5, .93, .4, .14, ironL, -.06, 0, .06)), put(ring(.035, .011, 5, 10, .91, .63, .12, brass, 0, Math.PI / 2)));
    return merge(P); })();

  /* ----- the moving pieces ----- */
  const raw = g => { const a = g.attributes; return { p: a.position.array, n: a.normal.array, c: a.color.array, g: a.glow.array, N: a.position.count }; };
  const ARMG = raw(merge([box(.05, .05, ARM + .1, 0, HANGY, ARM / 2 - .02, iron, 0, .014), rod(.016, .016, ARM * .82, 5, 0, HANGY - .15, ARM * .36, ironL, Math.PI / 2 - .55), ring(.052, .022, 5, 12, 0, HANGY, 0, brass, Math.PI / 2), ring(.05, .014, 5, 10, 0, HANGY - .07, ARM, brass, 0, Math.PI / 2)])); // along +z from the post
  /* the yoke: chain, a bar and two straps down to the cup's pins. The pins lie along z */
  const DROP = HANGY - .1 - CUPY, YOKE = raw(merge([...[0, 1, 2].map(i => ring(.032, .011, 4, 9, 0, DROP - .05 - i * .055, 0, ironL, 0, i % 2 ? Math.PI / 2 : 0)), box(.05, .045, CUPR * 2 + .16, 0, DROP - .22, 0, iron, 0, .012), ...[-1, 1].flatMap(s => [box(.036, DROP - .2, .02, 0, (DROP - .24) / 2, s * (CUPR + .06), iron, 0, .006), rod(.026, .026, .05, 8, 0, 0, s * (CUPR + .06), brass, Math.PI / 2)])]));
  const big = g => g.scale(CK, CK, CK), CUP = raw(big(merge([paint(new T.LatheGeometry([[.001, -.2], [.1, -.2], [.145, -.15], [.18, 0], [.2, .15], [.225, .165], [.222, .19], [.185, .19], [.165, .1], [.13, -.1], [.001, -.12]].map(([a, b]) => new T.Vector2(a, b)), 18), (v, c) => c.copy(CLAY).multiplyScalar(.78 + .3 * clamp(v.y * 2 + .5))), ring(.196, .014, 5, 20, 0, .03, 0, iron, Math.PI / 2), paint(move(new T.CylinderGeometry(.05, .035, .09, 8, 1, false, 0, Math.PI), .215, .165, 0, 0, 0, -1.0), CLAY)]))); // a lip on the +x side to pour from
  const MELT = raw(big(paint(new T.LatheGeometry([[.168, 0], [.15, .008], [.08, .012], [.001, .013]].map(([a, b]) => new T.Vector2(a, b)), 16), HOT, .8))), FILL = raw(paint(move(new T.RoundedBoxGeometry(.25, .06, .36, 1, .02), 0, 0, 0), HOT, 1)), PUFF = raw(big(merge([[0, 0, 0, .11], [.085, .03, .02, .075], [-.07, .05, -.03, .08]].map(([x, y, z, r]) => paint(move(new T.IcosahedronGeometry(r, 1), x, y, z), C('#efe6ee'), .3))))), SPARK = raw(paint(new T.OctahedronGeometry(.016, 0), HOTTER, 1.5));
  const SEG = 9, SID = 7, STREAM = { N: SEG * SID * 6 }, NP = 5, NS = 9, MAXB = 15, COLS = 5, STEP = .235;
  /* bars lying on the bench: each metal's own shape, its thin side down, no wider than its place */
  const BARS = {}; for (const id in ITEMS) if (ITEMS[id].bar) { let g = chunkGeo[id].clone(); if (g.index) g = g.toNonIndexed(); if (id === 'sunbrass') { g.rotateY(-.5); g.rotateX(.25); g.rotateX(Math.PI / 2); } g.computeBoundingBox(); let b = g.boundingBox, s = b.getSize(V3()); if (s.x > s.z * 1.25) { g.rotateY(Math.PI / 2); g.computeBoundingBox(); b = g.boundingBox; s = b.getSize(V3()); } const k = Math.min(1.12, .222 / s.x, .46 / s.z), m = b.getCenter(V3()); g.translate(-m.x, -b.min.y, -m.z); g.scale(k, k, k); BARS[id] = { ...raw(g), h: s.y * k }; }
  const biggest = Math.max(...Object.values(BARS).map(b => b.N)), OFF = {}; let N = 0; for (const [k, r, n] of [['puff', PUFF, NP], ['spark', SPARK, NS], ['stream', STREAM, 1], ['fill', FILL, 1], ['arm', ARMG, 1], ['yoke', YOKE, 1], ['cup', CUP, 1], ['melt', MELT, 1]]) { OFF[k] = N; N += r.N * n; } const BASE = N; N += biggest * 6 + 200 * MAXB; /* room for a full row of most kinds; a row of the roundest shapes is simply a little shorter */
  const geo = new T.BufferGeometry(), A = {}; for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { A[n] = new T.BufferAttribute(new Float32Array(N * k), k); A[n].setUsage(T.DynamicDrawUsage); geo.setAttribute(n, A[n]); } geo.setDrawRange(0, BASE); geo.boundingSphere = new T.Sphere(V3(.9, 1, 1), 2);
  const root = new T.Group(), still = new T.Mesh(bench, MAT.prop), live = new T.Mesh(geo, MAT.prop); still.castShadow = still.receiveShadow = true; live.userData.noJoin = true; root.add(still, live); scene.add(root);

  const M = new T.Matrix4(), M2 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), SC = V3(), P1 = V3(), P2 = V3(), P3 = V3(), kc = new T.Color();
  /* what the graphics chip is sent: only the runs that changed, and places apart from colours, so bars at rest and steam that has gone cost nothing (held_: how each piece was last put, and how hot).
     three.js joins runs that touch and empties the list once it has sent them; two steps before one picture simply add up */
  const runs = { a: [], b: [] }, held_ = new Map(), mark = (o, n, w) => { for (const k of w ? [w] : ['a', 'b']) { const L = runs[k], e = L[L.length - 1]; if (e && o <= e[1] + 24 && o >= e[0]) e[1] = Math.max(e[1], o + n); else L.push([o, o + n]); } };
  function send() { for (const [w, names] of [['a', ['position', 'normal']], ['b', ['color', 'glow']]]) { const L = runs[w]; if (!L.length) continue; for (const k of names) { const q = A[k], z = q.itemSize; if (q.updateRanges.length > 60) q.clearUpdateRanges(), q.addUpdateRange(0, q.array.length); else for (const [i, j] of L) q.addUpdateRange(i * z, (j - i) * z); q.needsUpdate = true; } L.length = 0; } }
  function put(o, r, m) { const e = m.elements, was = held_.get(o); if (was && was.r === r) { let same = true; for (let i = 0; i < 16; i++) if (Math.abs(was.e[i] - e[i]) > 2e-5) { same = false; break; } if (same) return; was.e.set(e); } else { held_.set(o, { r, e: new Float64Array(e), q: -1 }); for (const [k, v] of held_) if (k !== o && k < o + r.N && k + v.r.N > o) held_.delete(k); } const P = A.position.array, G = A.normal.array, k = 1 / (Math.hypot(e[0], e[1], e[2]) || 1); let j = o * 3; for (let i = 0, n = r.N * 3; i < n; i += 3, j += 3) { const x = r.p[i], y = r.p[i + 1], z = r.p[i + 2], a = r.n[i], b = r.n[i + 1], c = r.n[i + 2]; P[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; G[j] = (e[0] * a + e[4] * b + e[8] * c) * k; G[j + 1] = (e[1] * a + e[5] * b + e[9] * c) * k; G[j + 2] = (e[2] * a + e[6] * b + e[10] * c) * k; } mark(o, r.N, 'a'); }
  /* its own colour, or hot metal, or anything between */
  function tint(o, r, h, w) { if (!w) { const was = held_.get(o); h = Math.round(h * 250) / 250; if (was && was.r === r) { if (was.q === h) return; was.q = h; } } const c = A.color.array, g = A.glow.array; for (let i = 0; i < r.N; i++) { const q = h * (w ? w(r.p[i * 3 + 1]) : 1), j = (o + i) * 3; c[j] = lerp(r.c[i * 3], HOT.r, q); c[j + 1] = lerp(r.c[i * 3 + 1], HOT.g * (.6 + .4 * q), q); c[j + 2] = lerp(r.c[i * 3 + 2], HOT.b, q); g[o + i] = lerp(Math.min(r.g[i], .3), .62, q * q); } mark(o, r.N, 'b'); }
  const pose = (x, y, z, rx, ry, rz, s, sy = s, sz = s) => M.compose(P1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(s, sy, sz)), GONE = new T.Matrix4().makeScale(0, 0, 0);
  for (const [k, r, n] of [['arm', ARMG, 1], ['yoke', YOKE, 1], ['cup', CUP, 1], ['melt', MELT, 1], ['fill', FILL, 1], ['puff', PUFF, NP], ['spark', SPARK, NS]]) for (let i = 0; i < n; i++) { A.color.array.set(r.c, (OFF[k] + i * r.N) * 3); A.glow.array.set(r.g, OFF[k] + i * r.N); }
  for (let i = 0; i < STREAM.N; i++) { A.color.array.set([HOTTER.r, HOTTER.g, HOTTER.b], (OFF.stream + i) * 3); A.glow.array[OFF.stream + i] = 1; }

  /* ----- what is going on ----- */
  const io = x => { x = clamp(x); return x * x * (3 - 2 * x); }, over = x => { x = clamp(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
  let side = 0, sig = '', grow = 0, seen = [], owner = null, P = null, last = -99, held = null, heat = 0, level = 0, cooled = 0, dirty = true, first = true, swing = 0, sv = 0, lit = 0, panel = '', check = 0; const row = [], quiet = [], hop = [], puffs = Array.from({ length: NP }, () => ({ t: 9 })), sparks = Array.from({ length: NS }, () => ({ t: 9, v: V3(), p: V3() })), col = { x: 0, z: 0, r: .5, y0: -1e4, y1: -1e4 }; colliders.push(col);
  const beltKey = () => typeof yard !== 'undefined' && yard ? Object.keys(yard.built).find(k => k.startsWith('smelter>rack')) : '';
  /* which side of the mouth: the left one as he faces it, unless a belt runs there */
  function choose() { const b = typeof yard !== 'undefined' && yard ? yard.built : {}, s = Object.keys(b).join() + sm.position.x.toFixed(1) + sm.position.z.toFixed(1) + sm.rotation.y.toFixed(2); if (s === sig && side) return; sig = s; let best = -1, bs = 1e9;
    for (const d of [-1, 1]) { root.scale.x = d; root.updateMatrixWorld(true); let c = d > 0 ? .3 : 0; for (const u of [-.6, 0, .7]) { P2.copy(at(u, 0)).applyMatrix4(root.matrixWorld); for (const k in b) for (let i = 0; i <= 10; i++) { b[k].curve.getPointAt(i / 10, P3); const q = Math.hypot(P3.x - P2.x, P3.z - P2.z); if (q < .75) c += .75 - q; } for (const o of colliders) if (o !== col && o.y1 > P2.y && (o.y0 || 0) < P2.y + 1.5 && Math.hypot(o.x - sm.position.x, o.z - sm.position.z) > .3) { const q = Math.hypot(o.x - P2.x, o.z - P2.z) - o.r; if (q < .35) c += (.35 - q) * 2; } c += Math.abs(groundAt(P2.x, P2.z, sm.position.y + 2) - sm.position.y) * .4; } if (c < bs) { bs = c; best = d; } }
    side = best; dirty = true; }
  const slot = i => at(.71 - (i % COLS) * STEP, 0), used = () => row.reduce((a, b) => a + BARS[b.k].N, BASE);
  /* where bar i of the row belongs, resting on whatever lies under it */
  function place(i) { let y = TOP + .022; for (let j = i % COLS; j < i; j += COLS) y += BARS[row[j].k].h; return slot(i).setY(y + .001); }
  const fits = k => row.length < MAXB && used() + BARS[k].N <= N;
  function lay(k, from) { if (!BARS[k] || !fits(k)) return false; const b = { k, t: from ? 0 : 9, heat: from ? from.heat : 0, a: from ? at(MU, TOP + .05) : null, p: V3(), s: 1, T: from && from.slow ? 1.25 : .8, dirty: true }; row.push(b); b.p.copy(b.a || place(row.length - 1)); return true; }
  function finished(k, near) { if (!BARS[k]) return; if (P && !P.k && near) { P.k = k; P.done = true; return; } if (!near) { if (held) lay(held); held = k; return; } if (!P && !held && state.t - last > GAP) { start(k); return; } quiet.push(k); }
  function start(k) { P = { t: k ? .35 : 0, k: k || '', done: !!k, bar: false, slow: S.stats.smelted <= 1 ? 1.3 : 1 }; last = state.t; }
  const pileAt = v => { const s = stations.find(q => q.id === 'stock'); return s && s.pile ? s.pile.getWorldPosition(v).add(P3.set((Math.random() - .5) * .8, .35, (Math.random() - .5) * .5)) : null; };
  /* the row goes to the stockpile, one after the other, far end first */
  function gather(list) { let i = 0; for (const b of list) { const j = row.indexOf(b); if (j >= 0) row.splice(j, 1); if (hop.length < 15) hop.push({ k: b.k, t: -.07 * i++, a: b.p.clone(), b: null, T: .75, r: hash3(i, 2, 5) * 2 }); } dirty = true; }
  function toBelt(k, a) { hop.push({ k, t: 0, a, b: null, T: .5, belt: beltKey(), r: 0 }); }

  tick.push((t, dt) => {
    if (!S || !ST.smelter) { root.visible = false; col.y1 = -1e4; if (S) { seen = S.smelt.slice(); owner = S; } return; }
    if (owner !== S) { owner = S; seen = []; row.length = quiet.length = hop.length = 0; held = P = null; dirty = true; if (state.play) grow = Math.max(grow, first ? 1 : 0); }
    const dist = Math.hypot(hero.pos.x - sm.position.x, hero.pos.z - sm.position.z, (hero.pos.y - sm.position.y) * 1.5), near = dist < FAR, busy = S.smelt.length > 0;
    /* what came out since the last frame: batches that are gone and had no time left */
    if (seen.length) for (const x of seen) if (x.left <= 0 && !S.smelt.includes(x)) { const r = RECIPES.find(q => q.id === x.r); if (r) finished(r.out, near); } if (seen.length !== S.smelt.length || seen.some((x, i) => x !== S.smelt[i])) seen = S.smelt.slice();
    if (!near && P) { if (P.k && !P.bar) finished(P.k, false); P = null; dirty = true; } if (!near && quiet.length) { for (const k of quiet) lay(k); quiet.length = 0; }
    if (!state.play) { grow = 1; } else if (first) { first = false; }
    grow = Math.min(1, grow + dt / .7); const show = dist < 90; root.visible = show; if (!show) return;
    root.position.copy(sm.position); root.quaternion.copy(sm.quaternion).multiply(Q.setFromAxisAngle(P1.set(0, 1, 0), MOUTH)); choose(); const g = grow < 1 ? Math.max(.01, over(grow)) : 1; root.scale.set(side * g, g, g);
    { const mv = typeof yard !== 'undefined' && yard && yard.lay && yard.lay.mv; root.updateMatrixWorld(); P2.copy(at(.1, 0)).applyMatrix4(root.matrixWorld); col.x = P2.x; col.z = P2.z; col.y0 = mv ? -1e4 : sm.position.y - 1; col.y1 = mv ? -1e4 : sm.position.y + .8; }
    if (dist > 45) return; dt = Math.min(dt, .05);

    /* the row is his: once he has been at the smelter it goes to the stockpile, and it never shows more than he owns */
    if (panel === 'smelter' && state.panel !== 'smelter' && row.length) gather(row.filter(b => b.t > 1)); panel = state.panel;
    if ((check -= dt) < 0) { check = .5; const n = {}; for (let i = row.length - 1; i >= 0; i--) { n[row[i].k] = (n[row[i].k] || 0) + 1; } for (const k in n) { let more = n[k] - (S.stock[k] || 0); for (let i = 0; i < row.length && more > 0; i++) if (row[i].k === k && row[i].t > 1) { row.splice(i--, 1); more--; dirty = true; for (const b of row) b.dirty = true; } } }

    const x = busy ? S.smelt[0] : null, r = x && RECIPES.find(q => q.id === x.r), prog = r ? clamp(1 - x.left / r.time) : 0;
    if (!P && t - last > GAP) { if (held && dist < NEAR && !state.panel) { const k = held; held = null; start(k); P.t = 0; } else if (near && busy && !held && x.left / ST.smeltSpeed < LEAD) start(''); }
    if (!P && quiet.length && t - cooled > .13) { cooled = t; quietOut(); } else if (P && P.t > 1.6 && quiet.length && P.bar && t - cooled > .13) { cooled = t; quietOut(); }
    const want = held ? 1 : busy ? .3 + .7 * prog : 0, ph = held ? 1 : busy ? .25 + .75 * prog * prog : 0; heat = lerp(heat, P ? Math.max(.5, ph) * (P.t < 1.2 ? 1 : .6) : ph, 1 - Math.exp(-(ph > heat ? 5 : 1.6) * dt));
    /* the pour */
    let a = 0, tip = 0, run = 0, tail = 0, fill = 0, cool = 0;
    if (P) { if (!(P.t > 2.72 && !P.k && P.t < 9)) P.t += dt / P.slow; else if ((P.wait = (P.wait || 0) + dt) > 8) P.t = 9; const u = P.t; a = io(u / .75) * (1 - io((u - 2.65) / .85)); tip = io((u - .72) / .62) * (1 - io((u - 2.15) / .5)); run = clamp((u - .98) / .16); tail = clamp((u - 2.12) / .16); fill = clamp((u - 1.12) / 1.05); cool = clamp((u - 2.25) / .55);
      level = u < 1 ? Math.max(level, .85) : lerp(.9, 0, clamp((u - 1) / 1.15));
      if (u > 2.2 && !P.steam) { P.steam = 1; puffs.forEach((q, i) => { q.t = -i * .09; q.x = MU + (hash3(i, 3, last) - .5) * .2; q.w = (hash3(i, 4, last) - .5) * .28; }); }
      if (u > 1.14 && !P.sp && u < 2) { P.sp = 1; const n = P.slow > 1 ? NS : 5; sparks.forEach((q, i) => { if (i >= n) return; q.t = -i * .11; q.v.set((hash3(i, 5, 1) - .5) * .9, 1 + hash3(i, 6, 1) * .7, .3 + hash3(i, 7, 1) * .5); }); }
      if (u > 2.75 && !P.bar && P.k) { P.bar = true; const from = { heat: 1, slow: P.slow > 1 }; if (beltKey()) toBelt(P.k, at(MU, TOP + .1)); else if (!lay(P.k, from)) hop.push({ k: P.k, t: 0, a: at(MU, TOP + .1), b: null, T: .75, r: 1 }); }
      if (u > 3.55) { P = null; last = Math.max(last, t - GAP + 2.2); } dirty = true; } else level = lerp(level, want, 1 - Math.exp(-3 * dt));
    if (busy || heat > .01 || level > .01) dirty = true;
    /* the furnace's own light leans in a little: never a flash, up over half a second and slowly down */
    const glow = P ? run * (1 - tail * .5) * (1 - cool * .8) : 0; lit = lerp(lit, glow, 1 - Math.exp(-(glow > lit ? 3.2 : 1.6) * dt)); smelterGlow.intensity *= 1 + .3 * heat * (busy ? 1 : 0) + .75 * lit;
    if (!dirty && !hop.length) { let m = false; for (const b of row) if (b.dirty || b.t < 6) m = true; for (const q of puffs) if (q.t < 1.2) m = true; for (const q of sparks) if (q.t < 1) m = true; if (!m) return; }

    /* the crane: the cup lags behind the arm and swings out of it */
    const ang = lerp(A0, A1, a), acc = ang - swing; sv += (acc * 60 - (P ? 0 : 0)) * dt; swing = ang; const lift = RISE * io(P ? Math.min(P.t / .8, (3.5 - P.t) / .9) : 0), X = PIV.x + Math.sin(ang) * ARM, Z = PIV.z + Math.cos(ang) * ARM, sway = P ? .1 * Math.sin((P.t - .1) * 6.2) * Math.exp(-Math.max(0, P.t - .5) * 2.4) * clamp(P.t * 3) + (P.t > 2.7 ? .07 * Math.sin((P.t - 2.7) * 6.5) * (1 - clamp((P.t - 3.2) / .35)) : 0) : 0;
    put(OFF.arm, ARMG, pose(PIV.x, lift, PIV.z, 0, ang, 0, 1)); const yaw = TH; M2.compose(P1.set(X, CUPY + lift, Z), Q.setFromEuler(E.set(sway * .6, yaw, sway, 'YXZ')), SC.set(1, 1, 1)); E.order = 'XYZ'; put(OFF.yoke, YOKE, M2);
    const cup = M.copy(M2).multiply(new4(0, 0, 0, -tip * 1.38)); put(OFF.cup, CUP, cup); tint(OFF.cup, CUP, heat, y => clamp(.75 - y * 1.9) * (.35 + .6 * heat)); P2.set(.235 * CK, .185 * CK, 0).applyMatrix4(cup); /* the lip */
    const lv = clamp(level); if (lv > .02) { const y = lerp(-.12, .165, lv), rr = lerp(.76, 1.02, lv); M2.copy(cup).multiply(new4(tip * .035, y + tip * .02, 0, tip * .5, rr)); put(OFF.melt, MELT, M2); } else put(OFF.melt, MELT, GONE);
    /* the mould fills, then dulls */
    const mould = P && P.t > 1.12 && !P.bar ? 1 : 0; if (mould) { const m = at(MU, TOP + .035 + .06 * fill); put(OFF.fill, FILL, pose(m.x, m.y, m.z, 0, TH, 0, .55 + .45 * Math.min(1, fill * 2.2), .5 + .5 * fill)); const k = 1 - cool * .45, G = A.glow.array; for (let i = 0; i < FILL.N; i++) G[OFF.fill + i] = .85 * k * k; mark(OFF.fill, FILL.N, 'b'); } else put(OFF.fill, FILL, GONE);
    stream(run, tail, t); 
    /* steam: small solid lumps that swell and shrink away */
    puffs.forEach((q, i) => { if (q.t < 1.2) q.t += dt; const o = OFF.puff + i * PUFF.N, u = q.t / 1.1; if (u <= 0 || u >= 1) return put(o, PUFF, GONE); const m = at(q.x + Math.sin(u * 4 + i) * .05, TOP + .16 + (1 - (1 - u) * (1 - u)) * .75, q.w + u * .1); put(o, PUFF, pose(m.x, m.y, m.z, u * 1.5, i + u, 0, Math.sin(Math.PI * Math.pow(u, .6)) * (.42 + u * .62))); });
    sparks.forEach((q, i) => { const o = OFF.spark + i * SPARK.N; if (q.t < 1) { const w = q.t; q.t += dt; if (w <= 0) q.p.copy(at(MU, TOP + .13)); else { q.v.y -= 5.5 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < TOP + .02 && q.v.y < 0 && q.t < .6) { q.v.y *= -.35; } } } const k = q.t > 0 && q.t < .62 ? 1 - q.t / .62 : 0; k > 0 ? put(o, SPARK, pose(q.p.x, q.p.y, q.p.z, q.t * 9, q.t * 7, 0, .5 + k)) : put(o, SPARK, GONE); });

    /* the row */
    let o = BASE; row.forEach((b, i) => { const R = BARS[b.k], home = place(i); if (b.t < 9) { b.t += dt; const u = b.t / b.T; if (u < 1) { const up = io(u / .3), go = io((u - .2) / .72), dn = io((u - .84) / .16), top = Math.max(home.y + .05, TOP + .18); b.p.lerpVectors(b.a, home, go); b.p.y = lerp(lerp(b.a.y, top, up), home.y, dn); b.s = b.heat >= 1 ? .92 + .08 * up : io(u / .25); } else { if (!b.set) { b.set = 1; if (near) sfx('clink', .72 + (i % 3) * .05, .3 * clamp(1.2 - dist / 14)); } b.s = 1; b.p.copy(home); b.p.x -= TX * .02 * Math.exp(-(u - 1) * 7) * Math.cos((u - 1) * 20); if (b.t > 7) b.t = 9; } b.heat = b.t < .5 * b.T ? b.heat : Math.max(0, b.heat - dt / 4.2); b.dirty = true; }
      else if (b.p.distanceToSquared(home) > 1e-6) { b.p.lerp(home, 1 - Math.exp(-9 * dt)); b.dirty = true; }
      if (b.off !== o) { b.off = o; b.dirty = true; } if (b.dirty) { b.dirty = b.t < 9; put(o, R, pose(b.p.x, b.p.y, b.p.z, 0, TH + (hash3(i, 8, 1) - .5) * .06, 0, b.s)); tint(o, R, b.heat * b.heat * (3 - 2 * b.heat)); } o += R.N; });
    /* bars on their way: into the stockpile, or on to the belt */
    for (let i = 0; i < hop.length; i++) { const h = hop[i], R = BARS[h.k]; h.t += dt; if (h.t < 0) h.b = null; if (o + R.N > N) { if (h.t > h.T) hop.splice(i--, 1); continue; } const b = h.belt && yard.built[h.belt]; if (!h.b) { h.b = V3(); if (b) { b.curve.getPointAt(0, h.b); h.b.y += .08; } else if (!pileAt(h.b)) { hop.splice(i--, 1); continue; } root.worldToLocal(h.b); }
      let k = clamp(h.t / h.T), s = 1; P1.lerpVectors(h.a, h.b, k); P1.y += Math.sin(k * Math.PI) * (h.belt ? .25 : 1); const ry = TH + (h.belt ? 0 : k * (3 + h.r)), rx = h.belt ? 0 : k * k * h.r * 3; if (h.belt && k >= 1) { const w = (h.t - h.T) / 1.6; if (b) { b.curve.getPointAt(Math.min(1, w * 1.5 / b.len), P1); P1.y += .08; root.worldToLocal(P1); } s = 1 - io((w - .7) / .3); if (w >= 1) k = 2; }
      if (k >= 1 && !h.belt || k === 2) { if (!h.belt) { const st = stations.find(q => q.id === 'stock'); if (st) st.pop = 1; if (near) sfx('clink', .8 + (i % 3) * .06, .22 * clamp(1.3 - dist / 16)); } hop.splice(i--, 1); continue; }
      const px = P1.x, py = P1.y, pz = P1.z; put(o, R, pose(px, py, pz, rx, ry, 0, s * (h.t < 0 ? 1 : 1))); tint(o, R, h.belt ? clamp(1 - h.t / 2.2) : 0); o += R.N; }
    geo.boundingSphere.radius = hop.length ? 24 : 2; { const from = P || puffs.some(q => q.t < 1.2) || sparks.some(q => q.t < 1) ? 0 : OFF.arm; /* steam, sparks and the thread come first, and are left out between pours */ geo.setDrawRange(from, o - from); } dirty = hop.length > 0 || !!P;
    send();
  });
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), s4 = V3(), p4 = V3(), new4 = (x, y, z, rz, s = 1) => m4.compose(p4.set(x, y, z), q4.setFromEuler(e4.set(0, 0, rz)), s4.set(s, 1, s));
  function quietOut() { const k = quiet.shift(); if (beltKey()) { if (hop.length < 8) toBelt(k, at(MU, TOP + .1)); } else lay(k, { heat: .75 }); dirty = true; }
  /* the thread: it leaves the lip a little fast, falls straight, thins as it falls and breaks off from the top */
  const ringP = Array.from({ length: SEG + 1 }, () => V3()), ringR = new Float32Array(SEG + 1);
  function stream(run, tail, t) { const o = OFF.stream; if (run <= 0 || tail >= 1) { if (A.position.array[o * 3 + 1] !== 0 || A.position.array[o * 3] !== 0) { A.position.array.fill(0, o * 3, (o + STREAM.N) * 3); mark(o, STREAM.N, 'a'); } return; } const end = at(MU, TOP + .06), fall = P2.y - end.y; for (let i = 0; i <= SEG; i++) { const s = lerp(tail * tail, Math.min(1, run * run), i / SEG), k = Math.sqrt(s); ringP[i].set(lerp(P2.x, end.x, Math.min(1, k * 1.15)), P2.y - fall * s, lerp(P2.z, end.z, Math.min(1, k * 1.15))); const w = .004 * Math.sin(t * 17 - s * 9) * s; ringP[i].x += w; ringR[i] = (.05 - .02 * k) * (1 + .1 * Math.sin(t * 23 - s * 14)) * (i === 0 ? .35 : i === 1 ? .8 : 1) * (i === SEG && run < 1 ? .3 : 1); }
    const Pp = A.position.array, Nn = A.normal.array; let j = o * 3; for (let i = 0; i < SEG; i++) for (let q = 0; q < SID; q++) for (const [di, dq] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const c = ringP[i + di], an = (q + dq) / SID * 6.2832, sx = Math.sin(an), cx = Math.cos(an), rr = ringR[i + di]; Pp[j] = c.x + sx * rr; Pp[j + 1] = c.y; Pp[j + 2] = c.z + cx * rr; Nn[j] = sx; Nn[j + 1] = .2; Nn[j + 2] = cx; j += 3; } mark(o, STREAM.N, 'a'); }
  return { root, still, live, row, quiet, hop, get P() { return P; }, get held() { return held; }, get side() { return side; }, get heat() { return heat; }, tris: () => ({ still: bench.attributes.position.count / 3, moving: BASE / 3, bars: Object.fromEntries(Object.entries(BARS).map(([k, b]) => [k, b.N / 3])), cap: N / 3 }), start, finished };
})();
