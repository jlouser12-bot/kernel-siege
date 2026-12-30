const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.seen.wings = 1; for (const id of ['guide', 'goal', 'toast', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
setLevel(0, 1); const T = window.TAG || 'on', o = { log: [] };
const behind = async n => { const f = { x: Math.sin(hero.yaw), z: Math.cos(hero.yaw) }, p = hero.pos; camera.position.set(p.x - f.x * 7.5, p.y + 2.6, p.z - f.z * 7.5); camera.lookAt(p.x, p.y + 1.2, p.z); camera.updateMatrixWorld(true); renderFrame(); await shotRaw(T + '_' + n + '_behind'); o.log.push([n, +(hero.bank * 57.3).toFixed(0), +((((hero.yaw - state.camYaw - Math.PI) % 6.283 + 9.42) % 6.283 - 3.14) * 57.3).toFixed(0)]); };
const game = async n => { advance(1e-4); renderFrame(); await shotRaw(T + '_' + n + '_game'); };
B(0, 1); run(.1); B(0, 0); run(.35); B(0, 1); run(.1); B(0, 0); run(.3); hero.pos.y += 300; run(.05); B(0, 1); pad.axes[1] = -1; run(3.5);
pad.axes[0] = -1; pad.axes[1] = -.2; run(.45); await game('s1'); await behind('s1'); run(.45); await game('s2'); await behind('s2');
pad.axes[0] = 0; pad.axes[1] = -1; state.camYaw = hero.yaw + Math.PI; look.copy(hero.pos); run(2.5);
pad.axes[2] = -1; run(.6); await game('c1'); await behind('c1'); run(.8); await game('c2'); await behind('c2'); pad.axes[2] = 0; run(2);
pad.axes[2] = 1; run(1); await game('c3'); await behind('c3'); pad.axes[2] = 0; run(2);
pad.axes[2] = -.4; run(2); await game('g1'); await behind('g1');
o.errs = errs; return o;
