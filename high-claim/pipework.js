 

const Pipework = (() => {
  'use strict';
  if (!(window.HELD && HELD.pipework)) return null;
  const G = T, TAU = Math.PI * 2, teal = C('#5fd6c4'), pale = C('#e9fffb'), stone = C('#5b4a63'), deep = C('#1d2433'), lichen = C('#7fa59a'), iron = C('#5a5f78'), ironD = C('#33384a'), brass = C('#dba94a');
  const quads = Q => { const p = []; for (const [a, b, c, d] of Q) p.push(...a, ...b, ...c, ...a, ...c, ...d); const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
  const N = 8, FR = [.42, .62, .8];
   

  function hum(h, i) {
    const R = f => lerp(.34, .16, f), an = k => (k + (hash3(i, k % N, 5) - .5) * .34) / N * TAU, fc = k => 1 + (hash3(k % N, i, 9) - .5) * .13, Y = f => h * (f - .5), g2 = .034 / h, lip = .03 / h;
    const lv = [[0, 1.1], [.06, 1.02]]; for (const f of FR) lv.push([f - g2 - lip, 1], [f - g2, .9], [f + g2, .9], [f + g2 + lip, 1]); lv.push([.97, .97], [1, .86]);
    lv.sort((a, b) => a[0] - b[0]);
    const pt = (l, k) => { const [f, m] = lv[l], a = an(k) + (k % N < k ? TAU : 0), w = 1 + noise(k % N * 1.7 + i * 3, f * 4, 2) * .035, r = R(f) * fc(k) * m * w, x = Math.cos(a) * r, z = Math.sin(a) * r; let y = Y(f); if (f > .87) y += x * (i % 2 ? 1 : -1) * .95 * (f - .87) / .13; return [x, y, z]; };
    const Q = []; for (let l = 0; l < lv.length - 1; l++) for (let k = 0; k < N; k++) Q.push([pt(l, k), pt(l + 1, k), pt(l + 1, k + 1), pt(l, k + 1)]);
    const T0 = lv.length - 1, c0 = [0, Y(1) + .0, 0]; for (let k = 0; k < N; k += 2) Q.push([pt(T0, k), c0, pt(T0, k + 2), pt(T0, k + 1)]);
    const sun = V3(), out = [paint(quads(Q), (v, c) => { const f = v.y / h + .5, n = noise(v.x * 3 + i, v.y * 1.6, v.z * 3), g = Math.min(...FR.map(q => Math.abs(q - f))) < g2 + .002; c.copy(teal).multiplyScalar(.55).lerp(pale, clamp(f) * .55 + .06 * n).multiplyScalar(.93 + .16 * n); if (g) c.multiplyScalar(.62); const low = smooth(.3, .02, f + n * .06); c.lerp(lichen, low * .3 * (n > 0 ? 1 : .4)).multiplyScalar(1 - .5 * smooth(.16, 0, f)); if (f > .985) c.lerp(pale, .35); return c; }, .07)];
    for (const f of FR) { const r = R(f), b = []; for (let k = 0; k < N; k++) { const q = (kk, y, m) => { const a = an(kk) + (kk % N < kk ? TAU : 0), s = r * fc(kk) * m; return [Math.cos(a) * s, Y(f) + y, Math.sin(a) * s]; }; b.push([q(k, -.032, .965), q(k, .032, .965), q(k + 1, .032, .965), q(k + 1, -.032, .965)]); } out.push(paint(quads(b), teal, .42)); }
    { const f = .3, s = .052, y0 = Y(f) - .02, H = .3, X = q => -R((q - 0) / h + .5) * 1.035;  
      const M = [[X(y0), y0, -s], [X(y0), y0, s], [X(y0 + H), y0 + H, s * .55], [X(y0 + H), y0 + H, -s * .55]]; out.push(paint(quads([[M[0], M[1], M[2], M[3]]]), deep, 0));
      const rod = (a, b, r) => { const A = V3(...a), B = V3(...b), g = new G.CylinderGeometry(r, r, A.distanceTo(B) + r, 4, 1, true); g.applyQuaternion(new G.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
      const lipC = c => c.copy(teal).multiplyScalar(.5).lerp(pale, .42); for (const [a, b, r] of [[1, 2, .017], [2, 3, .02], [3, 0, .017]]) out.push(paint(rod(M[a], M[b], r), (v, c) => lipC(c), .05));
      const sill = new G.BoxGeometry(.1, .05, .2); sill.translate(X(y0) - .015, y0 - .03, 0); out.push(paint(sill, (v, c) => lipC(c), .05)); }
    return out; }
   
  function hoop(x, y, z) {
    const L = [], tone = (v, c) => c.copy(stone).multiplyScalar(.9 + .25 * noise(v.x * 2.2, v.y * 2.2, v.z * 2.2)).lerp(pale, clamp((v.y - y - 3.2) / 2) * .12);
    L.push(paint(move(new G.TorusGeometry(1.5, .085, 6, 30), x, y + 3.5, z), tone)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; L.push(paint(move(new G.CylinderGeometry(.115, .115, .13, 8), x + Math.cos(a) * 1.5, y + 3.5 + Math.sin(a) * 1.5, z, 0, 0, a), i % 2 ? brass : iron)); }
    for (const s of [-1, 1]) { const X = x + s * 1.5; L.push(paint(move(new G.CylinderGeometry(.075, .115, 3.35, 7, 1, true), X, y + 1.8, z), tone), paint(move(new G.CylinderGeometry(.13, .13, .22, 8), X, y + 3.5, z), iron));
      L.push(paint(move(new G.CylinderGeometry(.2, .27, .3, 6), X, y + .2, z, 0, s * .4), tone), paint(move(new G.CylinderGeometry(.32, .38, .26, 6), X, y - .02, z, 0, s * .4 + .5), tone)); }
    return L; }
   
  function strap(P, a, b, to, back, reach) {
    const d = a.distanceTo(b), n = Math.max(2, Math.round(d / 4.6)), up = b.clone().sub(a).normalize(), bar = (A, B, r, c, k = 6) => { const g = new G.CylinderGeometry(r, r, A.distanceTo(B), k); g.applyQuaternion(new G.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize())); P.push(paint(g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), c, .03)); };
    for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, (i + .5) / n).add(V3(0, .1, 0)), e = p.clone().addScaledVector(to, reach); bar(p.clone().addScaledVector(up, -.05), p.clone().addScaledVector(up, .05), .185, brass, 10); bar(p, e, .05, iron); bar(p.clone().addScaledVector(up, -.75), p.clone().lerp(e, .8), .032, ironD, 5); bar(e.clone().addScaledVector(back, -.09), e.clone().addScaledVector(back, 1.25), .06, ironD); bar(e.clone().addScaledVector(back, -.13), e.clone().addScaledVector(back, -.07), .1, brass, 6); }
  }
  return { hum, hoop, strap };
})();
