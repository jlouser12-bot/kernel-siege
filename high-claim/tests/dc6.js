tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; state.camYaw = 6 * Math.PI / 4; state.camPitch = .15; run(1.5); renderFrame();
const l = []; scene.traverseVisible(o => { if (o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent) l.push(o); });
const d = l.map(o => Math.round(o.getWorldPosition(V3()).distanceTo(camera.position)));
const o = l[0]; return { n: l.length, geo: [...new Set(l.map(o => o.geometry.type + ':' + (o.geometry.attributes.position.count)))], dist: d.sort((a, b) => a - b).filter((x, i) => i % 10 === 0), parent: o.parent && [o.parent.type, o.parent.children.length, o.parent.parent && o.parent.parent.type], op: o.material.opacity, blend: o.material.blending, dw: o.material.depthWrite, side: o.material.side };
