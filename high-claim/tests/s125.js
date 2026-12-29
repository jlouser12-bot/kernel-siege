const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['hud', 'guide', 'goal', 'toast']) document.getElementById(id).style.display = 'none';
hero.pos.set(5, 90, 19); hero.vel.set(0, 0, 0); hero.grounded = false; state.camPitch = .42; run(.3); B(0, 1); run(.05); B(0, 0); run(.05); B(0, 1);
const names = []; const snap = async n => { renderFrame(); await shot(n); names.push(n); };
run(.35); await snap('f1'); run(.3); await snap('f2'); run(1.5); await snap('f3'); (pad.axes[0] = [0, -1][0], pad.axes[1] = [0, -1][1]); run(1.5); await snap('f4'); (pad.axes[0] = [1, -.3][0], pad.axes[1] = [1, -.3][1]); run(.6); await snap('f5'); (pad.axes[0] = [-1, -.3][0], pad.axes[1] = [-1, -.3][1]); run(.9); await snap('f6'); (pad.axes[0] = [0, 0][0], pad.axes[1] = [0, 0][1]);
return { errs, ax: typeof state.axes };
