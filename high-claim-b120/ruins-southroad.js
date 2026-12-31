'use strict';
/* ruins-southroad.js: two things to meet on the long rides of the Sleeper's walk (switch HELD.southroad). Loaded right after ruins-south.js.
   1. On the ride to the Hungry forge another giant sits on a rock beside the road. It lifts its arm when he comes, and his own giant answers.
   2. On the ride to the Broken span there is a halfway stone. He may ask to be put down there (X on the hand), or ride on. On it: small benches,
      a lantern, and a tall stone where the children were measured, where he can cut his own mark. A small horn calls the giant back.
   No ore, no reward, nothing he must do. Save: S.ruin.s.hail (1 = the line about the other giant was said), S.ruin.s.rest (1 = read the stone, 2 = cut his mark).
   The name starts with "ruins" so that ruinstone.js cuts the stone of this file in blocks like the rest of this sky. */
window.southRoad = !(window.HELD && window.HELD.southroad) || typeof ruinS === 'undefined' || !ruinS.parts ? null : (() => {
  const R = ruinS, g = R.g, Sv = R.Sv, { torso, headM, legs, arms, leftHand, rockFn } = R.parts, { stone, stoneD, brass, dark, pale, wood } = L6.COLS, UP = V3(0, 1, 0), P = [], TAU = Math.PI * 2;
  const A = { x: 0, y: 0, z: 0 }, moss = C('#7d9a6a'), amber = C('#ffb95e');
  const moving = () => Math.abs(g.tgt - g.s) > .02, ease = k => k * k * (3 - 2 * k);
  /* a hanging rock in worn bands: flat top at height 0, about r wide, h deep */
  function island(r, h, sd, top = r) { const N = 16, B = [[0, 1], [-.03, 1.03], [-.12, 1.0], [-.16, .9], [-.3, .93], [-.36, .78], [-.56, .7], [-.62, .54], [-.8, .4], [-1, .1]], q = [], c = [], o = new T.BufferGeometry(), pt = (k, i) => { const a = i / N * TAU, [y, w] = B[k], n = k ? 1 + .2 * noise(Math.cos(a) * 1.4 + sd, y * 5, Math.sin(a) * 1.4) + .1 * noise(Math.cos(a) * 4 + sd, y * 9, Math.sin(a) * 4) : 1; return [Math.cos(a) * r * w * n, y * h + (k > 1 ? .25 * noise(i, k, sd) : 0), Math.sin(a) * r * w * n]; };
    for (let i = 0; i < N; i++) { q.push(0, 0, 0, ...pt(0, i + 1), ...pt(0, i), ...pt(9, i), ...pt(9, i + 1), 0, -h * 1.06, 0); for (let k = 0; k < 9; k++) { const a = pt(k, i), b = pt(k, i + 1), d = pt(k + 1, i + 1), e = pt(k + 1, i); q.push(...a, ...b, ...d, ...a, ...d, ...e); } }
    o.setAttribute('position', new T.Float32BufferAttribute(q, 3)); o.computeVertexNormals(); return o; }
  const strata = (h, y0 = 0) => (v, c) => { const t = clamp((y0 - v.y) / h), b = Math.sin(t * 23) * .5 + .5; c.set('#a3947a').lerp(col0.set('#6f665a'), t * .9).multiplyScalar(.86 + .16 * b + .12 * noise(v.x, v.y * 2, v.z)); if (t < .05) c.lerp(moss, .75); else if (t < .3) c.lerp(moss, clamp(noise(v.x * .6, v.y * .5, v.z * .6) * 1.2)); }, col0 = new T.Color();
  /* the giants are made of the same pieces: copies of the Sleeper's own, placed once, with more moss on what looks up */
  const col = new T.Color(), nv = V3(), M4 = new T.Matrix4(), Q4 = new T.Quaternion();
  function aged(m) { const q = m.clone(), n = q.attributes.normal, c = q.attributes.color, p = q.attributes.position; for (let i = 0; i < c.count; i++) { nv.fromBufferAttribute(n, i); const k = clamp(nv.y * 1.3 - .25 + .5 * noise(p.getX(i) * .7, p.getY(i) * .7, p.getZ(i) * .7)); col.setRGB(c.getX(i), c.getY(i), c.getZ(i)).lerp(moss, k * .7); c.setXYZ(i, col.r, col.g, col.b); } return q; }
  const bone = (m, a, b) => { const o = m.geometry.clone(); M4.compose(a, Q4.setFromUnitVectors(UP, V3().subVectors(b, a).normalize()), V3(1, 1, 1)); return o.applyMatrix4(M4); };

  /* ---------- 1: the one who waits ---------- */
  const HAIL = 133, w = R.route(HAIL, 17.5, V3()), road = R.route(HAIL, 0, V3()), yaw = Math.atan2(road.x - w.x, road.z - w.z), W = new T.Group(); W.position.set(w.x, road.y - .6, w.z); W.rotation.y = yaw; L6.grp.add(W); W.updateMatrixWorld(true);
  const world = geo => geo.applyMatrix4(W.matrixWorld), SHY = 4.3 + 1.0, LEAN = .16;
  { /* sits on the edge with its feet over the side, one hand in its lap. +z looks at the road */
    P.push(world(paint(move(island(5.4, 9, 41), 0, 0, -1.5), strata(9))));
    const t = torso.geometry.clone(); t.rotateX(LEAN); t.translate(0, 1.0, -.2); P.push(world(aged(t)));
    for (const s of [-1, 1]) { const hip = V3(s * 1.25, 1.1, 0), knee = V3(s * 1.55, 1.35, 4.75), foot = V3(s * 1.5, -3.3, 5.3); P.push(world(aged(bone(legs[0].th, hip, knee))), world(aged(bone(legs[0].sh, knee, foot)))); const f = legs[0].ft.geometry.clone(); f.rotateX(.25); f.translate(foot.x, foot.y - .7, foot.z); P.push(world(aged(f))); }
    const sh = V3(-2.75, SHY, .5), el = V3(-4.9, 2.7, 1.6), ha = V3(-2.0, 2.35, 3.3); P.push(world(aged(bone(arms[0].up, sh, el))), world(aged(bone(arms[0].lo, el, ha)))); const h = leftHand.geometry.clone(); h.rotateZ(Math.PI); h.rotateX(.12); h.rotateY(.12); h.translate(ha.x + .35, ha.y + .02, ha.z + 1.2); P.push(world(aged(h)));
    /* birds have nested on the back of its hand, and two old posts lean behind it */
    const nx = ha.x + .35, ny = ha.y + .3, nz = ha.z + 1.0; P.push(world(paint(move(rough(new T.TorusGeometry(.5, .17, 5, 12), .09, 3, 77), nx, ny + .12, nz, Math.PI / 2), C('#7a5a38'))), world(paint(move(CYL(.42, .3, .1, 14), nx, ny + .04, nz), C('#4d3823')))); for (let i = 0; i < 3; i++) P.push(world(paint(move(new T.SphereGeometry(.15, 7, 6), nx + Math.cos(i * 2.1) * .17, ny + .2, nz + Math.sin(i * 2.1) * .17, 0, 0, 0, 1, 1.25, 1), C('#efe6cf'))));
    for (const [px, pz, h, t] of [[-4.1, -2.6, 2.6, .1], [3.9, -3.4, 1.5, -.16]]) { const q = V3(px, 0, pz).applyMatrix4(W.matrixWorld); L6.column(P, q.x, q.y, q.z, h, .4, t, false); }
    colliders.push({ x: w.x, z: w.z, r: 5, y0: road.y - 8, y1: road.y + 9 }); }
  /* the arm that rises: one stiff piece turning at the shoulder, elbow out, the open hand at its end */
  const arm = (() => { const s = 1, el = V3(2.5, -3.1, -1.5), wr = V3(0, -6.2, 0), h = leftHand.geometry.clone(); h.applyMatrix4(new T.Matrix4().makeBasis(V3(-1, 0, 0), V3(0, 0, -1), V3(0, -1, 0))); h.translate(wr.x, wr.y - 1.1, wr.z); const m = new T.Mesh(aged(merge([bone(arms[0].up, V3(), el), bone(arms[0].lo, el, wr), h])), MAT.prop); m.position.set(2.75, SHY, .5); m.castShadow = true; W.add(m); return m; })();
  const head = new T.Mesh(aged(headM.geometry.clone()), MAT.prop); head.position.set(0, 6.0, .75); head.castShadow = true; W.add(head);
  const G = { k: 0, on: false, v: V3() }, hailAt = dt => { const d = Math.hypot(hero.pos.x - w.x, hero.pos.z - w.z); G.on = Math.abs(hero.pos.y - road.y) < 25 && d < (G.on ? 30 : 27); G.k = clamp(G.k + (G.on ? dt / 3.6 : -dt / 5)); const k = ease(G.k);
    arm.rotation.set(-.98 - k * 1.95 + (G.k >= 1 ? 0 : 0), 0, k * .16); head.rotation.set(.62 - k * .62, k * clamp(Math.atan2(hero.pos.x - w.x, hero.pos.z - w.z) - yaw, -.9, .9), 0);
    /* his own giant answers with its free hand, once it has two */
    const on = L6.onDeck(R.palmDeck) && moving() && Sv().j2 && !g.work && Math.abs(g.s - HAIL) < 19; if (on) { const hx = Math.sin(g.yaw), hz = Math.cos(g.yaw); G.v.copy(torso.position); G.v.x += -hz * 3.6 + hx * 1.2; G.v.z += hx * 3.6 + hz * 1.2; G.v.y += 10.6; g.wave = G.v; } else g.wave = null;
    if (on && G.k > .35 && !Sv().hail) { Sv().hail = 1; Save.dirty = true; toast('Another giant sits on a rock beside the road, older than yours and green with moss. It lifts its arm as you pass. Yours lifts its hand back.', 8000); } };

  /* ---------- 2: the halfway stone ---------- */
  const HS = 180, RR = 4.4, on0 = R.route(HS, 0, V3()), c = R.route(HS, RR + 3.4, V3()), d = V3(on0.x - c.x, 0, on0.z - c.z).normalize(), y = on0.y, REST = { d, R: RR, rim: V3(c.x + d.x * (RR + .46), y - .32, c.z + d.z * (RR + .46)) /* the hand comes down just beside the floor, level with it: two decks must never overlap */ }, face = Math.atan2(d.x, d.z);
  const at = (f, s) => [c.x + d.x * f + d.z * s, y, c.z + d.z * f - d.x * s];   // f toward the road, s to the side
  const put = (geo, f, s, h, turn = 0) => { const q = at(f, s); return move(geo, q[0], y + h, q[2], 0, face + turn, 0); };
  L6.deck({ x: c.x, y, z: c.z, r: RR });
  P.push(paint(move(CYL(RR + .1, RR - .05, .7, 22), c.x, y - .35, c.z), L6.stoneFn(y - .7, .8)), paint(move(island(RR - .1, 7.5, 57), c.x, y - .62, c.z), strata(7.5, y - .4)));
  /* the tall stone at the back, and a low curved wall on both sides of it */
  P.push(paint(put(new T.BoxGeometry(1.7, 3.6, .6), -3.2, 0, 1.8), L6.stoneFn(y, 3.6)), paint(put(new T.BoxGeometry(2.0, .3, .85), -3.2, 0, 3.7), L6.stoneFn(y + 3.4, .4))); { const q = at(-3.2, 0); colliders.push({ x: q[0], z: q[2], r: .95, y0: y - 1, y1: y + 3.8 }); }
  for (const s of [-1, 1]) for (let i = 1; i <= 3; i++) { const a = Math.PI + s * (.12 + i * .36), f = Math.cos(a) * 3.75, sd = Math.sin(a) * 3.75, h = [0, 1.15, .95, .6][i]; P.push(paint(put(new T.BoxGeometry(1.35, h, .5), f, sd, h / 2, a + Math.PI), L6.stoneFn(y, h))); const q = at(f, sd); colliders.push({ x: q[0], z: q[2], r: .55, y0: y - 1, y1: y + h }); }
  /* benches for people half his size */
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const a = Math.PI + s * (.62 + i * .62), f = Math.cos(a) * 2.55, sd = Math.sin(a) * 2.55, t = a + Math.PI; P.push(paint(put(new T.BoxGeometry(1.05, .12, .36), f, sd, .32, t), wood)); for (const e of [-1, 1]) { const g0 = new T.BoxGeometry(.14, .28, .3); g0.translate(e * .36, 0, 0); P.push(paint(put(g0, f, sd, .14, t), pale)); } }
  P.push(paint(put(new T.BoxGeometry(1.36, 2.75, .14), -2.86, 0, 1.75), (v, c) => c.set('#e9dfc4').multiplyScalar(.93 + .07 * noise(v.x * 2, v.y * 2, v.z * 2))));
  /* the marks: nineteen small cuts with a scratch of a name beside each, and above them the outline of one great hand */
  const strip = (x, h, l, th, tilt = 0, dp = .04) => { const o = new T.BoxGeometry(l, th, dp); o.rotateZ(tilt); o.translate(x, 0, .41); return put(o, -3.2, 0, h); };
  for (let i = 0; i < 19; i++) { const h = .62 + i * .042 + (i * 7 % 3) * .012, s = i % 2 ? 1 : -1; P.push(paint(strip(s * .3, h, .26, .02), dark)); for (let j = 0; j < 3; j++) P.push(paint(strip(s * (.5 + j * .075), h + .01, .045, .026, (i + j) % 3 * .6 - .6), dark)); }
  /* one worn carved hand: a single outline, fingers grown out of the palm, thumb low, the edge a little rough. Three layers make the cut: a lit lower lip, the dark of the edge above, and the worn floor */
  { const K = [[-.2, -.44], [-.29, -.3], [-.345, -.08]], tip = (x, y, a, r) => { for (let i = 0; i <= 6; i++) { const t = a + Math.PI / 2 - i / 6 * Math.PI; K.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } };
    const F = [[-.265, -.335, .47, .068], [-.095, -.115, .63, .074], [.08, .09, .66, .076], [.25, .29, .55, .072]]; F.forEach(([bx, tx, ty, r], i) => { K.push([bx - r * 1.08, .2 + (i === 0 ? -.04 : .03)]); tip(tx, ty, Math.atan2(ty - .2, tx - bx), r); K.push([bx + r * 1.08, .2 + (i === 3 ? -.06 : .03)]); });
    K.push([.335, -.02], [.4, -.03]); tip(.6, .1, .62, .075); K.push([.42, -.22], [.3, -.34], [.22, -.44]);
    const E = []; for (let i = 0; i < K.length; i++) { const a = K[i], b = K[(i + 1) % K.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .07)); for (let k = 0; k < n; k++) { const x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n); E.push([x + noise(x * 11, y * 11, 3) * .016, y + noise(x * 11, y * 11, 8) * .016]); } }
    const layer = (dy, z, fn) => { const o = new T.ShapeGeometry(new T.Shape(E.map(([x, y]) => new T.Vector2(x * .9 - .05, y * .9)))); o.translate(0, dy, z); P.push(paint(put(o, -3.2, 0, 2.42), fn)); };
    layer(-.022, .416, C('#fbf3dc')); layer(0, .423, C('#57493a')); layer(-.013, .43, (v, c) => c.set('#8f8069').multiplyScalar(.88 + .16 * noise(v.x * 5, v.y * 5, v.z * 5) + .1 * clamp((y + 2.7 - v.y) * 1.2))); }
  /* a rest ring in the middle of the floor: once he has crossed it, a fall from here or from this part of the road wakes him here */
  L6.ring(P, { x: c.x, y, z: c.z, local: () => 0 }, d.x * .4, d.z * .4);
  /* his own mark: shown once he has cut it */
const mine = new T.Mesh(paint(merge([strip(0, 1.7, 1.1, .045, 0, .06), strip(-.3, 1.86, .035, .24, -.5, .06), strip(-.32, 1.985, .15, .04, .12, .06), strip(-.19, 1.95, .13, .04, -.75, .06), strip(.12, 1.8, .4, .03, .04, .06), strip(.02, 1.87, .12, .03, .5, .06), strip(.22, 1.88, .12, .03, -.4, .06)]), C('#8c3d22')), MAT.prop); mine.visible = false; L6.grp.add(mine);
  /* a lantern on a bent post, and the small horn */
  { const q = at(.9, 3.5); P.push(paint(put(CYL(.07, .1, 2.5, 6), .9, 3.5, 1.25), wood), paint(put(new T.BoxGeometry(.7, .08, .08), .9, 3.2, 2.48), wood), paint(put(CYL(.17, .17, .34, 8), .9, 2.95, 2.16), amber, 1.1), paint(put(CYL(.05, .24, .16, 8), .9, 2.95, 2.4), brass), paint(put(CYL(.2, .2, .06, 8), .9, 2.95, 1.97), brass)); colliders.push({ x: q[0], z: q[2], r: .25, y0: y - 1, y1: y + 2.5 }); }
  const hq = at(.9, -3.5); { P.push(paint(put(CYL(.07, .1, 1.1, 6), .9, -3.5, .55), wood)); const h = new T.ConeGeometry(.2, .6, 10, 1, true); h.rotateX(-1.2); P.push(paint(put(h, .9, -3.5, 1.15), brass)); colliders.push({ x: hq[0], z: hq[2], r: .25, y0: y - 1, y1: y + 1.2 }); }
  L6.mesh(P);

  const here = () => g.halt === REST && !g.leave && !moving();
  const canStop = () => { const dir = Math.sign(g.tgt - g.s); return !g.work && moving() && g.tgt !== HS && !!Sv().j5 && (HS - g.s) * dir > 1.5 && (HS - g.s) * dir < 34 && (g.tgt - HS) * dir > 0; };
  function call() { g.next = g.dest && g.dest !== (Sv().at || 1) ? g.dest : 6; g.tgt = HS; g.dest = Sv().at || 1; g.halt = REST; g.leave = 0; }
  function stop() { const to = g.dest; call(); g.next = to; sfx('zip', .4, .4); }
  stations.push({ id: 'srest', name: 'The tall stone', x: at(-2.2, 0)[0], z: at(-2.2, 0)[2], y, r: 1.5, hidden: () => !L6.open() || g.work === 'rest', prompt: () => Sv().rest === 1 ? 'Cut your own mark' : 'Look at the marks', use: () => { const sv = Sv();
    if (!sv.rest) { sv.rest = 1; Save.dirty = true; toast('Nineteen small cuts go up the stone, a name beside each, the highest no higher than your chest. This is where the giant put the children down to stretch their legs, and somebody measured them while they waited.', 9500); return; }
    if (sv.rest === 1) { sv.rest = 2; Save.tick('big'); sfx('clink', .7); if (here()) { g.work = 'rest'; g.wt = 0; toast('You cut a line level with the top of your head and put your name beside it.', 4500); } else toast('You cut a line level with the top of your head and put your name beside it. It is the highest mark on the stone.', 7000); return; }
    toast('Nineteen small marks, and one tall one. Yours is the only one cut this century, or the one before.', 5500); } });
  stations.push({ id: 'srhorn', name: 'A small horn', x: hq[0], z: hq[2], y, r: 1.5, hidden: () => !L6.open() || !R.awake() || !Sv().j5 || here() || !!g.work, prompt: () => 'Sound the small horn', use: () => { sfx('fanfare', .4, .9); if (moving() && g.tgt === HS) { toast('It is on its way.', 2500); return; } g.next = 0; call(); if (Math.abs(g.s - HS) < .02) return; g.next = g.s > HS + 2 ? 5 : 6; toast('It has a thin, high note, made for small lungs. The Sleeper hears it all the same.', 5000); } });
  /* it leans in and finds his mark with one finger (called by ruins-south.js while g.work is 'rest', u from 0 to 1) */
  const mark = V3(...at(-2.0, -.2)).setY(y + 3.0);
  function rest(u) { g.lhOn = 1; g.lhT.copy(mark); if (u > .5 && !G.said) { G.said = 1; toast('The Sleeper reaches over you, finds your mark with one finger, and leaves it there for a while.', 6500); } if (u >= 1) { g.work = null; g.lhOn = 0; G.said = 0; } }

  /* 3: while he rides or stands beside it, a limb of his giant that comes between him and the camera steps aside (it is not drawn), so there is never stone in front of the picture */
  const LIMBS = [[torso, 0, 4.6, 2.5], [headM, 0, 1.9, 1.15], ...legs.flatMap(l => [[l.th, 0, 4.8, .95], [l.sh, 0, 4.8, .85]]), ...arms.flatMap(a => [[a.up, 0, 4.3, .85], [a.lo, 0, 4.3, .75]]), [leftHand, -.3, .5, 1.6]].map(([m, a, b, r]) => ({ m, a, b, r, n: r < 1 ? 2.6 : 1.4, off: 0 })), la = V3(), lb = V3(), lp = V3(), lq = V3();
  function clearView() { const near = hero.pos.distanceTo(torso.position) < 16 && camera.position.distanceTo(hero.pos) < 14; for (const L of LIMBS) { let hit = false; if (near && (L.m !== leftHand || L.m.visible)) { la.set(0, L.a, 0).applyQuaternion(L.m.quaternion).add(L.m.position); lb.set(0, L.b, 0).applyQuaternion(L.m.quaternion).add(L.m.position).sub(la); const ll = lb.lengthSq(), rr = L.r + (L.off ? .55 : .25);
        for (let i = 0; i < 9 && !hit; i++) { lp.copy(camera.position); if (!i) { const k = clamp(lq.subVectors(lp, la).dot(lb) / ll); if (lq.copy(la).addScaledVector(lb, k).distanceTo(lp) < L.r + (L.off ? L.n + .5 : L.n)) { hit = true; break; } } lq.copy(hero.pos); lq.y += 1.3; lp.lerp(lq, i / 10); const k = clamp(lq.subVectors(lp, la).dot(lb) / ll); hit = lq.copy(la).addScaledVector(lb, k).distanceTo(lp) < rr; } }
      L.off = hit; if (L.m === leftHand) { if (hit) L.m.visible = false; } else L.m.visible = !hit; } }

  tick.push((t, dt) => { if (!S) return; if (!L6.open()) { g.wave = null; return; } mine.visible = (Sv().rest || 0) > 1; const far = Math.hypot(camera.position.x - w.x, camera.position.z - w.z) > 200; clearView(); W.visible = !far; if (!far) hailAt(dt); else g.wave = null; });
  return { canStop, stop, rest, REST, HS, HAIL, W, arm, head, G, here, mine, at };
})();
