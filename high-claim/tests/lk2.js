tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['g_engine1','g_engine2','g_engine3','g_beacon1', 'g_beacon2']) S.up[id] = 1; computeStats();
setLevel(0, 1); state.auto = false; const gl = renderer.getContext(), px = new Uint8Array(4), o = {};
const T0 = (K = 6) => { renderFrame(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < K; i++) renderFrame(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Math.round((performance.now() - t) / K); };
const at = (name, isl, lx, lz, yaw, pitch) => { hero.pos.set(isl.x + lx, isl.y + isl.local(lx, lz) + .1, isl.z + lz); hero.vel.set(0, 0, 0); state.camYaw = yaw; state.camPitch = pitch; run(1.5); o[name] = T0(); };
S.clock = .3; at('home', main, 2, 6, .5, .28); at('home_sky', main, 2, 6, .5, -.25); at('belt', belt1, 2, 3, 1.0, .25); S.clock = .9; at('home_night', main, 2, 6, .5, .28);
return o;
