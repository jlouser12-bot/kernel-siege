tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; state.camYaw = 6 * Math.PI / 4; state.camPitch = .15; run(.4); for (let i = 0; i < 6; i++) renderFrame();
const out = []; const v = new THREE.Vector3(); let n = 0, c = 0;
scene.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; n++; if (o.layers.mask !== 32) return; c++;
  if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  v.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); const d = v.distanceTo(camera.position);
  if (d < 80) out.push([Math.round(d), +(o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis()).toFixed(2), o.material.type, !!o.material.transparent, o.name || (o.parent && o.parent.name) || '']); });
return { n, c, near: out.sort((a, b) => a[0] - b[0]).slice(0, 40) };
