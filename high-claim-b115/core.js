// Shared helpers: noise, colours, time-of-day light, material patches.
const T = THREE;
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const C = h => new T.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed * 7919 + 13 | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, y = 0, z = 0) { // smooth value noise, -1..1
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const L = (dz) => lerp(lerp(hash3(X, Y, Z + dz), hash3(X + 1, Y, Z + dz), u), lerp(hash3(X, Y + 1, Z + dz), hash3(X + 1, Y + 1, Z + dz), u), v);
  return lerp(L(0), L(1), w) * 2 - 1;
}
const fbm = (x, y, z, o = 3) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 5; a *= .5; } return s; };

/* ---------- time of day ---------- */
// Every look is a set of linear HDR colours; the world blends between them.
const LOOKS = [
  { name: 'Sunset', el: 11, az: 214, sun: [3.9, 1.95, .86], amb: [.42, .40, .72], ground: [.50, .30, .30], top: [.055, .12, .34], mid: [.40, .20, .40], hor: [.90, .36, .22], glow: [1.9, .72, .20], cloudLit: [1.42, .66, .38], cloudDark: [.20, .13, .34], night: 0, exp: 1.0 },
  { name: 'Night', el: 34, az: 200, sun: [.42, .60, 1.05], amb: [.10, .15, .34], ground: [.06, .07, .16], top: [.004, .010, .040], mid: [.020, .042, .115], hor: [.060, .115, .230], glow: [.10, .20, .36], cloudLit: [.17, .25, .43], cloudDark: [.022, .032, .085], night: 1, exp: 1.3 },
  { name: 'Dawn', el: 15, az: 160, sun: [3.0, 1.75, 1.35], amb: [.42, .50, .78], ground: [.42, .33, .38], top: [.10, .24, .50], mid: [.48, .46, .66], hor: [1.0, .66, .60], glow: [1.3, .66, .50], cloudLit: [1.2, .80, .74], cloudDark: [.25, .23, .46], night: .12, exp: .98 },
  { name: 'Midday', el: 50, az: 190, sun: [3.5, 3.1, 2.5], amb: [.52, .70, .98], ground: [.40, .40, .36], top: [.055, .22, .60], mid: [.22, .47, .80], hor: [.66, .82, .95], glow: [.8, .7, .5], cloudLit: [1.12, 1.08, 1.02], cloudDark: [.26, .36, .60], night: 0, exp: .74 },
];
const U = { // uniforms shared by every material
  uTime: { value: 0 }, uSun: { value: V3(0, 1, 0) }, uSunCol: { value: V3() }, uTop: { value: V3() }, uMid: { value: V3() }, uHor: { value: V3() }, uGlow: { value: V3() },
  uCloudLit: { value: V3() }, uCloudDark: { value: V3() }, uNight: { value: 0 }, uHero: { value: V3() }, uPal: { value: V3(0, -999, 0) }, ...(window.HELD && HELD.bigblow ? { uBlow: { value: new T.Vector4(0, -999, 0, 0) }, uBlowK: { value: 0 } } : {}), uAmb: { value: V3() },
};
const SKY = /* glsl */`
uniform vec3 uSun, uSunCol, uTop, uMid, uHor, uGlow; uniform float uNight, uTime;
vec3 skyGrad(vec3 d){
  float y = d.y, s = max(dot(d, uSun), 0.);
  float az = dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)) * .5 + .5;
  vec3 h = mix(mix(uHor, uMid, .55), uHor, az);
  vec3 c = mix(h, uMid, smoothstep(-.02, .26, y));
  c = mix(c, uTop, smoothstep(.12, .85, y));
  c += uGlow * (pow(s, 6.) * .13 + pow(s, 40.) * .36) * (.35 + .65 * smoothstep(.55, -.05, y));
  return c;
}
// the same sky without the sun's glow: what fog fades to, so nothing near you is ever washed out by glare
vec3 skyCalm(vec3 d){
  float y = d.y, az = dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)) * .5 + .5;
  vec3 h = mix(mix(uHor, uMid, .55), uHor, az * .6);
  vec3 c = mix(h, uMid, smoothstep(-.02, .26, y));
  return mix(c, uTop, smoothstep(.12, .85, y));
}`;
/* fog melts everything into the sky colour behind it */
T.ShaderChunk.fog_pars_vertex = 'varying vec3 vFogRel;';
T.ShaderChunk.fog_vertex = 'vFogRel = (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz;';
T.ShaderChunk.fog_pars_fragment = 'varying vec3 vFogRel; uniform float fogDensity; uniform vec3 fogColor;' + SKY;
T.ShaderChunk.fog_fragment = `{ float fd = length(vFogRel);
  if (fd > 15.) { // nothing nearer than this is ever faded, so near ground skips the sky sums altogether
  vec3 fdir = vFogRel / fd; float wy = cameraPosition.y + vFogRel.y;
  float haze = (1. - exp(-pow(fd * .0026, 1.35))) * smoothstep(18., 70., fd);
  haze = max(haze, (1. - exp(-max(-wy - 10., 0.) * .045)) * smoothstep(15., 120., fd));
  vec3 fq = normalize(vec3(fdir.x, max(fdir.y, .015), fdir.z)), fc = skyCalm(fq); if (fd > 150.) fc = mix(fc, skyGrad(fq), smoothstep(150., 600., fd));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, clamp(haze, 0., .97)); } }`;

/* shadows: four smooth taps on a fixed pattern instead of five on a per-pixel random one. Soft edges with no speckle, and less work per pixel. */
{ const k = 'shadowmap_pars_fragment', from = /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \(([\s\S]*?)\) \* 0\.2;/, src = T.ShaderChunk[k];
  if (from.test(src)) T.ShaderChunk[k] = src.replace(from, `vec2 so = texelSize * 1.05;
				shadow = ( texture( shadowMap, vec3( shadowCoord.xy + vec2( -so.x, -so.y * .35 ), shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( so.x * .35, -so.y ), shadowCoord.z ) )
					+ texture( shadowMap, vec3( shadowCoord.xy + vec2( so.x, so.y * .35 ), shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( -so.x * .35, so.y ), shadowCoord.z ) ) ) * 0.25;`); else console.warn('shadow chunk not found'); }

const BLOW = !!(window.HELD && HELD.bigblow); // the thunder charge bows the grass outwards (bigblow.js)
const SWAY = /* glsl */`
#ifdef USE_INSTANCING
  vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.);
  vec3 wo = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
#else
  vec4 wp = modelMatrix * vec4(transformed, 1.); vec3 wo = modelMatrix[3].xyz;
#endif
  float bk = pow(max(position.y, 0.) / uBendH, 1.6);
  float ph = wo.x * .16 + wo.z * .21;
  float gust = .55 + .45 * sin(uTime * .55 + ph * .7);
  vec2 wnd = vec2(.8, .45) * (sin(uTime * 1.7 + ph * 3.) * .55 + .55 * gust) + vec2(-.3, .5) * sin(uTime * 3.1 + ph * 9.) * .22;
  wp.xz += wnd * bk * uSway;
  vec2 away = wo.xz - uHero.xz; float hd = length(away);
  float push = smoothstep(1.5, .2, hd) * smoothstep(2.4, .4, abs(wo.y - uHero.y)) * uPush;
  wp.xz += away / max(hd, .05) * push * bk; wp.y -= push * bk * .45;
  vec2 away2 = wo.xz - uPal.xz; float hd2 = length(away2); // the griffin parts the grass too, so a small animal is not lost in it
  float push2 = smoothstep(1.0, .15, hd2) * smoothstep(1.8, .3, abs(wo.y - uPal.y)) * uPush;
  wp.xz += away2 / max(hd2, .05) * push2 * bk * .8; wp.y -= push2 * bk * .55;
${BLOW ? `if (uBlowK > 0.) { vec2 aw3 = wo.xz - uBlow.xz; float hd3 = length(aw3), p3 = smoothstep(uBlow.w + .35, uBlow.w - .15, hd3) * smoothstep(uBlow.w - 3.4, uBlow.w - .4, hd3) * smoothstep(3., 1., abs(wo.y - uBlow.y)) * uBlowK * uPush; wp.xz += aw3 / max(hd3, .05) * p3 * bk * .8; wp.y -= p3 * bk * .42; }
` : ''}  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;`;
// opts: sway, bendH, push, leaf (light glowing through), glow (night emissive multiplier), rim
function patch(m, o = {}) {
  const key = JSON.stringify(o);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uSway: { value: o.sway || 0 }, uBendH: { value: o.bendH || 1 }, uPush: { value: o.push || 0 } });
    if (o.sway) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uSway,uBendH,uPush; uniform vec3 uHero, uPal;' + (BLOW ? ' uniform vec4 uBlow; uniform float uBlowK;' : '')).replace('#include <project_vertex>', SWAY);
    if (m.isMeshDepthMaterial) return;
    if (o.glowAttr) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;');
    }
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 vd = normalize(vViewPosition); vec3 sv = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
      float rimK = pow(1. - clamp(dot(normalize(normal), vd), 0., 1.), 3.);
      outgoingLight += rimK * mix(uMid, uHor, .5) * diffuseColor.rgb * ${(o.rim ?? .55).toFixed(2)};
      ${o.leaf ? `outgoingLight += diffuseColor.rgb * uSunCol * pow(clamp(dot(-vd, sv), 0., 1.), 3.) * ${o.leaf.toFixed(2)};` : ''}
      ${o.glowAttr ? `outgoingLight += diffuseColor.rgb * vGlow * (${(o.day ?? .9).toFixed(2)} + uNight * ${(o.nightGlow ?? 1.6).toFixed(2)}) * (.85 + .15 * sin(uTime * 1.6 + vFogRel.x * .4));` : ''}
      #include <opaque_fragment>`);
    // the sky block must exist before opaque_fragment: fog pars already sit at the top of the shader
  };
  m.customProgramCacheKey = () => key + m.type;
  return m;
}
const flat = (o = {}, p = {}) => patch(new T.MeshLambertMaterial({ vertexColors: true, ...p }), o);

/* ---------- geometry helpers ---------- */
// Smooth shading: every corner takes the average direction of the faces that meet there, except across
// edges sharper than `deg`, so round things look round and boxes keep their edges.
function smoothN(g, deg = 65) {
  const p = g.attributes.position, n = p.count, cos = Math.cos(deg * Math.PI / 180), fx = new Float32Array(n * 3), out = new Float32Array(n * 3), a = V3(), b = V3(), c = V3(), map = new Map();
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); for (let j = i; j < i + 3; j++) { fx[j * 3] = b.x; fx[j * 3 + 1] = b.y; fx[j * 3 + 2] = b.z; } }
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 2e3) + '_' + Math.round(p.getY(i) * 2e3) + '_' + Math.round(p.getZ(i) * 2e3); let l = map.get(k); if (!l) map.set(k, l = []); l.push(i); }
  for (const l of map.values()) for (const i of l) {
    const x = fx[i * 3], y = fx[i * 3 + 1], z = fx[i * 3 + 2], li = Math.hypot(x, y, z) || 1; let sx = 0, sy = 0, sz = 0;
    for (const j of l) { const u = fx[j * 3], v = fx[j * 3 + 1], w = fx[j * 3 + 2], lj = Math.hypot(u, v, w); if (lj && (x * u + y * v + z * w) / (li * lj) >= cos) { sx += u; sy += v; sz += w; } }
    const s = Math.hypot(sx, sy, sz) || 1; out[i * 3] = sx / s; out[i * 3 + 1] = sy / s; out[i * 3 + 2] = sz / s;
  }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g;
}
// rounder building blocks: enough sides that curves read as curves
const ICO = (r, d = 0) => new T.IcosahedronGeometry(r, r < .12 ? Math.max(d, 1) : Math.max(d + 1, 2));
const CYL = (a, b, h, n = 8, ...r) => new T.CylinderGeometry(a, b, h, n > 4 ? Math.max(n, 14) : n, ...r);
const TOR = (R, r, a = 8, b = 16, ...x) => new T.TorusGeometry(R, r, Math.max(a, 8), Math.max(b, 22), ...x);
function paint(g, fn, glow = 0) { // vertex colours from position; non-indexed, with normals smoothed across soft edges
  g = g.index ? g.toNonIndexed() : g;
  const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), gl = new Float32Array(n), c = new T.Color(), v = V3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); const r = typeof fn === 'function' ? fn(v, c, i) || c : fn; col[i * 3] = r.r; col[i * 3 + 1] = r.g; col[i * 3 + 2] = r.b; gl[i] = typeof glow === 'function' ? glow(v) : glow; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('glow', new T.BufferAttribute(gl, 1)); g.deleteAttribute('uv'); smoothN(g);
  return g;
}
const grad = (a, b, y0, y1) => { a = C(a); b = C(b); return (v, c) => c.copy(a).lerp(b, clamp((v.y - y0) / (y1 - y0))); };
function move(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return g.applyMatrix4(new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V3(sx, sy, sz))); }
function rough(g, amt, f = 1, seed = 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amt * noise(x * f + seed, y * f + seed * 2, z * f); p.setXYZ(i, x * k, y * k, z * k); } return g; }
const merge = a => T.mergeGeometries(a.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) g.deleteAttribute(k); return g; }));

/* ---------- grounding ----------
   Grass and flowers are tinted a little darker and cooler where a rock, trunk or canopy stands over them, worked out once
   while the world is built. Things then look planted in the ground instead of placed on it, at no cost while playing. */
function groundShade(lists, extra = []) {
  const cell = 5, grid = new Map(), add = (x, y, z, r, a) => { const o = { x, y, z, r, a }; for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) { const k = i + '_' + j; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(o); } };
  for (const k of ['t0', 't1', 't2']) for (const o of lists[k] || []) { add(o.x, o.y, o.z, .95 * o.s, .5); add(o.x, o.y, o.z, 2.5 * o.s, .2); }
  for (const o of lists.pine || []) { add(o.x, o.y, o.z, 1.7 * o.s, .42); }
  for (const k of ['r0', 'r1', 'r2']) for (const o of lists[k] || []) add(o.x, o.y, o.z, 1.75 * o.s, .5);
  for (const k of ['c0', 'c1', 'c2']) for (const o of lists[k] || []) add(o.x, o.y, o.z, 1.1 * o.s, .3);
  for (const o of lists.cap || []) add(o.x, o.y, o.z, .95 * o.s, .34);
  for (const o of extra) add(o.x, o.y, o.z, o.r, o.a ?? .4);
  for (const k of ['grass', 'fl', 'pod', 'fan']) for (const g of lists[k] || []) { const l = grid.get(Math.floor(g.x / cell) + '_' + Math.floor(g.z / cell)); if (!l) continue; let lit = 1;
    for (const o of l) { if (Math.abs(g.y - o.y) > 3.5) continue; const d = Math.hypot(g.x - o.x, g.z - o.z); if (d < o.r) { const t = 1 - d / o.r; lit *= 1 - o.a * t * t * (3 - 2 * t); } }
    if (lit < .995) { const a = (1 - lit) * (k === 'grass' ? 1 : .6); (g.c ||= C('#fff')); g.c.r *= 1 - a * 1.0; g.c.g *= 1 - a * .86; g.c.b *= 1 - a * .62; } }
}
