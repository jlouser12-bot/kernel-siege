tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; for (let i = 0; i < 6; i++) renderFrame();
const P = Preview;
const ids = UPGRADES.map(u => u.id), p0 = renderer.info.programs.length, t0 = performance.now(); let n = 0; for (const id of ids.slice(0, 40)) { P.get(id); n++; } const t1 = performance.now(), p1 = renderer.info.programs.length; renderFrame(); renderFrame();
return { n, ms: Math.round(t1 - t0), programsBefore: p0, programsAfterPreviews: p1, programsAfterNextFrames: renderer.info.programs.length };
