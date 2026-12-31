 




const oneWater = (() => {
  if (!(window.HELD && HELD.onewater)) return null;
  const m = scene.children.find(o => o.isMesh && o.renderOrder === 2 && o.material.isShaderMaterial && /float e = abs\(vU\.x/.test(o.material.fragmentShader)); if (!m) return null;
  const g = m.geometry, uv = g.attributes.uv, LIP = uv.getY(10 * 7), END = uv.getY(uv.count - 1), old = m.material;
  m.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U },
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; varying vec2 vU; ${SKY} uniform vec3 uAmb;
    const float LIP = ${LIP.toFixed(2)}, END = ${END.toFixed(2)};
    void main(){
      float t = uTime, x = vU.x * 2. - 1., L = vU.y, ax = abs(x), run = smoothstep(LIP - 2.4, LIP, L), fall = smoothstep(LIP - .1, LIP + 1.6, L), q = max(L - LIP, 0.);
      vec3 lit = uAmb * 1.25 + uSunCol * .13, bright = uAmb * 1.05 + uSunCol * .26, v = normalize(vW - cameraPosition);
      vec3 c; float al;
      /* the brook: threads that lie along the current and wander, no two alike */
      float w1 = sin(L * 1.15 - t * 1.9 + x * 1.7), w2 = sin(L * 2.3 - t * 3.1 - x * 2.6 + w1), bend = .5 * sin(L * .8 - t * .55) + .22 * w1;
      vec2 s = vec2(.55 * cos(L * 3.4 - t * 3.6 + x * 2.) + .3 * cos(L * 6.1 - t * 5.2 - x * 3.7), .5 * cos(x * 6. + bend * 2. + L * .7 - t * 1.3)) * (.05 + .05 * run);
      vec3 n = normalize(vec3(s.x, 1., s.y)), r = reflect(v, n); r.y = abs(r.y); float f = .04 + .96 * pow(1. - max(dot(-v, n), 0.), 4.);
      float deep = 1. - ax * ax;
      if (fall < 1.) {
        c = mix(vec3(.10, .40, .38), vec3(.03, .19, .22), deep * .8) * lit; c = mix(c, skyGrad(r), f * .8);
        float th = 1. - abs(sin(x * 5.3 + bend * 1.6 + 1.)); th = smoothstep(.62, 1., th) * smoothstep(-.35, 1., w2) * smoothstep(1., .6, ax); /* a thread of light, broken along its length */
        float bank = smoothstep(.10, .03, abs(ax - .80 - .045 * sin(L * 2.1 + x * 2.) - .02 * w2)) * (.4 + .35 * w1);
        c = mix(c, bright, clamp(th * (.17 + .34 * run) + max(bank, 0.) * .30, 0., 1.)); al = mix(.72, .9, deep) * smoothstep(.2, 2.4, L) * smoothstep(1., .8, ax);
      } else { c = bright; al = 0.; }
      if (fall > 0.) { /* the fall: strands that hold together at the lip and part on the way down */
        float o = smoothstep(0., 20., q), st = .5 + .5 * sin(x * 9. + sin(q * .23 - t * .9) * .7), fine = .5 + .5 * sin(x * 23. + 1.7 + sin(q * .31 - t * 1.4 + x * 2.) * .9);
        float drop = .5 + .5 * sin(q * 1.05 - t * 7.5 + sin(x * 7.) * 2.4), drop2 = .5 + .5 * sin(q * 2.3 - t * 13. + sin(x * 13. + 2.) * 2.8);
        float body = mix(.55 + .45 * st, st * .7 + fine * .5, o), lace = smoothstep(.35, 1.05, body * .62 + drop * .26 + drop2 * .2);
        vec3 fc = mix(mix(vec3(.10, .40, .40) * lit, skyGrad(vec3(v.x, abs(v.y), v.z)), .35), bright, .22 + .7 * lace);
        float edge = smoothstep(1., .72 - .22 * o, ax + (fine - .5) * .2), mist = smoothstep(END, LIP + (END - LIP) * .25, L);
        float fa = mix(.86, .62, o) * (.42 + .58 * lace) * edge * mist; c = mix(c, fc, fall); al = mix(al, fa, fall); }
      gl_FragColor = vec4(c, al); }` });
  old.dispose();

   
  let wall = null; scene.traverse(o => { if (!wall && o.isMesh && o.material.isMeshBasicMaterial && o.material.opacity === .55 && o.material.color.getHexString() === 'cfe8ff' && !o.geometry.type.startsWith('Sphere')) wall = o; });
  if (wall) { const y0 = wall.position.y; wall.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U },
    vertexShader: 'varying vec3 vW, vL; void main(){ vL = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW, vL; ${SKY} uniform vec3 uAmb;
    void main(){ float t = uTime, q = 2.95 - vL.y, x = vL.x;
      vec3 lit = uAmb * 1.25 + uSunCol * .13, bright = uAmb * 1.05 + uSunCol * .26, v = normalize(vW - cameraPosition), water = mix(vec3(.10, .40, .40) * lit, skyGrad(vec3(v.x, abs(v.y), v.z)), .35);
      float st = .5 + .5 * sin(x * 15. + sin(q * .8 - t * .9) * .7), fine = .5 + .5 * sin(x * 37. + 1.7 + sin(q * 1.1 - t * 1.4) * .9), drop = .5 + .5 * sin(q * 2.6 - t * 8.5 + sin(x * 9.) * 2.4);
      float lace = smoothstep(.3, 1.05, st * .4 + fine * .3 + drop * .34), al = (.42 + .48 * lace) * smoothstep(0., .25, q) * mix(1., .72, smoothstep(2., 5., q));
      float r = length(vec2(x, (vL.z - .57) * 2.2)), foot = smoothstep(5.38, 5.44, q); float ring = .5 + .5 * sin(r * 11. - t * 5.);
      lace = mix(lace, ring * smoothstep(2., 1.1, r), foot); al = mix(al, (.25 + .4 * ring) * smoothstep(1.95, 1.3, r), foot);
      gl_FragColor = vec4(mix(water, bright, .2 + .7 * lace), al); }` });
    tick.push(() => { wall.position.y = y0; }); }
  return { wall, mesh: m, LIP, END };
})();
