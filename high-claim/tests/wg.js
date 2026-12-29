const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async (n, a, up, d) => { const c = hero.pos.clone().add(V3(0, 1.0, 0)); camera.position.set(c.x + Math.sin(a) * d, c.y + up, c.z + Math.cos(a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
await view('%TAG%_back', Math.PI, .4, 3.2); await view('%TAG%_side', 1.75, .2, 3.2); await view('%TAG%_q', 2.5, .5, 3.2); await view('%TAG%_front', .5, .3, 3.2);
return { errs, wl: hero.wingLook, tech: hero.packTech };
