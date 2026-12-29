tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'gull', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
S.time = .3; const c = V3(main.x + 8.6, main.y + main.local(8.6, -9.2) + 2.2, main.z - 9.2);
const view = async (n, a, up, d) => { hero.pos.set(c.x + Math.sin(a) * (d - 4), c.y - 2.1, c.z + Math.cos(a) * (d - 4)); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 99) ; run(.1); camera.position.set(c.x + Math.sin(a) * d, c.y + up, c.z + Math.cos(a) * d); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
await view('cab_a', .2, 2.5, 12); await view('cab_b', 1.5, 3, 12); await view('cab_c', -1.2, 6, 11); await view('cab_d', 3.3, 3, 12);
S.time = .8; run(.2); await view('cab_n', .2, 2.5, 12);
return 1;
