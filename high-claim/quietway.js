 


const QuietWay = (() => {
  'use strict';
  if (!(window.HELD && HELD.quietway) || typeof quiet1 === 'undefined') return null;
  const Q = quiet1, WAYS = [[[3, 9.6], [2.95, 8.2], [2.35, 6.5], [1.5, 5], [.8, 3.5]], [[1.75, 5.4], [.2, 5.05], [-1.7, 5.05], [-3.5, 5.3]]];
  const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  const dist = (x, z) => { let d = 9; for (const w of WAYS) for (let i = 1; i < w.length; i++) d = Math.min(d, seg(x, z, w[i - 1], w[i])); return d; };
  const earth = C('#a08d74'), slabC = C('#b9ae9c'), slabD = C('#6f6470'), gem = C('#b8aef0'), gemD = C('#6a5fa8'), tip = C('#ffffff');
   
  { let m = null; Q.group.traverse(o => { if (!m && o.isMesh && o.geometry.attributes.color) m = o; }); if (m) { const p = m.geometry.attributes.position, k = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (Math.hypot(x, z) > 12) continue; const h = Q.local(x, z); if (h < -100 || Math.abs(h - y) > .8) continue; const w = smooth(1.25, .35, dist(x, z) + .18 * noise(x * 1.3, 4, z * 1.3)) * .82; if (w > 0) k.setXYZ(i, lerp(k.getX(i), earth.r, w), lerp(k.getY(i), earth.g, w), lerp(k.getZ(i), earth.b, w)); } k.needsUpdate = true; } }
   
  function slabs() { const L = []; let n = 0; for (const w of WAYS) { const c = new T.CatmullRomCurve3(w.map(([x, z]) => V3(x, 0, z))), len = c.getLength(), N = Math.round(len / .78); for (let i = 0; i <= N; i++, n++) { if (w === WAYS[1] && i === 0) continue; const t = c.getPointAt(i / N), d = c.getTangentAt(i / N), s = (i % 2 ? 1 : -1) * (.1 + .13 * hash3(n, 1, 7)), x = t.x - d.z * s, z = t.z + d.x * s, h = Q.local(x, z), e = .3, r = .3 + .13 * hash3(n, 3, 7), sides = 6 + n % 2;
      const g = new T.CylinderGeometry(r * .93, r, .16, sides, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const X = p.getX(j), Z = p.getZ(j); if (Math.hypot(X, Z) < .01) continue; const q = 1 + .3 * noise(X / r * 1.4 + n * 3.1, 2, Z / r * 1.4); p.setX(j, X * q * 1.12); p.setZ(j, Z * q * .92); }
      const up = V3(-(Q.local(x + e, z) - Q.local(x - e, z)) / (2 * e), 1, -(Q.local(x, z + e) - Q.local(x, z - e)) / (2 * e)).normalize(); g.rotateY(hash3(n, 5, 7) * 6.28); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), up)); g.translate(x, h - .045, z); const sh = .88 + .22 * hash3(n, 9, 7);
      L.push(paint(g, (v, c) => c.copy(slabC).lerp(slabD, v.y < h ? .7 : .12 + .2 * (.5 + .5 * noise(v.x * 5, 1, v.z * 5))).multiplyScalar(sh))); } } return L; }
   
  function crystals(at, o, add) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + (hash3(i, 2, 5) - .5) * .5, k = [.17, .34, .24, .46][i % 4] + hash3(i, 4, 5) * .05; at(a, k); const O = V3(o.x, o.y, o.z), big = 1.15 + .75 * hash3(i, 6, 5); for (let j = 0; j < 5; j++) { const L = big * [1.9, 1.25, 1.4, .85, .7][j], r = L * .15, aa = a + [0, .5, -.45, .85, -.8][j], tilt = [.15, .5, -.15, .05, .45][j], dir = V3(Math.cos(aa), tilt, Math.sin(aa)).normalize(), side = [0, .42, -.42, .8, -.75][j] * big * .8, pts = [V3(r * 1.02, -.5, 0), V3(r, L * .72, 0), V3(.001, L, 0)].map(v => new T.Vector2(v.x, v.y)), g = new T.LatheGeometry(pts, 6);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir)); at(a + side / Math.max(4, Math.hypot(O.x, O.z)), k + [0, -.012, .014, .006, -.016][j] * big);   const ox = o.x - Math.cos(a) * .22, oz = o.z - Math.sin(a) * .22, oy = o.y;
      add(g, ox, oy, oz, 0, 0, 0, 1, 1, 1, (px, py, pz, c) => { const t = clamp(((px - ox) * dir.x + (py - oy) * dir.y + (pz - oz) * dir.z) / L); c.copy(gemD).lerp(gem, smooth(0, .55, t)).lerp(tip, smooth(.6, 1, t) * .7); }); } } }
  return { dist, slabs, crystals, at: Q };
})();
