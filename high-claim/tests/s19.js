tap(0); run(.5); tap(0); run(2.5); const o = {};
S.stock = { copper: 20, bronze: 20, tin: 20, stone: 20, skyglass: 0 };
o.c1 = craft(UPGRADES.find(u => u.id === 't_pick1')); o.t1 = ST.pickTier; o.c2 = craft(UPGRADES.find(u => u.id === 't_pick2')); o.t2 = ST.pickTier; o.vis = hero.pickLevels.map(m => m.visible); o.up = Object.keys(S.up);
const sv = JSON.parse(JSON.stringify(S)); startGame(upgradeSave(sv)); o.t3 = ST.pickTier;
const n = nodes.find(q => q.type === 'skyglass' && q.isle === 'main'); o.tier = n.d.tier; put(n.x + 1.2, n.z + 1.2); hero.yaw = Math.atan2(-1.2, -1.2); run(.3); const before = n.hp; B(7, 1); run(3); B(7, 0); o.hp = [before, n.hp, n.alive]; o.toast = document.getElementById('toast').textContent; o.prompt = document.getElementById('prompt').textContent;
return o;
