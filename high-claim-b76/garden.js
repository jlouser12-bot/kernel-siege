/* ---------- rock garden: beds at home where a piece of ore grows into a rock ----------
   Own file, loaded after thumper.js. The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new things to acquire. Steer: mining, hauling, base and discovery, not movement.
   What it is: a raised bed in the yard with three plots. At an empty plot X plants the finest raw ore he is carrying
   (it costs a couple of pieces). Over a quarter of an hour of play it grows, in visible steps, into a knot of that ore.
   When it is ripe a little flag stands up and the knot trembles: X breaks it open and the pieces fall at his feet.
   So ore from a far sky can be brought home once and kept growing, a little at a time. It is slow on purpose: one rock in
   the wild gives as much in seconds, so the garden never replaces a trip, it only softens the wait between them.
   Road-end materials (bell quartz, glowsilk, lodestone) do not take root.
   No movement comes from it. No new button. Ripe is shown by shape and motion (flag up, trembling), not colour.
   Light on the picture: one small bed model and up to five small shared-geometry pieces per plot. */
const GARDEN = {
  upgrades: [
    { id: 'w_garden1', track: 'workshop', name: 'Rock garden', desc: 'A raised bed for the yard with three plots of dark grit. Press a piece of raw ore into a plot and it grows, slowly, into a knot of the same ore you can break open. It takes the finest raw ore in your pack. Ore from the far skies grows as well as copper does.', mats: { stone: 30, iron: 6, skyglass: 4 }, fx: { garden: 1 } },
    { id: 'w_garden2', track: 'workshop', name: 'Second bed', desc: 'Three more plots, and richer grit in all six: everything grows a third faster.', mats: { steel: 8, stormsilver: 4, prism: 2 }, needs: 'w_garden1', fx: { garden: 2 } },
  ], after: 'w_works',
  seed: 2,                 // pieces of ore a planting costs
  grow: [0, 900, 675],     // seconds of play from planting to ripe, by tier
  max: 6,                  // most pieces a ripe knot gives (it gives what a wild rock of that ore drops, up to this)
  skip: ['bellquartz', 'glowsilk', 'lodestone'],
  yard: [[-9, 3], [12, -9], [-3, 12], [14, 10], [-14, -4], [-12, 14], [18, -2], [-18, 8], [10.5, 4.5], [-6.5, -9], [8, 20], [-16, -12]], // home island spots tried for the beds (local to the home island); first clear ones win
};
{ for (const u of GARDEN.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === (u.needs || GARDEN.after)); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const garden = (() => {
  const tier = () => ST.garden || 0, plots = () => S.garden || (S.garden = []);
  // what can be planted: raw ores that some rock in the world gives, and how many pieces that rock drops
  const DROPS = {}; for (const k in NODE_TYPES) { const d = NODE_TYPES[k]; if (!d || !ITEMS[d.item] || !ITEMS[d.item].natural || d.dig || GARDEN.skip.includes(k) || GARDEN.skip.includes(d.item) || d.item === 'stone') continue; DROPS[d.item] = Math.max(DROPS[d.item] || 0, Math.min(GARDEN.max, d.drops || 4)); }
  const finest = () => { let best = null, bp = -1; for (const it in S.pack) { if (!DROPS[it] || (S.pack[it] || 0) < GARDEN.seed) continue; const p = ITEMS[it].price || 0; if (p > bp) { bp = p; best = it; } } return best; };

  /* ----- models ----- */
  const wood = C('#6d4440'), dark = C('#3d3346'), grit = C('#2b2733'), brass = C('#d9a441'), cream = C('#f6ecd8');
  const bedGeo = (() => { const P = [paint(move(new T.BoxGeometry(4.3, .42, 1.5), 0, .21, 0), grit), paint(move(new T.BoxGeometry(4.5, .5, .12), 0, .25, .78), wood), paint(move(new T.BoxGeometry(4.5, .5, .12), 0, .25, -.78), wood), paint(move(new T.BoxGeometry(.12, .5, 1.68), 2.25, .25, 0), wood), paint(move(new T.BoxGeometry(.12, .5, 1.68), -2.25, .25, 0), wood)];
    for (const x of [-2.25, 2.25]) for (const z of [-.78, .78]) P.push(paint(move(CYL(.09, .09, .66, 6), x, .33, z), dark)); for (const x of [-1.4, 0, 1.4]) P.push(paint(move(rough(ICO(.5, 1), .12, 2, x), x, .4, 0, 0, 0, 0, 1, .3, 1), grit)); return merge(P); })();
  const flagGeo = merge([paint(move(CYL(.02, .02, .9, 5), 0, .45, 0), dark), paint(move(new T.ConeGeometry(.16, .34, 3), .17, .78, 0, 0, 0, -1.5708), cream, .15), paint(move(ICO(.045, 0), 0, .92, 0), brass, .4)]);
  const SPOTS = [[0, 0, 1], [.28, .1, .72], [-.26, -.12, .66], [.05, -.3, .56], [-.1, .3, .5]]; // x, z, size of the five pieces in a knot

  /* ----- the beds ----- */
  let b0 = 2; const beds = []; // { x, y, z, yaw, g, col, plots: [{ st, pieces[], flag, x, z }] }
  { const taken = [], grid = []; for (let gx = -26; gx <= 26; gx += 2) for (let gz = -26; gz <= 26; gz += 2) { const d = Math.hypot(main.x + gx - HOME.x, main.z + gz - HOME.z); if (d > 9 && d < 26) grid.push([gx, gz, d]); } grid.sort((p, q) => p[2] - q[2]); /* the listed spots first, then the nearest clear, level ground to the cabin */
    for (const [lx, lz] of GARDEN.yard.concat(grid)) { if (beds.length >= 2) break; const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; const yaw = Math.atan2(HOME.x - x, HOME.z - z) + 1.5708, ux = Math.cos(yaw), uz = -Math.sin(yaw);
      if ([-2.2, -1.1, 0, 1.1, 2.2].some(d => Math.abs(main.at(x + ux * d, z + uz * d) - y) > .45) || [[0, 1.6], [0, -1.6]].some(([u, v]) => Math.abs(main.at(x + u, z + v) - y) > .7)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 3.4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 2.4) || Math.hypot(HOME.x - x, HOME.z - z) < 5 || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + 5 || streamDist(x, z) < 4.5)) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < 7)) continue; taken.push([x, z]); beds.push({ x, y, z, yaw, ux, uz }); }
    b0 = beds.length; while (beds.length < 2) { const [lx, lz] = GARDEN.yard[beds.length], x = main.x + lx, z = main.z + lz; beds.push({ x, y: main.at(x, z), z, yaw: 0, ux: 1, uz: 0 }); } }
  beds.forEach((b, bi) => { b.g = new T.Group(); b.g.position.set(b.x, b.y, b.z); b.g.rotation.y = b.yaw; b.g.visible = false; scene.add(b.g); const m = new T.Mesh(bedGeo, MAT.prop); m.castShadow = true; m.receiveShadow = true; b.g.add(m);
    b.col = { x: b.x, z: b.z, r: 1.0, y0: b.y - 1, y1: b.y - 6 }; colliders.push(b.col); b.plots = [-1.4, 0, 1.4].map((d, pi) => { const n = bi * 3 + pi, p = { n, x: b.x + b.ux * d, z: b.z + b.uz * d, pieces: [], knot: new T.Group(), item: null };
      p.knot.position.set(d, .5, 0); b.g.add(p.knot); p.flag = new T.Mesh(flagGeo, MAT.prop); p.flag.position.set(d + .45, .42, -.4); p.flag.visible = false; b.g.add(p.flag);
      const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); p.st = { id: 'gardenplot', name: 'Garden plot', x: p.x + fx * 1.25, z: p.z + fz * 1.25, y: b.y, r: 1.15, hidden: () => tier() < bi + 1, prompt: () => promptOf(p), use: () => use(p) }; stations.push(p.st); return p; }); });
  const all = () => beds.flatMap(b => b.plots);
  const growth = e => e ? clamp((S.playtime - e.t) / GARDEN.grow[Math.max(1, tier())]) : 0;
  const mins = e => Math.max(1, Math.ceil((1 - growth(e)) * GARDEN.grow[Math.max(1, tier())] / 60));
  function promptOf(p) { const e = plots()[p.n]; if (!e) { const it = finest(); return it ? `Plant ${ITEMS[it].name.toLowerCase()} here (uses ${GARDEN.seed})` : 'Empty plot: carry some raw ore here to plant it'; } const g = growth(e); return g >= 1 ? `Break open the ${ITEMS[e.it].name.toLowerCase()} knot` : `${ITEMS[e.it].name} growing: about ${mins(e)} min`; }
  function use(p) { const P = plots(), e = P[p.n];
    if (!e) { const it = finest(); if (!it) return toast(`An empty plot. It takes the finest raw ore in your pack, ${GARDEN.seed} pieces of it. Stone and smelted bars do not grow.`, 5500); S.pack[it] -= GARDEN.seed; if (!S.pack[it]) delete S.pack[it]; P[p.n] = { it, t: S.playtime }; sfx('drop'); sfx('clink', .8, .5); S.stats.planted = (S.stats.planted || 0) + 1; Save.dirty = true; Save.tick && Save.tick(true);
      toast(S.seen.gardenPlant ? `${ITEMS[it].name} planted.` : `${ITEMS[it].name} planted. It grows while you are away: come back in about ${mins(P[p.n])} minutes, and a flag stands up when it is ripe.`, 6500); S.seen.gardenPlant = 1; return; }
    if (growth(e) < 1) return toast(`Not ripe yet: about ${mins(e)} more minutes of play.`, 2600);
    const n = DROPS[e.it] || 4, b = beds[p.n / 3 | 0], fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); for (let i = 0; i < n; i++) spawnChunk(e.it, p.x + fx * .5 + (Math.random() - .5) * .5, b.y + .9, p.z + fz * .5 + (Math.random() - .5) * .5, hero.pos); P[p.n] = null; sfx('break'); S.stats.harvested = (S.stats.harvested || 0) + n; Save.dirty = true; Save.tick && Save.tick(true); p.item = null;
  }

  let ripeTold = 0;
  tick.push((t, dt) => {
    if (!S) return; const T0 = tier(), P = plots(); let ripe = 0;
    beds.forEach((b, bi) => { const on = T0 >= bi + 1; b.g.visible = on; b.col.y1 = on ? b.y + .6 : b.y - 6; if (!on) return;
      for (const p of b.plots) { const e = P[p.n]; if (!e || !ITEMS[e.it] || !chunkGeo[e.it]) { if (p.item) { p.item = null; } p.knot.visible = false; p.flag.visible = false; continue; }
        if (p.item !== e.it) { p.item = e.it; while (p.pieces.length < SPOTS.length) { const m = new T.Mesh(chunkGeo[e.it], MAT.prop); m.castShadow = true; p.knot.add(m); p.pieces.push(m); } p.pieces.forEach((m, i) => { m.geometry = chunkGeo[e.it]; m.position.set(SPOTS[i][0], 0, SPOTS[i][1]); m.rotation.set(i * 1.3, i * 2.1, i * .7); }); }
        const g = growth(e), done = g >= 1; p.knot.visible = true; if (done) ripe++;
        // it grows in steps you can see: one piece, then more, each swelling
        p.pieces.forEach((m, i) => { const k = clamp(g * SPOTS.length - i * .8, 0, 1), s = SPOTS[i][2] * (.25 + .75 * smooth(0, 1, k)) * 2.1; m.visible = k > 0; m.scale.setScalar(s); m.position.y = s * .12 + (done ? Math.abs(Math.sin(t * 9 + i * 1.7)) * .025 : 0); });
        p.flag.visible = done; if (done) p.flag.rotation.y = Math.sin(t * 2.2 + p.n) * .5; } });
    if (ripe && !ripeTold && T0) { const p = hero.pos; if (Math.hypot(p.x - HOME.x, p.z - HOME.z) < 30) { ripeTold = 1; toast(ripe > 1 ? `${ripe} knots in the rock garden are ripe.` : 'A knot in the rock garden is ripe.', 3500); } } if (!ripe) ripeTold = 0;
  });

  function preview() { const g = new T.Group(), m = new T.Mesh(bedGeo, MAT.prop); m.scale.setScalar(.3); g.add(m); const f = new T.Mesh(flagGeo, MAT.prop); f.scale.setScalar(.5); f.position.set(.3, .12, -.1); g.add(f); return [g, .9, .3]; }
  return { preview, beds, get found() { return b0; }, all, growth, finest, use, DROPS, plots };
})();
