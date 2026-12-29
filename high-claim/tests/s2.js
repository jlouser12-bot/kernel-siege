const o = {};
tap(0); run(.5); tap(0); run(2.5);
// cheat some goods in, then drive the menus with the controller
S.stock = { stone: 20, copper_ore: 12, tin_ore: 6 }; S.coin = 100;
put(.9, -3.2); run(.3); o.st1 = nearestStation()?.id; tap(2); run(.2); await shot('10-trade'); tap(13); tap(2); o.afterSellOne = [S.coin, S.stock.copper_ore]; tap(1); run(.2);
put(6.3, -2.2); run(.3); o.st2 = nearestStation()?.id; tap(2); run(.2); await shot('11-catalog'); tap(0); run(.2); o.up = Object.keys(S.up); o.smelterStat = ST.smelter;
tap(5); run(.1); await shot('12-tools'); tap(5); tap(5); tap(5); run(.1); await shot('13-network'); tap(1); run(.2);
const sm = stations.find(s => s.id === 'smelter'); put(sm.x + .3, sm.z + .5); run(.3); o.st3 = nearestStation()?.id; tap(2); run(.2); tap(2); run(.2); await shot('14-smelter'); o.queue = S.smelt.length; tap(1); run(30); o.afterMelt = { ...S.stock }; 
state.camYaw = 2.4; state.camPitch = .3; run(.2); await shot('15-smelter-lit');
// craft everything by cheating, check effects
S.stock = { stone: 99, copper: 99, tin: 99, bronze: 99, skyglass: 99 }; S.coin = 5000;
for (const u of UPGRADES) if (!u.locked) craft(u); o.owned = Object.keys(S.up).length; o.ST = ST;
// bridge walk
put(bridge.A.x - 1, bridge.A.z); const go = (x, z, s, rn) => { B(4, !!rn); for (let i = 0; i < s * 60; i++) { const dx = x - hero.pos.x, dz = z - hero.pos.z, d = Math.hypot(dx, dz); if (d < .6) break; const a = state.camYaw; pad.axes[0] = (dx * Math.cos(a) - dz * Math.sin(a)) / d; pad.axes[1] = (dx * Math.sin(a) + dz * Math.cos(a)) / d; advance(1 / 60); } pad.axes[0] = pad.axes[1] = 0; B(4, 0); };
go(bridge.B.x + 2, bridge.B.z, 20); o.bridge = [Pos(), bridge.B.toArray().map(v => +v.toFixed(1))];
state.camYaw = -1.2; state.camPitch = .35; run(.3); await shot('16-east');
// zipline
const z1 = stations.find(s => s.id === 'zip1'); put(z1.x - .5, z1.z + .8); run(.3); o.st4 = nearestStation()?.id; state.camYaw = .5; await shot('17-zip'); tap(2); run(1.5); await shot('18-riding'); run(6); o.onSpire = [Pos(), hero.grounded, state.zip];
state.camYaw = 2; state.camPitch = .4; await shot('19-spire');
// fall with ore in the pack
S.pack = { stone: 3, copper: 2 }; put(4, 22); hero.yaw = 0; state.camYaw = Math.PI; pad.axes[1] = -1; run(3); pad.axes[1] = 0; run(6); o.fall = [Pos(), S.pack, S.bundle, S.stats.falls];
// save round trip
Save.writeLocal(); const raw = JSON.parse(localStorage.getItem('highclaim.save')); o.saved = [raw.v, raw.coin, Object.keys(raw.up).length, raw.pos];
return o;
