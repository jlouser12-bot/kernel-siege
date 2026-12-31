/* ---------- steam: the steam of sky 5 (switch HELD.steam) ----------
   The hot spring, the steam shelves and cocks, the Blowhole and the Cauldron used grey see-through balls that covered him. With the
   switch on, each ball is only a place and a size (an empty object the old code moves as before), and all of them together are
   drawn as one set of soft, curling wisps: thin at birth, wide and thin at the end, lit by the sky and warmed by the lantern,
   gone close to the camera and between the camera and him. One draw for all of it instead of one a ball. */
const STEAM = (() => {
  if (!(window.HELD && HELD.steam)) return null;
  const N = 160, L = [], geo = new T.InstancedBufferGeometry(), A = new Float32Array(N * 4), B = new Float32Array(N * 3);
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.instanceCount = 0;
  const aP = new T.InstancedBufferAttribute(A, 4), aL = new T.InstancedBufferAttribute(B, 3); aP.setUsage(T.DynamicDrawUsage); aL.setUsage(T.DynamicDrawUsage); geo.setAttribute('at', aP); geo.setAttribute('look', aL);
  /* soft noise that repeats, drawn once at load */
  const S_ = 64, px = new Uint8Array(S_ * S_ * 4), g = (x, y, n, s) => { const f = (a, b) => hash2(((a % n) + n) % n + s * 17, ((b % n) + n) % n + s * 31), i = Math.floor(x * n), j = Math.floor(y * n), u = x * n - i, v = y * n - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(f(i, j), f(i + 1, j), su), lerp(f(i, j + 1), f(i + 1, j + 1), su), sv); }, hash2 = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
  for (let j = 0; j < S_; j++) for (let i = 0; i < S_; i++) { const x = i / S_, y = j / S_, o = (j * S_ + i) * 4; px[o] = 255 * (g(x, y, 4, 1) * .55 + g(x, y, 8, 2) * .3 + g(x, y, 16, 3) * .15); px[o + 1] = 255 * (g(x, y, 5, 4) * .6 + g(x, y, 10, 5) * .4); px[o + 3] = 255; }
  const tex = new T.DataTexture(px, S_, S_, T.RGBAFormat); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uTex: { value: tex }, uLamp: { value: C('#ffc987') } },
    vertexShader: `attribute vec4 at; attribute vec3 look; varying vec2 vP; varying vec4 vC; varying vec2 vS; varying float vF; uniform vec3 uHero, uAmb, uSunCol, uLamp; uniform float uNight;
      void main(){ vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(0., 1., 0.); vec3 p = at.xyz + r * position.x * at.w * .85 + u * position.y * at.w * 1.1; vP = position.xy; vS = vec2(look.x * 7.3, look.x * 3.1); vF = look.y;
      vec3 c = cameraPosition, h = uHero + vec3(0., .9, 0.) - c; float t = clamp(dot(at.xyz - c, h) / dot(h, h), 0., 1.3); float off = length(at.xyz - c - h * t) - at.w * .55; float see = 1. - (1. - smoothstep(.1, 1.3, off)) * (1. - smoothstep(1.02, 1.3, t)) * (look.z > .5 ? .55 : .93);
      float a = smoothstep(0., .18, look.y) * (1. - smoothstep(mix(.45, .75, look.z), 1., look.y)) * see * smoothstep(2.2, 5., length(at.xyz - c));
      float lamp = uNight * exp(-dot(at.xyz - uHero, at.xyz - uHero) * .08); vC = vec4(min(vec3(.96), uAmb * .62 + uSunCol * .3) * mix(1., .8, uNight) + uLamp * lamp * .3 + look.z * uNight * vec3(.2, .22, .24), a * smoothstep(-.1, .1, look.y + .1) * (look.z > .5 ? 1. : .92)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 vP; varying vec4 vC; varying vec2 vS; varying float vF; uniform sampler2D uTex; uniform float uTime;
      void main(){ vec2 q = vP; float w = texture2D(uTex, q * .16 + vS + vec2(0., -uTime * .05)).g - .5; q.x += w * .9; float n = texture2D(uTex, q * vec2(.3, .2) + vS.yx + vec2(w * .15, -uTime * .09)).r; float r = length(q * vec2(1.08, .95)); float m = 1. - smoothstep(.1, .95, r + (n - .5) * .9); float body = smoothstep(.26 + vF * .14, .72, n + (1. - r) * .32);
      float edge = 1. - smoothstep(.8, 1., max(abs(vP.x), abs(vP.y))); float a = m * mix(.35, 1., body) * vC.a * edge; if (a < .012) discard; gl_FragColor = vec4(vC.rgb * (.88 + .16 * n + .05 * vP.y), a); }` });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.keep = true; mesh.visible = false; mesh.renderOrder = 2; mesh.name = 'steam'; scene.add(mesh);
  /* one wisp: r its size at scale 1, s0 to s1 the scales it is born and gone at; hard = a jet he must see coming */
  function make(r, s0, s1, hard = false, wide = 1.9) { const o = new T.Object3D(); o.visible = false; L.push({ o, r: r * wide, s0, s1, hard: hard ? 1 : 0, k: hash2(L.length, 3) }); return o; }
  /* the pool of the hot spring: slow wisps that rise from the water */
  function spring(parent, x, y, z) { const W = Array.from({ length: 9 }, (_, i) => { const o = make(.62, .5, 1.7); parent.add(o); return { o, f: i / 9, a: i * 2.4, r: .4 + (i % 3) * .75 }; }); tick.push(t => { for (const w of W) { const f = (t * .13 + w.f) % 1; w.o.visible = true; w.o.position.set(x + Math.cos(w.a) * w.r + f * .4, y + .1 + f * 2.6, z + Math.sin(w.a) * w.r + f * .2); w.o.scale.setScalar(.5 + f * 1.2); } }); }
  /* no grass or flowers standing in hot water: the plants inside the two pools are folded away once, on the title */
  const weed = () => { const P = [[ISLES.frost3, 2.75], [ISLES.frostn7, 4.75]].filter(q => q[0]).map(([i, r]) => [i.group.position, r]), M = V3(); let n = 0; scene.updateMatrixWorld(); scene.traverse(o => { if (!o.isInstancedMesh || o.material !== MAT.grass && o.material !== MAT.plant) return; const a = o.instanceMatrix.array; let hit = 0; for (let i = 0; i < o.instanceMatrix.count; i++) { const k = i * 16; M.set(a[k + 12], a[k + 13], a[k + 14]).applyMatrix4(o.matrixWorld); for (const [c, r] of P) if (Math.abs(M.x - c.x) < r && Math.hypot(M.x - c.x, M.z - c.z) < r && Math.abs(M.y - c.y) < 4) { for (const q of [0, 1, 2, 4, 5, 6, 8, 9, 10]) a[k + q] = 0; hit++; } } if (hit) { o.instanceMatrix.needsUpdate = true; n += hit; } }); return n; };
  const V = new T.Vector3(); let weeded = null;
  tick.push(() => { if (weeded === null) weeded = weed(); let n = 0; const c = typeof camera === 'undefined' ? null : camera.position; if (c && S && state.play) for (const q of L) { const o = q.o; if (!o.visible || n >= N || (o.parent && !o.parent.visible)) continue; const p = o.position, d = V.subVectors(p, c).lengthSq(); if (d > 14400) continue; const s = o.scale.x; A[n * 4] = p.x; A[n * 4 + 1] = p.y; A[n * 4 + 2] = p.z; A[n * 4 + 3] = q.r * s; B[n * 3] = q.k; B[n * 3 + 1] = clamp((s - q.s0) / (q.s1 - q.s0), q.hard ? .12 : 0, 1); B[n * 3 + 2] = q.hard; n++; }
    geo.instanceCount = n; mesh.visible = n > 0; if (n) { for (const a of [aP, aL]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); } aP.needsUpdate = aL.needsUpdate = true; } });
  return { make, spring, mesh, L, get weeded() { return weeded; } };
})();
