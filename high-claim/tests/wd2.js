const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.slots = 5; computeStats(); S.seen.whole = 1; setLevel(0, 1); state.auto = false; renderFrame();
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const spots = Object.values(ISLES);
for (let r = 0; r < 40; r++) { const isl = spots[(r * 7) % spots.length]; hero.pos.set(isl.x, isl.at(isl.x, isl.z) + 1, isl.z); hero.vel.set(0, 0, 0); pad.axes[0] = rnd() * 2 - 1; pad.axes[1] = rnd() * 2 - 1; B(0, r % 3 === 0 ? 1 : 0); B(7, r % 4 === 0 ? 1 : 0); B(2, r % 5 === 0 ? 1 : 0); run(1.5); renderFrame(); }
const bad = (WELD.old || []).filter(e => e[0].version > 0).map(e => e[1] + ':' + e[2]);
return { errs: errs.slice(0, 3), welded: WELD.n, old: (WELD.old || []).length, mutatedAfterWeld: bad.slice(0, 10), nBad: bad.length };
