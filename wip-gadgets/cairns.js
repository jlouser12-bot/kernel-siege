/* ---------- surveyor's cairns: a mark to raise on every island of the high skies ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. The steer: a new thing to do, no movement
   button, nothing that hauls for him, modest reward, next to nothing extra to draw.
   What it is: with the surveyor's kit, every island from the crystal heights upward has one survey stake standing at its
   highest clear point, with a small pennant. Climb to it, press X, and he stacks a cairn there from a few pieces of that
   island's own rock: five stones go up one on another and the pennant runs to the top. Each cairn pays a small fee from
   the surveyors' guild, and a sky with every island marked pays a larger one. The toast after each one says how many
   islands are left in that sky. It gives him a reason to stand on every island of the long roads, and it spends ore
   instead of handing it out.
   Two instanced meshes in all (stakes, cairns): two draw calls however many islands there are. Pennants are read by shape
   and motion, never by colour. No flash, no shake. */
const CAIRN = {
  upgrade: { id: 't_cairn', track: 'tools', name: 'Surveyor\'s kit', desc: 'A bundle of stakes and a guild ledger. Every island of the high skies gets a survey stake at its highest point. Climb up to it and stack a cairn from a few pieces of that island\'s rock: the guild pays a fee for each one, and more for every sky you finish.', mats: { steel: 4, skyglass: 3, gear: 1 }, fx: { cairn: 1 } },
  after: 't_line2',
  from: 3,        // lowest sky band that gets stakes (gkit.bandOf: 3 is the crystal heights)
  minR: 6,        // islands smaller than this get none
  stones: 4,      // pieces of the island's commonest ore a cairn takes
  fee: 25,        // coins per cairn, times (band - 1)
  sky: 160,       // coins for a finished sky, times (band - 1)
};
{ const u = CAIRN.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === CAIRN.after); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_pearl'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const cairns = (() => {
  const on = () => (ST.cairn || 0) > 0, store = () => S.cairns || (S.cairns = {}), paid = () => S.cairnSky || (S.cairnSky = {});
  const wood = C('#6d4440'), dark = C('#3d3346'), cream = C('#f6ecd8'), brass = C('#d9a441'), red = C('#d8433a'), rockA = C('#8f8791'), rockB = C('#a59ca6'), rockC = C('#77707c');
  const SKY = ['the home isles', 'the canyon reefs', 'the storm belt', 'the crystal heights', 'the frost crown', 'the ruins', 'the high ruins', 'the quiet sky', 'the summit'];
  // a stake with a small pennant low on it; a cairn of five flat stones with the pennant at the top
  const stakeGeo = merge([paint(move(CYL(.03, .045, 1.5, 6), 0, .75, 0), wood), paint(move(new T.ConeGeometry(.2, .5, 3), .27, 1.25, 0, 0, 0, -1.5708, 1, 1, .12), cream, .15), paint(move(ICO(.06, 0), 0, 1.53, 0), brass, .4), ...[0, 1, 2].map(i => paint(move(rough(ICO(.16, 0), .2, 2, i), Math.sin(i * 2.1) * .3, .07, Math.cos(i * 2.1) * .3, 0, i, 0, 1, .6, 1), rockC))]);
  const cairnGeo = merge([...[[.5, .13, rockC], [.42, .36, rockA], [.34, .57, rockB], [.26, .75, rockA], [.17, .9, rockB]].map(([r, y, c], i) => paint(move(rough(ICO(r, 1), .14, 2.5, i * 3), Math.sin(i * 2.4) * .04, y, Math.cos(i * 2.4) * .04, 0, i * 1.3, 0, 1, .48, 1), c)), paint(move(CYL(.022, .03, 1.1, 5), 0, 1.5, 0), wood), paint(move(new T.ConeGeometry(.16, .4, 3), .22, 1.86, 0, 0, 0, -1.5708, 1, 1, .12), red, .15), paint(move(new T.ConeGeometry(.1, .26, 3), .16, 1.62, 0, 0, 0, -1.5708, 1, 1, .12), cream, .15), paint(move(ICO(.05, 0), 0, 2.07, 0), brass, .4)]);

  /* ----- where each stake stands: the highest clear, fairly level point of the island ----- */
  const sites = []; let ready = false, stakes, piles; // { k, band, x, y, z, item }; worked out on the first frame of play, when every sky's file has added its islands and rocks
  function init() { ready = true; for (const k in ISLES) { const I = ISLES[k]; if (!I || I.solo || I.R < CAIRN.minR || k === 'main') continue; /* I.solo: a held-back island that no system may hand out as a goal */ const band = gkit.bandOf(I.y); if (band < CAIRN.from) continue; let best = null;
    for (let a = 0; a < 6.283; a += .392) for (let d = 0; d <= I.R * .8; d += 1.5) { const x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d, y = I.at(x, z); if (!(y > -100) || Math.abs(y - I.y) > 30) continue; if ([[.7, 0], [-.7, 0], [0, .7], [0, -.7]].some(([u, v]) => Math.abs(I.at(x + u, z + v) - y) > .5)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.2 && y < c.y1 + 1 && y > c.y0 - 2) || nodes.some(n => n.isle === k && Math.hypot(n.x - x, n.z - z) < (n.r || 1) + 1.4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < Math.min(s.r || 2, 2.5) + 1.2 && Math.abs((s.y ?? y) - y) < 4)) continue; if (!best || y > best.y) best = { x, y, z }; if (d === 0) break; }
    if (!best) continue; const cnt = {}; for (const n of nodes) if (n.isle === k && !n.geode && !n.d.dig && ITEMS[n.d.item] && !gkit.ROAD.includes(n.d.item)) cnt[n.d.item] = (cnt[n.d.item] || 0) + 1; const item = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0] || null; sites.push({ k, band, item, ...best }); }
  const N = Math.max(1, sites.length), mk = geo => { const m = new T.InstancedMesh(geo, MAT.prop, N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; }; stakes = mk(stakeGeo); piles = mk(cairnGeo); hook(); }
  const D = new T.Object3D();
  const inSky = b => sites.filter(s => s.band === b), left = b => inSky(b).filter(s => !store()[s.k]).length, skyName = b => SKY[b] || 'this sky';

  let rise = null; // the cairn being stacked: { s, t }
  const hook = () => sites.forEach(s => { s.st = { id: 'cairn', name: 'Survey stake', x: s.x, z: s.z, y: s.y, r: 1.7, hidden: () => !on() || !!store()[s.k] || !ISLES[s.k].group.visible,
    prompt: () => { const need = s.item ? `${CAIRN.stones} ${ITEMS[s.item].name.toLowerCase()}` : 'nothing'; return s.item && (S.pack[s.item] || 0) < CAIRN.stones ? `Survey stake: a cairn here takes ${need} (you carry ${S.pack[s.item] || 0})` : (s.item ? `Stack a cairn here (${need})` : 'Stack a cairn here from the loose stones'); },
    use: () => { if (s.item && (S.pack[s.item] || 0) < CAIRN.stones) return toast(`A cairn is stacked from the island's own rock: carry ${CAIRN.stones} ${ITEMS[s.item].name.toLowerCase()} up here. ${left(s.band)} of ${inSky(s.band).length} islands in ${skyName(s.band)} are still unmarked.`, 6500);
      if (s.item) { S.pack[s.item] -= CAIRN.stones; if (!S.pack[s.item]) delete S.pack[s.item]; } store()[s.k] = 1; rise = { s, t: 0, n: 0 }; const fee = CAIRN.fee * Math.max(1, s.band - 1); S.coin += fee; S.stats.earned = (S.stats.earned || 0) + fee; S.stats.cairns = (S.stats.cairns || 0) + 1; sfx('drop');
      const l = left(s.band); if (!l && !paid()[s.band]) { paid()[s.band] = 1; const g = CAIRN.sky * Math.max(1, s.band - 1); S.coin += g; S.stats.earned += g; rise.sky = 1; toast(`Cairn raised: ${fee} coins from the guild. And that is every island of ${skyName(s.band)} marked: ${g} more, with the surveyors' thanks.`, 8000); }
      else toast(`Cairn raised: ${fee} coins from the guild. ${l} of ${inSky(s.band).length} islands in ${skyName(s.band)} still to mark.`, 5000); Save.dirty = true; Save.tick && Save.tick(true); } }; stations.push(s.st); });

  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!ready) init(); if (!on()) { stakes.count = piles.count = 0; return; } const got = store(); let a = 0, b = 0, p = hero.pos;
    if (rise) { rise.t += dt; const s = rise.s, step = Math.min(5, Math.floor(rise.t / .22)); while (rise.n < step) { rise.n++; sfx('clink', .7 + rise.n * .12, .5); gkit.puff(s.x, s.y + rise.n * .2, s.z, .35, .6, (Math.random() - .5) * 1.2, .3, (Math.random() - .5) * 1.2); }
      if (rise.t > 1.25 && !rise.done) { rise.done = 1; sfx('ding', 1.3, .5); if (rise.sky) sfx('fanfare'); gkit.burst(s.x, s.y + 2, s.z, brass, rise.sky ? 20 : 10, rise.sky ? 2.6 : 1.6, .08, 3); } if (rise.t > 2) rise = null; }
    for (const s of sites) { if (!ISLES[s.k].group.visible || Math.abs(s.x - p.x) > 260 || Math.abs(s.z - p.z) > 260) continue; D.position.set(s.x, s.y, s.z); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1);
      if (got[s.k]) { const r = rise && rise.s === s ? rise.t : 9, k = clamp(r / 1.1), over = r < 1.5 ? Math.sin(clamp((r - 1.1) / .4) * 3.14) * .06 : 0; D.scale.set(1, Math.max(.02, k * k * (3 - 2 * k)) + over, 1); D.rotation.y = s.x; D.updateMatrix(); piles.setMatrixAt(b++, D.matrix); } /* it goes up stone by stone */
      else { D.rotation.y = Math.sin(t * 1.4 + s.x) * .5; D.rotation.z = Math.sin(t * 2.1 + s.z) * .03; D.updateMatrix(); stakes.setMatrixAt(a++, D.matrix); } } /* the stake's pennant swings in the wind */
    stakes.count = a; piles.count = b; if (a) stakes.instanceMatrix.needsUpdate = true; if (b) piles.instanceMatrix.needsUpdate = true;
  });

  function preview() { const g = new T.Group(), m = new T.Mesh(cairnGeo, MAT.prop); m.scale.setScalar(.5); g.add(m); return [g, .55, .5]; }
  return { preview, sites, left, store };
})();
