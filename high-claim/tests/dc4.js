tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; state.camYaw = 6 * Math.PI / 4; state.camPitch = .15; run(1.5); renderFrame(); renderFrame();
const fn = () => { renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); }; for (let i = 0; i < 20; i++) fn();
await profStart(); for (let i = 0; i < 200; i++) fn(); return await profStop();
