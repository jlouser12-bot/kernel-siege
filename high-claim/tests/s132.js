tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast']) document.getElementById(id).style.display = 'none';
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 260; B(0, 1); run(1.5); pad.axes[1] = -1; B(6, 1); const o = [];
for (const [n, dx] of [['d1', -.35], ['d2', .3], ['d3', -1], ['d4', 1]]) { window.DX = dx; run(.8); state.camYaw += n === 'd1' ? 0 : 0; renderFrame(); await shot(n); o.push(+hero.vel.y.toFixed(1)); }
window.DX = undefined; state.camYaw += 1.4; run(.5); renderFrame(); await shot('d5'); return o;
