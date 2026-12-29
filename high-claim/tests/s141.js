const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
const snap = async n => { renderFrame(); await shot(n); };
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.05); B(0, 1); pad.axes[1] = -1; run(4);
await snap('d0'); B(6, 1); const ts = [.12, .25, .45, .8, 1.5]; let last = 0, i = 1; for (const t of ts) { run(t - last); last = t; await snap('d' + i++); }
B(6, 0); pad.axes[0] = 0; return { errs, vy: hero.vel.y, hs: Math.hypot(hero.vel.x, hero.vel.z) };
