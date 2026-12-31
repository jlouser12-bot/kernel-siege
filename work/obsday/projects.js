/* ---------- home projects: big things to save for, built in stages he pays into ----------
   Own file (upgrades thread), loaded after gkit.js. Nothing here changes anything he owns.
   Josh, 2026-12-30: the game needs "exciting things to look forward to save up for". His stock sells for about 246,000 coin
   against 27,200 of coin costs left, so each project is priced in old bars by the hundred and coin by the thousand.
   PROJECT 1, the observatory: a round house, a turning dome and a long glass, on the west rise of the home island.
   What it does that nothing else does: he looks through the glass (a real view of the real world, steered and zoomed),
   brings any island he has reached close enough to count what stands on it, and sets a sky mark on one: a tall marker over that island that he can
   see from anywhere and fly to. One mark at a time. No lift, no travel, no ore.
   Draws at home: house, scaffold (only until the dome is on), dome, glass: four meshes; the sky mark is a fifth, elsewhere.
   Nothing is told by colour: the mark is a stack of three diamonds, the caption is words. No flash, no dark edge. */
const PROJ = {
  upgrades: [
    { id: 'g_scope1', track: 'project', name: 'Observatory: the round house', desc: 'A round stone house on the west rise of the home island, thick enough to carry a dome. The first of three parts. It will take a great deal of old metal, and it is the first thing on this island built to last.', coin: 5000, mats: { iron: 220, tin: 100, copper: 60 }, fx: { scope: 1 } },
    { id: 'g_scope2', track: 'project', name: 'Observatory: the turning dome', desc: 'A ribbed dome on a ring of star iron rollers, with a slot cut in it for something long. It turns to follow the sun by day.', coin: 9000, mats: { bronze: 110, star_iron: 120, stormsilver: 60 }, needs: 'g_scope1', fx: { scope: 2 } },
    { id: 'g_scope3', track: 'project', name: 'Observatory: the long glass', desc: 'Sunstone and storm crystal ground into lenses and set in a brass tube as long as the cabin. Look through it and every island you have climbed to comes close enough to count the rocks on. Set a mark on one and you will see it from anywhere.', coin: 14000, mats: { sunstone: 70, heart: 60, prism: 40, skyglass: 15 }, needs: 'g_scope2', fx: { scope: 3 } },
  ],
  before: 'g_city',
  spots: [[-22.5, -16.5], [-21, -18], [-22.5, -18]],  // home island local; a search follows if none is clear
  R: 4.2,                 // footprint radius
  eye: 9.8,               // height of the glass above the floor (wall 7.6, dome ring, fork)
  fov: 36,                // field of view through the glass, degrees
  turn: 1.4,              // radians a second when he walks the view round an island
  pitch: [.12, 1.2],      // how low and how high the view can stand over the island
};
/* the on/off line: with window.HELD.observatory 0 or missing this file does nothing at all */
const PROJ_ON = !!(window.HELD && window.HELD.observatory);
if (PROJ_ON) { let at = UPGRADES.findIndex(x => x.id === PROJ.before); if (at < 0) at = UPGRADES.length; for (const u of PROJ.upgrades) { if (UPGRADES.some(x => x.id === u.id)) continue;
    /* "saved so far" is worked out when the catalog asks for the words; by value, coin and bars together */
    const words = u.desc; Object.defineProperty(u, 'desc', { enumerable: true, get() { if (typeof S === 'undefined' || !S || !S.up || S.up[u.id] || (u.needs && !S.up[u.needs])) return words; let got = 0, all = u.coin || 0; got = Math.min(S.coin, all); for (const k in u.mats) { const v = ITEMS[k].price; all += u.mats[k] * v; got += Math.min(have(k), u.mats[k]) * v; } const p = Math.floor(got / all * 100); return `${words} Saved so far: ${'▰'.repeat(Math.floor(p / 10))}${'▱'.repeat(10 - Math.floor(p / 10))} ${p}%.`; } });
    UPGRADES.splice(at++, 0, u); } }
if (PROJ_ON && typeof BASE_STATS !== 'undefined' && BASE_STATS.scope === undefined) BASE_STATS.scope = 0;

const projects = !PROJ_ON ? null : (() => {
  const stage = () => (typeof ST !== 'undefined' && ST.scope) || 0, K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const stoneA = '#9a8f98', stoneB = '#ddd4cd', dark = C('#3d3346'), wood = C('#8d583f'), woodD = C('#6d4440'), brass = C('#d9a441'), brassD = C('#a9772e'), cream = C('#f1e6d2'), copper = C('#b9683f'), glass = C('#cfe9ff'), iron = C('#9aa3b5');
  const R = 3.1, H = 7.6; // wall radius and wall height above the floor

  /* laid stones: single blocks standing a little proud of the wall in four tones, thicker toward the foot, clear of door, windows and buttresses */
  const WIN = [[2.2, 3.2], [3.6, 3.2], [5, 3.2], [1.3, 5.8], [2.9, 5.8], [4.3, 5.8], [5.6, 5.8]], wallR = y => R + .32 * (1 - (y - .4) / H), adiff = (a, b) => Math.abs(((a - b + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI);
  const stones = (() => { const out = [], tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d8cabb']; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 15; row++) { const y = .72 + row * .435; if (y > H - 1.45) break; let a = row % 2 * .14; while (a < 6.2) { const w = .5 + rnd() * .42, da = w / (R + .2); const m = a + da / 2, keep = rnd() < .62 - row * .018; a += da + .035;
      if (!keep || [2.2, 4.5, 6.8].some(b => Math.abs(y - b) < .24) || adiff(m, 0) < .46 && y < 3.9 || WIN.some(([wa, wy]) => adiff(m, wa) < .22 && Math.abs(y - wy) < 1.05) || y < 4.7 && [0, 1, 2, 3, 4, 5].some(i => adiff(m, i * 1.0472 + .52) < .24)) continue;
      out.push(paint(move(new T.BoxGeometry(w, .37, .14), Math.sin(m) * (wallR(y) - .015), y, Math.cos(m) * (wallR(y) - .015), 0, m), C(tone[Math.floor(rnd() * 4)]))); } } return out; })();
  /* a vine up one side of the door: stem and leaves */
  const vine = (() => { const out = []; for (let i = 0; i < 16; i++) { const y = .3 + i * .3, a = .88 + Math.sin(i * .7) * .06, r = wallR(y) + .1; out.push(paint(move(CYL(.03, .035, .36, 5), Math.sin(a) * r, y, Math.cos(a) * r, 0, 0, Math.cos(i * .7) * .3), C('#5a4a34'))); for (const s of [-1, 1]) if (i > 0) out.push(paint(move(new T.OctahedronGeometry(.17 - i * .003), Math.sin(a + s * .07) * (r + .05), y + s * .08, Math.cos(a + s * .07) * (r + .05), s * .5, a, s * .7, 1, .55, .45), C(i % 3 ? '#3f9a6b' : '#5cb87a'))); } return out; })();
  /* --- the round house: a sunk footing, a battered wall with a door and three slit windows, a coping and a roller ring --- */
  const DAY = !!(window.HELD && window.HELD.obsday), HR = H / 15, COLS = 28;
  /* The day he starts it (switch HELD.obsday). Pieces are put in the order they are laid, so a part goes up by showing more of the same shape: nothing is made in play.
     The key of a piece is course x 28 + how far round from the door; last[] are the finishing touches. Walls come first in the shape: while it rises they are left out and wallGeo, single stones, stands in. */
  const inOrder = (list, first, keyOf) => { const g = merge(list), n = list.map(q => (q.index ? q.index.count : q.attributes.position.count) / 3), P = g.attributes.position.array, U = []; let o = 0; const c = V3(), lo = V3(), hi = V3();
    n.forEach((k, i) => { if (i < first) { o += k; return; } lo.set(1e9, 1e9, 1e9); hi.set(-1e9, -1e9, -1e9); for (let v = o * 9; v < (o + k) * 9; v += 3) { lo.min(c.set(P[v], P[v + 1], P[v + 2])); hi.max(c); } const q = keyOf(i, lo, hi); if (typeof q === 'number') U.push({ o, k, q }); else for (let t = 0; t < k; t++) { let x = 0, z = 0; for (let v = 0; v < 3; v++) { x += P[(o + t) * 9 + v * 3]; z += P[(o + t) * 9 + v * 3 + 2]; } U.push({ o: o + t, k: 1, q: q(x, z) }); } o += k; });
    U.sort((a, b) => a.q - b.q); const w = n.slice(0, first).reduce((a, b) => a + b, 0), keys = []; for (const nm of Object.keys(g.attributes)) { const A = g.attributes[nm], a = A.array, s0 = A.itemSize * 3, b = a.slice(); let d = w * s0; for (const u of U) { b.set(a.subarray(u.o * s0, (u.o + u.k) * s0), d); d += u.k * s0; } a.set(b); } let d = w; for (const u of U) { d += u.k; keys.push([u.q, d]); } g.userData.walls = w; g.userData.keys = keys; return g; };
  const upTo = (g, k) => { const K0 = g.userData.keys; let a = 0, b = K0.length; while (a < b) { const m = a + b >> 1; if (K0[m][0] <= k) a = m + 1; else b = m; } return a ? K0[a - 1][1] : g.userData.walls; };
  const round = (x, z) => (Math.atan2(x, z) + 6.2832) % 6.2832;
  /* the wall with a doorway in it: the two columns either side of the door are left out for the first two rows */
  const holed = g => { g = g.toNonIndexed(); const P = g.attributes.position.array, keep = []; for (let t = 0; t < P.length / 9; t++) { let x = 0, y = 0, z = 0; for (let v = 0; v < 3; v++) { x += P[t * 9 + v * 3] / 3; y += P[t * 9 + v * 3 + 1] / 3; z += P[t * 9 + v * 3 + 2] / 3; } if (!(z > 0 && Math.abs(x) < .72 && y < 2.95)) keep.push(t); } const r = new T.BufferGeometry(); for (const nm in g.attributes) { const A = g.attributes[nm], s0 = A.itemSize * 3, b = new Float32Array(keep.length * s0); keep.forEach((t, i) => b.set(A.array.subarray(t * s0, (t + 1) * s0), i * s0)); r.setAttribute(nm, new T.BufferAttribute(b, A.itemSize)); } return r; };
  const LAST = new Set(), last = g => { if (Array.isArray(g)) g.forEach(last); else LAST.add(g); return g; };
  const houseList = [
    paint(DAY ? holed(move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0)) : move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0), grad(stoneA, stoneB, .4, H + 1.5)),
    paint(move(CYL(R - .28, R - .28, H, 28, 1, true), 0, H / 2 + .4, 0, 0, 0, 0, -1, 1, 1), C('#5b4a63')),
    paint(move(rough(CYL(R + .72, R + .9, 3.2, 20), .03, 1.3, 7), 0, -1.2, 0), grad('#6d6470', '#a59ca0', -2.8, .4)),
    paint(move(TOR(R + .06, .16, 8, 32), 0, H + .4, 0, Math.PI / 2), C('#d8d0cc')),
    paint(move(TOR(R - .12, .09, 8, 32), 0, H + .62, 0, Math.PI / 2), iron),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => paint(move(CYL(.1, .1, .16, 8), Math.sin(i * .7854) * (R - .12), H + .62, Math.cos(i * .7854) * (R - .12), 0, i * .7854, 1.5708), brass, .15)),
    /* courses: two thin bands so the wall reads as laid stone */
    paint(move(TOR(R + .24, .05, 6, 32), 0, 2.2, 0, Math.PI / 2), C('#6d6470')), paint(move(TOR(R + .17, .05, 6, 32), 0, 4.5, 0, Math.PI / 2), C('#6d6470')), paint(move(TOR(R + .1, .05, 6, 32), 0, 6.8, 0, Math.PI / 2), C('#6d6470')),
    /* door on +z: frame, leaf, ring handle, three steps */
    ...(DAY ? [] : [paint(move(new T.BoxGeometry(1.5, 2.5, .5), 0, 1.65, R + .08), C('#d8d0cc')), paint(move(new T.BoxGeometry(1.1, 2.2, .52), 0, 1.5, R + .1), woodD), paint(move(new T.BoxGeometry(.05, 2.2, .54), 0, 1.5, R + .1), C('#4a2f30')),
    paint(move(TOR(.1, .025, 6, 12), .3, 1.5, R + .38), brass, .2)]), paint(move(new T.CylinderGeometry(.75, .75, .5, 16, 1, false, Math.PI / 2, Math.PI), 0, 2.88, R + .08, Math.PI / 2), C('#d8d0cc')),
    ...(DAY ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]).map(i => paint(move(new T.BoxGeometry(2 + i * (DAY ? .22 : .5), DAY ? .6 : .2, .5), 0, (DAY ? .1 : .3) - i * .2, R + .5 + i * .45), C(i % 2 && DAY ? '#b1a8ab' : '#a59ca0'))),
    /* slit windows with a warm pane, by shape as well: tall and narrow, with a sill */
    ...[[2.2, 3.2], [3.6, 3.2], [5, 3.2], [1.3, 5.8], [2.9, 5.8], [4.3, 5.8], [5.6, 5.8]].flatMap(([a, wy]) => [paint(move(new T.BoxGeometry(.52, 1.4, .3), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.36, 1.2, .32), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), C('#ffb84d'), 1.25), paint(move(new T.BoxGeometry(.05, 1.2, .36), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.36, .05, .36), Math.sin(a) * (R + .1), wy + .15, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.86, .16, .42), Math.sin(a) * (R + .14), wy + .78, Math.cos(a) * (R + .14), 0, a), C('#e4dcd6')), paint(move(new T.BoxGeometry(.8, .1, .4), Math.sin(a) * (R + .16), wy - .7, Math.cos(a) * (R + .16), 0, a), C('#d8d0cc'))]),
    /* buttresses, laid-stone joints, and a gallery with a rail under the dome */
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .52; return paint(move(new T.BoxGeometry(.7, 4.6, .9), Math.sin(a) * (R + .42), 2.1, Math.cos(a) * (R + .42), -.1, a), grad(stoneA, stoneB, -.5, 5)); }),
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .52; return paint(move(new T.BoxGeometry(.84, .16, 1), Math.sin(a) * (R + .3), 4.45, Math.cos(a) * (R + .3), -.1, a), C('#e4dcd6')); }),
    ...(DAY ? [paint(move(CYL(R + 1.05, R + .75, .16, 28, 1, true), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28, 1, true), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8)), paint(move(new T.RingGeometry(R - .02, R + 1.05, 28, 1), 0, H - .67, 0, -Math.PI / 2), C('#b9b0b4')), paint(move(new T.RingGeometry(R + .5, R + .8, 28, 1), 0, H - .83, 0, Math.PI / 2), C('#8f8790'))] : [paint(move(CYL(R + 1.05, R + .75, .16, 28), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8))]), /* rings and not discs: open to the sky from inside */
    paint(move(TOR(R + .98, .045, 6, 36), 0, H + .1, 0, Math.PI / 2), brassD), paint(move(TOR(R + .98, .03, 6, 36), 0, H - .3, 0, Math.PI / 2), brassD),
    ...Array.from({ length: 18 }, (_, i) => paint(move(CYL(.035, .035, .85, 5), Math.sin(i * .349) * (R + .98), H - .3, Math.cos(i * .349) * (R + .98)), brassD)),
    ...stones, ...last(vine),
    /* the entrance: strap hinges, two lanterns on brackets, a round light over the door */
    ...(DAY ? [] : [.9, 2.1].map(y => paint(move(new T.BoxGeometry(.8, .09, .04), -.12, y, R + .38), iron))),
    /* with the door that opens: jambs and a lintel, and what can be seen from the step: boards, a rug with a cushion, a lamp, a box with a book on it */
    ...(!DAY ? [] : [...[-1, 1].map(q => paint(move(new T.BoxGeometry(.2, 2.5, .66), q * .65, 1.65, R + .02), C('#d8d0cc'))), paint(move(new T.BoxGeometry(1.5, .3, .66), 0, 2.78, R + .02), C('#d8d0cc')),
      paint(move(CYL(R - .3, R - .3, .04, 24), 0, .42, 0), (v, k) => k.copy(wood).lerp(woodD, (Math.floor((v.x + 4) / .42) % 2) * .55)), paint(move(CYL(1.25, 1.25, .03, 20), 0, .45, 0), (v, k) => k.set(Math.hypot(v.x, v.z) > .95 ? '#f1e6d2' : '#6a4a72')), paint(move(rough(new T.SphereGeometry(.34, 10, 7), .02, 2, 3), 0, .55, -.75, 0, 0, 0, 1.25, .42, .8), C('#c86a52')),
      last(paint(move(CYL(.13, .15, .3, 6), .95, .75, -1.3), C('#ffc05a'), 1.7)), last(paint(move(new T.ConeGeometry(.2, .16, 6), .95, .98, -1.3), dark)), paint(move(CYL(.16, .18, .12, 6), .95, .53, -1.3), dark), paint(move(new T.BoxGeometry(.7, .42, .5), -1.05, .65, -1.5, 0, .5), woodD), paint(move(new T.BoxGeometry(.3, .07, .22), -1.05, .9, -1.5, 0, .8), C('#c9a04e'))]),
    ...last([-1, 1].flatMap(s => [paint(move(new T.BoxGeometry(.05, .05, .5), s * 1.02, 2.75, R + .3), dark), paint(move(CYL(.11, .13, .26, 6), s * 1.02, 2.55, R + .5), C('#ffc05a'), 1.5), paint(move(new T.ConeGeometry(.17, .14, 6), s * 1.02, 2.76, R + .5), dark), paint(move(CYL(.13, .13, .04, 6), s * 1.02, 2.4, R + .5), dark)])),
    paint(move(CYL(.3, .3, .54, 18), 0, 3.12, R + .09, Math.PI / 2), C('#ffb84d'), 1.1), paint(move(TOR(.32, .05, 6, 18), 0, 3.12, R + .36), brass, .15),
    /* a brass plate by the door */
    last(paint(move(new T.BoxGeometry(.4, .28, .04), 1.15, 1.9, R + .2, 0, .25), brass, .2)),
  ];
  const TOP = 15 * COLS, FULL = TOP + 60, courseOf = y => (y - .4) / HR; let lastN = 0;
  const houseGeo = !DAY ? merge(houseList) : inOrder(houseList, 2, (i, lo, hi) => { const q = houseList[i]; if (i === 2) return -1; if (LAST.has(q)) return TOP + 34 + 24 * (lastN++ / LAST.size); const cx = (lo.x + hi.x) / 2, cz = (lo.z + hi.z) / 2, ring = Math.hypot(cx, cz) < .6 && hi.x - lo.x > 2; const y = hi.y - lo.y > 1.5 ? hi.y - .9 : lo.y; return clamp(Math.floor(courseOf(y)), 0, 15) * COLS + (ring ? COLS - .5 : round(cx, cz) / 6.2832 * COLS + 1.5); });
  /* --- only while the house rises: a heap of the first stones, the marking string on its pegs, and the wall stone by stone, 30 corners each --- */
  const HEAP = 9, STONE = 30, wallGeo = !DAY ? null : (() => { const tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d8cabb'].map(q => C(q)), out = [], lo = C(stoneA), hi = C(stoneB);
    const slab = p => { const F = [], q = (a, b, c, d) => F.push(...p[a], ...p[b], ...p[c], ...p[a], ...p[c], ...p[d]); /* 0..3 below: outer a, outer b, inner b, inner a; 4..7 the same above */ q(0, 1, 5, 4); q(2, 3, 7, 6); q(4, 5, 6, 7); q(1, 2, 6, 5); q(3, 0, 4, 7); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); return g; };
    for (let i = 0; i < HEAP; i++) { const w = .36, h = .22, d = .24; out.push(paint(slab([[-w, -h, d], [w, -h, d], [w, -h, -d], [-w, -h, -d], [-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]]), tone[i % 4])); }
    const str = []; for (let i = 0; i < 6; i++) { const a = .3 + i * 1.1366, r = R + .66; str.push(paint(move(CYL(.035, .05, 1.5, 5), Math.sin(a) * r, .75, Math.cos(a) * r), woodD)); if (i < 5) { const b = a + 1.1366, n = 4; for (let k = 0; k < n; k++) { const A = lerp(a, b, k / n), B = lerp(a, b, (k + 1) / n), x0 = Math.sin(A) * r, z0 = Math.cos(A) * r, x1 = Math.sin(B) * r, z1 = Math.cos(B) * r; str.push(paint(move(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .035, .035), (x0 + x1) / 2, 1.3, (z0 + z1) / 2, 0, -Math.atan2(z1 - z0, x1 - x0)), C('#fff3df'), .15)); } } }
    const sg = merge(str), sN = sg.attributes.position.count; out.push(sg);
    for (let r = 0; r < 15; r++) for (let c = 0; c < COLS; c++) { const a = c / COLS * 6.2832 + .004, b = (c + 1) / COLS * 6.2832 - .004, y0 = .4 + r * HR, y1 = y0 + HR - .012, gone = r < 5 && (c === 0 || c === COLS - 1), pt = (A, rr, y) => [Math.sin(A) * rr, y, Math.cos(A) * rr], s0 = gone ? 0 : 1, ro = y => wallR(y) + .004; const P = [pt(a, ro(y0), y0), pt(b, ro(y0), y0), pt(b, R - .28, y0), pt(a, R - .28, y0), pt(a, ro(y1), y1), pt(b, ro(y1), y1), pt(b, R - .28, y1), pt(a, R - .28, y1)].map(q => q.map((v, i) => s0 ? v : [0, -1, 0][i])); const t = tone[(r * 5 + c * 3 + (c >> 2)) % 4]; out.push(paint(slab(P), (v, k) => k.copy(lo).lerp(hi, clamp((v.y - .4) / (H + 1.1))).lerp(t, .3))); }
    const g = merge(out); g.userData = { noWeld: true, string: HEAP * STONE, stones: HEAP * STONE + sN, rest: g.attributes.position.array.slice() }; g.computeBoundingSphere(); g.boundingSphere.radius += 3; return g; })();
  /* the door leaf, hung on its left edge */
  const doorGeo = !DAY ? null : merge([paint(move(new T.BoxGeometry(1.08, 2.2, .09), .54, 0, 0), (v, k) => k.copy(woodD).lerp(wood, (Math.floor((v.x + .01) / .27) % 2) * .5)), ...[-.62, .62].map(y => paint(move(new T.BoxGeometry(.82, .09, .13), .43, y, 0), iron)), ...[-1, 1].map(q => paint(move(TOR(.1, .025, 6, 12), .88, 0, q * .08), brass, .2))]);
  /* --- scaffold: poles, two walkways and a ladder; stands until the dome is on --- */
  const scafList = [
    ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * 1.047 + .5, x = Math.sin(a) * (R + 1.2), z = Math.cos(a) * (R + 1.2); return [paint(move(CYL(.06, .08, H + 2.2, 6), x, (H + 2.2) / 2 - .4, z, 0, 0, Math.sin(i) * .03), wood)]; }),
    ...[2.4, 4.6, 6.8].flatMap(y => [0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .5 + .5236; return paint(move(new T.BoxGeometry(2 * (R + 1.2) * .54, .07, .6), Math.sin(a) * (R + 1.02), y, Math.cos(a) * (R + 1.02), 0, a), i % 2 ? wood : woodD); })),
    paint(move(new T.BoxGeometry(.06, 7, .06), R + 1.62, 3.3, -.3, 0, 0, .09), woodD), paint(move(new T.BoxGeometry(.06, 7, .06), R + 1.62, 3.3, .3, 0, 0, .09), woodD),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => paint(move(new T.BoxGeometry(.05, .05, .6), R + 1.34 + i * .045, .4 + i * .5, 0), wood)),
    /* a hoist arm with a block of stone on a rope */
    paint(move(new T.BoxGeometry(.1, .1, 2.6), 0, H + 1.6, R + .6), woodD), paint(move(CYL(.015, .015, 2.4, 4), 0, H + .4, R + 1.7), cream), paint(move(new T.BoxGeometry(.5, .4, .5), 0, H - 1, R + 1.7, 0, .4), C('#b9b0b4')),
  ];
  const scafGeo = !DAY ? merge(scafList) : inOrder(scafList, 0, (i, lo) => i < 6 ? 12 + i * 3 : i < 24 ? Math.max(1, courseOf(lo.y) - 1.4) * COLS + (i % 6) * 4 : i < 39 ? COLS + i : COLS * 6 + i);
  /* --- the dome: ribbed shell with a slot on +z, an inner skin so it is never see-through, a finial --- */
  const SLOT = .46, DR = R + .12;
  const domeList = [
    paint(move(new T.SphereGeometry(DR, 30, 12, Math.PI / 2 + SLOT / 2, Math.PI * 2 - SLOT, 0, Math.PI / 2), 0, 0, 0), grad('#d9cdb8', '#f6eedd', 0, DR)),
    paint(move(new T.SphereGeometry(DR - .08, 30, 12, Math.PI / 2 + SLOT / 2, Math.PI * 2 - SLOT, 0, Math.PI / 2), 0, 0, 0, 0, 0, 0, -1, 1, 1), C('#4a3d52')),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = SLOT / 2 + .12 + i * (Math.PI * 2 - SLOT - .24) / 8; return paint(move(new T.TorusGeometry(DR + .02, .06, 6, 16, Math.PI / 2), 0, 0, 0, 0, a - Math.PI / 2, 0), copper); }),
    paint(move(TOR(DR + .03, .13, 8, 36), 0, .06, 0, Math.PI / 2), copper), paint(move(TOR(DR * .5, .05, 6, 28), 0, DR * .868, 0, Math.PI / 2), copper),
    /* slot cheeks: two brass rails up either side of the opening */
    ...[-1, 1].map(s => paint(move(new T.TorusGeometry(DR + .03, .07, 6, 16, Math.PI / 2 - .12), 0, 0, 0, 0, -Math.PI / 2 + s * (SLOT / 2 + .03), 0), brass, .12)),
    paint(move(CYL(.07, .1, .9, 8), 0, DR + .3, -.5), brass, .15), paint(move(ICO(.17, 1), 0, DR + .85, -.5), brass, .25),
    /* a small weather arrow on the finial, a shape and not a colour */
    paint(move(new T.BoxGeometry(.9, .04, .04), 0, DR + .55, -.5), brassD), paint(move(new T.ConeGeometry(.1, .25, 4), .5, DR + .55, -.5, 0, 0, -1.5708), brassD),
  ];
  /* ring first, then shell and ribs round from the slot, the second band, the rails of the slot, the weather arrow */
  const domeGeo = !DAY ? merge(domeList) : inOrder(domeList, 0, (i, lo, hi) => i < 2 ? (x, z) => .3 + round(x, z) : i < 11 ? .3 + round((lo.x + hi.x) / 2, (lo.z + hi.z) / 2) - .1 : i === 11 ? .01 : 6.62 + (i - 12) * .05);
  /* --- the long glass: tube along +z, pivot at the origin --- */
  const tubeGeo = merge([
    paint(move(CYL(.34, .42, 4.6, 18), 0, 0, .9, Math.PI / 2), grad('#c9973a', '#e6b855', -.4, .4)),
    paint(move(CYL(.5, .5, .5, 18), 0, 0, 3.2, Math.PI / 2), brassD), paint(move(CYL(.44, .44, .06, 18), 0, 0, 3.47, Math.PI / 2), glass, .35),
    ...[-.9, .4, 1.9].map(z => paint(move(TOR(.43 - (z + 1) * .012, .045, 6, 20), 0, 0, z), copper)),
    paint(move(CYL(.2, .26, .7, 12), 0, 0, -1.7, Math.PI / 2), dark), paint(move(CYL(.13, .13, .08, 12), 0, 0, -2.06, Math.PI / 2), glass, .25),
    /* finder scope and focus wheel */
    paint(move(CYL(.07, .09, 1.5, 10), .3, .42, .3, Math.PI / 2), brassD), paint(move(CYL(.16, .16, .08, 12), -.48, 0, -.9, 0, 0, Math.PI / 2), copper), paint(move(TOR(.16, .03, 6, 14), -.52, 0, -.9, 0, Math.PI / 2), brass, .1),
    /* trunnions */
    paint(move(CYL(.12, .12, 1.5, 10), 0, 0, 0, 0, 0, Math.PI / 2), iron),
  ]);
  /* the fork the glass sits in turns with the dome, so it is part of a small fourth piece merged into the tube's parent */
  const forkGeo = merge([paint(move(new T.BoxGeometry(.16, 1.7, .3), -.7, -.85, 0), iron), paint(move(new T.BoxGeometry(.16, 1.7, .3), .7, -.85, 0), iron), paint(move(CYL(.5, .7, .5, 14), 0, -1.9, 0), dark), paint(move(new T.BoxGeometry(1.56, .16, .3), 0, -1.65, 0), iron)]);
  /* --- the sky mark: three diamonds on a hair line --- */
  const markGeo = (() => { const sh = [0, 1, 2].map(i => { const w = .62 - i * .12, h = .95 - i * .16, y = i * 1.75; return [w, h, y]; }), tri = (w, h, y, z) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, y + h, z, -w, y, z, w, y, z, -w, y, z, 0, y - h, z, w, y, z], 3)); g.computeVertexNormals(); return g; };
    return merge([...sh.map(([w, h, y]) => paint(tri(w + .17, h + .24, y, 0), C('#2a1c38'))), ...sh.map(([w, h, y]) => paint(tri(w, h, y, .02), C('#fff3cf')))]); })();

  const G = new T.Group(), mk = geo => { const m = new T.Mesh(geo, MAT.prop); m.castShadow = true; m.receiveShadow = true; m.visible = false; return m; };
  const mHouse = mk(houseGeo), mScaf = mk(scafGeo), domeG = new T.Group(), mDome = mk(domeGeo), pivot = new T.Group(), mTube = mk(tubeGeo), mFork = mk(forkGeo), mMark = new T.Mesh(markGeo, new T.MeshBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, fog: false, transparent: true, side: T.DoubleSide }));
  pivot.add(mTube); domeG.add(mDome); domeG.position.y = H + .6; G.add(mHouse, mScaf, domeG); G.visible = false; scene.add(G);
  const mWall = DAY ? mk(wallGeo) : null, mDoor = DAY ? mk(doorGeo) : null; if (DAY) { mDoor.position.set(-.54, 1.5, R + .24); mDoor.castShadow = false; G.add(mWall, mDoor); }
  /* the fork is merged with the house side of things by parenting to the dome group but not the pivot */
  mFork.position.y = PROJ.eye - (H + .6); pivot.position.y = PROJ.eye - (H + .6); domeG.add(mFork, pivot); mMark.visible = false; mMark.renderOrder = 50; mMark.frustumCulled = false; scene.add(mMark);
  const at = { x: 0, y: 0, z: 0, yaw: 0, ok: false }, col = { x: 0, z: 0, r: R + .5, top: 0 }; let colOn = false;
  const solid = v => { if (v === colOn) return; colOn = v; if (v) colliders.push(col); else { const i = colliders.indexOf(col); if (i >= 0) colliders.splice(i, 1); } };

  function find() {
    const Rr = PROJ.R, cand = [...PROJ.spots]; for (let r = 23; r >= 12; r -= 2) for (let i = 0; i < 24; i++) cand.push([Math.sin(i * .2618 + 3.6) * r, Math.cos(i * .2618 + 3.6) * r]);
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; let lo = y, hi = y, bad = false;
      for (let i = 0; i < 12; i++) { const h = main.at(x + Math.sin(i * .5236) * Rr, z + Math.cos(i * .5236) * Rr); if (h < -100) { bad = true; break; } lo = Math.min(lo, h); hi = Math.max(hi, h); } if (bad || hi - lo > 1.7) continue;
      if (colliders.some(c => c !== col && Math.hypot(c.x - x, c.z - z) < c.r + Rr + .8) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < Rr + 1.2) || stations.some(s => s.id !== 'scope' && Math.hypot(s.x - x, s.z - z) < (s.r || 2) + Rr + .4) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + Rr + 2 || streamDist(x, z) < Rr + 2))) continue;
      Object.assign(at, { x, z, y: lo + (DAY ? .75 : .15) /* the ground rises inside the ring: the floor has to lie above it, or grass looks out of the door */, ok: true }); break; }
    if (!at.ok) { const [lx, lz] = PROJ.spots[0]; Object.assign(at, { x: main.x + lx, z: main.z + lz, y: main.at(main.x + lx, main.z + lz), ok: true }); }
    /* the door looks toward the cabin, turned just enough that no tree stands in front of it */
    { const h = Math.atan2(HOME.x + main.x - at.x, HOME.z + main.z - at.z); at.yaw = h; for (let k = 0; k < 17; k++) { const a = h + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2, gx = at.x + Math.sin(a) * 6, gz = at.z + Math.cos(a) * 6, gy = main.at(gx, gz);
        if (gy < -100 || Math.abs(gy - at.y) > 2 || canopies.some(c => { const d = Math.hypot(c.x - at.x, c.z - at.z); return d < 14 && adiff(Math.atan2(c.x - at.x, c.z - at.z), a) < Math.asin(Math.min(1, (c.r * .8 + .6) / d)); })) continue; at.yaw = a; break; } } } /* where it stands; the builders' plot asks for it on the title screen too */
  function place() { find(); G.position.set(at.x, at.y, at.z); G.rotation.y = at.yaw; Object.assign(col, { x: at.x, z: at.z, top: at.y + H + 4, y0: at.y - 3, y1: at.y + H + 4 }); /* it had no y0 and y1, so the wall never stopped him: he could walk through the house */
    stations.push({ id: 'scope', name: 'Observatory', x: at.x + Math.sin(at.yaw) * (R + 1.6), z: at.z + Math.cos(at.yaw) * (R + 1.6), y: at.y, r: 2.2, hidden: () => stage() < 1,
      prompt: () => DAY && (rising() || stage() < 3) ? dayPrompt() : stage() >= 3 ? 'Look through the long glass' : stage() === 2 ? 'Observatory: the dome is on. It wants its glass' : 'Observatory: the round house stands. It wants a dome',
      use: () => { if (DAY && (rising() || stage() < 3)) return dayUse(); if (stage() >= 3) enter(); else toast(stage() === 2 ? 'The dome turns on its rollers above you, and there is a fork in the middle of the floor waiting for something long. The last part is under Great works at the workbench.' : 'Bare stone, open to the sky, and a ring of rollers around the top of the wall. The next part is under Great works at the workbench.', 7000); } });
  }

  /* ---------- looking through the glass ----------
     Home is the lowest island, so a straight line of sight only ever shows the underside of the others. The glass instead
     brings one island close: the view hangs above and beside it and he walks it round. Left and right step through the
     islands of one sky, up and down change sky. Only skies he has stood in are offered. */
  const view = { on: false, yaw: .8, pit: .55, zoom: .35, el: null, cap: '', isle: null, capT: 0, fov0: 50, list: [], si: 0, ii: 0, f: V3(), d: 40, snap: true }, eye = V3(), qv = V3();
  const store = () => S.proj || (S.proj = { mark: '' });
  const SKY = [['main', 'Home', null], ['east', 'Home', null], ['spire', 'Home', null], ['reef', 'The canyon reefs', 'reef'], ['belt', 'The storm belt', 'belt'], ['crest', 'The crystal heights', 'crest'], ['frost', 'The frost crown', 'frost'], ['ruin', 'The sunken ruins', 'ruin'], ['ember', 'Ember drift', 'ember'], ['quiet', 'The quiet sky', 'quiet']];
  /* which islands he has stood on: the roads keep it in S.seen, this file keeps it for the rest from now on; nothing he has not reached is ever offered or hinted at */
  const been = id => { if (store().been && store().been[id]) return true; if (S.seen[id]) return true; if (/^(main|east|spire|reef\d|belt\d|crest\d|frost1|ruin1|ember1|quiet1)$/.test(id)) return true; return (id === 'frost3' && !!S.seen.c6) || (id === 'frost4' && !!S.seen.c7) || (id === 'frost5' && !!S.seen.c8); };
  function build() { const by = new Map(); for (const id in ISLES) { const I = ISLES[id], sk = SKY.find(k => id.startsWith(k[0])); if (!sk || (sk[2] && !S.stats[sk[2]]) || (I.group && I.group.visible === false) || !been(id)) continue; if (!by.has(sk[1])) by.set(sk[1], []); by.get(sk[1]).push(id); }
    view.list = [...by.entries()].map(([name, ids]) => ({ name, ids: ids.map(id => [id, nodes.some(n => n.isle === id && !n.d.dig && n.d.regrow < 1e8 && nodeOpen(n)) ? 0 : 1, ISLES[id].y]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]) })); }
  const cur = () => { const L = view.list[view.si]; return L ? L.ids[view.ii] : null; };
  function ui() { if (view.el) return view.el; const e = document.createElement('div'); e.id = 'scopehud'; e.style.cssText = 'position:fixed;inset:0;pointer-events:none;display:none;z-index:6;font:600 16px/1.4 system-ui,sans-serif;color:#fff6e0';
    e.innerHTML = '<svg viewBox="-50 -50 100 100" style="position:absolute;left:50%;top:46%;width:86vmin;height:86vmin;transform:translate(-50%,-50%)"><circle r="49" fill="none" stroke="#fff6e0" stroke-width=".25" opacity=".8"/><path d="M-49 0h-3M49 0h3M0 -49v-3M0 49v3" stroke="#fff6e0" stroke-width=".4" fill="none"/></svg><div id="scopecap" style="position:absolute;left:50%;top:5%;transform:translateX(-50%);text-align:center;background:#241a2ee6;border-radius:14px;padding:10px 22px;max-width:70vw"></div><div id="scopehelp" style="position:absolute;left:50%;bottom:5%;transform:translateX(-50%);text-align:center;font-weight:500;font-size:14px;background:#241a2ecc;border-radius:10px;padding:7px 16px;white-space:nowrap"></div>';
    const st = document.createElement('style'); st.textContent = 'body.scope #ui > *:not(#toast):not(#panel){visibility:hidden}body.scope #hud,body.scope #prompt,body.scope #goal,body.scope #guide{visibility:hidden}'; document.head.appendChild(st);
    document.body.appendChild(e); return view.el = e; }
  function enter() { if (view.on || state.panel) return; build(); if (!view.list.length) return; view.on = true; state.panel = 'scope'; document.body.classList.add('scope'); const m = store().mark; view.si = Math.min(view.si, view.list.length - 1); view.ii = Math.min(view.ii, view.list[view.si].ids.length - 1);
    if (m) view.list.forEach((L, a) => { const b = L.ids.indexOf(m); if (b >= 0) { view.si = a; view.ii = b; } }); else if (view.si === 0 && view.ii === 0 && view.list.length > 1) { view.si = view.list.length - 1; view.ii = 0; }
    side(); view.snap = true; view.fov0 = camera.fov; ui().style.display = 'block'; view.capT = 0; view.cap = '';
    document.getElementById('scopehelp').textContent = state.pad ? 'Left stick: next island, next sky · Right stick: walk round · RT / LT: closer / wider · A: sky mark · B: step back' : 'Arrows: next island, next sky · Q / E: walk round · W / S: closer / wider · Enter: sky mark · Esc: step back';
    sfx('ui'); if (!S.seen.projScope) { S.seen.projScope = 1; Save.dirty = true; toast('Every island you have climbed to, brought close. Set the sky mark on one and you will see it from anywhere.', 7000); } }
  function lie() { if (view.on || state.panel) return; view.on = view.up = true; state.panel = 'scope'; document.body.classList.add('scope'); view.fov0 = camera.fov; view.yaw = at.yaw + Math.PI; view.lift = stage() >= 2 ? .72 : 1.3; ui().style.display = 'block'; ui().firstChild.style.display = document.getElementById('scopecap').style.display = 'none'; document.getElementById('scopehelp').textContent = state.pad ? 'Right stick: look around · B: get up' : 'Q / E: look around · W / S: up and down · Esc: get up'; sfx('ui', .7); if (!S.seen.projLie) { S.seen.projLie = 1; Save.dirty = true; toast(stage() >= 2 ? 'The dome turns with you, and the slot shows one strip of sky at a time.' : 'Stone all round, and the whole sky in the middle. Come back when it is dark.', 6000); } }
  function leave() { if (!view.on) return; if (view.up) { view.up = false; ui().firstChild.style.display = document.getElementById('scopecap').style.display = ''; view.yaw = .8; } view.on = false; if (state.panel === 'scope') state.panel = null; document.body.classList.remove('scope'); ui().style.display = 'none'; camera.fov = view.fov0; camera.updateProjectionMatrix(); sfx('ui'); }
  /* the menu system sees the panel name 'scope': it must draw nothing for it, and its buttons are ours */
  const wrapUI = () => { const o = UI.open.bind(UI), c = UI.close.bind(UI), r = UI.render.bind(UI), i = UI.input.bind(UI);
    UI.close = function () { if (view.on) return leave(); return c(); }; UI.render = function () { if (state.panel === 'scope') return; return r(); };
    UI.open = function (k) { if (view.on) leave(); return o(k); };
    UI.input = function (inp) { if (!view.on) return i(inp); if (view.up) { if (inp.b) leave(); return; } const L = view.list[view.si]; if (inp.b) return leave(); if (inp.a) return setMark();
      if (inp.left || inp.right) { view.ii = (view.ii + (inp.right ? 1 : L.ids.length - 1)) % L.ids.length; sfx('ui'); view.cap = ''; side(); }
      if (inp.up || inp.down) { const n = clamp(view.si + (inp.up ? 1 : -1), 0, view.list.length - 1); if (n !== view.si) { view.si = n; view.ii = 0; sfx('ui'); view.cap = ''; side(); } } }; };
  /* come at each island from its clearest side, so a neighbour does not fill the glass */
  function side() { const id = cur(), I = ISLES[id]; if (!I) return; const d = (I.R || 8) * 2.4 + 18, cp = Math.cos(view.pit), y = I.y + Math.sin(view.pit) * d; let best = -1, by = view.yaw;
    for (let k = 0; k < 12; k++) { const a = view.yaw + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * .5236; let clear = 1e9; for (const f of [.45, .75, 1]) { const x = I.x + Math.sin(a) * cp * d * f, z = I.z + Math.cos(a) * cp * d * f, yy = I.y + (y - I.y) * f; for (const o in ISLES) { if (o === id) continue; const O = ISLES[o]; clear = Math.min(clear, Math.hypot(O.x - x, (O.y + 3 - yy) * .8, O.z - z) - (O.R || 8)); } } clear = Math.min(clear, 16) - k * .15; if (clear > best) { best = clear; by = a; } }
    view.yaw = by; }
  function caption() { const id = cur(); view.isle = id; if (!id) return; const L = view.list[view.si], kinds = {}; let up = 0, all = 0;
    for (const n of nodes) if (n.isle === id && !n.d.dig && n.d.regrow < 1e8 && nodeOpen(n)) { all++; if (n.alive) { up++; const nm = ITEMS[n.d.item] ? ITEMS[n.d.item].name : n.d.name; kinds[nm] = (kinds[nm] || 0) + 1; } }
    const t = `<b style="font-size:19px">${L.name}</b> <span style="opacity:.8;font-weight:500">island ${view.ii + 1} of ${L.ids.length}</span>` + (all ? `<br>${up} of ${all} rocks standing` + (up ? `<span style="font-weight:500">: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(', ')}</span>` : '') : '<br><span style="font-weight:500">No rocks here</span>') + (store().mark === id ? '<br>◆ Your sky mark is here' : '');
    if (t !== view.cap) { view.cap = t; document.getElementById('scopecap').innerHTML = t; } }
  function setMark() { const id = cur(); if (!id) return; const st = store(); st.mark = st.mark === id ? '' : id; Save.dirty = true; sfx('ding', 1.5, .6); view.cap = ''; toast(st.mark ? 'Sky mark set. Three diamonds stand over it now, wherever you are.' : 'Sky mark taken down.', 3600); }

  /* ---------- the day he starts it, and the two after (switch HELD.obsday) ----------
     What he paid for is his at once (the save says so as before). S.proj.rise = { n, p }: part n is going up, p from 0 to 1. No entry: everything he owns stands. Without this switch the entry is not read.
     It rises while he plays, wherever he is; faster when he is near, faster still when he watches, and he can lay stones himself. */
  const D = { T: 0, k: 0, heap: null, ferry: 0, skye: 0, skyeT: 0, door: 0, doorV: 0, saved: 0, drop: 0, asked: false, lay: 0, who: null, anim: 0, wallAt: -1, was: -1 };
  const SECS = [0, [210, 95, 62], [130, 70, 45], [40, 7, 7]], R0 = () => S.proj && S.proj.rise, rising = () => { const r = R0(); return r && r.n <= stage() ? r.n : 0; }, gap = V3();
  const dist = () => Math.hypot(hero.pos.x - at.x, hero.pos.z - at.z), close = d => dist() < d && Math.abs(hero.pos.y - at.y) < 25, W3 = (x, y, z) => gap.set(at.x + Math.cos(at.yaw) * x + Math.sin(at.yaw) * z, at.y + y, at.z - Math.sin(at.yaw) * x + Math.cos(at.yaw) * z);
  const dayPrompt = () => { const n = rising(), r = R0(); return n === 1 ? r.p * FULL < TOP ? `Lend a hand: lay stones (course ${Math.min(15, Math.floor(r.p * FULL / COLS) + 1)} of 15)` : 'Lend a hand: hang the lamps' : n === 2 ? `Lend a hand with the dome (${Math.min(9, Math.floor(r.p * 9.6))} of 9 ribs)` : n === 3 ? 'The long glass is going in' : stage() === 2 ? 'Lie down under the dome and look up' : 'Lie down in the round house and look up'; };
  const dayUse = () => { const n = rising(), r = R0(); if (!n) return lie(); if (n === 3 || D.lay > 0 || D.skye === 2) return; D.lay = .32; D.push = (D.push || 0) + (n === 1 ? 7 / FULL : .03); sfx('clink', .8 + Math.random() * .2, .7); };
  /* ring of small round stops while the middle is still open, one big one as before when it is not */
  const ring = DAY ? Array.from({ length: 15 }, (_, i) => ({ a: .42 + i * .3893, x: 0, z: 0, r: .5, y0: 0, y1: 0 })) : []; let ringOn = false;
  const ringed = (v, top) => { if (v) for (const c of ring) c.y1 = at.y + top; if (v === ringOn) return; ringOn = v; if (v) for (const c of ring) { const w = W3(Math.sin(c.a) * R, 0, Math.cos(c.a) * R); c.x = w.x; c.z = w.z; c.y0 = at.y - 2; colliders.push(c); } else for (const c of ring) { const i = colliders.indexOf(c); if (i >= 0) colliders.splice(i, 1); } };
  /* write one stone of the wall mesh: from its resting place, moved; or folded to a point */
  const put = (i0, dx, dy, dz, show = true, turn = 0) => { const a = wallGeo.attributes.position, r = wallGeo.userData.rest, c = Math.cos(turn), s = Math.sin(turn); for (let v = i0; v < i0 + STONE; v++) { const x = r[v * 3], z = r[v * 3 + 2]; a.array[v * 3] = show ? x * c + z * s + dx : 0; a.array[v * 3 + 1] = show ? r[v * 3 + 1] + dy : -1; a.array[v * 3 + 2] = show ? z * c - x * s + dz : 0; } if (a.addUpdateRange) a.addUpdateRange(i0 * 3, STONE * 3); a.needsUpdate = true; };
  const heapAt = i => { const row = i < 5 ? 0 : i < 8 ? 1 : 2, j = i < 5 ? i : i < 8 ? i - 5 : 0, x = R + 2.6 + (j % 2 ? .3 : -.3) * (row ? .5 : 1), z = 1.2 - j * .56 - row * .3; return [x, z, row]; };
  const heapY = () => { if (D.hy === undefined) { const w = W3(R + 2.6, 0, .4); const h = main.at(w.x, w.z); D.hy = h > -100 ? h - at.y : 0; } return D.hy; };
  const berth = () => typeof skiff !== 'undefined' && ST.skiff && S.barge && S.barge.mode === 'home';
  const FLY = 8, HOVER = 5.4;
  function ferry(dt) { /* the barge brings the first stones: only while it lies at home; called away, it goes, and the stones not yet unloaded are set down at once */
    if (!D.ferry) return; D.T += dt; const T0 = D.T, g = skiff.grp.position, b = S.barge; if (D.ferry === 1) { if (!berth()) { D.ferry = 0; skiff.ferry = null; D.heap = 99; return; } const e = smooth(0, FLY, T0) * (1 - smooth(FLY + HOVER, FLY * 2 + HOVER, T0)), w = W3(R + 3.6, 0, .2), h = heapY(); if (!skiff.ferry) skiff.ferry = V3(); skiff.ferry.set((w.x - b.t[0]) * e, (at.y + h + 2.3 - b.t[1]) * e + Math.sin(Math.min(1, e) * Math.PI) * 8.5, (w.z - b.t[2]) * e);
      if (T0 > FLY * 2 + HOVER) { D.ferry = 0; skiff.ferry = null; } }
    for (let i = 0; i < HEAP; i++) { const t0 = FLY + .5 + i * .42, [x, z, row] = heapAt(i), y = heapY() + .22 + row * .44; if (T0 > t0 + .7) { if (D.set <= i) { D.set = i + 1; put(i * STONE, x, y, z, true, i * .7); if (close(35)) sfx('drop', .8 + i * .03, .35); const w = W3(x, y, z); gkit.puff(w.x, w.y - .2, w.z, .5, .8, 0, .3, 0); } continue; }
      const dx = g.x - at.x, dz = g.z - at.z, c = Math.cos(at.yaw), s = Math.sin(at.yaw), bx = c * dx - s * dz + (i % 3 - 1) * .45, bz = s * dx + c * dz + (Math.floor(i / 3) - 1) * .4, by = g.y - at.y + .5, k = clamp((T0 - t0) / .7); put(i * STONE, lerp(bx, x, k), lerp(by, y, k * k) + Math.sin(k * Math.PI) * .6, lerp(bz, z, k), true, i * .7 * k); } }
  function skye(dt, r) { /* Skye thinks the first course was laid for him. Only what his own file offers to others is used: where he is to wander, and what he does there */
    const g = typeof griffin !== 'undefined' && griffin; if (D.skye === 3 || !g || !g.pos || !S.griffin || !S.griffin.born || S.griffin.stay) return false; const c = g.pos, d = Math.hypot(c.x - at.x, c.z - at.z), hd = dist(), nest = typeof roost !== 'undefined' && roost && roost.r; if (nest && hd < 12.5) nest.cd = Math.max(nest.cd || 0, 12); /* not to bed just now */
    if (D.waited > 75) { if (D.skye > 0) { g.roam = null; g.workT = 0; } D.skye = 3; return false; } /* all told, whatever happens: nothing holds the house up for longer */
    let hold = false; if (D.skye === 0) { if (r.p * FULL > COLS * 2.4 && hd < 12 && d < 40) { hold = true; /* he is about: the masons wait a moment for him */ if ((D.hold = (D.hold || 0) + dt) > 14) { D.skye = 3; return false; } }
      if (r.p * FULL < COLS || !['follow', 'point', 'nest'].includes(g.mode) || !hero.grounded || hd > 11 || hd < R + .8 || d > 34 || g.act) return hold; if (window.stage && !window.stage.ask('foundation', { w: 1, on: () => D.skye === 1 || D.skye === 2 })) return false; D.skye = 1; D.skyeT = 0; g.mode = 'follow'; }
    g.senseCd = Math.max(g.senseCd || 0, 25);
    D.skyeT += dt; const off = () => { D.skye = 3; g.roam = null; g.workT = 0; g.act = ''; g.idle = 0; };
    if (g.mode !== 'follow' && D.skye === 1) { D.skye = 0; return false; } /* something of his own came first: again later, if there is still time */
    if (g.mode !== 'follow' || hd > 12.3 || D.skyeT > 45) { off(); return false; }
    /* first to the open doorway, then in */ const door = W3(0, 0, R + 1.3), inside = d < R - .9; D.no = g.roam ? 0 : (D.no || 0) + dt; if (D.no > 4) { D.skye = 3; return false; } /* hungry, or busy with something of his own */ g.workT = 4;
    if (D.skye === 1) { const near = inside || D.in || Math.hypot(c.x - door.x, c.z - door.z) < 1.1; D.in = near; g.roam = near ? { x: at.x, z: at.z, t: 9, st: 0, fast: true } : { x: door.x, z: door.z, t: 9, st: 0, fast: true }; if (d < .9) { D.skye = 2; D.skyeT = 0; sfx('ui', .6, .4); toast((S.griffin.name || 'Skye') + ' has sat down in the middle of it. Walk up to him if you want a house there.', 6000); } else if (D.skyeT > 20) { off(); return false; } return D.skyeT > 1; }
    g.roam = { x: at.x, z: at.z, t: 9, st: 1 }; g.act = 'preen'; g.actT = 1; if (hd < R + 1.6 && D.skyeT > 1.2 || D.skyeT > 24) { off(); if (g.voice) g.voice('peep', 1.2); for (let i = 0; i < 6; i++) { const a = i * 1.05; gkit.puff(at.x + Math.sin(a) * .7, at.y + .5, at.z + Math.cos(a) * .7, .6, .9, Math.sin(a), .4, Math.cos(a)); } return false; } return true; }
  function begin(n) { store().rise = { n, p: 0 }; Save.dirty = true; Object.assign(D, { T: 0, k: 0, set: 0, skye: n === 1 ? 0 : 3, skyeT: 0, hold: 0, waited: 0, in: false, heap: null, ferry: 0, hello: true, push: 0 }); }
  function hello(n) { D.hello = false; if (n !== 1) { sfx('stage', 1.06, .8); return; }
    if (berth() && close(90)) { D.ferry = 1; for (let i = 0; i < HEAP; i++) put(i * STONE, 0, 0, 0, false); } else D.heap = 99; sfx('stage', 1.06, .8);
    if (window.Merchant && !Merchant.leg) D.hoot = 6; /* the ship that circles home has seen the strings */
}
  function finish(n) { delete S.proj.rise; D.skye = 3; Save.dirty = true; D.doorV = 0; const near = close(45); if (skiff_()) skiff.ferry = null;
    if (near) { sfx('project', n === 3 ? 1 : 1.05, n === 3 ? 1 : .8); const k = K(); if (n === 1) for (const q of [-1, 1]) { const w = W3(q * 1.02, 2.55, R + .5); k.burst(w.x, w.y, w.z, brass, 9, 1.6, .06, 1.2); } else { const w = W3(0, n === 2 ? H + 4 : PROJ.eye, 0); k.burst(w.x, w.y, w.z, brass, 22, 4, .08, 1.6); } }
    if (n === 1) toast('The round house stands, and the lamps are lit. The door is on the latch.', 6500); else if (n === 2) toast('The dome is on. It turns with the sun by day, and with you when you lie under it.', 6500); if (stage() > n) begin(n + 1); }
  const skiff_ = () => typeof skiff !== 'undefined' && skiff;
  /* every frame. Gives back how many parts stand, for the rest of this file */
  function day(t, dt) {
    const s = stage(); if (D.who !== S) { D.who = S; D.was = s; D.skye = 3; D.heap = 99; D.ferry = 0; D.wallAt = -1; if (skiff_()) skiff.ferry = null; }
    if (s > D.was && s > 0 && !R0()) begin(D.was + 1); D.was = s; const n = rising(), r = R0(), stood = n ? n - 1 : s, on = s > 0;
    if (G.visible !== on) G.visible = on; if (!on) { solid(false); ringed(false); return 0; } mHouse.visible = true;
    D.lay -= dt; let k = 0;
    if (n && !state.panel) { if (D.hello) hello(n); const near = close(30); let look = false; if (near) { camera.getWorldDirection(gap); const x = at.x - camera.position.x, z = at.z - camera.position.z; look = (x * gap.x + z * gap.z) / (Math.hypot(x, z) * Math.hypot(gap.x, gap.z) + .001) > .72; }
      if (D.hoot > 0 && (D.hoot -= dt) <= 0) { sfx('fanfare', .5, .22); }
      if (n === 1) { ferry(dt); if (D.heap === 99) { D.heap = 1; for (let i = 0; i < HEAP; i++) { const [x, z, row] = heapAt(i); put(i * STONE, x, heapY() + .22 + row * .44, z, true, i * .7); } D.set = HEAP; } }
      const wait = n === 1 && (D.ferry && D.set < 2 || skye(dt, r) && (D.waited += dt) > 0 || r.p * FULL > COLS * 2.6 && dist() < R + .9 && Math.abs(hero.pos.y - at.y) < 4 /* he stands inside: nobody is walled in */);
      if (!wait) { const add = Math.min(D.push || 0, dt * (n === 1 ? .055 : .12)); D.push = Math.max(0, (D.push || 0) - add); r.p = Math.min(1, r.p + dt / SECS[n][near ? look ? 2 : 1 : 0] + add); if ((D.saved -= dt) < 0) { D.saved = 6; Save.dirty = true; } } }
    if (n === 1) k = r.p * FULL;
    /* what is shown of each part */
    const g = mHouse.geometry; if (n === 1) { const a = g.userData.walls * 3; g.setDrawRange(a, Math.max(0, upTo(g, k) * 3 - a)); lay(k, dt); const sc = scafGeo; sc.setDrawRange(0, upTo(sc, k) * 3); mWall.visible = true; }
    else if (mWall.visible || g.drawRange.start || D.wallAt !== -2) { D.wallAt = -2; g.setDrawRange(0, Infinity); scafGeo.setDrawRange(0, Infinity); mWall.visible = false; }
    mScaf.visible = s >= 1 && stood < 2; mDome.visible = stood >= 2 || n === 2; if (n === 2) { domeGeo.setDrawRange(0, upTo(domeGeo, r.p * 7.05) * 3); const c = Math.floor(r.p * 28); if (c !== D.c && D.c !== undefined && close(35)) { const a = round(0, 0) + r.p * 6.6, w = W3(Math.sin(a + domeYaw) * DR, H + .8, Math.cos(a + domeYaw) * DR); gkit.burst(w.x, w.y, w.z, brass, 4, 1.4, .06, 1); sfx('clink', .7 + (c % 5) * .05, .35); } D.c = c; } else if (domeGeo.drawRange.count !== Infinity) domeGeo.setDrawRange(0, Infinity);
    mFork.visible = stood >= 2 || n === 2 && r.p > .9; mTube.visible = stood >= 3 || n === 3; const dn = n === 3 ? 1 - smooth(.05, .8, r.p) : 0; pivot.position.y = PROJ.eye - (H + .6) + dn * 7.5;
    /* nobody walks through it: small stops along the course while it is low, then the round one */
    const low = n === 1 && k < COLS * 2.6; ringed(low && k > 6, .4 + k / COLS * HR); solid(!low);
    /* the door swings open as he comes up to it, and shuts behind him */
    const want = !n || n > 1 ? view.up ? 0 : close(5.2) ? 1 : close(7.5) && D.door > .5 ? 1 : 0 : 0; mDoor.visible = (n !== 1 || k > COLS * 5.2) && close(70); if (mDoor.visible) { if (want && D.door < .02 && D.doorV === 0) { sfx('build', .55, .22); D.doorV = .01; } D.door += (want - D.door) * (1 - Math.exp(-2.6 * dt)); if (D.door < .01 && !want) { D.door = 0; D.doorV = 0; } mDoor.rotation.y = D.door * 1.75; }
    if (n && r.p >= 1) finish(n); return n ? n - 1 : s; }
  /* the wall up to stone k; the newest three are still coming down into their bed */
  function lay(k, dt) { const u = wallGeo.userData, i1 = Math.min(TOP, Math.floor(k) + 1), base = u.stones, near = close(60); mWall.geometry.setDrawRange(0, base + i1 * STONE); if (D.wallAt < 0) D.wallAt = i1; const from = Math.max(0, Math.min(D.wallAt, i1) - 5);
    if (near) for (let i = from; i < i1; i++) { const e = clamp((k - i) / 3), y = (1 - e * e * (3 - 2 * e)) * .75; put(base + i * STONE, 0, y, 0); }
    if (i1 > D.wallAt) { if (near) { const c0 = Math.floor(D.wallAt / COLS), c1 = Math.floor(i1 / COLS); if (i1 >> 2 !== D.wallAt >> 2) { const a = i1 / COLS * 6.2832, w = W3(Math.sin(a) * (R + .2), .4 + Math.floor(i1 / COLS) * HR, Math.cos(a) * (R + .2)); gkit.puff(w.x, w.y, w.z, .45, .7, 0, .25, 0); if (close(26)) sfx('clink', .62 + (i1 % 7) * .03, .16); } if (c1 > c0 && close(35)) sfx('drop', .7 + c1 * .02, .4); }
      /* the heap goes down as the courses go up */ const left = Math.max(0, HEAP - Math.floor(i1 / COLS / 1.4)); if (D.set >= HEAP && left !== D.left) { D.left = left; for (let i = left; i < HEAP; i++) put(i * STONE, 0, 0, 0, false); } D.wallAt = i1; } }

  /* grass is folded away under the house and on the way to its door, as it was under the plot */
  if (DAY) addEventListener('DOMContentLoaded', () => { if (typeof yard !== 'undefined' && yard.dress) yard.dress(() => { if (at.ok && S && S.up && stage() > 0) { D.feet = D.feet || [[at.x, at.z, 4.4], ...[4.6, 5.8, 7].map(d => { const w = W3(0, 0, d); return [w.x, w.z, 1.5]; }), (() => { const w = W3(R + 2.6, 0, .4); return [w.x, w.z, 1.5]; })()]; for (const f of D.feet) if (!yard.feet.includes(f)) yard.feet.push(f); } return []; }); });
  /* the floor and the steps carry feet: a flat round and a slope over the six steps */
  if (DAY) walks.push({ at(x, z) { if (!at.ok || !S || stage() < 1) return -1e4; const dx = x - at.x, dz = z - at.z; if (dx * dx + dz * dz > 49) return -1e4; if (Math.hypot(dx, dz) < R + .7) return at.y + .44; const c = Math.cos(at.yaw), s = Math.sin(at.yaw), a = c * dx - s * dz, b = s * dx + c * dz; return Math.abs(a) < 1.2 && b > 0 && b < R + 2.95 ? at.y + .42 - Math.max(0, b - R - .72) * .445 : -1e4; } });
  /* what he reads when he makes a part: said in place of the stock line, at the bench, at once */
  const SAY = { g_scope1: 'The strings are up. It rises by itself from here, so go about your day, or stay and lay a few stones.', g_scope2: 'It goes on rib by rib by itself. Lend a hand and it goes faster.', g_scope3: 'It is coming down through the slot.' };
  if (DAY) addEventListener('DOMContentLoaded', () => { const c0 = craft; craft = function (u) { if (!u || !SAY[u.id]) return c0(u); const t0 = toast; toast = (m, ...a) => t0(/^Made: /.test(m) ? `Made: ${u.name}. ${SAY[u.id]}` : m, ...a); try { return c0(u); } finally { toast = t0; } }; });

  let inited = false, domeYaw = 0, tubePit = .5, beenT = 0, lastS = -1;
  tick.push((t, dt) => {
    if (!S || !playing()) return; if (!inited) { inited = true; place(); wrapUI(); wrapCam(); }
    const s = DAY ? day(t, dt) : stage(); if (s !== lastS) { if (!DAY && lastS >= 0 && s > lastS) { sfx(s >= 3 ? 'project' : 'stage', s >= 3 ? 1 : 1 + s * .06); /* a part has just gone up: dust round its foot and brass sparks where the new piece sits */
        const k = K(); if (k) { for (let i = 0; i < 10; i++) { const a = i * .628; k.burst(at.x + Math.sin(a) * (R + 1.2), at.y + .5, at.z + Math.cos(a) * (R + 1.2), cream, 4, 1.8, .09, 1.1); } k.burst(at.x, at.y + (s === 1 ? H : H + 4), at.z, brass, 26, 4, .08, 1.6); } } lastS = s; }
    if (!DAY) { if (G.visible !== s > 0) { G.visible = s > 0; solid(s > 0); } if (mHouse.visible !== s > 0) mHouse.visible = s > 0;
      mScaf.visible = s === 1; mDome.visible = mFork.visible = s >= 2; mTube.visible = s >= 3; }
    if ((beenT -= dt) <= 0) { beenT = 1; if (hero.grounded && !state.falling) for (const id in ISLES) { const I = ISLES[id]; if (Math.hypot(I.x - hero.pos.x, I.z - hero.pos.z) < (I.R || 8) && Math.abs(hero.pos.y - I.y) < 12) { const st = store(); if (!st.been) st.been = {}; if (!st.been[id]) { st.been[id] = 1; Save.dirty = true; } break; } } }
    /* the sky mark */
    const mid = S.proj && S.proj.mark, I = mid && ISLES[mid]; mMark.visible = !!I && s >= 3;
    if (mMark.visible) { const top = I.y + (view.on ? 9 : 14); if (!view.on && Math.hypot(I.x - hero.pos.x, I.z - hero.pos.z) < (I.R || 8) + 6 && Math.abs(hero.pos.y - I.y) < 14) mMark.visible = false; /* he is there */
      mMark.position.set(I.x, top + Math.sin(t * 1.3) * .5, I.z); mMark.scale.setScalar(clamp(mMark.position.distanceTo(camera.position) / 46, .8, 14)); mMark.quaternion.copy(camera.quaternion); }
    if (!s) return;
    if (view.on) {
      if (state.panel !== 'scope' || state.falling) { leave(); return; }
      let ax = 0, ay = 0, zin = 0; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.buttons.length >= 10) { const dz = v => Math.abs(v) < .18 ? 0 : v; ax = dz(p.axes[2] || 0); ay = dz(p.axes[3] || 0); zin = (p.buttons[7] ? p.buttons[7].value : 0) - (p.buttons[6] ? p.buttons[6].value : 0); break; } } catch { }
      if (typeof keys !== 'undefined') { ax += (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0); zin += (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0); }
      const inv = S.settings && S.settings.invertY ? -1 : 1; view.zoom = clamp(view.zoom + zin * dt * .8); view.yaw -= clamp(ax, -1, 1) * PROJ.turn * dt; view.pit = clamp(view.pit + clamp(ay, -1, 1) * dt * .8 * inv, PROJ.pitch[0], PROJ.pitch[1]);
      if (view.up) { view.yaw += clamp(ax, -1, 1) * PROJ.turn * dt * -.0; view.lift = clamp(view.lift - clamp(ay, -1, 1) * dt * .7 * inv + (typeof keys !== 'undefined' ? ((keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0)) * dt * .7 : 0), stage() >= 2 ? .35 : .55, 1.45); }
      const I = !view.up && ISLES[cur()]; if (I) { const wd = lerp((I.R || 8) * 3.1 + 26, (I.R || 8) * 1.4 + 9, view.zoom), k = view.snap ? 1 : 1 - Math.exp(-4.5 * dt); view.snap = false; { const h = I.at ? I.at(I.x, I.z) : I.y; qv.set(I.x, (h > -500 ? h : I.y) - (I.R || 8) * .1, I.z); } view.f.lerp(qv, k); view.d = lerp(view.d, wd, k); }
      if (!view.up && (view.capT -= dt) <= 0) { view.capT = .25; caption(); }
    }
    /* the dome follows the glass while he looks, the sun otherwise; the glass tips to match */
    const tI = view.on && !view.up && ISLES[cur()], wantYaw = view.up ? view.yaw - at.yaw : tI ? Math.atan2(tI.x - at.x, tI.z - at.z) - at.yaw : (typeof S.clock === 'number' ? S.clock * 6.283 : t * .02) - at.yaw, wantPit = tI ? clamp(Math.atan2(tI.y - at.y - PROJ.eye, Math.hypot(tI.x - at.x, tI.z - at.z)), 0, 1.35) : .55;
    let dy = ((wantYaw - domeYaw + Math.PI) % 6.283 + 6.283) % 6.283 - Math.PI; domeYaw += dy * (1 - Math.exp(-(view.on ? 3 : .6) * dt)); tubePit += (wantPit - tubePit) * (1 - Math.exp(-5 * dt));
    domeG.rotation.y = domeYaw; pivot.rotation.x = -tubePit;
  });
  /* the view itself is set after the game has placed its own camera */
  const late = () => { if (!view.on) return; if (view.up) { eye.set(at.x, at.y + (stage() >= 2 ? 6.4 : 3.9), at.z); const c = Math.cos(view.lift); camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(eye.x + Math.sin(view.yaw) * c, eye.y + Math.sin(view.lift), eye.z + Math.cos(view.yaw) * c); if (Math.abs(camera.fov - (stage() >= 2 ? 46 : 64)) > .01) { camera.fov = stage() >= 2 ? 46 : 64; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true); return; } const cp = Math.cos(view.pit); eye.set(view.f.x + Math.sin(view.yaw) * cp * view.d, view.f.y + Math.sin(view.pit) * view.d, view.f.z + Math.cos(view.yaw) * cp * view.d); camera.position.copy(eye); camera.lookAt(view.f); if (Math.abs(camera.fov - PROJ.fov) > .01) { camera.fov = PROJ.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true); };
  /* set right after the game's own camera, so what is skipped for being far away is judged from the glass and not from home; and the picture is drawn every frame, unlike behind a menu */
  const wrapCam = () => { const m0 = moveCamera; moveCamera = function (dt, t) { m0(dt, t); if (view.on) { late(); if (typeof menuF !== 'undefined') menuF = -1; } }; };

  /* catalog pictures: the whole thing as it will stand after that part */
  function preview(n) { const g = new T.Group(), add = geo => { const m = new T.Mesh(geo, MAT.prop); g.add(m); return m; }; add(houseGeo); if (DAY) add(doorGeo).position.set(-.54, 1.5, R + .24); if (n === 1) add(scafGeo); if (n >= 2) { const d = add(domeGeo); d.position.y = H + .6; d.rotation.y = .5; } if (n >= 3) { const tb = add(tubeGeo); tb.position.y = PROJ.eye; tb.rotation.set(-.6, .5, 0, 'YXZ'); } g.scale.setScalar(.2); return [g, 1.1, .5]; }
  return { rising: () => DAY && rising(), day: D, door: () => mDoor, preview, tris: () => [mHouse, mScaf, mDome, mFork, mTube, mMark].map(m => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3), at, find, view, enter, leave, stage, store, get mark() { return S.proj && S.proj.mark; } };
})();
/* ---------- THE BUILDERS' PLOT (switch HELD.plot) ----------
   Until its first part is built, the next home project is pegged out where it will stand: pegs and rope in its outline, a first course
   of stone, sheer legs with a pennant to be seen by from the cabin door, a sign with a drawing of the finished shape, and pallets that fill
   with the bars it asks for as he comes to own them (each metal in its own shape, shown and never taken) and a strongbox with the coin.
   X there opens Great works on that part. One project at a time: the one after it gets its plot when this one is finished.
   One merged mesh of about 5,000 triangles in MAT.prop, no new shader. A bar that is not there yet is folded to a point, so nothing is made
   again in play. Writes nothing to the save. */
const homePlot = !(PROJ_ON && window.HELD && window.HELD.plot) ? null : (() => {
  const wood = C('#8d583f'), woodD = C('#6d4440'), woodL = C('#b98a5c'), rope = C('#e9d8b4'), cream = C('#f3e8d2'), ink = C('#3a3450'), iron = C('#8b93a6'), brass = C('#d9a441'), TAU = Math.PI * 2;
  const cyl = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n, 1);
  /* a block with its edges taken off */
  const block = (w, h, d, c = .05, low = false) => { const P = [], X = w / 2, Y = h / 2, Z = d / 2, p = (k, x, y, z) => [x * (k === 0 ? X : X - c), y * (k === 1 ? Y : Y - c), z * (k === 2 ? Z : Z - c)], tri = (a, b, e) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * (a[0] + b[0] + e[0]) + n[1] * (a[1] + b[1] + e[1]) + n[2] * (a[2] + b[2] + e[2]) < 0) P.push(...a, ...e, ...b); else P.push(...a, ...b, ...e); }, quad = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); }, s = [-1, 1];
    for (const x of s) quad(p(0, x, -1, -1), p(0, x, 1, -1), p(0, x, 1, 1), p(0, x, -1, 1)); for (const y of low ? [1] : s) quad(p(1, -1, y, -1), p(1, 1, y, -1), p(1, 1, y, 1), p(1, -1, y, 1)); for (const z of s) quad(p(2, -1, -1, z), p(2, 1, -1, z), p(2, 1, 1, z), p(2, -1, 1, z));
    for (const a of s) for (const b of s) { if (!low || b > 0) quad(p(0, a, b, -1), p(0, a, b, 1), p(1, a, b, 1), p(1, a, b, -1)); quad(p(0, a, -1, b), p(0, a, 1, b), p(2, a, 1, b), p(2, a, -1, b)); if (!low || a > 0) quad(p(1, -1, a, b), p(1, 1, a, b), p(2, 1, a, b), p(2, -1, a, b)); if (!low || b > 0) for (const e of s) tri(p(0, a, b, e), p(1, a, b, e), p(2, a, b, e)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const beam = (a, b, r0, r1, col, n = 7) => { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = cyl(r1, r0, d.length(), n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); return paint(move(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), col); };
  /* the drawings on the sign: strokes [x0, y0, x1, y1] on a sheet 1.5 wide and 1.1 high, y up from its foot */
  const arc = (x, y, r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r]; });
  const DRAW = {
    observatory: [[-.62, .08, .62, .08], [-.34, .08, -.3, .6], [.34, .08, .3, .6], [-.38, .6, .38, .6], ...arc(0, .6, .33, 0, Math.PI, 8), [-.08, .08, -.08, .3], [.08, .08, .08, .3], ...arc(0, .3, .08, 0, Math.PI, 3), [.1, .72, .5, 1], [.05, .79, .45, 1.07], [.5, 1, .45, 1.07], [-.2, .38, -.2, .5], [.2, .38, .2, .5]],
    organ: [[-.66, .08, .66, .08], [-.6, .18, .6, .18], ...[-.52, -.4, -.28, -.16, .16, .28, .4, .52].flatMap(x => { const h = .3 + Math.abs(x) * 1.25; return [[x - .045, .18, x - .045, h], [x + .045, .18, x + .045, h], [x - .045, h, x + .045, h]]; }), [-.1, .18, -.1, .42], [.1, .18, .1, .42], [-.1, .42, .1, .42]],
    mill: [[-.62, .08, .62, .08], [-.24, .08, -.15, .68], [.24, .08, .15, .68], [-.17, .68, 0, .86], [.17, .68, 0, .86], [-.07, .08, -.07, .28], [.07, .08, .07, .28], [-.07, .28, .07, .28], [-.36, .32, .36, 1.04], [-.36, 1.04, .36, .32], [-.36, .32, -.27, .23], [.36, 1.04, .27, 1.1], [-.36, 1.04, -.44, .95], [.36, .32, .44, .41]],
  };
  /* what each plot is: whose, where, its outline at angle a from its front, and how far out the front things stand */
  const KIND = {
    observatory: { word: 'observatory', at: () => projects.at, ring: (a, k = 0) => [Math.sin(a) * (3.15 + k), Math.cos(a) * (3.15 + k)], out: 5.5 },
    organ: { word: 'wind organ', at: () => typeof windorgan !== 'undefined' && windorgan ? windorgan.at : null, ring: (a, k = 0) => [Math.sin(a) * (5.1 + k), .15 + Math.cos(a) * (2.75 + k)], out: 5.6 },
    mill: { word: 'old mill', at: () => typeof yearmill !== 'undefined' && yearmill ? yearmill.at : null, ring: (a, k = 0) => [Math.sin(a) * (2.75 + k), Math.cos(a) * (2.75 + k)], out: 5.6 },
  };
  const BARS = 17, COINS = 9, tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d3c6bd'].map(q => C(q)), nextOf = p => UPGRADES.find(q => q.id === (p.parts.find(id => !owned(id)) || p.parts[0]));
  function make(p) { const K = KIND[p.id], at = K.at(), u = nextOf(p), later = !!owned(p.parts[0]), c = Math.cos(at.yaw), s = Math.sin(at.yaw), W = (x, z) => [at.x + c * x + s * z, at.z - s * x + c * z], gy = (x, z) => { const h = main.at(...W(x, z)); return h < -100 ? -9 : h - at.y; };
    const marks = [], mark = () => marks.push(P.reduce((n, g) => n + (g.index ? g.index.count : g.attributes.position.count) / 3, 0)), P = [], cols = [], feet = [], fills = [], col = (x, z, r, top) => { const [X, Z] = W(x, z), g = main.at(X, Z); cols.push({ x: X, z: Z, r, y0: g - 1, y1: at.y + top }); }; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    /* a later part of a building that stands: only the sign, the pallets and the strongbox by its door; the pegs, the first stones and the sheer legs are long gone */
    if (later) { mark(); mark(); mark(); } else {
    /* pegs and rope, open at the front */
    const len = Math.abs(K.ring(1.57)[0]) + K.ring(0)[1], NP = Math.min(24, Math.round(len * 1.6)), pegs = []; for (let i = 0; i <= NP; i++) { const a = .34 + (TAU - .68) * i / NP, [x, z] = K.ring(a, .95), g = gy(x, z); if (g > -5) pegs.push([x, g, z, a]); }
    pegs.forEach(([x, g, z, a], i) => { const tx = (rnd() - .5) * .12, tz = (rnd() - .5) * .12; P.push(paint(move(cyl(.055, .03, .95, 5), x, g + .33, z, tz, 0, tx), (v, k) => k.copy(woodD).lerp(woodL, clamp((v.y - g) / .7))), paint(move(new T.ConeGeometry(.075, .1, 5), x, g + .85, z, tz, 0, tx), woodL)); if (i % 3 === 1) P.push(paint(move(new T.BoxGeometry(.02, .26, .15), x + Math.sin(a) * .07, g + .55, z + Math.cos(a) * .07, .1, a + 1.57, .12), cream));
      const q = pegs[i + 1]; if (!q || q[3] - a > .8) return; const cv = new T.CatmullRomCurve3([V3(x, g + .66, z), V3((x + q[0]) / 2, (g + q[1]) / 2 + .5, (z + q[2]) / 2), V3(q[0], q[1] + .66, q[2])]); P.push(paint(new T.TubeGeometry(cv, 4, .024, 3, false), rope)); });
    mark(); /* the first course, level on top however the ground runs, still open at the front and with the next course begun at the back */
    const N = Math.min(42, Math.round(len * 2.5)); let hi = -9; for (let i = 0; i < 24; i++) { const g = gy(...K.ring(i / 24 * TAU)); if (g > -5) hi = Math.max(hi, g); } const top = hi + .34, RH = .4;
    for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, away = Math.min(a, TAU - a); if (away < .3) continue; const [x, z] = K.ring(a), [x1, z1] = K.ring(a - .02), [x2, z2] = K.ring(a + .02), g = gy(x, z); if (g < -5) continue; const w = Math.hypot(x2 - x1, z2 - z1) / .04 * TAU / N, ry = Math.atan2(-(z2 - z1), x2 - x1), rows = Math.min(p.id === 'organ' ? 2 : 9, Math.max(1, Math.ceil((top - g + .1) / RH))), gone = i === 3 || i === N - 6 ? 1 : 0, more = i > N * .4 && i < N * .62 ? 1 : 0;
      for (let r = gone; r < rows + more; r++) { const y = top - RH * (r - more + .5), f = r === rows + more - 1 ? .12 : 0, split = p.id !== 'organ' && (r + i) % 4 === 0, t = tone[Math.floor(rnd() * 4)]; for (const o of split ? [-.25, .25] : [0]) P.push(paint(move(block(w * (split ? .48 : .97), RH * .97, .56 + rnd() * .06, .045, true), x + Math.cos(ry) * o * w, y - f, z - Math.sin(ry) * o * w, 0, ry + (rnd() - .5) * .05), t.clone().multiplyScalar(.94 + rnd() * .1))); }
      col(x, z, .5, top + more * RH - gone * RH); }
    { const [x, z] = K.ring(0), g = gy(x, z); P.push(paint(move(block(1.5, .3, .8, .05), x, g + .06, z), C('#d8d0cc'))); }
    /* bare, raked earth inside: a building site and not a stone ring in a meadow */
    { const n = 18, F = [], pt = (a, k) => { const [x, z] = K.ring(a), X = x * k, Z = z * k; return [X, Math.max(-3, gy(X, Z), gy(X * 1.12, Z * 1.12) - .06, gy(X * .88, Z * .88) - .06) + .09, Z]; }; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, L = [0, .4, .7, .95]; for (let j = 0; j < 3; j++) { const A = pt(a, L[j]), B = pt(b, L[j]), A2 = pt(a, L[j + 1]), B2 = pt(b, L[j + 1]); F.push(...A, ...A2, ...B2); if (j) F.push(...A, ...B2, ...B); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); const e0 = C('#a86d4b'), e1 = C('#c48a5e'); P.push(paint(g, (v, k) => k.copy(e0).lerp(e1, .5 + .5 * Math.sin(v.x * 3.1 + v.z * 1.7)))); }
    mark(); /* sheer legs over the middle: three poles, a lashing, a pulley, a stone on its rope, a pennant on top */
    const H = 6.4, oz = p.id === 'organ' ? .1 : 0, ap = [0, H, oz]; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, x = Math.sin(a) * 1.75, z = oz + Math.cos(a) * 1.75, g = Math.max(-1.5, gy(x, z)); P.push(beam([x, g - .2, z], [-x * .1, H + .55, oz - (z - oz) * .1], .12, .075, i ? wood : woodD, 8)); P.push(paint(move(block(.5, .16, .5, .04), x, g + .02, z, 0, a), tone[i])); col(x, z, .22, 3); }
    for (const y of [-.16, -.04, .08]) P.push(paint(move(new T.TorusGeometry(.2, .035, 5, 12), 0, H + y, oz, 1.5708), rope));
    P.push(beam([0, H - .15, oz], [0, H - .6, oz], .03, .03, iron, 6), paint(move(cyl(.17, .17, .1, 14), 0, H - .74, oz, 0, 0, 1.5708), woodL), paint(move(new T.TorusGeometry(.17, .03, 6, 14), 0, H - .74, oz, 0, 1.5708), iron), beam([0, H - .8, oz + .16], [0, 3.1, oz + .02], .018, .018, rope, 5), paint(move(block(.95, .5, .6, .05), 0, 2.45, oz, 0, .5), tone[3]));
    for (const q of [-1, 1]) P.push(beam([Math.cos(.5) * .28 * q, 2.7, oz - Math.sin(.5) * .28 * q], [0, 3.12, oz], .018, .018, rope, 5));
    P.push(beam([0, H + .3, oz], [0, H + 2.5, oz], .05, .035, woodL, 7), paint(move(new T.SphereGeometry(.09, 8, 6), 0, H + 2.56, oz), brass, .2));
    { const F = [], q = 7, wv = u => Math.sin(u * 5) * .13 * u, h = u => .42 * (1 - u * .62); for (let i = 0; i < q; i++) { const a = i / q, b = (i + 1) / q, A = [a * 1.9 + .04, h(a), wv(a)], B = [b * 1.9 + .04, h(b), wv(b)]; for (const f of [1, -1]) { const t = f * .012, v = [[A[0], -A[1], A[2] + t], [B[0], -B[1], B[2] + t], [B[0], B[1], B[2] + t], [A[0], A[1], A[2] + t]]; F.push(...(f > 0 ? [v[0], v[1], v[2], v[0], v[2], v[3]] : [v[0], v[2], v[1], v[0], v[3], v[2]]).flat()); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); const stripe = C('#fff3df'), red = C('#c8543f'); P.push(paint(move(g, 0, H + 1.95, oz, 0, .9 - at.yaw), (v, k, i) => k.copy(Math.floor(i / 12) % 3 === 1 ? stripe : red))); }
    }
    mark(); /* clear, level places round the front for the sign, the pallets and the strongbox */
    const slots = []; for (const a of [-.42, .46, .84, -.86, 1.22, -1.24, 1.6, -1.62]) { const r = p.id === 'organ' ? 1 : 1, x = Math.sin(a) * K.out * (p.id === 'organ' ? 1.25 : 1) * r, z = Math.cos(a) * K.out * r, [X, Z] = W(x, z), g = gy(x, z); if (g < -4) continue; let bad = false; for (let i = 0; i < 6; i++) { const h = gy(x + Math.sin(i * 1.047) * .8, z + Math.cos(i * 1.047) * .8); if (h < -4 || Math.abs(h - g) > .42) bad = true; }
      if (bad || colliders.some(q => q.y1 > at.y && (q.y0 || 0) < at.y + 3 && Math.hypot(q.x - X, q.z - Z) < q.r + .95) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - X, n.z - Z) < (n.r || 1) + 1) || stations.some(q => q.id !== 'plot' && !(q.hidden && q.hidden()) && Math.hypot(q.x - X, q.z - Z) < 1.6) || slots.some(q => Math.hypot(q.x - x, q.z - z) < 1.75)) continue; slots.push({ x, z, a, g }); }
    /* the sign */
    const clear = q => { const [X, Z] = W(q.x, q.z), hx = main.x + HOME.x - X, hz = main.z + HOME.z - Z, l = Math.hypot(hx, hz); let b = Math.abs(q.a) * 1.2; for (const k of colliders) { const dx = k.x - X, dz = k.z - Z, u = (dx * hx + dz * hz) / l; if (u < .3 || u > 9 || k.y1 < at.y + 1) continue; const e = Math.abs(dx * hz - dz * hx) / l; if (e < k.r + .9) b += 3 - u * .2; } return b; }; let bi = 0; slots.slice(0, 5).forEach((q, i) => { if (clear(q) < clear(slots[bi])) bi = i; });
    const sg = slots.splice(bi, 1)[0] || { x: -2.4, z: K.out, a: -.4, g: gy(-2.4, K.out) }, sa = sg.a * .45, S1 = [], add = g => S1.push(g); { for (const q of [-1, 1]) { add(paint(move(cyl(.075, .095, 2.75, 8), q * .92, 1.2, 0), (v, k) => k.copy(woodD).lerp(wood, clamp(v.y / 2)))); add(paint(move(rough(new T.SphereGeometry(.2, 7, 5), .2, 3, q + 4), q * .92, .02, .02, 0, 0, 0, 1, .6, 1), tone[q + 1])); }
      add(paint(move(block(1.78, 1.36, .09, .02), 0, 1.72, .02), woodD)); add(paint(move(new T.BoxGeometry(1.58, 1.18, .03), 0, 1.72, .075), cream)); for (const q of [-1, 1]) add(paint(move(block(1.86, .1, .14, .025), 0, 1.72 + q * .66, .04), wood));
      for (const q of [-1, 1]) add(paint(move(block(2.3, .06, .34, .02), 0, 2.62, q * .13, q * .55, 0, 0), q > 0 ? wood : woodD)); for (const q of [[-.72, 2.24], [.72, 2.24], [-.72, 1.2], [.72, 1.2]]) add(paint(move(new T.SphereGeometry(.028, 6, 4), q[0], q[1], .095), brass, .1));
      for (const [x0, y0, x1, y1] of DRAW[p.id]) { const l = Math.hypot(x1 - x0, y1 - y0); add(paint(move(new T.BoxGeometry(l + .03, .034, .02), (x0 + x1) / 2, 1.14 + (y0 + y1) / 2, .095, 0, 0, Math.atan2(y1 - y0, x1 - x0)), ink)); }
      /* a lantern on an arm, so the drawing can be read at night */ add(beam([.92, 2.36, .02], [1.3, 2.46, .2], .025, .02, ink, 5)); add(paint(move(cyl(.075, .09, .2, 6), 1.3, 2.24, .2), C('#ffc870'), 1.2)); add(paint(move(new T.ConeGeometry(.13, .12, 6), 1.3, 2.4, .2), ink)); add(paint(move(cyl(.1, .1, .035, 6), 1.3, 2.13, .2), ink)); }
    P.push(...S1.map(g => move(g, sg.x, sg.g, sg.z, 0, sa))); col(sg.x, sg.z, .6, sg.g + 2.6);
    mark(); /* pallets: one for each bar the first part asks for */
    const wants = Object.keys(u.mats).slice(0, 4), geo = [], starts = []; let nv = 0; const put = g => { g = g.index ? g.toNonIndexed() : g; starts.push(nv); nv += g.attributes.position.count; geo.push(g); };
    for (const k of wants) { const q = slots.shift(); if (!q) break; const ry = q.a * .8, cs = Math.cos(ry), sn = Math.sin(ry), T0 = (x, z) => [q.x + cs * x + sn * z, q.z - sn * x + cs * z], g0 = Math.max(gy(...T0(-.6, -.4)), gy(...T0(.6, -.4)), gy(...T0(-.6, .4)), gy(...T0(.6, .4)), q.g);
      for (const x of [-.62, 0, .62]) { const [X, Z] = T0(x, 0); P.push(paint(move(new T.BoxGeometry(.14, .34, 1.16), X, g0 - .02, Z, 0, ry), woodD)); } for (let i = 0; i < 5; i++) { const [X, Z] = T0(0, -.46 + i * .23); P.push(paint(move(new T.BoxGeometry(1.5, .06, .19), X, g0 + .18, Z, 0, ry + (rnd() - .5) * .03), i % 2 ? wood : woodL)); }
      const src = chunkGeo[k]; if (!src) continue; src.computeBoundingBox(); const b = src.boundingBox, sz = Math.min(1.85, .68 / Math.max(b.max.x - b.min.x, .01), .5 / Math.max(b.max.z - b.min.z, .01)), dx = (b.max.x - b.min.x) * sz, dy = (b.max.y - b.min.y) * sz, dz = (b.max.z - b.min.z) * sz, nx = Math.max(1, Math.floor(1.44 / (dx + .03))), nz = Math.max(1, Math.floor(1.12 / (dz + .03))), per = nx * nz, NB = Math.min(BARS, later ? 12 : 99, Math.floor(640 / ((src.index ? src.index.count : src.attributes.position.count) / 3)), per * Math.max(3, Math.floor(1.05 / dy))), list = [];
      for (let i = 0; i < NB; i++) { const lv = Math.floor(i / per), j = i % per, ix = j % nx, iz = Math.floor(j / nx), [X, Z] = T0((ix - (nx - 1) / 2) * (dx + .04) + (rnd() - .5) * .03, (iz - (nz - 1) / 2) * (dz + .035)); list.push(move(src.clone(), X, g0 + .215 - b.min.y * sz + lv * dy, Z, 0, ry + (rnd() - .5) * .07, 0, sz)); }
      fills.push({ k, need: u.mats[k], list, shown: -1 }); const [X, Z] = [q.x, q.z]; col(X, Z, .8, g0 + 1.1); feet.push([...W(X, Z), 1.1]); }
    mark(); /* the strongbox: open lid, stacks of coin */
    if (u.coin) { const q = slots.shift() || { x: sg.x + Math.cos(sa) * 1.75, z: sg.z - Math.sin(sa) * 1.75, a: sg.a, g: gy(sg.x + Math.cos(sa) * 1.75, sg.z - Math.sin(sa) * 1.75) }, ry = q.a * .8, cs = Math.cos(ry), sn = Math.sin(ry), T0 = (x, z) => [q.x + cs * x + sn * z, q.z - sn * x + cs * z], b = (w, h, d, x, y, z, rx, cc) => { const [X, Z] = T0(x, z); const g = move(new T.BoxGeometry(w, h, d), 0, 0, 0, rx); P.push(paint(move(g, X, q.g + y, Z, 0, ry), cc)); };
      b(1.1, .08, .74, 0, .1, 0, 0, woodD); b(1.1, .46, .08, 0, .3, .35, 0, wood); b(1.1, .46, .08, 0, .3, -.35, 0, wood); b(.08, .46, .66, -.51, .3, 0, 0, wood); b(.08, .46, .66, .51, .3, 0, 0, wood); b(1.14, .09, .7, 0, .84, -.5, 1.25, wood); for (const x of [-.36, .36]) { b(.1, .5, .8, x, .29, 0, 0, iron); b(.1, .12, .74, x, .84, -.5, 1.25, iron); } b(.16, .2, .05, 0, .42, .41, 0, brass);
      const list = []; for (let i = 0; i < COINS; i++) { const [X, Z] = T0(-.36 + i % 3 * .36, .2 - Math.floor(i / 3) * .2), h = .34 + rnd() * .16; list.push(paint(move(cyl(.13, .13, h, 7), X, q.g + .38 + h / 2, Z, 0, rnd()), (v, k) => k.copy(brass).multiplyScalar(.82 + .3 * ((v.y * 40 | 0) % 2)), .12)); } fills.push({ k: '$', need: u.coin, list, shown: -1 }); col(q.x, q.z, .65, q.g + 1); feet.push([...W(q.x, q.z), .95]); }
    const fixed = merge(P), stat = [fixed.attributes.position.count / 3 | 0, 'marks ' + marks]; put(fixed); for (const f of fills) { f.at = []; for (const g of f.list) { put(merge([g])); f.at.push([starts[starts.length - 1], geo[geo.length - 1].attributes.position.count]); } delete f.list; stat.push(f.k + ' ' + f.at[0][1] / 3); }
    const g = T.mergeGeometries(geo), m = new T.Mesh(g, MAT.prop); g.computeBoundingSphere(); m.position.set(at.x, at.y, at.z); m.rotation.y = at.yaw; m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m);
    feet.push([at.x, at.z, p.id === 'organ' ? 4.2 : 4.3], [...W(sg.x, sg.z), 1]); if (p.id === 'organ') feet.push([...W(-3.4, .1), 3], [...W(3.4, .1), 3]);
    const F = [sg.x + Math.sin(sa) * 1.35, sg.z + Math.cos(sa) * 1.35], [X, Z] = W(...F); feet.push([X, Z, 1.9], [...W(sg.x + Math.sin(sa) * 3.4, sg.z + Math.cos(sa) * 3.4), 2.1]); /* and a way worn through the grass towards his door, as far as the stream or 10 m */ { const hx = main.x + HOME.x - X, hz = main.z + HOME.z - Z, l = Math.hypot(hx, hz), n = Math.min(12, Math.floor(l / .85) - 3); for (let i = 1; i <= n; i++) { const o = Math.sin(i * .55) * .5, x = X + (hx * i * .85 - hz * o) / l, z = Z + (hz * i * .85 + hx * o) / l; if (typeof streamDist !== 'undefined' && streamDist(x - main.x, z - main.z) < 1.9) break; feet.push([x, z, 1.05 - i * .02]); } }
    return { p, u, K, m, later, ghost: ghostOf(p, later, at), stat, cols, feet, fills, full: g.attributes.position.array.slice(), x: X, z: Z, y: main.at(X, Z), key: at.x.toFixed(2) + ',' + at.z.toFixed(2) + ',' + at.yaw.toFixed(2) + u.id }; }
  /* When everything a part asks for is his, the drawing on the sign stands up large over the plot in the evening: stroke by stroke, some twelve seconds, once an evening, turned to him wherever he stands.
     A shape in lines and never a colour. One mesh in the same material, made with the plot, hidden the rest of the day; it is drawn by letting more of it be shown, so nothing is made in play. */
  const ghostOf = (p, later, at) => { const G0 = [], Z = later ? 5.2 : 8.2; for (const [x0, y0, x1, y1] of DRAW[p.id]) { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / .14)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, X = (x0 + (x1 - x0) * (a + b) / 2) * Z, Y = (y0 + (y1 - y0) * (a + b) / 2) * Z; G0.push(paint(move(new T.BoxGeometry(l / n * Z + .16, .2, .2), X, Y, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0)), C('#ffe2a0'), 1.15)); } }
    const g = T.mergeGeometries(G0), m = new T.Mesh(g, MAT.prop); m.position.set(at.x, at.y + (later ? ({ observatory: [9.6, 13], organ: [4.4, 9.5], mill: [10.5, 12.5] })[p.id][owned(p.parts[1]) ? 1 : 0] : 6.4), at.z); m.visible = false; m.userData.n = G0.length; g.computeBoundingSphere(); scene.add(m); return m; };
  const gaze = V3(), dream = { t: -1, done: false }, LEN = 13, evening = () => { const c = S.clock % 1; return c > .7 && c < .9; };
  function dreaming(dt) { const g = cur && cur.ghost; if (!g) return; const near = Math.hypot(hero.pos.x - g.position.x, hero.pos.z - g.position.z) < 70 && Math.abs(hero.pos.y - main.y) < 40; if (!evening()) dream.done = false;
    if (dream.t < 0) { if (dream.done || !evening() || !near || !cur.m.visible || state.panel || missingFor(cur.u).length) return; { camera.getWorldDirection(gaze); const x = g.position.x - camera.position.x, z = g.position.z - camera.position.z; if ((x * gaze.x + z * gaze.z) / (Math.hypot(x, z) * Math.hypot(gaze.x, gaze.z) + .001) < .8) return; } /* only when he looks that way */ dream.done = true; dream.t = 0; g.rotation.y = Math.atan2(hero.pos.x - g.position.x, hero.pos.z - g.position.z); sfx('ding', .6, .35); }
    dream.t += dt; const k = Math.min(smooth(0, 4.5, dream.t), smooth(LEN, LEN - 3, dream.t)), n = Math.round(g.userData.n * k), back = dream.t > LEN / 2; g.visible = n > 0; g.geometry.setDrawRange(back ? (g.userData.n - n) * 36 : 0, n * 36); const w = Math.atan2(hero.pos.x - g.position.x, hero.pos.z - g.position.z), d = ((w - g.rotation.y + Math.PI) % TAU + TAU) % TAU - Math.PI; g.rotation.y += d * Math.min(1, dt * 2.5);
    if (dream.t > LEN || !near) { g.visible = false; dream.t = -1; } }

  /* fold away the bars he does not own yet, bring up those he does */
  const share = f => { const n = f.k === '$' ? S.coin : have(f.k), N = f.at.length; return n >= f.need ? N : Math.min(N - 1, Math.ceil(n / f.need * N)); };
  function fill(q) { const A = q.m.geometry.attributes.position; let ch = false; for (const f of q.fills) { const n = share(f); if (n === f.shown) continue; ch = true; f.shown = n; f.at.forEach(([v, c], i) => { const a = A.array; if (i < n) a.set(q.full.subarray(v * 3, (v + c) * 3), v * 3); else for (let j = 0; j < c; j++) { a[(v + j) * 3] = q.full[v * 3]; a[(v + j) * 3 + 1] = q.full[v * 3 + 1] - .3; a[(v + j) * 3 + 2] = q.full[v * 3 + 2]; } }); } if (ch) A.needsUpdate = true; }

  /* the project he is on, and its next part. Great works shows three open rows, and from the frost crown on the builders' hoist takes all three of them (then the gate, the lens): the home project
     was squeezed off the page, so he had no way to see it or build it. From there on (ST.cable6) its next part always has a row of its own; the other rows are as they were. */
  const view0 = trackView, part = () => { if (typeof SAVING === 'undefined' || !S || !S.up || !ST.smelter) return null; for (const p of SAVING) { const id = p.parts.find(id => !owned(id)), u = id && UPGRADES.find(q => q.id === id); if (!u) continue; return u.locked || blockerOf(u) || !(ST.cable6 || view0('project').some(v => v.u === u && v.state === 'next')) ? null : { p, u }; } return null; };
  trackView = function (id) { const out = view0(id); if (id !== 'project') return out; const n = part(); if (!n) return out; const i = out.findIndex(v => v.u === n.u); if (i >= 0 && out[i].state === 'next') return out; if (i >= 0) out.splice(i, 1); out.push({ u: n.u, state: 'next' }); return out; };
  const next = () => { const n = part(); return n && KIND[n.p.id] ? n.p : null; };
  let cur = null, since = 0, wait = 0, frames = 0, drawn = null;
  const drop = () => { if (!cur) return; cur.m.visible = false; scene.remove(cur.m, cur.ghost); cur.m.geometry.dispose(); cur.ghost.geometry.dispose(); dream.t = -1; for (const c of cur.cols) { const i = colliders.indexOf(c); if (i >= 0) colliders.splice(i, 1); } cur = null; if (typeof yard !== 'undefined') yard.refresh(); };
  const raise = p => { cur = drawn && drawn.p === p && drawn.key === key(p) ? drawn : make(p); if (drawn && drawn !== cur) { scene.remove(drawn.m, drawn.ghost); drawn.m.geometry.dispose(); drawn.ghost.geometry.dispose(); } drawn = null; cur.m.visible = true; /* before the yard is drawn anew: a trodden trail is laid only to what is there */ colliders.push(...cur.cols); if (typeof yard !== 'undefined') yard.refresh(); fill(cur); };
  /* the yard empties its list of standing parts and asks for them again each time it is drawn anew: grass and flowers under these are folded away, and stand again when the plot goes */
  addEventListener('DOMContentLoaded', () => { if (typeof yard !== 'undefined' && yard.dress) yard.dress(() => { if (cur) for (const f of cur.feet) if (!yard.feet.includes(f)) yard.feet.push(f); return []; }); });
  const key = p => { const at = KIND[p.id].at(); return at.x.toFixed(2) + ',' + at.z.toFixed(2) + ',' + at.yaw.toFixed(2) + nextOf(p).id; };
  /* something of his stands where it would go: no plot (the building says so itself at the workbench) */
  const taken = p => { const at = KIND[p.id].at(); return stations.some(q => /^(rack|pot)/.test(q.id) && !(q.hidden && q.hidden()) && Math.abs((q.y ?? at.y) - at.y) < 6 && Math.hypot(q.x - at.x, q.z - at.z) < (p.id === 'organ' ? 6.4 : 5)); };
  const title = u => { const n = u.name.replace(/^The /, '').replace(/:.*$/, ''); return n[0].toUpperCase() + n.slice(1); }, pct = u => { let got = Math.min(S.coin, u.coin || 0), all = u.coin || 0; for (const k in u.mats) { all += u.mats[k] * ITEMS[k].price; got += Math.min(have(k), u.mats[k]) * ITEMS[k].price; } return Math.floor(got / Math.max(1, all) * 100 + 1e-6); };
  stations.push({ id: 'plot', name: 'Builders\' plot', get x() { return cur ? cur.x : 1e9; }, get z() { return cur ? cur.z : 1e9; }, get y() { return cur ? cur.y : 0; }, r: 2.7, hidden: () => !cur || !cur.m.visible,
    prompt: () => cur ? `${title(cur.u)} plans, ${!missingFor(cur.u).length ? 'all of it here' : Object.keys(cur.u.mats).every(k => have(k) >= cur.u.mats[k]) ? `all the metal here, ${Math.ceil((cur.u.coin || 0) - S.coin).toLocaleString('en-US')} coin to go` : pct(cur.u) + '% saved'} (the bars are still yours)` : '',
    use: () => { if (!cur) return; const id = cur.u.id, i = TRACKS.findIndex(t => t.id === 'project'); UI.tab = i; UI.open('catalog'); UI.tab = i; UI.render(); const n = UI.rows.findIndex(r => r.img === id && !r.sil); if (n >= 0) { UI.jump = false; UI.sel = n; UI.render(); } } });
  tick.push((t, dt) => { if (!S) return; if (state.play) dreaming(dt);
    if (!playing()) { /* on the title screen: work out the spot and make the plot now, so nothing is made once he plays */ if (!drawn && !cur && ++frames > 20) { const p = next(); frames = -600; if (p && p.id === 'observatory') { projects.find(); drawn = make(p); drawn.m.visible = false; } } return; }
    since += dt; if ((wait -= dt) > 0) return; wait = cur ? .6 : 1.1; frames = 0; const p = next(), at = p && KIND[p.id].at();
    if (cur && (cur.p !== p || owned(cur.u.id))) { drop(); since = 99; } if (!p || !at || !at.ok) return; if (!cur) { if (taken(p) || p.id === 'observatory' && projects.rising()) return; const away = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) > 150 || Math.abs(hero.pos.y - main.y) > 90; if (!(drawn && drawn.p === p) && since > 6 && !away) return; /* a later plot is pegged out while he is away, so nothing is made in front of him */ raise(p); }
    const v = Math.abs(hero.pos.y - main.y) < 90 && Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < 150; if (cur.m.visible !== v) cur.m.visible = v; if (v) fill(cur); });
  /* for the trade post: what the coin from a sale would start. Nothing if he can start it already, or if metal is missing, or if the sale would not reach */
  const wouldStart = coin => { const n = part(); if (!n || !n.u.coin || S.coin >= n.u.coin || S.coin + coin < n.u.coin || Object.keys(n.u.mats).some(k => have(k) < n.u.mats[k])) return ''; const w = KIND[n.p.id] ? KIND[n.p.id].word : n.p.name; return owned(n.p.parts[0]) ? `Enough for the next part of the ${w}; its metal is all here.` : `Enough to start the ${w}; its metal is all here.`; };
  return { wouldStart, get dream() { return dream; }, get on() { return !!cur && cur.m.visible; }, get cur() { return cur; }, get made() { return drawn; }, next, share, pct, near: r => !!cur && cur.m.visible && Math.hypot(hero.pos.x - projects_at().x, hero.pos.z - projects_at().z) < r, tris: () => cur ? cur.m.geometry.attributes.position.count / 3 : 0 };
  function projects_at() { return KIND[cur.p.id].at(); }
})();
