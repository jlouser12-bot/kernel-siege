tap(0); run(.3); tap(0); run(2);
for (const id of ['g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7']) S.up[id] = 1; computeStats(); run(.5); S.seen.iceClimb = 1;
const N = frostRoad.N, w = N.walls[5], log = [];
for (let i = 0; i < 24; i++) { run(.5); log.push((w.blow.on ? 'B' : w.blow.warn ? 'w' : '.')); }
hero.pos.copy(w.A); hero.grounded = true; run(.2); stations.find(s => s.id === 'ice_w6').use(); const a = [];
for (let i = 0; i < 60; i++) { pad.axes[1] = -1; run(.1); a.push(state.frostMove ? +state.frostMove.t.toFixed(1) + (w.blow.on ? 'B' : '') : 'off'); if (!state.frostMove) break; }
return { log: log.join(''), a: a.join(' '), band: [w.blow.t0, w.blow.t1], play: state.play, P: Pos(), B: w.B.toArray() };
