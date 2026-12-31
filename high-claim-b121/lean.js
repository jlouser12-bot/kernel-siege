 








if (window.HELD && HELD.lean === 0) window.NO_LEAN = 1;
const LEAN = { floor: 24e6, near: 160, idle: 60, per: 1, wide: .4, scan: 40, freed: 0, back: 0, banned: 0, packed: 0, saved: 0, clamp: 0, ms: 0, bytes: 0, held: () => LEAN.bytes };
{
  const FL = 5126, UB10 = 0x8368, HALF = 0x140B, AB = 0x8892, STATIC = 0x88E4, T = THREE, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, role = new WeakMap(), kind = new WeakMap(), size = new WeakMap(), gone = new WeakMap(), recs = new WeakMap(), isAway = new WeakSet(), was2 = new WeakSet(); let epoch = {}, bound = null, elem = null, vao = 0;
   
  const sa = T.BufferGeometry.prototype.setAttribute; T.BufferGeometry.prototype.setAttribute = function (k, a) { const r = a && a.array instanceof Uint16Array && k === 'color' && a.itemSize === 3 && a.normalized ? 'u' : a && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute ? (k === 'normal' && a.itemSize === 3 ? 'n' : k === 'color' && a.itemSize === 3 ? 'c' : k === 'glow' && a.itemSize === 1 ? 'g' : k === 'skinWeight' && a.itemSize === 4 ? 'w' : 'x') : null; if (r) { const h = role.get(a.array); role.set(a.array, h && h.r !== r ? { r: 'x' } : { r, a }); } return sa.call(this, k, a); };
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), half = v => { f32[0] = v; const x = u32[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x & 0x7fffff; if (e >= 31) return s | 0x7bff; if (e <= 0) { if (e < -10) return s; const q = m | 0x800000, sh = 14 - e; return s | (q >> sh) + (q >> sh - 1 & 1); } return (s | e << 10 | m >> 13) + (m >> 12 & 1); };
  const put = {  
    n(a) { const N = a.length / 3, o = new Int8Array(N * 4); for (let i = 0, p = 0, q = 0; i < N; i++, p += 3, q += 4) { o[q] = Math.round(a[p] * 127); o[q + 1] = Math.round(a[p + 1] * 127); o[q + 2] = Math.round(a[p + 2] * 127); } return o; },
    c(a) { const N = a.length / 3, o = new Uint32Array(N), z = v => v <= 0 ? 0 : v >= 1 ? 1023 : v * 1023 + .5 | 0; for (let i = 0, p = 0; i < N; i++, p += 3) o[i] = (z(a[p]) | z(a[p + 1]) << 10 | z(a[p + 2]) << 20 | 3 << 30) >>> 0; return o; },
    C(a) { const N = a.length / 3, o = new Uint16Array(N * 4); for (let i = 0, p = 0, q = 0; i < N; i++, p += 3, q += 4) { o[q] = half(a[p]); o[q + 1] = half(a[p + 1]); o[q + 2] = half(a[p + 2]); } return o; },
    u(a) { const N = a.length / 3, o = new Uint32Array(N); for (let i = 0, p = 0; i < N; i++, p += 3) o[i] = (a[p] * 1023 / 65535 + .5 | (a[p + 1] * 1023 / 65535 + .5) << 10 | (a[p + 2] * 1023 / 65535 + .5) << 20 | 3 << 30) >>> 0; return o; },  
    g(a) { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = half(a[i]); return o; },
    w(a) { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(clamp(a[i]) * 65535); return o; } };
  const as = { n: [4, 5120, true], c: [4, UB10, true], u: [4, UB10, true], C: [4, HALF, false], g: [1, HALF, false], w: [4, 5123, true] };
  const lim = (a, lo, hi) => { for (let i = 0; i < a.length; i++) if (!(a[i] >= lo && a[i] <= hi)) return false; return true; };
  const pick = (d, u) => { if (u !== STATIC || !(d instanceof Float32Array || d instanceof Uint16Array) || d.length < 96 || window.NO_PACK || window.NO_LEAN) return null; const h = role.get(d); if (!h || h.r === 'x' || !h.a || h.a.array !== d || h.a.version > 0) return null; const r = h.r; if (r === 'u') return r; if (d instanceof Uint16Array) return null; if (r === 'n') return lim(d, -1.001, 1.001) ? 'n' : null; if (r === 'c') return lim(d, -.001, 1.001) ? 'c' : lim(d, -60, 60) ? 'C' : null; return r === 'g' ? lim(d, -999, 999) ? 'g' : null : lim(d, -.001, 1.001) ? 'w' : null; };
  try {
    const Q = WebGL2RenderingContext.prototype, w = (n, f) => { const o = Q[n]; Q[n] = function () { return f(o, this, arguments); }; };
    const note = (b, n) => { if (!b) return; const h = size.get(b); LEAN.bytes += n - (h && h.e === epoch ? h.n : 0); size.set(b, { n, e: epoch }); };
    addEventListener('webglcontextlost', () => { epoch = {}; LEAN.bytes = 0; }, true);  
    w('bindBuffer', (o, g, a) => { if (a[0] === AB) bound = a[1]; else if (a[0] === 0x8893) elem = a[1]; return o.apply(g, a); });
    w('bufferData', (o, g, a) => { const b = a[0] === AB ? bound : a[0] === 0x8893 ? elem : null, d = a[1], n = typeof d === 'number' ? d : d ? d.byteLength : 0; if (a[0] === AB && b) { const k = d && a.length < 4 ? pick(d, a[2]) : null; const G = d && gone.get(d); if (G) { gone.delete(d); LEAN.back++; const r = recs.get(G); if (r && !ADMIT.ok.has(G)) { r.no = 1; LEAN.banned++; } }  
        if (k) { const t0 = performance.now(), v = put[k](d); LEAN.ms += performance.now() - t0; if (window.PACK_SRC) PACK_SRC.set(v, d); kind.set(b, k); LEAN.packed++; LEAN.saved += n - v.byteLength; note(b, v.byteLength); return o.call(g, a[0], v, a[2]); } kind.delete(b); } note(b, n); return o.apply(g, a); });
    w('bufferSubData', (o, g, a) => { const k = a[0] === AB && bound && kind.get(bound), d = a[2]; if (!k || !(d instanceof (k === 'u' ? Uint16Array : Float32Array))) return o.apply(g, a);   const [m, ] = as[k], z = k === 'n' || k === 'c' || k === 'C' || k === 'u' ? 3 : k === 'w' ? 4 : 1; let s = a[3] || 0, e = a[4] ? s + a[4] : d.length, base = a[1] / d.BYTES_PER_ELEMENT; const lead = base % z; base -= lead; s -= lead; e = Math.min(d.length, s + Math.ceil((e - s) / z) * z); if (k === 'c' && !lim(d.subarray(s, e), -.001, 1.001)) LEAN.clamp++; const v = put[k](d.subarray(s, e)); return o.call(g, a[0], base / z * (v.byteLength / ((e - s) / z)), v); });
    w('vertexAttribPointer', (o, g, a) => { const k = bound && (a[2] === FL || a[2] === 5123) && kind.get(bound); if (!k) return o.apply(g, a); const f = as[k]; return o.call(g, a[0], f[0], f[1], f[2], 0, 0); });
    w('deleteBuffer', (o, g, a) => { const h = a[0] && size.get(a[0]); if (h) { if (h.e === epoch) LEAN.bytes -= h.n; size.delete(a[0]); } return o.apply(g, a); });
  } catch (e) { console.warn('lean', e.message); }

   
  const fr = new T.Frustum(), M4 = new T.Matrix4(), sp = new T.Sphere(); const away = [], drop = j => { isAway.delete(away[j]); away[j] = away[away.length - 1]; away.pop(); }; let i = 0, lap = 0, round = 0, pool = [], cand = []; LEAN.t = 0;
  const farLayer = o => { for (; o; o = o.parent) { if (o._sh !== undefined) return o._sh === 1; if (o._l6 !== undefined) return o._l6 === 1; } return true; };  
  const rec = g => recs.get(g) || (recs.set(g, { seen: LEAN.t, r: -1, d: 1e9, at: -1e9, k: 0, no: 0 }), recs.get(g));
  const touch = (g, used, d, o) => { const q = rec(g); if (q.r !== round) { q.r = round; q.d = 1e9; q.used = 0; q.o = []; pool.push(g); } if (o) q.o.push(o); if (d < q.d) q.d = d; if (used) { q.used = 1; q.seen = LEAN.t; } };
  LEAN.step = dt => { LEAN.t += dt; if (window.NO_LEAN || window.NO_LETGO || typeof CULL === 'undefined') return; const l = CULL.list, n = l.length; if (!n) return; const cp = camera.position; fr.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
     
    { let left = 4e6; lap ^= 1; for (let j = away.length - 1 - lap; j >= 0; j -= 2) { const o = away[j], g = o.geometry; if (!o.parent || !g || ADMIT.ok.has(g)) { if (o.parent && g && o.layers.mask === 32 && isAway.has(o)) o.layers.mask = 1; drop(j); continue; } if (left < 0) break; const bs = o.boundingSphere || g.boundingSphere; if (!bs) { drop(j); continue; }
      sp.copy(bs).applyMatrix4(o.matrixWorld); const d = sp.center.distanceTo(cp), px = sp.radius * innerHeight / Math.max(d - sp.radius, .5); if (px < 7) continue; sp.radius += d * LEAN.wide; if (!fr.intersectsSphere(sp)) continue; left -= geoBytes(g); ADMIT.ok.add(g); o.layers.mask = 1; drop(j); } }
    if (i === 0) { round++; pool.length = 0; } 
    for (const end = Math.min(n, i + Math.max(LEAN.scan, n / 60 | 0)); i < end; i++) { const o = l[i], g = o.geometry; if (!g) continue; const bs = o.boundingSphere || g.boundingSphere, m = o.layers.mask; if (!bs) { touch(g, 1, 0); continue; } sp.copy(bs).applyMatrix4(o.matrixWorld); const d = sp.center.distanceTo(cp) - sp.radius; if (was2.has(o) && ADMIT.ok.has(g)) { was2.delete(o); if (m === 1 && farLayer(o)) o.layers.mask = 2; }
      touch(g, m !== 32 && (m !== 1 && m !== 2 || d < LEAN.near || fr.intersectsSphere(sp)), d, o); if (o.userData.nearGeo) touch(o.userData.nearGeo, d < LEAN.near, d); if (g.userData.far) touch(g.userData.far, d < LEAN.near, d); }
    if (i >= n) { i = 0; cand = LEAN.bytes < LEAN.floor ? [] : pool.filter(g => { const q = recs.get(g); return !q.used && !q.no && q.d > LEAN.near && LEAN.t - q.seen > LEAN.idle && LEAN.t - q.at > LEAN.idle && ADMIT.ok.has(g) && (g.attributes.position && g.attributes.position.count > 60); }).sort((a, b) => recs.get(b).seen - recs.get(a).seen || geoBytes(a) - geoBytes(b)); }
    if (typeof state !== 'undefined' && state.panel) return;
    for (let z = 0; z < LEAN.per && cand.length && LEAN.bytes > LEAN.floor; z++) { const g = cand.pop(), q = recs.get(g); if (LEAN.t - q.seen < LEAN.idle || q.d < LEAN.near) continue; q.at = LEAN.t; q.k++; gone.set(g.attributes.position.array, g); ADMIT.ok.delete(g); for (const o of q.o) if (o.geometry === g && o.layers.mask !== 64) { if (o.layers.mask === 2) was2.add(o); o.layers.mask = 32; if (!isAway.has(o)) { isAway.add(o); away.push(o); } }   g.dispose(); LEAN.freed++; } };
  addEventListener('DOMContentLoaded', () => { if (typeof cullStep !== 'function') return; const o = cullStep; let last = 0; cullStep = function () { o(); const t = performance.now(); try { LEAN.step(window.LEAN_DT || Math.min(.1, (t - last) / 1000)); } catch (e) { if (!LEAN.err) { LEAN.err = 1; console.warn('lean', e.message); } } last = t; }; });
}
