const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async (n, a, up, d) => { const c = hero.pos.clone().add(V3(0, 1.0, 0)); camera.position.set(c.x + Math.sin(a) * d, c.y + up, c.z + Math.cos(a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const log = []; hero.open = 1; for (let i = 0; i < 6; i++) { run(i ? .17 : .02); log.push(+hero.open.toFixed(2) + "/" + +(hero.settle || 0).toFixed(2)); await view('st_' + i, 2.6, .5, 3.2); }
return { errs, log };
