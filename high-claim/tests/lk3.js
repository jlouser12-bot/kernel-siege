const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; state.auto = false;
for (const lv of [2, 3, 4, 5]) { setLevel(lv, .5); hero.pos.set(2, main.local(2, 6) + .1, 6); state.camYaw = .5; state.camPitch = .28; run(1); renderFrame(); await shot('lv' + lv); }
return errs;
