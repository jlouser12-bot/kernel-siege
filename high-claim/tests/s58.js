tap(0); run(.5); tap(0); run(2.5); const o = { err: [] }; window.addEventListener('error', e => o.err.push(e.message));
B(5, 1); run(.1); B(5, 0); run(.2); o.locked = [charge.cd, getComputedStyle(document.getElementById('charge')).display];
S.up.t_charge = 1; S.up.p_pack3 = 1; computeStats(); ST.pickTier = 3; ST.pickPower = 10; const near = nodes.filter(n => n.isle === 'main' && n.alive && !n.d.dig).sort((a, b) => a.x - b.x); const n0 = near[3];
hero.pos.set(n0.x + 1.8, n0.y + .1, n0.z); hero.grounded = true; run(.5); o.chip = document.getElementById('charge').textContent; const cnt = nodes.filter(n => n.alive && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) - n.r < 6).length; const hp0 = n0.hp;
B(5, 1); run(.05); B(5, 0); run(.12); await shot('blast'); run(1.5); o.hit = [cnt, hp0, n0.hp, n0.alive, charge.cd > 20, { ...S.pack }]; o.chip2 = document.getElementById('charge').textContent;
B(5, 1); run(.05); B(5, 0); run(.2); o.again = charge.cd < 24; run(26); o.ready = [charge.cd, document.getElementById('charge').textContent]; o.pv = Preview.get('t_charge').length; return o;
