tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base', 'pack']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(0, 1); state.auto = false; S.clock = .3; put(3, 4); run(.5);
const view = async (n, x, y, z, tx, ty, tz) => { for (let i = 0; i < 4; i++) { camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); renderFrame(); } await shot(n); return Math.round(renderer.info.render.triangles / 1000); };
const a = await view('%TAG%_a', 250, 60, 120, 0, 5, 0), b = await view('%TAG%_b', -330, 190, 40, -403, 150, -65), c = await view('%TAG%_c', 30, 80, 330, -60, 60, 0);
let sw = 0; scene.traverse(o => { if (o.userData.nearGeo) sw++; }); return { tris: [a, b, c], swapped: sw };
