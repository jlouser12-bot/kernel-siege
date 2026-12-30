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
  /* No backpack: he is a winged person. hero.pack is still the bone on his back that the wings, the stowed pick and the carrying gear hang from (and that the menus draw for pack upgrades): a slim leather yoke between the shoulder blades, and pouches on the belt. */
  hero.pack = bone(hero.torso, 0, .3, -.2, [
    paint(move(box(.3, .3, .07, .03), 0, .17, -.015, .12), grad('#6b4038', '#8a5644', 0, .34)), paint(move(box(.1, .44, .05, .02), 0, .02, -.03, .05), C(c.strap)),
    ...[-1, 1].flatMap(s => [paint(move(box(.05, .2, .03, .01), s * .13, .34, .0, .5, 0, s * -.35), C(c.strap))]),
    paint(move(box(.17, .19, .11, .04), -.2, -.3, -.1, 0, .25), grad('#a4552f', c.pack, -.4, -.2)), paint(move(box(.18, .07, .12, .03), -.2, -.22, -.1, 0, .25), C('#8a4628')), paint(move(box(.035, .05, .02, .008), -.215, -.27, -.16, 0, .25), C(c.brass)),
    /* a small belt lantern, and the loop the pick hangs in */
    paint(move(ico(.05, 1), -.36, -.36, .06), C('#ffc45e'), 1.1), paint(move(cyl(.028, .05, .035, 8), -.36, -.3, .06), C(c.brass)), paint(move(cyl(.05, .05, .02, 8), -.36, -.415, .06), C(c.brass)),
    paint(move(TOR(.04, .014, 4, 10), .3, -.24, -.12, Math.PI / 2), C(c.strap)),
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
  /* wing colours he can wear on any plumage: one sweep from the shoulder to the tips, light to dark. hero.setWingColor(name) picks one; with none set, the storm wings wear ember (his choice). */
  const RAMPS = hero.WING_COLORS = { dawn: ['#ffffff', '#fff3d6', '#ffd27a', '#ff9a6b', '#c2456b'], glacier: ['#ffffff', '#e6f4ff', '#9fd0ff', '#4f86e0', '#27348f'], ember: ['#fff6e0', '#ffd98a', '#ff9a3c', '#d9482b', '#6e1730'], aurora: ['#ffffff', '#dcfff2', '#7fe6c8', '#4aa6d9', '#6a3fb5'], fire: ['#fff3c4', '#ffc94a', '#ff8a1f', '#e0401f', '#6a1226'] }; let RN = null; /* 'fire' is ember made of flame: every long feather ends in a tongue of fire that licks and flickers (two more wing shapes, blended by time, so it costs nothing to move) */
  const Li = .7, Lo = .9, FOLD = hero.FOLD = Object.assign({ k: .72, rx: -1.2, ry: .12, rz: .38, ai: -.85, ao: 2.2, pl: .8, sl: .72, px: .45, pf: -1.32, ps: .3, sf: .9, ss: .5, x: .085, y: .2, z: -.06 }, window.FOLD || {});
  /* every plumage is built twice with the same feathers: spread for soaring, and closed into a narrow blade for the dive. The second is a morph target, so the fan shuts smoothly as he tucks. */
  const plume = (k, part) => { const g = plume1(k, part, 0), m = [1, 2].concat(RN === 'fire' ? [3, 4, 5] : []).map(q => plume1(k, part, q)); g.morphAttributes.position = m.map(x => x.attributes.position); g.morphAttributes.normal = m.map(x => x.attributes.normal); return g; };
  const plume1 = (k, part, shut0) => { const out = shut0 === 5, flick = shut0 > 2 && !out ? shut0 - 2 : 0, shut = flick || out ? 0 : shut0, fire = RN === 'fire', L = LOOKS[k], base = C(L.base), tip = C(L.tip), cov = C(L.cov), parts = [], S = L.span, pc = i => L.patch ? C(L.patch[i % L.patch.length]) : base, RP = (RN && RAMPS[RN] || L.ramp) && (RN && RAMPS[RN] || L.ramp).map(x => C(x)), GL = RP ? .1 : L.glow, ramp = x => { x = clamp(x) * (RP.length - 1); const i = Math.min(x | 0, RP.length - 2); return RP[i].clone().lerp(RP[i + 1], x - i); }, sp = u => part ? .42 + u * .58 : u * .42; /* a ramp paints the whole wing as one sweep of colour from the shoulder out to the tip, and each feather from its root to its end */
    const fold = shut === 2, fl = fold ? (part ? FOLD.pl : FOLD.sl) : shut ? (part ? .84 : .7) : 1, fx = fold ? (part ? FOLD.px : 1) : shut ? (part ? .5 : .85) : 1, fan = ry => fold ? (part ? FOLD.pf + (ry + .6) * FOLD.ps : FOLD.sf + ry * FOLD.ss) : shut ? (part ? -1.16 + (ry + .6) * .16 : -.52 + ry * .25) : ry, put = (g, x, y, z, ry) => { parts.push(move(g, x * fx, y, z, 0, fan(ry), 0)); }, spar = (r, len, x) => { const q = fold && part ? .5 : 1, g = paint(move(new T.CapsuleGeometry(r, len * q, 3, 6), x * q, .03, .05, 0, 0, Math.PI / 2), C(L.spar)); parts.push(g); };
    if (part === 0) { // inner arm: broad secondaries, with two rows of coverts laid over them like tiles
      for (let i = 0; i < 6; i++) { const u = i / 5, len = lerp(.62, .92, u) * S, a = RP ? ramp(sp(u) * .7) : pc(i); put(feather(len * fl, .2 * S, a, RP ? ramp(sp(u) * .7 + .42) : L.patch ? a.clone().multiplyScalar(.8) : tip.clone().lerp(base, .55), GL * .25), .05 + u * (Li - .04), -.006 * i, 0, lerp(-.3, .06, u));
        if (fire && i > 3) { const big = flick && (i + flick) % 2 === 0, tl = len * fl * (out ? .01 : shut0 === 2 ? .16 : big ? .34 : flick ? .2 : .26), t = feather(tl, .13 * S * (out ? .05 : 1), C('#ffd27a'), C('#ff6a24'), .25, 0, .9); t.rotateY(flick ? ((i + flick) % 2 ? .28 : -.3) : (i % 2 ? .07 : -.07)); t.translate(0, .012, -len * fl * .82); put(t, .05 + u * (Li - .04), -.006 * i, 0, lerp(-.3, .06, u)); } }
      for (let i = 0; i < 6; i++) { const u = i / 5, len = lerp(.3, .42, u) * S; put(feather(len * fl, .18 * S, RP ? ramp(sp(u) * .45) : cov, RP ? ramp(sp(u) * .45 + .2) : cov.clone().lerp(base, .6), 0, .1, .86), .04 + u * (Li - .04), .02, .03, lerp(-.25, .05, u)); }
      for (let i = 0; i < 5; i++) { const u = i / 4, len = lerp(.16, .2, u) * S; put(feather(len * fl, .17 * S, RP ? ramp(sp(u) * .25) : base, RP ? ramp(sp(u) * .3 + .1) : cov, 0, .12, .9), .09 + u * (Li - .1), .036, .05, lerp(-.2, .05, u)); }
      spar(.036, Li - .04, Li / 2);
    } else { // outer hand: the long primaries, fanned round to the tip with daylight between them
      const n = L.n; for (let i = 0; i < n; i++) { const u = i / (n - 1), len = (lerp(.95, 1.42, Math.sin(u * 2.4)) - u * .1) * S, a = RP ? ramp(sp(u) * .7) : pc(i + 1); put(feather(len * fl, lerp(.19, .12, u) * S, a, RP ? ramp(sp(u) * .6 + .42) : L.patch ? a.clone().multiplyScalar(.78) : tip, GL, .09), u * Lo * .95, -.006 * i, 0, lerp(-.04, -1.18, Math.pow(u, 1.35)));
        if (fire) { const big = flick && (i + flick) % 2 === 0, tl = len * fl * (out ? .01 : shut0 === 2 ? .2 : big ? .5 : flick ? .28 : .37), t = feather(tl, lerp(.13, .085, u) * S * (out ? .05 : 1), C('#ffe08a'), C('#ff5a1f'), .32, 0, .9); t.rotateY(flick ? ((i + flick) % 2 ? .3 : -.34) : (i % 2 ? .08 : -.08)); t.rotateX(flick ? (big ? .12 : -.08) : 0); t.translate(0, .012, -len * fl * .8); put(t, u * Lo * .95, -.006 * i, 0, lerp(-.04, -1.18, Math.pow(u, 1.35))); } }
      for (let i = 0; i < 5; i++) { const u = i / 4, len = lerp(.44, .3, u) * S; put(feather(len * fl, .16 * S, RP ? ramp(sp(u) * .45) : cov, RP ? ramp(sp(u) * .45 + .2) : cov.clone().lerp(base, .6), 0, .1, .86), .03 + u * Lo * .78, .02, .03, lerp(-.04, -.8, u)); }
      for (let i = 0; i < 4; i++) { const u = i / 3, len = lerp(.2, .15, u) * S; put(feather(len * fl, .15 * S, RP ? ramp(sp(u) * .25) : base, RP ? ramp(sp(u) * .3 + .1) : cov, 0, .12, .9), .05 + u * Lo * .62, .036, .05, lerp(-.04, -.6, u)); }
      spar(.028, Lo * .7, Lo * .37);
    }
    return merge(parts); };
  if (window.WING_RAMP) Object.assign(LOOKS[LOOKS.length - 1], window.WING_RAMP); const PG = []; /* both wings share one set of feathers */
  hero.wings = [1, -1].map(s => { const side = new T.Group(); side.userData.s = s; side.position.set(s * FOLD.x, FOLD.y, FOLD.z); hero.pack.add(side);
    const root = new T.Group(), inner = new T.Group(), outer = new T.Group(), tip = new T.Object3D(); side.add(root); root.add(inner); inner.add(outer); outer.position.x = Li; outer.add(tip); tip.position.set(Lo * 1.25, 0, -.75);
    const looks = LOOKS.map((L, k) => [0, 1].map(part => { const m = new T.Mesh(PG[k * 2 + part] ||= plume(k, part), WM); m.castShadow = true; m.visible = false; (part ? outer : inner).add(m); return m; }));
    return { side, root, inner, outer, tip, looks }; });
  const GC = {}, wingColors = () => { const k = hero.wingLook, name = hero.wingColor === undefined ? (typeof ST !== 'undefined' && ST && ST.emberWings ? 'fire' : k === LOOKS.length - 1 ? 'ember' : null) : RAMPS[hero.wingColor] ? hero.wingColor : null; for (const w of hero.wings) w.looks[k].forEach((m, part) => { let g = PG[k * 2 + part]; if (name) { const key = name + k + part; if (!GC[key]) { RN = name; GC[key] = plume(k, part); RN = null; } g = GC[key]; } if (m.geometry !== g) { m.geometry = g; m.updateMorphTargets(); } }); };
  hero.setPlume = name => hero.setWingColor(name);
  /* a pair of folded wings as a prop (the ember cradle on the frost crown shows the real thing): hero.foldedWings('fire') returns a Group about 1.2 m tall, wing roots at its origin, facing -z like on his back */
  hero.foldedWings = (name = 'fire', k = LOOKS.length - 1) => { const G = new T.Group(); RN = RAMPS[name] ? name : null; const geo = [plume(k, 0), plume(k, 1)]; RN = null; for (const sd of [1, -1]) { const side = new T.Group(), root = new T.Group(), inner = new T.Group(), outer = new T.Group(), kf = FOLD.k / Math.pow(LOOKS[k].span, .7); side.position.set(sd * FOLD.x, 0, 0); side.scale.set(sd * kf, kf, kf); root.rotation.set(FOLD.rx, FOLD.ry, FOLD.rz); inner.rotation.y = FOLD.ai; outer.position.x = Li; outer.rotation.y = FOLD.ao; G.add(side); side.add(root); root.add(inner); inner.add(outer); geo.forEach((g, part) => { const m = new T.Mesh(g, WM); m.morphTargetInfluences[1] = 1; m.castShadow = true; (part ? outer : inner).add(m); }); } return G; };
  hero.setWingColor = name => { hero.wingColor = name; wingColors(); }; /* 'dawn', 'glacier', 'ember', 'aurora'; null or '' for the plumage's own colours; undefined for the default */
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
      /* keep the cloth out of his back and the folded wings */
      hero.torso.getWorldPosition(tmp); tmp.y += .4; const bx = tmp.x - Math.sin(hero.yaw) * .1, bz = tmp.z - Math.cos(hero.yaw) * .1; for (let i = 1; i < n; i++) { const q = s.p[i], dx = q.x - bx, dz = q.z - bz, dy = q.y - tmp.y, d = Math.hypot(dx, dy, dz); if (d < .36) { const f = .36 / Math.max(d, .01); q.set(bx + dx * f, tmp.y + dy * f + .002, bz + dz * f); } } }
    // one continuous ribbon: each point along the cloth gets a single pair of edge points, shared by the pieces on both sides of it, so it bends as one strip
    const a = s.g.attributes.position, w0 = si ? .06 : .08, prevSide = hero._ps || (hero._ps = V3());
    for (let i = 0; i < n; i++) { const A = s.p[Math.max(0, i - 1)], B = s.p[Math.min(n - 1, i + 1)], q = s.p[i]; tmp.copy(B).sub(A); side.set(tmp.z, 0, -tmp.x); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); side.y = .55; side.normalize();
      if (i && side.dot(prevSide) < 0) side.negate(); if (i) side.lerp(prevSide, .35).normalize(); prevSide.copy(side);
      const u = i / (n - 1), w = w0 * (.8 + .45 * Math.sin(Math.min(u * 1.35, 1) * Math.PI * .5)) * (i === n - 1 ? .7 : 1);
      a.setXYZ(i * 2, q.x - side.x * w, q.y - side.y * w, q.z - side.z * w); a.setXYZ(i * 2 + 1, q.x + side.x * w, q.y + side.y * w, q.z + side.z * w); }
    a.needsUpdate = true; s.g.computeVertexNormals();
  });
  scene.add(hero.root);
  hero.light = new T.PointLight('#ffb765', 0, 9, 1.7); hero.light.position.set(-.45, .75, .1); hero.root.add(hero.light);
  /* Carrying gear instead of a pack. Each storage upgrade shows in how the harness is MADE: more pouches, brass, iron and steel fittings, and from the storm belt up a slim spine of the metal it is built from with a softly lit core. */
  const mkx = parts => { const m = new T.Mesh(merge(parts), M); m.castShadow = true; m.visible = false; hero.pack.add(m); return m; };
  const pouch = (x, y, z, ry, a, b, w = .16) => [paint(move(box(w, .17, .1, .035), x, y, z, 0, ry), C(a)), paint(move(box(w + .01, .06, .11, .025), x, y + .07, z, 0, ry), C(b))];
  const shell = (a, trim, glowCol, extra = []) => mkx([
    paint(move(box(.1, .46, .06, .028), 0, .05, -.035, .06), grad(a[0], a[1], -.2, .3)), paint(move(box(.125, .04, .07, .015), 0, .27, -.022, .06), C(trim)), paint(move(box(.125, .04, .07, .015), 0, -.17, -.048, .06), C(trim)),
    paint(move(cyl(.034, .034, .025, 12), 0, .17, -.066, Math.PI / 2 + .06), C(glowCol), 1), paint(move(TOR(.042, .011, 5, 14), 0, .17, -.068, .06), C(trim)),
    paint(move(box(.018, .2, .012, .005), 0, -.03, -.068, .06), C(glowCol), .7),
    ...pouch(.02, -.31, -.12, 0, a[0], trim, .15), ...extra]);
  hero.packTiers = [
    { from: 1, to: 5, m: mkx(pouch(.02, -.31, -.12, 0, '#b9632f', '#8a4628', .15)) },                                                                                                   // a second belt pouch
    { from: 2, to: 5, m: mkx([...[[.14, .12], [.16, -.02]].flatMap(([x, y]) => [paint(move(box(.085, .1, .05, .02), x, y, .425 + (y < 0 ? .03 : 0), -.1, 0, -.05), C('#a4552f')), paint(move(box(.09, .035, .055, .012), x, y + .04, .425 + (y < 0 ? .03 : 0), -.1, 0, -.05), C('#8a4628'))])]) }, // bandolier pouches on the chest strap
    { from: 3, to: 5, m: mkx([...[[-.13, .29], [.13, .29], [-.13, .05], [.13, .05]].map(([x, y]) => paint(move(ico(.024, 1), x, y, -.055 + (y < .1 ? -.012 : .016)), C('#ffd27a'))), paint(move(box(.3, .028, .02, .008), 0, .17, -.058, .12), C(c.brass))]) },              // brass studs and a cross bar on the yoke
    { from: 4, to: 5, m: mkx([paint(move(box(.15, .1, .02, .008), -.2, -.31, -.19, 0, .25), C('#8f98ab')), paint(move(box(.13, .1, .02, .008), .02, -.32, -.205), C('#8f98ab')), ...[-1, 1].map(s => paint(move(box(.1, .09, .025, .01), s * .1, .29, -.04, .12), C('#8f98ab')))]) }, // iron plates
    { from: 5, to: 5, m: mkx([paint(move(box(.12, .12, .03, .012), 0, .17, -.062, .12, 0, Math.PI / 4), C('#7f93b8')), paint(move(cyl(.032, .032, .03, 10), 0, .17, -.078, Math.PI / 2 + .12), C('#ffb52e'), 1)]) },       // steel plate with a sunstone stud
    { from: 6, to: 6, m: shell(['#5f7fa3', '#8fb6d9'], '#cfe6ff', '#8fd8ff') },                                                                                                              // stormsilver spine
    { from: 7, to: 7, m: shell(['#cfd6ea', '#f4f6ff'], '#b9a6e8', '#d9b8ff', [paint(move(cyl(.008, .008, .22, 5), .06, .43, -.01), C('#b9a6e8')), paint(move(ico(.02, 1), .06, .55, -.01), C('#d9b8ff'), 1.2)]) }, // cloudsteel, with an aerial
    { from: 8, to: 8, m: shell(['#b8d4ea', '#e8f6ff'], '#d6f0ff', '#bfeaff', [...[-1, 1].map(s => paint(move(box(.016, .2, .09, .006), s * .09, .02, -.09, .06, 0, s * -.2), C('#d6f0ff'), .35))]) },             // starmetal, with fins
    { from: 9, to: 9, m: shell(['#c9a24a', '#ffe08a'], '#fff0b8', '#ffcf5a', [...[-1, 1].map(s => paint(move(cyl(.026, .026, .03, 8), s * .045, -.16, -.09, Math.PI / 2 + .06), C('#ffcf5a'), 1))]) },              // sunbrass, with twin vents
    { from: 10, to: 99, m: shell(['#3a2a35', '#6a4048'], '#ff9a4a', '#ff7a2a', [...[-1, 1].map(s => paint(move(box(.016, .22, .1, .006), s * .09, .02, -.09, .06, 0, s * -.24), C('#ff9a4a'), .6)), paint(move(TOR(.085, .01, 5, 16), 0, .17, -.08, .06), C('#ff7a2a'), 1)]) }, // ember-forged
  ];
  /* the pick hangs in a loop at his hip when he is not swinging it, and matches the pick he owns */
  hero.packPicks = ['#b9c6d6', '#d86f3a', '#e8c24a', '#7fe6f0', '#56698c', '#ffb52e', '#bfeaff', '#ff9ad8', '#d6f0ff', '#ffcf5a', '#ff7a2a'].map((col, i) => { const m = new T.Mesh(merge([paint(move(cyl(.022, .026, .6, 6), 0, -.26, 0), C('#8d583f')), paint(move(cyl(.036, .036, .07, 6), 0, .02, 0), C(c.brass)), paint(move(TOR(.25, .034 + i * .004, 5, 9, 1.5), 0, -.23, 0, 0, Math.PI / 2, Math.PI / 2 - .75), C(col), i === 3 ? .6 : 0)]), M); m.position.set(.3, -.2, -.1); m.rotation.set(.5, 0, -.08); m.scale.setScalar(.72); m.castShadow = true; m.visible = !i; hero.pack.add(m); return m; });
  hero.setGear = (pickLevel, packLevel, tech = packLevel, wingLook = 0) => {
    hero.pickLevel = pickLevel; hero.packLevel = packLevel; hero.packTech = tech; hero.wingLook = clamp(wingLook, 1, LOOKS.length) - 1; hero.hasWings = wingLook > 0; wingColors();
    hero.packTiers.forEach(p => p.m.visible = tech >= p.from && tech <= p.to);
    hero.wings.forEach(w => w.looks.forEach((pair, k) => pair.forEach(m => m.userData.on = k === hero.wingLook)));
  };

  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const BK = window.HELD && HELD.bank ? 1 : 0, BKMAX = .9 * (BK ? Math.min(1, +HELD.bank || 1) : 1), bkAx = new THREE.Vector3(0, 0, 1), bkQ = new THREE.Quaternion(); /* HELD.bank: the deeper banking (roll about the line of flight, wings join in, he slides off screen centre) */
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
    /* BANKING. A big bird or an airliner turns by rolling its whole body into the turn: the faster it flies and the tighter it turns, the steeper the roll (tan bank = speed x turn rate / gravity), capped near 40 degrees. The roll eases in, is held through the turn and eases out more slowly, with a small settle at the end; the head stays nearly level and looks into the turn. In a dive none of this applies. */
    { let dy = hero.yaw - (hero._yaw === undefined ? hero.yaw : hero._yaw); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hero._yaw = hero.yaw; const om = dt > 1e-4 && dt < .1 ? dy / dt : 0, want = G > .5 ? (BK ? clamp(Math.atan(-om * Math.max(hs, 6) / 9.8 * .8) * 1.12, -BKMAX, BKMAX) : clamp(Math.atan(-om * Math.max(hs, 6) / 9.8 * .55), -.72, .72)) : 0, bt = hero.bankT || 0;
      hero.bankT = ease(bt, want, Math.abs(want) > Math.abs(bt) || want * bt < 0 ? (BK ? 6 : 7) : (BK ? 1.35 : 1.7), dt); if (hero.bank === undefined || dt > .1) { hero.bank = 0; hero.bankV = 0; } hero.bankV += ((hero.bankT - hero.bank) * (BK ? 30 : 34) - hero.bankV * (BK ? 7.2 : 8.5)) * dt; hero.bank += hero.bankV * dt;
      if (BK) { const rollNow = hero.bank * G * (1 - hero.dive); hero.bankRoll = rollNow; hero.bankShift = ease(hero.bankShift || 0, rollNow / BKMAX, Math.abs(rollNow) > Math.abs((hero.bankShift || 0) * BKMAX) ? 3.2 : 1.9, dt); /* -1..1, trails the roll by a beat: main.js slides the camera by it */ } }
    const L2 = lerp((BK ? clamp(hero.bank, -.72, .72) : hero.bank) / 2.1, hero.lean, hero.dive), WB = BK ? hero.bank / BKMAX * (1 - hero.dive) * G : 0;
    const gBase = .8 - .32 * hov + .2 * fast - hero.flare * .22 - vnt * .35 - land * .5 - pull * .45, gT = G * lerp(gBase, Math.PI / 2 + clamp(Math.atan2(-hero.vel.y, hs + .01), 0, 1.3) * .75, hero.dive);
    if (hero.gp === undefined || dt > .1) { hero.gp = gT; hero.gpV = 0; } hero.gpV += ((gT - hero.gp) * 62 - hero.gpV * 8.5) * dt; hero.gp += hero.gpV * dt;
    b.rotation.set(W * lerp(.05, .24, run) * (1 - A) + hero.gp + Mn * .12, -L2 * lerp(.7, 1.1, hero.dive) * G, hero.lean * .6 * (1 - G) + (BK ? hero.lean * hero.dive : L2) * 2.1 * G);
    hero.hips.rotation.set(0, S * lerp(.14, .22, run) * W, Q * .045 * W);
    hero.torso.rotation.set(idle * .015 + bob * .04 * W, -S * lerp(.2, .34, run) * W, -Q * .035 * W);
    hero.torso.scale.y = 1 + idle * .012 * (1 - W);
    // head stays level and looks where it is going
    hero.blink -= dt; if (hero.blink < -.12) hero.blink = 1.6 + Math.random() * 3.5; hero.lids.forEach(l => l.visible = hero.blink < 0);
    hero.head.rotation.set(-W * lerp(.03, .16, run) - G * .6 + idle * .02 - bob * .03 * W + Mn * .1, S * .1 * W + Math.sin(t * .6) * .16 * (1 - W) * (1 - Mn) - hero.lean * .5 * (1 - G) - L2 * 1.4 * G, Q * .02 * W - hero.bank * .6 * G * (1 - hero.dive));

    // legs: swing from the hip, fold the knee on the way forward, roll the foot heel to toe
    const legPose = (L, ph, side) => {
      const s = Math.sin(ph), c2 = Math.cos(ph);
      const swing = -s * amp * lerp(.62, .95, run);
      const fold = Math.pow(Math.max(0, Math.cos(ph - .5)), 1.4);         // recovering leg
      const plant = Math.pow(Math.max(0, -Math.cos(ph + .35)), 2);       // weight-bearing leg
      const knee = amp * (.12 + fold * lerp(1.15, 1.9, run) + plant * .12);
      L.rotation.set(swing - A * (side > 0 ? .55 : -.25) * (1 - G) + G * (side > 0 ? .3 : .15) - hov * .42 + fast * .12 - land * .7 + Math.sin(t * 1.7 + side) * .05 * hov, 0, side * .03 * W - L2 * G * .7);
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

    // wings: folded on his back when he walks, unfolding from the shoulders and open as the glide takes hold, lifted in a flare. In a dive they lie back along the body like a falcon's: wrists out, feathers shut and trailing to the feet.
    { const D = hero.dive, F = hero.flare, o = hero.open = clamp(hero.open + (G > .5 ? 1.65 : -2.5) * dt, 0, 1), show = hero.hasWings || G > .02 || o > .02, Fm = 1 - smooth(0, .45, o), FO = hero.FOLD, pitch = b.rotation.x, e = smooth(0, .7, o), eo0 = smooth(.25, .9, o), eo = eo0 + Math.sin(eo0 * Math.PI) * .1 * (G > .5 ? 1 : 0), fanO = smooth(.5, 1, o), Dm = Math.max(smooth(.15, .9, D), 1 - fanO - Math.sin(fanO * Math.PI) * .14 * (G > .5 ? 1 : 0)), LK = LOOKS[hero.wingLook] || LOOKS[0], Dt = clamp(Dm, 0, 1);
      /* standing still for a while, he shakes his folded wings out and settles them again, the way a resting bird does */
      const still = W < .04 && G < .02 && o < .01 && A < .04 && Mn < .04; hero.idleT = still ? (hero.idleT || 0) + dt : 0; if (hero.idleT > (hero.rufAt || 7)) { hero.ruf = 1.3; hero.idleT = 0; hero.rufAt = 9 + (Math.sin(t * 12.9898) * .5 + .5) * 7; } hero.ruf = still ? Math.max(0, (hero.ruf || 0) - dt) : 0; /* and just after they fold away from a glide they give one small settling shrug */ if (o < .02 && hero.oWas >= .02) hero.settle = .6; hero.oWas = o; hero.settle = Math.max(0, (hero.settle || 0) - dt); const RF = Math.max(hero.ruf > 0 ? Math.pow(Math.sin(Math.PI * (1 - hero.ruf / 1.3)), 2) : 0, hero.settle > 0 ? .55 * Math.pow(Math.sin(Math.PI * (1 - hero.settle / .6)), 2) : 0);
      for (const w of hero.wings) { const s0 = w.side.userData.s; w.looks.forEach(pair => pair.forEach(m => { m.visible = show && !!m.userData.on; if (m.visible) { const I = m.morphTargetInfluences; I[0] = Dm * (1 - Fm); I[1] = Fm * (1 - .2 * RF); if (I.length > 3) { const ig = hero.ignite === undefined ? 1 : clamp(hero.ignite), q = (1 - .55 * Fm) * ig; I[4] = 1 - ig; /* hero.ignite 0..1: the flames grow out of the feather tips (0 = plain ember feathers) */ I[2] = (.5 + .5 * Math.sin(t * 11.3 + s0)) * q; I[3] = (.5 + .5 * Math.sin(t * 7.1 + 2 + s0 * 2)) * q; } } })); if (!show) continue;
        w.tip.position.set(lerp(.855 + 1.076 * LK.span, .43 + .93 * LK.span, Dt), -.08, lerp(-.445, -.31, Dt) * LK.span); const k = lerp(FO.k / Math.pow(LK.span, .7), 1.3, smooth(0, .55, o)) * (1 - .12 * D) * (1 + .06 * vnt); w.side.scale.set(w.side.userData.s * k, k, k);
        // the wings hold the air rather than sit stiff: each one is on a soft spring, loaded by speed, tilted by turns, with the tips trailing a beat behind
        const s = w.side.userData.s, sp = clamp(Math.hypot(hero.vel.x, hero.vel.z) / 12, 0, 2), sink = clamp(-hero.vel.y / 6, -.5, 2), turn = clamp(L2 * 2.6, -1, 1) * s * lerp(.45, 1, hero.dive), ph = t * 2.1 + s * .6;
        const rest = (1 - e) * (Math.sin(t * 1.6 + s * .4) * .012 + RF * (.2 + Math.sin(t * 27 + s) * .04) + A * .1 + W * Math.sin(p * 2 + .9) * .02), zT = lerp(FO.rz, .2, e) + rest + F * .28 - D * .3 + (1 - D) * (.07 * sink + .05 * sp + hov * .16 + vnt * .26 + land * .34 + pull * .22 - fast * .1 + Math.sin(t * 23 + s) * .018 * hov - turn * (BK ? .12 : .34) + Math.sin(ph) * .045) * e, tipT = (.1 + .13 * sink + .06 * sp + hov * .14 + Math.sin(t * 31 + s * 2) * .05 * vnt - turn * (BK ? .16 : .34) + Math.sin(ph - 1.1) * .07 + Math.sin(t * 15 + s) * .012 * sp) * e * (1 - D);
        const flat = BK ? smooth(0, .55, Math.abs(WB)) * e * (1 - D) : 0, zF = lerp(zT, .03 + Math.sin(ph) * .02, flat), tF = lerp(tipT, .02 + Math.sin(ph - 1.1) * .03, flat); /* BK: in a bank the upward V of the wings flattens out, so both wings lie on one straight tilted line through his shoulders */
        if (w.z === undefined || dt > .1) { w.z = zF; w.tz = tF; w.vz = w.vt = 0; } w.vz += ((zF - w.z) * 55 - w.vz * 7.5) * dt; w.z += w.vz * dt; w.vt += ((tF - w.tz) * 38 - w.vt * 5) * dt; w.tz += w.vt * dt;
        w.root.rotation.set(lerp(FO.rx + A * .12 - W * run * .1, lerp(-pitch * .92 - .2 - land * .45 - pull * .25 - vnt * .12, -1.46, D), e) + Math.sin(ph * .7) * .02 * e, lerp(FO.ry, 0, e) + turn * .08 * e, w.z);
        w.inner.rotation.set(-.04 * sp * e, lerp(FO.ai + rest * 2, lerp(-.06 - hov * .12 + fast * .16, .62, D), e) + w.tz * .25, w.tz * .35); w.outer.rotation.set(-.07 * sp * e + w.tz * .2, lerp(FO.ao, lerp(-.04 + fast * .3 - hov * .06, .8, D), eo) + w.tz * .3, w.tz); } }
    hero.light.intensity = U.uNight.value * 9 * (hero.lantern || 1) * (1 - .65 * Math.max(hero.dive, hero.pulling || 0)); hero.light.distance = 9 * Math.sqrt(hero.lantern || 1); if (BK && hero.bankRoll) b.quaternion.premultiply(bkQ.setFromAxisAngle(bkAx, hero.bankRoll)); /* the bank rolls him about his line of flight, not about his tilted spine, so from behind the whole tilt shows */ hero.root.position.copy(hero.pos); hero.root.rotation.y = hero.yaw; hero.root.updateMatrixWorld(true); hero.scarf(t, dt);
  };
})();
