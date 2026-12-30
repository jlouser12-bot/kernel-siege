tap(0); run(.3); tap(0); run(1); S.road.n = S.road.n || {}; const P = hero.pos; const at = (isl, lx, lz, yaw) => { P.set(isl.x + lx, isl.y + isl.local(lx, lz) + .1, isl.z + lz); hero.vel.set(0, 0, 0); state.camYaw = yaw; run(.6); };
at(ISLES.crest5, -1, -5, 0); for (let i = 0; i < 4; i++) { run(.2); renderFrame(); } await shot('north_a');
at(ISLES.crestn2, 0, 2, 0); renderFrame(); await shot('north_b');
at(ISLES.crestn7, 0, 6, 0); renderFrame(); await shot('north_c'); return { p: P.toArray().map(v => +v.toFixed(1)), yaw: state.camYaw };
