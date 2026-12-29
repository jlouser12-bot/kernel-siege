const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; for (const id of ['guide', 'goal', 'toast', 'hud']) document.getElementById(id).style.display = 'none';
const Y = 80, list = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 1]]; list.forEach(([tone, mark], i) => { const [b] = griffin.preview(`grif:c:${tone}:${mark}`); b.position.set((i - 2) * .62, Y, 0); b.rotation.y = .5; b.scale.setScalar(1); scene.add(b); });
const [e] = griffin.preview('grif:e:0:2'); e.position.set(-1.9, Y + .22, 0); scene.add(e);
camera.position.set(.3, Y + .55, 2.6); camera.lookAt(0, Y + .25, 0); camera.fov = 32; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); renderFrame(); await shot('gr_row');
camera.position.set(-1.1, Y + .5, 1.1); camera.lookAt(-.62, Y + .27, 0); camera.updateMatrixWorld(); renderFrame(); await shot('gr_close');
camera.position.set(.62 - 1.0, Y + .35, -.9); camera.lookAt(.62, Y + .25, 0); camera.updateMatrixWorld(); renderFrame(); await shot('gr_back');
return { errs };
