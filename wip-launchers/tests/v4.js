tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = S.seen.summit = 1; computeStats(); run(.2); if (state.panel) UI.close();
const c = ISLES.belt2, o = { power: ST.drumPower }; const y = groundAt(c.x, c.z, 900); S.drums = [{ x: c.x, y, z: c.z, yaw: 0, tilt: 70 }]; run(.2);
hero.pos.set(c.x, y + .2, c.z); hero.vel.set(0, 0, 0); let top = 0, exit = null, k = 0;
for (; k < 600; k++) { if (hero.pos.y - y > 18) B(0, 1); advance(1 / 60); top = Math.max(top, hero.pos.y - y); if (!state.launch && k > 30 && exit === null) { exit = +(hero.pos.y - y).toFixed(1); break; } }
B(0, 1); let top2 = 0; for (let j = 0; j < 300; j++) { advance(1 / 60); top2 = Math.max(top2, hero.pos.y - y); } B(0, 0);
o.apex = +top.toFixed(1); o.exitAt = exit; o.afterExitTop = +top2.toFixed(1); return o;
