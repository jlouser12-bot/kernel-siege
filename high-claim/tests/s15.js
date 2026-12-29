tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1); const o = [];
for (const [x, z, yaw] of [[5, 19, .3], [4.2, -1.5, 2], [0, 0, 4], [-15, 5, 1]]) { put(x, z); state.camYaw = yaw; state.camPitch = .2; run(.3); renderFrame(); o.push(renderer.info.render.triangles + ' ' + renderer.info.render.calls); }
await shot('cull'); return o;
