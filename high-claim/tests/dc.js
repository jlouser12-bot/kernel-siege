tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; run(1); renderFrame();
const o = { pos: Pos(), calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
// count main-pass and shadow-pass draws per bucket
const cnt = {}, add = (k, n = 1) => { cnt[k] = (cnt[k] || 0) + n; };
const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), sp = new T.Sphere(), names = new Map(Object.entries(MAT).map(([k, m]) => [m, k]));
let vis = 0; const far = [0, 0, 0, 0, 0], small = [0, 0, 0, 0];
scene.traverseVisible(o2 => { if (!(o2.isMesh || o2.isPoints || o2.isLine)) return; const g = o2.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sp.copy(o2.boundingSphere || g.boundingSphere).applyMatrix4(o2.matrixWorld); if (o2.frustumCulled && !fr.intersectsSphere(sp)) return; vis++;
  const d = sp.center.distanceTo(camera.position), px = sp.radius / Math.max(d, .1) * 720 / (2 * Math.tan(25 * Math.PI / 180)) * 2;
  far[d < 40 ? 0 : d < 100 ? 1 : d < 200 ? 2 : d < 400 ? 3 : 4]++; small[px < 4 ? 0 : px < 10 ? 1 : px < 30 ? 2 : 3]++;
  const m = Array.isArray(o2.material) ? o2.material[0] : o2.material; add((names.get(m) || m.type + (m.transparent ? ':tr' : '')) + (o2.isInstancedMesh ? ':inst' : '')); });
let all = 0, casters = 0; scene.traverseVisible(o2 => { if (o2.isMesh) { all++; if (o2.castShadow) casters++; } });
o.vis = vis; o.far = far; o.small = small; o.cnt = cnt; o.allMeshes = all; o.casters = casters; o.mats = new Set(); let nm = 0; const ms = new Set(); scene.traverseVisible(o2 => { if (o2.material) ms.add(Array.isArray(o2.material) ? o2.material[0] : o2.material); }); o.mats = ms.size; o.programs = renderer.info.programs.length;
return o;
