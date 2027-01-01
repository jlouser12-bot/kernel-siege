'use strict';
 



const HewnCamp = window.HELD && window.HELD.hewncamp ? (() => {
  const h1 = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const LO = C('#858aa8'), HI = C('#d0d3e6'), CUT = C('#eceef6'), TURF = C('#8a6cab');
   
  function block(w, h, d, seed, o = {}) { const b = Math.min(o.b || .07, w * .3, h * .3, d * .3), g = new T.BoxGeometry(w, h, d, 3, 3, 3).toNonIndexed(), p = g.attributes.position, half = [w / 2, h / 2, d / 2], v = [0, 0, 0];
    for (let i = 0; i < p.count; i++) { v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i); const out = [0, 1, 2].map(k => Math.abs(Math.abs(v[k]) - half[k]) < 1e-4), n = out.filter(Boolean).length;
      for (let k = 0; k < 3; k++) { const s = Math.sign(v[k]); if (!out[k]) v[k] = s * (half[k] - b * 1.6); else if (n > 1) v[k] = s * (half[k] - b * (n > 2 ? .75 : .5)); }
      const id = seed * 31 + Math.round(v[0] * 90) * 1.7 + Math.round(v[1] * 90) * 3.1 + Math.round(v[2] * 90) * 5.3, j = o.j ?? .025; p.setXYZ(i, v[0] + (h1(id) - .5) * j * 2, v[1] + (h1(id + 1) - .5) * j, v[2] + (h1(id + 2) - .5) * j * 2); }
    if (o.taper) for (let i = 0; i < p.count; i++) { const k = 1 - o.taper * (p.getY(i) / h + .5); p.setX(i, p.getX(i) * k + (o.skew || 0) * (p.getY(i) / h + .5)); p.setZ(i, p.getZ(i) * k); }
    const tone = .22 + h1(seed) * .3; return paint(g, (q, c) => { const e = [Math.abs(q.x) / half[0], Math.abs(q.y) / half[1], Math.abs(q.z) / half[2]].sort((a, b) => b - a); c.copy(LO).lerp(HI, clamp(tone + q.y / h * .3)); if (!o.taper && e[1] > .8 && e[0] < 1.02) c.lerp(CUT, .3); }); }
   
  function pier(h, w, seed) { const L = []; let y = -.25, k = 0; while (y < h - .06) { const hh = Math.min(h - y, .42 + h1(seed + k) * .2), last = h - y - hh < .3, H = last ? h - y : hh, W = w * (1.12 - .2 * clamp((y + .25) / h)), cut = (h1(seed + k * 7) - .5) * .3 * W, tw = (h1(seed + k * 5) - .5) * .09, turn = k % 2 ? Math.PI / 2 : 0;
      for (const s of [-1, 1]) { const len = W / 2 - s * cut - .012; L.push(move(move(block(len, H - .015, W * .94, seed * 9 + k * 4 + s, {}), s * (len / 2 + .012) + cut, 0, 0), 0, y + H / 2, 0, 0, turn + tw, 0)); } y += H; k++; } return L; }
   
  function slab() { const L = []; const bed = (w, t, d, y, seed, top) => { const n = 11, pts = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, r = .86 + h1(seed + i) * .2; return [Math.cos(a) * w * r, Math.sin(a) * d * r]; }), v = []; const tri = (...q) => { for (const e of q) v.push(...e); };
      for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], T1 = i => t * (.86 + h1(seed * 3 + i % n) * .2), t0 = [a[0] * .93, y + T1(i), a[1] * .93], t1 = [b[0] * .93, y + T1(i + 1), b[1] * .93], m0 = [a[0], y + t * .5, a[1]], m1 = [b[0], y + t * .5, b[1]], b0 = [a[0] * .96, y, a[1] * .96], b1 = [b[0] * .96, y, b[1] * .96]; tri([0, y + t * 1.02, 0], t1, t0); tri(t0, t1, m1, t0, m1, m0); tri(m0, m1, b1, m0, b1, b0); tri([0, y, 0], b0, b1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return paint(g, (q, c) => { const k = clamp((q.y - y) / t); c.copy(LO).lerp(HI, .12 + k * .5 + h1(seed) * .1); if (k > .8 && Math.hypot(q.x / w, q.z / d) > .75) c.lerp(CUT, .25); if (top && k > .8 && Math.hypot(q.x / w, q.z / d) < .5) c.copy(TURF); }); };
    L.push(bed(2.95, .62, 2.12, 0, 41), move(bed(2.72, .46, 1.92, .46, 41), .08, 0, -.04), move(bed(2.2, .36, 1.5, .8, 47, 1), -.2, 0, .1)); return L; }
  const LIFT = 3.02;  
  function camp(x, y, z) { const L = [], put = (l, px, py, pz, ry = 0, rx = 0, rz = 0) => { for (const g of Array.isArray(l) ? l : [l]) L.push(move(move(g, 0, 0, 0, rx, ry, rz), x + px, y + py, z + pz)); };
    put(slab(), -.3, LIFT, .75, .22, 0, .015); put(pier(LIFT + .03, 1.12, 5), -2.35, 0, 1.55, .3);
    put(block(1.02, LIFT + .1, .74, 23, { b: .13, j: .07, taper: .3, skew: .12 }), 1.86, (LIFT + .1) / 2 - .3, 1.95, -.35); put(block(.86, .26, .62, 29), 1.95, LIFT - .1, 1.9, -.2);
    return L; }
  if (window.rockSkin) { const old = rockSkin.thrown; const n = V3(), q = V3();
     
    rockSkin.thrown = (s, i, x, y, z) => { const g = old(1 / 1.08, i, 0, 0, 0), p = g.attributes.position; g.computeBoundingBox(); const b = g.boundingBox, r = Math.max(b.max.x, b.max.z, -b.min.x, -b.min.z), cuts = []; for (let k = 0; k < 9; k++) { const a = k * 2.4 + i * 1.3, e = (h1(i * 17 + k) - .3) * 1.1; n.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); cuts.push([n.clone(), r * (.5 + h1(i * 5 + k * 3) * .16)]); }
      for (let j = 0; j < p.count; j++) { q.fromBufferAttribute(p, j); for (let k = 0; k < cuts.length; k++) { const d = q.dot(cuts[k][0]) - cuts[k][1]; if (d > 0) { q.addScaledVector(cuts[k][0], -d); } } p.setXYZ(j, q.x, q.y, q.z); }
      const base = C('#2a2c3a'), hi = C('#6d7290'); g.deleteAttribute('normal'); const on = v => cuts.findIndex(([m, d]) => Math.abs(v.dot(m) - d) < .004), o = paint(g, (v, c2) => { const k = on(v); c2.copy(base).lerp(hi, clamp(v.y / r * .35 + .22 + (k < 0 ? 0 : .08 + h1(i * 7 + k) * .34))); });
       
      const N = o.attributes.normal, K = o.attributes.color, P = o.attributes.position; for (let j = 0; j < P.count; j += 3) { let k = -1; for (let m = 0; m < cuts.length && k < 0; m++) if ([0, 1, 2].every(e => { q.fromBufferAttribute(P, j + e); return Math.abs(q.dot(cuts[m][0]) - cuts[m][1]) < .004; })) k = m; if (k < 0) continue; const c3 = base.clone().lerp(hi, clamp(.24 + cuts[k][0].y * .22 + h1(i * 7 + k) * .3)); for (let e = 0; e < 3; e++) { N.setXYZ(j + e, cuts[k][0].x, cuts[k][0].y, cuts[k][0].z); K.setXYZ(j + e, c3.r, c3.g, c3.b); } }
      return move(o, x, y, z, 0, i * 1.7, 0, s * 1.08); }; }
  return { camp, block, pier, slab };
})() : null;
