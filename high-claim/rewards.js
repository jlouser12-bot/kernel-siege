// Layer showpieces: one reward at the end of every sky, and the moment he earns it.
// Load after feats.js (anywhere before main.js is fine). Everything here hangs off one lazy save key, S.rw.
// Other files join in with rewards.def(id, {...}), rewards.place(id, x, y, z, yaw) and rewards.when(id, fn).
const rewards = (() => {
  const TAU = Math.PI * 2, ease3 = k => 1 - Math.pow(1 - clamp(k), 3), back = k => { k = clamp(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const R = { defs: {}, sites: {}, conds: {}, mods: [], cine: null, caskets: {}, ready: false };
  const rw = () => S.rw || (S.rw = { got: {}, home: {} });
  const got = id => !!(S && S.rw && S.rw.got && S.rw.got[id]);
  const st = id => () => stations.find(s => s.id === id);
  const LAYERS = [
    { id: 'l1', n: 1, sky: 'The home isles', sig: 'leaf', done: () => owned('n_lift'), near: () => { const c = cables.find(q => q.stat === 'lift'); return c && { x: c.A.x, z: c.A.z, y: c.A.y - 3.2 }; } },
    { id: 'l2', n: 2, sky: 'The canyon reefs', sig: 'gear', done: () => owned('g_engine3'), near: st('engine') },
    { id: 'l3', n: 3, sky: 'The storm belt', sig: 'bolt', done: () => owned('g_beacon2'), near: st('beacon') },
    { id: 'l4', n: 4, sky: 'The crystal heights', sig: 'star', done: () => owned('n_cable7'), near: st('mast') },
    { id: 'l5', n: 5, sky: 'The frost crown', sig: 'flake', done: () => false },
    { id: 'l6', n: 6, sky: 'The sunken ruins', sig: 'arch', done: () => owned('g_gate2'), near: st('gate') },
    { id: 'l7', n: 7, sky: 'The ember drift', sig: 'flame', done: () => owned('g_lens2'), near: st('lens') },
    { id: 'l8', n: 8, sky: 'The quiet sky', sig: 'ring', done: () => !!(S.seen && S.seen.summit), near: st('anchor') },
  ];
  const layer = id => LAYERS.find(l => l.id === id);
  const isDone = L => { try { return R.conds[L.id] ? !!R.conds[L.id]() : !!L.done(); } catch (e) { return false; } };

  /* ---------- sound: small chimes made on the fly, through the game's own audio ---------- */
  const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5];
  function note(f, at = 0, len = .6, vol = .1, type = 'sine', slide = 1) {
    try { if (!S || !S.settings.sound || typeof actx === 'undefined' || !actx || actx.state !== 'running') return;
      const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + .05);
    } catch (e) { }
  }
  const bell = (f, at = 0, vol = .09, len = 1.4) => { note(f, at, len, vol, 'sine'); note(f * 2.01, at, len * .55, vol * .35, 'sine'); note(f * 3.02, at, len * .3, vol * .16, 'triangle'); };

  /* ---------- shared looks ---------- */
  const BRASS = ['#8a5524', '#d99a3e', '#ffd98a'], brass = (y0, y1) => (v, c) => { const k = clamp((v.y - y0) / (y1 - y0)); return c.set(BRASS[0]).lerp(C(BRASS[1]), smooth(0, .55, k)).lerp(C(BRASS[2]), smooth(.5, 1, k)); };
  let M2 = null; const mat2 = () => M2 || (M2 = flat({ rim: .45, glowAttr: 1, day: 1.2, nightGlow: 2.2 }, { side: T.DoubleSide })); /* two-sided brass for the open petals */
  let MB = null; const matMote = () => MB || (MB = new T.MeshBasicMaterial({ color: new T.Color(.9, .78, .36), fog: false })); /* kept under .9 a channel so the bloom pass leaves it alone */
  const DIA = () => new T.OctahedronGeometry(1, 0);
  // a four-pointed sparkle: reads as a glint from any side, in a couple of dozen triangles
  /* starmark: the four-pointed star means one thing, ore he needs. Fireflies are round dots, a shooting star's trail is thin slivers */
  const MARKED = !!(window.HELD && window.HELD.starmark), dotGeo = () => MARKED ? new T.IcosahedronGeometry(.34, 1) : sparkGeo(), sliverGeo = () => MARKED ? new T.OctahedronGeometry(1, 0).scale(.2, 1, .2) : sparkGeo();
  const sparkGeo = () => merge([[1, .22, .22], [.22, 1, .22], [.22, .22, 1]].map(([x, y, z]) => move(new T.OctahedronGeometry(1, 0), 0, 0, 0, 0, 0, 0, x, y, z)));
  // the mark of each sky: a shape, never a colour
  function sigilGeo(kind) {
    const P = [], b = brass(-.2, .2), bar = (w, h, x, y, rz = 0, d = .035) => P.push(paint(move(new T.BoxGeometry(w, h, d), x, y, 0, 0, 0, rz), b));
    P.push(paint(move(TOR(.2, .022, 6, 28), 0, 0, 0), b));
    if (kind === 'leaf') { for (const s of [-1, 1]) P.push(paint(move(new T.SphereGeometry(.09, 8, 6), s * .055, .02, 0, 0, 0, s * -.5, .62, 1.25, .3), b)); bar(.022, .2, 0, -.03); }
    else if (kind === 'gear') { P.push(paint(move(TOR(.085, .03, 6, 16), 0, 0, 0), b)); for (let i = 0; i < 8; i++) bar(.045, .05, Math.sin(i * TAU / 8) * .13, Math.cos(i * TAU / 8) * .13, -i * TAU / 8); }
    else if (kind === 'bolt') { bar(.04, .15, .03, .06, -.5); bar(.11, .035, 0, 0); bar(.04, .15, -.03, -.06, -.5); }
    else if (kind === 'star') { for (let i = 0; i < 4; i++) P.push(paint(move(new T.ConeGeometry(.04, .15, 4), Math.sin(i * TAU / 4) * .075, Math.cos(i * TAU / 4) * .075, 0, 0, 0, -i * TAU / 4, 1, 1, .5), b)); P.push(paint(move(DIA(), 0, 0, 0, 0, 0, 0, .045, .045, .03), b)); }
    else if (kind === 'flake') { for (let i = 0; i < 3; i++) { bar(.02, .3, 0, 0, i * TAU / 6); for (const s of [-1, 1]) for (const e of [-1, 1]) bar(.016, .06, Math.sin(-i * TAU / 6) * .1 * e + Math.cos(i * TAU / 6) * .02 * s, Math.cos(i * TAU / 6) * .1 * e + Math.sin(i * TAU / 6) * .02 * s, i * TAU / 6 + s * e * .8); } }
    else if (kind === 'arch') { P.push(paint(move(TOR(.09, .024, 6, 14, Math.PI), 0, .01, 0), b)); bar(.035, .13, -.09, -.055); bar(.035, .13, .09, -.055); bar(.26, .03, 0, -.125); }
    else if (kind === 'flame') { P.push(paint(move(new T.SphereGeometry(.085, 10, 8), 0, -.04, 0, 0, 0, 0, 1, 1.05, .35), b)); P.push(paint(move(new T.ConeGeometry(.07, .17, 8), .012, .075, 0, 0, 0, -.12, 1, 1, .35), b)); }
    else { P.push(paint(move(TOR(.1, .02, 6, 20), 0, 0, 0), b)); P.push(paint(move(DIA(), 0, 0, 0, 0, 0, 0, .04, .04, .03), b)); }
    return merge(P);
  }

  /* ---------- the casket ---------- */
  const G = {};
  function casketGeo() {
    if (G.base) return G;
    const stone = grad('#6f6480', '#b3a6b8', 0, .3), P = [paint(move(CYL(1.1, 1.02, .6, 12), 0, -.3, 0), C('#6f6480')), paint(move(CYL(.98, 1.1, .2, 12), 0, .1, 0), stone), paint(move(CYL(.72, .8, .14, 12), 0, .26, 0), stone), paint(move(TOR(.86, .035, 6, 30), 0, .215, 0, Math.PI / 2), C('#d99a3e')), paint(move(TOR(.5, .05, 6, 24), 0, .34, 0, Math.PI / 2), C('#b9772e'))];
    for (let i = 0; i < 12; i++) P.push(paint(move(new T.SphereGeometry(.045, 6, 5), Math.sin(i * TAU / 12) * .86, .235, Math.cos(i * TAU / 12) * .86), C('#ffd98a'), i % 3 ? 0 : .5));
    G.base = merge(P);
    // one petal: a gore of an egg, hinged at its foot. Six close into a bud with thin gaps that let the heart show through.
    const r = .5, th0 = .1, th1 = 2.2, g = new T.SphereGeometry(r, 5, 12, -TAU / 12 * .9, TAU / 6 * .9, th0, th1 - th0).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 1.32);
    const foot = V3(0, Math.cos(th1) * r * 1.32, Math.sin(th1) * r); G.foot = foot.clone(); G.petalH = (Math.cos(th0) - Math.cos(th1)) * r * 1.32;
    move(g, 0, -foot.y, -foot.z);
    const inner = g.clone(); { const q = inner.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i) + foot.z, l = Math.hypot(x, z) || 1, k = 1 - .035 / Math.max(l, .06); q.setXYZ(i, x * k, y, z * k - foot.z); } }
    const edgeOf = v => Math.abs(Math.atan2(v.x, v.z + foot.z)) / (TAU / 12 * .9);
    G.petal = merge([
      paint(g, (v, c) => { const k = clamp(v.y / G.petalH), e = edgeOf(v), band = Math.max(smooth(.07, 0, Math.abs(k - .3)), smooth(.06, 0, Math.abs(k - .62))); return c.set('#5e3210').lerp(C('#a8641a'), smooth(0, .5, k)).lerp(C('#d98f24'), smooth(.45, 1, k)).lerp(C('#4a2a12'), band * .75).lerp(C('#ffc95e'), smooth(.78, 1, e) * .8); }),
      paint(inner, (v, c) => { const k = clamp(v.y / G.petalH); return c.set('#7a2f3a').lerp(C('#d9643a'), smooth(.1, .9, k)).lerp(C('#ffd27a'), smooth(.85, 1, k)); }, v => .18 + .3 * clamp(v.y / G.petalH)),
      paint(move(new T.SphereGeometry(.035, 8, 6), 0, G.petalH + .01, -foot.z + Math.sin(th0) * r), C('#ffe7a6'), .4),
    ]);
    G.heart = paint(move(DIA(), 0, 0, 0, 0, 0, 0, .2, .34, .2), (v, c) => c.set('#fff0c2').lerp(C('#ffc56a'), clamp(.5 - v.y * 1.4)), 1.1);
    G.mote = DIA();
    return G;
  }
  function mkCasket(L, x, y, z, yaw = 0) {
    const g = casketGeo(), o = { L, x, y, z, yaw, open: 0, t: Math.random() * 9, spent: 0, lift: 0 };
    o.group = new T.Group(); o.group.position.set(x, y, z); o.group.rotation.y = yaw;
    const base = new T.Mesh(g.base, MAT.prop); base.castShadow = base.receiveShadow = true; o.group.add(base);
    o.petals = new T.InstancedMesh(g.petal, mat2(), 6); o.petals.castShadow = true; o.petals.frustumCulled = false; o.group.add(o.petals);
    o.heart = new T.Mesh(g.heart, MAT.crystal); o.heart.userData.keep = true; o.group.add(o.heart);
    o.sig = new T.Mesh(sigilGeo(L.sig), MAT.prop); o.sig.userData.keep = true; o.group.add(o.sig);
    o.motes = new T.InstancedMesh(g.mote, matMote(), 14); o.motes.frustumCulled = false; o.group.add(o.motes);
    scene.add(o.group);
    o.col = { x, z, r: .95, y0: y - 1, y1: y + 1.6 }; colliders.push(o.col);
    o.station = { id: 'rw_' + L.id, name: 'A sealed casket', x, z, y, r: 2.7, hidden: () => !o.live, prompt: () => o.locked ? 'Sealed' : 'Open the casket', use: () => { if (o.locked) { toast('It will not open yet. Whatever is inside is waiting for this sky to be finished.', 5000); for (let i = 0; i < 5; i++) note(500 + i * 60, i * .06, .05, .02, 'square', .3); o.rattle = 1; return; } begin(o); } }; stations.push(o.station);
    o.live = true; poseCasket(o, 0); return o;
  }
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = V3(), _p = V3();
  function poseCasket(o, dt) {
    const g = casketGeo(); o.t += dt; const t = o.t, k = o.open, sp = o.spent, foot = g.foot, baseY = .36;
    for (let i = 0; i < 6; i++) { // petals open one after another, each with a little overshoot, then lie flat as the casket is spent
      const ki = back(seg(k, i * .09, i * .09 + .5)), a = i * TAU / 6, breathe = (1 - k) * (Math.sin(t * 1.3 + i * 1.7) * .012 + .012), tilt = lerp(breathe, 1.25, ki) + sp * .42;
      _e.set(tilt, a, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(Math.sin(a) * foot.z, baseY + lerp(0, -.02, sp), Math.cos(a) * foot.z); _s.setScalar(1 - sp * .12); _m.compose(_p, _q, _s); o.petals.setMatrixAt(i, _m);
    }
    o.petals.instanceMatrix.needsUpdate = true;
    const rise = o.lift; o.heart.position.set(0, baseY + .5 + rise * 1.25 + Math.sin(t * 1.6) * .03 * (1 - sp), 0); o.heart.rotation.y = t * (.5 + rise * 3.5); o.heart.scale.setScalar((1 + Math.sin(t * 2.6) * .05) * (1 - sp)); o.heart.visible = sp < .98;
    o.sig.position.set(0, baseY + lerp(1.42 + Math.sin(t * 1.1) * .04, 2.35, ease3(rise)), 0); o.sig.rotation.y = t * .7 + rise * 6; const ss = lerp(1, 1.5, rise) * (1 - sp * .999); o.sig.scale.setScalar(ss);
    if (sp > 0) { o.sig.position.set(0, lerp(o.sig.position.y, .345, ease3(sp)), 0); o.sig.rotation.set(-Math.PI / 2 * ease3(sp), 0, 0); o.sig.scale.setScalar(lerp(ss, 1.7, ease3(sp))); }
    // a slow spiral of small diamonds climbs out of it: a marker that reads from across the island without any glare
    if (o.rattle > 0) { o.rattle = Math.max(0, o.rattle - .03); o.group.rotation.z = Math.sin(t * 45) * .05 * o.rattle; o.group.rotation.x = Math.cos(t * 39) * .04 * o.rattle; }
    const n = o.motes.count, vis = (1 - sp) * (o.far ? 0 : 1) * (o.locked ? .55 : 1);
    for (let i = 0; i < n; i++) { const u = (i / n + t * .045) % 1, h = .5 + u * (5.5 + k * 2), ang = u * TAU * 2.2 + i, rr = (.75 - u * .35) * (1 + k * 1.2), s = .045 * Math.sin(u * Math.PI) * vis * (1 + k);
      _p.set(Math.sin(ang) * rr, h, Math.cos(ang) * rr); _e.set(t + i, t * 1.3 + i * 2, 0); _q.setFromEuler(_e); _s.set(s, s * 1.5, s); _m.compose(_p, _q, _s); o.motes.setMatrixAt(i, _m); }
    o.motes.instanceMatrix.needsUpdate = true;
  }
  function dropCasket(o) { o.live = false; scene.remove(o.group); const i = stations.indexOf(o.station); if (i >= 0) stations.splice(i, 1); const j = colliders.indexOf(o.col); if (j >= 0) colliders.splice(j, 1); o.sig.geometry.dispose(); o.petals.dispose(); o.motes.dispose(); delete R.caskets[o.L.id]; }

  /* ---------- where a casket stands ---------- */
  const flatAt = (x, z, y) => { const h = groundAt(x, z, y + 3); if (h < -1e3 || Math.abs(h - y) > 1.6) return null; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(groundAt(x + u, z + v, h + 2) - h) > .6) return null; return h; };
  /* trunks have small colliders but wide crowns: keep yard pieces and the camera out from under them */
  const treeFree = (x, z, pad = 3) => { if (typeof lists === 'undefined') return true; for (const k of ['t0', 't1', 't2', 'pine']) for (const q of lists[k] || []) if (Math.abs(q.x - x) < 8 && Math.hypot(q.x - x, q.z - z) < pad * (q.s || 1)) return false; return true; };
  const clearAt = (x, z, pad = 1.15) => !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + pad) && !stations.some(s => Math.hypot(s.x - x, s.z - z) < 2.3) && !nodes.some(n => Math.hypot(n.x - x, n.z - z) < 2.4);
  function spotNear(c, r0 = 2.8, r1 = 7) { for (let r = r0; r <= r1; r += .7) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, h = flatAt(x, z, c.y ?? groundAt(c.x, c.z, 999)); if (h !== null && clearAt(x, z, 1.6) && treeFree(x, z, 2.6)) return { x, y: h, z }; } for (let r = r0; r <= r1; r += .7) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, h = flatAt(x, z, c.y ?? groundAt(c.x, c.z, 999)); if (h !== null && clearAt(x, z)) return { x, y: h, z }; } return null; }
  const YARD = [[1.6, 5.2], [8.6, 4.6], [7.2, 8.8], [1.2, 13.6], [7.6, 12.4], [-.8, 7], [8.4, 14], [12, 7], [5, 23]]; // either side of the path south of the workshop
  function homeSpot(used) { for (const [lx, lz] of YARD) { const x = main.x + lx, z = main.z + lz; if (used.some(u => Math.hypot(u.x - x, u.z - z) < 3.4)) continue; const h = flatAt(x, z, groundAt(x, z, 999)); if (h !== null && clearAt(x, z, 1.1) && treeFree(x, z, 2.4)) return { x, y: h, z }; } return spotNear({ x: main.x + 5, z: main.z + 9, y: groundAt(main.x + 5, main.z + 9, 999) }, 2, 12); }

  // Which caskets should be standing right now. A layer finished before this build first saw it waits in the home yard;
  // one finished from now on waits at the end of its own sky.
  function sync(first) {
    if (!S) return; const w = rw(), used = Object.values(R.caskets);
    for (const L of LAYERS) {
      const def = R.defs[L.id], have = R.caskets[L.id];
      const done = isDone(L);
      if (def && !w.got[L.id] && !done) { // not earned yet: it already stands at the end of the sky he is working on, sealed, so he sees it long before it opens
        const prev = LAYERS[L.n - 2], cur = !prev || isDone(prev);
        if (!have && cur && hero.grounded && !R.sites[L.id]) { /* a sky with its own placed site (the frost crown's cradle) foreshadows itself */ let p = null, yaw = 0; { const c = L.near && L.near(); if (c && !(c.hidden && c.hidden())) p = spotNear(c, 5.2, 10); } if (p && Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) > 3) { const o = R.caskets[L.id] = mkCasket(L, p.x, p.y, p.z, yaw); o.locked = true; used.push(o); } }
        else if (have && !have.locked && !(R.cine && R.cine.o === have)) dropCasket(have);
        continue; }
      if (!def || w.got[L.id]) { if (have && !(R.cine && R.cine.o === have)) dropCasket(have); continue; }
      if (have && have.locked) { have.locked = false; w.home[L.id] = 0; Save.dirty = true; setTimeout(() => toast(`${L.sky}: done. The sealed casket has woken. Go and open it.`, 9000), 2600); bell(SCALE[0], 2.6, .08, 2); bell(SCALE[4], 2.8, .07, 2); }
      if (have) continue;
      if (w.home[L.id] === undefined) { w.home[L.id] = first ? 1 : 0; Save.dirty = true; if (!first) setTimeout(() => toast(`${L.sky} ${/s$/.test(L.sky) ? 'are' : 'is'} done, and something has woken ${R.sites[L.id] && R.sites[L.id].where || 'where the next line begins'}. Go and see.`, 9000), 2600); }
      let p = null, yaw = 0;
      if (w.home[L.id]) p = homeSpot(used); else if (R.sites[L.id]) { p = R.sites[L.id]; yaw = p.yaw || 0; } else { const c = L.near && L.near(); p = c && spotNear(c, 5.2, 10); }
      if (!p) continue; // no ground for it yet (the island may not be open): try again on the next pass
      const o = R.caskets[L.id] = mkCasket(L, p.x, p.y, p.z, yaw); used.push(o);
    }
    if (first) { const n = Object.values(R.caskets).filter(o => rw().home[o.L.id]).length; if (n && !w.told) R.tell = n; }
  }

  /* ---------- the moment ---------- */
  let card = null;
  function mkCard() {
    if (card) return card; const css = document.createElement('style');
    css.textContent = `#rwCard{font-size:1.18em;position:fixed;left:50%;bottom:8vh;transform:translate(-50%,2.5em);opacity:0;transition:opacity .7s,transform .9s cubic-bezier(.2,.9,.2,1);text-align:center;pointer-events:none;z-index:6;max-width:min(86vw,34em);padding:.9em 1.8em 1em;border-radius:1.2em;background:#2a1f3dd9;border:.12em solid #e6a94c;box-shadow:0 .4em 2em #1a103080;text-shadow:0 1px 2px #1a1030a0}
#rwCard.on{opacity:1;transform:translate(-50%,0)}#rwCard small{display:block;letter-spacing:.22em;font-size:.72em;color:#ffcf7a;text-transform:uppercase}
#rwCard h3{margin:.12em 0 .1em;font-size:1.9em;line-height:1.1;font-weight:700}#rwCard p{margin:.2em 0 .55em;font-weight:500;font-size:.98em}#rwCard i{font-style:normal;font-size:.8em;opacity:.9}
#rwCard .rule{display:flex;align-items:center;gap:.6em;justify-content:center;color:#e6a94c;font-size:.7em;margin:.1em 0}#rwCard .rule::before,#rwCard .rule::after{content:"";height:.12em;width:4.5em;background:linear-gradient(90deg,transparent,#e6a94c)}#rwCard .rule::after{transform:scaleX(-1)}
#rwDial{position:absolute;right:8vw;top:7vh;width:3.1em;height:3.1em;opacity:0;transition:opacity .6s}.play #rwDial.on{opacity:1}.menu #rwDial{opacity:0!important}`;
    document.head.appendChild(css); card = document.createElement('div'); card.id = 'rwCard'; document.body.appendChild(card); return card;
  }
  const showCard = (L, def) => { const c = mkCard(); c.innerHTML = `<small>${esc(L.sky)} · complete</small><div class="rule">◆</div><h3>${esc(def.name)}</h3><p>${esc(def.line)}</p><i>${key('A', 'Enter')} carry on</i>`; requestAnimationFrame(() => c.classList.add('on')); };

  function begin(o) {
    if (R.cine || state.panel || !hero.grounded || state.zip || state.ride) return; const def = R.defs[o.L.id]; if (!def) return;
    const dx = hero.pos.x - o.x, dz = hero.pos.z - o.z, d = Math.hypot(dx, dz) || 1, cx = camera.position.x - o.x, cz = camera.position.z - o.z;
    const axis = Math.atan2(dx, dz), a0 = Math.atan2(cx, cz), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), blocked = (px, pz) => (colliders.some(q => q !== o.col && Math.hypot(q.x - px, q.z - pz) < q.r + 1.1 && q.y1 > o.y + 1.2) ? 1 : 0) + (nodes.some(q => q.mesh.visible && Math.hypot(q.x - px, q.z - pz) < 1.2 + q.size) ? 1 : 0) + (treeFree(px, pz, 2.3) ? 0 : 1);
    let dA = 0, bestS = 1e9; const mx0 = lerp(o.x, hero.pos.x, .42), mz0 = lerp(o.z, hero.pos.z, .42);
    for (const off of [1.25, -1.25, .8, -.8, 1.7, -1.7, 2.2, -2.2, .35, -.35]) { const d = wrap(axis + off - a0), ang = a0 + d; let sc = Math.abs(d) * .12; for (const [rad, wgt] of [[4.3, 3], [5.2, 2], [3, 2], [1.8, 1.5]]) sc += wgt * blocked(mx0 + Math.sin(ang) * rad, mz0 + Math.cos(ang) * rad); if (sc < bestS) { bestS = sc; dA = d; } }
    R.cine = { o, def, t: 0, k: 0, hx: o.x + dx / d * 2.15, hz: o.z + dz / d * 2.15, a0, a1: a0 + dA, given: false, carded: false, out: 0, notes: 0, burst: 0, emblem: null, dir: Math.sign(dA) || 1 };
    state.panel = 'reward'; UI.rows = []; UI.bump(); hero.vel.set(0, 0, 0); note(196, 0, 2.2, .05, 'triangle', 1.5);
  }
  function finish() {
    const c = R.cine; if (!c || !c.carded || c.out) return; c.out = .001; card && card.classList.remove('on'); state.panel = null; UI.bump(); sfx('ui'); if (c.after) { const f = c.after; setTimeout(f, 900); }
    state.camYaw = Math.atan2(camera.position.x - look.x, camera.position.z - look.z); state.camPitch = clamp(Math.asin(clamp((camera.position.y - look.y - 1.55) / Math.max(1, camera.position.distanceTo(look)), -1, 1)), -.2, .9);
  }
  // confetti of small brass diamonds for the opening: one instanced mesh, made for the moment and thrown away after
  function mkBurst(o) { const n = 46, m = new T.InstancedMesh(casketGeo().mote, matMote(), n); m.frustumCulled = false; m.position.set(o.x, o.y, o.z); scene.add(m); const P = []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 1.2 + Math.random() * 2.6; P.push({ vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, vy: 4.5 + Math.random() * 4, s: .03 + Math.random() * .045, r: Math.random() * 9 }); } return { m, P, t: 0 }; }
  function stepBurst(b, dt) { b.t += dt; const t = b.t; b.P.forEach((p, i) => { const y = Math.max(.05, 1.3 + p.vy * t - 4.2 * t * t), fl = y <= .06 ? clamp(1 - (t - 2.4) * .6) : 1; _p.set(p.vx * t * (1 - Math.exp(-t * 3)) / Math.max(t * .6, .25) * .5, y, p.vz * t * (1 - Math.exp(-t * 3)) / Math.max(t * .6, .25) * .5); _e.set(t * 5 + p.r, t * 3 + p.r * 2, p.r); _q.setFromEuler(_e); const s = p.s * fl * clamp(t * 6); _s.set(s, s * 1.6, s); _m.compose(_p, _q, _s); b.m.setMatrixAt(i, _m); }); b.m.instanceMatrix.needsUpdate = true; return t < 4.2; }

  const T_OPEN = 1.3, T_RISE = 3.0, T_GIVE = 5.1, T_CARD = 6.3;
  function stepCine(dt) {
    const c = R.cine; if (!c) return; const o = c.o; c.t += dt; const t = c.t;
    if (c.out) { c.out += dt; c.k = clamp(1 - c.out / 1.1); o.spent = clamp(o.spent + dt * .9); if (c.emblem) { c.emblem.scale.multiplyScalar(Math.exp(-dt * 6)); } if (c.out > 1.6) { if (c.emblem) { scene.remove(c.emblem); c.emblem.traverse(q => { if (q.geometry && q.userData.own) q.geometry.dispose(); }); } if (c.burstFx) { scene.remove(c.burstFx.m); c.burstFx.m.dispose(); } if (c.burst2) { scene.remove(c.burst2.m); c.burst2.m.dispose(); } spend(o); R.cine = null; } return; }
    c.k = clamp(c.k + dt / 1.1);
    // he steps to his mark and turns to face it
    const hk = 1 - Math.exp(-5 * dt); hero.pos.x = lerp(hero.pos.x, c.hx, hk); hero.pos.z = lerp(hero.pos.z, c.hz, hk); const gy = groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 1.5); if (gy > -1e3) hero.pos.y = gy; hero.vel.set(0, 0, 0); hero.grounded = true;
    { let d = Math.atan2(o.x - hero.pos.x, o.z - hero.pos.z) - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); hero.yaw += d * hk; }
    o.open = clamp((t - T_OPEN) / 1.6); { const a = seg(t, .25, T_OPEN) * (1 - seg(t, T_OPEN, T_OPEN + .25)), j = a * a; o.group.rotation.z = Math.sin(t * 43) * .035 * j; o.group.rotation.x = Math.cos(t * 37) * .03 * j; const sw = 1 + j * .06 + Math.sin(seg(t, T_OPEN, T_OPEN + .5) * Math.PI) * .09; o.group.scale.set(sw, 2 - sw, sw); const rn = Math.floor(seg(t, .3, T_OPEN) * 7); c.rat = c.rat || 0; while (c.rat < rn) { note(520 + c.rat * 70, 0, .05, .018 + c.rat * .003, 'square', .3); c.rat++; } } o.lift = ease3(seg(t, T_RISE - .5, T_RISE + 1.3));
    const nn = Math.floor(seg(t, T_OPEN, T_OPEN + 1.45) * 6); while (c.notes < nn) { bell(SCALE[[0, 2, 4, 5, 7, 9][c.notes] + (o.L.n % 3)], 0, .08, 1.5); c.notes++; }
    if (t > T_RISE && !c.emblem) { c.emblem = c.def.emblem ? c.def.emblem() : new T.Mesh(sigilGeo(o.L.sig), MAT.prop); c.emblem.traverse(q => { q.userData.keep = true; }); scene.add(c.emblem); bell(SCALE[9], 0, .07, 2); bell(SCALE[12], .12, .05, 2); }
    if (c.emblem) { // out of the heart, up, a turn in the air, then across to him
      const up = ease3(seg(t, T_RISE, T_RISE + 1.1)), go = smooth(0, 1, seg(t, T_GIVE - .9, T_GIVE)), ax = o.x, ay = o.y + .9 + up * 1.35 + Math.sin(t * 2.2) * .05, az = o.z, hx = hero.pos.x, hy = hero.pos.y + 1.55, hz = hero.pos.z;
      c.emblem.position.set(lerp(ax, hx, go), lerp(ay, hy, go) + Math.sin(go * Math.PI) * .7, lerp(az, hz, go)); c.emblem.rotation.y = t * 2.2 + up * 5; c.emblem.scale.setScalar(back(seg(t, T_RISE, T_RISE + .7)) * (c.def.emblemScale || 1) * 1.3 * (1 - smooth(.75, 1, go) * .999)); c.emblem.visible = go < .999;
    }
    if (t > T_RISE + .2 && !c.burst) { c.burst = 1; c.burstFx = mkBurst(o); sfx('fanfare', 1, .8); }
    if (c.burstFx && !stepBurst(c.burstFx, dt)) { scene.remove(c.burstFx.m); c.burstFx.m.dispose(); c.burstFx = null; }
    if (c.burst2 && !stepBurst(c.burst2, dt)) { scene.remove(c.burst2.m); c.burst2.m.dispose(); c.burst2 = null; }
    if (t > T_GIVE && !c.given) { c.given = true; rw().got[o.L.id] = Math.round(S.playtime); try { if (c.def.before) c.def.before(c); c.def.grant(c); if (R.extra[o.L.id]) R.extra[o.L.id](c); } catch (e) { console.error('reward grant', e); } computeStats(); Save.tick(true); [0, 4, 7, 12].forEach((s, i) => bell(SCALE[0] * Math.pow(2, s / 12) * 2, i * .09, .07, 1.8)); hero.squashV = 3.2; c.burst2 = mkBurst({ x: hero.pos.x, y: hero.pos.y, z: hero.pos.z }); }
    if (t > T_CARD && !c.carded) { c.carded = true; showCard(o.L, c.def); }
  }
  function spend(o) { // what is left afterwards: the open brass flower lies flat on its stone with the sky's mark set in the middle
    o.live = false; const i = stations.indexOf(o.station); if (i >= 0) stations.splice(i, 1); o.spent = 1; poseCasket(o, 0); scene.remove(o.group); o.petals.dispose(); o.motes.dispose(); o.sig.geometry.dispose(); const j = colliders.indexOf(o.col); if (j >= 0) colliders.splice(j, 1); delete R.caskets[o.L.id];
  }
  // the camera for the moment: a slow quarter orbit that starts from wherever he was looking, so there is never a cut
  const cP = V3(), cA = V3();
  function cineCamera() {
    const c = R.cine; if (!c) return; const o = c.o, k = smooth(0, 1, c.k), t = c.t, mx = lerp(o.x, hero.pos.x, .42), mz = lerp(o.z, hero.pos.z, .42);
    const ang = lerp(c.a0, c.a1, smooth(0, 1, seg(t, 0, 2.6))) + c.dir * .085 * Math.max(0, t - 2), rad = lerp(6.2, 4.3, smooth(0, 1, seg(t, 0, 3))) - .5 * Math.sin(seg(t, T_GIVE - .5, T_GIVE + .9) * Math.PI) + smooth(0, 1, seg(t, T_GIVE + .6, T_CARD + 1)) * .9, h = lerp(2.5, 1.75, smooth(0, 1, seg(t, 0, 3)));
    cP.set(mx + Math.sin(ang) * rad, o.y + h, mz + Math.cos(ang) * rad); const g = groundAt(cP.x, cP.z, cP.y + 6); if (g > -1e3 && cP.y < g + .9) cP.y = g + .9;
    cA.set(mx, o.y + 1.15 + o.lift * .55 * (1 - smooth(0, 1, seg(t, T_GIVE - .6, T_GIVE + .4))) + .1, mz);
    camera.position.lerp(cP, k); _p.copy(aim).lerp(cA, k); camera.lookAt(_p);
  }
  // his part: hands come up as the thing rises, both arms thrown high when it is his
  function cinePose() {
    const c = R.cine; if (!c || c.out > .5) return; const t = c.t, reach = smooth(0, 1, seg(t, T_RISE, T_RISE + .8)) * (1 - smooth(0, 1, seg(t, T_GIVE - .3, T_GIVE))), up = smooth(0, 1, seg(t, T_GIVE - .15, T_GIVE + .35)) * (1 - smooth(0, 1, seg(t, T_GIVE + 1.6, T_GIVE + 2.6))) * (c.out ? 0 : 1), w = Math.max(reach, up);
    if (w < .01) return; const bob = Math.sin(t * 9) * .06 * up;
    for (const [a, s] of [[hero.aL, 1], [hero.aR, -1]]) { a.rotation.x = lerp(a.rotation.x, -1.15 * reach - 2.75 * up + bob, w); a.rotation.z = lerp(a.rotation.z, s * (.18 * reach + .42 * up), w); a.low.rotation.x = lerp(a.low.rotation.x, -.55 * reach - .25 * up, w); }
    hero.head.rotation.x = lerp(hero.head.rotation.x, -.32 * reach - .2 * up, w); if (hero.pickLevels) for (const m of hero.pickLevels) if (m.visible && up + reach > .3) m.visible = false;
  }

  /* ---------- wiring into the game ---------- */
  let hooked = false;
  function hook() {
    if (hooked) return; hooked = true; mkCard();
    const mc = moveCamera; moveCamera = function (dt, t) { if (R.cine) cinePose(); mc(dt, t); if (R.cine) cineCamera(); };
    const ui = UI.input.bind(UI); UI.input = function (i) { if (state.panel === 'reward') { if (i.a || i.b || i.x) finish(); return; } return ui(i); };
    const ur = UI.render.bind(UI); UI.render = function () { if (state.panel === 'reward') return; return ur(); };
    const uc = UI.close.bind(UI); UI.close = function () { if (state.panel === 'reward') return finish(); return uc(); };
    const ub = UI.build.bind(UI); UI.build = function () { const m = R.mods.find(q => q.panel && q.panel.k === state.panel); return m ? m.panel.build(this) : ub(); };
  }
  { const sg = startGame; startGame = function (s) { sg(s); R.ready = false; }; } /* a different save (the account copy arriving) starts everything here afresh */
  { const cs = computeStats; computeStats = function () { cs(); if (S) for (const m of R.mods) if (m.stats && got(m.id)) m.stats(); }; }
  function load() { for (const o of Object.values(R.caskets)) dropCasket(o); R.cine = null; if (state.panel === 'reward') state.panel = null; for (const m of R.mods) if (m.load) m.load(got(m.id)); computeStats(); sync(true); R.ready = true; }
  let poll = 0;
  tick.push((t, dt) => {
    if (!S || typeof state === 'undefined') return; hook(); if (!R.ready) load();
    if ((poll -= dt) < 0) { poll = 1.1; sync(false); if (R.tell && state.play && !state.panel && state.blend >= 1) { const n = R.tell; R.tell = 0; rw().told = 1; Save.dirty = true; toast(n > 1 ? `${n} sealed caskets are standing in the yard: one for every sky you have finished.` : 'A sealed casket is standing in the yard, for the sky you have finished.', 9000); } }
    const p = hero.pos; for (const o of Object.values(R.caskets)) { const d = Math.hypot(o.x - p.x, o.z - p.z); o.far = d > 140; o.group.visible = d < 260; if (o.group.visible) poseCasket(o, dt); }
    stepCine(dt);
    for (const m of R.mods) if (m.tick && got(m.id)) m.tick(t, dt);
  });

  R.extra = {};
  Object.assign(R, {
    def(id, d) { R.defs[id] = Object.assign(R.defs[id] || {}, d); return R; },
    place(id, x, y, z, yaw = 0, where) { R.sites[id] = { x, y, z, yaw, where }; return R; },
    when(id, fn) { R.conds[id] = fn; return R; },
    mod(m) { R.mods.push(m); R.defs[m.id] = m; return m; },
    got, layer, LAYERS, treeFree, sparkGeo, dotGeo, sliverGeo, note, bell, SCALE, brass, matMote, mat2, sigilGeo, begin, finish, sync, seg, ease3, back, TAU,
    save: () => rw(),
  });
  return R;
})();

/* ================= Layer 1, the home isles: Maren's firefly jar =================
   A brass cage of sky-motes at his hip. From dusk to dawn they come out, light a wide circle round him and
   settle on the ore rocks close by, so rock is easy to find in the dark. The lantern gadget is no longer needed. */
rewards.mod((() => {
  const N = 28, TAU = Math.PI * 2, M = { id: 'l1', name: "Maren's firefly jar", line: 'They wake at dusk, light your way, and settle on any ore close by.', emblemScale: 1.5 };
  let jar = null, motes = null, P = [], out = 0, show = 0, marks = [], scan = 0, lit = 0; const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = V3(), _t = V3(), cen = V3();
  function jarGeo(glow = 1) {
    const b = rewards.brass(-.2, .32), parts = [paint(move(CYL(.15, .17, .045, 12), 0, -.2, 0), b), paint(move(CYL(.17, .13, .05, 12), 0, .2, 0), b), paint(move(new T.ConeGeometry(.13, .09, 12), 0, .27, 0), b), paint(move(TOR(.06, .014, 5, 14), 0, .36, 0), b)];
    for (let i = 0; i < 6; i++) parts.push(paint(move(CYL(.012, .012, .38, 5), Math.sin(i * TAU / 6) * .145, 0, Math.cos(i * TAU / 6) * .145), b));
    for (const y of [-.07, .07]) parts.push(paint(move(TOR(.145, .01, 4, 18), 0, y, 0, Math.PI / 2), b));
    [[0, -.05, 0, .05], [.05, .06, .03, .036], [-.05, .02, -.04, .04], [.02, -.11, -.05, .03], [-.03, .1, .05, .032]].forEach(([x, y, z, r]) => parts.push(paint(move(ICO(r, 1), x, y, z), C('#f4e79a'), glow)));
    return merge(parts);
  }
  M.emblem = () => { const m = new T.Mesh(jarGeo(1.2), MAT.prop); m.userData.own = 1; return m; };
  function build() {
    if (jar) return; jar = new T.Mesh(jarGeo(1), MAT.prop); jar.scale.setScalar(.62); jar.position.set(.31, -.08, .1); jar.castShadow = true; jar.userData.keep = true; hero.hips.add(jar);
    motes = new T.InstancedMesh(rewards.dotGeo(), rewards.matMote(), N); motes.frustumCulled = false; motes.userData.keep = true; motes.visible = false; scene.add(motes);
    P = Array.from({ length: N }, (_, i) => ({ p: hero.pos.clone(), a: Math.random() * TAU, w: (.35 + Math.random() * .5) * (i % 2 ? 1 : -1), r: 1.3 + Math.random() * 2.6, h: .7 + Math.random() * 1.9, k: 2.2 + Math.random() * 3.2, ph: Math.random() * 9, s: .05 + Math.random() * .035, node: null, sx: Math.random() * 6, sy: Math.random() * 6 }));
  }
  M.load = on => { if (jar) jar.visible = on; if (motes) motes.visible = false; if (on) build(); out = 0; marks = []; };
  M.stats = () => { ST.lantern = Math.max(ST.lantern, 2.6); hero.lantern = ST.lantern; };
  M.grant = c => { build(); jar.visible = true; show = 14; for (const q of P) q.p.set(hero.pos.x, hero.pos.y + 1.4, hero.pos.z); if (S.equip.includes('p_lantern')) { S.equip = S.equip.filter(id => id !== 'p_lantern'); c.after = () => toast('The skyglass lantern came off your pack: the fireflies do its work now, and its slot is free for another gadget.', 9000); } };
  M.tick = (t, dt) => {
    if (!jar) build(); show = Math.max(0, show - dt);
    const night = U.uNight.value, want = (night > .3 || show > 0) && state.play ? 1 : 0; if (want && !lit && out < .02) [0, 3, 7, 10].forEach((q, i) => rewards.bell(660 * Math.pow(2, q / 12), i * .14, .035, 1.6)); lit = want; out = clamp(out + (want ? dt * .6 : -dt * .45)); motes.visible = out > .004; jar.rotation.z = Math.sin(t * 2.1) * .06 * (hero.w || 0);
    if (!motes.visible) return;
    const p = hero.pos; cen.lerp(_t.set(p.x, p.y, p.z), 1 - Math.exp(-3.5 * dt)); if (cen.distanceTo(p) > 30) { cen.copy(p); for (const q of P) q.p.copy(p); }
    if ((scan -= dt) < 0) { // a few of them leave the swarm for each rock nearby, three to a rock
      scan = 1.2; marks = []; if (hero.grounded && !R_busy()) for (const n of nodes) { if (!n.alive || !n.mesh.visible || n.d.dig) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < 17 && Math.abs(n.y - p.y) < 6) marks.push([d, n]); }
      marks.sort((a, b) => a[0] - b[0]); marks.length = Math.min(marks.length, 5); P.forEach((q, i) => { const mk = marks[Math.floor(i / 3)]; q.node = i < marks.length * 3 && mk ? mk[1] : null; });
    }
    const fast = Math.hypot(hero.vel.x, hero.vel.z) > 9 || !hero.grounded;
    if (typeof griffin !== 'undefined' && griffin.flies) griffin.flies(P, t, dt, out, want); /* HELD.skyeflies: the griffin may borrow lights 15 to 27 (q.to, q.tk, q.sk, q.gone); without the switch this is null and nothing below changes */
    P.forEach((q, i) => {
      q.a += q.w * dt * (q.node ? 2.2 : 1); let tx, ty, tz;
      if (out < .999 && !want) { hero.hips.getWorldPosition(_t); tx = _t.x; ty = _t.y; tz = _t.z; } // home to the jar at dawn
      else if (q.node && !fast) { const n = q.node, rr = .55 * n.size + .25; tx = n.x + Math.sin(q.a) * rr; tz = n.z + Math.cos(q.a) * rr; ty = n.y + n.size * 1.25 + .25 + Math.sin(t * 2 + q.ph) * .12; }
      else { const rr = q.r * (fast ? .55 : 1); tx = cen.x + Math.sin(q.a) * rr; tz = cen.z + Math.cos(q.a) * rr; ty = cen.y + q.h + Math.sin(t * 1.3 + q.ph) * .35; const g = groundAt(tx, tz, ty + 2); if (g > -1e3 && ty < g + .35) ty = g + .35; }
      if (q.to) { tx = q.to.x; ty = q.to.y; tz = q.to.z; }
      const k = 1 - Math.exp(-(q.to ? q.tk : q.k * (want ? 1 : 2.2)) * dt); q.p.x += (tx - q.p.x) * k; q.p.y += (ty - q.p.y) * k; q.p.z += (tz - q.p.z) * k;
      const blink = .55 + .45 * Math.sin(t * (2.2 + (i % 5) * .35) + q.ph), s = q.s * (.6 + .9 * blink) * smooth(0, 1, clamp(out * 1.6 - (i / N) * .6)) * (q.gone > 0 ? 0 : q.sk || 1) * near(q.p);
      _e.set(q.sx + t * .9, q.sy + t * 1.3, 0); _q.setFromEuler(_e); _s.set(s, s, s); _m.compose(q.p, _q, _s); motes.setMatrixAt(i, _m);
    });
    motes.instanceMatrix.needsUpdate = true;
  };
  /* starmark: one that drifts close to the camera shrinks with the distance and is gone at arm's length, so on screen it is never more than a small dot */
  const near = p => { if (!(window.HELD && window.HELD.starmark)) return 1; const d = p.distanceTo(camera.position); return clamp(d / 7) * smooth(.8, 1.8, d); };
  const R_busy = () => state.zip || state.ride || state.skiff;
  return M;
})());

/* ================= Layer 2, the canyon reefs: the sun clock =================
   Brass rings round a skyglass globe, set up in the yard at home. It always shows the hour, on itself and on a small
   dial in the corner of the screen. Turn it and the whole sky turns with it, to morning or to nightfall; then it
   needs eight minutes to wind itself again. */
rewards.mod((() => {
  const TAU = Math.PI * 2, REST = 480, MORNING = .075, NIGHT = .845, M = { id: 'l2', name: 'The sun clock', line: 'It stands in your yard at home. Turn it, and the sky turns with it.', emblemScale: 1.25 };
  let g = null, rings = [], col = null, station = null, turn = null, dial = null, dialT = 0, tickN = 0, spin = 0;
  // where the brass sun sits on its ring for a given time of day: up at noon, under the globe at midnight
  const KEYS = [[0, 0], [.39, .25], [.8, .5], [.9, .75], [1, 1]];
  const sunTurn = c => { for (let i = 0; i < KEYS.length - 1; i++) if (c <= KEYS[i + 1][0]) return lerp(KEYS[i][1], KEYS[i + 1][1], (c - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0])); return 1; };
  const b = () => rewards.brass(-.7, .7);
  const sunGeo = r => { const P = [paint(move(ICO(r, 1), 0, 0, 0), C('#ffb52e'), .9)]; for (let i = 0; i < 8; i++) P.push(paint(move(new T.ConeGeometry(r * .32, r * .8, 4), Math.sin(i * TAU / 8) * r * 1.45, Math.cos(i * TAU / 8) * r * 1.45, 0, 0, 0, -i * TAU / 8), C('#ffd27a'), .6)); return P; };
  const moonGeo = r => [paint(move(TOR(r, r * .42, 6, 14, Math.PI * 1.15), 0, 0, 0, 0, 0, Math.PI * .42), C('#d6e8ff'), .55)];
  function parts(R0 = .62) {
    const ringA = [paint(move(TOR(R0, .03, 6, 40), 0, 0, 0), b()), ...sunGeo(.085).map(q => move(q, 0, R0, 0)), ...moonGeo(.075).map(q => move(q, 0, -R0, 0))];
    for (let i = 0; i < 24; i++) if (i % 6) ringA.push(paint(move(new T.BoxGeometry(.012, .05, .05), Math.sin(i * TAU / 24) * (R0 - .04), Math.cos(i * TAU / 24) * (R0 - .04), 0, 0, 0, -i * TAU / 24), C('#ffe2a0')));
    const ringB = [paint(move(TOR(R0 * .8, .022, 6, 36), 0, 0, 0, Math.PI / 2), b())]; for (let i = 0; i < 4; i++) ringB.push(paint(move(new T.OctahedronGeometry(.045, 0), Math.sin(i * TAU / 4) * R0 * .8, 0, Math.cos(i * TAU / 4) * R0 * .8, 0, 0, 0, 1, 1.5, 1), C('#bfeaff'), .7));
    const ringC = [paint(move(TOR(R0 * .6, .018, 6, 30), 0, 0, 0, 0, Math.PI / 2), b()), paint(move(ICO(.04, 1), 0, R0 * .6, 0), C('#fff3c4'), .8), paint(move(ICO(.03, 1), 0, -R0 * .6, 0), C('#fff3c4'), .8)];
    const globe = [paint(move(ICO(R0 * .34, 2), 0, 0, 0), (v, c) => c.set('#2f8f9a').lerp(C('#7fe6f0'), clamp(.5 + v.y * 2.2)), .5), paint(move(CYL(.012, .012, R0 * 2.1, 5), 0, 0, 0), C('#8a5524'))];
    return { ringA, ringB, ringC, globe };
  }
  M.emblem = () => { const p = parts(.3), m = new T.Mesh(merge([...p.ringA, ...p.ringB.map(q => move(q, 0, 0, 0, .5, 0, .3)), ...p.ringC.map(q => move(q, 0, 0, 0, 0, .6, -.4)), ...p.globe]), MAT.prop); m.userData.own = 1; return m; };
  function spot() {
    const w = rewards.save(); if (w.clock) return w.clock;
    const flat = (x, z) => { const h = groundAt(x, z, 99); if (h < -1e3) return false; return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => Math.abs(groundAt(x + u, z + v, h + 2) - h) < .6); };
    const free = (x, z) => !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.2) && !stations.some(s => Math.hypot(s.x - x, s.z - z) < 2.8) && !nodes.some(n => Math.hypot(n.x - x, n.z - z) < 2.6) && !Object.values(rewards.caskets).some(o => Math.hypot(o.x - x, o.z - z) < 3.2) && rewards.treeFree(x, z, 2.6);
    for (const [lx, lz] of [[.4, 10.4], [.2, 12], [8.4, 11], [-.6, 8.6], [8.6, 7.4], [10.8, 3.4], [-3.4, 4.6], [9, 13], [-6, 5], [13, 11]]) if (flat(main.x + lx, main.z + lz) && free(main.x + lx, main.z + lz)) { w.clock = [lx, lz]; Save.dirty = true; return w.clock; }
    for (let r = 4; r < 16; r += 1.1) for (let i = 0; i < 16; i++) { const lx = 4 + Math.sin(i * TAU / 16 + r) * r, lz = 6 + Math.cos(i * TAU / 16 + r) * r; if (flat(main.x + lx, main.z + lz) && free(main.x + lx, main.z + lz)) { w.clock = [+lx.toFixed(1), +lz.toFixed(1)]; Save.dirty = true; return w.clock; } }
    w.clock = [-1.6, 2.4]; return w.clock;
  }
  function build() {
    if (g) return; const [lx, lz] = spot(), x = main.x + lx, z = main.z + lz, y = groundAt(x, z, 99), stone = grad('#6f6480', '#b9adbd', 0, .8), P = [];
    P.push(paint(move(CYL(.74, .7, .6, 8), 0, -.3, 0), C('#6f6480')), paint(move(CYL(.62, .72, .16, 8), 0, .08, 0), stone), paint(move(CYL(.4, .5, .5, 8), 0, .41, 0), stone), paint(move(CYL(.52, .44, .12, 8), 0, .7, 0), stone), paint(move(TOR(.47, .03, 6, 24), 0, .64, 0, Math.PI / 2), C('#d99a3e')), paint(move(TOR(.56, .025, 6, 24), 0, .17, 0, Math.PI / 2), C('#b9772e')));
    // the four hours on the four faces of the plinth, each its own shape: rising half sun, full sun, setting half sun, crescent
    const face = (i, geos) => geos.forEach(q => P.push(move(q, 0, 0, 0, 0, i * TAU / 4, 0))), disc = (r, y, cut) => paint(move(CYL(r, r, .03, 14, 1, false, cut ? -Math.PI / 2 : 0, cut ? Math.PI : TAU), 0, y, .47, Math.PI / 2, 0, cut === 2 ? Math.PI : 0), C('#ffcf6a'), .35);
    face(0, [disc(.1, .38, 1), paint(move(new T.BoxGeometry(.28, .02, .03), 0, .37, .47), C('#d99a3e'))]); face(1, [disc(.1, .4, 0), ...[0, 1, 2, 3, 4, 5].map(i => paint(move(new T.BoxGeometry(.02, .06, .03), Math.sin(i * TAU / 6) * .15, .4 + Math.cos(i * TAU / 6) * .15, .47, 0, 0, -i * TAU / 6), C('#ffcf6a'), .35))]);
    face(2, [disc(.1, .42, 2), paint(move(new T.BoxGeometry(.28, .02, .03), 0, .43, .47), C('#d99a3e'))]); face(3, [paint(move(TOR(.085, .03, 6, 14, Math.PI * 1.15), 0, .4, .47, 0, 0, Math.PI * .42), C('#d6e8ff'), .4)]);
    // a brass fork that carries the rings
    for (const s of [-1, 1]) P.push(paint(move(CYL(.03, .04, .85, 6), s * .68, 1.18, 0, 0, 0, s * .1), rewards.brass(.7, 1.7)), paint(move(ICO(.06, 1), s * .72, 1.62, 0), C('#ffe2a0'), .2)); P.push(paint(move(TOR(.66, .035, 6, 20, Math.PI), 0, .86, 0, 0, 0, Math.PI), rewards.brass(.1, .9)));
    g = new T.Group(); g.position.set(x, y, z); g.rotation.y = .5; const base = new T.Mesh(merge(P), MAT.prop); base.castShadow = base.receiveShadow = true; g.add(base);
    const p = parts(.62), mk = (geos, mat = MAT.prop) => { const m = new T.Mesh(merge(geos), mat); m.castShadow = true; m.position.y = 1.62; m.userData.keep = true; g.add(m); return m; };
    rings = [mk(p.ringA), mk(p.ringB), mk(p.ringC), mk(p.globe)]; scene.add(g);
    col = { x, z, r: .75, y0: y - 1, y1: y + 2.3 }; colliders.push(col);
    station = { id: 'sunclock', name: 'The sun clock', x, z, y, r: 2.9, hidden: () => !g || !g.visible, prompt: () => turn ? 'The sky is turning' : resting() > 0 ? `The sun clock is winding itself: ${fmt(resting())}` : 'Turn the sun clock', use: () => { if (turn) return; if (resting() > 0) { toast(`The spring is still winding. It will be ready in ${fmt(resting())}.`, 4000); sfx('clink', .7); return; } UI.open('sunclock'); } }; stations.push(station);
  }
  const resting = () => Math.max(0, (rewards.save().clockAt || 0) - S.playtime), fmt = s => s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.ceil(s)} s`;
  function mkDial() {
    if (dial) return; dial = document.createElement('div'); dial.id = 'rwDial';
    dial.innerHTML = `<svg viewBox="-50 -50 100 100" width="100%" height="100%"><circle r="46" fill="#2a1f3d99"/><path d="M-46 0A46 46 0 0 0 46 0Z" fill="#1a103066"/><circle r="45" fill="none" stroke="#e6a94c" stroke-width="3"/><line x1="-45" x2="45" stroke="#e6a94c" stroke-width="2"/><g id="rwDialT"><g transform="translate(0 -30)"><g id="rwSun"><circle r="9" fill="#ffcf6a"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="-1.6" y="-16" width="3.2" height="5" fill="#ffcf6a" transform="rotate(${i * 45})"/>`).join('')}</g></g><g transform="translate(0 30)"><g id="rwMoon"><path d="M3 -9A9 9 0 1 0 3 9A7 7 0 1 1 3 -9Z" fill="#d6e8ff"/></g></g></g></svg>`;
    document.getElementById('ui').appendChild(dial);
  }
  M.load = on => { if (g) g.visible = on; if (dial) dial.classList.toggle('on', on); turn = null; if (on) { build(); mkDial(); dial.classList.add('on'); } };
  M.grant = () => { build(); g.visible = true; mkDial(); dial.classList.add('on'); spin = 3; };
  M.panel = { k: 'sunclock', build(ui) {
    const go = (to, say) => () => { ui.close(); const from = S.clock, span = ((to - from) % 1 + 1) % 1 || 1; turn = { from, span, t: 0, say }; tickN = 0; rewards.save().clockAt = S.playtime + REST; Save.dirty = true; rewards.note(180, 0, .9, .06, 'triangle', 2.4); };
    const night = U.uNight.value > .5, day = S.clock > .05 && S.clock < .6;
    return { title: 'The sun clock', head: 'Maren\'s old clock. Give the outer ring a push and the sky turns with it. Afterwards the spring needs eight minutes to wind itself again.', tabs: null, cols: 0,
      rows: [{ html: 'Turn the sky to morning', sub: day ? 'It is morning or midday already: this runs the whole day and night through to the next sunrise.' : 'A full day of light ahead.', act: go(MORNING, 'Morning. The spring will wind itself again in eight minutes.') }, { html: 'Turn the sky to nightfall', sub: night ? 'It is night already: this runs through a whole day to the next nightfall.' : 'Stars out, lamps lit, and whatever only shows after dark.', act: go(NIGHT, 'Nightfall. The spring will wind itself again in eight minutes.') }, { html: 'Leave it as it is', act: () => ui.close() }],
      foot: `${key('A', 'Enter')} choose · ${key('B', 'Esc')} close` }; } };
  M.tick = (t, dt) => {
    if (!g) build(); const near = Math.hypot(g.position.x - hero.pos.x, g.position.z - hero.pos.z) < 120 && Math.abs(g.position.y - hero.pos.y) < 60; g.visible = near;
    let fast = 0;
    if (turn) { // the sky runs forward to the hour he chose: a slow start, a rush, a slow finish
      turn.t += dt; const k = clamp(turn.t / 5.2), e = k * k * (3 - 2 * k); S.clock = (turn.from + turn.span * e) % 1; fast = Math.sin(k * Math.PI);
      const n = Math.floor(e * turn.span * 48); if (n !== tickN) { tickN = n; rewards.note(1500 + (n % 4) * 180, 0, .05, .035 + fast * .03, 'square'); }
      if (k >= 1) { const say = turn.say; turn = null; rewards.bell(rewards.SCALE[5], 0, .08, 2.2); rewards.bell(rewards.SCALE[7], .14, .07, 2.2); rewards.bell(rewards.SCALE[10], .28, .06, 2.4); toast(say, 5000); UI.bump(); }
    }
    spin = Math.max(0, spin - dt); const whirl = fast + spin / 3;
    if (near) { const a = sunTurn(S.clock) * TAU; rings[0].rotation.z = -(a - Math.PI / 2); rings[1].rotation.x += dt * (.22 + whirl * 9); rings[1].rotation.z = .35; rings[2].rotation.y += dt * (-.35 - whirl * 13); rings[2].rotation.x = .5; rings[3].rotation.y += dt * (.15 + whirl * 4); }
    if (dial && (dialT -= dt) < 0) { dialT = turn ? 0 : .5; const deg = (sunTurn(S.clock) - .25) * 360; dial.querySelector('#rwDialT').setAttribute('transform', `rotate(${deg.toFixed(1)})`); dial.querySelector('#rwSun').setAttribute('transform', `rotate(${(-deg).toFixed(1)})`); dial.querySelector('#rwMoon').setAttribute('transform', `rotate(${(-deg).toFixed(1)})`); }
  };
  return M;
})());


/* ================= Layer 3, the storm belt: the stormglass =================
   A brass hoop at his other hip with a small storm cloud caught in it and three raindrops hanging under it.
   When he breaks a rock the cloud slips out, finds the place where that rock will grow back, and rains on it:
   the rock is back in about ten seconds instead of twenty minutes. Each rain costs a drop; a drop returns
   about every three minutes, and a sun shower fills all three. */
rewards.mod((() => {
  const TAU = Math.PI * 2, MAX = 3, REFILL = 170, RAIN = 9, FLY = 1.3, N = 30, M = { id: 'l3', name: 'The stormglass', line: 'A small cloud lives in it. Break a rock, and watch what the rain does.', emblemScale: 1.5 };
  let glass = null, drops = [], pet = null, cloud = null, rain = null, sprout = null, bow = null, bowT = 9, job = null, next = null, seen = null, scan = 0, was = 0; const _m = new T.Matrix4(), _q = new T.Quaternion(), _s = V3(), _p = V3(), from = V3(), _w = V3();
  const sg = () => { const w = rewards.save(); return w.sg || (w.sg = { n: MAX, at: S.playtime }); };
  const puffs = (k, glow = 0) => merge([[0, 0, 0, 1], [.82, -.08, .1, .72], [-.8, -.1, -.05, .76], [.36, .4, -.12, .7], [-.34, .34, .16, .62], [.1, -.1, .5, .6], [-.1, -.06, -.5, .58]].map(([x, y, z, r]) => paint(move(ICO(r * k, 2), x * k, y * k, z * k, 0, 0, 0, 1, .82, 1), (v, c) => c.set('#4a5682').lerp(C('#f2f6ff'), smooth(0, 1, clamp((v.y / k + .6) / .9))), glow)));
  const dropGeo = r => merge([paint(move(ICO(r, 1), 0, 0, 0), C('#9fd8ff'), .55), paint(move(new T.ConeGeometry(r * .82, r * 1.9, 8), 0, r * 1.2, 0), C('#d9f1ff'), .45)]);
  const hoopGeo = () => { const b = rewards.brass(-.25, .3); return merge([paint(move(TOR(.19, .022, 6, 26), 0, 0, 0), b), paint(move(TOR(.19, .014, 5, 26), 0, 0, 0, 0, Math.PI / 2), b), paint(move(CYL(.03, .05, .06, 8), 0, .23, 0), b), paint(move(TOR(.045, .012, 5, 12), 0, .29, 0), b), paint(move(CYL(.006, .006, .12, 4), -.1, -.22, 0), b), paint(move(CYL(.006, .006, .16, 4), 0, -.26, 0), b), paint(move(CYL(.006, .006, .12, 4), .1, -.22, 0), b)]); };
  M.emblem = () => { const g = new T.Group(), a = new T.Mesh(hoopGeo(), MAT.prop), c = new T.Mesh(puffs(.11, .25), MAT.prop); a.userData.own = c.userData.own = 1; g.add(a, c); return g; };
  function build() {
    if (glass) return; glass = new T.Group(); glass.scale.setScalar(.5); glass.position.set(-.3, -.06, .1); glass.userData.keep = true;
    const hoop = new T.Mesh(hoopGeo(), MAT.prop); hoop.castShadow = true; hoop.userData.keep = true; pet = new T.Mesh(puffs(.11, .25), MAT.prop); pet.userData.keep = true; glass.add(hoop, pet);
    const dg = dropGeo(.034); [[-.1, -.31], [0, -.37], [.1, -.31]].forEach(([x, y]) => { const d = new T.Mesh(dg, MAT.prop); d.position.set(x, y, 0); d.userData.keep = true; glass.add(d); drops.push(d); }); hero.hips.add(glass);
    cloud = new T.Mesh(puffs(.5, .1), MAT.prop); cloud.castShadow = true; cloud.userData.keep = true; cloud.visible = false; scene.add(cloud);
    rain = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: new T.Color(.62, .8, .9), fog: false }), N); rain.frustumCulled = false; rain.userData.keep = true; rain.visible = false; scene.add(rain);
    sprout = new T.Mesh(ICO(.1, 0), MAT.prop); sprout.visible = false; sprout.userData.keep = true; scene.add(sprout);
    bow = new T.Mesh(merge(['#d9482b', '#ffb52e', '#ffe98a', '#58b86a', '#4aa6d9', '#6a3fb5'].map((h, i) => paint(new T.TorusGeometry(1.05 - i * .055, .03, 4, 28, Math.PI), C(h), .3))), MAT.prop); bow.visible = false; bow.userData.keep = true; scene.add(bow);
  }
  M.load = on => { if (on) build(); if (glass) glass.visible = on; if (cloud) { cloud.visible = rain.visible = sprout.visible = bow.visible = false; } job = next = null; seen = null; bowT = 9; };
  M.grant = () => { build(); glass.visible = true; const w = sg(); w.n = MAX; w.at = S.playtime; };
  const shower = () => (S.playtime % 780) > 690;
  function start(n) { const w = sg(); if (w.n >= MAX) w.at = S.playtime; w.n--; Save.dirty = true; glass.getWorldPosition(from); job = { n, t: 0, done: false, pat: 0 }; sprout.geometry = n.mesh.geometry; sprout.material = n.mesh.material; sprout.rotation.copy(n.mesh.rotation); sprout.scale.setScalar(.001); cloud.visible = true; rewards.note(392, 0, .5, .04, 'sine', 1.5); rewards.note(523, .12, .6, .035, 'sine', 1.2); }
  M.tick = (t, dt) => {
    if (!glass) build(); const w = sg();
    if (w.n < MAX && (S.playtime - w.at > REFILL || shower())) { w.n = shower() ? MAX : w.n + 1; w.at = S.playtime; Save.dirty = true; rewards.bell(784, 0, .05, 1.2); }
    drops.forEach((d, i) => { const on = i < w.n ? 1 : 0; d.userData.k = clamp((d.userData.k ?? on) + (on ? dt * 2.5 : -dt * 4)); d.visible = d.userData.k > .02; d.scale.setScalar(rewards.back(d.userData.k)); d.rotation.z = Math.sin(t * 2.3 + i * 2) * .18 * (.3 + (hero.w || 0)); });
    if (bowT < 5) { bowT += dt; const bk = rewards.back(clamp(bowT / .7)) * (1 - smooth(0, 1, clamp((bowT - 3.6) / 1.4))); bow.visible = bk > .01; bow.scale.setScalar(Math.max(.001, bk) * 1.5); } else if (bow) bow.visible = false;
    pet.visible = !job; pet.position.y = Math.sin(t * 1.7) * .02; pet.rotation.y = t * .5; glass.rotation.z = Math.sin(t * 2.1 + 1) * .06 * (hero.w || 0);
    if ((scan -= dt) < 0) { // which rocks broke since the last look
      scan = .25; const now = new Set(); let fresh = null; for (const n of nodes) if (!n.alive) { now.add(n.id); if (seen && !seen.has(n.id) && !n.d.dig && S.nodes[n.id] - S.playtime > 40 && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) < 24) fresh = n; } seen = now;
      if (fresh && w.n <= 0 && !job && S.playtime - (M.dryAt || -999) > 240) { M.dryAt = S.playtime; const left = Math.max(1, Math.ceil((REFILL - (S.playtime - w.at)) / 60)); toast(`The stormglass is dry. Its next drop gathers in about ${left} min.`, 4500); rewards.note(330, 0, .25, .03, 'sine', .6); rewards.note(262, .16, .35, .03, 'sine', .8); }
      if (fresh) next = fresh; if (next && !job && w.n <= 0) next = null; if (next && !job && w.n > 0) { const n = next; next = null; if (!n.alive && S.nodes[n.id] !== undefined) start(n); }
    }
    if (!job) { if (cloud.visible) { cloud.visible = rain.visible = sprout.visible = false; } return; }
    const n = job.n; job.t += dt; const jt = job.t, tx = n.x, ty = n.y + 1.75 + n.size * .9, tz = n.z;
    if (!job.done && (n.alive || S.nodes[n.id] === undefined)) { job.done = true; job.t = Math.max(jt, FLY + RAIN); sprout.visible = false; } /* it came back some other way */
    if (jt < FLY) { const k = rewards.ease3(jt / FLY); cloud.position.set(lerp(from.x, tx, k), lerp(from.y, ty, k) + Math.sin(k * Math.PI) * 1.6, lerp(from.z, tz, k)); cloud.scale.setScalar(lerp(.12, 1, k)); rain.visible = false; }
    else if (jt < FLY + RAIN) {
      const r = (jt - FLY) / RAIN, heavy = smooth(0, 1, seg3(r, 0, .12)) * (1 - smooth(0, 1, seg3(r, .9, 1)));
      cloud.position.set(tx + Math.sin(t * .9) * .12, ty + Math.sin(t * 1.4) * .08, tz + Math.cos(t * .7) * .12); cloud.scale.set(1 + Math.sin(t * 3.1) * .04, 1 - Math.sin(t * 3.1) * .05, 1 + Math.cos(t * 2.7) * .04); cloud.rotation.y += dt * .25;
      rain.visible = true; for (let i = 0; i < N; i++) { const u = (i * .618 + t * (1.5 + (i % 5) * .12)) % 1, a = i * 2.399, rr = .12 + ((i * 7) % 10) / 10 * .62, y = lerp(ty - .25, n.y + .05, u), sc = i / N < heavy ? 1 : 0; _p.set(tx + Math.sin(a) * rr, y, tz + Math.cos(a) * rr); _s.set(.022 * sc, .15 * sc, .022 * sc); _m.compose(_p, _q.identity(), _s); if (i < 7) { const su = (t * 1.6 + i * .37) % 1, sr = (.1 + su * .32) * (heavy > .5 ? 1 : 0); _p.set(tx + Math.sin(i * 2.4) * (.2 + (i % 3) * .22), n.y + .06, tz + Math.cos(i * 2.4) * (.2 + (i % 3) * .22)); _s.set(sr, .012 * (1 - su), sr); _m.compose(_p, _q.identity(), _s); } rain.setMatrixAt(i, _m); } rain.instanceMatrix.needsUpdate = true;
      const gk = smooth(0, 1, seg3(r, .1, 1)), wob = 1 + Math.sin(t * 9) * .04 * (1 - gk); sprout.visible = true; sprout.position.set(n.x, n.y, n.z); const k = n.size * .62 * gk * wob; sprout.scale.set(k, k * (1 + Math.sin(t * 7) * .05), k);
      if ((job.pat -= dt) < 0) { job.pat = .16 + Math.random() * .2; rewards.note(1400 + Math.random() * 900, 0, .06, .012, 'sine', .4); }
    } else {
      if (!job.done) { job.done = true; sprout.visible = false; if (!n.alive && S.nodes[n.id] !== undefined) { delete S.nodes[n.id]; setNodeAlive(n, true); n.grow = .27; Save.dirty = true; [0, 4, 7].forEach((st, i) => rewards.bell(523 * Math.pow(2, st / 12), i * .08, .05, 1.3)); sfx('ding', 1.2, .5); bowT = 0; bow.position.set(n.x, n.y, n.z); bow.rotation.y = Math.atan2(camera.position.x - n.x, camera.position.z - n.z); } }
      const k = clamp((jt - FLY - RAIN) / 1.1); rain.visible = false; glass.getWorldPosition(_w); cloud.position.set(lerp(tx, _w.x, k * k), lerp(ty, _w.y, k * k) + Math.sin(k * Math.PI) * .8, lerp(tz, _w.z, k * k)); cloud.scale.setScalar(lerp(1, .1, k)); if (k >= 1) { job = null; cloud.visible = false; }
    }
  };
  const seg3 = (v, a, b) => clamp((v - a) / (b - a)); M.peek = () => ({ job: job && +job.t.toFixed(2), vis: cloud.visible, p: cloud.position.toArray().map(v => +v.toFixed(1)), s: +cloud.scale.x.toFixed(2), rain: rain.visible, sprout: sprout.visible && +sprout.scale.x.toFixed(2), layers: cloud.layers.mask });
  return M;
})());

/* ================= Layer 4, the crystal heights: Starfall =================
   Once a night a star falls out of the sky and lands near wherever he is standing. He sees it come down, walks over
   and cracks it open: star iron, a few pieces of the best rock he can mine, and some coin. A spiral of small
   lights stands over it so it can be found from across an island. It waits for him, through reloads too. */
rewards.mod((() => {
  const TAU = Math.PI * 2, GAP = 540, FALL = 3.4, N = 22, M = { id: 'l4', name: 'Starfall', line: 'From tonight, one star falls for you every night. Watch where it lands.', emblemScale: 1.3 };
  let star = null, motes = null, st = null, station = null, col = null, wait = 6; const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = V3(), _p = V3();
  const starGeo = () => { const P = [paint(ICO(.42, 0), (v, c) => c.set('#2a2c3a').lerp(C('#6b7193'), clamp(v.y + .5)), 0)], dirs = [[0, 1, 0], [.9, .35, .2], [-.8, .4, .45], [.2, .3, -.95], [-.3, -.2, .9], [.75, -.3, -.6], [-.85, -.25, -.45], [.1, -1, .1]];
    for (const [x, y, z] of dirs) { const d = V3(x, y, z).normalize(), q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d), g = new T.ConeGeometry(.17, .62, 4); g.translate(0, .55, 0); g.applyQuaternion(q); P.push(paint(g, (v, c) => c.set('#ffb52e').lerp(C('#fff0b8'), clamp(v.length() - .45)), .32)); }
    return merge(P); };
  M.emblem = () => { const m = new T.Mesh(starGeo(), MAT.prop); m.scale.setScalar(.5); m.userData.own = 1; const g = new T.Group(); g.add(m); return g; };
  const craterGeo = () => { const P = [paint(move(CYL(1.05, 1.15, .05, 14), 0, .02, 0), (v, c) => c.set('#3a2c3f').lerp(C('#6b5568'), clamp(Math.hypot(v.x, v.z) - .4)))]; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + (i % 2) * .2, r = 1.05 + (i % 3) * .08, sz = .16 + (i * 37 % 10) / 10 * .14; P.push(paint(move(ICO(sz, 0), Math.sin(a) * r, sz * .45, Math.cos(a) * r, i, i * 2, 0, 1, .75, 1), (v, c) => c.set('#4b3f55').lerp(C('#9a8aa0'), clamp(v.y * 4)))); } for (let i = 0; i < 6; i++) P.push(paint(move(new T.OctahedronGeometry(.05, 0), Math.sin(i * 1.05 + .4) * .62, .1, Math.cos(i * 1.05 + .4) * .62, 0, i, 0, 1, 1.8, 1), C('#ffcf6a'), .35)); return merge(P); };
  let crater = null;
  function build() { if (star) return; crater = new T.Mesh(craterGeo(), MAT.prop); crater.receiveShadow = true; crater.userData.keep = true; crater.visible = false; scene.add(crater); star = new T.Mesh(starGeo(), MAT.prop); star.castShadow = true; star.userData.keep = true; star.visible = false; scene.add(star); motes = new T.InstancedMesh(rewards.sliverGeo(), rewards.matMote(), N); motes.frustumCulled = false; motes.userData.keep = true; motes.visible = false; scene.add(motes); }
  function clear() { if (station) { const i = stations.indexOf(station); if (i >= 0) stations.splice(i, 1); station = null; } if (col) { const j = colliders.indexOf(col); if (j >= 0) colliders.splice(j, 1); col = null; } if (star) star.visible = motes.visible = crater.visible = false; st = null; }
  function land(x, y, z, quiet) {
    st = { phase: 'down', t: quiet ? 9 : 0, x, y, z }; star.visible = motes.visible = crater.visible = true; crater.position.set(x, y, z); crater.rotation.y = x * 3; rewards.save().starPos = [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)]; Save.dirty = true;
    col = { x, z, r: .55, y0: y - 1, y1: y + .9 }; colliders.push(col);
    station = { id: 'rw_star', name: 'A fallen star', x, z, y, r: 2.6, hidden: () => !st || st.phase !== 'down', prompt: () => 'Crack the star open', use: crack }; stations.push(station);
    if (!quiet) { sfx('blast', 1.7, .35); [0, 7, 12, 19].forEach((sN, i) => rewards.bell(330 * Math.pow(2, sN / 12), .05 + i * .11, .06, 2)); toast('The star is down. Go and crack it open.', 5000); }
  }
  function loot() { const by = {}; for (const n of nodes) if (!n.d.dig && n.d.tier <= ST.pickTier && nodeOpen(n) && chunkGeo[n.d.item]) by[n.d.item] = n.d.tier; const top = Object.keys(by).sort((a, b) => by[b] - by[a]).slice(0, 3), out = chunkGeo.star_iron ? ['star_iron', 'star_iron'] : []; for (let i = 0; i < 4 && top.length; i++) out.push(top[Math.min(top.length - 1, Math.floor(Math.random() * Math.random() * top.length * 1.4))]); return out; }
  function crack() {
    if (!st || st.phase !== 'down') return; const { x, y, z } = st, w = rewards.save(); st.phase = 'burst'; st.t = 0; const coin = 60 + 10 * Math.min(12, w.stars || 0);
    loot().forEach((it, i) => setTimeout(() => state.play !== undefined && spawnChunk(it, x, y + .6, z, hero.pos), i * 110)); S.coin += coin; S.stats.earned = (S.stats.earned || 0) + coin; w.stars = (w.stars || 0) + 1; w.starAt = S.playtime; delete w.starPos; Save.tick(true);
    sfx('break', 1.3); sfx('coin'); [0, 4, 7, 11, 14].forEach((sN, i) => rewards.bell(440 * Math.pow(2, sN / 12), i * .07, .06, 1.6)); toast(`Star iron and ${coin} coin. Another falls tomorrow night.`, 5000);
    if (col) { const j = colliders.indexOf(col); if (j >= 0) colliders.splice(j, 1); col = null; }
  }
  M.load = on => { build(); clear(); wait = 6; if (on) { const p = rewards.save().starPos; if (p) land(p[0], p[1], p[2], true); } };
  M.grant = () => { build(); wait = 20; rewards.save().starAt = -1e9; }; M.peek = k => k ? star.position : st && st.phase;
  M.tick = (t, dt) => {
    build(); const w = rewards.save();
    if (!st) { if ((wait -= dt) > 0) return; wait = 4;
      if (U.uNight.value < .7 || !state.play || state.panel || !hero.grounded || state.zip || state.ride || state.skiff || S.playtime - (w.starAt ?? -1e9) < GAP) return;
      const a0 = Math.random() * TAU; let p = null; for (let i = 0; i < 6 && !p; i++) { const a = a0 + i * 1.05, r = 9 + (i % 3) * 3; p = spot(hero.pos.x + Math.sin(a) * r, hero.pos.z + Math.cos(a) * r); } if (!p) return;
      const a = state.camYaw + Math.PI + (Math.random() - .5) * 1.2; st = { phase: 'fall', t: 0, x: p.x, y: p.y, z: p.z, fx: p.x + Math.sin(a) * 85, fy: p.y + 62, fz: p.z + Math.cos(a) * 85, trail: [] }; star.visible = motes.visible = true; w.starAt = S.playtime;
      toast('A falling star! Watch where it lands.', 5000); for (let i = 0; i < 9; i++) rewards.note(1500 - i * 110, i * .36, .5, .02, 'sine', .5); return; }
    st.t += dt;
    if (st.phase === 'fall') { const k = clamp(st.t / FALL), e = k * k * (3 - 2 * k) * .35 + k * k * .65; star.position.set(lerp(st.fx, st.x, e), lerp(st.fy, st.y + .3, e), lerp(st.fz, st.z, e)); star.rotation.set(t * 5, t * 3.3, 0); star.scale.setScalar(2.4 - k * 1.2);
      st.trail.unshift(star.position.clone()); st.trail.length = Math.min(st.trail.length, N * 2);
      for (let i = 0; i < N; i++) { const q = st.trail[Math.min(st.trail.length - 1, i * 2)], sc = (.62 - k * .3) * (1 - i / N) * (.7 + .3 * Math.sin(t * 20 + i)); _e.set(t * 3 + i, t * 2 + i * 2, 0); _q.setFromEuler(_e); _s.set(sc, sc, sc); _p.copy(q); _p.x += Math.sin(i * 7.1) * i * .012; _p.y += Math.cos(i * 5.3) * i * .012; _m.compose(_p, _q, _s); motes.setMatrixAt(i, _m); } motes.instanceMatrix.needsUpdate = true;
      if (k >= 1) land(st.x, st.y, st.z, false); return; }
    if (st.phase === 'down') { crater.scale.setScalar(rewards.back(clamp(st.t / .45))); const k = clamp(st.t / .5), bounce = 1 + Math.sin(Math.min(st.t, 1.2) * 9) * .22 * Math.exp(-st.t * 3), pulse = 1 + Math.sin(t * 2.4) * .04; star.position.set(st.x, st.y + .34, st.z); star.rotation.set(.35, t * .35, .2); star.scale.set(pulse * bounce, pulse * (2 - bounce), pulse * bounce);
      for (let i = 0; i < N; i++) { let sc, x, y, z; if (st.t < 1.1 && i >= 8) { const a = i * 2.399, u = st.t / 1.1, r = u * (2.2 + (i % 4) * .7); x = st.x + Math.sin(a) * r; z = st.z + Math.cos(a) * r; y = st.y + .2 + Math.sin(u * Math.PI) * (1 + (i % 3) * .6); sc = .1 * (1 - u); }
        else { const u = (i / N + t * .05) % 1, a = u * TAU * 2.4 + i; x = st.x + Math.sin(a) * (.7 - u * .3); z = st.z + Math.cos(a) * (.7 - u * .3); y = st.y + .6 + u * 7; sc = .05 * Math.sin(u * Math.PI) * k; }
        _p.set(x, y, z); _e.set(t + i, t * 1.3 + i * 2, 0); _q.setFromEuler(_e); _s.set(sc, sc * 1.4, sc); _m.compose(_p, _q, _s); motes.setMatrixAt(i, _m); } motes.instanceMatrix.needsUpdate = true; return; }
    if (st.phase === 'burst') { const u = clamp(st.t / .9); crater.scale.setScalar(Math.max(.001, 1 - u * u)); star.scale.setScalar((1 + u * .8) * (1 - u * u)); star.rotation.y += dt * 14;
      for (let i = 0; i < N; i++) { const a = i * 2.399, r = u * (1.5 + (i % 5) * .5), sc = .11 * (1 - u); _p.set(st.x + Math.sin(a) * r, st.y + .5 + Math.sin(u * Math.PI) * (1.2 + (i % 3) * .7), st.z + Math.cos(a) * r); _e.set(t * 4 + i, i, 0); _q.setFromEuler(_e); _s.set(sc, sc, sc); _m.compose(_p, _q, _s); motes.setMatrixAt(i, _m); } motes.instanceMatrix.needsUpdate = true;
      if (u >= 1) clear(); }
  };
  function spot(x, z) { const h = groundAt(x, z, hero.pos.y + 3); if (h < -1e3 || Math.abs(h - hero.pos.y) > 2.2) return null; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(groundAt(x + u, z + v, h + 2) - h) > .7) return null; if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.2) || stations.some(q => Math.hypot(q.x - x, q.z - z) < 2.8) || nodes.some(n => Math.hypot(n.x - x, n.z - z) < 2.4) || !rewards.treeFree(x, z, 2.2)) return null; return { x, y: h, z }; }
  return M;
})());


/* ================= Layer 5, the frost crown: the fire wings =================
   Built by the feats, looks and frost threads; this file only gives them the same opening as every other sky.
   feats.js registers the def itself (rewards.def('l5', ...)); this one stands in until it has. The frost thread
   says where the casket stands (rewards.place) and when the sky counts as done (rewards.when). */
if (!rewards.defs.l5) rewards.def('l5', { name: 'Fire wings', line: 'You will have to find out in the air what they do.', grant: () => { if (typeof feats !== 'undefined' && feats.earnWings) feats.earnWings('ember'); } });
rewards.extra.l5 = () => { if (typeof frostRoad !== 'undefined' && frostRoad.grantEmber) frostRoad.grantEmber(); if ('ignite' in hero || hero.setPlume) { hero.ignite = 0; let k = 0; const f = (t, dt) => { k = Math.min(1, k + dt / 3.2); hero.ignite = k * k * (3 - 2 * k); if (k >= 1) { const i = tick.indexOf(f); if (i >= 0) tick.splice(i, 1); } }; tick.push(f); } };
rewards.defs.l5.emblem = rewards.defs.l5.emblem || (() => { /* the real wings, folded, as the looks thread built them; the small brass pair below only if that is missing */ try { const fw = typeof hero.foldedWings === 'function' && hero.foldedWings('fire'); if (fw && fw.isObject3D) { const gr = new T.Group(); fw.position.set(0, -.55, 0); gr.add(fw); return gr; } } catch (e) {} const P = [], TAU = Math.PI * 2; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const g = new T.ConeGeometry(.045, .34 - i * .035, 4); g.translate(0, .17, 0); P.push(paint(move(g, s * .05, -.06 + i * .01, 0, 0, 0, -s * (.5 + i * .32), 1, 1, .4), (v, c) => c.set('#ff5a1f').lerp(C('#ffe08a'), clamp(1 - v.length() * 2.4)), .5)); } const m = new T.Mesh(merge(P), MAT.prop); m.userData.own = 1; return m; });

/* ================= Layer 6, the sunken ruins: the builders' regalia =================
   Built by the griffin thread (griffin.regalia in griffin.js). This joins it to the casket: the regalia rises out of
   it like every other reward, and once the card is closed the griffin shows it off. */
{ let done = false; tick.push(() => { if (done || typeof griffin === 'undefined' || !griffin.regalia) return; done = true; const G = griffin.regalia;
  let show = null;
  rewards.def('l6', { name: G.name, line: G.line, has: () => G.has(), emblemScale: 1.3,
    emblem: () => { const P = [paint(move(CYL(.2, .2, .03, 20), 0, 0, 0, Math.PI / 2), rewards.brass(-.2, .2)), paint(move(ICO(.07, 1), 0, 0, .03), C('#ffcf6a'), .5)]; for (let i = 0; i < 12; i++) P.push(paint(move(new T.ConeGeometry(.035, i % 2 ? .1 : .16, 4), Math.sin(i * Math.PI / 6) * .26, Math.cos(i * Math.PI / 6) * .26, 0, 0, 0, -i * Math.PI / 6), C('#ffb52e'), .4)); const m = new T.Mesh(merge(P), MAT.prop); m.userData.own = 1; return m; },
    grant: c => { G.grant(); c.after = () => { pend = 14; try { griffin.roam = null; griffin.workT = 0; griffin.idle = 0; } catch (e) {} /* it stops wandering and comes to heel, as the whistle makes it */ } } });
  let pend = 0; const gr = () => griffin.rig && griffin.rig.root, gd = () => { const r = gr(); return r && r.visible ? Math.hypot(r.position.x - hero.pos.x, r.position.z - hero.pos.z) : 1e9; };
  tick.push((t, dt) => { if (pend > 0 && show === null) { pend -= dt; const d = gd(); if (!state.panel && d > .8 && (d < 5.5 || pend < 8 && d < 16)) { pend = 0; show = 0; } else if (pend > 8) { try { griffin.roam = null; griffin.workT = 0; } catch (e) {} } } /* wait for it to land beside him */
    if (show !== null && gr()) { const r = gr(), base = Math.atan2(hero.pos.x - r.position.x, hero.pos.z - r.position.z), wa = base + 1.35, wb = base - 1.35, da = Math.abs(Math.atan2(Math.sin(wa - state.camYaw), Math.cos(wa - state.camYaw))), db = Math.abs(Math.atan2(Math.sin(wb - state.camYaw), Math.cos(wb - state.camYaw))), want = da < db ? wa : wb; /* side on, whichever side is nearer: both of them in the picture */ state.dist += (4.6 - state.dist) * (1 - Math.exp(-3 * dt)); let dy = want - state.camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const k = 1 - Math.exp(-3 * dt); state.camYaw += dy * k; state.camPitch += (.16 - state.camPitch) * k; let hy = Math.atan2(r.position.x - hero.pos.x, r.position.z - hero.pos.z) - hero.yaw; hy = Math.atan2(Math.sin(hy), Math.cos(hy)); if (hero.grounded && Math.hypot(hero.vel.x, hero.vel.z) < .5) hero.yaw += hy * k; }
    if (show === null) return; show += dt / (G.showTime || 4.5); try { G.show(show >= 1 ? null : show); } catch (e) { show = 1; } if (show >= 1) show = null; }); }); }

/* ================= Layer 7, the ember drift: the sky table =================
   A brass tree in the yard at home with all eight skies turning on it as small islands, each marked with its own
   shape. An ember burns over every sky where the rock has grown back, taller the more of it is ready, and the table
   reads out the count and the wait for each sky. No more flying somewhere to find the rock still gone. */
rewards.mod((() => {
  const TAU = Math.PI * 2, M = { id: 'l7', name: 'The sky table', line: 'It stands in your yard. An ember burns over every sky where the rock has grown back.', emblemScale: 1.2 };
  const SK = [['The home isles', ['main', 'east', 'spire'], '#58b86a'], ['The canyon reefs', ['reef'], '#d98a4a'], ['The storm belt', ['belt', 'wreck'], '#6b7fb5'], ['The crystal heights', ['crest'], '#b79cf0'], ['The frost crown', ['frost'], '#dcebfa'], ['The sunken ruins', ['ruin'], '#c9b98a'], ['The ember drift', ['ember'], '#b5482e'], ['The quiet sky', ['quiet'], '#e8e4d8']];
  let g = null, arms = null, beads = null, station = null, col = null, C0 = null, cAt = -9; const lev = new Array(8).fill(0), _m = new T.Matrix4(), _q = new T.Quaternion(), _s = V3(), _p = V3();
  const slot = i => { const a = i * 2.3999, r = .62 + (i % 3) * .26, y = 1.0 + i * .27; return [Math.sin(a) * r, y, Math.cos(a) * r, a]; };
  function count() { if (S.playtime - cAt < 2 && C0) return C0; cAt = S.playtime; C0 = SK.map(() => ({ all: 0, ready: 0, next: 1e9 }));
    for (const n of nodes) { const i = SK.findIndex(q => q[1].some(pre => n.isle.startsWith(pre))); if (i < 0 || !nodeOpen(n) && n.alive) continue; if (!n.alive && S.nodes[n.id] === undefined) continue; const c = C0[i]; c.all++; if (n.alive) c.ready++; else c.next = Math.min(c.next, S.nodes[n.id] - S.playtime); }
    const reach = [1, owned('n_lift'), owned('g_engine3'), ST.beacon >= 2, !!ST.cable6, rewards.got('l5') || C0[5].ready > 0 && !!ST.cable6 && owned('n_cable8'), C0[6].ready > 0 && owned('g_gate2'), C0[7].ready > 0 && owned('g_lens2')]; C0.forEach((c, i) => c.open = !!reach[i] && c.all > 0); return C0; }
  function parts(k = 1) {
    const b = rewards.brass(0, 2.6 * k), fixed = [paint(move(CYL(.06 * k, .11 * k, 3.2 * k, 8), 0, 1.6 * k, 0), b), paint(move(ICO(.11 * k, 1), 0, 3.28 * k, 0), C('#ffcf6a'), .4), ...[.9, 1.7, 2.5].map(h => paint(move(TOR(.1 * k, .025 * k, 5, 12), 0, h * k, 0, Math.PI / 2), b))], turn = [];
    SK.forEach((q, i) => { const [x, y, z, a] = slot(i), r = Math.hypot(x, z), top = C(q[2]);
      const arm = new T.CylinderGeometry(.022 * k, .022 * k, r * k, 5); arm.rotateZ(Math.PI / 2); arm.translate(r * k / 2, 0, 0); arm.rotateY(a - Math.PI / 2); arm.translate(0, (y - .07) * k, 0); turn.push(paint(arm, b));
      turn.push(paint(move(CYL(.25 * k, .22 * k, .07 * k, 9), x * k, y * k, z * k), (v, c) => c.copy(top).multiplyScalar(.8 + .3 * clamp((v.y - y * k) * 30 / k + .5))), paint(move(new T.ConeGeometry(.22 * k, .3 * k, 7), x * k, (y - .185) * k, z * k, Math.PI), (v, c) => c.set('#4a3a4f').lerp(C('#8a6f7a'), clamp((v.y / k - y + .22) * 5))));
      const sg = rewards.sigilGeo(rewards.LAYERS[i].sig); turn.push(move(sg, x * k, (y + .17) * k, z * k, 0, a, 0, .55 * k)); });
    return { fixed, turn };
  }
  const flame = () => { const c = new T.ConeGeometry(.07, .24, 6); c.translate(0, .15, 0); return merge([paint(move(ICO(.07, 1), 0, .04, 0, 0, 0, 0, 1, .9, 1), C('#ff7a2a'), .5), paint(c, (v, col) => col.set('#ff8a30').lerp(C('#ffe08a'), clamp(v.y * 3.6)), .5)]); };
  M.emblem = () => { const p = parts(.32), m = new T.Mesh(merge([...p.fixed, ...p.turn]), MAT.prop); m.position.y = -.4; m.userData.own = 1; const gr = new T.Group(); gr.add(m); return gr; };
  function spot() {
    const w = rewards.save(); if (w.table) return w.table;
    const flat = (x, z) => { const h = groundAt(x, z, 99); if (h < -1e3) return false; return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => Math.abs(groundAt(x + u, z + v, h + 2) - h) < .6); };
    const free = (x, z) => !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.4) && !stations.some(q => Math.hypot(q.x - x, q.z - z) < 3) && !nodes.some(n => Math.hypot(n.x - x, n.z - z) < 2.6) && !Object.values(rewards.caskets).some(o => Math.hypot(o.x - x, o.z - z) < 3.2) && rewards.treeFree(x, z, 3.4);
    for (const [lx, lz] of [[14, 12], [15, 14], [13, 10], [16, 11], [12.5, 14.5], [8.4, 11], [.2, 12.6], [-.6, 8.6], [10.8, 3.4], [-6, 5]]) if (flat(main.x + lx, main.z + lz) && free(main.x + lx, main.z + lz)) { w.table = [lx, lz]; Save.dirty = true; return w.table; }
    for (let r = 3; r < 24; r += 1.1) for (let i = 0; i < 16; i++) { const lx = 6 + Math.sin(i * TAU / 16 + r) * r, lz = 8 + Math.cos(i * TAU / 16 + r) * r; if (flat(main.x + lx, main.z + lz) && free(main.x + lx, main.z + lz)) { w.table = [+lx.toFixed(1), +lz.toFixed(1)]; Save.dirty = true; return w.table; } }
    w.table = [14, 12]; return w.table;
  }
  function build() {
    if (g) return; const [lx, lz] = spot(), x = main.x + lx, z = main.z + lz, y = groundAt(x, z, 99), stone = grad('#6f6480', '#b9adbd', 0, .8), p = parts(1);
    const P = [paint(move(CYL(1.0, .96, .6, 10), 0, -.3, 0), C('#6f6480')), paint(move(CYL(.86, .98, .18, 10), 0, .09, 0), stone), paint(move(CYL(.5, .62, .3, 10), 0, .33, 0), stone), paint(move(TOR(.8, .03, 6, 28), 0, .19, 0, Math.PI / 2), C('#d99a3e')), ...p.fixed];
    for (let i = 0; i < 8; i++) P.push(paint(move(new T.BoxGeometry(.05, .02, .14), Math.sin(i * TAU / 8) * .7, .19, Math.cos(i * TAU / 8) * .7, 0, i * TAU / 8, 0), C('#ffcf6a'), .2));
    g = new T.Group(); g.position.set(x, y, z); const base = new T.Mesh(merge(P), MAT.prop); base.castShadow = base.receiveShadow = true; g.add(base);
    arms = new T.Mesh(merge(p.turn), MAT.prop); arms.castShadow = true; arms.userData.keep = true; g.add(arms);
    beads = new T.InstancedMesh(flame(), MAT.prop, 8); beads.frustumCulled = false; beads.userData.keep = true; arms.add(beads); scene.add(g);
    col = { x, z, r: .95, y0: y - 1, y1: y + 3.3 }; colliders.push(col);
    station = { id: 'skytable', name: 'The sky table', x, z, y, r: 3, hidden: () => !g || !g.visible, prompt: () => 'Read the sky table', use: () => UI.open('skytable') }; stations.push(station);
  }
  const fmt = s => s >= 90 ? `${Math.round(s / 60)} min` : `${Math.max(1, Math.ceil(s))} s`, bar = f => '▮'.repeat(Math.round(f * 10)) + '▯'.repeat(10 - Math.round(f * 10));
  M.load = on => { if (on) build(); if (g) g.visible = on; };
  M.grant = () => { build(); g.visible = true; lev.fill(0); };
  M.panel = { k: 'skytable', build(ui) { cAt = -9; const c = count(); let best = -1; c.forEach((q, i) => { if (q.open && q.ready && (best < 0 || q.ready / q.all > c[best].ready / c[best].all)) best = i; });
    return { title: 'The sky table', head: best < 0 ? 'Nothing has grown back anywhere yet.' : `Most rock ready right now: ${SK[best][0]}.`, tabs: null, cols: 0,
      rows: SK.map((q, i) => { const k = c[i]; return { html: `${i + 1}. ${q[0]}${i === best ? ' ★' : ''}`, sub: !k.open ? 'You have not been there yet.' : `${bar(k.ready / k.all)}  ${k.ready} of ${k.all} rocks ready` + (k.ready < k.all && k.next < 1e8 ? ` · next one in ${fmt(k.next)}` : k.ready >= k.all ? ' · all of it' : ''), act: () => ui.close() }; }),
      foot: `${key('B', 'Esc')} close` }; } };
  M.tick = (t, dt) => {
    if (!g) build(); const near = Math.hypot(g.position.x - hero.pos.x, g.position.z - hero.pos.z) < 120 && Math.abs(g.position.y - hero.pos.y) < 60; g.visible = near; if (!near) return;
    arms.rotation.y = t * .11; const c = count();
    for (let i = 0; i < 8; i++) { const want = c[i].open ? c[i].ready / c[i].all : 0; lev[i] += (want - lev[i]) * (1 - Math.exp(-2 * dt)); const [x, y, z] = slot(i), f = lev[i], fl = 1 + Math.sin(t * 7 + i * 2) * .1 + Math.sin(t * 11.3 + i) * .06, sc = f < .03 ? 0 : .45 + f * 1.1; _p.set(x, y + .36, z); _s.set(sc, sc * fl * (.7 + f * .8), sc); _m.compose(_p, _q.identity(), _s); beads.setMatrixAt(i, _m); }
    beads.instanceMatrix.needsUpdate = true;
  };
  return M;
})());

/* ================= Layer 8, the quiet sky: the aurora =================
   For finishing the last sky: aurora wings (the feats thread's ribbon pull goes with them) and an aurora of his own.
   From then on three slow curtains of light hang in the night sky over wherever he is. Soft and high: no glare. */
rewards.mod((() => {
  const N = 3, SEG = 36, M = { id: 'l8', name: 'The aurora', line: 'It follows you from now on. Look up tonight, then open your wings.', emblemScale: 1.3 };
  let R3 = [], amt = 0;
  M.emblem = () => { const P = []; for (let i = 0; i < 7; i++) P.push(paint(move(new T.BoxGeometry(.05, .3 + Math.sin(i * 1.3) * .08, .012), (i - 3) * .065, Math.sin(i * .9) * .04, Math.cos(i * 1.1) * .05), (v, c) => c.set('#4aa6d9').lerp(C('#7fe6c8'), clamp(v.y * 3 + .5)).lerp(C('#6a3fb5'), clamp(v.y * 3 - .2)), .55)); const m = new T.Mesh(merge(P), MAT.prop); m.userData.own = 1; return m; };
  function build() {
    if (R3.length) return;
    // three rows of points per curtain: nothing at the foot, brightest just above it, fading out to nothing at the top, so no edge is hard
    for (let r = 0; r < N; r++) { const geo = new T.BufferGeometry(), pos = new Float32Array((SEG + 1) * 9), col = new Float32Array((SEG + 1) * 9), idx = [];
      for (let i = 0; i <= SEG; i++) { const e = Math.sin(i / SEG * Math.PI), lo = [.14, .62, .5], hi = [.34, .18, .56], fl = .7 + .3 * Math.sin(i * 1.7 + r); for (let q = 0; q < 3; q++) { col[i * 9 + q] = 0; col[i * 9 + 3 + q] = lo[q] * e * fl; col[i * 9 + 6 + q] = hi[q] * e * .05; } if (i < SEG) { const a = i * 3, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); } }
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, opacity: 0 })); m.frustumCulled = false; m.userData.keep = true; m.renderOrder = -5; m.visible = false; scene.add(m); R3.push(m); }
  }
  M.load = on => { if (typeof HIGHNIGHT !== 'undefined' && HIGHNIGHT) HIGHNIGHT.own = 0; if (on) build(); for (const m of R3) m.visible = false; amt = 0; };
  M.grant = () => { build(); if (typeof feats !== 'undefined' && feats.earnWings) try { feats.earnWings('aurora'); } catch (e) {} };
  M.tick = (t, dt) => {
    build(); const want = U.uNight.value > .45 ? 1 : 0; amt = clamp(amt + (want ? dt * .12 : -dt * .3)); if (typeof HIGHNIGHT !== 'undefined' && HIGHNIGHT) { HIGHNIGHT.own = amt; for (const m of R3) m.visible = false; return; } /* highnight.js draws it, all round the sky */ const on = amt > .003;
    R3.forEach((m, r) => { m.visible = on; if (!on) return; m.material.opacity = amt * (.75 + .25 * Math.sin(t * .23 + r * 2)); const p = m.geometry.attributes.position.array, cx = camera.position.x, cz = camera.position.z, base = Math.max(camera.position.y + 90, 150), a0 = r * 2.1 + .4, rad = 330 + r * 60;
      for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = a0 + (u - .5) * 1.5, w = Math.sin(u * 9 + t * .17 + r * 3) * 26 + Math.sin(u * 23 - t * .11 + r) * 9, x = cx + Math.sin(a) * (rad + w), z = cz + Math.cos(a) * (rad + w), y = base + r * 22 + Math.sin(u * 6 + t * .13 + r) * 12, h = 95 + Math.sin(u * 13 + t * .21 + r * 2) * 32; const k = i * 9, sx = Math.sin(a), cz2 = Math.cos(a); p[k] = x; p[k + 1] = y - 14; p[k + 2] = z; p[k + 3] = x + sx * 2; p[k + 4] = y + 6; p[k + 5] = z + cz2 * 2; p[k + 6] = x + sx * 16; p[k + 7] = y + h; p[k + 8] = z + cz2 * 16; }
      m.geometry.attributes.position.needsUpdate = true; });
  };
  return M;
})());
