 






(() => {
  if (!(window.HELD && HELD.warmfelt) || !hero.foot || !hero.onfoot || typeof cold === 'undefined') return;
  const F = hero.onfoot, ez = (a, c, k, dt) => a + (c - a) * (1 - Math.exp(-k * dt)), ONSET = .85, W = hero.warmfelt = { c: 0, k: 0, rub: 0, rubT: 2, sigh: 9, lit: null, out: 0, n: 0 };

   
  const uK = { value: 0 }, uAt = { value: V3() }, mats = new Set(); hero.root.traverse(o => { const m = o.material; if (m && m.isMeshLambertMaterial && m.vertexColors && m.customProgramCacheKey && !m.transparent) mats.add(m); });
  for (const m of mats) { const was = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.uniforms.uFireK = uK; s.uniforms.uFireAt = uAt; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFireK; uniform vec3 uFireAt;').replace('#include <opaque_fragment>', `
      if (uFireK > .004) { vec3 fn = normalize(normal), fd = (viewMatrix * vec4(uFireAt, 1.)).xyz + vViewPosition; float fe = 1. - clamp(dot(fn, normalize(vViewPosition)), 0., 1.), fs = smoothstep(-.6, .7, dot(fn, normalize(fd))); outgoingLight += uFireK * fs * (.1 + fe * fe * 1.5) * vec3(1., .56, .22) * (.3 + diffuseColor.rgb); }
      #include <opaque_fragment>`); }; m.customProgramCacheKey = function () { return key.call(this) + '|fire'; }; }

   
  const wisps = typeof STEAM !== 'undefined' && STEAM ? Array.from({ length: 12 }, () => ({ o: STEAM.make(.135, -.45, 1.75, true), t: 9, v: V3(), k: 1, l: 1 })) : [], mouth = V3(); let next = 1, puffs = 0, puffT = 0, wi = 0;
  const puff = (sz, side) => { const w = wisps[wi++ % wisps.length]; if (!w) return; const s = Math.sin(hero.yaw + F.yo), c = Math.cos(hero.yaw + F.yo); hero.head.getWorldPosition(mouth); w.o.position.set(mouth.x + s * .3 + c * side * .3, mouth.y + .06, mouth.z + c * .3 - s * side * .3); { const q = .75 + Math.random() * .5, e = side * (.75 + Math.random() * .5); w.v.set(hero.vel.x * .75 + s * .6 * q + c * e, .2 + Math.random() * .22, hero.vel.z * .75 + c * .6 * q - s * e); }; w.t = 0; w.k = sz; w.l = .95 + sz * .5; W.n++; };
  const drift = dt => { for (const w of wisps) { if (w.t >= w.l) { w.o.visible = false; continue; } w.t += dt; const f = Math.min(1, w.t / w.l); w.v.x *= 1 - dt * 1.9; w.v.z *= 1 - dt * 1.9; w.o.position.addScaledVector(w.v, dt); w.o.scale.setScalar((.35 + f * 1.35) * (.6 + .4 * w.k)); w.o.visible = f < 1; } };

  const y0 = [hero.aL.position.y, hero.aR.position.y, hero.head.position.y], foot = hero.foot; let lastW = 1, seekT = 0, fire = null, side = 1;
  hero.foot = function (t, dt) { if (dt > .1) dt = .1; const w = cold.w, p = hero.pos;
    if ((seekT -= dt) < 0) { seekT = .3; fire = null; let bd = 5.2; for (const f of fires) { if (!f.lit || f.warm === false) continue; const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < bd && Math.abs(f.y - p.y) < 2.5) { bd = d; fire = f; } } }
    const warming = cold.on && w > lastW + 1e-6, near = fire ? 1 - smooth(1.7, 5, Math.hypot(fire.x - p.x, fire.z - p.z)) : 0; hero.coldIn = cold.on && w < .97;
    const want = cold.on ? smooth(ONSET, .12, w) * (warming ? .45 : 1) : 0; W.c = ez(W.c, want, want < W.c ? 1.6 : 3, dt); const c = W.c < .004 ? 0 : W.c;
    if (warming && lastW < .97 && w >= .97 && hero.grounded) W.sigh = 0; W.sigh += dt; lastW = w;
    if (fire) uAt.value.set(fire.x, fire.y + 1, fire.z); W.k = ez(W.k, near, 4, dt); uK.value = W.k < .004 ? 0 : W.k * (.55 + .45 * (U.uNight ? U.uNight.value : 0)) * (.88 + .08 * Math.sin(t * 9.1) + .05 * Math.sin(t * 15.7 + 1));
    foot(t, dt);
    const own = F.k * (1 - clamp(hero.glide * 1.6)) * (1 - clamp((hero.soar || 0) * 3)), gr = own * (1 - hero.air), Mn = hero.mine, still = hero.grounded && F.rt > 0, k = c * own;
     
    if (still && c > .25 && F.fire <= 0 && !F.sit && F.brow < .05) { W.rubT -= dt; if (W.rubT < -lerp(1.6, 3.2, c)) W.rubT = lerp(6, 2.2, c); } else W.rubT = Math.max(.7, W.rubT); W.rub = ez(W.rub, still && W.rubT < 0 ? 1 : 0, still ? 6 : 14, dt); const rb = W.rub < .01 ? 0 : W.rub * gr * (1 - Mn);
    const sg = W.sigh < 2.1 ? smooth(0, .8, W.sigh) * (1 - smooth(1.05, 2.1, W.sigh)) * gr * (1 - Mn) : 0, up = k * .085 + sg * .05;
    hero.aL.position.y = y0[0] + up; hero.aR.position.y = y0[1] + up; hero.head.position.y = y0[2] - k * .028;
    if (k > 0) { const sh = smooth(.62, 1, c) * k * (1 - Mn), tr = Math.sin(t * 41) * .014 * sh; hero.torso.rotation.x += .24 * k * (1 - Mn * .7); hero.head.rotation.x += .05 * k * (1 - Mn); hero.torso.rotation.y += tr; hero.head.rotation.z += tr * .8;
      const cl = k * (1 - Mn) * (1 - hero.air) * (1 - rb); hero.aL.rotation.z -= .1 * cl; hero.aR.rotation.z += .1 * cl; hero.aL.low.rotation.x -= .5 * cl * (1 - hero.run * .7); hero.aR.low.rotation.x -= .5 * cl * (1 - hero.run * .7); }
    if (rb > 0) { const r = Math.sin(t * 13) * .1; for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.set(lerp(Q.rotation.x, -1.02 + s * r, rb), lerp(Q.rotation.y, 0, rb), lerp(Q.rotation.z, -s * .3, rb)); Q.low.rotation.x = lerp(Q.low.rotation.x, -1.12, rb); } hero.head.rotation.x += .12 * rb; }
    if (sg > 0) { hero.torso.rotation.x -= .16 * sg; hero.head.rotation.x -= .16 * sg; }
     
    if (wisps.length) { const on = c > .06 && own > .5 && Mn < .15 && !state.panel && !state.falling && state.play; next -= dt * (1 + hero.run * .7); if (on && next <= 0) { next = lerp(3.3, 1.9, c); puffs = c > .5 ? 4 : 2; puffT = 0; side = -side; } if (!on) puffs = 0; if (puffs && (puffT -= dt) <= 0) { puffs--; puffT = .2; puff(lerp(.35, 1, c), side); }
      if (W.sigh > 1 && W.sigh - dt <= 1 && wisps.length) puff(.9, 1); drift(dt); }
  };
})();
