tap(0); run(.5); tap(0); run(2.5); const o = { err: [] }; window.addEventListener('error', e => o.err.push(e.message));
const w = nodes.filter(n => n.isle.startsWith('wreck')); o.n = w.length; o.hidden = w.every(n => !n.mesh.visible);
o.clear = w.map(n => +Math.min(...colliders.filter(c => c.r && c !== n.col && c.y1 > n.y).map(c => Math.hypot(c.x - n.x, c.z - n.z) - c.r)).toFixed(1));
o.edge = w.map(n => { const i = ISLES[n.isle]; return [0, 1, 2, 3, 4, 5, 6, 7].every(k => i.local(n.x - i.x + Math.cos(k * .785) * 2, n.z - i.z + Math.sin(k * .785) * 2) > -100); });
for (const id of UPGRADES) if (!id.locked) S.up[id.id] = 1; computeStats(); run(.3); o.shown = w.every(n => n.mesh.visible);
const n = w[0]; hero.pos.set(n.x + 2.4, n.y + .2, n.z); hero.grounded = true; hero.yaw = -Math.PI / 2; state.camYaw = Math.PI / 2 + .5; state.camPitch = .25; run(.6); await shot('wreck'); hero.pos.set(n.x + 1.6, n.y + .2, n.z); run(.2); o.gy = [+hero.pos.y.toFixed(2), +n.y.toFixed(2)]; S.pack = {}; pad.axes[0] = 0; hero.yaw = -Math.PI / 2; B(7, 1); run(6); B(7, 0); o.pack = { ...S.pack }; o.alive = n.alive; UI.open('map'); run(.2); await shot('map2'); return o;
