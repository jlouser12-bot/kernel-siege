import * as THREE from 'three';
import { GLSL_NOISE, GLSL_ATMO, mulberry32, smooth, lerp, blob } from './util.js';

export const SEA_Y = -64;

// Uniforms shared by every custom shader in the scene.
export const U = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uLightDir: { value: new THREE.Vector3(0, 1, 0) },
  uLightColor: { value: new THREE.Color() },
  uSunGlow: { value: new THREE.Color() },
  uSunDisc: { value: new THREE.Color() },
  uFogColor: { value: new THREE.Color() },
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uCloudLit: { value: new THREE.Color() },
  uCloudShade: { value: new THREE.Color() },
  uAmbSky: { value: new THREE.Color() },
  uNight: { value: 0 },
  uFogDensity: { value: 0.0016 },
  uPlayer: { value: new THREE.Vector3() },
};

// Palette keyed on sun elevation (sine of the angle above the horizon). Linear colour.
const KEYS = [
  { e: -0.30, zen: [0.006, 0.012, 0.040], hor: [0.030, 0.055, 0.130], fog: [0.026, 0.045, 0.105], glow: [0, 0, 0], disc: [0, 0, 0], light: [0.30, 0.42, 0.75], li: 0.55, sky: [0.060, 0.095, 0.230], gnd: [0.020, 0.022, 0.050], cl: [0.20, 0.27, 0.46], cs: [0.022, 0.032, 0.080], night: 1, fd: 0.0013 },
  { e: -0.07, zen: [0.022, 0.040, 0.150], hor: [0.520, 0.200, 0.260], fog: [0.250, 0.130, 0.230], glow: [0.90, 0.26, 0.10], disc: [0, 0, 0], light: [0.9, 0.45, 0.4], li: 0.0, sky: [0.190, 0.160, 0.360], gnd: [0.085, 0.050, 0.075], cl: [0.80, 0.36, 0.40], cs: [0.085, 0.060, 0.170], night: 0.55, fd: 0.0016 },
  { e: 0.10, zen: [0.070, 0.150, 0.470], hor: [1.000, 0.480, 0.230], fog: [0.780, 0.420, 0.330], glow: [1.30, 0.52, 0.16], disc: [16, 7.5, 2.6], light: [1.00, 0.56, 0.30], li: 4.2, sky: [0.360, 0.330, 0.600], gnd: [0.230, 0.130, 0.110], cl: [1.05, 0.66, 0.44], cs: [0.270, 0.170, 0.370], night: 0.12, fd: 0.0017 },
  { e: 0.42, zen: [0.060, 0.240, 0.720], hor: [0.520, 0.720, 0.950], fog: [0.520, 0.700, 0.920], glow: [0.50, 0.44, 0.32], disc: [14, 13, 11], light: [1.00, 0.92, 0.80], li: 3.4, sky: [0.420, 0.560, 0.900], gnd: [0.260, 0.240, 0.190], cl: [1.00, 0.98, 0.95], cs: [0.420, 0.520, 0.760], night: 0, fd: 0.0012 },
  { e: 1.00, zen: [0.045, 0.210, 0.700], hor: [0.480, 0.700, 0.960], fog: [0.500, 0.700, 0.940], glow: [0.40, 0.38, 0.30], disc: [14, 13.5, 12], light: [1.00, 0.96, 0.90], li: 3.6, sky: [0.440, 0.600, 0.950], gnd: [0.280, 0.260, 0.200], cl: [1.00, 1.00, 1.00], cs: [0.460, 0.560, 0.800], night: 0, fd: 0.0011 },
];
const WEST = new THREE.Vector3(-0.42, 0, -1).normalize();
const UPT = new THREE.Vector3(0.22, 1, -0.06).normalize();
const _a = [0, 0, 0];
function mix3(a, b, t, out) { out.setRGB(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)); }

export const sky = { tod: 0.728, elev: 0, lightIntensity: 0, hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), night: 0 };

export function updateSky(tod) {
  sky.tod = tod;
  const th = (tod - 0.25) * Math.PI * 2;
  const s = U.uSunDir.value.copy(WEST).multiplyScalar(-Math.cos(th)).addScaledVector(UPT, Math.sin(th)).normalize();
  const e = s.y; sky.elev = e;
  let i = 0; while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
  const A = KEYS[i], B = KEYS[i + 1];
  const t = smooth(A.e, B.e, e);
  mix3(A.zen, B.zen, t, U.uZenith.value); mix3(A.hor, B.hor, t, U.uHorizon.value);
  mix3(A.fog, B.fog, t, U.uFogColor.value); mix3(A.glow, B.glow, t, U.uSunGlow.value);
  mix3(A.disc, B.disc, t, U.uSunDisc.value); mix3(A.cl, B.cl, t, U.uCloudLit.value);
  mix3(A.cs, B.cs, t, U.uCloudShade.value); mix3(A.sky, B.sky, t, sky.hemiSky); mix3(A.gnd, B.gnd, t, sky.hemiGround);
  mix3(A.light, B.light, t, U.uLightColor.value);
  U.uAmbSky.value.copy(sky.hemiSky);
  sky.night = U.uNight.value = lerp(A.night, B.night, t);
  U.uFogDensity.value = lerp(A.fd, B.fd, t);
  let li = lerp(A.li, B.li, t);
  const L = U.uLightDir.value;
  if (e > -0.07) { L.copy(s); if (L.y < 0.05) { L.y = 0.05; L.normalize(); } li *= smooth(-0.07, 0.04, e); }
  else { L.set(-s.x, Math.abs(s.y) + 0.45, -s.z).normalize(); li *= smooth(-0.07, -0.2, e); }
  sky.lightIntensity = li;
}

export function makeSkyDome() {
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main(){ vDir=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }`,
    fragmentShader: /* glsl */`
      varying vec3 vDir; uniform float uTime; uniform float uNight; uniform vec3 uSunDisc; uniform vec3 uCloudLit; uniform vec3 uLightDir;
      ${GLSL_NOISE}
      ${GLSL_ATMO}
      void main(){
        vec3 d=normalize(vDir);
        float h=max(d.y,0.);
        float mu=max(dot(d,uSunDir),0.);
        vec3 col=mix(uHorizon,uZenith,1.-exp(-h*3.2));
        col+=uSunGlow*(pow(mu,5.)*0.24+pow(mu,48.)*0.36+pow(mu,400.)*0.4);
        // thin high streaks that catch the last light
        vec2 cp=d.xz/(d.y+0.22)*1.3+uTime*vec2(0.004,0.0015);
        float ci=smoothstep(0.50,0.86,fbm(cp*vec2(1.0,2.6)))*smoothstep(0.03,0.3,d.y);
        col=mix(col,uCloudLit*0.95+uSunGlow*(0.25+pow(mu,4.)*0.9),ci*0.5);
        // stars
        vec2 sp=d.xz/(abs(d.y)+0.35)*70.; vec2 sc=floor(sp);
        float sr=hash12(sc); vec2 so=vec2(hash12(sc+3.1),hash12(sc+7.7))*0.6+0.2;
        float star=smoothstep(0.09,0.0,length(fract(sp)-so))*step(0.86,sr);
        star*=0.6+0.4*sin(uTime*2.5+sr*40.);
        col+=vec3(0.85,0.92,1.)*star*uNight*uNight*3.0*smoothstep(0.0,0.25,d.y)*(0.3+sr);
        // moon
        float mm=dot(d,uLightDir);
        col+=vec3(0.9,0.95,1.)*(smoothstep(0.99955,0.9997,mm)*9.+pow(max(mm,0.),300.)*0.35)*smoothstep(0.75,1.,uNight);
        // haze band and below-horizon fill
        col=mix(col,atmoFog(d),exp(-h*10.));
        if(d.y<0.) col=atmoFog(d);
        col+=uSunDisc*smoothstep(0.99935,0.99965,dot(d,uSunDir))*step(-0.02,d.y);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

const SEA_FN = /* glsl */`
float seaH(vec2 p, float t){
  vec2 q=p*0.0032+t*vec2(0.0045,0.0016);
  float n=fbm3(q);
  float b=1.-abs(2.*vnoise(q*2.6+7.3)-1.);
  return n*0.78+b*b*0.34*n;
}
float seaHd(vec2 p, float t){
  vec2 q=p*0.0032+t*vec2(0.0045,0.0016);
  float n=fbm(q);
  float b=1.-abs(2.*vnoise(q*2.6+7.3)-1.);
  float c=1.-abs(2.*vnoise(q*7.1+1.3+t*0.004)-1.);
  return n*0.78+b*b*0.34*n+c*c*0.05;
}`;

export function makeCloudSea() {
  // radial grid, dense near the middle where the player is
  const RINGS = 150, SEGS = 220, RAD = 9000;
  const pos = new Float32Array((RINGS + 1) * SEGS * 3), idx = [];
  for (let i = 0; i <= RINGS; i++) {
    const r = RAD * Math.pow(i / RINGS, 2.4);
    for (let j = 0; j < SEGS; j++) {
      const a = (j + (i % 2) * 0.5) / SEGS * Math.PI * 2, k = (i * SEGS + j) * 3;
      pos[k] = Math.cos(a) * r; pos[k + 1] = 0; pos[k + 2] = Math.sin(a) * r;
    }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) {
    const a = i * SEGS + j, b = i * SEGS + (j + 1) % SEGS, c = (i + 1) * SEGS + j, d = (i + 1) * SEGS + (j + 1) % SEGS;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uAmp: { value: 34 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uAmp; varying vec3 vW; varying float vH;
      ${GLSL_NOISE}${SEA_FN}
      void main(){ vec3 p=position; float h=seaH(p.xz,uTime); vH=h; p.y+=h*uAmp; vW=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uAmp; uniform vec3 uLightDir; uniform vec3 uLightColor; uniform vec3 uCloudLit; uniform vec3 uCloudShade;
      varying vec3 vW; varying float vH;
      ${GLSL_NOISE}${SEA_FN}${GLSL_ATMO}
      void main(){
        vec2 p=vW.xz; float dist=length(vW-cameraPosition);
        float e=2.0+dist*0.012;
        float h0=seaHd(p,uTime), hx=seaHd(p+vec2(e,0.),uTime), hz=seaHd(p+vec2(0.,e),uTime);
        vec3 N=normalize(vec3((h0-hx)*uAmp*1.6, e, (h0-hz)*uAmp*1.6));
        vec3 V=normalize(vW-cameraPosition);
        float ndl=dot(N,uLightDir);
        float lit=smoothstep(-0.25,0.75,ndl);
        float hn=smoothstep(0.18,0.72,h0);
        vec3 col=mix(uCloudShade,uCloudLit,lit*(0.35+0.65*hn));
        col*=mix(0.74,1.06,hn);
        float mu=max(dot(V,uSunDir),0.);
        col+=uSunGlow*(pow(mu,4.)*0.30+pow(mu,24.)*0.55)*hn;      // silver lining toward the sun
        col+=uCloudLit*pow(1.-max(dot(N,-V),0.),3.)*0.10;
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.position.y = SEA_Y; m.frustumCulled = false;
  return m;
}

// Chunky drifting cloud banks at three heights.
export function makeCloudPuffs(seed = 7) {
  const rnd = mulberry32(seed);
  const pos = [], nrm = [], ctr = [];
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  function cloud(cx, cy, cz, size, flat, count) {
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) - 0.5 : 0;
      const r = size * (0.55 + 0.6 * rnd()) * (1 - Math.abs(t) * 0.75);
      const ox = t * size * 3.0 + (rnd() - 0.5) * size * 0.6, oy = (rnd() - 0.35) * size * 0.45 * flat, oz = (rnd() - 0.5) * size * 1.3;
      const g = blob(r, 2, 0.10, (rnd() * 1e6) | 0, flat * (0.7 + 0.25 * rnd()));
      const p = g.attributes.position;
      const ang = rnd() * 6.28, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k); n.copy(v).normalize();
        if (v.y < -r * 0.25) v.y = -r * 0.25 + (v.y + r * 0.25) * 0.25;   // flatter bellies
        const x = v.x * ca - v.z * sa, z = v.x * sa + v.z * ca;
        pos.push(cx + ox + x, cy + oy + v.y, cz + oz + z); nrm.push(n.x * ca - n.z * sa, n.y, n.x * sa + n.z * ca);
        ctr.push(cx, cy, cz);
      }
    }
  }
  const ring = (count, r0, r1, y0, y1, s0, s1, flat, n0, n1) => {
    for (let i = 0; i < count; i++) {
      const a = rnd() * 6.283, r = lerp(r0, r1, Math.sqrt(rnd()));
      cloud(Math.cos(a) * r, lerp(y0, y1, rnd()), Math.sin(a) * r, lerp(s0, s1, rnd()), flat, (n0 + rnd() * (n1 - n0)) | 0);
    }
  };
  ring(26, 170, 900, SEA_Y + 14, SEA_Y + 44, 22, 46, 0.8, 4, 8);     // towers rising out of the sea
  ring(16, 130, 700, -10, 80, 10, 22, 0.62, 3, 6);                    // drifting between the islands
  ring(18, 500, 2200, 140, 420, 50, 120, 0.42, 4, 8);                 // high decks
  ring(10, 1400, 3200, SEA_Y + 30, 120, 110, 220, 0.75, 5, 9);        // far giants
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aCenter', new THREE.Float32BufferAttribute(ctr, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */`
      attribute vec3 aCenter; uniform float uTime; varying vec3 vW; varying vec3 vN; varying float vY;
      void main(){ vec3 p=position; float ph=aCenter.x*0.01+aCenter.z*0.013;
        p.x+=uTime*0.55+sin(uTime*0.05+ph)*6.; p.y+=sin(uTime*0.11+ph)*2.;
        vY=(position.y-aCenter.y); vN=normal; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLightDir; uniform vec3 uCloudLit; uniform vec3 uCloudShade; varying vec3 vW; varying vec3 vN; varying float vY;
      ${GLSL_ATMO}
      void main(){
        vec3 Nf=normalize(cross(dFdx(vW),dFdy(vW)));
        vec3 N=normalize(mix(Nf,normalize(vN),0.55));
        vec3 V=normalize(vW-cameraPosition);
        float lit=smoothstep(-0.35,0.85,dot(N,uLightDir));
        vec3 col=mix(uCloudShade,uCloudLit,lit);
        col*=mix(0.80,1.08,N.y*0.5+0.5);
        float mu=max(dot(V,uSunDir),0.);
        float rim=pow(1.-abs(dot(N,V)),2.5);
        col+=uSunGlow*(pow(mu,6.)*0.55*rim+pow(mu,3.)*0.10);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  return m;
}
