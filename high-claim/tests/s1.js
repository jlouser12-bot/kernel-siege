const o = {};
tap(0); run(1); o.panel = state.panel; await shot('01-letter'); tap(0); run(2.5); o.started = state.play; o.panel2 = state.panel;
put(4.5, -1); hero.yaw = 2.6; state.camYaw = hero.yaw + Math.PI - .3; state.camPitch = .28; run(.5); await shot('02-yard');
// mine the stone at (2,-3)
put(3.4, -2.2); state.camYaw = .9; run(.3); o.target = mining.target?.id; await shot('03-target'); B(7, 1); run(1.1); await shot('04-swing'); run(5); B(7, 0); run(2);
o.pack = {...S.pack}; o.mined = S.stats.mined; o.chunks = chunks.length;
put(3.6, -4.0); run(.3); o.station = nearestStation()?.id; tap(2); run(.3); o.stock = {...S.stock};
return o;
