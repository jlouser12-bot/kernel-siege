const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); run(.5);
const view = async (n, a, up, d) => { const c = hero.pos.clone().add(V3(0, 1.0, 0)); camera.position.set(c.x + Math.sin(hero.yaw + a) * d, c.y + up, c.z + Math.cos(hero.yaw + a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.3); B(0, 1); pad.axes[1] = -1; run(2.5);
const log = []; await view('%TAG%_0', Math.PI, 1.6, 6.5);
const turn = (sec, rate) => run(sec, () => { state.camYaw += rate / 60; });
turn(.4, 1.1); log.push(+hero.bank.toFixed(2)); await view('%TAG%_1', Math.PI, 1.6, 6.5); turn(1.2, 1.1); log.push(+hero.bank.toFixed(2)); await view('%TAG%_2', Math.PI, 1.6, 6.5); await view('%TAG%_2f', 0, .6, 6.5);
run(.4); log.push(+hero.bank.toFixed(2)); await view('%TAG%_3', Math.PI, 1.6, 6.5); run(1.2); log.push(+hero.bank.toFixed(2));
turn(1.2, -1.6); log.push(+hero.bank.toFixed(2)); await view('%TAG%_4', Math.PI, 1.6, 6.5); run(2);
pad.axes[0] = 1; pad.axes[1] = 0; run(.25); log.push(+hero.bank.toFixed(2)); await view('%TAG%_5', Math.PI, 1.6, 6.5); pad.axes[0] = 0; pad.axes[1] = -1; run(.5); log.push(+hero.bank.toFixed(2));
return { errs, log, sp: +Math.hypot(hero.vel.x, hero.vel.z).toFixed(1) };
