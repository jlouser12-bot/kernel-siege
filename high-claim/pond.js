/* ---------- pond: the pond at home is water (HELD.pondlook) ----------
   Own file, loaded after griffin.js and homeground.js. It gives the pond's one mesh a new surface and one drawing of its own beside it
   (stones under the edge, reeds, lily leaves). No mirror pass, no render target, no extra picture. Writes nothing to the save.
     The bed is measured once, so the water is clear over the shallows and dark over the deep.
     The bank, the sky and a few known lamps lie on it: lamps as long soft streaks that point at whoever looks.
     Rings run out from his feet, from Skye's, and from the fish. */
const pondLook = (() => {
  if (!(window.HELD && HELD.pondlook)) return null;
  const R0 = POND.r + 1.6, X = main.x + POND.x, Z = main.z + POND.z, Y = main.y + POND.y;
  const pond = scene.children.find(o => o.isMesh && o.geometry.type === 'CircleGeometry' && Math.abs(o.geometry.parameters.radius - R0) < .01 && Math.abs(o.position.x - X) < .1 && Math.abs(o.position.z - Z) < .1); if (!pond) return null;

  /* the surface: the same disc cut finer, each point knowing how deep it is there */
  const NA = 48, NR = 9, pos = [], dep = [], ix = []; const depth = (x, z) => { const h = main.at(x, z); return h < -1000 ? 0 : Y - h; };
  for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const r = R0 * Math.sqrt(j / NR), a = i / NA * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, 0, z); dep.push(depth(X + x, Z + z)); if (j < NR) { const p = j * NA + i, q = j * NA + (i + 1) % NA; ix.push(p, q, p + NA, q, q + NA, p + NA); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('dep', new T.Float32BufferAttribute(dep, 1)); g.setIndex(ix); g.userData.noWeld = 1;

  const NL = 3, NG = 4, NF = 2, uL = Array.from({ length: NL }, () => new T.Vector4(0, 9, 0, 0)), uC = Array.from({ length: NL }, () => C('#ffb765')), uG = Array.from({ length: NG }, () => new T.Vector4(0, 0, -99, 0)), uF = Array.from({ length: NF }, () => new T.Vector4(X, Z, 1, 0)), uOn = new T.Vector2(); /* how many rings and lamps are alive; none alive, none paid for */
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uL: { value: uL }, uC: { value: uC }, uG: { value: uG }, uF: { value: uF }, uOn: { value: uOn } },
    vertexShader: `attribute float dep; varying vec3 vW, vK; varying float vD; uniform float uTime; void main(){ vD = dep; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; float t = uTime; vec2 p = w.xz; vK.xy = vec2(.92, .39) * cos(dot(p, vec2(1.84, .78)) + t * .9) * .5 + vec2(-.45, .89) * cos(dot(p, vec2(-1.31, 2.58)) - t * 1.15) * .42; vK.z = exp(-clamp(dep, 0., 2.) * 2.1); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; varying float vD; ${SKY} uniform vec3 uAmb; uniform vec4 uL[${NL}], uG[${NG}], uF[${NF}]; uniform vec3 uC[${NL}]; uniform vec2 uOn; varying vec3 vK;
    void main(){
      vec2 p = vW.xz; float t = uTime;
      /* small smooth ripples: four slow waves, no noise, so a reflection bends and never breaks into shards */
      vec2 s = vK.xy + vec2(.68, -.73) * cos(dot(p, vec2(3.67, -3.94)) + t * 1.7) * .26 + vec2(-.97, -.24) * cos(dot(p, vec2(-7.1, -1.76)) - t * 2.1) * .14;
      s *= .034;
      if (uOn.x > 0.) for (int i = 0; i < ${NG}; i++) { vec4 q = uG[i]; float age = t - q.z; if (q.w > 0. && age < 4.) { vec2 d = p - q.xy; float r = length(d) + 1e-3, e = r - .12 - age * .95, b = 1. - e * e * 2.6 / (1. + age); if (b > 0.) s += d / r * sin(e * 13.) * q.w * b * b * b * (1. - age * .25) * .2; } }
      vec3 n = normalize(vec3(s.x, 1., s.y)), v = normalize(vW - cameraPosition), r = reflect(v, n); r.y = abs(r.y);
      float f = .04 + .96 * pow(1. - max(dot(-v, n), 0.), 4.), sh = clamp(vD, 0., 2.), clear = vK.z;
      vec3 lit = uAmb * 1.25 + uSunCol * .13;
      vec3 c = mix(vec3(.015, .115, .15), vec3(.10, .40, .38), clear) * lit;
      /* light on the bottom near the edge */
      if (sh < .62 && uNight < 1.) { float ca = sin(p.x * 4.1 + sin(p.y * 2.7 + t * .8) * 1.3 + s.x * 30.) * sin(p.y * 4.6 - sin(p.x * 3.1 - t * .7) * 1.3); c += uSunCol * smoothstep(.55, 1., 1. - abs(ca)) * smoothstep(.62, .3, sh) * smoothstep(.02, .2, sh) * .05 * (1. - uNight); }
      /* two fish, only shapes in the dark */
      float fish = 0.; for (int i = 0; i < ${NF}; i++) { vec2 d = p - uF[i].xy; if (dot(d, d) > .36) continue; vec2 h = vec2(cos(uF[i].z), sin(uF[i].z)); float a = dot(d, h), b = dot(d, vec2(-h.y, h.x)) + sin(a * 5. - t * 5. - float(i) * 2.) * .035 * smoothstep(.2, -.4, a); float w = .085 * (1. - smoothstep(-.05, .34, a)) * smoothstep(-.36, -.08, a) + .075 * smoothstep(-.3, -.46, a) * step(-.47, a); fish = max(fish, smoothstep(w + .02, w - .02, abs(b)) * step(.004, w) * uF[i].w); }
      c *= 1. - fish * .62;
      /* the far bank stands on its head in the water, the sky above it */
      vec3 bank = vec3(.055, .125, .085) * (uAmb * 1.3 + uSunCol * .16), sky = skyGrad(r);
      float edge = .17 + .05 * sin(r.x * 7. - r.z * 5.) + .03 * sin(r.x * 13. + r.z * 17. + 1.); c = mix(c, mix(bank, sky, smoothstep(edge - .07, edge + .09, r.y)), f);
      /* sun or moon: one soft broken path, never white */
      float sd = dot(r, uSun); vec2 rh = r.xz / max(length(r.xz), 1e-4);
      if (sd > .6) { vec2 sh2 = uSun.xz / max(length(uSun.xz), 1e-4); float sA = rh.x * sh2.y - rh.y * sh2.x, sE = r.y - uSun.y; c += uSunCol * (exp(-sA * sA * 70. - sE * sE * 26.) * mix(.05, .16, uNight) + pow(sd, 900.) * mix(.5, .9, uNight)); }
      /* the lamps */
      if (uOn.y > 0.) for (int i = 0; i < ${NL}; i++) if (uL[i].w > 0.) { vec3 l = normalize(uL[i].xyz - vW); if (dot(l, r) < .55) continue; vec2 lh = normalize(l.xz + 1e-5); float a = (rh.x * lh.y - rh.y * lh.x) * sqrt(max(1. - l.y * l.y, .02)), e = r.y - l.y; if (a * a < .03) { float A = 1. - a * a * 33., E = max(1. - e * e * (e > 0. ? 1.8 : 13.), 0.); A *= A; A *= A; E *= E; E *= E; float N = A * A; N *= N; N *= N; c += uC[i] * uL[i].w * (.25 + .75 * f) * E * (N * 1.9 + A * .34); } }
      float al = mix(.30, .97, 1. - clear); al = max(al, f * .9); al *= smoothstep(-.02, .05, vD);
      float rim = smoothstep(.10, .03, vD) * (.55 + .45 * sin(p.x * 3. + p.y * 2.3 + t * .8)); c = mix(c, uAmb + uSunCol * .22, rim * .28);
      gl_FragColor = vec4(c, al); }` });
  const g0 = pond.geometry, m0 = pond.material; pond.geometry = g; pond.material = mat; g0.dispose(); m0.dispose();

  /* what stands in it and at its edge */
  const rg = rng(77), parts = [], edgeAt = a => { let r = R0; while (r > 1 && depth(X + Math.cos(a) * r, Z + Math.sin(a) * r) < .02) r -= .06; return r; }, bed = (x, z) => -depth(X + x, Z + z);
  const cols = ['#8a8f9c', '#a39a94', '#6f7f8c', '#b5a58f', '#7b7488'];
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + rg() * .2; if (Math.cos(a) < -.86) continue; /* the stream leaves there */ const e = edgeAt(a), r = e - .05 - Math.pow(rg(), 1.5) * 1.5, x = Math.cos(a) * r, z = Math.sin(a) * r, s = lerp(.12, .33, Math.pow(rg(), 1.7)), col = C(cols[(rg() * 5) | 0]); parts.push(paint(move(rough(new T.IcosahedronGeometry(1, 1), .22, 1.4, i + 9), x, bed(x, z) + s * .25, z, rg() * .4, rg() * 6, rg() * .4, s * 1.25, s * .62, s), (v, c) => c.copy(col).multiplyScalar(.8 + .3 * clamp((v.y - bed(x, z)) / s)))); }
  const blade = (x, z, h, w, lean, ry, k) => { const b = new T.PlaneGeometry(w, 1, 1, 4).translate(0, .5, 0), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getY(i); P.setX(i, P.getX(i) * (1 - Math.pow(u, 1.8) * .92)); P.setZ(i, lean * u * u + Math.abs(P.getX(i)) * -.25); P.setY(i, u * h); } const id = [...b.index.array]; b.setIndex(id.concat(id.slice().reverse())); b.computeVertexNormals(); for (let i = 0; i < P.count; i++) b.attributes.normal.setXYZ(i, .15, .92, .3); const B = bed(x, z), lo = Math.max(B, -.35); parts.push(paint(move(b, x, lo, z, 0, ry, 0), (v, c) => { const u = clamp((v.y - lo) / h); c.set('#1f5f4c').lerp(C(k ? '#a7cf6a' : '#6fb86e'), u); })); };
  const clump = (a0, n, wide) => { for (let i = 0; i < n; i++) { const a = a0 + (rg() - .5) * wide, r = edgeAt(a) - .1 - rg() * .75, x = Math.cos(a) * r, z = Math.sin(a) * r, h = lerp(.75, 1.55, rg()); for (let k = 0; k < 2; k++) blade(x + (rg() - .5) * .12, z + (rg() - .5) * .12, h * (1 - k * .28), .085, (rg() - .3) * .5, rg() * 6.28, k); if (i % 3 === 0) { const y0 = Math.max(bed(x, z), -.35), H = h * 1.12; parts.push(paint(move(new T.CylinderGeometry(.014, .02, H, 5, 1, true), x, y0 + H / 2, z), C('#6f9a55')), paint(move(new T.CylinderGeometry(.052, .052, .26, 8), x, y0 + H, z), C('#7a4a2c')), paint(move(new T.SphereGeometry(.052, 7, 3), x, y0 + H + .13, z), C('#7a4a2c')), paint(move(new T.CylinderGeometry(.007, .012, .16, 4, 1, true), x, y0 + H + .24, z), C('#c9b37a'))); } } };
  clump(2.05, 13, .75); clump(-1.95, 8, .5);
  const pads = []; const pad = (a, d, s) => { const r = edgeAt(a) - d, x = Math.cos(a) * r, z = Math.sin(a) * r, c0 = new T.CircleGeometry(s, 16, .28, 5.75).rotateX(-Math.PI / 2), P = c0.attributes.position; for (let i = 0; i < P.count; i++) { const q = Math.hypot(P.getX(i), P.getZ(i)) / s; P.setY(i, .02 + Math.pow(q, 6) * .035); } c0.computeVertexNormals(); const ry = rg() * 6; parts.push(paint(move(c0, x, 0, z, 0, ry, 0), (v, c) => { const q = Math.hypot(v.x - x, v.z - z) / s, th = Math.atan2(v.z - z, v.x - x); c.set('#3f9a5b').lerp(C('#a5d977'), smooth(.45, 1, q)).multiplyScalar(.94 + .06 * Math.sin(th * 9)); })); pads.push([x, z, s]); return [x, z]; };
  for (const [a, d, s] of [[1.72, .95, .36], [1.98, 1.35, .46], [2.22, 1.75, .33], [1.86, 1.95, .28], [2.36, 1.15, .27], [-1.6, 1.0, .34], [-1.76, 1.45, .25]]) pad(a, d, s);
  const flower = ([x, z, s]) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + k * .45, t = k ? 1.0 : .5, pet = new T.SphereGeometry(1, 4, 3).scale(.034, .013, .09).translate(0, 0, .085); parts.push(paint(move(pet.rotateX(-t).rotateY(a), x + s * .1, .06, z), (v, c) => c.set('#fff3f0').lerp(C('#f2a0b8'), clamp((v.y - .06) * 7)))); } parts.push(paint(move(new T.SphereGeometry(.032, 6, 3), x + s * .1, .085, z), C('#ffcf5a'), .3)); }; flower(pads[1]); flower(pads[5]);
  const extra = new T.Mesh(merge(parts.map(q => q.index ? q.toNonIndexed() : q)), MAT.plant); extra.position.set(X, Y, Z); extra.receiveShadow = true; extra.castShadow = false; scene.add(extra);

  /* what shines on it at night: the porch lamp, the window, the blue crystal, the lantern plants and path lanterns near it, and his own lantern. Each frame the five whose reflection really falls on the pond, seen from the camera, get a place; one that slides off the water fades out first, so nothing pops */
  const tv = V3(), porch = V3(1.98, 2.3, 4.2).applyAxisAngle(V3(0, 1, 0), -.35).add(V3(8.6, main.at(8.6, -9.2), -9.2)), warm = C('#ffb060'), fixed = [{ x: porch.x, y: porch.y, z: porch.z, c: C('#ffa24a'), k: 1.2 }, { x: 6.2, y: porch.y - .45, z: -6.9, c: C('#ffc670'), k: .9 }, { x: 16, y: main.at(16, -12.5) + 2.6, z: -11, c: C('#6fe0ff'), k: .8 }], own = { x: 0, y: 0, z: 0, c: C('#ffb765'), k: .9 }; let cand = [], pickT = 0; const slot = [];
  function gather() { const was = cand; cand = fixed.slice(); for (const o of (typeof homeGround !== 'undefined' && homeGround ? homeGround.lamps : [])) cand.push({ x: o.x, y: o.y + 1.2, z: o.z, c: warm, k: .85 });
    scene.traverse(o => { if (!o.isInstancedMesh || o.geometry !== podGeo) return; const M = new T.Matrix4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); tv.set(.73, .88, 0).applyMatrix4(M).applyMatrix4(o.matrixWorld); if (Math.hypot(tv.x - X, tv.z - Z) < 22 && Math.abs(tv.y - Y) < 6) cand.push({ x: tv.x, y: tv.y, z: tv.z, c: warm, k: .7 }); } }); cand = cand.map(c => was.find(w => w.x === c.x && w.z === c.z) || c); }
  function lights(dt) { const n = smooth(.12, .75, U.uNight.value); if (n <= 0) { for (const l of uL) l.w = 0; return; } if ((pickT -= dt) <= 0) { pickT = 6; gather(); }
    let list = cand; if (hero.light) { hero.light.getWorldPosition(tv); own.x = tv.x; own.y = tv.y; own.z = tv.z; list = cand.concat(own); } const cam = camera.position, H = Math.max(.1, cam.y - Y);
    for (const c of list) { const h = Math.max(.05, c.y - Y), u = H / (H + h), x = lerp(cam.x, c.x, u), z = lerp(cam.z, c.z, u); c.w = c.k * n * smooth(R0 + 6, R0, Math.hypot(x - X, z - Z)); }
    for (const c of list) c.v = c.v || 0; list.sort((a, b) => b.w - a.w); const top = list.slice(0, NL).filter(c => c.w > .01);
    for (let i = 0; i < NL; i++) { let o = slot[i]; if (o && !top.includes(o)) { o.v = Math.max(0, o.v - dt * 1.6); if (o.v <= 0) o = slot[i] = null; } if (!o) o = slot[i] = top.find(c => !slot.includes(c)) || null; if (!o) { uL[i].w = 0; continue; } if (top.includes(o)) o.v += (1 - o.v) * Math.min(1, dt * 3); uL[i].set(o.x, o.y, o.z, o.v * o.w); uC[i].copy(o.c); } }

  let gi = 0; const ring = (x, z, k = 1) => { uG[gi].set(x, z, U.uTime.value, k); gi = (gi + 1) % NG; };
  const feet = { h: 0, s: 0 }; const wet = p => Math.hypot(p.x - X, p.z - Z) < R0 && p.y < Y - .03 && p.y > Y - 2 && depth(p.x, p.z) > .04;
  const fish = Array.from({ length: NF }, (_, i) => ({ x: X + i * 1.4 - .7, z: Z + (i ? -1 : .8), a: i * 2.5, v: .35, turn: 0, to: 1, rise: 5 + i * 7 }));
  tick.push((t, dt) => { const near = Math.hypot(camera.position.x - X, camera.position.z - Z) < 60 && Math.abs(camera.position.y - Y) < 60; if (!near || !S) return; lights(dt); uOn.set(uG.some(q => q.w > 0 && U.uTime.value - q.z < 4) ? 1 : 0, uL.some(l => l.w > .001) ? 1 : 0);
    const p = hero.pos, sp = Math.hypot(hero.vel.x, hero.vel.z), hw = wet(p); if (hw) { if (!feet.in) ring(p.x, p.z, 1.6); if ((feet.h -= dt * (sp > .6 ? 1 : .22)) <= 0) { feet.h = sp > 4 ? .3 : .5; ring(p.x, p.z, sp > .6 ? 1 : .45); } } feet.in = hw;
    const gr = typeof griffin !== 'undefined' && griffin && griffin.rig && griffin.rig.root; let gw = false; if (gr) { gw = wet(gr.position); if (gw && (feet.s -= dt) <= 0) { feet.s = .75; ring(gr.position.x, gr.position.z, .8); } }
    for (let i = 0; i < NF; i++) { const f = fish[i], sc = hw ? Math.hypot(p.x - f.x, p.z - f.z) : 9; if (sc < 2.6) { f.v = 2.4; f.to = Math.atan2(f.z - p.z, f.x - p.x); } f.v += (.32 - f.v) * dt * .9; if ((f.turn -= dt) < 0) { f.turn = 1.5 + Math.random() * 3; f.to = f.a + (Math.random() - .5) * 2.2; }
      const ax = f.x + Math.cos(f.a) * .9, az = f.z + Math.sin(f.a) * .9; if (depth(ax, az) < .75) f.to = Math.atan2(Z - f.z, X - f.x); let d = f.to - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); f.a += clamp(d, -2.6 * dt, 2.6 * dt) * (1 + f.v); const nx = f.x + Math.cos(f.a) * f.v * dt, nz = f.z + Math.sin(f.a) * f.v * dt; if (depth(nx, nz) > .45) { f.x = nx; f.z = nz; }
      if ((f.rise -= dt) < 0) { f.rise = 7 + Math.random() * 9; ring(f.x + Math.cos(f.a) * .3, f.z + Math.sin(f.a) * .3, .85); } uF[i].set(f.x, f.z, f.a, smooth(.4, .8, depth(f.x, f.z))); } });
  return { pond, extra, ring, mat, uL };
})();
