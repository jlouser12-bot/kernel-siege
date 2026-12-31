// Heaps of cloud standing out of the cloud sea (switch HELD.cloudsea). The sea itself is left exactly as it was, so home and the low sky keep
// theirs, and everything that works out the sea's height still agrees with it. What is new are separate round cumulus heaps: four shapes made of
// overlapping balls, turned and stretched per heap. A height map can only make hills; balls that bulge out over their own foot read as cloud.
//   two draws: near heaps (with the small puffs) and far heaps. Only heaps in view and within FAR are handed over.
//   they drift with the sea on a patch LxL that wraps, and shrink to nothing near home, near the low sky, under low islands and at the wrap.
(() => {
  const on = !!(window.HELD && HELD.cloudsea) && window.seaMesh; window.CLOUDSEA = { on: !!on }; if (!on) return;
  const T0 = performance.now(), hs = (i, k) => hash3(i, k, 77), L = 2600, CELL = 236, N = Math.round(L / CELL), FAR = 1050, NEAR = 320;

  /* ---- four shapes in one picture. Each is a cloud seen from its own middle: for every direction (x, z over 1 + y, so the whole upper half fits a round patch)
     red = how far out the cloud reaches, green and blue = which way its skin faces there, alpha = how open to the sky. Made from about 190 balls of falling size ---- */
  const S = 256, A = 2, W2 = S * A, RM = 1.3, EDGE = 1.12, d = new Uint8Array(W2 * W2 * 4);
  const dirAt = (u, v, o) => { const q = u * u + v * v, y = (1 - q) / (1 + q); return o.set(u * (1 + y), y, v * (1 + y)); };
  for (let n = 0; n < A * A; n++) { const B = [], r = k => hs(k, 40 + n), hit = (x, y, z) => { let m = 0; for (const b of B) { const t = x * b[0] + y * b[1] + z * b[2], e = b[3] * b[3] - b[4] + t * t; if (e > 0) { const f = t + Math.sqrt(e); const h = Math.max(.08 - Math.abs(f - m), 0) / .08; m = Math.max(m, f) + h * h * .02 * (m > 0 ? 1 : 0); } } return m; };
    const add = (x, y, z, q) => B.push([x, y, z, q, x * x + y * y + z * z]), dir = V3(), bod = 6; add(0, .06, 0, .44); add(.05 * (r(1) - .5), .36 + .12 * r(2), .05, .33);
    for (let i = 0; i < bod; i++) { const a = i / bod * 6.283 + r(i) * .8, e = .36 + .24 * r(i + 20); add(Math.cos(a) * e, .02 + .1 * r(i + 30), Math.sin(a) * e * .8, .26 + .14 * r(i + 40)); }
    for (let i = 0; i < 3; i++) { const a = r(50) * 6.283 + i * 2.4, e = .14 + .22 * r(i + 55); add(Math.cos(a) * e, .34 + .36 * r(i + 60), Math.sin(a) * e, .23 + .10 * r(i + 65)); }
    for (const [cnt, lo, hi, k0] of [[40, .13, .22, 100], [110, .06, .11, 300]]) for (let i = 0; i < cnt; i++) { const y = -.02 + .98 * Math.pow(r(k0 + i * 3), .8), a = r(k0 + i * 3 + 1) * 6.283, s = Math.sqrt(1 - y * y); dir.set(Math.cos(a) * s, y, Math.sin(a) * s); const f = hit(dir.x, dir.y, dir.z), q = lerp(lo, hi, r(k0 + i * 3 + 2)); if (f > 0) add(dir.x * (f - q * .54), dir.y * (f - q * .54), dir.z * (f - q * .54), q); }
    const R = new Float32Array(S * S), uv = i => (i / (S - 1) * 2 - 1) * EDGE; /* ball by ball, each only over the patch of directions it can touch */
    for (const b of B) { const D = Math.sqrt(b[4]), y = b[1] / D, cu = b[0] / D / (1 + y), cv = b[2] / D / (1 + y), sn = b[3] / D, w = sn > .7 || y < -.3 ? 9 : Math.asin(sn) * (1 + cu * cu + cv * cv) * .8, to = q => (q / EDGE + 1) / 2 * (S - 1), i0 = Math.max(0, Math.floor(to(cu - w))), i1 = Math.min(S - 1, Math.ceil(to(cu + w))), j0 = Math.max(0, Math.floor(to(cv - w))), j1 = Math.min(S - 1, Math.ceil(to(cv + w)));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = uv(i), v = uv(j), q = u * u + v * v, yy = (1 - q) / (1 + q), t = (u * b[0] + v * b[2]) * (1 + yy) + yy * b[1], e = b[3] * b[3] - b[4] + t * t; if (e <= 0) continue; const f = t + Math.sqrt(e), k = j * S + i, m = R[k], h = Math.max(.08 - Math.abs(f - m), 0) / .08; if (f > 0) R[k] = Math.max(m, f) + (m > 0 ? h * h * .02 : 0); } }
    const wide = (q, src) => { let s = src; for (const h of [1, 0]) { const o = new Float32Array(S * S); for (let j = 0; j < S; j++) { const ix = i => { i = clamp(i, 0, S - 1); return h ? j * S + i : i * S + j; }; let sum = 0; for (let i = -q; i <= q; i++) sum += s[ix(i)]; for (let i = 0; i < S; i++) { o[ix(i)] = sum / (2 * q + 1); sum += s[ix(i + q + 1)] - s[ix(i - q)]; } } s = o; } return s; };
    const F = wide(1, wide(1, R)), w1 = wide(5, R), w2 = wide(16, R), P = (i, j, o) => { i = clamp(i, 0, S - 1); j = clamp(j, 0, S - 1); return dirAt(uv(i), uv(j), o).multiplyScalar(F[j * S + i]); }, p0 = V3(), p1 = V3(), q0 = V3(), q1 = V3(), ox = n % A * S, oy = (n / A | 0) * S;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { P(i + 1, j, p1).sub(P(i - 1, j, p0)); P(i, j + 1, q1).sub(P(i, j - 1, q0)); q1.cross(p1).normalize(); const k = ((oy + j) * W2 + ox + i) * 4, c = j * S + i; d[k] = clamp(F[c] / RM) * 255 + .5; d[k + 1] = (q1.x * .5 + .5) * 255; d[k + 2] = (q1.z * .5 + .5) * 255; d[k + 3] = clamp(.6 + (F[c] - w1[c]) * 4 + (F[c] - w2[c]) * 2.6) * 255; } }
  const tex = new T.DataTexture(d, W2, W2); tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 2; tex.needsUpdate = true;
  /* the net: rings round the top, bent into the cloud's shape on the chip */
  /* y holds how much to soften the picture: down to the net's own spacing, or single points stick out as corners */
  const build = (rings, seg, _, lod) => { const P = [0, lod, 0], ix = []; for (let i = 1; i <= rings; i++) for (let j = 0; j < seg; j++) { const a = (j + (i & 1) * .5) / seg * 6.28318, q = i / rings * 1.06; P.push(Math.cos(a) * q, lod, Math.sin(a) * q); }
    for (let j = 0; j < seg; j++) ix.push(0, 1 + (j + 1) % seg, 1 + j); for (let i = 1; i < rings; i++) for (let j = 0; j < seg; j++) { const a = 1 + (i - 1) * seg + j, b = 1 + (i - 1) * seg + (j + 1) % seg, c = a + seg, e = b + seg; if (i & 1) ix.push(a, b, e, a, e, c); else ix.push(a, b, c, b, e, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); return g; };

  /* ---- where they stand ---- */
  const low = Object.values(ISLES).filter(i => i && i.y < 95 && Number.isFinite(i.R)).map(i => ({ x: i.x, z: i.z, R: i.R, foot: i.y - i.R * 1.8 }));
  for (const c of cables) if (c.A && c.B && Math.min(c.A.y, c.B.y) < 95) { const n = Math.ceil(c.A.distanceTo(c.B) / 25); for (let i = 1; i < n; i++) { const u = i / n, y = lerp(c.A.y, c.B.y, u); low.push({ x: lerp(c.A.x, c.B.x, u), z: lerp(c.A.z, c.B.z, u), R: 4, foot: y - 14 }); } }
  const room = (x, z, r, h) => { let k = smooth(200, 330, Math.hypot(x, z) - r * .6); const qx = Math.max(80 - x, x - 570), qz = Math.max(-160 - z, z - 410), box = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0); k *= smooth(20, 170, box - r * .7);
    if (k > 0) for (const i of low) { const d = Math.hypot(i.x - x, i.z - z) - i.R - r; if (d < 60 && i.foot < -50 + h + 6) k *= smooth(0, 60, d); } return k; };
  /* they come in banks: a big one with smaller ones leaning on it, and calm floor between the banks */
  const H = [], put = (x, z, s, id) => H.push({ x, z, s, h: s * (.66 + .4 * hs(id, 8)), w: s * (1.05 + .45 * hs(id, 9)), a: hs(id, 10) * 6.283, seed: hs(id, 11) * 6.283 });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const id = j * N + i; if (hs(id, 4) > .9) continue; const x = (i + .1 + .8 * hs(id, 6)) * L / N, z = (j + .1 + .8 * hs(id, 7)) * L / N, s = 50 + 88 * Math.pow(hs(id, 5), 1.7), n = 1 + hs(id, 12) * 3.4 | 0, a0 = hs(id, 13) * 6.283; put(x, z, s, id);
    for (let k = 0; k < n; k++) { const q = id * 7 + k + 5000, f = .34 + .34 * hs(q, 1), a = a0 + (hs(q, 2) - .5) * 1.1 + (k & 1) * 3.1, e = s * (1.05 + .35 * k) ; put(x + Math.cos(a) * e, z + Math.sin(a) * e, s * f, q); } }
  const mat = new T.ShaderMaterial({ transparent: true, /* soft feet and edges: drawn far to near, before every other see-through thing */ uniforms: { ...U, uHeap: { value: tex }, uCrisp: U.uCrisp || { value: 0 } },
    vertexShader: `attribute vec2 seed; varying float vA; uniform sampler2D uHeap; varying vec3 vW, vD, vS; varying vec2 vU; varying float vY;
    void main(){ vec2 q = position.xz; float qq = dot(q, q), y = (1. - qq) / (1. + qq); vec3 dir = vec3(q.x * (1. + y), y, q.y * (1. + y)); float k = floor(fract(seed.x * 7.31) * 4.);
      vU = (vec2(mod(k, 2.), floor(k * .5)) + .5 + q / 2.24 * .996) * .5; vec3 p = dir * textureLod(uHeap, vU, position.y).r * 1.3; vY = p.y; vA = seed.y;
      vec4 w = instanceMatrix * vec4(p, 1.); vW = w.xyz; vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vD = normalize(mat3(instanceMatrix) * (dir / (vS * vS))); vS = vec3(instanceMatrix[0].x / vS.x, instanceMatrix[0].z / vS.x, vS.x / vS.y); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW, vD, vS; varying vec2 vU; varying float vY, vA; uniform sampler2D uHeap; uniform vec3 uCloudLit, uCloudDark; uniform float uCrisp; ${SKY}
    void main(){ vec3 v = vW - cameraPosition; float dist = length(v); v /= dist; vec4 t = texture2D(uHeap, vU); vec2 m = t.gb * 2. - 1.; float ny = sqrt(max(.02, 1. - dot(m, m))) * vS.z;
      vec3 n = normalize(vec3(vS.x * m.x - vS.y * m.y, ny, vS.y * m.x + vS.x * m.y)), big = normalize(vD), sun = normalize(uSun + vec3(0., .25, 0.));
      float up = smoothstep(.02, .55, vY), open = t.a, look = dot(n, -v), thin = pow(1. - max(look, 0.), 3.);
      float l = smoothstep(-.10, .95, dot(n, sun) * .55 + dot(big, sun) * .45) * smoothstep(.0, .68, open) * (.32 + .75 * smoothstep(.05, .85, vY));
      vec3 lit = uCloudLit * 1.16, dark = mix(uCloudDark, uCloudLit * vec3(.42, .54, .84), .6) * (.66 + .34 * up) * (.74 + .42 * open);
      vec3 c = mix(dark, lit, l); float back = pow(max(dot(v, uSun), 0.), 3.);
      c = mix(c, uCloudLit * 1.08, thin * .35 * up) + uSunCol * back * thin * .5 * up;
      float a = smoothstep(.0, .30, vY + (open - .6) * .22) * mix(1., smoothstep(-.05, .38, look + up * .12), smoothstep(.55, .15, dot(big, -v))); /* the foot thins out into the sea, the edges are never cut with a knife */
      float haze = (1. - exp(-pow(dist * .0019, 1.5))) * (1. - uCrisp * .7 * smoothstep(620., 140., dist)); haze *= 1. - .40 * up; /* tall tops stand out of the haze */
      c = mix(c, skyGrad(normalize(vec3(v.x, max(v.y, .012), v.z))), haze); gl_FragColor = vec4(c, a * vA); }` });
  const mk = (net, cap) => { const g = build(...net), m = new T.InstancedMesh(g, mat, cap), sd = new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2); sd.setUsage(T.DynamicDrawUsage); g.setAttribute('seed', sd); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.renderOrder = -50 + net[2]; m.userData.keep = 1; m.castShadow = m.receiveShadow = false; m.count = 1; m.setMatrixAt(0, new T.Matrix4().makeScale(0, 0, 0)); m.name = 'cloudheap'; scene.add(m); return m; };
  const near = mk([20, 48, 1, 1.4], 24), far = mk([12, 32, 0, 1.8], 90), fr = new T.Frustum(), pm = new T.Matrix4(), M = new T.Matrix4(), E = new T.Matrix4(), sp = new T.Sphere(), FLOOR = -50; let shown = 0; /* each is drawn once, empty, behind the title, so nothing is built for the graphics chip in play */
  /* one pass before each picture is drawn: who is in view */
  function fill(cam) { fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let a = 0, b = 0; const t = U.uTime.value, wx = -t * .9, wz = -t * .35, cx = cam.position.x, cz = cam.position.z, wrap = q => ((q % L) + L) % L - L / 2;
    for (const o of H) { o.px = wrap(o.x + wx); o.pz = wrap(o.z + wz); o.d = Math.hypot(o.px - cx, o.pz - cz); }
    /* standing in the yard he sees the sea as it always was; they come up as he flies out */ const out = Math.max(smooth(70, 150, Math.hypot(cx, cz)), smooth(35, 70, cam.position.y)); H.sort((p, q) => q.d - p.d);
    for (const o of H) { const x = o.px, z = o.pz, d = o.d, reach = Math.min(FAR, o.s * 11.5); if (!out || d > reach) continue; sp.center.set(x, FLOOR + o.h * .5, z); sp.radius = Math.max(o.w, o.h) * 1.25; if (!fr.intersectsSphere(sp)) continue;
      const k = smooth(.3, .7, room(x, z, o.w * .8, o.h * .9)) * smooth(L / 2, L / 2 - 150, Math.max(Math.abs(x), Math.abs(z))) * smooth(reach, reach * .8, d) * smooth(1.1, 1.7, Math.hypot(d / o.w, Math.max(0, cam.position.y - FLOOR) / o.h)) /* one he flies into opens up before he is in it */ * out; if (k < .02) continue; /* it thins away, it does not shrink: a shrunk heap sticks out of the sea as a sliver */ const m = d < NEAR && a < 24 ? near : far, i = m === near ? a++ : b < 90 ? b++ : -1; if (i < 0) continue;
      M.makeRotationY(o.a); E.makeScale(o.w, o.h, o.w); M.multiply(E); M.setPosition(x, FLOOR, z); m.setMatrixAt(i, M); m.geometry.attributes.seed.setXY(i, o.seed, k); }
near.visible = a > 0 || !shown; far.visible = b > 0 || !shown; shown |= typeof state !== 'undefined' && state.play; a = a || 1; b = b || 1; near.count = a; far.count = b; for (const m of [near, far]) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.seed.needsUpdate = true; } }
  CLOUDSEA.fill = fill; CLOUDSEA.near = near; CLOUDSEA.far = far; CLOUDSEA.H = H; CLOUDSEA.ms = performance.now() - T0;
  const rf = renderFrame; renderFrame = function () { camera.updateMatrixWorld(); fill(camera); return rf.apply(this, arguments); };
})();
