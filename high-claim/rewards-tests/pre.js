tap(0); run(.5); tap(0); run(2.4); await new Promise(r => setTimeout(r, 300)); document.getElementById('title').style.display = 'none'; document.getElementById('toast').style.visibility = 'hidden';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
window.at = (isl, lx, lz) => { hero.pos.set(isl.x + lx, 0, isl.z + lz); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
window.cam = (yaw, pitch, dist) => { state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; };
window.hud = v => { for (const id of ['guide', 'goal', 'hud', 'prompt', 'base', 'bMenu', 'bPack', 'bUse', 'bMine', 'bJump']) { const e = document.getElementById(id); if (e) e.style.visibility = v ? '' : 'hidden'; } };
const o = {};
