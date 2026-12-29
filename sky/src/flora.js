import * as THREE from 'three';
import { mulberry32, vnoise, lerp, GeoBuilder, C, M, blob } from './util.js';
import { U } from './atmosphere.js';

// Adds wind sway and "push away from the player" to any (instanced) material.
export function addWind(mat, amp, hScale, push = 0) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uPlayer = U.uPlayer;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec3 uPlayer;')
      .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
      {
        #ifdef USE_INSTANCING
          mat4 wm = modelMatrix * instanceMatrix;
        #else
          mat4 wm = modelMatrix;
        #endif
        vec3 o = wm[3].xyz;
        float hg = max(transformed.y, 0.) * ${hScale.toFixed(4)}; hg *= hg;
        float ph = uTime*1.5 + o.x*0.31 + o.z*0.23;
        float gust = 0.55 + 0.45*sin(uTime*0.6 + o.x*0.045 + o.z*0.03);
        vec3 w = vec3(sin(ph)*0.6 + sin(ph*2.3+1.7)*0.25 + 0.35, 0., cos(ph*0.8)*0.35) * gust * ${amp.toFixed(4)} * hg;
        ${push > 0 ? `vec3 tp = o - uPlayer; float dp = length(tp.xz);
        float pk = smoothstep(1.7, 0.25, dp) * step(abs(tp.y), 2.5) * hg * ${push.toFixed(3)};
        w.xz += normalize(tp.xz + 1e-4) * pk; w.y -= pk * 0.45;` : ''}
        mat3 r = mat3(wm);
        transformed += (w * r) / dot(r[0], r[0]);
      }`);
  };
  mat.customProgramCacheKey = () => `wind${amp}_${hScale}_${push}`;
  return mat;
}
function windDepth(amp, hScale, push) { return addWind(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), amp, hScale, push); }

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
function instanced(geo, mat, items, opts = {}) {
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((it, i) => {
    _e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); _q.setFromEuler(_e);
    _s.set(it.s || 1, (it.s || 1) * (it.sy || 1), it.s || 1); _p.set(it.x, it.y, it.z);
    im.setMatrixAt(i, _m.compose(_p, _q, _s));
    if (it.color) im.setColorAt(i, it.color);
  });
  im.castShadow = !!opts.cast; im.receiveShadow = !!opts.receive;
  im.frustumCulled = false;
  if (opts.depth) im.customDepthMaterial = opts.depth;
  return im;
}

// ------------------------------------------------------------------ grass
export function makeGrass(spots) {
  const gb = new GeoBuilder();
  const base = C('#2f6b3a'), tip = C('#b7d95c');
  const col = (t) => _c.copy(base).lerp(tip, t).clone();
  for (let b = 0; b < 3; b++) {
    const a = b * 2.09 + 0.3, ca = Math.cos(a), sa = Math.sin(a), w = 0.085, lean = 0.16 + b * 0.05, hh = 0.62 + b * 0.12;
    const pt = (s, t) => new THREE.Vector3(ca * s * w * (1 - t * 0.85) + sa * lean * t * t - sa * 0.05 * b, t * hh, sa * s * w * (1 - t * 0.85) - ca * lean * t * t + ca * 0.05 * b);
    const l0 = pt(-1, 0), r0 = pt(1, 0), l1 = pt(-1, 0.55), r1 = pt(1, 0.55), top = pt(0, 1);
    gb.tri(l0, r0, r1, col(0), col(0), col(0.55)); gb.tri(l0, r1, l1, col(0), col(0.55), col(0.55)); gb.tri(l1, r1, top, col(0.55), col(0.55), col(1));
  }
  const geo = gb.build();
  const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const mat = addWind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.42, 1.25, 0.95);
  const tones = [C('#ffffff'), C('#d9f2c4'), C('#f6f0a8'), C('#bfe8d6')];
  const items = spots.map((s) => {
    const k = vnoise(s.x * 0.06, s.z * 0.06, 77);
    return { ...s, ry: s.r * 6.283, s: 0.42 + s.r2 * 0.34 + k * 0.26, sy: 0.75 + s.r3 * 0.5, color: _c.copy(tones[(s.r3 * 4) | 0]).multiplyScalar(0.78 + 0.34 * k).clone() };
  });
  return instanced(geo, mat, items, { receive: true });
}

// ------------------------------------------------------------------ trees
function canopyColor(lo, hi, y0, y1) { return (c, lx, ly, lz, w) => { const t = THREE.MathUtils.clamp((w.y - y0) / (y1 - y0), 0, 1); c.copy(lo).lerp(hi, t * t * (3 - 2 * t)); }; }
function trunk(gb, h, r0, r1, bend = 0.25) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 6, 3); g.translate(0, h / 2, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h; p.setX(i, p.getX(i) + bend * t * t); }
  const lo = C('#4a3028'), hi = C('#7a5238');
  gb.add(g, null, lo, (c, lx, ly) => c.copy(lo).lerp(hi, ly / h));
}
function roundTree(seed, lo, hi) {
  const r = mulberry32(seed), gb = new GeoBuilder();
  trunk(gb, 3.4, 0.36, 0.2);
  const cf = canopyColor(lo, hi, 2.6, 6.8);
  gb.add(blob(2.1, 1, 0.16, seed), M(0.25, 4.7, 0, 0, r() * 6, 0, 1, 0.9, 1), null, cf);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(), d = 1.5 + r() * 0.5; gb.add(blob(1.15 + r() * 0.45, 1, 0.18, seed + i + 1), M(0.25 + Math.cos(a) * d, 3.7 + r() * 1.3, Math.sin(a) * d, 0, r() * 6, 0, 1, 0.85, 1), null, cf); }
  return gb.build();
}
function spireTree(seed, lo, hi) {
  const gb = new GeoBuilder(); trunk(gb, 2.2, 0.3, 0.2, 0.05);
  const cf = canopyColor(lo, hi, 1.2, 8.2);
  for (let i = 0; i < 5; i++) { const g = new THREE.ConeGeometry(2.0 - i * 0.34, 2.3, 7, 1); gb.add(g, M(0.03 * i, 2.4 + i * 1.32, 0, 0.06 * (i % 2 ? 1 : -1), i * 0.7, 0), null, cf); }
  return gb.build();
}
function puffTree(seed, lo, hi) {
  const gb = new GeoBuilder(); trunk(gb, 5.2, 0.26, 0.13, 0.9);
  const cf = canopyColor(lo, hi, 4.2, 7.8);
  gb.add(blob(1.75, 1, 0.12, seed), M(0.9, 6.1, 0, 0, 0, 0, 1, 0.82, 1), null, cf);
  gb.add(blob(0.95, 1, 0.14, seed + 2), M(-0.3, 5.0, 0.6, 0, 0, 0, 1, 0.8, 1), null, cf);
  gb.add(blob(0.7, 1, 0.14, seed + 3), M(1.6, 4.9, -0.7, 0, 0, 0, 1, 0.8, 1), null, cf);
  return gb.build();
}
function bush(seed, lo, hi) {
  const r = mulberry32(seed), gb = new GeoBuilder(); const cf = canopyColor(lo, hi, 0, 1.7);
  for (let i = 0; i < 3; i++) gb.add(blob(0.75 + r() * 0.3, 1, 0.2, seed + i), M((r() - 0.5) * 1.2, 0.55 + r() * 0.3, (r() - 0.5) * 1.2, 0, 0, 0, 1, 0.8, 1), null, cf);
  return gb.build();
}
export const TREE_KINDS = [
  { make: () => roundTree(11, C('#1f5a4a'), C('#74c365')), amp: 0.5, h: 0.17 },
  { make: () => roundTree(23, C('#8a2f4a'), C('#ff9d7a')), amp: 0.5, h: 0.17 },
  { make: () => spireTree(5, C('#17474f'), C('#58b89a')), amp: 0.3, h: 0.12 },
  { make: () => puffTree(9, C('#b04a6e'), C('#ffd0c2')), amp: 0.75, h: 0.15 },
  { make: () => roundTree(37, C('#9a5a1e'), C('#ffd35c')), amp: 0.5, h: 0.17 },
  { make: () => bush(3, C('#27604a'), C('#8fd06a')), amp: 0.25, h: 0.5 },
];
export function makeTrees(itemsByKind, shadows = true) {
  const group = new THREE.Group();
  TREE_KINDS.forEach((k, i) => {
    const items = itemsByKind[i]; if (!items || !items.length) return;
    const mat = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }), k.amp, k.h, 0);
    group.add(instanced(k.make(), mat, items, { cast: shadows, receive: shadows, depth: windDepth(k.amp, k.h, 0) }));
  });
  return group;
}

// ------------------------------------------------------------------ rocks
export function makeRocks(items) {
  const group = new THREE.Group();
  const lo = C('#5d5270'), hi = C('#b3a2a8');
  for (let v = 0; v < 3; v++) {
    const gb = new GeoBuilder();
    gb.add(blob(1, v === 2 ? 0 : 1, 0.3, 40 + v, 0.7), M(0, 0.35, 0), null, (c, lx, ly) => c.copy(lo).lerp(hi, THREE.MathUtils.clamp(ly * 0.6 + 0.5, 0, 1)));
    const mine = items.filter((_, i) => i % 3 === v);
    if (mine.length) group.add(instanced(gb.build(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }), mine, { cast: true, receive: true }));
  }
  return group;
}

// ------------------------------------------------------------------ crystals
export function crystalGeo(seed = 1, n = 6) {
  const r = mulberry32(seed), gb = new GeoBuilder(), w = C('#ffffff'), d = C('#8a8a8a');
  for (let i = 0; i < n; i++) {
    const h = i === 0 ? 2.6 : 0.9 + r() * 1.5, rad = i === 0 ? 0.42 : 0.18 + r() * 0.2;
    const body = new THREE.CylinderGeometry(rad, rad * 0.8, h, 6, 1); body.translate(0, h / 2, 0);
    const tipG = new THREE.ConeGeometry(rad, rad * 1.8, 6, 1); tipG.translate(0, h + rad * 0.9, 0);
    const a = r() * 6.283, tl = i === 0 ? 0.08 : 0.3 + r() * 0.5, off = i === 0 ? 0 : 0.35 + r() * 0.35;
    const m = M(Math.cos(a) * off, -0.15, Math.sin(a) * off, tl, a + Math.PI / 2, 0);
    const cf = (c, lx, ly) => c.copy(d).lerp(w, THREE.MathUtils.clamp(ly / (h + rad), 0, 1));
    gb.add(body, m, null, cf); gb.add(tipG, m, null, cf);
  }
  return gb.build();
}
export const CRYSTAL_COLORS = [C('#35e8ff'), C('#ffb238'), C('#ff5ad0'), C('#8dff6a')];
export const crystalMats = CRYSTAL_COLORS.map((c) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, color: c.clone().multiplyScalar(0.55), emissive: c, emissiveIntensity: 2.2, roughness: 0.25, metalness: 0.0 }));
export function makeCrystals(itemsByColor) {
  const g = new THREE.Group(), geo = crystalGeo(4, 6);
  itemsByColor.forEach((items, i) => { if (items && items.length) g.add(instanced(geo, crystalMats[i], items, { cast: true })); });
  return g;
}

// ------------------------------------------------------------------ small plants
export const bulbMat = new THREE.MeshStandardMaterial({ color: C('#ffe9a8'), emissive: C('#ffc94a'), emissiveIntensity: 1.2, roughness: 0.5, flatShading: true });
export const bulbMat2 = new THREE.MeshStandardMaterial({ color: C('#bff6ff'), emissive: C('#4fdcff'), emissiveIntensity: 1.2, roughness: 0.5, flatShading: true });
export function makePlants(sets) {
  const g = new THREE.Group();
  // lantern-bulb stalks
  {
    const gb = new GeoBuilder(); const lo = C('#2c6a4a'), hi = C('#7fcf8a');
    const st = new THREE.CylinderGeometry(0.035, 0.06, 1.5, 5, 4); st.translate(0, 0.75, 0);
    const p = st.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 1.5; p.setX(i, p.getX(i) + 0.35 * t * t); }
    gb.add(st, null, null, (c, lx, ly) => c.copy(lo).lerp(hi, ly / 1.5));
    for (let i = 0; i < 3; i++) gb.add(new THREE.ConeGeometry(0.16, 0.7, 4, 1), M(Math.cos(i * 2.1) * 0.22, 0.25, Math.sin(i * 2.1) * 0.22, 0.9, -i * 2.1 + 1.57, 0), null, (c, lx, ly) => c.copy(lo).lerp(hi, ly + 0.5));
    const mat = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8 }), 0.5, 0.66, 0.8);
    const bg = blob(0.22, 1, 0.06, 5, 1.25); bg.translate(0.35, 1.62, 0);
    [[sets.bulbsA, bulbMat], [sets.bulbsB, bulbMat2]].forEach(([items, bm]) => {
      if (!items.length) return;
      g.add(instanced(gb.build(), mat, items, { cast: true, receive: true }));
      g.add(instanced(bg, addWind(bm, 0.5, 0.66, 0.8), items, {}));
    });
  }
  // broad-leaf rosettes
  {
    const gb = new GeoBuilder(); const lo = C('#1e5a4c'), hi = C('#6fd0a0'), pk = C('#ff8fa3');
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047, l = 0.95 + (i % 2) * 0.3;
      const q = (s, t, up) => new THREE.Vector3(Math.cos(a) * t * l - Math.sin(a) * s, up, Math.sin(a) * t * l + Math.cos(a) * s);
      const b0 = q(0, 0.05, 0.02), m1 = q(-0.26, 0.5, 0.42), m2 = q(0.26, 0.5, 0.42), mm = q(0, 0.55, 0.3), tp = q(0, 1, 0.34);
      const cl = i % 2 ? hi : lo.clone().lerp(hi, 0.5), ct = i % 3 === 0 ? pk : hi;
      gb.tri(b0, mm, m1, lo, cl, cl); gb.tri(b0, m2, mm, lo, cl, cl); gb.tri(m1, mm, tp, cl, cl, ct); gb.tri(mm, m2, tp, cl, cl, ct);
    }
    const mat = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, side: THREE.DoubleSide }), 0.25, 1.6, 0.6);
    if (sets.ferns.length) g.add(instanced(gb.build(), mat, sets.ferns, { receive: true, cast: true }));
  }
  // meadow flowers
  {
    const gb = new GeoBuilder(); const stc = C('#3c8a4a'), wh = C('#ffffff'), ye = C('#ffd84a');
    const st = new THREE.CylinderGeometry(0.018, 0.022, 0.55, 4, 1); st.translate(0, 0.275, 0); gb.add(st, null, stc);
    gb.add(new THREE.ConeGeometry(0.15, 0.1, 6, 1), M(0, 0.57, 0, Math.PI, 0, 0), wh);
    gb.add(new THREE.IcosahedronGeometry(0.055, 0), M(0, 0.6, 0), ye);
    const mat = addWind(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.5, 1.8, 0.9);
    const cols = [C('#ffffff'), C('#ffd6e6'), C('#ffe98a'), C('#c9b6ff'), C('#ff9a8a')];
    sets.flowers.forEach((f, i) => { f.color = cols[i % cols.length]; });
    if (sets.flowers.length) g.add(instanced(gb.build(), mat, sets.flowers, { receive: true }));
  }
  return g;
}
