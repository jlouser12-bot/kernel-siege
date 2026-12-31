 




const LINEENDS = (() => {
  if (!(window.HELD && HELD.lineends)) return null;
  const SKIP = new Set(['cable9']), W = .78, wood = C('#a5846a'), dark = C('#6a5048'), grey = C('#9d979b'), snow = C('#f3f8fd'), shade = C('#c3d6ea'), print = C('#9fb9d8'), ends = [], M = new T.Matrix4(), v = V3();
   
  const top = g => { g = g.index ? g.toNonIndexed() : g; const keep = [], N = V3(), A = V3(), B = V3(), D = V3(), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); D.fromBufferAttribute(p, i + 2).sub(A); if (N.crossVectors(B, D).normalize().y > -.35) keep.push(i, i + 1, i + 2); } g.setIndex(keep); return g.toNonIndexed(); };
  const isle = p => { for (const k in ISLES) if (/^frost/.test(k)) { const i = ISLES[k]; if (Math.hypot(p.x - i.x, p.z - i.z) < i.R * 1.3 && Math.abs(p.y - 3.2 - i.y) < 14) return i; } return null; };
  for (const c of cables) { if (SKIP.has(c.stat)) continue; [[c.A, c.B], [c.B, c.A]].forEach(([e, o]) => { const I = isle(e); if (!I) return; const l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l; ends.push({ c, e, I, ux, uz, n: ends.length, L: 2.75 }); }); }
  if (!ends.length) return null;
  const by = new Map(); for (const d of ends) (by.get(d.I) || by.set(d.I, []).get(d.I)).push(d);
  const parts = [];
  for (const [I, list] of by) { const Q = []; let at = 0; const P = []; for (const d of list) { const k = Q.length; build(d, I, Q); let n = 0; for (let i = k; i < Q.length; i++) { if (Q[i].index) Q[i] = Q[i].toNonIndexed(); n += Q[i].attributes.position.count; } P.push([d, at, n]); at += n; } if (!at) continue;
    const g = merge(Q), all = Uint32Array.from({ length: at }, (_, i) => i); g.setIndex(new T.BufferAttribute(all.slice(), 1)); const m = new T.Mesh(g, MAT.prop); m.receiveShadow = true; m.castShadow = false; m.name = 'lineends'; m.userData.keep = m.userData.noJoin = 1; scene.add(m); parts.push({ m, P, all, sig: '-' }); }
   
  const show = () => { for (const p of parts) { const sig = p.P.map(q => q[0].c.group.visible ? 1 : 0).join(''); if (sig === p.sig) continue; p.sig = sig; const ix = p.m.geometry.index; let n = 0; for (const [d, at, k] of p.P) if (d.c.group.visible) { ix.array.set(p.all.subarray(at, at + k), n); n += k; } ix.needsUpdate = true; p.m.geometry.setDrawRange(0, n); p.m.visible = n > 0; } };

   
  function build(d, I, Q) {
    const { e, ux, uz, n } = d, yaw = Math.atan2(ux, uz), y0 = e.y - 3.2, X = (a, s) => e.x + ux * a + uz * s, Z = (a, s) => e.z + uz * a - ux * s, r = (i, k) => hash3(i, n * 7 + 3, k), G = (a, s) => { const x = X(a, s), z = Z(a, s), y = I.at(x, z); return y > y0 - .7 && y < y0 + .7 && I.local(x - I.x, z - I.z) > -100 ? y : null; };
    const inWay = (a, s, w) => colliders.some(c => c.y0 < y0 + 1.5 && c.y1 > y0 - .5 && c.r > .3 && Math.hypot(c.x - X(a, s), c.z - Z(a, s)) < c.r + w);
    const put = (g, a, s, y, ry = 0, rx = 0, rz = 0) => { g.applyMatrix4(M.makeRotationFromEuler(new T.Euler(rx, 0, rz))); g.applyMatrix4(M.makeRotationY(yaw + ry)); g.translate(X(a, s), y, Z(a, s)); return g; };
    d.planks = 0; const step = .255, rows = Math.round((d.L + .5) / step);
    for (let i = 0; i < rows; i++) {
      const a = -.5 + (i + .5) * step; let w0 = -W - .16 * r(i, 1), w1 = W + .16 * r(i, 2); while (w1 > .3 && (G(a, w1) === null || inWay(a, w1, .1))) w1 -= .15; while (w0 < -.3 && (G(a, w0) === null || inWay(a, w0, .1))) w0 += .15; const len = w1 - w0; if (len < .7 || G(a, 0) === null) continue;
       
      const ga = G(a, w0), gb = G(a, w1), k = (gb - ga) / len; let up = 0; for (let j = 1; j < 8; j++) for (const da of [-.11, .11]) { const s = lerp(w0, w1, j / 8), g = G(a + da, s); if (g !== null) up = Math.max(up, g - (ga + k * (s - w0))); }
      if (up > .16) continue; d.planks++; const mid = (w0 + w1) / 2, y = (ga + gb) / 2 + Math.min(up, .1) - .012, along = G(a + .12, mid), back = G(a - .12, mid), tip = along !== null && back !== null ? Math.atan2(back - along, .24) : 0;
      const g = new T.BoxGeometry(len, .17, step - .03, 6, 1, 1).translate(0, -.055, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { if (Math.abs(p.getX(j)) > len / 2 - .01) p.setX(j, p.getX(j) + (r(i + (p.getZ(j) > 0 ? 40 : 0), 3) - .5) * .07); } g.computeVertexNormals();
      const old = r(i, 4), base = wood.clone().lerp(old > .6 ? grey : dark, old > .6 ? .75 : .55 * r(i, 5)), sn0 = .1 + .22 * r(i, 6), sn1 = .06 + .2 * r(i, 7);
      const pl = paint(top(g), (q, c) => { const h = len / 2, edge = Math.min(q.x + h - sn0, h - q.x - sn1); c.copy(base).multiplyScalar(q.y > -.02 ? .92 + .12 * Math.sin(q.x * 9 + i * 2) : .55); if (edge < 0) c.lerp(q.y > -.02 ? snow : shade, q.y > -.02 ? .88 : .7);   });
      Q.push(put(pl, a, mid, y, (r(i, 8) - .5) * .05, tip, Math.atan(k)));
      for (const s of [w0 + .17, w1 - .17]) { const pin = paint(new T.CircleGeometry(.024, 5).rotateX(-Math.PI / 2), dark); Q.push(put(pin, a, s, y + .034 + k * (s - mid))); }
    }
    if (d.planks < 4) { d.planks = 0; return; }
     
    const side = G(1, -W - .4) === null || (G(1, W + .4) !== null && r(1, 9) > .5) ? 1 : -1; d.side = side;
    for (let i = 0; i < 7; i++) { const a = -.3 + i * .44 + .15 * r(i, 11), s = side * (W + .26 + .12 * r(i, 12)), g0 = G(a, s); if (g0 === null || inWay(a, s, .12)) continue; const k = .2 + .12 * r(i, 13), g = new T.IcosahedronGeometry(1, 1); g.scale(k * 1.0, k * (.5 + .2 * r(i, 14)), k * 1.45); Q.push(put(paint(top(g), (q, c) => c.copy(shade).lerp(snow, clamp(.45 + q.y * 5))), a, s, g0 + .01, r(i, 15) * .6)); }
     
    const to = Math.atan2(I.x - X(d.L, 0), I.z - Z(d.L, 0)); let px = X(d.L + .15, 0), pz = Z(d.L + .15, 0), h = yaw; d.path = [];
    for (let i = 0; i < 9; i++) { let dh = to - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); h += clamp(dh, -.22, .22); px += Math.sin(h) * .42; pz += Math.cos(h) * .42; const sx = Math.cos(h) * .15 * (i % 2 ? 1 : -1), sz = -Math.sin(h) * .15 * (i % 2 ? 1 : -1), x = px + sx, z = pz + sz, y = I.at(x, z); if (Math.abs(y - y0) > 1.2 || I.local(x - I.x, z - I.z) < -100) break; if (colliders.some(c => c.r > .3 && c.y0 < y0 + 1.5 && c.y1 > y0 - .5 && Math.hypot(c.x - x, c.z - z) < c.r + .2)) break; d.path.push([px, pz]);
      const E = .15, nx = I.at(x - E, z) - I.at(x + E, z), nz = I.at(x, z - E) - I.at(x, z + E), q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(nx, 2 * E, nz).normalize());
      for (const [L, o, w] of [[.13, .06, .085], [.075, -.13, .07]]) { const g = new T.CircleGeometry(1, 8); g.rotateX(-Math.PI / 2); g.scale(w, 1, L); g.translate(0, .02, o); g.rotateY(h); g.applyQuaternion(q); g.translate(x, y, z); Q.push(paint(g, print)); } }
     
    const tool = n % 3; if (tool < 2) { const a = .1, s = -side * (W + .3), g0 = G(a, s); if (g0 !== null && !inWay(a, s, .2)) { d.tool = tool ? 'shovel' : 'broom'; const P = [paint(move(new T.CylinderGeometry(.02, .024, 1.3, 6), 0, .82, 0), wood)];
        if (tool) P.push(paint(move(new T.CylinderGeometry(.022, .022, .2, 6), 0, 1.47, 0, 0, 0, Math.PI / 2), dark), paint(move(new T.BoxGeometry(.3, .36, .03), 0, .12, 0), C('#7e8aa0')), paint(move(new T.BoxGeometry(.3, .05, .06), 0, .3, 0), C('#59617a')));
        else { P.push(paint(move(new T.CylinderGeometry(.045, .05, .08, 7), 0, .36, 0), C('#c8624a')), paint(move(new T.CylinderGeometry(.045, .15, .36, 9), 0, .16, 0), (q, c) => c.set('#d9b76a').multiplyScalar(.8 + .35 * hash3(Math.round(Math.atan2(q.x, q.z) * 4), 1, 1)))); }
        const g = merge(P); g.rotateX(-.16); g.rotateZ(side * .1); Q.push(put(g, a, s, g0 - (tool ? .06 : .02), r(3, 16) * .8)); const h2 = new T.IcosahedronGeometry(1, 1); h2.scale(.2, .09, .2); Q.push(put(paint(top(h2), snow), a, s, g0)); } }
  }
  const live = ends.filter(d => d.planks);
   
  { const hit = p => live.some(d => { if (Math.abs(p.y - d.e.y + 3.2) > 1.2) return false; const x = p.x - d.e.x, z = p.z - d.e.z, a = x * d.ux + z * d.uz, s = x * d.uz - z * d.ux; if (a > -.62 && a < d.L + .12 && Math.abs(s) < W + .22) return true; return d.path.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < .34); });
    for (const { m } of SCATTER) { if (m.material !== MAT.grass && m.material !== MAT.plant) continue; const bs = m.boundingSphere; if (!live.some(d => Math.hypot(bs.center.x - d.e.x, bs.center.z - d.e.z) < bs.radius + 7)) continue; let any = 0; for (let i = 0; i < m.instanceMatrix.count; i++) { m.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (hit(v)) { M.makeScale(0, 0, 0).setPosition(v); m.setMatrixAt(i, M); any++; } } if (any) m.instanceMatrix.needsUpdate = true; } }
   
  let ride = null, wait = 0; tick.push((t, dt) => { if ((wait -= dt) < 0) { wait = .5; show(); } const z = state.zip; if (ride && !z && hero.grounded && state.play) { const e = ride.dir > 0 ? ride.c.B : ride.c.A, d = live.find(d => d.e === e); if (d) { sfx('clink', .72, .4); sfx('drop', .86, .38); } } ride = z && z.c ? z : null; });
  return { ends, live, parts, show };
})();
