// honest playthrough of the opening with no cheats: can the first upgrade be reached, and how long does it take?
const o = {}; tap(0); run(.5); tap(0); run(2.5);
const go = (x, z, s = 20, rn = 1, near = 1.9) => { B(4, rn); for (let i = 0; i < s * 60; i++) { const dx = x - hero.pos.x, dz = z - hero.pos.z, d = Math.hypot(dx, dz); if (d < near) break; const a = state.camYaw; pad.axes[0] = (dx * Math.cos(a) - dz * Math.sin(a)) / d; pad.axes[1] = (dx * Math.sin(a) + dz * Math.cos(a)) / d; advance(1 / 60); } pad.axes[0] = pad.axes[1] = 0; B(4, 0); };
const mine = id => { const n = nodes.find(q => q.id.startsWith(id) && q.alive); if (!n) return; go(n.x, n.z); B(7, 1); let i = 0; while (n.alive && i++ < 1200) advance(1 / 60); B(7, 0); run(1.5); };
const unload = () => { go(3.9, -4.6, 20, 1, .5); run(.2); o.st = nearestStation()?.id; tap(2); run(.2); };
const t0 = S.playtime;
mine('stone@main:2,-3'); mine('stone@main:-7.5'); o.pack1 = { ...S.pack }; unload();
mine('copper@main:-2.5'); mine('copper@main:14.5'); unload(); o.stock = { ...S.stock };
sell('copper_ore', 3); o.coin = S.coin; o.craft = craft(UPGRADES[0]); o.t = Math.round(S.playtime - t0); o.guide = GUIDE.find(q => !q.done(S))?.text;
// stepping stones to the spire with the starting jump
put(17, -14); o.hill = Pos();
const hop = (x, z) => { for (let k = 0; k < 6; k++) { const dx = x - hero.pos.x, dz = z - hero.pos.z, d = Math.hypot(dx, dz); if (d < 1) break; const a = state.camYaw; pad.axes[0] = (dx * Math.cos(a) - dz * Math.sin(a)) / d; pad.axes[1] = (dx * Math.sin(a) + dz * Math.cos(a)) / d; B(4, 1); run(.25); B(0, 1); run(.75); B(0, 0); run(.2); } pad.axes[0] = pad.axes[1] = 0; run(.4); };
o.steps = []; for (const s of steps) { hop(s.x, s.z); o.steps.push(Pos().concat(hero.grounded)); } hop(spire.x + 3, spire.z + 4); o.spire = Pos().concat(hero.grounded, S.stats.falls);
return o;
