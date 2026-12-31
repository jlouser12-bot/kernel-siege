/* evening.js (switch HELD.evening): evening comes to the home islands, and morning takes it back.
   Before: every lamp at home burned all day and simply grew brighter at dusk. Now they are out by day. As the sun goes the
   porch lamp is lit first, then the windows, the path lamps, the lantern pods in the meadow, the bridge and the near islands,
   each with a small flare as it catches. Birds come down into the trees, the daisies close, the smoke turns gold and, once the
   lamps are lit, fireflies rise out of the grass. At dawn it all goes back the same way, and dew sits on the grass for a minute.
   How: one number, uEve.x, worked out from the clock alone. It says how far the evening has walked from the porch, and every
   lamp compares it with its own distance in the shaders that were there already. Nothing is remembered from frame to frame, so a
   jump of the clock (a load, a page that slept) cannot leave a lamp wrong. No lights, no draws, no textures, nothing in the save.
   A lamp is a corner whose `glow` is below zero (marked here at load; the path lamps are marked in homeground.js). */
const evening = (() => {
  if (!(window.HELD && HELD.evening)) return null;
  const PX = 9, PZ = -4.6, DUSK = .787, DAWN = .962, LEN = 92, DAY = 1800, uEve = { value: new T.Vector4(0, 0, PX, PZ) }, uDew = { value: 0 };
  /* seconds of evening at clock c: 0 by day, LEN by night */
  const at = c => c >= DAWN || c < .05 ? clamp(LEN - ((c < .5 ? c + 1 : c) - DAWN) * DAY * 1.2, 0, LEN) : clamp((c - DUSK) * DAY, 0, LEN);
  const dewAt = c => { const u = (c < .5 ? c + 1 : c); return smooth(.985, 1, u) * (1 - smooth(1.022, 1.045, u)); };
  const GL = /* glsl */`uniform vec4 uEve;
    float eveT(vec2 p) { float d = length(p - uEve.zw); return d < 28. ? d * 1.7 : 47.6 + (d - 28.) * .35; }
    float eveN(vec3 w, float night) { float x = uEve.x - eveT(w.xz), l = smoothstep(0., .9, x); l *= 1. + uEve.y * smoothstep(.1, .5, x) * exp(-max(x - .5, 0.) * 1.5);
      return mix(l * max(night, .45), night, max(smoothstep(150., 190., length(w.xz - uEve.zw)), smoothstep(45., 70., w.y))); }\n`;
  const miss = [], swap = (s, k, a, b) => { if (!s[k].includes(a)) miss.push(a.slice(0, 40)); s[k] = s[k].replace(a, b); };
  const wrap = (m, tag, fn) => { const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => { f0.call(m, s, r); s.uniforms.uEve = uEve; fn(s); }; m.customProgramCacheKey = () => k0.call(m) + tag; m.needsUpdate = true; };
  const W = '(cameraPosition + vFogRel)', head = 'varying float vGlow;';

  wrap(MAT.prop, 'eve', s => { swap(s, 'fragmentShader', head, head); s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + GL);
    swap(s, 'fragmentShader', 'vGlow * (1.40 + uNight * 2.40)', `(vGlow < 0. ? -vGlow * (.3 + 3.5 * eveN(${W}, uNight)) : vGlow * (1.40 + uNight * 2.40))`); });
  wrap(MAT.plant, 'eve', s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + GL);
    swap(s, 'fragmentShader', 'vGlow * (0.70 + uNight * 2.60)', `vGlow * (mix(.7, .22, smoothstep(1., 1.06, vGlow)) + mix(2.6, 3.1, smoothstep(1., 1.06, vGlow)) * eveN(${W}, uNight))`);
    /* the daisies: petals are the only pure white in the plant shapes. They draw in and up as their part of the meadow gets dark */
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GL); swap(s, 'vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
      #if defined(USE_INSTANCING) && defined(USE_COLOR)
      if (color.r + color.g + color.b > 2.98) { vec3 fo = instanceMatrix[3].xyz; if (fo.y < 45.) { float fk = smoothstep(-14., 10., uEve.x * 1.15 - 8. - eveT(fo.xz)); float fr = length(position.xz); transformed.xz *= 1. - .62 * fk; transformed.y += fk * (.02 + fr * .55) + (position.y - .47) * fk * .7; } }
      #endif`); });
  wrap(MAT.grass, 'eve', s => { s.uniforms.uDew = uDew; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GL + 'uniform float uDew; varying float vDew;');
    if (typeof homeGround !== 'undefined' && homeGround) swap(s, 'vertexShader', 'yq.a * uNight', 'yq.a * min(eveN(yo, uNight), 1.15)');
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvDew = 0.;
      #ifdef USE_INSTANCING
      if (uDew > 0.) { vec3 dq = instanceMatrix[3].xyz; float dh = fract(sin(dot(dq.xz, vec2(12.99, 78.23))) * 437.58); if (dh > .84 && dq.y < 45.) vDew = smoothstep(.3, .56, position.y) * uDew * (.6 + .4 * sin(uTime * .9 + dh * 900.)); }
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDew;').replace('#include <opaque_fragment>', 'outgoingLight += vec3(.75, .86, .95) * vDew * vDew * 1.1;\n#include <opaque_fragment>'); });
  if (typeof homeGround !== 'undefined' && homeGround && homeGround.mat) wrap(homeGround.mat, 'eve', s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + GL); swap(s, 'fragmentShader', 'yLamp * uNight * 1.9', `yLamp * min(eveN(${W}, uNight), 1.25) * 1.9`); });

  /* the lamps that stand from the start: found by their glass, near home, and marked */
  const GLASS = new Set(['ffc45e', 'ffc670', 'ffd489', 'ffc870', 'ffd98a']), c = new T.Color(), v = V3(), marked = [];
  function mark(m) { const g = m.geometry, C_ = g.attributes.color, G_ = g.attributes.glow, P_ = g.attributes.position; if (!C_ || !G_ || G_.normalized) return; let n = 0; m.updateWorldMatrix(true, false);
    for (let i = 0; i < G_.count; i++) { const k = G_.getX(i); if (k < .55 || k > 2) continue; c.setRGB(C_.getX(i), C_.getY(i), C_.getZ(i)); if (!GLASS.has(c.getHexString())) continue; v.fromBufferAttribute(P_, i).applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - PX, v.z - PZ) > 150 || v.y > 45 || v.y < -40) continue; G_.setX(i, -k); n++; }
    if (n) { G_.needsUpdate = true; marked.push([m, n, v.toArray().map(Math.round).join()]); } }

  /* the sixteen birds of world.js, and a place for each on the crown of a tree */
  const birds = scene.children.filter(o => o.isGroup && o.children.length === 3 && o.children[1].geometry?.attributes.position.count === 9 && o.children[2].geometry?.attributes.position.count === 9), perch = [];
  /* a bird that has landed: round, wings closed. It stands in for the body and both wings, so a bird at rest is one draw instead of three */
  const sit = (() => { const cream = C('#f6d9c4'), rose = C('#a8506a'), side = (v, c) => c.copy(cream).lerp(rose, smooth(-.05, .22, v.y + v.z * .35)); const S_ = (r, x, y, z, a, b, c) => move(new T.SphereGeometry(r, 9, 7), x, y, z, 0, 0, 0, a, b, c);
    return merge([paint(S_(.36, 0, .34, 0, .92, .95, 1.25), (v, c) => side({ y: v.y - .36, z: v.z }, c)), paint(S_(.23, 0, .67, -.26, 1, .95, 1), (v, c) => side({ y: v.y - .8, z: 0 }, c)), paint(move(new T.ConeGeometry(.07, .22, 5), 0, .65, -.54, -Math.PI / 2), C('#e0a24a')), paint(move(new T.BoxGeometry(.26, .06, .6), 0, .3, .62, .38), C('#8a3f5a')),
      ...[-1, 1].map(q => paint(S_(.27, q * .24, .38, .1, .42, .75, 1.35), C('#8f4460'))), ...[-1, 1].map(q => paint(move(ICO(.035, 0), q * .17, .73, -.4), C('#2a1f33')))]); })();
  if (typeof ADMIT !== 'undefined') ADMIT.ok.add(sit); const fly = birds[0] && birds[0].children[0].geometry;
  for (const b of birds) { b.rotation.order = 'YXZ'; b.children[1].rotation.order = b.children[2].rotation.order = 'ZYX'; }
  function perches() { const tops = TREES.map(g => { const P_ = g.attributes.position, L = []; for (let i = 0; i < P_.count; i++) L.push(V3().fromBufferAttribute(P_, i)); L.sort((a, b) => b.y - a.y); const a = L[0], b = L.find(q => Math.hypot(q.x - a.x, q.z - a.z) > .9 && q.y > a.y - 1.6) || a; return [a, b]; }), all = [];
    TREES.forEach((g, i) => { for (const o of lists['t' + i] || []) { const d = Math.hypot(o.x - PX, o.z - PZ); if (d < 44 && o.y > main.y - 3 && o.y < main.y + 14) for (const p of tops[i]) { const s = Math.sin(o.ry || 0), k = Math.cos(o.ry || 0); all.push({ x: o.x + (p.x * k + p.z * s) * o.s, y: o.y + p.y * o.s * (o.sy || 1), z: o.z + (p.z * k - p.x * s) * o.s, d, yaw: d * 9 + p.x * 3 }); } } });
    all.sort((a, b) => a.d - b.d); for (let i = 0; i < birds.length; i++) perch.push(all[Math.floor(i * all.length / birds.length)]); }

  /* the motes: dust in the sun by day, as before. By night six in ten are fireflies, small and round, close over the grass */
  function flies() { const m = window.motes; if (!m) return; const g = m.geometry, P_ = g.attributes.position, fp = new Float32Array(P_.count * 3), r = rng(52), home = lists.pod.concat(lists.fl.filter((o, i) => i % 9 === 0)).filter(o => Math.hypot(o.x, o.z) < 27 && Math.abs(o.y - main.y) < 9 && Math.hypot(o.x - 8, o.z + 9) > 7);
    /* they keep to about two dozen gathering places, by the lantern pods and where the daisies stand, never over the pond or off the edge */
    for (let i = home.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [home[i], home[k]] = [home[k], home[i]]; } home.length = Math.min(home.length, 26);
    for (let i = 0; i < P_.count; i++) { const o = home[i % Math.max(1, home.length)] || main, a = r() * 6.28, d = .5 + 3.6 * r(), x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d, h = groundAt(x, z, o.y + 3); fp[i * 3] = x; fp[i * 3 + 2] = z; fp[i * 3 + 1] = !home.length || h < o.y - 2 || Math.hypot(x - POND.x, z - POND.z) < POND.r + .5 ? -99 : h; }
    g.setAttribute('fp', new T.BufferAttribute(fp, 3)); m.material.uniforms.uEve = uEve;
    m.material.vertexShader = `attribute float q; attribute vec3 fp; varying float vA, vQ, vF; uniform float uTime, uPx; uniform vec4 uEve;
      void main(){ float f = step(34., uEve.x); vF = f; vQ = q; vec3 p = position; float r1 = fract(q * 57.31), r2 = fract(q * 131.7), up = smoothstep(0., 22., uEve.x - 54. - r2 * 14.);
        if (f < .5) { p.x += sin(uTime * .3 + q * 40.) * 1.6; p.y += sin(uTime * .5 + q * 90.) * .9; p.z += cos(uTime * .27 + q * 60.) * 1.6; vA = (.35 + .65 * pow(sin(uTime * (.8 + q) + q * 300.) * .5 + .5, 2.)) * (1. - smoothstep(4., 32., uEve.x)); }
        else { p = fp; float w = uTime * (.22 + r2 * .2); p.x += sin(w + q * 40.) * 1.1 + sin(w * 2.3 + q * 9.) * .35; p.z += cos(w * .9 + q * 60.) * 1.1 + cos(w * 2.7 + q * 17.) * .3; p.y = fp.y + .2 + up * (.5 + r1 * r1 * 1.7) + sin(uTime * .8 + q * 90.) * .16; float b = sin(uTime * (.7 + r2 * .6) + q * 300.) * .5 + .5; vA = up * step(q, .6) * step(-50., fp.y) * (.12 + .88 * b * b); }
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; if (vA < .004) gl_Position = vec4(2., 2., 2., 1.);
        gl_PointSize = max(uPx * mix(.05 + q * .05, .17, f) * projectionMatrix[1][1] / -v.z, 4.5 * f); }`;
    m.material.fragmentShader = `varying float vA, vQ, vF; uniform vec3 uSunCol; void main(){ float d = length(gl_PointCoord - .5); if (vF < .5) { float a = smoothstep(.5, 0., d); gl_FragColor = vec4(uSunCol * .5 * a * vA, a * vA); }
      else { float a = smoothstep(.24, .12, d) + .22 * smoothstep(.5, .1, d); gl_FragColor = vec4(vec3(1.5, 1.45, .55) * a * vA, a * vA); } }`; m.material.needsUpdate = true; }

  const smoke = scene.children.find(o => o.isInstancedMesh && o.count === 12 && o.material.color && o.material.color.getHexString() === 'ffe9dc'), pale = C('#ffe9dc'), gold = C('#ffc27a');
  let porch = null, last = -1;
  const lit = (x, z, e) => { const d = Math.hypot(x - PX, z - PZ), t = e - (d < 28 ? d * 1.7 : 47.6 + (d - 28) * .35), l = smooth(0, .9, t); return l * (1 + uEve.value.y * smooth(.1, .5, t) * Math.exp(-Math.max(t - .5, 0) * 1.5)); };
  addEventListener('DOMContentLoaded', () => {
    scene.updateMatrixWorld(true); scene.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.material === MAT.prop) mark(m); }); perches(); flies();
    scene.traverse(o => { if (!porch && o.isPointLight && Math.hypot(o.position.x - PX, o.position.z - PZ) < 1.5 && o.parent === scene && o.color.getHexString() === 'ffa24a') porch = o; });
    tick.push(t => { if (typeof S === 'undefined' || !S) return; const e = at(S.clock), going = S.clock > .5 && S.clock < DAWN; uEve.value.x = e; uEve.value.y = going ? .85 : 0; uDew.value = dewAt(S.clock);
      if (porch) porch.intensity *= .06 + .94 * Math.min(lit(porch.position.x, porch.position.z, e), 1.5) * (U.uNight.value < .5 ? 1 + (.5 - U.uNight.value) * .8 : 1);
      if (smoke) { const k = smooth(0, 30, e) * (1 - smooth(60, 92, e)); if (k !== last) { smoke.material.color.copy(pale).lerp(gold, k); last = k; } }
      if (Math.abs(hero.pos.y - main.y) < 120) for (let i = 0; i < birds.length; i++) { const b = birds[i], q = perch[i], l = b.children[1], r = b.children[2]; const k0 = q ? clamp((e - 6 - i * 3.6) / 18) : 0, k = k0 * k0 * (3 - 2 * k0); if (!k) { if (b.userData.eve) { b.userData.eve = 0; l.rotation.y = r.rotation.y = b.rotation.x = 0; b.children[0].geometry = fly; l.visible = r.visible = true; b.scale.setScalar(1); } continue; } b.userData.eve = 1; b.rotation.x = 0;
        b.position.set(lerp(b.position.x, q.x, k), lerp(b.position.y, q.y + .1, k) + Math.sin(k * Math.PI) * 2, lerp(b.position.z, q.z, k)); b.rotation.y = lerp(((b.rotation.y % 6.2832) + 6.2832) % 6.2832, ((q.yaw % 6.2832) + 6.2832) % 6.2832, k); const down = k > .985; if (down !== (b.children[0].geometry === sit)) { b.children[0].geometry = down ? sit : fly; l.visible = r.visible = !down; }
        b.scale.setScalar(1 - .38 * k); if (down) { b.rotation.y += .55 * clamp(Math.sin(t * .31 + i * 2.1) * 6, -1, 1); b.position.y -= .08; } /* it shifts on its branch now and then */
        else { const f = smooth(.8, .985, k), a = r.rotation.z * (1 - .7 * f) + .5 * f; r.rotation.z = a; l.rotation.z = -a; r.rotation.y = -.9 * f; l.rotation.y = .9 * f; b.rotation.x = .4 * f; } } });
  });
  return { at, dewAt, uEve, uDew, lit, birds, perch, marked, miss, get porch() { return porch; }, smoke };
})();
