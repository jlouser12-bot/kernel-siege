tap(0); run(.3); tap(0); run(3); S.seen.letter = 1; for (const id of ['g_engine3', 'g_beacon1', 'g_beacon2', 'f_grapple1', 'f_grapple2']) S.up[id] = 1; computeStats(); run(.5); const out = {};
const time = (label, f, n = 300) => { const t0 = performance.now(); for (let i = 0; i < n; i++) f(i); out[label] = +((performance.now() - t0) / n).toFixed(3); };
put(2, 10); state.camPitch = .25; run(.3); time('home_lookDown_ms', () => grapple.findAim()); state.camPitch = -.4; run(.2); time('home_lookUp_ms', () => grapple.findAim()); out.aimUp = !!grapple.findAim();
hero.pos.set(crest1.x + 4, crest1.at(crest1.x + 4, crest1.z) , crest1.z); look.copy(hero.pos); state.camYaw = 1; state.camPitch = -.3; run(.3); time('crest_lookUp_ms', () => grapple.findAim()); out.aimCrest = !!grapple.findAim();
out.tris = islands.slice(0, 6).map(i => i.group.children[0].geometry.attributes.position.count / 3 | 0); out.n = islands.length;
time('advance_ms', () => advance(1 / 60), 240); delete S.up.f_grapple1; delete S.up.f_grapple2; computeStats(); time('advance_without_ms', () => advance(1 / 60), 240); return out;
