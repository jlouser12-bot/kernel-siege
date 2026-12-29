import * as THREE from 'three';
import { GLSL_NOISE, GLSL_ATMO, mulberry32 } from './util.js';
import { U, SEA_Y } from './atmosphere.js';

export function makePond(geo, pos) {
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`varying vec3 vW; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uSunDisc; uniform vec3 uAmbSky; varying vec3 vW;
      ${GLSL_NOISE}${GLSL_ATMO}
      void main(){
        vec2 p=vW.xz;
        float e=0.18;
        vec2 f1=p*0.9+uTime*vec2(0.25,-0.18), f2=p*2.1-uTime*vec2(0.2,0.3);
        float h0=vnoise(f1)+0.5*vnoise(f2);
        float hx=vnoise(f1+vec2(e,0.))+0.5*vnoise(f2+vec2(e*2.3,0.));
        float hz=vnoise(f1+vec2(0.,e))+0.5*vnoise(f2+vec2(0.,e*2.3));
        vec3 N=normalize(vec3((h0-hx)*0.5,1.,(h0-hz)*0.5));
        vec3 V=normalize(cameraPosition-vW);
        float fr=0.06+0.94*pow(1.-max(dot(N,V),0.),4.);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        float mu=max(dot(R,uSunDir),0.);
        vec3 skyc=mix(uHorizon,uZenith,1.-exp(-R.y*3.2))+uSunGlow*(pow(mu,5.)*0.3+pow(mu,48.)*0.55);
        skyc=mix(skyc,atmoFog(R),exp(-R.y*10.));
        vec3 deep=vec3(0.03,0.22,0.26)*(uAmbSky*1.6+0.08);
        vec3 col=mix(deep,skyc,fr)+uSunDisc*0.08*pow(mu,600.);
        gl_FragColor=vec4(col,mix(0.72,0.98,fr));
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.renderOrder = 2;
  return m;
}

// A falling sheet of water from a lip point, arcing out and down into the clouds.
export function makeWaterfall(lip, dir, width = 4.2, fall = null, seed = 1) {
  const drop = fall ?? (lip.y - SEA_Y - 6), G = 9, T = Math.sqrt(2 * drop / G), v0 = 2.6;
  const SEG = 40, pos = [], uv = [], idx = [];
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  for (let layer = 0; layer < 2; layer++) {
    const base = pos.length / 3;
    for (let i = 0; i <= SEG; i++) {
      const s = i / SEG, t = s * T, out = v0 * t + layer * 0.35 - 0.6, y = -0.5 * G * t * t, w = width * (0.5 + 0.35 * s) * (layer ? 0.8 : 1);
      for (const e of [-1, 1]) {
        pos.push(lip.x + dir.x * out + side.x * e * w, lip.y + y - 0.05, lip.z + dir.z * out + side.z * e * w);
        uv.push(e * 0.5 + 0.5 + layer * 0.37, drop * s);
      }
      if (i < SEG) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uDrop: { value: drop }, uSeed: { value: seed * 13.7 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uDrop; uniform float uSeed; uniform vec3 uLightColor; uniform vec3 uAmbSky; uniform vec3 uLightDir; varying vec2 vUv; varying vec3 vW;
      ${GLSL_NOISE}${GLSL_ATMO}
      void main(){
        float s=vUv.y/uDrop;
        float sp=6.+18.*sqrt(s);
        vec2 q=vec2(vUv.x*5.+uSeed, vUv.y*0.22-uTime*sp*0.16);
        float n=fbm3(q*vec2(1.6,1.))*0.65+vnoise(q*vec2(5.,0.6)+3.)*0.5;
        float edge=smoothstep(0.,0.22,fract(vUv.x))*smoothstep(1.,0.78,fract(vUv.x));
        float a=smoothstep(0.32,0.78,n)*edge;
        a=mix(a,edge*0.9,smoothstep(0.06,0.,s));           // solid at the lip
        a*=smoothstep(1.,0.72,s);                           // dissolves into mist
        vec3 V=normalize(vW-cameraPosition);
        float mu=max(dot(V,uSunDir),0.);
        vec3 col=uAmbSky*1.5+uLightColor*(0.55+0.5*n)+uSunGlow*pow(mu,3.)*1.2;
        col*=mix(vec3(0.55,0.85,0.95),vec3(1.),smoothstep(0.4,0.9,n));
        gl_FragColor=vec4(col,a*0.92);
      }`,
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3;
  const foot = new THREE.Vector3(lip.x + dir.x * v0 * T, lip.y - drop, lip.z + dir.z * v0 * T);
  return { mesh: m, foot };
}

// Soft sprite particles. kind 0 = rising mist, 1 = drifting motes around the player, 2 = chimney smoke
export function makeSprites(count, kind, origin, spread, size, seed = 1) {
  const r = mulberry32(seed), a = new Float32Array(count * 4), p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = r(); a[i * 4 + 3] = r(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(a, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uOrigin: { value: origin.clone() }, uSpread: { value: spread.clone() }, uSize: { value: size }, uScale: { value: 500 } },
    transparent: true, depthWrite: false, blending: kind === 1 ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform float uTime; uniform vec3 uOrigin; uniform vec3 uSpread; uniform float uSize; uniform float uScale; uniform vec3 uPlayer; uniform float uNight;
      varying float vA; varying float vS;
      void main(){
        vec3 p; float life; vS=aSeed.w;
        #if ${kind}==0
          life=fract(aSeed.w+uTime*(0.05+0.05*aSeed.x));
          p=uOrigin+(aSeed.xyz-0.5)*uSpread*vec3(1.,0.3,1.)*(0.5+life);
          p.y+=life*uSpread.y; p.x+=life*life*6.;
          vA=sin(life*3.14159)*0.5; gl_PointSize=uSize*(0.6+1.6*life);
        #elif ${kind}==1
          vec3 w=aSeed.xyz*uSpread+vec3(uTime*0.35,sin(uTime*0.3+aSeed.w*30.)*0.6,uTime*0.12)*(0.5+aSeed.w);
          p=uPlayer+mod(w-uPlayer,uSpread)-uSpread*0.5; life=0.5;
          float tw=0.5+0.5*sin(uTime*(1.+2.*aSeed.x)+aSeed.w*50.);
          vA=mix(0.35,tw*tw*1.6,uNight)*smoothstep(uSpread.x*0.5,uSpread.x*0.3,length(p-uPlayer)); gl_PointSize=uSize*(0.5+aSeed.y);
        #else
          life=fract(aSeed.w+uTime*0.09);
          p=uOrigin+vec3((aSeed.x-0.5)*0.4+life*life*5.,life*7.,(aSeed.z-0.5)*0.4+life*1.2);
          vA=sin(life*3.14159)*0.42*(1.-life*0.5); gl_PointSize=uSize*(0.4+1.8*life);
        #endif
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize*=uScale/max(-mv.z,2.5);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLightColor; uniform vec3 uAmbSky; uniform vec3 uCloudLit; uniform float uNight; varying float vA; varying float vS;
      void main(){
        float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.05,d);
        #if ${kind}==1
          vec3 col=mix(uLightColor*1.6+0.2, mix(vec3(0.7,1.6,0.5),vec3(1.8,1.3,0.4),vS)*1.6, uNight);
          a*=a;
        #elif ${kind}==0
          vec3 col=uCloudLit*0.9+uAmbSky*0.4;
        #else
          vec3 col=(uAmbSky*1.2+uLightColor*0.5)*vec3(0.8,0.78,0.85);
        #endif
        gl_FragColor=vec4(col,a*vA);
      }`,
  });
  const m = new THREE.Points(g, mat); m.frustumCulled = false; m.renderOrder = 4;
  return m;
}
