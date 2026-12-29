const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'gull', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
S.time = .35; const view = async (n, side, up, d = 4.5) => { const g = skiff.grp, c = g.position.clone().add(V3(0, .5, 0)); camera.position.copy(c).add(V3(Math.sin(g.rotation.y + side) * d, up * d, Math.cos(g.rotation.y + side) * d)); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const P = [40, 18, 40]; S.barge = { mode: 'wait', k: 1, f: P, t: P, items: {} }; run(2.5);
await view('h1', 2.2, .5); await view('h2', 0, .25); await view('h3', 3.14, .25); await view('h4', 1.57, -.5); await view('h5', -1.2, 1.2, 3.5); await view('h6', 4.2, .9, 3.5);
return { errs };
