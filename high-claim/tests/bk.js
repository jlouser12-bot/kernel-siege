window.TAG="on";const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
setLevel(0, 1); const T = window.TAG || 'x', o = { log: [] }; const snap = async n => { renderFrame(); await shot(T + '_' + n); };
const lg = n => o.log.push([n, +(hero.bank || 0).toFixed(2), +(hero.bankShift || 0).toFixed(2), +Math.hypot(hero.vel.x, hero.vel.z).toFixed(1)]);
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.05); B(0, 1); pad.axes[1] = -1; run(3.5); await snap('a0'); lg('level');
// A: left stick pushed left
pad.axes[0] = -1; pad.axes[1] = -.2; let last = 0, i = 1; for (const t of [.2, .45, .7, 1, 1.5, 2.2]) { run(t - last); last = t; lg('L' + t); await snap('a' + i++); }
pad.axes[0] = 0; pad.axes[1] = -1; state.camYaw = hero.yaw + Math.PI; look.copy(hero.pos); run(2.5);
// B: steady forward, camera turned left with the right stick (a held, carving turn), then released
pad.axes[2] = -1; last = 0; i = 1; for (const t of [.25, .6, 1, 1.6]) { run(t - last); last = t; lg('C' + t); await snap('b' + i++); }
pad.axes[2] = 0; last = 0; for (const t of [.25, .6, 1.2]) { run(t - last); last = t; lg('R' + t); await snap('b' + i++); }
// C: the other way
pad.axes[2] = 1; run(1); lg('right'); await snap('c1'); pad.axes[2] = 0; run(1.5);
// dive must be unchanged
B(6, 1); run(1.2); pad.axes[2] = -1; run(.5); lg('dive'); await snap('d1'); pad.axes[2] = 0; B(6, 0);
o.errs = errs; return o;
