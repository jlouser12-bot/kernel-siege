/* warm.js: every shader the game can need is made on the title screen, a few per frame, instead of in the middle of play.
   Most things in the world exist from load but are hidden or far away, and the graphics chip only builds the shader for a
   thing the first time it is really drawn: at the first glide, the first dive, the first look at a far sky. Here each kind
   of thing is drawn once as a speck with no size (a three-corner shape whose corners sit on one point, far below the world),
   through the game's own frame, so the very same shaders are built, for the picture and for the shadow pass.
   Switches for testing: window.NO_WARM = 1 turns it off, window.NO_WARM_EXTRAS = 1 leaves the three stand-ins out, window.WARM_N = specks per frame (default 3). */
const Warm = (() => {
  const off = () => !!window.NO_WARM, PER = () => window.WARM_N || 3, done = new Set(), live = [], todo = [];
  let played = false, burst = 0, rf = -1, shadowed = false, scanAt = 0, first = true, made = 0, startN = -1, frames = 0, finishedAt = 0;
  const A = ['normal', 'color', 'uv', 'uv1', 'tangent'];
  /* what decides which shader a thing gets: its material, what kind of thing it is, and what its shape carries */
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
  /* Three pieces only build themselves on the first moment of play (the gem case, the hoop rings, the yard's moving parts),
     because where they stand depends on everything else in the yard. Their shaders do not: a stand-in of each kind, with the
     same sort of material and shape, is warmed on the title screen with the rest. If one of those files changes its material,
     the stand-in here must follow, or that one shader is simply built at the start of play as before. */
  let extras = null;
  function standIns() { const out = [], f = n => new T.BufferAttribute(new Float32Array(3 * n), n), geo = names => { const g = new T.BufferGeometry(); for (const [n, k] of names) g.setAttribute(n, f(k)); return g; }, pnu = [['position', 3], ['normal', 3], ['uv', 2]];
    try { const gm = new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), m = new T.InstancedMesh(geo(pnu), gm, 1); m.setColorAt(0, new T.Color()); out.push(m, new T.InstancedMesh(geo(pnu), gm, 1)); } catch (e) { } /* with and without a colour per gem: the case is empty until the first gem is cut */ /* gems.js: the gems in the case */
    try { out.push(new T.InstancedMesh(geo(pnu), new T.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: .82, depthWrite: false }), 1)); } catch (e) { } /* hoops.js: the rings of a run */
    try { if (typeof MAT !== 'undefined' && MAT.prop) { const g = geo([['position', 3], ['normal', 3], ['color', 3], ['glow', 1], ['skinIndex', 4], ['skinWeight', 4]]), m = new T.SkinnedMesh(g, MAT.prop); m.bind(new T.Skeleton([new T.Bone()]), new T.Matrix4()); out.push(m); } } catch (e) { } /* yardlife.js: the yard's moving parts, one boned shape */
    return out; }
  function scan() { if (!extras) extras = window.NO_WARM_EXTRAS ? [] : standIns(); for (const o of extras) { const k = sig(o, o.material); if (!done.has(k)) { done.add(k); todo.push([o, o.material]); } }
    scene.traverse(o => { if (o.userData.warm || !(o.isMesh || o.isLine || o.isPoints) || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) { if (!m || !m.isMaterial) continue; if (o.castShadow && !o.customDepthMaterial && m.visible !== false) { const sk = kind(o) + '/' + (m.shadowSide != null ? 's' + m.shadowSide : m.side); if (!shDone.has(sk)) { shDone.add(sk); shTodo.push([o, m, kind(o)]); } if (!shSample[kind(o)]) shSample[kind(o)] = [o, m]; } let k; try { k = sig(o, m); } catch (e) { continue; } if (done.has(k)) continue; done.add(k); todo.push([o, m]); } }); }
  /* The shadow pass is a special case. three.js draws all ordinary shadows with one shared material and only looks for the right
     shader when the KIND of thing changes (plain, many-copies, shape-blending, boned), taking the side (front, back, both) of
     whatever is drawn at that moment. So each kind-and-side pair that exists in the world is drawn once straight after a speck
     of another kind, which makes three.js build exactly that pair. */
  const shDone = new Set(), shTodo = [], shSample = {};
  const kind = o => (o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') + (o.morphTexture ? 'm' : '') : o.isSkinnedMesh ? 'S' : 'P') + (o.geometry.morphAttributes && o.geometry.morphAttributes.position ? 'M' + o.geometry.morphAttributes.position.length : '') + (o.isPoints ? 'pt' : o.isLine ? 'ln' : '');
  function shadowPair() { const [o, m, k] = shTodo.shift(); let other = null; for (const q in shSample) if (q !== k && (!other || q === 'P')) other = q; if (!other) return; const a = speck(...shSample[other]), b = speck(o, m); a.castShadow = b.castShadow = true; scene.add(a); scene.add(b); live.push(a, b); }
  function clear() { for (const s of live) { scene.remove(s); s.geometry.dispose(); if (s.isSkinnedMesh) s.skeleton = null; } live.length = 0; }
  function step() {
    if (off() || typeof renderer === 'undefined' || typeof scene === 'undefined') return; if (live.length && renderer.info.render.frame === rf) { if (shadowed) renderer.shadowMap.needsUpdate = true; return; } /* the specks have not been drawn yet (a menu is open, or the game is paused): they wait */ clear();
    try { if (renderer.getContext().isContextLost()) return; } catch (e) { return; }
    const now = performance.now(), busy = !first && (typeof state !== 'undefined' && state.panel); frames++;
    /* a few pieces (hoops, gems, yard life) only build themselves on the first moment of play: for the two seconds after the title screen they are looked for often and warmed at the title's pace, while the screen is still fading in */
    if (typeof state !== 'undefined' && state.play && !played) { played = true; burst = now + 2000; scanAt = 0; }
    if (startN < 0) startN = renderer.info.programs.length;
    if (!todo.length && shTodo.length && !busy) { try { shadowPair(); } catch (e) { console.warn('warm shadow skipped', e.message); } if (live.length) { rf = renderer.info.render.frame; shadowed = true; renderer.shadowMap.needsUpdate = true; return; } }
    if (!todo.length) { if (first && scanAt) { first = false; finishedAt = frames; made = renderer.info.programs.length - startN; } if (busy || now - scanAt < (first ? 0 : now < burst ? 250 : 3000)) return; scanAt = now; scan(); if (!todo.length) return; }
    if (busy) return; /* things made later (something he has just built) wait until no menu is open, and come one per frame */
    for (let n = first || now < burst ? PER() : 1; n > 0 && todo.length; n--) { const [o, m] = todo.shift(); try { const s = speck(o, m); scene.add(s); live.push(s); } catch (e) { console.warn('warm skipped', o.type, e.message); } }
    rf = renderer.info.render.frame; shadowed = live.some(s => s.castShadow); if (shadowed) renderer.shadowMap.needsUpdate = true; /* the shadow pass is normally redrawn every other frame; it must run on the frame the specks are in */
  }
  /* after the picture has been lost and brought back, or the picture level has changed, the shaders are gone or different: make them again */
  function again() { done.clear(); todo.length = 0; shDone.clear(); shTodo.length = 0; first = true; scanAt = 0; startN = -1; }
  if (typeof tick !== 'undefined') tick.push(step);
  if (typeof canvas !== 'undefined') canvas.addEventListener('webglcontextrestored', again);
  if (typeof setLevel === 'function') { const sl = setLevel; setLevel = function () { const r = sl.apply(this, arguments); again(); return r; }; }
  return { step, again, get left() { return todo.length + shTodo.length; }, get shadowKinds() { return [...shDone]; }, get ready() { return !first; }, get made() { return made; }, get frames() { return finishedAt; }, get kinds() { return done.size; } };
})();
