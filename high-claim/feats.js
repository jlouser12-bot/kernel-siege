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
const FEAT = {
  burstTier: 5, burstRange: 45,            // how far the streaking pieces will chase him
  arcTier: 6, arcRange: 9, arcCount: 2, arcHit: 1,
  lanceTier: 7, lanceRange: 14, lanceEvery: .34, lanceHit: .6,
  meteorVy: 12, meteorMin: 4, meteorMax: 8, meteorHit: 2,   // ring radius grows with the speed of the dive
  dashSpeed: 30, dashTime: .2, dashCool: 2.5,                // about 6 m, level
  cloudTime: 1.1,                                            // seconds of running on air (stat cloudRun)
  floatPer: 5, floatMax: 6,                                  // pieces per balloon, balloons shown
  upgrades: [
    { after: 'a_balloon', u: { id: 'a_meteor', track: 'air', name: 'Meteor landing', desc: 'Weighted wing roots and a sunstone striker under each heel. Come out of a falcon dive onto the ground and the landing sends out a shock ring that cracks every rock around you. The faster the dive, the wider the ring.', mats: { steel: 6, sunstone: 3 }, needs: 'a_glider1', fx: { meteor: 1 } } },
    { after: 'f_storm', u: { id: 'f_dash', track: 'foot', name: 'Gale step', desc: 'A wind bladder in each heel. Press B for a sudden burst of speed the way you are heading, on the ground or in the air. It never lifts you, but it will carry you across a gap. Ready again in a couple of seconds.', mats: { steel: 4, skyglass: 3 }, needs: 'f_gust', fx: { dash: 1 } } },
    { after: 'f_wind', u: { id: 'f_cloud', track: 'foot', name: 'Cloud treads', desc: 'Soles of cloudsteel so light the air holds them. Run flat out off an edge and you keep running on nothing for a moment, a puff of cloud under every step. Jump from the last one.', mats: { cloudsteel: 4, heart: 3 }, needs: 'f_dash', fx: { cloudRun: 1.1 } } },
    { after: 'p_pack6', u: { id: 'p_float', track: 'pack', name: 'Float line', desc: 'A reel of little sunstone balloons, each with a net. When your pack is full, the next 30 pieces ride behind you on a line in the sky.', mats: { stormsilver: 6, sunstone: 3 }, needs: 'p_pack4', fx: { floatLine: 30 } } },
  ],
  pickNotes: {
    t_pick5: ' Vein burst: the blow that breaks a rock throws its pieces into the air, and they fly to your pack by themselves. Every later pick does this too.',
    t_pick6: ' Arcs: when a rock breaks, the charge jumps to the two nearest rocks and cracks into them as well. Every later pick does this too.',
    t_pick7: ' The lance: hold the trigger with no rock in reach and the prism throws a beam that cuts a rock up to fourteen paces away.',
  },
};
const feats = (() => {
  Object.assign(BASE_STATS, { meteor: 0, dash: 0, cloudRun: 0, floatLine: 0 });
  for (const { after, u } of FEAT.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === after); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); }
  for (const id in FEAT.pickNotes) { const u = UPGRADES.find(x => x.id === id); if (u && !u.desc.includes(FEAT.pickNotes[id].trim().slice(0, 12))) u.desc += FEAT.pickNotes[id]; }
  const q = V3(), q2 = V3(), dummy = new T.Object3D(), seen = k => { if (S.seen[k]) return true; S.seen[k] = 1; Save.dirty = true; return false; };
  const busy = () => !state.play || state.panel || state.zip || state.skiff || state.falling || state.launch || state.grapple || state.ride;

  /* ----- sparks and puffs: two small instanced pools, one draw call each. Kept dim and small: no glare ----- */
  function pool(N, geo, mat) {
    const m = new T.InstancedMesh(geo, mat, N), P = Array.from({ length: N }, () => ({ life: 0, max: 1, p: V3(), v: V3(), s: 1, g: 0, grow: 0 })); let next = 0;
    m.frustumCulled = false; m.count = N; m.instanceMatrix.setUsage(T.DynamicDrawUsage); dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < N; i++) { m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, C('#ffffff')); } scene.add(m);
    return { m, add(p, v, life, s, col, g = 0, grow = 0) { const a = P[next]; a.p.copy(p); a.v.copy(v); a.life = a.max = life; a.s = s; a.g = g; a.grow = grow; if (col) m.setColorAt(next, col); m.instanceColor.needsUpdate = true; next = (next + 1) % N; },
      step(dt) { let any = false; for (let i = 0; i < N; i++) { const a = P[i]; if (a.life <= 0) continue; any = true; a.life -= dt; a.v.y -= a.g * dt; a.p.addScaledVector(a.v, dt); const k = Math.max(0, a.life / a.max); dummy.position.copy(a.p); dummy.scale.setScalar(a.life <= 0 ? 0 : a.s * (a.grow ? (1 + a.grow * (1 - k)) * Math.min(1, k * 2.2) : k)); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } if (any || m.userData.was) m.instanceMatrix.needsUpdate = true; m.userData.was = any; } };
  }
  const sparks = pool(520, new T.OctahedronGeometry(.075, 0), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }));
  const puffs = pool(110, merge([move(ICO(.3, 1), 0, 0, 0, 0, 0, 0, 1, .62, 1), move(ICO(.22, 1), .27, -.03, .1, 0, 0, 0, 1, .62, 1), move(ICO(.2, 1), -.25, -.02, -.12, 0, 0, 0, 1, .62, 1), move(ICO(.17, 1), .02, .02, -.27, 0, 0, 0, 1, .62, 1)]), new T.MeshLambertMaterial({ color: '#ffffff' })); // solid little cloud lumps that swell and shrink away: crisp, never a haze
  const COL = { sun: C('#f2b85a'), storm: C('#bcd4f2'), prism: C('#f0b4dc'), white: C('#e4e8f0'), dust: C('#e6ddd4'), rock: C('#8f7f86'), cloud: C('#eef2f8') };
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

  /* ----- pick signatures: vein burst and arcs, hung on the breaking blow ----- */
  const arcs = [0, 1, 2].map(() => ({ r: ribbon(19, '#e6f0ff', 1, 2.6), h: ribbon(19, '#8fb8f5', .45), t: 9, a: V3(), b: V3(), n: null, hit: false })); let arcing = false; const ARCT = .42;
  function arcFrom(n) {
    const near = nodes.filter(m => m !== n && canBreak(m) && Math.abs(m.y - n.y) < 5 && Math.hypot(m.x - n.x, m.z - n.z) - m.r < FEAT.arcRange).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z)).slice(0, FEAT.arcCount);
    near.forEach((m, i) => { const A = arcs.find(a => a.t > ARCT) || arcs[i]; A.t = 0; A.hit = false; A.n = m; A.a.set(n.x, n.y + .8 * n.size, n.z); A.b.set(m.x, m.y + .7 * m.size, m.z); });
    if (near.length) { sfx('blast', 2.2, .35); if (!seen('featArc')) toast('Arcs. The storm in your pick jumps to the nearest rocks whenever one breaks.', 6500); }
  }
  const hit0 = hitNode;
  hitNode = function (n, mult = 1) {
    const was = n.alive, c0 = chunks.length; hit0(n, mult); if (!was || n.alive || !S) return;
    if (ST.pickTier >= FEAT.burstTier) { let k = 0; for (let i = c0; i < chunks.length; i++) { const c = chunks[i]; if (c.debris) continue; c.fly = 1; c.m.scale.setScalar(1.35); c.v.set((Math.random() - .5) * 3.4, 8.5 + Math.random() * 3.5, (Math.random() - .5) * 3.4); k++; }
      for (let i = 0; i < 26; i++) sparks.add(q.set(n.x, n.y + .8 * n.size, n.z), rv(3.5, 7), .5 + Math.random() * .4, 1.5, itemCol(n.d.item), 14);
      if (k && !seen('featBurst')) toast('Vein burst. The breaking blow throws the pieces up, and they find their own way to your pack.', 6500); }
    if (ST.pickTier >= FEAT.arcTier && !arcing) arcFrom(n);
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
      if (!A.hit && A.t > .07) { A.hit = true; if (A.n && canBreak(A.n) && packRoom() > 0) { arcing = true; try { hitNode(A.n, FEAT.arcHit); } finally { arcing = false; } } } }
  }

  /* ----- the lance: the trigger with nothing in reach cuts at range ----- */
  const beam = ribbon(2, '#f6c8e6', .85), core = ribbon(2, '#fff0fa', .95, 2.4), lance = { n: null, t: 0, on: 0 };
  const mine0 = updateMining;
  updateMining = function (dt, wantMine) {
    let act = mine0(dt, wantMine), n = null;
    if (!act && wantMine && !mining.target && hero.grounded && ST.pickTier >= FEAT.lanceTier && !busy()) {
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
    for (const m of nodes) { if (!canBreak(m) || Math.abs(m.y - p.y) > 4) continue; const d = Math.hypot(m.x - p.x, m.z - p.z) - m.r; if (d > R || packRoom() <= 0) continue; hitNode(m, FEAT.meteorHit * (1 - .5 * Math.max(0, d) / R)); n++; }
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
    if (!ST.dash || busy() || dash.cd > 0 || dash.t > 0 || (typeof launchers !== 'undefined' && launchers.aim) || nearestStation()?.id === 'bench') return false;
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
      // cloud treads
      const hs = Math.hypot(v.x, v.z);
      if (onCloud) {
        if (v.y > 2) { cloud.t = 0; hero.grounded = false; }                         // he jumped off the cloud
        else { cloud.t -= dt; const g = groundAt(p.x, p.z, cloud.y + .5);
          if (g > cloud.y - .4) { cloud.t = 0; hero.grounded = false; p.y = Math.max(p.y, cloud.y); }        // real ground again: let the normal landing take over
          else if (cloud.t <= 0 || hs < 4.5) { cloud.t = 0; hero.grounded = false; p.y = cloud.y; v.y = 0; }
          else { p.y = cloud.y; v.y = 0; hero.grounded = true; const sN = Math.floor(hero.phase / Math.PI); if (sN !== cloud.stepN) { cloud.stepN = sN; puffs.add(q.set(p.x, p.y - .05, p.z), q2.set(-v.x * .08, .25, -v.z * .08), .9, .85, COL.cloud, 0, 1.5); sfx('step', 1.6, .5); } } }
      } else if (ST.cloudRun && wasG && !hero.grounded && !cloud.used && v.y <= 0 && v.y > -2.5 && hs > 6.4 * ST.speed && groundAt(p.x, p.z, p.y + .6) < p.y - 2.5) {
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
  tick.push((t, dt) => {
    if (!wrapped && typeof step === 'function' && typeof S !== 'undefined' && S) wrap();
    if (!S) return;
    // B on the pad, C on the keyboard
    let b = false; try { let g = null; for (const pd of navigator.getGamepads()) if (pd?.connected && pd.buttons.length >= 10 && (!g || pd.mapping === 'standard')) { g = pd; if (pd.mapping === 'standard') break; } b = !!g && (g.buttons[1].pressed || g.buttons[1].value > .5); } catch { }
    b = b || (typeof keys !== 'undefined' && keys.has('KeyC')); if (b && !dash.prev) tryDash(); dash.prev = b;
    if (state.play && !state.panel) dash.cd = Math.max(0, dash.cd - dt); dashHud();
    chunkStep(dt); streakStep(dt); FL.step(t, dt); sparks.step(dt); puffs.step(dt);
    for (const r of rings) { if (r.t > .6) { r.m.visible = false; continue; } r.t += dt; if (r.t < 0) continue; const k = r.t / .6; r.m.visible = true; const sc = .6 + (r.R * 1.1) * (1 - Math.pow(1 - k, 2.4)); r.m.scale.set(sc, sc * 1.5, sc); r.m.material.opacity = .9 * (1 - k * k); }
  });

  /* ----- catalog pictures ----- */
  const boot = col => merge([paint(move(new T.RoundedBoxGeometry(.3, .2, .62, 1, .06), 0, .1, .08), C('#6d4440')), paint(move(CYL(.15, .17, .5, 12), 0, .42, -.08), C('#8d583f')), paint(move(new T.RoundedBoxGeometry(.32, .06, .66, 1, .02), 0, -.02, .08), C(col)), paint(move(TOR(.16, .03, 6, 14), 0, .64, -.08, Math.PI / 2), C('#e0b04e'))]);
  const models = {
    a_meteor: () => [new T.Mesh(merge([paint(move(TOR(1, .05, 6, 40), 0, .04, 0, Math.PI / 2), C('#f0dcc0')), paint(move(TOR(.62, .035, 6, 32), 0, .04, 0, Math.PI / 2), C('#e0b04e')), paint(move(new T.ConeGeometry(.2, .9, 14), 0, .75, 0, Math.PI), C('#ffb52e'), 1.2), paint(move(ICO(.2, 1), 0, .28, 0), C('#9aa3b5')), ...[0, 1, 2, 3, 4].map(i => paint(move(ICO(.1, 0), Math.sin(i * 1.26) * .8, .14, Math.cos(i * 1.26) * .8), C('#b98f8a')))]), MAT.prop), .5, .5],
    f_dash: () => [new T.Mesh(merge([boot('#cfe6ff'), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.03, .03, .42 - i * .08), (i - 1) * .13, .12 + i * .14, -.55 - i * .05), C('#e4e8f0')))]), MAT.prop), 1.1, .25],
    f_cloud: () => [new T.Mesh(merge([boot('#f2e6ff'), paint(move(ICO(.22, 1), .05, -.2, .2, 0, 0, 0, 1.3, .6, 1.2), C('#eef2f8')), paint(move(ICO(.17, 1), -.12, -.2, -.1, 0, 0, 0, 1.2, .6, 1.2), C('#eef2f8')), paint(move(ICO(.14, 1), .16, -.2, -.22, 0, 0, 0, 1.2, .6, 1.2), C('#eef2f8'))]), MAT.prop), 1.1, .2],
    p_float: () => { const g = new T.Group(); [[0, 0, 0], [.55, .32, -.2], [-.5, .5, .15]].forEach(o => { const m = new T.Mesh(FL.geo, MAT.prop); m.position.set(...o); g.add(m); }); return [g, .5, .15]; },
  };
  return { models, dash, cloud, lance, met, impact, tryDash, get balloons() { return FL.n; } };
})();
