tap(0); run(.5); tap(0); run(2.5);
setLevel(2, 1); put(4.2, -1.5); state.camYaw = .6; state.camPitch = .25; run(.4); await shot('sm_home');
state.camDist && (state.camDist = 4); put(8, -1); state.camYaw = 2.4; run(.4); await shot('sm_hero');
put(5, 19); state.camYaw = .3; run(.3); await shot('sm_far');
S.coin = 500; for (const id of ['w_smelter','t_pick1','p_pack1','a_glider1','p_magnet']) S.up[id] = 1; computeStats();
const o = {}; for (let t = 0; t < TRACKS.length; t++) { UI.open('catalog'); UI.tab = t; UI.last = ''; UI.render(); await shot('cat' + t); }
UI.open('pack'); await shot('packmenu'); UI.close();
o.pv = UPGRADES.map(u => u.id + ':' + (Preview.get(u.id).length));
return o;
