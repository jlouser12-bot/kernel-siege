'use strict';
 
 
 
if (window.SH) SH.end = (() => {
  const Sv = () => SH.bucket('hub'), K = SH.K, h1 = SH.isles.shoal1, h2 = SH.isles.shoal2, mat = MAT.prop;
  const GIFTS = [['n', 'nacre', 'e', 'the Ray run, east'], ['t', 'tidewood', 'a', 'the Reed channel, south-east'], ['c', 'cloudamber', 's', 'the Salvage road, south'], ['b', 'bloomseed', 'v', 'the Vine road, north-east']], NEED = 8;
  const opened = () => !!(S && S.shoal && S.shoal.hub && S.shoal.hub.open);

   
   
  function carved(x, y, z, a) { const cut = (pts, d) => new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), { depth: d, bevelEnabled: false }), w = (cx, cy) => new T.TorusGeometry(.12, .028, 4, 6, Math.PI).translate(cx, cy, .1), pale = C('#f6e8c8'), ry = -a - 1.5708, set = g => g.rotateY(ry).translate(x - Math.cos(a) * .1, y, z - Math.sin(a) * .1);
    const pic = [cut([[-.32, .2], [.32, .2], [.2, .07], [.04, -.02], [-.14, .06]], .05).translate(0, .02, .07), cut([[-.025, .2], [.025, .2], [.025, .3], [.15, .29], [0, .37], [-.15, .29], [-.025, .3]], .05).translate(0, .02, .07), w(-.42, -.2), w(-.14, -.2), w(.14, -.2), w(.42, -.2)].map(g => paint(set(g), pale));
    const wood = [new T.BoxGeometry(1.3, .42, .08).rotateZ(.015).translate(0, .21, .03), new T.BoxGeometry(1.26, .42, .08).rotateZ(-.02).translate(.01, -.22, .03)].map(g => paint(set(g), SH.woodFn));
    const arrow = paint(cut([[-.5, .11], [.42, .11], [.42, .2], [.74, 0], [.42, -.2], [.42, -.11], [-.5, -.11], [-.4, 0]], .07).translate(.1, 0, .1).rotateZ(-.2).rotateY(-a + .7).translate(x, y - .68, z), SH.woodFn);
    return [...pic, ...wood, arrow]; }
  { const a = Math.atan2(h1.z - east.z, h1.x - east.x), R = east.outline(a) - 1.6, lx = Math.cos(a) * R, lz = Math.sin(a) * R, x = east.x + lx, z = east.z + lz, y = east.y + east.local(lx, lz), ry = -a + 1.5708;
    const m = new T.Mesh(merge([paint(move(CYL(.08, .11, 1.9, 6), x, y + .95, z), SH.woodFn), ...(window.HELD && HELD.posts ? carved(x, y + 1.6, z, a) : [paint(move(new T.BoxGeometry(1.5, .5, .08), x, y + 1.6, z, 0, ry, .12), SH.woodFn), paint(move(new T.ConeGeometry(.3, .5, 3), x + Math.cos(a) * .95, y + 1.5, z + Math.sin(a) * .95, 0, ry, -1.5708 - .5), SH.woodFn)]), paint(move(new T.SphereGeometry(.2, 8, 4, 0, 6.283, 0, 1.57), x, y + 1.95, z, 0, 0, 0, 1, .5, 1), K.shell)]), mat); m.castShadow = true; SH.grp.add(m); colliders.push({ x, z, r: .3, y0: y - 1, y1: y + 2 });
    stations.push({ id: 'shsign', name: 'A new signboard', x, z, y, r: 2, hidden: () => !SH.open(), prompt: () => 'Read the signboard', use: () => { S.seen.shoalSign = 1; Save.dirty = true; toast('It points east, and down. Burnt into the wood: "THE SHOALS. Low islands, in the cloud itself. Glide from here and keep the nearest one under your nose. Things live down there. M."', 11000); } }); }

   
  { const a = Math.atan2(h1.z - east.z, h1.x - east.x) + .16, R = east.outline(a) - 1.3, lx = Math.cos(a) * R, lz = Math.sin(a) * R, x = east.x + lx, z = east.z + lz, y = east.y + east.local(lx, lz), H = 17.5;
    const rib = (y0, len, w, ph) => { const g = new T.PlaneGeometry(len, w, 12, 1), p = g.attributes.position; g.translate(len / 2, 0, 0); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / len; p.setY(i, p.getY(i) * (1 - u * .8) - u * u * 1.3); p.setZ(i, Math.sin(u * 7 + ph) * .5 * u); } const b = g.toNonIndexed(), c = b.clone(), q = c.attributes.position; for (let i = 0; i < q.count; i += 3) { const v = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...v); } b.computeVertexNormals(); c.computeVertexNormals(); return move(merge([b, c]), 0, y0, 0); };
    const m = new T.Mesh(merge([paint(move(CYL(.07, .16, H, 7), 0, H / 2, 0), SH.woodFn), paint(move(new T.SphereGeometry(1.9, 14, 5, 0, 6.283, 0, 1.57), 0, H - .1, 0, 0, 0, 0, 1, .8, 1), (v, c) => c.copy(K.shell).lerp(C('#c98797'), clamp(.5 + .5 * Math.sin(Math.atan2(v.z, v.x) * 9)))), paint(rib(H - 1, 8, 1.7, 0), K.pale), paint(rib(H - 3.1, 6.6, 1.5, 2), C('#5f8f9a')), paint(rib(H - 5, 5.2, 1.3, 4), K.pale)]), mat);
    m.position.set(x, y, z); m.castShadow = true; m.name = 'shoalmast'; scene.add(m); colliders.push({ x, z, r: .3, y0: y - 1, y1: y + 3 }); tick.push(t => { const on = !!S && SH.open() && !S.seen.shoal1 && !S.seen.shoal2; m.visible = on; if (on) m.rotation.y = -.5 + Math.sin(t * .35) * .22 + Math.sin(t * 1.3) * .05; }); }

   
   
  let from = false; tick.push(() => { if (S && state.play && hero.grounded) from = SH.inZone(hero.pos.x, hero.pos.z) && hero.pos.y < -20; });
  const lift = (isl, tx, tz, top) => { const a = Math.atan2(tz - isl.z, tx - isl.x), R = isl.outline(a) + 3.2; vents.push(mkVent(isl.x + Math.cos(a) * R, isl.z + Math.sin(a) * R, isl.y - 4, top, () => from && SH.open() && SH.inZone(hero.pos.x, hero.pos.z))); return [isl.x + Math.cos(a) * (R - 5.5), isl.z + Math.sin(a) * (R - 5.5), a]; };
  const [vx, vz] = lift(h1, east.x, east.z, 16);
  for (const k of ['e', 'a', 's', 'v']) lift(SH.isles['shoal' + k + '7'], h1.x, h1.z, k === 'v' || k === 'e' ? -8 : -6);
  SH.board(h1, vx - h1.x, vz - h1.z, 1.2, 'shhome', 'A painted board', 'Painted: a little figure with wings spread, standing on a column of curled lines, and above it an island with a house. Under it: "The cloud breathes out here. Step off the rim into it with your wings open and it will put you back up in the sky. Home is west. M."');
  L6.upgrades('n_cable7', [{ id: 'n_lowline', track: 'network', name: 'Low line', desc: 'A cable from the east isle of home down to the hub of the Shoals, for days when you would rather not fly.', mats: { bronze: 12, iron: 20 }, needs: 'g_beacon2', fx: { lowLine: 1 } }]);
  BASE_STATS.lowLine = 0; L6.cable('lowLine', east, 6, 6, h1, -10, 3, 'Low line');
  Object.assign(SH.NAMES, { shoal1: 'The Shoals. You are standing in the cloud sea, and it is not empty.', shoal2: 'The second hub isle. The Ray run goes east from here, and the Reed channel south-east.' });
  h1.camp = V3(...SH.at(h1, -8, 7));

   
  const CX = 1.5, CZ = -1, [cx, , cz] = SH.at(h1, CX, CZ), DR = 6.4; let cy = -1e9; for (let i = 0; i < 24; i++) for (const r of [0, 3, DR]) cy = Math.max(cy, h1.y + h1.local(CX + Math.cos(i * .262) * r, CZ + Math.sin(i * .262) * r)); cy += .04;
  const cradle = new T.Group(); cradle.position.set(cx, cy, cz); SH.grp.add(cradle); SH.follow(cradle, cradle.position, 240); const PALS = SH.look.PAL, armA = i => i * 1.5708 + .785;
  { const top = (v, c) => { const dx = v.x - cx, dz = v.z - cz, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); if (v.y < cy - .04) { c.set('#8f8672').lerp(C('#d9cfb2'), .5 + .5 * Math.sin((v.y - cy) * 9 + noise(v.x, 0, v.z) * 2)); return; }
      c.set('#e9e2d2').lerp(C('#cfc6b2'), clamp(.5 + noise(v.x * .8, 3, v.z * .8)));
      const spoke = ((a - .785) / 1.5708 % 1 + 1) % 1, near = Math.min(spoke, 1 - spoke) * 1.5708 * r, k = Math.round(((a - .785) / 1.5708 % 4 + 4) % 4) % 4; if (near < .34 && r > 3.9) c.lerp(C(PALS[GIFTS[k][2]][0]), .75);    
      if (Math.abs(r - 5.75) < .2 || Math.abs(r - 4.1) < .12) c.set('#fff6ea'); if (r > 4.4 && r < 5.5 && (a * 8 / TAU2 % 1 + 1) % 1 < .12) c.lerp(C('#ffd9e0'), .6); }, TAU2 = 6.2832;
    const g = new T.CylinderGeometry(DR, DR + .5, 2.4, 40, 1); h1.props.push(paint(move(g, cx, cy - 1.2, cz), top), paint(move(new T.CylinderGeometry(3.7, 4.0, .34, 32), cx, cy + .17, cz), (v, c) => c.set('#d9cfb2').lerp(C('#fff6ea'), clamp((v.y - cy) * 3))));
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU2 + .2; h1.props.push(paint(move(new T.SphereGeometry(1, 9, 5, 0, Math.PI), cx + Math.cos(a) * (DR + .15), cy - .1, cz + Math.sin(a) * (DR + .15), -.35, -a + 1.5708, 0, .62, .7, .12), (v, c) => c.copy(K.shell).lerp(C('#e6a8b6'), clamp(.5 + .5 * Math.sin((v.x + v.z) * 9))))); }
    colliders.push({ x: cx, z: cz, r: 3.9, y0: cy - 1, y1: cy + 5 }); L6.deck({ x: cx, y: cy + .02, z: cz, r: DR - .1, on: true }); }
   
  const valve = sign => { const NU = 14, NA = 34, pos = [], idx = [], P = (u, a, k) => { const r = 1.75 * u * (1 + .05 * Math.cos(a * 13) * u), dome = .62 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, u * .97 + .03))), .75) * (.55 + .45 * Math.cos(a * .8)); pos.push(Math.sin(a) * r, sign * (dome * k + .04 * Math.cos(a * 13) * u * k), Math.cos(a) * r); };
    for (const k of [1, .86]) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NA; j++) P(i / NU, (j / NA - .5) * 3.7, k);
    for (let L = 0; L < 2; L++) for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const o = L * (NU + 1) * (NA + 1), a = o + i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; ((sign > 0) !== (L === 1)) ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = (NU + 1) * (NA + 1); let q = 0;
    return paint(g, (v, c) => { const inner = q++ >= n, a = Math.atan2(v.x, v.z), u = Math.hypot(v.x, v.z) / 1.75, rib = .5 + .5 * Math.cos(a * 13); return inner ? c.set('#fff6ea').lerp(C('#ffc2d2'), clamp(u * u * .9)) : c.set('#f6e3dc').lerp(C('#cf8f9e'), rib * .45 * u).lerp(C('#b46a86'), clamp(Math.sin(u * 16) * .5 - .25) * .5).lerp(C('#fffaf2'), clamp(1 - u * 2.2)); }); };
  const SS = 2.0, shell = new T.Group(); shell.position.set(0, 1.62, -1.75); shell.scale.setScalar(SS); cradle.add(shell); const lower = new T.Mesh(merge([valve(-1), paint(move(CYL(.16, .16, 1.1, 8), 0, 0, -.02, 0, 0, 1.5708), C('#b98a94'))]), mat), lid = new T.Mesh(valve(1), mat); shell.add(lower, lid); lid.castShadow = lower.castShadow = true;
  const pearl = new T.Mesh(paint(ICO(.72, 2), (v, c) => c.set('#fff6dc').lerp(C('#ffc98a'), clamp(.5 - v.y)), .42), mat); pearl.position.set(0, 1.5, 0); pearl.visible = false; cradle.add(pearl);
   
  const arc = t => [6.4 * Math.sin(t * 1.4), 3.4 * (1 - Math.cos(t * 1.75))], heads = {
    e: () => merge([move(new T.ConeGeometry(.9, .22, 4), 0, 0, 0, 0, .785, 0, 1.5, 1, .9), move(new T.ConeGeometry(.07, 1.3, 5), 0, 0, -1.1, -1.5708)]),                          
    a: () => merge([move(TOR(.62, .1, 6, 16), 0, 0, 0), ...[0, 1, 2].map(i => move(CYL(.05, .05, 1.24, 5), 0, 0, 0, 0, 0, i * 1.047))]),                                        
    s: () => merge([move(ICO(.42, 0), 0, 0, 0, 0, 0, 0, 1, 1.5, 1), ...[0, 1, 2].map(i => move(TOR(.62, .035, 4, 14), 0, 0, 0, i * 1.047, i * .5, 0))]),                          
    v: () => merge([move(new T.SphereGeometry(.3, 8, 6), 0, 0, 0), ...[0, 1, 2, 3, 4].map(i => move(new T.SphereGeometry(1, 8, 4, 0, Math.PI), Math.cos(i * 1.257) * .32, .12, Math.sin(i * 1.257) * .32, -.9, -i * 1.257 + 1.5708, 0, .3, .55, .08))]) };    
  const arms = GIFTS.map((g, i) => { const pal = PALS[g[2]], P = [], N = 10, a = armA(i);
    for (let j = 0; j < N; j++) { const [y0, z0] = arc(j / N), [y1, z1] = arc((j + 1) / N), len = Math.hypot(y1 - y0, z1 - z0) + .12, w0 = .62 - j * .042, w1 = .62 - (j + 1) * .042; P.push(move(rough(CYL(w1, w0, len, 8), .05, 1.4, i * 20 + j), 0, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, y1 - y0), 0, 0));
      if (j > 0 && j < N - 1) P.push(move(new T.SphereGeometry(1, 9, 5, 0, Math.PI), 0, (y0 + y1) / 2, (z0 + z1) / 2 - w0 * .7, Math.atan2(z1 - z0, y1 - y0), 1.5708, 0, .75 - j * .04, .5, .07)); }
    const [ty, tz] = arc(1), body = paint(merge(P), (v, c) => { const t = clamp(v.y / 6.3); c.set('#f3e6da').lerp(C(pal[0]), t * .85).lerp(C('#fffaf2'), (.5 + .5 * Math.sin(v.y * 6.5)) * .35); }), head = paint(move(heads[g[2]](), 0, ty + .75, tz + .1), (v, c) => c.set(pal[0]).lerp(C(pal[1]), clamp((v.y - ty) * .8)));
    const grp = new T.Group(); grp.position.set(Math.cos(a) * 4.7, .1, Math.sin(a) * 4.7); grp.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); const m = new T.Mesh(merge([body, head]), mat); m.castShadow = true; grp.add(m); cradle.add(grp);
    const lamp = new T.Mesh(paint(ICO(.3, 1), C(pal[1]), .6), mat); lamp.position.set(0, ty + .75, tz + .1); lamp.visible = false; m.add(lamp); colliders.push({ x: cx + Math.cos(a) * 4.7, z: cz + Math.sin(a) * 4.7, r: .7, y0: cy - 1, y1: cy + 5 }); return { m, lamp, k: -1, ph: i * 1.7 }; });
  const MOTES = 16, motes = new T.InstancedMesh(paint(ICO(.085, 0), C('#fff0c0'), .6), mat, MOTES), om = new T.Matrix4(), oq = new T.Quaternion(), os = V3(1, 1, 1), op = V3(); motes.frustumCulled = false; motes.userData.keep = true; motes.count = 0; cradle.add(motes);
  let lidK = -1, now = 0, skimT = 0, skimOn = 0, flower = 0; const count = () => GIFTS.filter(g => Sv()[g[0]]).length;
  tick.push((t, dt) => { if (!S || !SH.open() || !cradle.visible) return; now += dt; const sv = Sv(), n = count(), want = sv.open ? 1 : n * .09, e = 1 - Math.exp(-.9 * dt); if (lidK < 0) { lidK = want; flower = sv.open ? 1 : 0; } lidK += (want - lidK) * e; flower += ((sv.open ? 1 : 0) - flower) * (1 - Math.exp(-.6 * dt));
    lid.rotation.x = -lidK * 1.2 - (.5 + .5 * Math.sin(now * .9)) * .018 * (1 + n) * (1 - flower); pearl.visible = lidK > .5; pearl.position.set(0, 1.5 + flower * 1.5 + Math.sin(now * 1.2) * .07, -.1); pearl.rotation.y = now * .4;
    arms.forEach((A, i) => { const on = sv[GIFTS[i][0]] ? 1 : 0, tgt = on * .62 + flower * .3; if (A.k < 0) A.k = tgt; A.k += (tgt - A.k) * (1 - Math.exp(-.8 * dt)); A.m.rotation.x = -A.k - Math.sin(now * .5 + A.ph) * .012 * (1 + on * 2); A.lamp.visible = !!on; if (on) A.lamp.scale.setScalar(1 + .12 * Math.sin(now * 2 + A.ph)); });
    const nm = sv.open ? MOTES : n * 3; for (let i = 0; i < nm; i++) { const a = now * (.35 + (i % 3) * .08) + i * 2.4, r = sv.open ? 2.2 + (i % 4) * .7 : 3.2 + (i % 3) * .4, y = sv.open ? 2.4 + (i % 5) * .7 + Math.sin(now * .7 + i) * .4 : 1.2 + (i % 4) * .35 + Math.sin(now * .9 + i) * .2; op.set(Math.cos(a) * r, y, Math.sin(a) * r); om.compose(op, oq, os); motes.setMatrixAt(i, om); } motes.count = nm; if (nm) motes.instanceMatrix.needsUpdate = true; });
  stations.push({ id: 'shcradle', name: 'The Dawn cradle', x: cx, z: cz, y: cy, r: DR + .6, hidden: () => !SH.open(), prompt: () => opened() ? 'Look into the shell' : count() ? `Set another gift (${count()} of 4 set)` : 'Look at the great shell', use: () => { const sv = Sv();
      if (sv.open) { toast('The shell stands open and its four ribs lie back like petals. The pearl in it is warm, and gives a little light, like a window with morning behind it.', 7000); return; }
      const ready = GIFTS.find(g => !sv[g[0]] && SH[{ e: 'ray', a: 'raft', s: 'salvage', v: 'vine' }[g[2]]].done() && have(g[1]) >= NEED);
      if (!ready) { const left = GIFTS.filter(g => !sv[g[0]]); sfx('deny'); toast(count() ? `The shell has not opened. ${left.length === 1 ? 'One rib still holds' : left.length + ' ribs still hold'} it shut. Each wants ${NEED} of what lies at the end of one road: ${left.map(g => ITEMS[g[1]] ? `${ITEMS[g[1]].name.toLowerCase()} (${have(g[1])})` : g[3]).join(', ')}.` : `A shell the size of a boat, shut tight in the grip of four great ribs. Each rib ends in a different shape: a kite with a tail, a wheel, a stone in a cage, a flower. Four roads leave this hub: ${GIFTS.map(g => g[3]).join('; ')}. At the foot of each rib is a hollow that would hold ${NEED} of something you have not found yet.`, 13000); return; }
      take(ready[1], NEED); sv[ready[0]] = 1; Save.tick('big'); UI.bump(); sfx('build'); sfx('ding', .8 + count() * .12, .9);
      if (count() < 4) { L6.moment({ id: 'sh_g' + ready[0], x: cx, y: cy + 3.2, z: cz, back: 14, up: 5, secs: 5.5 }); toast(`You pour ${NEED} ${ITEMS[ready[1]].name.toLowerCase()} into the hollow. The rib above it lets go, leans back, and a lamp wakes at its tip. The shell shifts like something turning over in its sleep. ${4 - count()} to go.`, 9000); return; }
      sv.open = 1; S.stats.shoalsDone = 1; Save.tick('big'); } });
   
  { let wait = 1.6; tick.push((t, dt) => { if (!S || !opened() || (S.plumes && S.plumes.dawn) || typeof feats === 'undefined' || !feats.earnWings || state.panel) return; if ((wait -= dt) > 0) return; wait = 1.6; sfx('fanfare'); feats.earnWings('dawn'); L6.moment({ id: 'sh_dawn', x: cx, y: cy + 3.6, z: cz, back: 16, up: 6.5, secs: 11 }); toast('The last rib lets go. The shell opens like a day beginning, and the four ribs lie back round it like petals. Your wings take the colour of it, root to tip: Dawn wings. Over the Shoals, open them low above the cloud and the cloud itself will hold you up.', 15000); }); }

   
  const SKIM = 14, FLOOR = -36.2; const dawn = () => !!(S && S.plumes && S.plumes.dawn && S.plume === 'dawn');
   
  const WN = 48, wake = new T.InstancedMesh(paint(rough(ICO(.5, 1), .25, 1.4, 5), (v, c) => c.set('#ffffff').lerp(C('#ffd9b0'), clamp(.5 - v.y)), .25), mat, WN), wq = [], wm = new T.Matrix4(), wQ = new T.Quaternion(), wS = V3(), wP = V3(), UPY = V3(0, 1, 0); wake.frustumCulled = false; wake.userData.keep = true; wake.count = 0; wake.castShadow = false; SH.grp.add(wake); let wakeOn = 0, wakeT = 0;
  tick.push((t, dt) => { if (!wq.length && !wakeOn) { wake.count = 0; return; } const p = hero.pos; if (wakeOn && (wakeT -= dt) <= 0) { wakeT = .045; const s = Math.sin(hero.yaw), c = Math.cos(hero.yaw); for (const sd of [-1, 1]) { const x = p.x + c * sd * 2.9 - s * .9, z = p.z - s * sd * 2.9 - c * .9; wq.push({ x, z, y: p.y + .1, a: 0, r: hero.yaw }); } while (wq.length > WN) wq.shift(); } wakeOn = 0;
    let n = 0; for (const q of wq) { q.a += dt; const k = q.a / 1.05; if (k >= 1) continue; wP.set(q.x, q.y - k * 1.6, q.z); const w = (.22 + k * .5) * (1 - k * k); wS.set(w, w * .55, w * 4.2); wQ.setFromAxisAngle(UPY, q.r); wm.compose(wP, wQ, wS); wake.setMatrixAt(n++, wm); } while (wq.length && wq[0].a > 1.3) wq.shift(); wake.count = n; wake.instanceMatrix.needsUpdate = true; });
  tick.push((t, dt) => { if (!S || !SH.open() || !state.play) return; const p = hero.pos; if (hero.grounded) { skimT = 0; skimOn = 0; return; }
    const can = dawn() && hero.glide > .6 && SH.inZone(p.x, p.z) && p.y < FLOOR + 6 && skimT < SKIM && !state.zip && !state.ride; skimOn += ((can ? 1 : 0) - skimOn) * (1 - Math.exp(-4 * dt)); if (!can) return; if (p.y < FLOOR + 1.2) skimT += dt;
    const fade = clamp((SKIM - skimT) / 2.5); if (p.y < FLOOR) { p.y += (FLOOR - p.y) * (1 - Math.exp(-3 * dt)) * fade; if (hero.vel.y < 0) hero.vel.y *= 1 - fade; } else if (p.y < FLOOR + 1.2 && hero.vel.y < 0) hero.vel.y *= 1 - fade * clamp((FLOOR + 1.2 - p.y) / 1.2);
     
    wakeOn = 1;
    if (!Sv().skimTold) { Sv().skimTold = 1; Save.dirty = true; toast('The cloud is holding you up. It will for about a quarter of a minute at a time, anywhere over the Shoals; land, and it will again.', 8000); } });

   
  { let put = false; tick.push(() => { if (put || !window.QOL_ROADS || !S) return; put = true; const any = k => { const b = S.shoal && S.shoal[k]; return !!b && Object.keys(b).some(q => b[q]); }, fin = k => !!(S.shoal && S.shoal[k] && S.shoal[k].done);
    QOL_ROADS.push({ sky: 'The Shoals', name: 'East, the Ray run', started: () => any('e'), done: () => fin('e') }, { sky: 'The Shoals', name: 'South-east, the Reed channel', started: () => any('a'), done: () => fin('a') }, { sky: 'The Shoals', name: 'South, the Salvage road', started: () => any('s'), done: () => fin('s') }, { sky: 'The Shoals', name: 'North-east, the Vine road', started: () => any('v'), done: () => fin('v') }); }); }
  SH.plant(); SH.bake();
  return { GIFTS, NEED, opened, count, get skim() { return skimOn; } };
})();

 


if (window.SH) { let was = false, told = 0; tick.push(dt => { told -= dt; if (!S || !state.ride || typeof griffin === 'undefined') { was = false; return; } const r = griffin.ride, p = hero.pos; if (!r || r.air || p.y > -24 || !SH.inZone(p.x, p.z)) { was = false; return; }
  r.fc = Math.max(r.fc || 0, .3); let flap = typeof keys !== 'undefined' && keys.has('Space'); try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) if (gp && gp.buttons.length >= 8) { const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5); flap = flap || b(7) || b(0); break; } } catch (e) { }
  if (flap && !was && told <= 0) { told = 8; toast(`${(S.griffin && S.griffin.name) || 'Your griffin'} will not fly down here: the cloud lies too close under its wings. It will carry you on foot.`, 6000); } was = flap; }); }
 
if (window.SH) { let put = false; tick.push(() => { if (put || !S) return; put = true; for (const s of stations) if (/^sh/.test(s.id || '') && SH.inZone(s.x, s.z) && !s._afoot) { s._afoot = 1; const u = s.use; s.use = function () { try { if (state.ride && typeof griffin !== 'undefined' && griffin.endRide) griffin.endRide(); } catch (e) { } return u.apply(this, arguments); }; } }); }
