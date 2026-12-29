const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const g = hero.foldedWings('fire'); g.position.copy(hero.pos).add(V3(1.6, 1.4, 0)); scene.add(g);
const before = hero.wings[0].looks[hero.wingLook][1].geometry.morphAttributes.position.length; ST.emberWings = 1; hero.setGear(hero.pickLevel, hero.packLevel, hero.packTech, hero.wingLook + 1); run(.2);
const after = hero.wings[0].looks[hero.wingLook][1].geometry.morphAttributes.position.length;
const c = hero.pos.clone().add(V3(.8, 1, 0)); camera.position.set(c.x + Math.sin(3.4) * 4, c.y + .5, c.z + Math.cos(3.4) * 4); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot('fw2');
return { errs, before, after };
