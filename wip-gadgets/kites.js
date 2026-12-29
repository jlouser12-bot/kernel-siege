/* ---------- kite posts: a tow out from home to places he has already reached ----------
   Josh, 2026-12-29 15:23 ET: far parts of the map are easy to come home from (he glides) and hard to get out to. He wants
   something "halfway to the Griffin" that "lets me get far out without going back up all these mountains".
   What it is:
     - Pack menu, "Plant a kite post here": a post with a small kite goes into the ground where he stands (any island he stands on).
       Standing at one of his posts, the same row takes it up again.
     - The kite mast in the home yard: stand at it, LOOK toward a post, press X. A big kite lifts him off and tows him there
       in a high arc, sets him down beside the post. No steering, no letting go.
     - Second tier: more posts, a faster kite, and every post can send him on to another post or home, the same way.
   The mobility rule this keeps: a kite only ever goes to a post, and a post only stands where his own feet have stood. He cannot
   let go on the way, so nothing along the line is reachable. It carries him over no gate he has not already opened himself.
   The First flame of the Lantern deeps does not survive a tow (roads.js eats it by distance flown; it is also put out here). */
const KITE = {
  upgrades: [
    { id: 'n_kite1', track: 'network', name: 'Kite posts', desc: 'A tow kite at home and two posts to plant wherever you have got to (pack menu). Stand at the kite mast in your yard, look toward a post, and the kite carries you out to it.', mats: { stormsilver: 6, steel: 6, frostwool: 0, gear: 2 }, fx: { kite: 1 } },
    { id: 'n_kite2', track: 'network', name: 'Storm kite', desc: 'A bigger kite on a stormsilver line. Four posts, a faster tow, and every post can send you on to another post or back home.', mats: { cloudsteel: 6, prism: 3, stormsilver: 6 }, needs: 'n_kite1', fx: { kite: 2 } },
  ], after: 'n_drum2',
  posts: [0, 2, 4],
  speed: [0, 40, 56],     // m/s at full tow
  gap: 30,                // posts stand at least this far apart, and this far from the mast
  yard: [[-6.5, -9], [10.5, 4.5], [-9, 3], [12, -9], [-3, 12], [14, 10], [-14, -4], [6, -20], [-12, 14], [18, -2], [0, 16], [-18, 8], [8, 20]], // home island spots tried for the mast, first clear one wins (local to the home island)
};
{ for (const u of KITE.upgrades) { delete u.mats.frostwool; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === (u.needs || KITE.after)); if (at < 0) at = UPGRADES.findIndex(x => x.id === 'n_cable4'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } } }

const kites = (() => {
  const tier = () => ST.kite || 0, posts = () => S.kites || (S.kites = []);
  const SKY = [['crest', 'the crystal heights'], ['frost', 'the frost crown'], ['belt', 'the storm belt'], ['reef', 'the canyon reefs'], ['ruin', 'the old houses'], ['ember', 'the ember sky'], ['quiet', 'the quiet sky'], ['wreck', 'the wrecks']];
  const skyOf = k => { for (const [p, n] of SKY) if (k && k.startsWith(p)) return n; return 'the home isles'; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const compass = (dx, dz) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(dx, -dz) / .7854 + 8) % 8];

  /* ----- models ----- */
  const red = C('#d8433a'), cream = C('#f6ecd8'), wood = C('#6d4440'), dark = C('#3d3346'), brass = C('#d9a441');
  // a diamond kite, flat in x/y with its nose up: two-tone quarters, cross spars, a tail of bows
  function kiteGeo(s) {
    const P = [], tri = (a, b, c, col) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3)); g.computeVertexNormals(); P.push(paint(g, col, .12)); };
    const top = [0, 1.25 * s, 0], bot = [0, -1.6 * s, 0], L = [-1 * s, .25 * s, 0], R = [1 * s, .25 * s, 0], mid = [0, .25 * s, .16 * s];
    tri(top, L, mid, red); tri(top, mid, R, cream); tri(L, bot, mid, cream); tri(mid, bot, R, red);
    P.push(paint(move(CYL(.03 * s, .03 * s, 2.85 * s, 5), 0, -.18 * s, .1 * s), wood), paint(move(CYL(.03 * s, .03 * s, 2 * s, 5), 0, .25 * s, .1 * s, 0, 0, 1.5708), wood));
    for (let i = 0; i < 4; i++) { const y = -1.6 * s - .55 * s * (i + 1); P.push(paint(move(new T.BoxGeometry(.5 * s, .16 * s, .03), 0, y, 0, 0, 0, (i % 2 ? .5 : -.5)), i % 2 ? cream : red, .12), paint(move(CYL(.012, .012, .55 * s, 4), 0, y + .28 * s, 0), dark)); }
    return merge(P);
  }
  const bigGeo = kiteGeo(1.5), smallGeo = kiteGeo(.42);
  const postGeo = merge([paint(move(CYL(.07, .1, 3.2, 6), 0, 1.6, 0), wood), paint(move(CYL(.24, .28, .2, 8), 0, .1, 0), dark), paint(move(CYL(.2, .2, .26, 8), 0, .9, .16, 1.5708), brass, .15), paint(move(TOR(.21, .03, 5, 14), 0, .9, .03), dark), paint(move(TOR(.21, .03, 5, 14), 0, .9, .29), dark), paint(move(new T.BoxGeometry(.5, .08, .08), 0, 3.15, 0), wood), paint(move(ICO(.09, 0), 0, 3.3, 0), brass, .4)]);
  const mastGeo = merge([paint(move(CYL(.11, .16, 5.2, 8), 0, 2.6, 0), wood), paint(move(CYL(.6, .7, .24, 10), 0, .12, 0), dark), paint(move(CYL(.42, .42, .5, 10), 0, 1.1, .3, 1.5708), brass, .15), paint(move(TOR(.44, .05, 6, 18), 0, 1.1, .04), dark), paint(move(TOR(.44, .05, 6, 18), 0, 1.1, .56), dark), paint(move(CYL(.03, .03, .7, 5), .45, 1.1, .7, 0, 0, 1.5708), dark), paint(move(ICO(.08, 0), .8, 1.1, .7), brass, .3),
    paint(move(new T.BoxGeometry(1.5, .1, .1), 0, 5.1, 0), wood), paint(move(new T.BoxGeometry(.1, .1, 1.1), 0, 4.6, .5), wood), paint(move(ICO(.13, 0), 0, 5.35, 0), brass, .5)]);
  const lineMat = new T.LineBasicMaterial({ color: '#f6ecd8', fog: false });
  const mkLine = n => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); const l = new T.Line(g, lineMat); l.frustumCulled = false; scene.add(l); return l; };

  /* ----- the mast at home ----- */
  const mast = { x: 0, y: 0, z: 0, ok: false };
  { for (const [lx, lz] of KITE.yard) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100 || [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([u, v]) => Math.abs(main.at(x + u, z + v) - y) > .7)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 3) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.2) || Math.hypot(HOME.x - x, HOME.z - z) < 4) continue; Object.assign(mast, { x, y, z, ok: true }); break; }
    if (!mast.ok) { const x = main.x + KITE.yard[0][0], z = main.z + KITE.yard[0][1]; Object.assign(mast, { x, y: main.at(x, z), z, ok: true }); } }
  const mastM = new T.Mesh(mastGeo, MAT.prop); mastM.castShadow = true; mastM.position.set(mast.x, mast.y, mast.z); mastM.visible = false; scene.add(mastM);
  const docked = new T.Mesh(bigGeo, MAT.prop); docked.castShadow = true; docked.visible = false; scene.add(docked);   // the big kite, flying on a short line over the mast while it waits
  const mastCol = { x: mast.x, z: mast.z, r: .35, y0: mast.y - 1, y1: mast.y - 6 }; colliders.push(mastCol);
  const dockLine = mkLine(2);

  /* ----- choosing by looking ----- */
  // from where he stands, the place (post or home) nearest to where the camera looks, if it is within a quarter turn
  const HOMEPT = { home: true, get x() { return mast.x + 1.6; }, get y() { return mast.y; }, get z() { return mast.z + 1.2; }, k: 'main' };
  function pick(from) {
    const p = hero.pos, fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw); let best = null, bs = .55;
    for (const q of [...posts(), ...(from !== HOMEPT && tier() > 1 ? [HOMEPT] : [])]) { if (q === from) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d < 12) continue; const s = (dx * fx + dz * fz) / d; if (s > bs) { bs = s; best = q; } }
    return best;
  }
  const label = (q, from) => { const d = Math.round(Math.hypot(q.x - from.x, q.z - from.z) / 10) * 10; return q.home ? `home (${d} m)` : `your post on ${skyOf(q.k)} (${d} m ${compass(q.x - from.x, q.z - from.z)})`; };
  const prompt = from => { const n = posts().length; if (from === HOMEPT && !n) return 'Kite mast: plant a kite post somewhere first (pack menu)'; const q = pick(from); return q ? `Ride the kite to ${label(q, from)}` : from === HOMEPT ? `Kite mast: look toward one of your ${n > 1 ? n + ' posts' : 'post'} to choose it` : tier() > 1 ? 'Kite post: look toward home or another post to ride there' : 'Kite post: the kite at home flies out to here'; };
  stations.push({ id: 'kitemast', name: 'Kite mast', x: mast.x, z: mast.z, y: mast.y, r: 2.6, hidden: () => !tier() || !!ride, prompt: () => prompt(HOMEPT), use: () => { const q = pick(HOMEPT); if (q) start(HOMEPT, q); else toast(posts().length ? 'Look toward one of your kite posts, then press again. The beam shows which one.' : 'Plant a kite post first: open the pack menu wherever you want to come back to.', 5000); } });
  // a tall thin beam over the chosen post, so he can see what he is choosing from far off (a shape in the sky, not a colour)
  const beam = new T.Mesh(merge([paint(move(CYL(.5, .5, 60, 6), 0, 34, 0), cream, 1.2), paint(move(new T.OctahedronGeometry(2.6, 0), 0, 68, 0), cream, 1.2)]), MAT.prop); beam.visible = false; beam.frustumCulled = false; scene.add(beam);

  /* ----- posts he has planted ----- */
  const built = []; let sig = '';
  function sync() { const L = posts(), s = JSON.stringify(L); if (s === sig) return; sig = s;
    while (built.length > L.length) { const b = built.pop(); scene.remove(b.m, b.k); stations.splice(stations.indexOf(b.st), 1); colliders.splice(colliders.indexOf(b.col), 1); }
    L.forEach((q, i) => { let b = built[i]; if (!b) { b = built[i] = { m: new T.Mesh(postGeo, MAT.prop), k: new T.Mesh(smallGeo, MAT.prop), col: { x: 0, z: 0, r: .28, y0: 0, y1: 0 } }; b.m.castShadow = true; scene.add(b.m, b.k); colliders.push(b.col);
        b.st = { id: 'kitepost', name: 'Kite post', x: 0, z: 0, y: 0, r: 2.4, hidden: () => !tier() || !!ride, prompt: () => prompt(b.q), use: () => { if (tier() < 2) return toast('This post is where the kite from home sets you down. A storm kite could carry you on from here.', 5000); const t = pick(b.q); if (t) start(b.q, t); else toast('Look toward home or another post, then press again.', 4000); } }; stations.push(b.st); }
      b.q = q; b.m.position.set(q.x, q.y, q.z); b.m.rotation.y = q.x * .7 + q.z; b.st.x = b.col.x = q.x; b.st.z = b.col.z = q.z; b.st.y = q.y; b.col.y0 = q.y - 1; b.col.y1 = q.y + 3.2; });
  }
  const nearPost = () => posts().find(q => Math.hypot(q.x - hero.pos.x, q.z - hero.pos.z) < 2.6 && Math.abs(q.y - hero.pos.y) < 3);
  function plant() {
    if (!tier() || ride) return false; const p = hero.pos, near = nearPost();
    if (near) { posts().splice(posts().indexOf(near), 1); sfx('pick'); toast('Kite post taken up. It is back in your pack.', 3500); Save.dirty = true; Save.tick && Save.tick(true); return true; }
    if (!hero.grounded || state.zip || state.skiff || state.falling || state.launch || state.grapple) { toast('Stand on the ground to plant a kite post.'); return false; }
    if (posts().length >= KITE.posts[tier()]) { toast(`All ${KITE.posts[tier()]} of your kite posts are planted. Take one up first: stand at it and open the pack menu.`, 6000); return false; }
    const k = isleAt(p.x, p.z, p.y); if (!k) { toast('A kite post needs an island under it.'); return false; }
    if (typeof roadN !== 'undefined' && roadN.lane && roadN.lane(p)) { toast('The sinking air here would drag a kite down. Plant the post on still ground.', 4500); return false; }
    const x = p.x + Math.sin(hero.yaw) * 1.4, z = p.z + Math.cos(hero.yaw) * 1.4, y = groundAt(x, z, p.y + 1.2);
    if (Math.abs(y - p.y) > .9 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .6 && y < c.y1 && y > c.y0 - 2) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - x, s.z - z) < Math.min(s.r || 2, 2.2) + .6)) { toast('No room for a kite post here. Stand on open, level ground.'); return false; }
    if (Math.hypot(x - mast.x, z - mast.z) < KITE.gap || posts().some(q => Math.hypot(q.x - x, q.z - z) < KITE.gap)) { toast('Too close to the mast or to another of your posts. A kite needs room to fly.', 4500); return false; }
    const r = n => Math.round(n * 100) / 100; posts().push({ x: r(x), y: r(y), z: r(z), k }); sfx('drop'); sfx('ding', 1.2, .5); S.stats.kitePosts = (S.stats.kitePosts || 0) + 1; Save.dirty = true; Save.tick && Save.tick(true);
    toast(S.seen.kitePost ? `Kite post planted on ${skyOf(k)}.` : `Kite post planted on ${skyOf(k)}. The kite mast in your yard at home can carry you out to here now.`, 6000); S.seen.kitePost = 1; return true;
  }
  const packRow = close => { const near = S && nearPost(), n = posts().length, max = KITE.posts[tier()];
    return { img: 'n_kite1', html: near ? 'Take up this kite post' : 'Plant a kite post here', sub: near ? 'It goes back in your pack to plant somewhere else.' : `The kite at home can carry you out to wherever a post stands. ${n} of ${max} planted.`, act: () => { close(); plant(); } }; };

  /* ----- the ride ----- */
  let ride = null; const tow = new T.Mesh(bigGeo, MAT.prop); tow.castShadow = true; tow.visible = false; tow.frustumCulled = false; scene.add(tow); const towLine = mkLine(8);
  const A = V3(), B = V3(), tmp = V3(), tmp2 = V3(), hand = V3();
  // height of the line at u (0..1): climb early, arch over, come down late
  const pathY = (r, u) => r.ay + (r.by - r.ay) * smooth(0, r.climb, u) + r.h * Math.pow(Math.sin(Math.PI * u), .8);
  const pathAt = (r, u, out) => out.set(lerp(r.ax, r.bx, u), pathY(r, u), lerp(r.az, r.bz, u));
  const inRock = (x, y, z, skipA, skipB) => { for (const i of islands) { if (!i.group.visible || Math.abs(x - i.x) > i.R * 1.25 || Math.abs(z - i.z) > i.R * 1.25) continue; const h = i.at(x, z); if (h < -100) { if (Math.hypot(x - i.x, z - i.z) < i.R * 1.1 && y < i.y + 4 && y > i.y - i.R * 1.2) return true; continue; } if (y < h + 7 && y > h - i.R * 1.3) return true; } return false; };
  function route(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), r = { ax: a.x, ay: a.y + 1.2, az: a.z, bx: b.x, by: b.y + 1.2, bz: b.z, d, h: 0, climb: .35 };
    for (const h of [18, 30, 48, 70, 100, 140, 190]) for (const climb of [.35, .2, .6]) { r.h = Math.max(h, d * .06); r.climb = climb; let hit = false; for (let i = 3; i < 58 && !hit; i++) { const u = i / 60; hit = inRock(lerp(a.x, b.x, u), pathY(r, u), lerp(a.z, b.z, u)); } if (!hit) return r; }
    r.h = 190; r.climb = .2; r.blocked = true; return r;
  }
  function start(from, to) {
    if (ride || !hero.grounded || state.zip || state.skiff || state.falling || state.launch || state.grapple || state.ride) return false;
    const r = route(from, to); r.len = 0; let px = r.ax, py = r.ay, pz = r.az; for (let i = 1; i <= 60; i++) { pathAt(r, i / 60, tmp); r.len += Math.hypot(tmp.x - px, tmp.y - py, tmp.z - pz); px = tmp.x; py = tmp.y; pz = tmp.z; }
    r.s = 0; r.t = 0; r.v = 0; r.from = from; r.to = to; r.wind = .9; ride = state.kite = r; hero.vel.set(0, 0, 0); hero.yaw = Math.atan2(r.bx - r.ax, r.bz - r.az); sfx('zip', .7, .8); sfx('drop', 1.3, .5);
    if (typeof roadS !== 'undefined' && roadS.flame > 0) { roadS.flame = 0; toast('The wind of the tow puts the flame out.', 4000); }
    S.stats.kiteRides = (S.stats.kiteRides || 0) + 1; if (!S.seen.kiteRide) { S.seen.kiteRide = 1; Save.dirty = true; toast('Hold on. The kite knows the way.', 4000); } return true;
  }
  // called from main.js step() while state.kite is set: he is carried, nothing he presses changes it
  function fly(dt) {
    const r = ride, p = hero.pos; if (!r) { state.kite = null; return false; } r.t += dt; hero.grounded = false; hero.glide = 0; hero.wantGlide = false; hero.vel.set(0, 0, 0);
    if (r.wind > 0) { r.wind -= dt; p.x = lerp(p.x, r.ax, 1 - Math.exp(-6 * dt)); p.z = lerp(p.z, r.az, 1 - Math.exp(-6 * dt)); p.y = Math.max(p.y, r.from.y) + (r.wind < .25 ? dt * 3 : 0); return true; } // the kite goes up first and the line comes taut
    const vmax = KITE.speed[tier()] || 40, left = r.len - r.s, want = Math.min(vmax, 6 + left * 1.1, 6 + r.s * 2.2 + r.v); r.v += (want - r.v) * (1 - Math.exp(-2.2 * dt)); r.s = Math.min(r.len, r.s + Math.max(r.v, 5) * dt);
    const u = r.s / r.len; pathAt(r, u, tmp); p.copy(tmp); if (typeof look !== 'undefined') look.y = lerp(look.y, p.y, 1 - Math.exp(-18 * dt)); /* the camera keeps up on the steep climb */ hero.vel.set((r.bx - r.ax) / r.len * r.v, 0, (r.bz - r.az) / r.len * r.v);
    if (u >= 1) { const x = r.to.x + (r.to.home ? 0 : Math.sin(hero.yaw + 2.6) * 1.5), z = r.to.z + (r.to.home ? 0 : Math.cos(hero.yaw + 2.6) * 1.5), g = groundAt(x, z, r.to.y + 2.5); p.set(x, g > -1000 ? g : r.to.y, z); hero.vel.set(0, 0, 0); hero.grounded = true; hero.squashV = -3.5; ride = state.kite = null; r.out = 1.2; fading = r; sfx('drop', .9); Save.dirty = true; }
    return true;
  }
  let fading = null, liftK = 0;
  tick.push((t, dt) => {
    if (!S || !state.play) return; sync(); const on = tier() > 0; mastM.visible = on; mastCol.y1 = on ? mast.y + 5 : mast.y - 6;
    for (const b of built) { const q = b.q, sway = Math.sin(t * 1.3 + q.x) * .5; b.m.visible = b.k.visible = on; b.k.position.set(q.x + sway * .6, q.y + 5.3 + Math.sin(t * 2 + q.z) * .25, q.z + 1.6 + Math.cos(t * .9 + q.x) * .4); b.k.rotation.set(-.5, t * .2 + q.x, sway * .3); }
    // the docked kite over the mast, and the beam over the post he is looking at
    const atMast = on && !ride && Math.hypot(hero.pos.x - mast.x, hero.pos.z - mast.z) < 3 && Math.abs(hero.pos.y - mast.y) < 3, atPost = on && !ride && tier() > 1 && posts().find(q => Math.hypot(q.x - hero.pos.x, q.z - hero.pos.z) < 2.6 && Math.abs(q.y - hero.pos.y) < 3);
    const tgt = atMast ? pick(HOMEPT) : atPost ? pick(atPost) : null; beam.visible = !!tgt; if (tgt) { beam.position.set(tgt.x, tgt.y, tgt.z); beam.rotation.y = t; const k = clamp(Math.hypot(tgt.x - hero.pos.x, tgt.z - hero.pos.z) / 160, .5, 3); beam.scale.set(k, 1 + k * .4, k); }
    const r = ride, show = on && !r && !fading; docked.visible = dockLine.visible = show; if (show) { docked.position.set(mast.x + Math.sin(t * .7) * .8, mast.y + 9 + Math.sin(t * 1.1) * .4, mast.z + 2.2 + Math.cos(t * .5) * .5); docked.rotation.set(-.45, Math.sin(t * .4) * .4, Math.sin(t * .9) * .12); const a = dockLine.geometry.attributes.position; a.setXYZ(0, mast.x, mast.y + 5.1, mast.z); a.setXYZ(1, docked.position.x, docked.position.y - .4, docked.position.z); a.needsUpdate = true; }
    // the tow kite: ahead of him and above, on a line with a little sag
    const f = r || fading; tow.visible = towLine.visible = !!f; if (!f) return;
    if (fading) { fading.out -= dt; if (fading.out <= 0) { fading = null; tow.visible = towLine.visible = false; return; } }
    const yaw = Math.atan2(f.bx - f.ax, f.bz - f.az), up = r ? (r.wind > 0 ? smooth(.9, 0, r.wind) : 1) : 1, away = fading ? (1.2 - fading.out) * 9 : 0, hx = hero.pos.x, hy = hero.pos.y, hz = hero.pos.z;
    tmp.set(hx + Math.sin(yaw) * (3.2 * up + away), hy + 2.2 + 5.2 * up + away * 1.6 + Math.sin(t * 2.4) * .25, hz + Math.cos(yaw) * (3.2 * up + away)); tow.position.lerp(tmp, r && r.t < .1 ? 1 : 1 - Math.exp(-9 * dt)); tow.rotation.set(-.55, yaw + Math.sin(t * 1.7) * .08, Math.sin(t * 2.1) * .1); tow.rotation.order = 'YXZ';
    hand.set(hx + Math.sin(yaw) * .15, hy + (r ? 2.15 : 1.5), hz + Math.cos(yaw) * .15); const a = towLine.geometry.attributes.position; for (let i = 0; i < 8; i++) { const k = i / 7; a.setXYZ(i, lerp(hand.x, tow.position.x, k), lerp(hand.y, tow.position.y - .3, k) - Math.sin(k * Math.PI) * .35, lerp(hand.z, tow.position.z, k)); } a.needsUpdate = true;
  });
  // the pose: both arms up on the bar, legs trailing with the speed
  const anim = hero.animate; hero.animate = function (t, dt) { anim.call(hero, t, dt); liftK = lerp(liftK, ride ? 1 : 0, 1 - Math.exp(-8 * dt)); if (liftK < .01) return; const k = liftK, sp = ride ? clamp(ride.v / 40) : 0, sw = Math.sin(t * 2.1) * .06;
    for (const [arm, s] of [[hero.aL, 1], [hero.aR, -1]]) { arm.rotation.x = lerp(arm.rotation.x, -3.0, k); arm.rotation.z = lerp(arm.rotation.z, s * .12, k); arm.low.rotation.x = lerp(arm.low.rotation.x, -.12, k); }
    for (const [leg, s] of [[hero.lL, 1], [hero.lR, -1]]) { leg.rotation.x = lerp(leg.rotation.x, .25 + sp * .55 + sw * s, k); if (leg.low) leg.low.rotation.x = lerp(leg.low.rotation.x, .35 + sp * .2, k); }
    if (hero.torso) hero.torso.rotation.x = lerp(hero.torso.rotation.x, .1 + sp * .22, k); hero.root.updateMatrixWorld(true); };
  function preview() { const g = new T.Group(), m = new T.Mesh(bigGeo, MAT.prop); m.scale.setScalar(.36); m.position.y = 1.05; m.rotation.set(-.2, .5, .1); g.add(m); const p = new T.Mesh(postGeo, MAT.prop); p.scale.setScalar(.3); p.position.set(-.55, 0, 0); g.add(p); return [g, .7, .45]; }
  return { fly, start, plant, packRow, preview, pick, route, mast, HOMEPT, posts, get ride() { return ride; } };
})();
