'use strict';
 


window.fiveWeak = (() => {
  const near = (x, z, y, rmax) => colliders.find(c => Math.hypot(c.x - x, c.z - z) < .12 && c.r < rmax && Math.abs(c.y0 - y) < 3), done = [];
  { const x0 = frost1.x - 6.24, z0 = frost1.z - 4.57, x1 = frost1.x - 6.15, z1 = frost1.z - 6.55, dy = frost1.local(-6.15, -6.55) - frost1.local(-6.24, -4.57), M = new T.Matrix4(); let n = 0;
    scene.traverse(m => { if (!m.isInstancedMesh || m.material !== MAT.leaf) return; const a = m.instanceMatrix.array; for (let i = 0; i < m.instanceMatrix.count; i++) { const k = i * 16; if (Math.abs(a[k + 12] - x0) < .06 && Math.abs(a[k + 14] - z0) < .06 && Math.abs(a[k + 13] - frost1.y) < 6) { a[k + 12] += x1 - x0; a[k + 13] += dy; a[k + 14] += z1 - z0; m.instanceMatrix.needsUpdate = true; n++; } } });
    const c = near(x0, z0, frost1.y, .6); if (n && c) { c.x += x1 - x0; c.z += z1 - z0; c.y0 += dy; c.y1 += dy; } done.push(n); }
  { let n = 0; for (const c of colliders) if (c.arch) { c.x = c.arch[0]; c.z = c.arch[1]; n++; } done.push(n); }
  return done;
})();
