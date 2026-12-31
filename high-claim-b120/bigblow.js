/* Loftstone: the thunder charge (RB) as an event. HELD.bigblow, 0 = this file does nothing.
   Press: he plants his feet, lifts the pick in both hands, and the small stones around him rise towards its head (.18 s).
   Contact: the same blow as before, on the rocks that were in reach at the press (same strength, reach and rest). Everything holds still for a breath,
   then the rocks jump, a ring of dust runs out along the ground in a shape of this pick's own, the grass bows as it passes, Skye ducks and looks.
   In the air there is no wind-up: the blow falls at once, as it always has.
   One instanced mesh, made and drawn once at the title. No light, no flash, no camera movement. */
const bigblow = (() => {
  if (!(window.HELD && HELD.bigblow) || typeof charge === 'undefined') return null;
  const WIND = .18, BREATH = .075, AFTER = .62, LEAP = .11, REACH = 6, N = 80;
  /* the ring's own shape for each pick: how far the dust runs at angle a (0 = straight ahead), 1 = the full reach */
  const lob = (a, n, w) => Math.pow(.5 + .5 * Math.cos(a * n), w);
  const SHAPE = [
    a => .62 + .1 * Math.cos(a), // starter: a plain short ring
    a => .8, // copper: round
    a => .66 + .34 * lob(a, 2, 1.5), // bronze: long ahead and behind, like its two points
    a => .6 + .4 * lob(a, 6, 2), // skyglass edge: six facets
    a => .56 + .44 * lob(a, 4, 3), // steel: four straight lanes
    a => .62 + .38 * lob(a, 8, 1.4), // sunstone: eight short rays
    a => .72 + .28 * (Math.floor((a / 6.2832 + 1) * 14) % 2), // storm: jagged, near and far in turn
    a => .5 + .5 * lob(a, 3, 2.2), // prism: three wide rays
    a => .5 + .5 * lob(a, 5, 1.8), // star: five points
    a => .86, // sunbrass: two rings, one after the other, like a bell
    a => .7 + .3 * Math.abs(Math.sin(a * 3.5)), // ember: seven tongues
  ];
  const pal = { stone: C('#8d8078'), stone2: C('#6d625e'), snow: C('#e9eff8'), snow2: C('#b9c6d8'), dust: C('#ead9bf'), dust2: C('#d3bd9c') };

  /* ----- the one pool: small stones and puffs of dust in one draw ----- */
  const ball = rough(new T.SphereGeometry(1, 8, 6), .1, 2.1, 5), soft = new T.InstancedBufferAttribute(new Float32Array(N), 1); soft.setUsage(T.DynamicDrawUsage); ball.setAttribute('soft', soft); // soft: -1 a stone, 0..1 a puff of dust, thick in the middle and nothing at its rim
  const mat = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, depthWrite: false }); mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float soft; varying float vSoft;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSoft = soft;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSoft;').replace('#include <opaque_fragment>', 'if (vSoft >= 0.) { float f = abs(dot(normalize(normal), normalize(vViewPosition))); diffuseColor.a = vSoft * f * f * (1.6 - .6 * f); }\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'bigblow';
  const mesh = new T.InstancedMesh(ball, mat, N); mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.userData.keep = true; mesh.count = 1; scene.add(mesh); const d = new T.Object3D();
  d.scale.setScalar(0); d.updateMatrix(); mesh.setMatrixAt(0, d.matrix); let ready = 0;

  const o = { t: -1, air: false, list: null, hit: false, let: false, x: 0, y: 0, z: 0, fx: 0, fz: 1, lvl: 0, snow: false, real: 0, mine: 0, put: false, lift: [], stones: [], puffs: [], ground: true, sk: 0, skY: 0 };
  for (let i = 0; i < 16; i++) o.stones.push({ x: 0, y: 0, z: 0, s: 0, a: 0, d: 0, vx: 0, vy: 0, vz: 0, g: 0, r: 0 });
  for (let i = 0; i < 64; i++) o.puffs.push({ a: 0, x: 0, z: 0, y: 0, R: 0, s: 0, w: 0, q: 0, ok: false, r: 0 });
  const heads = hero.pickLevels.map(m => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, lo = Math.abs(b.min.y) > Math.abs(b.max.y); return V3(0, (lo ? b.min.y : b.max.y) * .9, 0); });
  const head = V3(), v = V3(), p0 = V3();
  const headAt = out => { const i = hero.pickLevel || 0; return out.copy(heads[i]).applyMatrix4(hero.pickLevels[i].matrixWorld); };
  const isleKey = () => { let k = ''; for (const i in ISLES) { const I = ISLES[i]; if (Math.hypot(hero.pos.x - I.x, hero.pos.z - I.z) < I.R * 1.2 && Math.abs(hero.pos.y - I.y) < 14) { k = i; break; } } return k; };
  const gAt = (x, z, y) => { const g = groundAt(x, z, y + 1.1); return Math.abs(g - y) < 1.6 ? g : null; };
  const inReach = n => n.alive && nodeOpen(n) && n.d.tier <= ST.pickTier && Math.abs(n.y - hero.pos.y) <= 4 && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) - n.r <= REACH; // the same test as blast() in game.js

  /* called by blast() once it is sure the charge may go. */
  function go() {
    if (o.t >= 0) land(); o.list = nodes.filter(inReach); o.lvl = clamp(ST.pickTier | 0, 0, SHAPE.length - 1); o.air = !hero.grounded; o.t = 0; o.hit = o.let = false; charge.cd = ST.chargeFast ? 15 : 25; charge.t = 9;
    if (o.air) { o.t = WIND; land(); charge.t = 0; charge.ring.position.set(hero.pos.x, hero.pos.y + .3, hero.pos.z); o.t = -1; return true; } // in the air: at once, and the old ring in the air
    let b = null, bd = 3.4; for (const n of o.list) { const q = Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) - n.r; if (q < bd) { bd = q; b = n; } } o.face = b;
    o.snow = /^frost/.test(isleKey()); const y = hero.pos.y; // small stones lying around him
    o.stones.forEach((s, i) => { const a = i * 2.4 + Math.random() * .7, r = .75 + (i % 4) * .33 + Math.random() * .25; s.x = hero.pos.x + Math.sin(a) * r; s.z = hero.pos.z + Math.cos(a) * r; const g = gAt(s.x, s.z, y); s.ok = g !== null; s.y = s.g = (g === null ? y : g) + .03; s.s = .032 + (i % 3) * .014 + Math.random() * .012; s.d = r * .035 + Math.random() * .03; s.r = Math.random() * 6; s.x0 = s.x; s.y0 = s.y; s.z0 = s.z; });
    sfx('zip', .5, .3); hero.squashV = -2.2; return true;
  }
  const far = n => Math.max(0, Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) - 1.5) * .022; // the farther rocks answer a moment later
  /* the blow itself: once per press, whatever happens in between */
  function land() { if (o.hit) return; o.hit = true; let any = 0; o.lift.length = 0; const S0 = o.air || !hero.grounded; for (const n of o.list) { if (!n.alive || packRoom() <= 0) continue; hitNode(n, 4); any++; if (!S0 && typeof minefeel !== 'undefined' && minefeel.slots) for (const s of minefeel.slots) if (s.n === n && s.mode === 'fall' && !s.let) { s.wait = BREATH + LEAP + far(n); o.lift.push({ s, n, y: s.ghost.position.y, at: BREATH + far(n), t: 0 }); } }
    sfx('blast'); if (!any) toast('The charge cracks, but there is no rock close enough.', 3500);
    o.fx = Math.sin(hero.yaw); o.fz = Math.cos(hero.yaw); o.x = hero.pos.x + o.fx * .7; o.z = hero.pos.z + o.fz * .7; const g = gAt(o.x, o.z, hero.pos.y); o.ground = !o.air && g !== null; o.y = g === null ? hero.pos.y : g; o.yaw = hero.yaw;
    const G = typeof griffin !== 'undefined' && griffin.rig; if (G && griffin.mode === 'follow' && G.root.visible && G.root.position.distanceTo(hero.pos) < 9) { o.sk = .85; } }
  function burst() { o.let = true; hero.squashV = -3.4; const f = SHAPE[o.lvl], two = o.lvl === 9;
    o.puffs.forEach((p, i) => { const a = i / 64 * 6.2832 + (Math.random() - .5) * .16; p.a = a + o.yaw; p.R = REACH * f(a) * (.78 + Math.random() * .3) * (two && i % 2 ? .6 : 1); p.q = two && i % 2 ? .1 : 0; p.s = (.15 + Math.random() * .13) * (.7 + .5 * f(a)); p.w = .06 + Math.random() * .3; p.r = Math.random() * 6; p.ok = o.ground; p.g = o.y; });
    for (const s of o.stones) { const a = Math.random() * 6.2832, q = 1.6 + Math.random() * 3.2; s.vx = Math.sin(a) * q; s.vz = Math.cos(a) * q; s.vy = 2.4 + Math.random() * 3; } }

  /* his arms, back and knees, laid over the ordinary pose after hero.js has set it (main.js sets it again from nothing every frame) */
  function pose() { if (o.t < 0) return; const t = o.t, up = smooth(0, WIND * .8, t) * (1 - smooth(WIND * .86, WIND, t)), dn = smooth(WIND * .86, WIND, t) * (1 - smooth(WIND + BREATH + .12, WIND + BREATH + .42, t)), k = Math.max(up, dn); if (k < .002) return;
    const L = (r, x, y, z) => { r.x = lerp(r.x, x, k); if (y !== undefined) r.y = lerp(r.y, y, k); if (z !== undefined) r.z = lerp(r.z, z, k); }, u = up / (up + dn);
    L(hero.aR.rotation, lerp(-.62, -2.62, u), 0, .16); L(hero.aR.low.rotation, lerp(-.12, -.5, u)); L(hero.aL.rotation, lerp(-.7, -2.5, u), 0, -.34); L(hero.aL.low.rotation, lerp(-.3, -.6, u)); L(hero.pick.rotation, lerp(.42, -.38, u));
    hero.torso.rotation.x += lerp(.46, -.2, u) * k; hero.torso.rotation.y *= 1 - k; hero.head.rotation.x += lerp(-.18, -.12, u) * k;
    const bend = lerp(.62, .2, u) * k, sp = .16 * k; for (const [l, s] of [[hero.lL, 1], [hero.lR, -1]]) { l.rotation.x = lerp(l.rotation.x, -bend, k); l.low.rotation.x = lerp(l.low.rotation.x, bend * 1.9, k); l.foot.rotation.x = lerp(l.foot.rotation.x, -bend * .9, k); l.rotation.z += s * sp; }
    hero.body.position.y -= (.3 * (1 - Math.cos(bend)) + .3 * (1 - Math.cos(bend * .9)) + .3 * (1 - Math.cos(sp))) * 1; hero.root.updateMatrixWorld(true); }

  /* Skye, after griffin.js has posed him: down on his legs, then his head round to the blow. Taken off again before his next frame. */
  let sk = null; function skyeBack() { if (!sk) return; sk.n.rotation.y -= sk.y; sk.n.rotation.x -= sk.x; sk.r.scale.y /= sk.s; sk = null; }
  function skye(dt) { if (o.sk <= 0) return; o.sk -= dt; const G = typeof griffin !== 'undefined' && griffin.rig; if (!G || !G.neck || griffin.mode !== 'follow') { o.sk = 0; return; } const t = .85 - o.sk, a = smooth(BREATH, BREATH + .06, t) * (1 - smooth(.24, .5, t)), l = smooth(.16, .3, t) * (1 - smooth(.62, .85, t));
    let w = Math.atan2(o.x - G.root.position.x, o.z - G.root.position.z) - G.root.rotation.y; w = clamp(Math.atan2(Math.sin(w), Math.cos(w)), -1.2, 1.2); sk = { n: G.neck, r: G.root, y: w * .55 * l, x: .3 * a, s: 1 - .13 * a }; G.neck.rotation.y += sk.y; G.neck.rotation.x += sk.x; G.root.scale.y *= sk.s; G.root.updateMatrixWorld(true); }

  /* before the game's own mining step: the arm is given back exactly as it was. While he winds up and through the breath he stands as he does when mining. */
  const mine0 = updateMining; updateMining = function (dt, want) { if (o.put) { hero.swing = o.real; hero.mine = o.mine; o.put = false; } skyeBack(); const r = mine0(dt, want); return r || (o.t >= 0 && o.t < WIND + BREATH); };
  tick.push((t, dt) => {
    if (ready < 6) { if (++ready === 6) mesh.visible = false; else { d.position.copy(hero.pos); d.scale.setScalar(0); d.updateMatrix(); mesh.setMatrixAt(0, d.matrix); mesh.instanceMatrix.needsUpdate = true; } }
    skye(dt); if (o.t < 0) return; if (!S || !state.play) { land(); for (const L of o.lift) L.s.ghost.position.y = L.y; o.lift.length = 0; o.t = -1; mesh.visible = false; U.uBlowK && (U.uBlowK.value = 0); return; }
    o.t += dt; if (!o.hit && (o.t >= WIND || state.falling || state.zip || state.panel || !hero.grounded)) { o.t = Math.max(o.t, WIND); o.air = !hero.grounded; land(); }
    if (!o.hit) { const n = o.face; if (n) { let a = Math.atan2(n.x - hero.pos.x, n.z - hero.pos.z) - hero.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); hero.yaw += a * (1 - Math.exp(-16 * dt)); } }
    const A = o.t - WIND - BREATH; if (o.hit && !o.let && A >= 0) burst();
    // the arm: hero.js shows the pick while hero.mine is up. Its own swing is held at rest, pose() does the rest.
    if (o.t < WIND + BREATH + .42 && !o.air) { if (!o.put) { o.real = hero.swing; o.mine = hero.mine; } hero.swing = 0; hero.mine = Math.max(hero.mine, smooth(0, .07, o.t)); o.put = true; }
    // a rock that breaks leaps whole, and comes apart at the top: the height is then handed to its pieces, so nothing steps
    for (let i = o.lift.length - 1; i >= 0; i--) { const L = o.lift[i], s = L.s, g = s.ghost; if (s.n !== L.n || s.mode !== 'fall') { o.lift.splice(i, 1); continue; } L.t += dt; const h = L.h || 0;
      if (!s.let) { const u = clamp((L.t - L.at) / LEAP); L.h = .24 * (1 - (1 - u) * (1 - u)); g.position.y = L.y + L.h; } else { const k = Math.max(.05, g.scale.x); g.position.y = L.y; for (let j = 0; j < s.P.length; j++) { s.P[j].t.y += h / k; s.U.uPT.value[j].y += h / k; } o.lift.splice(i, 1); } }
    // stones and dust
    let c = 0; const dim = 1 - .5 * U.uNight.value; /* his lantern must not turn the dust into glowing balls */ const put = (x, y, z, sx, sy, r, r2, col, so = -1) => { const m = so < 0 ? 1 : dim; d.position.set(x, y, z); d.scale.set(sx, sy, sx); d.rotation.set(r2, r, 0); d.updateMatrix(); mesh.setMatrixAt(c, d.matrix); mesh.instanceColor.setXYZ(c, col.r * m, col.g * m, col.b * m); soft.setX(c, so); c++; };
    if (!o.air) { headAt(head); o.stones.forEach((s, i) => { if (!s.ok) return; let k = 1;
      if (!o.let) { if (o.t < WIND + .03) { const e = clamp((o.t - s.d) / (WIND * .84 - s.d)), q = e * e * (3 - 2 * e), w = .2 + .45 * (1 - q); s.x = lerp(s.x0, head.x, q) + Math.sin(s.r + o.t * 11) * w * e; s.y = lerp(s.y0, head.y + Math.sin(s.r * 3) * .12, q * (.35 + .65 * q)); s.z = lerp(s.z0, head.z, q) + Math.cos(s.r + o.t * 11) * w * e; } } // up to the head of the pick, down with it, and still through the breath
      else { s.vy -= 15 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < s.g) { s.y = s.g; s.vy *= -.3; s.vx *= .5; s.vz *= .5; } k = 1 - smooth(.3, .55, A); }
      if (k > .01) put(s.x, s.y, s.z, s.s * k, s.s * k * .85, s.r + o.t * 5, s.r + o.t * 7, o.snow ? (i % 3 ? pal.snow : pal.snow2) : i % 2 ? pal.stone : pal.stone2); });
      if (o.let) for (const p of o.puffs) { if (!p.ok) continue; const u = clamp((A - p.q) / AFTER); if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 2.6), r = .45 + (p.R - .45) * e, x = o.x + Math.sin(p.a) * r, z = o.z + Math.cos(p.a) * r; const g = gAt(x, z, p.g); if (g === null) { p.ok = false; continue; } p.g = g; const k = smooth(0, .1, u) * Math.pow(1 - u, .9), s = p.s * (.8 + e * 1.5); put(x, g + s * .3 + p.w * e, z, s, s * .7, p.r + u, 0, o.snow ? (p.w > .2 ? pal.snow : pal.snow2) : p.w > .2 ? pal.dust : pal.dust2, k * .58); }
      // the rocks jump when the ring reaches them
      if (o.let) for (const n of o.list) { if (!n.alive || !n.mesh.visible) continue; const u = (A - Math.max(0, Math.hypot(n.x - o.x, n.z - o.z) - 1) * .03) / .3; if (u > 0 && u < 1) { n.mesh.position.y = n.y - .12 + Math.sin(u * Math.PI) * .2 * (1 - .4 * Math.min(1, n.size - .5)); n.bb = 1; } else if (n.bb && u >= 1) { n.mesh.position.y = n.y - .12; n.bb = 0; } } }
    mesh.count = c; mesh.visible = c > 0; if (c) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; soft.needsUpdate = true; }
    // the grass bows outwards as the ring passes (core.js, SWAY)
    if (U.uBlowK) { const u = clamp(A / .8); U.uBlowK.value = o.let && o.ground ? (1 - smooth(.45, 1, u)) * smooth(0, .05, u) : 0; U.uBlow.value.set(o.x, o.y, o.z, .3 + (REACH + .4) * (1 - Math.pow(1 - clamp(A / .5), 2.2))); }
    if (A > .85) { o.t = -1; mesh.visible = false; if (U.uBlowK) U.uBlowK.value = 0; for (const n of o.list) if (n.bb) { n.mesh.position.y = n.y - .12; n.bb = 0; } o.list = null; }
  });
  const cam0 = moveCamera; moveCamera = function (dt, t) { try { if (!o.air) pose(); } catch (e) { if (!o.err) { o.err = String(e && e.stack || e); console.error('bigblow', e); } } return cam0(dt, t); };
  charge.big = go; o.mesh = mesh; o.go = go; o.WIND = WIND; o.head = headAt; return o;
})();
