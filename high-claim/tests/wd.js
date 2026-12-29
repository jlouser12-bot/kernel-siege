tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async (n, a, up, d, h = 1) => { const c = hero.pos.clone().add(V3(0, h, 0)); camera.position.set(c.x + Math.sin(hero.yaw + a) * d, c.y + up, c.z + Math.cos(hero.yaw + a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
await view('%TAG%_stand', 3.6, .5, 3.0);
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.3); B(0, 1); pad.axes[1] = -1; run(3);
await view('%TAG%_glide', Math.PI, 4.6, 7.2, .2);
return 1;
