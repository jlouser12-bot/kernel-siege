 





const Unseen = (() => {
  const list = [], has = new WeakSet(), m = new T.Matrix4(), inv = new T.Matrix4(), p = V3(), lo = V3(), hi = V3(), st = { n: 0, skip: 0, list }; let wait = 0, k = 0;
  const MOST = 128, PAD = 3;  
  function find() { scene.traverse(o => { if (!o.isMesh || has.has(o) || o.frustumCulled !== false || o.isBatchedMesh || o.userData.keep || o.userData.warm || !(o.isSkinnedMesh || o.isInstancedMesh && o.instanceMatrix.count <= MOST && !o.name) || o.isInstancedMesh && o.instanceMatrix.usage === T.DynamicDrawUsage) return;
    const g = o.geometry; if (!g.attributes.position) return; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, e = { o, r: s.center.length() + s.radius, v: -1, c: -1, w: V3(), R: 1e9, one: 0 }; if (!(e.r < 1e4)) return; has.add(o); list.push(e); o.boundingSphere = new T.Sphere(V3(), 1e9); o.frustumCulled = true; o.userData.keep = o.userData.unseen = 1; });
    for (let i = list.length - 1; i >= 0; i--) { let q = list[i].o; while (q.parent) q = q.parent; if (q !== scene) { const o = list[i].o; has.delete(o); o.frustumCulled = false; delete o.userData.keep; o.boundingSphere.radius = 1e9; list.splice(i, 1); } } st.n = list.length; }
   
  function ball(e) { const o = e.o; lo.set(1e9, 1e9, 1e9); hi.set(-1e9, -1e9, -1e9); let big = 0;
    if (o.isSkinnedMesh) { const B = o.skeleton && o.skeleton.bones; if (!B || !B.length) { e.R = 1e9; return; } for (const b of B) { const a = b.matrixWorld.elements; p.set(a[12], a[13], a[14]); lo.min(p); hi.max(p); } const a = B[0].matrixWorld.elements; big = Math.max(.2, Math.hypot(a[0], a[1], a[2])); e.R = lo.distanceTo(hi) / 2 + 1.6 * big; e.one = e.R; }
    else { if (!o.count) return; const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const j = i * 16, s = Math.max(a[j] * a[j] + a[j + 1] * a[j + 1] + a[j + 2] * a[j + 2], a[j + 4] * a[j + 4] + a[j + 5] * a[j + 5] + a[j + 6] * a[j + 6], a[j + 8] * a[j + 8] + a[j + 9] * a[j + 9] + a[j + 10] * a[j + 10]); if (s < 1e-8) continue; if (s > big) big = s; p.set(a[j + 12], a[j + 13], a[j + 14]); lo.min(p); hi.max(p); } if (!big) { e.R = -1; return; } e.one = e.r * Math.sqrt(big); e.R = lo.distanceTo(hi) / 2 + e.one; }
    e.w.addVectors(lo, hi).multiplyScalar(.5); if (!(e.R < 1e6)) { e.R = 1e9; e.w.set(0, 0, 0); } }
  function step(dt) { if (window.NO_UNSEEN) return; if ((wait -= dt) <= 0) { wait = 2; find(); } k++; const cp = camera.position, px = (innerHeight || 720) / Math.tan(camera.fov * Math.PI / 360) / 2;
    for (let i = 0; i < list.length; i++) { const e = list[i], o = e.o, s = o.boundingSphere; if (o.isSkinnedMesh || (i + k) % 4 === 0 || o.count !== e.c) { const v = o.isInstancedMesh ? o.instanceMatrix.version : -2; if (v !== e.v || v === -2 || o.count !== e.c) { ball(e); e.v = v; e.c = o.count; } }
      if (e.R > 1e8) { s.center.set(0, 0, 0); s.radius = 1e9; continue; }
      const own = o.isInstancedMesh ? s.center.copy(e.w).applyMatrix4(o.matrixWorld) : e.w, d = own.distanceTo(cp) - e.R;  
      if (e.R < 0 || d > 40 && e.one / d * px < .8) { s.center.set(0, -1e7, 0); s.radius = .01; continue; }
      if (o.isSkinnedMesh) s.center.copy(e.w).applyMatrix4(inv.copy(o.matrixWorld).invert()); else s.center.copy(e.w); s.radius = (e.R + PAD) / (o.isSkinnedMesh ? Math.max(.05, o.matrixWorld.getMaxScaleOnAxis()) : 1); } }
  return { step, st };
})();
{ const r0 = renderFrame; renderFrame = function () { try { const t = performance.now(); Unseen.step(Math.min(.1, (t - (Unseen.last || t)) / 1000) || .016); Unseen.last = t; } catch (e) { if (!Unseen.err) { Unseen.err = 1; console.warn('unseen', e.message); } } return r0.apply(this, arguments); }; }
