import * as THREE from 'three';

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash2(ix, iz, seed) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x, z, seed = 0) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}
export function fbm(x, z, seed = 0, oct = 4) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, z * f, seed + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}

const _v = new THREE.Vector3(), _c = new THREE.Color();
export const C = (hex) => new THREE.Color(hex);
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
}
// Collects triangles with per-vertex colours into one flat-shaded geometry.
export class GeoBuilder {
  constructor() { this.pos = []; this.col = []; }
  add(geo, matrix, color, colorFn) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const flip = matrix && matrix.determinant() < 0;
    const start = this.pos.length;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i);
      const ly = _v.y, lx = _v.x, lz = _v.z;
      if (matrix) _v.applyMatrix4(matrix);
      this.pos.push(_v.x, _v.y, _v.z);
      if (colorFn) { _c.copy(color || _c.setRGB(1, 1, 1)); colorFn(_c, lx, ly, lz, _v); } else _c.copy(color);
      this.col.push(_c.r, _c.g, _c.b);
    }
    if (flip) { // keep winding outward for mirrored parts
      for (let i = start; i < this.pos.length; i += 9) for (let k = 0; k < 3; k++) {
        let a = this.pos[i + 3 + k]; this.pos[i + 3 + k] = this.pos[i + 6 + k]; this.pos[i + 6 + k] = a;
        a = this.col[i + 3 + k]; this.col[i + 3 + k] = this.col[i + 6 + k]; this.col[i + 6 + k] = a;
      }
    }
    return this;
  }
  tri(a, b, c, ca, cb = ca, cc = ca) {
    this.pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    this.col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    return g;
  }
}
// Lumpy low-poly blob. Jitter is keyed on position so duplicated vertices stay welded.
export function blob(r, detail = 1, jit = 0.18, seed = 1, sy = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i);
    const k = hash2(Math.round(_v.x / r * 997), Math.round(_v.y / r * 991) + Math.round(_v.z / r * 983) * 7, seed);
    _v.multiplyScalar(1 + (k - 0.5) * 2 * jit); _v.y *= sy;
    p.setXYZ(i, _v.x, _v.y, _v.z);
  }
  return g;
}

export const GLSL_NOISE = /* glsl */`
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.3,9.1); a*=.5;} return s; }
float fbm3(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.3,9.1); a*=.5;} return s; }
`;
// Shared sky/haze colour so fogged geometry melts exactly into the horizon.
export const GLSL_ATMO = /* glsl */`
uniform vec3 uSunDir; uniform vec3 uSunGlow; uniform vec3 uFogColor; uniform vec3 uZenith; uniform vec3 uHorizon;
vec3 atmoFog(vec3 dir){
  vec2 a=normalize(dir.xz+1e-5), b=normalize(uSunDir.xz+1e-5);
  float mu=max(dot(a,b),0.);
  float low=1.-smoothstep(0.0,0.5,abs(dir.y));
  return uFogColor + uSunGlow*(pow(mu,3.)*0.22 + pow(mu,16.)*0.38)*low;
}
`;
