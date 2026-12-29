const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
const o = {}; for (const id of ["hud"]) { const e = document.getElementById(id); if (e) e.style.display = "none"; } const snap = async n => { renderFrame(); await shot(n); };
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.05); B(0, 1); run(3); await snap('g_hover'); pad.axes[1] = -1; run(2.5); await snap('g_cruise');
pad.axes[0] = 1; pad.axes[1] = -.3; run(.5); await snap('g_turn'); pad.axes[0] = 0; pad.axes[1] = -1; run(1.5);
const y0 = hero.pos.y; B(6, 1); run(1.6); const yLow = hero.pos.y; await snap('g_dive'); B(6, 0); run(.3); await snap('g_pull1'); run(.4); await snap('g_pull2'); let top = hero.pos.y; for (let i = 0; i < 30; i++) { run(.1); top = Math.max(top, hero.pos.y); } o.dive = { lost: +(y0 - yLow).toFixed(1), back: +(top - yLow).toFixed(1), speedAfter: +Math.hypot(hero.vel.x, hero.vel.z).toFixed(1) }; await snap('g_swoop');
// chained dives: must always lose height overall
const yA = hero.pos.y; for (let i = 0; i < 6; i++) { B(6, 1); run(1); B(6, 0); run(1.6); } o.chain = +(hero.pos.y - yA).toFixed(1);
// updraft
const vn = vents[0]; hero.pos.set(vn.x, vn.y0 + 5, vn.z); pad.axes[1] = 0; hero.vel.set(0, 0, 0); run(1.2); await snap('g_vent');
// landing at home
hero.pos.set(main.x + 6, main.y + main.local(6, 16) + 6, main.z + 16); hero.vel.set(0, 0, 0); pad.axes[1] = -1; let t = 0; while (!hero.grounded && t < 14) { run(.05); t += .05; if (hero.landing > .6 && !o.flare) { o.flare = 1; await snap('g_land'); } } const p0 = hero.pos.clone(); pad.axes[1] = 0; run(.8); o.runout = +hero.pos.distanceTo(p0).toFixed(1); o.errs = errs; return o;
