// The sky prospector: built from simple shapes, animated in code. Faces +z.
const hero = { root: new T.Group(), pos: V3(5, 0, 19), vel: V3(), yaw: Math.PI, grounded: true, squash: 0, squashV: 0, phase: 0, glide: 0, lean: 0, air: 0, w: 0, run: 0, mine: 0, swing: 0, packLag: 0, packV: 0, lastY: 0, blink: 2, pickLevel: 0, packLevel: 0 };
(() => {
  const M = patch(new T.MeshLambertMaterial({ vertexColors: true, }), { rim: .9, glowAttr: 1, day: 1.3, nightGlow: 2 });
  const ico = (r, d = 2) => ICO(r, d), box = (w, h, d, r = .05) => new T.RoundedBoxGeometry(w, h, d, 2, r), cyl = (a, b, h, n = 10) => CYL(a, b, h, n);
  const bone = (parent, x, y, z, parts) => { const g = new T.Group(); g.position.set(x, y, z); if (parts) { const m = new T.Mesh(merge(parts), M); m.castShadow = m.receiveShadow = true; g.add(m); } parent.add(g); return g; };
  const c = { coat: '#2f7f86', coat2: '#56b3a6', pants: '#54415f', boot: '#7a4636', glove: '#8a4f38', skin: '#e9a983', cap: '#8c4a3a', strap: '#5c3a34', brass: '#e6a94c', pack: '#c9713f', pack2: '#e79a55', scarf: '#ff5f57' };
  const b = hero.body = bone(hero.root, 0, 0, 0);
  hero.hips = bone(b, 0, .62, 0, [paint(move(box(.46, .3, .34, .1), 0, .04, 0), C(c.pants))]);
  hero.torso = bone(hero.hips, 0, .1, 0, [
    paint(move(cyl(.23, .34, .62, 10), 0, .3, 0, 0, 0, 0, 1, 1, .82), grad(c.coat, c.coat2, 0, .62)),
    paint(move(cyl(.35, .39, .16, 10), 0, .0, 0, 0, 0, 0, 1, 1, .84), C('#276a74')), paint(move(cyl(.35, .35, .07, 10), 0, .1, 0, 0, 0, 0, 1, 1, .85), C(c.strap)), paint(move(box(.12, .1, .05, .02), 0, .1, .3), C(c.brass)),
    ...[-1, 1].map(s => paint(move(box(.07, .56, .04, .015), s * .15, .36, .235, -.12, 0, s * .05), C(c.strap))),
    paint(move(box(.13, .15, .1, .03), .26, .06, .2, 0, .5), C(c.boot)),
  ]);
  hero.pack = bone(hero.torso, 0, .3, -.2, [
    paint(move(box(.56, .62, .34, .1), 0, .08, -.2), grad(c.pack, c.pack2, -.25, .42)), paint(move(box(.6, .2, .38, .08), 0, .36, -.2), C('#a4552f')),
    paint(move(box(.4, .24, .14, .05), 0, -.06, -.42), C('#b9632f')), paint(move(cyl(.12, .12, .68, 10), 0, .55, -.2, 0, 0, Math.PI / 2), C('#5a9fb0')), ...[-.2, .2].map(x => paint(move(cyl(.128, .128, .05, 10), x, .55, -.2, 0, 0, Math.PI / 2), C(c.strap))),
    ...[-.17, .17].map(x => paint(move(box(.06, .5, .02, .008), x, .12, -.385), C(c.strap))),
    // pickaxe strapped to the side, lantern on the other
    paint(move(cyl(.026, .03, .95, 6), .34, .2, -.2, .1, 0, -.12), C('#8d583f')),
    paint(move(ico(.085, 1), -.36, -.05, -.22), C('#ffc45e'), 1.45), paint(move(cyl(.05, .1, .06, 8), -.36, .06, -.22), C(c.brass)), paint(move(cyl(.1, .1, .04, 8), -.36, -.15, -.22), C(c.brass)),
    paint(move(cyl(.075, .075, .4, 8), .19, .08, -.42), C('#d8e2e6')), paint(move(ico(.075, 1), .19, .28, -.42), C('#7fd6d0')),
  ]);
  hero.head = bone(hero.torso, 0, .66, .02, [
    paint(move(ico(.285, 2), 0, .2, 0, 0, 0, 0, 1, .96, .95), C(c.skin)), paint(move(new T.SphereGeometry(.315, 12, 7, 0, 6.3, 0, 1.45), 0, .22, -.02, -.12), grad('#6f362f', '#a65a41', .2, .55)), // leather cap
    ...[-1, 1].map(s => paint(move(ico(.1, 1), s * .285, .17, -.01, 0, 0, 0, .55, 1.25, 1), C(c.cap))), paint(move(TOR(.305, .03, 5, 18), 0, .315, -.01, Math.PI / 2 - .1), C(c.strap)),
    ...[-1, 1].flatMap(s => [paint(move(TOR(.092, .03, 6, 12), s * .108, .33, .275, -.3, s * .22), C(c.brass)), paint(move(new T.SphereGeometry(.086, 10, 6), s * .108, .33, .268, -.3, s * .22, 0, 1, 1, .45), C('#ffb14d'), .5)]), // goggles pushed up
    ...[-1, 1].map(s => paint(move(ico(.036, 1), s * .1, .165, .262, 0, 0, 0, .8, 1.25, .5), C('#2a1a22'))), paint(move(ico(.045, 1), 0, .11, .285), C('#e08a6c')),
    paint(move(TOR(.17, .085, 6, 12), 0, -.03, 0, Math.PI / 2 + .1), grad('#e0453f', '#ff7a66', -.1, .06)), // scarf wrap
  ]);
  const arm = s => { const a = bone(hero.torso, s * .29, .52, 0, [paint(move(new T.CapsuleGeometry(.085, .2, 6, 14), 0, -.13, 0), grad(c.coat, c.coat2, -.3, .05))]); a.low = bone(a, 0, -.28, 0, [paint(move(new T.CapsuleGeometry(.075, .13, 6, 14), 0, -.08, 0), C(c.coat)), paint(move(cyl(.1, .09, .09, 8), 0, -.16, 0), C(c.strap)), paint(move(ico(.105, 1), 0, -.25, 0), C(c.glove))]); return a; };
  const leg = s => { const l = bone(hero.hips, s * .13, -.02, 0, [paint(move(new T.CapsuleGeometry(.11, .14, 6, 14), 0, -.12, 0), C(c.pants)), paint(move(ico(.1, 1), 0, -.27, .015), C('#4a3955'))]);
    l.low = bone(l, 0, -.27, 0, [paint(move(cyl(.1, .115, .22, 8), 0, -.1, 0), C(c.boot)), paint(move(cyl(.135, .125, .07, 8), 0, -.01, 0), C('#9a5d45')), paint(move(box(.05, .05, .03, .01), s * .1, -.06, .09), C(c.brass))]);
    l.foot = bone(l.low, 0, -.2, 0, [paint(move(box(.22, .14, .36, .06), 0, -.06, .06), C('#653728')), paint(move(box(.23, .05, .38, .02), 0, -.125, .06), C('#3f2420')), paint(move(box(.2, .1, .14, .04), 0, -.03, .2), C('#7d4a38'))]); return l; };
  hero.aL = arm(1); hero.aR = arm(-1); hero.lL = leg(1); hero.lR = leg(-1);
  // the pick, held in the right hand while mining
  hero.pick = bone(hero.aR.low, 0, -.25, 0); hero.pickLevels = ['#b9c6d6', '#d86f3a', '#e8c24a', '#7fe6f0', '#56698c', '#ffb52e', '#bfeaff', '#ff9ad8', '#d6f0ff', '#ffcf5a', '#ff7a2a'].map((col, i) => { const m = new T.Mesh(merge([paint(move(cyl(.026, .032, .95, 6), 0, 0, .36, Math.PI / 2), C('#8d583f')), paint(move(TOR(.36, .045 + i * .004, 5, 9, 1.5), 0, -.33, .8, 0, Math.PI / 2, Math.PI / 2 - .75), C(col), i === 3 ? .9 : 0), paint(move(cyl(.045, .045, .1, 6), 0, 0, .8, Math.PI / 2), C(c.brass))]), M); m.castShadow = true; m.visible = false; hero.pick.add(m); return m; });
  // eyelids for blinking
  hero.lids = [-1, 1].map(s => { const m = new T.Mesh(paint(move(ico(.04, 1), s * .1, .168, .266, 0, 0, 0, .9, 1.3, .55), C(c.skin)), M); m.visible = false; hero.head.add(m); return m; });
  // WINGS. The glider is a pair of feathered wings that unfold out of the pack: an inner and an outer bone a side, so they can
  // spread, sweep back into a falcon's tuck, and fold away. Each glider upgrade has its own plumage (LOOKS).
  const WM = patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { rim: .3, leaf: .35, glowAttr: 1, day: .7, nightGlow: 1.3 });
  // one feather: a ridged blade, lighter down the shaft and darker at the edges so each one reads on its own
  const feather = (len, w, a, b, gl = 0, bend = .07, edge = .8) => { const g = new T.BufferGeometry(), P = [], Cc = [], G = [], rows = [[0, .55], [.35, 1], [.72, .82], [.93, .42]], col = C();
    rows.forEach(([u, k]) => { for (const sx of [-1, 0, 1]) { P.push([sx * w * .5 * k, (sx ? 0 : .014) - len * bend * u * u, -len * u]); col.copy(a).lerp(b, smooth(.3, 1, u)).multiplyScalar(sx ? edge : 1); Cc.push(col.toArray()); G.push(gl * smooth(.35, 1, u)); } });
    P.push([0, -len * bend, -len]); Cc.push(col.copy(b).toArray()); G.push(gl);
    const idx = []; for (let r = 0; r < 3; r++) { const o = r * 3; idx.push(o, o + 1, o + 4, o, o + 4, o + 3, o + 1, o + 2, o + 5, o + 1, o + 5, o + 4); } idx.push(9, 10, 12, 10, 11, 12);
    g.setAttribute('position', new T.Float32BufferAttribute(idx.flatMap(k => P[k]), 3)); g.setAttribute('color', new T.Float32BufferAttribute(idx.flatMap(k => Cc[k]), 3)); g.setAttribute('glow', new T.Float32BufferAttribute(idx.map(k => G[k]), 1)); g.computeVertexNormals(); return g; };
  const LOOKS = [ // span, base, tip, covert, spar, tip glow, primaries
    { span: .86, base: '#f3e6cf', tip: '#dcc59c', cov: '#ffb08f', spar: '#8d583f', glow: 0, n: 6, patch: ['#ff8f6a', '#f3e6cf', '#5fb7b0', '#f3e6cf'] }, // patchwork
    { span: .96, base: '#ffffff', tip: '#c2d0dc', cov: '#eef3f7', spar: '#b9c6d6', glow: 0, n: 7 },                                                    // tin-rib
    { span: 1.04, base: '#ffffff', tip: '#6fe3f2', cov: '#e8f8fb', spar: '#bfeef5', glow: .45, n: 8 },                                                 // skyglass
    { span: 1.14, base: '#fffaf5', tip: '#ff8f6f', cov: '#ffe3d4', spar: '#8f98ab', glow: .12, n: 9 },                                                 // reef
    { span: 1.22, base: '#fffaf0', tip: '#ffbf3a', cov: '#ffedc2', spar: '#e0b04e', glow: .5, n: 9 },                                                  // sunstone
    { span: 1.34, base: '#f7fbff', tip: '#7ab8ff', cov: '#e2efff', spar: '#cfe6ff', glow: .65, n: 10 },                                                // storm
  ];
  const Li = .7, Lo = .9;
  /* every plumage is built twice with the same feathers: spread for soaring, and closed into a narrow blade for the dive. The second is a morph target, so the fan shuts smoothly as he tucks. */
  const plume = (k, part) => { const g = plume1(k, part, 0), c = plume1(k, part, 1); g.morphAttributes.position = [c.attributes.position]; g.morphAttributes.normal = [c.attributes.normal]; return g; };
  const plume1 = (k, part, shut) => { const L = LOOKS[k], base = C(L.base), tip = C(L.tip), cov = C(L.cov), parts = [], S = L.span, pc = i => L.patch ? C(L.patch[i % L.patch.length]) : base;
    const fl = shut ? (part ? .84 : .7) : 1, fx = shut ? (part ? .5 : .85) : 1, fan = ry => shut ? (part ? -1.16 + (ry + .6) * .16 : -.52 + ry * .25) : ry, put = (g, x, y, z, ry) => { parts.push(move(g, x * fx, y, z, 0, fan(ry), 0)); }, spar = (r, len, x) => { const g = paint(move(new T.CapsuleGeometry(r, len, 3, 6), x, .03, .05, 0, 0, Math.PI / 2), C(L.spar)); parts.push(g); };
    if (part === 0) { // inner arm: broad secondaries, with two rows of coverts laid over them like tiles
      for (let i = 0; i < 6; i++) { const u = i / 5, len = lerp(.62, .92, u) * S, a = pc(i); put(feather(len * fl, .2 * S, a, L.patch ? a.clone().multiplyScalar(.8) : tip.clone().lerp(base, .55), L.glow * .25), .05 + u * (Li - .04), -.006 * i, 0, lerp(-.3, .06, u)); }
      for (let i = 0; i < 6; i++) { const u = i / 5, len = lerp(.3, .42, u) * S; put(feather(len * fl, .18 * S, cov, cov.clone().lerp(base, .6), 0, .1, .86), .04 + u * (Li - .04), .02, .03, lerp(-.25, .05, u)); }
      for (let i = 0; i < 5; i++) { const u = i / 4, len = lerp(.16, .2, u) * S; put(feather(len * fl, .17 * S, base, cov, 0, .12, .9), .09 + u * (Li - .1), .036, .05, lerp(-.2, .05, u)); }
      spar(.036, Li - .04, Li / 2);
    } else { // outer hand: the long primaries, fanned round to the tip with daylight between them
      const n = L.n; for (let i = 0; i < n; i++) { const u = i / (n - 1), len = (lerp(.95, 1.42, Math.sin(u * 2.4)) - u * .1) * S, a = pc(i + 1); put(feather(len * fl, lerp(.19, .12, u) * S, a, L.patch ? a.clone().multiplyScalar(.78) : tip, L.glow, .09), u * Lo * .95, -.006 * i, 0, lerp(-.04, -1.18, Math.pow(u, 1.35))); }
      for (let i = 0; i < 5; i++) { const u = i / 4, len = lerp(.44, .3, u) * S; put(feather(len * fl, .16 * S, cov, cov.clone().lerp(base, .6), 0, .1, .86), .03 + u * Lo * .78, .02, .03, lerp(-.04, -.8, u)); }
      for (let i = 0; i < 4; i++) { const u = i / 3, len = lerp(.2, .15, u) * S; put(feather(len * fl, .15 * S, base, cov, 0, .12, .9), .05 + u * Lo * .62, .036, .05, lerp(-.04, -.6, u)); }
      spar(.028, Lo * .7, Lo * .37);
    }
    return merge(parts); };
  hero.wings = [1, -1].map(s => { const side = new T.Group(); side.userData.s = s; side.position.set(s * .13, .2, -.34); hero.pack.add(side);
    const root = new T.Group(), inner = new T.Group(), outer = new T.Group(), tip = new T.Object3D(); side.add(root); root.add(inner); inner.add(outer); outer.position.x = Li; outer.add(tip); tip.position.set(Lo * 1.25, 0, -.75);
    const looks = LOOKS.map((L, k) => [0, 1].map(part => { const m = new T.Mesh(plume(k, part), WM); m.castShadow = true; m.visible = false; (part ? outer : inner).add(m); return m; }));
    return { side, root, inner, outer, tip, looks }; });
  hero.plume = plume; hero.feather = feather; hero.WM = WM; /* the cargo barge wears wings of the same make */
  hero.wingLook = 0; hero.dive = 0; hero.flare = 0; hero.open = 0;
  // scarf tails: a little cloth chain
  const n = 11, mk = off => ({ p: Array.from({ length: n }, () => V3(0, 5, 0)), o: Array.from({ length: n }, () => V3(0, 5, 0)), off, g: new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)).setIndex(Array.from({ length: n - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3]).flat()) });
  hero.scarves = [mk(V3(-.1, .0, -.2)), mk(V3(.06, -.02, -.2))]; const sm = patch(new T.MeshLambertMaterial({ color: c.scarf, side: T.DoubleSide, }), { rim: .5, leaf: .45 });
  hero.scarves.forEach(s => { s.m = new T.Mesh(s.g, sm); s.m.frustumCulled = false; s.m.castShadow = true; scene.add(s.m); });
  const anchor = V3(), tmp = V3(), side = V3();
  hero.scarf = (t, dt) => hero.scarves.forEach((s, si) => {
    anchor.copy(s.off); hero.head.localToWorld(anchor); s.p[0].copy(anchor); const h = 1 / 60, st = Math.min(3, Math.max(1, Math.round(dt / h))), seg = si ? .085 : .105;
    if (s.p[1].distanceTo(anchor) > 4) s.p.forEach((q, i) => { q.copy(anchor); q.y -= i * seg; s.o[i].copy(q); });
    for (let k = 0; k < st; k++) { for (let i = 1; i < n; i++) { const q = s.p[i], o = s.o[i]; tmp.copy(q).sub(o).multiplyScalar(.93); o.copy(q); q.add(tmp); const g = Math.sin(t * 5.2 + i * .75 + si) * .5 + .5; q.x += (.9 + g * .9) * .0030 + Math.sin(t * 6 - i * 1.1 + si * 2) * .0042; q.z += .0013 + Math.cos(t * 5.3 - i * .95) * .0040; q.y -= .0021 - Math.sin(t * 6.6 - i * 1.25 + si) * .0038; }
      for (let r = 0; r < 4; r++) for (let i = 1; i < n; i++) { const a = s.p[i - 1], q = s.p[i]; tmp.copy(q).sub(a); const L = tmp.length() || 1e-4; tmp.multiplyScalar((L - seg) / L); if (i === 1) q.sub(tmp); else { q.addScaledVector(tmp, -.5); a.addScaledVector(tmp, .5); } if (i === 1) s.p[0].copy(anchor); }
      // keep the cloth out of the backpack
      hero.torso.getWorldPosition(tmp); tmp.y += .4; const bx = tmp.x - Math.sin(hero.yaw) * .38, bz = tmp.z - Math.cos(hero.yaw) * .38; for (let i = 1; i < n; i++) { const q = s.p[i], dx = q.x - bx, dz = q.z - bz, dy = q.y - tmp.y, d = Math.hypot(dx, dy, dz); if (d < .44) { const f = .44 / Math.max(d, .01); q.set(bx + dx * f, tmp.y + dy * f + .002, bz + dz * f); } } }
    // one continuous ribbon: each point along the cloth gets a single pair of edge points, shared by the pieces on both sides of it, so it bends as one strip
    const a = s.g.attributes.position, w0 = si ? .06 : .08, prevSide = hero._ps || (hero._ps = V3());
    for (let i = 0; i < n; i++) { const A = s.p[Math.max(0, i - 1)], B = s.p[Math.min(n - 1, i + 1)], q = s.p[i]; tmp.copy(B).sub(A); side.set(tmp.z, 0, -tmp.x); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); side.y = .55; side.normalize();
      if (i && side.dot(prevSide) < 0) side.negate(); if (i) side.lerp(prevSide, .35).normalize(); prevSide.copy(side);
      const u = i / (n - 1), w = w0 * (.8 + .45 * Math.sin(Math.min(u * 1.35, 1) * Math.PI * .5)) * (i === n - 1 ? .7 : 1);
      a.setXYZ(i * 2, q.x - side.x * w, q.y - side.y * w, q.z - side.z * w); a.setXYZ(i * 2 + 1, q.x + side.x * w, q.y + side.y * w, q.z + side.z * w); }
    a.needsUpdate = true; s.g.computeVertexNormals();
  });
  scene.add(hero.root);
  hero.light = new T.PointLight('#ffb765', 0, 9, 1.7); hero.light.position.set(-.5, .9, -.3); hero.root.add(hero.light);
  // The pack stays one sensible size. Each storage upgrade changes how it is MADE instead: leather, then a brass frame, iron and
  // steel plate, and from the storm belt up a sealed shell with a lit core in the colour of the metal it is built from.
  const mkx = parts => { const m = new T.Mesh(merge(parts), M); m.castShadow = true; m.visible = false; hero.pack.add(m); return m; };
  const shell = (a, trim, glowCol, extra = []) => mkx([
    paint(move(box(.62, .74, .4, .13), 0, .13, -.2), grad(a[0], a[1], -.25, .5)), paint(move(box(.66, .09, .44, .04), 0, .46, -.2), C(trim)), paint(move(box(.66, .07, .44, .03), 0, -.2, -.2), C(trim)),
    paint(move(cyl(.145, .145, .7, 12), 0, .57, -.2, 0, 0, Math.PI / 2), C(a[1])), ...[-.27, .27].map(x => paint(move(cyl(.155, .155, .06, 12), x, .57, -.2, 0, 0, Math.PI / 2), C(trim))),
    paint(move(cyl(.11, .11, .04, 14), 0, .14, -.405, Math.PI / 2), C(glowCol), 1.5), paint(move(TOR(.125, .022, 5, 16), 0, .14, -.405), C(trim)),
    ...[-.2, .2].map(x => paint(move(box(.035, .4, .02, .008), x, .14, -.405), C(glowCol), .9)), ...extra]);
  hero.packTiers = [
    { from: 1, to: 5, m: mkx([paint(move(box(.2, .26, .2, .05), -.36, .14, -.2), C('#b9632f')), paint(move(box(.2, .26, .2, .05), .36, -.02, -.2), C('#a4552f'))]) },                       // side pouches
    { from: 2, to: 5, m: mkx([paint(move(cyl(.13, .11, .16, 8), .3, -.2, -.44), C('#5b6b7c')), paint(move(TOR(.1, .02, 4, 8, 3.2), .3, -.1, -.44), C('#3f4a58'))]) },                         // the pot
    { from: 3, to: 5, m: mkx([...[-.27, .27].map(x => paint(move(cyl(.022, .022, .86, 6), x, .16, -.39), C(c.brass))), paint(move(cyl(.022, .022, .56, 6), 0, .6, -.39, 0, 0, Math.PI / 2), C(c.brass)), paint(move(cyl(.022, .022, .56, 6), 0, -.26, -.39, 0, 0, Math.PI / 2), C(c.brass)), ...[[-.27, .6], [.27, .6], [-.27, -.26], [.27, -.26]].map(([x, y]) => paint(move(ico(.04, 1), x, y, -.39), C('#ffd27a')))]) }, // brass frame
    { from: 4, to: 5, m: mkx([...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => paint(move(box(.16, .16, .05, .02), x * .2, .08 + y * .22, -.385), C('#8f98ab'))), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => paint(move(ico(.022, 1), x * .2, .08 + y * .22, -.415), C('#d9dee8')))]) }, // iron corner plates
    { from: 5, to: 5, m: mkx([paint(move(box(.3, .3, .05, .02), 0, .08, -.39), C('#7f93b8')), paint(move(cyl(.05, .05, .04, 10), 0, .08, -.42, Math.PI / 2), C('#ffb52e'), 1.2)]) },         // steel plate with a sunstone lamp
    { from: 6, to: 6, m: shell(['#5f7fa3', '#8fb6d9'], '#cfe6ff', '#8fd8ff') },                                                                                                              // stormsilver shell
    { from: 7, to: 7, m: shell(['#cfd6ea', '#f4f6ff'], '#b9a6e8', '#d9b8ff', [paint(move(cyl(.012, .012, .34, 5), .24, .78, -.2), C('#b9a6e8')), paint(move(ico(.03, 1), .24, .96, -.2), C('#d9b8ff'), 1.4)]) }, // cloudsteel, with an aerial
    { from: 8, to: 8, m: shell(['#b8d4ea', '#e8f6ff'], '#d6f0ff', '#bfeaff', [...[-1, 1].map(s => paint(move(box(.03, .3, .22, .01), s * .34, .2, -.2, 0, 0, s * -.25), C('#d6f0ff'), .4))]) },                 // starmetal, with fins
    { from: 9, to: 9, m: shell(['#c9a24a', '#ffe08a'], '#fff0b8', '#ffcf5a', [...[-1, 1].map(s => paint(move(cyl(.05, .05, .05, 8), s * .2, -.1, -.405, Math.PI / 2), C('#ffcf5a'), 1.2))]) },                  // sunbrass, with twin vents
    { from: 10, to: 99, m: shell(['#3a2a35', '#6a4048'], '#ff9a4a', '#ff7a2a', [...[-1, 1].map(s => paint(move(box(.03, .34, .26, .01), s * .34, .2, -.2, 0, 0, s * -.3), C('#ff9a4a'), .7)), paint(move(TOR(.17, .018, 5, 18), 0, .14, -.405), C('#ff7a2a'), 1.2)]) }, // ember-forged
  ];
  // the head of the pick strapped to the pack matches the pick you own
  hero.packPicks = ['#b9c6d6', '#d86f3a', '#e8c24a', '#7fe6f0', '#56698c', '#ffb52e', '#bfeaff', '#ff9ad8', '#d6f0ff', '#ffcf5a', '#ff7a2a'].map((col, i) => { const m = new T.Mesh(merge([paint(move(TOR(.34, .042 + i * .006, 5, 9, 1.5), .39, .33, -.23, 0, Math.PI / 2, .85 - .02), C(col), i === 3 ? .6 : 0)]), M); m.castShadow = true; m.visible = !i; hero.pack.add(m); return m; });
  hero.setGear = (pickLevel, packLevel, tech = packLevel, wingLook = 0) => {
    hero.pickLevel = pickLevel; hero.packLevel = packLevel; hero.packTech = tech; hero.wingLook = clamp(wingLook, 1, LOOKS.length) - 1;
    hero.packTiers.forEach(p => p.m.visible = tech >= p.from && tech <= p.to);
    hero.wings.forEach(w => w.looks.forEach((pair, k) => pair.forEach(m => m.userData.on = k === hero.wingLook)));
  };

  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  hero.animate = (t, dt) => {
    const sp = Math.hypot(hero.vel.x, hero.vel.z), g = hero.grounded;
    // smoothed gait amounts, so starting and stopping ease in and out
    hero.w = ease(hero.w, g ? clamp(sp / 2.4) : 0, 10, dt);
    hero.run = ease(hero.run, clamp((sp - 5.4) / 2.8), 7, dt);
    hero.air = ease(hero.air, g ? 0 : 1, 14, dt);
    const W = hero.w, run = hero.run, A = hero.air, G = hero.glide, Mn = hero.mine;
    // stride matched to ground speed so the feet do not slide
    const stride = lerp(2.5, 4.3, run);
    if (g && sp > .25) hero.phase += dt * Math.max(sp, 2.2) / stride * Math.PI * 2;
    else if (g) { const rest = Math.round(hero.phase / Math.PI) * Math.PI; hero.phase = ease(hero.phase, rest, 9, dt); }
    else hero.phase += dt * 2.2;
    const p = hero.phase, S = Math.sin(p), Q = Math.cos(p), idle = Math.sin(t * 2.1), amp = W * lerp(.62, 1.02, run);

    // landing squash and stretch
    hero.squashV += (-hero.squash * 260 - hero.squashV * 17) * dt; hero.squash += hero.squashV * dt;
    const q = clamp(hero.squash, -.32, .3); b.scale.set(1 - q * .5, 1 + q, 1 - q * .5);

    // body: two soft bobs per stride, lean into speed and into turns
    const bob = (.5 - .5 * Math.cos(p * 2 + .6));
    b.position.y = W * (bob * lerp(.055, .12, run) - .035 * run - .02) + idle * .008 * (1 - W);
    b.position.x = S * .022 * W * (1 - run);
    /* in the air the body is a weight on a spring: it tips with speed, hangs upright in a hover, lifts in an updraft, rears back to land, and swings a little past level coming out of a dive */
    const hs = Math.hypot(hero.vel.x, hero.vel.z), hov = G * (1 - smooth(.8, 3.5, hs)) * (1 - hero.dive), fast = G * smooth(11, 20, hs), vnt = (hero.vent || 0) * G, land = (hero.landing || 0) * G, pull = (hero.pulling || 0) * G;
    const gBase = .8 - .32 * hov + .2 * fast - hero.flare * .22 - vnt * .35 - land * .5 - pull * .45, gT = G * lerp(gBase, Math.PI / 2 + clamp(Math.atan2(-hero.vel.y, hs + .01), 0, 1.3) * .75, hero.dive);
    if (hero.gp === undefined || dt > .1) { hero.gp = gT; hero.gpV = 0; } hero.gpV += ((gT - hero.gp) * 62 - hero.gpV * 8.5) * dt; hero.gp += hero.gpV * dt;
    b.rotation.set(W * lerp(.05, .24, run) * (1 - A) + hero.gp + Mn * .12, -hero.lean * 1.1 * G, hero.lean * (.6 + G * 1.5));
    hero.hips.rotation.set(0, S * lerp(.14, .22, run) * W, Q * .045 * W);
    hero.torso.rotation.set(idle * .015 + bob * .04 * W, -S * lerp(.2, .34, run) * W, -Q * .035 * W);
    hero.torso.scale.y = 1 + idle * .012 * (1 - W);
    // head stays level and looks where it is going
    hero.blink -= dt; if (hero.blink < -.12) hero.blink = 1.6 + Math.random() * 3.5; hero.lids.forEach(l => l.visible = hero.blink < 0);
    hero.head.rotation.set(-W * lerp(.03, .16, run) - G * .6 + idle * .02 - bob * .03 * W + Mn * .1, S * .1 * W + Math.sin(t * .6) * .16 * (1 - W) * (1 - Mn) - hero.lean * (.5 + G * .9), Q * .02 * W);

    // legs: swing from the hip, fold the knee on the way forward, roll the foot heel to toe
    const legPose = (L, ph, side) => {
      const s = Math.sin(ph), c2 = Math.cos(ph);
      const swing = -s * amp * lerp(.62, .95, run);
      const fold = Math.pow(Math.max(0, Math.cos(ph - .5)), 1.4);         // recovering leg
      const plant = Math.pow(Math.max(0, -Math.cos(ph + .35)), 2);       // weight-bearing leg
      const knee = amp * (.12 + fold * lerp(1.15, 1.9, run) + plant * .12);
      L.rotation.set(swing - A * (side > 0 ? .55 : -.25) * (1 - G) + G * (side > 0 ? .3 : .15) - hov * .42 + fast * .12 - land * .7 + Math.sin(t * 1.7 + side) * .05 * hov, 0, side * .03 * W - hero.lean * G * .7);
      L.low.rotation.x = (knee + A * (side > 0 ? .95 : .55)) * (1 - .9 * Math.max(hero.dive, fast * .6)) + hov * .45; L.rotation.x = lerp(L.rotation.x, .04 * side, hero.dive); L.rotation.z = lerp(L.rotation.z, -side * .05, hero.dive);
      L.foot.rotation.x = amp * (-.38 * Math.max(0, s) * (1 - fold) + .55 * Math.max(0, -s) * Math.max(0, c2) - fold * .3) + A * .45 + hero.dive * .75;
    };
    legPose(hero.lL, p, 1); legPose(hero.lR, p + Math.PI, -1);

    // arms: counter-swing with a trailing forearm; elbows tuck in when running
    const up = hero.vel.y > 0 ? 1 : .7, armAmp = amp * lerp(.5, .95, run);
    const armPose = (Arm, sgn, side) => {
      const sw = sgn * S * armAmp, lag = sgn * Math.sin(p - .5) * armAmp;
      Arm.rotation.set(sw - A * .45 - G * 2.2 + hero.dive * 2.75, 0, side * (.16 + W * .05 + A * up * .9 * (1 - G) + hero.dive * .1));
      Arm.low.rotation.x = -.22 - run * .95 * W * (1 - A) - Math.max(0, -lag) * .55 - W * .12;
    };
    armPose(hero.aL, 1, 1); armPose(hero.aR, -1, -1);
    // mining swing: wind up over the shoulder, strike, recover
    hero.pickLevels.forEach((m, i) => m.visible = Mn > .05 && i === hero.pickLevel); hero.packPicks.forEach((m, i) => m.visible = Mn <= .05 && i === hero.pickLevel);
    if (Mn > .01) {
      const k = hero.swing, wind = smooth(0, .45, k) * (1 - smooth(.45, .6, k)), hit = smooth(.45, .6, k) * (1 - smooth(.75, 1, k));
      const ax = lerp(-1.3, -2.75, wind) * (1 - hit) + -.75 * hit;
      hero.aR.rotation.x = lerp(hero.aR.rotation.x, ax, Mn); hero.aR.rotation.z = lerp(hero.aR.rotation.z, -.1, Mn);
      hero.aR.low.rotation.x = lerp(hero.aR.low.rotation.x, -.55 - wind * .5 + hit * .35, Mn);
      hero.aL.rotation.x = lerp(hero.aL.rotation.x, -.5 - wind * .3, Mn * .7);
      hero.torso.rotation.y += (wind * .35 - hit * .3) * Mn; hero.torso.rotation.x += (hit * .28 - wind * .12) * Mn;
      hero.pick.rotation.x = -.5 - wind * .5 + hit * .9;
    }

    // the pack lags behind the body a little, on a spring
    const vy = (b.position.y - hero.lastY) / Math.max(dt, .001); hero.lastY = b.position.y;
    hero.packV += ((-vy * .06 - hero.packLag) * 180 - hero.packV * 14) * dt; hero.packLag = clamp(hero.packLag + hero.packV * dt, -.2, .2);
    hero.pack.rotation.x = hero.packLag - q * .5 + W * .03; hero.pack.position.y = .3 + hero.packLag * .12;
    hero.pack.rotation.z = -Q * .03 * W;

    // wings: out of the pack and open as the glide takes hold, lifted in a flare. In a dive they lie back along the body like a falcon's: wrists out, feathers shut and trailing to the feet.
    { const D = hero.dive, F = hero.flare, o = hero.open = clamp(hero.open + (G > .5 ? 1.65 : -3.4) * dt, 0, 1), show = G > .02 || o > .02, pitch = b.rotation.x, e = smooth(0, .7, o), eo0 = smooth(.25, .9, o), eo = eo0 + Math.sin(eo0 * Math.PI) * .1 * (G > .5 ? 1 : 0), fanO = smooth(.5, 1, o), Dm = Math.max(smooth(.15, .9, D), 1 - fanO - Math.sin(fanO * Math.PI) * .14 * (G > .5 ? 1 : 0)), LK = LOOKS[hero.wingLook] || LOOKS[0], Dt = clamp(Dm, 0, 1);
      for (const w of hero.wings) { w.looks.forEach(pair => pair.forEach(m => { m.visible = show && !!m.userData.on; if (m.visible) m.morphTargetInfluences[0] = Dm; })); if (!show) continue;
        w.tip.position.set(lerp(.855 + 1.076 * LK.span, .43 + .93 * LK.span, Dt), -.08, lerp(-.445, -.31, Dt) * LK.span); const k = lerp(.28, 1.3, smooth(0, .55, o)) * (1 - .12 * D) * (1 + .06 * vnt); w.side.scale.set(w.side.userData.s * k, k, k);
        // the wings hold the air rather than sit stiff: each one is on a soft spring, loaded by speed, tilted by turns, with the tips trailing a beat behind
        const s = w.side.userData.s, sp = clamp(Math.hypot(hero.vel.x, hero.vel.z) / 12, 0, 2), sink = clamp(-hero.vel.y / 6, -.5, 2), turn = clamp(hero.lean * 2.6, -1, 1) * s, ph = t * 2.1 + s * .6;
        const zT = lerp(1.15, .2, e) + F * .28 - D * .3 + (1 - D) * (.07 * sink + .05 * sp + hov * .16 + vnt * .26 + land * .34 + pull * .22 - fast * .1 + Math.sin(t * 23 + s) * .018 * hov - turn * .34 + Math.sin(ph) * .045) * e, tipT = (.1 + .13 * sink + .06 * sp + hov * .14 + Math.sin(t * 31 + s * 2) * .05 * vnt - turn * .34 + Math.sin(ph - 1.1) * .07 + Math.sin(t * 15 + s) * .012 * sp) * e * (1 - D);
        if (w.z === undefined || dt > .1) { w.z = zT; w.tz = tipT; w.vz = w.vt = 0; } w.vz += ((zT - w.z) * 55 - w.vz * 7.5) * dt; w.z += w.vz * dt; w.vt += ((tipT - w.tz) * 38 - w.vt * 5) * dt; w.tz += w.vt * dt;
        w.root.rotation.set(lerp(-pitch * .92 - .2 - land * .45 - pull * .25 - vnt * .12, -1.46, D) + Math.sin(ph * .7) * .02 * e, lerp(.5, 0, e) + turn * .08 * e, w.z);
        w.inner.rotation.set(-.04 * sp * e, lerp(1.35, lerp(-.06 - hov * .12 + fast * .16, .62, D), e) + w.tz * .25, w.tz * .35); w.outer.rotation.set(-.07 * sp * e + w.tz * .2, lerp(-2.4, lerp(-.04 + fast * .3 - hov * .06, .8, D), eo) + w.tz * .3, w.tz); } }
    hero.light.intensity = U.uNight.value * 9 * (hero.lantern || 1) * (1 - .65 * Math.max(hero.dive, hero.pulling || 0)); hero.light.distance = 9 * Math.sqrt(hero.lantern || 1); hero.root.position.copy(hero.pos); hero.root.rotation.y = hero.yaw; hero.root.updateMatrixWorld(true); hero.scarf(t, dt);
  };
})();
