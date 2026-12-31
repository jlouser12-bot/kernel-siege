/* camp.js: a fall puts him back near where he was (switch HELD.campkeep).
   The place a fall wakes him at (lastCamp in game.js) was only kept in memory, so after every page load a fall high up woke him at home.
   Here it is kept in the save. The old rule still comes first: the last cable end, rest ring or drum landing, if it is near enough.
   Only when that gives nothing does he wake at the nearest place he has really been: an open cable end, a rest ring or a lit brazier
   within 120 m of where he last stood and no more than 5 m above it. If this sky has none, one a little higher or further on this sky
   (25 m up, 170 m away), then one on the sky below, then home.
   He faces the light over his dropped ore. Nothing here touches what he carries, owns or drops: dropBundle and updateBundle are as they were.
   Save: S.camp = { p: [x, y, z], r: 1 for a ring, s: a Shoals camp, f: the last twenty falls, numbers only }. An older build leaves it alone.
   S.camp.f rows: [how, x, y, z] with x, y, z where he last stood. how: 0 not known, 1 jumped, 2 jumped then wings, 3 walked or slid off,
   4 walked off then wings, 5 off a cable, 6 off a drum, 7 off Skye, 8 off ice or a chute, 9 off the skiff, 10 off a ray, grapple or other ride. */
const campKeep = window.HELD && window.HELD.campkeep ? (() => {
  const REACH = 120, FAR = 170, UP = 5, SKY = 35, KEEP = 20, BASE = /^(main|east|spire|reef1|belt1|crest1|frost1|ruin1|ember1|quiet1)$/;
  const h2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), far2 = c => c.ring ? 110 : 45, r2 = v => +v.toFixed(2);

  /* ---------- which places count ---------- */
  const isleAt = p => { let best = '', bd = 1e9; for (const id in ISLES) { const I = ISLES[id], d = h2(I, p); if (d < I.R * 1.2 && Math.abs(p.y - I.y) < 14 && d < bd) { bd = d; best = id; } } return best; };
  const been = id => { if (!id) return false; if ((S.proj && S.proj.been && S.proj.been[id]) || S.seen[id]) return true; if (id === 'main') return true; const m = BASE.test(id) && /^[a-z]+/.exec(id); return !!(m && S.stats[m[0]]); };
  const inRock = (x, y, z) => colliders.some(c => y < c.y1 && y + 1.2 > c.y0 && Math.hypot(x - c.x, z - c.z) < c.r + .3);
  /* the ground there, or null: it must be flat enough to stand on, near the height it should have, and not inside anything */
  const ground = (x, y, z) => { const g = groundAt(x, z, y + 1.4); if (!(Math.abs(g - y) < 1.4) || inRock(x, g, z)) return null; for (const [a, b] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) if (Math.abs(groundAt(x + a, z + b, g + 1.4) - g) > 1.1) return null; return g; };
  const beside = (q, tx, tz) => { const a0 = Math.atan2(tx - q.x, tz - q.z); for (const d of [1.3, 1.9]) for (const t of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 3.14]) { const x = q.x + Math.sin(a0 + t) * d, z = q.z + Math.cos(a0 + t) * d, g = ground(x, q.y, z); if (g !== null) return V3(x, g, z); } return null; };
  const south = [['crests3', -3.5, 3], ['crests6', -4.5, -2.5], ['crests7', -7, 6]]; // the rest rings of the south road (roads.js keeps that list to itself)
  function rings() { const out = []; for (const m of [typeof road !== 'undefined' && road, typeof roadN !== 'undefined' && roadN, typeof frostRoad !== 'undefined' && frostRoad, typeof L6 !== 'undefined' && L6]) if (m && m.rings) out.push(...m.rings);
    for (const [id, x, z] of south) { const I = ISLES[id]; if (I) out.push({ x: I.x + x, y: I.y + I.local(x, z), z: I.z + z }); } return out; }
  function places() { const out = []; for (const s of stations) if (/^zip-?1$/.test(s.id) && !(s.hidden && s.hidden())) out.push({ x: s.x, y: s.y, z: s.z, kind: 'cable' });
    for (const r of rings()) out.push({ x: r.x, y: r.y, z: r.z, kind: 'ring' }); for (const b of fires) if (b.lit && b.warm !== false) out.push({ x: b.x, y: b.y, z: b.z, kind: 'fire' }); return out; }
  const WORDS = { cable: 'at the cable', ring: 'in the rest ring', fire: 'by the brazier', home: 'at the workshop', near: 'close by', beside: 'beside the rest ring' };
  const kindOf = p => { for (const q of places()) if (h2(q, p) < (q.kind === 'ring' ? 1.2 : 3) && Math.abs(q.y - p.y) < 3) return q.kind; return 'near'; };

  const skyOf = id => { const m = /^(reef|belt|crest|frost|ruin|ember|quiet)/.exec(id); return m ? m[1] : 'home'; };
  function choose() {
    if (lastCamp && h2(lastCamp, safe) < far2(lastCamp)) return { p: lastCamp.clone(), kind: kindOf(lastCamp) }; // today's rule, untouched
    const here = isleAt(safe), sky = skyOf(here), home = { p: HOME.clone(), kind: 'home' }; if (here === 'main') return home;
    /* in this order: this sky and no higher than he fell from; this sky a little higher or further, if he has been there; the sky below; home */
    const list = []; for (const q of places()) { const d = h2(q, safe), dy = q.y - safe.y; if (d > FAR || dy > SKY - 10) continue; const near = d <= REACH && dy <= UP, other = dy < -SKY || skyOf(isleAt(q)) !== sky; if (!near && other || dy < -75) continue; list.push({ q, c: d + 2 * Math.abs(dy) + (other ? 1000 : near ? 0 : 500) }); }
    const dh = h2(HOME, safe); if (dh < REACH && Math.abs(safe.y - HOME.y) < SKY) list.push({ q: null, c: dh + 2 * Math.abs(safe.y - HOME.y) });
    list.sort((a, b) => a.c - b.c);
    for (const { q } of list) { if (!q) return home; const id = isleAt(q); if (id !== here && !been(id)) continue; const I = ISLES[id]; if (q.kind === 'ring') { const g = ground(q.x, q.y, q.z); if (g !== null) return { p: V3(q.x, g, q.z), kind: 'ring' }; } const p = I && beside(q, I.x, I.z); if (p) return { p, kind: q.kind }; }
    return home;
  }

  /* ---------- a waking place a fall cannot follow from ---------- */
  const DIR = Array.from({ length: 16 }, (_, i) => [Math.sin(i * Math.PI / 8), Math.cos(i * Math.PI / 8)]), ROOM = 3.4;
  /* how far solid ground goes that way, step by step, at most max metres. A step he could not walk down safely ends it */
  const reach = (x, y, z, a, b, max) => { let g = y, d = .5; for (; d <= max; d += .5) { const n = groundAt(x + a * d, z + b * d, g + 1.2); if (n < g - 1.6) return d - .5; g = n; } return max; };
  const room = (x, y, z, max = ROOM) => { let m = max; for (const [a, b] of DIR) { m = Math.min(m, reach(x, y, z, a, b, max)); if (m <= .5) break; } return m; };
  /* at least three metres from any edge: the same place if it has that, else the nearest spot that does, else the roomiest near it */
  function inland(p) { let best = p, bm = room(p.x, p.y, p.z); if (bm >= ROOM) return p; for (let d = 1; d <= 9; d += 1) for (let i = 0; i < 16; i++) { const x = p.x + DIR[i][0] * d, z = p.z + DIR[i][1] * d; if (reach(p.x, p.y, p.z, DIR[i][0], DIR[i][1], d) < d) continue; const g = ground(x, p.y, z); if (g === null) continue; const m = room(x, g, z); if (m > bm + .2) { bm = m; best = V3(x, g, z); if (m >= ROOM) return best; } } return best; }
  /* he looks along the longest stretch of ground. If his ore lies on this ground, or there is a good walk toward it, he looks at that */
  function face(p, b) { const w = (a, c) => reach(p.x, p.y, p.z, a, c, 14); if (b) { const d = h2(b, p); if (d > .8) { const a = (b.x - p.x) / d, c = (b.z - p.z) / d; if (w(a, c) >= Math.min(d, 7)) return Math.atan2(a, c); } }
    const I = ISLES[isleAt(p)]; let yaw = 2.2, bs = -1; for (const [a, c] of DIR) { let k = w(a, c); if (I) { const d = h2(I, p); if (d > 1) k += 2.5 * (a * (I.x - p.x) + c * (I.z - p.z)) / d; } if (inRock(p.x + a * 1.6, p.y, p.z + c * 1.6)) k -= 6; if (k > bs) { bs = k; yaw = Math.atan2(a, c); } } return yaw; }

  /* ---------- waking: called by main.js in place of its own line ---------- */
  function wake() {
    const w = choose(), b = S.bundle; { const q = inland(w.p); if (w.kind === 'ring' && h2(q, w.p) > 1.2) w.kind = 'beside'; w.p = q; } let ore = ''; const up = b && !(Math.abs(b.y - w.p.y) < SKY + 10 && h2(b, w.p) < 260);
    const yaw = face(w.p, up ? null : b); if (b && !up) { state.camPitch = clamp((w.p.y - b.y) * .01 + .16, -.05, .35); }
    if (state.lost) ore = up ? ' Your ore is where you last stood, under the light.' : ' Your ore is under the light.'; else if (b) ore = ' Your dropped ore is still under the light.';
    stickT = REST; held = null;
    return { p: w.p, yaw, kind: w.kind, text: `You fell. You came round ${WORDS[w.kind]}.${ore}` };
  }

  /* ---------- keeping the place in the save ---------- */
  const rec = () => S.camp && typeof S.camp === 'object' ? S.camp : (S.camp = {}); let kept = '', last = null;
  const keyOf = c => c ? `${r2(c.x)},${r2(c.y)},${r2(c.z)},${c.ring ? 1 : 0},${c.sh || ''}` : '';
  function restore() { lastCamp = null; kept = ''; const c = S.camp, p = c && c.p; if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) return;
    if (c.s && !(window.SH && SH.open())) return; const g = groundAt(p[0], p[2], p[1] + 1.4); if (!(Math.abs(g - p[1]) < 1.6)) return; /* no ground there any more */
    lastCamp = V3(p[0], g, p[2]); if (c.r) lastCamp.ring = 1; if (c.s) lastCamp.sh = c.s; kept = keyOf(lastCamp); }
  const start0 = startGame; startGame = function () { const r = start0.apply(this, arguments); restore(); air = 0; return r; };

  /* ---------- how he came to fall: numbers only, for the next plan ---------- */
  let air = 0, wings = false, was = false, rideT = -9, rideK = 0;
  const riding = () => state.zip ? 5 : state.launch ? 6 : state.ride ? 7 : state.frostMove ? 8 : state.skiff ? 9 : state.rayRide || state.grapple ? 10 : 0;
  function watch(t) {
    if (state.falling) { if (!was) { was = true; const f = rec().f || (S.camp.f = []); f.push([air ? (air < 5 && wings ? air + 1 : air) : 0, Math.round(safe.x), Math.round(safe.y), Math.round(safe.z)]); while (f.length > KEEP) f.shift(); Save.dirty = true; } return; }
    was = false; const k = riding(); if (k) { rideT = t; rideK = k; air = k; wings = false; return; }
    if (hero.grounded) { air = 0; wings = false; return; } if (!air) { air = t - rideT < .4 ? rideK : hero.vel.y > 2.5 ? 1 : 3; wings = false; } if (hero.glide > .5) wings = true;
  }

  /* ---------- the light over dropped ore: a dark post with a lantern and a striped pennant, read by its shape on snow and by its lamp at night ---------- */
  const flag = (() => {
    const wood = C('#4a3038'), iron = C('#2b2a3a'), ink = C('#33398a'), cream = C('#fff1cf'), brass = C('#d9a441'), H = 6.6, B = [], F = [];
    B.push(paint(move(rough(ICO(.42, 1), .16, 2, 3), 0, .33, 0, 0, 0, 0, 1.05, .82, 1), grad('#7d4a34', '#d29a63', 0, .75)), paint(move(TOR(.17, .045, 6, 12), 0, .68, 0, Math.PI / 2), C('#f2dcbc')), paint(move(new T.ConeGeometry(.2, .24, 9), 0, .8, 0, Math.PI), grad('#a86a44', '#d29a63', .7, .95)));
    B.push(paint(move(CYL(.055, .085, H, 8), .5, H / 2 - .1, -.12, .012, 0, .02), wood), paint(move(CYL(.13, .17, .3, 8), .5, .1, -.12), iron)); for (const y of [1.6, 3.2, 4.8]) B.push(paint(move(TOR(.085, .03, 6, 10), .5, y, -.12, Math.PI / 2), brass));
    for (let i = 0; i < 5; i++) { const a = i * 1.257; B.push(paint(move(rough(ICO(.16, 0), .2, 2, 40 + i), .5 + Math.cos(a) * .24, .04, -.12 + Math.sin(a) * .24, 0, a, 0, 1, .7, 1), C('#6f6a80'))); }
    // everything below turns together about the post's top, which is this shape's own origin
    F.push(paint(move(CYL(.045, .045, 1.95, 7), .42, 0, 0, 0, 0, Math.PI / 2), wood), paint(move(ICO(.09, 1), 1.42, 0, 0), brass), paint(move(ICO(.1, 1), 0, .1, 0), brass), paint(move(CYL(.025, .025, .55, 5), .25, -.18, 0, 0, 0, -.95), wood));
    const L = V3(-.5, -.86, 0), Q = 1.45, f = (g, y, rx = 0, x = 0, z = 0) => move(g, L.x + x * Q, L.y + y * Q, z * Q, rx, 0, 0, Q);
    F.push(paint(move(CYL(.014, .014, .3, 5), L.x, -.14, 0), iron), paint(f(TOR(.07, .02, 6, 10), .37), iron), paint(f(new T.ConeGeometry(.31, .22, 6), .22), iron), paint(f(CYL(.22, .24, .07, 6), -.31), iron), paint(f(CYL(.15, .19, .46, 6), -.05), C('#ffd98a'), 1.6)); for (let i = 0; i < 6; i++) { const a = i * 1.047; F.push(paint(f(CYL(.02, .02, .5, 4), -.05, 0, Math.sin(a) * .2, Math.cos(a) * .2), iron)); }
    // the pennant: a long tail cut to two points, dark with pale arrow bars pointing down at the ore. Its rows are bent to the bars' own shape, so their edges are clean
    const NX = 6, NY = 16, W = 1.12, LEN = 2.7, g = new T.BoxGeometry(W, LEN, .035, NX, NY), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = .5 - p.getY(i) / LEN, k = smooth(0, .22, u), cut = smooth(.72, 1, u), ax = 1 - Math.abs(x) / (W / 2); p.setXYZ(i, x * (1 - u * .1) + .78, -.06 - u * (LEN - .3) - ax * .3 * k * (1 - cut * 2.4), p.getZ(i) + Math.sin(u * 4.4) * .12 * (.25 + u)); }
    const rows = g.toNonIndexed(), rp = rows.attributes.position, src = new T.BoxGeometry(W, LEN, .035, NX, NY).toNonIndexed().attributes.position, bar = r => r === 4 || r === 5 || r === 8 || r === 9; rows.computeVertexNormals(); let row = 0;
    F.push(paint(rows, (v, c, i) => { if (i % 3 === 0) row = Math.floor((.5 - (src.getY(i) + src.getY(i + 1) + src.getY(i + 2)) / 3 / LEN) * NY); return c.copy(bar(row) ? cream : ink); }));
    bundleMesh.geometry.dispose(); bundleMesh.geometry = merge(B); bundleMesh.castShadow = true; const m = new T.Mesh(merge(F), MAT.prop); m.position.set(.5 + .1, H - .15, -.12); m.name = 'campFlag'; bundleMesh.add(m); m.rotation.order = 'YXZ'; let ry = 0, seen = false;
    return t => { if (!bundleMesh.visible) { seen = false; return; } const c = camera.position, want = Math.atan2(c.x - bundleMesh.position.x, c.z - bundleMesh.position.z); if (!seen) { seen = true; ry = want; } let d = want + Math.sin(t * .37) * .28 - ry; d = Math.atan2(Math.sin(d), Math.cos(d)); ry += d * .03; /* it swings slowly round like a weathervane, so its flat side is what he sees */
      m.rotation.set(Math.sin(t * 1.35) * .05, ry, Math.sin(t * 1.05 + 1) * .045); m.position.y = H - .15 + Math.sin(t * 1.6) * .05; };
  })();

  tick.push(t => { if (!S) return; flag(t); if (!state.play) return; watch(t); const k = keyOf(lastCamp); if (lastCamp && k !== kept) { const drift = lastCamp === last; /* the same place, moving: a deck that travels. Written along, but not a reason to save */ last = lastCamp; kept = k; const c = rec(); c.p = [r2(lastCamp.x), r2(lastCamp.y), r2(lastCamp.z)]; if (lastCamp.ring) c.r = 1; else delete c.r; if (lastCamp.sh) c.s = lastCamp.sh; else delete c.s; if (!drift) Save.dirty = true; } });
  /* He may still be holding the stick from before the fall. It rests until he lets go of it once, or for a second and a half.
     If he is still holding that same push after that, he walks, but it stops short of an edge until he lets go or steers anew. (Called from step in main.js, x and z are the way he would go.) */
  const REST = 1.5; let stickT = 0, held = null;
  const hold = (x, z, dt) => { if (stickT <= 0 && !held) return false; const m = Math.hypot(x, z); if (m < .15) { stickT = 0; held = null; return false; }
    if (!held) held = { x, z, c: state.camYaw, t: 0 }; if (Math.hypot(x - held.x, z - held.z) > .5 || Math.abs(state.camYaw - held.c) > .6 || hero.vel.y > 2.5 || held.t > 10) { if (stickT > 0) { stickT -= dt; return true; } held = null; return false; } /* he steers, looks round, jumps or has walked on for ten seconds: he means it */
    if (stickT > 0) { stickT -= dt; return true; } const p = hero.pos, c = Math.cos(state.camYaw), s = Math.sin(state.camYaw); if (hero.grounded && reach(p.x, p.y, p.z, (x * c + z * s) / m, (z * c - x * s) / m, 3) < 3) return true; held.t += dt; return false; };
  return { wake, choose, places, restore, hold, room, inland, face };
})() : null;
