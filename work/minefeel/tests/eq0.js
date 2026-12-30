window.HALF=0;
// same blows, same frames per rock, same pieces, for every pick and every kind of rock. Run with the line off and on; the two outputs must match.
tap(0); run(.3); tap(0); run(.6); const out = {}, R0 = Math.random; let sd = 1; const spawnN = { v: 0 }; { const s0 = spawnChunk; } 
const types = [...new Set(nodes.map(n => n.type))]; const picks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], half = window.HALF || 0; let errs = [];
addEventListener('error', e => errs.push(e.message));
S.equip = []; const ids = picks.map(i => 't_pick' + i);
for (const pk of picks) { if (pk % 2 !== half) continue; for (const i of ids) delete S.up[i]; for (let i = 1; i <= pk; i++) S.up['t_pick' + i] = 1; computeStats();
  for (const ty of types) { const n = nodes.find(n => n.type === ty); if (n.d.tier > ST.pickTier) continue; if (Math.ceil(n.d.hp / ST.pickPower) > 14) continue; for (const c of chunks) scene.remove(c.m); chunks.length = 0; S.pack = {}; S.nodes = {};
    setNodeAlive(n, true); n.mesh.visible = true; n.grow = 1; n.seam = null; n.snap = 0; hero.pos.set(n.x + n.r + .7, n.y, n.z); hero.pos.y = n.isl.at(hero.pos.x, hero.pos.z); if (hero.pos.y < -100) hero.pos.y = n.y; hero.vel.set(0, 0, 0); hero.grounded = true; hero.yaw = -Math.PI / 2; hero.swing = 0; mining.hitDone = false; mining.target = null; state.panel = null; state.falling = false;
    Math.random = () => .5; let blows = 0, f = 0, hp = n.hp, given = 0; const id = S.nodes; for (; f < 60 * 12 && n.alive; f++) { hero.pos.y = n.y; updateNodes(1 / 60); mining.target = n; const ft = findTarget; findTarget = () => n; hero.grounded = true; updateMining(1 / 60, true); findTarget = ft; if (n.hp !== hp) { blows++; hp = n.hp; } for (const t of tick) if (String(t).includes('posing()')) t(state.t += 1 / 60, 1 / 60); }
    given = chunks.filter(c => !c.debris).length; Math.random = R0; out[pk + ty] = [blows, f, given, n.alive ? 'STANDS' : '']; } }
const h = Object.entries(out).map(([k, v]) => k + ':' + v.join('/')).join(' '); return 'EQ ' + Object.keys(out).length + ' | ' + h + ' | ' + errs.slice(0, 3).join() + '#' + (typeof minefeel !== 'undefined' ? minefeel.on + ' ' + minefeel.err : '');
