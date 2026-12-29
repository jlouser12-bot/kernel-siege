const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
const o = {};
for (const cp of [-.3, .2, .7, 1.2]) { hero.pos.set(0, 400, 0); hero.vel.set(0, 0, 0); hero.grounded = false; B(0, 0); run(.1); B(0, 1); run(.2); B(0, 0); run(.1); B(0, 1); pad.axes[1] = -1; state.camPitch = cp; run(2.5); B(6, 1); run(2.2); o[cp] = [+Math.hypot(hero.vel.x, hero.vel.z).toFixed(1), +hero.vel.y.toFixed(1)]; renderFrame(); await shot('k' + cp); B(6, 0); B(0, 0); run(.3); }
o.errs = errs; return o;
