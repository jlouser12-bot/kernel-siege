tap(0); run(.5); tap(0); run(2); await new Promise(r => setTimeout(r, 1600)); document.getElementById('toast').style.display = 'none';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const BASEUP = ['t_pick1','t_pick2','t_pick3','t_pick4','t_pick5','t_pick6','p_pack1','p_pack2','p_pack3','p_pack4','p_pack5','p_pack6','g_engine1','g_engine2','g_engine3','g_beacon1','g_beacon2','a_glider1','a_glider2','a_glider3','a_glider4','a_balloon','a_storm','f_spring','f_trail','f_gust','f_stride','f_storm','f_gale'];
own(BASEUP); S.clock = .3; const o = {};
window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
