/* ---------- bounce drums: launchers you build on the spot, set down and aim yourself ----------
   Loaded after game.js and before main.js. Everything lives in this file; the hooks elsewhere are listed in LAUNCH-HOOKS.md.
   Josh's rule (2026-12-29): an upgrade must not link two islands for him. He builds a drum on the island where he stands,
   aims it, and where he lands depends on his aim. So:
     - the workbench only teaches the craft (stat drumPower = how hard a drum throws, in m/s). No drum and no link comes with it.
     - Pack menu, "Build a bounce drum here": a see-through drum stands a step in front of him and turns with the view.
       Looking round sets the direction, looking up or down sets the tilt; a dotted line shows the throw and a ring where it
       comes down. A builds it there (materials are taken). B cancels.
     - X at a standing drum lifts it: aim again or walk it somewhere else, A sets it down (free), B takes it apart (materials back).
     - stepping on a drum throws you along exactly the line that was shown. A bad aim is a fall, like any other fall.
     - landing on another drum bounces you on, so a chain can be laid across a wide gap.
     - jump in mid-air opens the wings and leaves the throw; the normal glide rules apply from there (no climbing).
   Reach is set only by drumPower, the tilt limits and maxRise below: that is the mobility budget for drums. */
const DRUM = {
  cost: { steel: 2, stormsilver: 1 },   // per drum (pack and stockpile count, as for the builder's kit); all of it comes back to the pack when a drum is taken apart
  max: 10,                              // drums standing at once
  tiltMin: 30, tiltMax: 82,             // degrees above level
  maxRise: 16,                          // a drum will not be set where its throw would land more than this far above it
  gravity: 20,                          // while thrown
  upgrades: [                           // the craft, learned at the workbench; placed after `after` in the Network tab
    { id: 'n_drum1', track: 'network', name: 'Drum-maker\'s kit', desc: 'Hide, hoops and springs, and the knack of using them. Lets you build bounce drums wherever you stand (pack menu): set one down, aim it, and it throws you. Each drum takes 2 steel and 1 stormsilver, and you get them back when you take it apart.', mats: { stormsilver: 4, steel: 6 }, fx: { drumPower: 30 } },
    { id: 'n_drum2', track: 'network', name: 'Coiled drum springs', desc: 'Stormsilver coils under the hide. Every drum you build throws harder and further.', mats: { stormsilver: 10, cloudsteel: 3, prism: 2 }, needs: 'n_drum1', fx: { drumPower: 34 } },
  ], after: 'n_cable4',
};
/* ---------- wind bellows: an updraft you set down yourself (Josh, 2026-12-29: "gadgets that create an uplift") ----------
   Same placing as the drum (pack menu, ghost in front, A builds, B cancels, X lifts it again). A bellows blows a narrow column of
   rising air straight up from where it stands; it is added to the game's own `vents`, so riding it is exactly riding a natural updraft:
   jump in, open the wings, and it carries you to the top of the column and no further.
   The mobility budget is the column height (stat ventLift, metres). The smallest step from one sky up to the next is 24 m, so the
   heights below let him climb back up within a sky and cross wide gaps, but never reach the next sky from the one below. */
const VENT = {
  cost: { steel: 2, stormsilver: 2 }, max: 4, r: 3,
  upgrades: [
    { id: 'a_vent1', track: 'air', name: 'Wind bellows', desc: 'A brass bellows that blows a column of rising air. Lets you set wind bellows down wherever you stand (pack menu): jump into the column and open your wings, and it carries you 10 m up. Each takes 2 steel and 2 stormsilver, and you get them back when you take it apart. Four can stand at once.', mats: { stormsilver: 6, steel: 6 }, needs: 'a_glider1', fx: { ventLift: 10 } },
    { id: 'a_vent2', track: 'air', name: 'Stormsilver bellows', desc: 'A stormsilver throat that blows harder. Every wind bellows carries you 16 m up.', mats: { stormsilver: 10, cloudsteel: 4, prism: 2 }, needs: 'a_vent1', fx: { ventLift: 16 } },
  ], after: 'a_balloon',
};
const launchers = (() => {
  const BN = typeof BOUNCE !== 'undefined' && BOUNCE; // bounce.js: the hide gives, the drum rocks, rings of air (looks only)
  const G = DRUM.gravity, PR = 1.25, TOP = .62, HEAD = .5, RAD = Math.PI / 180, q = V3();
  const wood = '#8d583f', dark = '#6d4440', brass = '#e0b04e', hide = '#f2dcbc';
  for (const K of [DRUM, VENT]) for (const u of K.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === (u.needs && K.upgrades.some(d => d.id === u.needs) ? u.needs : K.after)); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); }

  /* ----- the model: a tripod base and a head (hoop, hide, arrow) that tilts toward the throw ----- */
  const headGeo = (() => { const P = [];
    P.push(paint(move(TOR(PR, .11, 8, 26), 0, 0, 0, Math.PI / 2), C(brass))); P.push(paint(move(CYL(PR + .02, PR - .12, .34, 22, 1, true), 0, -.19, 0), C(wood))); P.push(paint(move(new T.CircleGeometry(PR - .1, 22), 0, -.36, 0, Math.PI / 2), C(dark)));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P.push(paint(move(ICO(.07, 0), Math.sin(a) * (PR + .02), .03, Math.cos(a) * (PR + .02)), C(brass))); }
    return merge(P); })();
  const skinGeo = (() => { const sh = new T.Shape(); [[0, -.82], [.62, -.05], [.2, -.05], [.2, .72], [-.2, .72], [-.2, -.05], [-.62, -.05]].forEach(([x, y], k) => k ? sh.lineTo(x, y) : sh.moveTo(x, y)); // the arrow says which way it throws: a shape, not a colour
    return merge([paint(move(new T.CircleGeometry(PR - .08, 28), 0, 0, 0, -Math.PI / 2), (v, c) => c.copy(C(Math.hypot(v.x, v.z) > PR - .3 ? '#cfa97c' : hide))), paint(move(new T.RingGeometry(PR - .42, PR - .34, 28), 0, .012, 0, -Math.PI / 2), C('#3b7f86')), paint(move(new T.ShapeGeometry(sh), 0, .012, 0, -Math.PI / 2), C('#3b7f86'))]); })();
  const baseGeo = (() => { const P = []; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; P.push(paint(move(CYL(.07, .1, .8, 6), Math.sin(a) * .62, .3, Math.cos(a) * .62, Math.cos(a) * .5, 0, -Math.sin(a) * .5), C(dark))); }
    P.push(paint(move(CYL(.16, .2, .3, 8), 0, .52, 0), C(dark))); P.push(paint(move(CYL(.07, .07, 1.5, 6), 0, .62, 0, 0, 0, Math.PI / 2), C(brass))); // the hinge the head tips on
    P.push(paint(move(CYL(.04, .06, 2.6, 5), -PR - .45, 1.3, 0), C(dark))); P.push(paint(move(new T.ConeGeometry(.3, .8, 3), -PR - .45, 2.4, .4, Math.PI / 2), C('#e2664f'))); P.push(paint(move(ICO(.1, 0), -PR - .45, 2.68, 0), C('#ffc45e'), 1.2)); // a pennant so a drum can be found from far off
    return merge(P); })();
  /* with bounce the hide hollows, so what stands inside the barrel stops under its floor */ if (BN) { const p = baseGeo.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < PR && Math.hypot(p.getX(i), p.getZ(i)) < PR && p.getY(i) < .9) p.setY(i, p.getY(i) * .34); BN.made(skinGeo); }
  const ghostMat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .45, depthWrite: false, fog: false });
  function model(ghost) { const g = new T.Group(), head = new T.Group(), mat = ghost ? ghostMat : MAT.prop; head.position.y = HEAD;
    const b = new T.Mesh(baseGeo, mat), h = new T.Mesh(headGeo, mat), skin = new T.Mesh(skinGeo, mat); skin.position.y = TOP - HEAD; h.position.y = TOP - HEAD; head.add(h, skin); g.add(b, head);
    if (!ghost) { b.castShadow = h.castShadow = true; skin.receiveShadow = true; } return { g, head, skin }; }
  const pose = (m, d) => { m.g.position.set(d.x, d.y, d.z); m.g.rotation.y = d.yaw; m.head.rotation.x = (90 - d.tilt) * RAD * .8; if (BN && m !== ghost) BN.own(m, d); }; // the head shows most of the tilt

  /* ----- the throw: one formula for the preview and the real thing ----- */
  const power = () => ST.drumPower || 0;
  const feet = d => q.set(d.x, d.y + TOP, d.z);
  const fixed = []; // drums other files stand up at set places (roads.js): { x, y, z, yaw, tilt, pw }, thrown from like any other, never lifted
  const vel = (d, out, pw = d.pw || power()) => { const e = d.tilt * RAD; return out.set(Math.sin(d.yaw) * Math.cos(e) * pw, Math.sin(e) * pw, Math.cos(d.yaw) * Math.cos(e) * pw); };
  const at = (h, t, out) => out.set(h.x + h.vx * t, h.y + h.vy * t - .5 * G * t * t, h.z + h.vz * t);
  const drums = () => S.drums || (S.drums = []);
  const winds = () => S.vents || (S.vents = []); // wind bellows: [{x,y,z}]
  // follow a throw until it comes down on ground or on another drum, runs into an island's flank, or drops out of the sky
  function trace(h, skip, each) { const p = V3(); let py = h.y;
    for (let t = .05; t < 9; t += .05) { at(h, t, p); const vy = h.vy - G * t; if (each) each(p, t);
      if (vy < 0) for (const d of drums()) if (d !== skip && Math.hypot(p.x - d.x, p.z - d.z) < PR && p.y <= d.y + TOP + .1 && py >= d.y + TOP - .4) return { t, p, drum: d };
      const g = groundAt(p.x, p.z, p.y + 60); if (g > -1000 && p.y <= g) { if (vy < 0 && py >= g - .9) return { t, p: p.setY(g), ground: true }; if (g - p.y > 1.2) return { t, p, wall: true }; }
      if (p.y < h.y - 90) return { t, p, lost: true }; py = p.y; }
    return { t: 9, p, lost: true }; }

  /* ----- standing drums ----- */
  const built = []; let sig = '', aim = null; // aim: { d: the drum being aimed, moved: true when an existing drum was lifted, ok, land }
  function sync() { const s = JSON.stringify(drums()); if (s === sig) return; sig = s;
    while (built.length > drums().length) { const b = built.pop(); scene.remove(b.g); stations.splice(stations.indexOf(b.st), 1); }
    drums().forEach((d, i) => { let b = built[i]; if (!b) { b = built[i] = model(false); b.dip = 0; b.dipV = 0; scene.add(b.g);
        b.st = { id: 'drum', name: 'Bounce drum', x: 0, z: 0, y: 0, r: 3.1, hidden: () => !!aim || !power(), prompt: () => 'Lift the drum to re-aim or move it', use: () => lift(b.d) }; stations.push(b.st); }
      b.d = d; b.st.x = d.x; b.st.z = d.z; b.st.y = d.y; pose(b, d); }); }
  const costText = (K = DRUM) => Object.keys(K.cost).map(k => `${K.cost[k]} ${ITEMS[k].name.toLowerCase().replace(' bar', '')}`).join(' and ');
  const sendHint = () => skiff.can() ? `  ${state.pad ? 'X' : 'F'}: have the barge bring enough for three ·` : ' ';
  function send() { if (!aim || aim.moved) return; const K = aim.kind === 'vent' ? VENT : DRUM; if (canPay(K)) return; if (!skiff.can()) return toast('A cargo barge could bring that out to you (Air tab at the workbench).', 5000); if (skiff.request(K.cost, K === VENT ? 'wind bellows' : 'drum', K === VENT ? 'wind bellows' : 'drums')) cancelQuiet(); }
  const canPay = (K = DRUM) => Object.keys(K.cost).every(k => have(k) >= K.cost[k]);

  /* ----- wind bellows: the model, the standing ones, their columns of wind ----- */
  const belGeo = (() => { const P = [paint(move(CYL(.78, .92, .5, 16), 0, .25, 0), C(wood)), paint(move(TOR(.86, .07, 8, 24), 0, .5, 0, Math.PI / 2), C(brass)), paint(move(TOR(.93, .06, 8, 24), 0, .06, 0, Math.PI / 2), C(dark)), paint(move(CYL(1.02, .58, .5, 18), 0, .78, 0), C(brass)), paint(move(new T.CircleGeometry(.9, 20), 0, 1.035, 0, -Math.PI / 2), C('#3a2a33'))];
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; P.push(paint(move(new T.BoxGeometry(.5, .34, .62), Math.sin(a) * 1.02, .22, Math.cos(a) * 1.02, 0, a, 0), C(dark))); P.push(paint(move(new T.BoxGeometry(.56, .05, .68), Math.sin(a) * 1.02, .41, Math.cos(a) * 1.02, 0, a, 0), C(hide))); } // three leather bellows round the barrel
    return merge(P); })();
  const fanGeo = merge([0, 1, 2, 3].map(i => paint(move(move(new T.BoxGeometry(.66, .03, .24), .4, 0, 0, .4, 0, 0), 0, 0, 0, 0, i * 1.5708, 0), C(hide))).concat([paint(ICO(.13, 0), C(brass))]));
  function bellows(ghost) { const g = new T.Group(), mat = ghost ? ghostMat : MAT.prop, b = new T.Mesh(belGeo, mat), fan = new T.Mesh(fanGeo, mat); fan.position.y = 1.12; g.add(b, fan); if (!ghost) b.castShadow = true; return { g, fan }; }
  const windMat = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }), NW = 7;
  const builtV = []; let sigV = '';
  function syncV() { const L = winds(), up = ST.ventLift || 0, s = JSON.stringify(L) + up; if (s === sigV) return; sigV = s;
    while (builtV.length > L.length) { const b = builtV.pop(); scene.remove(b.g, b.foot, ...b.sw); stations.splice(stations.indexOf(b.st), 1); vents.splice(vents.indexOf(b.v), 1); }
    L.forEach((d, i) => { let b = builtV[i]; if (!b) { b = builtV[i] = bellows(false); scene.add(b.g); b.sw = Array.from({ length: NW }, () => { const m = new T.Mesh(ventGeo, windMat); m.frustumCulled = false; scene.add(m); return m; }); b.foot = new T.Mesh(ventFoot, windMat); scene.add(b.foot);
        b.v = { x: 0, z: 0, y0: 0, y1: 0, r: VENT.r, gate: () => !!ST.ventLift, seen: 1, built: true }; vents.push(b.v); // the game's own updraft rule does the lifting (main.js)
        b.st = { id: 'bellows', name: 'Wind bellows', x: 0, z: 0, y: 0, r: 2.7, hidden: () => !!aim || !ST.ventLift, prompt: () => 'Lift the bellows to move it', use: () => liftV(b.d) }; stations.push(b.st); }
      b.d = d; b.g.position.set(d.x, d.y, d.z); b.st.x = b.v.x = d.x; b.st.z = b.v.z = d.z; b.st.y = d.y; b.v.y0 = d.y + 1; b.v.y1 = d.y + up; }); }
  function windStep(t) { for (const b of builtV) { const d = b.d, y0 = d.y + 1.1, y1 = b.v.y1; b.fan.rotation.y = t * 11; b.foot.position.set(d.x, y0 + .15, d.z); b.foot.rotation.y = -t * .5; const fs = 2.5 + Math.sin(t * 1.3) * .2; b.foot.scale.set(fs, 1, fs);
      for (let i = 0; i < NW; i++) { const m = b.sw[i], f = (t * .3 + i / NW) % 1, fade = smooth(0, .12, f) * (1 - smooth(.8, 1, f)); m.visible = fade > .02; if (!m.visible) continue;
        m.position.set(d.x, lerp(y0, y1, f), d.z); const sc = (1 + Math.sin(f * 3.14) * 1.1 + (i % 3) * .3) * (.5 + .5 * fade); m.scale.set(sc, (1.6 + (i % 2) * .8) * fade, sc); m.rotation.y = t * (1.5 + (i % 3) * .3) + i * 2.4; } } }

  /* ----- building and aiming ----- */
  const ghostV = bellows(true); ghostV.g.visible = false; ghostV.g.traverse(o => { o.renderOrder = 4; }); scene.add(ghostV.g);
  const ghost = model(true); ghost.g.visible = false; ghost.g.traverse(o => { o.renderOrder = 4; }); scene.add(ghost.g);
  const SEGS = 180, segGeo = new T.CylinderGeometry(1, 1, 1, 6, 1, true), arcMat = (c, o) => new T.MeshBasicMaterial({ color: c, fog: false, depthTest: false, transparent: true, opacity: o });
  const arcIn = new T.InstancedMesh(segGeo, arcMat('#ffffff', 1), SEGS), arcOut = new T.InstancedMesh(segGeo, arcMat('#1d1630', .9), SEGS); for (const m of [arcIn, arcOut]) { m.frustumCulled = false; m.visible = false; m.userData.keep = true; scene.add(m); } arcIn.renderOrder = 6; arcOut.renderOrder = 5;
  const dotMesh = { set visible(v) { if (!v) arcIn.visible = arcOut.visible = false; } };
  const PTS = Array.from({ length: SEGS + 1 }, () => V3()), aQ = new T.Quaternion(), aS = V3(), aM = V3(), aD = V3(), aUp = V3(0, 1, 0), aMx = new T.Matrix4(); let nPts = 0;
  // the throw as a bold line: collect the path, then draw it as a white tube with a dark edge so it reads against sky, cloud and rock alike. A throw that fails is drawn broken into dashes.
  function arcTrace(d, skip) { const f = feet(d), h = { x: f.x, y: f.y, z: f.z }, v = vel(d, V3()); h.vx = v.x; h.vy = v.y; h.vz = v.z; nPts = 0; PTS[nPts++].set(f.x, f.y, f.z); const land = trace(h, skip, pt => { if (nPts <= SEGS) PTS[nPts++].copy(pt); }); if (land && land.ground && nPts > 0) PTS[nPts - 1].copy(land.p); return land; }
  function arcDraw(dashed) { let n = 0; for (let i = 0; i < nPts - 1; i++) { if (dashed && i % 6 > 2) continue; const a = PTS[i], b = PTS[i + 1]; aD.subVectors(b, a); const len = aD.length(); if (len < 1e-4) continue; aM.addVectors(a, b).multiplyScalar(.5); aQ.setFromUnitVectors(aUp, aD.multiplyScalar(1 / len)); const r = .075 * Math.max(.2, camera.position.distanceTo(aM) / 10);
      aMx.compose(aM, aQ, aS.set(r, len * 1.04, r)); arcIn.setMatrixAt(n, aMx); aMx.compose(aM, aQ, aS.set(r * 2, len * 1.04, r * 2)); arcOut.setMatrixAt(n, aMx); n++; }
    arcIn.count = arcOut.count = n; arcIn.instanceMatrix.needsUpdate = arcOut.instanceMatrix.needsUpdate = true; arcIn.visible = arcOut.visible = n > 0; }
  const ring = new T.Mesh(new T.TorusGeometry(1.1, .09, 6, 28), new T.MeshBasicMaterial({ color: '#ffffff', fog: false, depthTest: false, transparent: true, opacity: .95 })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 6; ring.visible = false; scene.add(ring); { const disc = new T.Mesh(new T.CircleGeometry(1.0, 24), arcMat('#ffffff', .35)); disc.renderOrder = 5; ring.add(disc); const edge = new T.Mesh(new T.TorusGeometry(1.1, .2, 6, 28), arcMat('#1d1630', .9)); edge.renderOrder = 5; ring.add(edge); const dot = new T.Mesh(new T.CircleGeometry(.28, 12), arcMat('#1d1630', .95)); dot.renderOrder = 6; ring.add(dot); }
  const cross = new T.Mesh(merge([move(new T.BoxGeometry(1.6, .14, .14), 0, 0, 0, 0, 0, Math.PI / 4), move(new T.BoxGeometry(1.6, .14, .14), 0, 0, 0, 0, 0, -Math.PI / 4)]), ring.material); cross.renderOrder = 6; cross.visible = false; scene.add(cross);
  const beam = new T.Mesh(new T.CylinderGeometry(.06, .06, 8, 5), ring.material); beam.renderOrder = 6; beam.visible = false; scene.add(beam); // a tall marker over the landing ring, so it can be found at a distance
  const hint = document.createElement('div'); hint.id = 'drumHint'; hint.style.cssText = 'position:absolute;right:5vw;bottom:24vh;width:min(27vw,21em);text-align:left;line-height:1.35;font-size:1.1em;background:#2a1f3dd0;border-radius:1.2em;padding:.45em 1.2em;display:none'; document.getElementById('ui').appendChild(hint);
  const say = t => { if (hint.textContent !== t) hint.textContent = t; hint.style.display = t ? '' : 'none'; };
  const M4 = new T.Matrix4();
  function aimVent() { // a bellows needs no aim: it stands a step ahead, and the preview shows how high its wind reaches
    const d = aim.d, p = hero.pos, fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw), x = p.x + fx * 2.6 - fz * 1.6, z = p.z + fz * 2.6 + fx * 1.6, g = groundAt(x, z, p.y + 1.6), up = ST.ventLift; d.x = x; d.z = z; d.y = g > -1000 ? g : p.y;
    const room = hero.grounded && g > -1000 && Math.abs(g - p.y) < 1.5 && [[.9, 0], [-.9, 0], [0, .9], [0, -.9]].every(o => Math.abs(groundAt(x + o[0], z + o[1], g + 1.5) - g) < .8) && !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1 && g < c.y1 && g > c.y0 - 2) && !drums().some(o => Math.hypot(o.x - x, o.z - z) < 3) && !winds().some(o => Math.hypot(o.x - x, o.z - z) < 4);
    aim.ok = room; ghostMat.opacity = room ? .5 : .2; ghostV.g.position.set(d.x, d.y, d.z); ghostV.g.visible = true; dotMesh.visible = cross.visible = false;
    ring.visible = beam.visible = room; if (room) { ring.position.set(d.x, d.y + up, d.z); ring.scale.setScalar(VENT.r / 1.1); beam.position.set(d.x, d.y + up / 2, d.z); beam.scale.set(1, up / 8, 1); }
    const K = state.pad ? ['A', 'B'] : ['Space', 'Q'], pay = aim.moved || canPay(VENT);
    say(!room ? `No room for a bellows here. Stand on open, level ground.  ${K[1]}: ${aim.moved ? 'take it apart' : 'cancel'}`
      : !pay ? `A wind bellows takes ${costText(VENT)}. You do not have that yet.${sendHint()} ${K[1]}: cancel`
      : `Its wind lifts you ${up} m, as high as the ring. Jump in and open your wings to ride it.  ${K[0]}: ${aim.moved ? 'set it down' : 'build it here (' + costText(VENT) + ')'} · ${K[1]}: ${aim.moved ? 'take it apart' : 'cancel'}`); }
  function aimStep() { if (aim.kind === 'vent') return aimVent();
    const d = aim.d, p = hero.pos, fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw); // the way the camera looks
    d.yaw = Math.atan2(fx, fz); { const pw = power(), rMax = pw * pw / G, rMin = rMax * Math.sin(2 * DRUM.tiltMax * RAD), want = lerp(rMin, rMax, clamp((state.camPitch + .45) / 1.1, 0, 1)); d.tilt = Math.round((90 - .5 * Math.asin(clamp(want / rMax, 0, 1)) / RAD) * 10) / 10; } // looking up or down picks how FAR the throw goes, evenly; the drum takes the high arc that reaches it // look up (camera low) for a steep throw, down for a flat one
    let x = 0, z = 0, g = 0, room = false; const fits = () => hero.grounded && g > -1000 && Math.abs(g - p.y) < 1.5 && [[.9, 0], [-.9, 0], [0, .9], [0, -.9]].every(o => Math.abs(groundAt(x + o[0], z + o[1], g + 1.5) - g) < .8) && !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1 && g < c.y1 && g > c.y0 - 2) && !drums().some(o => Math.hypot(o.x - x, o.z - z) < 3) && !winds().some(o => Math.hypot(o.x - x, o.z - z) < 3);
    for (const [fw, sd] of [[2.3, 1.5], [1.3, 1.5], [.2, 1.7], [-1, 1.6], [.2, -1.7], [-1.8, 0]]) { x = p.x + fx * fw - fz * sd; z = p.z + fz * fw + fx * sd; g = groundAt(x, z, p.y + 1.6); if ((room = fits())) break; } if (!room) { x = p.x + fx * 2.3 - fz * 1.5; z = p.z + fz * 2.3 + fx * 1.5; g = groundAt(x, z, p.y + 1.6); } d.x = x; d.z = z; d.y = g > -1000 ? g : p.y;
    pose(ghost, d); ghost.g.visible = true;
    const land = room ? arcTrace(d, null) : null; aim.land = land; if (!room) nPts = 0;
    const high = !!land && (land.ground || land.drum) && land.p.y - d.y > DRUM.maxRise; aim.ok = room && !high; ghostMat.opacity = aim.ok ? .5 : .2; arcDraw(!(land && !high && (land.ground || land.drum)));
    ring.visible = !!land && !high && (land.ground || !!land.drum); cross.visible = !!land && !ring.visible; if (land) { const mk = ring.visible ? ring : cross, sc = Math.max(1, camera.position.distanceTo(land.p) / 14); mk.position.copy(land.p).y += .25; mk.scale.setScalar(sc); if (cross.visible) cross.quaternion.copy(camera.quaternion); beam.visible = ring.visible; beam.position.copy(land.p).y += 4 * sc; beam.scale.set(sc, sc, sc); } else beam.visible = false;
    const K = state.pad ? ['A', 'B'] : ['Space', 'Q'], pay = aim.moved || canPay();
    say(!room ? `No room for a drum here. Stand on open, level ground.  ${K[1]}: ${aim.moved ? 'take it apart' : 'cancel'}`
      : high ? `Too high: a drum cannot throw you up onto that ledge. Aim lower.  ${K[1]}: ${aim.moved ? 'take it apart' : 'cancel'}`
      : !pay ? `A drum takes ${costText()}. You do not have that yet.${sendHint()} ${K[1]}: cancel`
      : `${land.drum ? '✓ GOOD: lands on your other drum.' : land.ground ? '✓ GOOD LANDING, ' + Math.round(Math.hypot(land.p.x - d.x, land.p.z - d.z)) + ' m away. The ring is where you come down.' : land.wall ? '✕ MISS: this throw hits the rock face. Tilt it up.' : '✕ MISS: this throw lands nowhere. Look up or down to change the tilt.'} Tilt ${d.tilt}°.  ${K[0]}: ${aim.moved ? 'set it down' : 'build it here (' + costText() + ')'} · ${K[1]}: ${aim.moved ? 'take it apart' : 'cancel'}`);
  }
  const endAim = () => { aim = null; ring.scale.setScalar(1); beam.scale.set(1, 1, 1); ghostV.g.visible = ghost.g.visible = dotMesh.visible = ring.visible = cross.visible = beam.visible = false; say(''); };
  function beginV() { // from the pack menu
    if (!ST.ventLift) return false; if (!hero.grounded) { toast('Stand on the ground to set a bellows down.'); return false; } if (winds().length >= VENT.max) { toast(`You have ${VENT.max} wind bellows standing. Lift one and take it apart first.`, 4000); return false; }
    aim = { kind: 'vent', d: { x: 0, y: 0, z: 0 }, moved: false }; sfx('ui');
    if (!S.seen.ventAim) { S.seen.ventAim = 1; Save.dirty = true; toast('Setting down a wind bellows. It stands a step in front of you, to your right; the tall marker shows how high its wind will carry you.', 9000); } return true; }
  function liftV(d) { const i = winds().indexOf(d); if (i < 0 || aim) return; winds().splice(i, 1); aim = { kind: 'vent', d: { ...d }, moved: true }; sfx('pick'); }
  function begin() { // from the pack menu
    if (!power()) return false; if (!hero.grounded) { toast('Stand on the ground to build a drum.'); return false; } if (drums().length >= DRUM.max) { toast(`You have ${DRUM.max} drums standing. Lift one and take it apart first.`, 4000); return false; }
    aim = { d: { x: 0, y: 0, z: 0, yaw: 0, tilt: 45 }, moved: false }; sfx('ui');
    if (!S.seen.drumAim) { S.seen.drumAim = 1; Save.dirty = true; toast('Building a drum. It turns with your view: look where you want to go, and look up or down to tilt it. The dotted line is the throw.', 9000); } return true; }
  function lift(d) { const i = drums().indexOf(d); if (i < 0 || aim) return; drums().splice(i, 1); aim = { d: { ...d }, moved: true }; sfx('pick'); }
  function confirm() { if (!aim) return; if (!aim.ok) return sfx('ui', .6);
    if (aim.kind === 'vent') { if (!aim.moved) { if (!canPay(VENT)) { sfx('ui', .6); return toast(`A wind bellows takes ${costText(VENT)}.`); } for (const k in VENT.cost) take(k, VENT.cost[k]); S.stats.bellows = (S.stats.bellows || 0) + 1; }
      const d = aim.d, r = n => Math.round(n * 100) / 100; winds().push({ x: r(d.x), y: r(d.y), z: r(d.z) }); endAim(); sfx('drop'); Save.tick(true); UI.bump(); return; }
    if (!aim.moved) { if (!canPay()) { sfx('ui', .6); return toast(`A drum takes ${costText()}.`); } for (const k in DRUM.cost) take(k, DRUM.cost[k]); S.stats.drums = (S.stats.drums || 0) + 1; }
    const d = aim.d, r = n => Math.round(n * 100) / 100; drums().push({ x: r(d.x), y: r(d.y), z: r(d.z), yaw: r(d.yaw), tilt: d.tilt }); endAim(); sfx('drop'); boing(1.2, .7); Save.tick(true); UI.bump(); }
  function cancel() { if (!aim) return; const K = aim.kind === 'vent' ? VENT : DRUM; if (aim.moved) { for (const k in K.cost) give(S.pack, k, K.cost[k]); toast(`${K === VENT ? 'Bellows' : 'Drum'} taken apart: ${costText(K)} back in your pack.`); Save.tick(true); UI.bump(); } endAim(); sfx('pick', .8); }
  const cancelQuiet = () => { if (aim && aim.moved) (aim.kind === 'vent' ? winds() : drums()).push(aim.d); endAim(); }; // a menu opened or he fell: a lifted drum goes back down where it is
  let pA = true, pB = true;
  function input() { // only while aiming: A builds or sets down, B cancels or takes apart. Jumping is held off meanwhile.
    let a = keys.has('Space'), b = keys.has('KeyQ'); try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons.length >= 10) { a = a || g.buttons[0].pressed; b = b || g.buttons[1].pressed; } } catch (e) {}
    if (!aim) { pA = pB = true; return; } jumpHeld = true; jumpBuf = 0; // the game's own jump sees the button as already held
    if (!state.play || state.panel || state.falling || state.zip || state.skiff) { cancelQuiet(); pA = a; pB = b; return; }
    if (a && !pA) confirm(); else if (b && !pB) cancel(); pA = a; pB = b; }
  // the pack menu row (hook in ui.js): launchers.packRow(() => this.close())
  const packRow = close => ({ img: 'n_drum1', html: 'Build a bounce drum here', sub: `Set it down, aim it, and it throws you. Takes ${costText()}. ${drums().length} of ${DRUM.max} standing.`, act: () => { close(); begin(); pA = pB = true; } });

  const ventRow = close => ({ img: 'a_vent1', html: 'Set a wind bellows here', sub: `It blows a column of air that lifts you ${ST.ventLift} m when you open your wings in it. Takes ${costText(VENT)}. ${winds().length} of ${VENT.max} standing.`, act: () => { close(); beginV(); pA = pB = true; } });
  function boing(f = 1, v = 1) { try { if (!S?.settings.sound || !actx || actx.state !== 'running') return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150 * f, t); o.frequency.exponentialRampToValueAtTime(420 * f, t + .16); o.frequency.exponentialRampToValueAtTime(260 * f, t + .4); g.gain.setValueAtTime(.16 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .5); } catch (e) {} }

  /* ----- being thrown ----- */
  function start(d) { state.launch = { d, wind: BN ? BN.wait : .2, h: null, t: 0, flip: 0, n: 0 }; hero.vel.set(0, 0, 0); const b = built[drums().indexOf(d)]; if (BN) BN.hit(d, state.launch); else if (b) b.dipV = -3.2; sfx('drop', .8, .7);
    if (!S.seen.drum) { S.seen.drum = 1; Save.dirty = true; toast('Thrown! Hold jump as you hit a drum for a flip. Press jump in mid-air to open your wings and leave the throw.', 8000); } }
  let wasHeld = false, cool = null, showing = false;
  function fly(dt, held) { // called from main.js step() in place of normal movement while state.launch is set
    const z = state.launch, p = hero.pos, v = hero.vel, pressed = held && !wasHeld; wasHeld = held; hero.grounded = false; hero.glide = 0; hero.wantGlide = false;
    if (z.wind > 0) { const d = z.d, f = feet(d), b = built[drums().indexOf(d)]; z.wind -= dt; p.x = lerp(p.x, f.x, 1 - Math.exp(-18 * dt)); p.z = lerp(p.z, f.z, 1 - Math.exp(-18 * dt)); p.y = f.y + (b ? b.dip : 0); if (BN) BN.feet(d, z, p, f); hero.grounded = true; v.set(0, 0, 0);
      let dy = d.yaw - hero.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hero.yaw += dy * (1 - Math.exp(-16 * dt));
      if (z.wind <= 0) { vel(d, v); z.h = { x: f.x, y: f.y, z: f.z, vx: v.x, vy: v.y, vz: v.z }; z.t = 0; z.end = trace(z.h, d); if (BN) BN.go(d, z); else if (b) b.dipV = 7; hero.squashV = 5; z.n++; boing(1 + .12 * (z.n - 1)); z.flip = held ? 1e-4 : 0; z.spins = z.end.t > 2.2 ? 2 : 1; }
      return; }
    const h = z.h, e = z.end; z.t += dt;
    if (pressed && p.y > h.y + DRUM.maxRise) z.want = 1; if (!held) z.want = 0;
    if ((pressed || z.want) && ST.glide && z.t > .3 && z.t < e.t - .25 && p.y <= h.y + DRUM.maxRise) { /* wings open only below the height a drum may lift him, so a throw cannot be used to climb to the next sky */ v.set(h.vx, Math.min(h.vy - G * z.t, 2), h.vz); state.launch = null; hero.flipX = 0; airJumps = 0; coyote = 0; jumpBuf = 0; jumpHeld = true; hero.wantGlide = true; return; } // wings out: the ordinary glide takes over and may not climb
    const t = Math.min(z.t, e.t); at(h, t, p); v.set(h.vx, h.vy - G * t, h.vz); hero.yaw = Math.atan2(h.vx, h.vz);
    if (z.flip) { z.flip = Math.min(1, z.t / (e.t * .8)); hero.flipX = smooth(0, 1, z.flip) * 6.2832 * z.spins; } else hero.flipX = 0;
    if (z.t < e.t) return; hero.flipX = 0;
    if (e.drum && drums().includes(e.drum)) { const b = built[drums().indexOf(e.drum)]; if (b && !BN) b.dipV = -5; z.d = e.drum; z.wind = BN ? BN.chain : .09; if (BN) BN.hit(z.d, z); z.h = null; hero.squashV = -4; return; } // on to the next drum
    state.launch = null; airJumps = 0;
    if (e.ground) { p.copy(e.p); v.set(h.vx * .35, 0, h.vz * .35); hero.grounded = true; hero.squashV = -5; sfx('drop', .7); cool = z.d; if ([[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(o => Math.abs(groundAt(p.x + o[0], p.z + o[1], p.y + 2) - p.y) < 1.6)) { safe.copy(p); lastCamp = p.clone(); } Save.dirty = true; }
    else if (e.wall) v.set(-h.vx * .15, Math.min(v.y, 0), -h.vz * .15); // hit the rock face: drop away from it
  }
  tick.push((t, dt) => { if (!S) return; sync(); syncV(); windStep(t); input(); if (aim) aimStep();
    built.forEach(b => { b.dipV += (-b.dip * 190 - b.dipV * 9) * dt; b.dip = clamp(b.dip + b.dipV * dt, -.42, .3); b.skin.position.y = TOP - HEAD + b.dip; const k = 1 + b.dip * .25; b.skin.scale.set(k, 1, k); });
    if (BN) BN.step(t, dt);
    if (showing && !aim && (state.launch || !state.play || state.panel || state.falling || state.zip || state.skiff)) { showing = false; arcIn.visible = arcOut.visible = ring.visible = cross.visible = beam.visible = false; }
    if (state.launch || aim || !state.play || state.panel || state.falling || state.zip || state.skiff ) return; const p = hero.pos;
    { let nd = null, bd = 4.6; for (const d of drums().concat(fixed)) { const q2 = Math.hypot(p.x - d.x, p.z - d.z); if (q2 < bd && Math.abs(p.y - d.y) < 4) { bd = q2; nd = d; } } if (nd) { const land = arcTrace(nd, nd), good = !!land && (land.ground || !!land.drum); arcDraw(!good); ring.visible = beam.visible = good; cross.visible = !!land && !good; if (land) { const mk = good ? ring : cross, sc = Math.max(1, camera.position.distanceTo(land.p) / 14); mk.position.copy(land.p).y += .25; mk.scale.setScalar(sc); if (!good) cross.quaternion.copy(camera.quaternion); beam.position.copy(land.p).y += 4 * sc; beam.scale.set(sc, sc, sc); } showing = true; } else if (showing) { showing = false; arcIn.visible = arcOut.visible = ring.visible = cross.visible = beam.visible = false; } }
    if (cool && ((!drums().includes(cool) && !fixed.includes(cool)) || Math.hypot(p.x - cool.x, p.z - cool.z) > PR + .9)) cool = null;
    for (const d of drums().concat(fixed)) if (d !== cool && Math.hypot(p.x - d.x, p.z - d.z) < PR - .1 && p.y > d.y - .3 && p.y < d.y + TOP + .7 && hero.vel.y <= .5) { start(d); break; }
  });
  // a somersault for a well-timed bounce: turn the whole figure about its middle after the usual animation has posed it
  const anim = hero.animate; hero.flipX = 0;
  hero.animate = function (t, dt) { anim.call(hero, t, dt); if (!hero.flipX) return; const r = hero.root, a = hero.flipX, cy = .95; r.rotation.order = 'YXZ'; r.rotation.x = a; r.position.set(hero.pos.x - Math.sin(hero.yaw) * Math.sin(a) * cy, hero.pos.y + cy - Math.cos(a) * cy, hero.pos.z - Math.cos(hero.yaw) * Math.sin(a) * cy); r.updateMatrixWorld(true); };
  tick.push(() => { if (!hero.flipX && hero.root.rotation.x) hero.root.rotation.x = 0; });
  return { fixed, fly, begin, beginV, lift, liftV, confirm, cancel, send, packRow, ventRow, winds, trace, vel, model, pose, drums, get aim() { return aim; } };
})();
