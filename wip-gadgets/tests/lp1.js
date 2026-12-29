setLevel(0, .6); const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); await new Promise(r => setTimeout(r, 3000)); S.seen.wings = 1; S.seen.letter = 1; if (S.settings) S.settings.lowHint = 0;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; S.up.p_loupe = 1; S.equip = ['p_loupe']; S.slots = Math.max(S.slots || 1, 1); computeStats(); run(.5); const out = { st: ST.loupe };
const wait = async n => { for (let i = 0; i < n; i++) { renderFrame(); await new Promise(r => setTimeout(r, 1000)); run(.02); } };
const pool = nodes.filter(n => n.isle === 'main' && n.alive && !n.d.dig && nodeOpen(n) && n.d.tier <= ST.pickTier); out.pool = pool.length;
const stand = (n, a, d = .7) => { const R = (n.r || .8) + d; hero.pos.set(n.x + Math.sin(a) * R, 0, n.z + Math.cos(a) * R); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, n.y + 3); hero.grounded = true; hero.vel.set(0, 0, 0); hero.yaw = a + Math.PI; };
const mineIt = n => { let T = 0; const pk = () => Object.values(S.pack).reduce((a, c) => a + c, 0), p0 = pk(); B(7, 1); while (n.alive && T++ < 600) run(.05); B(7, 0); run(2.5); return pk() - p0; };
/* a seamed rock from the good side, another from the wrong side */ const res = []; let shotDone = 0;
for (const n of pool) { if (res.length >= 8) break; S.pack = {}; stand(n, 0, 3); run(.4); if (typeof n.seam !== 'number') continue; const good = res.length % 2 === 0, a = n.seam + (good ? 0 : Math.PI); stand(n, a); run(.5);
  if (!shotDone && good) { shotDone = 1; state.camYaw = a + 2.2; state.camPitch = .4; state.dist = 6.5; run(.5); await wait(5); await shot('lp_seam'); stand(n, n.seam + 1.8); run(.6); await shot('lp_wrong'); stand(n, a); run(.4); }
  const s0 = S.stats.splits || 0, got = mineIt(n); if (good && res.length === 0) await shot('lp_split'); res.push([good ? 'good' : 'wrong', n.d.drops + (ST.extraDrop || 0), n.alive ? 'alive' : got, (S.stats.splits || 0) - s0, loupe.inside]); }
out.res = res; const seamed = nodes.filter(n => typeof n.seam === 'number').length, none = nodes.filter(n => n.seam === null).length; out.share = [seamed, none];
/* off: no mark, no bonus */ S.equip = []; computeStats(); run(1); out.off = [ST.loupe || 0, !!loupe.shown]; out.errs = errs; return out;
