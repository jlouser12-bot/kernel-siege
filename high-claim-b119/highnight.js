/* highnight.js: the night sky up high. Loads after moods.js.
   1. No edges. Three hard lines ran across the night sky: where the band of stars began at eye level, where the soft green arc's
      upper half was switched on in one step, and where the far rim of the cloud sea met the sky below it. All three are gone.
   2. Over the frost crown the flat green arc becomes three tall folded curtains of light in the north, one drawing in all.
      The folds are worked out on the graphics chip; nothing is sent to it but the time and how strong the light is.
   3. Stars of three sizes, steadier than before, clearer the higher he is.
   Switch: HELD.highnight, read once at load. 0 leaves everything as it was. */
const HIGHNIGHT = (() => {
  if (!(window.HELD && HELD.highnight) || typeof sky === 'undefined' || !sky.material) return null;
  const M = sky.material, N = { amt: 0, own: 0, missed: [] }; let f = M.fragmentShader;
  const swap = (a, b) => { if (f.includes(a)) f = f.replace(a, b); else { N.missed.push(a.slice(0, 40)); console.warn('highnight: sky line not found', a.slice(0, 40)); } };
  /* below eye level the dome shows exactly what the far cloud sea fades to, so its rim cannot be seen */
  swap('vec3 c = skyGrad(d);', 'vec3 c = skyGrad(normalize(vec3(d.x, max(d.y, .012), d.z)));');
  /* everything that belongs to the night comes up from nothing at eye level instead of starting there */
  swap('if (st > .002) {', 'float low = smoothstep(.0, .17, d.y); st *= low; if (st > .002) {');
  swap('c += uNight * mw *', 'c += low * uNight * mw *');
  if (f.includes('step(0., ba)')) { swap('exp(-(ba - .1) * (ba - .1) * 30.) * step(0., ba)', 'exp(-(ba - .1) * (ba - .1) * 30.) * smoothstep(-.16, .12, ba)'); swap('c += uBand * (', 'c += low * uBand * ('); }
  /* three sizes, by the same number that already picks which spots hold a star: most small, a few middling, one in fourteen large with a soft rim. The small ones breathe a little, the large ones are steady */
  swap('float star = smoothstep(.32, .0, length(fract(q) - .5)) * step(.992, h) * (.5 + .5 * sin(uTime * (1. + h * 3.) + h * 900.));',
    `float hs = fract(h * 5171.), big = step(.93, hs), mid = step(.72, hs) - big, sl = length(fract(q) - .5);
        float star = step(.992, h) * (smoothstep(.26 + .11 * mid + .2 * big, 0., sl) * (1. + .5 * mid + 1.1 * big)) * (.8 + .2 * sin(uTime * (.4 + hs) + h * 900.) * (1. - big));`);
  M.fragmentShader = f; M.needsUpdate = true;

  /* ----- the curtains ----- */
  const SH = 3, SEG = 260, ROW = 5, n = SH * (SEG + 1) * (ROW + 1), pos = new Float32Array(n * 3), ix = []; let k = 0;
  for (let s = 0; s < SH; s++) for (let i = 0; i <= SEG; i++) for (let r = 0; r <= ROW; r++) { const a = k++; pos[a * 3] = i / SEG; pos[a * 3 + 1] = Math.pow(r / ROW, 1.5); pos[a * 3 + 2] = s; if (i < SEG && r < ROW) { const b = a + ROW + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ix); g.boundingSphere = new T.Sphere(V3(), 1e6);
  const uK = { value: 0 }, uOwn = { value: 0 }; /* uOwn 1: the light he is given at the very end stands all round the sky, one sheet to each third of it, instead of all in the north */
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    uniforms: { uTime: U.uTime, uK, uOwn, uCir: M.uniforms.uCir },
    vertexShader: `uniform float uTime, uOwn; varying vec3 vC; varying float vI; varying vec4 vP;
    // where a sheet stands, seen from above: a long line across the north that folds back on itself here and there
    vec2 path(float u, float s){ float t = uTime * .016, a = u * 6.2832; float w = sin(a * 1.15 + s * 2.3 + t) * .5 + .5;
      float x = (u - .5) * (2700. - s * 260.) + sin(a * 2.6 + s * 1.9 + t * 1.7) * (90. + 130. * w) + (s - 1.) * 210.;
      float z = -1050. - s * 240. - cos(u * 3.1416 - 1.5708) * 260. + 220. * (u - .5) * (s - 1.) + cos(a * 2.6 + s * 1.9 + .9 + t * 1.7) * (80. + 120. * w) + sin(a * 5.7 - t * 2.3 + s) * 26.;
      float c = cos(s * 2.0944 * uOwn), d = sin(s * 2.0944 * uOwn); return vec2(c * x - d * z, d * x + c * z); }
    void main(){ float u = position.x, v = position.y, s = position.z; vec2 p = path(u, s); vP = vec4(p / 1000., (path(u + .002, s) - path(u - .002, s)) / 10.);
      float D = length(p), foot = D * (.085 + .045 * s) + 34. * sin(u * 9. + uTime * .021 + s * 2.) , tall = D * (.36 + .07 * sin(u * 7. + s * 1.7 - uTime * .013));
      vI = smoothstep(.02, .36, u) * smoothstep(.98, .64, u) * (s < .5 ? 1. : s < 1.5 ? .74 : .5);
      vC = vec3(u, v, s); gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + vec3(p.x + v * 60., foot + v * tall, p.y), 1.); }`,
    fragmentShader: `uniform sampler2D uCir; uniform float uTime, uK; varying vec3 vC; varying float vI; varying vec4 vP;
    void main(){ float u = vC.x, v = vC.y; vec2 tn = normalize(vP.zw), vw = normalize(vP.xy);
      float edge = abs(tn.x * vw.y - tn.y * vw.x), fold = min(1.35, .8 / (edge + .3)) * smoothstep(.02, .75, edge * edge); // brighter towards a fold, and nothing at the very line where the sheet turns, so no fold has a hard side

      float broad = texture2D(uCir, vec2(u * .55 + vC.z * .31 + uTime * .0007, vC.z * .27 + uTime * .0011)).r, ray = texture2D(uCir, vec2(u * 3.1 + vC.z * .43 - uTime * .0012, v * .035 + uTime * .0016 + vC.z * .2)).r;
      broad = smoothstep(.3, .68, broad); ray = .35 + 1.1 * smoothstep(.3, .75, ray);
      float w = v + (1. - broad) * .05, up = smoothstep(0., .13, w - .03) * exp(-w * (4.6 - 2.2 * broad)) * smoothstep(1., .55, v);
      vec3 col = mix(vec3(.10, .40, .25), vec3(.045, .22, .30), smoothstep(.05, .4, v)); col = mix(col, vec3(.16, .09, .34), smoothstep(.28, .8, v));
      gl_FragColor = vec4(col * up * ray * (.25 + .75 * broad) * vI * fold * uK, 0.); }` });
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.userData.keep = true; m.userData.own = 1; m.renderOrder = -6; m.visible = false; m.name = 'highnight'; scene.add(m); N.mesh = m;

  /* ----- the ribbon that hangs over the light ledge, close by: the same light instead of a flat strip with cut ends (game.js moves it, as before) ----- */
  scene.traverse(o => { const q = o.isMesh && o.geometry && o.geometry.parameters; if (N.rib || !q || q.width !== 46 || q.height !== 7 || !o.material || o.material.blending !== T.AdditiveBlending) return; N.rib = o; });
  if (N.rib) { const o = N.rib; o.userData.own = 1; o.geometry.boundingSphere = new T.Sphere(V3(0, 5, 0), 36); /* it stands taller than its shape says */
    o.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uTime: U.uTime, uNight: U.uNight, uCir: M.uniforms.uCir },
      vertexShader: `varying vec2 vU; varying vec3 vN, vR; void main(){ vU = uv; vec3 p = position; p.y = -3.5 + uv.y * 17.; float a = uv.x; vec3 tn = normalize(vec3(46., 0., cos(a * 9.) * 27. + cos(a * 23.) * 18.4)); vec4 w = modelMatrix * vec4(p, 1.); vN = mat3(modelMatrix) * vec3(-tn.z, 0., tn.x); vR = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uCir; uniform float uTime, uNight; varying vec2 vU; varying vec3 vN, vR;
      void main(){ float u = vU.x, v = vU.y, ray = .4 + 1. * smoothstep(.3, .75, texture2D(uCir, vec2(u * 1.7 - uTime * .0015, v * .03 + uTime * .002)).r), foot = .16 * texture2D(uCir, vec2(u * .8 + uTime * .001, .4)).r;
        float ve = dot(normalize(vR.xz), normalize(vN.xz)), w = max(v - foot, 0.), up = smoothstep(0., .16, w) * exp(-w * 3.6) * smoothstep(1., .5, v) * smoothstep(0., .22, u) * smoothstep(1., .78, u) * smoothstep(0., .3, ve * ve);
        vec3 col = mix(vec3(.10, .40, .25), vec3(.05, .22, .32), smoothstep(.05, .45, v)); col = mix(col, vec3(.16, .09, .34), smoothstep(.3, .85, v)); gl_FragColor = vec4(col * up * ray * (.12 + .95 * uNight) * smoothstep(10., 34., length(vR)), 0.); }` }); }

  /* straight after moods.js: its arc's strength (sky and hour already in it) becomes the curtains' strength, and the arc itself is put away */
  tick.push(() => {
    const B = U.uBand && U.uBand.value; N.amt = B ? Math.min(1, B.y / .15) : 0; if (B && N.amt) B.set(0, 0, 0); N.amt *= N.amt * (3 - 2 * N.amt); /* not before the dusk is over */
    uOwn.value = N.own > 0 ? 1 : 0; N.amt = Math.max(N.amt, N.own);
    m.visible = N.amt > .004; uK.value = N.amt * 2.3;
    if (typeof hero !== 'undefined' && hero.pos && state.play && U.uStarK) U.uStarK.value.x *= 1 + .5 * clamp((hero.pos.y - 40) / 260);
    if (N.amt > .004 && typeof hemi !== 'undefined') { const b = N.amt * (.8 + .2 * Math.sin(U.uTime.value * .11)); hemi.color.r += b * .002; hemi.color.g += b * .022; hemi.color.b += b * .014; } /* the snow catches a little of it */
  });
  return N;
})();
