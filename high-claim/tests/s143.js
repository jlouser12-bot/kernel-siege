tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1;
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; B(0, 1); pad.axes[1] = -1; run(4); B(6, 1); run(1.5); renderFrame();
const w = hero.wings[0], f = a => a.map(x => +x.toFixed(2)), dir = (o, v) => f(v.clone().transformDirection(o.matrixWorld).toArray());
const fwd = V3(Math.sin(hero.yaw), 0, Math.cos(hero.yaw));
return { yaw: hero.yaw, fwd: f(fwd.toArray()), root: f(w.root.rotation.toArray().slice(0, 3)), inner: f(w.inner.rotation.toArray().slice(0, 3)), outer: f(w.outer.rotation.toArray().slice(0, 3)), packY: dir(hero.pack, V3(0, 1, 0)), packZ: dir(hero.pack, V3(0, 0, 1)), rootNegZ: dir(w.root, V3(0, 0, -1)), rootX: dir(w.root, V3(1, 0, 0)), outerX: dir(w.outer, V3(1, 0, 0)), outerNegZ: dir(w.outer, V3(0, 0, -1)), packRot: f(hero.pack.rotation.toArray().slice(0, 3)), vel: f(hero.vel.toArray()) };
