/* ---------- falling stars: something to chase in the dark of the high skies ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. The steer: a new thing to do, no movement
   button, nothing that hauls for him, modest reward, next to nothing extra to draw, calm soft effects.
   What it is: with the star net, the ten dark minutes of each day have their own game. While he is up in the crystal
   heights or higher, a star now and then comes drifting down, slowly, towards an island near him that he can already reach.
   It lies there glowing for a little over a minute. Touch it and it is his; glide through it while it is still falling and
   it is caught on the wing, which counts double. Every star goes into a glass jar in his yard, which fills with small
   lights he can see from the air, and the jar pays a gift of coin at 5, 15, 30, 50 and 80 stars.
   One star at a time: one small mesh, one ribbon tail. The jar is one mesh and one small instanced mesh. A star is read by
   its four-point shape and its slow turning fall, never by colour. No flash, no shake. It hands out no ore at all. */
const STARS = {
  upgrade: { id: 't_starnet', track: 'tools', name: 'Star net', desc: 'A hoop of silver thread on your pack, and a glass jar for the yard. After dark in the high skies a star sometimes drifts down near you. Touch it before it fades, or catch it on the wing, and it goes in the jar.', mats: { cloudsteel: 4, skyglass: 4, prism: 2 }, fx: { starnet: 1 } },
  after: 't_cairn',
  from: 3,          // lowest sky band where stars fall (gkit.bandOf: 3 is the crystal heights)
  dark: [.80, .985],// part of the day clock that counts as dark (sunset through the night)
  gap: [40, 65],    // seconds between stars
  fall: 17,         // seconds a star takes to come down
  rest: 80,         // seconds it lies there before it fades
  reach: 110,       // it lands on an island within this many metres of him
  grab: 2.3,        // touch distance
  coin: 20,         // coins per star, times (band - 1); double on the wing
  gifts: [5, 15, 30, 50, 80], gift: 150, // jar gifts: coins = gift x (1, 2, 3...)
  yard: [[-6, 10], [-8, 4], [10, 10], [-10, 12]], // preferred spots for the jar (main island local); a search follows
};
{ const u = STARS.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === STARS.after); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_line2'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const stars = (() => {
  const on = () => (ST.starnet || 0) > 0, store = () => S.stars || (S.stars = { n: 0, wing: 0, gifts: 0 });
  const cream = C('#fff6d8'), gold = C('#ffd56b'), wood = C('#6d4440'), dark = C('#3d3346'), brass = C('#d9a441');
  const dark01 = () => { const c = S.clock; return c >= STARS.dark[0] && c <= STARS.dark[1]; };
  /* the star: two long thin diamonds crossed and two short ones between them, lying in a plane that is turned to the camera */
  const starGeo = (() => { const parts = []; for (let i = 0; i < 4; i++) { const long = i % 2 === 0, L = long ? 1 : .46, w = long ? .16 : .11, a = i * .7854, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, L, 0, w, 0, 0, 0, -L, 0, -w, 0, 0]), 3)); g.setIndex([0, 3, 1, 1, 3, 2]); g.rotateZ(a); parts.push(g); } const core = new T.CircleGeometry(.2, 10); parts.push(core.index ? core : core.toNonIndexed()); return merge(parts.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position') q.deleteAttribute(k); return q; })); })();
  const star = new T.Mesh(starGeo, new T.MeshBasicMaterial({ color: '#fff3c8', transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide })); star.visible = false; star.frustumCulled = false; scene.add(star);
  const halo = new T.Mesh(new T.CircleGeometry(.95, 18), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide })); halo.position.z = -.01; star.add(halo);
  let tail = null; const K = () => (typeof gkit !== 'undefined' ? gkit : null);

  /* the jar in the yard: a post, a glass jar with a brass lid, and up to 24 small lights drifting inside */
  const jar = { x: 0, y: 0, z: 0, placed: false }, G = new T.Group(); G.visible = false; scene.add(G);
  const postGeo = merge([paint(move(CYL(.09, .12, 1.05, 7), 0, .52, 0), wood), paint(move(CYL(.34, .3, .08, 10), 0, 1.09, 0), dark), paint(move(CYL(.3, .3, .07, 12), 0, 1.98, 0), brass, .3), paint(move(TOR(.1, .022, 5, 10), 0, 2.07, 0), brass, .3), ...[0, 1, 2].map(i => paint(move(rough(ICO(.17, 0), .2, 2, i), Math.sin(i * 2.1) * .26, .07, Math.cos(i * 2.1) * .26, 0, i, 0, 1, .6, 1), C('#8f8791')))]);
  { const m = new T.Mesh(postGeo, MAT.prop); m.castShadow = true; G.add(m); }
  const glass = new T.Mesh(move(CYL(.29, .27, .84, 12, 1, true), 0, 1.54, 0), new T.MeshLambertMaterial({ color: '#cfe6f2', transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide })); G.add(glass);
  const MOTES = 24, motes = new T.InstancedMesh(new T.OctahedronGeometry(.05, 0), new T.MeshBasicMaterial({ color: '#fff0b8' }), MOTES); motes.count = 0; motes.frustumCulled = false; G.add(motes);
  const dm = new T.Object3D();
  function place() { /* on the first frame of play, so that every other yard piece is already standing */
    const cand = STARS.yard.slice(); for (let gx = -26; gx <= 26; gx += 2) for (let gz = -26; gz <= 26; gz += 2) { const d = Math.hypot(main.x + gx - HOME.x, main.z + gz - HOME.z); if (d > 7 && d < 26) cand.push([gx, gz, d]); } cand.sort((p, q) => (p[2] || 0) - (q[2] || 0)); let got = false;
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue;
      if ([[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([a, b]) => Math.abs(main.at(x + a, z + b) - y) > .45)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.8) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 2.6) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 2.2) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .5) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + 3 || streamDist(x, z) < 3))) continue;
      Object.assign(jar, { x, y, z }); got = true; break; }
    if (!got) Object.assign(jar, { x: main.x - 6, z: main.z + 10, y: main.at(main.x - 6, main.z + 10) });
    G.position.set(jar.x, jar.y, jar.z); jar.placed = true; const col = { x: jar.x, z: jar.z, r: .4, top: jar.y + 2.1 }; let colOn = false;
    jar.col = v => { if (v && !colOn) { colliders.push(col); colOn = true; } else if (!v && colOn) { const i = colliders.indexOf(col); if (i >= 0) colliders.splice(i, 1); colOn = false; } };
    const next = () => STARS.gifts[store().gifts], say = () => { const s = store(), nx = next(); return `Star jar: ${s.n} star${s.n === 1 ? '' : 's'}${s.wing ? `, ${s.wing} caught on the wing` : ''}${nx ? `. A gift at ${nx}` : ''}`; };
    stations.push({ id: 'starjar', name: 'Star jar', x: jar.x, z: jar.z, y: jar.y, r: 1.6, hidden: () => !on(), prompt: say, use: () => toast(store().n ? say() + '. Stars fall after dark, up in the crystal heights and higher.' : 'The jar is empty. Stars fall after dark, up in the crystal heights and higher: touch one before it fades, or glide through it as it falls.', 6500) });
  }

  /* one star at a time: { phase: 'fall' | 'rest' | 'gone', t, from, to, p, band } */
  let cur = null, wait = 12, told = false; const p = V3(), hp = V3(), tmp = V3();
  const bandHere = () => (K() ? K().bandOf(hero.pos.y) : 0), topBand = () => (K() ? Math.max(K().top(), bandHere()) : 9);
  function spawn() { /* a landing spot on an island near him that belongs to a sky he has stood in, preferring what the camera looks at */
    const fx = -Math.sin(state.camYaw || 0), fz = -Math.cos(state.camYaw || 0), top = topBand(); let best = null, bs = -1e9;
    for (const k in ISLES) { const I = ISLES[k]; if (!I || I.solo || !I.group || !I.group.visible || I.R < 5) continue; const dx = I.x - hero.pos.x, dz = I.z - hero.pos.z, d = Math.hypot(dx, dz); if (d > STARS.reach || K().bandOf(I.y) > top || I.y > hero.pos.y + 9 || I.y < hero.pos.y - 32) continue; /* never up in a sky he has not stood in, never a long climb, never a long way down */
      const facing = d > 1 ? (dx * fx + dz * fz) / d : .3, sc = facing * 30 - Math.abs(d - 45) * .35 + Math.random() * 22; if (sc > bs) { bs = sc; best = I; } }
    if (!best) return false; let x = 0, z = 0, y = -1e4; for (let i = 0; i < 8 && y < -100; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * best.R * .6; x = best.x + Math.sin(a) * r; z = best.z + Math.cos(a) * r; y = best.at(x, z); }
    if (y < -100) return false; const a = Math.random() * 6.283;
    cur = { phase: 'fall', t: 0, to: V3(x, y + .9, z), from: V3(x + Math.sin(a) * 22, y + 58, z + Math.cos(a) * 22), p: V3(), band: Math.max(STARS.from, K().bandOf(best.y)), sway: Math.random() * 6 };
    cur.p.copy(cur.from); if (!tail && K()) tail = K().ribbon(14, '#fff0c0', .5); if (tail) for (const q of tail.pts) q.copy(cur.from);
    sfx('ding', 1.5, .5); if (!S.seen.starFall) { S.seen.starFall = 1; toast('A star is falling. Look up: touch it where it lands, or glide through it on the way down.', 7000); } return true; }
  function caught(wing) { const s = store(), pay = STARS.coin * Math.max(1, cur.band - 1) * (wing ? 2 : 1); s.n++; if (wing) s.wing++; S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; S.stats.stars = (S.stats.stars || 0) + 1;
    const k = K(); if (k) { k.burst(cur.p.x, cur.p.y, cur.p.z, cream, wing ? 16 : 10, 1.6, .07, 1.2); k.burst(cur.p.x, cur.p.y, cur.p.z, gold, 6, .9, .05, 2); } sfx('ding', wing ? 1.9 : 1.6, .8); sfx('coin', 1.2, .5);
    let msg = wing ? `Caught on the wing: ${pay} coins, and a star for the jar (${s.n}).` : `A star for the jar (${s.n}): ${pay} coins.`; const nx = STARS.gifts[s.gifts];
    if (nx && s.n >= nx) { s.gifts++; const g = STARS.gift * s.gifts; S.coin += g; S.stats.earned += g; msg += ` The jar hums: ${g} coins more.`; sfx('fanfare', 1, .6); } toast(msg, 5000); cur.phase = 'gone'; cur.t = 0; }

  let inited = false;
  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!inited) { inited = true; place(); }
    const o = on(); if (G.visible !== o) { G.visible = o; jar.col(o); }
    if (o && G.visible) { const n = Math.min(MOTES, store().n); motes.count = n; if (n && Math.hypot(hero.pos.x - jar.x, hero.pos.z - jar.z) < 140) { for (let i = 0; i < n; i++) { const a = i * 2.399 + t * (.25 + (i % 5) * .05), r = .05 + (i % 4) * .055; dm.position.set(Math.sin(a) * r, 1.22 + ((i * .37 + t * .05 * (1 + i % 3)) % 1) * .62, Math.cos(a) * r); dm.rotation.set(t + i, t * .7 + i, 0); dm.scale.setScalar(.8 + .3 * Math.sin(t * 1.3 + i)); dm.updateMatrix(); motes.setMatrixAt(i, dm.matrix); } motes.instanceMatrix.needsUpdate = true; } }
    if (!o) { if (cur) { cur = null; star.visible = false; if (tail) tail.hide(); } return; }
    if (!cur) { if (!dark01() || bandHere() < STARS.from || state.panel) return; if ((wait -= dt) > 0) return; wait = STARS.gap[0] + Math.random() * (STARS.gap[1] - STARS.gap[0]); if (!spawn()) wait = 8; return; }
    cur.t += dt; const c = cur;
    if (c.phase === 'fall') { const k = Math.min(1, c.t / STARS.fall), e = 1 - (1 - k) * (1 - k) * .55 - (1 - k) * .45, sw = (1 - k) * 2.2; c.p.lerpVectors(c.from, c.to, e); c.p.x += Math.sin(t * .7 + c.sway) * sw; c.p.z += Math.cos(t * .6 + c.sway) * sw; if (k >= 1) { c.phase = 'rest'; c.t = 0; sfx('clink', 1.7, .25); if (K()) K().burst(c.p.x, c.p.y - .6, c.p.z, cream, 6, .9, .05, 1); } }
    else if (c.phase === 'rest') { c.p.copy(c.to); c.p.y += Math.sin(t * 1.4) * .12; if (c.t > STARS.rest) { c.phase = 'gone'; c.t = 0; } }
    else if (c.t > .6) { cur = null; star.visible = false; if (tail) tail.hide(); return; }
    const fade = c.phase === 'gone' ? 1 - c.t / .6 : c.phase === 'rest' ? Math.min(1, (STARS.rest - c.t) / 6) : Math.min(1, c.t / 1.5), size = (c.phase === 'fall' ? 1.25 : .8) * (1 + .08 * Math.sin(t * 2.2)) * (c.phase === 'gone' ? fade : 1);
    star.visible = true; star.position.copy(c.p); star.quaternion.copy(camera.quaternion); star.rotateZ(t * (c.phase === 'fall' ? .5 : .25)); const far = Math.max(1, c.p.distanceTo(camera.position) / 45); star.scale.setScalar(size * Math.min(2.4, far)); star.material.opacity = .95 * Math.max(0, fade); halo.material.opacity = .16 * Math.max(0, fade);
    if (tail) { if (c.phase === 'fall') { for (let i = tail.pts.length - 1; i > 0; i--) tail.pts[i].lerp(tail.pts[i - 1], Math.min(1, dt * 9)); tail.pts[0].copy(c.p); tail.m.material.opacity = .5 * fade; tail.draw(.16, .95); } else if (c.phase === 'rest') { /* a thin still thread standing over it, so it can be found from the air */ for (let i = 0; i < tail.pts.length; i++) tail.pts[i].set(c.to.x, c.to.y + .4 + i * .55, c.to.z); tail.m.material.opacity = .28 * Math.max(0, fade); tail.draw(.07, .9); } else tail.hide(); }
    if (c.phase !== 'gone') { hp.copy(hero.pos); hp.y += 1; if (hp.distanceTo(c.p) < STARS.grab + (c.phase === 'fall' ? .5 : 0)) caught(c.phase === 'fall' && !hero.grounded); }
  });
  function preview() { const g = new T.Group(), m = new T.Mesh(postGeo, MAT.prop); m.scale.setScalar(.5); g.add(m); const gl = new T.Mesh(glass.geometry, glass.material); gl.scale.setScalar(.5); g.add(gl); const s = new T.Mesh(starGeo, star.material); s.scale.setScalar(.16); s.position.set(0, .78, .16); g.add(s); return [g, .6, .5]; }
  return { preview, jar, store, get cur() { return cur; }, spawn, set wait(v) { wait = v; } };
})();
