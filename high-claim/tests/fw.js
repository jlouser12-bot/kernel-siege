const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1); hero.setPlume('fire'); run(.2);
const view = async (n, a, up, d, h = 1) => { const c = hero.pos.clone().add(V3(0, h, 0)); camera.position.set(c.x + Math.sin(hero.yaw + a) * d, c.y + up, c.z + Math.cos(hero.yaw + a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
await view('fw_stand', 3.6, .5, 3.0); run(.12); await view('fw_stand2', 3.6, .5, 3.0);
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.3); B(0, 1); pad.axes[1] = -1; run(3);
await view('fw_glide', Math.PI, 4.6, 7.2, .2); run(.15); await view('fw_glide2', Math.PI, 2.6, 4.6, .4); S.clock = .9; run(.3); await view('fw_night', Math.PI, 4.6, 7.2, .2);
B(6, 1); run(1.2); await view('fw_dive', 2.4, 1.5, 6);
return { errs };
