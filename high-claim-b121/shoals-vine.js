'use strict';
 
 
 
 
if (window.SH) SH.vine = (() => {
  const Sv = () => SH.bucket('v'), K = SH.K, I = SH.road('v'), hub = SH.isles.shoal1, sideI = I[8], mat = MAT.prop;
  const done = () => !!Sv().done, grown = k => !!(S && S.shoal && S.shoal.v && S.shoal.v['v' + k]);
  SH.live.v = true;
  const stops = [hub, I[1], I[2], I[3], I[4], I[5], I[6], I[7]];
  const stemA = C('#3f7a4c'), stemB = C('#7fbf6a'), leafA = C('#3f8f5a'), leafB = C('#a8dc7a'), soil = C('#4a352e');

   
  const NSEG = 30, CAP = 9 * NSEG;
  const segG = paint(move(new T.CylinderGeometry(1, 1, 1, 7, 1), 0, 0, .5, 1.5708, 0, 0), (v, c) => c.copy(stemA).lerp(stemB, clamp(.5 + v.y * .6 + .3 * Math.sin(v.z * 12))));
  const leafG = (() => { const g = new T.SphereGeometry(1, 7, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = (x + 1) / 2; p.setXYZ(i, u * 1.5, p.getY(i) * .06 + Math.sin(u * 3.1) * .22, z * .62 * Math.sin(Math.min(1, u * 1.15) * 3.1416)); } g.computeVertexNormals(); return paint(g, (v, c) => c.copy(leafA).lerp(leafB, clamp(v.x / 1.5 + .2 * Math.sin(v.z * 9)))); })();
  const flowerG = paint(merge([...[0, 1, 2, 3, 4].map(i => move(new T.SphereGeometry(.2, 6, 4), Math.cos(i * 1.2566) * .22, .02, Math.sin(i * 1.2566) * .22, 0, 0, 0, 1, .35, 1)), move(ICO(.1, 1), 0, .08, 0)]), (v, c) => Math.hypot(v.x, v.z) < .11 ? c.set('#ffd24a') : c.set('#ffffff').lerp(C('#ffb0c4'), clamp(Math.hypot(v.x, v.z) * 2.2 - .3)), .5);
  const mSeg = new T.InstancedMesh(segG, mat, CAP), mLeaf = new T.InstancedMesh(leafG, mat, CAP * 2), mFl = new T.InstancedMesh(flowerG, mat, CAP); for (const m of [mSeg, mLeaf, mFl]) { m.frustumCulled = false; m.castShadow = false; m.count = 0; SH.grp.add(m); }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), Sc = V3(), Zax = V3(0, 0, 1), dir = V3(), pA = V3(), pB = V3();

   
  const vines = []; let dirty = true, now = 0;
  function vine(k, a, b, key, via) { const A = SH.rim(a, b.x, b.z, .9), B = SH.rim(b, a.x, a.z, .9), L = Math.hypot(B.x - A.x, B.z - A.z), sx = -(B.z - A.z) / L, sz = (B.x - A.x) / L, bend = (k % 2 ? 1 : -1) * 2.2, arch = Math.min(3.2, L * .07);
    const pt = (u, out) => { const w = Math.sin(u * Math.PI * 2) * bend * .6; return out.set(lerp(A.x, B.x, u) + sx * w, lerp(A.y, B.y, u) + Math.sin(u * Math.PI) * arch, lerp(A.z, B.z, u) + sz * w); };
    const P = []; for (let i = 0; i <= NSEG; i++) P.push(pt(i / NSEG, V3()));
    const spans = []; for (let i = 0; i < 10; i++) { const p = pt(i / 10, V3()), q = pt((i + 1) / 10, V3()); spans.push(L6.span({ ax: p.x, ay: p.y + .34, az: p.z, bx: q.x, by: q.y + .34, bz: q.z, w: .95, on: false })); }
     
    for (const [e, n, isl] of [[P[0], P[3], a], [P[NSEG], P[NSEG - 3], b]]) { const q = Math.hypot(n.x - e.x, n.z - e.z), ox = e.x - (n.x - e.x) / q * 1.3, oz = e.z - (n.z - e.z) / q * 1.3; spans.push(L6.span({ ax: ox, ay: isl.y + isl.local(ox - isl.x, oz - isl.z), az: oz, bx: e.x + (n.x - e.x) / q * .2, by: e.y + .36, bz: e.z + (n.z - e.z) / q * .2, w: 1.3, on: false })); }
     
    const bx = A.x - (B.x - A.x) / L * .9, bz = A.z - (B.z - A.z) / L * .9, by = a.y + a.local(bx - a.x, bz - a.z); for (let i = 0; i < 9; i++) { const an = i * .698; a.props.push(paint(move(rough(ICO(.3, 1), .25, 2, k * 9 + i), bx + Math.cos(an) * 1.15, by + .1, bz + Math.sin(an) * 1.15, 0, an, 0, 1, .7, 1), K.stone)); } a.props.push(paint(move(CYL(1.05, 1.05, .16, 12), bx, by + .06, bz), soil)); SH.bare.push({ x: bx, z: bz, r: 1.5 });
    const v = { k, key, a, b, A, B, L, P, spans, prog: -1, mid: pt(.5, V3()), bx, by, bz, seed: k * 17 + 3 }; vines.push(v); return v; }
  const V = stops.slice(0, 7).map((a, k) => vine(k, a, stops[k + 1], 'v' + k)), VS = vine(7, I[5], sideI, 'vs');
   
  const Q3 = new T.Quaternion(); let sway = false;
  function layout() { let ns = 0, nl = 0, nf = 0; for (const v of vines) { if (v.prog <= 0) continue; const R = rng(v.seed), head = v.prog * 1.25 * NSEG;  
      for (let i = 0; i < NSEG; i++) { const r1 = R(), r2 = R(), r3 = R(), r4 = R(); if (i >= head) continue; const g = clamp(head - i), a = v.P[i], b = v.P[i + 1], thick = (.3 + .12 * Math.sin(i * 1.3)) * Math.min(1, (head - i) / 6 + .25);
        dir.subVectors(b, a); const len = dir.length() * g; Q.setFromUnitVectors(Zax, dir.normalize()); M4.compose(a, Q, Sc.set(thick, thick, len * 1.04)); mSeg.setMatrixAt(ns++, M4);
        const lg = clamp((head - i - 3) / 5); if (lg > 0) for (const sd of [-1, 1]) { if ((sd < 0 ? r1 : r2) < .25) continue; E.set(Math.sin(now * 1.3 + i * .8 + v.seed) * .1, sd * (1.2 + r3 * .7) + Math.sin(now * 1.7 + i * .6 + r1 * 6) * .13, sd * .2 - .35); Q2.copy(Q).multiply(Q3.setFromEuler(E)); const s = lg * (.7 + r4 * .7); M4.compose(pA.copy(a).addScaledVector(V3(0, 1, 0), -.05), Q2, Sc.set(s, s, s)); mLeaf.setMatrixAt(nl++, M4); }
        const fg = clamp((v.prog - .82) / .18 * 1.6 - r3 * .6); if (fg > 0 && r4 > .45) { E.set(r1 - .5 + Math.sin(now * 1.1 + i * 1.3) * .18, r2 * 6 + now * .15, r3 - .5 + Math.cos(now * .9 + i) * .18); const s = fg * (.8 + r1 * .5) * (1 + .08 * Math.sin(now * 2 + i * 2.1)); M4.compose(pB.set(a.x + (r1 - .5) * .9, a.y + .32 + r2 * .25, a.z + (r3 - .5) * .9), Q2.setFromEuler(E), Sc.set(s, s, s)); mFl.setMatrixAt(nf++, M4); } } }
    mSeg.count = ns; mLeaf.count = nl; mFl.count = nf; mSeg.instanceMatrix.needsUpdate = mLeaf.instanceMatrix.needsUpdate = mFl.instanceMatrix.needsUpdate = true; }
  tick.push((t, dt) => { if (!S || !SH.open()) { mSeg.count = mLeaf.count = mFl.count = 0; dirty = true; return; } now += dt;
    for (const v of vines) { const tgt = (Sv()[v.key] ? 1 : 0); if (v.prog < 0) { v.prog = tgt; dirty = true; } if (v.prog < tgt) { v.prog = Math.min(1, v.prog + dt / 9); dirty = true; if (v.prog >= 1) { sfx('ding', 1.2, .7); } } else if (v.prog > tgt) { v.prog = tgt; dirty = true; } v.spans.forEach((s, i) => { s.on = v.prog >= 1 || v.prog > 0 && v.prog * 12.5 > (i === 10 ? 0 : i === 11 ? 9 : i) + 1.4; }); }    
     
    { const h = hero.pos; for (const v of vines) { if (v.prog <= 0 || Math.hypot(h.x - v.mid.x, h.z - v.mid.z) > v.L / 2 + 2) continue; let bi = 0, bd = 1e9; for (let i = 0; i <= NSEG; i++) { const d = (h.x - v.P[i].x) ** 2 + (h.z - v.P[i].z) ** 2; if (d < bd) { bd = d; bi = i; } } if (bi < 1 || bi > NSEG - 1 || !v.spans[Math.min(9, bi * 10 / NSEG | 0)].on) continue;
      const p = v.P[bi], q = v.P[bi + 1], o = v.P[bi - 1], tx = q.x - o.x, tz = q.z - o.z, tl = Math.hypot(tx, tz), nx = -tz / tl, nz = tx / tl, side = (h.x - p.x) * nx + (h.z - p.z) * nz, off = Math.abs(side), y = p.y + .34, up = h.y - y; if (hero.grounded && off < 1 && Math.abs(up) < .4) v.was = state.t; else if (!(state.t - v.was < .12 && hero.vel.y <= 0 && off < 2 && Math.abs(up) < 1.2)) continue;
      if (off <= .42) continue; const k = side > 0 ? 1 : -1; h.x -= nx * k * (off - .42); h.z -= nz * k * (off - .42); if (!hero.grounded) { h.y = y; hero.vel.y = 0; hero.grounded = true; v.was = state.t; } const w = (hero.vel.x * nx + hero.vel.z * nz) * k; if (w > 0) { hero.vel.x -= nx * k * w; hero.vel.z -= nz * k * w; } } }
     
    if (!dirty && (sway = !sway)) { const cp = camera.position; if (vines.some(q => q.prog > 0 && Math.hypot(cp.x - (q.P[0].x + q.P[NSEG].x) / 2, cp.z - (q.P[0].z + q.P[NSEG].z) / 2) < 90)) dirty = true; }
    if (dirty) { dirty = false; layout(); }
    if (!done() && SH.here === I[7] && V.every(v => grown(v.k))) { Sv().done = 1; S.stats.vineRoad = 1; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('The Hanging garden. Every vine on the road is in flower behind you. The pods on the old vine here are ripe, and they come away in the hand: bloomseed.', 9000); L6.moment({ id: 'sh_v', x: I[7].x, y: I[7].y + 5, z: I[7].z, back: 15, up: 5 }); }
  });

   
  const grow = (v, text) => { Sv()[v.key] = 1; Save.tick('big'); UI.bump(); sfx('build'); toast(text, 9000); };
  const bed = (v, o) => stations.push({ id: 'shv' + v.k, name: 'A seed bed', x: v.bx, z: v.bz, y: v.by, r: 2.2, hidden: () => !SH.open() || !!Sv()[v.key], prompt: () => o.prompt ? o.prompt() : 'Look at the seed bed', use: o.use });
  const cost = m => Object.keys(m).map(k => m[k] + ' ' + ITEMS[k].name.toLowerCase()).join(' and '), lack = m => Object.keys(m).some(k => have(k) < m[k]), pay = m => { for (const k in m) take(k, m[k]); };
   
  bed(V[0], { prompt: () => 'Press the soil down', use: () => grow(V[0], 'A ring of stones on the rim, dark soil, and one pale shoot curled like a fist. You press the soil down round it. The fist opens. Then it goes on opening, out over the edge, thick as your arm, thick as your leg, putting out leaves as it goes. It does not stop until it has hold of the next island.') });
   
  { const [x, y, z] = SH.at(I[1], -4.4, -2.6); I[1].props.push(paint(move(CYL(.75, .65, .9, 10), x, y + .45, z), SH.woodFn), paint(move(TOR(.72, .05, 5, 14), x, y + .7, z, 1.5708), K.brass), paint(move(CYL(.68, .68, .04, 10), x, y + .82, z), C('#7fc4e0'), .2)); colliders.push({ x, z, r: .8, y0: y - 1, y1: y + 1 });
    stations.push({ id: 'shvbutt', name: 'A rain butt', x, z, y, r: 2, hidden: () => !SH.open() || grown(1) || !!Sv().can, prompt: () => 'Fill the can', use: () => { Sv().can = 1; Save.dirty = true; sfx('drop', 1.4, .6); toast('A butt of rainwater with a can hung on it. You fill the can. It is heavier than it looks.', 4500); } });
    bed(V[1], { use: () => { if (!Sv().can) { sfx('deny'); toast('The shoot in this bed is grey and the soil is cracked like a plate. It wants water. There is a rain butt on the other side of the island.', 7500); return; } Sv().can = 0; grow(V[1], 'You pour, and the soil drinks it with a sound like a sigh. The shoot goes green from the root up, in the time it takes to say so, and then it is off across the gap.'); } }); }
   
  NODE_TYPES.bedstone = { name: 'A stone in the seed bed', item: 'stone', hp: 90, drops: 2, tier: 0, regrow: 1e9, open: () => SH.open() && !grown(2) };
  { const v = V[2], g = paint(rough(ICO(.62, 1), .28, 1.6, 8).translate(0, .4, 0), (vv, c) => c.copy(K.stoneD).lerp(K.stone, clamp(vv.y))); const st = [[.55, .3], [-.5, .4], [0, -.6]].map(([ox, oz]) => L6.node('bedstone', 'shoalv2', v.bx + ox - I[2].x, v.bz + oz - I[2].z, .8, g));
    tick.push(() => { if (!S || !SH.open() || grown(2)) return; if (st.every(n => n && !n.alive)) grow(v, 'With the last stone out of the bed the shoot under it straightens like something let out of a box, and makes for the next island as if it were late.'); }); }
   
  { const v = V[3], [x, y, z] = SH.at(I[4], v.B.x - I[4].x + 1.6, v.B.z - I[4].z + 1.2); I[4].props.push(paint(move(CYL(.07, .1, 2.3, 6), x, y + 1.15, z), K.dark), paint(move(CYL(.2, .24, .36, 8), x, y + 2.4, z), K.brass)); colliders.push({ x, z, r: .25, y0: y - 1, y1: y + 2.4 });
    const lamp = new T.Mesh(paint(ICO(.17, 1), C('#ffe9a8'), 2.2), mat); lamp.position.set(x, y + 2.4, z); SH.grp.add(lamp); tick.push(() => { if (S) lamp.visible = !!(S.shoal && S.shoal.v && S.shoal.v.lamp); });
    stations.push({ id: 'shvlamp', name: 'A dark lamp on the rim', x, z, y, r: 2, hidden: () => !SH.open() || !!Sv().lamp, prompt: () => 'Light the lamp', use: () => { Sv().lamp = 1; Save.tick(true); sfx('build'); toast(grown(3) ? 'The lamp takes.' : 'The lamp takes. Across the gap behind you, something in a seed bed turns to look at it.', 5000); if (Sv().sown3) grow(v, 'It has seen the light. It is coming.'); } });
    bed(v, { use: () => { if (Sv().lamp) { grow(v, 'The shoot has been leaning toward the lamp on the far rim so hard that it is nearly out of the soil. You firm it in. It goes.'); return; } Sv().sown3 = 1; Save.dirty = true; toast('A healthy shoot, well watered, and it will not grow. It keeps turning this way and that, as if it were looking for something. There is a lamp on the rim of the next island, straight across, and it is dark. You will have to fly.', 9500); } }); }
   
  bed(V[4], { use: () => { const m = { sunstone: 3 }; if (lack(m)) { sfx('deny'); toast(`The soil in this bed is cold to the wrist, and the shoot has pulled itself in tight. 3 pieces of sunstone bedded round it would warm the ground. You have ${have('sunstone')}.`, 8500); return; } pay(m); grow(V[4], 'You bed the sunstone in a ring. The soil steams. The shoot uncurls, stretches like a cat in a patch of sun, and sets off.'); } });
   
  bed(V[5], { use: () => { const m = { frostwool: 6 }; if (lack(m)) { sfx('deny'); toast(`The wind off the cloud has stripped this bed down to gravel. 6 tufts of frostwool would make it a blanket. You have ${have('frostwool')}.`, 8000); return; } pay(m); grow(V[5], 'Tucked in, the shoot takes heart. So does a second, smaller one in a bed you had taken for a heap of stones, on the north rim.'); } });
  stations.push({ id: 'shvs', name: 'A small seed bed', x: VS.bx, z: VS.bz, y: VS.by, r: 2, hidden: () => !SH.open() || !grown(5) || !!Sv().vs, prompt: () => 'Press the soil down', use: () => grow(VS, 'The small vine goes out over the north rim, toward a rock you had not noticed.') });
   
  { const v = V[6], m = v.mid, top = m.y - 3.6; I[6].props.push(paint(move(rough(new T.CylinderGeometry(1.7, 2.6, 14, 9, 4), .16, .4, 5), m.x, top - 7, m.z), (vv, c) => c.copy(K.stoneD).lerp(K.stone, clamp((vv.y - top + 6) / 6)).lerp(C('#8fae7a'), clamp((vv.y - top + .5) * 2) * .7)), paint(move(CYL(.1, .13, 1.6, 6), m.x + .6, top + .8, m.z), SH.woodFn), paint(move(TOR(.22, .05, 5, 12), m.x + .6, top + 1.4, m.z, 1.5708), K.rope)); L6.deck({ x: m.x, y: top, z: m.z, r: 1.75 }); colliders.push({ x: m.x + .6, z: m.z, r: .25, y0: top - 1, y1: top + 1.6 }); SH.bank(I[6], m.x, m.z, 3, 5, 77, -42.5);
    stations.push({ id: 'shvrope', name: 'A post on the stack', x: m.x - .3, z: m.z, y: top, r: 1.9, hidden: () => !SH.open() || !!Sv().rope, prompt: () => 'Tie a guide rope', use: () => { if (have('glowsilk') < 3) { sfx('deny'); toast(`A post, on a rock stack, alone in the middle of the widest gap on the road. 3 lengths of glowsilk would make a guide rope from here back to the bed. You have ${have('glowsilk')}.`, 8000); return; } take('glowsilk', 3); Sv().rope = 1; Save.tick(true); sfx('build'); toast('You make the rope fast and throw the coil back toward the bed. It will have something to feel its way along now.', 6000); if (Sv().sown6) grow(v, 'The vine has found the rope. It is coming.'); } });
    bed(v, { use: () => { if (Sv().rope) { grow(v, 'The shoot finds the rope with its first tendril and goes up it hand over hand.'); return; } Sv().sown6 = 1; Save.dirty = true; toast('The gap beyond this bed is the widest on the road. The shoot has tried it, you can see where: a long dead stem hangs down into the cloud. It needs a hand-hold half way. There is a rock stack out there with a post on it.', 9500); } }); }

   
  SH.board(hub, -7.5, -6.5, .8, 'shvb0', 'A painted board', 'Painted: a seed, a curl, a bridge with flowers on it. Under it: "They want to cross. Each one is only waiting for something. Find out what. M."');

   
  { const [x, y, z] = SH.at(sideI, .3, .3); sideI.props.push(paint(move(new T.BoxGeometry(.8, .5, .55), x, y + .3, z, 0, 1.2, 0), SH.woodFn), paint(move(new T.BoxGeometry(.84, .1, .6), x, y + .58, z, 0, 1.2, 0), K.woodD)); colliders.push({ x, z, r: .6, y0: y - 1, y1: y + .7 });
    stations.push({ id: 'shvcache', name: 'A sea chest', x: x + .4, z: z + 1.2, y, r: 2, hidden: () => !SH.open(), prompt: () => Sv().cache ? 'Read the lid again' : 'Open the chest', use: () => { const sv = Sv(); if (!sv.cache) { sv.cache = 1; give(S.stock, 'sunstone', 8); give(S.stock, 'heart', 8); S.coin += 700; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('8 pieces of sunstone, 8 of heartwood and 700 coin, under a layer of dry petals. Written on the lid in a careful hand: "Planted the lot in one spring. Best thing I ever did out here. M."', 9500); } }); }

   
  L6.item('bloomseed', { name: 'Bloomseed', price: 1100, color: '#9fd06a', natural: true }, merge([move(new T.SphereGeometry(.15, 7, 5), 0, 0, 0, 0, 0, 0, .8, 1.5, .8), ...[0, 1, 2].map(i => move(new T.BoxGeometry(.02, .42, .06), Math.cos(i * 2.094) * .11, 0, Math.sin(i * 2.094) * .11, 0, -i * 2.094, 0)), move(new T.ConeGeometry(.05, .16, 4), 0, .26, 0)]));
  NODE_TYPES.bloomseed = { name: 'Bloomseed pods', item: 'bloomseed', hp: 200, drops: 4, tier: 6, regrow: 1500, open: () => SH.open() && done() };
  const podGeo = [0, 1].map(k => paint(merge([move(CYL(.1, .16, 1.5, 6), 0, .75, 0, 0, 0, .15), ...[0, 1, 2, 3].map(i => move(new T.SphereGeometry(.3, 8, 6), Math.cos(i * 1.6 + k) * .45, .7 + i * .28, Math.sin(i * 1.6 + k) * .45, 0, 0, 0, .8, 1.5, .8)), ...[0, 1, 2].map(i => { const g = leafG.clone(); g.deleteAttribute('color'); g.deleteAttribute('glow'); return move(g, 0, .3 + i * .3, 0, 0, i * 2.1 + k, -.3, .8); })]), (v, c) => { const r = Math.hypot(v.x, v.z); return r > .2 && v.y > .45 ? c.set('#7fbf4a').lerp(C('#f2e27a'), clamp(.5 + .5 * Math.sin(Math.atan2(v.z, v.x) * 6))) : c.copy(stemA).lerp(stemB, clamp(v.y)); }));
  [[5.5, 1.5, 1.1], [1.5, 6.5, 1.0], [-4.5, 6.5, 1.1], [-8, -1.5, 1.0], [-5, -6.5, 1.1], [2.5, -7.5, 1.0]].forEach(([lx, lz, s], i) => L6.node('bloomseed', 'shoalv7', lx, lz, s, podGeo[i % 2]));
  { const isl = I[7], [x, y, z] = SH.at(isl, 0, 0), bark = (v, c) => c.set('#5a4638').lerp(C('#8a7a5a'), clamp(.5 + .5 * noise(v.x * 2, v.y * .7, v.z * 2))).lerp(stemA, clamp(noise(v.x * .8, v.y * .5 + 3, v.z * .8)) * .6);  
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const a = i * 2.094 + j * .55, r = 1.0 - j * .1; isl.props.push(paint(move(rough(CYL(.5 - j * .05, .58 - j * .05, 1.7, 7), .1, 1, i + j), x + Math.cos(a) * r, y + .8 + j * 1.45, z + Math.sin(a) * r, Math.sin(a) * .3, 0, -Math.cos(a) * .3), bark)); }
    for (let i = 0; i < 9; i++) { const a = i * .78, r = i ? 2.4 + (i % 3) * .7 : 0, s = i ? 1.7 + (i % 2) * .5 : 2.6, cy = y + 9.6 + (i ? (i % 3) * .5 - .4 : 1.1); isl.props.push(paint(move(rough(ICO(1, 2), .12, .9, i + 3), x + Math.cos(a) * r, cy, z + Math.sin(a) * r, 0, a, 0, s, s * .62, s), (v, c) => c.set('#2f6a4c').lerp(C('#6fbf6a'), clamp((v.y - cy) / s + .45)).lerp(C('#e6f2a8'), clamp((v.y - cy) / s - .25) * 1.6))); }
    for (let i = 0; i < 12; i++) { const a = i * .5236, r = 3.6 + (i % 3) * .5, len = 2.5 + (i % 4) * .9; isl.props.push(paint(move(CYL(.03, .03, len, 4), x + Math.cos(a) * r, y + 9.3 - len / 2, z + Math.sin(a) * r), stemB), move(flowerG.clone(), x + Math.cos(a) * r, y + 9.3 - len, z + Math.sin(a) * r, 3.1416, a, 0, 1.3)); }
    colliders.push({ x, z, r: 1.7, y0: y - 1, y1: y + 9 }); isl.camp = V3(...SH.at(isl, 6.5, -6));
    stations.push({ id: 'shgarden', name: 'The Hanging garden', x: x + 2.6, z: z + 1, y, r: 2.6, hidden: () => !SH.open(), prompt: () => 'Look up into the old vine', use: () => toast(done() ? 'Three stems thick as barrels, twisted together and gone to wood, and a crown that drips flowers on threads. Every vine on the road is a cutting of this one.' : 'Three stems thick as barrels, twisted together. Its pods are shut tight. Some of its children behind you have not crossed yet.', 9000) }); }
  L6.upgrades('n_cable7', [{ id: 'n_gardenline', track: 'network', name: 'Garden line', desc: 'A cable from the first hub isle of the Shoals out to the Hanging garden at the end of the Vine road.', mats: { bloomseed: 4, bronze: 10 }, needs: 'g_beacon2', fx: { gardenLine: 1 } }]);
  BASE_STATS.gardenLine = 0; L6.cable('gardenLine', hub, 1, -11, I[7], -9, 4, 'Garden line');
  Object.assign(SH.NAMES, { shoalv1: 'The Vine road. Every rim here has a seed bed.', shoalv7: 'The Hanging garden, at the end of the Vine road.' });
  return { V, VS, grown, done };
})();
