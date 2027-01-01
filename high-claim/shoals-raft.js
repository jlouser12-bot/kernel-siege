'use strict';
 
 
 
 
 
if (window.SH) SH.raft = (() => {
  const Sv = () => SH.bucket('a'), K = SH.K, I = SH.road('a'), hub = SH.isles.shoal2, sideI = I[8], mat = MAT.prop;
  const done = () => !!Sv().done, mended = () => !!(S && S.shoal && S.shoal.a && S.shoal.a.raft);
  SH.live.a = true;
  const stops = [hub, I[1], I[2], I[3], I[4], I[5], I[6], I[7]];
  const NL = !!(window.HELD && window.HELD.nolockfar);  
  const smooth01 = e => { e = clamp(e); return e * e * (3 - 2 * e); };

   
  const reed = C('#d9c178'), reedD = C('#a88a4a'), RR = 2.3;
  const raftG = (() => { const P = []; for (let i = -5; i <= 5; i++) { const w = Math.sqrt(1 - (i / 5.6) ** 2) * RR; P.push(paint(move(CYL(.21, .21, w * 2, 7), i * .4, 0, 0, 1.5708, 0, 0), (v, c) => c.copy(reedD).lerp(reed, clamp(.5 + .5 * Math.sin(v.z * 9 + i)) * .7 + .3 * clamp(v.y * 4 + .5)))); }
    for (const z of [-1.2, 0, 1.2]) P.push(paint(move(CYL(.07, .07, 4.2, 5), 0, .2, z, 0, 0, 1.5708), K.rope)); P.push(paint(move(TOR(RR * .97, .14, 6, 26), 0, .02, 0, 1.5708), reedD));
    P.push(paint(move(CYL(.06, .08, 2.6, 6), 0, 1.5, -1.5), SH.woodFn), paint(move(new T.BoxGeometry(.5, .05, .05), .25, 2.3, -1.5), SH.woodFn), paint(move(CYL(.11, .13, .24, 8), .5, 2.1, -1.5), K.brass), paint(move(ICO(.1, 1), .5, 2.1, -1.5), C('#ffe9a8'), 1.8));
    P.push(paint(move(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 2.75, -1.5, 0, 2.45, -1.5, -.9, 2.6, -1.62, 0, 2.45, -1.5, 0, 2.75, -1.5, -.9, 2.6, -1.62], 3)), 0, 0, 0), K.red));
    for (const [x, z] of [[1.3, -.9], [-1.4, -.5]]) P.push(paint(move(new T.BoxGeometry(.5, .4, .5), x, .4, z, 0, x, 0), SH.woodFn)); return merge(P); })();
  const raft = new T.Mesh(raftG, mat); raft.castShadow = true; raft.visible = false; SH.grp.add(raft); SH.follow(raft, raft.position, 260);
  const deck = L6.deck({ x: 0, y: -99, z: 0, r: RR - .15, on: false }), vel = V3(), home = V3(), tmp = V3(), round = V3(); let yawR = 0, call = null, told = 0, now = 0;
   
  const berth = (isl, tx, tz) => { const p = SH.rim(isl, tx, tz, .6), d = Math.hypot(tx - isl.x, tz - isl.z); p.x += (tx - isl.x) / d * (RR - .3); p.z += (tz - isl.z) / d * (RR - .3); return p; };
  home.copy(berth(hub, I[1].x, I[1].z));
   
  const shore = (x, z, out) => { let best = null, be = 1e9; for (const i of SH.mine) { const dx = x - i.x, dz = z - i.z, d = Math.hypot(dx, dz); if (d > i.R + 12) continue; const e = d - i.outline(Math.atan2(dz, dx)); if (e < be) { be = e; best = i; out.set(dx / (d || 1), 0, dz / (d || 1)); } } return best ? { isl: best, e: be } : null; };
  const rimY = (isl, nx, nz) => { const R = isl.outline(Math.atan2(nz, nx)) - .7; return isl.y + isl.local(nx * R, nz * R); };

   
   
  const LEG = [{ bend: 0, w: 3.6 }, { bend: 10, w: 3.4 }, { bend: -8, w: 3.3, cur: 1.5 }, { bend: 6, w: 3.2, stacks: 1 }, { bend: -9, w: 3.3, sway: 3.2 }, { bend: 9, w: 2.9, cur: -2 }, { bend: -14, w: 3.2, whirl: 1 }];
  const legs = LEG.map((o, k) => { const a = stops[k], b = stops[k + 1], A = berth(a, b.x, b.z), B = berth(b, a.x, a.z), len = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / len, dz = (B.z - A.z) / len, sx = -dz, sz = dx;
    const pt = (u, out) => { const w = Math.sin(u * Math.PI) * o.bend; return out.set(lerp(A.x, B.x, u) + sx * w, 0, lerp(A.z, B.z, u) + sz * w); };
    const gates = [.25, .5, .75].map((u, g) => { const c = pt(u, V3()), e = pt(u + .01, V3()).sub(c).normalize(); return { c, c0: c.clone(), dir: e, n: V3(-e.z, 0, e.x), w: o.w, side: 0, ph: g * 2.1 + k }; });
    return { k, o, A, B, len, dx, dz, sx, sz, pt, gates, mid: pt(.5, V3()), stacks: [] }; });
   
  { const L = legs[3]; [[.36, 4.2], [.5, -4.6], [.62, 4.4], [.8, -5.2]].forEach(([u, off], i) => { const p = L.pt(u, V3()); p.x += L.sx * off; p.z += L.sz * off; const h = 4.5 + i % 2 * 2.5; I[4].props.push(paint(merge([move(rough(new T.CylinderGeometry(.7, 2.1, h + 18, 8, 5), .22, .35, i + 3), p.x, -45 + h - (h + 18) / 2, p.z, 0, i, 0), move(rough(ICO(.9, 1), .25, 1, i), p.x + .3, -45 + h, p.z, 0, 0, 0, 1, .6, 1)]), (v, c) => c.copy(K.stoneD).lerp(K.stone, clamp((v.y + 50) / 12)).lerp(C('#8fae7a'), clamp((v.y + 45 - h + .4) * 2) * .7).multiplyScalar(.85 + .2 * noise(v.x, v.y * .4, v.z)))); L.stacks.push({ x: p.x, z: p.z, r: 2.0 }); colliders.push({ x: p.x, z: p.z, r: 1.3, y0: -60, y1: -45 + h }); }); }
  const whirl = (() => { const L = legs[6], c = L.pt(.5, V3()); c.x -= L.sx * 7; c.z -= L.sz * 7; return { x: c.x, z: c.z, r: 15 }; })();
  const lit = (k, g) => !!((Sv()['g' + k] | 0) >> g & 1), charted = k => (Sv()['g' + k] | 0) === 7;

   
  const cask = (v, c) => c.copy(v.y > .55 ? K.pale : K.red).multiplyScalar(.85 + .15 * Math.sin(v.y * 20));
  const buoyL = paint(merge([move(CYL(.42, .3, .9, 9), 0, .3, 0), move(CYL(.035, .035, 1.5, 5), 0, 1.4, 0), move(new T.ConeGeometry(.24, .42, 7), 0, 2.3, 0)]), cask), buoyR = paint(merge([move(CYL(.42, .3, .9, 9), 0, .3, 0), move(CYL(.035, .035, 1.5, 5), 0, 1.4, 0), move(ICO(.22, 1), 0, 2.3, 0)]), cask);
  const NB = legs.length * 3, mL = new T.InstancedMesh(buoyL, mat, NB), mR = new T.InstancedMesh(buoyR, mat, NB), mLamp = new T.InstancedMesh(paint(ICO(.13, 1), C('#ffe9a8'), 2.2), mat, NB * 2); for (const m of [mL, mR, mLamp]) { m.frustumCulled = false; m.castShadow = false; m.count = 0; SH.grp.add(m); }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = V3(1, 1, 1), bp = V3();

   
  const place = (x, z) => { deck.x = x; deck.z = z; };
  let dip = 0, dipV = 0;
  tick.push((t, dt) => { if (!S || !SH.open()) { raft.visible = false; deck.on = false; mL.count = mR.count = mLamp.count = 0; return; } now += dt; const sv = Sv(), hp = hero.pos;
    if (deck.y < -90) { if (NL && sv.x !== undefined && !(Number.isFinite(sv.x) && Number.isFinite(sv.z) && SH.inZone(sv.x, sv.z))) { delete sv.x; delete sv.z; } place(sv.x === undefined ? home.x : sv.x, sv.z === undefined ? home.z : sv.z); }
    raft.visible = true; deck.on = mended(); const on = deck.on && L6.onDeck(deck);
    if (dt > 0 && state.play) {
      if (call) { tmp.set(call.x - deck.x, 0, call.z - deck.z); const d = tmp.length(); if (d < .3 || on) { call = null; vel.set(0, 0, 0); } else { tmp.multiplyScalar(Math.min(9, d * 1.2 + .6) / d); vel.lerp(tmp, 1 - Math.exp(-3 * dt)); if (NL) {   call.t = (call.t || 0) + dt; if (!call.max) call.max = d / 9 * 2.5 + 15; if (call.t > call.max) call.free = true; if (!(d > call.best - .5)) { call.best = d; call.still = 0; } else if ((call.still += dt) > 1.2) call.go = true; const w = call.go && !call.free && shore(deck.x, deck.z, round); if (w && w.e < RR + 1.6 && tmp.x * round.x + tmp.z * round.z < .1) { if (call.isl !== w.isl) { call.isl = w.isl; call.sd = tmp.x * -round.z + tmp.z * round.x < 0 ? -1 : 1; } vel.set(-round.z * call.sd * 7, 0, round.x * call.sd * 7); } else if (call.go) { call.go = false; call.best = d; call.still = 0; } } } }
      else if (on) { const ox = hp.x - deck.x, oz = hp.z - deck.z, o = Math.hypot(ox, oz); if (o > .4) { const a = (o - .4) * 3.4; vel.x += ox / o * a * dt; vel.z += oz / o * a * dt; } vel.multiplyScalar(Math.exp(-(o > .4 ? .35 : 1.6) * dt)); const sp = vel.length(); if (sp > 6.5) vel.multiplyScalar(6.5 / sp);
        if (!sv.sailed && sp > 1) { sv.sailed = 1; Save.dirty = true; } }
      else vel.multiplyScalar(Math.exp(-1.2 * dt));
       
      if (on || vel.lengthSq() > .01) { for (const L of legs) if (L.o.cur) { const ux = deck.x - L.A.x, uz = deck.z - L.A.z, along = (ux * L.dx + uz * L.dz) / L.len, across = ux * L.sx + uz * L.sz; if (along > .3 && along < .7 && Math.abs(across - Math.sin(along * Math.PI) * L.o.bend) < 14) { vel.x += L.sx * L.o.cur * dt; vel.z += L.sz * L.o.cur * dt; } }
        const wx = deck.x - whirl.x, wz = deck.z - whirl.z, wd = Math.hypot(wx, wz); if (wd < whirl.r && wd > .5) { const k = (1 - wd / whirl.r) * 3.2; vel.x += (-wz / wd * 1.0 - wx / wd * .45) * k * dt; vel.z += (wx / wd * 1.0 - wz / wd * .45) * k * dt; } }
      let nx = deck.x + vel.x * dt, nz = deck.z + vel.z * dt;
       
      const free = !!(call && call.free), sh = free ? null : shore(nx, nz, tmp); if (sh && sh.e < RR - .9) { const push = RR - .9 - sh.e;    
        nx += tmp.x * push; nz += tmp.z * push; const vn = vel.x * tmp.x + vel.z * tmp.z; if (vn < 0) { vel.x -= tmp.x * vn; vel.z -= tmp.z * vn; } }
      if (!free) for (const L of legs) for (const s of L.stacks) { const dx = nx - s.x, dz = nz - s.z, d = Math.hypot(dx, dz); if (d < s.r + RR) { nx = s.x + dx / d * (s.r + RR); nz = s.z + dz / d * (s.r + RR); const vn = (vel.x * dx + vel.z * dz) / d; if (vn < 0) { vel.x -= dx / d * vn * 1.4; vel.z -= dz / d * vn * 1.4; sfx('drop', .6, .4); } } }
      if (!free && !SH.inZone(nx, nz)) { nx = deck.x; nz = deck.z; vel.set(0, 0, 0); }
       
      if (on) for (const L of legs) { if (Math.abs(deck.x - L.mid.x) + Math.abs(deck.z - L.mid.z) > L.len) continue; L.gates.forEach((g, gi) => { const rx = nx - g.c.x, rz = nz - g.c.z, s = rx * g.dir.x + rz * g.dir.z, l = rx * g.n.x + rz * g.n.z, side = s > 0 ? 1 : -1; if (g.side && side !== g.side && Math.abs(l) < g.w && !lit(L.k, gi)) { sv['g' + L.k] = (sv['g' + L.k] | 0) | 1 << gi; Save.dirty = true; sfx('ding', .9 + gi * .12, .8);
            if (charted(L.k)) { Save.tick('big'); UI.bump(); sfx('fanfare', 1.1, .6); toast(L.k === 6 ? 'The last stretch is charted. Every lamp on the Reed channel is burning, all the way back to the hub.' : `That stretch is charted: all three pairs lit. ${6 - L.k} more to the end of the channel.`, 6500); } } g.side = Math.abs(l) < g.w + 3 ? side : 0; }); }
      place(nx, nz); if (on || call) { sv.x = +nx.toFixed(1); sv.z = +nz.toFixed(1); if (on) Save.dirty = true; }
    }
     
    const sh = shore(deck.x, deck.z, tmp), sy = SH.sea(deck.x, deck.z) + .3, y = sh && sh.e < 8 ? lerp(rimY(sh.isl, tmp.x, tmp.z) - .12, sy, smooth01((sh.e - RR + .8) / 5)) : sy; deck.y = deck.y < -90 ? y : lerp(deck.y, y, 1 - Math.exp(-8 * dt));
    const sp = vel.length(); if (sp > .3) { const w = Math.atan2(vel.x, vel.z); yawR += Math.atan2(Math.sin(w - yawR), Math.cos(w - yawR)) * (1 - Math.exp(-2 * dt)); }
    { dipV += ((on ? .16 : 0) - dip) * 60 * dt; dipV *= Math.exp(-5 * dt); dip += dipV * dt; deck.y -= dip; const sp = Math.hypot(vel.x, vel.z); if (sp > .9) { SH.foam(deck.x - vel.x / sp * 2.4, deck.z - vel.z / sp * 2.4, .9, 3, now * 3); SH.foam(deck.x - vel.x / sp * 4.4, deck.z - vel.z / sp * 4.4, 1.5, 3, -now * 2); } }    
    if (deck.on && !call) { if (sh && sh.e < RR + .6) SH.hold(deck, -tmp.x, -tmp.z); else SH.hold(deck); }    
    raft.position.set(deck.x, deck.y - .22, deck.z); raft.rotation.set(Math.sin(now * 1.1) * .025 + vel.z * .008, yawR, Math.cos(now * .9) * .025 - vel.x * .008);
    if (deck.y - sy < 1) SH.foam(deck.x, deck.z, RR + .2, 8, yawR);
     
    let nb = 0, nl = 0; const cp = camera.position; for (const L of legs) { if (Math.hypot(cp.x - L.mid.x, cp.z - L.mid.z) > 190) continue; L.gates.forEach((g, gi) => { if (L.o.sway) { const s = Math.sin(now * .5 + g.ph) * L.o.sway; g.c.set(g.c0.x + g.n.x * s, 0, g.c0.z + g.n.z * s); }
        for (const sd of [-1, 1]) { const x = g.c.x + g.n.x * g.w * sd, z = g.c.z + g.n.z * g.w * sd, y = SH.sea(x, z) + Math.sin(now * 1.4 + x) * .08; E.set(Math.sin(now * 1.2 + x) * .09, 0, Math.cos(now + z) * .09); M4.compose(bp.set(x, y, z), Q.setFromEuler(E), one); (sd < 0 ? mL : mR).setMatrixAt(nb, M4); if (lit(L.k, gi)) { M4.compose(bp.set(x, y + 1.85, z), Q, one); mLamp.setMatrixAt(nl++, M4); } SH.foam(x, z, .55, 3, x); } nb++; }); }
    mL.count = mR.count = nb; mLamp.count = nl; if (nb) { mL.instanceMatrix.needsUpdate = mR.instanceMatrix.needsUpdate = true; } if (nl) mLamp.instanceMatrix.needsUpdate = true;
     
    for (const L of legs) if (L.o.cur && Math.hypot(cp.x - L.mid.x, cp.z - L.mid.z) < 150) for (let i = 0; i < 6; i++) { const u = .32 + (i % 3) * .17, f = ((now * .12 * Math.abs(L.o.cur) + i * .37) % 1) * 2 - 1, p = L.pt(u, bp); SH.foam(p.x + L.sx * f * 13 * Math.sign(L.o.cur), p.z + L.sz * f * 13 * Math.sign(L.o.cur), 0, 1, i); }
    if (Math.hypot(cp.x - whirl.x, cp.z - whirl.z) < 160) for (let i = 0; i < 12; i++) { const rr = 3 + (i % 4) * 3.4, a = now * (1.6 / rr) * 2 + i * 1.9; SH.foam(whirl.x + Math.cos(a) * rr, whirl.z + Math.sin(a) * rr, 0, 1, i); }
    if (!sv.bell && !on && !call && hero.grounded && window.HELD && window.HELD.shoalwinch) for (let k = 1; k < 7; k++) if (SH.here === I[k] && charted(k - 1) && !charted(k) && Math.hypot(deck.x - legs[k].A.x, deck.z - legs[k].A.z) > 9) { sv.bell = 1; Save.dirty = true; const N = window.calmnotes; if (N) N.job = 'raft'; try { toast('The next buoys lead off from the far side of this island. A bell on a post there calls the raft round.', 6500); } finally { if (N) N.job = ''; } break; }
     
    if (on && !sv.told) { sv.told = 1; Save.dirty = true; const N = window.HELD && window.HELD.shoalwinch && window.calmnotes; if (N) N.job = 'raft'; try { toast('The raft leans the way you stand. Walk toward one side and it slides that way. Stand in the middle and it slows down.', 9000); } finally { if (N) N.job = ''; } }
    if (!done() && SH.here === I[7] && [0, 1, 2, 3, 4, 5, 6].every(charted)) { sv.done = 1; S.stats.reedChannel = 1; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('The Driftyard. With the whole channel lit behind you, you can see what the cloud has been bringing here all this time: tidewood, silver and hard as horn.', 9000); L6.moment({ id: 'sh_a', x: I[7].x, y: I[7].y + 3, z: I[7].z, back: 14, up: 5 }); }
  });

   
  { const [x, y, z] = SH.post(hub, 3.2, 7.2, 1.4);
    stations.push({ id: 'shraft', name: 'A reed raft, half sunk', x, z, y, r: 2.4, hidden: () => !SH.open() || mended(), prompt: () => 'Look at the raft', use: () => { if (have('glowsilk') < 4 || have('bronze') < 4) { if (farPour.go('raft', { glowsilk: 4, bronze: 4 })) return; sfx('deny'); toast(`A round raft of bundled reed lies off the rim here, low in the cloud, its bindings rotted through and its lamp gone. 4 lengths of glowsilk would bind it and 4 bronze bars would make a lamp. You have ${have('glowsilk')} and ${have('bronze')}.${farPour.say('raft', { glowsilk: 4, bronze: 4 })}`, 10000); return; } take('glowsilk', 4); take('bronze', 4); Sv().raft = 1; Save.tick('big'); UI.bump(); sfx('build'); toast('You bind the bundles tight and hang the lamp. The raft lifts in the cloud like something waking up. There are buoys out there, in pairs, leading away south-east. Step aboard.', 9000); } }); }
   
  stops.forEach((isl, k) => { const to = stops[k + 1] || stops[k - 1], b = berth(isl, to.x, to.z), back = SH.rim(isl, to.x, to.z, 2.4), lx = back.x - isl.x + (k ? 1.4 : -1.6), lz = back.z - isl.z + 1.2, [x, y, z] = SH.at(isl, lx, lz);
    isl.props.push(paint(move(CYL(.08, .1, 1.9, 6), x, y + .95, z), SH.woodFn), paint(move(new T.BoxGeometry(.6, .06, .06), x + .25, y + 1.85, z), SH.woodFn), paint(move(new T.CylinderGeometry(.08, .2, .28, 8, 1, true), x + .5, y + 1.6, z), K.brass)); colliders.push({ x, z, r: .25, y0: y - 1, y1: y + 1.9 });
    stations.push({ id: 'shbell' + k, name: 'A raft bell', x, z, y, r: 1.8, hidden: () => !SH.open() || !mended() || Math.hypot(deck.x - b.x, deck.z - b.z) < (NL ? 3.5 : 9) || (NL ? !!call && call.k === k : !!call), prompt: () => 'Ring for the raft', use: () => { call = { x: b.x, z: b.z, k }; sfx('ding', .6, 1); toast('The bell carries a long way over cloud. The raft is coming.', 3500); } }); });

   
  SH.board(I[2], -2.5, -3, .6, 'shab2', 'A painted board', 'Painted: a raft, and wavy lines pushing it sideways. Under it: "The cloud runs across the channel here. Lean into it before it has you. M."');
  SH.board(I[3], 2.5, -3.2, -.5, 'shab3', 'A painted board', 'Painted: four tall rocks and a raft going round them like a thread round pegs.');
  SH.board(I[4], -2.6, -3, .5, 'shab4', 'A painted board', 'Painted: two buoys, and arrows either side of them. Under it: "These ones wander. Wait for them."');
  SH.board(I[6], 2.6, -3, -.6, 'shab6', 'A painted board', 'Painted: a spiral. Under it: "The wheel. It is slow and it does not let go by itself. Keep to its outside edge and keep leaning away. M."');

   
  { const [x, y, z] = SH.at(sideI, .3, -.5); sideI.props.push(...(window.SeaWood ? SeaWood.chest(x, y, z, -.5, 'lamp') : [paint(move(new T.BoxGeometry(.8, .5, .55), x, y + .3, z, 0, -.5, 0), SH.woodFn), paint(move(new T.BoxGeometry(.84, .1, .6), x, y + .58, z, 0, -.5, 0), K.woodD)])); colliders.push({ x, z, r: .6, y0: y - 1, y1: y + .7 });
    stations.push({ id: 'shacache', name: 'A sea chest', x: x - 1.1, z: z + .4, y, r: 2, hidden: () => !SH.open(), prompt: () => Sv().cache ? 'Read the lid again' : 'Open the chest', use: () => { const sv = Sv(); if (!sv.cache) { sv.cache = 1; give(S.stock, 'glowsilk', 8); give(S.stock, 'cloudsteel', 4); S.coin += 800; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('8 lengths of glowsilk, 4 cloudsteel bars and 800 coin. Burned into the lid: "Nobody comes out here by accident. Well steered. M."', 9000); } }); }

  if (NL) {  
    const isl = sideI, to = stops.reduce((a, b) => Math.hypot(b.x - isl.x, b.z - isl.z) < Math.hypot(a.x - isl.x, a.z - isl.z) ? b : a), b = berth(isl, to.x, to.z), back = SH.rim(isl, to.x, to.z, 2.2), [x, y, z] = SH.at(isl, back.x - isl.x, back.z - isl.z);
    isl.props.push(paint(move(CYL(.08, .1, 1.9, 6), x, y + .95, z), SH.woodFn), paint(move(new T.BoxGeometry(.6, .06, .06), x + .25, y + 1.85, z), SH.woodFn), paint(move(new T.CylinderGeometry(.08, .2, .28, 8, 1, true), x + .5, y + 1.6, z), K.brass)); colliders.push({ x, z, r: .25, y0: y - 1, y1: y + 1.9 });
    stations.push({ id: 'shbell8', name: 'A raft bell', x, z, y, r: 1.8, hidden: () => !SH.open() || !mended() || Math.hypot(deck.x - b.x, deck.z - b.z) < 3.5 || !!call && call.k === 8, prompt: () => 'Ring for the raft', use: () => { call = { x: b.x, z: b.z, k: 8 }; sfx('ding', .6, 1); toast('The bell carries a long way over cloud. The raft is coming.', 3500); } }); }

   
  L6.item('tidewood', { name: 'Tidewood', price: 1100, color: '#c9cdd2', natural: true }, merge([move(CYL(.09, .11, .44, 7), 0, 0, 0, 0, 0, 1.5708), move(CYL(.04, .05, .2, 5), .05, .12, 0, 0, 0, .5), move(TOR(.1, .02, 4, 8), -.1, 0, 0, 0, 1.5708, 0)]));
  NODE_TYPES.tidewood = { name: 'Tidewood', item: 'tidewood', hp: 200, drops: 4, tier: 6, regrow: 1500, open: () => SH.open() && done() };
  const twFn = (v, c) => c.set('#8f98a3').lerp(C('#e4e8ec'), clamp(.5 + .5 * Math.sin(v.x * 11 + v.y * 4 + noise(v.x * 3, v.y * 3, v.z * 3) * 3)));
  const twGeo = [0, 1].map(k => paint(merge([move(rough(CYL(.38, .5, 2.3, 9), .12, 2, k), 0, .45, 0, 0, 0, 1.3 + k * .25), move(rough(CYL(.26, .34, 1.7, 8), .12, 2, k + 3), .3, .75, .5, 1.2, k, .4), move(rough(CYL(.12, .2, 1.1, 6), .1, 2, k + 5), -.5, 1.0, -.2, .3, 0, -.7)]), twFn));
  [[5, 2, 1.1], [1, 6.5, 1.0], [-4.5, 6, 1.1], [-8, -2, 1.0], [-4, -7, 1.1], [3, -7.5, 1.0]].forEach(([lx, lz, s], i) => L6.node('tidewood', 'shoala7', lx, lz, s, twGeo[i % 2]));
  { const isl = I[7], [x, y, z] = SH.at(isl, 0, 0);  
    for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const [rx, ry, rz] = SH.at(isl, -4.5 + i * 1.5, sd * 2.6); isl.props.push(paint(move(new T.TorusGeometry(2.6, .13 - i * .008, 6, 12, 1.5), rx, ry - .3, rz - sd * 2.6, 0, sd > 0 ? -1.5708 : 1.5708, 0), twFn)); }
    isl.camp = V3(...SH.at(isl, 7, -5)); colliders.push({ x, z, r: .1, y0: y, y1: y });
    stations.push({ id: 'shdrift', name: 'The Driftyard', x, z, y, r: 3, hidden: () => !SH.open(), prompt: () => 'Look round the Driftyard', use: () => toast(done() ? 'Whatever falls into the cloud sea anywhere comes round to this shore in the end. The oldest of it has turned to tidewood.' : 'A long shore heaped with pale timber, and the bleached ribs of something that was once a ship or once an animal. The buoys you have not lit are still dark behind you.', 9000) }); }
  L6.upgrades('n_cable7', [{ id: 'n_driftline', track: 'network', name: 'Driftyard line', desc: 'A cable from Crossways in the Shoals out to the Driftyard at the end of the Reed channel. The raft stays where you left it.', mats: { tidewood: 4, bronze: 10 }, needs: 'g_beacon2', fx: { driftLine: 1 } }]);
  BASE_STATS.driftLine = 0; L6.cable('driftLine', hub, -5, 6, I[7], -9, -4, 'Driftyard line');
  Object.assign(SH.NAMES, { shoala1: 'The Reed channel. Pairs of buoys lead on from here.', shoala7: 'The Driftyard, at the end of the Reed channel.' });
  return { deck, vel, legs, whirl, charted, done, mended, home, get call() { return call; } };
})();
