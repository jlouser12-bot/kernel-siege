tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(0, 1); state.auto = false; S.clock = .3; put(-5.5, 3.5); hero.yaw = 0; run(1);
const view = async (n, x, y, z, tx, ty, tz) => { camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); renderFrame(); renderFrame(); await shot(n); };
await view('%TAG%_pond', -4.5, 4.2, 7.5, -13, 1, 1); await view('%TAG%_low', -6.5, 1.9, 3, -14, 1, 0); await view('%TAG%_stream', -16, 4.5, 7, -24, 0, 0);
return {};
