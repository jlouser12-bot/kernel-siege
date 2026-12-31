'use strict';
/* ---------- minefeel.js: how breaking rock looks and feels ----------
   Own file, loaded right after feats.js (it wraps hitNode, updateMining and spawnChunk from the outside, so every pick ability runs
   exactly as before underneath it). Held behind window.HELD.minefeel: with the line off this file does nothing at all.
   It changes what he SEES and HEARS, never what he gets: same blows, same time per rock, same pieces, no new save keys.

   How it works. Every rock shape has a second version of itself, already cut into 5 to 12 closed solid pieces that fit together exactly
   (cut the first time he walks up to a rock of that shape, then kept). While a rock is damaged it wears that version: the pieces work loose
   along dark cracks that spread from where he struck, and at each stage one falls off. On the breaking blow the same pieces come apart
   and fall. So what falls is the rock itself, with its own colours, seams and ore, and nothing is drawn twice.
   Each sky cuts and drops its rock in its own way (SKY below). Told apart by shape and movement, never by colour. */
const MINEFEEL = {
  hold: .06,        // seconds the pick stays in the rock on the breaking blow (it catches up inside the same swing, so no time is added)
  tap: .022,        // the same on an ordinary blow
  slots: 8,         // damaged or falling rocks shown this way at once; any beyond that look as they always have
  keep: 16,         // cut shapes kept in memory
  near: 30, titleMs: 5, // while the title screen is up: rocks within this many metres of where he starts are cut then, at this many milliseconds a frame
  far: 45,          // beyond this many metres a breaking rock just goes, as before
  // seeds: how the rock is cut. out/up: how the pieces leave. g: how fast they fall. spin, rest (bounce), slide (0 stops dead, 1 ice), life: seconds before they crumble away. dust: how much. v: pitch of the thud.
  SKY: {
    1: { cut: 'lumps',   out: 2.5, up: 2.3, g: 19, spin: 3.6, rest: .24, slide: .5, life: .7, dust: 7, v: 1 },     // earthy lumps that tumble
    2: { cut: 'slabs',   out: 3.8, up: 1.3,  g: 19, spin: 1.5, rest: .10, slide: .95, life: .8, dust: 8, v: .8, flat: 1 },   // layered stone: slabs slide off each other
    3: { cut: 'staves',  out: 1.3, up: .4,  g: 18, spin: 2.2, rest: .12, slide: .4, life: .95, dust: 6, v: .72, tip: 1 }, // tall staves that topple outward
    4: { cut: 'splinters', out: 3.2, up: 2.8, g: 19, spin: 6, rest: .4, slide: .65, life: .7, dust: 3, v: 1.7, ring: 1 }, // brittle: many small pieces that skitter
    5: { cut: 'rind',    out: 2.4, up: 1.1, g: 17, spin: 2.2, rest: .06, slide: .88, life: .85, dust: 9, v: 1.15 },  // an icy rind slides off a core
    6: { cut: 'blocks',  out: 1.9, up: 1.2, g: 22, spin: 2.1, rest: .12, slide: .3, life: .85, dust: 8, v: .6 },    // cut masonry tumbles down
    7: { cut: 'halves',  out: 1.7, up: .9, g: 16, spin: 1.8, rest: .05, slide: .35, life: 1.05, dust: 5, v: .5, hot: 1 }, // splits open, the inside cools
    8: { cut: 'lumps',   out: .8,  up: 1.7, g: 2.6, spin: 1.2, rest: .3, slide: .9, life: 1.2, dust: 5, v: 1.4 },     // hardly any weight up here
  },
  // switch HELD.ice: two kinds break in their own way wherever they stand. slant: stems shear at an angle. pulse: a light runs down inside from each blow. open: how strongly the broken heart glows, then fades
  KIND: window.HELD && window.HELD.ice ? {
    glacier: { cut: 'rind', out: 2.1, up: .5, g: 15, spin: .9, rest: .05, slide: 1.5, life: 1.15, dust: 7, v: 1.5, slant: 1.5, pulse: 1, open: .8, ring: 1, sing: 1 },    // a slab shears off at a slant, drops and slides away over the snow
    prism: { cut: 'splinters', out: 2.6, up: 2, g: 18, spin: 4, rest: .35, slide: .8, life: .85, dust: 3, v: 1.8, slant: .7, pulse: .7, open: .5, ring: 1, sing: 1.35 }, // needles snap and ring
    skyglass: { cut: 'splinters', out: 2.6, up: 2.2, g: 19, spin: 3.6, rest: .32, slide: .7, life: .8, dust: 4, v: 1.6, pulse: .5, open: .45, ring: 1, sing: 1.15 },     // cut gems tumble
    sunstone: { cut: 'staves', out: 1.4, up: .5, g: 18, spin: 2.2, rest: .12, slide: .4, life: 1, dust: 5, v: .95, tip: 1, pulse: .6, open: .9, sing: .7 },              // the columns topple like cut logs, warm inside
    heart: { cut: 'splinters', out: 3.6, up: 3.1, g: 20, spin: 7, rest: .4, slide: .6, life: .65, dust: 3, v: 1.7, pulse: 1.3, open: .9, ring: 1, sing: 1.5 },           // bolts burst apart at the kinks
    chime: { cut: 'staves', out: 1.2, up: .4, g: 15, spin: 2, rest: .16, slide: .5, life: 1.1, dust: 3, v: 1.6, tip: 1, pulse: .8, open: .5, ring: 1, sing: 1.7 },        // pipes go over one by one, ringing
    bellquartz: { cut: 'splinters', out: 2, up: 1.6, g: 18, spin: 2.6, rest: .35, slide: .6, life: .9, dust: 4, v: 1.2, pulse: .9, open: .6, ring: 1, sing: .5 },        // a low bell note
    aurora: { cut: 'rind', out: 1.5, up: 1.1, g: 6.5, spin: 1.4, rest: .1, slide: .9, life: 1.35, dust: 4, v: 1.5, pulse: 1.1, open: .8, sing: 1.25 },                    // sheets that float down
    northlight: { cut: 'rind', out: 2.1, up: 1.7, g: 8, spin: 1.8, rest: .15, slide: .8, life: 1.25, dust: 3, v: 1.6, pulse: 1.1, open: .8, sing: 1.45 },                 // the fan lets go blade by blade
  } : {},
};
if (window.rockFeel) window.rockFeel.kinds(MINEFEEL.KIND);
if (window.HELD && window.HELD.ice && window.ICE) window.ICE.late();
const minefeel = (() => {
  if (!(window.HELD && window.HELD.minefeel)) return { on: false };
  const RF = window.rockFeel || null; // rockfeel.js: prism, northlight and stormsilver answer the pick in their own way
  const MAXC = 12, q3 = V3(), q4 = V3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E3 = new T.Euler();
  const skyOf = n => { const k = n.isle || ''; return k.startsWith('reef') ? 2 : k.startsWith('belt') ? 3 : k.startsWith('crest') ? 4 : k.startsWith('frost') ? 5 : k.startsWith('ruin') ? 6 : k.startsWith('ember') ? 7 : k.startsWith('quiet') ? 8 : k.startsWith('far') ? 4 : 1; };
  const wayOf = n => MINEFEEL.KIND[n.type] || MINEFEEL.SKY[skyOf(n)];
  const byHand = n => !!n.d.dig && n.type !== 'vault' && n.type !== 'wreck'; // plants, salt and soft ground: they come apart, but softly
  const heavy = it => { const i = ITEMS[it] || {}; return /ore|iron|lode|lead|brass|cog|stone|gear/.test(it) ? 1 : /wool|silk|moss|cap|pumice/.test(it) ? 0 : i.natural ? .55 : .8; };

  /* ----- cutting a shape into pieces ----- */
  function seedsFor(cut, bb, seed) { // points in the shape's own space, plus a stretch: a stretch above 1 along an axis makes the cuts cross that axis more often
    const s = [], c = bb.getCenter(V3()), h = bb.getSize(V3()).multiplyScalar(.5), r = (i, k) => hash3(i + seed * 13, k, 7) - .5, add = (x, y, z) => s.push([c.x + x * h.x, c.y + y * h.y, c.z + z * h.z]); let m = [1, 1, 1];
    if (cut === 'lumps') { for (let i = 0; i < 6; i++) { const a = i * 1.047 + r(i, 1) * .7; add(Math.cos(a) * .66, (i % 2 ? .05 : -.25) + r(i, 2) * .25, Math.sin(a) * .66); } for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5 + r(i, 3) * .7; add(Math.cos(a) * .42, .58 + r(i, 4) * .3, Math.sin(a) * .42); } add(r(9, 1) * .3, .05, r(9, 2) * .3); }
    else if (cut === 'slabs') { m = [.45, 1.9, .45]; for (let i = 0; i < 5; i++) { const y = -.72 + i * .36, a = i * 1.9 + seed; add(Math.cos(a) * .5, y + r(i, 1) * .05, Math.sin(a) * .5); if (i > 0) add(-Math.cos(a) * .5, y + .05 + r(i, 2) * .05, -Math.sin(a) * .5); } }
    else if (cut === 'staves') { m = [1.5, .32, 1.5]; for (let i = 0; i < 7; i++) { const a = i * .8976 + r(i, 1) * .5; add(Math.cos(a) * .68, r(i, 2) * .3, Math.sin(a) * .68); } }
    else if (cut === 'splinters') { m = [1.15, .75, 1.15]; for (let i = 0; i < 12; i++) { const a = i * 2.4 + r(i, 1) * .5, k = .3 + .5 * ((i * 5 % 12) / 12); add(Math.cos(a) * k, -.6 + 1.4 * i / 11, Math.sin(a) * k); } }
    else if (cut === 'rind') { add(0, -.1, 0); for (let i = 0; i < 9; i++) { const y = i < 5 ? .05 : i < 8 ? .62 : .95, a = i * (i < 5 ? 1.257 : 2.094) + r(i, 1) * .4, k = i < 5 ? .88 : i < 8 ? .6 : .05; add(Math.cos(a) * k, y, Math.sin(a) * k); } }
    else if (cut === 'blocks') { m = [1, 1.25, 1]; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = i % 2 ? .48 : -.48, z = i > 1 ? .48 : -.48, o = j % 2 ? .3 : -.12; add(x + (z > 0 ? o : -o) * .6 + r(j * 4 + i, 1) * .09, -.6 + j * .6 + r(j * 4 + i, 2) * .09, z + r(j * 4 + i, 3) * .09); } }
    else if (cut === 'halves') { const a = seed * 1.3; for (let i = 0; i < 3; i++) add(Math.cos(a + i * 2.094) * .5, .05 + r(i, 1) * .2, Math.sin(a + i * 2.094) * .5); for (let i = 0; i < 2; i++) add(Math.cos(a + 1 + i * 3.1) * .55, .62, Math.sin(a + 1 + i * 3.1) * .55); }
    return { s, m };
  }
  const STR = 11; // numbers per corner: place 3, direction 3, colour 3, glow, spare
  /* Clusters (crystals, plants, wrecks) are not cut like a boulder: each stem or plank is its own piece, and the big ones snap across. */
  function stems(P, ix, cnt, seed, slant = .35) {
    const par = [], root = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }, at = new Map(), vid = new Int32Array(cnt); for (let t = 0; t < cnt; t++) { const i = ix ? ix.getX(t) : t, k = Math.round(P.getX(i) * 1500) + '_' + Math.round(P.getY(i) * 1500) + '_' + Math.round(P.getZ(i) * 1500); let v = at.get(k); if (v === undefined) { at.set(k, v = par.length); par.push(v); } vid[t] = v; if (t % 3) { const a = root(vid[t - 1]), b = root(v); if (a !== b) par[a] = b; } }
    const by = new Map(); for (let t = 0; t < cnt; t++) { const r = root(vid[t]), i = ix ? ix.getX(t) : t; let o = by.get(r); if (!o) by.set(r, o = { r, lo: V3(9, 9, 9), hi: V3(-9, -9, -9), c: V3(), n: 0 }); q3.set(P.getX(i), P.getY(i), P.getZ(i)); o.lo.min(q3); o.hi.max(q3); o.c.add(q3); o.n++; }
    const L = [...by.values()]; for (const o of L) { o.c.divideScalar(o.n); o.size = o.lo.distanceTo(o.hi); } L.sort((a, b) => b.size - a.size); const big = L.slice(0, 7), s = []; let left = MAXC - big.length;
    big.forEach((o, k) => { o.cells = [s.length]; const cutIn = left > 0 && o.size > .75 ? (left > 1 && (o.size > 1.9 || big.length < 3) ? 3 : 2) : 1; left -= cutIn - 1; // the long way of the stem: from its foot to its farthest corner
      let far = V3(), bd = -1; for (let t = 0; t < cnt; t += 2) { if (root(vid[t]) !== o.r) continue; const i = ix ? ix.getX(t) : t; q3.set(P.getX(i), P.getY(i), P.getZ(i)); const dd = q3.distanceTo(o.c); if (dd > bd) { bd = dd; far.copy(q3); } } const ax = far.sub(o.c); ax.x += (hash3(k, 1, seed) - .5) * bd * slant; ax.z += (hash3(k, 2, seed) - .5) * bd * slant;
      for (let i = 0; i < cutIn; i++) { const u = cutIn === 1 ? 0 : (i / (cutIn - 1) - .5) * 1.05 + (hash3(k, i, 5) - .5) * .12; if (i) o.cells.push(s.length); s.push([o.c.x + ax.x * u, o.c.y + ax.y * u, o.c.z + ax.z * u]); } });
    for (const o of L.slice(7)) { let b = 0, bd = 1e9; s.forEach((p, i) => { const e = Math.hypot(p[0] - o.c.x, p[1] - o.c.y, p[2] - o.c.z); if (e < bd) { bd = e; b = i; } }); o.cells = [b]; } // small bits go with the stem they sit on
    return { s, m: [1, 1, 1], cellsAt: t => by.get(root(vid[t])).cells }; }
  function nuggets(P, ix, cnt) { // on an ore boulder the nuggets are never cut: each stays whole and goes with the piece it sits on. Returns, per triangle, the middle of its nugget (or null for the boulder itself)
    const par = [], root = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }, at = new Map(), vid = new Int32Array(cnt); for (let t = 0; t < cnt; t++) { const i = ix ? ix.getX(t) : t, k = Math.round(P.getX(i) * 1500) + '_' + Math.round(P.getY(i) * 1500) + '_' + Math.round(P.getZ(i) * 1500); let v = at.get(k); if (v === undefined) { at.set(k, v = par.length); par.push(v); } vid[t] = v; if (t % 3) { const a = root(vid[t - 1]), b = root(v); if (a !== b) par[a] = b; } }
    const by = new Map(); let top = null; for (let t = 0; t < cnt; t++) { const r = root(vid[t]), i = ix ? ix.getX(t) : t; let o = by.get(r); if (!o) by.set(r, o = { c: V3(), n: 0 }); o.c.x += P.getX(i); o.c.y += P.getY(i); o.c.z += P.getZ(i); o.n++; if (!top || o.n > top.n) top = o; } for (const o of by.values()) { o.c.divideScalar(o.n); o.cell = -1; } return t => { const o = by.get(root(vid[t])); return o === top ? null : o; }; }
  function* fracture(src, d, cut, seed) {
    if (!src.boundingBox) src.computeBoundingBox(); const size = src.boundingBox.getSize(V3()).length(), P = src.attributes.position, NO = src.attributes.normal, CO = src.attributes.color, GL = src.attributes.glow, ix = src.index, cnt = ix ? ix.count : P.count, stem = !d.base, plan = stem ? stems(P, ix, cnt, seed, src.userData.heart && MINEFEEL.KIND.glacier ? src.userData.heart.slant : .35) : seedsFor(cut, src.boundingBox, seed), { s, m } = plan, lone = stem ? null : (yield, nuggets(P, ix, cnt)), N = Math.min(MAXC, s.length); yield;
    const warp = stem || cut === 'blocks' ? 0 : cut === 'slabs' || cut === 'staves' ? .055 : .1; // stone breaks along wandering lines, crystal and cut stone along flat ones
    const F = (x, y, z, out) => { const w = warp ? noise(x * 3.1 + seed, y * 3.1, z * 3.1) * warp : 0, w2 = warp ? noise(y * 3.3, z * 3.3 + seed, x * 3.3) * warp : 0; for (let i = 0; i < N; i++) { const a = (x + w - s[i][0]) * m[0], b = (y + w2 - s[i][1]) * m[1], c = (z - w - s[i][2]) * m[2]; out[i] = a * a + b * b + c * c; } return out; };
    const gap = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) gap[i * N + j] = 2 * Math.hypot((s[i][0] - s[j][0]) * m[0], (s[i][1] - s[j][1]) * m[1], (s[i][2] - s[j][2]) * m[2]) || 1;
    const low = f => { let b = 0; for (let i = 1; i < N; i++) if (f[i] < f[b]) b = i; return b; }, tmp = new Float32Array(N);
    let only = null; const vert = i => { const a = new Float32Array(STR + N); a[0] = P.getX(i); a[1] = P.getY(i); a[2] = P.getZ(i); a[3] = NO.getX(i); a[4] = NO.getY(i); a[5] = NO.getZ(i); a[6] = CO.getX(i); a[7] = CO.getY(i); a[8] = CO.getZ(i); a[9] = GL ? GL.getX(i) : 0; F(a[0], a[1], a[2], tmp); for (let k = 0; k < N; k++) a[STR + k] = only && !only.includes(k) ? 1e3 : tmp[k]; return a; };
    const pos = [], nor = [], col = [], glo = [], crk = [], segs = new Map(), cen = Array.from({ length: N }, () => [0, 0, 0, 0, 9, 0]);
    const put = (a, c, e, cap, nx, ny, nz) => { pos.push(a[0], a[1], a[2]); nor.push(nx ?? a[3], ny ?? a[4], nz ?? a[5]); col.push(a[6], a[7], a[8]); glo.push(a[9]); crk.push(c, e, cap); const o = cen[c]; o[0] += a[0]; o[1] += a[1]; o[2] += a[2]; o[3]++; if (a[1] < o[4]) o[4] = a[1]; };
    const edge = (a, c) => { let e = 9; if (only && only.length > 2 && c !== only[0] && c !== only[only.length - 1]) return 9; /* the middle of a stem has a cut at both ends and nothing between to measure from: its neighbours carry the line */ for (let j = 0; j < N; j++) if (j !== c) e = Math.min(e, (a[STR + j] - a[STR + c]) / gap[c * N + j] ); return Math.max(0, e); };
    const mix = (a, b, t) => { const o = new Float32Array(STR + N); for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };
    const cache = ix && !stem ? new Map() : null, get = i => { if (!cache) return vert(i); let v = cache.get(i); if (!v) cache.set(i, v = vert(i)); return v; };
    for (let t = 0; t < cnt; t += 3) { if (t % 90 === 0) yield; if (stem) only = plan.cellsAt(t);
      const nug = lone && lone(t); if (nug && nug.cell < 0) nug.cell = low(F(nug.c.x, nug.c.y, nug.c.z, tmp));
      const A = get(ix ? ix.getX(t) : t), B = get(ix ? ix.getX(t + 1) : t + 1), D = get(ix ? ix.getX(t + 2) : t + 2), own = new Set([low(A.subarray(STR)), low(B.subarray(STR)), low(D.subarray(STR))]);
      if (nug) { for (const v of [A, B, D]) put(v, nug.cell, 9, 0); continue; }
      const long = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) + Math.hypot(D[0] - B[0], D[1] - B[1], D[2] - B[2]) > .5; if (long) for (const [a, b] of [[A, B], [B, D], [D, A]]) for (const k of [.2, .4, .6, .8]) own.add(low(mix(a, b, k).subarray(STR)));
      if (stem && src.userData.heart && MINEFEEL.KIND.glacier) for (const i of only) own.add(i); // slanted cuts can clip just the corner of a long face: every piece of this stem gets its say
      if (own.size === 1) { const c = own.values().next().value; for (const v of [A, B, D]) put(v, c, edge(v, c), 0); continue; }
      if (!stem) for (let i = 0; i < N; i++) own.add(i); // near a cut every piece gets its say, so the corners where three meet are never missed
      for (const c of own) { let poly = [A, B, D];
        for (let j = 0; j < N && poly.length; j++) { if (j === c) continue; const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = a[STR + c] - a[STR + j], fb = b[STR + c] - b[STR + j]; if (fa <= 1e-6) out.push(a); if ((fa < -1e-6 && fb > 1e-6) || (fa > 1e-6 && fb < -1e-6)) out.push(mix(a, b, fa / (fa - fb))); } poly = out; }
        if (poly.length < 3) continue; for (let i = 1; i < poly.length - 1; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) put(v, c, edge(v, c), 0);
        for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; for (let j = 0; j < N; j++) if (j !== c && Math.abs(a[STR + c] - a[STR + j]) < 2e-5 && Math.abs(b[STR + c] - b[STR + j]) < 2e-5) { const k = c * N + j; let l = segs.get(k); if (!l) segs.set(k, l = []); l.push(a, b); } } }
    }
    // the inside: every cut is closed with fresh stone, and ore shows in the heart of an ore rock
    const lo = d.base ? C(d.base[0]) : null, hi = d.base ? C(d.base[1]) : null, vein = d.vein ? C(d.vein) : null, mean = new T.Color(0, 0, 0); { let k = 0; for (let i = 0; i < col.length; i += 90) { mean.r += col[i]; mean.g += col[i + 1]; mean.b += col[i + 2]; k++; } mean.multiplyScalar(1 / k); }
    const rim = lo ? lo.clone().lerp(hi, .35).multiplyScalar(.8) : d.crystal ? mean.clone().lerp(C('#ffffff'), .22) : mean.clone().multiplyScalar(.62), core = vein ? rim.clone().lerp(vein, .5) : lo ? rim.clone().multiplyScalar(1.18) : d.crystal ? mean.clone().lerp(C('#ffffff'), .3) : rim.clone().multiplyScalar(.85), heart = MINEFEEL.KIND.glacier && src.userData.heart, inner = heart ? heart.glow : vein ? .05 : d.crystal ? .04 : 0, n = V3(), u = V3(), w = V3(); if (heart) { rim.set(heart.rim); core.set(heart.core); }
    yield; if (!stem) { // where three cuts meet, an edge runs through the inside: from the skin to a corner deep in the rock, or between two such corners
      const ends = new Map(), key = v => Math.round(v[0] * 800) + '_' + Math.round(v[1] * 800) + '_' + Math.round(v[2] * 800), corners = new Map(), tri = (a, b, c) => [a, b, c].sort((x, y) => x - y).join();
      for (const [k, l] of segs) { const c = Math.floor(k / N), j = k % N; for (const v of l) for (let i = 0; i < N; i++) if (i !== c && i !== j && Math.abs(v[STR + c] - v[STR + i]) < 4e-5) { const t = tri(c, j, i); let e = ends.get(t); if (!e) ends.set(t, e = new Map()); e.set(key(v), v); } }
      const sq = s.map(p => p[0] * p[0] * m[0] * m[0] + p[1] * p[1] * m[1] * m[1] + p[2] * p[2] * m[2] * m[2]), M3 = new T.Matrix3(), R3 = V3(), at = (p, i) => (p.x - s[i][0]) ** 2 * m[0] * m[0] + (p.y - s[i][1]) ** 2 * m[1] * m[1] + (p.z - s[i][2]) ** 2 * m[2] * m[2];
      for (let a = 0; a < N; a++) { yield; for (let b = a + 1; b < N; b++) for (let c = b + 1; c < N; c++) for (let e = c + 1; e < N; e++) { const row = i => [0, 1, 2].map(k => 2 * m[k] * m[k] * (s[i][k] - s[a][k])), A = row(b), B = row(c), D = row(e); M3.set(...A, ...B, ...D); if (Math.abs(M3.determinant()) < 1e-6) continue;
        R3.set(sq[b] - sq[a], sq[c] - sq[a], sq[e] - sq[a]).applyMatrix3(M3.invert()); const f = at(R3, a); let ok = true; for (let i = 0; i < N && ok; i++) if (i !== a && i !== b && i !== c && i !== e && at(R3, i) < f - 1e-6) ok = false; if (!ok) continue; const v = new Float32Array(STR + N); v[0] = R3.x; v[1] = R3.y; v[2] = R3.z; for (const t of [tri(a, b, c), tri(a, b, e), tri(a, c, e), tri(b, c, e)]) { let l = corners.get(t); if (!l) corners.set(t, l = []); l.push(v); } } }
      const reached = new Set(), join = (t, a, b) => { const q = t.split(',').map(Number); for (const c of q) for (const j of q) if (c !== j) { const k = c * N + j; let l = segs.get(k); if (!l) segs.set(k, l = []); l.push(a, b); } };
      for (const [t, e] of ends) { const v = [...e.values()], cs = corners.get(t) || []; if (v.length === 1 && cs.length) { const mc = src.boundingBox.getCenter(q4), b = cs.length > 1 && Math.hypot(cs[1][0] - mc.x, cs[1][1] - mc.y, cs[1][2] - mc.z) < Math.hypot(cs[0][0] - mc.x, cs[0][1] - mc.y, cs[0][2] - mc.z) ? cs[1] : cs[0]; reached.add(b); join(t, v[0], b); } else if (v.length === 2) join(t, v[0], v[1]); else if (v.length > 2) for (let i = 0; i + 1 < v.length; i += 2) join(t, v[i], v[i + 1]); }
      for (let go = true, k = 0; go && k < 4; k++) { go = false; for (const [t, cs] of corners) if (!ends.has(t) && cs.length === 2 && !cs.used && (reached.has(cs[0]) || reached.has(cs[1]))) { cs.used = 1; reached.add(cs[0]); reached.add(cs[1]); join(t, cs[0], cs[1]); go = true; } }
      yield;
    }
    if (!stem) for (const l of segs.values()) { // any outline still open is closed across its two loose ends, so no piece is ever hollow
      const deg = new Map(), kk = v => Math.round(v[0] * 800) + '_' + Math.round(v[1] * 800) + '_' + Math.round(v[2] * 800); for (const v of l) { const k = kk(v), o = deg.get(k) || [0, v]; o[0]++; deg.set(k, o); } const loose = [...deg.values()].filter(o => o[0] % 2).map(o => o[1]);
      while (loose.length > 1) { const a = loose.pop(); let b = 0, bd = 1e9; loose.forEach((v, i) => { const e = Math.hypot(v[0] - a[0], v[1] - a[1], v[2] - a[2]); if (e < bd) { bd = e; b = i; } }); l.push(a, loose.splice(b, 1)[0]); } }
    { // separate loops on one cut (a cluster of crystals is cut through several times) are closed one by one
      for (const [k, l] of [...segs]) { const par = new Map(), root = x => { while (par.get(x) !== x) x = par.get(x); return x; }; const near = [], ks = l.map(heart ? v => { let q = near.find(o => Math.abs(o[0] - v[0]) + Math.abs(o[1] - v[1]) + Math.abs(o[2] - v[2]) < .004); if (!q) near.push(q = v); return q; } : key); /* corners a hair apart are one corner, or the ring falls into arcs and the cut shows as a pinwheel */ for (const x of ks) if (!par.has(x)) par.set(x, x); for (let i = 0; i < l.length; i += 2) { const a = root(ks[i]), b = root(ks[i + 1]); if (a !== b) par.set(a, b); } const by = new Map(); for (let i = 0; i < l.length; i += 2) { const r = root(ks[i]); let o = by.get(r); if (!o) by.set(r, o = []); o.push(l[i], l[i + 1]); } segs.set(k, [...by.values()]); }
    }
    const F1 = new Float32Array(STR), F2 = new Float32Array(STR), F3 = new Float32Array(STR), set = (o, a, b, k, cc, g) => { for (let i = 0; i < 3; i++) o[i] = a[i] + (b[i] - a[i]) * k; o[6] = cc.r; o[7] = cc.g; o[8] = cc.b; o[9] = g; return o; };
    let turn = 0; for (const [k, loops] of segs) for (const l of loops) { if (++turn % 6 === 0) yield; const c = Math.floor(k / N), j = k % N, mid = [0, 0, 0]; let W = 0; for (let i = 0; i < l.length; i += 2) { const a = l[i], b = l[i + 1], L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); W += L; for (let q = 0; q < 3; q++) mid[q] += (a[q] + b[q]) * .5 * L; } if (W < 1e-6) continue; for (let q = 0; q < 3; q++) mid[q] /= W;
      u.set((s[j][0] - s[c][0]) * m[0] * m[0], (s[j][1] - s[c][1]) * m[1] * m[1], (s[j][2] - s[c][2]) * m[2] * m[2]).normalize(); const bump = (hash3(Math.min(c, j) + 1, Math.max(c, j) + 1, seed) - .5) * Math.min(.05 * size, W * .05) * (warp ? 1 : .3) * (c < j ? 1 : -1); mid[0] += u.x * bump; mid[1] += u.y * bump; mid[2] += u.z * bump;
      for (let i = 0; i < l.length; i += 2) { let a = l[i], b = l[i + 1]; n.set(a[0] - mid[0], a[1] - mid[1], a[2] - mid[2]); w.set(b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]); n.cross(w); const L = n.length(); if (L < 1e-7) continue; n.divideScalar(L); if (n.dot(u) < 0) { [a, b] = [b, a]; n.negate(); }
        n.lerp(u, .8).normalize(); set(F1, a, mid, 0, rim, 0); set(F2, b, mid, 0, rim, 0); set(F3, mid, mid, 0, core, inner); for (const v of [F1, F2, F3]) put(v, c, 9, 1, n.x, n.y, n.z); } }
    yield;
    { // last look: any piece that still has a hole (its cut ran deep inside the rock, where nothing on the skin shows it) gets the hole closed, so none is ever hollow
      const by = Array.from({ length: N }, () => []), M = pos.length / 3; for (let t = 0; t < M; t += 3) by[crk[t * 3]].push(t);
      for (let c = 0; c < N; c++) { yield; const grid = new Map(), pts = [], E = new Map(), gk = (x, y, z) => x * 73856093 ^ y * 19349663 ^ z * 83492791, S = 250;
        const id = i => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], X = Math.floor(x * S - .5), Y = Math.floor(y * S - .5), Z = Math.floor(z * S - .5); for (let q = 0; q < 8; q++) { const l = grid.get(gk(X + (q & 1), Y + (q >> 1 & 1), Z + (q >> 2))); if (l) for (const v of l) if (Math.abs(pts[v][0] - x) < .0015 && Math.abs(pts[v][1] - y) < .0015 && Math.abs(pts[v][2] - z) < .0015) return v; }
          const k = gk(Math.floor(x * S), Math.floor(y * S), Math.floor(z * S)), l = grid.get(k), v = pts.length; pts.push([x, y, z]); l ? l.push(v) : grid.set(k, [v]); return v; };
        let w8 = 0; for (const t of by[c]) { if (++w8 % 150 === 0) yield; const v = [id(t), id(t + 1), id(t + 2)]; for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (a === b) continue; const q = a < b ? a * 65536 + b : b * 65536 + a, o = E.get(q); if (o) o[2]++; else E.set(q, [a, b, 1]); } }
        const open = [...E.values()].filter(o => o[2] % 2); if (!open.length) continue; const par = new Map(), root = x => { while (par.get(x) !== x) x = par.get(x); return x; }; for (const [a, b] of open) { if (!par.has(a)) par.set(a, a); if (!par.has(b)) par.set(b, b); const p = root(a), q = root(b); if (p !== q) par.set(p, q); }
        const comp = new Map(); for (const o of open) { const r = root(o[0]); let l = comp.get(r); if (!l) comp.set(r, l = []); l.push(o); }
        for (const l of comp.values()) { yield; const mid = [0, 0, 0]; let W = 0; for (const [a, b] of l) { const A = pts[a], B = pts[b], L = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); W += L; for (let q = 0; q < 3; q++) mid[q] += (A[q] + B[q]) * .5 * L; } if (W < (heart ? .35 : .02)) continue; for (let q = 0; q < 3; q++) mid[q] /= W;
          const T3 = l.map(([a, b]) => { q3.set(pts[a][0] - mid[0], pts[a][1] - mid[1], pts[a][2] - mid[2]); q4.set(pts[b][0] - mid[0], pts[b][1] - mid[1], pts[b][2] - mid[2]); return q4.cross(q3).clone(); }), av = V3(); for (const x of T3) av.add(x); av.normalize();
          l.forEach(([a, b], i) => { n.copy(T3[i]); if (n.length() < 1e-7) return; n.normalize().lerp(av, .45).normalize(); set(F1, pts[b], mid, 0, rim, 0); set(F2, pts[a], mid, 0, rim, 0); set(F3, mid, mid, 0, core, inner); for (const v of [F1, F2, F3]) put(v, c, 9, 1, n.x, n.y, n.z); }); } }
    }
    yield;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(glo, 1)); g.setAttribute('crk', new T.Float32BufferAttribute(crk, 3));
    yield; if (typeof weld === 'function') try { weld(g); } catch (e) { } g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; if (typeof ADMIT !== 'undefined') ADMIT.ok.add(g); yield;
    const cells = cen.map((o, i) => { const c = V3(o[0], o[1], o[2]).divideScalar(Math.max(1, o[3])); return { i, c, n: o[3], low: o[4], r: 0, hx: 0, hy: 0, hz: 0 }; });
    for (let i = 0, k = 0; i < pos.length; i += 3, k += 3) { const o = cells[crk[k]], r = Math.hypot(pos[i] - o.c.x, pos[i + 1] - o.c.y, pos[i + 2] - o.c.z); o.r += r / Math.max(1, o.n); o.hx = Math.max(o.hx, Math.abs(pos[i] - o.c.x)); o.hy = Math.max(o.hy, Math.abs(pos[i + 1] - o.c.y)); o.hz = Math.max(o.hz, Math.abs(pos[i + 2] - o.c.z)); }
    yield { g, cells, tris: pos.length / 9 };
  }
  const cuts = new Map(); let built = 0, ms = 0, prep = null, slice = 0; // src shape + way of cutting -> pieces
  const keyOf = n => n.mfSrc || n.mesh.geometry;
  function cutOf(n, make) { const src = keyOf(n), way = wayOf(n).cut, id = src.uuid + way; let f = cuts.get(id); if (f) { cuts.delete(id); cuts.set(id, f); return f; } if (!make) return null;
    const t0 = performance.now(); f = null; if (prep && prep.id === id) { while (!f) f = prep.gen.next().value || null; prep = null; } else { const g = fracture(src, n.d, way, 1 + cuts.size % 5); while (!f) f = g.next().value || null; } f.id = id; f.users = 0; cuts.set(id, f); built++; ms = Math.max(ms, performance.now() - t0);
    for (const [k, o] of cuts) { if (cuts.size <= MINEFEEL.keep) break; if (!o.users && o !== f) { o.g.dispose(); cuts.delete(k); } } return f; }

  /* ----- the look of a cut rock: the game's own rock materials, plus one place and turn per piece and a line along each cut ----- */
  const PARS = `attribute vec3 crk; uniform vec4 uPQ[${MAXC}]; uniform vec4 uPT[${MAXC}]; vec3 mfTurn(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }\n`, PLACE = `int ci = int(crk.x + .5); transformed = mfTurn(uPQ[ci], transformed * uPT[ci].w) + uPT[ci].xyz;`;
  function dress(base, U2, depth) {
    const m = base.clone(), before = base.onBeforeCompile, key = base.customProgramCacheKey ? base.customProgramCacheKey() : ''; // clone keeps the settings, the patch is put on again below
    m.onBeforeCompile = (s, r) => { if (!depth && before) before.call(m, s, r); Object.assign(s.uniforms, U2);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PARS + (depth ? '' : 'varying vec3 vCrk; varying vec3 vRock;')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (depth ? '' : 'vCrk = crk; vRock = position;') + PLACE);
      if (depth) return; s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mfTurn(uPQ[int(crk.x + .5)], objectNormal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCrk; varying vec3 vRock; uniform vec4 uCrack; uniform vec3 uStruck; uniform vec3 uInk; uniform float uHeat, uGrain; float mfPulse;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          mfPulse = 0.; { float far = distance(vRock, uStruck), run = smoothstep(uCrack.y, uCrack.y - .5, far); // the cracks run outward from the blow and thin toward their ends
            float w = uCrack.x * run * (1. - .45 * smoothstep(0., 1.6, far)), px = fwidth(vCrk.y);
            float line = w > .0005 ? 1. - smoothstep(w, w + px + .006, vCrk.y) : 0., lip = w > .0005 ? (1. - smoothstep(w * 1.5, w * 2.6 + px, vCrk.y)) * (1. - line) : 0.;
            diffuseColor.rgb = mix(diffuseColor.rgb * (1. + .28 * lip), uInk, line * .93 * (1. - step(.5, vCrk.z)));
            mfPulse = uCrack.w * (1. - smoothstep(0., .42, abs(far - uCrack.z))) * (.35 + 1.4 * line + .9 * lip); // the light that runs through ice from the blow (zero for every other rock)
            if (vCrk.z > .5) { // fresh stone: soft bands and a scatter of darker and lighter grains, so a broken face reads as rock
              vec3 g3 = floor(vRock * 15.), g4 = fract(vRock * 15.) - .5; float h = fract(sin(dot(g3, vec3(12.99, 78.23, 37.72))) * 43758.5), dot3 = (1. - smoothstep(.16, .3 + px, length(g4))) * step(.72, h);
              float band = sin(vRock.y * 21. + sin(vRock.x * 4.3 + vRock.z * 3.1) * 1.6); diffuseColor.rgb *= 1. + uGrain * (.1 * band + dot3 * (h > .87 ? .5 : -.38)); }
            }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vCrk.z > .5) roughnessFactor = 1.; // a broken face is matte: it never glints' + (RF ? '\nroughnessFactor = max(roughnessFactor, .6); // and a fallen blade lying toward the sun does not flash' : ''))
        .replace('#include <opaque_fragment>', 'outgoingLight += (diffuseColor.rgb * 1.1 + (uGrain < .5 ? vec3(0.) : vec3(.16, .035, .005))) * uHeat * step(.5, vCrk.z) + (diffuseColor.rgb * 1.5 + uInk * .5) * mfPulse;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'minefeel' + (depth ? 'd' : key); return m;
  }
  const slots = [];
  function newSlot() { const U2 = { uPQ: { value: Array.from({ length: MAXC }, () => new T.Vector4(0, 0, 0, 1)) }, uPT: { value: Array.from({ length: MAXC }, () => new T.Vector4(0, 0, 0, 1)) }, uCrack: { value: new T.Vector4(0, 0, 0, 0) }, uStruck: { value: V3() }, uInk: { value: C('#1d1420') }, uHeat: { value: 0 }, uGrain: { value: 1 } };
    const s = { U: U2, prop: dress(MAT.prop, U2), crystal: dress(MAT.crystal, U2), depth: dress(new T.MeshDepthMaterial(), U2, true), ghost: new T.Mesh(new T.BufferGeometry(), MAT.prop), n: null, f: null, mode: '', t: 0, P: Array.from({ length: MAXC }, () => ({ t: V3(), v: V3(), q: new T.Quaternion(), w: V3(), s: 1, off: 0, down: 0, done: false, rx: 0, rz: 0, floor: 0, out: 0 })) };
    const g = s.ghost; g.visible = false; g.castShadow = g.receiveShadow = true; g.frustumCulled = false; g.userData.keep = true; g.customDepthMaterial = s.depth; scene.add(g); slots.push(s); return s; }
  const matOf = (s, n) => n.d.crystal ? s.crystal : s.prop;
  function claim(n) { let s = slots.find(o => !o.mode); if (!s && slots.length < MINEFEEL.slots) s = newSlot();
    if (!s) { let b = null, bd = 0; for (const o of slots) if (o.mode === 'rock' && o.n !== mining.target) { const d = Math.hypot(o.n.x - hero.pos.x, o.n.z - hero.pos.z); if (d > bd) { bd = d; b = o; } } if (b && bd > Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z)) { undress(b); s = b; } } return s || null; }
  function still(s, f) { s.f = f; f.users++; s.U.uCrack.value.z = s.U.uCrack.value.w = 0; s.t = 0; s.ph = 0; s.U.uHeat.value = 0; for (let i = 0; i < MAXC; i++) { const p = s.P[i]; p.t.set(0, 0, 0); p.v.set(0, 0, 0); p.q.identity(); p.w.set(0, 0, 0); p.s = 1; p.off = 0; p.done = i >= f.cells.length; p.down = 0; p.loose = 0; p.rx = hash3(i, 5, 3) - .5; p.rz = hash3(i, 9, 4) - .5; } }
  function wear(n) { const f = cutOf(n, true), s = claim(n); if (!s) return null; still(s, f); s.n = n; n.mf = s; s.mode = 'rock'; s.U.uGrain.value = n.d.crystal ? .15 : 1; s.jolt = 0; s.jx = s.jz = 0; s.grip = s.want = 0; s.ringing = s.dent = s.bx = s.bz = s.bvx = s.bvz = 0; s.run = 0; s.fell = 0; s.rang = 0; n.mfSrc = n.mesh.geometry; n.mfMat = n.mesh.material; n.mesh.geometry = f.g; n.mesh.material = matOf(s, n); n.mesh.customDepthMaterial = s.depth; s.U.uInk.value.set(n.d.crystal ? '#f4fbff' : n.d.dig ? '#2a1a18' : '#1d1420'); return s; }
  function undress(s) { const n = s.n; if (n && n.mf === s) { n.mesh.geometry = n.mfSrc; n.mesh.material = n.mfMat; n.mesh.customDepthMaterial = undefined; n.mesh.rotation.x = n.mesh.rotation.z = 0; n.mesh.position.set(n.x, n.y - .12, n.z); n.mf = null; n.mfSrc = null; } if (s.f) s.f.users--; s.f = null; s.n = null; s.mode = ''; s.ghost.visible = false; }
  function place(s) { const c = s.f.cells, A = s.U.uPQ.value, B = s.U.uPT.value; for (let i = 0; i < c.length; i++) { const p = s.P[i]; q3.copy(c[i].c).multiplyScalar(p.s).applyQuaternion(p.q); A[i].set(p.q.x, p.q.y, p.q.z, p.q.w); B[i].set(c[i].c.x + p.t.x - q3.x, c[i].c.y + p.t.y - q3.y, c[i].c.z + p.t.z - q3.z, p.s); } }

  /* ----- chips and dust: one draw call each, and nothing at all while none are in the air ----- */
  const dm = new T.Object3D();
  function pool(N, geo, spin) { const m = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: '#ffffff' }), N); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); m.count = 0; m.visible = false; m.frustumCulled = false; m.userData.keep = true; m.castShadow = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); const L = [];
    return { m, L, show() { dm.position.copy(hero.pos); dm.scale.setScalar(0); dm.updateMatrix(); m.setMatrixAt(0, dm.matrix); m.instanceMatrix.needsUpdate = true; m.count = 1; m.visible = true; }, add(x, y, z, s, life, vx, vy, vz, g, c, floor, w = 1, h = 1) { if (L.length >= N) L.shift(); L.push({ w, h, x, y, z, s, life, t: 0, vx, vy, vz, g, c, floor, r: Math.random() * 6, hop: 0 }); },
      step(dt) { let n = 0; for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt) >= L[i].life) L.splice(i, 1);
        for (const p of L) { const u = Math.max(0, p.t / p.life); if (p.t < 0) continue; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .5; p.vz *= .5; p.hop++; } if (!spin) { const k = Math.exp(-3.2 * dt); p.vx *= k; p.vz *= k; p.vy *= k; }
          const k = spin ? 1 - smooth(.65, 1, u) : smooth(0, .12, u) * (1 - u) * (1 - u) * 1.35, a = p.hop > 1 ? 0 : p.t; if (p.hop < 2) p.a = a; dm.position.set(p.x, p.y, p.z); dm.scale.set(p.s * k * p.w, p.s * k * (spin ? p.h : .5), p.s * k * p.w); dm.rotation.set(spin ? p.r + p.a * 9 : 0, p.r + p.a * (spin ? 6 : .5), 0); dm.updateMatrix(); m.setMatrixAt(n, dm.matrix); m.instanceColor.setXYZ(n, p.c.r, p.c.g, p.c.b); n++; }
        m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } }; }
  const bare = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; };
  const chips = pool(40, bare(move(rough(new T.DodecahedronGeometry(1, 0), .3, 1.7, 3), 0, 0, 0, 0, 0, 0, 1, .7, .85)), true);
  const dust = pool(24, T.mergeGeometries([[0, 0, 0, 1], [.95, -.1, .3, .62], [-.85, -.05, -.4, .7]].map(([x, y, z, r]) => bare(rough(move(new T.SphereGeometry(r, 6, 4), x, y, z), .14, 2.1, 4)))), false);
  const cols = new Map(); function tone(n) { let c = cols.get(n.type); if (c) return c; const b = n.d.base, it = C((ITEMS[n.d.item] || {}).color || '#b0a8a0'); c = { rock: b ? C(b[0]).lerp(C(b[1]), .55) : n.d.crystal ? it.clone().lerp(C('#ffffff'), .25) : it.clone().lerp(C('#6b4a3a'), .45), ore: it.clone().lerp(C('#ffffff'), .2) }; c.dust = c.rock.clone().lerp(C(n.isle && n.isle.startsWith('frost') ? '#f4f8ff' : '#d9ccc4'), .55); if (MINEFEEL.KIND[n.type] && n.d.crystal) { c.rock = it.clone().lerp(C('#ffffff'), .7); c.ore = it.clone(); } cols.set(n.type, c); return c; }
  const gy = (x, z, y) => { const g = groundAt(x, z, y + 1.2); return g < -100 ? -1e4 : g; };
  function chip(n, x, y, z, k, dx, dz, sp) { const c = tone(n), g = n.y + .03, F = RF && RF.KIND[n.type] && RF.KIND[n.type].chip; if (F) k = Math.round(k * F.n); for (let i = 0; i < k; i++) { const a = Math.random() * 6.283, v = sp * (.5 + Math.random() * .8) * (F ? F.sp : 1), s = .035 + Math.random() * .055; chips.add(x + Math.sin(a) * .1, y + (Math.random() - .3) * .2, z + Math.cos(a) * .1, s, (.45 + Math.random() * .35) * (F ? F.life : 1), dx * v + Math.sin(a) * v * .8, (1.8 + Math.random() * 2.6) * (F ? F.up : 1), dz * v + Math.cos(a) * v * .8, F ? F.g : 16, i % 3 ? c.rock : c.ore, g, F ? F.w : 1, F ? F.h : 1); } }
  function puff(n, x, y, z, k, sp, s) { const c = tone(n).dust; k = Math.ceil(k * 1.3); s *= .8; for (let i = 0; i < k; i++) { const a = i / k * 6.283 + Math.random() * .5; dust.add(x + Math.sin(a) * .25, y + .08, z + Math.cos(a) * .25, s * (.7 + Math.random() * .6), .5 + Math.random() * .35, Math.sin(a) * sp, .35 + Math.random() * .4, Math.cos(a) * sp, 0, c, -1e4); } }

  /* ----- a blow ----- */
  const local = (n, wx, wy, wz, k, o) => { const a = -n.mesh.rotation.y, x = wx - n.x, z = wz - n.z, cs = Math.cos(a), sn = Math.sin(a); return o.set((x * cs + z * sn) / k, (wy - (n.y - .12)) / k, (-x * sn + z * cs) / k); };
  const sizeOf = n => n.size * (1 - Math.pow(1 - n.grow, 3));
  function strike(n, s) { // where the pick meets the rock: on his side, a little above the middle
    const dx = hero.pos.x - n.x, dz = hero.pos.z - n.z, L = Math.hypot(dx, dz) || 1, r = Math.min(L, n.r * .85); s.sx = dx / L; s.sz = dz / L; const k = Math.max(.05, sizeOf(n)); s.wx = n.x + s.sx * r; s.wy = n.y + .62 * n.size; s.wz = n.z + s.sz * r; local(n, s.wx, s.wy, s.wz, k, s.U.uStruck.value); }
  // the pieces that have not fallen yet, the next to go first: near the blow and high up, never one that holds the others
  function next(s) { const c = s.f.cells, h = s.U.uStruck.value; let b = -1, bs = 1e9; for (let i = 0; i < c.length; i++) { const p = s.P[i]; if (p.off || p.done || c[i].n < 9 || c[i].c.y < .3) continue; const d = c[i].c.distanceTo(h) - c[i].c.y * (s.K && s.K.top || (s.n.d.crystal ? 1.1 : .45)); if (d < bs) { bs = d; b = i; } } return b; }
  function release(s, i, n, k, kick) { // one piece lets go of the rock and becomes a falling thing
    const K = s.K = s.K || wayOf(n), c = s.f.cells[i], p = s.P[i], a = n.mesh.rotation.y, soft = byHand(n) ? .55 : 1, m = 1 / k; p.off = 1; p.life = 0; p.from = c.c.y;
    let ox = c.c.x, oz = c.c.z, L = Math.hypot(ox, oz); if (L < .05) { ox = p.rx; oz = p.rz; L = Math.hypot(ox, oz) || 1; } ox /= L; oz /= L; // away from the middle of the rock, and a little away from the blow
    const aw = V3(-s.sx, 0, -s.sz).applyAxisAngle(V3(0, 1, 0), -a), sp = K.out * kick * soft * (.75 + hash3(i, 3, 8) * .5), high = clamp(c.c.y / 1.1);
    p.v.set((ox * sp + aw.x * .55 * kick) * m, (K.up * kick * soft * (.35 + high * .8)) * m, (oz * sp + aw.z * .55 * kick) * m); const w = K.spin * (K.tip ? 1 : 1.35) * (.6 + hash3(i, 4, 2) * .8) * kick;
    if (K.tip) p.w.set(oz * w, 0, -ox * w); else p.w.set((oz * .8 + p.rx) * w, p.rz * w, (-ox * .8 + p.rz) * w); // staves topple outward, everything else tumbles
    p.r = Math.max(.04, K.flat ? c.hy * .7 : K.tip ? Math.min(c.hx, c.hz) * .7 : c.r * .4); // how high its middle rests above the ground
     p.at = 0; p.ang = 0; p.tip = K.tip && c.c.y > .2 ? 1 : 0; p.stay = K.life * (.75 + hash3(i, 6, 1) * .45); if (RF && K.feel) RF.off(s, i, n, k, kick); }
  function fall(s, dt) { // every loose piece: fall, meet the ground, settle, crumble. Works for a rock that is still standing and for one that is gone
    const o = s.mode === 'rock' ? s.n.mesh : s.ghost, n = s.n, k = Math.max(.05, o.scale.x), K = s.K, g = K ? K.g / k : 0, cs = Math.cos(o.rotation.y), sn = Math.sin(o.rotation.y); let live = 0;
    for (let i = 0; i < s.f.cells.length; i++) { const p = s.P[i], c = s.f.cells[i]; if (!p.off || p.done) continue; live++; p.life += dt;
      p.v.y -= g * dt; if (RF && K && K.feel) RF.air(s, i, k, dt); p.t.addScaledVector(p.v, dt); if ((p.at -= dt) <= 0) { p.at = .08; const lx = (c.c.x + p.t.x) * k, lz = (c.c.z + p.t.z) * k, wx = o.position.x + lx * cs + lz * sn, wz = o.position.z - lx * sn + lz * cs, G = gy(wx, wz, o.position.y); p.floor = (G - o.position.y) / k + p.r; p.flat = p.floor; if (!p.down) p.floor = Math.min(p.floor, Math.max(p.from, p.r * .5)); p.wx = wx; p.wz = wz; p.gy = G; }
      if (p.tip === 1) { p.ang += p.w.length() * dt; const lean = Math.min(1, p.ang / 1.4); p.w.multiplyScalar(1 + dt * 5.5 * (.35 + lean)); p.floor = p.flat - p.r * .35 * lean + Math.max(0, p.from - p.r) * Math.cos(lean * 1.57); // a stave stands on its foot, leans, and goes over: its middle comes down along the arc
        if (lean >= 1) { p.tip = 2; p.down = 0; p.v.y = -2.2 / k; p.w.multiplyScalar(.12); } else if (c.c.y + p.t.y < p.floor) { p.t.y = p.floor - c.c.y; p.v.y = 0; } }
      const y = c.c.y + p.t.y; if (p.tip !== 1 && y < p.floor && p.v.y <= 0) { p.t.y += p.floor - y; const hit = -p.v.y * k; if (!p.down) { p.down = 1; if (!(RF && K.feel && RF.land(s, i, n, hit)) && hit > 1.4 && !s.soft) { if (s.dusty > 0) { s.dusty--; puff(n, p.wx, p.gy, p.wz, 2, .9, .06 + c.r * k * .1); } if (s.thuds > 0) { s.thuds--; sfx('drop', K.v * (.8 + (1 - Math.min(1, c.r)) * .5), .5); } } }
        if (hit > .9) { p.v.y *= -K.rest; p.w.multiplyScalar(.55); } else p.v.y = 0; const fr = Math.pow(K.slide * .5, hit > .9 ? .6 : dt * 9); p.v.x *= fr; p.v.z *= fr; p.w.multiplyScalar(Math.exp(-dt * (hit > .9 ? 0 : 9))); }
      if (K.flat && p.down) { Q2.set(0, p.q.y, 0, p.q.w || .001).normalize(); p.q.slerp(Q2, 1 - Math.exp(-dt * 11)); } // a slab settles onto its flat side
      const w = p.w.length(); if (w > .01) { Q.setFromAxisAngle(q4.copy(p.w).divideScalar(w), w * dt); p.q.premultiply(Q); }
      const u = (p.life - p.stay) / .36; if (u > 0) { p.s = Math.max(.0001, 1 - u * u); if (!p.gone) { p.gone = 1; if (s.crumbs > 0 && p.wx !== undefined) { s.crumbs--; puff(n, p.wx, p.gy, p.wz, 2, .5, .09); } } p.t.y -= dt * p.r * 1.2; if (u >= 1) { p.done = true; p.s = 0; p.gone = 0; } } }
    return live; }

  const pose = { t: 9, at: 0, len: 0, real: 0, on: false }; let inSwing = false, quiet = null;
  const hit0 = hitNode;
  hitNode = function (n, mult = 1) {
    if (!n || !n.alive || !n.mesh.visible || !state.play || Math.hypot(n.x - camera.position.x, n.z - camera.position.z) > MINEFEEL.far) return hit0.apply(this, arguments);
    let s = null, k = 1, x = 0, y = 0, z = 0, ry = 0; const mine = inSwing && n === mining.target;
    const late = !n.mf && n.hp < n.d.hp * .98, k0 = n.mesh.scale.x; try { s = n.mf || (cutOf(n, false) ? wear(n) : null); /* a shape not cut yet is never cut in the middle of a blow: this rock simply looks as it always has */ if (s) { strike(n, s); k = late ? Math.max(.05, k0) : Math.max(.05, sizeOf(n)); x = n.x; y = n.y; z = n.z; ry = n.mesh.rotation.y; } } catch (e) { console.error('minefeel', e); s = null; }
    const c0 = chunks.length, keep = sfx, held = []; let r; if (s) sfx = function (kind, p, v) { if (kind === 'break') held.push([p, v]); else if (!(RF && RF.KIND[n.type] && RF.hit(RF.KIND[n.type], kind, p, v, keep))) keep.apply(this, arguments); }; // the crack of the break is heard as the pieces let go
    try { r = hit0.apply(this, arguments); } finally { if (s) sfx = keep; }
    if (!s || !S) { for (const h of held) sfx('break', ...h); return r; }
    try { if (n.alive && late) undress(s); else if (n.alive) blow(n, s, mine); else shatter(n, s, x, y, z, k, ry, mine, held.length, c0); } catch (e) { console.error('minefeel', e); if (s.mode) undress(s); }
    return r; };
  function blow(n, s, mine) { const lost = 1 - n.hp / n.d.hp, c = s.f.cells.length; s.jolt = 1; s.jt = 0; s.want = lost; s.ph = 0; s.K = wayOf(n); s.pins = 2; s.soft = byHand(n); s.dusty = 2; s.thuds = 1; s.crumbs = 1;
    const go = Math.min(c - 3, Math.floor(lost * c * .55 + .15)); while (s.fell < go) { const i = next(s); if (i < 0) break; s.fell++; release(s, i, n, Math.max(.05, sizeOf(n)), .62); s.P[i].v.addScaledVector(q3.set(s.sx, .4, s.sz).applyAxisAngle(V3(0, 1, 0), -n.mesh.rotation.y), .9); }
    chip(n, s.wx, s.wy, s.wz, mine ? 6 : 3, s.sx, s.sz, 1.7); if (mine) hold(MINEFEEL.tap); if (RF && s.K.feel) RF.blow(s, n, mine); else if (lost > .45 && !s.soft) sfx('drop', s.K.v * .7, .35); if (s.K.sing) { sfx('clink', s.K.sing * (.95 - .3 * lost), .5); if (s.fell > (s.rang || 0)) sfx('drop', 2.6, .3); s.rang = s.fell; } } // a tired rock answers lower
  function shatter(n, s, x, y, z, k, ry, mine, loud, c0) { const g = s.ghost, f = s.f; const mat = matOf(s, n); f.users++; { const P = s.P.map(p => p.off); undress(s); s.f = f; s.P.forEach((p, i) => p.off = P[i]); } s.mode = 'fall'; s.n = n; s.K = wayOf(n); s.soft = byHand(n);
    g.geometry = f.g; g.material = mat; g.position.set(x, y - .12, z); g.rotation.set(0, ry, 0); g.scale.setScalar(k); g.visible = g.castShadow = true; g.updateMatrixWorld(true); s.U.uCrack.value.set(.022, 9, 0, 0); if (s.K.pulse) s.U.uCrack.value.w = 0; s.t = 0; s.wait = mine ? MINEFEEL.hold : .015; s.let = false; s.loud = loud; s.k = k; s.y = y; s.dusty = 4; s.thuds = 2; s.crumbs = 5; s.hot = s.K.open || (s.K.hot && !s.soft ? 1 : 0); s.U.uHeat.value = s.hot; s.x = x; s.z = z;
    s.hid = []; for (let i = c0; i < chunks.length; i++) if (!chunks[i].debris) { chunks[i].m.visible = false; s.hid.push(chunks[i]); } // they are still inside the rock
    if (mine) hold(MINEFEEL.hold); }
  function letGo(s) { const n = s.n, K = s.K; s.let = true; for (const c of s.hid) c.m.visible = true; s.hid = []; s.ghost.castShadow = false; // low in the grass and gone in a second: their shadows are not worth a second drawing
    if (RF && K.feel) RF.broke(s, n, s.loud); else if (s.loud) { sfx('break', s.soft ? 1.35 : K.v > 1.3 ? 1.25 : .75 + K.v * .25, s.soft ? .6 : 1); if (!s.soft) { if (K.ring || n.d.crystal) sfx('clink', .8 + K.v * .3, .8); if (K.sing) { sfx('clink', K.sing * .62, .9); sfx('clink', K.sing * .8, .6); } } }
    for (let i = 0; i < s.f.cells.length; i++) if (!s.P[i].off) release(s, i, n, s.k, 1); chip({ ...n, y: s.y }, s.x, s.y + .6 * n.size, s.z, n.d.crystal ? 12 : 9, 0, 0, 2.2); puff(n, s.x, s.y, s.z, (s.soft ? 5 : K.dust) + 3, 2.6 * n.size, .11 + .07 * n.size); }
  /* the pick stays in the rock for a moment, then the arm catches up within the same swing: hero.swing itself is untouched */
  function hold(secs) { pose.on = true; pose.at = hero.swing; pose.len = Math.min(secs / ST.swing, (1 - hero.swing) * .6); }
  const mine0 = updateMining;
  updateMining = function (dt, want) { if (pose.shown) { if (hero.swing === pose.put) hero.swing = pose.real; pose.shown = false; } /* only undone if nothing else has taken the arm since */ inSwing = hero.swing > .3 || want; try { return mine0(dt, want); } finally { inSwing = false; } };
  function posing() { if (!pose.on) return; const s = hero.swing; if (s < pose.at - .001 || s >= 1) { pose.on = false; return; } const e = pose.at + pose.len; pose.real = s; hero.swing = s <= e ? .6 : lerp(.6, 1, smooth(0, 1, (s - e) / Math.max(.05, 1 - e))); pose.put = hero.swing; pose.shown = true; }

  /* ----- loose pieces: the little ore crumbs become chips (one draw call for all), and the real pieces land with weight ----- */
  const spawn0 = spawnChunk;
  spawnChunk = function (item, x, y, z, away, debris = false) { if (!debris || !state.play) return spawn0.apply(this, arguments); const c = cols.get('~' + item) || cols.set('~' + item, C((ITEMS[item] || {}).color || '#cccccc').lerp(C('#ffffff'), .12)).get('~' + item), a = away ? Math.atan2(away.x - x, away.z - z) + (Math.random() - .5) * 2.6 : Math.random() * 6.283, v = 1.6 + Math.random() * 2.4; chips.add(x + Math.sin(a) * .45, y, z + Math.cos(a) * .45, .04 + Math.random() * .045, .6 + Math.random() * .25, Math.sin(a) * v, 3 + Math.random() * 2, Math.cos(a) * v, 20, c, y - .6); };
  let lastThud = 0;
  function pieces(dt) { for (const c of chunks) { if (c.debris) continue; const m = c.m; if (c.mfS === undefined) { c.mfS = m.scale.x; c.mfV = c.v.y; c.mfW = heavy(c.item); c.mfQ = 0; c.mfP = 0; }
      const base = c.mfS; if (c.mfV < -2.2 && (c.v.y > 0 || c.rest) && !c.fly) { const w = c.mfW, hard = clamp(-c.mfV / 8); c.mfP = -(5 + 5 * w) * hard; if (c.v.y > 0) c.v.y *= lerp(1.15, .5, w); // heavy ore hardly bounces, wool and caps do
          if (state.t - lastThud > .05 && Math.abs(m.position.x - hero.pos.x) < 12) { lastThud = state.t; sfx('drop', lerp(1.9, .85, w), .16 + .2 * w * hard); } if (w > .5 && hard > .5) dust.add(m.position.x, m.position.y - .06, m.position.z, .09, .38, 0, .25, 0, 0, DUST, -1e4); }
      c.mfV = c.v.y; if (c.mfP || c.mfQ) { c.mfP += (-c.mfQ * 420 - c.mfP * 22) * dt; c.mfQ += c.mfP * dt; if (Math.abs(c.mfQ) < .004 && Math.abs(c.mfP) < .05) c.mfQ = c.mfP = 0; const q = clamp(c.mfQ, -.4, .3); m.scale.set(base * (1 - q * .5), base * (1 + q), base * (1 - q * .5)); } } }
  const DUST = C('#d8cbc2');

  /* ----- every frame ----- */
  let scan = 0, warm = null, first = 0, extra = [];
  /* Nothing may be compiled or first handed to the graphics chip in the middle of play: on the console that kind of sudden work has cost the picture.
     So on the very first frame, before the title screen is shown, all slots are made and every material here is drawn once, shrunk to nothing. */
  function makeReady() { const e = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1], ['crk', 3]]) e.setAttribute(k, new T.Float32BufferAttribute(new Float32Array(3 * n), n)); e.boundingSphere = new T.Sphere(V3(), 1);
    while (slots.length < MINEFEEL.slots) newSlot(); for (const s of slots) { const m = new T.Mesh(e, s.crystal); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.keep = true; m.customDepthMaterial = s.depth; scene.add(m); extra.push(m); s.ghost.geometry = e; s.ghost.material = s.prop; s.ghost.visible = true; for (const o of [m, s.ghost]) { o.position.copy(hero.pos); o.updateMatrixWorld(true); } }
    for (const p of [chips, dust]) p.show(); }
  function readyDone() { for (const m of extra) scene.remove(m); extra.length = 0; for (const s of slots) if (!s.mode) s.ghost.visible = false; for (const p of [chips, dust]) if (!p.L.length) p.m.visible = false; }
  const wants = n => n.alive && !n.mf && n.mesh.visible && n.d.tier <= ST.pickTier && !cuts.has(keyOf(n).uuid + wayOf(n).cut);
  const begin = b => { const way = wayOf(b).cut, src = keyOf(b); prep = { n: b, id: src.uuid + way, gen: fracture(src, b.d, way, 1 + cuts.size % 5) }; };
  function carve(ms) { const t0 = performance.now(); let f = null; do f = prep.gen.next().value || null; while (!f && performance.now() - t0 < ms); if (state.play) slice = Math.max(slice, performance.now() - t0); if (!f) return;
    const n = prep.n; f.id = prep.id; f.users = 0; cuts.set(f.id, f); built++; prep = null; if (cuts.size > MINEFEEL.keep + 8) for (const [k, o] of cuts) { if (cuts.size <= MINEFEEL.keep + 8) break; if (!o.users && o !== f) { o.g.dispose(); cuts.delete(k); } } const s = claim(n); if (s) { still(s, f); s.mode = 'warm'; s.n = null; for (const p of s.P) p.s = 0; place(s); const g = s.ghost; g.geometry = f.g; g.material = matOf(s, n); g.position.copy(n.mesh.position); g.scale.setScalar(.01); g.visible = true; warm = { s, n: 0 }; } } // shown to the graphics chip once, shrunk to nothing, so the first blow never stumbles
  const cool = () => { if (++warm.n > 2) { const s = warm.s; s.f.users--; s.f = null; s.mode = ''; s.ghost.visible = false; warm = null; } };
  function onTitle() { if (warm) return cool(); if (prep) return carve(MINEFEEL.titleMs); if ((scan -= 1) > 0) return; let b = null, bd = MINEFEEL.near; if (cuts.size < MINEFEEL.keep) for (const n of nodes) { const d = Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z); if (d < bd && Math.abs(n.y - hero.pos.y) < 12 && wants(n)) { bd = d; b = n; } } if (b) begin(b); else scan = 30; }
  tick.push((t, dt) => {
    if (first < 6) { try { if (++first === 1) makeReady(); else if (first === 6) readyDone(); } catch (e) { first = 6; minefeel.err = minefeel.err || String(e && e.stack || e); console.error('minefeel', e); } }
    if (!S) return; if (!state.play) { if (first >= 6) try { onTitle(); } catch (e) { minefeel.err = minefeel.err || String(e && e.stack || e); prep = null; } return; } try {
      posing(); pieces(dt); chips.step(dt); dust.step(dt);
      if (warm) cool(); else if (prep) carve(1.6); // cut a little per frame while he walks up
      else if ((scan -= dt) <= 0) { scan = .1; let b = null, bd = 14; for (const n of nodes) { if (Math.abs(n.y - hero.pos.y) > 6) continue; const d = n === mining.target ? 0 : Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z); if (d < bd && wants(n)) { bd = d; b = n; } } if (b) begin(b); }
      for (const s of slots) { if (!s.mode || s.mode === 'warm') continue; s.t += dt; const n = s.n;
        if (s.mode === 'rock') { if (!n.alive || n.hp >= n.d.hp || n.mf !== s) { undress(s); continue; }
          // cracks: they run out from the blow, a touch too far, and settle; the pieces work loose along them
          s.ph += dt; const u = Math.min(1, s.ph / .13), pop = u < 1 ? 1 - Math.pow(1 - u, 3) : 1, over = Math.sin(Math.min(1, s.ph / .24) * Math.PI) * .35; s.grip = lerp(s.grip, s.want, 1 - Math.exp(-26 * dt)); const c = s.U.uCrack.value, run = s.want < .3 ? 1.05 : s.want < .6 ? 1.7 : 4;
          s.run = Math.max(s.run, lerp(s.run, run, pop * .5)); c.x = (.008 + .017 * s.grip) * (1 + over * .8); c.y = s.run; if (s.K && s.K.pulse) { const q = s.ph / .42; c.z = q * 2.9; c.w = q < 1 ? s.K.pulse * Math.sin(Math.min(1, q * 5) * 1.571) * (1 - q * q) : 0; }
          s.jt = (s.jt || 0) + dt; const j = Math.exp(-s.jt * 17) * Math.sin(s.jt * 52), k = Math.max(.05, sizeOf(n)), J = s.jolt * j * .05 * (1 - .4 * Math.min(1, n.size - .5)) * (s.K && s.K.still || 1); n.mesh.position.set(n.x - s.sx * J, n.y - .12, n.z - s.sz * J); n.mesh.rotation.x = -s.sz * J * .8; n.mesh.rotation.z = s.sx * J * .8; n.mesh.scale.setScalar(k);
          for (let i = 0; i < s.f.cells.length; i++) { const p = s.P[i], o = s.f.cells[i].c; if (p.off) continue; const L = Math.hypot(o.x, o.z) || 1, near = smooth(1.7, .2, o.distanceTo(s.U.uStruck.value)), g = (.05 * s.grip * s.grip + .012 * s.grip + over * .02) * (.35 + near), top = Math.max(0, o.y - .2); p.t.set(o.x / L * g, top * g * .35 - s.grip * .02 * top, o.z / L * g); E3.set(p.rx * .16 * s.grip * near + j * .05 * near * p.rz, p.rz * .12 * s.grip * near, p.rz * .16 * s.grip * near + j * .05 * near * p.rx); p.q.setFromEuler(E3); }
          if (RF && s.K && s.K.feel) RF.stand(s, n, dt); if (s.fell) fall(s, dt); place(s); }
        else { s.U.uCrack.value.x = s.let ? Math.max(.004, s.U.uCrack.value.x - dt * .2) : .02; if (!s.let) { const u = clamp(s.t / Math.max(.001, s.wait)), g = .045 * (1 - Math.pow(1 - u, 3)); for (let i = 0; i < s.f.cells.length; i++) { const p = s.P[i], o = s.f.cells[i].c; if (p.off) continue; const L = o.length() || 1; p.t.set(o.x / L * g, Math.max(0, o.y) * g * .6, o.z / L * g); } if (s.t >= s.wait) letGo(s); }
          if (s.hot) { s.hot = Math.max(0, s.hot - dt / 1.1); s.U.uHeat.value = s.hot * s.hot; } const live = fall(s, dt); if (s.let && !live) { undress(s); continue; } place(s); } }
    } catch (e) { if (!minefeel.err) { minefeel.err = String(e && e.stack || e); console.error('minefeel', e); } } });
  return { on: true, get busy() { return !!(prep || warm || first < 6 || !state.play && scan <= 0); }, gen: fracture, slots, cuts, chips, dust, skyOf, cutOf, pose, fracture(...a) { const g = fracture(...a); let f = null; while (!f) f = g.next().value || null; return f; }, get built() { return built; }, get worst() { return ms; }, get slice() { return slice; }, err: '' };
})();
