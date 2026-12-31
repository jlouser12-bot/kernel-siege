/* ---------- stillpools: the pools of the crystal heights are water (switch HELD.stillpools) ----------
   dress.js lays every pool as a painted disc in a pebble bank and tells this file where it is (one line in dress.js). The nearest
   pools get a real surface: ONE mesh for all of them, made at load, so the cost is one draw while a pool is near and none
   elsewhere. No mirror pass, no render target, no save writes.
     The sky lies in it, and the crystals of the place stand on their heads along its far side.
     At night the stars are in it. A drop falls now and then; his feet and Skye's draw rings. */
const stillPools = (() => {
  if (!(window.HELD && HELD.stillpools)) return null;
  const NP = 9, SEG = 42, RI = [0, .3, .56, .76, .9, 1], NV = 1 + SEG * (RI.length - 1), NG = 5, FAR = 85, all = new Map();
  const pos = new Float32Array(NP * NV * 3), at = new Float32Array(NP * NV * 4), ix = [];
  for (let n = 0; n < NP; n++) { const b = n * NV, v = (j, i) => j ? b + 1 + (j - 1) * SEG + i % SEG : b; for (let j = 0; j < RI.length - 1; j++) for (let i = 0; i < SEG; i++) { if (!j) ix.push(b, v(1, i + 1), v(1, i)); else ix.push(v(j, i), v(j, i + 1), v(j + 1, i), v(j, i + 1), v(j + 1, i + 1), v(j + 1, i)); } }
  const g = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3), aA = new T.BufferAttribute(at, 4); aP.setUsage(T.DynamicDrawUsage); aA.setUsage(T.DynamicDrawUsage); g.setAttribute('position', aP); g.setAttribute('aA', aA); g.setIndex(ix); g.userData.noWeld = 1; g.boundingSphere = new T.Sphere(V3(), 1e5);
  const uG = Array.from({ length: NG }, () => new T.Vector4(0, 0, -99, 0)), uLive = { value: 0 }, uIn = { value: 1 };
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uG: { value: uG }, uLive, uIn },
    vertexShader: `attribute vec4 aA; varying vec3 vW; varying vec4 vA; varying vec2 vS; uniform float uTime; void main(){ vA = aA; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec2 p = w.xz; float t = uTime; vS = vec2(.92, .39) * cos(dot(p, vec2(1.5, .64)) + t * .55) * .5 + vec2(-.45, .89) * cos(dot(p, vec2(-1.1, 2.2)) - t * .7) * .4; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; varying vec4 vA; varying vec2 vS; ${SKY} uniform vec3 uAmb; uniform vec4 uG[${NG}]; uniform float uLive, uIn;
    float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
    void main(){
      vec2 p = vW.xz; float t = uTime, e = vA.x, sd = vA.y;
      /* nearly still: the ripples only make the picture breathe */
      vec2 s = (vS + vec2(.68, -.73) * cos(dot(p, vec2(3.1, -3.3)) + t * 1.1) * .22) * .016;
      /* a ring is sharp at his feet, then thin and faint, and gone before the shore */
      float still = 1. - .9 * smoothstep(.45, .92, e);
      if (uLive > 0.) for (int i = 0; i < ${NG}; i++) { vec4 q = uG[i]; float age = t - q.z; if (q.w > 0. && age < 4.) { vec2 d = p - q.xy; float r = length(d) + 1e-3, k = r - .08 - age * .8, b = 1. - k * k * 5. / (1. + age * .4); if (b > 0.) s += d / r * sin(k * 21.) * q.w * b * b * b * (1. - age * .25) * .17 * (.26 + .74 * exp(-age * 2.6)) * still; } }
      vec3 n = normalize(vec3(s.x, 1., s.y)), v = normalize(vW - cameraPosition), r = reflect(v, n); r.y = abs(r.y);
      float f = .20 + .80 * pow(1. - max(dot(-v, n), 0.), 3.), deep = smoothstep(1., .35, e);
      vec3 lit = uAmb * 1.2 + uSunCol * .14;
      /* the bottom: pale at the bank, violet and dark in the middle */
      vec3 c = mix(vec3(.42, .56, .66), vec3(.055, .09, .23), deep) * lit;
      /* cut stones on the bottom, seen through the water: a few small facets, each in its own cell */
      vec2 q = p * .95 - v.xz / max(-v.y, .25) * .45 * deep, ce = floor(q), fr = fract(q) - .5; float id = h1(ce.x * 7.1 + ce.y * 31.7 + sd), a = id * 6.28; vec2 o = (vec2(h1(id * 91.), h1(id * 57.)) - .5) * .45, w = mat2(cos(a), sin(a), -sin(a), cos(a)) * (fr - o); float gem = step(.6, id) * smoothstep(.02, -.02, abs(w.x) * (2.2 - w.y) + abs(w.y) - .16), side = step(0., w.x);
      c = mix(c, mix(vec3(.50, .34, .72), vec3(.80, .66, .95), side) * (lit + uNight * .55), gem * .42 * smoothstep(1., .8, e));
      /* the sky, and against it the crystals of the far side, upside down: sharp steps along the round of the view */
      vec3 sky = skyGrad(r); float az = atan(r.x, r.z) * 8. + sd, ci = floor(az), cf = fract(az) - .5, hh = h1(ci + sd), lean = (h1(ci * 3.7) - .5) * .5, peak = (.26 + .36 * hh * hh) * step(.42, hh), wd = abs(cf - lean * r.y) * 2. , top = peak * clamp((1. - wd / (.34 + .3 * hh)) * 1.25, 0., 1.), cr = smoothstep(.012, -.012, r.y - top);
      vec3 face = mix(vec3(.36, .24, .56), vec3(.74, .56, .90), step(0., cf - lean * r.y)) * (lit * .8 + uNight * .34), low = vec3(.30, .27, .42) * lit;
      sky = mix(sky, face, cr); sky = mix(low, sky, smoothstep(.02, .09, r.y));
      /* the stars are in it */
      if (uNight > .2) { vec2 st = r.xz / (r.y + .35) * 9.; vec2 sc = floor(st), sf = fract(st) - .5; float si = h1(sc.x * 13.3 + sc.y * 71.7); vec2 so = (vec2(h1(si * 33.), h1(si * 77.)) - .5) * .6; float d = length(sf - so); sky += vec3(.85, .92, 1.) * step(.72, si) * smoothstep(.13, .03, d) * (.65 + .45 * sin(t * (.6 + si) + si * 40.)) * smoothstep(.2, .7, uNight) * (1. - cr) * 2.2; }
      c = mix(c, sky, f); float gl = dot(s, vec2(.8, .6)); c += (uAmb * .8 + uSunCol * .12) * (gl > 0. ? min(gl * gl * 26., .16) : max(gl * 1.2, -.04));
      float al = mix(.35, .96, smoothstep(1., .72, e)); al = max(al, f * .85) * smoothstep(1.02, .95, e);
      /* a thin bright line where the water ends */
      c = mix(c, uAmb + uSunCol * .3, smoothstep(.90, .97, e) * (.35 + .25 * sin(p.x * 3. + p.y * 2.3 + t * .6)) * .6);
      gl_FragColor = vec4(c, al * uIn * vA.z); }` });
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.userData.stillpools = 1; scene.add(mesh); g.setDrawRange(0, SEG * 3);

  let on = [], sig = '', scanT = 0, gi = 0, dropT = 4, ready = 0; const feet = { h: 0, s: 0, in: false };
  const o = { all, mesh, mat, clear(isl) { all.set(isl, []); sig = ''; }, lay(isl, q) { const g = isl.group.position, kf = q.k, x = q.x, z = q.z; q.x += g.x; q.y += g.y; q.z += g.z; q.k = (a, b) => kf(a - g.x, b - g.z); all.get(isl).push(q); sig = ''; }, get on() { return on; } };
  const ring = (x, z, k) => { uG[gi].set(x, z, U.uTime.value, k); gi = (gi + 1) % NG; };
  function fill(list) { let n = 0; for (const q of list) { let b = n * NV; const put = (i, x, z, e) => { const j = b + i; pos[j * 3] = x; pos[j * 3 + 1] = q.y + .055; pos[j * 3 + 2] = z; at[j * 4] = e; at[j * 4 + 1] = q.s; at[j * 4 + 2] = 1; }; put(0, q.x, q.z, 0); for (let j = 1; j < RI.length; j++) for (let i = 0; i < SEG; i++) { const a = i / SEG * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = q.k(q.x + ca * q.r, q.z + sa * q.r) * q.r * RI[j]; put(1 + (j - 1) * SEG + i, q.x + ca * k, q.z + sa * k, RI[j]); } n++; } aP.needsUpdate = true; aA.needsUpdate = true; g.setDrawRange(0, n * ix.length / NP); }
  const inPool = p => { for (const q of on) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < q.r * .95 && p.y < q.y + .12 && p.y > q.y - 1.2) return true; } return false; };
  tick.push((t, dt) => {
    if (ready < 8) { if (++ready === 8) mesh.visible = false; return; } /* drawn on the first frames, so its program is made on the title */
    if (!S) return; const c = camera.position;
    if ((scanT -= dt) <= 0) { scanT = .5; const L = []; for (const [isl, a] of all) { if (Math.abs(isl.group.position.x - c.x) > 130 || Math.abs(isl.group.position.z - c.z) > 130 || !isl.group.visible) continue; if (typeof DRESS !== 'undefined') { let ok = false; for (const r of DRESS.recs.values()) if (r.isl === isl) { ok = !!(r.solid && r.solid.visible); break; } if (!ok) continue; } for (const q of a) { const d = Math.hypot(q.x - c.x, q.z - c.z, q.y - c.y); if (d < FAR && c.y > q.y) L.push([d, q]); } }
      L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, NP); const next = L.map(a => a[1]), k = next.map(q => q.x.toFixed(1) + q.z.toFixed(1)).sort().join(); if (k !== sig) { sig = k; on = next; if (on.length) fill(on); } mesh.visible = on.length > 0; }
    if (!mesh.visible) return;
    const p = hero.pos, sp = Math.hypot(hero.vel.x, hero.vel.z), hw = hero.grounded && inPool(p); if (hw) { if (!feet.in) ring(p.x, p.z, 1.5); if ((feet.h -= dt * (sp > .6 ? 1 : .2)) <= 0) { feet.h = sp > 4 ? .28 : .48; ring(p.x, p.z, sp > .6 ? 1 : .4); } } feet.in = hw;
    const G = typeof griffin !== 'undefined' && griffin && griffin.pos; if (G && (feet.s -= dt) <= 0) { feet.s = .7; if (inPool(G)) ring(G.x, G.z, .8); }
    if ((dropT -= dt) <= 0) { dropT = 2.5 + Math.random() * 4; const q = on[Math.random() * Math.min(3, on.length) | 0], a = Math.random() * 6.28, d = Math.random() * q.r * .6; if (!hw) ring(q.x + Math.cos(a) * d, q.z + Math.sin(a) * d, .6); }
    uLive.value = uG.some(q => q.w > 0 && U.uTime.value - q.z < 4) ? 1 : 0;
  });
  return o;
})();
