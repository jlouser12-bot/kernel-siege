tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; for (let i = 0; i < 6; i++) renderFrame();
hero.pos.set(main.x + 5, main.y + 3, main.z + 19); look.copy(hero.pos); run(.02); renderFrame();
const v = new THREE.Vector3(); let near = 0, hid = 0; scene.traverse(o => { if (!o.isMesh || !o.visible) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); v.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); let av = true; for (let p = o; p; p = p.parent) if (!p.visible) av = false; if (av && v.distanceTo(camera.position) < 40) { near++; if (o.layers.mask === 32) hid++; } });
return { near, hid, calls: renderer.info.render.calls };
