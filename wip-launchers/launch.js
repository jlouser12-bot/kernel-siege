/* ---------- launchers: things you build that throw you to the next island, instead of a cable ----------
   Loaded after game.js and before main.js. Everything lives in this file; the hooks elsewhere are listed in LAUNCH-HOOKS.md.
   Two kinds so far:
     drum  : one big bounce drum at each end. Step on and it throws you across in a single high arc.
     buoys : a drum at each end and kite drums floating in between. Each one bounces you on to the next (hops: how many bounces).
   The flight is a fixed arc (like a cable ride, it always arrives), so a launcher adds exactly the reach of the link it stands for.
   Wings: press jump in mid-flight to open them and leave the arc. From then on the normal glide rules apply (no climbing).

   THE LIST TO EDIT. Each entry is one launcher.
     stat    : the ST key that says it is built (set by the upgrade's fx)
     A, B    : the two ends. Either ['isleName', localX, localZ] (sits on that island's ground) or [x, y, z] world numbers (feet height).
               An entry whose island does not exist yet is skipped quietly, so this file is safe to load before the islands are in.
     upgrade : the catalog entry to add (new id), placed after the upgrade named in `after`.
     cable   : instead of A/B/upgrade, the stat of an existing cable to take the place of (keeps that cable's id, stat and end spots). */
const LAUNCHERS = [
  { stat: 'drum1', kind: 'drum', A: ['crest1', 6.5, -8.5], B: ['crest5', -5.5, 4.5], after: 'n_cable6',
    upgrade: { id: 'n_drum1', track: 'network', name: 'Starfall bounce drum', desc: 'A great hide drum on the hub island and its twin on Starfall. Step on and it throws you across the gap in one bounce.', mats: { stormsilver: 10, steel: 8, prism: 3 }, needs: 'n_cable5', fx: { drum1: 1 } } },
  { stat: 'drum2', kind: 'buoys', hops: 3, A: ['crest4', 5.5, -4], B: ['crest1', -8.5, 7], after: 'n_drum1',
    upgrade: { id: 'n_drum2', track: 'network', name: 'Lantern shelf kite drums', desc: 'Kite drums floated between the Lantern shelf and the hub island. Each one bounces you on to the next, so the glide down has a way back up.', mats: { stormsilver: 8, cloudsteel: 3, prism: 2 }, needs: 'n_cable5', fx: { drum2: 1 } } },
];
const launchers = (() => {
  const G = 20, PR = 1.25, TOP = .62, list = [], q = V3();
  const wood = '#8d583f', dark = '#6d4440', brass = '#e0b04e', hide = '#f2dcbc', rope = '#e0b483';
  // the drum skin: cream hide with a bold arrowhead pointing the way it throws (a shape, not a colour, says where you will go)
  const skinGeo = arrow => { const sh = new T.Shape(); [[0, -.82], [.62, -.05], [.2, -.05], [.2, .72], [-.2, .72], [-.2, -.05], [-.62, -.05]].forEach(([x, y], k) => k ? sh.lineTo(x, y) : sh.moveTo(x, y)); // +z is "forward" once the drum is turned
    return merge([paint(move(new T.CircleGeometry(PR - .08, 28), 0, 0, 0, -Math.PI / 2), (v, c) => c.copy(C(Math.hypot(v.x, v.z) > PR - .3 ? '#cfa97c' : hide))), paint(move(new T.RingGeometry(PR - .42, PR - .34, 28), 0, .012, 0, -Math.PI / 2), C('#3b7f86')), paint(move(arrow ? new T.ShapeGeometry(sh) : new T.CircleGeometry(.3, 18), 0, .012, 0, -Math.PI / 2), C('#3b7f86'))]); }; // end drums carry an arrow the way they throw; kite drums work both ways and carry a plain dot
  const frame = (legs = true) => { const P = [];
    P.push(paint(move(TOR(PR, .11, 8, 26), 0, TOP, 0, Math.PI / 2), C(brass))); P.push(paint(move(CYL(PR + .02, PR - .12, .34, 22, 1, true), 0, TOP - .19, 0), C(wood)));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P.push(paint(move(ICO(.07, 0), Math.sin(a) * (PR + .02), TOP - .16, Math.cos(a) * (PR + .02)), C(brass))); }
    if (legs) for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; P.push(paint(move(CYL(.07, .1, .75, 6), Math.sin(a) * (PR + .12), .22, Math.cos(a) * (PR + .12), Math.cos(a) * .35, 0, -Math.sin(a) * .35), C(dark))); }
    return P; };
  const mesh = (parts, cast = true) => { const m = new T.Mesh(merge(parts), MAT.prop); m.castShadow = cast; m.receiveShadow = true; return m; };
  function pad(pos, yaw, floating) { // one drum; pos is where your feet land (the skin)
    const g = new T.Group(); g.position.set(pos.x, pos.y - TOP, pos.z); g.rotation.y = yaw; const P = frame(!floating);
    if (floating) { // a kite drum: two small balloons on outriggers hold it up, a weighted tether hangs below
      for (const s of [-1, 1]) { P.push(paint(move(CYL(.04, .04, 1.5, 5), s * (PR + .55), TOP + .5, 0, 0, 0, -s * .55), C(dark))); P.push(paint(move(ICO(.62, 1), s * (PR + 1.0), TOP + 1.55, 0, 0, 0, 0, 1, 1.18, 1), (v, c) => c.copy(C(Math.floor((Math.atan2(v.z, v.x - s * (PR + 1)) + 3.2) * 1.6) % 2 ? '#f2dcbc' : '#e2664f')))); P.push(paint(move(CYL(.1, .02, .22, 6), s * (PR + 1.0), TOP + .78, 0), C(dark))); }
      P.push(paint(move(CYL(.02, .02, 5, 4), 0, TOP - 2.8, 0), C(rope))); P.push(paint(move(ICO(.2, 0), 0, TOP - 5.4, 0), C('#6f5563')));
      P.push(paint(move(new T.BoxGeometry(.05, .6, .9), 0, TOP - .75, -PR * .6), C('#e2664f'))); // a small rudder fin
    } else { // a marker pole with a pennant, so the drum can be found from a distance
      P.push(paint(move(CYL(.04, .06, 3.2, 5), -PR - .35, 1.6, 0), C(dark))); P.push(paint(move(new T.ConeGeometry(.32, .9, 3), -PR - .35, 2.95, .45, Math.PI / 2), C('#e2664f'))); P.push(paint(move(ICO(.1, 0), -PR - .35, 3.25, 0), C('#ffc45e'), 1.2));
    }
    g.add(mesh(P)); const skin = new T.Mesh(skinGeo(!floating), MAT.prop); skin.position.y = TOP; skin.receiveShadow = true; g.add(skin);
    return { g, skin, pos: pos.clone(), dip: 0, dipV: 0, floating, yaw };
  }
  const end = e => { if (typeof e[0] !== 'string') return V3(e[0], e[1] + TOP, e[2]); const isl = ISLES[e[0]]; if (!isl) return null; const p = V3(isl.x + e[1], 0, isl.z + e[2]); p.y = isl.y + isl.local(e[1], e[2]) + TOP; return p; };
  function build(def) {
    let A, B, c = null;
    if (def.cable) { c = cables.find(k => k.stat === def.cable); if (!c) return null; def.stat = def.cable; A = c.A.clone(); B = c.B.clone(); A.y -= 3.2 - TOP; B.y -= 3.2 - TOP; } // the cable posts stood 3.2 above the ground
    else { A = end(def.A); B = end(def.B); if (!A || !B) return null; }
    const yaw = Math.atan2(B.x - A.x, B.z - A.z), pts = [A], n = def.kind === 'buoys' ? def.hops || 3 : 1, side = V3(Math.cos(yaw), 0, -Math.sin(yaw));
    for (let i = 1; i < n; i++) { const p = V3().lerpVectors(A, B, i / n); p.y += 1.2; p.addScaledVector(side, (i % 2 ? 1 : -1) * 3.2); pts.push(p); } pts.push(B);
    const L = { def, c, pts, pads: pts.map((p, i) => pad(p, i === pts.length - 1 ? yaw + Math.PI : yaw, i > 0 && i < pts.length - 1)), cool: -1, group: new T.Group() };
    for (const pd of L.pads) L.group.add(pd.g);
    if (c) { // take the cable's place: its rope and posts go, its two "ride" stations go, and its group (which the game shows once built, and the catalog pictures) now holds the launcher
      c.group.clear(); c.group.add(L.group); c.launcher = L; for (const s of stations) if ((s.id === 'zip1' || s.id === 'zip-1') && ((s.x === c.A.x && s.z === c.A.z) || (s.x === c.B.x && s.z === c.B.z))) s.hidden = () => true;
      const u = UPGRADES.find(x => x.id === def.up); if (u) { const g = GUIDE.find(x => /cable|line/i.test(x.text) && String(x.done).includes(def.up)); u.name = def.name; u.desc = def.desc; if (g && def.guide) g.text = def.guide; }
    } else { L.group.visible = false; scene.add(L.group);
      if (def.upgrade && !UPGRADES.some(u => u.id === def.upgrade.id)) { const at = UPGRADES.findIndex(u => u.id === def.after); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, def.upgrade); } }
    list.push(L); return L;
  }
  LAUNCHERS.forEach(build);

  function boing(f = 1, v = 1) { try { if (!S?.settings.sound || !actx || actx.state !== 'running') return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150 * f, t); o.frequency.exponentialRampToValueAtTime(420 * f, t + .16); o.frequency.exponentialRampToValueAtTime(260 * f, t + .4); g.gain.setValueAtTime(.16 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .5); } catch (e) {} }
  // one hop: a fixed arc from pad i to pad j that always lands dead centre
  function arc(L, i, j) { const a = L.pads[i].pos, b = L.pads[j].pos, d = Math.hypot(b.x - a.x, b.z - a.z), top = Math.max(a.y, b.y) + (L.pts.length > 2 ? 3.4 : 5) + d * .12;
    const vy = Math.sqrt(2 * G * (top - a.y)); return { a, b, vy, T: vy / G + Math.sqrt(2 * (top - b.y) / G), t: 0, to: j, d }; }
  function start(L, i) { const dir = i === 0 ? 1 : -1; state.launch = { L, dir, at: i, wind: .2, hop: null, flip: 0, spins: 0, n: 0 }; hero.vel.set(0, 0, 0); L.pads[i].dipV = -3.2; sfx('drop', .8, .7);
    if (!S.seen.drum) { S.seen.drum = 1; Save.dirty = true; toast(L.pts.length > 2 ? 'Kite drums. Each one bounces you on to the next. Hold jump as you hit a drum for a flip; press jump in mid-air to open your wings and leave the line.' : 'A bounce drum. It throws you all the way across. Hold jump as you hit it for a flip; press jump in mid-air to open your wings and leave the arc.', 9000); } }
  let wasHeld = false;
  // called from main.js step() in place of normal movement while state.launch is set
  function fly(dt, held) {
    const z = state.launch, L = z.L, p = hero.pos, v = hero.vel, pressed = held && !wasHeld; wasHeld = held;
    hero.grounded = false; hero.glide = 0; hero.wantGlide = false;
    if (z.wind > 0) { // the skin dips under you, then throws
      const pd = L.pads[z.at]; z.wind -= dt; p.x = lerp(p.x, pd.pos.x, 1 - Math.exp(-18 * dt)); p.z = lerp(p.z, pd.pos.z, 1 - Math.exp(-18 * dt)); p.y = pd.pos.y + pd.dip; hero.grounded = true; v.set(0, 0, 0);
      const nx = L.pads[z.at + z.dir].pos; let dy = Math.atan2(nx.x - p.x, nx.z - p.z) - hero.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hero.yaw += dy * (1 - Math.exp(-16 * dt));
      if (z.wind <= 0) { z.hop = arc(L, z.at, z.at + z.dir); pd.dipV = 7; hero.squashV = 5; z.n++; boing(1 + .12 * (z.n - 1)); if (held) { z.flip = 1e-4; z.spins = z.hop.T > 2 ? 2 : 1; } }
      return;
    }
    const h = z.hop; h.t += dt; const s = Math.min(1, h.t / h.T);
    if (pressed && ST.glide && h.t > .3 && h.t < h.T - .25) { // open the wings and leave the arc; the ordinary glide takes over and may not climb
      v.set((h.b.x - h.a.x) / h.T, Math.min(h.vy - G * h.t, 2), (h.b.z - h.a.z) / h.T); state.launch = null; hero.flipX = 0; airJumps = 0; return; }
    p.x = lerp(h.a.x, h.b.x, s); p.z = lerp(h.a.z, h.b.z, s); const tt = Math.min(h.t, h.T); p.y = h.a.y + h.vy * tt - .5 * G * tt * tt; v.set((h.b.x - h.a.x) / h.T, h.vy - G * tt, (h.b.z - h.a.z) / h.T); hero.yaw = Math.atan2(v.x, v.z);
    if (z.flip) { z.flip = Math.min(1, h.t / (h.T * .8)); hero.flipX = smooth(0, 1, z.flip) * 6.2832 * z.spins; } else hero.flipX = 0;
    if (h.t < h.T) return;
    const pd = L.pads[h.to]; p.copy(pd.pos); pd.dipV = -5; z.flip = 0; hero.flipX = 0; z.at = h.to;
    if (h.to > 0 && h.to < L.pads.length - 1) { z.wind = .09; z.hop = null; hero.squashV = -4; return; } // a kite drum: straight on to the next
    // the last drum tips you off onto the grass a couple of steps further on
    let fx = (h.b.x - h.a.x) / h.d, fz = (h.b.z - h.a.z) / h.d; const base = p.y - TOP, a0 = Math.atan2(fx, fz);
    for (const da of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const x = p.x + Math.sin(a0 + da) * 2.8, zz = p.z + Math.cos(a0 + da) * 2.8, x1 = p.x + Math.sin(a0 + da) * 1.6, z1 = p.z + Math.cos(a0 + da) * 1.6; // pick a clear patch of grass to step off onto
      if (Math.abs(groundAt(x, zz, base + 2) - base) < .9 && Math.abs(groundAt(x1, z1, base + 2) - base) < .7 && !colliders.some(c => Math.hypot(c.x - x, c.z - zz) < c.r + .6 || Math.hypot(c.x - x1, c.z - z1) < c.r + .4)) { fx = Math.sin(a0 + da); fz = Math.cos(a0 + da); break; } }
    v.set(fx * 11, 7.5, fz * 11); hero.squashV = 4; boing(.8, .6); state.launch = null; L.cool = h.to; airJumps = 0;
    q.set(p.x + fx * 3, 0, p.z + fz * 3); q.y = groundAt(q.x, q.z, p.y + 2); if (q.y > -1000) { safe.copy(q); lastCamp = q.clone(); } Save.dirty = true;
  }
  tick.push((t, dt) => {
    for (const L of list) { const on = !!ST[L.def.stat]; if (!L.c) L.group.visible = on; if (!on) continue;
      L.pads.forEach((pd, i) => { pd.dipV += (-pd.dip * 190 - pd.dipV * 9) * dt; pd.dip = clamp(pd.dip + pd.dipV * dt, -.42, .3); pd.skin.position.y = TOP + pd.dip; const k = 1 + pd.dip * .25; pd.skin.scale.set(k, 1, k);
        if (pd.floating) { pd.g.rotation.z = Math.sin(t * .7 + i * 2) * .05; pd.g.rotation.x = Math.sin(t * .9 + i) * .04; pd.g.position.y = pd.pos.y - TOP + pd.dip * .35; } });
      if (state.launch || !state.play || state.panel || state.falling || state.zip || state.skiff) continue; const p = hero.pos;
      if (L.cool >= 0) { const c = L.pads[L.cool].pos; if (Math.hypot(p.x - c.x, p.z - c.z) > PR + .9 || Math.abs(p.y - c.y) > 2.5) L.cool = -1; }
      for (const i of [0, L.pads.length - 1]) { if (i === L.cool) continue; const c = L.pads[i].pos, d = Math.hypot(p.x - c.x, p.z - c.z);
        if (d < PR - .1 && p.y > c.y - TOP - .3 && p.y < c.y + .7 && hero.vel.y <= .5) { start(L, i); break; } }
    }
  });
  // a somersault for a well-timed bounce: turn the whole figure about its middle after the usual animation has posed it
  const anim = hero.animate; hero.flipX = 0;
  hero.animate = function (t, dt) { anim.call(hero, t, dt); if (!hero.flipX) return; const r = hero.root, a = hero.flipX, cy = .95; r.rotation.order = 'YXZ'; r.rotation.x = a; r.position.set(hero.pos.x - Math.sin(hero.yaw) * Math.sin(a) * cy, hero.pos.y + cy - Math.cos(a) * cy, hero.pos.z - Math.cos(hero.yaw) * Math.sin(a) * cy); r.updateMatrixWorld(true); };
  tick.push(() => { if (!hero.flipX && hero.root.rotation.x) hero.root.rotation.x = 0; });
  return { list, fly, start, arc, add: build, group: stat => list.find(L => L.def.stat === stat)?.group };
})();
