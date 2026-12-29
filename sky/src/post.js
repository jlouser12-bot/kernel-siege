import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { U, SEA_Y } from './atmosphere.js';
import { GLSL_ATMO } from './util.js';

const VS = /* glsl */`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

// Renders the scene, then adds height haze and light shafts using the depth buffer.
class ScenePass extends Pass {
  constructor(scene, camera, samples) {
    super();
    this.scene = scene; this.camera = camera;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: true });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4); this.rt.depthTexture.type = THREE.UnsignedIntType;
    this.rays = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.rays.texture.minFilter = this.rays.texture.magFilter = THREE.LinearFilter;
    this.sunUv = new THREE.Vector3();
    this.rayMat = new THREE.ShaderMaterial({
      uniforms: { tDepth: { value: this.rt.depthTexture }, uSun: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uStrength: { value: 0 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: /* glsl */`
        uniform sampler2D tDepth; uniform vec2 uSun; uniform float uAspect; uniform float uStrength; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        void main(){
          if(uStrength<=0.001){ gl_FragColor=vec4(0.); return; }
          const int N=44; vec2 d=(uSun-vUv); float len=length(d*vec2(uAspect,1.));
          d*=min(1.,0.9/max(len,1e-4))/float(N);
          vec2 p=vUv+d*h(gl_FragCoord.xy); float acc=0., w=1.;
          for(int i=0;i<N;i++){
            vec2 q=clamp(p,0.,1.);
            float sky=step(0.99999,texture2D(tDepth,q).x);
            vec2 e=(q-uSun)*vec2(uAspect,1.); float g=exp(-dot(e,e)*7.)+0.25*exp(-dot(e,e)*1.2);
            acc+=sky*g*w; w*=0.972; p+=d;
          }
          gl_FragColor=vec4(acc/float(N)*uStrength);
        }`,
    });
    this.compMat = new THREE.ShaderMaterial({
      uniforms: { ...U, tColor: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, tRays: { value: this.rays.texture },
        uInvProj: { value: new THREE.Matrix4() }, uInvView: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uSeaY: { value: SEA_Y }, uFade: { value: 0 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: /* glsl */`
        uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tRays; uniform mat4 uInvProj; uniform mat4 uInvView; uniform vec3 uCam;
        uniform float uFogDensity; uniform float uSeaY; uniform float uFade; uniform vec3 uCloudLit; varying vec2 vUv;
        ${GLSL_ATMO}
        void main(){
          vec3 col=texture2D(tColor,vUv).rgb; float d=texture2D(tDepth,vUv).x;
          if(d<0.99999){
            vec4 vp=uInvProj*vec4(vUv*2.-1.,d*2.-1.,1.); vp/=vp.w; vec3 wp=(uInvView*vp).xyz;
            vec3 ray=wp-uCam; float dist=length(ray); vec3 dir=ray/dist;
            float b=0.011; float dy=dir.y; if(abs(dy)<1e-4) dy=1e-4;
            float od=uFogDensity*exp(-b*(uCam.y-uSeaY))*(1.-exp(-b*dy*dist))/(b*dy);
            od+=dist*uFogDensity*0.05;
            float f=1.-exp(-max(od,0.)); f=clamp(f,0.,1.);
            col=mix(col,atmoFog(dir),f);
          }
          float r=texture2D(tRays,vUv).r;
          col+=uSunGlow*r;
          col=mix(col,uCloudLit*1.3+0.15,uFade);
          gl_FragColor=vec4(col,1.);
        }`,
    });
    this.fsq = new FullScreenQuad(this.compMat);
    this.rayStrength = 0.2;
  }
  setSize(w, h) {
    this.rt.setSize(w, h);
    this.rays.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
    this.rayMat.uniforms.uAspect.value = w / h;
  }
  render(renderer, writeBuffer) {
    const cam = this.camera;
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, cam);
    // sun position on screen
    const s = this.sunUv.copy(cam.position).addScaledVector(U.uSunDir.value, 1000).project(cam);
    const fwd = cam.getWorldDirection(new THREE.Vector3()).dot(U.uSunDir.value);
    const off = Math.max(Math.abs(s.x), Math.abs(s.y));
    const st = fwd > 0 ? THREE.MathUtils.smoothstep(fwd, 0.1, 0.45) * (1 - THREE.MathUtils.smoothstep(off, 1.0, 1.9)) : 0;
    const glow = U.uSunGlow.value; const gmag = Math.min(1.5, glow.r + glow.g + glow.b);
    this.rayMat.uniforms.uSun.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5);
    this.rayMat.uniforms.uStrength.value = st * this.rayStrength * (gmag > 0.01 ? 1 : 0) * THREE.MathUtils.smoothstep(U.uSunDir.value.y, -0.12, 0.02);
    this.fsq.material = this.rayMat; renderer.setRenderTarget(this.rays); this.fsq.render(renderer);
    const u = this.compMat.uniforms;
    u.uInvProj.value.copy(cam.projectionMatrixInverse); u.uInvView.value.copy(cam.matrixWorld); u.uCam.value.copy(cam.position);
    this.fsq.material = this.compMat; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.fsq.render(renderer);
  }
}

const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uExposure: { value: 1.0 }, uTime: U.uTime },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uExposure; uniform float uTime; varying vec2 vUv;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb*uExposure;
      vec2 q=vUv-0.5; c*=1.-dot(q,q)*0.55;
      vec3 t=aces(c*0.9);
      float l=dot(t,vec3(0.2126,0.7152,0.0722)); t=mix(vec3(l),t,1.12);
      t=pow(clamp(t,0.,1.),vec3(1./2.2));
      t+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.;
      gl_FragColor=vec4(t,1.);
    }`,
};

export function makePost(renderer, scene, camera, samples = 4) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const composer = new EffectComposer(renderer, rt);
  const scenePass = new ScenePass(scene, camera, samples);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.6, 1.15);
  const fin = new ShaderPass(FinalShader);
  composer.addPass(scenePass); composer.addPass(bloom); composer.addPass(fin);
  return { composer, scenePass, bloom, fin };
}
