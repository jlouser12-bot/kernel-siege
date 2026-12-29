tap(0); run(.5); tap(0); run(2); await new Promise(r => setTimeout(r, 1600)); document.getElementById('toast').style.display = 'none';
const own = ids => { ids.forEach(id => S.up[id] = 1); computeStats(); };
const BASEUP = ['t_pick1','t_pick2','t_pick3','t_pick4','t_pick5','t_pick6','p_pack1','p_pack2','p_pack3','p_pack4','p_pack5','p_pack6','g_engine1','g_engine2','g_engine3','g_beacon1','g_beacon2','a_glider1','a_glider2','a_glider3','a_glider4','a_balloon','a_storm','f_spring','f_trail','f_gust','f_stride','f_storm','f_gale'];
own(BASEUP); S.clock = .3; const o = {};
window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
own(['f_dash', 'f_cloud', 'f_wind', 'n_cable5']);
const I = ISLES.belt1; o.speed = ST.speed; o.cloudRun = ST.cloudRun;
// --- dash on flat ground, standing start and running start ---
put(I.x, I.z); hero.yaw = 0; state.camYaw = Math.PI; run(.3); let p0 = Pos(); tap(1); run(.6); o.dashStand = +Math.hypot(Pos()[0] - p0[0], Pos()[2] - p0[2]).toFixed(2); o.dy = +(Pos()[1] - p0[1]).toFixed(2); o.cd = +feats.dash.cd.toFixed(2);
tap(1); run(.3); o.dashOnCooldown = +Math.hypot(Pos()[0] - p0[0], Pos()[2] - p0[2]).toFixed(2);
// --- gap reach: run off a cliff edge at full run, measure how far he gets before dropping 2 m below the edge ---
const edge = async (mode, pic) => { // run from the island centre in +x until off; modes: plain, dash, cloud, both, bothjump
  feats.dash.cd = 0; put(I.x, I.z); state.camYaw = -Math.PI / 2; run(.2); pad.axes[0] = 0; pad.axes[1] = -1; B(4, 1); let t = 0, ex = null, ey = 0, far = 0, top = -99, dashed = false, jumped = false, shots = 0;
  S.up.f_cloud = mode === 'cloud' || mode.startsWith('both') ? 1 : 0; computeStats();
  while (t < 12) { run(1 / 60); t += 1 / 60; const g = groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 1);
    if (ex === null && g < -1000) { ex = hero.pos.x; ey = hero.pos.y; o.dir = +(hero.vel.x).toFixed(1); }
    if (ex !== null) { far = Math.abs(hero.pos.x - ex); top = Math.max(top, hero.pos.y - ey);
      if ((mode === 'dash' || mode.startsWith('both')) && !dashed && feats.cloud.t <= 0 && (mode === 'dash' || far > 4)) { dashed = true; B(1, 1); run(1 / 60); B(1, 0); }
      if (mode === 'bothjump' && !jumped && dashed && feats.dash.t <= 0) { jumped = true; B(0, 1); run(.05); B(0, 0); run(.05); B(0, 1); run(.05); B(0, 0); }
      if (pic && feats.cloud.t > 0 && feats.cloud.t < .6 && !shots) { shots = 1; state.camYaw = -Math.PI / 2 + .9; state.dist = 8; state.camPitch = .25; run(.03); await shot('f4_cloud'); state.camYaw = -Math.PI / 2; }
      if (pic && feats.dash.t > 0 && feats.dash.t < .1 && shots < 2) { shots = 2; state.camYaw = -Math.PI / 2 + .9; run(.02); await shot('f4_dash'); state.camYaw = -Math.PI / 2; }
      if (hero.pos.y < ey - 2) break; } }
  pad.axes[1] = 0; B(4, 0); run(.2); return [+far.toFixed(1), +top.toFixed(2)]; };
o.plain = await edge('plain'); o.dash = await edge('dash'); o.cloud = await edge('cloud'); o.both = await edge('both', true); o.bothjump = await edge('bothjump');
// --- the save never records mid-air spots ---
o.savedY = S.pos && +S.pos[1].toFixed(1); o.groundThere = S.pos && +groundAt(S.pos[0], S.pos[2], 999).toFixed(1);
return o;
