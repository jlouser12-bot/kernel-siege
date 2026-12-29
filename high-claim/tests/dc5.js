tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; state.camYaw = 6 * Math.PI / 4; state.camPitch = .15; run(1.5); renderFrame(); renderFrame();
const hits = new Map(); let on = false; const names = new Map(Object.entries(MAT).map(([k, m]) => [m, k]));
const wrap = m => { if (m.__w) return; m.__w = 1; const f = m.customProgramCacheKey; m.customProgramCacheKey = function () { if (on) hits.set(m, (hits.get(m) || 0) + 1); return f.call(this); }; };
scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(wrap); });
const fn = () => { renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); };
fn(); fn(); on = true; fn(); on = false;
const users = new Map(); scene.traverseVisible(o => { if (o.material && !Array.isArray(o.material)) users.set(o.material, (users.get(o.material) || 0) + 1); });
const out = [...hits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([m, n]) => [names.get(m) || m.type, n, users.get(m) || 0, m.version, m.transparent, m.vertexColors]);
// does something bump versions each frame?
const v0 = new Map(); scene.traverse(o => { if (o.material && !Array.isArray(o.material)) v0.set(o.material, o.material.version); }); run(.2); let bumped = 0; for (const [m, v] of v0) if (m.version !== v) bumped++;
return { total: [...hits.values()].reduce((a, b) => a + b, 0), out, bumped };
