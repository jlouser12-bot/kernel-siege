const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async (n, a, up, d) => { const c = hero.pos.clone().add(V3(0, 1.0, 0)); camera.position.set(c.x + Math.sin(hero.yaw + a) * d, c.y + up, c.z + Math.cos(hero.yaw + a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
pad.axes[1] = -1; run(1.2); await view('%TAG%_run1', 2.6, .5, 3.4); run(.13); await view('%TAG%_run2', Math.PI, .6, 3.4); pad.axes[1] = 0; run(.5);
B(0, 1); run(.1); B(0, 0); run(.25); await view('%TAG%_jump', 2.6, .5, 3.6);
run(.2); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.3); B(0, 1); pad.axes[1] = -.6;
for (let i = 0; i < 6; i++) { run(i ? .1 : .06); await view('%TAG%_u' + i, 2.7, 1.2, 5.5); } run(2); await view('%TAG%_glide', 2.9, 2.2, 6.5);
B(6, 1); run(1.4); await view('%TAG%_dive', 2.4, 1.5, 6); B(6, 0); run(1.5);
return { errs };
