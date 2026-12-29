tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
state.auto = false; S.clock = .3; const o = {};
for (const [tag, out] of [['up0', 0], ['up1', 1080]]) { window.OUT = out; setLevel(0, 1); hero.pos.set(2, main.local(2, 6) + .1, 6); hero.yaw = .5 + Math.PI; state.camYaw = .5; state.camPitch = .28; run(1.5); renderFrame(); await shot(tag); o[tag] = [canvas.width, canvas.height]; }
return o;
