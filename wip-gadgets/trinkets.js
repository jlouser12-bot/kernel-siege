/* ---------- trinkets: two gadgets to wear that each add a small thing to do ----------
   Own file, loaded after thumper.js. The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new gadgets to acquire. The main thread asked (console picture drops) for ideas that
   add no islands and next to no geometry: these add two small meshes in all, one of them shown at a time.
   Both go in the Gadgets tab and take a gadget slot like the others, so they are a choice, not a free extra.
     Bounty bell: every few minutes one standing rock on the island he is on starts to ring: it trembles, a small brass
       ring turns over it, and a soft bell sounds from it when he is close. Broken within the minute it gives the
       game's own loosened-rock bonus (three more pieces). A little hunt, nothing more.
     Courier swallow: when his pack is full the swallow carries pieces home to the stockpile, a few at a time, so he can
       keep mining a while longer. It tires: so many pieces, then a rest. The barge stays the way to move real loads.
   No movement. No new button. No flash, no shake. The ringing rock is read by motion and sound, not colour. */
const TRINKETS = {
  upgrades: [
    { id: 'p_bounty', track: 'gadgets', gadget: true, name: 'Bounty bell', desc: 'A thumb-sized bell that hums when a rock nearby is ready to give. Every few minutes one rock on your island starts to ring and tremble. Find it and break it inside a minute and it gives three more pieces.', mats: { bronze: 4, tin: 4, gear: 1 }, fx: { bounty: 1 } },
    { id: 'p_courier', track: 'gadgets', gadget: true, name: 'Courier swallow', desc: 'A clockwork swallow that rides on your pack. When the pack is full it carries pieces home to the stockpile, a few at a time, so you can keep working. After sixty pieces it needs ten minutes to wind down.', mats: { steel: 4, gear: 2, skyglass: 3 }, fx: { courier: 1 } },
  ], after: 'p_drone',
  bell: { every: 240, first: 45, life: 60, far: 46, hear: 22 },   // seconds of play between ringing rocks, first one after equipping, how long it rings, how far from him it may be, how close before he hears it
  bird: { load: 4, beat: 2.2, tire: 60, rest: 600 },                // pieces per trip, seconds between trips, pieces before it tires, seconds of play it rests
};
{ for (const u of TRINKETS.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === TRINKETS.after); if (at < 0) at = UPGRADES.map(x => x.track).lastIndexOf('gadgets'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const trinkets = (() => {
  const store = () => { const s = S.trinkets || (S.trinkets = {}); return s; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const brass = C('#d9a441'), cream = C('#f6ecd8'), dark = C('#3d3346');

  /* ----- bounty bell ----- */
  const ringM = new T.Mesh(merge([paint(TOR(.42, .045, 6, 18), brass, .5), paint(move(ICO(.07, 0), 0, .42, 0), cream, .5)]), MAT.prop); ringM.visible = false; scene.add(ringM);
  let bell = null, bellT = 0, pingT = 0; // bell: { n, until }
  function ringOne() { const p = hero.pos, k = hero.grounded ? isleAt(p.x, p.z, p.y) : null; if (!k) return false; const B = TRINKETS.bell, pool = nodes.filter(n => n.isle === k && n.alive && !n.d.dig && !n.geode && nodeOpen(n) && n.d.tier <= ST.pickTier && !(n.charged > S.playtime) && Math.hypot(n.x - p.x, n.z - p.z) < B.far && Math.hypot(n.x - p.x, n.z - p.z) > 6);
    if (!pool.length) return false; const n = pool[Math.random() * pool.length | 0]; n.charged = S.playtime + B.life; n.shake = 1; bell = { n, until: n.charged }; pingT = 0; sfx('ding', 1.5, .5);
    toast(S.seen.bountyBell ? 'The bounty bell hums: a rock on this island is ringing.' : 'The bounty bell hums: somewhere on this island a rock is ringing. It trembles under a turning brass ring. Break it within a minute for three more pieces.', S.seen.bountyBell ? 3200 : 8000); S.seen.bountyBell = 1; return true; }
  function bellTick(t, dt) { const on = ST.bounty > 0, s = store(); if (!on) { if (bell) { if (bell.n.charged === bell.until) bell.n.charged = 0; bell = null; } ringM.visible = false; bellT = 0; return; }
    if (!s.bellNext) s.bellNext = S.playtime + TRINKETS.bell.first;
    if (bell) { const n = bell.n; if (!n.alive) { if (S.playtime < bell.until) { S.stats.bounties = (S.stats.bounties || 0) + 1; sfx('ding', 1.9, .5); } bell = null; ringM.visible = false; return; } if (S.playtime >= bell.until) { bell = null; ringM.visible = false; return; }
      ringM.visible = true; ringM.position.set(n.x, n.y + 1.5 * (n.size || 1) + .5 + Math.sin(t * 2.4) * .1, n.z); ringM.rotation.set(Math.sin(t * 1.3) * .3, t * 2.2, 0); if (n.shake < .05 && Math.sin(t * 6) > .9) n.shake = .5;
      pingT -= dt; const d = Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z); if (pingT <= 0 && d < TRINKETS.bell.hear) { pingT = lerp(.5, 2.2, clamp(d / TRINKETS.bell.hear)); sfx('ding', lerp(2, 1.3, clamp(d / TRINKETS.bell.hear)), lerp(.5, .15, clamp(d / TRINKETS.bell.hear))); } return; } // rings faster and higher the nearer he is
    if (S.playtime >= s.bellNext && state.play && !state.panel) { bellT -= dt; if (bellT <= 0) { bellT = 3; if (ringOne()) { s.bellNext = S.playtime + TRINKETS.bell.every; Save.dirty = true; } } } }

  /* ----- courier swallow ----- */
  const birdGeo = merge([paint(move(new T.ConeGeometry(.07, .3, 5), 0, 0, 0, 1.5708), dark), paint(move(new T.BoxGeometry(.5, .015, .12), 0, .02, -.02), cream, .1), paint(move(new T.ConeGeometry(.03, .16, 3), 0, 0, -.2, -1.5708), brass, .3)]);
  const bird = new T.Mesh(birdGeo, MAT.prop); bird.visible = false; bird.frustumCulled = false; scene.add(bird);
  let trip = null, beat = 0, toldFull = 0; const from = V3(), to = V3();
  function birdTick(t, dt) { const on = ST.courier > 0, s = store(), B = TRINKETS.bird; if (trip) { trip.t += dt; const u = trip.t / 1.6; if (u >= 1) { trip = null; bird.visible = false; } else { bird.visible = true; bird.position.lerpVectors(from, to, u * u); bird.position.y += Math.sin(u * 3.14) * 3; bird.rotation.set(Math.sin(t * 30) * .3, Math.atan2(to.x - from.x, to.z - from.z), 0); } }
    if (!on || !state.play || state.panel) return; if (s.birdRest && S.playtime >= s.birdRest) { s.birdRest = 0; s.birdN = 0; Save.dirty = true; if (Math.hypot(hero.pos.x - HOME.x, hero.pos.z - HOME.z) > 40) toast('The courier swallow is wound and back on your pack.', 2600); }
    beat -= dt; if (beat > 0 || s.birdRest || packRoom() > 0) return; beat = B.beat; if (Math.hypot(hero.pos.x - HOME.x, hero.pos.z - HOME.z) < 25) return; // at home he unloads himself
    let it = null, most = 0; for (const k in S.pack) if (S.pack[k] > most) { most = S.pack[k]; it = k; } if (!it) return; const n = Math.min(B.load, most, B.tire - (s.birdN || 0)); if (n <= 0) return;
    S.pack[it] -= n; if (!S.pack[it]) delete S.pack[it]; S.stock[it] = (S.stock[it] || 0) + n; s.birdN = (s.birdN || 0) + n; S.stats.couriered = (S.stats.couriered || 0) + n; Save.dirty = true; sfx('pick', 1.6, .4);
    from.copy(hero.pos); from.y += 1.5; to.set(lerp(hero.pos.x, HOME.x, .12), hero.pos.y + 9, lerp(hero.pos.z, HOME.z, .12)); trip = { t: 0 };
    if (!S.seen.courier) { S.seen.courier = 1; toast(`Your pack is full, so the courier swallow has taken ${n} ${ITEMS[it].name.toLowerCase()} home to the stockpile. It keeps doing that until it tires.`, 7000); }
    if (s.birdN >= B.tire) { s.birdRest = S.playtime + B.rest; toast('The courier swallow has run down. It needs ten minutes to wind again; the pack fills from here.', 5000); } }

  tick.push((t, dt) => { if (!S) return; bellTick(t, dt); birdTick(t, dt); });
  const preview = which => () => { const g = new T.Group(), m = new T.Mesh(which ? birdGeo : ringM.geometry, MAT.prop); m.scale.setScalar(which ? 2.2 : 1); m.position.y = .5; if (which) m.rotation.y = .9; g.add(m); return [g, .5, .5]; };
  return { previewBell: preview(0), previewBird: preview(1), ringOne, store, get bell() { return bell; }, get trip() { return trip; } };
})();
