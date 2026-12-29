tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(0, 1); state.auto = false; const res = [];
for (let y = 0; y < 8; y++) { state.camYaw = y * Math.PI / 4; state.camPitch = .15; run(.4); renderFrame(); renderFrame(); renderFrame(); res.push([y, renderer.info.render.calls, Math.round(renderer.info.render.triangles / 1000)]); if (y === 6 || y === 5) await shot('%TAG%_y' + y); }
state.camYaw = 6 * Math.PI / 4; run(.4); renderFrame(); renderFrame();
const fn = () => { renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); }; fn(); fn(); const t0 = performance.now(); for (let i = 0; i < 30; i++) fn(); 
return { res, cpu: +((performance.now() - t0) / 30).toFixed(2) };
