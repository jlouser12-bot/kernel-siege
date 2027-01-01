 









const SeeThru = (() => {
  if (!(window.HELD && HELD.seethru)) return null;
  const US = { uSee: { value: new T.Vector4(0, 0, 6, 0) }, uSeeS: { value: new T.Vector4(.8, 1.3, 0, 0) }, uSeeAim: { value: new T.Vector4(0, -9999, 0, 0) }, uSeeR: { value: new T.Vector4(0, 0, 6, 1) }, uSeeC: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 9999, 0, 1)) }, uSeeCw: { value: new T.Vector4(0, 0, 0, 0) } };  
  const CUT = `
    { float sz = vViewPosition.z; vec2 pp = -vViewPosition.xy / max(sz, .05) - uSee.xy, ax = uSeeR.xy - uSee.xy; float al = clamp(dot(pp, ax) / (dot(ax, ax) + 1e-6), 0., 1.), zz = mix(uSee.z, uSeeR.z, al), front = zz - sz; vec3 wq = cameraPosition + vFogRel; front = max(front, front - (uSeeS.z + 1.05 - wq.y) * -viewMatrix[1][2]); /* how far in front of him along the ground, so a post beside his boots counts as well as one beside his face */
      vec2 off = (pp - ax * al) * zz / mix(uSeeS.xy, vec2(uSeeR.w), al); off *= mix(vec2(1.), vec2(.25, .1), TALL * smoothstep(.32, .5, front / uSee.z) * smoothstep(.7, 1.5, wq.y - uSeeS.z)); /* a post, trunk or mirror in the nearer half of the way to him stands wide in the picture even when it does not cover him: there the opening is four times as wide, and as tall as the picture. Not for what is lower than his chest */
      float sk = 1. - smoothstep(.76, 1., length(off));
      sk = max(sk, 1. - smoothstep(1.35, 1.7, length(vViewPosition)));
      if (ROOF) sk = max(sk, (1. - smoothstep(3.4, 4.4, length(vViewPosition))) * smoothstep(1.7, 2.1, wq.y - uSeeS.z));
      sk *= uSee.w * smoothstep(NEAR0, NEAR1, front) * smoothstep(.25, .6, wq.y - uSeeS.z);
      if (SOLID && uSeeS.w > 0.) sk *= 1. - uSeeS.w * (1. - smoothstep(1., 1.06, distance(wq, uSeeAim.xyz) / uSeeAim.w));
      float soft = mix(.2, .5, smoothstep(2., 6., sz)); sk = clamp(.5 + (sk - .5) / soft, 0., 1.); /* a narrow edge, so no sheet of dots lies over the picture */
      if (CROWN) for (int i = 0; i < 4; i++) sk = max(sk, uSeeCw[i] * mix(1.08, 1., smoothstep(8., 11., length(vViewPosition))) * clamp(.5 + ((1. - smoothstep(${window.HELD.wholefade === 0 ? '.96, 1.08' : '1.08, 1.2'}, distance(wq.xz, uSeeC[i].xz) / uSeeC[i].w)) * smoothstep(-1.7, -.1, wq.y - uSeeC[i].y) - .5) / soft, 0., 1.));
      if (sk > 0.) { ivec2 pq = ivec2(gl_FragCoord.xy) & 3, pr = pq >> 1; pq &= 1; /* 4 x 4 ordered pattern */
        int bi = 4 * (pq.x ^ pq.y) * 2 + 4 * pq.y + 2 * (pr.x ^ pr.y) + pr.y; if (sk * KEEP > (float(bi) + .5) / 16.) discard; } }`;
  const KEEP = window.SEE_KEEP || '1.0';
  const twins0 = new Map();
  const ORE = new WeakSet(), oreTwins = new Map();  
  function twin(m, rock) { const twins = rock ? oreTwins : twins0; let v = twins.get(m); if (v) return v; v = m.clone(); v.color = m.color; if (m.emissive) v.emissive = m.emissive; v.userData = { seeTwin: 1 }; v.seeOf = m;   const leafy = m === MAT.leaf || m === MAT.plant || m === (window.DRESS && DRESS.MATP);  
    v.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); Object.assign(s.uniforms, US);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSee, uSeeS, uSeeAim, uSeeR, uSeeC[4], uSeeCw;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + CUT.replace('KEEP', KEEP).replace('ROOF', window.HELD.lookbook2b && !leafy && !rock ? 'true' : 'false').replace('CROWN', m === MAT.leaf ? 'true' : 'false').replace('SOLID', leafy ? 'false' : 'true').replace('TALL', leafy || rock ? '0.' : '1.').replace('NEAR0', leafy ? '.02' : '.2').replace('NEAR1', leafy ? '.22' : '.42')); };
    v.customProgramCacheKey = () => (rock ? 'seeore|' : 'see|') + m.customProgramCacheKey(); twins.set(m, v); return v; }

   
  let skip = null;
  const mats = new Set([MAT.leaf, MAT.plant, MAT.prop, MAT.crystal, MAT.land]);  
  function skips() { const s = new Set(); if (window.DRESS && DRESS.MATP) mats.add(DRESS.MATP); if (hero.WM) mats.add(hero.WM);   for (const r of [hero.root, typeof griffin !== 'undefined' && griffin && griffin.rig && griffin.rig.root]) if (r && r.traverse) r.traverse(o => s.add(o)); return s; }
  function can(o) { const m = o.material; if (!o.isMesh || o.isSkinnedMesh || !mats.has(m) || m.transparent || o.userData.warm || o.userData.noSee || !o.geometry || !o.geometry.attributes.position || skip.has(o)) return false;
    if (m === MAT.land && !o.isInstancedMesh && !o.userData.dress) return false;   if (o.isInstancedMesh && o.count > 400) return false; return true; }
  const kindOf = o => { const a = o.geometry.attributes; return (ORE.has(o) ? 'ore' : '') + o.material.uuid + (o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') : '') + (o.receiveShadow ? 'r' : '') + (a.color ? 'c' : '') + (a.glow ? 'g' : '') + (a.uv ? 'u' : '') + (a.normal ? 'n' : '') + 'm' + ((o.geometry.morphAttributes.position || []).length); };  

   
  const den = new T.Group(); den.visible = false; den.name = 'seethru-kinds'; scene.add(den); const kinds = new Map();
  function standIn(o, k, now) { const a = o.geometry.attributes, g = new T.BufferGeometry(); for (const n in a) g.setAttribute(n, new T.BufferAttribute(new Float32Array(3 * a[n].itemSize), a[n].itemSize)); g.boundingSphere = new T.Sphere(V3(), 0); g.userData.noWeld = 1; for (const n in o.geometry.morphAttributes) g.morphAttributes[n] = o.geometry.morphAttributes[n].map(q => new T.BufferAttribute(new Float32Array(3 * q.itemSize), q.itemSize)); g.morphTargetsRelative = o.geometry.morphTargetsRelative;
    const v = twin(o.material, ORE.has(o)), s = o.isInstancedMesh ? new T.InstancedMesh(g, v, 1) : new T.Mesh(g, v); if (o.isInstancedMesh && o.instanceColor) s.setColorAt(0, new T.Color()); s.receiveShadow = o.receiveShadow; s.userData.keep = 1; s.matrixAutoUpdate = false; den.add(s); kinds.set(k, now); }

  const list = [], near = [], on = []; let rk = 0, wide = 1.4, scanIn = 0, nearIn = 0, w = 0, aimK = 0, aimN = null, openK = 0, openN = null, clock = 0;
  const sp = new T.Sphere(), a = V3(), b = V3(), q = V3(), ab = V3(), im = new T.Matrix4(), prevAt = V3();
   
  function early() { const at = n => new T.BufferAttribute(new Float32Array(3 * n), n), g = new T.BufferGeometry(); g.setAttribute('position', at(3)); g.setAttribute('normal', at(3)); g.setAttribute('color', at(3)); g.setAttribute('glow', at(1)); const bare = g.clone(); bare.deleteAttribute('glow');
    for (const m of [MAT.land, window.DRESS && DRESS.MATP]) if (m) for (const h of [g, bare]) { const o = new T.Mesh(h, m); o.receiveShadow = true; const k = kindOf(o); if (!kinds.has(k)) standIn(o, k, clock); }
    const more = []; scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && mats.has(o.material) && !o.material.transparent && o.geometry.morphAttributes.position) more.push(o); }); for (const o of more) { const k = kindOf(o); if (!kinds.has(k)) standIn(o, k, clock); } }
  function scan() { skip = skips(); if (window.HELD.lookbook2b && typeof nodes !== 'undefined') for (const n of nodes) if (n.mesh) n.mesh.traverse(o => { if (o.isMesh) ORE.add(o); }); if (!kinds.size) early(); list.length = 0; scene.traverse(o => { if (o.isMesh && o.parent !== den && can(o)) { const k = kindOf(o); if (!kinds.has(k)) standIn(o, k, clock); o.userData.seeK = k; list.push(o); } }); }
  const ready = k => { const t = kinds.get(k); if (t === -1) return true; if (t !== undefined && clock - t > 5 && (window.NO_WARM || typeof Warm === 'undefined' || (Warm.ready && !Warm.left))) { kinds.set(k, -1); return true; } return false; };
  const sphere = o => { let s = o.boundingSphere; if (o.isInstancedMesh ? !s : true) { if (o.isInstancedMesh) { o.computeBoundingSphere(); s = o.boundingSphere; } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); s = o.geometry.boundingSphere; } } return sp.copy(s).applyMatrix4(o.matrixWorld); };
  const c2 = V3(), ac = V3(); let rockW = 0;  
  const segR = p => { q.subVectors(p, a); const t = clamp(q.dot(ac) / ac.lengthSq()); return q.addScaledVector(ac, -t).length() - lerp(1.75, rockW, t); };
  const segH = p => { q.subVectors(p, a); const t = clamp(q.dot(ab) / ab.lengthSq()); return q.addScaledVector(ab, -t).length() - lerp(2.1, wide, t); };  
  const segD = p => rockW > 0 ? Math.min(segH(p), segR(p)) : segH(p);
   
  const THIN = .93, slots = [0, 1, 2, 3].map(() => ({ key: null, w: 0, on: false })), trees = [], shape = new WeakMap(), tp = V3();
  function crown(g) { let c = shape.get(g); if (c) return c; const p = g.attributes.position; let lo = 1e9, hi = -1e9, R = 0; for (let i = 0; i < p.count; i++) { const y = p.getY(i), h = Math.hypot(p.getX(i), p.getZ(i)); hi = Math.max(hi, y); if (h > 1.2) { lo = Math.min(lo, y); R = Math.max(R, h); } } c = hi > 3 && R ? { lo, hi, R } : { R: 0 }; shape.set(g, c); return c; }
  function findTrees() { trees.length = 0; for (const o of near) { if (o.material !== MAT.leaf || !o.isInstancedMesh) continue; const c = crown(o.geometry); if (!c.R) continue;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); tp.setFromMatrixPosition(im); const e = im.elements, k = Math.hypot(e[0], e[1], e[2]); if (k < .05 || Math.hypot(tp.x - b.x, tp.z - b.z) > 13 + c.R * k) continue; trees.push({ key: o.id + ':' + i, o, x: tp.x, z: tp.z, y: tp.y + c.lo * k, top: tp.y + c.hi * k, R: c.R * k }); } } }
  function inWay(t, was) { const r = t.R * (was ? 1.05 : .9), y0 = t.y - (was ? .5 : .25), y1 = t.top; for (let j = 0; j <= (rockW > 0 ? 1 : 0); j++) { const v = j ? ac : ab; for (let i = 0; i < 9; i++) { const f = i / 10;   const x = a.x + v.x * f - t.x, y = a.y + v.y * f, z = a.z + v.z * f - t.z; if (y > y0 && y < y1 && x * x + z * z < r * r) return true; } } return false; }
  let tLast = 0;
  function thin() { const dt = Math.min(.5, Math.max(0, clock - tLast)); tLast = clock; for (const s of slots) s.on = false;
    for (const t of trees) { let s = slots.find(q => q.key === t.key); if (!inWay(t, !!s)) continue; if (!s && (s = slots.find(q => !q.key))) { s.key = t.key; s.w = 0; } if (s) { s.on = true; s.t = t; } }
    slots.forEach((s, i) => { s.w = clamp(s.w + dt * (s.on ? 4 : -2.2)); if (!s.on && s.w <= 0) s.key = null; US.uSeeCw.value.setComponent(i, s.key ? smooth(0, 1, s.w) * THIN * w : 0); if (s.key) US.uSeeC.value[i].set(s.t.x, s.t.y, s.t.z, s.t.R); }); }
  const thinned = o => slots.some(s => s.key && s.t.o === o);
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function onLine(o) { if (!shown(o)) return false; sphere(o); if (segD(sp.center) > sp.radius) return false; if (!o.isInstancedMesh) return true;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const g = o.geometry.boundingSphere; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); sp.copy(g).applyMatrix4(im); if (sp.radius > .01 && segD(sp.center) < sp.radius) return true; } return false; }
  tick.push((t, dt) => { clock += dt; if (scanIn-- <= 0 || clock < .1) { scanIn = 180; scan(); nearIn = 0; }
    const want = state.play && !(state.panel && state.panel !== 'still') ? 1 : state.play ? w : 0; w += (want - w) * (1 - Math.exp(-6 * dt)); if (w < .01) w = 0;
    const n = hero.mine > .3 ? mining.target : null;   if (n && n !== aimN && aimK < .05 || n && n === aimN) { aimN = n; aimK = Math.min(1, aimK + dt * 5); } else aimK = Math.max(0, aimK - dt * 5);
    { const m = n || (Math.hypot(hero.vel.x, hero.vel.z) < 2.5 ? mining.target : null);  
      if (m && (m === openN || openK < .05)) { openN = m; openK = Math.min(1, openK + dt * 4); } else openK = Math.max(0, openK - dt * (m ? 4 : 1.2)); }
     
    if (early0 && typeof Warm !== 'undefined') { const L = Warm.left; if (L > peak) peak = L; if (peak && peak - L >= early0 + 9 && !doneAt) doneAt = clock; if (doneAt && clock - doneAt > .15) { for (const k of kinds0) kinds.set(k, -1); early0 = 0; } }
    if (window.NO_WARM || typeof Warm === 'undefined' || (Warm.ready && !Warm.left)) for (const [k, t] of kinds) if (t !== -1 && clock - t > 5) kinds.set(k, -1); });

  function before(cam) { if (on.length) after(); if (cam !== camera || !(w > 0)) return; a.copy(cam.position); b.copy(hero.pos); b.y += 1.05; ab.subVectors(b, a);
    q.copy(b).applyMatrix4(cam.matrixWorldInverse); if (q.z > -.8) return; const z = -q.z; US.uSee.value.set(q.x / z, q.y / z, z, w); const gl = clamp(hero.glide || 0); const ok = openN ? smooth(0, 1, openK) : 0;   wide = 1.4 + Math.max(gl, ok) * .5; rk += ((state.ride ? 1 : 0) - rk) * .12; wide += rk * 1.5; US.uSeeS.value.set(.85 + Math.max(gl * .9, ok * .5) + rk * 2, 1.3 + ok * .3 + rk * .75, hero.pos.y - rk * 1.7, aimN ? smooth(0, 1, aimK) : 0); if (aimN) US.uSeeAim.value.set(aimN.x, aimN.y + (aimN.size || 1) * .5, aimN.z, (aimN.size || 1) * 1.2 + .4);
    { const R = US.uSeeR.value, k = ok, N = openN; R.copy(US.uSee.value); R.w = US.uSeeS.value.x; rockW = 0;  
      if (k > 0) { const s = Math.max(N.size || 1, N.r || 0); c2.set(N.x, N.y + s * .5, N.z); q.copy(c2).applyMatrix4(cam.matrixWorldInverse); const d = -q.z; if (d > 1.2) { R.set(lerp(R.x, q.x / d, k), lerp(R.y, q.y / d, k), lerp(R.z, Math.max(1, d - s * .5), k), lerp(R.w, s * .85 + .75, k)); if (window.HELD.lookbook2b && N.alive && (!aimN || aimN === N)) { const side = Math.hypot(q.x / d - US.uSee.value.x, q.y / d - US.uSee.value.y) * US.uSee.value.z, hold = k * smooth(s * .6 + .3, s * .6 + .9, side);   if (hold > US.uSeeS.value.w) { US.uSeeS.value.w = hold; US.uSeeAim.value.set(N.x, N.y + (N.size || 1) * .5, N.z, (N.size || 1) * 1.2 + .4); } } ac.subVectors(c2, a); rockW = R.w + .5; } } }
    if (nearIn-- <= 0 || prevAt.distanceToSquared(b) > 9) { nearIn = 20; prevAt.copy(b); near.length = 0; for (const o of list) { if (!o.parent) continue; sphere(o); if (sp.center.distanceTo(b) < sp.radius + 16) near.push(o); } findTrees(); }
    thin();
    for (const o of near) { if (state.zip && typeof linePosts !== 'undefined' && linePosts && (o === linePosts.still || o === linePosts.close)) continue;   if (!o.parent || !can(o) || !ready(o.userData.seeK) || !(onLine(o) || thinned(o))) continue; const v = (ORE.has(o) ? oreTwins : twins0).get(o.material); if (!v) continue; on.push(o, o.material); o.material = v; } }
  function after() { for (let i = 0; i < on.length; i += 2) on[i].material = on[i + 1]; on.length = 0; }
  { const p = scene.onBeforeRender, e = scene.onAfterRender; scene.onBeforeRender = function (r, s, c) { if (p) p.apply(this, arguments); before(c); }; scene.onAfterRender = function () { after(); if (e) e.apply(this, arguments); }; }

  let early0 = 0, peak = 0, doneAt = 0, kinds0 = []; scan(); scanIn = 180; kinds0 = [...kinds.keys()]; early0 = kinds0.length;
  scene.children.splice(scene.children.indexOf(den), 1); scene.children.unshift(den);

   
  const tops = new Set(); for (const c of canopies) if ([lists.t0, lists.t1, lists.t2].some(l => l.some(o => o.x === c.x && o.z === c.z))) tops.add(c);
  return { US, slots, trees, thinned, twins: twins0, kinds, list, near, tops, leaf: c => tops.has(c), get now() { return near.filter(o => onLine(o)); }, get w() { return w; } };
})();
