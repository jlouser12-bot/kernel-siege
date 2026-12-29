tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; for (let i = 0; i < 4; i++) renderFrame();
const seen = new Set(), by = {}; let bytes = 0, tris = 0, inst = 0;
scene.traverse(o => { const g = o.geometry; if (!g) return; const key = (o.material && (o.material.name || o.material.type)) + (o.isInstancedMesh ? ':inst' : ''); if (o.isInstancedMesh) inst += o.instanceMatrix.array.byteLength + (o.instanceColor ? o.instanceColor.array.byteLength : 0);
  if (seen.has(g)) return; seen.add(g); let b = 0; for (const k in g.attributes) b += g.attributes[k].array.byteLength; if (g.index) b += g.index.array.byteLength; for (const k in g.morphAttributes) for (const a of g.morphAttributes[k]) b += a.array.byteLength;
  bytes += b; const vis = o.visible; (by[key] ||= [0, 0])[0] += b; by[key][1]++; });
const top = Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 12).map(([k, v]) => [k, Math.round(v[0] / 1e6), v[1]]);
const rts = Object.entries(RT).map(([k, r]) => [k, r.width, r.height]);
return { geoMB: Math.round(bytes / 1e6), instMB: Math.round(inst / 1e6), geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, top, rts, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 };
