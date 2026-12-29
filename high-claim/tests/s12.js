tap(0); run(.5); tap(0); run(2.5); setLevel(1, 1);
const n = nodes[0], before = [n.x, n.z].map(v => +v.toFixed(1)); ST.pickPower = 99; hitNode(n); const after = [n.x, n.z].map(v => +v.toFixed(1));
const reg = S.nodes[n.id] - S.playtime; S.nodes[n.id] = S.playtime + 1; run(1.5);
const o = { before, after, reg, alive: n.alive, pos: S.nodePos[n.id], meshAt: [n.mesh.position.x, n.mesh.position.z].map(v => +v.toFixed(1)) };
put(5, 19); state.camYaw = .3; state.camPitch = .2; run(.3); await shot('light1');
tap(11); o.panel = state.panel; tap(11); o.panel2 = state.panel; tap(9); o.panel3 = state.panel;
const sv = JSON.parse(JSON.stringify(S)); startGame(upgradeSave(sv)); o.after2 = [n.x, n.z].map(v => +v.toFixed(1));
const old = JSON.parse(JSON.stringify(S)); delete old.nodePos; startGame(upgradeSave(old)); o.reset = [n.x, n.z].map(v => +v.toFixed(1));
return o;
