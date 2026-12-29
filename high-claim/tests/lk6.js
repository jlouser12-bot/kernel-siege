tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(0, 1); state.auto = false; S.clock = .3; hero.pos.set(20, main.local(20, 16) + .1, 16); hero.vel.set(0, 0, 0); hero.yaw = 3.9 + Math.PI; state.camYaw = 3.9; state.camPitch = .1; run(1.5); renderFrame(); await shot('%TAG%');
return 1;
