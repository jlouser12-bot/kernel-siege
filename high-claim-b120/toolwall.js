// The wall behind the workbench (switch HELD.toolwall): everything he has earned hangs there. Every pick he has carried, in its real shape,
// oldest first; a pale painted outline waits for the one in his hand and for the next one. Under them the small gear he owns, and at the end the
// pair of wings he wore before these. Shapes are read from the hero, so if a pick is drawn anew it changes here too.
//   one mesh with room for everything set aside at load; corners are copied in when something was made. No button, no page, nothing saved.
//   it stands at the same spot as the workbench, so base.js carries it along when he moves the bench. Off: game.js builds its own little board.
const toolwall = (() => {
  if (!(window.HELD && HELD.toolwall)) return null;
  const CAP = 36000, X = 6.3, Z = -3.4, V = () => new T.Vector3(), wood = '#8d583f', dark = '#6d4440', brass = '#e6a94c', steel = '#b9c6d6', BACK = -.56, F = BACK + .06;
  const box = (w, h, d, r = .02) => new T.RoundedBoxGeometry(w, h, d, 1, r), P1 = (g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, gl = 0) => paint(move(g, x, y, z, rx, ry, rz), C(col), gl), shade = (c, k) => '#' + C(c).multiplyScalar(k).getHexString();
  const cyl = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n), tor = (r, t, a = 5, b = 14, arc = 6.2832) => new T.TorusGeometry(r, t, a, b, arc), ball = (r, d = 1) => new T.IcosahedronGeometry(r, d);

  /* ---- the wall itself: two posts, boards laid side by side, a little shingled roof, a shelf ---- */
  const W = 2.62, Y0 = 1.2, Y1 = 2.86, wall = () => { const p = []; for (const s of [-1, 1]) p.push(P1(box(.13, 3.02, .13), dark, s * (W / 2 + .02), 1.5, BACK - .02)); const n = 7; for (let i = 0; i < n; i++) p.push(P1(new T.BoxGeometry(W / n - .008, Y1 - Y0, .05), shade('#c08a5e', .86 + .24 * hash3(i, 5, 3)), (i - (n - 1) / 2) * W / n, (Y0 + Y1) / 2, BACK)); p.push(P1(new T.BoxGeometry(W, Y1 - Y0, .03), '#4a2f33', 0, (Y0 + Y1) / 2, BACK - .03));
    p.push(P1(box(W + .16, .09, .1), dark, 0, Y0 - .02, BACK + .02), P1(box(W + .16, .09, .1), dark, 0, Y1 + .02, BACK + .02)); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) p.push(P1(new T.BoxGeometry(.335, .035, .27), shade('#2f8f8a', .8 + .35 * hash3(i, r, 9)), (i - 4) * .325 + (r ? .05 : -.05), 3.06 - r * .085, BACK - .06 + r * .2, .42, 0, (hash3(i, r, 2) - .5) * .06)); return p; };

  /* ---- copying shapes ---- */
  const g = new T.BufferGeometry(), A = {}; for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { A[n] = new T.BufferAttribute(new Float32Array(CAP * k), k); A[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, A[n]); }
  const v = V(), nm = new T.Matrix3(), m4 = new T.Matrix4(), c0 = new T.Color(); let n = 0;
  /* flat: pressed against the boards in one pale colour, the painted outline of a thing that is not there */
  function put(geo, mat, { flat = 0, rev = 0, hide = 0, morph = null, mk = 1 } = {}) { const q = geo.attributes, ix = geo.index, c = ix ? ix.count : q.position.count; if (n + c > CAP) return; nm.getNormalMatrix(mat); const flip = (mat.determinant() < 0) !== !!rev, sg = rev ? -1 : 1;
    for (let i = 0; i < c; i++, n++) { if (hide && i % 3 === 0) { /* a side that faces the boards is never seen: left out */ let nz = 0; const e = []; for (let q0 = 0; q0 < 3; q0++) e.push(V().fromBufferAttribute(q.position, ix ? ix.getX(i + q0) : i + q0).applyMatrix4(mat)); nz = (e[1].x - e[0].x) * (e[2].y - e[0].y) - (e[1].y - e[0].y) * (e[2].x - e[0].x); if ((flip ? -nz : nz) <= 1e-7) { i += 2; n--; continue; } }
      const i2 = flip ? i - i % 3 + 2 - i % 3 : i, j = ix ? ix.getX(i2) : i2; v.fromBufferAttribute(q.position, j); if (morph) v.set(lerp(v.x, morph.getX(j), mk), lerp(v.y, morph.getY(j), mk), lerp(v.z, morph.getZ(j), mk)); v.applyMatrix4(mat); A.position.setXYZ(n, v.x, v.y, flat ? F - .018 + (v.z - F) * .02 : v.z);
      if (flat) { A.normal.setXYZ(n, 0, 0, 1); A.color.setXYZ(n, flat.r, flat.g, flat.b); A.glow.setX(n, 0); continue; } v.fromBufferAttribute(q.normal, j).applyMatrix3(nm).normalize(); A.normal.setXYZ(n, v.x * sg, v.y * sg, v.z * sg); A.color.setXYZ(n, q.color.getX(j), q.color.getY(j), q.color.getZ(j)); A.glow.setX(n, q.glow ? q.glow.getX(j) : 0); } }
  const at = (x, y, z, rx, ry, rz, s) => m4.compose(V().set(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V().setScalar(s));

  /* ---- small gear, by what he owns: [test, shape] left to right on the lower rail; every one hangs from y 0 down to about -.3 ---- */
  const GEAR = [
    ['p_lantern', () => [P1(tor(.05, .009), brass, 0, -.03), P1(cyl(.03, .075, .05), brass, 0, -.1), P1(ball(.06), '#bff6ff', 0, -.18, 0, 0, 0, 0, 1.3), P1(cyl(.075, .075, .03), brass, 0, -.26), ...[-1, 1].map(s => P1(cyl(.007, .007, .15, 4), brass, s * .064, -.18))]],
    ['n_drum1', () => [P1(cyl(.017, .02, .34), wood, 0, -.17), P1(cyl(.06, .06, .17, 9), '#f2dcbc', 0, -.03, .01, 0, 0, Math.PI / 2), ...[-1, 1].map(s => P1(tor(.06, .011), dark, s * .065, -.03, .01, 0, Math.PI / 2))]],
    ['p_needle', () => [P1(tor(.025, .008), brass, 0, -.02), P1(cyl(.095, .095, .03, 16), brass, 0, -.14, 0, Math.PI / 2), P1(cyl(.08, .08, .034, 16), '#f2ead8', 0, -.14, .002, Math.PI / 2), P1(new T.ConeGeometry(.014, .07, 4), '#d8433a', .015, -.11, .024, 0, 0, -.4), P1(new T.ConeGeometry(.014, .07, 4), '#56698c', -.015, -.17, .024, 0, 0, Math.PI - .4)]],
    ['p_magnet', () => [P1(tor(.075, .025, 6, 12, Math.PI), '#c8503c', 0, -.1), ...[-1, 1].flatMap(s => [P1(box(.05, .08, .05, .008), '#c8503c', s * .075, -.13), P1(box(.053, .045, .053, .008), '#e4ecf2', s * .075, -.19)])]],
    ['t_fork', () => [P1(tor(.04, .012, 5, 10, Math.PI), steel, 0, -.2, 0, 0, 0, Math.PI), ...[-1, 1].map(s => P1(cyl(.012, .012, .17), steel, s * .04, -.115)), P1(cyl(.014, .017, .09), brass, 0, -.28)]],
    ['p_loupe', () => [P1(tor(.075, .013), brass, 0, -.1), P1(cyl(.068, .068, .01, 14), '#cfeef2', 0, -.1, 0, Math.PI / 2, 0, 0, .2), P1(cyl(.012, .016, .15), dark, 0, -.25)]],
    ['p_spur', () => [P1(new T.ConeGeometry(.045, .2, 4), '#d9b45a', 0, -.18, 0, Math.PI), P1(box(.1, .045, .08, .01), '#8fa3b0', 0, -.06)]],
    ['p_flare', () => [P1(cyl(.03, .03, .2), '#c8503c', 0, -.14), P1(cyl(.032, .032, .035), '#f2dcbc', 0, -.06), P1(ball(.028), '#ffd27a', 0, -.02, 0, 0, 0, 0, .7)]],
  ];
  const ROD = () => [P1(cyl(.022, .026, .42), wood, -.86, 0, 0, 0, 0, Math.PI / 2), P1(cyl(.007, .016, 1.75, 6), '#c98a5c', .22, 0, 0, 0, 0, -Math.PI / 2), P1(tor(.055, .018), brass, -.6, -.06, .01), P1(cyl(.04, .04, .03, 10), '#f2ead8', -.6, -.06, .01, Math.PI / 2), ...[.05, .55, 1].map(x => P1(tor(.017, .004, 4, 8), brass, x, -.02, 0, 0, Math.PI / 2))];

  const has = id => !!(typeof S !== 'undefined' && S && S.up[id]), OUT = C('#5e3a35'), slotX = i => ((i % 6) - 2.5) * .43, slotY = i => i < 6 ? 2.62 : 2.02, peg = (x, y) => put(P1(cyl(.012, .012, .09, 5), dark, x, y, F + .02, Math.PI / 2), m4.identity(), { hide: 1 });
  let sig = '';
  function wingPair(look, x, y, z) { /* folded as they lie on his back, on a small cross-tree at the end of the wall */
    const k = .66, base = new T.Matrix4().compose(V().set(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0)), V().setScalar(k)); put(P1(cyl(.03, .04, y - .02), dark, x, y / 2, z + .06), m4.identity()); put(P1(cyl(.022, .022, .34), wood, x, y - .02, z + .05, 0, 0, Math.PI / 2), m4.identity()); put(P1(cyl(.16, .2, .05, 9), dark, x, .03, z + .06), m4.identity());
    for (const w of hero.wings) { const s = w.side.userData.s, sideM = new T.Matrix4().compose(V().set(s * .1, 0, 0), new T.Quaternion(), V().set(s, 1, 1)), R = (o, e) => new T.Matrix4().compose(o, new T.Quaternion().setFromEuler(e), V().setScalar(1)), root = R(V(), pose.root), inn = root.clone().multiply(R(V(), pose.inner)), out = inn.clone().multiply(R(V().set(w.outer.position.x, 0, 0), pose.outer));
      w.looks[look].forEach((m, part) => { const M = base.clone().multiply(sideM).multiply(part ? out : inn), mo = m.geometry.morphAttributes.position; for (const rev of [0, 1]) put(m.geometry, M, { rev, morph: mo && mo[1] }); }); } }
  const E = (x, y, z) => new T.Euler(x, y, z), FO = hero.FOLD, pose = FO && hero.wings && hero.wings[0].looks ? { root: E(FO.rx, FO.ry, FO.rz), inner: E(0, FO.ai, 0), outer: E(0, FO.ao, 0) } : { root: null };
  function build() {
    n = 0; const id = m4.clone().identity(); for (const q of parts) put(q, id);
    const tier = ST.pickTier | 0, N = hero.pickLevels.length;
    for (let i = 0; i < N && i <= tier + 1; i++) { const x = slotX(i), y = slotY(i), q = hero.pickLevels[i].geometry, hung = i < tier; put(q, at(x, y - .49, F + .045, -Math.PI / 2, 0, 0, .61).clone().multiply(new T.Matrix4().makeRotationZ(Math.PI / 2)), hung ? { hide: 1 } : { flat: OUT, hide: 1 }); for (const s of [-1, 1]) peg(x + s * .055, y - .035); }
    if (has('t_line1')) { for (const q of ROD()) put(q, at(0, 2.8, F + .05, 0, 0, 0, 1), { hide: 1 }); }
    const own = GEAR.filter(q => has(q[0])); own.forEach((q, i) => { const x = (i - (own.length - 1) / 2) * Math.min(.32, 2.3 / Math.max(own.length - 1, 1)); peg(x, 1.53); for (const p of q[1]()) put(p, at(x, 1.52, F + .06, 0, 0, 0, 1.05), { hide: 1 }); });
    const lv = ST.glider | 0, worn = hero.wingLook + 1, last = (typeof S.plume === 'string' && S.plume) || ST.emberWings ? Math.min(worn, 6) : worn - 1; if (hero.hasWings && last >= 1 && pose.root) wingPair(last - 1, W / 2 + .44, 1.72, BACK + .42);
    g.setDrawRange(0, n); for (const k in A) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * A[k].itemSize); A[k].needsUpdate = true; } api.n = n; api.builds++; }
  const parts = wall(), mesh = new T.Mesh(g, MAT.prop); g.boundingSphere = new T.Sphere(V().set(0, 1.6, -.4), 2.4); g.boundingBox = new T.Box3(V().set(-1.8, 0, -1), V().set(1.9, 3.3, .3)); g.userData.noWeld = 1; mesh.userData.keep = true; mesh.userData.noJoin = 1; mesh.name = 'toolwall'; mesh.castShadow = false; mesh.receiveShadow = true;
  mesh.position.set(X, main.local(X, Z), Z); mesh.rotation.y = -.1; g.setDrawRange(0, 3); scene.add(mesh);
  const api = { mesh, n: 0, builds: 0, get sig() { return sig; }, build };
  let wait = 0; tick.push((t, dt) => { if (typeof S === 'undefined' || !S || !S.up || typeof ST === 'undefined' || !ST) return; if ((wait -= dt) > 0) return; wait = .4;
    const s = [ST.pickTier, hero.wingLook, hero.hasWings, S.plume || '', ST.emberWings ? 1 : 0, !!pose.root, has('t_line1'), ...GEAR.map(q => has(q[0]))].join(); if (s !== sig) { sig = s; build(); } });
  return api;
})();
