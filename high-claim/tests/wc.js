const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
setLevel(2, 1); state.auto = false; S.clock = .3; put(3, 4); hero.yaw = 0; run(1);
const view = async n => { const c = hero.pos.clone().add(V3(0, 1, 0)); camera.position.set(c.x + Math.sin(3.6) * 3, c.y + .5, c.z + Math.cos(3.6) * 3); camera.lookAt(c); camera.updateMatrixWorld(); renderFrame(); await shot(n); };
const g0 = renderer.info.memory.geometries; await view('wc_default'); for (const n of ['dawn', 'glacier', 'aurora', null, 'ember']) { hero.setWingColor(n); run(.1); await view('wc_' + n); }
hero.setGear(hero.pickLevel, hero.packLevel, hero.packTech, 2); run(.1); await view('wc_look2_ember'); return { errs, g0, g1: renderer.info.memory.geometries };
