tap(0); run(.5); tap(0); run(2.5); const o = {};
for (const q of [0, 1, 2]) { setLevel(q, .6); put(5, 19); state.camYaw = .3; state.camPitch = .2; run(.3); await shot('q' + q); }
return o;
