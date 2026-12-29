tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1); put(5, 19); run(.2); renderFrame();
const rows = []; scene.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3, n = o.isInstancedMesh ? o.count : 1; rows.push([Math.round(t * n), Math.round(t), n, o.castShadow ? 'S' : '', o.material.type]); } });
rows.sort((a, b) => b[0] - a[0]); return { tri: renderer.info.render.triangles, calls: renderer.info.render.calls, top: rows.slice(0, 22).map(r => r.join(' ')), meshes: rows.length };
