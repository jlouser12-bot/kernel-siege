 





const CREST = (() => {
  if (!(window.HELD && HELD.crestroads)) return null;
  const teal = C('#5fd6c4'), pale = C('#e9fffb'), rock = C('#5b4a63'), dark = C('#2a2c3a'), brass = C('#e0b04e'), warm = C('#ffcf7a'), bark = C('#4a3550'), wood = C('#6b4a5a'), iron = C('#4b5068');
  const G = T, bx = (...a) => new G.BoxGeometry(...a), cy = (a, b, h, n, k = 1, open = false) => new G.CylinderGeometry(a, b, h, n, k, open), X = {};
  const each = (g, f) => { const p = g.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } return g; };
  const put = (list, ...m) => list.map(g => move(g, ...m));

   
  X.kit = { CYL: (a, b, h, n = 8, ...r) => { const w = Math.max(a, b); return new G.CylinderGeometry(a, b, h, n > 4 ? (w < .06 ? 5 : w < .15 ? 7 : w < .35 ? 10 : 14) : n, ...r); },
    TOR: (R, r, a = 8, b = 16, ...x) => new G.TorusGeometry(R, r, r < .04 ? 4 : r < .06 ? 5 : r < .1 ? 6 : 8, R < .13 ? 10 : R < .4 ? 14 : R < .8 ? 18 : Math.max(b, 24), ...x),
    ICO: (r, d = 0) => new G.IcosahedronGeometry(r, r < .22 ? 1 : 2) };

   
  X.stone = (h, small) => { const s = new G.Shape(), a = small ? .4 : .46, b = small ? .3 : .31; s.moveTo(-a, 0); s.lineTo(a, 0); s.quadraticCurveTo(a * .86, h * .5, b, h - b * .8); s.quadraticCurveTo(b * .9, h, 0, h); s.quadraticCurveTo(-b * .9, h, -b, h - b * .8); s.quadraticCurveTo(-a * .86, h * .5, -a, 0);
    const cy0 = h * (small ? .6 : .7), hh = h * (small ? .22 : .17), hw = small ? .12 : .125, o = new G.Path(); o.absellipse(0, cy0, hw, hh, 0, Math.PI * 2, true); s.holes.push(o);
    const g = new G.ExtrudeGeometry(s, { depth: .46, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 1, curveSegments: 5 }).translate(0, -.12, -.23);
    const foot = move(cy(.6, .74, .26, 9), 0, .02, 0); return [paint(g, (v, c) => { const q = Math.hypot(v.x / (hw + .1), (v.y + .12 - cy0) / (hh + .1)); c.copy(teal).multiplyScalar(.6).lerp(pale, .1 + clamp(v.y / h) * .6); if (q < 1.15) c.lerp(pale, Math.abs(v.z) > .28 ? .75 : -.0); return c; }), paint(foot, (v, c) => c.copy(rock).lerp(teal, clamp(v.y * 2) * .3))]; };

   
  X.column = (h, r0, r1, o = {}) => { const n = o.n || 18, k = o.k || 14, F = o.flutes || 5, tw = o.twist ?? 6, g = each(cy(1, 1, 1, n, k, true), v => { const t = v.y + .5, a = Math.atan2(v.z, v.x), w = lerp(r0, r1, Math.pow(t, .7)) * (1 + .11 * Math.sin(a * F + t * tw)) * (1 - (o.waist ?? .16) * Math.exp(-Math.pow((t - .6) / .16, 2))) * (1 + .28 * smooth(.88, 1, t) + .22 * smooth(.1, 0, t)); v.set(Math.cos(a) * w, (t - .5) * h, Math.sin(a) * w); });
    const A = C(o.a || '#86708f'), B = C(o.b || '#d8f4ec'); return paint(g, (v, c) => { const t = v.y / h + .5, a = Math.atan2(v.z, v.x), f = .5 + .5 * Math.sin(a * F + t * tw), s = .5 + .5 * Math.sin(t * (o.bands || 30) + Math.sin(a * 2) * .8); return c.copy(A).lerp(B, clamp(t * .5 + f * .3 + s * s * .25 - .12)); }, v => .07 + .05 * v.y / h); };
  X.harpPillar = h => { const P = [X.column(h, 1.5, .95)]; for (let i = 0; i < 4; i++) { const t = .2 + i * .17, a = 1.9 + i * 1.35, r = lerp(1.5, .95, Math.pow(t, .7)) * (1 - .16 * Math.exp(-Math.pow((t - .6) / .16, 2))) * .98; for (const [g, c, e] of [[new G.TorusGeometry(.3, .075, 4, 12), pale, .02], [new G.CircleGeometry(.29, 12), dark, .03]]) P.push(paint(move(move(g, 0, 0, r + e, 0, 0, 0, .8, 1.5, 1), 0, (t - .5) * h, 0, 0, a, 0), c)); } return P; };
   
  X.bow = () => paint(each(new G.TorusGeometry(3.6, .28, 7, 22, Math.PI), v => { const a = Math.atan2(v.y, v.x), k = 1.75 - 1.05 * Math.sin(a), px = Math.cos(a) * 3.6, py = Math.sin(a) * 3.6; v.set(px + (v.x - px) * k, py + (v.y - py) * k, v.z * k); }), (v, c) => { const a = Math.atan2(v.y, v.x); return c.set('#86708f').lerp(pale, clamp(.12 + .5 * Math.pow(.5 + .5 * Math.sin(a * 34), 3) + .25 * Math.sin(a))); });

   
  X.bell = () => { const pts = [[0, 8.3], [.5, 8.27], [1.05, 8.0], [1.5, 7.45], [1.66, 7.1], [1.72, 6.95], [1.84, 6.5], [1.95, 6], [2.05, 5.4], [2.17, 4.6], [2.3, 3.8], [2.5, 2.8], [2.72, 2.0], [2.95, 1.4], [3.3, .72], [3.72, .38], [3.86, .16], [3.75, 0], [3.4, 0], [3.2, .3]].reverse().map(p => new G.Vector2(p[0], p[1]));
    return paint(new G.LatheGeometry(pts, 36), (v, c) => { const a = Math.atan2(v.z, v.x), y = v.y, wv = Math.sin(a * 12 + Math.sin(y * 3) * 1.2), rim = smooth(.75, .3, y); return c.set('#7da3a8').lerp(C('#effffb'), clamp(y / 8) * .55 + .16 * wv + .16 * Math.pow(.5 + .5 * Math.sin(y * 5.98 - 1.6), 4)).lerp(C('#e6bd72'), rim * .6); }, .07); };
  X.bellPost = h => { const P = [X.column(h, .82, .5, { n: 12, k: 12, flutes: 4, twist: 5, waist: .06, bands: 16, b: '#b9dcdc' }), paint(move(cy(1.05, 1.25, .7, 8), 0, -h / 2 + .3, 0), (v, c) => c.copy(rock).multiplyScalar(.85))]; for (const t of [.16, .84]) P.push(paint(move(cy(.8 - t * .2, .84 - t * .2, .2, 12), 0, (t - .5) * h, 0), brass)); return P; };
  X.bellBeam = () => paint(each(bx(1.05, .95, 15, 2, 1, 12), v => { const k = Math.abs(v.z) / 7.5; v.y = v.y * (1 - .45 * k * k) + Math.pow(k, 3) * 1.9; v.x *= 1 - .35 * k * k; }), (v, c) => c.copy(rock).lerp(teal, clamp(.12 + .3 * Math.pow(.5 + .5 * Math.sin(v.z * 3.1), 6) + (v.y > .3 ? .14 : 0))));
   
  X.dish = () => { const pt = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * 1.32; pt.push(new G.Vector2(Math.sin(a) * 1.62, Math.cos(a) * 1.5 - .02)); } pt.push(new G.Vector2(1.72, .33), new G.Vector2(1.62, .25)); for (let i = 5; i >= 0; i--) { const a = i / 5 * 1.3; pt.push(new G.Vector2(Math.sin(a) * 1.5, Math.cos(a) * 1.36 - .02)); } pt.reverse();
    const d = paint(new G.LatheGeometry(pt, 22), (v, c) => { const r = Math.hypot(v.x, v.z), inn = v.y < Math.sqrt(Math.max(0, 1 - Math.pow(r / 1.62, 2))) * 1.5 - .07; return inn ? c.copy(teal).multiplyScalar(.75).lerp(pale, .35 + .55 * Math.pow(.5 + .5 * Math.sin(r * 12.5), 2)) : c.set('#9d8aa6').lerp(teal, .15 + .25 * Math.pow(.5 + .5 * Math.sin(r * 12.5), 4)); }, .09); return [d, paint(move(cy(.035, .05, 1.5, 5), 0, .65, 0), brass), paint(move(new G.IcosahedronGeometry(.17, 1), 0, -.12, 0), brass, .35)]; };

  if (window.HELD && HELD.bareprops) X.dish = () => {
     
    const RB = 9, N = 36, pt = []; for (let i = 0; i <= 7; i++) { const a = i / 7 * 1.32; pt.push(new G.Vector2(Math.sin(a) * 1.62, Math.cos(a) * 1.5 - .02)); } pt.push(new G.Vector2(1.76, .36), new G.Vector2(1.72, .22), new G.Vector2(1.56, .24)); const nb = pt.length; for (let i = 5; i >= 0; i--) { const a = i / 5 * 1.3; pt.push(new G.Vector2(Math.sin(a) * 1.5, Math.cos(a) * 1.36 - .02)); } pt.reverse();
    const inn = v => { const r = Math.hypot(v.x, v.z); return r < 1.53 && v.y < Math.sqrt(Math.max(0, 1 - Math.pow(r / 1.62, 2))) * 1.5 - .07; }, rib = v => Math.pow(.5 + .5 * Math.cos(Math.atan2(v.z, v.x) * RB), 3), edge = v => Math.hypot(v.x, v.z) > 1.6;
    const g = new G.LatheGeometry(pt, N), shell = each(g, v => { if (inn(v)) return; const r = Math.hypot(v.x, v.z), k = edge(v) ? 1 + .035 * Math.sign(Math.cos(Math.atan2(v.z, v.x) * 18)) : 1 + .085 * rib(v) * smooth(.2, .7, r); v.x *= k; v.z *= k; if (!edge(v)) v.y *= k; });
    const d = paint(shell, (v, c) => { const r = Math.hypot(v.x, v.z); if (inn(v)) return c.copy(teal).multiplyScalar(.75).lerp(pale, .35 + .55 * Math.pow(.5 + .5 * Math.sin(r * 12.5), 2)); c.set('#7d6c8a').lerp(C('#c9bcd2'), rib(v) * .75 + (edge(v) ? .5 : 0)); return c.multiplyScalar(.92 + .1 * noise(v.x * 3, v.y * 3, v.z * 3)); }, v => inn(v) ? .09 : .02);
    const band = (r, y, w) => paint(move(new G.TorusGeometry(r, w, 4, 27), 0, y, 0, Math.PI / 2), (v, c) => c.copy(brass).multiplyScalar(.62 + .3 * Math.pow(.5 + .5 * Math.cos(Math.atan2(v.z, v.x) * RB), 2)), .03);
    return [d, band(.86, 1.33, .05), band(1.42, .86, .05), paint(move(cy(.2, .34, .26, 9), 0, 1.54, 0), brass), paint(move(cy(.035, .05, 1.5, 5), 0, .65, 0), brass), paint(move(new G.IcosahedronGeometry(.17, 1), 0, -.12, 0), brass, .35)]; };
   
  X.dishStand = () => { const R2 = (v, c) => c.copy(rock).lerp(C('#b9aecb'), clamp(.25 + v.y * .3 + .2 * noise(v.x * 3, v.y * 3, v.z * 3))); const P = [paint(move(cy(.62, .78, .24, 9), 0, .04, 0), R2), paint(move(cy(.42, .54, .22, 9), 0, .25, 0), R2), paint(each(move(cy(1, 1, 1.0, 9, 4), 0, .82, 0), v => { const t = clamp(v.y - .32), w = .3 - .3 * t * (1 - t) + .06 * t; v.x *= w; v.z *= w; }), R2)]; return P; };
  
   
   
  X.trunk = (h, r0, r1, bend, seed, caps = 0) => { const off = t => bend * t * t, P = [paint(each(cy(1, 1, 1, 9, 6, true), v => { const t = v.y + .5, a = Math.atan2(v.z, v.x) + t * .7, w = lerp(r0, r1, Math.pow(t, .75)) * (1 + .13 * Math.sin(a * 3 + seed)) + r0 * .85 * Math.exp(-t * h * 2.2) * (.45 + .55 * Math.cos(a * 4 + seed)); v.set(Math.cos(a) * w + off(t), t * h + (t > .99 ? .35 * Math.sin(a * 2 + seed) * r1 * 3 : 0), Math.sin(a) * w); }), (v, c) => { const t = v.y / h, f = .5 + .5 * Math.sin(Math.atan2(v.z, v.x - off(t)) * 3 + t * 5 + seed); return c.set('#6d5276').lerp(C('#b896b8'), clamp(t * .45 + f * .4 - .1)); }, .05)];
    for (let i = 0; i < caps; i++) { const t = .22 + i * .17, a = seed * 1.7 + i * 2.3, s = .62 - i * .09, r = lerp(r0, r1, Math.pow(t, .75)); P.push(paint(move(each(new G.SphereGeometry(s, 9, 4, 0, 6.2832, 0, 1.75), v => { v.y *= v.y < 0 ? .5 : .42; }), off(t) + Math.cos(a) * (r + s * .45), t * h, Math.sin(a) * (r + s * .45), 0, 0, 0), (v, c) => c.set('#c98a5a').lerp(C('#ffe2a0'), clamp((t * h - v.y) * 9 + .25)), v => v.y < t * h + .03 ? .85 : .08)); }
    for (let i = 0; i < caps; i++) { const t = .6 + i * .12, a = seed + i * 2.1 + 1, l = .9 + (i % 2) * .7, x = off(t) + Math.cos(a) * .55, z = Math.sin(a) * .55; P.push(paint(move(cy(.03, .045, .75, 4), off(t) + Math.cos(a) * .28, t * h + .1, Math.sin(a) * .28, Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25), bark), paint(move(cy(.01, .01, l, 3, 1, true), x, t * h + .2 - l / 2, z), C('#f6f0d8'), .35), paint(move(new G.OctahedronGeometry(.085), x, t * h + .15 - l, z, 0, 0, 0, 1, 1.7, 1), warm, 1.1)); }
    return P; };
  X.stem = h => { const P = [paint(each(cy(1, 1, 1, 22, 9, true), v => { const t = v.y + .5, a = Math.atan2(v.z, v.x), w = (1.95 - 1.1 * Math.pow(t, .55) + .9 * smooth(.74, 1, t)) * (1 + .05 * Math.sin(a * 11)) + .7 * Math.exp(-t * 11) * (.5 + .5 * Math.cos(a * 5)); v.set(Math.cos(a) * w, t * h, Math.sin(a) * w); }), (v, c) => { const t = v.y / h, f = .5 + .5 * Math.sin(Math.atan2(v.z, v.x) * 11); return c.set('#7d6590').lerp(C('#eadcf0'), clamp(.1 + t * .6 + f * .25)); }, v => .12 * smooth(.6, 1, v.y / h))];
    P.push(paint(each(cy(1.0, 1.95, .8, 22, 2, true), v => { const a = Math.atan2(v.z, v.x); v.y += h * .7 + (v.y < 0 ? .16 * Math.sin(a * 7) : 0); }), (v, c) => c.set('#b48ac0').lerp(C('#fff1d8'), clamp((h * .7 - v.y) * 1.6 + .2)), v => clamp((h * .7 - v.y) * .6))); return P; };
   
   
  function wetWall() { const pos = [], col = [], k = new T.Color(), n = 26, lo = C('#6a5a7c'), hi = C('#a3b2ce'), moss = C('#4f8a6c'), pale = C('#c9d6e6'), h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + 4.2) * 43758.5; return s - Math.floor(s); };
    const tri = (a, b, c, q, m) => { for (const v of [a, b, c]) pos.push(...v); for (const m3 of m) { col.push(q.r * m3, q.g * m3, q.b * m3); } }, beds = [0, .7, 1.75, 2.2, 3.2, 3.75, 4.85, 5.75];
    for (let j = 0; j < 7; j++) { const y0 = beds[j] - 2.9 - (j ? .22 : .5), y1 = beds[j + 1] - 2.9, t = beds[j] / 5.8, W = 2.75 * (1 - .2 * t), D = .74 - .02 * j, per = Array.from({ length: n }, (_, i) => {   const L = 4 * (W + D), u = (i + .5 + (h(i, j) - .5) * .55) / n * L; let x, z; if (u < 2 * W) { x = -W + u; z = D; } else if (u < 2 * W + 2 * D) { x = W; z = D - (u - 2 * W); } else if (u < 4 * W + 2 * D) { x = W - (u - 2 * W - 2 * D); z = -D; } else { x = -W; z = -D + (u - 4 * W - 2 * D); } const cut = Math.max(0, Math.abs(x) / W + Math.abs(z) / D - 1.62) * .5; return [x * (1 - cut * .5), z * (1 - cut)]; }).reverse(), ring = (g, y, w) => per.map(([x, z], i) => { const deep = h(i, j + 20), o = (deep < .2 ? -.2 : (deep - .5) * .2) + (h(5, j) - .5) * .12 - g, e = Math.abs(z) / D > Math.abs(x) / W; return [x + (e ? 0 : Math.sign(x) * o) + (h(3, j) - .5) * .25, y + w * (h(i, j + 40) - .5) + .1 * Math.sin(x * 1.1 + j), z + (e ? Math.sign(z) * Math.min(o, z > 0 ? .06 : 1) : 0)]; });
      const A = ring(.1, y0, 0), B = ring(0, y0 + .3, .1), M = ring(.02, y1 - .16, .14), U = ring(.16, y1, .05), top = [0, y1 + .05, 0], tone = lo.clone().lerp(hi, clamp(.2 + t * .5 + (h(9, j) - .5) * .3)), up = tone.clone().lerp(pale, .35);
      for (let i = 0; i < n; i++) { const o = (i + 1) % n, face = tone.clone().multiplyScalar(.9 + .2 * h(i, j + 60)), wet = Math.sin(i * .9 + j * 2) + h(i, j + 80) > .9 ? moss.clone().lerp(up, .25) : up;
        tri(A[i], B[o], A[o], face, [.45, .9, .45]); tri(A[i], B[i], B[o], face, [.45, .9, .9]); tri(B[i], M[o], B[o], face, [.9, 1.06, .9]); tri(B[i], M[i], M[o], face, [.9, 1.06, 1.06]); tri(M[i], U[o], M[o], wet, [1, 1.05, 1]); tri(M[i], U[i], U[o], wet, [1, 1.05, 1.05]); tri(U[i], top, U[o], wet, [.95, .9, .95]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); const r = paint(g, k); r.attributes.color.array.set(col); return r; }
  X.wall = () => window.HELD && HELD.wetwall ? wetWall() : paint(rough(each(bx(5.6, 5.8, 1.5, 9, 8, 2), v => { const t = v.y / 5.8 + .5; v.z += v.z > 0 ? .42 * Math.pow(Math.abs(Math.sin(t * 9.4 + v.x * .35)), .6) - .1 : 0; v.x *= 1 - .22 * t; v.y += .5 * Math.sin(v.x * 1.1) * t; }), .1, 1.5, 61), (v, c) => c.set('#7d6a8a').lerp(C('#b4c8de'), clamp((v.y - 0) / 7 + .4 + .2 * Math.sin(v.y * 6))).lerp(C('#4f8f7a'), .55 * clamp(Math.sin(v.y * 3.24 + v.x * .35 + 1.2)) * clamp(.8 - Math.abs(v.x) * .2)));
   
  X.falls = () => { const pos = [], ix = []; for (let s = 0; s < 8; s++) { const x0 = -1.5 + s * .43 + .1 * Math.sin(s * 5), w = .17 + .07 * ((s * 7) % 3), top = 2.95, out = .5 + .14 * ((s * 3) % 4), n = 9, b = pos.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, y = top - .12 * t - (top + 2.43) * Math.pow(t, 1.7), z = -.55 + (out + .55) * Math.pow(t, .55), ww = w * (.8 + .45 * t + .1 * Math.sin(i * 1.7 + s)); pos.push(x0 - ww, y, z, x0 + ww + .02 * i, y, z + .03); if (i < n) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
    { const b = pos.length / 3, n = 18; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, k = 1 + .13 * Math.sin(a * 5); pos.push(Math.cos(a) * 1.1 * k, -2.5, .55 + Math.sin(a) * .42 * k, Math.cos(a) * 1.9 * k, -2.56, .6 + Math.sin(a) * .85 * k); if (i < n) { const q = b + i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new G.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };

   
   
  X.basalt = (h, r, n, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, d = i ? r * 1.45 : 0, k = i ? .45 + .5 * h3(seed, i) : 1, hh = h * k; if (typeof Carpentry !== 'undefined' && Carpentry) return merge(Carpentry.basalt(hh, r, seed * 7 + i).map(g => move(g, Math.cos(a) * d, 0, Math.sin(a) * d, .04 * Math.sin(a), a, 0))); return paint(move(cy(r * .93, r, hh + .8, 6), Math.cos(a) * d, hh / 2 - .4, Math.sin(a) * d, .04 * Math.sin(a), a, 0), (v, c) => c.set('#474d6b').lerp(C('#a9b3d8'), clamp(v.y / (h + .3)) * .5 + (v.y > hh - .05 ? .35 : 0)), .05); });
  X.shard = (h, r, seed) => { const g = [cy(r * .8, r, h * .68, 6, 1, true).translate(0, h * .34, 0), cy(0, r * .8, h * .32, 6, 1, true).translate(0, h * .84, 0)]; return g.map(q => paint(q, (v, c) => c.set('#6fb4d6').lerp(C('#f3fbff'), clamp(v.y / h * .85 + .16 * Math.sin(Math.atan2(v.z, v.x) * 3 + seed))), v => .03 + .12 * clamp(v.y / h))); };
  X.slab = () => paint(rough(each(bx(5.8, 1.1, 4.2, 6, 2, 5), v => { const k = Math.hypot(v.x / 2.9, v.z / 2.1); if (v.y < 0) v.y -= .5 * (1 - k * .8); else v.y *= 1 - .3 * k * k; }), .16, 1.1, 733), (v, c) => c.set('#5b6284').lerp(C('#a9b3d8'), clamp(v.y * .9 + .15)), .05);
  X.ringStone = i => rough(new G.IcosahedronGeometry(.28, 1), .22, 2, i);
  const h3 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

   
  const at = (I, x, z) => { const y = I.local(x, z); return y < -50 ? null : [I.x + x, I.y + y, I.z + z]; };
  X.north = () => { const spots = [], floats = [], rings = [];
    const ring = (I, cx, cz, r0, n, lean, sd, up = .2) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + sd, r = r0 + .95 * Math.sqrt((i + .5) / n), p = at(I, cx + Math.cos(a) * r, cz + Math.sin(a) * r); if (!p) { spots.push({ x: I.x, y: -500, z: I.z, h: .01, dx: 0, dz: 0 }); continue; } const k = 1 - (r - r0) / 1.2; spots.push({ x: p[0], y: p[1] + (I === crestn7 ? up : 0) - .04, z: p[2], h: (.16 + 1.15 * k * k) * (.75 + .5 * h3(i, sd)), dx: -Math.cos(a) * lean * k, dz: -Math.sin(a) * lean * k }); } };
    let q = 0; for (const n of nodes) if (n.isle === 'crestn7' && n.type === 'lode') { const i0 = spots.length; ring(crestn7, n.x - crestn7.x, n.z - crestn7.z, 1.0, 46, .95, ++q); if (window.HELD && HELD.anvilstone) for (const [r, cnt] of [[2.15, 26], [3, 30]]) { const j = spots.length; ring(crestn7, n.x - crestn7.x, n.z - crestn7.z, r, cnt, 2.4, q + r); for (let i = j; i < spots.length; i++) spots[i].h *= .38; } rings.push({ n, x: n.x, z: n.z, i0, i1: spots.length }); }
    ring(crestn7, 0, 0, 1.2, 54, .9, 9);
    for (const [I, x, z, r, n] of [[crestn2, -2.2, 2.6, .1, 22], [crestn3, -2.6, -1.4, .1, 24], [crestn4, 2.2, -4.2, .1, 20], [crestn5, 4.4, -3.2, .1, 26], [crestn6, -1.6, 1.4, .1, 18]]) ring(I, x, z, r, n, .5, x + 20);
    const g = paint(cy(0, .06, 1, 3, 1, true).translate(0, .5, 0), (v, c) => c.set(window.HELD && HELD.anvilstone ? '#707aa6' : '#4a5178').lerp(C(window.HELD && HELD.anvilstone ? '#dde5ff' : '#b4c0ea'), clamp(v.y)), v => .05 + .1 * v.y);
    const F = new G.InstancedMesh(g, MAT.prop, spots.length), S0 = new G.InstancedMesh(paint(rough(new G.IcosahedronGeometry(1, 1), .3, 1.3, 77), (v, c) => c.set('#4d5474').lerp(C('#aab4da'), clamp(v.y * .5 + .4)), .05), MAT.prop, 17), m = new G.Matrix4(), Q = new G.Quaternion(), up = V3(0, 1, 0), d = V3(), sc = V3(), pos = V3();
    const set = (i, wx, wz) => { const s = spots[i]; d.set(s.dx + wx, 1, s.dz + wz).normalize(); Q.setFromUnitVectors(up, d); sc.set(1, s.h, 1); pos.set(s.x, s.y, s.z); F.setMatrixAt(i, m.compose(pos, Q, sc)); };
    for (let i = 0; i < spots.length; i++) set(i, 0, 0); F.computeBoundingSphere(); F.castShadow = false; F.receiveShadow = true;
     
    for (const [I, n, r, y0] of [[crestn2, 2, 1.25, .6], [crestn3, 3, 1.3, .9], [crestn5, 4, 1.18, 1.4], [crestn6, 2, 1.5, .8], [crestn7, 6, 1.16, 1.2]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + I.x, R = I.R * r; floats.push({ x: I.x + Math.cos(a) * R, y: I.y + y0 + 1.6 * h3(i, I.z), z: I.z + Math.sin(a) * R, s: .35 + .5 * h3(I.x, i), a: i * 1.7 + I.z, I }); }
    const e = new G.Euler(), fly = t => { floats.forEach((f, i) => { pos.set(f.x, f.y + Math.sin(t * .5 + f.a) * .22, f.z); Q.setFromEuler(e.set(.2 * Math.sin(t * .2 + f.a), t * .1 + f.a, .3)); S0.setMatrixAt(i, m.compose(pos, Q, sc.set(f.s, f.s * 1.25, f.s))); }); S0.instanceMatrix.needsUpdate = true; }; S0.count = floats.length; fly(0); S0.computeBoundingSphere(); S0.boundingSphere.radius += 2; S0.castShadow = false;
    const grp = new G.Group(); grp.name = 'crestnorth'; grp.add(F, S0); scene.add(grp); let bent = false;
    tick.push(t => { const p = hero.pos; grp.visible = ST.beacon >= 2 && Math.abs(p.x + 210) < 170 && Math.abs(p.z + 200) < 210; if (!grp.visible) return; let close = false; if (Math.abs(p.x + 210) < 90 && Math.abs(p.z + 200) < 130 && p.y > 125 && p.y < 200) { fly(t);
         
        for (const r of rings) if (r.n.x !== r.x || r.n.z !== r.z) { const ox = r.n.x - r.x, oz = r.n.z - r.z; r.x = r.n.x; r.z = r.n.z; for (let i = r.i0; i < r.i1; i++) { const s = spots[i]; s.x += ox; s.z += oz; const y = crestn7.local(s.x - crestn7.x, s.z - crestn7.z); s.y = y < -50 ? -500 : crestn7.y + y + .16; set(i, 0, 0); } close = true; }
        for (let i = 0; i < spots.length; i++) { const s = spots[i], x = p.x - s.x, z = p.z - s.z, q = x * x + z * z; if (q > 16 || Math.abs(p.y - s.y) > 4) { if (s.w) { s.w *= .86; if (s.w < .01) s.w = 0; set(i, s.lx * s.w, s.lz * s.w); close = true; } continue; } const r = Math.sqrt(q) + .3, k = 1.5 * smooth(4, .6, r); s.w = lerp(s.w || 0, 1, .12); s.lx = x / r * k; s.lz = z / r * k; set(i, s.lx * s.w, s.lz * s.w); close = true; } }
      if (close) F.instanceMatrix.needsUpdate = true; });
    X.F = F; X.S0 = S0; X.spots = spots; };
  X.put = put; return X;
})();
