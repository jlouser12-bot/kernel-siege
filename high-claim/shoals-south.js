'use strict';
 
 
 
 
if (window.SH) SH.salvage = (() => {
  const Sv = () => SH.bucket('s'), K = SH.K, I = SH.road('s'), hub = SH.isles.shoal1, sideI = I[8], mat = MAT.prop;
  const done = () => !!Sv().done, up = k => ((S && S.shoal && S.shoal.s && S.shoal.s['h' + k]) | 0) >= 4;
  SH.live.s = true;
  const stops = [hub, I[1], I[2], I[3], I[4], I[5], I[6], I[7]];
  const stoneFn = (v, c) => c.copy(K.stoneD).lerp(K.stone, clamp(.55 + .45 * noise(v.x * .8, v.y * .8, v.z * .8))).lerp(C('#7f9a6a'), clamp(noise(v.x * .5 + 4, v.y * .5, v.z * .5) - .15) * .8);
  const bone = (v, c) => c.set('#e9e2cf').multiplyScalar(.82 + .18 * noise(v.x * 3, v.y * 3, v.z * 3));
  const box = (w, h, l, x, y, z, rx = 0, ry = 0, rz = 0) => move(new T.BoxGeometry(w, h, l), x, y, z, rx, ry, rz);

   
  const MODELS = [
     
    L => { const P = []; for (let z = -L / 2 + .5, i = 0; z < L / 2; z += 1.05, i++) P.push(paint(box(1.9, .1, .92, Math.sin(i * 7) * .06, -.05, z, 0, Math.sin(i * 3) * .05, 0), SH.woodFn)); for (let z = -L / 2 + 1.5; z < L / 2; z += 3.2) for (const s of [-1, 1]) P.push(paint(move(CYL(.42, .42, 1.0, 9), s * .75, -.6, z, 1.5708, 0, 0), (v, c) => c.copy(K.woodD).lerp(K.brass, Math.abs(Math.sin(v.z * 6)) > .92 ? .8 : 0)), paint(move(CYL(.04, .05, 1.0, 5), s * .9, .5, z), SH.woodFn)); for (const s of [-1, 1]) P.push(paint(box(.04, .04, L, s * .9, .95, 0), K.rope)); return { P, spans: [[-L / 2, L / 2, .9]] }; },
     
    L => { const P = [paint(move(new T.CylinderGeometry(.3, .42, L + 1, 9), 0, -.38, 0, 1.5708, 0, 0), SH.woodFn)]; for (const u of [-.25, .2]) P.push(paint(move(CYL(.1, .12, 7, 6), 0, -.2, u * L, 0, 0, 1.5708 + u * .3), SH.woodFn), paint(move(CYL(.3, .3, 5, 7), 0, .15, u * L + .2, 0, 0, 1.5708 + u * .3), K.pale)); P.push(paint(move(new T.CylinderGeometry(1.0, .8, .7, 10, 1, true), 0, .4, L * .36, 1.5708, 0, 0), SH.woodFn), paint(move(TOR(1.0, .06, 5, 14), 0, .4, L * .36 + .35), K.brass)); for (let i = 0; i < 5; i++) P.push(paint(move(CYL(.02, .02, L * .5, 4), (i - 2) * .5, .8, -L * .1, 1.5708 - .12, (i - 2) * .06, 0), K.rope)); return { P, spans: [[-L / 2 - .3, L / 2 + .3, .46]] }; },
     
    L => { const P = [], decks = [], n = Math.round(L / 3.3); for (let i = 0; i < n; i++) { const z = -L / 2 + (i + .5) * L / n, x = Math.sin(i * 1.9) * .7; P.push(paint(move(CYL(1.2, 1.0, .9, 12), x, -.45, z), (v, c) => c.copy(v.y > -.12 ? K.pale : K.red).multiplyScalar(.9 + .1 * Math.sin(v.y * 30))), paint(move(TOR(.55, .05, 5, 12, 3.1416), x + .95, .0, z, 0, 1.5708, 0), K.woodD), paint(move(new T.CylinderGeometry(.1, .26, .34, 8, 1, true), x + .95, .25, z), K.brass)); decks.push([x, z, 1.15]); } P.push(paint(box(.05, .05, L, 0, -.9, 0), K.rope)); return { P, decks, bells: true }; },
     
    L => { const P = []; for (let z = -L / 2, i = 0; z < L / 2; z += .8, i++) { const u = z / L + .5, w = .55 + Math.sin(u * Math.PI) * .3; P.push(paint(move(CYL(w, w, .62, 8), 0, -w * .55, z, 1.5708, 0, 0), bone), paint(box(.16, w * 1.1, .2, 0, w * .25, z), bone)); if (u > .2 && u < .8 && i % 2 === 0) for (const s of [-1, 1]) P.push(paint(move(new T.TorusGeometry(2.9 * Math.sin(u * Math.PI), .12, 5, 10, 1.9), 0, -.45, z, 0, s > 0 ? 0 : Math.PI, s > 0 ? -.35 : -.35), bone)); } P.push(paint(move(rough(new T.SphereGeometry(1.5, 10, 7), .12, 1.2, 4), 0, -.2, L / 2 + .6, 0, 0, 0, 1, .7, 1.5), bone)); return { P, spans: [[-L / 2 - .3, L / 2 + .3, .6]] }; },
     
    L => { const P = [paint(move(rough(CYL(3.1, 2.6, 1.3, 14), .06, .6, 2), 0, -.65, 0), stoneFn)]; for (let f = 0; f < 4; f++) { const a = -.75 + f * .5, bx = Math.sin(a) * 2.9, bz = Math.cos(a) * 2.9; for (let j = 0; j < 3; j++) P.push(paint(move(rough(CYL(.5 - j * .05, .56 - j * .05, 1.5, 8), .06, 1, f + j), bx * (1 - j * .16) , .5 + j * 1.15, bz * (1 - j * .16) + 1.2, -.25 - j * .35, a, 0), stoneFn)); } P.push(paint(move(rough(CYL(.6, .7, 2.6, 8), .06, 1, 9), -3.1, .3, -.6, 0, 0, .9), stoneFn));
      P.push(paint(box(2.4, 1.6, L / 2 - 2.2, 0, -.8, -(L / 4 + 1.1)), stoneFn), paint(move(TOR(1.3, .16, 6, 14), 0, -.6, -3.2), K.brass), paint(move(new T.CylinderGeometry(.34, .4, L / 2 + .6, 8), .3, -.36, L / 4 + .9, 1.5708, 0, 0), stoneFn), paint(move(ICO(.75, 1), .3, -.3, L / 2 + .4), stoneFn));
      return { P, spans: [[-L / 2 - .3, -2.4, 1.05], [2.2, L / 2 + .3, .46, .3]], decks: [[0, 0, 2.9]] }; },
     
    L => { const P = [paint(box(2.3, .5, L + .6, 0, -.25, 0), stoneFn)]; for (const s of [-1, 1]) { P.push(paint(box(.24, .55, L + .6, s * 1.05, .27, 0), stoneFn)); for (const u of [-.34, 0, .34]) P.push(paint(move(new T.TorusGeometry(L * .17 - .3, .3, 6, 14, 3.1416), s * .85, -.5 - L * .17, u * L, 0, 1.5708, 0), stoneFn)); }
      for (const u of [-.34 - .17, -.17, .17, .34 + .17]) P.push(paint(box(2.5, 9, 1.1, 0, -5 - L * .1, u * L), stoneFn), paint(box(2.9, .4, 1.5, 0, -.5 - L * .17, u * L), stoneFn)); for (const u of [-.42, -.14, .14, .42]) for (const s of [-1, 1]) P.push(paint(move(CYL(.05, .07, 1.6, 6), s * 1.05, 1.3, u * L), K.dark), paint(move(ICO(.15, 1), s * 1.05, 2.2, u * L), C('#ffe9a8'), 2)); return { P, spans: [[-L / 2 - .4, L / 2 + .4, .9]] }; },
     
    L => { const P = [], hl = Math.min(13, L / 2 - 2.2), hullFn = (v, c) => c.copy(K.woodD).lerp(K.wood, clamp(.5 + .5 * Math.sin(v.y * 9))).lerp(C('#6f8f7a'), clamp(-v.y * .35 - .5));
      const hull = new T.SphereGeometry(1, 18, 10, 0, 6.283, 1.5708, 1.5708), hp = hull.attributes.position; for (let i = 0; i < hp.count; i++) { const z = hp.getZ(i), taper = 1 - Math.pow(Math.abs(z), 2.6) * .75; hp.setXYZ(i, hp.getX(i) * 2.7 * taper, hp.getY(i) * 3.2, z * hl + (z > 0 ? Math.pow(z, 3) * 1.6 : 0)); } hull.computeVertexNormals(); P.push(paint(move(hull, 0, -.12, 0), hullFn));
      for (let z = -hl + .6; z < hl; z += .95) { const t = 1 - Math.pow(Math.abs(z / hl), 2.6) * .75; P.push(paint(box(5.2 * t, .12, .9, 0, -.06, z), SH.woodFn)); } for (const s of [-1, 1]) for (let z = -hl * .8; z < hl * .8; z += 1.6) { const t = 1 - Math.pow(Math.abs(z / hl), 2.6) * .75; P.push(paint(move(CYL(.05, .06, .9, 5), s * 2.6 * t, .45, z), SH.woodFn)); }
      P.push(paint(box(3.6, 1.5, 4, 0, .75, -hl * .68), hullFn), paint(box(3.9, .14, 4.3, 0, 1.55, -hl * .68), SH.woodFn)); for (const x of [-1, 0, 1]) P.push(paint(box(.6, .6, .06, x * 1.05, .85, -hl * .68 + 2.02), C('#ffe2a0'), 1.6));
      P.push(paint(move(CYL(.24, .32, 7, 8), 0, 3.5, hl * .1), SH.woodFn), paint(move(CYL(.09, .11, 6, 6), 0, 5.2, hl * .1, 0, 0, 1.5708), SH.woodFn), paint(move(new T.PlaneGeometry(5.4, 3, 6, 3), 0, 3.6, hl * .1 + .12), (v, c) => c.copy(K.pale).multiplyScalar(.75 + .25 * Math.sin(v.x * 3) * Math.sin(v.y * 2))), paint(move(new T.PlaneGeometry(5.4, 3, 6, 3), 0, 3.6, hl * .1 + .1, 0, Math.PI, 0), K.pale), paint(move(CYL(.07, .12, 5, 6), 0, 1.0, hl + 2.2, 1.2, 0, 0), SH.woodFn));
      for (const s of [-1, 1]) P.push(paint(box(1.3, .1, L / 2 - hl + 1.2, 0, -.05, s * (hl + (L / 2 - hl) / 2 - .3)), SH.woodFn)); return { P, spans: [[-L / 2 - .3, -hl + .8, .62], [-hl + .5, hl - .3, 2.0], [hl - .6, L / 2 + .3, .62]], cols: [[0, hl * .1, .45, 7], [0, -hl * .68, 2.3, 1.6]] }; },
     
    L => { const P = [], hull = new T.SphereGeometry(1, 10, 6, 0, 6.283, 1.5708, 1.5708), hp = hull.attributes.position; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, hp.getX(i) * 1.1 * (1 - Math.abs(hp.getZ(i)) ** 3 * .8), hp.getY(i) * .9, hp.getZ(i) * L / 2); P.push(paint(move(hull, 0, -.05, 0), SH.woodFn)); for (let z = -L / 2 + .7; z < L / 2 - .5; z += .8) P.push(paint(box(1.7 * (1 - Math.abs(z / (L / 2)) ** 3 * .8), .08, .7, 0, -.04, z), K.wood)); return { P, spans: [[-L / 2 - .2, L / 2 + .2, .6]] }; }];

   
  const hauls = []; let now = 0;
  function haul(k, a, b, key, model) { const A = SH.rim(a, b.x, b.z, .5), B = SH.rim(b, a.x, a.z, .5), L = Math.hypot(B.x - A.x, B.z - A.z), yaw = Math.atan2(B.x - A.x, B.z - A.z), mid = V3().lerpVectors(A, B, .5), m = model(L);
    const g = new T.Group(), mesh = new T.Mesh(merge(m.P), mat); mesh.castShadow = false; mesh.receiveShadow = true; g.add(mesh); g.position.copy(mid); g.rotation.y = yaw; SH.grp.add(g); SH.follow(g, mid, 230);
    const sn = Math.sin(yaw), cs = Math.cos(yaw), W = (x, z) => [mid.x + x * cs + z * sn, mid.z - x * sn + z * cs], yAt = z => lerp(A.y, B.y, z / L + .5);
    const spans = (m.spans || []).map(([z0, z1, w, dy = 0]) => { const [ax, az] = W(0, z0), [bx, bz] = W(0, z1); return L6.span({ ax, ay: yAt(z0) + dy, az, bx, by: yAt(z1) + dy, bz, w, on: false }); }), decks = (m.decks || []).map(([x, z, r]) => { const [dx, dz] = W(x, z); return L6.deck({ x: dx, y: yAt(z), z: dz, r, on: false }); });
    const cols = (m.cols || []).map(([x, z, r, h]) => { const [cx, cz] = W(x, z), c = { x: cx, z: cz, r, y0: 1e6, y1: 1e6 + 1, h }; colliders.push(c); return c; });
     
    const dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, wx = A.x - dx * 1.1 - dz * 1.9, wz = A.z - dz * 1.1 + dx * 1.9, wy = (() => { let x = wx, z = wz; for (let i = 0; i < 20 && a.local(x - a.x, z - a.z) < -50; i++) { x += (a.x - x) * .06; z += (a.z - z) * .06; } return a.y + a.local(x - a.x, z - a.z); })();    
    { const W = (g, ox, oy, oz, rx = 0, rz = 0) => move(g, wx + ox * dx - oz * dz, wy + oy, wz + ox * dz + oz * dx, rx, yaw, rz), tim = (l, w = .17) => rough(new T.BoxGeometry(w, l, w), .02, 2, 5);    
      const ring = (r, t) => move(TOR(r, t, 5, 12), 0, 0, 0, 0, 1.5708, 0);
      a.props.push(...[-.75, .75].map(oz => paint(W(tim(3.5), 0, 1.7, oz), SH.woodFn)), ...[-.75, .75].map(oz => paint(W(tim(3.3, .13), -.8, 1.5, oz, .5), SH.woodFn)), paint(W(new T.BoxGeometry(1.9, .2, .2), 0, 3.4, 0), SH.woodFn), paint(W(new T.BoxGeometry(1.7, .13, .13), 0, .5, 0), SH.woodFn),
        paint(W(new T.BoxGeometry(.17, .17, 3.6), 1.5, 3.55, 0, -.2), SH.woodFn), paint(W(new T.BoxGeometry(.1, .1, 2.4), .95, 2.55, 0, -.95), SH.woodFn), paint(W(ring(.24, .06), 3.2, 3.75, 0), K.brass), paint(W(CYL(.035, .035, 3.0, 4), 3.2, 2.25, 0), K.rope), paint(W(ring(.13, .035), 3.2, .7, 0), K.brass),
        ...[0, 1, 2, 3, 4, 5].map(i => paint(W(rough(ICO(.26, 0), .2, 2, i), (i % 2 ? .35 : -1.5), .08, (i < 3 ? -1 : 1) * (.75 + (i % 3) * .12)), K.stone)), paint(W(CYL(.07, .09, .18, 6), .12, 3.1, .86), K.brass), paint(W(ICO(.08, 0), .12, 3.1, .86), C('#ffe9a8'), .8)); }
    const drum = new T.Mesh(merge([paint(move(CYL(.32, .32, 1.1, 12), 0, 0, 0, 0, 0, 1.5708), K.woodD), ...[-.3, -.1, .1, .3].map(o => paint(move(TOR(.36, .07, 5, 14), o, 0, 0, 0, 1.5708), K.rope)), paint(move(CYL(.48, .48, .08, 12), -.58, 0, 0, 0, 0, 1.5708), K.brass), paint(move(CYL(.48, .48, .08, 12), .58, 0, 0, 0, 0, 1.5708), K.brass),
      paint(move(TOR(.55, .05, 5, 16), .78, 0, 0, 0, 1.5708), K.wood), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.06, 1.1, .06), .78, 0, 0, i * 1.047), K.woodD)), ...[0, 1, 2, 3, 4, 5].map(i => paint(move(CYL(.04, .04, .22, 5), .9, Math.cos(i * 1.047) * .55, Math.sin(i * 1.047) * .55, 0, 0, 1.5708), K.brass))]), mat); drum.position.set(wx, wy + 1.1, wz); drum.rotation.y = yaw; SH.grp.add(drum); SH.follow(drum, drum.position, 120); colliders.push({ x: wx, z: wz, r: .75, y0: wy - 1, y1: wy + 3.4 });
    SH.bank(a, mid.x, mid.z, Math.min(5, L * .12), 5, k * 11 + 3, -42); for (const u of [.25, .75]) SH.bank(u < .5 ? a : b, lerp(A.x, B.x, u), lerp(A.z, B.z, u), 2, 3, k * 5 + u * 8, -42.8);
    const h = { k, key, a, b, A, B, L, mid, g, spans, decks, cols, drum, prog: -1, bells: m.bells, lastOn: -1, wx, wy, wz }; hauls.push(h); return h; }
  const H = stops.slice(0, 7).map((a, k) => haul(k, a, stops[k + 1], 'h' + k, MODELS[k])), HS = haul(7, I[5], sideI, 'hs', MODELS[7]);

  const heaves = h => (Sv()[h.key] | 0);
  tick.push((t, dt) => { if (!S || !SH.open()) return; now += dt; const cp = camera.position;
    for (const h of hauls) { const n = heaves(h), tgt = n / 4; if (h.prog < 0) h.prog = tgt; const moving = Math.abs(tgt - h.prog) > .002; if (moving) h.prog += (tgt - h.prog) * (1 - Math.exp(-1.6 * dt));
      const e = h.prog * h.prog * (3 - 2 * h.prog), yo = (1 - e) * -19; h.g.position.y = h.mid.y + yo + (n < 4 ? Math.sin(now * .7 + h.k) * .12 : 0); h.g.rotation.z = (1 - e) * .22 * (h.k % 2 ? 1 : -1); h.g.visible = h.prog > .02 || moving;
      const full = n >= 4 && h.prog > .985; for (const s of h.spans) s.on = full; for (const d of h.decks) d.on = full; for (const c of h.cols) { c.y0 = full ? h.mid.y - 1 : 1e6; c.y1 = full ? h.mid.y + c.h : 1e6 + 1; }
      if (moving) { h.drum.rotation.x -= dt * 4 * Math.sign(tgt - h.prog); if (Math.hypot(cp.x - h.mid.x, cp.z - h.mid.z) < 150) { SH.foam(h.mid.x, h.mid.z, 3.2 + h.L * .12, 9, now * .6); SH.foam(h.mid.x, h.mid.z, 1.2 + h.L * .28, 9, -now * .4); } }
       
      if (h.bells && full) { let on = -1; h.decks.forEach((d, i) => { if (L6.onDeck(d)) on = i; }); if (on !== h.lastOn) { h.lastOn = on; if (on >= 0) sfx('ding', .6 * Math.pow(1.122, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][on % 10]), .8); } } }
    if (!done() && SH.here === I[7] && H.every(h => up(h.k))) { Sv().done = 1; S.stats.salvageRoad = 1; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('The Breakers\' beach. Everything you hauled up is standing in the cloud behind you in a line. Along this shore lie lumps of something gold and clear that the cloud has been a very long time making: cloud amber.', 9500); }
  });

   
  const JOB = [
    { mats: {}, look: 'A winch on the south rim, its line running down into the cloud at a slant. The drum still turns.', won: 'The last heave. A gangway of planks on casks comes up out of the cloud dripping mist, swings level, and lies there from this rim to the next as if it had never been anywhere else.' },
    { mats: { gear: 3 }, need: 'The pawl is gone from this winch and the drum runs free. 3 gears would give it teeth again.', won: 'It is a mast. A whole mast, yards and furled canvas and crow\'s nest, lying on its side across the gap. It is round and it is narrow. Walk down the middle.' },
    { mats: { bronze: 6 }, need: 'The hook on this line has pulled straight. 6 bronze bars would make a new one, and a stronger.', won: 'Bells. A string of fat bell buoys comes up one after another like beads, each ringing as it clears the cloud, and each with a flat top wide enough for two feet.' },
    { mats: { iron: 12 }, need: 'This line is chain, and a length of it has rusted through at the drum. 12 iron bars would splice it.', won: 'You are not sure what you expected. It was not a backbone forty paces long, with the ribs still on it. It settles between the islands and makes a perfectly good bridge. You decide not to wonder how big the rest of it was.' },
    { mats: { stormsilver: 8 }, need: 'Whatever is on this line is far too heavy for the frame. 8 stormsilver bars would brace it.', won: 'The frame groans. The cloud domes up. What comes out of it, palm upward, is a hand of carved stone the size of your workshop, still gripping the stub of a staff. There must be a statue under it. There must be a great deal of statue under it.' },
    { mats: { heart: 5 }, need: 'The drum of this winch is cracked through. 5 pieces of heartwood would make a new one.', won: 'A bridge comes up. Not a piece of one: a bridge, three arches, parapets, and four lamps that light themselves as they clear the cloud, as if somebody had only just stepped off it.' },
    { mats: { star_iron: 8, gear: 4 }, need: 'This is the heaviest line of all, and it has two drums, and one is seized. 8 star iron bars and 4 gears would free it.', won: 'She comes up bow first, shedding cloud off her decks like water, and rights herself with a long creak. A ship. Sail still bent to the yard, lamps lit in the stern windows. Painted on the bow, under the weed: THE FIRST CLAIM.' }];
  const cost = m => Object.keys(m).map(k => m[k] + ' ' + ITEMS[k].name.toLowerCase()).join(' and '), lack = m => Object.keys(m).some(k => have(k) < m[k]);
  H.forEach((h, k) => { const j = JOB[k];
    stations.push({ id: 'shw' + k, name: 'A winch', x: h.wx, z: h.wz, y: h.wy, r: 2.2, hidden: () => !SH.open() || up(k), prompt: () => heaves(h) ? `Heave (${heaves(h)} of 4 done)` : 'Work the winch', use: () => { const sv = Sv(), n = heaves(h); if (Math.abs(h.prog - n / 4) > .04) return;
        if (!n && lack(j.mats)) { if (farPour.go('shs' + cost(j.mats), j.mats)) return; sfx('deny'); toast(`${j.need} You need ${cost(j.mats)}.${farPour.say('shs' + cost(j.mats), j.mats)}`, 9000); return; } if (!n) for (const m in j.mats) take(m, j.mats[m]);
        sv[h.key] = n + 1; Save.dirty = true; sfx('clink', .7, .9); sfx('drop', .5, .6); UI.bump(); if (n + 1 >= 4) { Save.tick('big'); sfx('build'); setTimeout(() => { sfx('fanfare', .9, .6); toast(j.won, 11000); if (k === 6) L6.moment({ id: 'sh_s', x: h.mid.x, y: h.mid.y + 2, z: h.mid.z, back: 20, up: 7, secs: 8 }); }, 1500); } else toast(n ? ['', 'Something is coming. The line is steep and shaking.', 'A shadow under the cloud now, getting paler.'][n] : (k ? 'It bites. The line comes taut and something a long way down shifts.' : j.look + ' You lean on the handle. It comes, slowly.'), 4500); } }); });
   
  stations.push({ id: 'shws', name: 'A small winch', x: HS.wx, z: HS.wz, y: HS.wy, r: 2.2, hidden: () => !SH.open() || heaves(HS) >= 4, prompt: () => 'Wind the small winch', use: () => { if (Math.abs(HS.prog - heaves(HS) / 4) > .04) return; const sv = Sv(); sv.hs = Math.min(4, (sv.hs | 0) + 2); Save.dirty = true; sfx('clink', .9, .8); if (sv.hs >= 4) toast('A rowing boat on a short line, long enough to reach the rock to the west. Its oars are gone. Its thwarts will do to walk on.', 7000); } });
  { const [x, y, z] = SH.at(sideI, .2, .4); sideI.props.push(paint(box(.8, .5, .55, x, y + .3, z, 0, .9, 0), SH.woodFn), paint(box(.84, .1, .6, x, y + .58, z, 0, .9, 0), K.woodD)); colliders.push({ x, z, r: .6, y0: y - 1, y1: y + .7 });
    stations.push({ id: 'shscache', name: 'A sea chest', x: x + 1.1, z: z - .3, y, r: 2, hidden: () => !SH.open(), prompt: () => Sv().cache ? 'Read the lid again' : 'Open the chest', use: () => { const sv = Sv(); if (!sv.cache) { sv.cache = 1; give(S.stock, 'star_iron', 10); give(S.stock, 'gear', 6); S.coin += 900; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('10 star iron bars, 6 gears and 900 coin. Painted inside the lid: "For the big winch. I never did get her up. I should like to know she floats. M."', 10000); } }); }

   
  L6.item('cloudamber', { name: 'Cloud amber', price: 1100, color: '#f0b040', natural: true, glow: .5 }, merge([move(rough(ICO(.17, 1), .25, 4, 2), 0, 0, 0, 0, 0, 0, 1, .8, 1.2), move(new T.OctahedronGeometry(.07), .16, .1, 0), move(new T.OctahedronGeometry(.05), -.14, -.06, .08)]));
  NODE_TYPES.cloudamber = { name: 'Cloud amber', item: 'cloudamber', hp: 200, drops: 4, tier: 6, regrow: 1500, crystal: true, open: () => SH.open() && done() };
  const amGeo = [0, 1].map(k => paint(merge([move(rough(ICO(.8, 2), .22, 1.4, k + 2), 0, .55, 0, 0, 0, 0, 1.1, .8, 1), move(rough(ICO(.45, 1), .22, 2, k + 5), .7, .35, .3), move(new T.OctahedronGeometry(.28), -.1, .6, .1, .4, k, .3), move(new T.OctahedronGeometry(.16), .65, .4, .3)]), (v, c) => c.set('#c8741a').lerp(C('#ffd66a'), clamp(v.y * 1.1 + .1 + .25 * noise(v.x * 3, v.y * 3, v.z * 3))), .5));
  [[5, 1.5, 1.1], [1.5, 6.5, 1.0], [-4.5, 6, 1.1], [-8, -1, 1.0], [-5, -6, 1.1], [2.5, -7.5, 1.0]].forEach(([lx, lz, s], i) => L6.node('cloudamber', 'shoals7', lx, lz, s, amGeo[i % 2]));
  { const isl = I[7], [x, y, z] = SH.at(isl, 0, 0);  
    for (let i = -2; i <= 2; i++) isl.props.push(paint(box(.3, .3, 6.5, x + i * 1.5, y + .2, z, 0, .3, 0), SH.woodFn), paint(move(CYL(.12, .14, 2.2, 6), x + i * 1.5 + 1, y + 1.0, z + 2.6, .2, 0, .25), SH.woodFn));
    const [ax, ay, az] = SH.at(isl, -5, 3.5); isl.props.push(paint(move(CYL(.18, .18, 4.2, 8), ax, ay + 2.0, az, 0, 0, .18), K.dark), paint(move(new T.TorusGeometry(1.4, .2, 6, 14, 3.1416), ax - .35, ay + 1.3, az, 0, 0, 3.1416 + .18), K.dark), paint(move(TOR(.4, .09, 6, 12), ax + .38, ay + 4.3, az), K.dark)); colliders.push({ x: ax, z: az, r: .6, y0: ay - 1, y1: ay + 4 });
    isl.camp = V3(...SH.at(isl, 6, -6));
    stations.push({ id: 'shbreak', name: 'The Breakers\' beach', x, z, y, r: 3, hidden: () => !SH.open(), prompt: () => 'Look round the beach', use: () => toast(done() ? 'A slip, a cradle of timbers, an anchor twice your height. This is where the ones who lived out here took sunk things apart. The amber along the tideline is older than they were.' : 'A slip and a cradle of timbers. Not everything behind you is up out of the cloud yet.', 9000) }); }
  L6.upgrades('n_cable7', [{ id: 'n_breakline', track: 'network', name: 'Breakers\' line', desc: 'A cable from the first hub isle of the Shoals down to the Breakers\' beach at the end of the Salvage road.', mats: { cloudamber: 4, bronze: 10 }, needs: 'g_beacon2', fx: { breakLine: 1 } }]);
  BASE_STATS.breakLine = 0; L6.cable('breakLine', hub, 2, 11, I[7], 3, -10, 'Breakers\' line');
  Object.assign(SH.NAMES, { shoals1: 'The Salvage road. Every rim here has a winch, and every winch has something on the end of its line.', shoals7: 'The Breakers\' beach, at the end of the Salvage road.' });
  return { H, HS, up, done };
})();
