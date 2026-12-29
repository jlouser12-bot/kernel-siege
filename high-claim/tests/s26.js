tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); const o = {};
const views = { home: [0, 0, main, 2.2], reef3: [reef3.x + 3, reef3.z + 3, reef3, .8], reef1: [reef1.x, reef1.z + 2, reef1, 2.4] };
for (const k in views) { const [x, z, isl, yaw] = views[k]; hero.pos.set(x, isl.at(x, z), z); hero.vel && hero.vel.set(0, 0, 0); hero.grounded = true; state.camYaw = yaw; run(1.2); renderFrame(); const base = renderer.info.render.triangles, calls = renderer.info.render.calls;
  const groups = {}; scene.traverse(m => { if (m.isInstancedMesh && m.visible) { const t = (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 | 0; (groups[t] ||= []).push(m); } });
  const r = {}; for (const t in groups) { groups[t].forEach(m => m.visible = false); renderFrame(); const d = base - renderer.info.render.triangles; if (d > 20000) r[t + 'x' + groups[t].length] = Math.round(d / 1000); groups[t].forEach(m => m.visible = true); }
  o[k] = { tri: Math.round(base / 1000), calls, inst: r }; }
await shot('far'); return o;
