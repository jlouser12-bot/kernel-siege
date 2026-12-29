// Whale road: ride from the Run head with no input (expect a fail at the gap), then a bot that steers, hops the gap and dodges.
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2);
for (const id of ['g_beacon1', 'g_beacon2', 'n_cable4', 'n_cable5', 'n_cable6', 'n_cable7', 'a_glider1']) S.up[id] = 1; computeStats(); run(.5); S.seen.iceSlide = 1;
const out = {}, W = frostRoad.Wh, m = W.main; out.len = m.len; out.secs = [0, 1, 2, 3, 4].map(k => [W.secStart(k), W.secEnd(k)]); out.gap = m.gap; out.maxCurv = +Math.max(...m.S.filter(q => q.tag !== 'i').map(q => Math.abs(q.curv))).toFixed(3); out.slope = [0,1,2,3,4].map(k => +(m.S[W.secStart(k)].p.y - m.S[W.secEnd(k)].p.y).toFixed(1));
const ride = (s0, bot) => { W.start(m, s0); let t = 0, maxV = 0; const log = []; while (state.frostMove && t < 120) { const z = state.frostMove; maxV = Math.max(maxV, z.v);
    if (bot) { let want = 0; const nb = m.blocks.find(b => !b.hit && b.s > z.s && b.s - z.s < 14); if (nb) want = nb.u > 0 ? -.75 : nb.u < 0 ? .75 : .9; pad.axes[0] = clamp((want - z.u) * 3 + clamp(m.S[Math.floor(z.s)].curv, -.045, .045) * z.v * z.v * FROSTCFG.slideDrift / 4.2, -1, 1); if (bot > 1 && m.gap[0] - z.s < z.v * .3 && m.gap[0] > z.s) { B(0, 1); } else B(0, 0); }
    run(1 / 30); t += 1 / 30; if (state.frostMove && (t * 30 | 0) % 60 === 0) log.push([Math.floor(state.frostMove.s), state.frostMove.pips, +state.frostMove.v.toFixed(0), +state.frostMove.u.toFixed(1)]); }
  pad.axes[0] = 0; B(0, 0); run(1); return { t: +t.toFixed(1), maxV: +maxV.toFixed(1), pos: Pos(), jaw: S.road5.w.jaw || 0, log: log.map(a => a.join('/')).join(' ') }; };
out.noInput = ride(1, 0); out.steerOnly = ride(1, 1); out.fromW4 = ride(W.secStart(2) - 5, 2); out.jawAfterW4 = S.road5.w.jaw || 0; out.full = ride(1, 2);
state.freeze = false;
const cam = (yaw, pitch, dist) => { look.copy(hero.pos); state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; run(.05); };
delete S.road5.w.jaw; W.start(m, 1); while (state.frostMove && state.frostMove.s < W.secStart(1) + 14) run(1 / 30); cam(hero.yaw + Math.PI + .5, .2, 9); await shot('w_slide');
while (state.frostMove && state.frostMove.s < W.secStart(3) + 10) { const z = state.frostMove; if (m.gap[0] - z.s < z.v * .3 && m.gap[0] > z.s) B(0, 1); else B(0, 0); run(1 / 30); } cam(hero.yaw + Math.PI - .4, .15, 11); await shot('w_ribs');
state.frostMove = null; { const st = stations.find(q => q.id === 'jaw'); hero.pos.set(st.x, groundAt(st.x, st.z, 500), st.z); hero.grounded = true; run(.2); for (const [i, a] of [[0, .9], [1, 2.2], [2, -1.2], [3, -2.4]]) { cam(a, .22, 19); await shot('w_jaw' + i); } }
out.errs = errs; return out;
