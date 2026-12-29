tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; const out = [];
for (const y of [0, 3, 6]) { state.camYaw = y * Math.PI / 4; state.camPitch = .15; run(.4); for (let i = 0; i < 100; i++) renderFrame(); const r = []; for (let i = 0; i < 2; i++) { renderFrame(); r.push(renderer.info.render.calls + '/' + Math.round(renderer.info.render.triangles / 1000)); } out.push(r.join(' vs ')); }
const sc = sunLight.shadow.camera; return { out, shadowBox: [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far].map(Math.round), map: sunLight.shadow.mapSize.x };
