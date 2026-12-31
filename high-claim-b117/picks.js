/* picks.js: the picks get real heads (switch HELD.starpick). Loads right after hero.js, before anything that copies a pick.
   Before this every head was a bent bar that sat in line with its handle, so he mined with a hook. Here each of the eleven picks gets a
   two-pointed head across the handle, with a spine, lighter ground edges, a collar and a bound grip. Only the shapes change: the same eleven
   meshes on the same bones with the same material, so the menus, the "made it" moment and the hip loop all follow by themselves.
   PICKS.stars: the cut stars of the starmetal pick glimmer one by one (their corners in the glow list are rewritten while that pick is in sight).
   feats.js reads PICKS for the starlight figure and the star chips. Switch at 0: nothing here runs. */
const PICKS = (() => {
  if (!(window.HELD && HELD.starpick)) return null;
  const HEAD = .8, HIP = .52, TAU = Math.PI * 2, lin = {}, col = c => typeof c === 'string' ? lin[c] || (lin[c] = C(c)) : c;
  const a = V3(), b = V3(), n = V3(), t = V3(), e1 = V3(), e2 = V3();
  /* ----- a small shape writer: plain triangles with their own normals, colours and glow ----- */
  function shape() {
    const P = [], N = [], K = [], G = [], tags = {}, tris = [];
    const tri = (p, q, r, np, nq, nr, c, g0, gq = g0, gr = g0) => { e1.subVectors(q, p); e2.subVectors(r, p); t.crossVectors(e1, e2); if (t.lengthSq() < 1e-14) return; if (t.dot(np) < 0) { [q, r] = [r, q]; [nq, nr] = [nr, nq]; [gq, gr] = [gr, gq]; } c = col(c); for (const [v, m, g] of [[p, np, g0], [q, nq, gq], [r, nr, gr]]) { P.push(v.x, v.y, v.z); N.push(m.x, m.y, m.z); K.push(c.r, c.g, c.b); G.push(g); } };
    const S = {
      count: () => G.length, tags,
      /* loft: rings of the profile `prof` [[x, u] ...] along sections {y, z, uy, uz, w, h}; edge j of the profile is coloured by cols[j], glows by glows[j] */
      loft(secs, prof, cols, glows = [], soft = false) {
        const m = prof.length, ring = secs.map(s => prof.map(([x, u]) => V3(x * s.w + (s.x || 0), s.y + s.uy * u * s.h, s.z + s.uz * u * s.h)));
        const mid = secs.map(s => V3(s.x || 0, s.y, s.z)), nf = secs.map(() => []);
        for (let i = 0; i < secs.length; i++) for (let j = 0; j < m; j++) { const i0 = Math.max(0, i - 1), i1 = Math.min(secs.length - 1, i + 1), j1 = (j + 1) % m; let q = i; // a section shrunk to a point borrows its neighbour's edge
          if (ring[i][j].distanceTo(ring[i][j1]) < 1e-5) q = i ? i - 1 : 1; e1.subVectors(ring[q][j1], ring[q][j]); e2.copy(ring[i1][j]).add(ring[i1][j1]).sub(ring[i0][j]).sub(ring[i0][j1]); n.crossVectors(e1, e2).normalize(); a.addVectors(ring[q][j], ring[q][j1]).multiplyScalar(.5).sub(mid[q]); if (n.dot(a) < 0) n.negate(); nf[i][j] = n.clone(); }
        const nv = (i, j, side) => soft ? nf[i][j].clone().add(nf[i][(j + side + m) % m]).normalize() : nf[i][j];
        for (let i = 0; i + 1 < secs.length; i++) for (let j = 0; j < m; j++) { const j1 = (j + 1) % m, c = cols[j % cols.length], cc = Array.isArray(c) ? c[Math.min(i, c.length - 1)] : c, gg = glows[j % (glows.length || 1)] || 0, g0 = Array.isArray(gg) ? gg[i] : gg, g1 = Array.isArray(gg) ? gg[i + 1] : gg, A = ring[i][j], B = ring[i][j1], D = ring[i + 1][j], E = ring[i + 1][j1], na = nv(i, j, -1), nb = nv(i, j, 1), nd = nv(i + 1, j, -1), ne = nv(i + 1, j, 1); tri(A, B, D, na, nb, nd, cc, g0, g0, g1); tri(B, E, D, nb, ne, nd, cc, g0, g1, g1); }
        for (const [i, o] of [[0, 1], [secs.length - 1, secs.length - 2]]) { n.subVectors(mid[i], mid[o]).normalize(); const f = n.clone(); for (let j = 0; j < m; j++) tri(mid[i], ring[i][j], ring[i][(j + 1) % m], f, f, f, cols[0] instanceof Array ? cols[0][0] : cols[0], 0); }
        return S; },
      /* a round bar along the handle: [[z, r, colour?] ...] */
      bar(list, c, k = 9, y = 0) { const prof = Array.from({ length: k }, (_, i) => [Math.cos(i / k * TAU), Math.sin(i / k * TAU)]); S.loft(list.map(([z, r]) => ({ y, z, uy: 1, uz: 0, w: r, h: r })), prof, [list.map(l => l[2] || c)], [], true); return S; },
      /* a cut star or stone standing proud of both cheeks at (y, z): arms L along the head, W across it */
      star(y, z, x, L, W, up, c, glow, tag, inner = .26, pts = 4, turn = 0) { const s0 = G.length; for (const s of [-1, 1]) { const top = V3(s * (x + up), y, z), R = []; for (let i = 0; i < pts * 2; i++) { const an = i / (pts * 2) * TAU + turn, r = i % 2 ? inner : 1; R.push(V3(s * x, y + Math.cos(an) * L * r, z + Math.sin(an) * W * r)); }
          for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; e1.subVectors(p, top); e2.subVectors(q, top); n.crossVectors(e1, e2).normalize(); if (n.x * s < 0) n.negate(); const f = n.clone(); tri(top, p, q, f, f, f, c, glow); } }
        if (tag !== undefined) tags[tag] = [s0, G.length - s0]; return S; },
      /* a flat topped round stone in both cheeks */
      stone(y, z, x, r, up, c, glow, tag, k = 8) { const s0 = G.length; for (const s of [-1, 1]) { const f = V3(s, 0, 0), o = [], q = []; for (let i = 0; i < k; i++) { const an = (i + .5) / k * TAU; o.push(V3(s * x, y + Math.cos(an) * r, z + Math.sin(an) * r)); q.push(V3(s * (x + up), y + Math.cos(an) * r * .6, z + Math.sin(an) * r * .6)); } const top = V3(s * (x + up), y, z);
          for (let i = 0; i < k; i++) { const j = (i + 1) % k; tri(top, q[i], q[j], f, f, f, c, glow); n.set(s * .7, (o[i].y + o[j].y) / 2 - y, (o[i].z + o[j].z) / 2 - z); n.y /= r * 1.4; n.z /= r * 1.4; n.normalize(); const g = n.clone(); tri(o[i], o[j], q[i], g, g, g, c, glow * .7); tri(o[j], q[j], q[i], g, g, g, c, glow * .7); } } if (tag !== undefined) tags[tag] = [s0, G.length - s0]; return S; },
      /* the same triangles as plain light: colour with the glow list as see-through */
      light() { const g = new T.BufferGeometry(), n = G.length, k = new Float32Array(n * 4); for (let i = 0; i < n; i++) { k[i * 4] = K[i * 3]; k[i * 4 + 1] = K[i * 3 + 1]; k[i * 4 + 2] = K[i * 3 + 2]; k[i * 4 + 3] = G[i]; } g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new T.BufferAttribute(k, 4)); g.computeBoundingSphere(); return g; },
      build() { const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['glow', G, 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(v), s)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; } };
    return S;
  }
  /* the cross-section of a forged point: two flat cheeks rising to a spine, and a lighter ground bevel along both edges */
  const FORGED = [[0, 1], [.62, .56], [1, 0], [.62, -.56], [0, -1], [-.62, -.56], [-1, 0], [-.62, .56]];
  const cheeks = (edge, hi, lo) => [edge, hi, lo, edge, edge, lo, hi, edge];
  /* one arm of a head: dir +1 or -1 along y, len, root half height h, half thickness w, droop back towards the hand, and how its height falls off */
  function arm(S, dir, o) { const secs = [], n = o.n || 8; for (let i = 0; i <= n; i++) { const s = i / n, y = dir * (o.from || 0) + dir * s * (o.len - (o.from || 0)), z = HEAD + (o.z || 0) - o.droop * Math.pow(s, o.bend || 1.8) + (o.zig ? o.zig(s) : 0), dz = -o.droop * (o.bend || 1.8) * Math.pow(Math.max(s, .02), (o.bend || 1.8) - 1) / (o.len || 1), l = Math.hypot(1, dz), k = o.fall ? o.fall(s) : Math.pow(1 - s, .8); secs.push({ y, z, uy: -dz * dir / l, uz: 1 / l, h: Math.max(o.h * k, 1e-4), w: Math.max(o.w * (o.fallW ? o.fallW(s) : Math.pow(1 - s, .7)), 1e-4) }); } S.loft(secs, o.prof || FORGED, o.cols, o.glows); }
  /* the handle: ash or dark wood, a bound grip where his glove is, a pommel, and a collar under the head */
  function shaft(S, o) { const w = o.wood, d = o.dark, g = o.grip, G = []; S.bar([[-.14, .026, o.metal], [-.132, .042, o.metal], [-.1, .044, o.metal], [-.092, .034, d], [-.09, .031, w], [.18, .031, w], [.62, .027, w], [.86, .025, d]], w);
    for (let i = 0; i < 6; i++) { const z = -.075 + i * .042; G.push([z, .035, g], [z + .021, .0405, g], [z + .038, .036, o.grip2]); } S.bar(G, g);
    S.bar([[.655, .03, o.metal], [.662, .043, o.metal], [.69, .043, o.metal], [.7, .032, o.metal]], o.metal); }
  /* the eye the handle goes through: a small block with ground corners */
  function eye(S, y, z, w, metal, light) { const c = .72; S.loft([[-1, .82], [-.8, 1], [.8, 1], [1, .82]].map(([s, k]) => ({ y: 0, z: HEAD + s * z, uy: 1, uz: 0, w: w * k, h: y * k })), [[-c, 1], [c, 1], [1, c], [1, -c], [c, -1], [-c, -1], [-1, -c], [-1, c]], [metal, light, metal, light, metal, light, metal, light]); }
  const WOOD = { wood: '#8d583f', dark: '#6d4030', grip: '#5c3a34', grip2: '#46292a', metal: '#e6a94c' }, NIGHT = { wood: '#4a3a5c', dark: '#33284a', grip: '#6b4a55', grip2: '#4d3344', metal: '#8d97b8' };
  const plain = (edge, hi, lo, o = {}) => S => { shaft(S, { ...WOOD, ...o.shaft }); const base = { h: .066, w: .05, droop: .1, len: .34, cols: cheeks(edge, hi, lo), glows: o.glow ? [o.glow, 0, 0, o.glow, o.glow, 0, 0, o.glow] : [] }; arm(S, -1, { ...base, ...o.arm }); arm(S, 1, { ...base, ...o.arm, ...o.back }); eye(S, .068, .075, .058, o.eye || '#e6a94c', o.eye2 || '#f4c980'); if (o.more) o.more(S); };
  const blunt = { len: .2, fall: s => 1 - s * .12, fallW: s => 1 - s * .05, droop: .02, n: 3 };
  const hol = s => .13 * Math.pow(1 - s, 2.6) + .54 * Math.pow(1 - s, 1.25) + .06 * (1 - s), thick = s => Math.pow(1 - s, .85), ARMS = [[-1, .47, .1], [1, .4, .085]], SPIKES = [[.215, .144], [-.15, .132]];
  function starHead(S, c, glows, fat = 1) { for (const [d, len, droop] of ARMS) arm(S, d, { len, h: .125 * fat, w: .058 * fat, droop, bend: 2, n: 11, fall: hol, fallW: thick, cols: c, glows });
    for (const [len, h] of SPIKES) { const secs = []; for (let i = 0; i <= 7; i++) { const s = i / 7; secs.push({ y: 0, z: HEAD + s * len, uy: 1, uz: 0, h: Math.max(h * hol(s) * fat, 1e-4), w: Math.max(.055 * thick(s) * fat, 1e-4) }); } S.loft(secs, FORGED, c, glows); } }
  const HEADS = [
    plain('#b9c6d6', '#8d99ab', '#707c90', { back: blunt, eye: '#5c3a34', eye2: '#7a5040' }),
    plain('#f2a274', '#d86f3a', '#b2552a', { eye: '#8d583f', eye2: '#a9684d' }),
    plain('#fbe294', '#e0b840', '#b98f2c', { arm: { len: .36 } }),
    plain('#c8fbff', '#58b9c8', '#3d8ea4', { glow: .7, arm: { len: .36, h: .07, w: .044 } }),
    plain('#a9bbdc', '#5d7096', '#43547a', { arm: { len: .39, h: .06, w: .05, droop: .12 }, eye: '#8d97b8', eye2: '#c3cbe0' }),
    plain('#ffe08a', '#f0a030', '#cf7d22', { glow: .35, arm: { len: .38, h: .074 }, more: S => S.stone(0, HEAD, .057, .046, .022, '#ffcf5a', .7) }),
    /* storm: both points are stepped like a bolt */
    plain('#eaf8ff', '#9fc4e6', '#6f93bd', { glow: .3, shaft: NIGHT, eye: '#56698c', eye2: '#8ea6cc', arm: { len: .42, h: .07, w: .046, droop: .1, n: 12, zig: s => .05 * (clamp((s - .3) / .06) - clamp((s - .62) / .06) * .9) * (1 - s * .4) } }),
    /* prism: two cut crystals held in brass claws, each with a small one growing beside it */
    S => { shaft(S, { ...WOOD, wood: '#5d4468', dark: '#46325a' }); const HEX = [[0, 1], [.95, .5], [.95, -.5], [0, -1], [-.95, -.5], [-.95, .5]], pk = ['#ffc4e6', '#f58ccb', '#d765b4', '#b94f9f', '#d765b4', '#f7a4d6'], gl = [.3, .12, .06, .06, .1, .2];
      for (const d of [-1, 1]) { const cut = s => s < .5 ? .86 + s * .28 : Math.max(0, (1 - s) / .5); arm(S, d, { len: d < 0 ? .42 : .35, h: .07, w: .056, droop: .09, bend: 1.3, n: 6, fall: cut, fallW: cut, prof: HEX, cols: pk, glows: gl }); arm(S, d, { from: .05, z: .055, len: d < 0 ? .23 : .19, h: .036, w: .034, droop: -.05, bend: 1, n: 4, fall: cut, fallW: cut, prof: HEX, cols: pk, glows: gl });
        for (const s of [-1, 1]) S.loft([[.05, .06, .012], [.1, .066, .013], [.15, .05, .004]].map(([y, x, r]) => ({ x: s * x, y: d * y, z: HEAD - .015, uy: 0, uz: 1, w: r, h: r * 1.8 })), [[0, 1], [1, 0], [0, -1], [-1, 0]], ['#e6a94c', '#c98a34']); }
      eye(S, .07, .08, .062, '#e6a94c', '#f8d08a'); },
    /* starmetal: the whole head is a long four-pointed star, cold and dark, with ground edges, a set stone and stars cut along the arms */
    S => { shaft(S, { ...NIGHT, metal: '#aab6d8' }); starHead(S, cheeks('#b9c9ee', '#46527e', '#2b3358'));
      S.star(0, HEAD, .044, .088, .07, .036, '#dfeaff', .5, 's0', .36); S.stone(0, HEAD, .058, .03, .03, '#cfe2ff', .55, 'c');
      [[-.15, .038, .037], [-.225, .03, .031], [-.29, .023, .025], [.14, .034, .037], [.205, .026, .029]].forEach(([y, L], i) => { const s = Math.abs(y) / (y < 0 ? .47 : .4); S.star(y, HEAD - (y < 0 ? .1 : .085) * s * s, .058 * thick(s) * .93, L, L * .72, .01, '#dfeaff', .5, 's' + (i + 1)); });
      S.star(0, HEAD + .1, .03, .024, .03, .01, '#dfeaff', .5, 's6'); S.stone(0, -.115, .034, .02, .016, '#cfe2ff', .5, 's7', 6); },
    /* sunbrass: a little sun with rays at the eye, and two sickle points */
    S => { shaft(S, { ...WOOD, wood: '#7a4636', metal: '#ffd98a' }); const c = cheeks('#fff0b8', '#f2bc48', '#cc8f2c'); for (const [d, len] of [[-1, .43], [1, .36]]) arm(S, d, { len, h: .062, w: .045, droop: .17, bend: 2, n: 10, cols: c, fall: s => Math.pow(1 - s, .6) * (1 + .5 * Math.exp(-Math.pow((s - .38) * 5, 2))) });
      for (let i = 0; i < 5; i++) { const an = (i - 2) * .52, L = i % 2 ? .075 : .115, y = Math.sin(an), z = Math.cos(an); S.loft([[.07, 1], [.1, .8], [.1 + L, 0]].map(([r, k]) => ({ y: y * r, z: HEAD + z * r, uy: z, uz: -y, w: Math.max(.022 * k, 1e-4), h: Math.max(.028 * k, 1e-4) })), [[0, 1], [1, 0], [0, -1], [-1, 0]], ['#ffe9a8', '#e0a63a', '#e0a63a', '#ffe9a8']); }
      const k = 16; for (const s of [-1, 1]) { S.stone(0, HEAD, .046, .094, .018, '#ffcf5a', .06, undefined, k); S.stone(0, HEAD, .06, .05, .022, '#fff0b8', .25, undefined, 12); } },
    /* ember: black rock with a torn edge that burns, the tips licking forward like flame */
    S => { shaft(S, { ...NIGHT, wood: '#4a2f35', dark: '#33222a', metal: '#c8704a' }); const c = ['#ffb052', '#5a3a42', '#33232c', '#ff7a2a', '#ff7a2a', '#33232c', '#5a3a42', '#ffb052'], gl = [.75, 0, 0, .55, .55, 0, 0, .75];
      for (const [d, len] of [[-1, .46], [1, .38]]) { arm(S, d, { len, h: .085, w: .054, droop: .05, bend: 1.2, n: 12, cols: c, glows: gl, zig: s => .1 * s * s * s, fall: s => Math.pow(1 - s, .75) * (1 + .22 * Math.sin(s * 17)) }); }
      for (const [y, h, w] of [[-.2, .12, .034], [-.09, .17, .042], [.03, .21, .048], [.14, .14, .036]]) { const secs = []; for (let i = 0; i <= 5; i++) { const s = i / 5; secs.push({ y: y + Math.sin(s * 2.6) * .03, z: HEAD + .02 + s * h, uy: 1, uz: 0, h: Math.max(w * (1 - s) * (1 + .5 * s), 1e-4), w: Math.max(.036 * (1 - s), 1e-4) }); } S.loft(secs, FORGED, c, gl); }
      eye(S, .064, .075, .06, '#3a2a35', '#6b4a4e'); S.stone(0, HEAD, .058, .042, .02, '#ff9a3c', .9); },
  ];
  const built = HEADS.map(f => { const S = shape(); f(S); return { g: S.build(), tags: S.tags }; });
  hero.pickLevels.forEach((m, i) => { if (!built[i]) return; m.geometry.dispose(); m.geometry = built[i].g; });
  hero.packPicks.forEach((m, i) => { if (!built[i]) return; m.geometry.dispose(); m.geometry = built[i].g; /* the same shape hangs at his hip, head up */ const e = new T.Quaternion().setFromEuler(m.rotation), up = V3(0, HIP * HEAD, 0).applyQuaternion(e); m.quaternion.copy(e).multiply(new T.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2)); m.position.sub(up); m.scale.setScalar(HIP); });
  /* ----- the cut stars of the starmetal pick: a slow glimmer that wanders from one to the next ----- */
  const ST8 = built[8], gl = ST8.g.attributes.glow, order = ['s2', 'c', 's5', 's1', 's7', 's4', 's0', 's3', 's6'].map(k => ST8.tags[k]); gl.setUsage(T.DynamicDrawUsage); let lo = 1e9, hi = 0; for (const [o, c] of order) { lo = Math.min(lo, o); hi = Math.max(hi, o + c); }
  const stars = { flare: 0, T: 5.4 };
  tick.push((t, dt) => { if (hero.pickLevel !== 8) return; stars.flare = Math.max(0, stars.flare - dt * 1.6); const w = t / stars.T * order.length;
    order.forEach(([o, c], i) => { let d = Math.abs(((w - i) % order.length + order.length * 1.5) % order.length - order.length / 2); const v = .34 + .62 * Math.pow(Math.max(0, 1 - d / .95), 2) + stars.flare * .4; for (let k = o; k < o + c; k++) gl.array[k] = v; });
    if (gl.addUpdateRange) { gl.clearUpdateRanges(); gl.addUpdateRange(lo, hi - lo); } gl.needsUpdate = true; });
  /* ----- the starlight figure: the outline of the starmetal pick in thin bright lines, a piece of night sky inside it, and a faint glove and sleeve that swing it. One shape, one draw. colour, then how solid ----- */
  const figure = (() => { const S = shape(), L = '#e2efff', SKY = '#22306a', BAR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const line = (pts, r, al = 1) => S.loft(pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dy = q[0] - o[0], dz = q[1] - o[1], l = Math.hypot(dy, dz) || 1; return { y: p[0], z: p[1], uy: -dz / l, uz: dy / l, w: r, h: r }; }), BAR, [L], BAR.map(() => al));
    for (const [d, len, droop] of ARMS) for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= 8; i++) { const s = .2 + .8 * i / 8, dz = -2 * droop * s / len, l = Math.hypot(1, dz), h = .125 * hol(s); P.push([d * s * len - dz * d / l * h * sd, HEAD - droop * s * s + h * sd / l]); } line(P, .021); }
    for (const [len, h] of SPIKES) for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= 5; i++) { const s = .3 + .7 * i / 5; P.push([sd * h * hol(s), HEAD + s * len]); } line(P, .019); }
    for (const sd of [-1, 1]) line([[sd * .03, -.14], [sd * .028, .3], [sd * .026, .66]], .015, .9);
    S.star(0, HEAD, .05, .095, .095, .04, '#ffffff', 1, undefined, .3); for (const [y, r] of [[-.17, .036], [-.27, .028], [.15, .032], [.24, .025]]) S.star(y, HEAD - (y < 0 ? .1 : .085) * Math.pow(Math.abs(y) / (y < 0 ? .47 : .4), 2), .05, r, r, .01, '#ffffff', 1, undefined, .3);
    S.star(-.47, HEAD - .1, .012, .05, .05, .012, '#ffffff', 1, undefined, .22); S.star(.4, HEAD - .085, .012, .042, .042, .012, '#ffffff', 1, undefined, .22);
    starHead(S, [SKY], [.62]); S.bar([[-.14, .024], [.66, .022]], SKY, 6);
    { const n = S.count(), ring = Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * TAU), Math.sin(i / 10 * TAU)]), al = a => ring.map(() => a); /* the glove, four fingers round the handle, and the sleeve that fades out behind it */
      for (let f = 0; f < 4; f++) { const z = -.055 + f * .044; S.loft([[-.02, .6], [-.01, 1], [.01, 1], [.02, .6]].map(([o, k]) => ({ y: -.004, z: z + o, uy: 1, uz: 0, w: .062 * k, h: .066 * k })), ring, ['#a9c6f2'], al(.6), true); }
      S.loft([[-.02, .0, .052], [-.12, -.12, .06], [-.21, -.24, .07], [-.29, -.37, .078]].map(([y, z, r]) => ({ y, z, uy: .74, uz: -.67, w: r, h: r })), ring, ['#a9c6f2'], al([.6, .42, .2, 0]), true); }
    return S.light(); })();
  /* one flat four-pointed star, for the chips and the tail (drawn as many copies, turned to the camera) */
  const chip = (() => { const g = new T.BufferGeometry(), v = [], k = []; /* a night-blue star with a bright one lying on it, so it shows against snow and sky as well as in the dark */
    for (const [z, sz, fat, c] of [[0, 1, .3, '#2a3a7c'], [.02, .74, .24, '#ffffff']]) { const R = [], l = C(c); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, r = i % 2 ? fat : sz; R.push([Math.sin(an) * r, Math.cos(an) * r]); } for (let i = 0; i < 8; i++) { const p = R[i], q = R[(i + 1) % 8]; v.push(0, 0, z, q[0], q[1], z, p[0], p[1], z); for (let j = 0; j < 3; j++) k.push(l.r, l.g, l.b); } }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(k), 3)); return g; })();
  return { figure, chip, built, shape, HEAD, FORGED, stars };
})();
