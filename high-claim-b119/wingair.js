/* wingair.js: the air you can see round his wings (switch HELD.wingair).
   TIP TRAILS come only when the wing works: a turn, a pull-up, real speed, a wingbeat. They start as nothing at the tip, are widest a little way back,
   bend with his path and are gone before the edge of the screen. A level, calm glide leaves none.
   UPDRAFTS: the same columns, in the same places, as strong as before (main.js still does the lifting from `vents`). They are drawn as long soft wisps with a rounded head that
   rise and lean inward at the foot, and small things of that sky are carried up among them: leaves, seeds, snow stars, flakes of ash. Shape and movement tell it, not colour.
   Takes the place of trails.step (game.js) and hides the old streaks (mkVent in game.js, bellows in launch.js); neither file is changed.
   Three draws in all, whatever the number of columns. Everything is made at load. No save, no text. Load after streams.js and launch.js, before main.js.
   With HELD.wingair 0 or missing nothing here exists and the old drawing stays. */
const wingair = (() => {
  if (!(window.HELD && window.HELD.wingair)) return null;
  const cp = camera.position, v0 = V3(), v1 = V3(), dm = new T.Object3D(), ease2 = k => k * k * (3 - 2 * k);
  let first = 40;

  /* ---------- tip trails: one ribbon mesh for both wings, three points across so both sides melt away ---------- */
  const N = 30, STEP = .42, tpos = new Float32Array(2 * N * 9), tcol = new Float32Array(2 * N * 12), tix = [];
  for (let w = 0; w < 2; w++) for (let i = 0; i < N - 1; i++) for (let s = 0; s < 2; s++) { const a = (w * N + i) * 3 + s; tix.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tpos, 3)); tg.setAttribute('color', new T.BufferAttribute(tcol, 4)); tg.setIndex(tix); for (const k of ['position', 'color']) tg.attributes[k].setUsage(T.DynamicDrawUsage);
  const airMat = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }); airMat.forceSinglePass = true;
  const tm = new T.Mesh(tg, airMat); tm.frustumCulled = false; tm.visible = false; tm.userData.keep = true; tm.renderOrder = 4; tm.name = 'wingair-trails'; scene.add(tm);
  const tips = [0, 1].map(() => ({ pts: Array.from({ length: N }, () => ({ p: V3(), s: 0, t: -9 })), live: false })); let work = 0, now = 0;
  function effort(dt) { const open = hero.open || 0, sp = hero.vel.length(); let w = 0; if (open > .6 && !hero.grounded && !state.zip && !state.ride) { w = Math.max(smooth(.34, .8, Math.abs(hero.bank || 0)) * .8, smooth(.2, .8, hero.flare || 0) * .9, smooth(22.5, 30, sp) * .9, smooth(.1, .6, Math.abs(hero.flapZ || 0)) * .7); w *= smooth(.6, .95, open) * smooth(9, 14, sp); } work += (w - work) * (1 - Math.exp(-dt * (w > work ? 7 : 3.2))); if (work < .004) work = 0; return work; }
  function trails2(dt) {
    now += dt; const k = effort(dt), LIFE = .95; let any = false;
    tips.forEach((r, wi) => { const w = hero.wings && hero.wings[wi]; if (!w || !w.tip) return; if (k > 0) w.tip.getWorldPosition(v0);
      if (k > 0) { if (!r.live) { for (const q of r.pts) { q.p.copy(v0); q.s = 0; q.t = -9; } r.live = true; } if (r.pts[1].p.distanceTo(v0) > STEP) { const l = r.pts.pop(); l.p.copy(v0); r.pts.unshift(l); } r.pts[0].p.copy(v0); r.pts[0].s = k; r.pts[0].t = now; }
      let seen = false; const P = r.pts; let run = 0;
      for (let i = 0; i < N; i++) { const q = P[i], a = P[Math.max(i - 1, 0)].p, b = P[Math.min(i + 1, N - 1)].p; if (i) run += q.p.distanceTo(a); const age = (now - q.t) / LIFE;
        v1.copy(a).sub(b); v0.copy(cp).sub(q.p); const cd = v0.length(); v0.crossVectors(v1, v0); const L = v0.length(); if (L > 1e-5) v0.multiplyScalar(1 / L); else v0.set(0, 1, 0);
        let al = age < 1 ? q.s * (1 - ease2(clamp(age))) * smooth(.1, 2.6, run) * (1 - smooth(N * STEP * .55, N * STEP * .95, run)) : 0;
        if (al > .003) { v1.copy(q.p).project(camera); al *= v1.z > 1 ? 0 : (1 - smooth(.62, .93, Math.abs(v1.x))) * (1 - smooth(.7, .95, Math.abs(v1.y))) * smooth(1.6, 4, cd); } if (al > .003) seen = true;
        const wd = .02 + .10 * smooth(0, 3.4, run) + .05 * clamp(age), o = (wi * N + i) * 9, c = (wi * N + i) * 12;
        for (let s = 0; s < 3; s++) { const e = (s - 1) * wd; tpos[o + s * 3] = q.p.x + v0.x * e; tpos[o + s * 3 + 1] = q.p.y + v0.y * e; tpos[o + s * 3 + 2] = q.p.z + v0.z * e; tcol[c + s * 4] = tcol[c + s * 4 + 1] = tcol[c + s * 4 + 2] = 1; tcol[c + s * 4 + 3] = s === 1 ? al * .62 : 0; } }
      if (!seen && k <= 0) r.live = false; any = any || seen; });
    tm.visible = any || first > 0; if (tm.visible) { tg.attributes.position.needsUpdate = tg.attributes.color.needsUpdate = true; } }
  let lastT = 0; if (typeof trails !== 'undefined') trails.step = () => { const t = U.uTime.value, dt = clamp(t - lastT, 0, .05); lastT = t; trails2(dt || 1 / 60); };

  /* ---------- updrafts ---------- */
  const PER = 17, NV = 22, FARV = 330, WL = 7;
  // one wisp: a strip with a rounded head at the top and a long tail; a pale core with a cooler edge on one side, so it shows against white cloud as well as against blue
const wispGeo = (() => { const SEG = 18, g = new T.PlaneGeometry(1, WL, 4, SEG), p = g.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { let v = p.getY(i) / WL + .5; const u = p.getX(i) + .5; v = 1 - Math.pow(1 - v, 1.5); const h = smooth(.5, 1, v), w = 1.75 * Math.pow(v, .9) * Math.pow(1 - v, .5) + .03; p.setXYZ(i, (u - .5) * w + Math.sin(v * 5 + .4) * .34, (v - .5) * WL, 0);
    const side = Math.abs(u - .5) * 2, warm = smooth(.35, .6, u); c.set([lerp(.66, 1, warm), lerp(.78, 1, warm), lerp(.95, 1, warm)], i * 4); c[i * 4 + 3] = side > .99 ? 0 : (side > .4 ? .5 : .78) * smooth(0, .6, v) * (1 - h); } g.setAttribute('color', new T.BufferAttribute(c, 4)); return g; })();
  const D3 = V3(), S3 = V3(), N3 = V3(), M4 = new T.Matrix4(); // a wisp at x, y, z that points along D3 and turns its flat side to the camera
  const lay = (n, x, y, z, w, l) => { D3.normalize(); N3.set(cp.x - x, cp.y - y, cp.z - z); S3.crossVectors(D3, N3).normalize(); N3.crossVectors(S3, D3); M4.makeBasis(S3.multiplyScalar(w), D3.multiplyScalar(l), N3); M4.setPosition(x, y, z); wm.setMatrixAt(n, M4); };
  const wm = new T.InstancedMesh(wispGeo, airMat, PER * NV); wm.frustumCulled = false; wm.count = 0; wm.renderOrder = 3; wm.userData.keep = true; wm.name = 'wingair-wisps'; scene.add(wm);
  /* what is carried up: flat little shapes. leaf (home, reefs, belt, ruins), seed (crystal heights), star of snow (frost), flake (ember) */
  const flat2 = (pts, bend = .12) => { const s = new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), g = new T.ShapeGeometry(s).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * bend + p.getY(i) * p.getY(i) * bend); const back = g.clone(), q = back.attributes.position; for (let i = 0; i < q.count; i += 3) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, x, y, z); } for (const a of ['uv']) { g.deleteAttribute(a); back.deleteAttribute(a); } const m = merge([paint(g, C('#ffffff')), paint(back, C('#d8d8e0'))]); m.computeVertexNormals(); return m; };
  const ring = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i / (n * 2) * 6.283; return [Math.cos(t) * r, Math.sin(t) * r]; });
  const BITS = { leaf: { g: flat2([[0, -.5], [.17, -.26], [.24, .04], [.13, .32], [0, .52], [-.13, .32], [-.24, .04], [-.17, -.26]], .5), c: ['#e8743b', '#f2b03d', '#c94f4f', '#7fae4a'], s: .55 }, seed: { g: flat2([[0, -.55], [.05, -.1], [.3, .28], [.1, .24], [0, .5], [-.1, .24], [-.3, .28], [-.05, -.1]], .3), c: ['#fff6e2', '#e9d8ff', '#cfeaff'], s: .5 }, snow: { g: flat2(ring(6, .5, .17), .02), c: ['#ffffff', '#e2f0ff'], s: .42 }, ash: { g: flat2([[-.4, -.2], [.1, -.34], [.42, .02], [.16, .36], [-.26, .22]], .4), c: ['#4a4250', '#8c5a48', '#ffb25a'], s: .34 } };
  for (const k in BITS) BITS[k].c = BITS[k].c.map(c => C(c));
  const PB = 12, NB = 4, bm = new T.InstancedMesh(BITS.leaf.g, MAT.prop, PB * NB); bm.frustumCulled = false; bm.count = 0; bm.castShadow = bm.receiveShadow = false; bm.userData.keep = bm.userData.noJoin = true; bm.name = 'wingair-bits'; bm.setColorAt(0, C('#ffffff')); scene.add(bm);
  const kindAt = y => y > 250 && y < 290 ? 'ash' : y > 210 ? 'leaf' : y > 168 ? 'snow' : y > 118 ? 'seed' : 'leaf';
  let nv = -1, scan = 0, stream = null; const list = [], fr = new T.Frustum(), pm = new T.Matrix4(), sp = new T.Sphere();
  const hide = () => { stream = scene.children.find(o => o.name === 'stream-wisps') || null; for (const o of scene.children) if (o.isMesh && (o.geometry === ventGeo || o.geometry === ventFoot) && o.material.visible) o.material.visible = false; };
  const send = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }; // only what is in use goes to the graphics chip
  function drafts(t, dt) {
    { const k = U.uNight.value; airMat.color.setRGB(lerp(1, .3, k), lerp(1, .38, k), lerp(1, .56, k)); airMat.opacity = lerp(1, .82, k); if (stream) stream.material.color.copy(airMat.color); } // moonlit at night, never a lamp
    if (vents.length !== nv) { nv = vents.length; hide(); }
    if ((scan -= dt) <= 0) { scan = .4; list.length = 0; for (const v of vents) if (v.y0 > -900) { v.wd = Math.hypot(v.x - cp.x, clamp(cp.y, v.y0, v.y1) - cp.y, v.z - cp.z); if (v.wd < FARV) list.push(v); } list.sort((a, b) => a.wd - b.wd); if (list.length > NV) list.length = NV; }
    fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); let n = 0, b = 0, bk = 0, kind = list[0] ? kindAt((list[0].y0 + list[0].y1) / 2) : 'leaf';
    if (S) for (const v of list) { if (!ST.glide || v.gate && !v.gate()) continue; const H = v.y1 - v.y0, R = v.r || 4.2, d = Math.hypot(v.x - cp.x, v.z - cp.z); sp.center.set(v.x, (v.y0 + v.y1) / 2, v.z); sp.radius = H / 2 + 6; if (!fr.intersectsSphere(sp)) continue;
      const far = clamp(d / 26, 1, 4.6) * lerp(1, 1.25, U.uNight.value * smooth(40, 80, d)), tall = lerp(1, 2, smooth(28, 80, d)) * (H < 14 ? .55 : 1), M = Math.min(PER - 6, 5 + Math.round(H / 5)), ph = v.x * .37 + v.z * .21, yaw0 = Math.atan2(cp.x - v.x, cp.z - v.z), out = 1 - smooth(FARV * .8, FARV, d);
      const rate = clamp(26 / H, .8, 2.2);
      for (let i = 0; i < M && n < PER * NV; i++) { const g = (t * (.085 + (i % 3) * .012) * rate + i / M + ph) % 1, F = g < 0 ? g + 1 : g, a = i * 2.4 + ph + F * .9, q = R * lerp(1.05, .7, smooth(0, .35, F)) * (i % 4 === 3 ? .3 : 1), x = v.x + Math.sin(a) * q, z = v.z + Math.cos(a) * q, y = lerp(v.y0 + 2, v.y1, F), cd = Math.hypot(x - cp.x, y - cp.y, z - cp.z), fade = smooth(0, .2, F) * (1 - smooth(.74, 1, F)) * smooth(4, 12, cd) * out; if (fade < .04) continue;
        D3.set(Math.cos(a) * .13 - Math.sin(a) * .05, 1, -Math.sin(a) * .13 - Math.cos(a) * .05); lay(n++, x, y, z, (1.25 + (i % 3) * .4) * far * fade, (.7 + (i % 2) * .4) * (.5 + .5 * fade) * tall); }
      /* at the foot the air is drawn in from all round and turns upward: this is where to step in */
      for (let i = 0; i < 6 && n < PER * NV; i++) { const g = (t * .3 + i * .39 + ph) % 1, F = g < 0 ? g + 1 : g, a = i * 1.047 + ph, q = R * lerp(1.9, .75, F), x = v.x + Math.sin(a) * q, z = v.z + Math.cos(a) * q, y = v.y0 + .5 + F * F * 2.6, cd = Math.hypot(x - cp.x, y - cp.y, z - cp.z), fade = smooth(0, .3, F) * (1 - smooth(.6, 1, F)) * smooth(3, 8, cd) * out; if (fade < .04 || d > 120) continue;
        D3.set(-Math.sin(a), .12 + F * 1.7, -Math.cos(a)); lay(n++, x, y, z, .85 * far * fade, .42); }
      if (d < 90 && bk < NB && kindAt((v.y0 + v.y1) / 2) === kind) { bk++; const K = BITS[kind], sz = K.s * clamp(d / 22, 1, 2.6); for (let i = 0; i < PB; i++) { const f = (t * (.075 + (i % 5) * .013) * clamp(26 / H, .8, 2.2) + i * .377 + ph) % 1, F = f < 0 ? f + 1 : f, a = i * 1.7 + ph + F * (4 + i % 3), q = R * (.25 + .75 * ((i * .618) % 1)) * (1.15 - .3 * F), s = sz * (.75 + .5 * ((i * .37) % 1)) * smooth(0, .1, F) * (1 - smooth(.86, 1, F)); if (s < .02) continue;
          dm.position.set(v.x + Math.sin(a) * q, lerp(v.y0 + .3, v.y1 + 1, F), v.z + Math.cos(a) * q); if (dm.position.distanceTo(cp) < 2.4) continue; dm.rotation.set(t * (.9 + i % 3 * .3) + i, a, Math.sin(t * 1.3 + i) * .9); dm.scale.setScalar(s); dm.updateMatrix(); bm.setMatrixAt(b, dm.matrix); bm.setColorAt(b++, K.c[i % K.c.length]); } } }
    if (first > 0) { first--; if (!n) { dm.position.set(cp.x, cp.y - 30, cp.z); dm.scale.setScalar(.001); dm.updateMatrix(); wm.setMatrixAt(n++, dm.matrix); } if (!b) { bm.setMatrixAt(0, dm.matrix); bm.setColorAt(b++, C('#ffffff')); const G = Object.keys(BITS); bm.geometry = BITS[G[first % G.length]].g; } } else bm.geometry = BITS[kind].g; // every shape is on the graphics chip before play
    wm.count = n; wm.visible = n > 0; bm.count = b; bm.visible = b > 0; if (n) send(wm.instanceMatrix, n); if (b) { send(bm.instanceMatrix, b); send(bm.instanceColor, b); } }
  tick.push(drafts);
  return { tm, wm, bm, BITS, list, get work() { return work; } };
})();
window.wingair = wingair;
