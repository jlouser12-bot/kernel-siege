// The cloud sea, second making (switch HELD.cloudsea). Banks of rounded cloud with sunlit tops and blue hollows, drawn on the same net of points
// as before: same mesh, same single draw, same drift. Off: nothing here runs and world.js draws its own sea.
// The old shader read its height picture nine times for each dot on the screen; this one reads four times, because the slopes and the
// hollows are worked out once here at load and stored beside the height.
//   red: height   green, blue: slope along x and z   alpha: how open to the sky the spot is (0 deep in a crease, 1 on a top)
// Near home and round the low sky at x 80..570 the height is exactly 20 m of the wide picture and 8 m of the fine one, the sum that sky works out
// for itself from `billow`, so its copy of the heights is refilled below. Everywhere else the banks also stand up into heaps (EXTRA).
(() => {
  const on = !!(window.HELD && HELD.cloudsea) && window.seaMesh && typeof billow !== 'undefined'; window.CLOUDSEA = { on: !!on }; if (!on) return;
  const T0 = performance.now(), S = 512, N2 = S * S, h = new Float32Array(N2), SL = 14;
  /* puffs: a ball of cloud in every cell of an n by n grid. Where two meet they run together softly (a sum of eighth powers), so the creases never look like cracks in rock */
  const puffs = (n, o) => { const f = new Float32Array(N2), px = [], py = [], pa = []; for (let i = 0; i < n * n; i++) { px.push(.12 + .76 * hash3(i, o, 11)); py.push(.12 + .76 * hash3(i, o, 12)); pa.push(.55 + .45 * hash3(i, o, 13)); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v); let m = 0;
      for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const k = (j + b + n) % n * n + (i + c + n) % n, q = i + c + px[k] - u, w = j + b + py[k] - v, e = q * q + w * w; if (e < 1) { let t = pa[k] * (1 - e) * (1 + .35 * e); t *= t; t *= t; m += t * t; } } f[y * S + x] = Math.pow(m, .125); } return f; };
  const soft = (n, o) => { const f = new Float32Array(N2), g = (i, j) => hash3((j + n) % n * n + (i + n) % n, o, 14), q = t => t * t * (3 - 2 * t); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v), a = q(u - i), b = q(v - j); f[y * S + x] = lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); } return f; };
  const where = soft(4, 1), A = puffs(5, 2), B = puffs(12, 3), D = puffs(29, 4); let mn = 9, mx = -9;
  for (let i = 0; i < N2; i++) { const bank = smooth(.22, .72, where[i]); h[i] = A[i] * (.35 + .65 * bank) * .66 + B[i] * (.45 + .55 * bank) * .30 + D[i] * (.25 + .75 * bank) * .05; mn = Math.min(mn, h[i]); mx = Math.max(mx, h[i]); }
  for (let i = 0; i < N2; i++) h[i] = (h[i] - mn) / (mx - mn);
  /* the spread of heights is kept like the old one's (most of it at 0.55 to 0.85), so what floats in it still sits right */
  for (let i = 0; i < N2; i++) h[i] = .20 + .80 * Math.pow(h[i], .80);
  const wide = (R, src) => { let s = src; for (const dx of [1, 0]) { const o = new Float32Array(N2); for (let j = 0; j < S; j++) { let sum = 0; const ix = i => dx ? j * S + (i + S) % S : (i + S) % S * S + j; for (let i = -R; i <= R; i++) sum += s[ix(i)]; for (let i = 0; i < S; i++) { o[ix(i)] = sum / (2 * R + 1); sum += s[ix(i + R + 1)] - s[ix(i - R)]; } } s = o; } return s; };
  const hs = wide(1, wide(2, h)) /* slopes are taken from a softened copy: soft puffs, no wrinkles */, w1 = wide(5, h), w2 = wide(17, h), d = new Uint8Array(N2 * 4), old = billow.image.data;
  /* `billow` itself stays as it was for the richer picture levels; only the copy in memory that others read heights from follows the new sea */
  billow.image = { data: old.slice(), width: S, height: S };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, k = i * 4, gx = (hs[y * S + (x + 1) % S] - hs[y * S + (x + S - 1) % S]) / 2, gz = (hs[(y + 1) % S * S + x] - hs[(y + S - 1) % S * S + x]) / 2;
    d[k] = clamp(h[i]) * 255; d[k + 1] = clamp(.5 + gx * SL) * 255 + .5; d[k + 2] = clamp(.5 + gz * SL) * 255 + .5; d[k + 3] = clamp(.55 + (hs[i] - w1[i]) * 3.2 + (hs[i] - w2[i]) * 1.5) * 255; old[k] = old[k + 1] = old[k + 2] = d[k]; }
  const t = new T.DataTexture(d, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;

  const HEAP = `uniform sampler2D uSea; uniform float uTime;
    /* where the banks may stand tall: only a little under home, not round the low sky, and not everywhere at once */
    float room(vec2 p){ float r = length(p); vec2 q = max(vec2(80., -160.) - p, p - vec2(570., 410.)); float box = length(max(q, 0.)) + min(max(q.x, q.y), 0.); vec2 w = p + vec2(uTime * .9, uTime * .35);
      float lot = .5 + .5 * sin(w.x * .0051 + 1.7 * sin(w.y * .0037 + 1.) + .6); return mix(.24, 1., smoothstep(115., 270., r)) * smoothstep(15., 190., box) * (.35 + .65 * lot); }
    const float TALL = 30.; /* bulging all the way down to a sharp foot, like a ball half sunk; a soft foot reads as a mountain */ float heap(float a){ float x = 1. - clamp((a - .56) * 2.8, 0., 1.); return 1. - x * x; }`;
  const m = seaMesh.material, crisp = U.uCrisp || { value: 0 };
  seaMesh.material = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, uSea: { value: t }, uCrisp: crisp, fogDensity: m.uniforms.fogDensity, fogColor: m.uniforms.fogColor },
    vertexShader: `varying vec3 vW; varying float vRoom; ${HEAP}
    void main(){ vec3 p = position; float r = length(p.xz), fade = smoothstep(1500., 500., r); vec2 w = vec2(uTime * .9, uTime * .35);
      float a = textureLod(uSea, (p.xz + w) / 430., 0.).r, b = textureLod(uSea, (p.xz + w * 1.6) / 150. + .37, 0.).r; float a3 = textureLod(uSea, (p.xz + w) / 430., 4.2).r, b3 = textureLod(uSea, (p.xz + w * 1.6) / 150. + .37, 5.4).r; /* the heaps are read softened to the net's own spacing, or single points would stick up as spikes */ vRoom = room(p.xz) * smoothstep(2150., 1250., r);
      p.y = -62. + (a * 20. + b * 8.) * fade + vRoom * heap(a3) * (TALL + 14. * b3); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 vW; varying float vRoom; uniform vec3 uCloudLit, uCloudDark; uniform float uCrisp; ${SKY} ${HEAP.replace('uniform float uTime;', '')}
    void main(){ vec2 p = vW.xz, w = vec2(uTime * .9, uTime * .35), sd = normalize(uSun.xz + 1e-4); vec3 v = vW - cameraPosition; float dist = length(v); v /= dist;
      vec4 a = texture2D(uSea, (p + w) / 430.), b = texture2D(uSea, (p + w * 1.6) / 150. + .37), f = texture2D(uSea, (p + w * 2.) / 47. + .11);
      float x = clamp((a.r - .56) * 2.8, 0., 1.), rise = vRoom * TALL * 5.6 * (1. - x) * step(.56, a.r); /* how fast the heap climbs as the wide height does */
      vec2 ga = (a.gb - .502) * (20. + rise) * 0.08505, gb = (b.gb - .502) * (8. + 26. * vRoom * heap(a.r)) * 0.24381, g = ga + gb / (1. + 1.6 * dot(ga, ga)) + (f.gb - .502) * 2. * 0.77812 * smoothstep(320., 40., dist); /* small puffs fade out on steep flanks, where they would stretch into ribs */
            g *= 1.1 + 2.7 * (1. - vRoom) * (1. - vRoom); vec3 n = normalize(vec3(-g.x, 1., -g.y)); /* low rollers are shaded as if steeper, or they would look flat */
      /* a taller bank standing between this spot and the sun shades it */
      float reach = 16. + 34. * vRoom, a2 = texture2D(uSea, (p + sd * reach + w) / 430.).r, up = uSun.y / max(length(uSun.xz), .2);
      float shade = smoothstep(0., 5. + 18. * vRoom, (a2 - a.r) * 20. + vRoom * TALL * (heap(a2) - heap(a.r)) - reach * up * .35);
      float wa = .30 + .32 * vRoom, open = clamp(a.a * wa + b.a * (1. - wa) + (f.a - .55) * .22 * smoothstep(400., 60., dist), 0., 1.), top = smoothstep(-55., -42. + 18. * vRoom, vW.y);
      float l = smoothstep(-.02, .95, dot(n, normalize(uSun + vec3(0., .15, 0.)))) * (1. - (.75 - .2 * vRoom) * shade) * (.30 + .70 * smoothstep(.25, .75, open)) * (.52 + .48 * top); l = mix(l, 1., .30 * top * open); /* cloud glows from inside: a bank in shade is still pale, which is what tells it from rock */
      vec3 c = mix(uCloudDark * (.50 + .70 * open * (.4 + .6 * top)), uCloudLit * (.80 + .20 * top), l);
      c *= mix(mix(vec3(.42, .53, .76), vec3(.63, .73, .90), vRoom), vec3(1.), smoothstep(.20, .70, open + .3 * (n.y - .9))); /* blue in the hollows, whatever the hour */
      c += uSunCol * pow(max(dot(v, uSun), 0.), 5.) * open * top * .12 * (1. - shade); /* light coming through the thin tops when he looks toward the sun */
      float haze = (1. - exp(-pow(dist * .0019, 1.5))) * (1. - uCrisp * .7 * smoothstep(620., 140., dist)); haze *= 1. - .35 * top * vRoom;
      c = mix(c, skyGrad(normalize(vec3(v.x, max(v.y, .012), v.z))), haze); gl_FragColor = vec4(c, 1.); }` });
  m.dispose();

  /* the same slicing as before, only the slices are taller now */
  const W = 44, g = seaMesh.geometry, all = g.index.count / 2 / W, fr = new T.Frustum(), pm = new T.Matrix4(), cor = []; for (let w = 0; w < W; w++) { const c = [[0, -63, 0], [0, -33, 0]]; for (const a of [w, w + 1]) for (const y of [-63, 22]) c.push([Math.cos(a / W * 6.28318) * 2215, y, Math.sin(a / W * 6.28318) * 2215]); cor.push(c); }
  seaMesh.onBeforeRender = (r, sc, cam) => { fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const see = cor.map(c => !fr.planes.some(p => c.every(q => p.normal.x * q[0] + p.normal.y * q[1] + p.normal.z * q[2] + p.constant < 0)));
    let best = 0, end = 0, n = 0; for (let k = 0; k < W * 2; k++) { if (see[k % W]) n = 0; else if (++n > best) { best = n; end = k + 1; } } best = Math.min(best, W); g.setDrawRange((end % W) * all, (W - best) * all); };
  CLOUDSEA.tex = t; CLOUDSEA.ms = performance.now() - T0; CLOUDSEA.h = h;
})();
