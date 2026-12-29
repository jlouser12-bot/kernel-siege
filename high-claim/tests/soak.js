const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.5); tap(0); run(2.5);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const count = () => { let n = 0, vis = 0; scene.traverse(o => { n++; }); return n; };
const snap = tag => { renderFrame(); const m = renderer.info.memory; return { tag, min: Math.round(S.playtime / 60), geo: m.geometries, tex: m.textures, prog: renderer.info.programs.length, objs: count(), tick: tick.length, stations: typeof stations !== 'undefined' ? stations.length : -1, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1, dom: document.getElementsByTagName('*').length }; };
window.SOAK_MIN = 30; const out = [snap('start')];
const spots = Object.values(ISLES); const MIN = +(window.SOAK_MIN || 30);
for (let r = 0; r < MIN; r++) {
  const isl = spots[Math.floor(rnd() * spots.length)]; hero.pos.set(isl.x + (rnd() - .5) * 6, isl.at(isl.x, isl.z) + 1, isl.z + (rnd() - .5) * 6); hero.grounded = false;
  for (let i = 0; i < 120; i++) { pad.axes = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * .6 - .3]; for (const b of [0, 2, 4, 5, 6, 7]) B(b, rnd() < .3 ? 1 : 0); if (rnd() < .04) tap(3); if (rnd() < .03) tap(12 + Math.floor(rnd() * 4)); run(.5); if (i % 4 === 0) renderFrame(); if (state.panel) { for (let k = 0; k < 3 && state.panel; k++) { tap([0, 1, 2, 13, 15][Math.floor(rnd() * 5)]); } if (state.panel) UI.close(); } }
  if (r % 5 === 4 || r === MIN - 1) out.push(snap('m' + (r + 1)));
}
return { out, errs: [...new Set(errs)].slice(0, 10) };
