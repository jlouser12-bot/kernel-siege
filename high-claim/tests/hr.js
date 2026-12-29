tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async (n, a, up, d) => { const c = hero.pos.clone().add(V3(0, 1.0, 0)); camera.position.set(c.x + Math.sin(a) * d, c.y + up, c.z + Math.cos(a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
await view('hr_front', .5, .3, 3.4); await view('hr_back', 3.6, .5, 3.4); await view('hr_side', 1.7, .2, 3.4);
return 1;
