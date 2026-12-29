const TAG = '%TAG%';
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(2, 6); run(1);
const ship = window.airship || scene.children.find(o => o.isMesh && o.children.length === 1 && Math.abs(o.scale.x - 1.35) < .01);
const view = async (n, a, up, d, clock) => { S.clock = clock; run(.6); ship.updateMatrixWorld(true); const c = ship.localToWorld(V3(0, 2.6, 0)), f = ship.localToWorld(V3(Math.sin(a) * d, 2.6 + up, Math.cos(a) * d)); camera.position.copy(f); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(TAG + '_' + n); };
await view('side', 1.25, 1.5, 15, .3); await view('front', .5, -1.5, 13, .3); await view('rear', 2.6, 3, 14, .3); await view('night', 1.1, .5, 14, .9);
// from the ground, as he sees it
S.clock = .3; put(2, 6); run(.5); const p = ship.getWorldPosition(V3()); state.camYaw = Math.atan2(hero.pos.x - p.x, hero.pos.z - p.z); state.camPitch = -.12; run(.6); renderFrame(); await shot(TAG + '_ground');
let tris = 0; ship.traverse(o => { if (o.geometry) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return tris;
