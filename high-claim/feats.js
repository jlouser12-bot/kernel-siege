// feats.js: upgrades that DO something new and can be seen doing it (the "exciting upgrades" pass).
// Self-contained. Loads after launch.js and before previews.js. Hooks: one script tag, plus one line in previews.js for the
// catalog pictures (see feats/HOOKS.md). Everything is additive to the save. Never rename an id.
//
//  pick signatures (they belong to the pick itself, later picks keep the earlier ones):
//    sunstone pick and up  VEIN BURST  the breaking blow fountains the pieces and they streak into the pack
//    storm pick and up     ARCS        the breaking blow arcs to the two nearest rocks
//    prism pick and up     THE LANCE   trigger with no rock in reach cuts a rock at range with a beam
//  a_meteor  Meteor landing  landing out of a falcon dive cracks every rock around him
//  f_dash    Gale step       B: a short level burst of speed, on the ground or in the air. Never gains height
//  f_cloud   Cloud treads    run flat out off an edge and keep running on air for a moment. Level only
//  p_float   Float line      overflow from a full pack rides behind in a string of net balloons
// Josh (2026-12-29): each pick has ONLY its own ability (exact tier, nothing carries on to the next pick), and later picks' abilities are worth more.
const FEAT = {
  burstTier: 5, burstRange: 45,            // how far the streaking pieces will chase him
  arcTier: 6, arcRange: 9, arcCount: 2, arcHit: .3, arcFloor: .5,   // an arc hits at under a third of the pick's blow and never takes a rock below half: it softens, it does not break
  fanRange: 12, fanCount: 3, fanHit: .4, fanFloor: .4,   // prism pick, on a breaking blow of the pick itself: three rays, each under half a blow, never taking a rock below 40%
  twinHop: 10, twinHopTime: 2, twinFloor: .35,   // starmetal pick: after his own breaking blow the twin works the nearest rock within 10 m for two blows and never takes it below 35%
  snapHit: 1.6,                 // pearl-set pick (t_pearl): the first own blow on an untouched rock counts 1.6 blows
  stompVy: 7, stompRange: 6,    // pearl cleats (f_pearl): landing faster than 7 m/s gathers loose pieces within 6 m
  loopRange: 60, loopShow: 12,  // aurora loop (worn): a rock regrown within 60 m rings and shows a spark column for 12 s
  strapKeep: .5,                // salt-cured straps: share of each carried ore that stays in the pack on a fall
  lanceTier: 7, lanceRange: 14, lanceEvery: .34, lanceHit: .6,
  meteorVy: 12, meteorMin: 4, meteorMax: 8, meteorHit: 1.5, meteorRim: .4,   // ring radius grows with the speed of the dive
  dashSpeed: 30, dashTime: .2, dashCool: 2.5,                // about 6 m, level
  cloudTime: 1.1,                                            // seconds of running on air (stat cloudRun)
  twinTier: 8, twinEvery: .95, twinHit: .6, twinTime: 10,         // starmetal: a starlight twin of the pick finishes the rock you walk away from, at about a third of hand speed
  bellTier: 9, bellBlows: 4, bellRange: 14, bellMax: 4,           // sunbrass: every fourth blow rings; up to four rocks of the same kind answer with one piece each, once per growth
  heatTier: 10, heatMax: 4, heatCool: 15,                         // ember: four breaks by your own hand fill the heat, the fifth erupts with a second helping
  floatPer: 5, floatMax: 6,                                  // pieces per balloon, balloons shown
  upgrades: [
    { after: 'a_balloon', u: { id: 'a_meteor', track: 'air', name: 'Meteor landing', desc: 'Weighted wing roots and a sunstone striker under each heel. Come out of a falcon dive onto the ground and the landing sends out a shock ring that cracks every rock around you. The faster the dive, the wider the ring.', mats: { steel: 6, sunstone: 3 }, needs: 'a_glider1', fx: { meteor: 1 } } },
    { after: 'f_wind', u: { id: 'f_cloud', track: 'foot', name: 'Cloud treads', desc: 'Soles of cloudsteel so light the air holds them. Run flat out off an edge and you keep running on nothing for a moment, a puff of cloud under every step. Jump from the last one.', mats: { cloudsteel: 4, heart: 3 }, needs: 'f_gust', fx: { cloudRun: 1.1 } } },
    { after: 'p_pack6', u: { id: 'p_float', track: 'pack', name: 'Float line', desc: 'A reel of little sunstone balloons, each with a net. When your pack is full, the next 30 pieces ride behind you on a line in the sky.', mats: { stormsilver: 6, sunstone: 3 }, needs: 'p_pack4', fx: { floatLine: 30 } } },
  ],
  // gear abilities, same rule as the picks: only the wing set or pack he wears has its ability, and later ones are worth more
  chargeGlide: 4, chargeHold: 25, chargeHit: 4, chargeRing: 4.5, chargeRim: .5, chargeFloor: .5,   // fire wings (earned, S.plumes.ember): 4 s of gliding banks heat; the first pick strike within 25 s of landing hits four times as hard and a ring of fire softens rocks within 4.5 m (never below half)
  auroraRange: 14,                                // aurora wings (earned, S.plumes.aurora, worn): gliding lifts loose pieces within 14 m below into the pack
  flapPack: 6,                                    // stormrunner: with a full pack, a better piece pushes the cheapest one out
  tumblePack: 7, tumbleEvery: 200,                // cloud hauler: every 200 m WALKED with ore aboard, one carried piece becomes two
  countPack: 8, countEvery: 25,                   // sky sledge: every 25th piece picked up brings one more of the richest ore aboard
  sweepPack: 9, sweepMin: 3,                      // builders' frame: break the last standing rock of a kind on an island (3 or more of them) and it pays a second helping
  kilnPack: 10, kilnRate: .6,                     // ember frame: with a full pack, loose pieces are burned for 60% of their price in coin
  // number-only upgrades given something to do (only the top one of each line is active)
  slipBoots: 'f_wind', slipAfter: 1.5, slipRange: 7,   // windrunner boots: 1.5 s at a full run and loose pieces within 7 m are swept along into the pack
  scoopSail: 2, scoopRange: 18,                        // prism sail: a waiting barge draws in loose pieces within 18 m by itself
  selfSail: 3, selfFull: 2,                            // ember sail: the barge sets out by itself when the pack has been full for 2 s, and loads the pack when he stands by it
  splitEvery: 8,                                       // prism crucible (w_works): every 8th ingot poured comes out as two
  starOdds: 3,                                         // star forge (w_forge): an alloy pour gives back one piece of its first ingredient, one time in three
  slagRate: .1,                                        // builders' crucible (w_last): each ingot leaves slag coin worth a tenth of its price
  giftAway: 600,                                       // ember hearth (w_end): come home after ten minutes away and it has cast one bar of the best metal you keep
  // BIGGER, FEWER UPGRADES (held piece, line name `folds`): from the frost crown on, small steps he has not bought are sold together as one.
  // members = the old ids; buying the one grants them all, so every save and every older build understands it. Costs are the plain sum of the
  // members still unowned, so no sky asks for less than before. Members he already owns are never touched. needs = all of these first.
  veilRange: 140, veilRest: 300, veilShow: 10, veilMax: 4,   // aurora veils: from a glide, up to 4 of the dearest standing rocks on an island within 140 m show a climbing string of diamonds for 10 s, once per island in 5 minutes
  wakeRange: 10,                                              // skywalker boots, bought with the hearth: the slipstream reaches 10 m
  bulkFrom: 120, bulkMin: 40, bulkMax: 80, bulkShare: .2, bulkRest: 600,   // the bulk slate: 40 to 80 of the bar he has most of (only from 120 up), a new one ten minutes after the last is filled
  packPour: 5,                                                // builders' frame: seconds between sunbrass pours on his back
  folds: [
    { id: 'board', carrier: 'w_orders1', members: ['w_orders1', 'w_orders2'], name: 'Buyers\' board', text: {
      w_orders1: 'A notice board for the yard. Buyers from the far skies chalk up three orders at a time and pay well over the merchant\'s price, and every fourth order brings a parcel.',
      w_orders2: 'They know your mark, so they pay their best and the slates are rewritten sooner. One slate is a bulk order: crates of whichever bar you have the most of. Fill it and a balloon lifts the crates away.' } },
    { id: 'line', carrier: 't_line1', members: ['t_line1', 't_line2'], name: 'Deep cloud line', text: {
      t_line1: 'A rod and a line that rides the wind under the islands. Stand at the rim of any island and cast. Things drift down there: ore shaken loose, crates off old barges, and stranger things worth keeping.',
      t_line2: 'It comes with the heavy lure on twice the line: bites come sooner, catches are bigger, and the stranger things turn up more often.' } },
    { id: 'forge', carrier: 'w_forge', members: ['w_forge', 'w_brine', 'w_garden2'], name: 'Star forge', text: {
      w_forge: 'Eight batches at once, and nothing takes long. Star catch: one alloy pour in three gives back a piece of what went into it.',
      w_brine: 'A trough of hot spring brine steams beside it and hisses at every pour. Rock you have mined grows back a seventh sooner, everywhere.',
      w_garden2: 'The warm run-off feeds a second bed in your rock garden: three more plots, and everything in all six grows a third faster.' } },
    { id: 'coat', carrier: 'f_sky', members: ['f_sky', 'f_sun', 'f_pearl'], name: 'Crown coat', text: {
      f_sky: 'A coat trimmed with frostwool, and you can see it on you.',
      f_sun: 'Warm sunstones are sewn into the lining: you are never cold again, anywhere, and your hands hold on to ice for longer.',
      f_pearl: 'The boots get ice pearl studs: a little more spring in every jump, and when you land hard, loose pieces within six paces jump into your pack.' } },
    { id: 'veils', carrier: 'a_veil', members: ['a_veil', 'p_loop'], name: 'Aurora veils', text: {
      a_veil: 'Thin panes of aurora glass between the feathers. You lose height an eighth more slowly in a glide, and from the air they pick out the best rocks standing on the islands you pass: look for the strings of lights climbing off them.',
      p_loop: 'A ring of the same glass hums at your belt and takes up no gadget slot: loose pieces hop into your pack from nearly twice as far, and it rings when a rock nearby has grown back.' } },
    { id: 'frame', carrier: 'p_pack9', members: ['p_pack9', 'w_last'], needs: ['p_pack8', 'w_forge'], name: 'Builders\' foundry frame', text: {
      p_pack9: 'Carry 170 pieces. Clean sweep: break the last standing rock of its kind on an island and it pays out a second time.',
      w_last: 'A crucible of the old pattern hangs on the frame, and its twin stands at home. The one on your back pours sunbrass as you walk, from the old brass and sunstone you carry. The one at home melts ten batches at once, and every ingot leaves a little slag gold.' } },
    { id: 'hearth', carrier: 'f_last', members: ['f_last', 'w_end'], needs: ['f_wind', 'p_pack9', 'w_last'], name: 'Ember hearth and Skywalker boots', text: {
      w_end: 'A hearth that never cools: twelve batches at once, and it casts you a bar of the best metal you keep when you come home from a long trip.',
      f_last: 'Boots soled with its coals: the fastest there are, the strongest air jump and the highest leap. At a full run you leave glowing steps, and loose pieces within ten paces are swept along into your pack.' } },
    { id: 'sail', carrier: 'p_pack10', members: ['p_pack10', 'a_ship3'], needs: ['p_pack9', 'a_ship2'], name: 'Ember frame and sail', text: {
      p_pack10: 'Carry 220 pieces, and a grate on the frame burns what will not fit into coin.',
      a_ship3: 'The barge gets a sail that makes its own wind: 300 pieces, nearly twice as fast. When your pack is full it sets out for you without being called and loads your pack when you stand beside it. The grate waits for the barge, and never burns the rare ores from the end of a road.' } },
    // the end of the sunken ruins and of the ember drift: six and five trips to the bench become two each, and each build goes up in front of him when he gets there
    { id: 'gate1', carrier: 'g_gate1', members: ['g_gate1', 'g_gate_mortar', 'g_gate_foot'], name: 'Builders\' gate: raise the pillars', text: {
      g_gate1: 'A broken gate stands on the second ruin, facing empty sky. Raise its two pillars again, and raise them to stay.',
      g_gate_mortar: 'The builders bedded their stones in sky coral, which goes on growing into every joint. It grows where the Waterstair ends, far to the east.',
      g_gate_foot: 'Each pillar stands on a foot of anchor lead, so the wind can lean on it. That lies under the anchor at the bottom of the Plumb line.' } },
    { id: 'gate2', carrier: 'g_gate2', members: ['g_gate2', 'g_gate_lock', 'g_gate_lintel'], needs: ['g_gate1', 'g_gate_mortar', 'g_gate_foot'], own: 1, name: 'Builders\' gate: hang the ring', text: {
      g_gate2: 'The great ring goes back between the pillars, keystone and all. Then see what the gate was built to show.',
      g_gate_lock: 'A lock of cogstone turns it to face the right way. Cogstone lies under the Great Orrery, far to the north.',
      g_gate_lintel: 'It hangs from a beam of runeslate, cut so it reads true. Runeslate is inside the Sealed mountain, at the end of the Sleeper\'s walk, far to the south.' } },
    { id: 'lens1', carrier: 'g_lens1', members: ['g_lens1', 'g_lens_blank'], name: 'Sky lens: the frame and the great blank', text: {
      g_lens1: 'The builders left a mount for a great lens on the second ember isle, aimed straight up. Raise its frame again, with the glass already hanging in it.',
      g_lens_blank: 'A lens that size has to be cast in one piece, from glass that holds the sun. Sunglass lies round the Great kiln at the end of the Glassworks, far to the east.' } },
    { id: 'lens2', carrier: 'g_lens2', members: ['g_lens2', 'g_lens_grind', 'g_lens_polish'], needs: ['g_lens1', 'g_lens_blank'], own: 1, name: 'Sky lens: grind it clear', text: {
      g_lens2: 'The blank is a cloudy lump until it is worked. Turn it in its frame until it is clear, then look up.',
      g_lens_grind: 'Emery brings it to a curve. It is in the stalls of the Roundhouse at the end of the Cinder railway, far to the west.',
      g_lens_polish: 'Pumice takes the frost off. It rose through the floor of the Caldera, at the foot of the Slag river.' } },
  ],
  pickNotes: {
    f_wind: ' Slipstream: keep up a full run for a moment and the air you drag behind you sweeps loose pieces along and into your pack.',
    a_ship2: ' Light scoop: while the barge waits for you, loose pieces lying near it lift off the ground and load themselves.',
    a_ship3: ' Own wind: when your pack is full it sets out for you without being called, and loads your pack when you stand beside it.',
    w_works: ' Split pour: every eighth ingot comes out of the mould as two.',
    w_forge: ' Star catch: one alloy pour in three gives back a piece of what went into it.',
    w_last: ' Old pattern: every ingot leaves a little slag gold, paid straight into your purse.',
    w_end: ' Hearth gift: come home after a long trip and it has cast you a bar of the best metal you keep.',
    p_pack6: ' Sorting flap: when the pack is full and you pick up something better, the cheapest piece is pushed out to make room.',
    p_pack7: ' Tumbler: a drum on the frame turns as you walk. Every two hundred paces on foot, one piece you carry becomes two.',
    p_pack8: ' Counting reel: every twenty-fifth piece you pick up brings one more of the richest ore you are carrying.',
    p_pack9: ' Clean sweep: break the last standing rock of its kind on an island and it pays out a second time.',
    p_pack10: ' Ember grate: when the pack is full, loose pieces near you are burned straight into coin, a little under their price.',
    t_pick5: ' Vein burst: the blow that breaks a rock throws its pieces into the air, and they fly to your pack by themselves.',
    t_pick6: ' Arcs: when a rock breaks, the charge jumps to the two nearest rocks and cracks into them as well.',
    t_pick8: ' Star twin: leave a rock half broken and a starlight twin of the pick stays behind to finish it, sending the pieces after you.',
    t_pick9: ' Bell note: every fourth blow rings out, and rocks of the same kind nearby answer by shaking a piece loose.',
    t_pick10: ' Ember heat: each rock you break by hand stokes the head. Four breaks and it glows white; the next rock erupts, gives its pieces twice over and sends them all to your pack.',
    t_pearl: ' Cold snap: the first blow on an untouched rock cracks it and counts for more.',
    f_pearl: ' Stud stomp: land hard and loose pieces within six paces jump into your pack.',
    p_loop: ' It also rings when a rock nearby has grown back, and rising sparks show you which.',
    p_cure: ' And they hold: if you fall, half of what you carry stays on your back.',
    t_pick7: ' Light fan: the blow that breaks a rock splits into three rays that cut into the nearest rocks. The lance: hold the trigger with no rock in reach and the prism throws a beam that cuts a rock up to fourteen paces away.',
  },
};
const feats = (() => {
  Object.assign(BASE_STATS, { meteor: 0, dash: 0, cloudRun: 0, floatLine: 0 });
  tick.push(() => { if (S.up && S.up.f_dash) { delete S.up.f_dash; give(S.stock, 'steel', 4); give(S.stock, 'skyglass', 3); computeStats(); Save.tick('big'); toast('Gale step has been taken out of the game. Its 4 steel and 3 skyglass are back in your stockpile.', 7000); } });
  for (const { after, u } of FEAT.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === after); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); }
  for (const id in FEAT.pickNotes) { const u = UPGRADES.find(x => x.id === id); if (u && !u.desc.includes(FEAT.pickNotes[id].trim().slice(0, 12))) u.desc += FEAT.pickNotes[id]; }
  const q = V3(), q2 = V3(), dummy = new T.Object3D(), seen = k => { if (S.seen[k]) return true; S.seen[k] = 1; Save.dirty = true; return false; };
  let block = null; // other files may set feats.block = () => true where a dash or a cloud run must not start (sinking-air lanes and the like)
  const blocked = () => { try { return !!(block && block()); } catch { return false; } };
  const busy = () => !state.play || state.panel || state.zip || state.skiff || state.falling || state.launch || state.grapple || state.ride;

  /* ----- sparks and puffs: two small instanced pools, one draw call each. Kept dim and small: no glare ----- */
  function pool(N, geo, mat) {
    const m = new T.InstancedMesh(geo, mat, N), P = Array.from({ length: N }, () => ({ life: 0, max: 1, p: V3(), v: V3(), s: 1, g: 0, grow: 0 })); let next = 0;
    m.frustumCulled = false; m.count = N; m.instanceMatrix.setUsage(T.DynamicDrawUsage); dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < N; i++) { m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, C('#ffffff')); } scene.add(m);
    return { m, add(p, v, life, s, col, g = 0, grow = 0) { const a = P[next]; a.p.copy(p); a.v.copy(v); a.life = a.max = life; a.s = s; a.g = g; a.grow = grow; if (col) { m.setColorAt(next, col); m.instanceColor.addUpdateRange(next * 3, 3); m.instanceColor.needsUpdate = true; } next = (next + 1) % N; },
      step(dt) { let any = false, lo = -1, hi = -1, top = 0; const IM = m.instanceMatrix, part = () => { if (lo >= 0) IM.addUpdateRange(lo * 16, (hi - lo + 1) * 16); }; /* only the pieces that moved are sent, not the whole pool */ for (let i = 0; i < N; i++) { const a = P[i]; if (a.life <= 0) continue; any = true; if (lo < 0 || i - hi > 24) { part(); lo = i; } hi = i; top = i + 1; a.life -= dt; a.v.y -= a.g * dt; a.p.addScaledVector(a.v, dt); const k = Math.max(0, a.life / a.max); dummy.position.copy(a.p); dummy.scale.setScalar(a.life <= 0 ? 0 : a.s * (a.grow ? (1 + a.grow * (1 - k)) * Math.min(1, k * 2.2) : k)); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } part(); if (any) IM.needsUpdate = true; m.count = top; } };
  }
  const sparks = pool(520, new T.OctahedronGeometry(.075, 0), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }));
  const puffs = pool(110, merge([move(ICO(.3, 1), 0, 0, 0, 0, 0, 0, 1, .62, 1), move(ICO(.22, 1), .27, -.03, .1, 0, 0, 0, 1, .62, 1), move(ICO(.2, 1), -.25, -.02, -.12, 0, 0, 0, 1, .62, 1), move(ICO(.17, 1), .02, .02, -.27, 0, 0, 0, 1, .62, 1)]), new T.MeshLambertMaterial({ color: '#ffffff' })); // solid little cloud lumps that swell and shrink away: crisp, never a haze
  const COL = { sun: C('#f2b85a'), storm: C('#bcd4f2'), prism: C('#f0b4dc'), white: C('#e4e8f0'), dust: C('#e6ddd4'), ember: C('#ff8a3a'), aurA: C('#7fe6c8'), aurB: C('#6a3fb5'), star: C('#cfe6ff'), brass: C('#f2c860'), rock: C('#8f7f86'), cloud: C('#eef2f8') };
  const icol = {}, itemCol = it => icol[it] || (icol[it] = C(ITEMS[it].color).lerp(C('#ffffff'), .35));
  const rv = (s, up = 0) => q2.set((Math.random() - .5) * s, (Math.random() - .5) * s + up, (Math.random() - .5) * s);

  /* ----- ribbons: a strip of quads that always faces the camera (arcs and the lance) ----- */
  function ribbon(N, color, opacity, hdr = 0) {
    const g = new T.BufferGeometry(), pos = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, side: T.DoubleSide })); if (hdr) m.material.color.multiplyScalar(hdr); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; scene.add(m);
    const pts = Array.from({ length: N }, () => V3()), dir = V3(), sd = V3();
    return { m, pts, draw(w) { for (let i = 0; i < N; i++) { const p = pts[i]; dir.copy(pts[Math.min(i + 1, N - 1)]).sub(pts[Math.max(i - 1, 0)]); sd.copy(camera.position).sub(p); sd.crossVectors(dir, sd); const L = sd.length(); if (L > 1e-5) sd.multiplyScalar(w / L); else sd.set(0, w, 0); pos.set([p.x + sd.x, p.y + sd.y, p.z + sd.z, p.x - sd.x, p.y - sd.y, p.z - sd.z], i * 6); } g.attributes.position.needsUpdate = true; m.visible = true; } };
  }
  const hand = out => out.set(hero.pos.x + Math.sin(hero.yaw) * .55, hero.pos.y + 1.25, hero.pos.z + Math.cos(hero.yaw) * .55);
  const canBreak = n => n.alive && n.mesh.visible && nodeOpen(n) && n.d.tier <= ST.pickTier;

  // a hit that softens but cannot break: scaled so the rock keeps at least `floor` of its full strength
  function softHit(n, mult, floor) { const per = ST.pickPower * (n.d.crystal ? ST.crystalPower : 1), m = Math.min(mult, (n.hp - n.d.hp * floor) / per); if (m > .02) hitNode(n, m); return m > .02; }
  /* ----- pick signatures: vein burst and arcs, hung on the breaking blow ----- */
  const arcs = [0, 1, 2].map(() => ({ r: ribbon(19, '#e6f0ff', 1, 2.6), h: ribbon(19, '#8fb8f5', .45), t: 9, a: V3(), b: V3(), n: null, hit: false })); let arcing = false; const ARCT = .42;
  function arcFrom(n) {
    const near = nodes.filter(m => m !== n && canBreak(m) && m.hp > m.d.hp * (FEAT.arcFloor + .03) && Math.abs(m.y - n.y) < 5 && Math.hypot(m.x - n.x, m.z - n.z) - m.r < FEAT.arcRange).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, FEAT.arcCount);
    near.forEach((m, i) => { const A = arcs.find(a => a.t > ARCT) || arcs[i]; A.t = 0; A.hit = false; A.n = m; A.a.set(n.x, n.y + .8 * n.size, n.z); A.b.set(m.x, m.y + .7 * m.size, m.z); });
    if (near.length) { sfx('blast', 2.2, .35); if (!seen('featArc')) toast('Arcs. The storm in your pick jumps to the nearest rocks whenever one breaks.', 6500); }
  }
  /* ----- light fan (prism pick): the breaking blow splits into three straight rays that cut into the nearest rocks ----- */
  const rays = [0, 1, 2].map(() => ({ r: ribbon(2, '#fff4fb', 1, 2.8), h: ribbon(2, '#f0b4dc', .55), t: 9, a: V3(), b: V3(), n: null, hit: false })), RAYT = .5;
  function fanFrom(n) {
    const near = nodes.filter(m => m !== n && canBreak(m) && m.hp > m.d.hp * (FEAT.fanFloor + .03) && Math.abs(m.y - n.y) < 6 && Math.hypot(m.x - n.x, m.z - n.z) - m.r < FEAT.fanRange).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, FEAT.fanCount);
    near.forEach((m, i) => { const A = rays[i]; A.t = -i * .06; A.hit = false; A.n = m; A.a.set(n.x, n.y + .9 * n.size, n.z); A.b.set(m.x, m.y + .7 * m.size, m.z); });
    for (let i = 0; i < 14; i++) sparks.add(q.set(n.x, n.y + .9 * n.size, n.z), rv(3, 4), .5, 1.3, i % 2 ? COL.prism : COL.white, 6);
    if (near.length) { sfx('ding', 2.1, .5); if (!seen('featFan')) toast('Light fan. The prism splits the breaking blow into rays that cut into the nearest rocks.', 6500); }
  }
  function fanStep(dt) {
    for (const A of rays) { if (A.t > RAYT) { A.r.m.visible = A.h.m.visible = false; continue; } A.t += dt; if (A.t < 0) continue; const k = A.t / RAYT, grow = Math.min(1, A.t / .08);
      A.r.pts[0].copy(A.a); A.r.pts[1].lerpVectors(A.a, A.b, grow); A.h.pts[0].copy(A.a); A.h.pts[1].copy(A.r.pts[1]); A.r.m.visible = A.h.m.visible = true; A.r.draw(.05 * (1 - k) + .012); A.h.draw(.2 * (1 - k) + .03);
      if (grow >= 1 && Math.random() < .8) sparks.add(A.b, rv(3, 2.5), .35, 1, Math.random() < .5 ? COL.prism : COL.white, 7); if (Math.random() < .5) sparks.add(q.lerpVectors(A.a, A.b, Math.random() * grow), rv(.6, .4), .3, .7, COL.prism, 0);
      if (!A.hit && grow >= 1) { A.hit = true; if (A.n && canBreak(A.n) && packRoom() > 0) { arcing = true; try { softHit(A.n, FEAT.fanHit, FEAT.fanFloor); } finally { arcing = false; } } } }
  }
  /* ----- ember heat (ember pick) ----- */
  const heat = { n: 0, idle: 0, shown: null, el: null }; let own = false; // own: the blow is his own hand or lance, not a helper, an arc or a ring
  const scarce = n => typeof SCARCE !== 'undefined' && SCARCE.has(n.d.item); // road-end ores of skies five to seven get no bonus pieces (balance, 2026-12-29)
  function eruption(n) {
    heat.n = 0; if (scarce(n)) return; const drops = n.d.drops + (n.d.crystal ? ST.crystalDrop : n.d.dig ? 0 : ST.extraDrop);
    for (let i = 0; i < drops; i++) spawnChunk(lootOf(n), n.x, n.y + .7 * n.size, n.z, hero.pos);
    for (let i = 0; i < 38; i++) sparks.add(q.set(n.x + (Math.random() - .5) * .5, n.y + .5, n.z + (Math.random() - .5) * .5), q2.set((Math.random() - .5) * 4.5, 9 + Math.random() * 9, (Math.random() - .5) * 4.5), .8 + Math.random() * .6, 1.4, Math.random() < .5 ? COL.ember : COL.sun, 20);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; puffs.add(q.set(n.x + Math.sin(a) * .5, n.y + .2, n.z + Math.cos(a) * .5), q2.set(Math.sin(a) * 4, 1.5, Math.cos(a) * 4), .7, .9, COL.dust, 0, .6); }
    rings[0].t = 0; rings[0].R = 3.5; rings[0].m.position.set(n.x, n.y + .25, n.z); sfx('blast', 1.3, .8); S.stats.eruptions = (S.stats.eruptions || 0) + 1;
  }
  function heatStep(dt) {
    const on = S && state.play && ST.pickTier === FEAT.heatTier; if (on && heat.n > 0 && (heat.idle += dt) > FEAT.heatCool) { heat.idle = 0; heat.n--; }
    if (on && heat.n > 0 && hero.mine > .3 && Math.random() < heat.n * .09) sparks.add(hand(q).setY(q.y + .5), rv(1.2, 2), .5, heat.n >= FEAT.heatMax ? 1.6 : 1, heat.n >= FEAT.heatMax ? COL.white : COL.ember, -2);
    if (!heat.el) { const h = document.getElementById('hud'); if (!h) return; heat.el = document.createElement('div'); heat.el.id = 'heat'; heat.el.style.cssText = 'font-size:.85em;display:none;align-items:center;gap:.4em'; h.appendChild(heat.el); }
    const txt = on && heat.n > 0 ? 'Heat ' + '\u25C6'.repeat(heat.n) + '\u25C7'.repeat(FEAT.heatMax - heat.n) + (heat.n >= FEAT.heatMax ? ' ready' : '') : '';
    if (txt !== heat.shown) { heat.shown = txt; heat.el.style.display = txt ? 'flex' : 'none'; heat.el.textContent = txt; }
  }
  const hit0 = hitNode;
  hitNode = function (n, mult = 1) {
    if (own && gear.charged > 0 && n.alive) { gear.charged = 0; mult *= FEAT.chargeHit; gear.boom(n); }
    if (own && ST.powerMul > 1 && n.alive && n.hp >= n.d.hp - .01 && !n.d.dig) { // pearl-set pick: the first blow on an untouched rock cracks it with cold
      mult *= FEAT.snapHit; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; sparks.add(q.set(n.x + Math.sin(a) * n.r * .8, n.y + (.3 + Math.random() * .9) * n.size, n.z + Math.cos(a) * n.r * .8), q2.set(Math.sin(a) * 2.2, 3 + Math.random() * 3, Math.cos(a) * 2.2), .55, 1.2, i % 3 ? COL.white : COL.star, 9); }
      sfx('ding', 2.6, .35); if (!seen('featSnap')) toast('Cold snap. The pearl in your pick cracks an untouched rock on the first blow.', 6000); }
    const nx = n.x, ny = n.y, nz = n.z, ns = n.size, was = n.alive, c0 = chunks.length, erupt = own && ST.pickTier === FEAT.heatTier && heat.n >= FEAT.heatMax && was && n.hp - ST.pickPower * mult * (n.d.crystal ? ST.crystalPower : 1) <= 0;
    hit0(n, mult); if (!was || n.alive || !S) return; n.rung = false;
    if (own && ST.pickTier === FEAT.heatTier) { if (erupt) { eruption(n); for (let i = c0; i < chunks.length; i++) if (!chunks[i].debris) { chunks[i].fly = 1; chunks[i].v.set((Math.random() - .5) * 4, 9 + Math.random() * 4, (Math.random() - .5) * 4); } } else { heat.n = Math.min(FEAT.heatMax, heat.n + 1); heat.idle = 0; if (heat.n === FEAT.heatMax) { sfx('ding', 1.5, .8); if (!seen('featHeat')) toast('Ember heat. The head is glowing white: the next rock you break erupts.', 6500); } } }
    // Josh: the pick's power-ups only answer a strike of the pick itself, never the lance beam, a gadget or a helper
    if (own && ST.pickTier === FEAT.burstTier) { let k = 0; for (let i = c0; i < chunks.length; i++) { const c = chunks[i]; if (c.debris) continue; c.fly = 1; c.m.scale.setScalar(1.35); c.v.set((Math.random() - .5) * 3.4, 8.5 + Math.random() * 3.5, (Math.random() - .5) * 3.4); k++; }
      for (let i = 0; i < 26; i++) sparks.add(q.set(n.x, n.y + .8 * n.size, n.z), rv(3.5, 7), .5 + Math.random() * .4, 1.5, itemCol(n.d.item), 14);
      if (k && !seen('featBurst')) toast('Vein burst. The breaking blow throws the pieces up, and they find their own way to your pack.', 6500); }
    if (own && ST.pickTier === FEAT.arcTier && !arcing) arcFrom(n);
    if (own && ST.pickTier === FEAT.lanceTier && !arcing) fanFrom(n);
    if (own && ST.pickTier === FEAT.twinTier && !arcing) { if (STAR) STAR.burst({ x: nx, y: ny, z: nz, size: ns }); /* a broken rock has already moved to where it will grow next */ twinHop(n); }
    gear.broke(n);
  };
  function chunkStep(dt) {
    const hp = hero.pos; let room = packRoom();
    for (const c of chunks) { if (!c.fly) continue; const p = c.m.position;
      if (c.age > .1) { sparks.add(p, rv(.25), .6, 2, itemCol(c.item)); sparks.add(q.copy(p).addScaledVector(c.v, -.01), rv(.5), .4, 1.3, COL.white); sparks.add(q.copy(p).addScaledVector(c.v, -.02), rv(.25), .5, 1.7, itemCol(c.item)); }
      if (c.age < .55) continue; const dx = hp.x - p.x, dy = hp.y + .9 - p.y, dz = hp.z - p.z, d = Math.hypot(dx, dy, dz);
      if (room <= 0 || d > FEAT.burstRange || state.falling) { c.fly = 0; continue; } room--;
      if (d > Math.min(ST.magnet, 1.2)) { const sp = Math.min(34, 12 + c.age * 22); c.rest = false; c.v.set(dx / d * sp, dy / d * sp + 22 * dt, dz / d * sp); } }
    for (const A of arcs) { if (A.t > ARCT) { A.r.m.visible = A.h.m.visible = false; continue; } A.t += dt; const P = A.r.pts, N = P.length;
      for (let i = 0; i < N; i++) { const u = i / (N - 1), j = Math.sin(u * Math.PI) * .42; P[i].lerpVectors(A.a, A.b, u); P[i].x += (Math.random() - .5) * j; P[i].y += (Math.random() - .5) * j + Math.sin(u * Math.PI) * .7; P[i].z += (Math.random() - .5) * j; }
      for (let i = 0; i < N; i++) A.h.pts[i].copy(P[i]); A.r.draw(.045 * (1 - A.t / ARCT) + .02); A.h.draw(.13 * (1 - A.t / ARCT) + .04); if (Math.random() < .7) sparks.add(A.b, rv(4, 2), .3, .8, COL.storm, 8);
      if (!A.hit && A.t > .07) { A.hit = true; if (A.n && canBreak(A.n) && packRoom() > 0) { arcing = true; try { softHit(A.n, FEAT.arcHit, FEAT.arcFloor); } finally { arcing = false; } } } }
  }

  /* ----- star twin (starmetal pick): a starlight copy of the pick finishes the rock he walks away from ----- */
  const twin = { g: new T.Group(), arm: new T.Group(), m: null, tier: -1, n: null, t: 0, life: 0, k: 0, last: null };
  twin.g.add(twin.arm); twin.g.visible = false; scene.add(twin.g);
  /* STAR (HELD.starpick, shapes in picks.js): how the starmetal pick and its twin LOOK. When the twin hits, how hard, for how long and on what is all below, unchanged. */
  const STAR = typeof PICKS !== 'undefined' && PICKS ? (() => {
    const N = 80, m = new T.InstancedMesh(PICKS.chip, new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, fog: false }), N), P = Array.from({ length: N }, () => ({ t: 9, life: 1, p: V3(), v: V3(), s: 0, g: 0, a: 0, w: 0, wait: 0, home: null, hv: V3() })), Z = V3(0, 0, 1), spin = new T.Quaternion(), tip = V3(), was = V3(), at = V3(), R = V3(), Up = V3(), v1 = V3(), notes = []; let next = 0, live = 0, tipOn = false;
    m.frustumCulled = false; m.userData.keep = 1; m.instanceMatrix.setUsage(T.DynamicDrawUsage); dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < N; i++) { m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, COL.white); } m.visible = false; scene.add(m);
    const fig = new T.Mesh(PICKS.figure, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, fog: false })); fig.renderOrder = 3; fig.castShadow = false; fig.userData.keep = 1; twin.arm.add(fig);
    const add = (p, v, life, s, g = 0, col = COL.white) => { const a = P[next]; a.p.copy(p); a.v.copy(v); a.t = 0; a.life = life; a.s = s; a.g = g; a.a = Math.random() * 1.6; a.w = (Math.random() - .5) * 7; a.wait = 0; a.home = null; m.setColorAt(next, col); m.instanceColor.needsUpdate = true; next = (next + 1) % N; return a; };
    /* where his own pick is right now: in his hand, or hanging at his hip */
    const ownPick = (out, y, z) => { const k = hero.mine > .05 ? hero.pickLevels[8] : hero.packPicks[8]; return out.set(0, y, z).applyMatrix4(k.matrixWorld); };
    /* chips thrown off the rock by a blow */
    const chips = (n, k, up) => { for (let i = 0; i < k; i++) { q.set(n.x + (Math.random() - .5) * n.r * .8, n.y + .85 * n.size, n.z + (Math.random() - .5) * n.r * .8); v1.set((Math.random() - .5) * 5, up * (.7 + Math.random() * .6), (Math.random() - .5) * 5); add(q, v1, .5 + Math.random() * .3, .09 + Math.random() * .07, 12, i % 3 ? COL.star : COL.white); } };
    /* the rock is through: its chips jump into the shape of a star, hang there for a breath, then remember to fall */
    const burst = n => { R.setFromMatrixColumn(camera.matrixWorld, 0); Up.setFromMatrixColumn(camera.matrixWorld, 1); const k = 24, S0 = .62 + .22 * n.size; at.set(n.x, n.y + 1.1 * n.size + 1, n.z); /* four long points, four short hollows, and two chips on every edge between them */
      for (let i = 0; i < k; i++) { const c4 = i % 6 === 0 ? 0 : i % 6 === 3 ? 2 : 1, i3 = i % 3 / 3, i0 = Math.floor(i / 3), pt = j => [Math.sin(j * .7854) * (j % 2 ? .34 : 1), Math.cos(j * .7854) * (j % 2 ? .34 : 1)], p0 = pt(i0), p1 = pt(i0 + 1), px = lerp(p0[0], p1[0], i3), py = lerp(p0[1], p1[1], i3), a = add(q.set(n.x, n.y + .6 * n.size, n.z), v1.set(0, 0, 0), 1.15 + (i * 7 % k) * .02, c4 === 0 ? .2 : .1, 13, c4 === 2 ? COL.star : COL.white); a.home = (a.hm ||= V3()).copy(at).addScaledVector(R, px * S0).addScaledVector(Up, py * S0); a.from = (a.fr ||= V3()).copy(a.p); a.w = 0; a.a = 0; a.drop = .5 + (i * 5 % k) * .016; }
      notes.push([.05, 1.5], [.13, 1.9], [.21, 2.5]); };
    /* the twin's way to the rock and back */
    const V = { on: 0, k: 0, p: V3(), from: V3(), yaw: 0, sw: -.4, fromYaw: 0, mode: '', t: 0 };
    const go = mode => { V.mode = mode; V.t = 0; V.from.copy(V.p); V.fromYaw = V.yaw; };
    function figureStep(dt, ok) { const n = twin.n; if (ok && n !== V.n) { if (V.mode === '' ) { ownPick(V.p, 0, .3); V.yaw = hero.yaw; V.k = .25; } V.n = n; { const cy = Math.atan2(camera.position.x - n.x, camera.position.z - n.z), l = cy + 1.25, r = cy - 1.25; const hy = Math.atan2(hero.pos.x - n.x, hero.pos.z - n.z); V.side = Math.cos(l - hy) < Math.cos(r - hy) ? l : r; } /* it stands where he sees it from the side (end on it would be a thin line), and across the rock from him so it never covers him */ go('out'); } else if (!ok && (V.mode === 'out' || V.mode === 'work')) { V.n = null; go('home'); }
      if (!V.mode) { twin.g.visible = false; return; } V.t += dt; const G = 1.15; let sw = V.sw;
      if (V.mode !== 'home') { const ph = (twin.t / FEAT.twinEvery) % 1, up = smooth(0, .46, ph) * (1 - smooth(.58, .69, ph)), dn = smooth(.58, .69, ph) * (1 - smooth(.76, 1, ph)), jolt = ph > .69 && ph < .84 ? Math.sin((ph - .69) / .15 * 9.4) * .07 * (1 - (ph - .69) / .15) : 0; sw = -.25 - 1.15 * up + .62 * dn - jolt;
        const back = .35 * up - .1 * dn; at.set(n.x + Math.sin(V.side) * (n.r * .55 + .64 + back), n.y + .72 * n.size + .84 + .16 * up + Math.sin(state.t * 2.3) * .025, n.z + Math.cos(V.side) * (n.r * .55 + .64 + back)); }
      if (V.mode === 'work') { V.p.copy(at); V.yaw = V.side + Math.PI; V.k = 1; }
      else { const D = V.mode === 'out' ? .34 : .42, e = clamp(V.t / D), s = V.mode === 'out' ? 1 - Math.pow(1 - e, 3) : e * e * (1.6 * e - .6 < 0 ? e : 1) , far = V.from.distanceTo(V.mode === 'out' ? at : ownPick(at, 0, .4)); V.p.lerpVectors(V.from, at, s); V.p.y += Math.sin(Math.PI * s) * Math.min(1.5, .35 + far * .12); const ty = V.mode === 'out' ? V.side + Math.PI : hero.yaw; V.yaw = V.fromYaw + Math.atan2(Math.sin(ty - V.fromYaw), Math.cos(ty - V.fromYaw)) * s; V.k = V.mode === 'out' ? lerp(.25, 1, s) : lerp(1, .42, s); sw = V.mode === 'out' ? lerp(-6.5, sw, s) : V.sw - dt * 15; /* it goes out and comes home end over end, like a thrown pick */
        if (Math.random() < dt * 40) add(q.copy(V.p).add(rv(.5)), v1.set(0, -.4, 0), .33, .06, 0, COL.star);
        if (e >= 1) { if (V.mode === 'out') V.mode = 'work'; else { V.mode = ''; PICKS.stars.flare = 1; sfx('ding', 2.5, .22); for (let i = 0; i < 5; i++) add(at, rv(2.4, 1), .4, .07, 0, COL.white); } } }
      V.sw = sw; twin.g.visible = !!V.mode; twin.g.position.copy(V.p); twin.g.rotation.y = V.yaw; twin.arm.rotation.x = sw; twin.g.scale.setScalar(G * V.k); }
    function step(dt) { for (let i = notes.length - 1; i >= 0; i--) if ((notes[i][0] -= dt) <= 0) { sfx('ding', notes[i][1], .2); notes.splice(i, 1); }
      /* the tail: small sharp stars left behind by the working point while it comes down */
      const sw = hero.swing, own8 = S && ST.pickTier === 8 && hero.mine > .5 && sw > .42 && sw < .74; if (own8) { ownPick(tip, -.44, .72); if (tipOn) { const d = tip.distanceTo(was), k = Math.min(4, Math.floor(d / .13)); for (let i = 0; i < k; i++) add(q.lerpVectors(was, tip, (i + .5) / k), v1.set(0, -.25, 0), .3, .07 + .06 * Math.random(), 0, i % 2 ? COL.star : COL.white); } was.copy(tip); } tipOn = own8; { const lit = lerp(1.5, .85, U.uNight.value); m.material.color.setScalar(lit); fig.material.color.setScalar(lit); } /* white as white by day, soft by night */
      let any = 0; for (let i = 0; i < N; i++) { const a = P[i]; if (a.t >= a.life) { if (a.up) { a.up = 0; dummy.scale.setScalar(0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); any = 1; } continue; } any = 1; a.up = 1; a.t += dt; let s = a.s;
        if (a.home) { const e = clamp(a.t / .2), b = 1 + 2.2 * Math.pow(e - 1, 3) + 1.2 * Math.pow(e - 1, 2); if (a.t < a.drop) { a.p.lerpVectors(a.from, a.home, b); s *= Math.min(1, e * 1.4) * (1 + .18 * Math.sin((a.t - .2) * 16) * (a.t > .2 ? 1 : 0)); } else { if (!a.fell) { a.fell = 1; a.v.set((Math.random() - .5) * 1.4, .9, (Math.random() - .5) * 1.4); a.w = (Math.random() - .5) * 9; } a.v.y -= a.g * dt; a.p.addScaledVector(a.v, dt); s *= clamp((a.life - a.t) / .3); } } else { a.fell = 0; a.v.y -= a.g * dt; a.p.addScaledVector(a.v, dt); const k = 1 - a.t / a.life; s *= Math.min(1, k * 1.8); }
        a.a += a.w * dt; dummy.position.copy(a.p); dummy.quaternion.copy(camera.quaternion).multiply(spin.setFromAxisAngle(Z, a.a)); dummy.scale.setScalar(a.t >= a.life ? 0 : s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }
      dummy.quaternion.identity(); m.visible = !!any || live > 0; if (any) m.instanceMatrix.needsUpdate = true; live = any; }
    return { figureStep, step, chips, burst, V, m, fig, P };
  })() : null;
  function twinStep(dt) {
    const n = twin.n, ok = n && n.alive && canBreak(n) && twin.life > 0 && packRoom() > 0 && !state.falling && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) < 45 && twin.last !== n;
    twin.k = lerp(twin.k, ok ? 1 : 0, 1 - Math.exp(-(ok ? 8 : 12) * dt)); if (!ok) twin.n = null; if (STAR) STAR.figureStep(dt, !!ok); else if (twin.k < .02) { twin.g.visible = false; return; }
    if (!STAR) { twin.g.visible = true; twin.g.scale.setScalar(1.5 * twin.k); } if (!ok) return; twin.life -= dt;
    const ph = (twin.t += dt / FEAT.twinEvery) % 1, sw = ph < .55 ? -1.1 * smooth(0, .55, ph) : -1.1 + 2.1 * smooth(.55, .7, ph) - 1 * smooth(.7, 1, ph);
    if (!STAR) { twin.g.position.set(n.x + Math.sin(twin.yaw) * (n.r + .75), n.y + 1.25 * n.size + .35 + Math.sin(state.t * 3) * .05, n.z + Math.cos(twin.yaw) * (n.r + .75)); twin.g.rotation.y = twin.yaw + Math.PI; twin.arm.rotation.x = sw;
    if (Math.random() < .5) sparks.add(q.copy(twin.g.position).add(rv(.5)), rv(.5, .6), .45, .8, COL.star); }
    if (ph > .68 && !twin.hit) { twin.hit = true; if (STAR) STAR.chips(n, 7, 5); else for (let i = 0; i < 8; i++) sparks.add(q.set(n.x, n.y + .9 * n.size, n.z), rv(4, 3), .4, 1.1, COL.star, 10); const c0 = chunks.length; arcing = true; try { if (twin.soft) softHit(n, FEAT.twinHit, FEAT.twinFloor); else hitNode(n, FEAT.twinHit); } finally { arcing = false; } for (let i = c0; i < chunks.length; i++) if (!chunks[i].debris && !chunks[i].fly) { chunks[i].fly = 1; chunks[i].v.set(0, 7, 0); } } if (ph < .2) twin.hit = false;
  }
  function twinLeave(n) { // he has just stopped working on n
    if (ST.pickTier !== FEAT.twinTier || !n || !n.alive || n.hp >= n.d.hp || !canBreak(n) || twin.n === n) return;
    if (!STAR && twin.tier !== ST.pickTier) { if (twin.m) twin.arm.remove(twin.m); twin.m = hero.pickLevels[ST.pickTier].clone(); twin.m.visible = true; twin.m.position.set(0, 0, 0); twin.m.rotation.set(0, 0, 0); twin.arm.add(twin.m); twin.tier = ST.pickTier; }
    twin.soft = false; twin.n = n; twin.life = FEAT.twinTime; twin.t = .2; twin.hit = false; twin.yaw = Math.atan2(hero.pos.x - n.x, hero.pos.z - n.z) + .9; sfx('ding', 1.9, .5);
    if (!seen('featTwin')) toast('Star twin. Walk on: a starlight twin of your pick stays to finish that rock, and the pieces follow you.', 7000);
  }
  function twinHop(n) { // he has just broken n with the pick itself: the twin goes on ahead to the nearest rock for a few blows
    if (twin.n) return; const m = nodes.filter(x => x !== n && canBreak(x) && Math.abs(x.y - n.y) < 6 && Math.hypot(x.x - n.x, x.z - n.z) - x.r < FEAT.twinHop).sort((p, r) => Math.hypot(p.x - n.x, p.z - n.z) - Math.hypot(r.x - n.x, r.z - n.z))[0]; if (!m) return;
    const h = m.hp; m.hp = Math.min(m.hp, m.d.hp - .01); twinLeave(m); if (twin.n === m) { twin.soft = true; twin.life = FEAT.twinHopTime; if (twin.last === m) twin.last = null; } else m.hp = h;
  }
  /* ----- bell note (sunbrass pick): every fourth blow rings, and rocks of the same kind answer ----- */
  const bell = { blows: 0, q: [], rings: [0, 1, 2, 3, 4, 5].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .01, 5, 56).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: C('#ffe9b0').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return { m, t: 9, R: 1, d: .7 }; }) };
  const bellRing = (x, y, z, R, d, delay = 0) => { const r = bell.rings.find(r => r.t > r.d) || bell.rings[0]; r.t = -delay; r.R = R; r.d = d; r.m.position.set(x, y, z); };
  function ringBell(n) {
    for (let i = 0; i < 3; i++) bellRing(n.x, n.y + .9 * n.size, n.z, FEAT.bellRange * (.5 + .25 * i), .9, i * .12); sfx('ding', .75, 1); sfx('ding', 1.12, .6);
    const ans = nodes.filter(m => m !== n && m.d === n.d && canBreak(m) && !m.rung && Math.abs(m.y - n.y) < 6 && Math.hypot(m.x - n.x, m.z - n.z) < FEAT.bellRange).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, FEAT.bellMax);
    for (const m of ans) { m.rung = true; bell.q.push({ m, t: .25 + Math.hypot(m.x - n.x, m.z - n.z) / 22 }); }
    if (!seen('featBell')) toast(ans.length ? 'Bell note. Every fourth blow rings, and rock of the same kind nearby shakes a piece loose.' : 'Bell note. Every fourth blow rings. Rock of the same kind nearby would answer it.', 7000);
  }
  function bellStep(dt) {
    for (let i = bell.q.length - 1; i >= 0; i--) { const a = bell.q[i]; if ((a.t -= dt) > 0) continue; bell.q.splice(i, 1); const m = a.m; if (!m.alive) continue; m.shake = 1; bellRing(m.x, m.y + 1.3 * m.size, m.z, 1.6, .5); sfx('ding', 1.5, .35);
      if (packRoom() > 0) { const c0 = chunks.length; spawnChunk(lootOf(m), m.x, m.y + .9 * m.size, m.z, hero.pos); { const c = chunks[c0]; c.fly = 1; c.v.set(0, 8, 0); } for (let k = 0; k < 6; k++) sparks.add(q.set(m.x, m.y + .9 * m.size, m.z), rv(2.5, 4), .5, 1.2, COL.brass, 10); } }
    for (const r of bell.rings) { if (r.t > r.d) { r.m.visible = false; continue; } r.t += dt; if (r.t < 0) { r.m.visible = false; continue; } const k = r.t / r.d, sc = .3 + r.R * (1 - Math.pow(1 - k, 2)); r.m.visible = true; r.m.scale.set(sc, sc * 2, sc); r.m.material.opacity = .85 * (1 - k * k); }
  }
  /* ----- the lance: the trigger with nothing in reach cuts at range ----- */
  const beam = ribbon(2, '#f6c8e6', .85), core = ribbon(2, '#fff0fa', .95, 2.4), lance = { n: null, t: 0, on: 0 };
  const mine0 = updateMining;
  updateMining = function (dt, wantMine) {
    const hd0 = mining.hitDone; own = true; let act; try { act = mine0(dt, wantMine); } finally { own = false; } let n = null; const tg = act ? mining.target : null;
    if (act && mining.hitDone && !hd0 && tg && ST.pickTier === FEAT.bellTier && ++bell.blows >= FEAT.bellBlows) { bell.blows = 0; if (tg.alive) ringBell(tg); else bell.blows = FEAT.bellBlows - 1; }
    if (twin.last && twin.last !== tg) twinLeave(twin.last); twin.last = tg;
    if (!act && wantMine && !mining.target && hero.grounded && ST.pickTier === FEAT.lanceTier && !busy()) {
      const cx = -Math.sin(state.camYaw), cz = -Math.cos(state.camYaw); let bs = 1e9;
      for (const m of nodes) { if (!canBreak(m) || Math.abs(m.y - hero.pos.y) > 6) continue; const dx = m.x - hero.pos.x, dz = m.z - hero.pos.z, d = Math.hypot(dx, dz); if (d - m.r > FEAT.lanceRange || d < .5) continue; const f = (dx * cx + dz * cz) / d; if (f < .82 && m !== lance.n) continue; if (m === lance.n) { n = m; break; } /* once it has bitten, the beam stays on that rock while the trigger is held */ const sc = d * (1.6 - f) + (m === lance.n ? -3 : 0); if (sc < bs) { bs = sc; n = m; } }
    }
    if (n && packRoom() <= 0) { if (state.t - (lance.told || -9) > 6) { lance.told = state.t; toast('Pack is full. Unload at the stockpile.'); } n = null; }
    if (n) { act = true; if (n !== lance.n) lance.t = .12; lance.n = n;
      let d = Math.atan2(n.x - hero.pos.x, n.z - hero.pos.z) - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); hero.yaw += d * (1 - Math.exp(-12 * dt));
      hero.swing = .5; mining.hitDone = true; hero.mine = lerp(hero.mine, 1, 1 - Math.exp(-14 * dt));
      if ((lance.t -= dt) <= 0) { lance.t = FEAT.lanceEvery; hitNode(n, FEAT.lanceHit); }
      if (!seen('featLance')) toast('The lance. With no rock in reach, the trigger cuts the one you are looking at, from fourteen paces.', 7000);
    } else if (lance.n) { lance.n = null; if (hero.swing === .5) { hero.swing = 0; mining.hitDone = false; } }
    lance.on = lerp(lance.on, n ? 1 : 0, 1 - Math.exp(-18 * dt));
    if (n && lance.on > .05) { hand(beam.pts[0]); beam.pts[1].set(n.x, n.y + .75 * n.size, n.z); core.pts[0].copy(beam.pts[0]); core.pts[1].copy(beam.pts[1]); const w = lance.on * (1 + .25 * Math.sin(state.t * 46)); beam.draw(.11 * w); core.draw(.04 * w);
      sparks.add(beam.pts[1], rv(5, 2.5), .35, .9, COL.prism, 9); if (Math.random() < .5) sparks.add(q.lerpVectors(beam.pts[0], beam.pts[1], Math.random()), rv(.6), .3, .6, COL.prism); }
    else { beam.m.visible = false; core.m.visible = false; }
    return act;
  };

  /* ----- meteor landing ----- */
  const rings = [0, 1].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .012, 5, 64).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: C('#fff0d8').multiplyScalar(1.5), transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return { m, t: 9, R: 5 }; });
  const met = { mem: 0, sp: 0 };
  function impact(speed) {
    const p = hero.pos, R = clamp(FEAT.meteorMin + (speed - 14) * .2, FEAT.meteorMin, FEAT.meteorMax); let n = 0;
    for (const m of nodes) { if (!canBreak(m) || Math.abs(m.y - p.y) > 4) continue; const d = Math.hypot(m.x - p.x, m.z - p.z) - m.r; if (d > R || packRoom() <= 0) continue; arcing = true; try { hitNode(m, lerp(FEAT.meteorHit, FEAT.meteorRim, clamp(Math.max(0, d) / R))); } finally { arcing = false; } n++; } // rocks the ring breaks do not arc on: one landing, one ring
    rings.forEach((r, i) => { r.t = -i * .09; r.R = R; r.m.position.set(p.x, p.y + .25, p.z); });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.random() * .2, s = R * (1.1 + Math.random() * .7); puffs.add(q.set(p.x + Math.sin(a) * .8, p.y + .15, p.z + Math.cos(a) * .8), q2.set(Math.sin(a) * s, .5 + Math.random() * 1.2, Math.cos(a) * s), .55 + Math.random() * .35, .7 + Math.random() * .7, COL.dust, 0, .6); }
    for (let i = 0; i < 30; i++) { const a = Math.random() * 6.283, s = R * (.8 + Math.random() * 1.4); sparks.add(q.set(p.x + Math.sin(a), p.y + .2, p.z + Math.cos(a)), q2.set(Math.sin(a) * s, 4 + Math.random() * 6, Math.cos(a) * s), .6 + Math.random() * .3, 1.8, COL.rock, 20); }
    for (let i = 0; i < 26; i++) sparks.add(q.set(p.x, p.y + .3, p.z), rv(R * 2.2, 5), .55, 1.2, COL.sun, 14);
    sfx('blast', .8, .9); hero.squashV = -7; S.stats.meteors = (S.stats.meteors || 0) + 1;
    if (!seen('featMeteor')) toast(n ? 'Meteor landing. The faster the dive, the wider the ring.' : 'Meteor landing. Come down among rocks and the ring cracks them all.', 6500);
  }

  /* ----- gale step ----- */
  const dash = { t: 0, cd: 0, dx: 0, dz: 1, air: false, prev: false, shown: null, el: null };
  const streaks = [[-.32, 1.5], [.32, 1.5], [-.38, .9], [.38, .9], [0, .35]].map(o => ({ o, r: ribbon(12, '#eef4ff', .8, 1.25), live: 0 }));
  function streakStep(dt) { const on = dash.t > 0, sx = dash.dz, sz = -dash.dx;
    for (const k of streaks) { const P = k.r.pts; if (on) { q.set(hero.pos.x + sx * k.o[0], hero.pos.y + k.o[1], hero.pos.z + sz * k.o[0]); if (k.live <= 0) P.forEach(p => p.copy(q)); else { const last = P.pop(); P.unshift(last); } P[0].copy(q); k.live = .3; } else k.live -= dt;
      if (k.live <= 0) { k.r.m.visible = false; continue; } if (!on) for (let i = P.length - 1; i > 0; i--) P[i].lerp(P[i - 1], 1 - Math.exp(-14 * dt)); k.r.m.material.opacity = .8 * Math.min(1, k.live / .3); k.r.draw(.035); } }
  function tryDash() {
    if (!ST.dash || busy() || blocked() || dash.cd > 0 || dash.t > 0 || (typeof launchers !== 'undefined' && launchers.aim) || nearestStation()?.id === 'bench') return false;
    if (!hero.grounded && dash.air) return false;
    const v = hero.vel, h = Math.hypot(v.x, v.z); if (h > 1.5) { dash.dx = v.x / h; dash.dz = v.z / h; } else { dash.dx = Math.sin(hero.yaw); dash.dz = Math.cos(hero.yaw); }
    dash.t = FEAT.dashTime; dash.cd = FEAT.dashCool; if (!hero.grounded) dash.air = true; hero.squashV = 3; sfx('zip', 2.6, .9); sfx('step', 1, 1);
    for (let i = 0; i < 5; i++) puffs.add(q.set(hero.pos.x, hero.pos.y + .5 + Math.random() * .8, hero.pos.z), q2.set(-dash.dx * 3 + (Math.random() - .5) * 2, .6, -dash.dz * 3 + (Math.random() - .5) * 2), .5, .7, COL.cloud, 0, 1);
    S.stats.dashes = (S.stats.dashes || 0) + 1; seen('featDash'); return true;
  }
  function dashHud() {
    if (!dash.el) { const h = document.getElementById('hud'); if (!h) return; dash.el = document.createElement('div'); dash.el.id = 'gale'; dash.el.style.cssText = 'font-size:.85em;display:flex;align-items:center;gap:.4em'; dash.el.hidden = true; h.appendChild(dash.el); }
    const txt = !ST.dash || !state.play ? '' : dash.cd > 0 ? `Gale step ${Math.ceil(dash.cd)}` : 'Gale step ready';
    if (txt !== dash.shown) { dash.shown = txt; dash.el.hidden = !txt; dash.el.style.display = txt ? 'flex' : 'none'; dash.el.style.opacity = dash.cd > 0 ? .75 : 1; dash.el.innerHTML = txt ? `<b style="border:1px solid currentColor;border-radius:.35em;padding:0 .35em;font-size:.85em">${state.pad ? 'B' : 'C'}</b> ${txt}` : ''; }
  }

  /* ----- cloud treads ----- */
  const cloud = { t: 0, y: 0, used: false, stepN: 0 };

  /* ----- the movement wrap: main.js loads after this file, so step is wrapped on the first frame ----- */
  let wrapped = false;
  function wrap() {
    wrapped = true; const step0 = step;
    step = function (dt, pad, mine) {
      const v = hero.vel, p = hero.pos, wasG = hero.grounded, vy0 = v.y, onCloud = cloud.t > 0;
      if (hero.dive > .5 && !wasG) { met.mem = .3; met.sp = Math.max(Math.abs(vy0), Math.hypot(v.x, v.z)); } else met.mem -= dt;
      if (dash.t > 0 && !busy()) { v.x = dash.dx * FEAT.dashSpeed; v.z = dash.dz * FEAT.dashSpeed; if (!wasG && v.y < 0) v.y = 0; }
      if (onCloud) hero.grounded = true;
      step0(dt, pad, mine);
      if (busy()) { dash.t = 0; cloud.t = 0; return; }
      if (dash.t > 0) { dash.t -= dt; if (!hero.grounded && v.y < 0) v.y = 0; if (dash.t <= 0) { const k = 9 * Math.max(1, ST.speed) / FEAT.dashSpeed; v.x *= k; v.z *= k; }
        for (let i = 0; i < 3; i++) sparks.add(q.set(p.x + (Math.random() - .5) * .7, p.y + .3 + Math.random() * 1.5, p.z + (Math.random() - .5) * .7), q2.set(-dash.dx * 7, 0, -dash.dz * 7), .28, .9, COL.white); }
      if (hero.grounded && !onCloud) { dash.air = false; cloud.used = false; }
      // meteor landing: he was in the air in a dive and has just touched down
      if (ST.meteor && !wasG && hero.grounded && met.mem > 0 && vy0 < -FEAT.meteorVy) { met.mem = 0; impact(met.sp); }
      if (ST.jumpMul > 1 && !wasG && hero.grounded && met.mem <= 0 && vy0 < -FEAT.stompVy) { let k = 0; // pearl cleats: a hard landing knocks loose pieces up and into the pack
        if (packRoom() > 0) for (const c of chunks) { if (c.debris || c.fly || c.out || c.age < .3) continue; const cp = c.m.position; if (Math.abs(cp.y - p.y) < 3 && Math.hypot(cp.x - p.x, cp.z - p.z) < FEAT.stompRange) { c.fly = 1; c.rest = false; c.v.set(0, 6, 0); k++; } }
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; puffs.add(q.set(p.x + Math.sin(a) * .5, p.y + .15, p.z + Math.cos(a) * .5), q2.set(Math.sin(a) * 3.2, .8, Math.cos(a) * 3.2), .6, .8, COL.white); sparks.add(q.set(p.x + Math.sin(a) * FEAT.stompRange * .5, p.y + .1, p.z + Math.cos(a) * FEAT.stompRange * .5), q2.set(0, 2.5, 0), .4, .8, COL.star, 6); }
        if (k) { sfx('ding', 2.2, .3); if (!seen('featStomp')) toast('Stud stomp. Land hard in the pearl cleats and loose pieces nearby jump into your pack.', 6000); } }
      // cloud treads
      const hs = Math.hypot(v.x, v.z);
      if (onCloud) {
        if (v.y > 2) { cloud.t = 0; hero.grounded = false; }                         // he jumped off the cloud
        else { cloud.t -= dt; const g = groundAt(p.x, p.z, cloud.y + .5);
          if (g > cloud.y - .4) { cloud.t = 0; hero.grounded = false; p.y = Math.max(p.y, cloud.y); }        // real ground again: let the normal landing take over
          else if (cloud.t <= 0 || hs < 4.5 || blocked()) { cloud.t = 0; hero.grounded = false; p.y = cloud.y; v.y = 0; }
          else { p.y = cloud.y; v.y = 0; hero.grounded = true; const sN = Math.floor(hero.phase / Math.PI); if (sN !== cloud.stepN) { cloud.stepN = sN; puffs.add(q.set(p.x, p.y - .05, p.z), q2.set(-v.x * .08, .25, -v.z * .08), .9, .85, COL.cloud, 0, 1.5); sfx('step', 1.6, .5); } } }
      } else if (ST.cloudRun && !blocked() && wasG && !hero.grounded && !cloud.used && v.y <= 0 && v.y > -2.5 && hs > 6.4 * ST.speed && groundAt(p.x, p.z, p.y + .6) < p.y - 2.5) {
        cloud.t = ST.cloudRun; cloud.y = p.y - v.y * dt; cloud.used = true; p.y = cloud.y; v.y = 0; hero.grounded = true; S.stats.cloudRuns = (S.stats.cloudRuns || 0) + 1;
        if (!seen('featCloud')) toast('Cloud treads. Keep running: the air holds you for a moment. Jump before it lets go.', 6500);
      }
    };
    // the save must never record a spot in mid-air, and mining needs real ground
    const game0 = updateGame; updateGame = function (dt, w) { if (cloud.t > 0) { hero.grounded = false; const r = game0(dt, w); hero.grounded = true; return r; } return game0(dt, w); };
  }

  /* ----- float line: balloons that carry the overflow ----- */
  const FL = (() => {
    const geo = merge([paint(move(ICO(.3, 2), 0, .62, 0, 0, 0, 0, 1, 1.18, 1), p => C(Math.abs(Math.atan2(p.z, p.x) * 3 / Math.PI % 1) < .5 ? '#f2dcbc' : '#e9a23b')), paint(move(CYL(.07, .04, .1, 8), 0, .25, 0), C('#8d583f')),
      paint(move(ICO(.17, 1), 0, -.12, 0, 0, 0, 0, 1, .85, 1), C('#6d5a50')), paint(move(TOR(.15, .018, 6, 14), 0, -.03, 0, Math.PI / 2), C('#e0b04e')), paint(move(CYL(.008, .008, .3, 4), .09, .12, 0, 0, 0, -.3), C('#5c3a34')), paint(move(CYL(.008, .008, .3, 4), -.09, .12, 0, 0, 0, .3), C('#5c3a34'))]);
    const m = new T.InstancedMesh(geo, MAT.prop, FEAT.floatMax); m.frustumCulled = false; m.count = 0; m.castShadow = true; scene.add(m);
    const line = ribbon(FEAT.floatMax * 3 + 1, '#5c3a34', .9), trail = [], at = Array.from({ length: FEAT.floatMax }, () => V3()); let n = 0;
    const along = (d, out) => { let acc = 0; for (let i = 0; i < trail.length - 1; i++) { const L = trail[i].distanceTo(trail[i + 1]); if (acc + L >= d) return out.lerpVectors(trail[i], trail[i + 1], (d - acc) / L); acc += L; } return out.copy(trail[trail.length - 1] || hero.pos); };
    return { geo, get n() { return n; }, step(t, dt) {
      const over = S && state.play && ST.floatLine ? packCount() - (ST.packCap - ST.floatLine) : 0, want = clamp(Math.ceil(over / FEAT.floatPer), 0, FEAT.floatMax);
      if (!trail.length || trail[0].distanceTo(hero.pos) > .45) { trail.unshift(hero.pos.clone()); if (trail.length > 60) trail.pop(); if (trail[0].distanceTo(trail[1] || trail[0]) > 30) trail.length = 1; }
      if (want > n) { for (let i = n; i < want; i++) at[i].copy(hero.pos).setY(hero.pos.y + 1.2); if (!seen('featFloat')) toast('Your pack is full, so the float line takes over: the next pieces ride behind you.', 6000); }
      n = want; m.count = n; if (!n) { line.m.visible = false; return; }
      const P = line.pts; P[0].set(hero.pos.x - Math.sin(hero.yaw) * .3, hero.pos.y + 1.35, hero.pos.z - Math.cos(hero.yaw) * .3); let li = 1;
      for (let i = 0; i < FEAT.floatMax; i++) { const prev = i ? at[i - 1] : P[0];
        if (i < n) { along(1.5 + i * 1.25, q); q.y += 2.5 + i * .16 + Math.sin(t * 1.7 + i * 1.3) * .14; q.x += Math.sin(t * 1.1 + i * 2.1) * .12; at[i].lerp(q, 1 - Math.exp(-(5 - i * .4) * dt)); if (at[i].distanceTo(q) > 25) at[i].copy(q);
          dummy.position.copy(at[i]); dummy.scale.setScalar(1.35); dummy.rotation.set(Math.sin(t * 1.3 + i) * .08, t * .3 + i, Math.cos(t * 1.1 + i) * .08); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }
        const b = i < n ? q.copy(at[i]).setY(at[i].y - .3) : P[li - 1]; for (let k = 1; k <= 3; k++) { const u = k / 3; if (i < n) { P[li].lerpVectors(i ? q2.copy(prev).setY(prev.y - .3) : prev, b, u); P[li].y -= Math.sin(u * Math.PI) * .22; } else P[li].copy(P[li - 1]); li++; } }
      dummy.rotation.set(0, 0, 0); m.instanceMatrix.needsUpdate = true; line.draw(.02);
    } };
  })();
  const stats0 = computeStats; computeStats = function () { stats0(); ST.packCap += ST.floatLine; };

  /* ----- per-frame ----- */
  /* ----- wings and packs with a job of their own (one ability per set, like the picks) ----- */
  const gear = (() => {
    const g = { pulled: 0, charged: 0, glideT: 0, dist: 0, count: 0, prev: null, last: V3(), flapT: 0, el: null, shown: null, pack: 0, sweeps: 0, burned: 0 };
    const packTier = () => { let k = 0; for (let i = 10; i > 0; i--) if (S.up['p_pack' + i]) { k = i; break; } return k; };
    const atPack = o => o.set(hero.pos.x - Math.sin(hero.yaw) * .35, hero.pos.y + 1.15, hero.pos.z - Math.cos(hero.yaw) * .35);
    const natural = () => Object.keys(S.pack).filter(k => S.pack[k] > 0 && ITEMS[k] && ITEMS[k].natural);
    const richest = () => natural().sort((a, b) => ITEMS[b].price - ITEMS[a].price)[0];
    g.boom = n => { for (let i = 0; i < 34; i++) sparks.add(q.set(n.x, n.y + .8 * n.size, n.z), rv(6, 6), .4 + Math.random() * .4, 1.5, i % 3 ? COL.ember : COL.sun, 12);
      const R = FEAT.chargeRing; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; sparks.add(q.set(n.x + Math.sin(a) * .6, n.y + .3, n.z + Math.cos(a) * .6), q2.set(Math.sin(a) * R * 2.2, 2.5 + (i % 2) * 2, Math.cos(a) * R * 2.2), .5, 1.5, i % 2 ? COL.ember : COL.sun, 9); }
      rings[1].t = 0; rings[1].R = R; rings[1].m.position.set(n.x, n.y + .25, n.z); sfx('blast', 1.4, .6); S.stats.firefalls = (S.stats.firefalls || 0) + 1;
      g.ring = { n, t: .12 }; };
    g.has = name => !!(S.plumes && S.plumes[name]) || (name === 'ember' && ST.emberWings > 0);
    g.fire = () => g.has('ember') && (S.plume || 'ember') === 'ember';
    g.aurora = () => g.has('aurora') && S.plume === 'aurora';
    g.owned = () => ['ember', 'aurora', 'dawn', 'glacier'].filter(g.has); g.wear = name => { if (!g.has(name) || S.plume === name) return false; S.plume = name; g.worn = null; g.charged = 0; Save.tick(true); return true; }; // ST.emberWings comes from frost.js (the Ember cradle at the end of the frost crown)
    g.earn = name => { S.plumes = S.plumes || {}; if (S.plumes[name]) return false; S.plumes[name] = 1; S.plume = name; Save.tick('big'); g.worn = null; return true; };
    g.broke = n => { // builders' frame: the last standing rock of its kind on this island pays twice
      if (g.pack !== FEAT.sweepPack || !own || n.d.dig) return; let all = 0, up = 0; for (const m of nodes) if (m.isle === n.isle && m.type === n.type && nodeOpen(m)) { all++; if (m.alive) up++; }
      if (all < FEAT.sweepMin || up > 0 || scarce(n)) return; const drops = n.d.drops + (n.d.crystal ? ST.crystalDrop : ST.extraDrop), c0 = chunks.length;
      for (let i = 0; i < drops; i++) spawnChunk(lootOf(n), n.x, n.y + .7 * n.size, n.z, hero.pos); for (let i = c0; i < chunks.length; i++) { chunks[i].fly = 1; chunks[i].v.set((Math.random() - .5) * 5, 10 + Math.random() * 4, (Math.random() - .5) * 5); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sparks.add(q.set(n.x, n.y + .4, n.z), q2.set(Math.sin(a) * 5, 7, Math.cos(a) * 5), .8, 1.6, COL.brass, 16); } rings[0].t = 0; rings[0].R = 4; rings[0].m.position.set(n.x, n.y + .25, n.z);
      sfx('fanfare', 1.2, .5); g.sweeps++; S.stats.sweeps = (S.stats.sweeps || 0) + 1; toast('Clean sweep. That was the last ' + n.d.name.toLowerCase() + ' rock standing here, so it pays twice.', 5000);
    };
    g.step = dt => {
      if (!S || !state.play) return; g.pack = packTier(); const hp = hero.pos;
      if (!g.reg && typeof rewards !== 'undefined' && rewards.def) { g.reg = 1; try { rewards.def('l5', { name: 'Fire wings', line: 'You will have to find out in the air what they do.', grant: () => g.earn('ember'), has: () => g.fire() }); } catch (e) {} }
      { const want = (S.plume || '') + (g.fire() ? '+fire' : ''); if (g.worn !== want) { g.worn = want; if (hero.setPlume && (S.plume || g.fire())) hero.setPlume(g.fire() ? 'fire' : S.plume); if (hero.ignite !== undefined && !g.fire() && S.plume && S.plume !== 'ember') hero.ignite = 0; } } // the looks live in hero.js; this only tells them what the save says
      // storm wings: static builds in a glide, and the next strike of the pick spends it
      if (g.ring && (g.ring.t -= dt) <= 0) { const n = g.ring.n; g.ring = null; arcing = true; try { for (const m of nodes) { if (m === n || !canBreak(m) || Math.abs(m.y - n.y) > 4) continue; const d = Math.hypot(m.x - n.x, m.z - n.z) - m.r; if (d < FEAT.chargeRing) softHit(m, FEAT.chargeRim, FEAT.chargeFloor); } } finally { arcing = false; } }
      const storm = g.fire() && ST.glide > 0, gl = storm && hero.glide > .5 && !hero.grounded && !busy();
      if (gl) { g.glideT += dt; if (g.glideT >= FEAT.chargeGlide && g.charged <= 0) { sfx('ding', 1.8, .6); if (!seen('featCharge')) toast('Banked heat. Your wings are glowing: the first pick strike after you land lets it all go.', 6500); } if (g.glideT >= FEAT.chargeGlide) g.charged = FEAT.chargeHold; }
      else { g.glideT = 0; if (g.charged > 0 && hero.grounded) g.charged -= dt; }
      if (storm && (g.charged > 0 || g.glideT > 1) && hero.wings) { const k = g.charged > 0 ? .5 : .12 * g.glideT; for (const w of hero.wings) if (w.tip && Math.random() < k) { w.tip.getWorldPosition(q); if (hero.grounded) hand(q); sparks.add(q, rv(1.6, 1.2), .3 + Math.random() * .25, g.charged > 0 ? 1.3 : .8, Math.random() < .5 ? COL.ember : COL.sun, 3); } }
      // aurora wings (earned, the quiet sky): in a glide, loose pieces within reach below lift off and stream up to the pack
      if (g.aurora() && hero.glide > .5 && !hero.grounded && !busy() && packRoom() > 0) { let k = 0;
        for (const c of chunks) { if (c.debris || c.out) continue; const p = c.m.position; if (c.fly) { if (Math.random() < .5) sparks.add(p, q2.set(Math.sin(state.t * 9 + p.y) * 1.2, .2, Math.cos(state.t * 9 + p.y) * 1.2), .5, 1.1, (k++ & 1) ? COL.aurA : COL.aurB, 0); continue; }
          if (c.age < .5 || p.y > hero.pos.y + 1) continue; if (Math.hypot(p.x - hero.pos.x, p.y - hero.pos.y, p.z - hero.pos.z) < FEAT.auroraRange) { c.fly = 1; c.rest = false; c.v.set(0, 7, 0); g.pulled++; if (!seen('featAurora')) toast('The wings are pulling at something below you.', 5000); } } }
      if (!g.el) { const h = document.getElementById('hud'); if (h) { g.el = document.createElement('div'); g.el.id = 'gearhud'; g.el.style.cssText = 'font-size:.85em;display:none;align-items:center;gap:.4em'; h.appendChild(g.el); } }
      const k4 = Math.min(4, Math.floor(g.glideT / FEAT.chargeGlide * 4)), txt = !storm ? '' : g.charged > 0 ? 'Wings \u25B2\u25B2\u25B2\u25B2 ready' : g.glideT > .5 ? 'Wings ' + '\u25B2'.repeat(k4) + '\u25B3'.repeat(4 - k4) : '';
      if (g.el && txt !== g.shown) { g.shown = txt; g.el.style.display = txt ? 'flex' : 'none'; g.el.textContent = txt; }
      // what came into the pack since the last frame (natural pieces only; the pack smelter's ingots do not count)
      let got = 0; const now = {}; for (const k in S.pack) { now[k] = S.pack[k]; if (g.prev && ITEMS[k] && ITEMS[k].natural && !state.panel) got += Math.max(0, S.pack[k] - (g.prev[k] || 0)); } g.prev = now;
      // sky sledge: the counting reel
      if (g.pack === FEAT.countPack && got) { g.count += got; while (g.count >= FEAT.countEvery) { g.count -= FEAT.countEvery; const r = richest(); if (r && packRoom() > 0) { give(S.pack, r); g.prev[r] = S.pack[r]; Save.dirty = true; UI.bump(); atPack(q); for (let i = 0; i < 14; i++) sparks.add(q, rv(2.5, 3.5), .6, 1.5, itemCol(r), 8); sfx('ding', 1.4, .6); if (!seen('featCount')) toast('Counting reel. Every twenty-fifth piece brings one more of the richest ore you carry.', 6000); } } } else if (g.pack !== FEAT.countPack) g.count = 0;
      // cloud hauler: the tumbler turns on foot only
      const moved = Math.hypot(hp.x - g.last.x, hp.z - g.last.z); g.last.copy(hp);
      if (g.pack === FEAT.tumblePack && hero.grounded && !busy() && moved < 1 && natural().length) { g.dist += moved;
        if (g.dist >= FEAT.tumbleEvery) { g.dist = 0; const ks = natural(), pool = []; for (const k of ks) for (let i = 0; i < S.pack[k]; i++) pool.push(k); const r = pool[Math.floor(Math.random() * pool.length)];
          if (r && packRoom() > 0) { give(S.pack, r); g.prev[r] = S.pack[r]; Save.dirty = true; UI.bump(); atPack(q); for (let i = 0; i < 10; i++) sparks.add(q, rv(2, 3), .5, 1.4, itemCol(r), 8); for (let i = 0; i < 3; i++) puffs.add(q, rv(1, 1), .5, .5, COL.dust, 0, .4); sfx('pick', 1.3); if (!seen('featTumble')) toast('Tumbler. Two hundred paces on foot and one piece in your pack has become two.', 6000); } } }
      // full pack: the stormrunner's flap swaps junk for better, the ember frame burns the overflow for coin
      if ((g.pack === FEAT.flapPack || (g.pack === FEAT.kilnPack && !folds.hold())) && packRoom() <= 0 && !state.falling) { g.flapT -= dt;
        for (let i = chunks.length - 1; i >= 0; i--) { const c = chunks[i]; if (c.debris || c.out || c.age < .45) continue; const p = c.m.position, dx = hp.x - p.x, dy = hp.y + .9 - p.y, dz = hp.z - p.z, d = Math.hypot(dx, dy, dz); if (d > ST.magnet) continue;
          if (g.pack === FEAT.kilnPack) { if (folds.has('sail') && typeof SCARCE !== 'undefined' && SCARCE.has(c.item)) continue; c.rest = false; const pull = 9 + c.age * 4; c.v.set(dx / d * pull, dy / d * pull + 1.5, dz / d * pull);
            if (d < .6) { const coin = Math.max(1, Math.round(sellPrice(c.item) * FEAT.kilnRate)); S.coin += coin; S.stats.earned = (S.stats.earned || 0) + coin; g.burned += coin; Save.dirty = true; UI.bump(); atPack(q); for (let k = 0; k < 9; k++) sparks.add(q, rv(1.5, 3.5), .5 + Math.random() * .3, 1.2, k % 2 ? COL.ember : COL.sun, -3); if (g.flapT <= 0) { g.flapT = .12; sfx('coin', 1.2, .5); } scene.remove(c.m); chunks.splice(i, 1); if (!seen('featKiln')) toast('Ember grate. The pack is full, so loose pieces are burned straight into coin.', 6000); } }
          else if (g.flapT <= 0) { const cheap = natural().sort((a, b) => ITEMS[a].price - ITEMS[b].price)[0]; if (!cheap || ITEMS[cheap].price >= ITEMS[c.item].price) continue; g.flapT = .2;
            if (--S.pack[cheap] <= 0) delete S.pack[cheap]; g.prev[cheap] = S.pack[cheap] || 0; const c0 = chunks.length; atPack(q); spawnChunk(cheap, q.x, q.y, q.z, null); const o = chunks[c0]; o.out = 1; o.v.set(-Math.sin(hero.yaw) * 3.5, 3.5, -Math.cos(hero.yaw) * 3.5); for (let k = 0; k < 4; k++) puffs.add(q, rv(1, 1), .4, .45, COL.dust, 0, .4); sfx('pick', .7); Save.dirty = true;
            if (!seen('featFlap')) toast('Sorting flap. The pack is full, so the cheapest piece makes way for a better one.', 6000); break; } } }
    };
    return g;
  })();
  /* ----- number-only upgrades with a job: windrunner boots, barge sails, the late crucibles ----- */
  /* ----- aurora loop (p_loop, worn): it rings when a rock nearby has grown back, and a column of sparks shows where ----- */
  const loop = { t: 0, dead: new Set(), calls: [], first: true };
  function loopStep(dt) {
    for (const c of loop.calls) { c.t -= dt; const n = c.n; if (Math.random() < .6) { const a = Math.random() * 6.283; sparks.add(q.set(n.x + Math.sin(a) * n.r, n.y + .2, n.z + Math.cos(a) * n.r), q2.set(0, 5 + Math.random() * 3, 0), .9, 1, Math.random() < .5 ? COL.aurA : COL.white, 0); } }
    loop.calls = loop.calls.filter(c => c.t > 0 && c.n.alive);
    if ((loop.t -= dt) > 0) return; loop.t = .5; const on = ST.magnetMul > 1, p = hero.pos, high = on && hero.glide > .5 && folds.has('veils'), reach = high ? FEAT.veilRange : FEAT.loopRange; let rang = false;
    for (const n of nodes) { if (!n.alive) { loop.dead.add(n); continue; } if (!loop.dead.delete(n) || loop.first || !on || n.d.dig || !canBreak(n)) continue;
      if (Math.hypot(n.x - p.x, n.z - p.z) < reach && Math.abs(n.y - p.y) < (high ? 90 : 40) && loop.calls.length < 4) { loop.calls.push({ n, t: FEAT.loopShow }); rang = true; } }
    loop.first = false; if (rang) { sfx('ding', 1.3, .45); if (!seen('featLoop')) toast('The aurora loop is ringing: a rock nearby has grown back. Look for the rising sparks.', 6500); }
  }
  /* ----- salt-cured straps (p_cure): on a fall, half of what he carries stays on his back ----- */
  if (typeof dropBundle === 'function') { const drop0 = dropBundle; dropBundle = function (at) {
    if (!(ST.packBonus2 > 0)) return drop0(at); const keep = {}; let k = 0; for (const i in S.pack) if (ITEMS[i].natural) { const h = Math.floor(S.pack[i] * FEAT.strapKeep); if (h) { keep[i] = h; k += h; } }
    const had = {}; if (S.bundle && S.bundle.items) Object.assign(had, S.bundle.items); const n = drop0(at);
    for (const i in keep) { S.pack[i] = (S.pack[i] || 0) + keep[i]; if (S.bundle && S.bundle.items && S.bundle.items[i]) { S.bundle.items[i] -= keep[i]; if (S.bundle.items[i] <= 0) delete S.bundle.items[i]; } }
    if (S.bundle && S.bundle.items && !Object.keys(S.bundle.items).length) S.bundle = null;
    if (k) { Save.dirty = true; toast('The salt-cured straps held. Half your load is still on your back.', 5000); } return n - k; }; }
  const more = (() => {
    const m = { run: 0, on: false, full: 0, auto: false, smelted: null, prev: null, n: 0, away: 0, scooped: 0, gifts: 0 };
    const top = ids => { let r = ''; for (const id of ids) if (S.up[id]) r = id; return r; };
    const smelterAt = () => stations.find(q => q.id === 'smelter');
    const pour = (item, n, col) => { give(S.stock, item, n); Save.dirty = true; UI.bump(); const sm = smelterAt(); if (sm) for (let i = 0; i < 16; i++) sparks.add(q.set(sm.x, (sm.y || 0) + 1.6, sm.z), rv(2.5, 4.5), .6 + Math.random() * .4, 1.4, col, 8); };
    m.step = dt => {
      if (!S || !state.play) return; const hp = hero.pos;
      // windrunner boots: the slipstream
      const boots = top(['f_trail', 'f_stride', 'f_gale', 'f_wind', 'f_last']), sp = Math.hypot(hero.vel.x, hero.vel.z);
      const wake = boots === 'f_last' && folds.has('hearth'); if ((boots === FEAT.slipBoots || wake) && hero.grounded && !busy() && sp > 8 * ST.speed * .8) m.run += dt; else m.run = Math.max(0, m.run - dt * 4);
      const on = m.run >= FEAT.slipAfter; if (on && !m.on && !seen('featSlip')) toast('Slipstream. At a full run the air behind you sweeps loose pieces along.', 6000); m.on = on;
      if (on) { const bx = hp.x - Math.sin(hero.yaw) * .5, bz = hp.z - Math.cos(hero.yaw) * .5; for (const sx of [-1, 1]) if (Math.random() < .7) sparks.add(q.set(bx + Math.cos(hero.yaw) * sx * .22, hp.y + .12 + Math.random() * .3, bz - Math.sin(hero.yaw) * sx * .22), q2.set(-hero.vel.x * .25, .6 + Math.random(), -hero.vel.z * .25), .35, .7, COL.white, 0); if (Math.random() < .12) puffs.add(q.set(bx, hp.y + .1, bz), rv(.6, .5), .5, .35, COL.cloud, 0, .5);
        if (packRoom() > 0) for (const c of chunks) { if (c.debris || c.fly || c.out || c.age < .5) continue; const p = c.m.position; if (Math.abs(p.y - hp.y) < 3 && Math.hypot(p.x - hp.x, p.z - hp.z) < (wake ? FEAT.wakeRange : FEAT.slipRange)) { c.fly = 1; c.rest = false; c.v.set(0, 5, 0); } } }
      // barge sails
      if (ST.skiff >= 2 && S.barge && typeof skiff !== 'undefined') { const b = S.barge, g = skiff.grp.position, cap = [0, 120, 200, 300][Math.min(3, ST.skiff | 0)]; let aboard = 0; for (const k in b.items) aboard += b.items[k];
        if ((ST.skiff | 0) === FEAT.scoopSail && b.mode === 'wait') { for (let i = chunks.length - 1; i >= 0 && aboard < cap; i--) { const c = chunks[i]; if (c.debris || c.fly || c.age < 1) continue; const p = c.m.position, dx = g.x - p.x, dy = g.y + .3 - p.y, dz = g.z - p.z, d = Math.hypot(dx, dy, dz); if (d > FEAT.scoopRange) continue;
            if (packRoom() > 0 && Math.hypot(hp.x - p.x, hp.y + .9 - p.y, hp.z - p.z) < ST.magnet + 1) continue; c.rest = false; const pull = 7 + Math.min(8, c.age); c.v.set(dx / d * pull, dy / d * pull + 22 * dt + 2.2 * Math.min(1, d / 4), dz / d * pull); if (Math.random() < .3) sparks.add(p, rv(.3), .4, 1, itemCol(c.item));
            if (d < .9) { give(b.items, c.item); aboard++; m.scooped++; Save.dirty = true; for (let k = 0; k < 5; k++) sparks.add(p, rv(1.5, 1.5), .4, 1.1, COL.prism, 5); sfx('pick', 1.4, .5); scene.remove(c.m); chunks.splice(i, 1); if (!seen('featScoop')) toast('Light scoop. The waiting barge is loading loose pieces by itself.', 6000); } } }
        if ((ST.skiff | 0) === FEAT.selfSail) { m.full = packRoom() <= 0 && hero.grounded && !busy() && !state.panel ? m.full + dt : 0; const near = Math.hypot(hp.x - g.x, hp.y - g.y, hp.z - g.z);
          if (m.full > FEAT.selfFull && aboard < cap && (b.mode === 'home' || (b.mode === 'wait' && near > 25)) && near > 12) { m.full = -30; m.auto = true; skiff.call(); if (!seen('featSelf')) toast('Own wind. Your pack is full, so the barge has set out for you by itself.', 6000); }
          if (b.mode === 'wait' && near < 4.5 && packRoom() <= 0 && aboard < cap && hero.grounded && !state.panel && (m.loadT = (m.loadT || 0) + dt) > .6) { m.loadT = 0; skiff.st.use(); } else if (near >= 4.5) m.loadT = 0; } }
      // the late crucibles: what came out of the smelter since the last frame
      const cr = top(['w_twin', 'w_triple', 'w_quad', 'w_works', 'w_forge', 'w_last', 'w_end']), now = {}; let outs = [];
      for (const k in S.stock) if (ITEMS[k] && !ITEMS[k].natural) { now[k] = S.stock[k]; if (m.prev && m.smelted !== null && S.stats.smelted > m.smelted && S.stock[k] > (m.prev[k] || 0) && RECIPES.some(r => r.out === k)) for (let i = 0; i < Math.min(S.stats.smelted - m.smelted, S.stock[k] - (m.prev[k] || 0)); i++) outs.push(k); }
      if (state.panel) outs = []; m.prev = now; m.smelted = S.stats.smelted;
      for (const k of outs) {
        if (cr === 'w_works' && ++m.n >= FEAT.splitEvery) { m.n = 0; pour(k, 1, COL.prism); m.prev[k] = S.stock[k]; S.stats.splits = (S.stats.splits || 0) + 1; if (!seen('featSplit')) toast('Split pour. That ingot came out of the mould as two.', 5000); }
        else if (cr === 'w_forge') { const r = RECIPES.find(x => x.out === k); if (r && Object.keys(r.in).length > 1 && Math.random() < 1 / FEAT.starOdds) { const first = Object.keys(r.in)[0]; give(S.stock, first, 1); if (!ITEMS[first].natural) m.prev[first] = S.stock[first]; pour(k, 0, COL.star); if (!seen('featStar')) toast('Star catch. The forge gave back a piece of what went into that pour.', 5000); } }
        else if (cr === 'w_last') { const c = Math.max(1, Math.round(sellPrice(k) * FEAT.slagRate)); S.coin += c; S.stats.earned = (S.stats.earned || 0) + c; pour(k, 0, COL.brass); if (!seen('featSlag')) toast('Old pattern. Every ingot leaves a little slag gold in your purse.', 5000); } }
      if (cr === 'w_end') { const sm = smelterAt(); if (sm) { const d = Math.hypot(hp.x - sm.x, hp.z - sm.z, hp.y - (sm.y || 0)); if (d > 60) m.away += dt; else if (d < 12 && m.away >= FEAT.giftAway) { m.away = 0; const best = Object.keys(S.stock).filter(k => S.stock[k] > 0 && ITEMS[k] && !ITEMS[k].natural && RECIPES.some(r => r.out === k)).sort((a, b) => ITEMS[b].price - ITEMS[a].price)[0]; if (best) { pour(best, 1, COL.ember); m.prev[best] = S.stock[best]; m.gifts++; sfx('ding', 1.2, .7); toast('Hearth gift. While you were away the hearth cast you one ' + ITEMS[best].name.toLowerCase() + '.', 6000); } } else if (d < 12) m.away = 0; } }
    };
    return m;
  })();

  /* ----- fewer, bigger upgrades (held: does nothing at all unless window.HELD.folds is 1) ----- */
  const folds = (() => {
    const on = !!(window.HELD && window.HELD.folds), live = {}, byId = id => UPGRADES.find(u => u.id === id), has = id => on && !!(S && S.folds && S.folds[id]);
    let lastUp = null; // the save the open offers were worked out for: a purchase only counts against the same one
    const KEYS = ['name', 'desc', 'mats', 'fx', 'needs', 'needsAll'], first = f => f.needs.find(id => !S.up[id]) || f.needs[0];
    const undo = f => { const L = live[f.id]; if (!L) return; for (const k of KEYS) { delete L.car[k]; if (L.was[k] !== undefined) L.car[k] = L.was[k]; } for (const [i, u] of L.out.reverse()) UPGRADES.splice(i, 0, u); delete live[f.id]; };
    const make = (f, c, parts) => { const us = parts.map(byId); if (us.some(u => !u)) return; const car = byId(c), was = {}, mats = {}, fx = {}; for (const k of KEYS) was[k] = car[k];
      for (const u of us) { for (const k in u.mats) mats[k] = (mats[k] || 0) + u.mats[k]; Object.assign(fx, u.fx); }
      const out = []; for (const u of us) if (u !== car) { const i = UPGRADES.indexOf(u); out.push([i, u]); UPGRADES.splice(i, 1); }
      Object.assign(car, { name: f.name + (parts.length < f.members.length ? ', the rest of it' : ''), desc: f.members.filter(m => parts.includes(m)).map(m => f.text[m]).join(' '), mats, fx });
      // the gate and the lens have their own rule, written into `needs` every frame from parts that are now inside this one: this answer stands instead
      if (f.own) { Object.defineProperty(car, 'needs', { configurable: true, enumerable: true, get: () => first(f), set() { } }); Object.defineProperty(car, 'needsAll', { configurable: true, enumerable: true, get: () => undefined, set() { } }); }
      live[f.id] = { car, was, out, parts, c }; };
    function sync() {
      if (!on || !S || !S.up) return; const same = lastUp === S.up; lastUp = S.up;
      // a purchase: the one he bought brings all its parts. The old ids go into the save, so an older build (or the line switched off) still gives him everything
      if (same) for (const f of FEAT.folds) { const L = live[f.id]; if (!L || has(f.id) || !S.up[L.c]) continue; S.folds = S.folds || {}; S.folds[f.id] = { c: L.c, p: L.parts.slice() }; for (const m of L.parts) S.up[m] = 1; }
      for (const f of FEAT.folds) { const got = S.folds && S.folds[f.id]; let c = '', parts = [];
        if (got) { c = got.c; parts = got.p; } else if (S.up.n_cable7) { parts = f.members.filter(m => { const l = live[f.id], u = byId(m) || (l && l.out.map(o => o[1]).find(x => x.id === m)); return u && !S.up[m] && !(m === 'w_garden2' && !S.up.w_garden1); }); c = parts.includes(f.carrier) ? f.carrier : parts[0]; if (parts.length < 2) parts = []; }
        const L = live[f.id], sig = c + parts.join(); if ((L ? L.c + L.parts.join() : '') !== (parts.length ? sig : '')) { if (L) undoAll(); }
      }
      for (const f of FEAT.folds) if (!live[f.id]) { const got = S.folds && S.folds[f.id]; if (got) { make(f, got.c, got.p); continue; } if (!S.up.n_cable7) continue;
        const parts = f.members.filter(m => byId(m) && !S.up[m] && !(m === 'w_garden2' && !S.up.w_garden1)); if (parts.length > 1) make(f, parts.includes(f.carrier) ? f.carrier : parts[0], parts); }
      for (const f of FEAT.folds) { const L = live[f.id]; if (L && f.needs && !f.own) L.car.needs = f.needs.find(id => !S.up[id]) || L.was.needs || f.needs[0]; }
      // the loop he got with the veils hangs on the belt, not in a gadget slot
      if (has('veils') && S.equip && S.equip.includes('p_loop')) S.equip = S.equip.filter(id => id !== 'p_loop');
    }
    const undoAll = () => { for (const f of FEAT.folds.slice().reverse()) undo(f); };
    if (on) { const cs0 = computeStats; computeStats = function () { sync(); undoAll(); const lp = has('veils') && byId('p_loop'); if (lp) lp.gadget = false; try { cs0(); } finally { if (lp) lp.gadget = true; } sync(); }; } // the sums run over the old list, in the old order, so every number comes out exactly as before

    /* the ember frame's grate waits while the barge can still take the load */
    const hold = () => has('sail') && ST.skiff >= 3 && !!S.barge && S.barge.mode !== 'back' && Object.values(S.barge.items || {}).reduce((a, n) => a + n, 0) < 300;

    /* ----- what can be seen of them. Each mesh is made the first time it is needed ----- */
    const wool = C('#f7f4ee'), woolD = C('#d9dbe6'), stoneD = C('#7a6a80'), stoneL = C('#b3a3b0'), brass = C('#e0b04e'), wood = C('#8d583f'), woodD = C('#6d4440');
    let beads = null, mist = null, coat = null, trough = null, crates = null, smelted = null, bulkT = 0, crateUp = -1, wasBulk = null, veilT = 0, pourT = 0, stepT = 0, foot = 1; const shown = {}, glints = [];
    const blob = (r, x, y, z, k = 1) => paint(move(rough(ICO(r, 1), .16, 6, x * 9 + z * 7), x, y, z, 0, 0, 0, 1, k, 1), (v, c) => c.copy(woolD).lerp(wool, clamp((v.y - y) / r * .5 + .6)));
    function makeCoat() { const P = [], ring = (n, rx, rz, y, r, gap = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (gap && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < gap) continue; P.push(blob(r, Math.sin(a) * rx, y, Math.cos(a) * rz, .8)); } };
      ring(15, .27, .24, .53, .082); ring(20, .385, .33, -.06, .07); for (let i = 0; i < 6; i++) P.push(blob(.05, .015, .02 + i * .085, .335 - i * .017, .9)); // collar, hem, and the front edge between them
      const cuff = () => { const Q = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; Q.push(blob(.046, Math.sin(a) * .092, -.165, Math.cos(a) * .092, .9)); } return merge(Q); };
      const add = (g, to) => { const m = new T.Mesh(g, MAT.prop); m.castShadow = to === hero.torso; to.add(m); return m; }; return [add(merge(P), hero.torso), add(cuff(), hero.aL.low), add(cuff(), hero.aR.low)]; }
    // grass and flowers standing where something new is set down are shrunk away
    const mow = (x, z, r) => { const M = new T.Matrix4(); for (const f of farPatches) { const o = f.m; if (!o || (o.material !== MAT.grass && o.material !== MAT.plant) || Math.hypot(f.c.x - x, f.c.z - z) > r + f.d) continue; let hit = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const e = M.elements; if (Math.hypot(e[12] - x, e[14] - z) > r || e[5] === 0) continue; o.setMatrixAt(i, M.makeScale(0, 0, 0).setPosition(e[12], e[13], e[14])); hit = true; } if (hit) o.instanceMatrix.needsUpdate = true; } };
    const bx = (w, h, d, r) => new T.RoundedBoxGeometry(w, h, d, r > .045 ? 2 : 1, r);
    const troughGeo = () => { const P = [], st = (g, k) => paint(g, (v, c) => c.copy(stoneD).lerp(stoneL, clamp(.25 + .6 * noise(v.x * 3 + k, v.y * 3, v.z * 3) + v.y * .35)));
      for (const x of [-.5, .5]) P.push(st(move(bx(.26, 1.1, .6, .05), x, -.1, 0), 3), st(move(bx(.4, .7, .74, .06), x, -.28, 0), 4)); // feet, carried well into the slope
      // the bowl: a floor and four thick walls, so there is a real hollow with water in it
      P.push(st(move(bx(1.66, .16, .76, .06), 0, .5, 0), 5)); for (const z of [-.32, .32]) P.push(st(move(bx(1.7, .42, .15, .06), 0, .7, z), 7)); for (const x of [-.78, .78]) P.push(st(move(bx(.15, .42, .76, .06), x, .7, 0), 9));
      P.push(paint(move(new T.PlaneGeometry(1.44, .52, 14, 5), 0, .82, 0, -1.5708), (v, c) => c.set('#7fd0d6').lerp(C('#e6fbf8'), clamp(.5 + .5 * Math.sin(Math.hypot(v.x + .5, v.z) * 26))), .16)); // rings spread from under the spout
      for (const x of [-.44, .44]) { for (const z of [-.402, .402]) { P.push(paint(move(bx(.09, .46, .035, .012), x, .7, z), brass)); for (const y of [.55, .85]) P.push(paint(move(new T.SphereGeometry(.026, 8, 6), x, y, z * 1.05), C('#f6d88a'))); } } // straps and rivets
      P.push(paint(move(CYL(.062, .062, .95, 12), -1.0, 1.36, 0, 0, 0, 1.5708), brass), paint(move(new T.TorusGeometry(.1, .062, 10, 10, 1.5708), -.525, 1.26, 0), brass), paint(move(CYL(.062, .062, .16, 12), -.425, 1.18, 0), brass)); // out of the furnace wall, over, and down
      for (const [x, y, rz] of [[-1.36, 1.36, 1.5708], [-.6, 1.36, 1.5708], [-.425, 1.1, 0]]) P.push(paint(move(CYL(.085, .085, .06, 12), x, y, 0, 0, 0, rz), C('#c08f36')));
      P.push(paint(move(TOR(.11, .02, 8, 18), -.95, 1.5, 0, 1.5708), C('#9c4a3c')), paint(move(CYL(.018, .018, .16, 8), -.95, 1.44, 0), brass)); // the valve wheel
      P.push(paint(move(CYL(.035, .045, .24, 10), -.425, .95, 0), C('#dff7f4'), .2)); // the falling brine
      for (let i = 0; i < 4; i++) P.push(paint(move(bx(.05, i % 2 ? .22 : .32, .03, .01), 0, .7, .405, 0, 0, i * .7854), brass, .25)); return merge(P); }; // an eight-point star on the front
    const rope = C('#e8d3a8');
    const crateGeo = () => { const box = (w, h, x, y, z, ry) => { const P = [], add = (g, col) => P.push(paint(move(move(g, 0, 0, 0), x, y, z, 0, ry), col)); add(move(bx(w * .94, h * .94, w * .94, .02), 0, h / 2, 0), (v, c) => c.set('#b98a5e').multiplyScalar(.86 + .22 * noise(v.x * 2, v.y * 16, v.z * 2)));
        for (const a of [-1, 1]) for (const b of [-1, 1]) { add(move(bx(.075, h, .075, .02), a * w * .47, h / 2, b * w * .47), woodD); add(move(bx(w, .07, .06, .02), 0, a > 0 ? h - .035 : .035, b * w * .48), woodD); add(move(bx(.06, .07, w, .02), b * w * .48, a > 0 ? h - .035 : .035, 0), woodD); }
        for (const b of [-1, 1]) add(move(bx(.06, Math.hypot(h, w) * .88, .03, .01), 0, h / 2, b * w * .475, 0, 0, Math.atan2(w, h) * .92), wood); return P; };
      return merge([...box(.72, .56, -.38, 0, 0, .1), ...box(.64, .5, .4, 0, .05, -.2), ...box(.56, .46, -.02, .56, 0, .35),
        ...[0, 1].map(k => paint(move(new T.TorusGeometry(.3, .018, 6, 20, Math.PI), -.02, .84, 0, 0, k * 1.5708 + .35, 0, 1, .78, 1), rope)), paint(move(TOR(.05, .016, 6, 14), -.02, 1.1, 0), rope)]); };
    // the balloon that takes them: striped, netted, and roped to the crates it lifts
    const liftGeo = () => { const P = [paint(move(new T.SphereGeometry(.78, 24, 16), 0, 2.75, 0, 0, 0, 0, 1, 1.16, 1), (v, c) => c.set(Math.floor((Math.atan2(v.z, v.x) / 6.2832 + 1) * 12) % 2 ? '#e9a23b' : '#f4e2c4')), paint(move(CYL(.2, .09, .22, 14), 0, 1.8, 0), C('#8d583f')), paint(move(TOR(.17, .03, 8, 20), 0, 1.74, 0, 1.5708), C('#e0b04e')), paint(move(TOR(.792, .014, 6, 36), 0, 2.72, 0, 1.5708), rope)];
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .78, A = V3(Math.cos(a) * .16, 1.72, Math.sin(a) * .16), B = V3(Math.cos(a) * .52 - .02, .56, Math.sin(a) * .5), d = B.clone().sub(A), g = CYL(.014, .014, d.length(), 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); P.push(paint(g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), rope)); } return merge(P); };
    const steam = (n, k = 1) => { if (!trough) return; if (!mist) { mist = pool(12, puffs.m.geometry, puffs.m.material); } for (let i = 0; i < n; i++) mist.add(q.set((Math.random() - .5) * 1.1, .95, (Math.random() - .5) * .3).applyMatrix4(trough.matrixWorld), q2.set((Math.random() - .5) * .5, .7 + Math.random() * .8, (Math.random() - .5) * .5), .9 + Math.random() * .6, .32 * k + Math.random() * .25, COL.cloud, -.2, .7); };

    /* the third slate becomes a bulk order: crates of the bar he has most of */
    function bulk() { const s = S.orders; if (!s || !s.slate || !(ST.orders >= 2)) return null; const o = s.slate[2];
      if (o && o.bulk && o.done && !o.slow) { o.slow = 1; o.done = Math.max(o.done, S.playtime + FEAT.bulkRest); Save.dirty = true; }
      if (o && !o.done && !o.bulk) { const it = Object.keys(S.stock).filter(k => ITEMS[k] && ITEMS[k].bar && S.stock[k] >= FEAT.bulkFrom && !s.slate.some((x, i) => i < 2 && x && !x.done && x.want.some(w => w[0] === k))).sort((a, b) => S.stock[b] - S.stock[a])[0];
        if (it) { const n = clamp(Math.round(S.stock[it] * FEAT.bulkShare / 10) * 10, FEAT.bulkMin, FEAT.bulkMax); s.slate[2] = { want: [[it, n]], plain: ITEMS[it].price * n, who: 'the harbour masters', t: S.playtime, top: o.top, bulk: 1 }; Save.dirty = true; } }
      return s.slate[2]; }

    function step(t, dt) {
      if (!on || !S || !state.play) return; const p = hero.pos;
      if (mist) { mist.step(dt); mist.m.visible = !!mist.m.userData.was; } works(dt);
      // the coat
      if (has('coat')) { if (!coat) { coat = makeCoat(); if (!seen('foldCoat')) toast('Frostwool at the collar and warm stones in the lining. The cold has nothing more to say to you.', 6000); } } if (coat) for (const m of coat) m.visible = has('coat');
      // the brine trough beside the star forge
      if (has('forge') && S.up.w_brine && !trough) { const x = 12.35, z = -2.9; trough = new T.Mesh(troughGeo(), MAT.prop); trough.position.set(x, groundAt(x, z, 6) - .04, z); trough.rotation.y = -.12; trough.castShadow = trough.receiveShadow = true; scene.add(trough); trough.updateMatrixWorld(true); mow(x + .1, z + .15, 1.35); trough.col = { x, z, r: .62, y0: trough.position.y - 1, y1: trough.position.y + .95 }; colliders.push(trough.col); }
      if (trough) { const v = has('forge'); trough.visible = v; const near = v && Math.hypot(p.x - trough.position.x, p.z - trough.position.z) < 45; if (near) { if (Math.random() < dt * 1.6) steam(1); if (smelted !== null && S.stats.smelted > smelted) { steam(6, 1.3); if (Math.hypot(p.x - trough.position.x, p.z - trough.position.z) < 14) sfx('step', 2.2, .3); } } } smelted = S.stats.smelted;
      // the bulk slate and its crates
      if (has('board') && typeof orders !== 'undefined') { if ((bulkT -= dt) <= 0) { bulkT = 1; bulk(); } const o = S.orders && S.orders.slate && S.orders.slate[2], open = !!(o && o.bulk && !o.done);
        if (open && !crates) { crates = new T.Mesh(crateGeo(), MAT.prop); crates.castShadow = true; scene.add(crates); const bl = new T.Mesh(liftGeo(), MAT.prop); bl.castShadow = true; crates.add(bl); crates.bl = bl; const b = orders.board, a = b.yaw, near = (x, z) => stations.some(s => s.id !== 'orderslate' && Math.abs((s.y ?? b.y) - b.y) < 4 && Math.hypot(s.x - x, s.z - z) < 1.7) || colliders.some(c => c.y0 < b.y + 2 && c.y0 > b.y - 12 && Math.hypot(c.x - x, c.z - z) < c.r + .75), P = [[-2.6, .15], [2.6, .15], [-3.1, .8], [3.1, .8], [-2.2, -1.2], [2.2, -1.2], [-3.4, -.6], [3.4, -.6]].map(([u, f]) => [b.x + Math.cos(a) * u + Math.sin(a) * f, b.z - Math.sin(a) * u + Math.cos(a) * f]).filter(([x, z]) => Math.abs(groundAt(x, z, b.y + 3) - b.y) < .6); crates.at = P.find(([x, z]) => !near(x, z)) || P[0] || [b.x, b.z]; mow(crates.at[0], crates.at[1], .95); }
        if (crates) { const b = orders.board, a = b.yaw, [x, z] = crates.at;
          if (wasBulk && o === wasBulk && o.done && crateUp < 0) { crateUp = 0; sfx('zip', .7, .5); } wasBulk = open ? o : crateUp >= 0 ? wasBulk : null;
          if (crateUp >= 0) { crateUp += dt; const u = crateUp, up = Math.max(0, u - .9); crates.visible = u < 14; crates.bl.visible = true; { const g = Math.max(.001, back(u / .85)); crates.bl.scale.set(g, g, g); crates.bl.position.y = .56 * (1 - g); } crates.position.set(x + up * up * .12, groundAt(x, z, b.y + 3) + up * 1.5 + up * up * .08, z + Math.sin(up * .8) * .3); crates.rotation.set(Math.sin(up * 1.3) * .05, a + up * .12, Math.cos(up * 1.1) * .05); if (u >= 14) { crateUp = -1; wasBulk = null; } }
          else { crates.visible = open; crates.bl.visible = false; if (open) { crates.position.set(x, groundAt(x, z, b.y + 3), z); crates.rotation.set(0, a, 0); } } } } else if (crates) crates.visible = false;
      // the veils: a soft shimmer off the wing tips, and the best rocks of the island he is flying toward are picked out by rising sparks
      if (has('veils')) { const gl = hero.glide > .5 && !hero.grounded && !busy();
        if (gl) { if (hero.wings) for (const w of hero.wings) if (w.tip && Math.random() < dt * 9) { w.tip.getWorldPosition(q); sparks.add(q, rv(.8, .2), .7, .75, Math.random() < .5 ? COL.aurA : COL.white, 0); }
          if ((veilT -= dt) <= 0) { veilT = .5; const isle = {}, dir = camera.getWorldDirection(q2); for (const n of nodes) { if (!canBreak(n) || n.d.dig) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d > FEAT.veilRange || d < 12 || n.y > p.y + 10 || ((n.x - p.x) * dir.x + (n.z - p.z) * dir.z) / d < .88 * Math.hypot(dir.x, dir.z)) continue; (isle[n.isle] = isle[n.isle] || []).push(n); }
            const far = k => Math.min(...isle[k].map(n => Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z))); for (const k of Object.keys(isle).sort((a, b) => far(a) - far(b))) { if (S.playtime < (shown[k] || 0) || glints.length) continue; shown[k] = S.playtime + FEAT.veilRest; const L = isle[k].sort((a, b) => ITEMS[b.d.item].price - ITEMS[a.d.item].price).slice(0, FEAT.veilMax); for (const n of L) glints.push({ n, t: FEAT.veilShow }); sfx('ding', 2.4, .2); if (!seen('foldVeil')) toast('The veils have found something. The best rocks on the island ahead have strings of lights climbing off them.', 6500); break; } } }
        for (let i = glints.length - 1; i >= 0; i--) { const g = glints[i], n = g.n; g.t -= dt; const d = Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z); if (g.t <= 0 || !n.alive || d < 8) { glints.splice(i, 1); continue; } g.age = (g.age || 0) + dt; }
        // over each one a string of cut diamonds climbs and fades, sized to be read from where he is
        if (glints.length && !beads) { beads = new T.InstancedMesh(new T.OctahedronGeometry(1, 0).scale(.7, 1, .7), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), FEAT.veilMax * 9); beads.frustumCulled = false; beads.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < beads.count; i++) beads.setColorAt(i, i % 9 % 2 ? COL.aurB : COL.white); scene.add(beads); }
        if (beads) { beads.visible = glints.length > 0; if (beads.visible) { for (let i = 0; i < beads.count; i++) { const g = glints[i / 9 | 0]; dummy.rotation.set(0, 0, 0); if (!g) dummy.scale.setScalar(0); else { const n = g.n, d = Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z), k = (i % 9 / 9 + g.age * .22) % 1, sz = clamp(d * .015, .14, 1.7) * Math.sin(k * Math.PI) * smooth(0, .5, g.age) * smooth(0, 1, g.t); dummy.position.set(n.x, n.y + n.r + .4 + k * clamp(d * .2, 3, 17), n.z); dummy.rotation.y = t * 1.6 + i; dummy.scale.setScalar(Math.max(sz, .0001)); } dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); } beads.instanceMatrix.needsUpdate = true; } } }
      // the crucible on the builders' frame pours sunbrass as he walks
      if (has('frame') && S.up.w_last && ST.packSmelt && !state.panel && (pourT += dt) >= FEAT.packPour) { pourT = 0; const r = RECIPES.find(x => x.id === 'sunbrass'); if (r && ST.furnace && Object.keys(r.in).every(k => (S.pack[k] || 0) >= r.in[k])) { for (const k in r.in) { S.pack[k] -= r.in[k]; if (S.pack[k] <= 0) delete S.pack[k]; } give(S.pack, r.out); S.stats.smelted++; smelted = S.stats.smelted; Save.dirty = true; UI.bump(); q.set(p.x - Math.sin(hero.yaw) * .35, p.y + 1.3, p.z - Math.cos(hero.yaw) * .35); for (let i = 0; i < 12; i++) sparks.add(q, rv(1.6, 3.2), .6, 1.2, i % 3 ? COL.brass : COL.ember, 8); sfx('ding', .9, .35); if (!seen('foldPour')) toast('The crucible on your back has poured a sunbrass bar.', 5000); } }
      // the skywalker boots leave glowing steps
      if (has('hearth') && S.up.f_last && hero.grounded && !busy() && Math.hypot(hero.vel.x, hero.vel.z) > 8 && (stepT -= dt) <= 0) { stepT = .16; foot = -foot; q.set(p.x + Math.cos(hero.yaw) * .14 * foot, p.y + .2, p.z - Math.sin(hero.yaw) * .14 * foot); for (let i = 0; i < 5; i++) sparks.add(q, q2.set((Math.random() - .5) * .9, .9 + Math.random() * 1.1, (Math.random() - .5) * .9), 1 + Math.random() * .8, i ? 1.3 : 2, i ? COL.ember : COL.sun, 0); }
    }

    /* ----- the gate and the lens go up in front of him, the first time he comes near after building them ----- */
    const back = u => { u = clamp(u); const k = u - 1; return 1 + 2.1 * k * k * k + 1.1 * k * k; }, io = u => smooth(0, 1, clamp(u));
    const mesh = n => scene.getObjectByName(n) || null, E1 = new T.Euler(), hid = { s: .0001 }, home = {};
    // stand a mesh at an offset, turn or size about a pivot given in its own coordinates
    const pose = (m, pv, o = home) => { if (!m) return; const s = o.s ?? 1, b0 = m.userData.b0 || (m.userData.b0 = m.position.clone()); m.rotation.set(0, o.ry || 0, o.rz || 0); m.scale.set(s, s * (o.sy ?? 1), s); m.position.set(-pv.x * s, -pv.y * s * (o.sy ?? 1), -pv.z * s).applyEuler(E1.set(0, o.ry || 0, o.rz || 0)).add(pv).add(b0); m.position.x += o.x || 0; m.position.y += o.y || 0; m.position.z += o.z || 0; };
    const dust = (x, y, z, n, r, col) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; puffs.add(q.set(x + Math.sin(a) * r, y + .15, z + Math.cos(a) * r), q2.set(Math.sin(a) * (1 + Math.random()), .5 + Math.random() * .8, Math.cos(a) * (1 + Math.random())), .8 + Math.random() * .7, .5 + Math.random() * .5, col, -.1, .8); } };
    const stoneDust = C('#d8ccb0'), ash = C('#e0cbbf'), grit = C('#fff0cf');
    const set = {}; let rig = null, act = null, lookT = 0, blank = null;
    // the blank: one thick, cloudy, faintly ribbed casting, clearly not the clear flat glass it becomes
    const blankGeo = () => { const L = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; L.push(new T.Vector2(Math.max(.001, Math.cos(a) * 1.36 * (1 + .012 * (i % 2))), Math.sin(a) * .3)); } const g = new T.LatheGeometry(L, 40); return merge([paint(g, (v, c) => { const r = Math.hypot(v.x, v.z); c.set('#f0d9a4').lerp(C('#b9925c'), clamp(.35 + .5 * noise(v.x * 2.2, v.z * 2.2, 3) + .3 * Math.sin(r * 16))); }, .18), ...[0, 1, 2, 3].map(i => paint(move(new T.RoundedBoxGeometry(.34, .2, .22, 2, .05), Math.cos(i * 1.5708 + .4) * 1.42, 0, Math.sin(i * 1.5708 + .4) * 1.42, 0, -i * 1.5708 - .4, 0), brass))]); };
    const SCENES = {
      gate1: { len: 6.4, at: () => rig.gate, set(t) { const { p, X, Y, Z } = rig.gate, u = (t - .5) / 3.6, y = -7.2 * (1 - (u < 1 ? io(u) : 1)) + (u >= 1 ? -.1 * Math.exp(-(u - 1) * 14) * Math.cos((u - 1) * 40) : 0), sh = u > 0 && u < 1 ? Math.sin(t * 47) * .018 : 0; pose(mesh('gate-pillars'), p, { y, x: sh }); pose(mesh('gate-gateFoot'), p, { y: Math.min(0, y + 6.6 - 6.6 * io((t - 3.4) / .7)), x: sh }); pose(mesh('gate-gateMortar'), q3.set(X, Y + .3, Z), { s: t < 4.5 ? .0001 : Math.max(.0001, back((t - 4.5) / 1.5)) }); },
        beat(t, dt) { const { X, Y, Z } = rig.gate; if (t > .5 && t < 4.1) { if (Math.random() < dt * 26) dust(X + (Math.random() < .5 ? -2.6 : 2.6), Y, Z, 1, .8, stoneDust); if (once('r' + Math.floor(t * 3))) sfx('hit', .45, .35); } if (t > 4.1 && once('land')) { for (const s of [-2.6, 2.6]) dust(X + s, Y, Z, 12, .9, stoneDust); sfx('build', .6); } if (t > 4.7 && once('grow')) sfx('ding', 1.5, .3); } },
      gate2: { len: 9.2, at: () => rig.gate, set(t) { const { p, X, Y, Z } = rig.gate, r = io((t - .4) / 3), l = io((t - 3.4) / 2), i = back((t - 5.5) / .7), k = (t - 6.4) / 2.2;
          pose(mesh('gate-ring'), p, t < .4 ? hid : { y: -10.6 * (1 - r) - .12 * Math.exp(-Math.max(0, t - 3.4) * 9) * (t > 3.4 ? Math.sin((t - 3.4) * 30) : 0) }); pose(mesh('gate-gateLintel'), p, t < 3.3 ? hid : { y: -6.1 * (1 - l), z: 1.5 * (1 - i), s: 1 });
          // the lock turns in eight separate clicks and stops square
          const cl = clamp(k) * 8, n = Math.floor(cl), turn = (n + io((cl - n) * 1.6)) * .7854; pose(mesh('gate-gateLock'), q3.set(X + 2.6, Y + 3.2, Z + .62), { z: -.1, s: t < 5.9 ? .0001 : Math.max(.0001, back((t - 5.9) / .5)), rz: -turn }); },
        beat(t, dt) { const { X, Y, Z } = rig.gate; if (t > .4 && t < 3.4) { if (Math.random() < dt * 20) dust(X + (Math.random() - .5) * 5, Y, Z, 1, .4, stoneDust); if (once('r' + Math.floor(t * 3))) sfx('hit', .4, .3); } if (t > 3.4 && once('ring')) { sfx('build', .6); dust(X, Y, Z, 10, 2.4, stoneDust); } if (t > 5.85 && once('beam')) { sfx('build', .8); for (const s of [-2.6, 2.6]) dust(X + s, Y + 6.3, Z + .3, 5, .4, stoneDust); } if (t > 6.4 && t < 8.6 && once('c' + Math.floor((t - 6.4) / .275))) { sfx('clink', .7 + (t - 6.4) * .15, .5); for (let i = 0; i < 4; i++) sparks.add(q.set(X + 2.6, Y + 3.2, Z + .85), rv(1.6, 1.2), .5, 1.1, COL.brass, 6); } if (t > 8.7 && once('done')) sfx('ding', .8, .6); } },
      // the blank comes in standing on its edge, facing him, tips over and drops into the ring
      lens1: { len: 6.6, at: () => rig.lens, set(t) { const { p } = rig.lens, u = (t - .4) / 2.8, y = -5.4 * (1 - back(u)); pose(mesh('lens-frame'), p, { y, ry: -.9 * (1 - io(u)) }); if (blank) { const tip = io((t - 4) / 1.1), d = io((t - 4.6) / .8), w = Math.max(0, t - 5.4), s = t < 2.6 ? .0001 : Math.max(.0001, back((t - 2.6) / .8)); disc(blank, s, 1, 2.05 * (1 - d) + .07 * Math.sin(w * 16) * Math.exp(-w * 5), 1.5 * (1 - tip) + .09 * Math.sin(w * 11) * Math.exp(-w * 4), t * .5); } },
        beat(t, dt) { const { X, Y, Z } = rig.lens; if (t > .4 && t < 3) { if (Math.random() < dt * 22) dust(X, Y + .3, Z, 1, 1.4, ash); if (once('r' + Math.floor(t * 3))) sfx('hit', .55, .3); } if (t > 3 && once('up')) { sfx('build', .8); dust(X, Y + .3, Z, 10, 1.5, ash); } if (t > 5.35 && once('set')) { sfx('clink', .6, .7); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sparks.add(q.set(X + Math.cos(a) * 1.5, Y + 4.1, Z + Math.sin(a) * 1.5), q2.set(Math.cos(a) * 1.2, .8, Math.sin(a) * 1.2), .7, 1.4, COL.brass, 5); } } } },
      // it lifts out, stands on edge like a grindstone, spins until the cloudy skin is gone, and goes back in clear
      lens2: { len: 10.4, at: () => rig.lens, set(t) { const up = io((t - .4) / 1.1), dn = io((t - 6.6) / 1), tip = io((t - .9) / 1) * (1 - io((t - 6.2) / 1)), u = clamp((t - 1.6) / 4.4), spin = 30 * u * u * (3 - 2 * u), thin = 1 - .72 * io(u), swap = io((t - 5.4) / .5), g = io((t - 7.7) / 2.4), h = 2.05 * (up - dn);
          if (blank) { disc(blank, swap >= 1 ? .0001 : 1 - swap * .5, thin, h, 1.5 * tip, spin); disc(clear(), t < 5.35 || t >= 7.72 ? .0001 : .6 + .4 * back((t - 5.35) / .55), 1, h, 1.5 * tip, spin); } pose(mesh('lens-glass'), q3.set(0, 4.05, 0), t < 7.7 ? hid : { sy: Math.max(.004, g) }); },
        beat(t, dt) { const { X, Y, Z } = rig.lens, k = clamp((t - 1.6) / 4.4), a0 = act.face || 0; if (t > .5 && once('lift')) sfx('clink', .5, .6); if (t > 1.9 && t < 5.6) { for (let i = 0; i < 3; i++) if (Math.random() < dt * (16 + 34 * k)) { const a = 3.4 + Math.random() * .5, r = 1.36, cx = Math.cos(a) * r, cy = Math.sin(a) * r; sparks.add(q.set(X + Math.cos(a0) * cx, Y + 6.15 + cy, Z - Math.sin(a0) * cx), q2.set(-Math.cos(a0) * (1.6 + Math.random() * 2), -1 - Math.random() * 2.4, Math.sin(a0) * (1.6 + Math.random() * 2)), .8, 1.3, i ? grit : COL.brass, 7); } if (once('g' + Math.floor(t * 4))) sfx('hit', 1.5 + k * .8, .16); } if (t > 5.45 && once('clear')) sfx('ding', .7, .7); if (t > 7.6 && once('home')) { sfx('clink', .6, .7); sfx('build', 1.2, .5); } if (t > 9.6 && once('open')) sfx('ding', 1.4, .4); } } };
    // a disc over the lens ring: lifted h, tipped `tip` toward where he stood when it began, turned about its own axis
    const Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), UP = V3(0, 1, 0), AX = V3(1, 0, 0);
    const disc = (m, s, thin, h, tip, spin) => { m.position.set(rig.lens.X, rig.lens.Y + 4.1 + h, rig.lens.Z); m.scale.set(s, s * thin, s); m.quaternion.setFromAxisAngle(UP, (act && act.face) || 0).multiply(Q1.setFromAxisAngle(AX, tip)).multiply(Q2.setFromAxisAngle(UP, spin)); };
    let glass2 = null; const clear = () => { if (!glass2) { glass2 = new T.Mesh(merge([paint(new T.CylinderGeometry(1.34, 1.34, .1, 48), C('#a9dcf2'), .14), paint(move(TOR(1.36, .06, 8, 48), 0, 0, 0, 1.5708), C('#8fc4e4'), .3), ...[-.35, .1].map((o, i) => paint(move(new T.BoxGeometry(.1 + i * .08, .02, 1.5), o - .2, .055, 0, 0, .5), C('#ffffff'), .3)), ...[-.35, .1].map((o, i) => paint(move(new T.BoxGeometry(.1 + i * .08, .02, 1.5), o - .2, -.055, 0, 0, .5), C('#ffffff'), .3))]), MAT.prop); scene.add(glass2); } return glass2; };
    const q3 = V3(), once = k => act.done[k] ? false : (act.done[k] = true);
    const works = dt => {
      if (!rig) { if (!mesh('gate-pillars') || !mesh('gate-ring') || !mesh('lens-frame') || !mesh('lens-glass')) { rig = { none: 1 }; return; } const g = stations.find(s => s.id === 'gate'), l = mesh('lens-frame').position; rig = { gate: { X: g.x, Y: g.y, Z: g.z - 2.2 } , lens: { X: l.x, Y: l.y, Z: l.z } }; rig.gate.p = V3(rig.gate.X, rig.gate.Y, rig.gate.Z); rig.lens.p = V3(0, 0, 0); }
      if (rig.none) return;
      // the lens parts are built round their own centre, the gate parts in world coordinates
      const blankOn = has('lens1') && !!HI.ember() && (!ST.lens || (act && act.id === 'lens2') || (has('lens2') && !S.folds.lens2.v)); if (blankOn && !blank) { blank = new T.Mesh(blankGeo(), MAT.prop); blank.castShadow = true; blank.position.set(rig.lens.X, rig.lens.Y + 4.1, rig.lens.Z); scene.add(blank); } if (blank) blank.visible = blankOn; if (glass2) glass2.visible = !!(act && act.id === 'lens2');
      for (const id in SCENES) { if (!has(id) || (act && act.id === id)) continue; if (!S.folds[id].v) { SCENES[id].set(0); set[id] = 0; } else if (!set[id]) { SCENES[id].set(SCENES[id].len); set[id] = 1; } }
      if (!act) { let near = null; for (const id in SCENES) { if (!has(id) || S.folds[id].v) continue; const c = SCENES[id].at(), d = Math.hypot(hero.pos.x - c.X, hero.pos.z - c.Z); if (d > 26 || Math.abs(hero.pos.y - c.Y) > 14) continue; camera.getWorldDirection(q); q2.set(c.X - camera.position.x, 0, c.Z - camera.position.z).normalize(); if (q.x * q2.x + q.z * q2.z > .55) near = id; break; } lookT = near && !busy() ? lookT + dt : 0; if (lookT > .6) { { const c = SCENES[near].at(); act = { id: near, t: 0, done: {}, face: Math.atan2(hero.pos.x - c.X, hero.pos.z - c.Z) }; } lookT = 0; } }
      else { const s = SCENES[act.id]; act.t += dt; if (!has(act.id)) { act = null; return; } s.set(Math.min(act.t, s.len)); s.beat(act.t, dt); if (act.t >= s.len) { S.folds[act.id].v = 1; Save.dirty = true; act = null; } } };
    // the tally by the gate and the bench by the lens name what the bigger builds ask for
    if (on) { const say = (id, parts, text) => { const s = stations.find(x => x.id === id); if (!s) return; const was = s.use; s.use = () => { if (!parts.some(p => live[p[0]])) return was(); const n = parts.filter(([, u, it, k]) => S.up[u] || have(it) >= k).length; toast(text(n), 10500); }; };
      say('gateparts', [['gate1', 'g_gate_mortar', 'skycoral', 16], ['gate1', 'g_gate_foot', 'anchorlead', 16], ['gate2', 'g_gate_lock', 'cogstone', 16], ['gate2', 'g_gate_lintel', 'runeslate', 16]], n => `Four marks are cut beside the gate. A sprig and a weight for the pillars: sky coral from the east road and anchor lead from the road down. A cog and a slab for the ring: cogstone from the north road and runeslate from the south. You have what ${n} of the 4 ask for (Great works).`);
      say('lensparts', [['lens1', 'g_lens_blank', 'sunglass', 16], ['lens2', 'g_lens_grind', 'emery', 16], ['lens2', 'g_lens_polish', 'pumice', 16]], n => `Three hollows are worn in the bench. The round one is for the frame: sunglass from the east road. The sharp one and the pitted one are for the grinding: emery from the west and pumice from the south-west. You have what ${n} of the 3 ask for (Great works).`); }

    /* catalog pictures */
    const models = (PV, boot) => ({
      f_sky: () => { const g = new T.Group(), body = new T.Mesh(merge([paint(move(CYL(.23, .34, .62, 12), 0, .3, 0, 0, 0, 0, 1, 1, .82), grad('#2f7f86', '#56b3a6', 0, .62)), paint(move(CYL(.35, .39, .16, 12), 0, 0, 0, 0, 0, 0, 1, 1, .84), C('#276a74')), ...[-1, 1].flatMap(s => [paint(move(new T.CapsuleGeometry(.085, .34, 6, 12), s * .36, .34, 0, 0, 0, s * .35), C('#3f979a')), ...[0, 1, 2, 3, 4, 5, 6].map(i => blob(.05, s * .46 + Math.sin(i * .9) * .08, .1, Math.cos(i * .9) * .09))]), ...[.14, .28, .42].map(y => paint(move(new T.OctahedronGeometry(.045), .12, y, .3 - y * .16), C('#ffb52e'), .9)), ...[...Array(15)].map((_, i) => blob(.085, Math.sin(i * .419) * .26, .6, Math.cos(i * .419) * .23)), ...[...Array(20)].map((_, i) => blob(.075, Math.sin(i * .3142) * .385, -.07, Math.cos(i * .3142) * .33))]), MAT.prop); g.add(body); return [g, .45, .15]; },
      w_forge: () => { const g = new T.Group(), a = previewSrc.smelter.clone(true), b = new T.Mesh(troughGeo(), MAT.prop); a.position.set(0, 0, 0); a.traverse(c => { c.visible = true; }); b.position.set(1.9, 0, .5); g.add(a, b); return [g, .35, .25]; },
      a_veil: () => PV([-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => [new T.BoxGeometry(.2, 1.05 - i * .13, .02), ['#7fe6c8', '#dcfff2', '#4aa6d9', '#dcfff2', '#8f78d0'][i], s * (.24 + i * .2), .55 - i * .03, i * .02, 0, 0, -s * (.12 + i * .13)])).concat([[CYL(.03, .03, 1.1, 6), '#cfe6ff', .55, 1.06, 0, 0, 0, 1.75], [CYL(.03, .03, 1.1, 6), '#cfe6ff', -.55, 1.06, 0, 0, 0, -1.75], [TOR(.17, .035, 6, 20), '#7fe6c8', 0, .5, .16], [ICO(.05), '#fff6c8', 0, .5, .16]]), .35, .1),
      f_last: () => { const a = new T.Mesh(boot('#ff7a2a'), MAT.prop), g = new T.Group(), h = PV([[CYL(.5, .58, .34, 12), '#5b4a63', 0, .17, 0], [CYL(.4, .4, .06, 14), '#3a2a35', 0, .35, 0], ...[0, 1, 2, 3, 4].map(i => [ICO(.11, 1), i % 2 ? '#ff9a3c' : '#ff7a2a', Math.sin(i * 1.26) * .2, .41, Math.cos(i * 1.26) * .2]), [new T.ConeGeometry(.13, .42, 7), '#ffc45e', 0, .6, 0]], 0, 0)[0]; a.position.set(.45, .06, .35); h.position.set(-.4, 0, -.2); g.add(a, h); return [g, .7, .3]; },
    });
    return { on, has, sync, hold, step, models, live, bulk, get meshes() { return { coat, trough, crates }; }, glints, SCENES, play(id) { act = { id, t: 0, done: {} }; }, get act() { return act; } };
  })();

  tick.push((t, dt) => {
    if (!wrapped && typeof step === 'function' && typeof S !== 'undefined' && S) wrap();
    if (!S) return;
    // B on the pad, C on the keyboard
    let b = false; try { let g = null; for (const pd of navigator.getGamepads()) if (pd?.connected && pd.buttons.length >= 10 && (!g || pd.mapping === 'standard')) { g = pd; if (pd.mapping === 'standard') break; } b = !!g && (g.buttons[1].pressed || g.buttons[1].value > .5); } catch { }
    b = b || (typeof keys !== 'undefined' && keys.has('KeyC')); if (b && !dash.prev) tryDash(); dash.prev = b;
    if (state.play && !state.panel) dash.cd = Math.max(0, dash.cd - dt); dashHud();
    chunkStep(dt); twinStep(dt); if (STAR) STAR.step(dt); bellStep(dt); heatStep(dt); fanStep(dt); loopStep(dt); gear.step(dt); more.step(dt); folds.step(t, dt); streakStep(dt); FL.step(t, dt); sparks.step(dt); puffs.step(dt);
    for (const r of rings) { if (r.t > .6) { r.m.visible = false; continue; } r.t += dt; if (r.t < 0) continue; const k = r.t / .6; r.m.visible = true; const sc = .6 + (r.R * 1.1) * (1 - Math.pow(1 - k, 2.4)); r.m.scale.set(sc, sc * 1.5, sc); r.m.material.opacity = .9 * (1 - k * k); }
  });

  /* ----- catalog pictures ----- */
  const boot = col => merge([paint(move(new T.RoundedBoxGeometry(.3, .2, .62, 1, .06), 0, .1, .08), C('#6d4440')), paint(move(CYL(.15, .17, .5, 12), 0, .42, -.08), C('#8d583f')), paint(move(new T.RoundedBoxGeometry(.32, .06, .66, 1, .02), 0, -.02, .08), C(col)), paint(move(TOR(.16, .03, 6, 14), 0, .64, -.08, Math.PI / 2), C('#e0b04e'))]);
  const PV = (parts, around, up) => [new T.Mesh(merge(parts.map(([g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1]) => paint(move(g, x, y, z, rx, ry, rz, sx, sy, sz), C(col)))), MAT.prop), around, up];
  // the builders' gate with one part picked out: 0 mortar joints, 1 lock, 2 lintel, 3 feet
  const gate = k => PV([[new T.BoxGeometry(.34, 1.7, .34), '#8a8496', -.7, .95, 0], [new T.BoxGeometry(.34, 1.7, .34), '#8a8496', .7, .95, 0], [new T.BoxGeometry(2, .3, .4), k === 2 ? '#5b6f9a' : '#8a8496', 0, 1.95, 0], [new T.BoxGeometry(.5, .2, .5), k === 3 ? '#4a4f6a' : '#7a7486', -.7, .1, 0], [new T.BoxGeometry(.5, .2, .5), k === 3 ? '#4a4f6a' : '#7a7486', .7, .1, 0],
    ...(k === 0 ? [.5, .95, 1.4].flatMap(y => [-.7, .7].map(x => [new T.BoxGeometry(.37, .05, .37), '#f08a9a', x, y, 0])) : []), ...(k === 1 ? [[TOR(.17, .045, 6, 18), '#e0b04e', .7, 1.05, .19], [CYL(.07, .07, .08, 10), '#d8c48a', .7, 1.05, .2, Math.PI / 2]] : []), ...(k === 2 ? [-.6, -.2, .2, .6].map(x => [new T.BoxGeometry(.1, .14, .03), '#cfe6ff', x, 1.95, .21]) : []), ...(k === 3 ? [[new T.OctahedronGeometry(.12), '#bcd4f2', 0, .14, .3]] : [])], .5, .35);
  // a return cable: two posts, a sagging line, and a token of where it goes
  const line = (col, token) => PV([[CYL(.07, .09, 1.4, 8), '#6d4440', -.8, .7, 0], [CYL(.07, .09, 1.4, 8), '#6d4440', .8, .7, 0], [new T.BoxGeometry(.44, .08, .44), '#8d583f', -.8, .04, 0], [new T.BoxGeometry(.44, .08, .44), '#8d583f', .8, .04, 0], [TOR(1.6, .02, 6, 26, 1.0472), col, 0, 1.36 + 1.386, 0, 0, 0, -Math.PI / 2 - .5236], [new T.BoxGeometry(.16, .2, .1), '#e0b04e', -.2, 1.02, 0], [token[0], token[1], 0, .32, .55, ...token.slice(5)]], .6, .35);
  const models = {
    a_meteor: () => [new T.Mesh(merge([paint(move(TOR(1, .05, 6, 40), 0, .04, 0, Math.PI / 2), C('#f0dcc0')), paint(move(TOR(.62, .035, 6, 32), 0, .04, 0, Math.PI / 2), C('#e0b04e')), paint(move(new T.ConeGeometry(.2, .9, 14), 0, .75, 0, Math.PI), C('#ffb52e'), 1.2), paint(move(ICO(.2, 1), 0, .28, 0), C('#9aa3b5')), ...[0, 1, 2, 3, 4].map(i => paint(move(ICO(.1, 0), Math.sin(i * 1.26) * .8, .14, Math.cos(i * 1.26) * .8), C('#b98f8a')))]), MAT.prop), .5, .5],
    f_dash: () => [new T.Mesh(merge([boot('#cfe6ff'), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.03, .03, .42 - i * .08), (i - 1) * .13, .12 + i * .14, -.55 - i * .05), C('#e4e8f0')))]), MAT.prop), 1.1, .25],
    f_cloud: () => [new T.Mesh(merge([boot('#f2e6ff'), paint(move(ICO(.22, 1), .05, -.2, .2, 0, 0, 0, 1.3, .6, 1.2), C('#eef2f8')), paint(move(ICO(.17, 1), -.12, -.2, -.1, 0, 0, 0, 1.2, .6, 1.2), C('#eef2f8')), paint(move(ICO(.14, 1), .16, -.2, -.22, 0, 0, 0, 1.2, .6, 1.2), C('#eef2f8'))]), MAT.prop), 1.1, .2],
    // pictures for upgrades that had none (they showed the plain parcel). Small merged models, drawn through the same one-per-frame preview queue.
    t_charge: () => PV([[CYL(.05, .06, 1.5, 8), '#8d583f', 0, .75, 0], [new T.BoxGeometry(.7, .16, .16), '#bcd4f2', .12, 1.45, 0], [new T.ConeGeometry(.09, .34, 8), '#bcd4f2', .62, 1.45, 0, 0, 0, -Math.PI / 2], [TOR(.42, .03, 6, 28), '#e6f0ff', 0, 1.45, 0, Math.PI / 2], [TOR(.7, .022, 6, 34), '#e6f0ff', 0, 1.45, 0, Math.PI / 2], ...[0, 1, 2, 3, 4].map(i => [new T.OctahedronGeometry(.07), '#fff6c8', Math.cos(i * 1.26) * .56, 1.45 + (i % 2) * .12, Math.sin(i * 1.26) * .56])], .9, .3),
    f_climb: () => PV([[new T.RoundedBoxGeometry(.3, .2, .62, 1, .06), '#6d4440', 0, .1, .08], [CYL(.15, .17, .5, 12), '#8d583f', 0, .42, -.08], ...[-.1, 0, .1].map(x => [new T.ConeGeometry(.035, .22, 6), '#c9d2de', x, .06, .46, Math.PI / 2 + .5]), ...[-.1, .1].map(x => [new T.ConeGeometry(.03, .14, 6), '#c9d2de', x, -.07, .1, Math.PI]), [new T.BoxGeometry(.9, .5, .3), '#8a7c8c', 0, .25, .8], [new T.BoxGeometry(.9, .08, .34), '#6fae7a', 0, .54, .8]], 1.1, .25),
    w_sundial: () => PV([[CYL(.7, .8, .22, 20), '#8a8496', 0, .11, 0], [CYL(.62, .62, .06, 28), '#d8c48a', 0, .25, 0], ...[...Array(12)].map((_, i) => [new T.BoxGeometry(.035, .03, i % 3 ? .1 : .18), '#5b4a63', Math.sin(i * .5236) * .5, .29, Math.cos(i * .5236) * .5, 0, i * .5236]), [new T.ConeGeometry(.3, .6, 3), '#e0b04e', 0, .58, -.05, 0, 0, 0, .18, 1, 1], [TOR(.5, .03, 6, 30, Math.PI), '#b9a6d6', 0, .28, 0, 0, 0, 0]], .7, .5),
    w_coralbed: () => PV([[new T.RoundedBoxGeometry(1.5, .22, 1, 1, .05), '#8a8496', 0, .11, 0], [new T.BoxGeometry(1.3, .04, .8), '#7fc6d6', 0, .23, 0], ...[[-.4, 0, .5], [0, .15, .7], [.38, -.1, .42], [-.15, -.22, .35], [.2, .25, .3]].map(([x, z, h], i) => [CYL(.03, .06, h, 6), i % 2 ? '#f08a9a' : '#f2b6a0', x, .25 + h / 2, z]), ...[[-.4, 0, .5], [0, .15, .7], [.38, -.1, .42]].flatMap(([x, z, h]) => [[CYL(.02, .035, .26, 5), '#f08a9a', x + .09, .2 + h, z, 0, 0, -.8], [CYL(.02, .035, .22, 5), '#f2b6a0', x - .08, .16 + h, z, 0, 0, .8], [ICO(.045), '#ffd9d0', x, .27 + h, z]])], .6, .5),
    w_littlesleeper: () => PV([[ICO(.42, 1), '#8a7c8c', 0, .5, 0, 0, 0, 0, 1, .85, .9], [ICO(.24, 1), '#9a8c9c', 0, 1.02, .05], [ICO(.06), '#7fe6c8', -.09, 1.06, .25], [ICO(.06), '#7fe6c8', .09, 1.06, .25], [new T.BoxGeometry(.2, .16, .26), '#5b5f72', -.2, .08, .05], [new T.BoxGeometry(.2, .16, .26), '#5b5f72', .2, .08, .05], [ICO(.13, 1), '#8a7c8c', -.46, .52, .05], [ICO(.13, 1), '#8a7c8c', .46, .52, .05], [new T.OctahedronGeometry(.11), '#bcd4f2', 0, .56, .38], [ICO(.1), '#6fae7a', .1, 1.26, -.02, 0, 0, 0, 1.4, .5, 1.2]], .5, .3),
    g_gate_mortar: () => gate(0), g_gate_lock: () => gate(1), g_gate_lintel: () => gate(2), g_gate_foot: () => gate(3),
    n_mountain: () => line('#8a7c8c', [new T.ConeGeometry(.3, .5, 5), '#6f6478', 1.2, 1.25, 0]), n_orrery: () => line('#d8c48a', [TOR(.24, .03, 6, 22), '#e0b04e', 1.2, 1.3, 0]), n_basin: () => line('#7fc6d6', [CYL(.28, .18, .16, 14), '#8a8496', 1.2, 1.1, 0]),
    n_kettle: () => line('#e6f4ff', [CYL(.2, .24, .3, 12), '#c9d2de', 1.2, 1.15, 0]), n_loom: () => line('#dcfff2', [new T.BoxGeometry(.4, .46, .08), '#b9a6d6', 1.2, 1.25, 0]), n_jaw: () => line('#f2ead8', [TOR(.26, .05, 6, 16, Math.PI), '#f2ead8', 1.2, 1.1, 0]),
    p_float: () => { const g = new T.Group(); [[0, 0, 0], [.55, .32, -.2], [-.5, .5, .15]].forEach(o => { const m = new T.Mesh(FL.geo, MAT.prop); m.position.set(...o); g.add(m); }); return [g, .5, .15]; },
  };
  if (folds.on) Object.assign(models, folds.models(PV, boot));
  if (STAR) for (let i = 1; i < hero.pickLevels.length; i++) models['t_pick' + i] = () => { const g = new T.Group(), m = hero.pickLevels[i].clone(); m.visible = true; m.layers.set(0); m.position.set(0, 0, 0); m.rotation.set(-.8, 0, 0); g.add(m); return [g, 1.9, .2]; }; // laid corner to corner, so the whole pick fits its square
  return { folds, gear, more, earnWings: n => gear.earn(n), wings: { owned: () => gear.owned(), worn: () => (gear.owned().includes(S.plume) ? S.plume : gear.owned()[0] || ''), wear: n => gear.wear(n) }, twin, star: STAR, bell, heat, models, dash, cloud, lance, met, impact, tryDash, get balloons() { return FL.n; }, get block() { return block; }, set block(f) { block = f; } };
})();
