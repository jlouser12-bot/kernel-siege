 












const FarPool = (() => {
  if (!(window.HELD && HELD.farpool) || !T.BatchedMesh) return null;
  const KEY = 'highclaim.farpool', B_ = String(window.BUILD || 0), word = w => { try { if (typeof RunLog !== "undefined" && RunLog && RunLog.mark) RunLog.mark(w); } catch { } };
  try { if (localStorage.getItem(KEY) === B_) { word('farpool off'); return null; } } catch { }
  const IN = 50, OUT = 46, MASK = 64, LIMIT = 150000, items = [], pools = [], stats = { items: 0, verts: 0, bytes: 0, ms: 0, taken: 0, shown: 0 };
  const fr = new T.Frustum(), pm = new T.Matrix4(), cp = new T.Vector3(), was = new T.Vector3(1e9, 0, 0), NAMES = ['position', 'normal', 'color', 'glow'];
  let ran = 0;
  const shown = o => { let p = o; while (p) { if (p === scene) return true; if (!p.visible) return false; p = p.parent; } return false; };
   
   
  function once(g) { if (g.index) return g; const n = g.attributes.position.count, P = NAMES.map(k => g.attributes[k].array), f = new Float32Array(1), u = new Uint32Array(f.buffer), size = 1 << Math.ceil(Math.log2(n * 2 + 2)), tab = new Int32Array(size).fill(-1), ids = new Uint32Array(n), from = [], S_ = [3, 3, 3, 1];
    const eq = (i, j) => { for (let k = 0; k < 4; k++) for (let c = 0; c < S_[k]; c++) if (Math.abs(P[k][i * S_[k] + c] - P[k][j * S_[k] + c]) > 1e-4) return false; return true; };
    for (let i = 0; i < n; i++) { let h = 7; for (let c = 0; c < 3; c++) { f[0] = P[0][i * 3 + c] + 0; h = Math.imul(h ^ u[0], 16777619); h ^= h >>> 13; } let t = h & size - 1; while (tab[t] >= 0 && !eq(from[tab[t]], i)) t = t + 1 & size - 1; if (tab[t] < 0) { tab[t] = from.length; from.push(i); } ids[i] = tab[t]; }
    if (from.length > n * .9) return g; const q = new T.BufferGeometry(); NAMES.forEach((k, m) => { const a = new Float32Array(from.length * S_[m]); from.forEach((i, j) => { for (let c = 0; c < S_[m]; c++) a[j * S_[m] + c] = P[m][i * S_[m] + c]; }); q.setAttribute(k, new T.BufferAttribute(a, S_[m])); }); q.setIndex(new T.BufferAttribute(ids, 1)); q.boundingSphere = g.boundingSphere; return q; }
  function small(g) { const n = g.attributes.position.count, q = new T.BufferGeometry(), N = g.attributes.normal, C_ = g.attributes.color, L = g.attributes.glow, n8 = new Int8Array(n * 4), c16 = new Uint16Array(n * 4), gl = new Float32Array(n), cl = (v, a, b) => v < a ? a : v > b ? b : v;
    for (let i = 0; i < n; i++) { n8[i * 4] = Math.round(cl(N.getX(i), -1, 1) * 127); n8[i * 4 + 1] = Math.round(cl(N.getY(i), -1, 1) * 127); n8[i * 4 + 2] = Math.round(cl(N.getZ(i), -1, 1) * 127); c16[i * 4] = Math.round(cl(C_.getX(i), 0, 1) * 65535); c16[i * 4 + 1] = Math.round(cl(C_.getY(i), 0, 1) * 65535); c16[i * 4 + 2] = Math.round(cl(C_.getZ(i), 0, 1) * 65535); c16[i * 4 + 3] = 65535; gl[i] = L.getX(i); }
    q.setAttribute('position', g.attributes.position); q.setAttribute('normal', new T.BufferAttribute(n8, 4, true)); q.setAttribute('color', new T.BufferAttribute(c16, 4, true)); q.setAttribute('glow', new T.BufferAttribute(gl, 1)); let ix = g.index; if (!ix) { const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; ix = new T.BufferAttribute(a, 1); } q.setIndex(ix); q.boundingSphere = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere); q.boundingBox = g.boundingBox || new T.Box3(); return q; }
  function scan() { ran = 1; const t0 = performance.now(), rock = new Set(typeof nodes !== 'undefined' ? nodes.map(n => n.mesh) : []), by = new Map(); scene.updateMatrixWorld();
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.material !== MAT.prop && o.material !== MAT.crystal || o.userData.keep || o.userData.noJoin || o.userData.warm || o.frustumCulled === false && !rock.has(o) || o.renderOrder || o.customDepthMaterial || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender')) return; const g = o.geometry, a = g.attributes; if (g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return;
      if (Object.keys(a).length !== 4 || !NAMES.every(n => a[n] && a[n].isBufferAttribute) || a.color.itemSize !== 3) return; if (!rock.has(o)) for (let p = o; p; p = p.parent) if (p === hero.group || p.userData.keep) return; let q = by.get(g); if (!q) { if (!g.boundingSphere) g.computeBoundingSphere(); by.set(g, q = { g, mat: o.material, list: [], rock: 0, r: g.boundingSphere.radius }); } if (q.mat !== o.material) return; q.list.push(o); if (rock.has(o)) q.rock = 1; });
     
    const all = [...by.values()].map(q => (q.c = once(q.g), q.n = q.c.attributes.position.count, q.w = (q.rock ? 1e3 : 0) + q.r * q.list.reduce((s, o) => { const y = o.matrixWorld.elements[13], h = Math.hypot(o.matrixWorld.elements[12], o.matrixWorld.elements[14]); return s + (y < 60 ? .5 : y < 212 ? h < 460 ? 2 : .5 : .4); }, 0) / q.n, q)).filter(q => q.rock || q.r > .8).sort((a, b) => b.w - a.w); let v = 0; const use = all.filter(q => v + q.n > LIMIT || q.n > 9000 ? false : (v += q.n, true));
    for (const mat of [MAT.prop, MAT.crystal]) { const L = use.filter(q => q.mat === mat); if (!L.length) continue; let nv = 0, ni = 0, no = 0; for (const q of L) { nv += q.n; ni += q.c.index ? q.c.index.count : q.n; no += q.list.length; }
      const B = new T.BatchedMesh(no + 1, nv + 3, ni + 3, mat); B.name = 'farpool'; B.sortObjects = false; B.perObjectFrustumCulled = false; B.frustumCulled = false; B.castShadow = false; B.receiveShadow = true; B.userData.keep = 1; B.userData.noJoin = 1; B.userData.noCut = 1; B.matrixAutoUpdate = false; B.raycast = B.traverse = () => {};   B.boundingSphere = new T.Sphere(new T.Vector3(0, -9000, 0), 0); B.boundingBox = new T.Box3(new T.Vector3(0, -9000, 0), new T.Vector3(0, -9000, 0));
      for (const q of L) { const id = B.addGeometry(small(q.c)); for (const o of q.list) { const n = B.addInstance(id); B.setMatrixAt(n, o.matrixWorld); B.setVisibleAt(n, false); const it = { o, n, B, mat, g: q.g, on: false, vis: false, big: false, dirty: false, still: -1e9, s: new T.Sphere().copy(q.g.boundingSphere).applyMatrix4(o.matrixWorld), e: new Float32Array(o.matrixWorld.elements) }; items.push(it); } }
       
      { const s = new T.BufferGeometry(); s.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); s.setAttribute('normal', new T.BufferAttribute(new Int8Array(12), 4, true)); s.setAttribute('color', new T.BufferAttribute(new Uint16Array(12), 4, true)); s.setAttribute('glow', new T.BufferAttribute(new Float32Array(3), 1)); s.setIndex([0, 1, 2]); const n = B.addInstance(B.addGeometry(s)); B.setMatrixAt(n, new T.Matrix4().makeTranslation(0, -9000, 0)); }
      for (const k in B.geometry.attributes) stats.bytes += B.geometry.attributes[k].array.byteLength; stats.bytes += B.geometry.index.array.byteLength; B.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, -9000, 0), 0); pools.push(B); scene.add(B); }
    stats.items = items.length; stats.verts = v; stats.shapes = use.length; stats.left = all.length - use.length; for (const q of by.values()) q.c = null; by.clear(); all.length = use.length = 0;   stats.ms = performance.now() - t0; }
  const flip = (it, v) => { if (it.vis !== v) { it.vis = v; it.B.setVisibleAt(it.n, v); } };
  const put = it => { it.on = false; if (it.o.layers.mask === MASK) it.o.layers.mask = 1; flip(it, false); };
  function look(it, k) { const o = it.o; if (o.geometry !== it.g || o.material !== it.mat || !shown(o)) { if (it.on) put(it); return; }
    const E = o.matrixWorld.elements, e = it.e; for (let i = 0; i < 15; i++) if (Math.abs(E[i] - e[i]) > 1e-4) { e.set(E); it.s.copy(it.g.boundingSphere).applyMatrix4(o.matrixWorld); it.dirty = true; it.still = clock; if (it.on) put(it); return; }
    const d = it.s.center.distanceTo(cp), edge = d - it.s.radius; if (!it.on) { if (edge < IN || clock < it.still + 120 || o.layers.mask !== 1 && o.layers.mask !== 32) return; if (it.dirty) { it.dirty = false; it.B.setMatrixAt(it.n, o.matrixWorld); } it.on = true; it.big = o.layers.mask === 1; o.layers.mask = MASK; } else if (edge < OUT) { put(it); return; }
     
    const px = it.s.radius * k / Math.max(edge, .5), thr = 7 + (window.CULLK || 20) * (1 - Math.exp(-Math.pow(d * .0026, 1.35))); it.big = px >= (it.big ? thr : thr * 1.2); }
  let turn = 0, clock = 0;
  function step(cam) { const k = RT.scene.height / Math.tan(cam.fov * Math.PI / 360); cp.setFromMatrixPosition(cam.matrixWorld); const jump = was.distanceToSquared(cp) > 4; if (jump) was.copy(cp); turn = (turn + 1) & 3; clock++;
    for (let i = jump ? 0 : turn; i < items.length; i += jump ? 1 : 4) look(items[i], k);
    fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let a = 0, b = 0; for (const it of items) if (it.on) { const m = it.o.layers.mask; if (m !== MASK) { if (m === 1 || m === 32) it.o.layers.mask = MASK; else { it.on = false; flip(it, false); continue; } }   a++; const v = it.big && it.o.visible && fr.intersectsSphere(it.s); if (v) b++; flip(it, v); } stats.taken = a; stats.clock = clock; stats.shown = b; }
  function allBack() { for (const it of items) if (it.on) put(it); for (const B of pools) B.visible = false; lit = false; }
  let lit = false; if (typeof canvas !== 'undefined') canvas.addEventListener('webglcontextlost', () => { if (window.LEAVING || window.NO_FARPOOL) return; window.NO_FARPOOL = 1; try { localStorage.setItem(KEY, B_); } catch { } word('farpool off'); });
  { const p = scene.onBeforeRender; scene.onBeforeRender = function (r, s, cam) { if (p) p.apply(this, arguments); if (cam !== camera || !ran) return; if (window.NO_FARPOOL) { allBack(); return; } if (typeof state === 'undefined' || !state.play) return; if (!lit) { lit = true; for (const B of pools) B.visible = true; word('farpool on'); } step(cam); }; }
  let wait = 3; tick.push(() => { if (!ran && --wait <= 0) scan(); });  
  return { stats, items, pools, allBack };
})();
