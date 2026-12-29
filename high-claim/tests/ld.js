const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(.5); state.camYaw = 2.3; state.camPitch = .25;
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 3; run(.2); B(0, 1); pad.axes[1] = -.12; const y0 = hero.pos.y - 3.6; const log = [];
let n = 0; for (let i = 0; i < 900 && n < 12; i++) { run(.1); if (hero.pos.y < y0 + .9 || hero.grounded || n) { if (hero.grounded) { B(0, 0); pad.axes[1] = 0; } log.push([+hero.open.toFixed(2), +(hero.settle || 0).toFixed(2), hero.grounded ? 1 : 0]); renderFrame(); await shot('ld_' + n); n++; } }
return { errs, log: log.join(' ') };
