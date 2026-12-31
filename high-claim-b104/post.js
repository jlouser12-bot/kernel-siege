// Renderer and picture pipeline: soft contact shading, volumetric clouds, glow, light shafts, film grade.
const canvas = document.getElementById('view');
// Start the 3D view, trying gentler settings if the first ask is refused, and say exactly why if none work.
let glWhy = ''; canvas.addEventListener('webglcontextcreationerror', e => { glWhy = e.statusMessage || glWhy; });
const renderer = (() => {
  const tries = [{ powerPreference: 'high-performance' }, {}, { powerPreference: 'low-power' }, { failIfMajorPerformanceCaveat: false, depth: true }]; let err = '';
  for (const t of tries) { try { return new T.WebGLRenderer({ canvas, antialias: false, stencil: false, ...t }); } catch (e) { err = e.message || String(e); } }
  const probe = n => { try { return document.createElement('canvas').getContext(n) ? 'yes' : 'no'; } catch { return 'error'; } };
  throw new Error(`3D graphics would not start. ${/blocked|disabled/i.test(glWhy + err) ? 'The browser has switched 3D off for this site after an earlier crash: close the browser completely (on Xbox: Xbox button, highlight Edge, Menu, Quit), open it again and come back. ' : ''}${err} ${glWhy} [webgl2 on a spare canvas: ${probe('webgl2')}, webgl1: ${probe('webgl')}]`);
})();
renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.setPixelRatio(1); renderer.info.autoReset = false;
const camera = new T.PerspectiveCamera(50, 16 / 9, .25, 3000);
const sunLight = new T.DirectionalLight('#fff', 1); sunLight.castShadow = true; const sc = sunLight.shadow; sc.camera.near = 1; sc.camera.far = 240; Object.assign(sc.camera, { left: -34, right: 34, top: 34, bottom: -34 }); sc.camera.updateProjectionMatrix(); sc.bias = -.0004; sc.normalBias = .06; sc.radius = 2.2; scene.add(sunLight, sunLight.target);
const hemi = new T.HemisphereLight('#fff', '#fff', 1); scene.add(hemi);

const LEVELS = [
  { name: 'Lightest', h: 720, msaa: 0, shadow: 1024, ao: 0, vol: 0, bloom: .35, shaft: 12 },
  { name: 'Light', h: 1080, msaa: 0, shadow: 1024, ao: 0, vol: 0, bloom: .35, shaft: 12 }, // only sharper than Lightest: the levels above this one lost the 3D view on an Xbox
  { name: 'Sharp', h: 1440, msaa: 0, shadow: 1024, ao: 0, vol: 0, bloom: .35, shaft: 12 }, // as Light, drawn larger so a 4K screen stretches it less
  { name: 'Rich', h: 1440, msaa: 0, shadow: 1024, ao: 8, vol: 0, bloom: .35, shaft: 16 }, // adds soft contact shading where things meet
  { name: 'Rich clouds', h: 1440, msaa: 0, shadow: 1024, ao: 8, vol: 22, volScale: .33, bloom: .35, shaft: 16 }, // adds the drifting cloud layer you can fly through
  { name: 'Medium', h: 900, msaa: 2, shadow: 2048, ao: 6, vol: 22, volScale: .33, bloom: .5, shaft: 20 },
  { name: 'High', h: 1080, msaa: 4, shadow: 4096, ao: 10, vol: 40, volScale: .5, bloom: .5, shaft: 32 },
  { name: 'Ultra', h: 1440, msaa: 4, shadow: 4096, ao: 14, vol: 56, volScale: .5, bloom: .5, shaft: 40 },
  { name: 'Max 4K', h: 2160, msaa: 4, shadow: 4096, ao: 14, vol: 60, volScale: .4, bloom: .35, shaft: 40 },
];
const noise3 = (() => { const S = 48, d = new Uint8Array(S * S * S), h = new Float32Array(S * S * S); let mn = 9, mx = -9;
  [[4, .62], [9, .28], [16, .1]].forEach(([n, a], o) => { const P = new Float32Array(n * n * n * 3); for (let i = 0; i < P.length; i++) P[i] = hash3(i, o, 5); let k = 0; for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, k++) { const u = x / S * n, v = y / S * n, w = z / S * n, I = u | 0, J = v | 0, K = w | 0; let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const q = (((K + c + n) % n * n + (J + b + n) % n) * n + (I + e + n) % n) * 3, X = I + e + P[q] - u, Y = J + b + P[q + 1] - v, Z = K + c + P[q + 2] - w, D = X * X + Y * Y + Z * Z; if (D < m) m = D; } h[k] += a * (1 - Math.sqrt(m)); } });
  for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < h.length; i++) d[i] = (h[i] - mn) / (mx - mn) * 255;
  const t = new T.Data3DTexture(d, S, S, S); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();

const fsScene = new T.Scene(), fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQuad = new T.Mesh(new T.PlaneGeometry(2, 2)); fsQuad.frustumCulled = false; fsScene.add(fsQuad);
const P = { tScene: { value: null }, tDepth: { value: null }, tAO: { value: null }, tCloud: { value: null }, tHDR: { value: null }, tShaft: { value: null }, tBloom: { value: null }, uBloomK: { value: 0 }, uInvP: { value: new T.Matrix4() }, uProj: { value: new T.Matrix4() }, uCamW: { value: new T.Matrix4() }, uRes: { value: new T.Vector2() }, uLow: { value: new T.Vector2() }, uSunS: { value: V3() }, uExp: { value: 1 }, uN3: { value: noise3 }, uBil: { value: billow }, uCam: { value: V3() }, uFrame: { value: 0 }, uUseAO: { value: 0 }, uUseVol: { value: 0 }, uFade: { value: 1 }, uUp: { value: 1 } };
const pass = (frag, defines = {}) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, defines, uniforms: { ...U, ...P }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; precision highp sampler3D; varying vec2 vUv; uniform sampler2D tScene, tDepth, tAO, tCloud, tHDR, tShaft, tBloom, uBil; uniform float uBloomK; uniform mat4 uInvP, uProj, uCamW; uniform vec2 uRes, uLow; uniform vec3 uSunS, uCam; uniform float uExp, uFrame, uUseAO, uUseVol, uFade, uUp;
  vec3 vpos(vec2 uv, float d){ vec4 p = uInvP * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
  float lin(float d){ return ${(2 * 3000 * .25).toFixed(1)} / (3000.25 - (d * 2. - 1.) * 2999.75); }
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  ${frag}` });
const aoMat = pass(`void main(){ float d = textureLod(tDepth, vUv, 0.).r; if (d > .99999) { gl_FragColor = vec4(1.); return; } vec3 p = vpos(vUv, d); vec2 e = 1. / uRes;
  vec3 px = vpos(vUv + vec2(e.x, 0.), textureLod(tDepth, vUv + vec2(e.x, 0.), 0.).r) - p, mx = p - vpos(vUv - vec2(e.x, 0.), textureLod(tDepth, vUv - vec2(e.x, 0.), 0.).r), py = vpos(vUv + vec2(0., e.y), textureLod(tDepth, vUv + vec2(0., e.y), 0.).r) - p, my = p - vpos(vUv - vec2(0., e.y), textureLod(tDepth, vUv - vec2(0., e.y), 0.).r);
  vec3 n = normalize(cross(abs(px.z) < abs(mx.z) ? px : mx, abs(py.z) < abs(my.z) ? py : my)); float R = 1.5, a = ign(gl_FragCoord.xy) * 6.2831, occ = 0.;
  for (int i = 0; i < AO; i++) { float k = (float(i) + .5) / float(AO), ang = a + float(i) * 2.39996; vec2 o = vec2(cos(ang), sin(ang)) * sqrt(k) * R * uProj[1][1] * .5 / -p.z; o.x *= uRes.y / uRes.x; vec2 q = vUv + clamp(o, -.2, .2); vec3 v = vpos(q, textureLod(tDepth, q, 0.).r) - p; float l = dot(v, v); occ += max(dot(v, n) - .03 - .0015 * -p.z, 0.) / (sqrt(l) + .05) * smoothstep(R * R * 1.8, 0., l); }
  gl_FragColor = vec4(mix(1., clamp(1. - occ * 1.9 / float(AO), 0., 1.), smoothstep(160., 60., -p.z)), 0., 0., 1.); }`, { AO: 10 });
const volMat = pass(`uniform sampler3D uN3; uniform vec3 uCloudLit, uCloudDark; ${SKY}
  const float BOT = -52., TOP = 46.;
  float topAt(vec2 p){ float r = length(p - vec2(8., -10.)), b = textureLod(uBil, (p + vec2(uTime * 1.1, uTime * .5)) / 640. + .13, 0.).r; float far = smoothstep(62., 190., r); return mix(-36., -30., b) + smoothstep(.50, .97, b) * mix(12., 50., far); }
  float dens(vec3 p, bool fine){ float tp = topAt(p.xz), k = (tp - p.y) / 26.; if (k <= 0.) return 0.; vec3 q = p + vec3(uTime * 1.1, 0., uTime * .5); float n = textureLod(uN3, q * vec3(.0105, .014, .0105), 0.).r; if (fine) n = n * .74 + textureLod(uN3, q * .041 + uTime * .002, 0.).r * .30; return clamp((n - .86 + min(k, 1.) * .62) * 3.2, 0., 1.); }
  void main(){ float d = textureLod(tDepth, vUv, 0.).r; vec3 vp = vpos(vUv, d), rd = normalize(mat3(uCamW) * vpos(vUv, .5)), ro = uCam; float maxT = d > .99999 ? 900. : length(vp);
    float t0 = 2., t1 = min(maxT, 900.); if (ro.y > TOP) { if (rd.y >= -.001) { gl_FragColor = vec4(0., 0., 0., 1.); return; } t0 = max(t0, (TOP - ro.y) / rd.y); } else if (rd.y > .0005) t1 = min(t1, (TOP - ro.y) / rd.y); if (rd.y < -.0005) t1 = min(t1, (BOT - ro.y) / rd.y);
    float T = 1., t = t0; vec3 L = vec3(0.); float mu = max(dot(rd, uSun), 0.), ph = .75 + 1.1 * pow(mu, 6.) + 2.2 * pow(mu, 40.), j = ign(gl_FragCoord.xy); float tD = 0., wD = 0.; t += j * (2.5 + t * .035);
    for (int i = 0; i < VOL; i++) { if (t > t1 || T < .02) break; float st = (2.6 + t * .034) * STEPK; vec3 p = ro + rd * t; float de = dens(p, true);
      if (de > .01) { float sh = dens(p + uSun * 6., false) * .9 + dens(p + uSun * 15. + vec3(0., 2., 0.), false) * 1.1 + dens(p + uSun * 32. + vec3(0., 4., 0.), false) * .9; float lit = exp(-sh * 1.7) * .88 + exp(-sh * .35) * .12, pw = 1. - exp(-de * 3.); float hy = clamp((p.y + 45.) / 60., 0., 1.);
        vec3 c = uCloudDark * (.65 + .6 * hy) + uCloudLit * lit * mix(.6, 1., pw) * ph * .82; c = mix(c, skyGrad(normalize(vec3(rd.x, max(rd.y, .012), rd.z))), 1. - exp(-pow(t * .0026, 1.4))); float a = 1. - exp(-de * st * .13); L += T * a * c; tD += T * a * t; wD += T * a; T *= 1. - a; }
      t += st; }
    gl_FragColor = vec4(L, T); }`, { VOL: 40, STEPK: '1.0' });
const compMat = pass(`void main(){ vec4 s = texture2D(tScene, vUv); float d = texture2D(tDepth, vUv).r, z = lin(d); vec3 c = min(s.rgb, vec3(60.));
  float skyM = d > .99999 ? 1. : 0.;
  if (uUseAO > .5 && skyM < .5) { float a = 0., w = 0.; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 q = vUv + (vec2(x, y) - .5) * 2. / uRes; float k = 1. / (.02 + abs(lin(texture2D(tDepth, q).r) - z) / z * 12.); a += texture2D(tAO, q).r * k; w += k; } a /= w; float lum = dot(c, vec3(.3, .5, .2)); c *= mix(mix(vec3(a), vec3(1.), vec3(.08, .02, .12) * (1. - a)), vec3(1.), smoothstep(1.2, 3., lum)); }
  if (uUseVol > .5) { vec4 v = vec4(0.); float w = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 q = vUv + vec2(x, y) * .85 / uLow; float zq = lin(texture2D(tDepth, q).r), k = (x == 0 && y == 0 ? 1.4 : 1.) * (.0008 + smoothstep(.12, .0, abs(zq - z) / z)); v += texture2D(tCloud, q) * k; w += k; } v /= w; c = c * v.a + v.rgb; skyM *= v.a; }
  gl_FragColor = vec4(c, skyM); }`);
const shaftMat = pass(`uniform vec3 uSunCol; void main(){ vec2 dir = (uSunS.xy - vUv); float a = 0., k = 1., w = 0.; vec2 s = dir * .92 / float(SH), p = vUv + s * ign(gl_FragCoord.xy); for (int i = 0; i < SH; i++) { 
#ifdef DIRECT
    vec4 h = vec4(step(.99999, textureLod(tDepth, p, 0.).r));
#else
    vec4 h = textureLod(tHDR, p, 0.);
#endif
    vec2 g = (p - uSunS.xy) * vec2(uRes.x / uRes.y, 1.); a += h.a * k * exp(-dot(g, g) * 7.); w += k; k *= .965; p += s; } gl_FragColor = vec4(uSunCol * a / w * uSunS.z, 1.); }`, { SH: 32 });
const finMat = pass(`uniform float uNight; uniform vec3 uSunCol;
  vec3 aces(vec3 v){ v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * (a / b), 0., 1.); }
  float lum(vec3 c){ float l = dot(c, vec3(.299, .587, .114)); return l / (1. + l); }
  void main(){ vec2 e = 1. / uRes; vec3 c = texture2D(tHDR, vUv).rgb;
    // edge smoothing (FXAA): blends along contrasty edges so thin moving things such as grass shimmer less
    float lNW = lum(texture2D(tHDR, vUv + vec2(-e.x, -e.y)).rgb), lNE = lum(texture2D(tHDR, vUv + vec2(e.x, -e.y)).rgb), lSW = lum(texture2D(tHDR, vUv + vec2(-e.x, e.y)).rgb), lSE = lum(texture2D(tHDR, vUv + vec2(e.x, e.y)).rgb), lM = lum(c);
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
    float red = max((lNW + lNE + lSW + lSE) * .03125, .0078125), rcp = 1. / (min(abs(dir.x), abs(dir.y)) + red); dir = clamp(dir * rcp, vec2(-8.), vec2(8.)) * e;
    vec3 A = .5 * (texture2D(tHDR, vUv + dir * (1. / 3. - .5)).rgb + texture2D(tHDR, vUv + dir * (2. / 3. - .5)).rgb), B = A * .5 + .25 * (texture2D(tHDR, vUv - dir * .5).rgb + texture2D(tHDR, vUv + dir * .5).rgb); float lB = lum(B);
    if (lMax - lMin > max(.06, lMax * .2)) c = mix(c, (lB < lMin || lB > lMax) ? A : B, .75); // only real edges are touched, so flat areas stay crisp
    else { vec3 bl = (texture2D(tHDR, vUv + vec2(e.x, 0.)).rgb + texture2D(tHDR, vUv - vec2(e.x, 0.)).rgb + texture2D(tHDR, vUv + vec2(0., e.y)).rgb + texture2D(tHDR, vUv - vec2(0., e.y)).rgb) * .25; c = max(c + clamp(c - bl, -.12, .12) * mix(.35, .85, clamp(uUp - 1., 0., 1.)), 0.); }
    c += texture2D(tBloom, vUv).rgb * uBloomK; /* the glow is added here, in the last pass. It used to be blended back into the scene picture, which made one texture a source, then a target, then a source again inside a single frame */
    vec3 sh = vec3(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) sh += texture2D(tShaft, vUv + (vec2(x, y) - .5) * 5. / uRes).rgb * .25; c += sh * .055;
    c = aces(c * uExp * 1.32); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.13); c = mix(c, c * c * (3. - 2. * c), .16); c += vec3(.010, .0, .022) * (1. - l);
    c = pow(max(c, 0.), vec3(1. / 2.2)); c += (ign(gl_FragCoord.xy + uFrame * 5.588) - .5) / 160.; gl_FragColor = vec4(c * uFade, 1.); }`);

const rt = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
let RT = {}, level = -1, resScale = 1; const bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .16, .5, 1.45);
const deviceMax = renderer.capabilities.maxTextureSize;
function setLevel(i, scale) {
  try { void LEVELS; void RT; } catch { return; } /* 3D never started (the renderer could not be made), so there is nothing to size; without this the caller got a confusing second error */ if (scale === undefined) scale = resScale;
  level = clamp(i, 0, LEVELS.length - 1) | 0; resScale = scale; const L = LEVELS[level], asp = innerWidth / Math.max(1, innerHeight); let h = Math.round(L.h * scale), w = Math.round(h * asp); if (asp < 1) { w = Math.round(L.h * .62 * scale); h = Math.round(w / asp); }
  Object.values(RT).forEach(r => r.dispose()); const oh = Math.max(h, Math.min(Math.round((window.OUT || L.out || 0) * Math.min(scale, 1)), Math.round(innerHeight * devicePixelRatio))), ow = Math.round(w * oh / h); renderer.setSize(ow, oh, false); // `out`: the world is drawn at h lines and the last pass redraws it sharply at up to `out` lines, never more than the screen has
  P.uUp.value = oh / h; camera.aspect = asp; camera.fov = asp < 1 ? 64 : 50; camera.updateProjectionMatrix();
  const depth = new T.DepthTexture(w, h, T.UnsignedIntType); RT = { scene: rt(w, h, { depthBuffer: true, depthTexture: depth, samples: L.msaa }), shaft: rt(w / 4, h / 4) }; if (L.ao || L.vol || L.msaa) RT.hdr = rt(w, h); // the light levels work straight on the scene picture
  P.uRes.value.set(w, h); P.uUseAO.value = L.ao ? 1 : 0; P.uUseVol.value = L.vol ? 1 : 0;
  if (L.ao) { RT.ao = rt(w / 2, h / 2, { type: T.UnsignedByteType }); aoMat.defines.AO = L.ao; aoMat.needsUpdate = true; } if (L.vol) { RT.cloud = rt(w * L.volScale, h * L.volScale); P.uLow.value.set(RT.cloud.width, RT.cloud.height); volMat.defines.VOL = L.vol; volMat.defines.STEPK = (48 / L.vol).toFixed(2); volMat.needsUpdate = true; }
  shaftMat.defines.SH = L.shaft; if (L.ao || L.vol) delete shaftMat.defines.DIRECT; else shaftMat.defines.DIRECT = 1; shaftMat.needsUpdate = true; bloom.setSize(w * L.bloom, h * L.bloom); const sz = Math.min(L.shadow, deviceMax); if (sc.mapSize.x !== sz) { sc.mapSize.set(sz, sz); sc.map?.dispose(); sc.map = null; }
  window.motes.material.uniforms.uPx.value = h * .5;
}
function blit(m, target) { fsQuad.material = m; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
const sv = V3();
function renderFrame() {
  const L = LEVELS[level]; renderer.info.reset(); lampSync(); cullStep(); renderer.shadowMap.autoUpdate = false; const safe = window.SAFE_RUNG | 0; /* crash.js: after a lost picture one part is switched off for a while, to find which part the console cannot hold. 1 sun shafts, 2 glow, 4 shadows redrawn less often, 8 glow added in the last pass */ if (safe & 4 ? P.uFrame.value % 8 === 0 : (P.uFrame.value % 2 === 0 || L.shadow > 1024)) renderer.shadowMap.needsUpdate = true; // shadows redrawn every other frame on the light levels
  camera.updateMatrixWorld(); P.uInvP.value.copy(camera.projectionMatrixInverse); P.uProj.value.copy(camera.projectionMatrix); P.uCamW.value.copy(camera.matrixWorld); P.uCam.value.copy(camera.position); P.uFrame.value = (P.uFrame.value + 1) % 64;
  renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); P.tScene.value = RT.scene.texture; P.tDepth.value = RT.scene.depthTexture;
  if (L.ao) { blit(aoMat, RT.ao); P.tAO.value = RT.ao.texture; } if (L.vol) { blit(volMat, RT.cloud); P.tCloud.value = RT.cloud.texture; }
  const hdr = RT.hdr || RT.scene; if (RT.hdr) blit(compMat, RT.hdr); P.tHDR.value = hdr.texture;
  sv.copy(U.uSun.value).multiplyScalar(1000).add(camera.position).project(camera); const f = camera.getWorldDirection(V3()).dot(U.uSun.value); P.uSunS.value.set(sv.x * .5 + .5, sv.y * .5 + .5, smooth(.1, .5, f) * .62); if (f < .05) P.uSunS.value.set(.5, .5, 0); if (safe & 1) { if (renderFrame.dark !== RT.shaft) { P.uSunS.value.z = 0; blit(shaftMat, RT.shaft); renderFrame.dark = RT.shaft; } } else { blit(shaftMat, RT.shaft); renderFrame.dark = null; } P.tShaft.value = RT.shaft.texture;
  const inPlace = !(safe & 8) && !window.BLOOM_FIN; /* setting 8: the glow is added in the last pass and nothing is blended back into the scene picture */ bloom.blendMaterial.visible = inPlace; if (!(safe & 2)) bloom.render(renderer, null, hdr, 0, false); P.tBloom.value = bloom.renderTargetsHorizontal[0].texture; P.uBloomK.value = inPlace || safe & 2 ? 0 : 1; blit(finMat, null);
  if (probe.q && !probe.busy) probe.step();
}

/* ---------- small lights ----------
   Every lamp in the world used to be worked out for every pixel of every surface, lit or not, near or far. Now the
   lamps are only places and colours; three real lights are moved to whichever lamps matter most where you are. */
const LAMPS = { src: [], pool: [], scan: 0 };
for (let i = 0; i < 3; i++) { const l = new T.PointLight('#fff', 0, 10, 1.7); l.userData.lampPool = 1; l.k = 0; l.src = null; scene.add(l); LAMPS.pool.push(l); }
function lampStep(dt) {
  if (LAMPS.scan-- <= 0) { LAMPS.scan = 45; scene.traverse(o => { if (o.isPointLight && !o.userData.lampPool && !o.userData.lampSrc && !o.children.length && !o.castShadow) { o.userData.lampSrc = 1; let vis = o.visible; Object.defineProperty(o, 'visible', { get: () => false, set: v => { vis = v; }, configurable: true }); o.lampOn = () => vis; o.wp = V3(); LAMPS.src.push(o); } }); }
  const ref = typeof state !== 'undefined' && state.play ? hero.pos : camera.position, top = [];
  for (const s of LAMPS.src) { s.sc = 0; if (!s.lampOn() || !(s.intensity > 0)) continue; let p = s.parent, ok = true; for (; p && p !== scene; p = p.parent) if (!p.visible) { ok = false; break; } if (!ok || p !== scene) continue;
    s.getWorldPosition(s.wp); const reach = s.distance || 30; s.sc = s.intensity * clamp(1 - (s.wp.distanceTo(ref) - reach) / 45); if (s.sc > 0) top.push(s); }
  top.sort((a, b) => b.sc - a.sc); top.length = Math.min(top.length, LAMPS.pool.length);
  for (const l of LAMPS.pool) { const keep = l.src && top.includes(l.src); l.k = clamp(l.k + (keep ? dt : -dt) * 5); if (!keep && l.k <= 0) l.src = null; }
  for (const s of top) if (!LAMPS.pool.some(l => l.src === s)) { const free = LAMPS.pool.find(l => !l.src); if (free) { free.src = s; free.k = 0; } }
  lampSync();
}
function lampSync() { for (const l of LAMPS.pool) { const s = l.src; if (s) { if (s.parent) s.getWorldPosition(s.wp); l.position.copy(s.wp); l.color.copy(s.color); l.distance = s.distance; l.decay = s.decay; l.intensity = s.intensity * l.k; } else l.intensity = 0; } }
tick.push((t, dt) => lampStep(dt));

/* ---------- far and tiny things ----------
   The console is held back by how many separate things are drawn, not by how big the picture is. Anything that would cover
   only a few pixels (a workbench bar 300 m away, a post on another sky) is skipped until it is big enough to see. */
/* ---------- shared corners ----------
   Nearly every shape in the world was stored as loose triangles: each corner written out again for every triangle that
   touches it, three to six times over. weld() keeps one copy of each distinct corner (same place, same shading, same
   colour, bit for bit) and lets the triangles point at it. The picture is exactly the same; the shapes take a fraction
   of the memory and the graphics chip has far fewer corners to work through. */
const WELD = { ok: new WeakSet(), done: new WeakSet(), bytes0: 0, bytes1: 0, n: 0, ms: 0 };
function weld(g) {
  if (WELD.done.has(g)) return 0; WELD.done.add(g); if (g.index || !g.attributes.position || Object.keys(g.morphAttributes).length || g.userData.noWeld) return 0;
  const names = Object.keys(g.attributes), at = names.map(k => g.attributes[k]), n = at[0].count; if (n < 96 || n % 3) return 0;
  for (const a of at) if (!(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.version > 0 || a.usage !== T.StaticDrawUsage || a.count !== n) return 0; /* anything already rewritten once is being animated: leave it alone */
  const views = at.map(a => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length)), sizes = at.map(a => a.itemSize), na = at.length;
  let cap = 1024; while (cap < n * 2) cap <<= 1; const mask = cap - 1, table = new Int32Array(cap).fill(-1), first = new Uint32Array(n), idx = new Uint32Array(n); let u = 0;
  for (let i = 0; i < n; i++) {
    let h = 2166136261; for (let k = 0; k < na; k++) { const v = views[k], sz = sizes[k], o = i * sz; for (let c = 0; c < sz; c++) h = Math.imul(h ^ v[o + c], 16777619); }
    let s = (h ^ (h >>> 15)) & mask, hit = -1;
    for (;;) { const t = table[s]; if (t < 0) break; const j = first[t]; let same = true; for (let k = 0; k < na && same; k++) { const v = views[k], sz = sizes[k], oi = i * sz, oj = j * sz; for (let c = 0; c < sz; c++) if (v[oi + c] !== v[oj + c]) { same = false; break; } } if (same) { hit = t; break; } s = (s + 1) & mask; }
    if (hit < 0) { table[s] = u; first[u] = i; hit = u++; } idx[i] = hit;
  }
  if (u > n * .8) return 0; let b0 = 0, b1 = 0;
  names.forEach((k, q) => { const a = at[q], sz = a.itemSize, out = new Float32Array(u * sz), src = a.array; for (let t = 0; t < u; t++) { const o = first[t] * sz; for (let c = 0; c < sz; c++) out[t * sz + c] = src[o + c]; } b0 += src.byteLength; b1 += out.byteLength; if (window.WELD_DEBUG) (WELD.old ||= []).push([a, k, n]); const nb = new T.BufferAttribute(out, sz, a.normalized); nb.name = a.name; g.setAttribute(k, nb); });
  const ix = u < 65536 ? new Uint16Array(idx) : idx; g.setIndex(new T.BufferAttribute(ix, 1)); WELD.ok.add(g); b1 += ix.byteLength; WELD.bytes0 += b0; WELD.bytes1 += b1; WELD.n++; return b0 - b1;
}
const POOLS = [];
function poolStep() { for (const o of POOLS) { const a = o.instanceMatrix.array, n = o.count; let live = false; for (let i = 0; i < n; i++) if (a[i * 16] !== 0 || a[i * 16 + 5] !== 0 || a[i * 16 + 10] !== 0) { live = true; break; } const m = o.layers.mask; if (m === 1 || m === 32) o.layers.mask = live ? 1 : 32; } }
/* ---------- long roads in pieces ----------
   A whole road of islands was one shape hundreds of metres long. Any glimpse of its outer edge, even behind a hill, drew
   all of it, shadows included. The biggest are cut into neighbourhoods about 60 m across, so only the ones in view are drawn.
   Not a triangle is moved or changed. window.NO_CUT = 1 turns it off; userData.noCut opts a mesh out. */
const CUT = { n: 0, made: 0 };
function cutLong() { if (window.NO_CUT) return; const uses = new Map(), pick = []; scene.traverse(o => { if (o.isMesh && o.geometry) uses.set(o.geometry, (uses.get(o.geometry) || 0) + 1); });
  scene.traverse(o => { const g = o.geometry, m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g || g.index || o.children.length || o.userData.keep || o.userData.noCut || o.frustumCulled === false || uses.get(g) > 1 || !m || !m.isMeshLambertMaterial || m.transparent || m === MAT.land || Object.keys(g.morphAttributes).length || g.drawRange.start || g.drawRange.count !== Infinity) return;
    const at = Object.values(g.attributes), n = g.attributes.position.count; if (n < 7500 || n % 3 || at.some(a => !(a.array instanceof Float32Array) || a.version > 0 || a.usage !== T.StaticDrawUsage || a.count !== n)) return; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > 60) pick.push(o); });
  for (const o of pick) { const g = o.geometry, p = g.attributes.position, cells = new Map(); for (let i = 0; i < p.count; i += 3) { const k = Math.floor((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 180) + '_' + Math.floor((p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 180) + (p.getY(i) < -1000 ? '_lost' : ''); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(i); } if (cells.size < 2) continue;
    let first = true; for (const c of cells.values()) { const q = new T.BufferGeometry(); for (const name in g.attributes) { const a = g.attributes[name], s = a.itemSize, out = new Float32Array(c.length * 3 * s); c.forEach((i, j) => out.set(a.array.subarray(i * s, (i + 3) * s), j * 3 * s)); q.setAttribute(name, new T.BufferAttribute(out, s, a.normalized)); } CUT.made++;
      if (first) { first = false; o.geometry = q; continue; } const m = new T.Mesh(q, o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.customDepthMaterial = o.customDepthMaterial; m.matrixAutoUpdate = false; o.add(m); } g.dispose(); CUT.n++; } }
function weldScene() { cutLong(); if (window.NO_WELD) return; const t0 = performance.now(); scene.traverse(o => { if (!o.isMesh || !o.geometry || o.isSkinnedMesh) return; weld(o.geometry);
    /* solid, never-changing shapes that had been told to draw even when off screen (the cables between islands) are skipped off screen like everything else */
    if (o.frustumCulled === false && !o.isInstancedMesh && !o.userData.keep && WELD.ok.has(o.geometry) && o.material.isMeshLambertMaterial && !o.material.transparent && !window.NO_REFRUSTUM) { o.geometry.computeBoundingSphere(); o.frustumCulled = true; }
    /* pools of sparks and puffs: drawn in full every frame even with nothing alive in them. They are skipped while every piece is shrunk to nothing */
    if (o.isInstancedMesh && o.frustumCulled === false && !o.userData.keep && o.instanceMatrix.usage === T.DynamicDrawUsage && o.count >= 32) POOLS.push(o); }); WELD.ms += performance.now() - t0; }
const CULL = { list: [], scan: 0, sp: new T.Sphere(), flip: 0 };
function cullStep() {
  if (CULL.scan-- <= 0) { CULL.scan = 90; CULL.list.length = 0; if (!WELD.first) { WELD.first = 1; weldScene(); } scene.traverse(o => { if (!(o.isMesh || o.isLine || o.isPoints) || o.frustumCulled === false || o.userData.keep) return; const m = o.material; if (m && !Array.isArray(m) && m.transparent && m.side === T.DoubleSide && !m.forceSinglePass) m.forceSinglePass = true; /* see-through two-sided things were drawn twice, with a costly re-setup each time */ if (!o.userData.cs) { o.userData.cs = 1; if (CULL.ran && o.geometry) ADMIT.ok.add(o.geometry); /* something made during play (a dropped chunk, a new prop) has usually been on screen already: it must not blink out to wait its turn */ } CULL.list.push(o); }); CULL.ran = 1; }
  const cp = camera.position, k = RT.scene.height / Math.tan(camera.fov * Math.PI / 360), sp = CULL.sp, l = CULL.list; CULL.flip ^= 1; const jump = !CULL.cp || CULL.cp.distanceToSquared(cp) > 64 || CULL.scan === 90; (CULL.cp || (CULL.cp = new T.Vector3())).copy(cp); /* after a jump (respawn, fast travel, a fresh scan) everything is checked at once, so the world never shows a frame late */
  for (let i = jump ? 0 : CULL.flip; i < l.length; i += jump ? 1 : 2) { const o = l[i], mask = o.layers.mask; if (mask !== 1 && mask !== 32) continue;
    let bs = o.boundingSphere; if (!bs) { if (o.isInstancedMesh) { o.computeBoundingSphere(); bs = o.boundingSphere; } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); bs = g.boundingSphere; } } if (!bs) continue;
    sp.copy(bs).applyMatrix4(o.matrixWorld); const d = sp.center.distanceTo(cp), px = sp.radius * k / Math.max(d - sp.radius, .5), m = o.material;
    const thr = m && m.transparent ? 14 : 7 + (window.CULLK || 20) * (1 - Math.exp(-Math.pow(d * .0026, 1.35))), hide = px < (mask === 32 ? thr * 1.2 : thr); // things half lost in distance can be a little bigger before they are skipped
    if (o.isInstancedMesh && !window.NO_FARSWAP) { const g = o.geometry, edge = d - sp.radius; if (g.userData.far && edge > 240) { o.userData.nearGeo = g; o.geometry = g.userData.far; } else if (o.userData.nearGeo && edge < 200) { o.geometry = o.userData.nearGeo; o.userData.nearGeo = null; } } /* a far batch of trees wears the light shape of the same trees */
    if (!hide && o.geometry && !ADMIT.ok.has(o.geometry)) { /* a shape the graphics chip has not been given yet waits its turn, nearest first */ if (!o.userData.wait) { o.userData.wait = 1; ADMIT.pend.push(o); } if (mask !== 32) o.layers.mask = 32; continue; }
    if (hide !== (mask === 32)) o.layers.mask = hide ? 32 : 1; }
  admitStep(cp, k); poolStep();
}
/* ---------- loading in turns ----------
   Handing the graphics chip every island in one frame is what stalled the console for a second or more right after
   loading. New shapes now join a few megabytes per frame, nearest first, so the load is spread over about a second and
   later vistas arrive over a frame or two. window.ADMIT_MB sets the megabytes per frame (0 = no limit). */
const ADMIT = { ok: new WeakSet(), pend: [], fr: new T.Frustum(), m: new T.Matrix4(), sp: new T.Sphere(), size: new WeakMap() };
function geoBytes(g) { let b = ADMIT.size.get(g); if (b === undefined) { b = 0; for (const k in g.attributes) b += g.attributes[k].array.byteLength; if (g.index) b += g.index.array.byteLength; ADMIT.size.set(g, b); } return b; }
function admitStep(cp, k) {
  const P0 = ADMIT.pend; if (!P0.length) return; const lim = window.ADMIT_MB === undefined ? 2.5 : +window.ADMIT_MB, sp = ADMIT.sp; ADMIT.fr.setFromProjectionMatrix(ADMIT.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const c = []; for (let i = P0.length - 1; i >= 0; i--) { const o = P0[i]; if (!o.parent || ADMIT.ok.has(o.geometry)) { o.userData.wait = 0; P0[i] = P0[P0.length - 1]; P0.pop(); continue; } const bs = o.boundingSphere || o.geometry.boundingSphere; if (!bs) continue; sp.copy(bs).applyMatrix4(o.matrixWorld); const d = sp.center.distanceTo(cp); let v = d - sp.radius < 60 || ADMIT.fr.intersectsSphere(sp); /* near things are made ready even behind him, so a quick turn shows no gaps */ for (let p = o; v && p; p = p.parent) if (!p.visible) v = false; if (v) c.push([d - sp.radius, o]); }
  c.sort((x, y) => x[0] - y[0]); let left = lim ? lim * 1e6 : Infinity; for (const [d, o] of c) { if (ADMIT.ok.has(o.geometry)) { if (o.layers.mask === 32) o.layers.mask = 1; continue; } const b = geoBytes(o.geometry); if (left < b && left < lim * 1e6 && d > 45) break; /* what is right around him never waits */ left -= b; ADMIT.ok.add(o.geometry); if (o.layers.mask === 32) o.layers.mask = 1; }
}

/* ---------- power probe ----------
   Once per picture level, while you stand still, the game spends about two seconds timing each part of the picture on
   this very device and keeps the numbers in the save. That shows where the power really goes instead of guessing. */
const PROBE_V = 2;
const probe = { wait: 0, q: null, res: null, busy: false,
  time(fn, K = 5) { const gl = renderer.getContext(), px = new Uint8Array(4), sync = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    fn(); sync(); const t0 = performance.now(); for (let i = 0; i < K; i++) fn(); const t1 = performance.now(); sync(); const t2 = performance.now(); return [+((t2 - t0) / K).toFixed(2), +((t1 - t0) / K).toFixed(2)]; },
  start() {
    const L = LEVELS[level], gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), hdr = RT.hdr || RT.scene, r = this.res = { v: PROBE_V, at: Date.now(), build: window.BUILD, level: L.name, w: canvas.width, h: canvas.height, css: [innerWidth, innerHeight], dpr: devicePixelRatio, scr: [screen.width, screen.height], tris: renderer.info.render.triangles, calls: renderer.info.render.calls, fps: typeof fps !== 'undefined' ? [Math.round(1000 / fps.avg), Math.round(1000 / (fps.worst || fps.avg))] : 0, gpu: dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)).slice(0, 90) : '', ua: navigator.userAgent.slice(0, 160), pos: hero.pos.toArray().map(Math.round), t: {} };
    const sceneTo = (target, sh) => () => { renderer.shadowMap.needsUpdate = !!sh; renderer.setRenderTarget(target); renderer.render(scene, camera); };
    const hide = (pick, fn) => () => { const l = []; scene.traverse(o => { if (o.visible && pick(o)) { l.push(o); o.visible = false; } }); try { return this.time(fn); } finally { for (const o of l) o.visible = true; } };
    const inst = (...m) => o => o.isInstancedMesh && m.includes(o.material), plain = sceneTo(RT.scene, 0);
    this.q = [
      ['full', () => this.time(() => renderFrame(), 6)],
      ['scene', () => this.time(sceneTo(RT.scene, 1))],
      ['sceneNoShadowDraw', () => this.time(plain)],
      ['noGrass', hide(inst(MAT.grass), plain)],
      ['noPlants', hide(inst(MAT.grass, MAT.plant, MAT.leaf), plain)],
      ['noSea', hide(o => o === window.seaMesh, plain)],
      ['noSky', hide(o => o === sky, plain)],
      ['flat', () => { const m = this.flatMat ||= new T.MeshBasicMaterial({ vertexColors: true, fog: false }); scene.overrideMaterial = m; try { return this.time(plain); } finally { scene.overrideMaterial = null; } }],
      ['half', () => { const w = RT.scene.width >> 1, h = RT.scene.height >> 1, t = rt(w, h, { depthBuffer: true, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); try { return this.time(sceneTo(t, 0)); } finally { t.dispose(); } }],
      ['shaft', () => this.time(() => blit(shaftMat, RT.shaft))],
      ['bloom', () => this.time(() => bloom.render(renderer, null, hdr, 0, false))],
      ['fin', () => this.time(() => blit(finMat, null))],
      ['finBig', () => { const t = rt(RT.scene.width * 1.5, RT.scene.height * 1.5, { type: T.UnsignedByteType }); try { return this.time(() => blit(finMat, t)); } finally { t.dispose(); } }],
    ];
    if (typeof toast === 'function') toast('Measuring the picture for a moment…', 3500);
  },
  step() { // one part per frame, so the page never hangs for long
    if (this.busy || !this.q) return; this.busy = true; const [name, fn] = this.q.shift();
    try { this.res.t[name] = fn(); } catch (e) { this.res.t[name] = 'err ' + String(e.message || e).slice(0, 60); }
    renderer.shadowMap.needsUpdate = true; this.busy = false;
    if (!this.q.length) { this.q = null; try { (S.probe ||= {})[this.res.level] = this.res; Save.dirty = true; } catch { } if (typeof fps !== 'undefined') fps.reset(); }
  },
  watch(dt) { // start only in calm play, once per picture level
    if (!window.PROBE) { this.wait = 0; return; } /* measuring is off: both console readings are in (S.probe). Set window.PROBE = 1 and raise PROBE_V to measure again */
    if (this.q || typeof S === 'undefined' || !S || state.freeze || !state.play || state.panel || !hero.grounded || state.falling || state.t < 25 || (S.probe && S.probe[LEVELS[level].name] && S.probe[LEVELS[level].name].v === PROBE_V)) { this.wait = 0; return; }
    this.wait = hero.vel.lengthSq() < .04 ? this.wait + dt : 0; if (this.wait > 4) { this.wait = 0; this.start(); }
  } };
tick.push((t, dt) => probe.watch(dt));
/* hand the graphics context back the moment the page goes away (an update reloads it), so the next page is not asked to make a second one while this one is still alive */
addEventListener('pagehide', e => { if (e.persisted) return; window.LEAVING = true; try { canvas.addEventListener('webglcontextlost', ev => { ev.stopImmediatePropagation(); }, true); /* this loss is ours, not a crash: keep it away from the crash guard and the crash log */ Object.values(RT).forEach(r => r.dispose()); renderer.dispose(); renderer.forceContextLoss(); } catch { } });
