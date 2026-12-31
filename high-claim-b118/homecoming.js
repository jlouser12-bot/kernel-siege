/* Loftstone: coming home after a long trip feels like coming home. HELD.homecoming, 0 = this file does nothing.
   Gone for more than four minutes of play and back within sight of the yard:
     Skye goes ahead (or, waiting at home, comes out), lands where there is something to see, and calls to him until he is there;
     one soft stroke of the yard bell;
     what the drill, the outposts and the barge brought in meanwhile lies on slatted boards where it came in, then hops into the stockpile.
   Bars from the smelter are pour.js's, crates on the barge cargo.js's, sales merchant.js's: nothing of theirs is shown twice.
   LOOKS ONLY: every piece was counted by the game when it arrived. Nothing is given, nothing is saved, nothing stops him.
   One mesh of a fixed size, made at load, refilled a little per frame while he is still far off. No draw call before or after. */
const homecoming = (() => {
  if (!(window.HELD && HELD.homecoming) || typeof stations === 'undefined') return null;
  const GONE = 240, FAR = 95, SEE = 60, SKYE = 92, STAY = 14, BIG = 1.3, MAXS = 26, NV = 15000, NP = 13;
  const o = { out: 0, on: 0, t: 0, near: 0, base: null, cargo: null, came: {}, barge: {}, plan: [], piles: [], live: [], jobs: [], used: 0, meet: null, last: '', n: 0, wasFar: false, S: null };
  const H = (a, b, c) => hash3(a, b, c), sum = b => { let n = 0; for (const k in b) n += b[k]; return n; }, dist = () => Math.abs(hero.pos.y - main.y) > 55 ? 999 : Math.hypot(hero.pos.x - main.x - 1, hero.pos.z - main.z + 1);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  /* ----- the one mesh ----- */
  const g = new T.BufferGeometry(), at = {}; for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { at[n] = new T.BufferAttribute(new Float32Array(NV * k), k); at[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, at[n]); }
  g.setDrawRange(0, 3); g.boundingSphere = new T.Sphere(V3(), 1e4); const mesh = new T.Mesh(g, MAT.prop); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.keep = 1; mesh.userData.noJoin = true; mesh.visible = true; scene.add(mesh); let ready = 0; // drawn a few times at the title as one empty triangle, so its buffers exist
  const raws = {}, flatRaw = G => { if (G.index) G = G.toNonIndexed(); const a = G.attributes; return { p: a.position.array, n: a.normal.array, c: a.color.array, g: a.glow ? a.glow.array : new Float32Array(a.position.count), N: a.position.count }; };
  const src = k => { if (raws[k]) return raws[k]; const r = flatRaw(chunkGeo[k] || chunkGeo.stone); return raws[k] = { ...r, g: Array.from(r.g, v => v * .25), c: Array.from(r.c, (v, i) => { const j = i - i % 3, l = r.c[j] * .3 + r.c[j + 1] * .55 + r.c[j + 2] * .15; return v * (1 - .3 * clamp((l - .35) * 2.2)); }) }; }; // as in the barge's crates: shining pieces lie dim, pale ones a shade deeper
  const board = (() => { const w = C('#a87a52'), d = C('#6d4440'), P = []; for (const s of [-1, 0, 1]) P.push(paint(new T.BoxGeometry(.09, .09, 1.1).translate(s * .62, .045, 0), d)); for (let i = 0; i < 6; i++) P.push(paint(new T.BoxGeometry(1.5 - (i % 3) * .03, .04, .155).translate((i % 2) * .02, .11, -.46 + i * .184), w.clone().multiplyScalar(.86 + .16 * H(i, 2, 5)))); return flatRaw(merge(P)); })();
  const mx = new T.Matrix4(), q1 = new T.Quaternion(), e1 = new T.Euler(), sv = V3(), v1 = V3(), v2 = V3();
  function put(off, r, p, q, s, fresh) { mx.compose(p, q, sv.set(s, s, s)); const e = mx.elements, P = at.position.array, N = at.normal.array, k = 1 / (s || 1); let j = off * 3; for (let i = 0, n = r.N * 3; i < n; i += 3, j += 3) { const x = r.p[i], y = r.p[i + 1], z = r.p[i + 2], a = r.n[i], b = r.n[i + 1], c = r.n[i + 2]; P[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; N[j] = (e[0] * a + e[4] * b + e[8] * c) * k; N[j + 1] = (e[1] * a + e[5] * b + e[9] * c) * k; N[j + 2] = (e[2] * a + e[6] * b + e[10] * c) * k; }
    if (fresh) { at.color.array.set(r.c, off * 3); at.glow.array.set(r.g, off); } for (const n in at) { if (!fresh && (n === 'color' || n === 'glow')) continue; const a = at[n]; a.addUpdateRange(off * a.itemSize, r.N * a.itemSize); a.needsUpdate = true; } }

  /* ----- where a board may lie: level, open ground, clear of what he has built, near where the goods came in ----- */
  const taken = []; let hits = null;
  function builtAt() { hits = []; const walk = (q, d) => { if (!q || typeof q !== 'object' || d > 4) return; if (typeof q.x === 'number' && typeof q.z === 'number' && Math.abs((q.y ?? main.y) - main.y) < 12) hits.push([q.x, q.z, .9]); for (const k in q) walk(q[k], d + 1); }; for (const k of ['base', 'drums', 'vents', 'streams', 'placed', 'garden', 'bundle']) walk(S[k], 0);
    if (typeof yard !== 'undefined' && yard.built) { for (const k in yard.built) { const c = yard.built[k].curve; if (c) for (let u = 0; u <= 1; u += .05) { c.getPointAt(u, v1); hits.push([v1.x, v1.z, .35]); } } }
    for (const s of stations) if (!(s.hidden && s.hidden()) && Math.abs((s.y ?? main.y) - main.y) < 12) hits.push([s.x, s.z, .5]); }
  function spot(cx, cz, r0, r1, R = 1, face = 0) { if (!hits) builtAt(); let b = null, bs = 1e9; for (let r = r0; r <= r1; r += .4) for (let i = 0; i < 14; i++) { const a = face + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .449, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, y = groundAt(x, z, main.y + 9); if (y < -1e3 || Math.abs(y - main.y) > 7) continue; let lo = y, hi = y; for (const [u, w] of [[R * .8, 0], [-R * .8, 0], [0, R * .6], [0, -R * .6]]) { const h = groundAt(x + u, z + w, y + 1.5); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > .34) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + R && c.y1 > y + .1 && c.y0 < y + 1.5) || hits.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + R) || taken.some(h => Math.hypot(h.x - x, h.z - z) < .95 + R)) continue; if (typeof POND !== 'undefined' && Math.hypot(x - POND.x, z - POND.z) < POND.r + 1.6) continue; const sc = (r - r0) + Math.abs(wrap(a - face)) * .5 + (hi - lo) * 3; if (sc < bs) { bs = sc; b = { x, z, y: hi, lo }; } } return b; }

  /* which kinds stand for `bag` in n places: the three commonest, each at least once */
  function share(bag, n) { const ks = Object.keys(bag).filter(k => bag[k] > 0).sort((a, b) => bag[b] - bag[a]).slice(0, 3), all = ks.reduce((a, k) => a + bag[k], 0), out = []; let left = n; ks.forEach((k, i) => { const q = i === ks.length - 1 ? left : Math.min(left - Math.min(ks.length - 1 - i, left - 1), Math.max(1, Math.round(n * bag[k] / all))); for (let j = 0; j < q; j++) out.push(k); left -= q; }); return out; }
  /* 8 below in two rows, 4 on them, 1 on top; each kind keeps together */
  const PLACE = [...[...Array(8)].map((_, i) => [(i >> 1) * .36 - .54, .27, (i % 2 ? .21 : -.21)]), ...[...Array(4)].map((_, i) => [i * .33 - .5, .52, (i % 2 ? .06 : -.06)]), [-.02, .75, 0]];
  function lay(bag, p, ry, kind) { const n = clamp(Math.round(2.2 * Math.pow(sum(bag), .48)), 1, NP), L = share(bag, n), sn = Math.sin(ry), cs = Math.cos(ry), pile = { x: p.x, y: p.y, z: p.z, ry, kind, items: [], off: 0, down: 0, n: sum(bag) }; taken.push(p); o.piles.push(pile); o.jobs.push(() => { pile.off = o.used; o.used += board.N; put(pile.off, board, v1.set(p.x, p.y - .01, p.z), q1.setFromEuler(e1.set(0, ry, 0)), BIG, true); });
    L.forEach((k, i) => { const [a, y, b] = PLACE[i].map(v => v * BIG), x = a + (H(i, 1, 7) - .5) * .06, z = b + (H(i, 2, 7) - .5) * .06, r = src(k), it = { k, r, i, p: V3(p.x + x * cs + z * sn, p.y + y + (H(i, 3, 7) - .5) * .03, p.z - x * sn + z * cs), q: new T.Quaternion().setFromEuler(new T.Euler((H(i, 4, 7) - .5) * .8, H(i, 5, 7) * 6.28, (H(i, 6, 7) - .5) * .8)), s: (1.75 + H(i, 7, 7) * .25) * BIG, t: -1, off: -1 }; pile.items.push(it); o.jobs.push(() => { if (o.used + r.N > NV) return; it.off = o.used; o.used += r.N; put(it.off, r, it.p, it.q, it.s, true); }); }); }
  function wipe() { o.piles.length = 0; o.jobs.length = 0; o.live.length = 0; o.used = 0; o.plan.length = 0; taken.length = 0; hits = null; mesh.visible = false; g.setDrawRange(0, 0); }

  /* ----- Skye: his nest (roost.js) has a place in griffin.js where it says how he moves and stands. While a meeting is on, that place is ours. ----- */
  const R = typeof griffin !== 'undefined' && griffin.roost || null;
  if (R) { const step0 = R.step, pre0 = R.pre, hold0 = Object.getOwnPropertyDescriptor(R, 'hold').get;
    R.step = function (G, gs, dt, t, play) { return o.meet && play ? meetStep(G, gs, dt, t) : step0.apply(this, arguments); };
    R.pre = function (G, gs, dt, dp, play, hs) { if (o.meet && play) { R.r.on = 0; R.r.home = 0; R.r.gear = 0; const m = G.mode; if (m !== 'nest') { o.meet = null; R.air = false; } } return pre0.apply(this, arguments); };
    Object.defineProperty(R, 'hold', { get() { return !!o.meet || hold0.call(R); }, configurable: true }); }
  function canMeet() { const G = griffin, s = S.griffin; return R && R.up && R.at.step <= (s && s.roost | 0) /* his nest has grown: roost.js has him show it, one thing at a time */ && s.born && (s.stage | 0) > 0 && G.rig && !state.ride && !state.falling && !G.carry && !G.sad && !G.spurt && !G.prac && (['fly', 'follow', 'nap'].includes(G.mode) || (G.mode === 'nest' && s.stay)); }
  function meetStart(how) { const G = griffin, s = S.griffin, a0 = Math.atan2(hero.pos.x - main.x, hero.pos.z - main.z); let c = null; const pile = o.piles[0];
    if (how === 'goods' && pile) c = spot(pile.x, pile.z, 2.1, 3.6, .8, a0 + (Math.random() < .5 ? 1.15 : -1.15)); /* beside it, not in front of it */ else if (how === 'bars') { const m = stations.find(q => q.id === 'smelter'); c = m && spot(m.x, m.z, 2.2, 3.6, .8, a0); } else if (how === 'edge') c = spot(main.x + Math.sin(a0) * 9, main.z + Math.cos(a0) * 9, 0, 5, .8, a0);
    if (!c) c = spot(5.5, 1.5, 0, 6, .8, a0); if (!c) return false;
    G.roam = null; G.act = ''; G.find = null; G.flyTo = null; G.greetT = 0; G.perched = 0; if (G.fv.lengthSq() < 1) G.fv.set(0, 3, 0); G.mode = 'nest'; o.meet = { p: V3(c.x, c.y, c.z), ph: 'go', t: 0, how, stay: !!s.stay, called: 0, turn: o.last === how ? 1 : 0 }; o.last = how; return true; }
  function meetStep(G, s, dt, t) { const m = o.meet, p = hero.pos, f = { tailUp: .5 }, d = G.pos.distanceTo(m.p), hd = Math.hypot(p.x - m.p.x, p.z - m.p.z); m.t += dt; G.perched = 0;
    if (m.ph === 'go') { R.air = true; const h = Math.hypot(G.pos.x - m.p.x, G.pos.z - m.p.z), up = h > 1.6 ? Math.min(5, .5 + h * .2) : 0; G.flyStep(m.p.x, m.p.y + up + .04, m.p.z, h > 14 ? 30 : 11, dt); f.wing = 1; f.flap = h > 3 ? .85 : 1.05; f.pitch = h < 3 ? -.34 : -.1; f.paw = h < 2.5 ? 1 : 0; f.earBack = .4;
      if (d < .25 || m.t > 12) { m.ph = 'down'; m.t = 0; G.land = .25; G.fv.set(0, 0, 0); } return f; }
    R.air = false; if (m.ph !== 'run') { G.speed = 0; G.pos.lerp(m.p, 1 - Math.exp(-12 * dt)); G.yawWant = Math.atan2(p.x - G.pos.x, p.z - G.pos.z); } f.look = p; const u = m.t, call = () => { if (!m.called && hd < SEE) { m.called = 1; G.voice && G.voice('trill', .95); } };
    if (m.ph === 'run') { const w = G.walk(p.x, p.z, 1.7, 8.5, dt); m.p.copy(G.pos); f.look = p; f.tailUp = 1; f.wing = .5 + .2 * Math.sin(t * 9); f.flap = .3; f.beakOpen = .35; if (w < 2.4 || u > 5 || !hero.grounded || hd > 24) meetEnd(w < 3.4); return f; }
    if (hero.grounded && hd < 22 && Math.abs(p.y - G.pos.y) < 3.5) { if ((m.g = (m.g || 0) + dt) > .3 && u > .4) { m.ph = 'run'; m.t = 0; m.met = 1; G.voice && G.voice('chirp', 1.05); } } else { m.g = 0; if (hero.grounded && !m.stay && hd < 60) { if ((m.w = (m.w || 0) + dt) > 1.5) { o.late = 14; meetEnd(false); return f; } } else m.w = 0; } // he is down: Skye runs over to him; too far or too high for that (the landing of the line): he comes over his own way
    // four ways to wait for him
    const k = smooth(.3, .8, u); if (m.how === 'goods') { const c = u % 2.6, pile = o.piles[0]; f.tailUp = .8; if (c > 1.5 && pile) { f.look = v2.set(pile.x, pile.y + .5, pile.z); f.headPit = .3; } else f.headTilt = .22 * k; f.paw = c < .7 ? Math.max(0, Math.sin(c / .7 * Math.PI)) : 0; f.sit = .35; } // looks at it, looks at him
    else if (m.how === 'bars') { f.sit = .8 * k; f.tailUp = .7 + .2 * Math.sin(t * 6); f.headTilt = Math.sin(t * 1.4) * .22; } // sits in the furnace's warmth
    else if (m.how === 'edge') { const w = k * (.55 + .45 * Math.sin(t * 1.7)); f.wing = w; f.flap = .35 * w; f.pitch = -.24 * w; f.tailUp = 1; f.beakOpen = Math.sin(t * 5) > .75 ? .6 : 0; } // stands tall and opens his wings
    else { f.crouch = .35 * k * (.5 + .5 * Math.sin(t * 3)); f.tailUp = .85 + .15 * Math.sin(t * 9); f.wing = .2 * k; f.headTilt = .15; } // cannot stand still
    call(); if (u < .35) { f.crouch = Math.sin(u / .35 * Math.PI) * .5; f.wing = 1 - smooth(.05, .35, u); }
    if (u > 24 || hd > 110) meetEnd(false); return f; }
  function meetEnd(met) { const G = griffin, m = o.meet; o.meet = null; R.air = false; if (!m) return; R.r.on = 0; R.r.ph = ''; R.r.cd = Math.max(R.r.cd, 45); if (m.stay) { return; } /* he goes back to his nest by himself */ if (G.mode !== 'nest') return; G.mode = 'follow'; G.fv.set(0, 0, 0); if (met) G.greetT = o.long ? 2.6 : 1.7; }

  /* ----- coming home ----- */
  const by = r1 => { const q = taken[0]; if (q) return spot(q.x, q.z, 2.3, 5, 1.2, Math.atan2(main.x - q.x, main.z + 1 - q.z)); const st = stations.find(q => q.id === 'stock'); return st && spot(st.x, st.z, 1.9, r1, 1.2, Math.atan2(main.x + 6 - st.x, main.z + 4 - st.z)); }; // in front of the stockpile, on the side he walks up from: behind the machines nobody would see it
  function begin() { const d = dist(), pile = {}; o.long = o.out > 1200; o.n++; wipe(); // what came in while he was away: the stockpile now against the stockpile then, without what the barge brought
    if (o.base) for (const k in S.stock) { if (!ITEMS[k] || !ITEMS[k].natural) continue; const q = (S.stock[k] || 0) - (o.base[k] || 0) - (o.barge[k] || 0); if (q > 0) pile[k] = q; }
    o.plan.length = 0; o.plan.push(builtAt); const L = [[o.barge, 'barge', 1], [pile, 'yard', .8]].filter(q => sum(q[0])).sort((a, b) => sum(b[0]) - sum(a[0])); for (const [bag, kind, w] of L) o.plan.push(() => { const c = by(5.6); if (c) lay(bag, c, (H(o.n, L.length, w * 10) - .5) * w, kind); }); // looking for room is done one thing a frame, while he is still far out
    o.bars = Math.max(0, (S.stats.smelted || 0) - (o.smelted || 0)); o.on = 1; o.t = 0; o.near = 0; o.bellAt = -1; o.gone = 0; o.full = ST.drill && !ST.hopper && drillHeld() >= DRILL.cap; }
  const leave = () => { o.base = { ...S.stock }; o.barge = {}; o.cargo = null; o.smelted = S.stats.smelted || 0; o.out = 0; };
  const stockAt = v => { const s = stations.find(q => q.id === 'stock'); return s && s.pile ? s.pile.getWorldPosition(v).add(v1.set(0, .45, 0)) : v.set(main.x, main.y + 1, main.z); };
  function ring() { const b = stations.find(q => q.id === 'yardbell'); if (b && b.hit && !b.hidden()) b.hit(.55); else if (S.settings.sound && typeof rewards !== 'undefined' && rewards && rewards.bell) rewards.bell(392, 0, .05, 2.4); else sfx('ding', .5, .6); } // the bell he hung there, or, before he has it, a far one
  function run(dt) { o.t += dt; const d = dist();
    if (o.plan.length) o.plan.shift()(); else if (o.jobs.length) { for (let i = 0; i < 3 && o.jobs.length; i++) o.jobs.shift()(); g.setDrawRange(0, o.used); } mesh.visible = o.used > 0 && o.gone < 1;
    if (o.bellAt < 0 && d < SEE && !state.falling) o.bellAt = o.t + (d < 15 ? 1.1 : .25); if (o.bellAt > 0 && o.t >= o.bellAt) { o.bellAt = 0; ring(); if (o.full) toast('The drill is full and has stopped. Empty it when you pass.', 5000); }
    if (!o.meet && !o.asked && o.bellAt === 0) o.asked = 1;
    const seen = hero.grounded && d < 34; if (seen) o.near += dt * (o.piles.some(p => Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) < 7.5) ? 4 : 1); // soon once he has walked up to them, in a while if he never does
    // off to the stockpile, one after another
    if ((o.near > STAY || o.t > 40) && !o.jobs.length && !o.plan.length && !o.go) { o.go = o.t; let i = 0; for (const p of o.piles) for (let j = p.items.length - 1; j >= 0; j--) if (p.items[j].off >= 0) o.live.push({ it: p.items[j], at: o.t + i++ * .13, p }); }
    if (o.go) { for (let i = o.live.length - 1; i >= 0; i--) { const L = o.live[i], u = (o.t - L.at) / .62; if (u < 0) continue; const it = L.it; stockAt(v2); const k = clamp(u), e = k * k * (3 - 2 * k) * .5 + k * .5, s = it.s * (1 - .45 * smooth(.6, 1, k)); v2.set(lerp(it.p.x, v2.x, e), lerp(it.p.y, v2.y, e) + Math.sin(k * Math.PI) * 1.25, lerp(it.p.z, v2.z, e)); q1.setFromEuler(e1.set(k * 5 + it.i, k * 3, 0)).multiply(it.q); put(it.off, it.r, v2, q1, k >= 1 ? 0 : s, false); if (k >= 1) { o.live.splice(i, 1); const st = stations.find(q => q.id === 'stock'); if (st) st.pop = 1; if (d < 26) sfx('clink', 1.1 + (it.i % 4) * .08, .22); } }
      if (!o.live.length) { o.gone += dt / .4; const k = 1 - smooth(0, 1, o.gone); for (const p of o.piles) put(p.off, board, v1.set(p.x, p.y - .01 - .16 * (1 - k), p.z), q1.setFromEuler(e1.set(0, p.ry, 0)), Math.max(.001, BIG * (.4 + .6 * k)), false); if (o.gone >= 1) end(); } } }
  function end() { wipe(); o.on = 0; o.go = 0; o.asked = 0; }

  tick.push((t, dt) => { if (ready < 6 && ++ready === 6) { mesh.visible = false; } if (!S || !state.play) { if (o.on || o.meet) { o.meet = null; if (R) R.air = false; end(); } return; }
    if (o.S !== S) { o.S = S; o.meet = null; end(); leave(); o.skipped = 0; }
    const d = dist(), b = S.barge; if (b) { if (b.mode === 'back' && sum(b.items || {}) && !b.order) o.cargo = { ...b.items }; else if (o.cargo && b.mode === 'home') { if (d > SEE) for (const k in o.cargo) o.barge[k] = (o.barge[k] || 0) + o.cargo[k]; else if (o.base) for (const k in o.cargo) o.base[k] = (o.base[k] || 0) + o.cargo[k]; /* landed in front of him: cargo.js shows that */ o.cargo = null; } else if (b.mode === 'out' || b.mode === 'wait') o.cargo = null; }
    if (o.late > 0) { o.late -= dt; if (hero.grounded && griffin.mode === 'follow' && griffin.pos.distanceTo(hero.pos) < 3.4) { o.late = 0; griffin.greetT = Math.max(griffin.greetT || 0, 1.7); } }
    if (d > FAR) { if (!o.far) { o.far = 1; if (o.on) end(); if (o.meet) meetEnd(false); leave(); } o.out += dt; o.sent = 0; return void 0; }
    if (o.far && o.out > GONE) { // on the way in
      if (!o.on) { begin(); } if (!o.sent && d < SKYE && !o.plan.length) { o.sent = 1; if (d > 15 && canMeet()) { const L = o.piles.length ? ['goods', 'goods', 'edge'] : ['edge', 'near']; if (o.bars > 2) L.push('bars'); let how = L[Math.floor(Math.random() * L.length)]; if (how === o.last && L.length > 1) how = L[(L.indexOf(how) + 1 + (L[0] === L[1] ? 1 : 0)) % L.length]; meetStart(how); } }
      if (d < SEE && o.sent) { o.far = 0; o.out = 0; } }
    else if (d < SEE) { o.far = 0; if (o.out) o.out = 0; }
    if (o.on) run(dt); });
  o.mesh = mesh; o.spot = spot; o.begin = begin; o.dist = dist; o.meetStart = meetStart; return o;
})();
