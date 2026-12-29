tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1);
const t = lists.t0[0]; put(t.x + 5, t.z + 5); state.camYaw = Math.atan2(5, 5); state.camPitch = -.35; run(.4); await shot('tree');
return [t, Pos()];
