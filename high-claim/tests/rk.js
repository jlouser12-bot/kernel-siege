tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); run(1); hero.root.visible = false; hero.scarves.forEach(s => s.m.visible = false);
const near = k => lists[k].filter(r => Math.hypot(r.x - main.x, r.z - main.z) < 30).sort((a, b) => b.s - a.s)[0];
const tri = g => g.attributes.position.count / 3; let i = 0;
for (const k of ['r0', 'r1', 'r2']) { const r = near(k); if (!r) continue; const a = 1 + i * 2; camera.position.set(r.x + Math.sin(a) * 4.2 * r.s, r.y + 1.6 * r.s, r.z + Math.cos(a) * 4.2 * r.s); camera.lookAt(r.x, r.y + .5 * r.s, r.z); camera.updateMatrixWorld(); renderFrame(); renderFrame(); await shot('%TAG%_' + i); i++; }
return { tris: ROCKS.map(tri), n: ['r0', 'r1', 'r2'].map(k => lists[k].length) };
