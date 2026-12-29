tap(0); run(.5); tap(0); run(2.5); const o = { tr: [] };
const a = 1.1; let r = 20; while (main.local(Math.cos(a) * r, Math.sin(a) * r) > -100) r += .25; const ex = main.x + Math.cos(a) * (r + .5), ez = main.z + Math.sin(a) * (r + .5), top = main.at(main.x + Math.cos(a) * (r - .6), main.z + Math.sin(a) * (r - .6));
o.g = [groundAt(ex, ez, top + 3), top, groundAt(main.x + Math.cos(a) * (r - .6), main.z + Math.sin(a) * (r - .6), top + 3)];
S.up.f_climb = 1; computeStats(); hero.pos.set(ex, top - 1.2, ez); hero.vel.set(0, -1, 0); hero.grounded = false; state.camYaw = Math.atan2(Math.cos(a), Math.sin(a)); pad.axes[1] = -1;
for (let i = 0; i < 12; i++) { run(.1); o.tr.push([+(Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) - r).toFixed(2), +(hero.pos.y - top).toFixed(2), +hero.vel.y.toFixed(1), hero.grounded ? 1 : 0]); } return o;
