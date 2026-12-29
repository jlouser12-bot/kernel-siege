tap(0); run(.5); tap(0); run(2.5); S.stock = { copper: 4, stone: 9, tin: 1, copper_ore: 3 }; S.up.w_smelter = 1; computeStats();
UI.open('catalog'); UI.tab = 1; UI.last = ''; UI.render(); await shot('rec1'); UI.tab = 4; UI.last = ''; UI.render(); await shot('rec2'); UI.close(); UI.open('smelter'); await shot('rec3');
