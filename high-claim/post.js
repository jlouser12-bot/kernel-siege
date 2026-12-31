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
  [[4, .62], [9, .28], [16, .1]].forEach(([n, a], o) => { const P = new Float32Array(n * n * n * 3); for (let i = 0; i < P.length; i++) P[i] = hash3(i, o, 5); let k = 0; for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, k++) { const u = x / S * n, v = y / S * n, w = z / S * n, I = u | 0, J = v | 0, K = w | 0; let m = 9;
    for (let c = -1; c < 2; c++) { const Kc = K + c, fz = Kc - w, far = c < 0 ? -fz - 1 : c > 0 ? fz : 0; if (far > 0 && far * far > m) continue; /* a whole row of spots further off than the nearest one so far cannot win */ const kq = (Kc < 0 ? Kc + n : Kc >= n ? Kc - n : Kc) * n;
      for (let b = -1; b < 2; b++) { const Jb = J + b, jq = (kq + (Jb < 0 ? Jb + n : Jb >= n ? Jb - n : Jb)) * n; for (let e = -1; e < 2; e++) { const Ie = I + e, q = (jq + (Ie < 0 ? Ie + n : Ie >= n ? Ie - n : Ie)) * 3, X = Ie + P[q] - u, Y = Jb + P[q + 1] - v, Z = Kc + P[q + 2] - w, D = X * X + Y * Y + Z * Z; if (D < m) m = D; } } } h[k] += a * (1 - Math.sqrt(m)); } });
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
  const L = LEVELS[level]; renderer.info.reset(); lampSync(); shadeAim(); cullStep(); renderer.shadowMap.autoUpdate = false; const safe = window.SAFE_RUNG | 0; /* crash.js: after a lost picture one part is switched off for a while, to find which part the console cannot hold. 1 sun shafts, 2 glow, 4 shadows redrawn less often, 8 glow added in the last pass */ if (safe & 4 ? P.uFrame.value % 8 === 0 : (P.uFrame.value % 2 === 0 || L.shadow > 1024)) renderer.shadowMap.needsUpdate = true; // shadows redrawn every other frame on the light levels
  camera.updateMatrixWorld(); if (!renderer.shadowMap.needsUpdate && shvJump()) renderer.shadowMap.needsUpdate = true; P.uInvP.value.copy(camera.projectionMatrixInverse); P.uProj.value.copy(camera.projectionMatrix); P.uCamW.value.copy(camera.matrixWorld); P.uCam.value.copy(camera.position); P.uFrame.value = (P.uFrame.value + 1) % 64;
  renderer.setRenderTarget(RT.scene); shjEnd(); SHV.game = true; try { renderer.render(scene, camera); } finally { SHV.game = false; shjEnd(); } shjStep(); P.tScene.value = RT.scene.texture; P.tDepth.value = RT.scene.depthTexture;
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
  let cap = 1024; while (cap < n * 2) cap <<= 1; const mask = cap - 1, table = new Int32Array(cap).fill(-1), first = new Uint32Array(n), idx = new Uint32Array(n); let u = 0, W = 0; for (const z of sizes) W += z;
  const all = new Uint32Array(n * W); { let q = 0; for (let k = 0; k < na; k++) { const v = views[k], sz = sizes[k]; for (let i = 0, o = q, r = 0; i < n; i++, o += W) for (let c = 0; c < sz; c++) all[o + c] = v[r++]; q += sz; } } /* a corner's numbers side by side: quicker to compare than hopping between four lists */
  for (let i = 0; i < n; i++) {
    const o = i * W; let h = 2166136261; for (let c = 0; c < W; c++) h = Math.imul(h ^ all[o + c], 16777619);
    let s = (h ^ (h >>> 15)) & mask, hit = -1;
    for (;;) { const t = table[s]; if (t < 0) break; const p = first[t] * W; let c = 0; while (c < W && all[o + c] === all[p + c]) c++; if (c === W) { hit = t; break; } s = (s + 1) & mask; }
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
/* ---------- his shadow on the upper skies (held: HELD.heroshade) ----------
   main.js aims the shadow square a quarter of the way back toward home and at half his height. On the home island that
   keeps the yard in the square. Away from home it slides the square off him: from the crystal heights up he stood at its
   edge or outside it, so he, Skye and the things beside him cast no sun shadow while the square was still being drawn
   somewhere he could not see. With the switch on the square is centred on him once he is away from the home island; on
   the home island it is aimed exactly as before (the change comes in between 38 and 70 m from the middle of the yard).
   Same square, same size, same shadow picture, nothing new to draw with. */
const SHADE = !!(window.HELD && HELD.heroshade);
/* Up high the square looked 120 m past him down the sun's line, so whole islands of the sky below were drawn into the
   shadow picture, though a thing below him can only shade what lies lower still. Away from home it
   looks SHADE_REACH m past him instead. Only the list of what is drawn gets shorter; the picture's own depth scale stays. */
const SHADE_REACH = 40; let shadeK = 0;
function shadeReach(fr) { if (!shadeK || window.NO_REACH) return; const s = U.uSun.value; for (const p of fr.planes) if (p.normal.dot(s) > .99) p.constant -= (120 - (window.REACH || SHADE_REACH)) * shadeK; }
function shadeAim() { if (!SHADE || window.NO_SHADE || typeof state === 'undefined' || !state.play) return; const h = U.uHero.value, d = Math.hypot(h.x - 2, h.y, h.z + 4); shadeK = 0; if (d <= 38) return; let k = Math.min(1, (d - 38) / 32); k = k * k * (3 - 2 * k); shadeK = k;
  const s = 68 / sc.mapSize.x * 4, a = .75 + .25 * k, tp = sunLight.target.position; tp.set(Math.round((2 + (h.x - 2) * a) / s) * s, Math.round(h.y * (.5 + .5 * k) / s) * s, Math.round((-4 + (h.z + 4) * a) / s) * s); sunLight.position.copy(tp).addScaledVector(U.uSun.value, 120); }
/* ---------- still things joined for the shadow ----------
   The shadow picture is drawn again on every second frame, one draw for every piece near him: in the yard about 220
   on top of the 290 of the view. A draw costs the console the same however small the piece is, and in the shadow
   picture colour, light and material do not matter, only the shape. So two kinds of piece are joined, for the shadow
   picture only, once they have stood unchanged near him for four seconds:
   - plain things that never move (machines, buildings, rocks, fences): their shapes are copied, already put in place,
     into one joined shape per square of 34 m;
   - small groups of the same tree or plant (they were split into groups of ten or fewer so the VIEW can leave out
     those behind him): the groups of one kind in a square become one group. It uses the same shape and the same
     shadow material, so it sways exactly as before.
   The view itself is untouched: the joined shapes are in the scene only while the shadow is drawn.
   The shadow is the same: same triangles, same places, same front and back rule, same sway. Before every shadow each
   joined piece is checked (place, shape, count, shown or hidden, material); the moment one differs its joined shape
   is thrown away and the pieces are drawn one by one as before, on that same frame. A piece that changed after being
   joined has to stand still four times longer each time before it is joined again (up to four minutes). The hero, Skye, carts, anything on bones, and plain things with a cut-out
   picture or their own shadow material are never joined.
   Cost: the copies hold corners and triangles only (no colours, no normals), about 2 MB in the yard, and are freed
   30 s after he has left; the joined groups hold only places (a few kB). No new picture, no larger shadow, no new
   shader. window.NO_SHJ = 1 switches it off. */
const SHJ = { rec: new WeakMap(), chunks: [], cells: new Map(), wait: new Map(), hot: [], job: null, more: '', pass: 0, root: new T.Group(), end: new T.Mesh(), mats: {}, f32: new Float32Array(3), tab: new Int32Array(1 << 17), map: new Uint32Array(8192), sp: new T.Sphere(), stat: { built: 0, dropped: 0, why: {} }, CELL: 34, STILL: 120, FREE: 900, PER: 24000 };
SHJ.u32 = new Uint32Array(SHJ.f32.buffer); SHJ.root.name = 'shadowjoin'; SHJ.root.visible = false; SHJ.root.matrixAutoUpdate = false; SHJ.root.matrixWorldAutoUpdate = false; SHJ.root.raycast = () => {}; SHJ.end.castShadow = true; SHJ.end.raycast = () => {}; SHJ.root.add(SHJ.end);
function shjMat(o) { const m = o.material; return m.seeOf || m; } /* seethru.js lends a piece another material while one picture is drawn: its shadow is the same, so it stays joined */
function shjSide(m) { return m.shadowSide !== null ? m.shadowSide : m.side === T.FrontSide ? T.BackSide : m.side === T.BackSide ? T.FrontSide : T.DoubleSide; }
function shjMatOk(m) { return m.visible === true && !m.alphaMap && !(m.map && m.alphaTest > 0) && !m.displacementMap && m.wireframe !== true && !(m.clippingPlanes && m.clippingPlanes.length); }
function shjUnit(e) { return e[0] === 1 && e[1] === 0 && e[2] === 0 && e[4] === 0 && e[5] === 1 && e[6] === 0 && e[8] === 0 && e[9] === 0 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0; }
function shjNew(o) { /* a record for a piece that may be joined, or 0 for one that never is */
  let r = 0; const g = o.geometry, m = shjMat(o); if (o.isMesh === true && o.isSkinnedMesh !== true && o.isBatchedMesh !== true && !Array.isArray(m) && g && g.attributes.position !== undefined && !(o.userData && o.userData.noJoin) && !(g.morphAttributes && g.morphAttributes.position) && o.parent !== SHJ.root) {
    let ok; if (o.isInstancedMesh === true) { ok = o.instanceMatrix.usage === T.StaticDrawUsage && o.instanceMatrix.count <= 64 && !o.morphTexture; if (ok) for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute === true) ok = false; }
    else { const a = g.attributes.position; ok = o.customDepthMaterial === undefined && a.isInterleavedBufferAttribute !== true && a.array instanceof Float32Array && a.itemSize === 3 && a.normalized !== true && a.count >= 3 && a.count <= 30000; }
    if (ok) r = { o, inst: o.isInstancedMesh === true, geo: null, pv: 0, iv: 0, cnt: 0, mat: null, cdm: undefined, side: 0, e: new Float64Array(12), since: 0, seen: -9, strikes: 0, flick: 0, q: 0, chunk: null, key: '' }; }
  SHJ.rec.set(o, r); return r; }
function shjSnap(r) { const o = r.o, g = o.geometry, e = o.matrixWorld.elements, s = r.e; r.geo = g; r.mat = shjMat(o); r.cdm = o.customDepthMaterial; if (r.inst) { r.pv = o.instanceMatrix.version; r.iv = o.instanceColor ? o.instanceColor.version : -1; r.cnt = o.count; } else { r.pv = g.attributes.position.version; r.iv = g.index ? g.index.version : -1; r.side = shjSide(r.mat); }
  s[0] = e[0]; s[1] = e[1]; s[2] = e[2]; s[3] = e[4]; s[4] = e[5]; s[5] = e[6]; s[6] = e[8]; s[7] = e[9]; s[8] = e[10]; s[9] = e[12]; s[10] = e[13]; s[11] = e[14]; }
function shjSame(r) { /* is the piece still exactly as it was when copied */
  const o = r.o, g = o.geometry, m = shjMat(o); if (g !== r.geo || m !== r.mat || o.customDepthMaterial !== r.cdm || o.castShadow !== true || o.frustumCulled !== true || o.layers.mask !== 1 || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
  if (r.inst) { if (o.count !== r.cnt || o.instanceMatrix.version !== r.pv || (o.instanceColor ? o.instanceColor.version : -1) !== r.iv || m.visible !== true) return false; }
  else { const a = g.attributes.position; if (a === undefined || a.version !== r.pv || (g.index ? g.index.version : -1) !== r.iv || !shjMatOk(m) || shjSide(m) !== r.side) return false; }
  const e = o.matrixWorld.elements, s = r.e; return s[0] === e[0] && s[1] === e[1] && s[2] === e[2] && s[3] === e[4] && s[4] === e[5] && s[5] === e[6] && s[6] === e[8] && s[7] === e[9] && s[8] === e[10] && s[9] === e[12] && s[10] === e[13] && s[11] === e[14]; }
function shjFit(r) { /* may it be joined as it is now */ const o = r.o; return r.inst ? o.count > 0 && o.material.visible === true && shjUnit(o.matrixWorld.elements) : shjMatOk(shjMat(o)); }
function shjLive(o) { for (let p = o; p !== scene; p = p.parent) if (p === null || p.visible !== true) return false; return true; }
function shjDrop(c, why) { const i = SHJ.chunks.indexOf(c); if (i >= 0) SHJ.chunks.splice(i, 1); const l = SHJ.cells.get(c.key); if (l) { const j = l.indexOf(c); if (j >= 0) l.splice(j, 1); if (!l.length) SHJ.cells.delete(c.key); } SHJ.root.remove(c.mesh); if (c.inst) c.mesh.dispose(); else c.mesh.geometry.dispose(); /* a joined group shares its shape with the game: only its own list of places is freed */ for (const r of c.recs) { r.chunk = null; r.since = SHJ.pass; r.seen = -9; } SHJ.stat.dropped++; SHJ.stat.why[why] = (SHJ.stat.why[why] || 0) + 1; }
function shjOff() { while (SHJ.chunks.length) shjDrop(SHJ.chunks[0], 'off'); SHJ.job = null; for (const l of SHJ.wait.values()) for (const r of l) r.q = 0; SHJ.wait.clear(); SHJ.hot.length = 0; }
function shjBegin() { /* at the start of every shadow picture: check every joined shape, then put them in the scene for this picture only */
  SHJ.pass++; const P_ = SHJ.pass, fr = sc._frustum; shadeReach(fr);
  for (let i = SHJ.chunks.length - 1; i >= 0; i--) { const c = SHJ.chunks[i]; let bad = null, hid = null; for (const r of c.recs) { if (!shjLive(r.o)) { hid = r; break; } if (!shjSame(r)) { bad = r; break; } }
    const near = fr.intersectsObject(c.mesh); /* a change while he is away (a far tree swapping to its plain shape, a far island hidden) is no mark against the piece */ if (bad) { if (near) bad.strikes++; shjDrop(c, 'changed'); continue; } if (hid) { if (near) hid.flick++; shjDrop(c, 'hidden'); continue; } if (near) c.last = P_; else if (P_ - c.last > SHJ.FREE) shjDrop(c, 'left'); }
  const R = SHJ.root, ch = R.children, k = ch.indexOf(SHJ.end); if (k !== ch.length - 1) { ch.splice(k, 1); ch.push(SHJ.end); } /* the marker stays last: when the shadow reaches it, all joined shapes have been drawn */
  if (R.parent !== scene) { scene.children.push(R); R.parent = scene; } R.visible = true; }
function shjEnd() { const R = SHJ.root; R.visible = false; if (R.parent === null) return; const ch = R.parent.children, i = ch.lastIndexOf(R); if (i >= 0) ch.splice(i, 1); R.parent = null; }
/* ---------- only shadows he can see ----------
   A piece throws its shadow along the sunlight. Slide the ball round a piece from where it stands to the end of the shadow
   square: when that whole path stays outside the picture, no shadow of it can be seen, so it is left out of this shadow
   picture. The picture on the screen is the same dot for dot. The view is taken a little wider (6 degrees and 1.5 m) because a shadow
   picture serves two frames; if the camera jumps further than that in between, the shadow is drawn again at once.
   Pieces left out are still followed, so the joined shapes are made and kept as before. window.NO_SHV = 1 switches it off. */
const SHV = { on: false, p: new Float64Array(15), c: new T.Vector3(), q: new T.Vector3(), l: new T.Vector3(), d: new T.Vector3(), r: new T.Vector3(), u: new T.Vector3(), f: new T.Vector3(), f0: new T.Vector3(), c0: new T.Vector3(), has: false, out: 0, kept: 0 };
function shvAim() { /* at the start of a shadow picture: the five sides of the view, all through the camera */
  const V = SHV, e = camera.matrixWorld.elements; V.out = V.kept = 0; V.on = false; if (window.NO_SHV || !SHV.game || !camera.isPerspectiveCamera || camera.view && camera.view.enabled) return;
  V.r.set(e[0], e[1], e[2]).normalize(); V.u.set(e[4], e[5], e[6]).normalize(); V.f.set(-e[8], -e[9], -e[10]).normalize(); V.c.set(e[12], e[13], e[14]); V.f0.copy(V.f); V.c0.copy(V.c); V.has = true;
  const t = 1 / camera.projectionMatrix.elements[5], h = Math.atan(1 / camera.projectionMatrix.elements[0]) + .105, v = Math.atan(t) + .105, sh = Math.sin(h), ch = Math.cos(h), sv = Math.sin(v), cv = Math.cos(v), P = V.p; let i = 0;
  for (const [a, w, b] of [[sh, V.r, -ch], [sh, V.r, ch], [sv, V.u, -cv], [sv, V.u, cv], [1, V.r, 0]]) { P[i++] = V.f.x * a + w.x * b; P[i++] = V.f.y * a + w.y * b; P[i++] = V.f.z * a + w.z * b; }
  V.l.setFromMatrixPosition(sunLight.matrixWorld); V.d.setFromMatrixPosition(sunLight.target.matrixWorld).sub(V.l).normalize(); V.on = true; }
function shvSees(o) { const V = SHV; if (!V.on) return true; const bs = o.boundingSphere || o.geometry.boundingSphere; if (!bs) return true; const q = V.q.copy(bs.center).applyMatrix4(o.matrixWorld), r = bs.radius * o.matrixWorld.getMaxScaleOnAxis() + (o.isSkinnedMesh ? 5.5 : 1.5), d = V.d, P = V.p;
  const L = Math.max(0, sc.camera.far - ((q.x - V.l.x) * d.x + (q.y - V.l.y) * d.y + (q.z - V.l.z) * d.z)) + r; q.sub(V.c);
  for (let i = 0; i < 15; i += 3) { const a = P[i] * q.x + P[i + 1] * q.y + P[i + 2] * q.z, b = (P[i] * d.x + P[i + 1] * d.y + P[i + 2] * d.z) * L; if (a + (b > 0 ? b : 0) < -r) { V.out++; return false; } }
  V.kept++; return true; }
function shvJump() { /* has the camera left what the last shadow picture was made for */ const V = SHV; if (!V.has || !V.on) return false; const e = camera.matrixWorld.elements; return Math.hypot(e[12] - V.c0.x, e[13] - V.c0.y, e[14] - V.c0.z) > 1.4 || -(e[8] * V.f0.x + e[9] * V.f0.y + e[10] * V.f0.z) < .9952; }
SHJ.fr = { /* stands in for the shadow's own in-or-out test: the same test, but a joined piece is left to its joined shape */
  intersectsSprite(o) { return sc._frustum.intersectsSprite(o); },
  intersectsObject(o) { if (o === SHJ.end) { SHJ.root.visible = false; return false; } let r = SHJ.rec.get(o); if (r === undefined) r = shjNew(o); if (r === 0) return o.count !== 0 && sc._frustum.intersectsObject(o) && shvSees(o); if (r.chunk !== null) return false; if (!sc._frustum.intersectsObject(o)) return false;
    const P_ = SHJ.pass; if (r.seen !== P_ - 1 || !shjSame(r)) { shjSnap(r); r.since = P_; } r.seen = P_;
    if (r.q === 0 && P_ - r.since >= SHJ.STILL << Math.min(r.strikes * 2 + r.flick, 6) && shjFit(r)) { const bs = o.boundingSphere || o.geometry.boundingSphere, e = o.matrixWorld.elements, c = bs.center, C = SHJ.CELL, x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12], y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13], z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14]; r.key = (r.inst ? 'i' + r.geo.id + ':' + r.mat.id + ':' + (r.cdm ? r.cdm.id : 0) + ':' + (o.instanceColor ? 1 : 0) : 'm' + r.side) + ':' + (r.inst && !window.NO_WIDE ? /* groups of one kind of plant are joined over a wider piece of ground, 136 m with the yard in the middle: half as many shadow draws at home */ Math.floor((x + 68) / 136) + ':' + Math.floor((y + 20) / 68) + ':' + Math.floor((z + 68) / 136) : Math.floor(x / C) + ':' + Math.floor(y / C) + ':' + Math.floor(z / C)); r.q = 1; let l = SHJ.wait.get(r.key); if (l === undefined) SHJ.wait.set(r.key, l = []); l.push(r); if (l.length === 2) SHJ.hot.push(r.key); }
    return shvSees(o); } };
sc.getFrustum = function () { if (window.NO_SHJ) { if (SHJ.chunks.length || SHJ.job || SHJ.wait.size) shjOff(); return this._frustum; } shjBegin(); shvAim(); return SHJ.fr; };
function shjAdd(J, r) { /* copy one piece into the joined shape, in its place; corners at the same spot are stored once */
  const o = r.o, g = o.geometry, A = g.attributes.position.array, n = g.attributes.position.count, ix = g.index ? g.index.array : null, ni = ix ? ix.length - ix.length % 3 : n - n % 3, e = o.matrixWorld.elements, flip = o.matrixWorld.determinant() < 0, tab = SHJ.tab, f = SHJ.f32, u = SHJ.u32, pos = J.pos, nv0 = J.nv; if (J.ni + ni > J.idx.length) return false; if (SHJ.map.length < n) SHJ.map = new Uint32Array(n * 2); const map = SHJ.map; let nv = J.nv;
  for (let i = 0, k = 0; i < n; i++, k += 3) { const x = A[k], y = A[k + 1], z = A[k + 2]; f[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; f[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; f[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; let h = (Math.imul(u[0], 73856093) ^ Math.imul(u[1], 19349663) ^ Math.imul(u[2], 83492791)) & 131071, j;
    for (;;) { j = tab[h]; if (j < 0) { if (nv >= 65535) { J.full = 1; J.nv = nv0; return false; /* full: this piece goes into the next shape; the table is not used again */ } j = nv++; tab[h] = j; pos[j * 3] = f[0]; pos[j * 3 + 1] = f[1]; pos[j * 3 + 2] = f[2]; break; } if (pos[j * 3] === f[0] && pos[j * 3 + 1] === f[1] && pos[j * 3 + 2] === f[2]) break; h = (h + 1) & 131071; } map[i] = j; }
  const idx = J.idx; let w = J.ni; for (let t = 0; t < ni; t += 3) { const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, c = ix ? ix[t + 2] : t + 2; idx[w] = map[a]; idx[w + 1] = map[flip ? c : b]; idx[w + 2] = map[flip ? b : c]; w += 3; } J.ni = w; J.nv = nv; J.used.push(r); return true; }
function shjKeep(mesh, recs, key, inst, nv) { mesh.castShadow = true; mesh.receiveShadow = false; mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false; mesh.userData.noCut = 1; mesh.raycast = () => {}; mesh.name = 'shadowjoin'; SHJ.rec.set(mesh, 0); SHJ.root.add(mesh); const c = { mesh, recs, key, inst, last: SHJ.pass, nv }; for (const r of recs) { r.chunk = c; r.q = 0; } SHJ.chunks.push(c); let l = SHJ.cells.get(key); if (l === undefined) SHJ.cells.set(key, l = []); l.push(c); SHJ.stat.built++; }
function shjGroup(key, recs) { /* small groups of one kind of tree or plant become one group: same shape, same materials, every place copied as it is */
  recs = recs.slice(0, 64); let n = 0; for (const r of recs) n += r.o.count; const o0 = recs[0].o, mesh = new T.InstancedMesh(o0.geometry, shjMat(o0), n), M = mesh.instanceMatrix.array, col = o0.instanceColor ? new Float32Array(n * 3) : null, sp = new T.Sphere(); let w = 0, first = true;
  for (const r of recs) { const o = r.o, k = o.count; M.set(o.instanceMatrix.array.subarray(0, k * 16), w * 16); if (col) col.set(o.instanceColor.array.subarray(0, k * 3), w * 3); w += k; if (o.boundingSphere === null) o.computeBoundingSphere(); if (first) { sp.copy(o.boundingSphere); first = false; } else sp.union(o.boundingSphere); }
  if (col) mesh.instanceColor = new T.InstancedBufferAttribute(col, 3); if (o0.customDepthMaterial !== undefined) mesh.customDepthMaterial = o0.customDepthMaterial; mesh.boundingSphere = sp; shjKeep(mesh, recs, key, true, n); }
function shjStep() { /* once a frame, after the picture: carry on with the joined shape being made, or start the next. At most 24,000 corners are read in one frame */
  if (window.NO_SHJ) return; let J = SHJ.job;
  if (J === null) { if (!SHJ.hot.length) return; const key = SHJ.hot.shift(), l = SHJ.wait.get(key) || []; SHJ.wait.delete(key); const recs = l.filter(r => r.q === 1 && r.chunk === null && r.seen >= SHJ.pass - 1 && shjSame(r) && shjFit(r) && shjLive(r.o)); for (const r of l) r.q = 0; if (recs.length < 2) return;
    const old = SHJ.cells.get(key), more = SHJ.more === key, inst = recs[0].inst; SHJ.more = ''; if (old && !more) for (const c of old.slice()) if (inst ? c.recs.length + recs.length <= 64 : c.nv < 40000) { const rs = c.recs; shjDrop(c, 'rejoin'); for (const r of rs) if (shjSame(r) && shjFit(r) && shjLive(r.o)) recs.push(r); } /* one shape per square where it fits */
    if (inst) { shjGroup(key, recs); return; }
    let nv = 0, ni = 0; for (const r of recs) { const g = r.o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } J = SHJ.job = { key, recs, i: 0, pos: new Float32Array(Math.min(nv, 65535) * 3), idx: new Uint16Array(ni), nv: 0, ni: 0, used: [], full: 0 }; SHJ.tab.fill(-1); }
  let budget = SHJ.PER; while (J.i < J.recs.length && budget > 0 && !J.full) { const r = J.recs[J.i++]; if (r.chunk !== null || !shjSame(r)) continue; budget -= r.o.geometry.attributes.position.count; shjAdd(J, r); } if (J.i < J.recs.length && !J.full) return;
  SHJ.job = null; const rest = J.recs.slice(J.full ? J.i - 1 : J.i).filter(r => !J.used.includes(r)); for (const r of J.used) if (r.chunk !== null || !shjSame(r) || !shjFit(r) || !shjLive(r.o)) { for (const q of J.recs) q.seen = -9; return; } /* something changed while it was being made: start over later */
  if (J.used.length < 2 || J.ni < 3) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(J.pos.slice(0, J.nv * 3), 3)); g.setIndex(new T.BufferAttribute(J.idx.slice(0, J.ni), 1)); g.setAttribute('normal', g.attributes.position); /* the same list under a second name, no copy: the shadow shader is picked by whether a shape HAS normals, and every plain shape in the game has them, so this keeps the joined shapes on the shader that already exists (never read: the shadow shader does not use normals) */ g.computeBoundingSphere(); g.userData.noWeld = 1;
  const side = J.used[0].side, m = SHJ.mats[side] || (SHJ.mats[side] = new T.MeshBasicMaterial({ side, shadowSide: side, colorWrite: false, depthWrite: false, depthTest: false })); shjKeep(new T.Mesh(g, m), J.used, J.key, false, J.nv);
  if (rest.length >= 2) { for (const r of rest) r.q = 1; SHJ.wait.set(J.key, rest.concat(SHJ.wait.get(J.key) || [])); if (!SHJ.hot.includes(J.key)) SHJ.hot.unshift(J.key); SHJ.more = J.key; } }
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
