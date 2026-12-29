tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); S.road5 && 0; run(1);
const r = ISLES.ruin1, o = {}; o.ruin = [r.x, r.y, r.z, r.R];
o.near = FROSTROAD.map(i => [Object.keys(ISLES).find(k => ISLES[k] === i), +(Math.hypot(i.x - r.x, i.z - r.z) - i.R - r.R).toFixed(0), i.y]).sort((a, b) => a[1] - b[1]).slice(0, 4);
o.vents = vents.filter(v => v.y1 > 176 && v.y1 < 215).map(v => [v.x | 0, v.z | 0, v.y0 | 0, v.y1 | 0]);
o.ventMax = Math.max(...vents.filter(v => v.y1 > 176 && v.y1 < 219).map(v => v.y1));
o.walkMax = Math.max(...walks.map(w => Math.max(w.y0 ?? 0, w.y1 ?? 0, w.y ?? 0)));
o.tris = renderer.info.render.triangles; o.calls = renderer.info.render.calls;
const tri = {}; for (const [k, p] of [['hub', ISLES.frost1], ['loom', ISLES.frostl7], ['cauldron', ISLES.frostn7], ['jaw', ISLES.frostw7], ['w4', ISLES.frostw4]]) { hero.pos.set(p.x, groundAt(p.x, p.z, 500), p.z); hero.grounded = true; run(1.2); tri[k] = [renderer.info.render.triangles, renderer.info.render.calls]; }
o.tri = tri; hero.pos.set(0, groundAt(0, 0, 50), 0); run(1.2); o.home = [renderer.info.render.triangles, renderer.info.render.calls]; return o;
