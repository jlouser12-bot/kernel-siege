'use strict';
// ember.js: LAYER SEVEN, the ember drift. Three long roads out from the two ember isles, there once he has ridden the
// Ember line (ST.cable11). This file makes the islands and the few things all three roads share; it builds on the
// helpers in ruins.js (decks, spans, culling, items, cables), so it loads after the ruins files.
//   ember-west.js   the Cinder railway   (emery)
//   ember-east.js   the Glassworks       (sunglass)
//   ember-south.js  the Slag river       (pumice)
//   ember-end.js    the lens parts and what the materials buy
const L7 = (() => {
  const open = () => typeof ST !== 'undefined' && !!ST.cable11, bucket = k => { const r = (S.ember ||= {}); return (r[k] ||= {}); };
  const grp = new T.Group(); scene.add(grp);
  /* pieces placed one by one by their own matrices (sparks, arms, floats, causeway stones) go in here: straight in grp, the far-away scan in ruins.js took them to stand at the middle of the world and never drew them */
  const loose = new T.Group(); grp.add(loose); const live = { w: false, e: false, s: false }, isles = {}, mine = [];
  const hot = C('#8a4a3c'), TABLE = [
    ['ember11', 'w', -48, 256, -88, 8, .1], ['ember12', 'w', -92, 259, -70, 7, .08], ['ember13', 'w', -136, 262, -96, 7.5, .1], ['ember14', 'w', -182, 266, -74, 7, .08],
    ['ember15', 'w', -226, 270, -104, 7.5, .1], ['ember16', 'w', -270, 274, -80, 7, .08], ['ember17', 'w', -318, 278, -100, 12, .1], ['ember18', 'w', -206, 264, -140, 5, .1],
    ['ember21', 'e', 54, 266, -40, 7.5, .1], ['ember22', 'e', 96, 264, -64, 7, .08], ['ember23', 'e', 138, 268, -38, 7.5, .1], ['ember24', 'e', 182, 271, -66, 7, .08],
    ['ember25', 'e', 226, 274, -40, 7.5, .1], ['ember26', 'e', 268, 277, -70, 7, .08], ['ember27', 'e', 316, 280, -48, 12, .1], ['ember28', 'e', 204, 268, -104, 5, .1],
    ['ember31', 's', -40, 255, -36, 8, .1], ['ember32', 's', -84, 252, -8, 7, .08], ['ember33', 's', -130, 249, 14, 7.5, .1], ['ember34', 's', -172, 247, -10, 7, .08],
    ['ember35', 's', -214, 245, 22, 7.5, .1], ['ember36', 's', -256, 243, -4, 7, .08], ['ember37', 's', -304, 240, 24, 12.5, .1], ['ember38', 's', -190, 244, 58, 5, .1]];
  // light islands: low mesh detail, no shadows cast, a thin scatter of grass kept out of the shared sky lists
  TABLE.forEach(([id, road, x, y, z, R, hill], i) => { const isl = makeIsland({ x, y, z, R, depth: R * 1.7, detail: Math.round(5 + R * .6), seed: 400 + i, hill, warm: 0, cold: .78, coldCol: hot }); isl.lush = /[17]$/.test(id) ? 2 : 1; isl.y0 = y; isl.gate = open; if (typeof EG !== 'undefined' && EG) EG.ground(isl, road); isl.group.traverse(q => { if (q.isMesh) q.castShadow = false; }); isles[id] = isl; ISLES[id] = isl; L6.isles[id] = isl; L6.roadOf[id] = '7' + road; L6.mine.push(isl); mine.push(isl); });
  const patches = [];
  const col0 = colliders.length, bare = []; let planted = false;   // bare: {x, z, r} rounds where no grass grows (lava, water)
  const plant = () => { if (planted) return; planted = true; const Rr = rng(707), grass = [], marks = [farPatches.length, hiPatches.ruin.length, hiPatches.ember.length, frostPatches.length, crestPatches.length];
    for (const isl of mine) { const n = Math.round(isl.R * isl.R * (typeof EG !== 'undefined' && EG && L6.roadOf[Object.keys(isles).find(k => isles[k] === isl)] === '7e' ? 3.6 : 5) * (isl.lush || 1)); for (let i = 0; i < n; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()) * isl.R * .95, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -100 || isl.slope(x, z) > .9 || bare.some(b => Math.hypot(isl.x + x - b.x, isl.z + z - b.z) < b.r)) continue; const clump = noise(x * .35, 7, z * .35) * .5 + .5; if (Rr() > .25 + clump * .6) continue; const c = isl.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + Rr() * .3); grass.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: (.6 + Rr() * .45 + clump * .35) * .62, ry: Rr() * 6.28, c }); } }
    groundShade({ grass }, colliders.slice(col0).filter(q => q.r && q.y0 > 100 && q.y1 > q.y0).map(q => ({ x: q.x, y: q.y0 + 1, z: q.z, r: q.r * 1.8 + .7, a: .45 })));
    scatter(tuftGeo, MAT.grass, grass, { cast: false, far: 46, thin: 22 });
    const mineSet = new Set(farPatches.splice(marks[0]).map(p => (patches.push(p), p.m)));
    for (const [arr, m0] of [[hiPatches.ruin, marks[1]], [hiPatches.ember, marks[2]], [frostPatches, marks[3]], [crestPatches, marks[4]]]) arr.splice(m0).forEach(p => { if (!mineSet.has(p.m)) patches.push({ m: p.m, c: p.m.boundingSphere.center.clone(), d: 100 }); }); };
  let was = null, now = 0;
  tick.push((t, dt) => { const on = open(); if (on !== was) { was = on; grp.visible = on; } for (const p of patches) p.m.visible = on && p.c.distanceTo(camera.position) < p.d; now += dt; });
  // sparks: one instanced cloud of small bright shards any road can throw (solid pieces, no glow sprites, no flash)
  const SN = 70, sp = [], spM = new T.InstancedMesh(paint(new T.TetrahedronGeometry(.09), C('#ffd27a'), 1.8), MAT.prop, SN), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = V3(), Sc = V3(); spM.frustumCulled = false; spM.count = 0; spM.userData.keep = 1; loose.add(spM); let spI = 0;
  for (let i = 0; i < SN; i++) sp.push({ p: V3(), v: V3(), t: 0 });
  function spark(x, y, z, n = 4, k = 1) { for (let i = 0; i < n; i++) { const s = sp[spI = (spI + 1) % SN]; s.p.set(x, y, z); s.v.set((Math.random() - .5) * 4 * k, 1.5 + Math.random() * 3 * k, (Math.random() - .5) * 4 * k); s.t = .5 + Math.random() * .5; } }
  tick.push((t, dt) => { if (!open()) { spM.count = 0; return; } let n = 0; for (const s of sp) { if (s.t <= 0) continue; s.t -= dt; s.v.y -= 9 * dt; s.p.addScaledVector(s.v, dt); E.set(s.t * 9, s.t * 7, 0); Sc.setScalar(Math.min(1, s.t * 3)); M4.compose(s.p, Q.setFromEuler(E), Sc); spM.setMatrixAt(n++, M4); } spM.count = n; if (n) spM.instanceMatrix.needsUpdate = true; });
  // build with the ruins helpers, but into this layer's own group
  const build = fn => { L6.into(grp); try { return fn(); } finally { L6.into(null); } };
  const at = L6.at, EM = { rock: C('#3a2a30'), rockL: C('#6a4a48'), glow: C('#ff7a2a'), iron: C('#4a4650'), ironL: C('#8a8490'), soot: C('#221c22') };
  const rockFn = (v, c) => c.copy(EM.rock).lerp(EM.rockL, clamp(.5 + .5 * noise(v.x * .9, v.y * .9, v.z * .9))), ironFn = (v, c) => c.copy(EM.iron).lerp(EM.ironL, clamp(.5 + .5 * noise(v.x * 2, v.y * 2, v.z * 2)));
  return { plant, bare, open, bucket, grp, loose, live, isles, mine, patches, spark, build, at, EM, rockFn, ironFn };
})();
window.L7 = L7;
