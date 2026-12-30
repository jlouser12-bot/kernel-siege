/* ---------- old maps: a scrap in a rock now and then, a buried chest on another island ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. The steer: a new thing to do, no movement
   button, nothing that hauls for him, modest reward, calm soft effects, next to nothing extra to draw.
   What it is: with the map case, a rock he breaks with his own pick in the crystal heights or higher now and then has a
   scrap of an old map folded into it. The scrap shows a place on another island of a sky he has already stood in. A small
   line on screen points the way and counts the metres. At the place there is a ring of five stones around a stick: press
   X, he digs, a small chest comes up and opens. Coins inside, more the higher the sky, and every fifth chest is a
   captain's chest with three times as much. One map at a time; the next scrap turns up only after the chest is dug.
   It never points at a sky he has not stood in, hands out no ore, and never asks for a trick to reach.
   Draws: one small mesh for the stone ring and one for the chest (with its lid), only while a map is open.
   The pointer is read by its shape and the number beside it, never by colour. No flash, no shake. */
const MAPS = {
  upgrade: { id: 't_maps', track: 'tools', name: 'Map case', desc: 'A waxed leather tube for old maps. Now and then a rock in the high skies has a scrap folded into it, showing where a chest lies buried on another island. Follow the pointer, find the ring of stones, and dig.', mats: { cloudsteel: 3, skyglass: 2, glacier: 2 }, fx: { maps: 1 } },
  after: 't_starnet',
  from: 3,            // lowest sky band whose rocks hold scraps, and whose islands hold chests
  chance: 1 / 28,     // per rock broken by his own pick, while no map is open
  pity: 44,           // a scrap at the latest after this many rocks
  first: 6,           // the very first scrap comes after this many rocks, so the upgrade shows itself soon
  near: 50, far: 420, // the chest lies on an island this far away
  minR: 6,
  coin: [50, 90],     // coins in a chest, times (band - 1); a captain's chest holds three times that
  captain: 5,
  dig: 2.6,           // seconds of digging
};
{ const u = MAPS.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === MAPS.after); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_cairn'); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_line2'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const maps = (() => {
  const on = () => (ST.maps || 0) > 0, store = () => S.maps || (S.maps = { n: 0, rocks: 0, cur: null }), K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const wood = C('#6d4440'), woodL = C('#8a5a4c'), dark = C('#3d3346'), brass = C('#d9a441'), cream = C('#f6ecd8'), rockA = C('#8f8791'), rockB = C('#a59ca6');
  /* the place: five stones in a ring around a leaning stick with a rag */
  const ringGeo = merge([...[0, 1, 2, 3, 4].map(i => paint(move(rough(ICO(.3, 0), .22, 2, i), Math.sin(i * 1.2566) * .85, .14, Math.cos(i * 1.2566) * .85, 0, i, 0, 1, .7, 1), i % 2 ? rockA : rockB)), paint(move(CYL(.03, .045, 1.6, 5), .08, .78, 0, 0, 0, -.12), wood), paint(move(new T.ConeGeometry(.17, .46, 3), .4, 1.38, 0, 0, 0, -1.5708, 1, 1, .12), cream, .15)]);
  const chestGeo = merge([paint(move(new T.BoxGeometry(.62, .34, .42), 0, .17, 0), woodL), paint(move(new T.BoxGeometry(.64, .05, .44), 0, .03, 0), dark), paint(move(new T.BoxGeometry(.07, .36, .44), -.2, .17, 0), brass, .2), paint(move(new T.BoxGeometry(.07, .36, .44), .2, .17, 0), brass, .2)]);
  const lidGeo = merge([paint(move(CYL(.21, .21, .62, 10, 1, false, 0, 3.1416), 0, 0, .21, 0, 0, 1.5708), wood), paint(move(new T.BoxGeometry(.07, .05, .46), -.2, .19, .21), brass, .2), paint(move(new T.BoxGeometry(.07, .05, .46), .2, .19, .21), brass, .2), paint(move(new T.BoxGeometry(.1, .12, .04), 0, .02, .43), brass, .4)]);
  const G = new T.Group(); G.visible = false; scene.add(G); const ring = new T.Mesh(ringGeo, MAT.prop); G.add(ring);
  const chest = new T.Group(); chest.visible = false; G.add(chest); { const b = new T.Mesh(chestGeo, MAT.prop); chest.add(b); } const lid = new T.Mesh(lidGeo, MAT.prop); lid.position.set(0, .34, -.21); chest.add(lid);

  /* the pointer on screen: an arrowhead that turns, and the metres */
  let el = null, elArrow = null, elTxt = null;
  function hud() { if (el) return; el = document.createElement('div'); el.style.cssText = 'display:none;font-weight:500;padding:.3em .8em'; el.innerHTML = '<span class="hh">Old map</span> <span style="display:inline-block;width:1.1em;text-align:center;font-size:1.1em">&#9650;</span> <span></span>'; document.getElementById('hud').appendChild(el); elArrow = el.children[1]; elTxt = el.children[2]; }

  function choose() { /* a level spot on another island of a sky he has stood in */
    const k = K(), top = k ? Math.max(k.top(), k.bandOf(hero.pos.y)) : 9, band = y => (k ? k.bandOf(y) : MAPS.from), cand = [];
    for (const key in ISLES) { const I = ISLES[key]; if (!I || I.solo || !I.group || I.R < MAPS.minR) continue; const b = band(I.y); if (b < MAPS.from || b > top) continue; const d = Math.hypot(I.x - hero.pos.x, I.z - hero.pos.z); if (d < MAPS.near || d > MAPS.far) continue; cand.push([key, I, b]); }
    for (let tries = 0; tries < 30 && cand.length; tries++) { const [key, I, b] = cand[Math.random() * cand.length | 0];
      for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, r = (.15 + Math.random() * .5) * I.R, x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r, y = I.at(x, z); if (y < -100 || Math.abs(y - I.y) > 9) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => Math.abs(I.at(x + p, z + q) - y) > .5)) continue;
        if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.4) || nodes.some(n => Math.hypot(n.x - x, n.z - z) < (n.r || 1) + 1.6 && Math.abs(n.y - y) < 4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.6 && Math.abs((s.y || 0) - y) < 6) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r * .6)) continue;
        return { k: key, x, y, z, band: b }; } }
    return null; }
  function found() { const s = store(), c = choose(); if (!c) return false; s.cur = c; s.rocks = 0; sfx('ding', 1.1, .6); const k = K(); if (k) k.burst(hero.pos.x, hero.pos.y + 1.2, hero.pos.z, cream, 8, 1.2, .06, 1.6);
    toast(S.seen.mapFirst ? 'Another scrap of map in the rock. The pointer shows the way.' : 'A scrap of an old map was folded into that rock. It shows a place on another island: follow the pointer at the top left, find the ring of stones, and dig.', S.seen.mapFirst ? 4500 : 8500); S.seen.mapFirst = 1; return true; }

  let digT = -1, openT = -1, armK = 0, pt = null; const hp = V3();
  function open() { const s = store(), c = s.cur, cap = (s.n + 1) % MAPS.captain === 0, base = (MAPS.coin[0] + Math.random() * (MAPS.coin[1] - MAPS.coin[0])) * Math.max(1, c.band - 1), pay = Math.round(base * (cap ? 3 : 1) / 5) * 5; s.n++; S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; S.stats.chests = (S.stats.chests || 0) + 1;
    sfx('coin', 1.1, .7); if (cap) sfx('fanfare', 1, .6); const k = K(); if (k) { k.burst(c.x, c.y + .6, c.z, brass, cap ? 18 : 10, 1.5, .06, 2.4); } toast(cap ? `A captain's chest: ${pay} coins. That is chest number ${s.n}.` : `The chest holds ${pay} coins.`, 5000); }
  const st = { id: 'mapdig', name: 'Ring of stones', x: 0, z: 0, y: 0, r: 1.8, hidden: () => !on() || !store().cur || digT >= 0 || openT >= 0, prompt: () => 'Dig here', use: () => { if (digT < 0 && openT < 0) { digT = 0; sfx('drop', .9, .5); } } };
  let hooked = false;

  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!hooked) { hooked = true; stations.push(st); }
    const o = on(), s = o ? store() : null, c = s && s.cur;
    if (el) el.style.display = c && !state.panel ? '' : 'none';
    if (!o) { G.visible = false; pt = null; return; }
    /* a rock broken by his own pick */
    if (pt && !pt.alive) { const n = pt; pt = null; if (!c && hero.mine > .3 && !n.geode && K() && K().bandOf(ISLES[n.isle] ? ISLES[n.isle].y : 0) >= MAPS.from) { s.rocks++; if (s.rocks >= (s.n || S.seen.mapFirst ? MAPS.pity : MAPS.first) || (s.rocks > 3 && (s.n || S.seen.mapFirst) && Math.random() < MAPS.chance)) { if (!found()) s.rocks = Math.max(0, s.rocks - 8); } } }
    const mt = typeof mining !== 'undefined' ? mining.target : null; if (mt && mt.alive && hero.mine > .3) pt = mt; else if (pt && pt.alive && !(hero.mine > .3)) pt = null;
    if (!c) { G.visible = false; return; }
    const I = ISLES[c.k]; if (!I) { s.cur = null; return; }
    st.x = c.x; st.z = c.z; st.y = c.y; const dx = c.x - hero.pos.x, dz = c.z - hero.pos.z, d = Math.hypot(dx, dz), dy = c.y - hero.pos.y;
    G.visible = d < 220 && I.group.visible !== false; if (G.visible) G.position.set(c.x, c.y, c.z);
    hud(); if (el.style.display !== 'none') { const rel = Math.atan2(dx, dz) - Math.atan2(-Math.sin(state.camYaw), -Math.cos(state.camYaw)); elArrow.style.transform = `rotate(${(-rel).toFixed(2)}rad)`; elArrow.style.visibility = d < 4 ? 'hidden' : ''; elTxt.textContent = digT >= 0 || openT >= 0 ? 'digging' : d < 4 && Math.abs(dy) < 4 ? 'here: dig' : `${Math.round(d)} m${dy > 12 ? ', above you' : dy < -12 ? ', below you' : ''}`; }
    /* digging, then the chest */
    armK = lerp(armK, digT >= 0 ? 1 : 0, 1 - Math.exp(-8 * dt));
    if (digT >= 0) { if (d > 3.2) { digT = -1; return; } digT += dt; hero.yaw = Math.atan2(dx, dz); const k = K(); if (k && (st.puff = (st.puff || 0) - dt) <= 0) { st.puff = .32; sfx('step', .8, .5); k.puff(c.x + (Math.random() - .5) * .5, c.y + .15, c.z + (Math.random() - .5) * .5, .5, .9, (Math.random() - .5) * .8, .9, (Math.random() - .5) * .8); k.burst(c.x, c.y + .1, c.z, rockA, 3, 1.1, .05, 1.8); }
      if (digT >= MAPS.dig) { digT = -1; openT = 0; chest.visible = true; chest.rotation.y = Math.atan2(-dx, -dz); sfx('build', 1.2, .5); } }
    if (openT >= 0) { openT += dt; const up = smooth(0, .8, openT); chest.position.y = -.5 + up * .62; lid.rotation.x = -smooth(1, 1.7, openT) * 1.9; if (openT > 1.35 && !st.paid) { st.paid = true; open(); } if (openT > 4.2) { chest.scale.setScalar(Math.max(.01, 1 - (openT - 4.2) / .5)); } if (openT > 4.7) { openT = -1; st.paid = false; chest.visible = false; chest.scale.setScalar(1); lid.rotation.x = 0; s.cur = null; G.visible = false; } ring.visible = openT < 0 || openT < .4; } else ring.visible = true;
  });
  if (K()) K().late(t => { if (armK < .02) return; const sw = Math.sin(t * 9) * .5; K().arms(armK, -.9 + sw, -.6, -.8 + sw * .8, -.7, .34, -.2, .2); });
  function preview() { const g = new T.Group(), b = new T.Mesh(chestGeo, MAT.prop), l = new T.Mesh(lidGeo, MAT.prop); l.position.set(0, .34, -.21); l.rotation.x = -.9; g.add(b, l); g.scale.setScalar(1.1); const o2 = new T.Group(); o2.add(g); return [o2, .3, .5]; }
  return { preview, store, choose, found, st };
})();
