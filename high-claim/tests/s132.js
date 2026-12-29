tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast']) document.getElementById(id).style.display = 'none';
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 160; B(0, 1); run(1.5); B(6, 1); const o = [];
for (const [n, dx] of [['d1', .9], ['d2', 1.5], ['d3', -.6], ['d4', 2.2]]) { window.DX = dx; run(.8); renderFrame(); await shot(n); o.push(+hero.vel.y.toFixed(1)); } return o;
