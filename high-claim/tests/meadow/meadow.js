/* meadow.js: everything scattered over the islands (grass, flowers, plants, trees, rocks, crystals) drawn together.
   world.js scatters each kind in patches of ground 18 m across, and every patch in view was its own thing to draw: about
   110 of them from the yard. A patch was also drawn whole, so standing in the yard most of the grass sent to the graphics
   chip was beside or behind him, and a whole patch wore the full shape until its nearest edge was 16 m away, which left
   blades 45 m off in full detail.
   Here the patches stay as they are (the rest of the game mows, hides, moves and shades them as before, and they still
   cast the shadows), but for the view their places are copied into one list per kind, a square of 5 m at a time: only
   squares the camera sees, near ones in the full shape, the rest in the plain one, by the very same distances as before.
   Same shapes, same places, same colours, same materials, same sway. The lists are rewritten only when the camera
   sees a square that is not in them; a margin round the view keeps that to a few times a second while turning.
   A patch that seethru.js is fading is left to draw itself. window.NO_MEADOW = 1 goes back to patches. */
const MEADOW = (() => {
  const kinds = new Map(), recs = [], fr = new T.Frustum(), wide = new T.Frustum(), M = new T.Matrix4(), W = new T.PerspectiveCamera(), v = V3(), s1 = new T.Sphere(), stat = { fills: 0, bytes: 0, over: 0, frames: 0 };
  const BIG = { near: 9000, lite: 24000 }; let seen = 0, frame = 0, masked = [], live = false;
  const root = new T.Group(); root.name = 'meadow'; root.matrixAutoUpdate = false; root.traverse = root.traverseVisible = () => {}; /* the parts of the game that mow, mend or look through the scene must find the patches, never these copies */ scene.add(root);

  function sheet(geo, mat, cap) { const m = new T.InstancedMesh(geo, mat, cap); m.instanceMatrix.array.fill(0); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(T.DynamicDrawUsage);
    m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.raycast = () => {}; m.userData.keep = 1; m.userData.warm = 1; m.userData.noJoin = 1; m.name = 'meadow'; root.add(m); return m; }
  function kindOf(geo, mat, sec) { const key = sec ? geo.uuid + sec : geo; let k = kinds.get(key); if (k && k.mat === mat) return k; k = { geo, mat, sec, lite: geo.userData.lite || null, at: geo.userData.liteAt || 0, total: 0, near: null, far: null, list: [], dirty: true, soft: false, nN: 0, nL: 0 }; if (k.lite) k.lite.userData.liteOf = geo; kinds.set(key, k); return k; }
  /* the grass of the home island is most of all there is: four lists by quarter, so a turn of the head sends a quarter and not the whole */
  const quarter = m => { const c = m.boundingSphere.center; return m.material === MAT.grass && Math.hypot(c.x - main.x, c.z - main.z) < main.R && Math.abs(c.y - main.y) < 12 ? 1 + (c.x > main.x ? 1 : 0) + (c.z > main.z ? 2 : 0) : 0; };
  function room(k) { /* lists are made on the title screen and only grow when a new sky is planted */
    const fit = (sheet, max) => sheet && sheet.instanceMatrix.count >= Math.min(k.total, max) ? 0 : Math.min(max, sheet ? Math.ceil(k.total * 1.5) : k.total), n = fit(k.near, k.sec ? 7500 : BIG.near), l = k.lite ? fit(k.far, BIG.lite) : 0; if (n) { if (k.near) { root.remove(k.near); k.near.dispose(); } k.near = sheet(k.geo, k.mat, n); k.dirty = true; k.nN = -1; } if (l) { if (k.far) { root.remove(k.far); k.far.dispose(); } k.far = sheet(k.lite, k.mat, l); k.dirty = true; k.nL = -1; } }

  function cut(r) { /* the squares of one patch: two runs of places each, those always drawn and those left out far away */
    const m = r.m, a = m.instanceMatrix.array, n = m.instanceMatrix.count, by = new Map(), keep = r.s.keep;
    for (let i = 0; i < n; i++) { const o = i * 16, key = a[o + 15] ? (Math.floor(a[o + 12] / 5) * 4096 + Math.floor(a[o + 14] / 5)) : 0; let c = by.get(key); if (!c) by.set(key, c = { x: 0, y: 0, z: 0, r: 0, a0: -1, a1: -1, b0: -1, b1: -1, st: 0, parts: null }); const p = i < keep ? 'a' : 'b';
      if (c[p + 0] < 0) c[p + 0] = i; else if (c[p + 1] !== i) { /* not in one run: moved since it was planted */ r.loose = true; } c[p + 1] = i + 1; }
    if (r.loose) { r.cells = [{ x: 0, y: 0, z: 0, r: 0, a0: 0, a1: keep, b0: keep < n ? keep : -1, b1: n, st: 0 }]; } else r.cells = [...by.values()];
    ball(r); }
  function ball(r) { const m = r.m, a = m.instanceMatrix.array, g = m.geometry, bs = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere), c0 = bs.center;
    for (const c of r.cells) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; const each = f => { for (let q = 0; q < 2; q++) { const i0 = q ? c.b0 : c.a0, i1 = q ? c.b1 : c.a1; if (i0 < 0) continue; for (let i = i0; i < i1; i++) { const o = i * 16; if (a[o + 5] === 0 && a[o + 0] === 0) continue; f(a[o + 12] + a[o] * c0.x + a[o + 4] * c0.y + a[o + 8] * c0.z, a[o + 13] + a[o + 1] * c0.x + a[o + 5] * c0.y + a[o + 9] * c0.z, a[o + 14] + a[o + 2] * c0.x + a[o + 6] * c0.y + a[o + 10] * c0.z, bs.radius * Math.max(Math.hypot(a[o], a[o + 1], a[o + 2]), Math.hypot(a[o + 4], a[o + 5], a[o + 6]))); } } };
      each((x, y, z, q) => { if (x - q < x0) x0 = x - q; if (y - q < y0) y0 = y - q; if (z - q < z0) z0 = z - q; if (x + q > x1) x1 = x + q; if (y + q > y1) y1 = y + q; if (z + q > z1) z1 = z + q; });
      if (x1 < x0) { c.r = -1; continue; } c.x = (x0 + x1) / 2; c.y = (y0 + y1) / 2; c.z = (z0 + z1) / 2; let R = 0; each((x, y, z, q) => { const d = Math.hypot(x - c.x, y - c.y, z - c.z) + q; if (d > R) R = d; }); c.r = R + .5; /* room for the wind */ }
    r.ver = (r.ver || 0) + 1; r.mv = m.instanceMatrix.version; r.cv = m.instanceColor.version; r.geo = g; }

  function take() { /* patches planted since the last look */
    for (; seen < SCATTER.length; seen++) { const s = SCATTER[seen], m = s.m; if (!m.instanceColor || m.count !== m.instanceMatrix.count) continue; const r = { s, m, mat: s.mat, sec: quarter(m), k: null, cells: null, loose: false, on: false, mv: -1, cv: -1, geo: null }; recs.push(r); } }

  function put(sheet, n, r, i0, i1) { const c = i1 - i0, cap = sheet.instanceMatrix.count; if (n + c > cap) { stat.over++; i1 = i0 + cap - n; if (i1 <= i0) return n; } sheet.instanceMatrix.array.set(r.m.instanceMatrix.array.subarray(i0 * 16, i1 * 16), n * 16); sheet.instanceColor.array.set(r.m.instanceColor.array.subarray(i0 * 3, i1 * 3), n * 3); return n + i1 - i0; }
  function send(sheet, n) { sheet.count = n; if (!n) return; for (const at of [sheet.instanceMatrix, sheet.instanceColor]) { at.clearUpdateRanges(); at.addUpdateRange(0, n * at.itemSize); at.needsUpdate = true; } stat.bytes += n * 76; }
  function fill(k, cp) { stat.fills++; let nN = 0, nL = 0, hN = k.list.length, hL = hN, id = 0; for (const r of k.list) { if (r.cells) for (const c of r.cells) { c.st = 0; id++; if (!r.on || c.r < 0) continue; s1.center.set(c.x, c.y, c.z); s1.radius = c.r; if (!wide.intersectsSphere(s1)) continue; const d = Math.hypot(c.x - cp.x, c.y - cp.y, c.z - cp.z) - c.r, near = !k.far || d < k.at + 1, full = !r.s.thin || d < r.s.thin + 1; c.st = 1 | (near ? 2 : 0) | (full ? 4 : 0); if (near) hN = Math.imul(hN ^ id * 2 + (full ? 1 : 0) + r.ver * 4096, 16777619); else hL = Math.imul(hL ^ id * 2 + (full ? 1 : 0) + r.ver * 4096, 16777619);
        if (c.a0 >= 0) { if (near) nN = put(k.near, nN, r, c.a0, c.a1); else nL = put(k.far, nL, r, c.a0, c.a1); } if (full && c.b0 >= 0) { if (near) nN = put(k.near, nN, r, c.b0, c.b1); else nL = put(k.far, nL, r, c.b0, c.b1); } } }
    if (hN !== k.hN || nN !== k.nN) send(k.near, nN); if (k.far && (hL !== k.hL || nL !== k.nL)) send(k.far, nL); k.hN = hN; k.hL = hL; /* a list that came out the same is not sent again */ k.nN = nN; k.nL = nL; k.dirty = k.soft = false; }

  function before() { restore(); if (window.NO_MEADOW) { if (live) { live = false; root.visible = false; } return; } live = true; root.visible = true; frame++; stat.frames++; take();
    fr.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); W.fov = Math.min(110, camera.fov + 7); W.aspect = camera.aspect * 1.03; W.near = .05; W.far = camera.far; W.updateProjectionMatrix(); wide.setFromProjectionMatrix(M.multiplyMatrices(W.projectionMatrix, camera.matrixWorldInverse)); const cp = camera.position;
    for (const k of kinds.values()) k.sN = k.sL = false;
    for (const r of recs) { const m = r.m, mask = m.layers.mask, on = m.visible === true && mask === 1 && m.parent === scene; let k = r.k; const g = m.geometry.userData.liteOf || m.geometry, own = on && k && m.material !== r.mat; /* being faded by seethru.js: it draws itself */
      if (!k || g !== k.geo) { if (!on) continue; if (k) { k.list.splice(k.list.indexOf(r), 1); k.dirty = true; k.nN = k.nL = -1; } r.k = k = kindOf(g, r.mat, r.sec); k.list.push(r); k.nN = k.nL = -1; if (!r.cells) cut(r); else ball(r); k.total = 0; for (const q of k.list) k.total += q.m.instanceMatrix.count; room(k); k.dirty = true; }
      const use = on && !own; if (use !== r.on) { r.on = use; if (use) { for (const c of r.cells) c.st = 0; } else if (r.cells.some(c => c.st)) k.dirty = true; } if (!use) continue;
      if (m.instanceMatrix.version !== r.mv || m.instanceColor.version !== r.cv) { ball(r); k.dirty = true; }
      m.layers.mask = 64; masked.push(m); if (k.dirty) continue; const thin = r.s.thin;
      for (const c of r.cells) { if (c.r < 0) continue; const st = c.st; s1.center.set(c.x, c.y, c.z); s1.radius = c.r; if (!st) { if (fr.intersectsSphere(s1)) { k.dirty = true; break; } continue; } if (st & 2) { if (!k.sN && fr.intersectsSphere(s1)) k.sN = true; } else if (!k.sL && fr.intersectsSphere(s1)) k.sL = true; if (!k.far && !thin) continue; const d = Math.hypot(c.x - cp.x, c.y - cp.y, c.z - cp.z) - c.r; if (k.far && !(st & 2) && d < k.at || thin && !(st & 4) && d < thin) { if (fr.intersectsSphere(s1)) { k.dirty = true; break; } } else if (k.far && st & 2 && d > k.at + 3) k.soft = true; } }
    for (const k of kinds.values()) if (k.near) { if (k.dirty || k.soft && frame % 20 === 0) { fill(k, cp); k.near.visible = k.nN > 0; if (k.far) k.far.visible = k.nL > 0; } else { k.near.visible = k.sN; if (k.far) k.far.visible = k.sL; } /* a list with nothing in view is not drawn */ } }
  function restore() { for (const m of masked) if (m.layers.mask === 64) m.layers.mask = 1; masked.length = 0; }
  { const p = scene.onBeforeRender, e = scene.onAfterRender; scene.onBeforeRender = function (r, s, c) { if (p) p.apply(this, arguments); if (c === camera) before(); }; scene.onAfterRender = function () { restore(); if (e) e.apply(this, arguments); };
    const f = sunLight.shadow.getFrustum; sunLight.shadow.getFrustum = function () { restore(); return f.apply(this, arguments); }; } /* the shadow is drawn after the list of the view is made: the patches are back for it */
  return { kinds, recs, stat, root };
})();
