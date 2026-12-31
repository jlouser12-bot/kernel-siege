 








const sights = (() => {
  if (!(window.HELD && window.HELD.sights)) return null;
  const FIRST = 300, GAP = [2100, 2700], RIVER = 900, MISSED = [150, 300], EVENING = [360, 720], NIGHT = [.838, .925], TAU = Math.PI * 2;  
  const UP = V3(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a), near = (x, a, dt, k) => a + (x - a) * Math.exp(-k * dt);

   
   
  function skin(rings, m, caps = true) {
    const pos = [], ix = [], n = rings.length; for (const r of rings) for (let j = 0; j < m; j++) { const a = j / m * TAU, c = Math.cos(a) * r.a, s = Math.sin(a) * r.b; pos.push(r.p.x + r.u.x * c + r.v.x * s, r.p.y + r.u.y * c + r.v.y * s, r.p.z + r.u.z * c + r.v.z * s); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; ix.push(a, b, a + m, b, b + m, a + m); }
    if (caps) for (const [i, s] of [[0, 0], [n - 1, 1]]) { const c = pos.length / 3, r = rings[i]; pos.push(r.p.x, r.p.y, r.p.z); for (let j = 0; j < m; j++) s ? ix.push(c, i * m + j, i * m + (j + 1) % m) : ix.push(c, i * m + (j + 1) % m, i * m + j); }
    let vol = 0; for (let k = 0; k < ix.length; k += 3) { const [a, b, c] = [ix[k] * 3, ix[k + 1] * 3, ix[k + 2] * 3]; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
    if (vol < 0) for (let k = 0; k < ix.length; k += 3) { const q = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = q; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g; }
  const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1), ball = (r, a = 10, b = 7) => new T.SphereGeometry(r, a, b), rod = (a, b, h, n = 6) => new T.CylinderGeometry(a, b, h, n, 1, true);
  const tag = (g, part) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) g.deleteAttribute(k); g.setAttribute('part', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1)); return g; };
  const curve = (k, t) => { let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = smooth(a[0], b[0], t); return a.map((v, q) => lerp(v, b[q], u)); };

   
  function turtle(young) {
    const P = [], W = 8.3, L = 10.6, H = 4.0, add = (g, part = 0) => P.push(tag(g, part));
    const c = { keel: C('#7a4c3f'), plate: C('#d09a5c'), groove: C('#43303f'), rim: C('#e3c08a'), belly: C('#f3dcb4'), skin: C('#4f7f86'), pale: C('#d8e3c8'), deep: C('#2f5764'), moss: C('#4d8a4e'), mossL: C('#a3cf6e'), bark: C('#75504a'), leaf: C('#3f8a57'), leafL: C('#9ed873'), rose: C('#f0a3b4'), cream: C('#fff0d8'), stone: C('#a59aa6'), lamp: C('#ffd98a'), aqua: C('#8ff6ff') };
     
    const cen = [[0, 7.6], [0, 3.9], [0, 0], [0, -3.9], [0, -7.5]]; for (const s of [-1, 1]) cen.push([s * 4.7, 5.5], [s * 5.4, 1.8], [s * 5.3, -2.1], [s * 4.4, -5.7]);
    const plate = (x, z) => { let a = 1e9, b = 1e9, n = 0; for (let i = 0; i < cen.length; i++) { const d = Math.hypot((x - cen[i][0]) * (cen[i][0] ? 1 : .86), z - cen[i][1]); if (d < a) { b = a; a = d; n = i; } else if (d < b) b = d; } return [b - a, n, a]; };
    const NR = young ? 13 : 28, NA = young ? 36 : 90, wide = a => 1 + .05 * Math.cos(a * 2) - .035 * Math.sin(a), hgt = r => H * Math.pow(1 - Math.pow(Math.min(r / .93, 1), 2.1), .72);
    const top = (x, z) => { const r = Math.min(1, Math.hypot(x / W, z / L)), e = smooth(.8, .87, r); return hgt(r) + (r < .88 ? .5 * smooth(.1, 1.0, plate(x, z)[0]) - .2 : 0) * (1 - e) + (.34 - .12 * smooth(.88, 1, r)) * e; };
    const mossAt = (x, z) => young ? 0 : smooth(.12, .42, noise(x * .28 + 3, z * .28, 2) * .8 + .62 - Math.hypot(x / W, z / L) * .82);
    { const pos = [], ix = []; for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const r = i > NR - 4 ? [.87, .93, .985, 1][i - NR + 3] : Math.pow(i / (NR - 3), .85) * .87, a = j / NA * TAU, w = wide(a), scal = i > NR - 3 ? 1 + .024 * Math.cos(a * 22) : 1, x = Math.cos(a) * W * r * w * scal, z = Math.sin(a) * L * r * w * scal; pos.push(x, i === NR ? -.32 : top(x / w, z / w) + (i > NR - 4 && i < NR ? .1 * Math.cos(a * 22) : 0), z); }
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA; ix.push(a, b, a + NA, b, b + NA, a + NA); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
      add(paint(g, (v, k) => { const a = Math.atan2(v.z / L, v.x / W), w = wide(a), x = v.x / w, z = v.z / w, r = Math.hypot(x / W, z / L), [e, n, d] = plate(x, z); if (r > .84) { const q = Math.abs(((a / TAU * 22 + 44) % 1) - .5); return k.copy(c.rim).lerp(c.plate, smooth(.1, .4, q) * .5).lerp(c.groove, Math.max(smooth(.4, .5, q) * .75, smooth(.875, .85, r) * .8)); }  
        const out = smooth(2.6, .5, e);   k.copy(c.keel).lerp(c.plate, clamp(out * .9 + .16 * Math.sin(Math.atan2(z - cen[n][1], x - cen[n][0]) * 9))).lerp(c.rim, smooth(1.3, .6, e) * .75).multiplyScalar(.94 + .08 * Math.sin(n * 2.3)).lerp(c.groove, 1 - smooth(.18, .5, e)); const m = mossAt(x, z); return k.lerp(c.moss, m * .95).lerp(c.mossL, m * smooth(-.25, .6, noise(v.x * .8, v.z * .8, 5)) * .75); })); }
    { const pos = [], ix = []; for (const [q, y] of [[.997, -.31], [.86, -.42]]) for (let j = 0; j < NA; j++) { const a = j / NA * TAU, w = wide(a) * (q > .9 ? 1 + .024 * Math.cos(a * 22) : 1); pos.push(Math.cos(a) * W * q * w, y, Math.sin(a) * L * q * w); } for (let j = 0; j < NA; j++) { const b = (j + 1) % NA; ix.push(j, b, j + NA, b, b + NA, j + NA); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); add(paint(g, (v, k) => k.copy(c.belly).lerp(c.rim, .55))); }  
    { const rr = []; for (let i = 0; i <= 7; i++) { const q = i / 7, r = Math.cos(q * 1.5); rr.push({ p: V3(0, -.2 - Math.sin(q * 1.5) * 1.55, 0), u: X, v: Z, a: W * .91 * r, b: L * .91 * r }); } add(paint(skin(rr, young ? 18 : 30), (v, k) => { const q = Math.min(Math.abs(v.x), Math.abs(((v.z + 20) % 3.6) - 1.8)); return k.copy(c.belly).lerp(c.rim, 1 - smooth(.05, .5, q) * .75); })); }
     
    const tile = v => { const q = Math.abs(noise(v.x * 1.05, v.y * 1.05, v.z * .9)); return smooth(.02, .3, q); }, hide = (v, k, lo) => k.copy(c.pale).lerp(c.skin, tile(v)).lerp(c.deep, tile(v) * smooth(.1, .6, noise(v.x * .6, v.y, v.z * .6) + .2) * .7).lerp(c.belly, lo);
    { const K = [[0, 1.75, 1.35, -.35, 8.2], [.2, 1.6, 1.3, -.1, 9.9], [.42, 1.28, 1.12, .32, 11.6], [.55, 1.55, 1.42, .72, 12.8], [.7, 1.86, 1.72, .98, 14.0], [.82, 1.6, 1.42, .92, 15.2], [.93, .98, .84, .55, 16.2], [1, .2, .22, .12, 16.7]], rr = []; for (let i = 0; i <= (young ? 14 : 24); i++) { const q = curve(K, i / (young ? 14 : 24)); rr.push({ p: V3(0, q[3], q[4]), u: X, v: Y, a: q[1], b: q[2] }); }
      add(paint(skin(rr, young ? 14 : 22), (v, k) => { hide(v, k, smooth(0, -.8, v.y - lerp(-.2, .6, smooth(9, 13, v.z)))); if (v.z > 15.9) k.lerp(c.rim, smooth(15.8, 16.4, v.z)); const mouth = Math.abs(v.y - (.3 + (16.7 - v.z) * .1)); if (v.z > 14.6 && mouth < .13) k.multiplyScalar(.55); return k; }), 3);
      for (const s of [-1, 1]) { const e = V3(s * 1.5, 1.42, 14.75), q = young ? 1.25 : 1; add(paint(move(ball(.4 * q, 12, 9), e.x, e.y, e.z), (v, k) => { const d = Math.hypot(v.y - e.y, v.z - e.z - .07) / q; return k.set(d < .2 ? '#241c2c' : d < .31 ? '#c98a3c' : '#5f4038'); }), 3); add(paint(move(ball(.085 * q, 6, 5), e.x + s * .36 * q, e.y + .13, e.z + .16), C('#ffffff'), .9), 3); add(paint(move(new T.SphereGeometry(.47 * q, 12, 4, 0, TAU, 0, .92), e.x - s * .03, e.y + .02, e.z, 0, 0, -s * .12), (v, k) => k.copy(c.skin).lerp(c.deep, .35)), 3); add(paint(move(new T.TorusGeometry(.42 * q, .06, 6, 16), e.x + s * .05, e.y - .02, e.z, 0, Math.PI / 2 - s * .15), c.pale), 3); add(paint(move(ball(.07, 5, 4), s * .3, .92, 16.3), c.deep), 3); } }
     
    for (const s of [-1, 1]) for (const back of [0, 1]) { const n = young ? 9 : 16, rr = [], len = back ? 4.6 : 10.2, x0 = back ? 4.2 : 5.4, z0 = back ? -7.4 : 6.2; for (let i = -1; i <= n; i++) { const k = Math.max(0, i / n), ch = (back ? 1.45 : 2.05) * (1 - .52 * k) * Math.sqrt(1 - Math.pow(k, 5) * .97) * (.72 + .28 * smooth(0, .25, k)); rr.push({ p: V3(s * (x0 + k * len * (back ? .72 : .93) - (i < 0 ? 1.8 : 0)), -.85 - .35 * k, z0 - Math.pow(k, 1.5) * len * (back ? .95 : .72)), u: V3(s * .28 * k, 0, 1).normalize(), v: Y, a: ch, b: lerp(.52, .1, Math.pow(k, .7)) * (back ? .75 : 1) }); }
      add(paint(skin(rr, young ? 8 : 14), (v, k) => hide(v, k, smooth(-.05, -.3, v.y + .85 + .35 * clamp((Math.abs(v.x) - x0) / len)) * .8)), s * (back ? 2 : 1)); }
    add(paint(skin([[0, .7, -9.4], [.5, .42, -10.8], [1, .05, -12.2]].map(([k, r, z]) => ({ p: V3(0, -.5 - k * .3, z), u: X, v: Y, a: r, b: r * .8 })), 8), (v, k) => hide(v, k, 0)));
     
    if (!young) for (let i = 0; i < 22; i++) { const a = (i + .5) / 22 * TAU, w = wide(a); add(paint(move(ball(.15 + .04 * Math.sin(i * 5), 6, 4), Math.cos(a) * W * w * .955, .27, Math.sin(a) * L * w * .955, 0, 0, 0, 1, .7, 1), c.aqua, .7)); }

     
    const tuft = (x, z, h, col2) => { for (let b = 0; b < 3; b++) { const a = b * 2.1 + x * 7, g = new T.ConeGeometry(.09, h * (1 - b * .18), 3, 1, true); add(paint(move(g, x + Math.cos(a) * .12, top(x, z) + h * .42, z + Math.sin(a) * .12, Math.sin(a) * .32, a, -Math.cos(a) * .32), (v, k) => k.copy(c.moss).lerp(col2, clamp((v.y - top(x, z)) / h)))); } };
    const tree = (x, z, h, r, lean, blossom) => { const y = top(x, z) - .15, pts = [0, .35, .7, 1].map(k => V3(x + lean * k * k * h * .4, y + k * h, z + Math.sin(k * 3) * .16)); const cv = new T.CatmullRomCurve3(pts), rr = []; for (let i = 0; i <= 6; i++) { const k = i / 6, p = cv.getPoint(k); rr.push({ p, u: X, v: Z, a: lerp(r * .2, r * .085, Math.pow(k, .6)), b: lerp(r * .2, r * .085, Math.pow(k, .6)) }); } add(paint(skin(rr, 7), grad('#5e3f42', '#8d6450', y, y + h)));
      const e = pts[3]; const lo = blossom ? '#c9657f' : '#2f7050', hi = blossom ? '#ffd9dc' : '#a9de7c'; [[0, .25, 0, 1], [.75, -.1, .25, .7], [-.65, -.15, .4, .74], [.1, -.2, -.75, .72], [-.25, .72, -.1, .62]].forEach(([dx, dy, dz, q], i) => { const g = rough(move(new T.IcosahedronGeometry(r * q, young || i > 2 && r < 1.8 ? 1 : 2), 0, 0, 0, i, i * 2, 0, 1, .8, 1), .09, 1.7 / r, i * 3 + x); add(paint(move(g, e.x + dx * r, e.y + dy * r, e.z + dz * r), (v, k) => k.copy(C(lo)).lerp(C(hi), smooth(e.y - r * .7, e.y + r * 1.25, v.y + noise(v.x * 2, v.y * 2, v.z * 2) * r * .3)))); }); };
    if (young) { tree(.2, -.6, 2.3, 1.15, .5, false); for (const [x, z] of [[1.2, .3], [-1, -1.3], [-.6, .9]]) tuft(x, z, .8, c.mossL); }
    else {
      tree(-1.3, -1.8, 4.3, 2.0, -.35, true); tree(2.1, .6, 3.1, 1.45, .45, false); tree(.5, -5.3, 2.7, 1.25, .2, false); tree(-2.9, 2.2, 2.2, 1.0, -.6, false);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .14 + .42 * ((i * .618) % 1), x = Math.cos(a) * W * q, z = Math.sin(a) * L * q, r = .5 + .4 * Math.abs(Math.sin(i * 5)); add(paint(move(new T.SphereGeometry(r, 8, 4, 0, TAU, 0, 1.75), x, top(x, z) - r * .22, z, 0, i, 0, 1.15, .95, 1.15), (v, k) => k.copy(c.moss).lerp(c.mossL, smooth(0, r * .6, v.y - top(x, z)) * .9))); }
      for (let i = 0; i < 40; i++) { const a = i * 2.39996 + 1, q = .1 + .62 * Math.sqrt((i + .5) / 40), x = Math.cos(a) * W * q, z = Math.sin(a) * L * q; if (mossAt(x, z) > .35) tuft(x, z, .55 + .35 * Math.abs(Math.sin(i * 3.3)), i % 3 ? c.mossL : c.leafL); }
      for (let i = 0; i < 18; i++) { const a = i * 2.39996 + 2.2, q = .16 + .5 * Math.sqrt((i + .5) / 18), x = Math.cos(a) * W * q, z = Math.sin(a) * L * q, y = top(x, z), h = .55 + .2 * Math.sin(i * 7); add(paint(move(rod(.025, .035, h, 5), x, y + h / 2, z), c.leaf)); add(paint(move(ball(.17, 6, 4), x, y + h, z, 0, 0, 0, 1, .62, 1), i % 2 ? c.cream : c.rose, .12)); add(paint(move(ball(.07, 4, 3), x, y + h + .1, z), c.lamp, .5)); }
      for (let i = 0; i < 7; i++) { const a = [2.6, 2.75, 2.5, -.4, -.55, 4.4, 4.55][i], q = [.42, .5, .5, .5, .43, .5, .57][i], x = Math.cos(a) * W * q, z = Math.sin(a) * L * q, y = top(x, z), h = [.75, .5, .4, .7, .45, .6, .4][i]; add(paint(move(rod(.06, .1, h, 6), x, y + h / 2, z), c.cream)); add(paint(move(new T.SphereGeometry(h * .52, 10, 5, 0, TAU, 0, 1.6), x, y + h * .86, z, 0, 0, 0, 1, .7, 1), c.aqua, .55)); }  
      for (const [x, z, r] of [[1.0, 3.9, .75], [1.75, 4.35, .45], [-3.6, -3.7, .6], [3.6, -3.1, .5]]) add(paint(move(rough(new T.IcosahedronGeometry(r, 2), .16, 1.6, x), x, top(x, z) + r * .22, z, 0, x, 0, 1.1, .8, 1), (v, k) => k.copy(c.stone).lerp(c.moss, smooth(r * .25, r * .75, v.y - top(x, z)) * .8)));
      for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + .12 * Math.sin(i * 4), w = wide(a), x = Math.cos(a) * W * w * .95, z = Math.sin(a) * L * w * .95, len = 1.1 + 1.5 * Math.abs(Math.sin(i * 2.7)); if (Math.abs(Math.sin(a) - .72) < .13 && Math.abs(x) > 4) continue; for (const [o, l2] of [[0, 1], [.035, .62]]) { const rr = [], a2 = a + o, x2 = Math.cos(a2) * W * w * .985, z2 = Math.sin(a2) * L * w * .985; for (let q = 0; q <= 4; q++) { const k = q / 4; rr.push({ p: V3(x2, .32 - k * len * l2, z2), u: V3(-Math.sin(a), 0, Math.cos(a)), v: V3(Math.cos(a), 0, Math.sin(a)), a: .24 * Math.pow(1 - k * .96, .7) * (1 + .25 * Math.sin(q * 2.4)), b: .1 * (1 - k * .8) }); } add(paint(skin(rr, 6), (v, k) => k.copy(c.moss).lerp(c.mossL, smooth(.3, -len, v.y) * .8))); } }  
    }
    return T.mergeGeometries(P); }

   
  function crane() {
    const P = [], white = C('#fbf6ee'), shade = C('#c9cbe0'), ink = C('#39385a'), crown = C('#e8604f'), beak = C('#e9b765'), leg = C('#5b4a5e'), add = (g, p = 0) => P.push(tag(g, p));
    const K = [[0, .03, .02, .06, -1.05], [.12, .19, .09, .05, -.8], [.3, .27, .25, 0, -.35], [.45, .25, .27, -.02, .1], [.56, .13, .16, .03, .5], [.66, .072, .08, .08, .95], [.8, .058, .062, .06, 1.6], [.9, .095, .1, .1, 1.95], [.95, .062, .064, .1, 2.1], [1, .008, .01, .05, 2.46]], rr = []; for (let i = 0; i <= 22; i++) { const q = curve(K, i / 22); rr.push({ p: V3(0, q[3], q[4]), u: X, v: Y, a: q[1], b: q[2] }); }
    add(paint(skin(rr, 9), (v, k) => { k.copy(shade).lerp(white, smooth(-.25, .08, v.y)); if (v.z < -.82) k.lerp(ink, .85); if (v.z > .98 && v.z < 1.72) k.lerp(ink, smooth(.06, 0, v.y - .06) * .8); if (v.z > 1.86 && v.z < 2.1 && v.y > .13) k.copy(crown); if (v.z > 2.12) k.copy(beak); return k; }));
    for (const s of [-1, 1]) { add(paint(move(ball(.022, 5, 4), s * .085, .125, 2.02), ink)); add(paint(move(rod(.018, .022, 1.25, 5), s * .08, -.03, -1.45, Math.PI / 2), leg));
      const w = []; for (let i = 0; i <= 10; i++) { const k = i / 10, ch = lerp(.56, .3, k) * (1 + .12 * Math.sin(k * 3.1)); w.push({ p: V3(s * (.03 + k * 1.83), .08 + .06 * Math.sin(k * 3.1), .12 + .22 * Math.sin(k * 2.2) - k * .1 - ch * .45), u: Z, v: Y, a: ch, b: lerp(.055, .018, k) }); } add(paint(skin(w, 8), (v, k) => { const x = Math.abs(v.x), t = clamp((x - .14) / 1.72), lead = v.z - (.12 + .22 * Math.sin(t * 2.2) - t * .1 - .2); return k.copy(shade).lerp(white, smooth(.04, .1, v.y) * .8 + .2).lerp(ink, Math.max(smooth(1.45, 1.85, x), smooth(-.28, -.5, lead) * smooth(.3, .9, x) * .85)); }), s);
      for (let f = 0; f < 5; f++) { const a = .1 + f * .3, L = [.78, .86, .82, .7, .55][f], rr2 = []; for (let i = 0; i <= 3; i++) { const k = i / 3, r = k * L; rr2.push({ p: V3(s * (1.78 + Math.cos(a) * r), .1 + k * k * .1 - f * .004, .2 - f * .15 - Math.sin(a) * r), u: V3(s * Math.sin(a), 0, Math.cos(a)), v: Y, a: [.075, .085, .06, .012][i], b: .012 }); } add(paint(skin(rr2, 4), ink), s); } }
    return T.mergeGeometries(P); }

   
  function jelly() {
    const P = [], pale = C('#cfeaff'), warm = C('#ffe0a6'), rose = C('#e7b7f0'), add = (g, p = 0) => P.push(tag(g, p));
    const prof = [[.02, .5], [.2, .47], [.36, .36], [.46, .18], [.5, 0], [.47, -.1], [.4, -.13]].map(q => new T.Vector2(...q)); add(paint(new T.LatheGeometry(prof, 14), (v, k) => { const a = Math.atan2(v.z, v.x); return k.copy(pale).lerp(rose, smooth(.3, -.12, v.y) * .8).multiplyScalar(.86 + .14 * Math.cos(a * 7)); }, v => .3 + .3 * smooth(.35, -.1, v.y)));
    add(paint(move(new T.IcosahedronGeometry(.17, 1), 0, .12, 0, 0, 0, 0, 1, 1.15, 1), warm, 1.25), 2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2, r = i % 2 ? .3 : .16, len = i % 2 ? 1.25 : 1.75, w = i % 2 ? .035 : .06, pos = [], ix = []; for (let q = 0; q <= 6; q++) { const k = q / 6, ww = w * (1 - k * .8) * (1 + .5 * Math.sin(k * 14)); for (const s of [-1, 1]) pos.push(Math.cos(a) * r - Math.sin(a) * ww * s, -.06 - k * len, Math.sin(a) * r + Math.cos(a) * ww * s); if (q) { const b = q * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); add(paint(g, (v, k) => k.copy(rose).lerp(pale, clamp(-v.y / 1.6)), v => .5 * clamp(1 + v.y / 1.9)), 1); }
    return T.mergeGeometries(P); }

   
  function living(key, o, vert, { inst = false, uni = {}, frag = '', side } = {}) {
    const m = flat(o, { transparent: true, depthWrite: true, ...(side ? { side } : {}) }), was = m.onBeforeCompile; if (side) m.forceSinglePass = true; m.userData.u = uni;
    m.onBeforeCompile = s => { was(s); Object.assign(s.uniforms, uni);
      s.vertexShader = `attribute float part; ${inst ? 'attribute vec4 iA;' : 'uniform float uFade;'} uniform float uTime; varying float vFade, vPart; ${vert.head || ''}\nvec2 turn(vec2 q, float a){ float c = cos(a), n = sin(a); return vec2(q.x * c - q.y * n, q.x * n + q.y * c); }\n` + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (vert.normal || '')).replace('#include <begin_vertex>', `#include <begin_vertex>\nvFade = ${inst ? 'iA.w' : 'uFade'}; vPart = part;\n` + (vert.pos || ''));
      s.fragmentShader = 'varying float vFade, vPart;\n' + s.fragmentShader.replace('#include <opaque_fragment>', frag + '\n#include <opaque_fragment>').replace('#include <fog_fragment>', '#include <fog_fragment>\n{ vec3 fq = normalize(vFogRel); gl_FragColor.rgb = mix(skyGrad(normalize(vec3(fq.x, max(fq.y, .015), fq.z))), gl_FragColor.rgb, smoothstep(.3, 1., vFade)); gl_FragColor.a *= smoothstep(0., .4, vFade); }'); };
    m.customProgramCacheKey = () => 'sight-' + key; return m; }

  const SWIM = { head: 'uniform float uPh, uAmp, uLook, uNod;\nfloat finA(float p, float k){ return abs(p) < 1.5 ? uAmp * (.5 * sin(uPh - k * 1.05) + .08) : uAmp * .22 * sin(uPh * .5 + p + k); }',
    normal: 'float ap = abs(part), sg = sign(part), fk = 0., fa = 0.; if (ap > .5 && ap < 2.5) { fk = clamp((abs(position.x) - (ap < 1.5 ? 5.4 : 4.2)) / (ap < 1.5 ? 9.5 : 3.3), 0., 1.); fa = finA(part, fk) * sg; objectNormal.xy = turn(objectNormal.xy, fa); } float hw = ap > 2.5 ? smoothstep(8.6, 14., position.z) : 0.; if (hw > 0.) objectNormal.xz = turn(objectNormal.xz, -uLook * hw);',
    pos: `if (ap > .5 && ap < 2.5) { vec2 sh = vec2(sg * (ap < 1.5 ? 5.4 : 4.2), -.85); transformed.xy = sh + turn(transformed.xy - sh, fa); transformed.z += (ap < 1.5 ? 1.5 : .4) * uAmp * fk * cos(uPh - fk * 1.05); transformed.y += (position.z - (ap < 1.5 ? 4. : -9.)) * fk * uAmp * -.16 * cos(uPh - fk * 1.05); }
      if (hw > 0.) { transformed.xz = vec2(0., 9.) + turn(transformed.xz - vec2(0., 9.), -uLook * hw); transformed.y += hw * (uNod * 2.2 + .22 * sin(uPh + .6)); }` };
  const FLY = { normal: 'float wx = abs(position.x), sg = sign(part), a1 = 0., a2 = 0.; if (part != 0.) { a1 = iA.y * sin(iA.x) + .1; a2 = iA.y * 1.15 * sin(iA.x - 1.05) - .06; objectNormal.xy = turn(objectNormal.xy, sg * (wx > 1.0 ? a1 + a2 * .6 : a1)); }',
    pos: 'if (part != 0.) { float tk = iA.z, inn = min(wx, 1.0) - .14, ou = max(wx - 1.0, 0.); float x2 = .14 + inn * cos(a1) + ou * cos(a1 + a2), y2 = inn * sin(a1) + ou * sin(a1 + a2); transformed.x = sg * mix(x2, .14 + (x2 - .14) * .5, tk); transformed.y = position.y + y2 * (1. - .5 * tk); transformed.z -= tk * (.55 * inn + 1.0 * ou); }' };
  const DRIFT = { pos: 'float pu = pow(.5 + .5 * sin(iA.x), 2.); if (part < .5) { float lo = smoothstep(.4, -.12, position.y); transformed.xz *= 1. - .24 * pu * lo; transformed.y += pu * .07 * (1. - lo); } else if (part < 1.5) { float k = -position.y; transformed.xz *= 1. - .3 * pu * smoothstep(1.2, .1, k); transformed.x += sin(iA.x * .5 - k * 2.6) * .13 * k; transformed.z += cos(iA.x * .43 - k * 2.2) * .11 * k; }' };

  const uA = () => ({ uFade: { value: 0 }, uPh: { value: 0 }, uAmp: { value: 1 }, uLook: { value: 0 }, uNod: { value: 0 } });
  const NB = 9, NJ = 64, D = new T.Object3D(), made = {};
  function mesh(kind, geo, mat, n) { let m; if (n) { m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); geo.setAttribute('iA', a); geo.userData.noWeld = true; m.iA = a; } else m = new T.Mesh(geo, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.visible = false; m.userData.keep = 1; m.name = 'sight-' + kind; scene.add(m); return m; }
  const t0 = performance.now();
  const tMat = u => living('turtle', { rim: .6, glowAttr: 1, day: .12, nightGlow: 1.3 }, SWIM, { uni: u });
  { const g = turtle(false), y = turtle(true); if (typeof weld === 'function') { weld(g); weld(y); } made.old = mesh('wanderer', g, tMat(uA())); made.young = mesh('young', y, tMat(uA())); }
  const pack = g => { if (typeof weld === 'function') weld(g); return g; };
  made.birds = mesh('cranes', pack(crane()), living('crane', { rim: .5 }, FLY, { inst: true }), NB);
  made.lights = mesh('river', pack(jelly()), living('jelly', { rim: 1.1, glowAttr: 1, day: .3, nightGlow: .95 }, DRIFT, { inst: true, side: T.DoubleSide, frag: 'diffuseColor.a *= vPart > 1.5 ? 1. : vPart > .5 ? .62 : mix(.26, .92, pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6)); if (vPart > 1.5) { float fc = abs(dot(normalize(normal), normalize(vViewPosition))); diffuseColor.a = smoothstep(0., .75, fc); outgoingLight *= .45 + .65 * fc; }' }), NJ);
  made.lights.material.depthWrite = false; made.lights.renderOrder = 3; made.birds.renderOrder = made.old.renderOrder = made.young.renderOrder = 2;
  const buildMs = performance.now() - t0;

   
  const isles = () => Object.values(typeof ISLES === 'undefined' ? {} : ISLES).concat(typeof steps !== 'undefined' && Array.isArray(steps) ? steps : []).filter(i => i && i.R && i.at);
  let near_ = [], boxes = [], no = { isle: 0, thing: 0, mover: 0 }; const bx = new T.Box3(), sph = new T.Sphere(), w = V3(), w2 = V3();
  const CELL = 7, grid = new Set(), ck = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512; let slice = 0; const spent = () => performance.now() - slice > 2.5;  
  function* survey(P, reach) {  
    near_ = isles().filter(i => Math.hypot(i.x - P.x, i.z - P.z) < reach + i.R * 1.3); boxes = []; grid.clear(); const list = [];
    scene.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry && !(o.material && o.material.depthWrite === false) && o.material !== MAT.land && !o.name.startsWith('sight-')) list.push(o); }); yield;
    for (const o of list) { if (spent()) yield; const g = o.geometry; if (!g.attributes.position) continue; if (!g.boundingSphere) g.computeBoundingSphere(); sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (!(sph.radius < 90) || sph.radius < .25 || sph.center.distanceTo(P) > reach + sph.radius) continue; if (hero.root && isPart(o, hero.root)) continue;
      if (sph.radius < 8) { if (!g.boundingBox) g.computeBoundingBox(); boxes.push(new T.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld)); continue; }
      const p = g.attributes.position, st = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += st) { w.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); grid.add(ck(Math.floor((w.x - P.x) / CELL), Math.floor((w.y - P.y) / CELL), Math.floor((w.z - P.z) / CELL))); } }
    gridO.copy(P); if (typeof cables !== 'undefined') for (const c of cables) if (c.group.visible && c.A.distanceTo(P) < reach + 200) { const n = Math.ceil(c.A.distanceTo(c.B) / 6); for (let i = 0; i <= n; i++) { w.lerpVectors(c.A, c.B, i / n); w.y -= Math.sin(i / n * Math.PI) * (c.sag || 0); if (w.distanceTo(P) < reach + 30) boxes.push(new T.Box3(V3(w.x - 1, w.y - 1.5, w.z - 1), V3(w.x + 1, w.y + 1.5, w.z + 1))); } } }
  const gridO = V3();
  const isPart = (o, r) => { for (; o; o = o.parent) if (o === r) return true; return false; };
  const inIsle = (p, r, h, list = near_) => { for (const i of list) { const d = Math.hypot(p.x - i.x, p.z - i.z); if (d > i.R * 1.22 + r) continue; const a = i.at(p.x, p.z), top = (a > -1000 ? a : i.y + i.R * .1) + 7, bot = i.y - i.R * 1.5 - 4; if (p.y - h < top && p.y + h > bot) return i; } return null; };
  const inBox = (p, r, h) => { for (const b of boxes) if (p.x + r > b.min.x && p.x - r < b.max.x && p.z + r > b.min.z && p.z - r < b.max.z && p.y + h > b.min.y && p.y - h < b.max.y) return true; if (grid.size) { const f = (v, o) => Math.floor((v - o) / CELL); for (let x = f(p.x - r, gridO.x), X1 = f(p.x + r, gridO.x); x <= X1; x++) for (let z = f(p.z - r, gridO.z), Z1 = f(p.z + r, gridO.z); z <= Z1; z++) { const cx = (x + .5) * CELL + gridO.x - p.x, cz = (z + .5) * CELL + gridO.z - p.z; if (cx * cx + cz * cz > (r + 4) * (r + 4)) continue; for (let y = f(p.y - h, gridO.y), Y1 = f(p.y + h, gridO.y); y <= Y1; y++) if (grid.has(ck(x, y, z))) return true; } } return false; };
  const shipAt = V3(), movers = (p, r, h, tau) => {   const t = state.t + tau, a = -t * .035 + 4.15, b = t * .045 + 3.55; if (window.Merchant) Merchant.at(t, shipAt); else shipAt.set(4 + Math.cos(a) * 58, 15, -6 + Math.sin(a) * 58); return Math.hypot(p.x - shipAt.x, p.z - shipAt.z) < r + 12 && Math.abs(p.y - shipAt.y - 3) < h + 9 || Math.hypot(p.x - Math.cos(b) * 96, p.z + 20 - Math.sin(b) * 96) < r + 18 && Math.abs(p.y + 27 - Math.sin(t * .17) * 13) < h + 8; };

   
  function route(P, dir, side, dist, kind, sh) { const K = KIND[kind], L = sh[0], B = sh[1], tx = Math.cos(dir) * side, tz = -Math.sin(dir) * side, dx = Math.sin(dir), dz = Math.cos(dir);
    const r = { K, L, kind, P: P.clone(), dist, yC: 0, drop: sh[2], end: sh[3], fade: Math.min(34, L * .26),
      at(s, out) { const a = Math.abs(s), o = dist + s * s / (2 * B) + (K.wave ? Math.sin(s * .06 + side) * 4.5 * smooth(8, 40, a) : 0), y = this.yC - (s < 0 ? this.drop : this.end) * smooth(6, L, a) + (K.wave ? Math.sin(s * .045) * 2 : 0); return out.set(P.x + dx * o + tx * s, y, P.z + dz * o + tz * s); } }; return r; }
  const rim = (P, dir) => { let e = 0; for (let d = 1; d < 46; d += 1.5) if (groundAt(P.x + Math.sin(dir) * d, P.z + Math.cos(dir) * d, P.y + 14) > P.y - 14) e = d; return e; };
  const KIND = {
    wanderer: { half: 150, shapes: [[150, 190, 36, 34], [100, 120, 44, 30], [92, 95, 50, 46], [100, -260, 48, 40], [92, 160, 46, -34], [72, 120, 14, 10], [68, -240, 10, 10]], lift: [0, -7, 7, 15], speed: 5.2, r: 15.5, h: 7, gap: 18, min: 29, more: [0, 5, 12, 22, 34], y: e => lerp(-4, 3.5, smooth(4, 24, e)) },
    cranes: { half: 150, shapes: [[150, 260, 10, -16], [120, 200, -18, -24], [110, 130, 6, -30], [78, 150, 6, -10]], lift: [0, 8, 16], speed: 9.5, r: 15.5, h: 3.5, gap: 0, over: 1, min: 24, more: [0, 6, 14, 24], y: () => 5.5 },
    river: { half: 105, shapes: [[105, 120, 9, -7], [92, 90, -10, -14], [88, 70, 14, 16], [92, -300, 0, -12], [64, 100, 5, -5]], lift: [0, 7, 14], speed: 2.7, r: 6.5, h: 4.5, gap: 9, min: 13, more: [0, 4, 9, 16], wave: 1, over: 15, y: e => e > 15 ? 13 : lerp(1.6, 4.5, smooth(3, 15, e)) } };
  function* plan(kind, air) { const P = hero.pos.clone(), K = KIND[kind]; if (air) P.addScaledVector(vel, air.lead); yield* survey(P, K.half + 60); const look_ = state.camYaw + Math.PI, way = Math.atan2(vel.x, vel.z), along = air && turn(look_ - way) < .7, view = along ? way : look_, flip = Math.random() < .5 ? 1 : -1, p = V3(), dirs = []; for (const d of along ? [-.66, .66, -.9, .9, -1.2, 1.2] : [0, -.3, .3, -.6, .6, -.85, .85]) { yield; dirs.push([view + d, rim(P, view + d)]); } yield;
    for (const up of K.lift) for (const m of K.more) for (const sh of K.shapes) for (const [dir, e] of dirs) { const base = along ? K.min + 6 : K.over && e > K.over ? K.min : Math.max(K.min, e + K.gap); for (const side of [flip, -flip]) { if (spent()) yield; const r = route(P, dir, side, base + m, kind, sh); r.yC = P.y + K.y(e) + up; if (air) r.yC = P.y - (kind === 'wanderer' ? 2 : 0) + up; if (kind === 'wanderer' && P.y < 40) r.drop = Math.max(r.drop, r.yC + 58); r.dir = dir; if (clear(r, p) && (air || open(r, p))) return r; } }
    return null; }
   
  function open(r, p) { let n = 0; const c = camera.position; trunks = colliders.filter(q => q.r > .25 && q.y1 - q.y0 > 1.5 && q.y1 > c.y - 4 && q.y0 < c.y + 2 && Math.hypot(q.x - c.x, q.z - c.z) < 26); for (const s of [-42, -20, 2, 24]) { r.at(s, p); e2.copy(p).project(camera); if (e2.z > 1 || e2.x > .85 || e2.x < -.5 || Math.abs(e2.y) > .85) continue; let ok = true; for (let q = .02; q < .86 && ok; q += .028) { e2.lerpVectors(c, p, q); if (e2.distanceTo(c) > 1 && (groundAt(e2.x, e2.z, e2.y + 25) > e2.y || inBox(e2, .4, .4) || trunks.some(q => Math.hypot(q.x - e2.x, q.z - e2.z) < q.r + .5 && e2.y > q.y0 && e2.y < q.y1 + 5))) ok = false; } if (ok) n++; } if (n < 2) { no.hid = (no.hid || 0) + 1; return false; } return true; } const e2 = V3(); let trunks = [];
  const planNow = kind => { const g = plan(kind); let q; do { slice = performance.now(); q = g.next(); } while (!q.done); return q.value; };  
  function clear(r, p) { const K = r.K, A = r.L; for (let s = 0; s <= A; s += 6) for (const q of s ? [s, -s] : [0]) { r.at(q, p); const f = Math.abs(q) > A * .9 ? .6 : 1; const why = inIsle(p, K.r * f, K.h) ? 'isle' : inBox(p, K.r * f, K.h) ? 'thing' : movers(p, K.r, K.h, (q + Math.min(A, START[r.kind])) / K.speed) ? 'mover' : ''; if (why) { no[why]++; return false; } if (Math.hypot(p.x - r.P.x, p.z - r.P.z) < K.r * .8 && p.y - r.P.y < 9) return false; } return true; }

   
  let on = null, eye = V3(), seen = false; const pv = V3(), last = V3(), vel = V3(), a = V3(), b = V3(), c_ = V3(), log = [];
  const say = (k, p = 1, v = 1) => { try { sfx(k, p, v); } catch (e) { } };
  const done = ok => { const k = on && on.kind; made.old.visible = made.young.visible = made.birds.visible = made.lights.visible = false; on = null; seen = false; if (ok && S) { S.sights = { last: k, at: Math.round(S.playtime) }; log.push([k, S.playtime, S.clock, +eyeT.toFixed(1)]); if (log.length > 300) log.shift(); due = S.playtime + (eyeT >= 3 ? rnd(...GAP) : rnd(...MISSED)); Save.dirty = true; } eyeT = 0; };
   
  let eyeT = 0, eyeK = 0, inEye = false; const e_ = V3();
  function watch(dt) { if (!seen || state.panel) { inEye = false; return; } if (inEye) eyeT += dt; if ((eyeK -= dt) > 0) return; eyeK = .2; e_.copy(on.fly ? birds[2].p : eye).project(camera);   inEye = e_.z < 1 && e_.x > -.72 && e_.x < .92 && Math.abs(e_.y) < .92; if (inEye && !on.fly) for (let q = .1; q < .8; q += .1) { e_.lerpVectors(camera.position, eye, q); if (groundAt(e_.x, e_.z, e_.y + 25) > e_.y) { inEye = false; break; } } }
   
  const dawdle = (o, dt) => { const want = (o.idle ||= 0) < 45 && o.s - (o.kind === 'river' ? NJ * .71 : 0) > -50 && o.s - (o.kind === 'river' ? NJ * .71 : 0) < 26 && !inEye && eyeT < 9 ? .22 : 1; if (want < 1) o.idle += dt; return o.pace = near(o.pace ?? 1, want, dt, .8); };
  const heading = (r, s, out) => { r.at(s + 1.5, out); r.at(s - 1.5, c_); return out.sub(c_).normalize(); };

  function startWalk(kind, r, s0) { eyeT = 0; inEye = false; on = { kind, r, s: Math.max(-r.L, s0 ?? -START[kind]), t: 0, in: 0, air: s0 !== undefined, out: 1, gone: false, off: V3(), side: Math.random() < .5 ? 1 : -1 }; if (kind === 'cranes') flock(null); if (kind === 'river') jellies(); }
  const START = { wanderer: 84, cranes: 104, river: 50 - NJ * .71 };  
  const sc_ = s => s === 1 ? 1 : .5;  
  function swim(o, dt, t) { const K = o.r.K; if (o.lean === undefined) { heading(o.r, 0, a); o.lean = 0; o.leanTo = Math.sign((o.r.P.x - o.r.at(0, b).x) * a.z - (o.r.P.z - b.z) * a.x); } o.lean = near(o.lean, -o.leanTo * .24 * smooth(-60, -15, o.s) * smooth(60, 15, o.s) * smooth(0, 8, made.old.position.y + 3 - hero.pos.y + 6), dt, .6);  
    o.in = Math.min(1, o.in + dt / (o.air ? 1.8 : 3.5)); o.s += K.speed * dt * (.88 + .12 * Math.sin(o.ph || 0)) * dawdle(o, dt); o.ph = (o.ph || 0) + dt * 1.12; if (o.s > o.r.L) return done(true);
    const hd = o.head ||= V3(), put_ = (m, s, dx, dy, sc, ph) => { o.r.at(s, m.position); heading(o.r, s, hd); m.position.x += hd.z * dx + o.off.x; m.position.z += -hd.x * dx + o.off.z; m.position.y += dy + o.off.y + Math.sin(ph + 2.2) * .5 * sc; heading(o.r, s + 9, a); const bend = Math.atan2(hd.x * a.z - hd.z * a.x, hd.x * a.x + hd.z * a.z); m.rotation.set(-Math.asin(clamp(hd.y, -1, 1)) * .85 + Math.sin(ph + .9) * .02, Math.atan2(hd.x, hd.z), clamp(bend * 2.4, -.2, .2) + Math.sin(t * .31) * .025 + o.lean * sc_(sc), 'YXZ'); m.scale.setScalar(sc); };
    put_(made.old, o.s, 0, 0, 1, o.ph); const kid = o.s - 19 + Math.sin(t * .21) * 2.5; put_(made.young, kid, 6.5 * o.side + Math.sin(t * .33) * 1.2, 3.2 + Math.sin(t * .4) * .8, .27, o.ph * 1.9);
     
    const m = made.old.position, dh = Math.hypot(m.x - hero.pos.x, m.z - hero.pos.z), dy = Math.abs(m.y - hero.pos.y), k = smooth(33, 19, Math.hypot(dh, dy * 1.4)); a.set(m.x - hero.pos.x, 0, m.z - hero.pos.z).normalize(); const f = 1 - Math.exp(-dt * .9); o.off.x += (a.x * 9 * k - o.off.x) * f; o.off.z += (a.z * 9 * k - o.off.z) * f; o.off.y += (-13 * k - o.off.y) * f;
    const close = smooth(15, 21, Math.hypot(dh, dy * 1.2)), ends = s => smooth(-o.r.L, -o.r.L + o.r.fade, s) * smooth(o.r.L, o.r.L - o.r.fade, s); o.near = near(o.near ?? 1, close, dt, 3);
    const h = 1.3 * smooth(75, 40, dh); a.copy(hero.pos).sub(m); const la = Math.atan2(a.x, a.z) - made.old.rotation.y, lw = Math.atan2(Math.sin(la), Math.cos(la));  
    for (const [q, s, ph, amp] of [[made.old, o.s, o.ph, 1], [made.young, kid, o.ph * 1.9, 1.15]]) { const u = q.material.userData.u; u.uFade.value = ends(s) * o.near * o.out * smooth(0, 1, o.in); u.uPh.value = ph; u.uAmp.value = amp * (.85 + .15 * Math.sin(t * .23)); const wl = Math.abs(lw) < 2.2 ? clamp(lw, -.75, .75) * clamp(h) : 0; u.uLook.value = near(u.uLook.value, wl, dt, .9); u.uNod.value = near(u.uNod.value, clamp((hero.pos.y - m.y) * .02, -.25, .3) * clamp(h), dt, .9); q.visible = u.uFade.value > .004; }
    if (typeof gkit !== 'undefined' && gkit.puff && m.y > -47 && (o.y ?? 0) <= -47 && o.y !== undefined) for (let i = 0; i < 16; i++) { const g = i * 2.4, q = 5 + Math.random() * 7; gkit.puff(m.x + Math.cos(g) * q, -45 + Math.random() * 2, m.z + Math.sin(g) * q, 5 * (1 + Math.random()), 3.4, Math.cos(g) * 3, 2 + Math.random() * 3, Math.sin(g) * 3); }
    o.y = m.y; eye.copy(m); seen = dh < 110 && o.near * o.out * o.in > .5; if (!o.called && o.s > -62) { o.called = 1; say('sightold', 1, .9); } }

   
  const birds = Array.from({ length: NB }, (_, i) => ({ p: V3(), v: V3(), ph: i * .7, amp: .4, tuck: 0, fade: 0, roll: 0, yaw: 0, beat: 1, n: i }));
  const slotV = i => { const k = Math.ceil(i / 2), s = i % 2 ? 1 : -1; return [s * k * 3.4, -.22 * k, -k * 3.6]; };
  const slotHim = i => i < 3 ? [-(i + 1) * 4.0, .55 + (i + 1) * .55, 3 + (i + 1) * 4.3] : i < 8 ? [-12 - (i - 2) * 3.1, 2.2 + (i - 2) * .22, 15.9 - (i - 2) * 2.9] : [6.4, -.5, -.6];  
  function flock(him) { for (const q of birds) { q.fade = 0; q.tuck = 0; q.roll = 0; if (him) { const [x, y, z] = slotHim(q.n); q.p.set(hero.pos.x + him.z * (x * on.side - 16 * on.side) + him.x * (z - 44), hero.pos.y + y + 11, hero.pos.z - him.x * (x * on.side - 16 * on.side) + him.z * (z - 44)); q.v.copy(vel).multiplyScalar(1.35); } } }
  function drawBird(q, dt, t) { const sp = Math.hypot(q.v.x, q.v.z), yaw = Math.atan2(q.v.x, q.v.z), d = Math.atan2(Math.sin(yaw - q.yaw), Math.cos(yaw - q.yaw)), dy = d * (1 - Math.exp(-dt * 4)); q.yaw += dy; q.roll = near(q.roll, clamp(-dy / Math.max(dt, .001) * .9, -.75, .75), dt, 2.6);
     
    const climb = clamp(q.v.y * .22, -1, 1), want = clamp(.5 + .5 * Math.sin(t * .62 - q.n * .42) * 1.6 + climb * .9 + (q.push || 0), 0, 1); q.beat = near(q.beat, want, dt, 1.6); q.ph += dt * (2.2 + 3.1 * q.beat + q.n % 3 * .1); q.amp = .05 + .5 * q.beat; q.tuck = near(q.tuck, smooth(-5, -15, q.v.y) * .85, dt, 2.5);
    D.position.copy(q.p); D.position.y += Math.sin(q.ph + 2.6) * .13 * q.beat; D.rotation.set(clamp(-Math.atan2(q.v.y, Math.max(sp, 3)) * .75, -.5, .8), q.yaw, q.roll, 'YXZ'); D.scale.setScalar(1 + (q.n * 37 % 5 - 2) * .03); D.updateMatrix(); made.birds.setMatrixAt(q.n, D.matrix); made.birds.iA.setXYZW(q.n, q.ph, q.amp, q.tuck, q.fade); }
  const drawn = m => { m.instanceMatrix.needsUpdate = true; m.iA.needsUpdate = true; m.visible = true; };
  function pass(o, dt, t) { const K = o.r.K; o.in = Math.min(1, o.in + dt / 2.5); o.s += K.speed * dt; if (o.s - 18 > o.r.L) return done(true); const hd = o.head ||= V3(); eye.set(0, 0, 0);
    for (const q of birds) { const [x, y, z] = slotV(q.n), s = o.s + z, sw = Math.sin(t * .5 + q.n * 1.9); o.r.at(s, a); heading(o.r, s, hd); a.x += hd.z * (x + sw * .35); a.z -= hd.x * (x + sw * .35); a.y += y + Math.sin(t * .7 + q.n * 2.4) * .3; if (q.fade === 0 && !q.set) q.p.copy(a); q.v.copy(hd).multiplyScalar(K.speed); q.p.copy(a); q.fade = smooth(-o.r.L, -o.r.L + o.r.fade, s) * smooth(o.r.L, o.r.L - o.r.fade, s) * o.out; const d = q.p.distanceTo(hero.pos); q.fade *= smooth(2.5, 7, d) * o.in; drawBird(q, dt, t); eye.addScaledVector(q.p, 1 / NB); }
    drawn(made.birds); seen = eye.distanceTo(hero.pos) < 80; if (!o.called && o.s > -58) { o.called = 1; say('sightbirds', 1, .8); } }
  const aloft = () => !state.falling && !state.zip && !state.skiff && !state.launch && !state.rayRide && !hero.grounded && (hero.glide > .5 || state.ride === true && hero.pos.y - groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 1) > 6);
   
  const ahead = (p, v, secs, r) => { for (let q = 0; q <= secs; q += .5) { w.copy(p).addScaledVector(v, q); if (inIsle(w, r, 1.5)) return true; } return false; };
  function escort(o, dt, t) { o.t += dt; const h = hero.pos; if ((o.scan = (o.scan || 0) - dt) <= 0) { o.scan = .5; near_ = isles().filter(i => Math.hypot(i.x - h.x, i.z - h.z) < 130 + i.R * 1.3); }
    const sp = Math.hypot(vel.x, vel.z); if (sp > 2) { const y = Math.atan2(vel.x, vel.z), d = Math.atan2(Math.sin(y - o.yaw), Math.cos(y - o.yaw)); o.yaw += d * (1 - Math.exp(-dt * 1.6)); } const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw);
    if (!o.leave) { if (o.t > 34 || !aloft() || ahead(h, vel, 2.6, 5) || birds.some(q => q.p.distanceTo(h) > 75 && o.t > 7)) { o.leave = 1e-6; o.with = o.t; say('sightbirds', 1.12, .6); } } else o.leave += dt;
    if (!o.called && o.t > 1.6) { o.called = 1; say('sightbirds', 1, .8); }
    let far = 1e9; eye.set(0, 0, 0); for (const q of birds) { const [x0, y, z] = slotHim(q.n), x = x0 * o.side, wob = Math.sin(t * .55 + q.n * 1.9);
      if (!o.leave) { a.set(h.x + fz * (x + wob * .5) + fx * (z + Math.sin(t * .4 + q.n) * .6), h.y + y + Math.sin(t * .7 + q.n * 2.4) * .35, h.z - fx * (x + wob * .5) + fz * (z + Math.sin(t * .4 + q.n) * .6)); a.sub(q.p); const settle = lerp(.75, 1.7, smooth(0, 6, o.t)); b.copy(vel); a.multiplyScalar(settle).clampLength(0, 15); b.add(a); if (b.length() > 34) b.setLength(34); q.v.lerp(b, 1 - Math.exp(-dt * 2.4)); q.push = clamp(a.length() * .08, 0, .5); }
      else {   const k = smooth(0, 3.2, o.leave - (NB - q.n) * .2), go = Math.max(12, Math.min(sp, 24)); b.set(fx, 0, fz).multiplyScalar(go * (1.04 - .3 * smooth(2.5, 7, o.leave))); b.x -= fz * o.side * 11 * k; b.z += fx * o.side * 11 * k; b.y = 5 * k; q.v.lerp(b, 1 - Math.exp(-dt * lerp(.5, 1.5, k))); q.push = .3 * k; }
      if (ahead(q.p, q.v, 2, 7)) q.lift = Math.min(1, (q.lift || 0) + dt * 1.6); else q.lift = Math.max(0, (q.lift || 0) - dt * .7); if (q.lift) q.v.y = lerp(q.v.y, 9, q.lift * (1 - Math.exp(-dt * 6)));
      { const d = q.p.distanceTo(h); if (d < 4.6 && d > .01) { a.copy(q.p).sub(h).multiplyScalar((4.6 - d) * 2.4 / d); q.v.add(a.multiplyScalar(dt * 6)); } far = Math.min(far, d); }
      q.p.addScaledVector(q.v, dt); q.in = inIsle(q.p, 0, 0) ? 1 : 0; q.fade = clamp(q.fade + (o.leave > 7 || q.in ? -dt * (q.in ? 6 : .4) : dt * .8)) * 1; if (o.out < 1) q.fade = Math.min(q.fade, o.out); drawBird(q, dt, t); eye.addScaledVector(q.p, 1 / NB); }
    drawn(made.birds); seen = !o.leave; if (o.leave > 10.5 || o.leave && birds.every(q => q.fade <= 0)) done(true); }  
 

  const lamps = Array.from({ length: NJ }, (_, i) => { const r = n => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return x - Math.floor(x); }; return { s: -i * 1.42 - r(1) * 2.2, x: (r(2) + r(3) - 1) * 5.4, y: (r(4) + r(5) - 1) * 3.6, sc: .7 + Math.pow(r(6), 2) * 1.25, ph: r(7) * TAU, sp: 1.5 + r(8) * .7, push: V3(), at: V3(), ph0: i * 2.4, r1: 0, r2: 0, f: 0, d: 0 }; }), order = lamps.slice();
  function jellies() { for (const q of lamps) q.push.set(0, 0, 0); }
  const RL = NJ * 1.42 + 4;
  function stream(o, dt, t) { const K = o.r.K; o.in = Math.min(1, o.in + dt / 3.5); o.s += K.speed * dt * dawdle(o, dt); if (o.s - RL > o.r.L) return done(true); let nd = 1e9; const dawn = o.dawn = near(o.dawn ?? 1, U.uNight.value > .3 ? 1 : 0, dt, .5); if (dawn < .02) return done(true);
    for (let i = 0; i < NJ; i++) { const q = lamps[i]; q.ph += dt * q.sp; const s = o.s + q.s + Math.sin(q.ph) * .22, sw = Math.sin(t * .23 + s * .09 + i) * .9; const f = smooth(-o.r.L, -o.r.L + o.r.fade, s) * smooth(o.r.L, o.r.L - o.r.fade, s) * o.out * dawn * o.in; o.r.at(clamp(s, -o.r.L - 20, o.r.L + 20), a); const dx = o.hx ||= V3(); if (i % 8 === 0) heading(o.r, s, dx); a.x += dx.z * (q.x + sw); a.z -= dx.x * (q.x + sw); a.y += q.y + Math.sin(t * .37 + i * 1.7) * .45 + Math.max(0, Math.sin(q.ph)) * .16;
        b.copy(a).add(q.push).sub(hero.pos); b.y -= .9; const d = b.length() || 1, k = smooth(6.5, 1.5, d); if (k > 0) q.push.addScaledVector(b, k * 9 * dt / d); q.push.multiplyScalar(Math.exp(-dt * .8)); a.add(q.push); nd = Math.min(nd, a.distanceTo(hero.pos));
      q.at.copy(a); q.r1 = Math.sin(t * .4 + i) * .16 + dx.z * .18; q.r2 = Math.cos(t * .33 + i * 2) * .16 - dx.x * .18; q.f = f; q.d = a.distanceToSquared(camera.position); if (i === NJ >> 2) eye.copy(a); }
    order.sort((x, y) => y.d - x.d); for (let i = 0; i < NJ; i++) { const q = order[i]; D.position.copy(q.at); D.rotation.set(q.r1, q.ph0, q.r2); D.scale.setScalar(q.sc * (.3 + .7 * q.f)); D.updateMatrix(); made.lights.setMatrixAt(i, D.matrix); made.lights.iA.setXYZW(i, q.ph, q.sc, 0, q.f * smooth(.9, 2.4, q.at.distanceTo(hero.pos))); }  
    drawn(made.lights); seen = o.in > .5 && eye.distanceTo(hero.pos) < 95; if (!o.called && o.s > -o.r.L + 45) { o.called = 1; say('sightlights', 1, .8); } }

   
  const shown = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.style.display !== 'none' && !!e.textContent; };
  const talking = () => { const q = document.getElementById('qtoasts'); return !!q && q.children.length > 0 || shown('baseHint') || shown('drumHint'); };
  const busy = () => !!(window.stage && stage.busy('sights') || state.panel || state.falling || state.zip || state.skiff || state.launch || state.rayRide || state.frostMove || state.grapple || hero.mine > .1 || typeof launchers !== 'undefined' && launchers.aim || typeof yard !== 'undefined' && yard.lay || typeof outposts !== 'undefined' && outposts && outposts.lay || typeof windorgan !== 'undefined' && windorgan && (windorgan.view.on || windorgan.busy || windorgan.whale.docked()) || typeof projects !== 'undefined' && projects && projects.view && projects.view.on);
  let due = null, who = null, calm = 0, quiet = 0, air = 0, tried = 0, held = 0, poll = 0;
  function schedule(t, dt) {
    if (who !== S) { who = S; done(false); const m = S.sights; due = m && m.at <= S.playtime ? Math.max(S.playtime + 200, m.at + RIVER, Math.min(m.at + rnd(...GAP), S.playtime + rnd(...EVENING))) : S.playtime + rnd(FIRST * .7, FIRST * 1.2); calm = quiet = air = 0; }
    quiet = talking() ? 0 : quiet + dt; calm = busy() ? 0 : calm + dt; air = aloft() ? air + dt : 0; if (on) { seek = null; return; } if (seek) return search(dt); if ((poll -= dt) > 0) return; poll = .5;
    const m = S.sights || {}, lastK = m.last, c = S.clock, night = c > NIGHT[0] && c < NIGHT[1], since = S.playtime - (m.at ?? -1e9);
     
    const river = lastK !== 'river', early = river && night && since >= RIVER; if (S.playtime < due && !early) { held = 0; return; } held += .5; if (river && c > .70 && c <= NIGHT[0] && since < 1300 && m.at !== undefined) return;
    if (quiet < 3 && held < (air > 1.5 ? 40 : 180) || (typeof firstHour !== 'undefined' && firstHour && S.firsthour && S.playtime - S.firsthour.last < 25) || (tried -= .5) > 0) return;
     
    if (air > 1.5) { near_ = isles().filter(i => Math.hypot(i.x - hero.pos.x, i.z - hero.pos.z) < 260 + i.R * 1.3); const most = Math.min(9, 160 / Math.max(vel.length(), 5)); let lead = 3; while (lead < most && !ahead(w3.copy(hero.pos).addScaledVector(vel, lead), vel, .5, 3)) lead += .5;
      if (lastK !== 'cranes' && !(night && river) && (Math.random() < .6 || lead < 5) && !ahead(hero.pos, vel, 8, 7)) { begin('cranes', true); return; }
      if (lead < 4.5) { tried = 1; return; } seek = { list: (night && river ? ['river', 'wanderer'] : ['wanderer']).filter(k => k !== lastK), air: { lead, yaw: Math.atan2(vel.x, vel.z), t: 0 } }; return; }
    if (calm < 4 || !hero.grounded || air || state.camPitch > .75) return; const list = night && river ? ['river', 'wanderer', 'cranes'] : Math.random() < .5 ? ['wanderer', 'cranes'] : ['cranes', 'wanderer'];
    seek = { list: list.filter(k => k !== lastK && (k !== 'cranes' || held > 75 || night && river)), at: hero.pos.clone() }; }  
  const w3 = V3(), turn = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
   
  let seek = null; function search(dt) { const q = seek, y = q.air; if (y) { y.t += dt; if (busy() || !aloft() || y.t > 1.6 || turn(Math.atan2(vel.x, vel.z) - y.yaw) > .5) { seek = null; tried = 1.5; return; } } else if (busy() || !hero.grounded || q.at.distanceTo(hero.pos) > 9) { seek = null; return; }
    if (!q.gen) { q.kind = q.list.shift(); if (!q.kind) { seek = null; tried = y ? 2 : 4; return; } q.gen = plan(q.kind, y); } slice = performance.now(); const r = q.gen.next(); if (!r.done) return; if (!r.value) { q.gen = null; return; } seek = null;
    if (!y && turn(r.value.dir - state.camYaw - Math.PI) > .95) { tried = 1; return; } startWalk(q.kind, r.value, y ? (q.kind === 'river' ? NJ * .71 : -4) - KIND[q.kind].speed * Math.max(3, y.lead - y.t) : undefined); }
  function begin(kind, fly) { seek = null; eyeT = 0; inEye = false; if (fly) { on = { kind, fly: true, t: 0, out: 1, side: 1, yaw: Math.atan2(vel.x, vel.z), scan: 0 };   const f = Math.hypot(vel.x, vel.z) || 1; flock(V3(vel.x / f, 0, vel.z / f)); for (const q of birds) q.yaw = on.yaw; return true; }
    const r = planNow(kind); if (!r) return false; startWalk(kind, r); return true; }

  function step(t, dt) { if (!S || !state.play) return; pv.copy(hero.pos).sub(last); last.copy(hero.pos); if (dt > 0 && pv.length() < 6) vel.lerp(pv.divideScalar(dt), 1 - Math.exp(-dt * 6)); else vel.set(0, 0, 0); seen = false; schedule(t, dt); if (!on) return;
      if (on.r && on.r.P.distanceTo(hero.pos) > 190 || state.falling && on.fly || on.quit) { on.out = Math.max(0, on.out - dt / 1.6); if (on.out <= 0) return done(true); }
    if (on.fly) escort(on, dt, t); else if (on.kind === 'wanderer') swim(on, dt, t); else if (on.kind === 'cranes') pass(on, dt, t); else stream(on, dt, t); if (on) watch(dt); }

   
  let warm = 0; const warmUp = () => { const f = Math.floor(warm++ / 40), all = [made.old, made.young, made.birds, made.lights]; for (let i = 0; i < 4; i++) all[i].visible = !on && f === i + 2 && warm % 40 < 3; };
  tick.push((t, dt) => { if (api.err) return; try { if (warm < 280) { if (!on) warmUp(); else { warm = 280; for (const k in made) made[k].visible = false; } } if (!api.hold) step(t, dt); } catch (e) { api.err = String(e && e.stack || e); on = null; for (const k in made) made[k].visible = false; console.error('sights', e); } });
  const tris = m => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1);
  const api = { err: '', hold: false, step, begin, plan: planNow, gen: plan, slice: () => { slice = performance.now(); }, made, birds, lamps, KIND, log, inIsle, no, buildMs, end: () => done(false), get on() { return on; }, get eyeT() { return eyeT; }, get due() { return due; }, set due(v) { due = v; }, get eye() { return seen ? eye : null; }, tris: () => ({ wanderer: tris(made.old), young: tris(made.young), cranes: tris(made.birds), river: tris(made.lights) }) };
  return api;
})();
window.sights = sights;
