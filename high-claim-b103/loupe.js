/* ---------- seam loupe: a gadget to wear that shows where a rock wants to split ----------
   Own file, loaded after gkit.js (its effects kit) and before feats.js. Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding gadgets to acquire. The steer: mining, base or discovery, no movement button, nothing that
   hauls for him, modest yield, light on the console.
   What it is: with the loupe worn, about one rock in three shows its SEAM: a brass needle over the rock points to one side, a wedge taps at the rock
   there and a short arc marks the ground. Land the breaking blow while standing on that side and the rock splits clean: a bright
   crack of chips, a ring of the pick, and one more piece than it would have given. Nothing to time, nothing to aim: he only
   chooses where to stand. From anywhere else the rock breaks as it always has.
   Only his own pick does it (never the beam, the fetcher, an arc or a ring), and only the blow that breaks the rock counts.
   Three small meshes, shown at one rock at a time. The seam is read by shape and motion, never by colour. */
const LOUPE = {
  upgrade: { id: 'p_loupe', track: 'gadgets', gadget: true, name: 'Seam loupe', desc: 'A jeweller\'s glass on a brass arm. Now and then it finds the seam in a rock: a brass needle over the rock points to one side. Stand on that side for the blow that breaks it and the rock splits clean, with one more piece.', mats: { skyglass: 4, bronze: 3, gear: 1 }, fx: { loupe: 1 } },
  after: 'p_drone',
  share: .34,     // how many rocks have a seam to find
  arc: .95,       // half-width of the good side, in radians (about 55 degrees each way)
  see: 11,        // how near he must be before the wedge shows
  bonus: 1,       // extra pieces from a clean split
};
{ const u = LOUPE.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === LOUPE.after); if (at < 0) at = UPGRADES.map(x => x.track).lastIndexOf('gadgets'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const loupe = (() => {
  const brass = C('#d9a441'), cream = C('#f6ecd8'), dark = C('#3d3346'), glass = C('#8fd0e6');
  const on = () => (ST.loupe || 0) > 0;
  const fit = n => n.alive && !n.d.dig && !n.geode && nodeOpen(n) && n.d.tier <= ST.pickTier;
  // the mark: a wedge that points into the rock (built pointing along -z, so the group is turned to face the rock), and a flat arc with two end studs on the ground
  const wedgeGeo = merge([paint(move(new T.ConeGeometry(.16, .42, 4), 0, 0, 0, -1.5708, 0, .785), brass, .45), paint(move(new T.BoxGeometry(.2, .2, .07), 0, 0, .24), dark), paint(move(ICO(.05, 0), 0, 0, .3), cream, .3)]);
  const arcGeo = (() => { const P = [], N = 9; for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * 2 * LOUPE.arc; P.push(paint(move(new T.BoxGeometry(.3, .035, .09), Math.sin(a), 0, Math.cos(a), 0, a, 0), i % 2 ? cream : brass, .25)); } for (const s of [-1, 1]) P.push(paint(move(ICO(.07, 0), Math.sin(s * LOUPE.arc), .04, Math.cos(s * LOUPE.arc)), brass, .4)); return merge(P); })();
  // over the rock, seen from any side: a needle on a pin that points out to the side to stand on, like a compass
  const needleGeo = merge([paint(move(new T.ConeGeometry(.17, .5, 4), 0, 0, .62, 1.5708, 0, .785), brass, .45), paint(move(new T.BoxGeometry(.09, .09, .62), 0, 0, .1), cream, .25), paint(move(new T.BoxGeometry(.3, .05, .1), 0, 0, -.22), dark), paint(move(TOR(.13, .03, 5, 14), 0, 0, 0, 1.5708), brass, .3), paint(move(CYL(.02, .02, .3, 5), 0, -.17, 0), dark)]);
  const G = new T.Group(), wedge = new T.Mesh(wedgeGeo, MAT.prop), arc = new T.Mesh(arcGeo, MAT.prop), needle = new T.Mesh(needleGeo, MAT.prop); G.add(wedge, arc, needle); G.visible = false; scene.add(G); G.traverse(o => o.frustumCulled = false);
  let shown = null, scanT = 0, inside = false, tapT = 0, pop = 0;
  const side = n => { const a = Math.atan2(hero.pos.x - n.x, hero.pos.z - n.z); let d = a - n.seam; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) <= LOUPE.arc; };
  const icol = {}, colOf = it => icol[it] || (icol[it] = C((ITEMS[it] && ITEMS[it].color) || '#cccccc').lerp(C('#ffffff'), .3));

  function split(n) { const it = n.d.item, y = n.y + .7 * (n.size || 1); for (let i = 0; i < LOUPE.bonus; i++) spawnChunk(typeof lootOf === 'function' ? lootOf(n) : it, n.x, y, n.z, hero.pos);
    S.stats.splits = (S.stats.splits || 0) + 1; sfx('ding', 1.8, .5); sfx('clink', 1.3, .6); pop = 1;
    // the crack: chips thrown out along the seam line, to both sides, and a few straight up
    const sx = Math.cos(n.seam), sz = -Math.sin(n.seam); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, v = 1.6 + Math.random() * 2.4; gkit.spark(n.x, y - .2 + Math.random() * .5, n.z, i % 3 ? colOf(it) : cream, .08 + Math.random() * .07, .6 + Math.random() * .4, sx * s * v + (Math.random() - .5), 1.5 + Math.random() * 2.5, sz * s * v + (Math.random() - .5)); }
    gkit.puff(n.x, y - .3, n.z, .7, .8, 0, .7, 0);
    if (!S.seen.loupeSplit) { S.seen.loupeSplit = 1; toast('A clean split: one more piece. The loupe marks the side to stand on for the breaking blow.', 6000); } Save.dirty = true; }

  // his own breaking blow from the marked side splits the rock (the wrap sits under the upgrades file's own wrap of hitNode)
  { const hit0 = hitNode; hitNode = function (n, mult = 1) { const mine = on() && n.alive && typeof n.seam === 'number' && mining.target === n && hero.mine > .3 && !hitNode.chain, good = mine && side(n); const r = hit0.apply(this, arguments); if (!n.alive) { if (good) split(n); delete n.seam; if (shown === n) shown = null; } return r; }; }

  tick.push((t, dt) => {
    if (!S || !on() || !state.play) { G.visible = false; shown = null; return; } const p = hero.pos;
    scanT -= dt; if (scanT <= 0) { scanT = .25; let best = null, bd = LOUPE.see; for (const n of nodes) { if (Math.abs(n.x - p.x) > LOUPE.see || Math.abs(n.z - p.z) > LOUPE.see || Math.abs(n.y - p.y) > 5 || !fit(n)) continue; if (n.seam === undefined) n.seam = Math.random() < LOUPE.share ? Math.random() * 6.283 : null; if (n.seam === null) continue; const d = Math.hypot(n.x - p.x, n.z - p.z) - (n === mining.target ? 4 : 0); if (d < bd) { bd = d; best = n; } }
      if (best !== shown) { shown = best; pop = 0; if (best && !S.seen.loupeSeam) { S.seen.loupeSeam = 1; toast('The loupe has found a seam: the brass needle over that rock points to the side to stand on. Break the rock from there.', 7000); } } }
    pop = Math.max(0, pop - dt * 3); const n = shown; if (!n || !n.alive) { G.visible = false; return; }
    const was = inside; inside = side(n); if (inside && !was && Math.hypot(n.x - p.x, n.z - p.z) < (n.r || 1) + 4) sfx('ui', 1.5, .25);
    // the wedge taps at the rock (quicker once he stands on the right side); the arc on the ground swells a little when he is on it
    const R = (n.r || .8) * (n.size || 1), rate = inside ? 9 : 3.2, tap = Math.pow(Math.max(0, Math.sin(t * rate)), 6), sz = n.size || 1; G.visible = true; G.position.set(n.x, n.y, n.z); G.rotation.y = n.seam;
    wedge.position.set(0, .55 * sz + Math.sin(t * 1.7) * .03, R + .42 - tap * .16); wedge.rotation.z = t * 1.2; wedge.scale.setScalar(inside ? 1.25 : 1);
    needle.position.set(0, .95 * sz + .55 + Math.sin(t * 2.1) * .05, tap * .22); needle.rotation.y = inside ? 0 : Math.sin(t * 2.6) * .22; needle.scale.setScalar(inside ? 1.2 : 1); /* it quivers until he is on the right side, then holds steady */
    arc.scale.set(R + 1.25, 1, R + 1.25); arc.position.y = .3 + (inside ? Math.abs(Math.sin(t * 4.5)) * .05 : 0);
    if (tap > .98 && t - tapT > .2) { tapT = t; if (inside) { const wx = n.x + Math.sin(n.seam) * (R + .2), wz = n.z + Math.cos(n.seam) * (R + .2); gkit.spark(wx, n.y + .55 * sz, wz, cream, .05, .45, (Math.random() - .5) * 1.4, 1.2, (Math.random() - .5) * 1.4); } }
  });

  function preview() { const g = new T.Group(), m = new T.Mesh(merge([paint(move(TOR(.3, .045, 6, 22), 0, .62, 0), brass, .3), paint(move(CYL(.28, .28, .03, 20), 0, .62, 0, 1.5708), glass, .3), paint(move(CYL(.035, .045, .42, 8), .3, .2, 0, 0, 0, .62), dark), paint(move(ICO(.06, 0), .43, .02, 0), brass, .4), paint(move(new T.ConeGeometry(.07, .2, 4), -.02, .62, .06, -1.5708, 0, .785), cream, .3)]), MAT.prop); g.add(m); return [g, .55, .45]; }
  return { preview, split, side, get shown() { return shown; }, get inside() { return inside; } };
})();
