const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); run(1);
const tri = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
const cam = async (n, x, y, z, tx, ty, tz) => { hero.root.visible = false; hero.scarves.forEach(s => s.m.visible = false); camera.position.set(main.x + x, main.y + y, main.z + z); camera.lookAt(main.x + tx, main.y + ty, main.z + tz); camera.updateMatrixWorld(); renderFrame(); renderFrame(); await shot(n); };
await cam('%TAG%_a', -3, 3.2, -4, -3, 3.6, -14); await cam('%TAG%_b', 8, 4, 8, 16, 3.5, 17); await cam('%TAG%_c', -10, 9, 30, -8, 3, 0); await cam('%TAG%_d', -14, 4.5, 8, -24, 4, -2);
S.clock = .8; run(.2); await cam('%TAG%_e', -10, 9, 30, -8, 3, 0);
return { errs, tris: TREES.map(tri).concat(TREES_FAR.map(tri), [tri(pineGeo)]), calls: renderer.info.render.calls, t: renderer.info.render.triangles };
