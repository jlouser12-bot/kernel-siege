/* seethru.js: always see him (HELD.seethru).
   Whatever stands between the camera and him (a trunk, a fir, a post, a mirror, a rock) goes see-through where it covers
   him, with a soft edge, and comes back the same way. Leaves right in front of the camera go too, so the camera no longer
   has to jump in for every tree top (one word in clearDist, main.js: SeeThru.leaf(c)).
   How: for the few things that really are on the line from the camera to him, and only for the moment the picture is drawn,
   the material is changed for a twin that leaves pixels out in a fixed 4 x 4 screen pattern. Everything else in the world
   keeps its own material, so nothing else gets slower or looks different. The shadow pass uses its own materials: a faded
   tree keeps its whole shadow. Never faded: the ground and anything below his knees, him, Skye, grass, water, clouds, and
   the thing he is aiming at. No draw calls, no triangles, no text, no save data.
   All the twins are made on the title screen: a hidden stand-in of each kind waits in the scene for warm.js to find. */
const SeeThru = (() => {
  if (!(window.HELD && HELD.seethru)) return null;
  const US = { uSee: { value: new T.Vector4(0, 0, 6, 0) }, uSeeS: { value: new T.Vector4(.8, 1.3, 0, 0) }, uSeeAim: { value: new T.Vector4(0, -9999, 0, 0) } }; /* uSee: where he is on the screen (x, y), how far (z), on or off (w). uSeeS: half width and half height of the oval in metres where he stands, height of his knees, how sure we are of the aimed thing. uSeeAim: the aimed thing and its size */
  const CUT = `
    { float sz = vViewPosition.z, front = uSee.z - sz; vec3 wq = cameraPosition + vFogRel; front = max(front, front - (uSeeS.z + 1.05 - wq.y) * -viewMatrix[1][2]); /* how far in front of him along the ground, so a post beside his boots counts as well as one beside his face */
      float sk = 1. - smoothstep(.76, 1., length((-vViewPosition.xy / max(sz, .05) - uSee.xy) * uSee.z / uSeeS.xy));
      sk = max(sk, 1. - smoothstep(1.35, 1.7, length(vViewPosition)));
      sk *= uSee.w * smoothstep(NEAR0, NEAR1, front) * smoothstep(.25, .6, wq.y - uSeeS.z);
      if (uSeeS.w > 0.) sk *= 1. - uSeeS.w * (1. - smoothstep(1., 1.06, distance(wq, uSeeAim.xyz) / uSeeAim.w));
      if (sk > 0.) { ivec2 pq = ivec2(gl_FragCoord.xy) & 3, pr = pq >> 1; pq &= 1; /* 4 x 4 ordered pattern */
        int bi = 4 * (pq.x ^ pq.y) * 2 + 4 * pq.y + 2 * (pr.x ^ pr.y) + pr.y; if (sk * KEEP > (float(bi) + .5) / 16.) discard; } }`;
  const KEEP = window.SEE_KEEP || '1.0';
  const twins = new Map();
  function twin(m) { let v = twins.get(m); if (v) return v; v = m.clone(); v.color = m.color; if (m.emissive) v.emissive = m.emissive; v.userData = { seeTwin: 1 }; v.seeOf = m; /* post.js: the joined shadow shapes look past the twin */ const leafy = m === MAT.leaf || m === MAT.plant || m === (window.DRESS && DRESS.MATP); /* leaves he walks among may lie almost against him; solid things keep a little more room */
    v.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); Object.assign(s.uniforms, US);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSee, uSeeS, uSeeAim;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + CUT.replace('KEEP', KEEP).replace('NEAR0', leafy ? '.02' : '.2').replace('NEAR1', leafy ? '.22' : '.42')); };
    v.customProgramCacheKey = () => 'see|' + m.customProgramCacheKey(); twins.set(m, v); return v; }

  /* which things may fade */
  let skip = null;
  const mats = new Set([MAT.leaf, MAT.plant, MAT.prop, MAT.crystal, MAT.land]); /* what trees, plants, posts, machines, crystals and rocks are made of. He, Skye, grass, water and sky are made of other things and are never touched */
  function skips() { const s = new Set(); if (window.DRESS && DRESS.MATP) mats.add(DRESS.MATP); for (const r of [hero.group, typeof griffin !== 'undefined' && griffin && griffin.rig && griffin.rig.root]) if (r && r.traverse) r.traverse(o => s.add(o)); return s; }
  function can(o) { const m = o.material; if (!o.isMesh || o.isSkinnedMesh || !mats.has(m) || m.transparent || o.userData.warm || !o.geometry || !o.geometry.attributes.position || skip.has(o)) return false;
    if (m === MAT.land && !o.isInstancedMesh && !o.userData.dress) return false; /* the islands themselves */ if (o.isInstancedMesh && o.count > 400) return false; return true; }
  const kindOf = o => { const a = o.geometry.attributes; return o.material.uuid + (o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') : '') + (o.receiveShadow ? 'r' : '') + (a.color ? 'c' : '') + (a.glow ? 'g' : '') + (a.uv ? 'u' : '') + (a.normal ? 'n' : ''); };

  /* hidden stand-ins: one of each kind, so warm.js makes the twins' shaders on the title screen */
  const den = new T.Group(); den.visible = false; den.name = 'seethru-kinds'; scene.add(den); const kinds = new Map();
  function standIn(o, k, now) { const a = o.geometry.attributes, g = new T.BufferGeometry(); for (const n in a) g.setAttribute(n, new T.BufferAttribute(new Float32Array(3 * a[n].itemSize), a[n].itemSize)); g.boundingSphere = new T.Sphere(V3(), 0); g.userData.noWeld = 1;
    const v = twin(o.material), s = o.isInstancedMesh ? new T.InstancedMesh(g, v, 1) : new T.Mesh(g, v); if (o.isInstancedMesh && o.instanceColor) s.setColorAt(0, new T.Color()); s.receiveShadow = o.receiveShadow; s.userData.keep = 1; s.matrixAutoUpdate = false; den.add(s); kinds.set(k, now); }

  const list = [], near = [], on = []; let wide = 1.4, scanIn = 0, nearIn = 0, w = 0, aimK = 0, aimN = null, clock = 0;
  const sp = new T.Sphere(), a = V3(), b = V3(), q = V3(), ab = V3(), im = new T.Matrix4(), prevAt = V3();
  /* dress.js only makes its ground pieces when he comes near an island, so its two kinds are put in by hand */
  function early() { const at = n => new T.BufferAttribute(new Float32Array(3 * n), n), g = new T.BufferGeometry(); g.setAttribute('position', at(3)); g.setAttribute('normal', at(3)); g.setAttribute('color', at(3)); g.setAttribute('glow', at(1));
    for (const m of [MAT.land, window.DRESS && DRESS.MATP]) if (m) { const o = new T.Mesh(g, m); o.receiveShadow = true; const k = kindOf(o); if (!kinds.has(k)) standIn(o, k, clock); } }
  function scan() { skip = skips(); if (!kinds.size) early(); list.length = 0; scene.traverse(o => { if (o.isMesh && o.parent !== den && can(o)) { const k = kindOf(o); if (!kinds.has(k)) standIn(o, k, clock); o.userData.seeK = k; list.push(o); } }); }
  const ready = k => { const t = kinds.get(k); if (t === -1) return true; if (t !== undefined && clock - t > 5 && (window.NO_WARM || typeof Warm === 'undefined' || (Warm.ready && !Warm.left))) { kinds.set(k, -1); return true; } return false; };
  const sphere = o => { let s = o.boundingSphere; if (o.isInstancedMesh ? !s : true) { if (o.isInstancedMesh) { o.computeBoundingSphere(); s = o.boundingSphere; } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); s = o.geometry.boundingSphere; } } return sp.copy(s).applyMatrix4(o.matrixWorld); };
  const segD = p => { q.subVectors(p, a); const t = clamp(q.dot(ab) / ab.lengthSq()); return q.addScaledVector(ab, -t).length() - lerp(1.75, wide, t); }; /* how far a point is outside the fading space between the camera and him */
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function onLine(o) { if (!shown(o)) return false; sphere(o); if (segD(sp.center) > sp.radius) return false; if (!o.isInstancedMesh) return true;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const g = o.geometry.boundingSphere; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); sp.copy(g).applyMatrix4(im); if (sp.radius > .01 && segD(sp.center) < sp.radius) return true; } return false; }
  tick.push((t, dt) => { clock += dt; if (scanIn-- <= 0) { scanIn = 180; scan(); nearIn = 0; }
    const want = state.play && !(state.panel && state.panel !== 'still') ? 1 : state.play ? w : 0; w += (want - w) * (1 - Math.exp(-6 * dt)); if (w < .01) w = 0;
    const n = hero.mine > .3 ? mining.target : null; /* only while he is striking it: on a walk past, a rock in the way fades like anything else */ if (n && n !== aimN && aimK < .05 || n && n === aimN) { aimN = n; aimK = Math.min(1, aimK + dt * 5); } else aimK = Math.max(0, aimK - dt * 5); });

  function before(cam) { if (on.length) after(); if (cam !== camera || !(w > 0)) return; a.copy(cam.position); b.copy(hero.pos); b.y += 1.05; ab.subVectors(b, a);
    q.copy(b).applyMatrix4(cam.matrixWorldInverse); if (q.z > -.8) return; const z = -q.z; US.uSee.value.set(q.x / z, q.y / z, z, w); const gl = clamp(hero.glide || 0); wide = 1.4 + gl * .5; US.uSeeS.value.set(.85 + gl * .9, 1.3, hero.pos.y, aimN ? smooth(0, 1, aimK) : 0); if (aimN) US.uSeeAim.value.set(aimN.x, aimN.y + (aimN.size || 1) * .5, aimN.z, (aimN.size || 1) * 1.2 + .4);
    if (nearIn-- <= 0 || prevAt.distanceToSquared(b) > 9) { nearIn = 20; prevAt.copy(b); near.length = 0; for (const o of list) { if (!o.parent) continue; sphere(o); if (sp.center.distanceTo(b) < sp.radius + 16) near.push(o); } }
    for (const o of near) { if (!o.parent || !can(o) || !ready(o.userData.seeK) || !onLine(o)) continue; const v = twins.get(o.material); if (!v) continue; on.push(o, o.material); o.material = v; } }
  function after() { for (let i = 0; i < on.length; i += 2) on[i].material = on[i + 1]; on.length = 0; }
  { const p = scene.onBeforeRender, e = scene.onAfterRender; scene.onBeforeRender = function (r, s, c) { if (p) p.apply(this, arguments); before(c); }; scene.onAfterRender = function () { after(); if (e) e.apply(this, arguments); }; }

  /* tree tops that fade by themselves: the camera need not jump in front of them */
  const tops = new Set(); for (const c of canopies) if ([lists.t0, lists.t1, lists.t2].some(l => l.some(o => o.x === c.x && o.z === c.z))) tops.add(c);
  return { US, twins, kinds, list, near, tops, leaf: c => tops.has(c), get now() { return near.filter(o => onLine(o)); }, get w() { return w; } };
})();
