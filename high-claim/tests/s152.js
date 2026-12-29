const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'gull']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
S.time = .35; const view = async (n, side, up, d = 6) => { const g = skiff.grp, c = g.position.clone().add(V3(0, .7, 0)); camera.position.copy(c).add(V3(Math.sin(g.rotation.y + side) * d, up * d, Math.cos(g.rotation.y + side) * d)); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const P = [40, 18, 40];
for (const tier of [1, 2, 3]) { S.up[['a_ship', 'a_ship2', 'a_ship3'][tier - 1]] = 1; computeStats(); S.barge = { mode: 'wait', k: 1, f: P, t: P, items: { stone: tier * 70 } }; run(2.5); await view('bg_w' + tier, 2.2, .3);
  S.barge = { mode: 'out', k: 0, f: P, t: [140, 30, 140], items: { stone: tier * 90 } }; run(4); await view('bg_f' + tier, 2.3, .28); if (tier === 3) { await view('bg_top', 2.6, .9, 7); await view('bg_front', .5, .2, 6); } }
return { errs };
