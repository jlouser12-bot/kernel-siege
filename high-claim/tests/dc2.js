tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; run(1); const res = [];
const names = new Map(Object.entries(MAT).map(([k, m]) => [m, k]));
const count = () => { const cnt = {}, fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), sp = new T.Sphere(); const far = [0, 0, 0, 0, 0], small = [0, 0, 0, 0]; const owners = {};
  scene.traverseVisible(o2 => { if (!(o2.isMesh || o2.isPoints || o2.isLine)) return; const g = o2.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sp.copy(o2.boundingSphere || g.boundingSphere).applyMatrix4(o2.matrixWorld); if (o2.frustumCulled && !fr.intersectsSphere(sp)) return;
    const d = sp.center.distanceTo(camera.position), px = sp.radius / Math.max(d, .1) * 720 / (2 * Math.tan(25 * Math.PI / 180)) * 2; far[d < 40 ? 0 : d < 100 ? 1 : d < 200 ? 2 : d < 400 ? 3 : 4]++; small[px < 4 ? 0 : px < 10 ? 1 : px < 30 ? 2 : 3]++;
    const m = Array.isArray(o2.material) ? o2.material[0] : o2.material; const k = (names.get(m) || m.type + (m.transparent ? ':tr' : '')) + (o2.isInstancedMesh ? ':inst' : ''); cnt[k] = (cnt[k] || 0) + 1; });
  return { cnt, far, small }; };
for (let y = 0; y < 8; y++) { state.camYaw = y * Math.PI / 4; state.camPitch = .15; run(.4); renderFrame(); res.push([y, renderer.info.render.calls, Math.round(renderer.info.render.triangles / 1000)]); }
const best = res.slice().sort((a, b) => b[1] - a[1])[0]; state.camYaw = best[0] * Math.PI / 4; run(.4);
renderer.shadowMap.needsUpdate = false; renderer.info.reset(); renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); const mainOnly = renderer.info.render.calls;
return { res, mainOnly, ...count() };
