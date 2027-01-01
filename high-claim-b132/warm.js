 





const Warm = (() => {
  const off = () => !!window.NO_WARM, PER = () => window.WARM_N || 3, done = new Set(), live = [], todo = [];
  let played = false, burst = 0, rf = -1, shadowed = false, scanAt = 0, first = true, made = 0, startN = -1, frames = 0, finishedAt = 0;
  const A = ['normal', 'color', 'uv', 'uv1', 'tangent'];
   
  function sig(o, m) { const g = o.geometry, ga = g.attributes, mo = g.morphAttributes || {}; let s = m.uuid + '|' + o.type + (o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') + (o.morphTexture ? 'm' : '') : '') + (o.isSkinnedMesh ? 'S' : '') + (o.castShadow ? 'k' : '') + (o.receiveShadow ? 'r' : '') + (o.customDepthMaterial ? 'd' + o.customDepthMaterial.uuid : '') + '|';
    for (const n of A) if (ga[n]) s += n + ga[n].itemSize; for (const n in mo) s += n + mo[n].length; return s; }
  function speckGeo(g) { const q = new T.BufferGeometry(), z = n => new T.BufferAttribute(new Float32Array(3 * n), n);
    for (const n in g.attributes) { const a = g.attributes[n]; if (a && a.itemSize) q.setAttribute(n, n === 'skinIndex' ? new T.BufferAttribute(new Uint16Array(12), 4) : z(a.itemSize)); }
    for (const n in g.morphAttributes || {}) q.morphAttributes[n] = g.morphAttributes[n].map(a => z(a.itemSize)); q.morphTargetsRelative = g.morphTargetsRelative;
    q.boundingSphere = new T.Sphere(new T.Vector3(), 0); q.boundingBox = new T.Box3(new T.Vector3(), new T.Vector3()); return q; }
  function speck(o, m) { const g = speckGeo(o.geometry); let s;
    if (o.isInstancedMesh) { s = new T.InstancedMesh(g, m, 1); if (o.instanceColor) s.setColorAt(0, new T.Color()); }
    else if (o.isSkinnedMesh) { s = new T.SkinnedMesh(g, m); s.bind(o.skeleton, o.bindMatrix); }
    else if (o.isLineSegments) s = new T.LineSegments(g, m); else if (o.isLineLoop) s = new T.LineLoop(g, m); else if (o.isLine) s = new T.Line(g, m); else if (o.isPoints) s = new T.Points(g, m); else s = new T.Mesh(g, m);
    if (o.morphTargetInfluences && s.morphTargetInfluences) for (let i = 0; i < s.morphTargetInfluences.length; i++) s.morphTargetInfluences[i] = 0;
    s.castShadow = o.castShadow; s.receiveShadow = o.receiveShadow; if (o.customDepthMaterial) s.customDepthMaterial = o.customDepthMaterial; if (o.customDistanceMaterial) s.customDistanceMaterial = o.customDistanceMaterial;
    s.frustumCulled = false; s.userData.keep = 1; s.userData.warm = 1; s.renderOrder = o.renderOrder; s.layers.mask = 1; s.position.set(0, -9000, 0); s.matrixAutoUpdate = false; s.updateMatrix(); return s; }
   



  let extras = null;
  function standIns() { const out = [], f = n => new T.BufferAttribute(new Float32Array(3 * n), n), geo = names => { const g = new T.BufferGeometry(); for (const [n, k] of names) g.setAttribute(n, f(k)); return g; }, pnu = [['position', 3], ['normal', 3], ['uv', 2]];
    try { const gm = new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), m = new T.InstancedMesh(geo(pnu), gm, 1); m.setColorAt(0, new T.Color()); out.push(m, new T.InstancedMesh(geo(pnu), gm, 1)); } catch (e) { }    
    try { out.push(new T.InstancedMesh(geo(pnu), new T.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: .82, depthWrite: false }), 1)); } catch (e) { }  
    try { if (typeof MAT !== 'undefined' && MAT.prop) { const g = geo([['position', 3], ['normal', 3], ['color', 3], ['glow', 1], ['skinIndex', 4], ['skinWeight', 4]]), m = new T.SkinnedMesh(g, MAT.prop); m.bind(new T.Skeleton([new T.Bone()]), new T.Matrix4()); out.push(m); } } catch (e) { }  
    return out; }
  function scan() { if (!extras) extras = window.NO_WARM_EXTRAS ? [] : standIns(); for (const o of extras) { const k = sig(o, o.material); if (!done.has(k)) { done.add(k); todo.push([o, o.material]); } }
    scene.traverse(o => { if (o.userData.warm || !(o.isMesh || o.isLine || o.isPoints) || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) { if (!m || !m.isMaterial) continue; if (o.castShadow && !o.customDepthMaterial && m.visible !== false) { const sk = kind(o) + '/' + (m.shadowSide != null ? 's' + m.shadowSide : m.side); if (!shDone.has(sk)) { shDone.add(sk); shTodo.push([o, m, kind(o)]); } if (!shSample[kind(o)]) shSample[kind(o)] = [o, m]; } let k; try { k = sig(o, m); } catch (e) { continue; } if (done.has(k)) continue; done.add(k); todo.push([o, m]); } }); }
   



  const shDone = new Set(), shTodo = [], shSample = {};
  const kind = o => (o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') + (o.morphTexture ? 'm' : '') : o.isSkinnedMesh ? 'S' : 'P') + (o.geometry.morphAttributes && o.geometry.morphAttributes.position ? 'M' + o.geometry.morphAttributes.position.length : '') + (o.isPoints ? 'pt' : o.isLine ? 'ln' : '');
  function shadowPair() { const [o, m, k] = shTodo.shift(); let other = null; for (const q in shSample) if (q !== k && (!other || q === 'P')) other = q; if (!other) return; const a = speck(...shSample[other]), b = speck(o, m); a.castShadow = b.castShadow = true; scene.add(a); scene.add(b); live.push(a, b); }
  function clear() { for (const s of live) { scene.remove(s); s.geometry.dispose(); if (s.isSkinnedMesh) s.skeleton = null; } live.length = 0; }
  function step() {
    if (off() || typeof renderer === 'undefined' || typeof scene === 'undefined') return; if (live.length && renderer.info.render.frame === rf) { if (shadowed) renderer.shadowMap.needsUpdate = true; return; }   clear();
    try { if (renderer.getContext().isContextLost()) return; } catch (e) { return; }
    const now = performance.now(), busy = !first && (typeof state !== 'undefined' && state.panel); frames++;
     
    if (typeof state !== 'undefined' && state.play && !played) { played = true; burst = now + 2000; scanAt = 0; }
    if (startN < 0) startN = renderer.info.programs.length;
    if (!todo.length && shTodo.length && !busy) { try { shadowPair(); } catch (e) { console.warn('warm shadow skipped', e.message); } if (live.length) { rf = renderer.info.render.frame; shadowed = true; renderer.shadowMap.needsUpdate = true; return; } }
    if (!todo.length) { if (first && scanAt) { first = false; finishedAt = frames; made = renderer.info.programs.length - startN; } if (busy || now - scanAt < (first ? 0 : now < burst ? 250 : 3000)) return; scanAt = now; scan(); if (!todo.length) return; }
    if (busy) return;  
    for (let n = first || now < burst ? PER() : 1; n > 0 && todo.length; n--) { const [o, m] = todo.shift(); try { const s = speck(o, m); scene.add(s); live.push(s); } catch (e) { console.warn('warm skipped', o.type, e.message); } }
    rf = renderer.info.render.frame; shadowed = live.some(s => s.castShadow); if (shadowed) renderer.shadowMap.needsUpdate = true;  
  }
   
  function again() { done.clear(); todo.length = 0; shDone.clear(); shTodo.length = 0; first = true; scanAt = 0; startN = -1; }
  if (typeof tick !== 'undefined') tick.push(step);
  if (typeof canvas !== 'undefined') canvas.addEventListener('webglcontextrestored', again);
  if (typeof setLevel === 'function') { const sl = setLevel; setLevel = function () { const r = sl.apply(this, arguments); again(); return r; }; }
  return { step, again, get left() { return todo.length + shTodo.length; }, get shadowKinds() { return [...shDone]; }, get ready() { return !first; }, get made() { return made; }, get frames() { return finishedAt; }, get kinds() { return done.size; } };
})();
