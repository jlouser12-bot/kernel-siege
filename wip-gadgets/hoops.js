/* ---------- wind hoops: a line of big soft rings to glide through, from one high island down to the next ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. He said the diving "feels really good", and
   that roads should be fun rather than hard, so this is a flying game with nothing to lose: no timer, wide rings, and a
   missed ring costs nothing.
   What it is: with the hoop caller, many islands of the crystal heights and higher have a small post with a horn at the
   edge that faces a lower neighbour. Press X there and a line of wide rings hangs in the air down to that neighbour, in a
   gentle sway. Jump, open the wings and glide through them; each one chimes a step higher and drifts away. Through every
   ring and down on the far island is a clean run, which pays a small purse once for that post and plants a pennant on it.
   A finished sky pays a little more. Only his own wings count (no griffin, cable, drum or wind stream).
   It adds no movement and no button, changes nothing about flying, hands out no ore.
   Draws: the posts (one instanced mesh, only those near him), and the rings of the one course he has called (one instanced
   mesh of at most 8). The next ring is read by its slow breathing, never by colour. No flash, no shake. */
const HOOPS = {
  upgrade: { id: 'a_hoops', track: 'air', name: 'Hoop caller', desc: 'A little horn that the wind answers. On many islands of the high skies a post stands at the edge: sound it and a line of rings hangs in the air down to the next island. Glide through them all for a clean run.', mats: { cloudsteel: 4, prism: 2, gear: 1 }, fx: { hoops: 1 } },
  after: 'a_log',
  from: 3,            // lowest sky band with posts (gkit.bandOf: 3 is the crystal heights)
  minR: 6,
  dist: [45, 150],    // the far island is this far away
  slope: [.16, .5],   // metres dropped per metre forward, so that any wings of these skies make it with room to spare
  radius: 4.6,        // ring radius; a pass is counted a little wider than that
  sway: 6,            // sideways sway of the line at its middle, metres
  purse: 40,          // coins for the first clean run from a post, times (band - 1)
  sky: 120,           // coins once every post of a sky has a clean run, times (band - 1)
  wait: 75,           // seconds the rings hang waiting for him to take off
};
{ const u = HOOPS.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === HOOPS.after); if (at < 0) at = UPGRADES.findIndex(x => x.id === 'a_storm'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const hoops = (() => {
  const on = () => (ST.hoops || 0) > 0, store = () => S.hoops || (S.hoops = {}), paid = () => S.hoopSky || (S.hoopSky = {}), K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const wood = C('#6d4440'), dark = C('#3d3346'), cream = C('#f6ecd8'), brass = C('#d9a441'), red = C('#d8433a'), rockC = C('#77707c');
  const SKY = ['the home isles', 'the canyon reefs', 'the storm belt', 'the crystal heights', 'the frost crown', 'the ruins', 'the high ruins', 'the quiet sky', 'the summit'];
  /* a post with a brass horn pointing out along the course; the same post with a pennant once the run is clean */
  const horn = () => [paint(move(CYL(.035, .05, 1.25, 6), 0, .62, 0), wood), paint(move(new T.ConeGeometry(.16, .42, 8, 1, true), 0, 1.2, .2, -1.5708), brass, .3), paint(move(CYL(.03, .03, .16, 5), 0, 1.2, -.05, 1.5708), brass, .3), ...[0, 1, 2].map(i => paint(move(rough(ICO(.15, 0), .2, 2, i), Math.sin(i * 2.1) * .26, .06, Math.cos(i * 2.1) * .26, 0, i, 0, 1, .6, 1), rockC))];
  const postGeo = merge(horn()), doneGeo = merge([...horn(), paint(move(CYL(.02, .02, .7, 5), 0, 1.6, 0), wood), paint(move(new T.ConeGeometry(.15, .4, 3), .2, 1.78, 0, 0, 0, -1.5708, 1, 1, .12), red, .15), paint(move(ICO(.045, 0), 0, 1.97, 0), brass, .4)]);
  const sites = []; let posts = null, dones = null, rings = null; const dm = new T.Object3D(), q = new T.Quaternion(), zAxis = V3(0, 0, 1), v = V3();
  function init() { /* on the first frame of play: the sky files load after this one */
    const k = K(); if (!k) return; const keys = Object.keys(ISLES).filter(key => { const I = ISLES[key]; return I && !I.solo && I.group && I.R >= HOOPS.minR && k.bandOf(I.y) >= HOOPS.from; });
    for (const key of keys) { const A = ISLES[key]; let best = null, bs = 1e9;
      for (const kb in ISLES) { const B = ISLES[kb]; if (!B || B.solo || !B.group || kb === key || B.R < 5) continue; const d = Math.hypot(B.x - A.x, B.z - A.z) - A.R * .8; if (d < HOOPS.dist[0] || d > HOOPS.dist[1]) continue; const by = B.at(B.x, B.z), ty = (by > -100 ? by : B.y) + 5, sl = (A.y + 2 - ty) / d; if (sl < HOOPS.slope[0] || sl > HOOPS.slope[1]) continue; const sc = Math.abs(d - 85) + Math.abs(sl - .26) * 120; if (sc < bs) { bs = sc; best = [kb, B, ty]; } }
      if (!best) continue; const [kb, B, ty] = best, ux = (B.x - A.x) / Math.hypot(B.x - A.x, B.z - A.z), uz = (B.z - A.z) / Math.hypot(B.x - A.x, B.z - A.z);
      /* the post: the outermost good ground on the side facing the far island */
      let px = 0, pz = 0, py = -1e4; for (let r = A.R * .92; r > A.R * .3; r -= .6) { const x = A.x + ux * r, z = A.z + uz * r, y = A.at(x, z); if (y < -100 || Math.abs(y - A.y) > 7 || Math.abs(A.at(x - ux * 1.2, z - uz * 1.2) - y) > .7) continue; if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .9) || nodes.some(n => Math.hypot(n.x - x, n.z - z) < (n.r || 1) + 1.1 && Math.abs(n.y - y) < 4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.2 && Math.abs((s.y || 0) - y) < 6)) continue; px = x; pz = z; py = y; break; }
      if (py < -100) continue; const sx = px + ux * 3, sz = pz + uz * 3, sy = py + 2.5, ex = B.x, ez = B.z, len = Math.hypot(ex - sx, ez - sz), N = clamp(Math.round(len / 17), 4, 8), sway = Math.min(HOOPS.sway, len * .07) * (sites.length % 2 ? 1 : -1), pts = []; let ok = true;
      for (let i = 0; i < N; i++) { const t = (i + .75) / (N + .35), w = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2) * sway, x = lerp(sx, ex, t) - uz * w, z = lerp(sz, ez, t) + ux * w, y = lerp(sy, ty, t) - Math.sin(t * Math.PI) * 1.5; if (groundAt(x, z, y + 7) > y - 6.5) { ok = false; break; } pts.push(V3(x, y, z)); }
      if (!ok) continue; sites.push({ k: key, to: kb, band: k.bandOf(A.y), x: px, y: py, z: pz, yaw: Math.atan2(ux, uz), pts, ex, ez, ey: ty - 5, len }); }
    const mk = geo => { const m = new T.InstancedMesh(geo, MAT.prop, Math.max(1, sites.length)); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; }; posts = mk(postGeo); dones = mk(doneGeo);
    rings = new T.InstancedMesh(new T.TorusGeometry(HOOPS.radius, .13, 6, 40), new T.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: .82, depthWrite: false }), 8); rings.count = 0; rings.frustumCulled = false; scene.add(rings);
    sites.forEach(s => { s.st = { id: 'hoop', name: 'Hoop post', x: s.x, z: s.z, y: s.y, r: 1.6, hidden: () => !on() || !ISLES[s.k].group.visible || (run && run.s === s),
      prompt: () => (store()[s.k] === 'clean' ? 'Sound the horn again (a clean run is already yours here)' : store()[s.k] ? `Sound the horn (best so far: ${store()[s.k]} of ${s.pts.length})` : 'Sound the horn'),
      use: () => { run = { s, t: 0, air: false, got: 0, hit: s.pts.map(() => 0), bad: false }; sfx('wake', 1.2, .6); sfx('ding', .9, .4); if (!S.seen.hoopFirst) { S.seen.hoopFirst = 1; toast('The rings hang down to the next island. Jump, open your wings and glide through them. There is no hurry, and a missed ring costs nothing.', 8000); } } }; stations.push(s.st); }); }
  const inSky = b => sites.filter(s => s.band === b), left = b => inSky(b).filter(s => store()[s.k] !== 'clean').length;

  let run = null, inited = false, scan = 0; const hp = V3();
  const tainted = () => state.ride || state.zip || state.skiff || state.launch || (typeof streams !== 'undefined' && streams.inside);
  function end(landed) { const r = run, s = r.s, n = s.pts.length; run = null; rings.count = 0; if (!r.air) return;
    const far = ISLES[s.to], onFar = landed && far && Math.hypot(hero.pos.x - far.x, hero.pos.z - far.z) < far.R * 1.25;
    if (r.bad) return toast('Only your own wings count for the rings.', 3500);
    if (r.got >= n && onFar) { if (store()[s.k] !== 'clean') { store()[s.k] = 'clean'; let pay = HOOPS.purse * Math.max(1, s.band - 1), msg = `A clean run: all ${n} rings. ${pay} coins.`; const l = left(s.band); if (!l && !paid()[s.band]) { paid()[s.band] = 1; const g = HOOPS.sky * Math.max(1, s.band - 1); pay += g; msg += ` And that is every post of ${SKY[s.band] || 'this sky'}: ${g} more.`; } else if (l) msg += ` ${l} post${l === 1 ? '' : 's'} in ${SKY[s.band] || 'this sky'} still to fly.`; S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; S.stats.hoops = (S.stats.hoops || 0) + 1; sfx('fanfare', 1, .6); sfx('coin', 1.2, .5); toast(msg, 6500); } else { sfx('ding', 1.5, .6); toast(`Another clean run: all ${n} rings.`, 3500); } scan = 0; return; }
    if (store()[s.k] !== 'clean' && r.got > (store()[s.k] || 0)) store()[s.k] = r.got; if (landed) toast(r.got >= n ? `All ${n} rings, but the run ends on the island they lead to. Sound the horn to fly it again.` : `${r.got} of ${n} rings. Sound the horn to fly it again.`, 4500); }

  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!inited) { inited = true; init(); } if (!posts) return;
    const o = on(); if (!o) { if (posts.count || dones.count) posts.count = dones.count = 0; if (run) { run = null; rings.count = 0; } return; }
    if ((scan -= dt) <= 0) { scan = .7; let a = 0, b = 0; for (const s of sites) { const I = ISLES[s.k]; if (!I.group.visible || Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z) > 260) continue; dm.position.set(s.x, s.y, s.z); dm.rotation.set(0, s.yaw, 0); dm.scale.setScalar(1); dm.updateMatrix(); if (store()[s.k] === 'clean') dones.setMatrixAt(b++, dm.matrix); else posts.setMatrixAt(a++, dm.matrix); } posts.count = a; dones.count = b; posts.instanceMatrix.needsUpdate = dones.instanceMatrix.needsUpdate = true; }
    if (!run) return; const r = run, s = r.s; r.t += dt;
    if (state.falling) return end(false);
    if (tainted()) r.bad = true;
    if (!r.air) { if (!hero.grounded) r.air = true; else if (r.t > HOOPS.wait || Math.hypot(hero.pos.x - s.x, hero.pos.z - s.z) > 30) return end(false); } else if (hero.grounded) return end(true); else if (r.t > 240) return end(false);
    hp.copy(hero.pos); hp.y += 1; let next = -1; for (let i = 0; i < s.pts.length; i++) if (!r.hit[i]) { next = i; break; }
    for (let i = 0; i < s.pts.length; i++) { const p = s.pts[i]; if (!r.hit[i] && r.air && hp.distanceTo(p) < HOOPS.radius + .7) { r.hit[i] = t; r.got++; sfx('ding', 1 + r.got * .12, .55); const k = K(); if (k) k.burst(hp.x, hp.y, hp.z, cream, 6, 1.4, .05, .8); }
      const a = s.pts[Math.max(0, i - 1)], b = s.pts[Math.min(s.pts.length - 1, i + 1)]; v.copy(b).sub(a).normalize(); q.setFromUnitVectors(zAxis, v); dm.position.copy(p); dm.quaternion.copy(q);
      const gone = r.hit[i] ? Math.min(1, (t - r.hit[i]) / .7) : 0, appear = smooth(i * .12, i * .12 + .5, r.t), breathe = i === next ? 1 + .05 * Math.sin(t * 2.4) : 1; dm.scale.setScalar(Math.max(.001, appear * breathe * (1 - gone) * (r.hit[i] ? 1 + gone * .25 : 1))); if (r.hit[i]) dm.position.y += gone * 1.2; dm.updateMatrix(); rings.setMatrixAt(i, dm.matrix); }
    rings.count = s.pts.length; rings.instanceMatrix.needsUpdate = true;
  });
  function preview() { const g = new T.Group(), m = new T.Mesh(doneGeo, MAT.prop); m.scale.setScalar(.5); g.add(m); return [g, .55, .5]; }
  return { preview, sites, store, left, get run() { return run; } };
})();
