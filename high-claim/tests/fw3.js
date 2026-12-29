const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1); hero.setPlume('fire');
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.3); B(0, 1); pad.axes[1] = -1; run(3);
for (const ig of [0, .5, 1]) { hero.ignite = ig; run(.1); const c = hero.pos.clone().add(V3(0, .4, 0)); camera.position.set(c.x + Math.sin(hero.yaw + Math.PI) * 4.6, c.y + 2.6, c.z + Math.cos(hero.yaw + Math.PI) * 4.6); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot('ig' + ig * 2); }
return { errs };
