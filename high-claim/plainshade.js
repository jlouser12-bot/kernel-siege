'use strict';
 




const PLAIN = (() => {
  const list = [], by = new Map(), CELL = .1;
  function plain(g, cell = CELL) {  
    const p = g.attributes.position, n = p.count, ix = g.index ? g.index.array : null, ni = ix ? ix.length : n, cells = new Map(), of = new Uint32Array(n), P = [], r2 = cell * cell, K = (a, b, c) => a + 4096 + (b + 4096) * 8192 + (c + 4096) * 67108864;
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.floor(x / cell), b = Math.floor(y / cell), c = Math.floor(z / cell); let best = -1, bd = r2;
      for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (let w = c - 1; w <= c + 1; w++) { const l = cells.get(K(u, v, w)); if (l !== undefined) for (const j of l) { const dx = P[j * 3] - x, dy = P[j * 3 + 1] - y, dz = P[j * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = j; } } }
      if (best < 0) { best = P.length / 3; P.push(x, y, z); const k = K(a, b, c), l = cells.get(k); if (l === undefined) cells.set(k, [best]); else l.push(best); } of[i] = best; }
    const pos = new Float32Array(P), O = p.array, turned = (a, b, c, d, e, f) => {   a *= 3; b *= 3; c *= 3; d *= 3; e *= 3; f *= 3; const N = (A, a, b, c) => { const x = A[b] - A[a], y = A[b + 1] - A[a + 1], z = A[b + 2] - A[a + 2], u = A[c] - A[a], v = A[c + 1] - A[a + 1], w = A[c + 2] - A[a + 2]; return [y * w - z * v, z * u - x * w, x * v - y * u]; }, m = N(O, a, b, c), n = N(pos, d, e, f), l = Math.hypot(...m) * Math.hypot(...n); return l < 1e-12 || (m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) / l < .5; };
    const out = [], had = new Set(), N = P.length / 3; for (let t = 0; t + 2 < ni; t += 3) { const a = of[ix ? ix[t] : t], b = of[ix ? ix[t + 1] : t + 1], c = of[ix ? ix[t + 2] : t + 2]; if (a === b || b === c || a === c) continue; if (turned(ix ? ix[t] : t, ix ? ix[t + 1] : t + 1, ix ? ix[t + 2] : t + 2, a, b, c)) continue; const m = Math.min(a, b, c), q = m === a ? [a, b, c] : m === b ? [b, c, a] : [c, a, b], k = (q[0] * N + q[1]) * N + q[2]; if (had.has(k)) continue; had.add(k); out.push(a, b, c); }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(pos, 3)); r.setAttribute('normal', r.attributes.position);   r.setIndex(new T.BufferAttribute(N < 65536 ? new Uint16Array(out) : new Uint32Array(out), 1)); r.computeBoundingSphere(); r.userData.noWeld = 1; return r; }
  function add(o, cell) { if (!o || !o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || by.has(o)) return null; const g = plain(o.geometry, cell), side = shjSide(shjMat(o)), mat = SHJ.mats[side] || (SHJ.mats[side] = new T.MeshBasicMaterial({ side, shadowSide: side, colorWrite: false, depthWrite: false, depthTest: false })), m = new T.Mesh(g, mat);
    m.castShadow = true; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.userData.noCut = 1; m.raycast = () => { }; m.name = 'plainshade'; m.visible = false; SHJ.rec.set(m, 0); SHJ.root.add(m); const e = { o, m, geo: o.geometry, ver: o.geometry.attributes.position.version, was: (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, now: g.index.count / 3 }; list.push(e); by.set(o, e); return e; }
   
  const aim0 = shvAim; shvAim = function () { for (const e of list) { const o = e.o, ok = !window.NO_PLAIN && o.castShadow && o.geometry === e.geo && o.geometry.attributes.position.version === e.ver && o.layers.mask === 1 && shjLive(o); e.m.visible = ok; if (ok) e.m.matrixWorld.copy(o.matrixWorld); } return aim0.apply(this, arguments); };
  const in0 = SHJ.fr.intersectsObject; SHJ.fr.intersectsObject = function (o) { const e = by.get(o); if (e !== undefined && e.m.visible) return false; return in0.call(this, o); };
   
  if (window.HELD && HELD.plainshade) { let best = null; for (const o of scene.children) if (o.isMesh && o.material === MAT.prop && o.castShadow && !o.isInstancedMesh && (o.geometry.index || o.geometry.attributes.position).count > 60000 && Math.hypot(o.position.x - main.x - 8, o.position.z - main.z + 9) < 2) best = o; if (best) add(best); }
  return { list, add, plain }; })();
