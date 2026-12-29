tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats(); const out = [];
for (const st of ['zip', 'lift']) { const c = cables.find(q => q.stat === st), q = c.B; for (const [ox, oz] of [[.9, .5], [-.9, -.5], [0, 1], [0, -1]]) { const g = groundAt(q.x + ox, q.z + oz, q.y); hero.pos.set(q.x + ox, g, q.z + oz); hero.grounded = true; state.zip = null; run(.4); out.push([st, ox, oz, +g.toFixed(1), +(q.y - 3.2).toFixed(1), +hero.pos.y.toFixed(1), document.querySelector('#prompt').textContent.slice(0, 26)]); } }
return out;
