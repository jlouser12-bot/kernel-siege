tap(0); run(.5); tap(0); run(2.5); const o = {};
for (const q of [3, 4]) { setLevel(q, 1); put(4.2, -1.5); state.camYaw = .6; state.camPitch = .25; run(.4); await shot('rich' + q); }
return LEVELS.map(l => l.name);
