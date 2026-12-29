tap(0); run(.5); tap(0); run(2.5); const o = {};
S.stock = { copper: 20, tin: 20, bronze: 20, skyglass: 20 }; S.coin = 700;
craft(UPGRADES.find(u => u.id === 'p_magnet')); craft(UPGRADES.find(u => u.id === 'p_lantern')); o.equip1 = [...S.equip]; o.mag = ST.magnet; o.lan = ST.lantern;
put(6.3, -2.2); run(.3); tap(2); run(.2); for (let i = 0; i < 6; i++) tap(5); run(.1); await shot('20-gadgets'); tap(13); tap(13); tap(13); o.sel = UI.rows[UI.sel]?.html.slice(-22); tap(0); run(.1); o.slots = S.slots; o.equip2 = [...S.equip]; o.lan2 = ST.lantern; tap(1);
tap(3); run(.2); await shot('21-pack'); tap(13); tap(13); tap(0); run(.1); o.equip3 = [...S.equip]; tap(1);
Save.writeLocal(); const s2 = upgradeSave(JSON.parse(localStorage.getItem('highclaim.save'))); o.rt = [s2.slots, s2.equip];
const old = newSave(); delete old.slots; delete old.equip; old.up = { p_magnet: 1 }; const m = upgradeSave(old); startGame(m); o.oldSave = [S.slots, S.equip, ST.magnet];
return o;
