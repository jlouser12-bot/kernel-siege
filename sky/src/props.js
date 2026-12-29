import * as THREE from 'three';
import { GeoBuilder, C, M, mulberry32, blob } from './util.js';
import { U, SEA_Y } from './atmosphere.js';
import { crystalGeo, crystalMats } from './flora.js';

export const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88 });
export const glowWarm = new THREE.MeshStandardMaterial({ color: C('#ffd9a0'), emissive: C('#ffab45'), emissiveIntensity: 1.0, roughness: 0.6 });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const shade = (lo, hi, y0, y1) => (c, lx, ly, lz, w) => c.copy(lo).lerp(hi, THREE.MathUtils.clamp((w.y - y0) / (y1 - y0), 0, 1));
const mesh = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };

export function makeCabin() {
  const grp = new THREE.Group(), gb = new GeoBuilder(), gl = new GeoBuilder();
  const wood = C('#8a5a3c'), woodD = C('#5b3a2a'), woodL = C('#b98458'), stone = C('#8b8494'), stoneD = C('#655d72'), roofA = C('#2d7f86'), roofB = C('#1d5560'), cream = C('#e9d7b5');
  gb.add(box(8.2, 0.9, 6.2), M(0, 0.15, 0), null, shade(stoneD, stone, -0.3, 0.6));
  // plank walls
  for (let i = 0; i < 7; i++) {
    const c = wood.clone().lerp(i % 2 ? woodL : woodD, 0.18 + 0.1 * (i % 3));
    gb.add(box(7.4, 0.46, 5.4), M(0, 0.83 + i * 0.46, 0, 0, 0, 0), c);
  }
  for (const [x, z] of [[-3.75, -2.75], [3.75, -2.75], [-3.75, 2.75], [3.75, 2.75]]) gb.add(box(0.34, 3.5, 0.34), M(x, 2.3, z), woodD);
  // gables + roof
  const gable = new THREE.BufferGeometry();
  gable.setAttribute('position', new THREE.Float32BufferAttribute([-3.7, 0, 0, 3.7, 0, 0, 0, 2.5, 0], 3));
  gb.add(gable, M(0, 3.82, 2.7), wood); gb.add(gable, M(0, 3.82, -2.7, 0, Math.PI, 0), wood);
  const rl = Math.hypot(4.5, 3.0), ra = Math.atan2(3.0, 4.5);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) gb.add(box(rl / 5 + 0.12, 0.2, 7.0), M(s * (4.5 - (k + 0.5) * 0.9), 3.66 + (k + 0.5) * 0.6 + 0.02 * (k % 2), 0, 0, 0, s * ra), (k % 2 ? roofA : roofB));
  }
  gb.add(box(0.3, 0.3, 7.2), M(0, 6.72, 0), woodD);
  // chimney
  gb.add(box(1.1, 6.6, 1.1), M(-2.4, 3.6, -1.6), null, shade(stoneD, stone, 0.5, 7));
  gb.add(box(1.35, 0.3, 1.35), M(-2.4, 6.95, -1.6), stoneD);
  // door, porch
  gb.add(box(1.3, 2.3, 0.16), M(1.1, 1.78, 2.74), woodD); gb.add(box(1.6, 0.16, 0.24), M(1.1, 3.0, 2.76), woodL);
  gb.add(box(0.12, 0.12, 0.12), M(1.55, 1.75, 2.86), C('#d9b24a'));
  gb.add(box(4.6, 0.22, 2.2), M(1.1, 0.62, 4.1), woodL);
  for (const x of [-1.05, 3.25]) gb.add(box(0.2, 2.5, 0.2), M(x, 1.9, 5.0), woodD);
  gb.add(box(5.0, 0.16, 2.6), M(1.1, 3.25, 4.05, 0.2, 0, 0), roofB);
  gb.add(box(1.6, 0.3, 0.8), M(1.1, 0.3, 5.5), stone);
  // windows
  const win = (x, y, z, ry) => {
    gl.add(box(1.25, 1.05, 0.08), M(x, y, z, 0, ry, 0), cream);
    const m0 = M(x, y, z, 0, ry, 0);
    for (const [w, h, ox, oy] of [[1.5, 0.14, 0, 0.58], [1.5, 0.14, 0, -0.58], [0.14, 1.3, 0.7, 0], [0.14, 1.3, -0.7, 0], [0.07, 1.1, 0, 0], [1.3, 0.07, 0, 0]])
      gb.add(box(w, h, 0.16), m0.clone().multiply(M(ox, oy, 0.02)), woodD);
  };
  win(-1.9, 2.3, 2.72, 0); win(3.72, 2.3, 0, Math.PI / 2); win(-3.72, 2.3, 0.8, -Math.PI / 2); win(1.2, 2.3, -2.72, Math.PI);
  // workshop clutter: barrel, crates, old gear, anvil block
  gb.add(new THREE.CylinderGeometry(0.5, 0.45, 1.1, 8), M(-3.0, 1.0, 3.6), null, shade(woodD, woodL, 0.4, 1.6));
  gb.add(box(1.0, 1.0, 1.0), M(4.9, 0.75, 2.2, 0, 0.3, 0), woodL); gb.add(box(0.8, 0.8, 0.8), M(5.2, 0.65, 3.4, 0, -0.2, 0), wood); gb.add(box(0.7, 0.7, 0.7), M(4.95, 1.6, 2.25, 0, 0.7, 0), wood);
  const gear = new THREE.CylinderGeometry(0.9, 0.9, 0.22, 10); gb.add(gear, M(-4.25, 1.2, -1.2, 0, 0, 1.3), C('#7d6a58'));
  for (let i = 0; i < 10; i++) gb.add(box(0.3, 0.22, 0.34), M(-4.25, 1.2, -1.2, 0, 0, 1.3).multiply(M(Math.cos(i * 0.628) * 0.98, 0, Math.sin(i * 0.628) * 0.98, 0, -i * 0.628, 0)), C('#6a5a4c'));
  // porch lantern
  gb.add(box(0.08, 0.5, 0.08), M(3.25, 2.85, 5.0), woodD);
  gl.add(box(0.3, 0.36, 0.3), M(3.25, 2.45, 5.0), cream);
  grp.add(mesh(gb.build(), propMat)); grp.add(mesh(gl.build(), glowWarm, false));
  const light = new THREE.PointLight(0xffa550, 0, 16, 1.6); light.position.set(3.2, 2.4, 5.4); grp.add(light);
  grp.userData = { light, chimney: new THREE.Vector3(-2.4, 7.2, -1.6) };
  return grp;
}

export function makeWindmill() {
  const grp = new THREE.Group(), gb = new GeoBuilder();
  const stone = C('#9a92a0'), stoneD = C('#6d657a'), wood = C('#8a5a3c'), woodD = C('#5b3a2a'), roof = C('#c8553d'), cloth = C('#f0e2c4'), cloth2 = C('#e2a25a');
  gb.add(new THREE.CylinderGeometry(1.55, 2.5, 9.5, 9, 4), M(0, 4.75, 0), null, shade(stoneD, stone, 0, 9));
  gb.add(new THREE.CylinderGeometry(1.75, 1.75, 0.35, 9), M(0, 9.55, 0), woodD);
  gb.add(new THREE.ConeGeometry(2.05, 2.4, 9), M(0, 10.9, 0), null, shade(roof.clone().multiplyScalar(0.6), roof, 9.7, 12));
  gb.add(box(0.9, 1.8, 0.2), M(0, 0.9, 2.42, -0.1, 0, 0), woodD);
  gb.add(new THREE.CylinderGeometry(0.22, 0.22, 1.6, 6), M(0, 9.0, 1.7, Math.PI / 2, 0, 0), woodD);
  grp.add(mesh(gb.build(), propMat));
  const bb = new GeoBuilder();
  bb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 8), M(0, 0, 0, Math.PI / 2, 0, 0), wood);
  for (let i = 0; i < 4; i++) {
    const r = M(0, 0, 0, 0, 0, i * Math.PI / 2);
    bb.add(box(0.16, 6.6, 0.14), r.clone().multiply(M(0, 3.3, 0)), woodD);
    for (let k = 0; k < 4; k++) bb.add(box(1.25, 1.15, 0.05), r.clone().multiply(M(0.72, 1.7 + k * 1.25, 0.02, 0, 0.14, 0)), k % 2 ? cloth : cloth2);
  }
  const blades = mesh(bb.build(), propMat); blades.position.set(0, 9.0, 2.55); grp.add(blades);
  grp.userData.blades = blades;
  return grp;
}

export function makeLanternPosts(points) {
  const gb = new GeoBuilder(), gl = new GeoBuilder(), woodD = C('#5b3a2a'), cream = C('#ffe6b8'), iron = C('#3a3540');
  const lights = [];
  points.forEach((p, i) => {
    const m = M(p.x, p.y, p.z, 0, p.ry || 0, 0);
    gb.add(box(0.18, 3.0, 0.18), m.clone().multiply(M(0, 1.5, 0, 0, 0, 0.04)), woodD);
    gb.add(box(0.9, 0.12, 0.12), m.clone().multiply(M(0.4, 2.9, 0)), woodD);
    gb.add(box(0.36, 0.08, 0.36), m.clone().multiply(M(0.75, 2.72, 0)), iron);
    gl.add(box(0.28, 0.4, 0.28), m.clone().multiply(M(0.75, 2.48, 0)), cream);
    gb.add(box(0.36, 0.06, 0.36), m.clone().multiply(M(0.75, 2.26, 0)), iron);
    if (i % 2 === 0) { const l = new THREE.PointLight(0xffa550, 0, 13, 1.7); l.position.set(p.x + Math.cos(p.ry || 0) * 0.75, p.y + 2.3, p.z - Math.sin(p.ry || 0) * 0.75); lights.push(l); }
  });
  const g = new THREE.Group(); g.add(mesh(gb.build(), propMat)); g.add(mesh(gl.build(), glowWarm, false)); lights.forEach((l) => g.add(l));
  g.userData.lights = lights; return g;
}

// Timber-framed mine mouth with a cart of glowing ore.
export function makeMine() {
  const grp = new THREE.Group(), gb = new GeoBuilder(), woodD = C('#5b3a2a'), wood = C('#8a5a3c'), dark = C('#14101c'), iron = C('#4a4552'), rail = C('#7a7480');
  gb.add(box(3.4, 3.4, 2.4), M(0, 1.5, -1.6), dark);
  for (const x of [-1.75, 1.75]) gb.add(box(0.42, 3.9, 0.42), M(x, 1.8, 0, 0, 0, x > 0 ? 0.06 : -0.06), woodD);
  gb.add(box(4.6, 0.46, 0.5), M(0, 3.75, 0, 0, 0, 0.03), wood);
  gb.add(box(4.0, 0.3, 0.3), M(0, 3.2, -0.2), woodD);
  for (const x of [-0.7, 0.7]) gb.add(box(0.1, 0.1, 9), M(x, 0.1, 3.2), rail);
  for (let i = 0; i < 8; i++) gb.add(box(2.0, 0.08, 0.26), M(0, 0.04, -0.6 + i * 1.1), woodD);
  // cart
  const cm = M(0, 0, 5.2);
  gb.add(box(1.5, 0.75, 2.0), cm.clone().multiply(M(0, 0.85, 0)), iron);
  gb.add(box(1.62, 0.12, 2.12), cm.clone().multiply(M(0, 1.25, 0)), C('#6b6474'));
  for (const [x, z] of [[-0.7, -0.65], [0.7, -0.65], [-0.7, 0.65], [0.7, 0.65]]) gb.add(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 8), cm.clone().multiply(M(x, 0.4, z, 0, 0, Math.PI / 2)), C('#2c2832'));
  grp.add(mesh(gb.build(), propMat));
  const ore = new THREE.Mesh(crystalGeo(9, 7), crystalMats[0]); ore.scale.setScalar(0.42); ore.position.set(0, 1.25, 5.2); grp.add(ore);
  const ore2 = new THREE.Mesh(crystalGeo(12, 5), crystalMats[1]); ore2.scale.setScalar(0.3); ore2.position.set(0.3, 1.25, 5.7); ore2.rotation.y = 2; grp.add(ore2);
  const l = new THREE.PointLight(0x40e0ff, 0, 10, 1.8); l.position.set(0, 2.2, 5.2); grp.add(l); grp.userData.light = l;
  return grp;
}

export function makeAirship() {
  const grp = new THREE.Group(), gb = new GeoBuilder(), gl = new GeoBuilder();
  const a1 = C('#f3e3c0'), a2 = C('#d9503a'), wood = C('#8a5a3c'), woodD = C('#5b3a2a'), brass = C('#c9a24a');
  const bal = new THREE.SphereGeometry(5, 14, 10);
  gb.add(bal, M(0, 9, 0, 0, 0, 0, 1, 0.9, 2.4), null, (c, lx, ly, lz) => { const a = Math.atan2(ly, lx); c.copy(Math.floor((a + Math.PI) / (Math.PI / 7)) % 2 ? a1 : a2).multiplyScalar(0.72 + 0.28 * (ly / 5 * 0.5 + 0.5)); });
  gb.add(new THREE.ConeGeometry(1.6, 3, 8), M(0, 9, 12.6, Math.PI / 2, 0, 0), brass);
  for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) gb.add(box(0.15, 3.6, 3.2), M(0, 9, -10.5, 0, 0, r).multiply(M(0, 2.6, 0)), a2);
  const hull = new THREE.SphereGeometry(2.2, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  gb.add(hull, M(0, 1.9, 0, 0, 0, 0, 1, 0.85, 2.6), null, shade(woodD, wood, 0, 2));
  gb.add(box(4.0, 0.2, 10.6), M(0, 1.95, 0), wood);
  gb.add(box(2.4, 1.7, 3.2), M(0, 2.9, -1.6), a1); gb.add(box(2.8, 0.25, 3.6), M(0, 3.85, -1.6), a2);
  for (const [x, z] of [[-1.8, 4], [1.8, 4], [-1.8, -4.4], [1.8, -4.4], [-1.9, 0], [1.9, 0]]) gb.add(new THREE.CylinderGeometry(0.04, 0.04, 4.6, 4), M(x * 0.85, 4.3, z, 0, 0, x > 0 ? 0.1 : -0.1), woodD);
  gl.add(box(0.5, 0.6, 0.5), M(0, 2.5, 5.0), C('#ffe6b8')); gl.add(box(1.0, 0.7, 0.05), M(0, 3.0, 0.02), C('#ffe6b8'));
  grp.add(mesh(gb.build(), propMat)); grp.add(mesh(gl.build(), glowWarm, false));
  const pb = new GeoBuilder(); for (let i = 0; i < 3; i++) pb.add(box(0.5, 2.4, 0.08), M(0, 0, 0, 0, 0, i * 2.094).multiply(M(0, 1.2, 0, 0, 0.4, 0)), brass);
  const prop = mesh(pb.build(), propMat); prop.position.set(0, 2.2, -6.3); grp.add(prop); grp.userData.prop = prop;
  return grp;
}

export function makeWhale() {
  const gb = new GeoBuilder(), top = C('#2b4a7a'), belly = C('#d9e6ee'), spot = C('#7fd6e6');
  const prof = [[0, -1], [0.55, -0.93], [0.9, -0.7], [1.0, -0.35], [0.95, 0.0], [0.72, 0.4], [0.42, 0.72], [0.2, 0.92], [0.1, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.LatheGeometry(prof, 10); body.rotateX(-Math.PI / 2);   // nose toward +z
  const cf = (c, lx, ly, lz, w) => { const t = THREE.MathUtils.clamp(w.y / 4 + 0.5, 0, 1); c.copy(belly).lerp(top, t * t * (3 - 2 * t)); if (t > 0.75 && Math.sin(w.z * 1.3) * Math.sin(w.x * 2.1) > 0.55) c.lerp(spot, 0.6); };
  gb.add(body, M(0, 0, 0, 0, 0, 0, 5, 4, 17), null, cf);
  for (const s of [-1, 1]) {
    gb.add(new THREE.ConeGeometry(2.2, 8, 4), M(s * 5.5, -1.6, 5, 0, 0, s * 1.9, 1, 1, 0.25), top);
    gb.add(new THREE.ConeGeometry(2.6, 7, 4), M(s * 3.0, 0.2, -18.5, Math.PI / 2 - 0.2, 0, s * 1.15, 1, 1, 0.22), top);
  }
  gb.add(new THREE.ConeGeometry(1.2, 3.5, 4), M(0, 3.9, -3, -0.7, 0, 0, 0.3, 1, 1), top);
  const m = new THREE.Mesh(gb.build(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6 }));
  return m;
}

export function makeBirds(count = 36, seed = 3) {
  const r = mulberry32(seed);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.45, 0, 0, -0.35, 1.5, 0, -0.1, 0, 0, 0.45, -1.5, 0, -0.1, 0, 0, -0.35, 0, 0.12, 0.6, 0.12, 0, -0.5, -0.12, 0, -0.5], 3));
  const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const fl = (i / 12) | 0;
    a.set([120 + fl * 90 + r() * 22, 18 + fl * 26 + r() * 10, fl * 2.1 + r() * 0.5, 0.05 + 0.012 * fl], i * 4);
    b.set([r() * 6.28, 0.8 + r() * 0.5, (fl % 2 ? -1 : 1), r()], i * 4);
  }
  g.setAttribute('aOrbit', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aMisc', new THREE.InstancedBufferAttribute(b, 4));
  g.instanceCount = count;
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aOrbit; attribute vec4 aMisc; uniform float uTime; varying float vT;
      void main(){
        float ang=aOrbit.z+uTime*aOrbit.w*aMisc.z; vec3 c=vec3(cos(ang)*aOrbit.x,aOrbit.y+sin(uTime*0.4+aMisc.x)*2.,sin(ang)*aOrbit.x);
        vec3 fwd=vec3(-sin(ang),0.,cos(ang))*aMisc.z; vec3 rt=vec3(fwd.z,0.,-fwd.x);
        vec3 p=position*aMisc.y; float flap=sin(uTime*7.*(0.8+aMisc.w*0.4)+aMisc.x);
        p.y+=abs(position.x)*flap*0.55; vT=abs(position.x);
        gl_Position=projectionMatrix*viewMatrix*vec4(c+rt*p.x+vec3(0.,p.y,0.)+fwd*p.z,1.);
      }`,
    fragmentShader: /* glsl */`uniform vec3 uAmbSky; uniform vec3 uLightColor; varying float vT; void main(){ gl_FragColor=vec4((uAmbSky*0.5+uLightColor*0.35)*mix(vec3(0.9,0.85,0.8),vec3(0.35,0.3,0.4),step(1.1,vT)),1.); }`,
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
export { SEA_Y };
