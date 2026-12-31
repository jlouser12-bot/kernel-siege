/* ---------- trinkets: two gadgets to wear that each add a small thing to do ----------
   Own file, loaded after gkit.js (its effects kit). The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new gadgets to acquire. The main thread asked (console picture drops) for ideas that
   add no islands and next to no geometry: these add two small meshes in all, one of them shown at a time.
   Both go in the Gadgets tab and take a gadget slot like the others, so they are a choice, not a free extra.
     Bounty bell: every few minutes one standing rock on the island he is on starts to ring: it trembles, a small brass
       ring turns over it, and a soft bell sounds from it when he is close. Broken within the minute it gives the
       game's own loosened-rock bonus (three more pieces). A little hunt, nothing more.
   No movement. No new button. No flash, no shake. The ringing rock is read by motion and sound, not colour. */
const TRINKETS = {
  upgrades: [
    { id: 'p_bounty', track: 'gadgets', gadget: true, name: 'Bounty bell', desc: 'A thumb-sized bell that hums when a rock nearby is ready to give. Every few minutes one rock on your island starts to ring and tremble. Find it and break it inside a minute and it gives three more pieces.', mats: { bronze: 4, tin: 4, gear: 1 }, fx: { bounty: 1 } },
  ], after: 'p_drone',
  bell: { every: 240, first: 45, life: 60, far: 46, hear: 22 },   // seconds of play between ringing rocks, first one after equipping, how long it rings, how far from him it may be, how close before he hears it
};
{ for (const u of TRINKETS.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === TRINKETS.after); if (at < 0) at = UPGRADES.map(x => x.track).lastIndexOf('gadgets'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const trinkets = (() => {
  const store = () => { const s = S.trinkets || (S.trinkets = {}); return s; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const brass = C('#d9a441'), cream = C('#f6ecd8'), dark = C('#3d3346');

  /* ----- bounty bell ----- */
  const ringM = new T.Mesh(merge([paint(TOR(.42, .045, 6, 18), brass, .5), paint(move(ICO(.07, 0), 0, .42, 0), cream, .5)]), MAT.prop); ringM.visible = false; scene.add(ringM); const waveM = new T.Mesh(paint(TOR(.5, .02, 5, 20), cream, .3), MAT.prop); waveM.visible = false; scene.add(waveM); /* a thin ring that spreads from the rock again and again: ringing you can see */
  const hide = () => { ringM.visible = waveM.visible = false; };
  let bell = null, bellT = 0, pingT = 0; // bell: { n, until }
  function ringOne() { const p = hero.pos, k = hero.grounded ? isleAt(p.x, p.z, p.y) : null; if (!k) return false; const B = TRINKETS.bell, pool = nodes.filter(n => n.isle === k && n.alive && !n.d.dig && !n.geode && nodeOpen(n) && n.d.tier <= ST.pickTier && !(n.charged > S.playtime) && Math.hypot(n.x - p.x, n.z - p.z) < B.far && Math.hypot(n.x - p.x, n.z - p.z) > 6);
    if (!pool.length) return false; const n = pool[Math.random() * pool.length | 0]; n.charged = S.playtime + B.life; n.shake = 1; bell = { n, until: n.charged }; pingT = 0; sfx('ding', 1.5, .5);
    toast(S.seen.bountyBell ? 'The bounty bell hums: a rock on this island is ringing.' : 'The bounty bell hums: somewhere on this island a rock is ringing. It trembles under a turning brass ring. Break it within a minute for three more pieces.', S.seen.bountyBell ? 3200 : 8000); S.seen.bountyBell = 1; return true; }
  function bellTick(t, dt) { const on = ST.bounty > 0, s = store(); if (!on) { if (bell) { if (bell.n.charged === bell.until) bell.n.charged = 0; bell = null; } hide(); bellT = 0; return; }
    if (!s.bellNext) s.bellNext = S.playtime + TRINKETS.bell.first;
    if (bell) { const n = bell.n; if (!n.alive) { if (S.playtime < bell.until) { S.stats.bounties = (S.stats.bounties || 0) + 1; sfx('ding', 1.5, .5); sfx('ding', 1.9, .45); sfx('ding', 2.25, .4); gkit.burst(n.x, n.y + 1.2, n.z, brass, 16, 2.6, .1, 3.6); gkit.burst(n.x, n.y + 1.6, n.z, cream, 8, 1.2, .06, 2.2); } bell = null; hide(); return; } if (S.playtime >= bell.until) { bell = null; hide(); return; }
      ringM.visible = true; ringM.position.set(n.x, n.y + 1.5 * (n.size || 1) + .5 + Math.sin(t * 2.4) * .1, n.z); ringM.rotation.set(Math.sin(t * 1.3) * .3, t * 2.2, 0); { const u = (t * .9) % 1, left = (bell.until - S.playtime) / TRINKETS.bell.life; waveM.visible = true; waveM.position.set(n.x, n.y + .25 + u * .5, n.z); waveM.rotation.x = 1.5708; waveM.scale.set(1 + u * 2.6 * (n.size || 1), 1 + u * 2.6 * (n.size || 1), Math.max(.05, (1 - u) * 1.6)); ringM.scale.setScalar(.75 + left * .5); } /* the brass ring shrinks as the minute runs out */ if (n.shake < .05 && Math.sin(t * 6) > .9) n.shake = .5;
      pingT -= dt; const d = Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z); if (pingT <= 0 && d < TRINKETS.bell.hear) { pingT = lerp(.5, 2.2, clamp(d / TRINKETS.bell.hear)); sfx('ding', lerp(2, 1.3, clamp(d / TRINKETS.bell.hear)), lerp(.5, .15, clamp(d / TRINKETS.bell.hear))); } return; } // rings faster and higher the nearer he is
    if (S.playtime >= s.bellNext && state.play && !state.panel) { bellT -= dt; if (bellT <= 0) { bellT = 3; if (ringOne()) { s.bellNext = S.playtime + TRINKETS.bell.every; Save.dirty = true; } } } }

  tick.push((t, dt) => { if (!S) return; bellTick(t, dt); });
  const preview = which => () => { const g = new T.Group(), m = new T.Mesh(ringM.geometry, MAT.prop); m.scale.setScalar(which ? 2.2 : 1); m.position.y = .5; if (which) m.rotation.y = .9; g.add(m); return [g, .5, .5]; };
  return { previewBell: preview(0), ringOne, store, get bell() { return bell; } };
})();
