tap(0); run(.5); tap(0); run(2.5); const o = { err: [] };
// old-style save (build 15 shape) keeps loading: strip new fields
delete S.nodePos; S.up = { f_spring: 1, p_pack1: 1, t_pick1: 1, w_smelter: 1 }; computeStats(); o.old = [ST.pickTier, ST.regrow, ST.extraDrop, cables.map(c => c.group.visible).join()];
// catalog: every track renders with pictures
UI.open('catalog'); run(.3); o.tracks = TRACKS.map(t => t.id).join(); 
for (const u of UPGRADES) { try { const src = Preview.get(u.id, !!u.locked); if (!src || src.length < 2000) o.err.push('pv ' + u.id); } catch (e) { o.err.push(u.id + ' ' + e.message); } }
UI.close && UI.close(); run(.2);
// craft everything in order using give(): totals needed
const need = {}; for (const u of UPGRADES) if (!u.locked) for (const k in u.mats || {}) need[k] = (need[k] || 0) + u.mats[k]; o.need = need;
// hopper: ore in stockpile gets smelted alone; steel needs furnace
S.up.w_hopper = 1; computeStats(); S.stock.copper_ore = 6; S.stock.iron_ore = 4; run(40); o.hop = [S.stock.copper, S.stock.iron, S.stock.copper_ore, S.stock.iron_ore];
S.stock.iron = 4; S.stock.tin = 2; o.steelNo = queueSmelt(RECIPES.find(r => r.id === 'steel')); S.up.w_blast = 1; computeStats(); o.steelYes = queueSmelt(RECIPES.find(r => r.id === 'steel')); run(30); o.steel = S.stock.steel;
UI.open('smelter'); run(.3); await shot('smelt2'); UI.close && UI.close();
S.up.g_engine1 = S.up.g_engine2 = S.up.g_engine3 = S.up.n_cable3 = 1; computeStats(); const e = stations.find(s => s.id === 'engine'); hero.pos.set(e.x + 4, reef3.at(e.x + 4, e.z + 4) , e.z + 4); hero.grounded = true; state.camYaw = Math.atan2(4, 4) ; run(1.5); await shot('engine');
UI.open('catalog'); run(.3); await shot('cat2');
Save.flush && Save.flush(); o.saved = Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /save/i.test(k)) ) || '{}').up || {}).length;
return o;
