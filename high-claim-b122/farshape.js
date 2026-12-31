 



const farshape = (() => {
  if (!(window.HELD && HELD.farshape)) return null;
  const TIERS = [[72, .6], [105, .85], [150, 1.2], [230, 1.9]], SEA_Y = 110, stats = { n: 0, from: 0, to: [0, 0, 0, 0], bytes: 0, ms: 0 }, V = V3();
   
  function thin(g, cell, count) {
    const p = g.attributes.position, ix = g.index.array, n = p.count, key = new Map(), of = new Int32Array(n).fill(-1), sum = [], used = new Uint8Array(n);
    for (let i = 0; i < count; i++) used[ix[i]] = 1;
    const N = g.attributes.normal, K = g.attributes.color, W = cell * 1.6, cls = i => { const y = N.getY(i), l = K.getX(i) + K.getY(i) + K.getZ(i); return (y > .5 ? 0 : y > -.4 ? 1 : 2) + (l > 1.5 ? 3 : 0); }, own = i => N.getY(i) < .5 && K.getX(i) + K.getY(i) + K.getZ(i) > 1.9;    
    for (let i = 0; i < n; i++) { if (!used[i]) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = own(i) ? -1 - i : ((Math.floor(x / cell) + 1024) * 2097152 + (Math.floor(y / cell) + 512) * 2048 + Math.floor(z / cell) + 1024) * 6 + cls(i); let c = key.get(k); if (c === undefined) { c = sum.length; key.set(k, c); sum.push([0, 0, 0, 0, -1, 1e9, 0, 0, 0, 0, 0, 0]); } of[i] = c; const s = sum[c]; s[0] += x; s[1] += y; s[2] += z; s[3]++; s[6] += K.getX(i); s[7] += K.getY(i); s[8] += K.getZ(i); s[9] += N.getX(i); s[10] += N.getY(i); s[11] += N.getZ(i); }
    for (let i = 0; i < n; i++) { if (of[i] < 0) continue; const s = sum[of[i]], m = s[3], d = Math.hypot(p.getX(i) - s[0] / m, p.getY(i) - s[1] / m, p.getZ(i) - s[2] / m) + W * Math.hypot(K.getX(i) - s[6] / m, K.getY(i) - s[7] / m, K.getZ(i) - s[8] / m) + W * .5 * Math.hypot(N.getX(i) - s[9] / m, N.getY(i) - s[10] / m, N.getZ(i) - s[11] / m); if (d < s[5]) { s[5] = d; s[4] = i; } }
    const out = [], seen = new Set(), m = sum.length; for (let i = 0; i < count; i += 3) { const a = of[ix[i]], b = of[ix[i + 1]], c = of[ix[i + 2]]; if (a === b || b === c || a === c) continue; let u = a, v = b, w = c; while (u > v || u > w) { const t = u; u = v; v = w; w = t; } const k = u * m * m + v * m + w; if (seen.has(k)) continue; seen.add(k); out.push(sum[a][4], sum[b][4], sum[c][4]); }
    return out; }
  const attr = (a, big) => { const q = new T.BufferAttribute(big ? new Uint32Array(a) : new Uint16Array(a), 1); stats.bytes += q.array.byteLength; return q; };
  function dress(o) {
    const g = o.geometry; if (!g.index || !g.boundingSphere && (g.computeBoundingSphere(), 0)) return; const land = o.material === MAT.land; let count = g.index.count;
    const was = o.onBeforeRender, wasA = o.onAfterRender; if (g.drawRange.start) return; if (land) { was.call(o, renderer, scene, { position: V.set(1e5, 1e5, 1e5) }); if (g.drawRange.count < count) count = g.drawRange.count; g.drawRange.count = Infinity; }  
    if (count / 3 < 1200) return; const big = g.attributes.position.count > 65535, L = []; for (const [, cell] of TIERS) { const a = thin(g, cell, count); L.push(a.length < count * .8 ? attr(a, big) : null); } for (let i = 1; i < L.length; i++) L[i] ||= L[i - 1]; if (!L[L.length - 1]) return;
    const r = g.boundingSphere.radius, c = g.boundingSphere.center; let full = null; stats.n++; stats.from += count / 3; L.forEach((a, i) => stats.to[i] += (a ? a.count : count) / 3);
    o.onBeforeRender = function (rr, ss, cam) { was.apply(this, arguments); if (farshape.off || !cam || !cam.isPerspectiveCamera) return; const d = V.copy(c).applyMatrix4(o.matrixWorld).distanceTo(cam.position) - r, a = d < TIERS[0][0] ? null : d < TIERS[1][0] ? L[0] : d < TIERS[2][0] ? L[1] : d < TIERS[3][0] ? L[2] : L[3]; if (a) { full = g.index; g.index = a; } };
    o.onAfterRender = function () { if (full) { g.index = full; full = null; } wasA.apply(this, arguments); }; }
  function sea() { const m = window.seaMesh; if (!m) return; const g = m.geometry, full = g.index, R = 150, S = 220, W = 44, per = S / W, w1 = S + 1, a = [];  
    const cut = [0, 2, 5]; for (let w = 0; w < W * 2; w++) for (let i = 0; i < R; i += 2) for (let k = 0; k < 2; k++) { const j0 = (w % W) * per + cut[k], j1 = (w % W) * per + cut[k + 1], p = i * w1 + j0, q = i * w1 + j1, p2 = (i + 2) * w1 + j0, q2 = (i + 2) * w1 + j1; a.push(p, q, p2, q, q2, p2); }
    const lite = attr(a, false), k = lite.count / full.count, was = m.onBeforeRender, wasA = m.onAfterRender; let on = false, high = false;
    m.onBeforeRender = function (rr, ss, cam) { was.apply(this, arguments); high = cam.position.y > (high ? SEA_Y - 8 : SEA_Y); if (farshape.off || !high) return; on = true; g.index = lite; g.setDrawRange(Math.round(g.drawRange.start * k), Math.round(g.drawRange.count * k)); }; m.onAfterRender = function () { if (on) { g.index = full; on = false; } wasA.apply(this, arguments); }; }
   
  function prints() { let m = null; for (const o of scene.children) if (o.name === 'snowprints') m = o; if (!m) return; const g = m.geometry, A = g.attributes.age, n = 640, v = A.count / n, t = g.index.count / n, was = m.onBeforeRender; if (v !== 9 || t !== 24) return; let ver = -1, at = -1e9;
    m.onBeforeRender = function () { was.apply(this, arguments); const now = U.uTime.value; if (A.version === ver && Math.abs(now - at) < 2) return; ver = A.version; at = now; let a = n, b = 0; for (let i = 0; i < n; i++) { const q = i * v; if (A.getY(q) > 0 && now - A.getX(q) < A.getY(q) + 3) { if (i < a) a = i; b = i + 1; } } g.setDrawRange(farshape.off || b <= a ? 0 : a * t, farshape.off ? Infinity : b <= a ? 0 : (b - a) * t); }; }
  let ran = false, todo = null; const go = () => { if (todo) { if (!todo.length) return; const t0 = performance.now(); while (todo.length && performance.now() - t0 < 5) dress(todo.pop()); stats.ms += performance.now() - t0; if (!todo.length) ran = true; return; }   if (typeof WELD === 'undefined' || !WELD.first) return; const t0 = performance.now(), uses = new Map(), L = []; scene.traverse(o => { if (o.isMesh && o.geometry) uses.set(o.geometry, (uses.get(o.geometry) || 0) + 1); });
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.geometry || uses.get(o.geometry) > 1 || o.userData.keep || o.userData.noFar || o.material !== MAT.land) return; let p = o; while (p) { if (typeof hero !== 'undefined' && p === hero.root) return; p = p.parent; } L.push(o); });
    todo = L; sea(); prints(); stats.ms = performance.now() - t0; };
  tick.push(go);
  return { stats, off: false, get ran() { return ran; } };
})();
