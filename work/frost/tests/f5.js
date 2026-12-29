tap(0); run(.5); tap(0); run(2.5); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats();
const c = cables.find(c => c.stat === 'jawLine'); const q = c.A; const o = [];
hero.pos.set(q.x + .9, groundAt(q.x + .9, q.z + .5, q.y) , q.z + .5); hero.grounded = true; state.zip = null; run(.4);
o.push(document.querySelector('#prompt').textContent, Pos(), nearestStation()?.id); tap(2); run(.3);
o.push(!!state.zip, state.zip && state.zip.c.stat, Pos(), Object.keys(state).filter(k => state[k] && typeof state[k] === 'object'));
run(3); o.push(Pos(), !!state.zip, hero.grounded); return o;
