'use strict';
// far.js: THE FAR LIGHT. One island a long way out to the south-east, higher than anything but the summit, with a dark lighthouse on it.
// It is there from the first minute and can be seen from home, winking once in a while. Nothing leads to it. The only way there is a glide
// from the very top of the sky on the best wings (about 770 m; storm wings arrive about 7 m above the rim, his trimmed wings about 12 m, cloud-silk wings clip the cliff, lesser wings fall well short; measured with work/ff.js), so reaching it is the
// proof that he can really fly. What he finds: lightglass (found nowhere else), the lighthouse to relight (seen from every island afterwards),
// a line home once it burns, and a keeper's lamp for his pack.
// Load after ruins.js (uses L6.item, L6.upgrades, L6.node, L6.cable). Save: S.seen.far1, S.far = {}. Ids: lightglass (item and rock),
// g_farlight (farLight), n_farline (farLine), p_keeper (keeperLamp). Never rename.
const farLight = (() => {
  const isl = makeIsland({ x: 600, y: 270, z: 400, R: 20, depth: 36, detail: 26, seed: 777, hill: .32, warm: .1 }); ISLES.far1 = isl; isl.solo = true; /* gadget files that hand out goals per island skip a solo island */ isl.group.traverse(q => { if (q.isMesh) q.castShadow = false; });
  const at = (lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  const grp = new T.Group(), near = new T.Group(); near.userData.farNear = 1; scene.add(grp, near);   // grp: seen from anywhere (the tower). near: only when he is close.
  const white = C('#f3ecd6'), red = C('#d8433a'), stone = C('#8f8797'), stoneD = C('#5e566b'), wood = C('#8d583f'), woodD = C('#6d4440'), brass = C('#e0b04e'), dark = C('#2a2c3a'), glass = C('#bfe9ff'), slate = C('#56698c');
  const G = g => { if (!g.attributes.glow) g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
  const P = [], N = [];   // far parts, near parts

  /* ---- the lighthouse: on the north knoll, 19 m to the lamp ---- */
  const [tx, ty, tz] = at(-3, -7), H = 15;
  P.push(paint(move(CYL(3.3, 3.7, 1.2, 12), tx, ty + .5, tz), (v, c) => c.copy(stoneD).lerp(stone, clamp((v.y - ty) / 1.2))));
  for (let b = 0; b < 5; b++) { const r0 = lerp(2.5, 1.45, b / 5), r1 = lerp(2.5, 1.45, (b + 1) / 5), col = b % 2 ? white : red; P.push(paint(move(new T.CylinderGeometry(r1, r0, H / 5, 18, 1), tx, ty + 1.1 + H / 5 * (b + .5), tz), (v, c) => c.copy(col).multiplyScalar(.82 + .2 * clamp((v.y - ty) / H)))); if (b) P.push(paint(move(TOR(r0 + .02, .05, 5, 20), tx, ty + 1.1 + H / 5 * b, tz, 1.5708), stoneD)); }
  P.push(paint(move(CYL(2.25, 1.55, .35, 14), tx, ty + 1.1 + H + .15, tz), stoneD), paint(move(TOR(2.2, .05, 6, 22), tx, ty + 1.1 + H + 1.15, tz, 1.5708), brass));
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; P.push(paint(move(CYL(.035, .035, .9, 4), tx + Math.cos(a) * 2.2, ty + 1.1 + H + .75, tz + Math.sin(a) * 2.2), brass)); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P.push(paint(move(CYL(.05, .05, 2.3, 4), tx + Math.cos(a) * 1.25, ty + 1.1 + H + 1.45, tz + Math.sin(a) * 1.25), dark)); }
  P.push(paint(move(CYL(1.3, 1.3, .12, 12), tx, ty + 1.1 + H + .36, tz), dark), paint(move(new T.ConeGeometry(1.7, 1.5, 12), tx, ty + 1.1 + H + 3.35, tz), slate), paint(move(ICO(.2, 1), tx, ty + 1.1 + H + 4.2, tz), brass));
  P.push(paint(move(new T.BoxGeometry(1.1, 2.1, .3), tx + 1.1, ty + 2, tz + 2.25, 0, .45, 0), woodD)); for (const h of [5, 9, 13]) P.push(paint(move(new T.BoxGeometry(.5, .8, .2), tx + Math.cos(h) * (2.35 - h * .06), ty + 1.1 + h, tz + Math.sin(h) * (2.35 - h * .06), 0, -h + 1.57, 0), dark));
  colliders.push({ x: tx, z: tz, r: 2.9, y0: ty - 2, y1: ty + H + 6 });
  const lampY = ty + 1.1 + H + 1.5, lamp = new T.Mesh(G(paint(ICO(.62, 2), C('#fff2c2'), 1)), MAT.prop); lamp.position.set(tx, lampY, tz); grp.add(lamp);
  const glint = new T.Mesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0, fog: false, depthWrite: false, blending: T.AdditiveBlending })); glint.position.copy(lamp.position); grp.add(glint);
  const beamG = new T.ConeGeometry(9, 150, 14, 1, true).rotateZ(Math.PI / 2).translate(75, 0, 0), beamM = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: .1, fog: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const beams = new T.Group(); beams.position.copy(lamp.position); for (const s of [0, Math.PI]) { const b = new T.Mesh(beamG, beamM); b.rotation.y = s; beams.add(b); } beams.visible = false; grp.add(beams);

  /* ---- the keeper's cottage, wall, boat on its davits, bench and telescope (with HELD.farlook, farlook.js builds all of this instead) ---- */
  const OLD = !farLook;
  if (OLD) {
  { const [x, y, z] = at(7, 3); N.push(paint(move(new T.BoxGeometry(4.2, 2.3, 3.2), x, y + 1.15, z, 0, .5, 0), (v, c) => c.copy(white).multiplyScalar(.72 + .2 * clamp((v.y - y) / 2.3))), paint(move(new T.CylinderGeometry(.02, 2.55, 1.7, 4, 1), x, y + 3.15, z, 0, .5 + .785, 0, 1.18, 1, .92), red), paint(move(new T.BoxGeometry(.6, 1.5, .6), x - 1.1, y + 3.4, z + .5), stone), paint(move(new T.BoxGeometry(.8, 1.5, .1), x + 1.75, y + .75, z - .95, 0, .5, 0), woodD), paint(move(new T.BoxGeometry(.7, .6, .08), x + .55, y + 1.3, z - 1.62, 0, .5, 0), glass, .5));
    colliders.push({ x, z, r: 2.5, y0: y - 1, y1: y + 4 }); }
  for (let i = 0; i < 16; i++) { const a = 2.1 + i * .16, r = 16.5, [x, y, z] = at(Math.cos(a) * r, Math.sin(a) * r); if (y < isl.y - 50) continue; N.push(paint(move(rough(new T.BoxGeometry(2.5, .8 + (i % 3) * .15, .6), .12, 1.5, i), x, y + .35, z, 0, -a + 1.57, 0), (v, c) => c.copy(stoneD).lerp(stone, clamp((v.y - y) * 1.3)))); }
  { const [x, y, z] = at(13, -6); for (const s of [-1, 1]) N.push(paint(move(CYL(.07, .09, 2.6, 5), x + s * 1.3, y + 1.3, z), woodD), paint(move(CYL(.05, .05, 1.2, 5), x + s * 1.3, y + 2.5, z + .5, 1.2, 0, 0), woodD), paint(move(CYL(.012, .012, 1.1, 3), x + s * 1.3, y + 1.9, z + 1), white));
    N.push(paint(move(new T.SphereGeometry(1, 10, 6, 0, 6.283, 1.57, 1.57), x, y + 1.55, z + 1, 0, 0, 0, 1.55, .55, .6), (v, c) => c.copy(Math.floor((v.y - y) * 9) % 2 ? wood : woodD)), paint(move(new T.BoxGeometry(2.6, .05, .5), x, y + 1.5, z + 1), wood)); colliders.push({ x, z: z + .5, r: 1.5, y0: y - 1, y1: y + 2.6 }); }
  for (let i = 0; i < 9; i++) { const k = i / 8, lx = lerp(2, -1.9, k) + Math.sin(i * 1.7) * .3, lz = lerp(7.4, -4.3, k), [x, y, z] = at(lx, lz); N.push(paint(move(rough(CYL(.5, .55, .1, 7), .15, 2, 40 + i), x, y + .03, z, 0, i, 0), (v, c) => c.copy(stone).multiplyScalar(.9 + (i % 3) * .06))); }
  }
  const [bx, by, bz] = at(-13, 5); if (OLD) N.push(paint(move(new T.BoxGeometry(1.8, .1, .5), bx, by + .5, bz, 0, .9, 0), wood), paint(move(new T.BoxGeometry(1.8, .5, .08), bx - .2, by + .85, bz - .16, 0, .9, 0), wood)); if (OLD) for (const s of [-1, 1]) N.push(paint(move(new T.BoxGeometry(.1, .5, .4), bx + s * .5, by + .25, bz + s * .62, 0, .9, 0), woodD));
  const [sx, sy, sz] = at(-14.5, 2.5); if (OLD) for (let i = 0; i < 3; i++) N.push(paint(move(CYL(.03, .03, 1.5, 4), sx + Math.cos(i * 2.1) * .3, sy + .7, sz + Math.sin(i * 2.1) * .3, Math.sin(i * 2.1) * .4, 0, -Math.cos(i * 2.1) * .4), dark)); if (OLD) N.push(paint(move(CYL(.09, .14, 1.3, 8), sx, sy + 1.55, sz, 0, .5, 1.25), brass));
  // rest ring by the cottage path
  const [rx, ry, rz] = at(2, 9); if (OLD) for (let i = 0; i < 8; i++) { const a = i * .785; N.push(paint(move(rough(ICO(.26, 1), .2, 2, 700 + i), rx + Math.cos(a) * 1.3, ry + .1, rz + Math.sin(a) * 1.3, 0, a, 0, 1, .7, 1), white)); } if (OLD) N.push(paint(move(CYL(.12, .12, .05, 8), rx, ry + .03, rz), brass));
  const farMesh = new T.Mesh(merge(P.map(G)), MAT.prop); grp.add(farMesh); if (OLD) { const nearMesh = new T.Mesh(merge(N.map(G)), MAT.prop); nearMesh.castShadow = true; near.add(nearMesh); }
  const LG = [[-8, -12, 1.8], [3, -14, 1.6], [9, -11, 1.8], [15, 1, 1.6], [-15, -4, 1.8], [-6, 14, 1.6], [12, 11, 1.7]]; // where the lightglass stands
  const look = farLook ? farLook.build({ isl, at, near, tower: [tx, ty, tz], H, scope: [sx, sy, sz], ring: [rx, ry, rz], ore: LG }) : null; if (OLD) {
  // wind-bent pines on the lee side, and grass
  for (const [lx, lz, s, lean] of [[10, 10, 1.25, .16], [12.5, 7.5, .95, .22], [-9, 11, 1.1, .12], [-11.5, -3, .9, .2], [4, 14, .8, .25]]) { const [x, y, z] = at(lx, lz); if (y < isl.y - 50) continue; const m = new T.Mesh(pineGeo, MAT.leaf); m.position.set(x, y - .1, z); m.scale.setScalar(s); m.rotation.set(lean * .6, lx, lean); m.castShadow = true; near.add(m); colliders.push({ x, z, r: .35 * s, y0: y - 1, y1: y + 4 * s }); }
  { const Rr = rng(4242), grass = [], fl = []; for (let i = 0; i < 2600; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()) * isl.R * .95, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -100 || isl.slope(x, z) > .9 || Math.hypot(x + 3, z + 7) < 3.9 || Math.hypot(x - 7, z - 3) < 2.8) continue; const c = isl.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + Rr() * .3); grass.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: (.6 + Rr() * .6) * .62, ry: Rr() * 6.28, c }); if (Rr() < .03) fl.push({ x: isl.x + x, y: isl.y + h, z: isl.z + z, s: .8 + Rr() * .6, ry: Rr() * 6.28, c: C(['#ffe3a0', '#ffffff', '#ffb08f'][Rr() * 3 | 0]) }); }
    scatter(tuftGeo, MAT.grass, grass, { cast: false, far: 48, thin: 24, parent: near }); scatter(flowerGeo, MAT.plant, fl, { cast: false, far: 80, thin: 38, parent: near }); }

  }
  /* ---- lightglass: tall clear prisms with a warm core. Only here. ---- */
  L6.item('lightglass', { name: 'Lightglass', price: 900, color: '#ffe9a8', glow: true }, move(new T.OctahedronGeometry(.16, 0), 0, 0, 0, 0, 0, 0, .7, 1.5, .7));
  NODE_TYPES.lightglass = { name: 'Lightglass', item: 'lightglass', hp: 46, drops: 2, tier: 7, regrow: 3600, crystal: true };
  const lgGeo = s => merge([0, 1, 2, 3].map(i => G(paint(move(new T.CylinderGeometry(.03, .3 - i * .04, 2.2 - i * .4, 5), Math.cos(i * 1.9) * .2 * (i > 0), 1 - i * .18, Math.sin(i * 1.9) * .2 * (i > 0), Math.sin(i * 1.9) * .22 * (i > 0), s + i, -Math.cos(i * 1.9) * .22 * (i > 0)), (v, c) => c.copy(C('#fff6d8')).lerp(C('#ffb347'), clamp(1 - v.y * 1.1)), .7))));
  for (const [i, [lx, lz, s]] of LG.entries()) L6.node('lightglass', 'far1', lx, lz, s, lgGeo(i));
  if (typeof SCARCE !== 'undefined' && SCARCE.add) SCARCE.add('lightglass');

  /* ---- what he can make of it ---- */
  L6.upgrades('g_lens2', [{ id: 'g_farlight', track: 'project', name: 'Relight the Far Light', desc: 'New lightglass in the old lamp room, and the clockwork wound. Its two beams sweep the whole sky every night, and you can see them from home.', mats: { lightglass: 8, cloudsteel: 6, gear: 6 }, fx: { farLight: 1 }, get locked() { return !(typeof S !== 'undefined' && S && S.seen && S.seen.far1); } }]);
  L6.upgrades('n_cable7', [{ id: 'n_farline', track: 'network', name: 'The long line', desc: 'A line from the lighthouse gallery all the way down to your yard: the longest ride in the sky, and the way back up to the Far Light.', mats: { lightglass: 6, cloudsteel: 8, steel: 12 }, needs: 'g_farlight', fx: { farLine: 1 }, get locked() { return !(typeof S !== 'undefined' && S && S.seen && S.seen.far1); } }]);
  L6.upgrades('p_loop', [{ id: 'p_keeper', track: 'pack', name: "Keeper's lamp", desc: 'A lightglass lens on your pack lantern. After dark a small beam of your own turns slowly above you, so you are a little lighthouse wherever you stand.', mats: { lightglass: 4, bronze: 6 }, fx: { keeperLamp: 1 }, get locked() { return !(typeof S !== 'undefined' && S && S.seen && S.seen.far1); } }]);
  const line = L6.cable('farLine', isl, -1.5, -4, main, 9, 14, 'Long line');
  // the keeper's lamp: a short turning beam over his head at night
  const kb = new T.Mesh(new T.ConeGeometry(.7, 9, 10, 1, true).rotateZ(Math.PI / 2).translate(4.5, 0, 0), new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: .13, fog: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); kb.visible = false; scene.add(kb);

  /* ---- stations ---- */
  const F = () => (S.far ||= {});
  stations.push({ id: 'fardoor', name: 'Far Light', x: tx + 1.5, z: tz + 2.9, y: ty, r: 2.2, prompt: () => ST.farLight ? 'The Far Light is burning' : 'Look into the lighthouse', use: () => toast(ST.farLight ? 'The clockwork ticks, the lens turns, and two beams go out over every island you have ever stood on.' : `A stair winds up to a lamp room with an empty cradle where the lens was. The clockwork is whole. It wants new lightglass, the kind that grows only on this rock (Great works at the workbench: ${have('lightglass')} of 8 lightglass).`, 10000) });
  stations.push({ id: 'farscope', name: "Keeper's telescope", x: sx, z: sz, y: sy, r: 1.8, prompt: () => 'Look through the telescope', use: () => toast('It is trained on a green island far below, with a cabin, a smelter and a thread of smoke. Home. Someone sat on this bench and watched it for years.', 9000) });

  /* ---- ticking: the wink, the beams, arrival, the ring ---- */
  let told = -99, clock = 0; const C0 = V3(isl.x, isl.y, isl.z);
  tick.push((t, dt) => { const d = camera.position.distanceTo(C0); near.visible = d < 170; { /* the sky is a ball 2400 m across its half, set round home; from out here its far side lay beyond the end of sight and left a black hole in the sky toward home. It comes along once he is far out */ const c = camera.position, l = Math.hypot(c.x, c.y, c.z), k = l > 500 ? 1 - 500 / l : 0; if (k || sky.position.x) { sky.position.set(c.x * k, c.y * k, c.z * k); sky.updateMatrix(); } } farMesh.visible = d < 1500; clock += dt;
    const lit = typeof ST !== 'undefined' && !!ST.farLight, night = typeof U !== 'undefined' && U.uNight && U.uNight.value > .5, w = clock % 7; if (look && S && typeof hero !== 'undefined') look.step(t, dt, d, lit);
    if (lit) { beams.visible = true; beams.rotation.y = clock * .35; beamM.opacity = (night ? .13 : .035) * (look ? .4 + .6 * smooth(25, 70, d) : 1); glint.material.opacity = night ? .9 : .4; glint.scale.setScalar(Math.max(1.6, d * .012)); lamp.scale.setScalar(1.25); }
    else { beams.visible = false; const k = w < .5 ? Math.sin(w / .5 * Math.PI) : 0; glint.material.opacity = k * (night ? .9 : .7); glint.scale.setScalar(Math.max(.9, d * .012)); lamp.scale.setScalar(1); }   // unlit: the old glass catches the light once in a while, so it is noticed from far off
    if (!S || !state.play) { kb.visible = false; return; }
    kb.visible = !!ST.keeperLamp && night && !state.panel; if (kb.visible) { kb.position.set(hero.pos.x, hero.pos.y + 2.5, hero.pos.z); kb.rotation.y = clock * .8; }
    if (!hero.grounded) return; const p = hero.pos; if (!S.seen.farHint && !S.seen.far1 && S.seen.summit && !state.panel && p.y > 296 && Math.hypot(p.x - 8, p.z + 96) < 16) { S.seen.farHint = 1; Save.dirty = true; toast('From up here you can see it properly: far to the south-east, a little lower than where you stand, a striped tower on a rock of its own. Its glass winks at you. No line goes there. Good wings might.', 13000); }
    if (Math.hypot(p.x - isl.x, p.z - isl.z) > isl.R || Math.abs(p.y - isl.y) > 14) return;
    if (!S.seen.far1) { S.seen.far1 = 1; S.stats.farLight = 1; Save.tick(true); sfx('fanfare'); toast('The Far Light. You flew here on your own wings, and nobody has stood on this rock in a very long time.', 11000); }
    if (Math.hypot(p.x - rx, p.z - rz) < 1.5 && (!lastCamp || !lastCamp.ring || lastCamp.distanceTo(p) > 3)) { lastCamp = V3(rx, ry, rz); lastCamp.ring = 1; if (clock - told > 30) { told = clock; sfx('clink', 1.6, .5); toast('Rest ring. If you fall anywhere near here, you wake in this ring instead of at home.', 4500); } } });

  const preview = id => id === 'p_keeper' ? [new T.Mesh(merge([G(paint(CYL(.16, .2, .34, 8), brass)), G(paint(move(ICO(.15, 1), 0, .3, 0), C('#fff2c2'), 1.2)), G(paint(move(new T.ConeGeometry(.2, .2, 8), 0, .52, 0), slate))]), MAT.prop), .5, .2]
    : id === 'n_farline' ? [new T.Mesh(merge([G(paint(move(CYL(.05, .07, 1, 6), -.5, .5, 0), woodD)), G(paint(move(CYL(.05, .07, .5, 6), .6, .25, 0), woodD)), G(paint(move(CYL(.012, .012, 1.3, 4), .05, .72, 0, 0, 0, 1.2), C('#e0b483'))), G(paint(move(ICO(.07, 1), -.5, 1.05, 0), C('#ffc45e'), 1.2))]), MAT.prop), .4, .2]
    : [new T.Mesh(merge([G(paint(move(CYL(.16, .3, 1.5, 12, 5), 0, .75, 0), (v, c) => c.copy(Math.floor(v.y * 4 + Math.atan2(v.z, v.x) / 3.14) % 2 ? red : white))), G(paint(move(CYL(.26, .18, .06, 10), 0, 1.53, 0), stoneD)), G(paint(move(ICO(.11, 1), 0, 1.68, 0), C('#fff2c2'), 1.4)), G(paint(move(new T.ConeGeometry(.2, .2, 10), 0, 1.9, 0), slate))]), MAT.prop), .5, .15];
  return { isl, preview, line, lampY, tower: [tx, ty, tz], ring: [rx, ry, rz] };
})();
