const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
setLevel(0, 1); const o = { gentle: [], out: [] };
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.05); B(0, 1); pad.axes[1] = -1; run(3.5);
pad.axes[2] = -.3; for (let i = 0; i < 12; i++) { run(.25); o.gentle.push(+(hero.bank * 57.3).toFixed(0)); if (i == 8) { renderFrame(); await shot('gentle'); } }
pad.axes[2] = 0; for (let i = 0; i < 12; i++) { run(.25); o.out.push(+(hero.bank * 57.3).toFixed(0)); }
o.errs = errs; return o;
