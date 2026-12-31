 




const passWind = (() => {
  if (!(window.HELD && HELD.passwind)) return null;
  const NW = 14, SLOW = 13, FAST = 22, AHEAD = 64, GAP = 7;
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = s => { const a = new T.InstancedBufferAttribute(new Float32Array(NW * s), s); a.setUsage(T.DynamicDrawUsage); return a; }, aP = A(4), aD = A(4); g.setAttribute('aP', aP); g.setAttribute('aD', aD); g.instanceCount = 1; g.boundingSphere = new T.Sphere(V3(), 1e5); g.userData.noWeld = 1;
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, uBil: { value: billow } },
    vertexShader: `attribute vec4 aP, aD; varying vec2 vU; varying vec4 vD; varying vec3 vW; void main(){
      /* it lies along its own line in the world and turns its flat side to the camera, so it swings round as he goes by, as a real one would */
      vec3 v = normalize(aP.xyz - cameraPosition), ax = vec3(cos(aD.x), .12 * sin(aD.w * 9.), sin(aD.x)), r = (ax - v * dot(ax, v) * .82) * vec3(1., .3, 1.); r *= max(1., .62 / max(length(r), .05)); vec3 u = normalize(cross(r, v)); if (u.y < 0.) u = -u;
      vU = position.xy; vec3 w = aP.xyz + r * position.x * aP.w * aD.y + u * position.y * aP.w; vW = w; vec4 q = projectionMatrix * viewMatrix * vec4(w, 1.), c = projectionMatrix * viewMatrix * vec4(aP.xyz, 1.);
      float mid = length(vec2(c.x * .9, c.y) / max(c.w, .1)); vD = vec4(aD.z * smoothstep(.16, .42, mid) * smoothstep(3.5, 9., distance(aP.xyz, cameraPosition)), aD.w, aD.y, 0.); gl_Position = q; }`,
    fragmentShader: `varying vec2 vU; varying vec4 vD; varying vec3 vW; uniform sampler2D uBil; uniform vec3 uCloudLit, uCloudDark; ${SKY}
      void main(){ vec2 p = vU, k = vec2(vD.y * 7.3, vD.y * 3.1); float n = texture2D(uBil, vec2(p.x * vD.z * .5, p.y) * .11 + k).r, f = texture2D(uBil, vec2(p.x * vD.z * .22, p.y * .9 + p.x * .35) * .30 + k.yx).r;
        /* a few long strands that part at the ends: thick in one place, torn everywhere else */
        float bend = p.y + .34 * p.x * p.x - .16 + (n - .45) * .8, thick = .62 * (1. - p.x * p.x) * (.55 + n), body = 1. - abs(bend) / max(thick, .02), a = smoothstep(-.05, .85, body + (f - .47) * 2.1) * smoothstep(1., .45, abs(p.x)) * smoothstep(1., .7, abs(p.y));
        a *= vD.x; if (a < .008) discard; vec3 v = normalize(vW - cameraPosition), sky = skyGrad(normalize(vec3(v.x, max(v.y, .012), v.z)));
        float l = clamp(.5 + bend * .55 + (f - .5) * .5, 0., 1.); vec3 c = mix(mix(uCloudDark, uMid, .4), uCloudLit, l); c = mix(c, sky, .22);
        gl_FragColor = vec4(c, a); }` });
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 19; mesh.name = 'passwind'; mesh.userData.keep = mesh.userData.noJoin = true; scene.add(mesh);
  const W = Array.from({ length: NW }, () => ({ on: 0, x: 0, y: -900, z: 0, r: 1, yaw: 0, st: 3, al: 0, w: 0, seed: 0 })), last = V3(), vel = V3(), d = V3(), s = V3(), u = V3(); let k = 0, run = 0, ready = 0, turn = 0, low = 0, lowT = 0;
  const o = { W, mesh, get k() { return k; }, made: 0 };
  function spawn() { const w = W.find(w => !w.on); if (!w) return; const c = camera.position, D = AHEAD * (.82 + Math.random() * .3), big = state.ride ? 1.12 : 1;
     
    turn = turn > 0 ? -1 : 1; const side = (Math.random() < .2 ? -turn : turn) * (7.5 + Math.random() * 9) * big, up = (-2.5 + Math.random() * 10) * big; w.x = c.x + d.x * D + s.x * side; w.y = c.y + d.y * D * .6 + up; w.z = c.z + d.z * D + s.z * side;
    for (const i of islands) if (Math.abs(i.x - w.x) < i.R + 7 && Math.abs(i.z - w.z) < i.R + 7 && w.y < i.y + 16 && w.y > i.y - i.R * 1.4) return; if (w.y < 26) return;
    w.on = 1; w.w = 0; w.al = .56 + Math.random() * .2; w.r = .55 + Math.random() * .6; w.st = 3.6 + Math.random() * 2.2; w.seed = Math.random() * 10; w.yaw = Math.atan2(d.z, d.x) + 1.57 + (Math.random() - .5) * 1.5; o.made++; }
  tick.push((t, dt) => {
    if (ready < 8) { if (++ready === 8) { mesh.visible = false; g.instanceCount = 0; } return; }  
    if (!S || !state.play) return; const p = state.ride && typeof griffin !== 'undefined' && griffin ? griffin.pos : hero.pos;
    if (dt > 0) { u.subVectors(p, last).divideScalar(dt); if (u.length() < 90) vel.lerp(u, 1 - Math.exp(-5 * dt)); else vel.set(0, 0, 0); } last.copy(p);
    const h = Math.hypot(vel.x, vel.z), air = state.ride ? !!(griffin.ride && griffin.ride.air) : !hero.grounded && hero.glide > .5 && !state.falling;
    if ((lowT -= dt) <= 0) { lowT = .2; low = p.y - groundAt(p.x, p.z, p.y + 1) < 16 ? 1 : 0; }
    const want = air && !low && !state.panel && !state.zip && !state.launch ? (state.ride ? smooth(9, 17, h) : smooth(SLOW, FAST, h)) * (1 - clamp((hero.dive || 0) * 2.5)) * smooth(.75, .35, Math.abs(vel.y) / Math.max(h, 1)) : 0; k += (want - k) * (1 - Math.exp(-(want > k ? 1.6 : 3) * dt));
    let n = 0; if (k > .03 && h > 1) { d.copy(vel).normalize(); s.set(-d.z, 0, d.x).normalize(); u.crossVectors(s, d).normalize(); if (u.y < 0) u.negate(); run += h * dt; const gap = GAP / (.45 + .55 * k); if (run > gap) { run = Math.min(run - gap, gap); spawn(); } }
    const c = camera.position; for (const w of W) { if (!w.on) continue; const dx = w.x - c.x, dy = w.y - c.y, dz = w.z - c.z, q = dx * dx + dy * dy + dz * dz; w.w += ((k > .03 ? 1 : 0) - w.w) * (1 - Math.exp(-2.6 * dt)); if (q > 95 * 95 || dx * d.x + dy * d.y + dz * d.z < -6 || (k <= .03 && w.w < .02)) { w.on = 0; continue; }
      aP.setXYZW(n, w.x, w.y, w.z, w.r * (state.ride ? 1.25 : 1)); aD.setXYZW(n, w.yaw, w.st, w.al * w.w * smooth(.03, .5, k), w.seed); n++; }
    g.instanceCount = n; mesh.visible = n > 0; if (n) { aP.needsUpdate = true; aD.needsUpdate = true; } o.n = n;
  });
  return o;
})();
