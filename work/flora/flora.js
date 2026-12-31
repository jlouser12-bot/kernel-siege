'use strict';
/* flora.js: from sky 4 up the meadow's trees, flowers, mushrooms, pods and grass become plants of that sky (switch HELD.flora).
   Sky 4 crystal heights, sky 5 frost crown, sky 6 ruins, sky 7 ember drift. Home, skies 1 to 3, the Shoals and sky 8 keep the shapes they have.

   How it works
   - world.js still decides where every plant stands, from the same lists and the same random numbers. scatter() already cuts each list
     into batches that belong to one sky; just before a batch becomes a mesh it asks FLORA.dress(shape, batch) and gets that sky's shape back.
     So: same spots, same colliders, same trunks underfoot, same number of draws. Nothing is added to or taken from any list.
   - Every shape is made once, at load, and is no heavier than the one it stands in for. Trees carry a light copy in userData.far (post.js wears it
     from afar), grass and flowers one in userData.lite (world.js patchStep), just as the meadow ones do.
   - Only the game's own materials are used, so there is no new shader. No save keys, no ids, no colliders, no tick.
   With HELD.flora 0 or missing FLORA is null and this file does nothing. */
const FLORA = !(window.HELD && HELD.flora) ? null : (() => {
  const TAU = Math.PI * 2, UP = V3(0, 1, 0), W = C('#ffffff');
  const CONE = (r, h, n, m = 1, open = false) => new T.ConeGeometry(r, h, n, m, open), ico = (r, d) => new T.IcosahedronGeometry(r, d);
  const mixer = (...s) => { const k = s.map(C); return (t, c) => { t = clamp(t) * (k.length - 1); const i = Math.min(k.length - 2, Math.floor(t)); return c.copy(k[i]).lerp(k[i + 1], t - i); }; };
  // a tapering limb through a few points; `col(v, c, side)` paints it, side = how much that corner looks up (-1 to 1)
  function limb(pts, r0, r1, seg, sides, col) {
    const cv = new T.CatmullRomCurve3(pts), pos = [], ups = [], ring = [], side = V3(), up = V3(), t = V3(), q = V3();
    for (let i = 0; i <= seg; i++) { const u = i / seg, r = lerp(r0, r1, u), P = cv.getPoint(u); cv.getTangent(u, t); side.crossVectors(t, Math.abs(t.y) > .95 ? V3(1, 0, 0) : UP).normalize(); up.crossVectors(side, t).normalize(); const l = []; for (let k = 0; k < sides; k++) { const a = k / sides * TAU; q.copy(P).addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r); l.push([q.x, q.y, q.z, Math.sin(a) * Math.abs(up.y)]); } ring.push(l); }
    const tri = (a, b, c) => { for (const v of [a, b, c]) { pos.push(v[0], v[1], v[2]); ups.push(v[3]); } };
    for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const a = ring[i][k], b = ring[i][(k + 1) % sides], c = ring[i + 1][(k + 1) % sides], d = ring[i + 1][k]; tri(a, b, c); tri(a, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return paint(g, (v, c, i) => col(v, c, ups[i]));
  }
  // a leaf lying along +x: `n` steps, height along it from y(t), width from w(t)
  function leaf(len, wide, n, y, w = t => Math.sin(Math.min(1, t * .92 + .08) * Math.PI), fold = .25) {
    const pos = [], P = (t, s) => { const k = w(t) * wide; return [len * t, y(t) + Math.abs(s) * k * fold, s * k]; };
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const s of [-1, 1]) { const A = P(a, 0), B = P(b, 0), D = P(b, s), E = P(a, s), T1 = s > 0 ? [A, D, B] : [A, B, D], T2 = s > 0 ? [A, E, D] : [A, D, E]; for (const tr of i === n - 1 ? [T2] : [T1, T2]) tr.forEach(v => pos.push(...v)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return g;
  }
  const at = (g, x, y, z, rx, ry, rz, sx, sy, sz) => move(g, x, y, z, rx, ry, rz, sx, sy, sz);

  /* ---------- trunks: the very trunks of the meadow trees (same bend, same width), only the bark differs ---------- */
  const STEM = [[1, 3.6], [4, 4.6], [7, 2.7]];
  function stem(k, bark, cut = 1) {
    const [seed, h] = STEM[k], tr = CYL(.15, .42, h, 7, 6).translate(0, h / 2, 0), p = tr.attributes.position;
    const bx = y => Math.sin(y / h * 2.4 + seed) * .55 * (y / h), bz = y => Math.cos(y / h * 2 + seed * 2) * .4 * (y / h) - .4 * (y / h) * Math.cos(seed * 2);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = y < .4 ? 1.35 + (.4 - y) * .9 : 1; p.setX(i, p.getX(i) * f + bx(y)); p.setZ(i, p.getZ(i) * f + bz(y)); }
    return { h, bx, bz, seed, r: rng(seed * 13 + 5), top: V3(bx(h), h, bz(h)), on: y => V3(bx(y), y, bz(y)), geo: paint(tr, (v, c) => bark(v, c, h)) };
  }
  // a soft clump with a flat underside, painted before it is set in place. sq = how flat
  function clump(s, sq, det, seed, col, amt = .13) { const g = rough(ico(1, det), amt, 1.5, seed), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.3) p.setY(i, -.3 + (p.getY(i) + .3) * .4); const q = paint(g, (v, c) => col(clamp((v.y + .42) / 1.4), v, c)); return at(q, 0, 0, 0, 0, 0, 0, s, s * sq, s); }

  /* ---------- sky 5, the frost crown ---------- */
  const SNOW = C('#f7fbff'), SNOWS = C('#a9c1e6'), NEED = C('#1f4854'), NEEDL = C('#4d8a90');
  const barkIce = (v, c, h) => { c.set('#3b2c3a').lerp(C('#7d6670'), smooth(0, h * .8, v.y)); const s = smooth(.05, .3, v.x * .6 + v.z * .5 - .02 * v.y + noise(v.x * 5, v.y * 1.6, v.z * 5) * .16); return c.lerp(SNOWS, s * .55).lerp(SNOW, s * .35 * smooth(0, 1, v.y)).multiplyScalar(1 - .3 * smooth(h * .8, h, v.y)); };
  // a bough pressed down by its load: dark needles below, a thick rounded roll of snow on top
  function bough(len, wide, drop, det, seed) {
    const g = ico(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = (x + 1) / 2, w = (.62 + .5 * Math.sin(Math.min(1, u * 1.05) * Math.PI)) * (1 + .16 * Math.sin(u * 13 + seed) * Math.abs(z)); p.setXYZ(i, u * len, (y > 0 ? y * .3 : y * (.2 + .1 * Math.sin(x * 9 + z * 7 + seed))) * (1.1 - u * .45) - drop * u * u, z * w * wide); }
    rough(g, .05, 2.2, seed); const n = V3(); return paint(g, (v, c) => { const u = clamp(v.x / len), y = v.y + drop * u * u; n.set(0, 0, 0); return c.copy(NEED).lerp(NEEDL, smooth(-.24, -.02, y) * .8).lerp(SNOWS, smooth(-.07, .03, y)).lerp(SNOW, smooth(.02, .16, y + noise(v.x * 4, 3, v.z * 4) * .03)); });
  }
  function bowed(k, det) { // t0: every bough pressed down by snow, three close tiers and a hood, nothing lower than the meadow crown it replaces
    const s = stem(k, barkIce), P = [s.geo], r = s.r, far = det < 2, a0 = r() * TAU, x = s.top.x, z = s.top.z, h = s.h;
    const ring = (n, y, len, wide, drop, up, off, d) => { for (let i = 0; i < n; i++) { const a = a0 + off + i / n * TAU + (r() - .5) * .25; P.push(at(bough(len * (.9 + r() * .22), wide, drop * (.85 + r() * .3), d, i * 3 + off * 9), x - Math.cos(a) * .12, y, z + Math.sin(a) * .12, 0, a, up)); } };
    ring(far ? 4 : 6, h + .3, 2.2, far ? 1.05 : .78, 1.15, .3, 0, 1); ring(4, h + .85, 1.75, far ? 1 : .8, .95, .34, .5, far ? 0 : 1); ring(3, h + 1.4, 1.2, far ? .8 : .66, .7, .34, 1.1, far ? 0 : 1);
    P.push(at(clump(far ? .82 : .78, .78, far ? 0 : 2, 9, (t, v, c) => c.copy(NEEDL).lerp(SNOWS, smooth(.0, .16, t)).lerp(SNOW, smooth(.16, .5, t))), x, h + 1.72, z)); return merge(P);
  }
  const BRANCH = { ice: { n: 7, rise: .95, tip: -.55 }, char: { n: 6, rise: 1.2, tip: .5 } };
  // far copies: three plain limbs in place of the fan of them, so a crown never floats over its trunk
  const props = (P, s, d, y, w, col) => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; P.push(limb([s.on(s.h * .78), V3(s.top.x + Math.cos(a) * d * .55, lerp(s.h, y, .45), s.top.z + Math.sin(a) * d * .55), V3(s.top.x + Math.cos(a) * d, y, s.top.z + Math.sin(a) * d)], w, w * .6, 2, 3, col)); } };
  // t1: a bare tree. Limbs fork off all the way up; on ice they hang at the ends and carry snow and icicles, burnt ones claw upward
  function bare(k, kind, col, far, extra) {
    const s = stem(k, kind === 'ice' ? barkIce : barkChar), P = [s.geo], r = s.r, B = BRANCH[kind], sd = far ? 3 : 6, tips = [], n = far ? 5 : B.n;
    P.push(limb([s.on(s.h * .96), s.top.clone().add(V3(.12, .7, .05)), s.top.clone().add(V3(.02, 1.5, .16))], .16, .03, far ? 2 : 4, sd, col)); tips.push([s.top.clone().add(V3(.02, 1.5, .16)), 0, 1]);
    for (let i = 0; i < n; i++) { const u = .46 + .54 * i / (n - 1), a = i * 2.4 + r() * .5, L = (2.15 - u * .7) * (.9 + r() * .25), A = s.on(s.h * u), d = V3(Math.cos(a), 0, Math.sin(a)), M = A.clone().addScaledVector(d, L * .5).add(V3(0, B.rise * .75, 0)), E = A.clone().addScaledVector(d, L).add(V3(0, B.rise + B.tip * .8, 0));
      P.push(limb([A, M, E], .12, .03, far ? 2 : 4, sd, col)); tips.push([E, a, 1]);
      if (!far) for (let j = 0; j < 3; j++) { const t = .38 + j * .22, b = a + (j % 2 ? .85 : -.85), Q = V3().lerpVectors(A, M, clamp(t * 2)).lerp(E, clamp(t * 2 - 1)); Q.y = lerp(Q.y, M.y, .25); const F = Q.clone().add(V3(Math.cos(b) * .75, B.rise * .45 + B.tip * .55, Math.sin(b) * .75)), H = Q.clone().lerp(F, .5).add(V3(0, .16, 0)); P.push(limb([Q, H, F], .05, .014, 3, 4, col)); tips.push([F, b]); } }
    extra && extra(P, s, tips, r); return merge(P);
  }
  const iceLimb = (v, c, up) => c.set('#5a4a5c').lerp(C('#8f8296'), .4 + .4 * noise(v.x * 4, v.y * 4, v.z * 4)).lerp(SNOWS, smooth(-.1, .35, up)).lerp(SNOW, smooth(.3, .8, up));
  const icicle = (h, w) => paint(CONE(w, h, 4).translate(0, h / 2, 0).rotateX(Math.PI), (v, c) => c.set('#ffffff').lerp(C('#8fc4ea'), clamp(-v.y / h)));
  const pad = (E, a, w) => at(paint(new T.OctahedronGeometry(1, 1), (v, c) => c.copy(SNOWS).lerp(SNOW, smooth(-.4, .4, v.y))), E.x - Math.cos(a) * w * 1.1, E.y + .07, E.z - Math.sin(a) * w * 1.1, 0, -a, -.12, w * 1.55, w * .42, w * .52);
  const iced = far => (P, s, tips, r) => { tips.forEach(([E, a, big], i) => { if (far && !big) return; if (big || i % 2) P.push(pad(E, a, far ? .34 : big ? .27 : .17)); if (far) return; P.push(at(icicle(.24 + r() * .34, .034), E.x, E.y - .02, E.z)); }); P.push(at(clump(.42, .6, 1, 3, (t, v, c) => c.copy(SNOWS).lerp(SNOW, smooth(.05, .5, t))), s.top.x, s.h + .02, s.top.z)); };
  function willow(k, det) { // t2: a frozen willow. Limbs fountain up and over, each with a roll of snow along its back and long ice-pale strands hanging from the end
    const s = stem(k, barkIce), P = [s.geo], r = s.r, far = det < 2, n = far ? 6 : 11, frost = mixer('#dff0ff', '#b4d4ee', '#5f93c4'), x = s.top.x, z = s.top.z, h = s.h, snowy = (v, c, up) => c.copy(NEED).lerp(SNOWS, smooth(-.35, .1, up)).lerp(SNOW, smooth(.1, .6, up));
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * .3, u = i / (n - 1), R = 1.75 - u * 1.0, H = .75 + u * .75, ca = Math.cos(a), sa = Math.sin(a), E = V3(x + ca * R, h + H - .32, z + sa * R);
      P.push(limb([V3(x + ca * .05, h - .15, z + sa * .05), V3(x + ca * R * .5, h + H + .12, z + sa * R * .5), E], far ? .3 : .2, far ? .3 : .17, far ? 2 : 4, far ? 4 : 6, snowy));
      for (let j = 0; j < (far ? 1 : 4); j++) { const b = a + (j - 1.5) * .3 * (far ? 0 : 1) / Math.max(R, .7), q = R * (far ? 1 : 1.04 - (j % 2) * .22), L = (far ? 1.2 : .8 + r() * .75) + H * .35, A = V3(x + Math.cos(b) * q, E.y + .1, z + Math.sin(b) * q); P.push(limb([A, V3(A.x + ca * .14, A.y - L * .45, A.z + sa * .14), V3(A.x + ca * .06, A.y - L, A.z + sa * .06)], far ? .26 : .12, .015, far ? 1 : 3, far ? 3 : 4, (v, c) => frost(clamp((A.y - v.y) / L), c))); } }
    P.push(at(clump(far ? 1 : .82, .7, far ? 1 : 2, 12, (t, v, c) => c.copy(SNOWS).lerp(SNOW, smooth(.1, .5, t))), x, h + 1.32, z)); return merge(P);
  }
  // skirts of boughs on a straight stem: the meadow fir's build with its own numbers for each sky
  function fir({ N = 13, tiers = 5, R0 = 1.42, dR = .25, H = 1.4, step = .78, droop = .3, sc = .16, m = 2, stemC = ['#3a2630', '#6a4850'], paintT, y0: Y = 1.05, tilt = 0, extra, needles = 0 }) {
    const P = [paint(CYL(.09, .26, 1.6, 6).translate(0, .8, 0), grad(stemC[0], stemC[1], 0, 1.6))];
    for (let i = 0; i < tiers; i++) { const Rr = R0 - i * dR, h = H - i * .1, y0 = Y + i * step, g = CONE(Rr, h, N, m).translate(0, h / 2, 0), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), rr = Math.hypot(x, z); if (rr < .01) continue; const a = Math.atan2(z, x), q = Math.cos(a * N / 2 + i * 1.3), e = rr / Rr, f = 1 + q * sc * e; p.setXYZ(k, x * f, y - (q * .5 + .5) * droop * e * e - .1 * e, z * f); }
      rough(g, .05, 1.6, i); P.push(at(paint(g, (v, c) => paintT(Math.hypot(v.x, v.z) / Rr, clamp((v.y + .4) / (h + .4)), v, c, i)), Math.sin(i * 2) * tilt, y0, Math.cos(i * 3) * tilt)); }
    extra && extra(P); return needles ? leafy(P, 1, tiers, needles, .38, .075) : merge(P);
  }
  const snowFir = () => fir({ tiers: 5, H: 1.32, R0: 1.5, droop: .5, sc: .2, m: 2, paintT: (rr, up, v, c, i) => c.copy(NEED).lerp(NEEDL, smooth(.75, 1.1, rr)).lerp(SNOWS, smooth(.98, .84, rr + noise(v.x * 3, i, v.z * 3) * .16)).lerp(SNOW, smooth(.9, .55, rr)) });
  // small plants
  function snowdrop() { // instead of the lantern pod: a bowed stem with one great frozen bell, lit from inside at night
    const P = [], cv = [V3(0, 0, 0), V3(.03, .7, 0), V3(.2, 1.2, 0), V3(.52, 1.3, 0), V3(.7, 1.12, 0)]; P.push(limb(cv, .05, .022, 9, 6, (v, c) => c.set('#3f7f86').lerp(C('#cfe9ee'), clamp(v.y / 1.2))));
    for (let i = 0; i < 6; i++) { const o = i % 2, g = leaf(o ? .46 : .54, o ? .13 : .16, 4, t => .3 * Math.sin(t * 2.3), t => Math.sin(Math.min(1, t * .8 + .2) * Math.PI) + .1); P.push(at(paint(g, (v, c) => c.set('#ffffff').lerp(C('#a9d3f2'), 1 - clamp(v.x / .5)), v => .1 + .16 * clamp(1 - v.x / .5)), .7, 1.1, 0, 0, i / 6 * TAU, -1.12)); }
    P.push(at(paint(ico(.09, 1), C('#ffe6a8'), .95), .7, .86, 0, 0, 0, 0, 1, 1.7, 1));
    for (let i = 0; i < 4; i++) P.push(at(paint(leaf(.62, .06, 4, t => .52 * Math.sin(t * 1.5) , undefined, .5), (v, c) => c.set('#3f7f86').lerp(C('#eaf7fb'), clamp(v.x / .55))), 0, 0, 0, 0, i * 1.57 + .6, .25)); return merge(P);
  }
  function rosette({ n, len, wide, rise, bend, cols, edge = 0, core, coreC, glow = 0, inner = .72, seg = 5, w }) { // instead of the curled fan: a star of leaves in two rings
    const P = [], m = mixer(...cols); for (let i = 0; i < n; i++) { const o = i % 2, L = len * (o ? inner : 1); P.push(at(paint(leaf(L, wide * (o ? .85 : 1), seg, t => rise * (o ? 1.5 : 1) * Math.sin(t * bend), w, .35), (v, c) => { m(clamp(v.x / L), c); return edge ? c.lerp(W, edge * smooth(.25, .95, Math.abs(v.z) / wide)) : c; }, v => glow * smooth(.7, 1, v.x / L)), 0, .04, 0, 0, i / n * TAU + (o ? .1 : 0), 0)); }
    if (core) P.push(at(paint(ico(core, 1), C(coreC), .6), 0, .16, 0)); return merge(P);
  }
  function cushion({ dome, domeT, hood = 0, sq = .62, spr, sprW = .05, sprL = .3, sprN = 6 }) { // instead of the blue mushrooms: three low cushions with a skirt of small leaves
    const P = [], m = mixer(...dome), h = mixer(...(domeT || dome)); [[0, 0, 1], [.44, .18, .62], [-.3, .36, .5]].forEach(([x, z, s], j) => {
      P.push(at(paint(rough(ico(.38, j ? 1 : 2), .16, 3.2, j * 7 + 2), (v, c) => { const t = clamp((v.y + .2) / .56); return hood ? m(t * 1.4, c).lerp(h(t, _c), smooth(.3, .46, t + noise(v.x * 6, j, v.z * 6) * .12)) : m(t + noise(v.x * 9, j, v.z * 9) * .12, c); }), x, .1 * s, z, 0, 0, 0, s, s * sq, s));
      const sm = mixer(...spr); for (let i = 0; i < Math.round(sprN * s); i++) { const a = i / Math.round(sprN * s) * TAU + j; P.push(at(paint(leaf(sprL * (.8 + .4 * ((i * .37) % 1)), sprW, 2, t => t * .7 * sprL), (v, c) => sm(v.x / sprL, c)), x + Math.cos(a) * .27 * s, .03, z - Math.sin(a) * .27 * s, 0, a, 0)); } });
    return merge(P);
  }
  function firepods() { // sky 7 instead of the mushrooms: black cones on short stalks, split open at the top on a warm heart
    const P = []; [[0, 0, 1], [.4, .16, .66], [-.3, .3, .8], [-.12, -.34, .5]].forEach(([x, z, s], j) => { const g = new T.CylinderGeometry(.09, .2, .5, 8, 4, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / .5 + .5, a = Math.atan2(p.getZ(i), p.getX(i)), w = (.5 + 1.15 * Math.sin(Math.min(1, t * .8 + .12) * Math.PI)) * .19 / (Math.hypot(p.getX(i), p.getZ(i)) || 1), k = 1 + .12 * Math.cos(a * 4) * t; p.setXYZ(i, p.getX(i) * w * k, p.getY(i) + (t > .9 ? .1 * Math.cos(a * 4) : 0), p.getZ(i) * w * k); }
      P.push(at(paint(g, (v, c) => c.set('#1f171c').lerp(C('#75635f'), smooth(-.2, .3, v.y + .12 * noise(v.x * 12, v.y * 12, v.z * 12))).lerp(C('#e0703a'), smooth(.24, .34, v.y) * .8)), x, .3 * s, z, z * .5, j, -x * .5, s)); P.push(at(paint(ico(.12, 0), C('#ffb560'), .8), x * 1.02, .46 * s, z * 1.02, 0, 0, 0, s)); }); for (let i = 0; i < 6; i++) P.push(at(paint(leaf(.4, .06, 2, t => .2 * t), (v, c) => c.set('#2a1c22').lerp(C('#a8503c'), clamp(v.x / .4))), 0, .02, 0, 0, i * 1.05, 0)); return merge(P); }
  const _c = C('#fff');
  // a small flower: petals round a heart on a stem. lite = the plain copy for further off
  function bloom({ n, len, wide, h, tilt, heart, heartC, stemC = '#3c8a68', w, leaves = 0, cup = .5, seg = 2, dark = .75 }) {
    const make = lite => { const P = [paint(CYL(.012, .022, h, 3, 1, true).translate(0, h / 2, 0), C(stemC))]; if (P[0].attributes.position.count > 60) P[0] = paint(new T.CylinderGeometry(.012, .022, h, 3, 1, true).translate(0, h / 2, 0), C(stemC));
      for (let i = 0; i < n; i++) P.push(at(paint(leaf(len, wide * (lite ? 1.15 : 1), lite ? 1.0001 | 0 || 1 : seg, t => cup * len * t * t, lite ? () => .5 : w, .3), (v, c) => c.setScalar(lerp(dark, 1.08, clamp(v.x / len)))), 0, h, 0, 0, i / n * TAU, tilt));
      P.push(at(paint(new T.OctahedronGeometry(heart, 0), C(heartC), .5), 0, h + heart * .4, 0, 0, 0, 0, 1, .8, 1)); if (!lite) for (let i = 0; i < leaves; i++) P.push(at(paint(leaf(.2, .035, 2, t => .1 * t), C(stemC)), 0, .02, 0, 0, i / leaves * TAU + .4, .3)); return merge(P); };
    const g = make(0); g.userData.lite = make(1); g.userData.liteAt = 14; return g;
  }
  // grass: blades of three triangles (root, middle, tip) like the meadow tuft, with other proportions and tones
  function tuft({ n = 6, seed = 3, h0, h1, lean, w = .05, arch = .35, tone = [.72, 1.1, 1.55], blue = .92, spread = .12 }) {
    const pos = [], col = [], lp = [], lc = [], r = rng(seed); for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), d = .04 + r() * spread, h = lerp(h0, h1, r()), ww = w * (.85 + r() * .4), x = Math.cos(a) * d, z = Math.sin(a) * d, L = h * lean * (.8 + r() * .5), tx = x + Math.cos(a) * L, tz = z + Math.sin(a) * L, px = -Math.sin(a) * ww, pz = Math.cos(a) * ww, mx = lerp(x, tx, arch), mz = lerp(z, tz, arch), mh = h * .6;
      pos.push(x - px, -.05, z - pz, x + px, -.05, z + pz, mx + px, mh, mz + pz, x - px, -.05, z - pz, mx + px, mh, mz + pz, mx - px, mh, mz - pz, mx - px, mh, mz - pz, mx + px, mh, mz + pz, tx, h, tz); const [A, B, D] = tone; [A, A, B, A, B, B, B, B, D].forEach(q => col.push(q, q, q * lerp(blue, 1, q > 1.2 ? .5 : 0)));
      lp.push(x - px * 1.5, -.05, z - pz * 1.5, x + px * 1.5, -.05, z + pz * 1.5, tx, h, tz); [A, A, D].forEach(q => lc.push(q, q, q * blue)); }
    const mk = (p, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g; };
    const g = mk(pos, col); g.userData.lite = mk(lp, lc); g.userData.liteAt = 16; return g;
  }

  /* ---------- sky 4, the crystal heights: the same round trees gone over to hanging blossom, silver spruces ---------- */
  /* Crowns that hold their own beside canopy.js's trees (night of Dec 31): the puffs carry its `glow`, so its material paints leaf clumps on them, nibbles their edge and lets light
     through the underside; and small leaves (two triangles each) lie over them like shingles, open near him and folded into their root further off, as his other trees do. Same material, no extra draw. */
  function leafy(P, from, n, count, len, wid, balls) {
    const g = merge(P); if (typeof CANOPY === 'undefined' || !CANOPY || g.index) return g; const size = p => p.index ? p.index.count : p.attributes.position.count, A = g.attributes, N = A.normal.count, glow = A.glow ? A.glow.array : new Float32Array(N), tris = []; let o = 0, area = 0;
    const X = A.position.array, Y = A.normal.array, K = A.color.array, a = V3(), b = V3(), m = V3(), d = V3(), w = V3(), f = V3(), q2 = rng(77 + N);
    P.forEach((p, i) => { const e = o + size(p); if (i >= from && i < from + n) for (let j = o; j < e; j += 3) { for (let k = j; k < j + 3; k++) glow[k] = .02 + .6 * smooth(.25, -.55, Y[k * 3 + 1]); a.set(X[j * 3 + 3] - X[j * 3], X[j * 3 + 4] - X[j * 3 + 1], X[j * 3 + 5] - X[j * 3 + 2]); b.set(X[j * 3 + 6] - X[j * 3], X[j * 3 + 7] - X[j * 3 + 1], X[j * 3 + 8] - X[j * 3 + 2]); area += a.cross(b).length(); tris.push([j, area]); } o = e; });
    const pos = [], nor = [], col = [], glo = [], off = [], kept = [], gap = Math.sqrt(area / 2 / Math.max(1, count)) * .72;
    for (let t = 0; count && t < count * 9 && kept.length < count; t++) { const at_ = q2() * area; let lo = 0, hi = tris.length - 1; while (lo < hi) { const c = (lo + hi) >> 1; if (tris[c][1] < at_) lo = c + 1; else hi = c; } const j = tris[lo][0] * 3; let u = q2(), v = q2(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const mix = (B, i) => B[j + i] * (1 - u - v) + B[j + 3 + i] * u + B[j + 6 + i] * v, x = mix(X, 0), y = mix(X, 1), z = mix(X, 2);
      if (balls && balls.filter(q => Math.hypot(x - q[0], (y - q[1]) / q[4], z - q[2]) < q[3] * .84).length) continue; if (kept.some(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < gap * gap)) continue; kept.push([x, y, z]);
      m.set(mix(Y, 0), mix(Y, 1), mix(Y, 2)).normalize(); const under = smooth(.05, -.5, m.y), r = Math.hypot(x, z) || 1; d.set(x / r * (.45 + under), -1 + under * .8, z / r * (.45 + under)); if (m.y > .75) d.set(q2() - .5, -.3, q2() - .5); d.addScaledVector(m, -d.dot(m)).normalize(); w.crossVectors(m, d).normalize();
      const an = (q2() - .5) * 1.3, L = len * (.75 + q2() * .5), B = wid * (.8 + q2() * .4), ca = Math.cos(an), sa = Math.sin(an), tone = .95 + q2() * .2; f.copy(d).multiplyScalar(ca).addScaledVector(w, sa).addScaledVector(m, .34 + q2() * .25 + under * .3).normalize(); b.crossVectors(f, m).normalize();
      const V = [[0, 0, .86], [.45, 1, 1], [1, 0, 1.14], [.45, -1, 1.02]]; for (const i of [0, 1, 2, 0, 2, 3]) { const [s_, e_, k_] = V[i], ox = f.x * L * s_ + b.x * B * e_, oy = f.y * L * s_ + b.y * B * e_, oz = f.z * L * s_ + b.z * B * e_; pos.push(x + ox, y + oy, z + oz); off.push(ox, oy, oz); nor.push(m.x, m.y + .1, m.z); for (let c = 0; c < 3; c++) col.push(Math.min(1, mix(K, c) * tone * k_)); glo.push(2.05 + under * .5); } }
    const all = (v, l, s_) => { const r = new Float32Array(N * s_ + l.length); if (v) r.set(v); r.set(l, N * s_); return new T.BufferAttribute(r, s_); }, G = new T.BufferGeometry(); G.setAttribute('position', all(X, pos, 3)); G.setAttribute('normal', all(Y, nor, 3)); G.setAttribute('color', all(K, col, 3)); G.setAttribute('glow', all(glow, glo, 1)); G.setAttribute('leafOff', all(null, off, 3)); return G; }
  function blossom(k, cols, far) {
    const [seed, h] = STEM[k], s = stem(k, (v, c, h) => c.set('#4b3a55').lerp(C('#a893b4'), smooth(0, h * .8, v.y))), r = s.r, P = [s.geo], m = mixer(...cols), n1 = far ? 3 : 5, Wd = 1.5 + k % 2 * .25, det = far ? 1 : 2, a0 = r() * TAU, cy = h + .55, paintP = (t, v, c) => m(t * .9 + noise(v.x * 2 + seed, v.y * 2, v.z * 2) * .12, c), C0 = [];
    C0.push([0, .45, 0, 1.35]); for (let i = 0; i < n1; i++) { const a = a0 + i / n1 * TAU, d = Wd * (.62 + r() * .14); C0.push([Math.cos(a) * d, (r() - .5) * .4, Math.sin(a) * d, .92 + r() * .25]); } if (!far) C0.push([.15, 1.25, -.1, .8]);
    C0.forEach((q, i) => P.push(at(clump(q[3], .72, det, seed + i * 3, paintP), s.top.x + q[0], cy + q[1], s.top.z + q[2], 0, r() * 6, 0)));
    // hanging racemes: tapering strings of blossom, pale at the top and deep at the tip
    const n = far ? 6 : [10, 14, 7][k]; for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .35, d = Wd * (.62 + (i % 3) * .2), L = .8 + r() * .9, g = new T.CylinderGeometry(1, 1, 1, far ? 3 : 5, far ? 1 : 7, true), p = g.attributes.position, N = far ? 1 : 7; for (let j = 0; j < p.count; j++) { const u = .5 - p.getY(j), q = Math.round(u * N), w = far ? lerp(.26, .02, u) : u > .99 ? .008 : (.2 * Math.pow(1 - u, .75) + .03) * (q % 2 ? 1.18 : .74), tw = q * .63, X = p.getX(j), Z = p.getZ(j); p.setXYZ(j, (X * Math.cos(tw) - Z * Math.sin(tw)) * w + .1 * u * u * Math.cos(a), -u * L, (X * Math.sin(tw) + Z * Math.cos(tw)) * w + .1 * u * u * Math.sin(a)); }
      P.push(at(paint(g, (v, c) => { const u = clamp(-v.y / L), q = Math.round(u * N); return m(.95 - .8 * Math.pow(u, .7) - (q % 2 ? 0 : .16), c); }), s.top.x + Math.cos(a) * d, cy - .1 + (i % 3) * -.06, s.top.z + Math.sin(a) * d)); }
    return leafy(P, 1, C0.length, far ? 0 : 300, .46, .17, C0.map(q => [s.top.x + q[0], cy + q[1], s.top.z + q[2], q[3], .72]));
  }
  function glassbell() { // sky 4 instead of the lantern pod: a slim arched stem with one closed bell, warm inside
    const P = [limb([V3(0, 0, 0), V3(.02, .75, 0), V3(.16, 1.28, 0), V3(.46, 1.42, 0), V3(.66, 1.2, 0)], .04, .016, 9, 5, (v, c) => c.set('#4a5f94').lerp(C('#c5b8ea'), clamp(v.y / 1.3)))], g = new T.CylinderGeometry(.04, .2, .42, 10, 5, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i) / .42, a = Math.atan2(p.getZ(i), p.getX(i)), w = (.05 + .15 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62) + (t > .9 ? .035 : 0)) / (Math.hypot(p.getX(i), p.getZ(i)) || 1); p.setXYZ(i, p.getX(i) * w, p.getY(i) + (t > .9 ? .05 * Math.cos(a * 5) : 0), p.getZ(i) * w); }
    P.push(at(paint(g, (v, c) => c.set('#8f7fd0').lerp(C('#fbeeff'), smooth(.16, -.2, v.y)), v => .3 + .4 * smooth(.1, -.2, v.y)), .66, 1.0, 0)); P.push(at(paint(ico(.085, 1), C('#ffd890'), 1.05), .66, .86, 0, 0, 0, 0, 1, 1.4, 1)); for (let i = 0; i < 5; i++) P.push(at(paint(leaf(.55, .065, 4, t => .45 * Math.sin(t * 1.7), undefined, .5), (v, c) => c.set('#3d5a86').lerp(C('#c9c4f2'), clamp(v.x / .5))), 0, 0, 0, 0, i * 1.257, .15)); return merge(P); }
  function glasscaps() { // sky 4 instead of the mushrooms: tall thin stems under pointed, ribbed glass hoods
    const P = []; [[0, 0, 1, .06], [.3, .14, .72, -.1], [-.24, .26, .56, .12], [.05, -.3, .44, 0]].forEach(([x, z, s, l], j) => { const h = .85 * s; P.push(at(paint(new T.CylinderGeometry(.03 * s + .008, .06 * s + .012, h, 5, 1, true).translate(0, h / 2, 0), grad('#b9aede', '#f3eaff', 0, h)), x, 0, z, l, 0, l)); const g = new T.ConeGeometry(.26 * s + .03, .46 * s, 12, 3, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / (.46 * s), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .22 * Math.sin((y + .5) * Math.PI) + (y < -.4 ? .08 * Math.cos(a * 6) : 0); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
      P.push(at(paint(g, (v, c) => c.set('#5a6fc4').lerp(C('#d9ccff'), clamp(v.y / (.46 * s) + .45)), v => .12 + .4 * clamp(.4 - v.y / (.46 * s))), x + l * h * -.6, h + .1 * s, z + l * h * .9, l, 0, l)); }); return merge(P); }
  const silverSpruce = () => fir({ N: 11, needles: 300, tiers: 5, R0: 1.12, dR: .19, H: 1.55, step: .8, droop: .12, sc: .26, paintT: (rr, up, v, c, i) => c.set('#2b3f63').lerp(C('#6d8fb8'), smooth(.15, .8, rr * .55 + up * .6)).lerp(C('#e8e4ff'), smooth(.72, 1.1, rr) * .8) });

  /* ---------- sky 6, the ruins ---------- */
  const barkPine = (v, c, h) => c.set('#5a4034').lerp(C('#b98a66'), smooth(0, h * .8, v.y)).multiplyScalar(.9 + .16 * noise(v.x * 7, v.y * 2.4, v.z * 7));
  function parasol(k, far, tiers) { // flat-topped pines: bare limbs reach up and hold wide level plates of needles
    const s = stem(k, barkPine), P = [s.geo], r = s.r, det = far ? 1 : 2, m = mixer('#17402f', '#2f6e45', '#7fae58', '#c3d47c'), a0 = r() * TAU, pad = (x, y, z, w, i) => P.push(at(clump(w, .33, det, i * 3 + 1, (t, v, c) => m(t * .82 + .05 * noise(v.x * 5, i, v.z * 5), c), .16), x, y, z, 0, r() * 6, 0));
    const top = s.h + 1.05; pad(s.top.x, top + .2, s.top.z, 1.5, 1); const n = far ? 3 : 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, d = 1.5 + r() * .25, x = s.top.x + Math.cos(a) * d, z = s.top.z + Math.sin(a) * d, y = top - .12 + r() * .2; pad(x, y, z, 1.02 + r() * .2, i + 2); if (!far) P.push(limb([s.on(s.h * .82), V3(lerp(s.top.x, x, .4), s.h + .1, lerp(s.top.z, z, .4)), V3(x, y - .1, z)], .1, .04, 3, 5, (v, c) => c.set('#8a6450'))); }
    if (far) props(P, s, 1.3, top - .05, .15, (v, c) => c.set('#8a6450')); if (tiers > 1) for (const [u, a, d] of [[.66, a0 + 1, 1.35], [.5, a0 + 3.6, 1.2]]) { const q = s.on(s.h * u), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; P.push(at(clump(.8, .33, far ? 0 : 2, u * 40 | 0, (t, v, c) => m(t * .82, c), .16), x, q.y + .55, z)); P.push(limb([q, V3(lerp(q.x, x, .5), q.y + .3, lerp(q.z, z, .5)), V3(x, q.y + .5, z)], .1, .05, 3, 5, (v, c) => c.set('#8a6450'))); }
    return merge(P);
  }
  function olive(k, far) { // a small old olive: many loose silver tufts on twisted limbs, sky showing between them
    const s = stem(k, (v, c, h) => c.set('#5d5348').lerp(C('#a59a86'), smooth(0, h, v.y + noise(v.x * 8, v.y * 1.5, v.z * 8) * .5))), P = [s.geo], r = s.r, m = mixer('#3f6648', '#769c6c', '#adc88e', '#dce8bc'), n = far ? 5 : 19;
    if (far) props(P, s, .95, s.h + .45, .14, (v, c) => c.set('#857a68'));
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * .4, u = i / (n - 1), d = (1.6 - u * 1.15) * (.82 + r() * .3), x = s.top.x + Math.cos(a) * d, z = s.top.z + Math.sin(a) * d, y = s.h - .05 + u * 1.5 + (r() - .5) * .35, w = far ? .85 : .5 + r() * .16; P.push(at(clump(w, .82, 1, i * 5, (t, v, c) => m(t * .95 + noise(v.x * 6, i, v.z * 6) * .3, c), .3), x, y, z, (r() - .5) * .5, r() * 6, (r() - .5) * .5)); if (!far && i % 3 === 0) P.push(limb([s.on(s.h * (.6 + u * .3)), V3(lerp(s.top.x, x, .6), y - .5, lerp(s.top.z, z, .6)), V3(x, y - .1, z)], .1, .03, 3, 5, (v, c) => c.set('#857a68'))); }
    return merge(P);
  }
  function cypress() { const g = rough(ico(1, 3), .2, 2.2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1) / 2, w = (.8 * Math.pow(Math.max(0, Math.sin(Math.min(1, t * 1.25 + .08) * Math.PI * .92)), .8) + .05) * (1 - .25 * t), a = Math.atan2(p.getZ(i), p.getX(i)), tw = 1 + .1 * Math.sin(a * 5 + t * 7); p.setXYZ(i, p.getX(i) * w * tw + .1 * t * t, .55 + t * 4.8, p.getZ(i) * w * tw); }
    return merge([paint(g, (v, c) => { const q = Math.hypot(v.x, v.z), n = noise(v.x * 3, v.y * 1.5, v.z * 3); return c.set('#1c4438').lerp(C('#4a8856'), smooth(.15, .65, q + n * .2 + v.y * .03)).lerp(C('#9ccf7a'), smooth(.55, 1, n + v.y * .06) * .5); }), paint(CYL(.12, .24, .8, 6).translate(0, .4, 0), grad('#4a2f3f', '#7a5248', 0, .8))]); }
  function lampvine() { // instead of the lantern pod: a leaning stem with a chain of small cream lamps
    const P = [], pts = [V3(0, 0, 0), V3(.02, .62, 0), V3(.16, 1.1, 0), V3(.45, 1.3, 0), V3(.78, 1.2, 0)], cv = new T.CatmullRomCurve3(pts); P.push(limb(pts, .045, .016, 9, 5, (v, c) => c.set('#4b6b3a').lerp(C('#a9bf6a'), clamp(v.y / 1.2))));
    for (let i = 0; i < 4; i++) { const q = cv.getPoint(.62 + i * .125), s = 1 - i * .14; P.push(at(paint(new T.CylinderGeometry(.035, .105, .2, 7, 2, true), (v, c) => c.set('#ffd98a').lerp(C('#fff6dc'), clamp(-v.y * 5 + .5)), v => .75), q.x, q.y - .15, q.z, 0, i, 0, s)); }
    for (let i = 0; i < 6; i++) P.push(at(paint(leaf(.4 - i * .02, .1, 3, t => .16 * Math.sin(t * 2.4)), (v, c) => c.set('#4b6b3a').lerp(C('#b8cc7c'), clamp(v.x / .4))), .01 * i, .05 + i * .11, 0, 0, i * 2.4, .35)); return merge(P);
  }

  /* ---------- sky 7, the ember drift ---------- */
  const barkChar = (v, c, h) => { c.set('#1d171c').lerp(C('#4a3c42'), smooth(0, h, v.y)); const s = smooth(.02, .3, v.x * .6 - v.z * .3 + noise(v.x * 6, v.y * 2, v.z * 6) * .16); return c.lerp(C('#8a7c7c'), s * .6); };
  const charLimb = (v, c, up) => c.set('#1d171c').lerp(C('#8a7c7c'), smooth(.2, .9, up) * .7);
  function dragon(k, far) { // forks that fan up into one wide shield of stiff blades, dark below, glowing colour only at the rim
    const s = stem(k, barkChar), P = [s.geo], r = s.r, m = mixer('#2a1620', '#6d2430', '#c04a34', '#f0a05a'), top = s.h + 1.15, n = far ? 0 : 7, dome = (R, sq, y, det, seed) => { const g = rough(ico(1, det), .1, 1.8, seed), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.12) p.setY(i, -.12 + (p.getY(i) + .12) * .12); return at(paint(g, (v, c) => m(.1 + .55 * smooth(-.1, .9, v.y) + .3 * smooth(.75, 1.05, Math.hypot(v.x, v.z)) + noise(v.x * 5, v.y * 5, v.z * 5) * .12, c)), s.top.x, y, s.top.z, 0, 0, 0, R, R * sq, R); };
    P.push(dome(2.25, .42, top, far ? 1 : 3, 2)); if (!far) P.push(dome(1.3, .5, top + .55, 2, 8));
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .3, d = 1.25, E = V3(s.top.x + Math.cos(a) * d, top - .08, s.top.z + Math.sin(a) * d); P.push(limb([s.on(s.h * .74), V3(lerp(s.top.x, E.x, .5), s.h + .28, lerp(s.top.z, E.z, .5)), E], .13, .06, 3, 5, charLimb)); }
    if (far) props(P, s, 1.3, top, .19, charLimb); const q = far ? 22 : 96; for (let i = 0; i < q; i++) { const ring = far ? i % 3 : i % 4, a = i * 2.39996, e = [0, .35, .7, 1.1][ring], R = 2.12 * Math.cos(e), y = top + .9 * Math.sin(e) * 1.05, L = far ? .7 : .5 + r() * .22, g = CONE(far ? .26 : .13, L, 3, 1, true).translate(0, L / 2, 0); P.push(at(paint(g, (v, c) => m(.35 + .75 * clamp(v.y / L), c)), s.top.x + Math.cos(a) * R, y, s.top.z + Math.sin(a) * R, 0, -a, -(1.25 - e * .85))); }
    return merge(P);
  }
  const lastLeaves = far => (P, s, tips) => tips.forEach(([E, a], i) => { if (i % 2 && !far) return; for (let j = 0; j < (far ? 1 : 3); j++) P.push(at(paint(new T.OctahedronGeometry(1, 0), (v, c) => c.set('#c6452e').lerp(C('#ffb35c'), clamp(v.y * .5 + .5))), E.x + Math.cos(j * 2.1 + a) * .12, E.y + .1 + j * .07, E.z + Math.sin(j * 2.1 + a) * .12, .3, a + j, .3, far ? .2 : .07, far ? .3 : .17, far ? .2 : .07)); });
  function flame(k, far) { // a low tree whose foliage stands up in tongues
    const s = stem(k, barkChar), P = [s.geo], r = s.r, m = mixer('#4a1a2a', '#a8323a', '#e8733c', '#ffcf7a'), n = far ? 11 : 13; for (let i = 0; i < n; i++) { const a = i * 2.4, u = i / (n - 1), d = 1.45 * (1 - u) + .05, H = 1.05 + u * .95 + r() * .25, w = .5 - u * .06, g = ico(1, far ? 0 : 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = (p.getY(j) + 1) / 2, b = Math.pow(Math.max(0, Math.sin(Math.pow(t, .62) * Math.PI)), .8) * 1.05 + .02; const l = Math.hypot(p.getX(j), p.getZ(j)) || 1; p.setXYZ(j, p.getX(j) / l * b * (l > .02 ? 1 : 0) + .35 * t * t, t, p.getZ(j) / l * b * (l > .02 ? 1 : 0)); } P.push(at(paint(g, (v, c) => m(v.y * .95 + u * .12 + noise(v.x * 3, i, v.z * 3) * .08, c)), s.top.x + Math.cos(a) * d, s.h - .3 + u * .55, s.top.z + Math.sin(a) * d, 0, -a, -.42 * (1 - u), w, H, w)); }
    return merge(P);
  }
  function burntSpire() { // a fir after the fire: a black mast, short broken boughs, a little rust-red needle left on them
    const P = [paint(new T.CylinderGeometry(.03, .24, 5.1, 8, 6).translate(0, 2.55, 0), (v, c) => barkChar(v, c, 5))]; for (let i = 0; i < 11; i++) { const u = i / 10, y = 1.1 + u * 3.6, a = i * 2.4, L = (1.35 - u * .9) * (i % 4 === 1 ? .55 : 1), E = V3(Math.cos(a) * L, y - .32 * L, Math.sin(a) * L); P.push(limb([V3(0, y, 0), E.clone().multiplyScalar(.5).setY(y + .02), E], .045, .012, 2, 3, charLimb)); if (i % 4 !== 1) P.push(at(paint(rough(ico(1, 0), .3, 2, i), (v, c) => c.set('#3a1a20').lerp(C('#b8492f'), smooth(-.4, .9, v.y))), E.x * .72, y - .18 * L, E.z * .72, 0, -a, -.3, .42 * L + .06, .11, .2 * L + .05)); } return merge(P); }
  function emberbell() { // instead of the lantern pod: a black hook with a hanging bud like a held flame
    const P = [limb([V3(0, 0, 0), V3(.05, .7, 0), V3(.2, 1.2, 0), V3(.54, 1.3, 0), V3(.7, 1.1, 0)], .05, .02, 9, 6, (v, c) => c.set('#241a20').lerp(C('#8a4a40'), clamp(v.y / 1.3)))]; const g = ico(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = (1 - y) / 2; const k = 1 - .55 * smooth(.35, 1, t); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } P.push(at(paint(g, (v, c) => c.set('#ff7a34').lerp(C('#ffe08a'), clamp(v.y * .5 + .5)), 1.05), .7, .84, 0, 0, 0, 0, .17, .29, .17));
    for (let i = 0; i < 4; i++) P.push(at(paint(leaf(.4, .1, 3, t => .06 * Math.sin(t * 3)), (v, c) => c.set('#241a20').lerp(C('#7a3a34'), clamp(v.x / .4))), .7, 1.12, 0, 0, i * 1.57, -1.05)); for (let i = 0; i < 5; i++) P.push(at(paint(leaf(.55, .07, 4, t => .42 * Math.sin(t * 1.7), undefined, .5), (v, c) => c.set('#2e1d24').lerp(C('#c2583c'), smooth(.3, 1, v.x / .55))), 0, 0, 0, 0, i * 1.257, .1)); return merge(P); }

  /* ---------- which shape goes where ---------- */
  const withFar = (g, f) => { g.userData.far = f; return g; };
  const SKY = { crest: 4, frost: 5, ruin: 6, ember: 7 }, MAKE = {
    4: () => ({ t0: withFar(blossom(0, ['#6a4aa0', '#a886d8', '#e6d0f8', '#fff4ff']), blossom(0, ['#6a4aa0', '#a886d8', '#e6d0f8', '#fff4ff'], 1)), t1: withFar(blossom(1, ['#8a4a8f', '#d28acb', '#f7cfe8', '#fff6fb']), blossom(1, ['#8a4a8f', '#d28acb', '#f7cfe8', '#fff6fb'], 1)), t2: withFar(blossom(2, ['#4a6aa8', '#8fb4de', '#d6ecfa', '#ffffff']), blossom(2, ['#4a6aa8', '#8fb4de', '#d6ecfa', '#ffffff'], 1)), pine: silverSpruce(), pod: glassbell(), cap: glasscaps(),
      fan: rosette({ n: 11, len: .82, wide: .15, rise: .55, bend: 1.9, cols: ['#3d4f8a', '#8a7cc8', '#e6dcff'], edge: .45, glow: .14, core: .1, coreC: '#ffe9b0' }),
      fl: bloom({ n: 6, len: .19, wide: .042, h: .44, tilt: .25, heart: .045, heartC: '#ffe9a0', stemC: '#5a8a92', cup: .25, leaves: 2 }) }),
    5: () => ({ t0: withFar(bowed(0, 2), bowed(0, 1)), t1: withFar(bare(1, 'ice', iceLimb, 0, iced(0)), bare(1, 'ice', iceLimb, 1, iced(1))), t2: withFar(willow(2, 2), willow(2, 1)), pine: snowFir(), pod: snowdrop(),
      fan: rosette({ n: 11, len: .8, wide: .13, rise: .42, bend: 1.9, cols: ['#2f6470', '#7fb3bf', '#f4fbff'], edge: .75, core: 0 }), cap: cushion({ dome: ['#23424a', '#4f7f80'], domeT: ['#a9c1e6', '#ffffff'], hood: 1, sq: .78, spr: ['#1f4854', '#4d8a90', '#e8f6fb'] }),
      fl: bloom({ n: 6, len: .24, wide: .065, h: .24, tilt: .2, heart: .055, heartC: '#ffe9a8', stemC: '#7fa9b4', cup: .55, w: t => t < .55 ? .35 + t : 1.8 * (1 - t) + .09 }), grass: tuft({ h0: .24, h1: .54, lean: .34, w: .034, arch: .42, tone: [.66, 1.02, 1.75], blue: 1.06, spread: .16 }) }),
    6: () => ({ t0: withFar(parasol(0, 0, 1), parasol(0, 1, 1)), t1: withFar(parasol(1, 0, 2), parasol(1, 1, 2)), t2: withFar(olive(2, 0), olive(2, 1)), pine: cypress(), pod: lampvine(),
      fan: rosette({ n: 9, len: .95, wide: .2, rise: .5, bend: 2.3, cols: ['#2f5a3c', '#6f9a58', '#d5dfa0'], edge: .12, core: 0, w: t => Math.sin(Math.min(1, t * .92 + .08) * Math.PI) * (.8 + .28 * Math.cos(t * 26)) , seg: 7 }), cap: cushion({ dome: ['#3d6238', '#6f9a4c', '#bcd078'], sq: .56, spr: ['#3d6238', '#8aa85a', '#e4e6ae'], sprW: .06 }),
      fl: bloom({ n: 4, len: .17, wide: .12, h: .52, tilt: .42, heart: .05, heartC: '#3a2a2a', stemC: '#6f8a4a', cup: .35, dark: .7, w: t => Math.sqrt(Math.max(0, Math.sin(Math.min(1, t * .8 + .12) * Math.PI))), leaves: 1 }), grass: tuft({ h0: .42, h1: .8, lean: .62, w: .03, arch: .2, tone: [.66, 1.05, 1.7], blue: .8 }) }),
    7: () => ({ t0: withFar(dragon(0, 0), dragon(0, 1)), t1: withFar(bare(1, 'char', charLimb, 0, lastLeaves(0)), bare(1, 'char', charLimb, 1, lastLeaves(1))), t2: withFar(flame(2, 0), flame(2, 1)), pine: burntSpire(), pod: emberbell(),
      fan: rosette({ n: 10, len: .85, wide: .15, rise: .52, bend: 1.7, cols: ['#1f151b', '#4a2028', '#d8603a'], glow: .16, core: .1, coreC: '#ffb35c' }), cap: firepods(),
      fl: bloom({ n: 5, len: .19, wide: .03, h: .24, tilt: .95, heart: .04, heartC: '#ffd27a', stemC: '#5a2a30', cup: -.5, leaves: 3 }), grass: tuft({ h0: .26, h1: .54, lean: .85, w: .042, arch: .25, tone: [.55, .95, 1.6], blue: .9, spread: .1 }) }),
  };
  // grass and flowers take their colour from the spot they stand on; this shifts it toward the sky's own, keeping the soft shade under trees and rocks
  const TINT = { 4: { fl: [[1, .97, 1.08], .3] }, 5: { grass: [[.86, .97, 1.08], .62], fl: [[.93, .97, 1.04], .72] }, 6: { grass: [[1.12, .98, .56], .34], fl: null }, 7: { grass: [[1.35, .8, .58], .66], fl: null } };
  const PETAL = { 6: ['#f2593a', '#ffe9c4', '#ff9c5a'], 7: ['#ff6a3c', '#ffc27a', '#e8445a'] };
  let KIND = null; const KITS = {}, seen = new Map();
  function skyOf(o) { // by the island it stands on, never by height: one ruins road hangs far below the others
    const isl = islands[o.ii]; if (!isl) return 0; let s = seen.get(isl); if (s !== undefined) return s; s = 0;
    if (typeof ISLES !== 'undefined') { for (const k in ISLES) if (ISLES[k] === isl) { s = SKY[k.replace(/^(crest|frost|ruin|ember).*/, '$1')] || 0; break; } }
    else s = [crest1, crest2, crest3, crest4, crest5, ...WEST, ...SOUTH, ...NORTH].includes(isl) ? 4 : [frost1, frost2, frost3, frost4, frost5, ...FROSTROAD].includes(isl) ? 5 : hiIsles.ruin.includes(isl) ? 6 : hiIsles.ember.includes(isl) ? 7 : 0;
    if (typeof ISLES !== 'undefined' || s) seen.set(isl, s); return s;
  }
  const count = { swapped: 0, mixed: 0 };
  function dress(geo, list) {
    if (!KIND) KIND = new Map([[TREES[0], 't0'], [TREES[1], 't1'], [TREES[2], 't2'], [pineGeo, 'pine'], [podGeo, 'pod'], [fanGeo, 'fan'], [capGeo, 'cap'], [flowerGeo, 'fl'], [tuftGeo, 'grass']]);
    const kind = KIND.get(geo); if (!kind) return geo; list.forEach(o => { if (o.ii === undefined) patchKey(o); }); const s = skyOf(list[0]); if (!s) return geo; if (list.some(o => skyOf(o) !== s)) { count.mixed++; return geo; }
    const g = (KITS[s] ||= MAKE[s]())[kind]; if (!g) return geo; count.swapped++;
    const t = (TINT[s] || {})[kind]; if (kind === 'fl' && PETAL[s]) list.forEach((o, i) => { const c = C(PETAL[s][Math.floor(hash3(Math.round(o.x * 10), 5, Math.round(o.z * 10)) * 3)]), l = o.c ? Math.max(o.c.r, o.c.g, o.c.b) : 1; o.c = c.multiplyScalar(Math.min(1, l)); });
    else if (t) list.forEach(o => { if (!o.c) return; const l = o.c.r * .3 + o.c.g * .59 + o.c.b * .11, k = kind === 'fl' ? Math.max(o.c.r, o.c.g, o.c.b) : l; o.c.setRGB(lerp(o.c.r, t[0][0] * k, t[1]), lerp(o.c.g, t[0][1] * k, t[1]), lerp(o.c.b, t[0][2] * k, t[1])); });
    return g;
  }
  return { dress, KITS, MAKE, count, skyOf, small: () => Object.values(KITS).flatMap(k => [k.grass, k.fl]).filter(Boolean).flatMap(g => [g, g.userData.lite]) };
})();
