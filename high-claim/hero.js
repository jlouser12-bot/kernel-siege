// The sky prospector: built from simple shapes, animated in code. Faces +z.
const hero = { root: new T.Group(), pos: V3(5, 0, 19), vel: V3(), yaw: Math.PI, grounded: true, squash: 0, squashV: 0, phase: 0, glide: 0, lean: 0, air: 0, w: 0, run: 0, mine: 0, swing: 0, packLag: 0, packV: 0, lastY: 0, blink: 2, pickLevel: 0, packLevel: 0 };
/* HELD.herolook picks the build. Off (0 or missing): the prospector exactly as he was in build 97, first block. On: the remade body, the cloth scarf and the weightier motion, second block. Wings, colours, dive, glide and banking are the same in both. */
if (!(window.HELD && HELD.herolook)) (() => {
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
    const gBase = .8 - .32 * hov + .2 * fast - hero.flare * .22 - vnt * .35 - land * .5 - pull * .45, gT0 = G * lerp(gBase, Math.PI / 2 + clamp(Math.atan2(-hero.vel.y, hs + .01), 0, 1.3) * .75, hero.dive), SO = hero.soar || 0, DV = Math.max(hero.dive, SO), gT = lerp(gT0, .06, SO); /* hero.soar (flaps.js): the fire launch. He stands straight up in the air, limbs and wings swept back as in a dive */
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
      L.low.rotation.x = (knee + A * (side > 0 ? .95 : .55)) * (1 - .9 * Math.max(DV, fast * .6)) + hov * .45; L.rotation.x = lerp(L.rotation.x, .04 * side, DV); L.rotation.z = lerp(L.rotation.z, -side * .05, DV);
      L.foot.rotation.x = amp * (-.38 * Math.max(0, s) * (1 - fold) + .55 * Math.max(0, -s) * Math.max(0, c2) - fold * .3) + A * .45 + DV * .75;
    };
    legPose(hero.lL, p, 1); legPose(hero.lR, p + Math.PI, -1);

    // arms: counter-swing with a trailing forearm; elbows tuck in when running
    const up = hero.vel.y > 0 ? 1 : .7, armAmp = amp * lerp(.5, .95, run);
    const armPose = (Arm, sgn, side) => {
      const sw = sgn * S * armAmp, lag = sgn * Math.sin(p - .5) * armAmp;
      Arm.rotation.set(sw - A * .45 - G * 2.2 + DV * 2.75, 0, side * (.16 + W * .05 + A * up * .9 * (1 - G) + hero.dive * .1));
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
    { const D = DV, F = hero.flare, FZ = hero.flapZ || 0, FT = hero.flapTip || 0, /* flaps.js: one wingbeat, roots first and tips a moment behind */ o = hero.open = clamp(hero.open + (G > .5 ? 1.65 : -2.5) * dt, 0, 1), show = hero.hasWings || G > .02 || o > .02, Fm = 1 - smooth(0, .45, o), FO = hero.FOLD, pitch = b.rotation.x, e = smooth(0, .7, o), eo0 = smooth(.25, .9, o), eo = eo0 + Math.sin(eo0 * Math.PI) * .1 * (G > .5 ? 1 : 0), fanO = smooth(.5, 1, o), Dm = Math.max(smooth(.15, .9, D), 1 - fanO - Math.sin(fanO * Math.PI) * .14 * (G > .5 ? 1 : 0)), LK = LOOKS[hero.wingLook] || LOOKS[0], Dt = clamp(Dm, 0, 1);
      /* standing still for a while, he shakes his folded wings out and settles them again, the way a resting bird does */
      const still = W < .04 && G < .02 && o < .01 && A < .04 && Mn < .04; hero.idleT = still ? (hero.idleT || 0) + dt : 0; if (hero.idleT > (hero.rufAt || 7)) { hero.ruf = 1.3; hero.idleT = 0; hero.rufAt = 9 + (Math.sin(t * 12.9898) * .5 + .5) * 7; } hero.ruf = still ? Math.max(0, (hero.ruf || 0) - dt) : 0; /* and just after they fold away from a glide they give one small settling shrug */ if (o < .02 && hero.oWas >= .02) hero.settle = .6; hero.oWas = o; hero.settle = Math.max(0, (hero.settle || 0) - dt); const RF = Math.max(hero.ruf > 0 ? Math.pow(Math.sin(Math.PI * (1 - hero.ruf / 1.3)), 2) : 0, hero.settle > 0 ? .55 * Math.pow(Math.sin(Math.PI * (1 - hero.settle / .6)), 2) : 0);
      for (const w of hero.wings) { const s0 = w.side.userData.s; w.looks.forEach(pair => pair.forEach(m => { m.visible = show && !!m.userData.on; if (m.visible) { const I = m.morphTargetInfluences; I[0] = Dm * (1 - Fm); I[1] = Fm * (1 - .2 * RF); if (I.length > 3) { const ig = hero.ignite === undefined ? 1 : clamp(hero.ignite), q = (1 - .55 * Fm) * ig; I[4] = 1 - ig; /* hero.ignite 0..1: the flames grow out of the feather tips (0 = plain ember feathers) */ I[2] = (.5 + .5 * Math.sin(t * 11.3 + s0)) * q; I[3] = (.5 + .5 * Math.sin(t * 7.1 + 2 + s0 * 2)) * q; } } })); if (!show) continue;
        w.tip.position.set(lerp(.855 + 1.076 * LK.span, .43 + .93 * LK.span, Dt), -.08, lerp(-.445, -.31, Dt) * LK.span); const k = lerp(FO.k / Math.pow(LK.span, .7), 1.3, smooth(0, .55, o)) * (1 - .12 * D) * (1 + .06 * vnt); w.side.scale.set(w.side.userData.s * k, k, k);
        // the wings hold the air rather than sit stiff: each one is on a soft spring, loaded by speed, tilted by turns, with the tips trailing a beat behind
        const s = w.side.userData.s, sp = clamp(Math.hypot(hero.vel.x, hero.vel.z) / 12, 0, 2), sink = clamp(-hero.vel.y / 6, -.5, 2), turn = clamp(L2 * 2.6, -1, 1) * s * lerp(.45, 1, hero.dive), ph = t * 2.1 + s * .6;
        const rest = (1 - e) * (Math.sin(t * 1.6 + s * .4) * .012 + RF * (.2 + Math.sin(t * 27 + s) * .04) + A * .1 + W * Math.sin(p * 2 + .9) * .02), zT = lerp(FO.rz, .2, e) + rest + F * .28 - D * .3 + (1 - D) * (.07 * sink + .05 * sp + hov * .16 + vnt * .26 + land * .34 + pull * .22 - fast * .1 + Math.sin(t * 23 + s) * .018 * hov - turn * (BK ? .12 : .34) + Math.sin(ph) * .045) * e, tipT = (.1 + .13 * sink + .06 * sp + hov * .14 + Math.sin(t * 31 + s * 2) * .05 * vnt - turn * (BK ? .16 : .34) + Math.sin(ph - 1.1) * .07 + Math.sin(t * 15 + s) * .012 * sp) * e * (1 - D);
        const flat = BK ? smooth(0, .55, Math.abs(WB)) * e * (1 - D) : 0, zF = lerp(zT, .03 + Math.sin(ph) * .02, flat), tF = lerp(tipT, .02 + Math.sin(ph - 1.1) * .03, flat); /* BK: in a bank the upward V of the wings flattens out, so both wings lie on one straight tilted line through his shoulders */
        if (w.z === undefined || dt > .1) { w.z = zF; w.tz = tF; w.vz = w.vt = 0; } w.vz += ((zF - w.z) * 55 - w.vz * 7.5) * dt; w.z += w.vz * dt; w.vt += ((tF - w.tz) * 38 - w.vt * 5) * dt; w.tz += w.vt * dt;
        w.root.rotation.set(lerp(FO.rx + A * .12 - W * run * .1, lerp(-pitch * .92 - .2 - land * .45 - pull * .25 - vnt * .12, -1.46, D), e) + Math.sin(ph * .7) * .02 * e, lerp(FO.ry, 0, e) + turn * .08 * e, w.z + FZ * e * (1 - D));
        w.inner.rotation.set(-.04 * sp * e, lerp(FO.ai + rest * 2, lerp(-.06 - hov * .12 + fast * .16, .62, D), e) + w.tz * .25, w.tz * .35); w.outer.rotation.set(-.07 * sp * e + w.tz * .2, lerp(FO.ao, lerp(-.04 + fast * .3 - hov * .06, .8, D), eo) + w.tz * .3, w.tz + FT * e * (1 - D)); } }
    hero.light.intensity = U.uNight.value * 9 * (hero.lantern || 1) * (1 - .65 * Math.max(hero.dive, hero.pulling || 0)); hero.light.distance = 9 * Math.sqrt(hero.lantern || 1); if (BK && hero.bankRoll) b.quaternion.premultiply(bkQ.setFromAxisAngle(bkAx, hero.bankRoll)); /* the bank rolls him about his line of flight, not about his tilted spine, so from behind the whole tilt shows */ hero.root.position.copy(hero.pos); hero.root.rotation.y = hero.yaw; if (hero.airFeel) hero.airFeel(t, dt); /* airfeel.js (HELD.airfeel) */ hero.root.updateMatrixWorld(true); hero.scarf(t, dt);
  };
})();
else (() => {
  const M = patch(new T.MeshLambertMaterial({ vertexColors: true, }), { rim: .9, glowAttr: 1, day: 1.3, nightGlow: 2 });
  const ico = (r, d = 2) => ICO(r, d), box = (w, h, d, r = .05) => new T.RoundedBoxGeometry(w, h, d, 2, r), cyl = (a, b, h, n = 10) => CYL(a, b, h, n);
  const bone = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const c = { coat: '#2f7f86', coat2: '#56b3a6', pants: '#54415f', boot: '#7a4636', glove: '#8a4f38', skin: '#e9a983', cap: '#8c4a3a', strap: '#5c3a34', brass: '#e6a94c', pack: '#c9713f', pack2: '#e79a55', scarf: '#ff5f57' };
  /* HELD.herolook. The same prospector, better made: one skinned body (a single draw, and a single one in the shadow pass) hung on the same bones as before, so every other file that poses or dresses him still works. Sleeves and trouser legs are single tubes that bend at the elbow and knee; hands, soled boots and a face with a little life. */
  const SK = [], rig = (a, parts, b2, f) => { for (const g of parts) SK.push({ g, a, b: b2, f }); return parts; }; { }
  const lathe = (pts, n = 14) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n), sph = (r, w = 12, h = 8) => new T.SphereGeometry(r, w, h), hid = (b2, parts) => { const m = new T.Mesh(merge(parts.map(g => g.clone())), M); m.visible = false; m.castShadow = true; b2.add(m); return m; }; /* hid: a plain copy of one bone's shapes that is never drawn in the game; the menus clone it for their upgrade pictures */
  const bx = (w, h, d, r = .05) => new T.RoundedBoxGeometry(w, h, d, 1, r), tor = (R, r, a, n, arc) => new T.TorusGeometry(R, r, a, n, arc);
  const dk = (hex, k) => C(hex).multiplyScalar(k), b = hero.body = bone(hero.root, 0, 0, 0);
  hero.hips = bone(b, 0, .62, 0); hero.torso = bone(hero.hips, 0, .1, 0);
  rig(hero.hips, [paint(move(sph(.2, 12, 8), 0, .03, 0, 0, 0, 0, 1.14, .8, .84), C(c.pants))]);
  /* the coat: one turned shape from the hem to the collar, nipped a little at the belt, the skirt flaring over the hips. The skirt follows the hips and the chest the ribs, so the waist twists like cloth when he walks. */
  rig(hero.hips, [paint(move(lathe([[.405, -.085], [.415, -.07], [.4, -.02], [.372, .06], [.352, .14], [.345, .2], [.338, .3], [.322, .42], [.298, .54], [.262, .64], [.2, .715], [.14, .75], [.1, .77]], 16), 0, 0, 0, 0, 0, 0, 1, 1, .83), (v, col) => { const k = clamp((v.y - .2) / .55); col.set(c.coat).lerp(C(c.coat2), k); if (v.y < .17) col.lerp(C('#276a74'), .8); if (v.y < -.055) col.set('#8fd0c0'); return col; }),
    paint(move(lathe([[.4, -.07], [.385, -.075], [.36, -.02]], 16), 0, 0, 0, 0, 0, 0, 1, 1, .83), C('#1d525b'))], hero.torso, v => smooth(.12, .3, v.y));
  rig(hero.torso, [
    paint(move(cyl(.358, .362, .07, 16), 0, .1, 0, 0, 0, 0, 1, 1, .84), C(c.strap)), paint(move(cyl(.364, .364, .012, 16), 0, .132, 0, 0, 0, 0, 1, 1, .84), dk(c.strap, 1.35)), paint(move(cyl(.364, .364, .012, 16), 0, .068, 0, 0, 0, 0, 1, 1, .84), dk(c.strap, .75)),
    paint(move(bx(.13, .11, .04, .02), 0, .1, .302), C(c.brass)), paint(move(bx(.07, .055, .045, .012), 0, .1, .304), C('#7a4a22')), paint(move(bx(.018, .075, .05, .006), .012, .1, .308), C('#ffd27a')),
    /* a buttoned placket down the front, and the harness straps the wings hang from */
    paint(move(bx(.07, .46, .03, .012), 0, .37, .262, -.16), C('#63c2b2')), ...[.22, .34, .46, .57].map(y => paint(move(ico(.021, 1), 0, y, .298 - (y - .22) * .16, 0, 0, 0, 1, 1, .6), C(c.brass))),
    ...[-1, 1].flatMap(s => [paint(move(bx(.07, .56, .035, .015), s * .16, .37, .238, -.14, 0, s * .05), C(c.strap)), paint(move(bx(.05, .04, .04, .01), s * .163, .3, .26, -.14, 0, s * .05), C(c.brass))]),
    paint(move(bx(.13, .15, .1, .035), .27, .05, .2, 0, .5), C(c.boot)), paint(move(bx(.14, .07, .11, .03), .27, .1, .2, 0, .5), dk(c.boot, .8)), paint(move(ico(.018, 1), .31, .075, .25), C(c.brass)),
    /* a collar standing inside the scarf */
    paint(move(lathe([[.15, .66], [.165, .7], [.15, .74]], 14), 0, 0, 0, 0, 0, 0, 1, 1, .9), C('#3d939a')),
  ]);
  hero.pack = bone(hero.torso, 0, .3, -.2);
  { const yoke = [
    paint(move(bx(.3, .3, .07, .03), 0, .17, -.015, .12), grad('#6b4038', '#8a5644', 0, .34)), paint(move(bx(.1, .44, .05, .02), 0, .02, -.03, .05), C(c.strap)),
    ...[-1, 1].flatMap(s => [paint(move(bx(.05, .2, .03, .01), s * .13, .34, .0, .5, 0, s * -.35), C(c.strap))]),
    paint(move(bx(.17, .19, .11, .04), -.2, -.3, -.1, 0, .25), grad('#a4552f', c.pack, -.4, -.2)), paint(move(bx(.18, .07, .12, .03), -.2, -.22, -.1, 0, .25), C('#8a4628')), paint(move(bx(.035, .05, .02, .008), -.215, -.27, -.16, 0, .25), C(c.brass)),
    paint(move(ico(.05, 1), -.36, -.36, .06), C('#ffc45e'), 1.1), paint(move(cyl(.028, .05, .035, 8), -.36, -.3, .06), C(c.brass)), paint(move(cyl(.05, .05, .02, 8), -.36, -.415, .06), C(c.brass)),
    paint(move(tor(.04, .014, 4, 10), .3, -.24, -.12, Math.PI / 2), C(c.strap)) ]; hid(hero.pack, yoke); rig(hero.pack, yoke); }
  hero.head = bone(hero.torso, 0, .66, .02); hero.eyes = bone(hero.head, 0, .2, 0); hero.lidB = bone(hero.head, 0, 0, -.07);
  rig(hero.head, [
    paint(move(ico(.285, 2), 0, .2, 0, 0, 0, 0, 1, .96, .95), (v, col) => col.set(c.skin).lerp(C('#f3b996'), smooth(.1, .3, v.y) * smooth(0, .25, v.z))), paint(move(new T.SphereGeometry(.315, 14, 8, 0, 6.3, 0, 1.45), 0, .22, -.02, -.12), grad('#6f362f', '#a65a41', .2, .55)),
    paint(move(tor(.3, .012, 4, 14, Math.PI), 0, .235, -.02, 0, Math.PI / 2, 0), C('#5c2c27')), paint(move(ico(.03, 1), 0, .535, -.055, 0, 0, 0, 1, .6, 1), C(c.brass)), /* the cap's seam and its button */
    ...[-1, 1].map(s => paint(move(ico(.1, 1), s * .285, .17, -.01, 0, 0, 0, .55, 1.25, 1), grad('#7a3f33', c.cap, .05, .28))), ...[-1, 1].map(s => paint(move(ico(.02, 1), s * .335, .12, .0), C(c.brass))), paint(move(tor(.305, .03, 5, 18), 0, .315, -.01, Math.PI / 2 - .1), C(c.strap)),
    ...[-1, 1].flatMap(s => [paint(move(tor(.092, .03, 7, 20), s * .108, .33, .275, -.3, s * .22), C(c.brass)), paint(move(new T.SphereGeometry(.086, 10, 6), s * .108, .33, .268, -.3, s * .22, 0, 1, 1, .45), (v, col) => col.set('#ffb14d').lerp(C('#fff0c2'), smooth(.33, .4, v.y) * .8), .5)]),
    paint(move(ico(.045, 1), 0, .11, .285, 0, 0, 0, 1, .9, 1), C('#e08a6c')),
    /* brows, a small smile, warm cheeks, and hair showing under the cap */
    ...[-1, 1].map(s => paint(move(new T.CapsuleGeometry(.011, .05, 3, 6), s * .1, .246, .258, 0, 0, Math.PI / 2 + s * .22), C('#5a2f28'))),
    paint(move(tor(.036, .008, 4, 8, 2), 0, .083, .252, .5, 0, -Math.PI / 2 - 1), C('#a8523f')),
    ...[-1, 1].map(s => paint(move(ico(.05, 1), s * .168, .1, .214, 0, s * .62, 0, 1, .7, .28), C('#f09a82'))),
    ...[-1, 1].map(s => paint(move(ico(.04, 1), s * .235, .215, .15, 0, 0, 0, .5, 1.5, 1), C('#5a2f28'))),
  ]);
  rig(hero.eyes, [-1, 1].flatMap(s => [paint(move(ico(.04, 1), s * .1, -.035, .262, 0, 0, 0, .92, 1.38, .5), C('#2a1a22')), paint(move(ico(.013, 1), s * .1 + .013, -.012, .283, 0, 0, 0, 1, 1, .5), C('#ffffff'), .5)]));
  rig(hero.lidB, [-1, 1].map(s => paint(move(ico(.046, 1), s * .1, .168, .268, 0, 0, 0, .95, 1.3, .55), C(c.skin))));
  /* the scarf round his neck sits on the shoulders and the head turns inside it; the knot is at the back, where the two tails hang from */
  rig(hero.torso, [paint(move(tor(.178, .1, 8, 16), 0, .615, .02, Math.PI / 2 + .12, 0, 0, 1.04, 1, 1), grad('#d63f3b', '#ff7a66', .53, .72)), paint(move(tor(.168, .078, 7, 16), 0, .695, .025, Math.PI / 2 - .16, 0, .1), grad('#e8504a', '#ff8672', .64, .78)), paint(move(tor(.196, .03, 5, 16), 0, .652, .02, Math.PI / 2 + .3, 0, -.05), C('#c93a37')), paint(move(ico(.1, 1), -.2, .635, -.17, .2, .75, .3, 1.2, .9, .85), C('#e6504a')), paint(move(ico(.06, 1), -.245, .6, -.2, 0, .75, .5, 1.3, .8, .9), C('#cf403c'))], hero.head, v => smooth(.6, .76, v.y) * .75);
  const arm = s => { const a = bone(hero.torso, s * .29, .52, 0); a.low = bone(a, 0, -.28, 0);
    rig(a, [paint(move(sph(.108, 12, 8), 0, .0, 0, 0, 0, 0, 1, 1.05, 1), grad(c.coat, c.coat2, -.12, .08)), paint(move(tor(.098, .016, 4, 12), 0, -.03, 0, Math.PI / 2), dk(c.coat, .78))]);
    rig(a, [paint(lathe([[.086, -.452], [.094, -.44], [.09, -.4], [.086, -.36], [.085, -.325], [.086, -.3], [.088, -.28], [.088, -.26], [.089, -.235], [.091, -.2], [.094, -.13], [.097, -.05], [.094, .03]], 12), (v, col) => col.set(c.coat).lerp(C(c.coat2), clamp((v.y + .3) / .35)).multiplyScalar(1 - .16 * smooth(.07, 0, Math.abs(v.y + .28)))),
      paint(move(ico(.05, 1), 0, -.285, -.062, 0, 0, 0, 1, 1.5, .5), dk(c.coat, .72))], a.low, v => smooth(-.225, -.335, v.y));
    rig(a.low, [paint(move(lathe([[.092, -.2], [.108, -.185], [.11, -.14], [.098, -.125]], 12), 0, 0, 0), grad(dk(c.strap, .85), dk(c.strap, 1.3), -.2, -.12)),
      paint(move(ico(.1, 1), 0, -.262, .004, 0, 0, 0, .74, 1.06, .96), grad(dk(c.glove, .82), c.glove, -.36, -.2)), paint(move(ico(.046, 1), -s * .03, -.235, .082, .5, 0, 0, .85, 1.35, .9), C(c.glove)), paint(move(bx(.012, .09, .12, .005), s * .072, -.27, 0), dk(c.glove, .7))]); return a; };
  const leg = s => { const l = bone(hero.hips, s * .13, -.02, 0); l.low = bone(l, 0, -.27, 0); l.foot = bone(l.low, 0, -.2, 0);
    rig(l, [paint(lathe([[.098, -.33], [.1, -.3], [.103, -.285], [.105, -.27], [.106, -.255], [.108, -.235], [.111, -.2], [.116, -.12], [.12, -.04], [.112, .04], [.06, .08]], 12), (v, col) => col.set(c.pants).multiplyScalar(1 - .2 * smooth(.08, 0, Math.abs(v.y + .27)) - .12 * smooth(.0, -.3, v.y))),
      paint(move(bx(.1, .1, .02, .01), 0, -.27, .1, -.05), C('#6a5378'))], l.low, v => smooth(-.215, -.325, v.y));
    const shaft = [paint(lathe([[.108, -.02], [.139, -.035], [.143, -.01], [.137, .012], [.118, .02]], 12), grad('#8a5340', '#a9684d', -.04, .02)), paint(move(tor(.108, .014, 4, 12), 0, -.145, 0, Math.PI / 2), C(c.strap)), paint(move(bx(.05, .05, .03, .01), s * .112, -.145, .03), C(c.brass))];
    const shin = [paint(lathe([[.1, -.25], [.101, -.2], [.103, -.15], [.108, -.08], [.112, -.02]], 12), grad('#693a2b', c.boot, -.24, -.04))];
    const foot = [paint(move(sph(.1, 12, 8), 0, -.062, .07, 0, 0, 0, 1.1, .88, 1.8), grad('#5e3325', '#7d4a38', -.14, .0)), paint(move(sph(.09, 10, 6), 0, -.072, .185, 0, 0, 0, 1.16, .84, 1), C('#8f5640')),
      paint(move(sph(.1, 12, 6), 0, -.122, .072, 0, 0, 0, 1.2, .3, 1.92), (v, col) => col.set(v.y > -.118 ? '#a8704d' : '#35201c')), paint(move(sph(.09, 10, 4), 0, -.136, -.045, 0, 0, 0, 1.08, .26, .9), C('#2a1815')),
      ...[.02, .08].map(z => paint(move(bx(.1, .012, .022, .005), 0, .0 - (z - .02) * .35, .135 + z, -.35), C('#3f2420')))];
    rig(l.low, shaft); rig(l.low, shin, l.foot, v => smooth(-.16, -.24, v.y)); rig(l.foot, foot); if (s > 0) { hid(l.low, [...shaft, ...shin]); hid(l.foot, foot); } return l; };
  hero.aL = arm(1); hero.aR = arm(-1); hero.lL = leg(1); hero.lR = leg(-1); hero.lids = [];
  // the pick, held in the right hand while mining
  hero.pick = bone(hero.aR.low, 0, -.25, 0); hero.pickLevels = ['#b9c6d6', '#d86f3a', '#e8c24a', '#7fe6f0', '#56698c', '#ffb52e', '#bfeaff', '#ff9ad8', '#d6f0ff', '#ffcf5a', '#ff7a2a'].map((col, i) => { const m = new T.Mesh(merge([paint(move(cyl(.026, .032, .95, 6), 0, 0, .36, Math.PI / 2), C('#8d583f')), paint(move(TOR(.36, .045 + i * .004, 5, 9, 1.5), 0, -.33, .8, 0, Math.PI / 2, Math.PI / 2 - .75), C(col), i === 3 ? .9 : 0), paint(move(cyl(.045, .045, .1, 6), 0, 0, .8, Math.PI / 2), C(c.brass))]), M); m.castShadow = true; m.visible = false; hero.pick.add(m); return m; });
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
  /* THE SCARF: real cloth. Two tails hang from the knot at the back of his neck, each a strip three points wide that is pulled by its own weight and by the air going past, so it has width, folds down its length, hangs when he stands, trails when he glides and whips in a dive. It is worked out in a frame that travels with him, so speed never stretches it, and it is kept off his head, his back and his wings. One mesh, one draw. */
  const K = 5, K3 = K * 3, KH = (K - 1) / 2, TAILS = [{ R: 15, seg: .066, w0: .12, w1: .3, off: V3(-.215, .6, -.215), ax: V3(.95, 0, -.31) }, { R: 10, seg: .062, w0: .1, w1: .23, off: V3(-.27, .6, -.16), ax: V3(.8, 0, -.6) }], NV = TAILS.reduce((a, q) => a + q.R * K, 0);
  const sg = new T.BufferGeometry(), spos = new Float32Array(NV * 3), suv = new Float32Array(NV * 2), scol = new Float32Array(NV * 3), sidx = []; { let o = 0; for (const q of TAILS) { q.o0 = o; q.p = new Float32Array(q.R * K3); q.q = new Float32Array(q.R * K3); q.hw = Array.from({ length: q.R }, (_, r) => lerp(q.w0, q.w1, Math.pow(Math.min(1, r / 5), .7)) / 2 * [.62, .88, .97][Math.min(2, q.R - 1 - r)]); /* gathered at the knot, full width a hand below it, and a rounded end */ q.cold = 1;
    for (let r = 0; r < q.R; r++) for (let k = 0; k < K; k++) { const i = o + r * K + k, u = r / (q.R - 1), band = (u > .76 && u < .83) || (u > .89 && u < .94) ? .74 : 1, sh = [.84, .95, 1, .95, .84][k] * band; suv[i * 2] = k / (K - 1); suv[i * 2 + 1] = u; scol[i * 3] = scol[i * 3 + 1] = scol[i * 3 + 2] = sh; if (r) { const a = i - K; if (k < K - 1) sidx.push(a, i, a + 1, a + 1, i, i + 1); } } o += q.R * K; } }
  sg.setAttribute('position', new T.BufferAttribute(spos, 3)); sg.setAttribute('uv', new T.BufferAttribute(suv, 2)); sg.setAttribute('color', new T.BufferAttribute(scol, 3)); sg.setIndex(sidx); sg.userData.noWeld = 1;
  const sm = patch(new T.MeshLambertMaterial({ color: c.scarf, side: T.DoubleSide, vertexColors: true }), { rim: .5, leaf: .45 }), smesh = new T.Mesh(sg, sm); smesh.frustumCulled = false; smesh.castShadow = true; smesh.userData.keep = true; scene.add(smesh);
  hero.scarves = [{ p: [], g: new T.BufferGeometry(), m: smesh }]; /* the old shape of this list, for the files that hide the scarf or put a pattern on it */
  const sTw = new T.Matrix4(), sTi = new T.Matrix4(), sv = V3(), sa = V3(), sAir = V3(), sSide = V3(), sUp = V3(), sLast = V3(), sHv = V3(), sB = V3(), sN = [V3(), V3()], sR = [V3(), V3()]; let sInit = 0;
  const ELL = [[0, .3, 0, .375, .52, .315], [0, .86, .02, .335, .32, .33], [0, -.06, -.3, .46, .62, .27]];
  hero.scarf = (t, dt) => { const h = 1 / 60, st = clamp(Math.round(dt / h), 1, 3), P = hero.pos;
    if (!sInit) { sInit = 1; sLast.copy(P); } sHv.copy(P).sub(sLast).divideScalar(Math.max(dt, 1e-3)); sLast.copy(P); if (sHv.lengthSq() > 3600 || dt > .1) sHv.set(0, 0, 0);
    const ba = .6 + Math.sin(t * .07) * 1.3, bs = 1.6 + .6 * Math.sin(t * .5) + .3 * Math.sin(t * 1.3 + 1); sAir.set(Math.cos(ba) * bs - sHv.x, (hero.windUp || 0) - sHv.y, Math.sin(ba) * bs - sHv.z); const aw = sAir.length(), A = Math.min(aw, 16) * 1.5 + .5, om = Math.min(4 + aw * .7, 15);
    sSide.set(sAir.z, 0, -sAir.x); if (sSide.lengthSq() < 1e-4) sSide.set(1, 0, 0); sSide.normalize(); sUp.crossVectors(sSide, sAir).normalize();
    sTw.copy(hero.torso.matrixWorld); sTw.elements[12] -= P.x; sTw.elements[13] -= P.y; sTw.elements[14] -= P.z; sTi.copy(sTw).invert(); const open = hero.open || 0, folded = open < .5; /* the air going past also carries it off his back a little, so it rides clear above the wings and can be seen from behind */ { const e = sTw.elements, il = 1 / Math.max(aw, 1e-3); sB.set(-e[8], -e[9], -e[10]).normalize(); const d = (sB.x * sAir.x + sB.y * sAir.y + sB.z * sAir.z) * il; sB.x -= sAir.x * il * d; sB.y -= sAir.y * il * d; sB.z -= sAir.z * il * d; sB.multiplyScalar(3 * Math.min(aw, 18) * (.42 + .5 * open)); /* and when he stands the breeze holds it out a little to his left and behind, where it shows beside the folded wings */ const k = 9 * (.75 + .25 * Math.sin(t * .9)) * smooth(8, 3, aw) * (1 - open); sB.x += (-e[0] - .6 * e[8]) * k; sB.y += (-e[1] - .6 * e[9]) * k + .15 * k; sB.z += (-e[2] - .6 * e[10]) * k; }
    if (!folded) hero.wings.forEach((w, i) => { const e = w.root.matrixWorld.elements; sN[i].set(e[4], e[5], e[6]).normalize(); sR[i].set(e[12] - P.x, e[13] - P.y, e[14] - P.z); });
    for (const q of TAILS) { const p = q.p, o = q.q, R = q.R;
      for (let k = 0; k < K; k++) { sv.copy(q.off).addScaledVector(q.ax, (k - KH) / KH * q.hw[0]); sv.y += .028 * Math.cos((k - KH) / KH * 1.57); sv.applyMatrix4(sTw); p[k * 3] = sv.x; p[k * 3 + 1] = sv.y; p[k * 3 + 2] = sv.z; }
      if (q.cold || Math.hypot(p[K3 * (R - 1) + 6] - p[6], p[K3 * (R - 1) + 7] - p[7], p[K3 * (R - 1) + 8] - p[8]) > R * q.seg * 2.5) { q.cold = 0; for (let r = 1; r < R; r++) for (let k = 0; k < K; k++) { const i = (r * K + k) * 3; p[i] = p[k * 3] - .02 * r; p[i + 1] = p[k * 3 + 1] - r * q.seg; p[i + 2] = p[k * 3 + 2] - .03 * r; } o.set(p); }
      for (let s = 0; s < st; s++) {
        for (let r = 1; r < R; r++) { const u = Math.pow(r / (R - 1), .7); for (let k = 0; k < K; k++) { const i = (r * K + k) * 3, f1 = Math.sin(om * t - r * .6 + k * .3 + q.o0) * A * .7 * u, f2 = Math.cos(om * 1.13 * t - r * .75 + k * .22 + q.o0 * 2) * A * u;
          for (let d = 0; d < 3; d++) { const x = p[i + d], vel = (x - o[i + d]) * .992, air = d === 0 ? sAir.x : d === 1 ? sAir.y : sAir.z, sd = d === 0 ? sSide.x : d === 1 ? sSide.y : sSide.z, up = d === 0 ? sUp.x : d === 1 ? sUp.y : sUp.z, lf = d === 0 ? sB.x : d === 1 ? sB.y : sB.z; o[i + d] = x; p[i + d] = x + vel + ((d === 1 ? -9.8 : 0) + 3 * (air - vel / h) + lf + sd * f1 + up * f2) * h * h; } } }
        const link = (i, j, L, pin) => { const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.hypot(dx, dy, dz) || 1e-5, f = (d - L) / d * (pin ? 1 : .5); if (!pin) { p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; } p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; };
        for (let it = 0; it < 4; it++) for (let r = 1; r < R; r++) { const a = (r - 1) * K3, e = r * K3, hw = q.hw[r], dw = (hw - q.hw[r - 1]) / KH, sp = hw / KH, pin = r === 1;
          for (let k = 0; k < K; k++) link(a + k * 3, e + k * 3, Math.hypot(q.seg, dw * (k - KH)), pin);
          for (let k = 0; k < K - 1; k++) { link(e + k * 3, e + k * 3 + 3, sp); link(a + k * 3, e + k * 3 + 3, Math.hypot(q.seg, sp + dw * (k - KH)), pin); link(a + k * 3 + 3, e + k * 3, Math.hypot(q.seg, sp - dw * (k + 1 - KH)), pin); }
          for (let k = 0; k < K - 2; k++) link(e + k * 3, e + k * 3 + 6, sp * 1.94); link(e, e + K3 - 3, hw * 1.8); /* it keeps a soft curl across its width and never folds flat on itself */
          if (r > 1) for (let k = 0; k < K; k += 2) link((r - 2) * K3 + k * 3, e + k * 3, q.seg * 1.95, r === 2); }
        /* off his body: his chest and back, his head, and the folded wings on his back, each as a rounded shape in the frame of his ribs; and above the wings when they are open */
        for (let r = 1; r < R; r++) for (let k = 0; k < K; k++) { const i = (r * K + k) * 3; sv.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(sTi); let hit = 0;
          for (let e = 0; e < (folded ? 3 : 2); e++) { const E = ELL[e], dx = (sv.x - E[0]) / E[3], dy = (sv.y - E[1]) / E[4], dz = (sv.z - E[2]) / E[5], d = Math.hypot(dx, dy, dz); if (d < 1) { if (e === 2) sv.x = E[0] + (sv.x < .06 ? -1 : 1) * E[3] * Math.sqrt(Math.max(.02, 1 - dy * dy - dz * dz)); /* the folded wings: the cloth is eased out sideways and hangs down beside them, so it never covers them */ else { const f = 1 / Math.max(d, .05); sv.set(E[0] + dx * f * E[3], E[1] + dy * f * E[4], E[2] + dz * f * E[5]); } hit = 1; } }
          const lat = sv.x; if (hit) sv.applyMatrix4(sTw); else sv.set(p[i], p[i + 1], p[i + 2]);
          if (!folded) for (let w = 0; w < 2; w++) { if (lat * (w ? -1 : 1) < -.3) continue; const d = (sv.x - sR[w].x) * sN[w].x + (sv.y - sR[w].y) * sN[w].y + (sv.z - sR[w].z) * sN[w].z; if (d < .17) { sv.addScaledVector(sN[w], (.17 - d) * smooth(.5, .9, open)); hit = 1; } }
          if (hit) { p[i] = sv.x; p[i + 1] = sv.y; p[i + 2] = sv.z; for (let d = 0; d < 3; d++) o[i + d] = lerp(o[i + d], p[i + d], .35); } }
        for (let k = 0; k < K3; k++) o[k] = p[k];
      }
      spos.set(p, q.o0 * 3); }
    smesh.position.copy(P); sg.attributes.position.needsUpdate = true; sg.computeVertexNormals(); };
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
  /* bind: every shape goes into the pose he is built in, tagged with the bone (or the two bones) that carry it, and the lot becomes one mesh */
  { hero.root.updateMatrixWorld(true); const bones = [], bi = o => { let i = bones.indexOf(o); if (i < 0) { i = bones.length; bones.push(o); } return i; }, v = V3();
    const BG = T.mergeGeometries(SK.map(({ g, a, b: b2, f }) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) g.deleteAttribute(k); const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ia = bi(a), ib = b2 ? bi(b2) : ia;
      for (let i = 0; i < n; i++) { const w = b2 ? clamp(f(v.fromBufferAttribute(p, i))) : 0; si[i * 4] = ia; si[i * 4 + 1] = ib; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; } g.applyMatrix4(a.matrixWorld); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return g; }));
    BG.userData.noWeld = 1; const m = hero.skin = new T.SkinnedMesh(BG, M); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.keep = true; hero.root.add(m); m.bind(new T.Skeleton(bones), new T.Matrix4()); }

  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const BK = window.HELD && HELD.bank ? 1 : 0, BKMAX = .9 * (BK ? Math.min(1, +HELD.bank || 1) : 1), bkAx = new THREE.Vector3(0, 0, 1), bkQ = new THREE.Quaternion(); /* HELD.bank: the deeper banking (roll about the line of flight, wings join in, he slides off screen centre) */
  /* Nothing may be compiled in the middle of play. The colour shaders of a skinned body are made the first time it is drawn, which is on the title screen; its shadow shader would wait for the first shadow frame of play, so one shadow frame is drawn early, into a scrap of a picture, while the title is still up. */
  let hwN = 0; const shadowWarm = () => { if (window.__skinShadowWarm || typeof renderer === 'undefined' || typeof camera === 'undefined') return; window.__skinShadowWarm = 1; try { const rt = new T.WebGLRenderTarget(4, 4), prev = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = au; rt.dispose(); } catch (e) { console.error('shadow warm', e); } };
  hero.animate = (t, dt) => { if (hwN < 3 && ++hwN === 3) shadowWarm();
    const sp = Math.hypot(hero.vel.x, hero.vel.z), g = hero.grounded;
    // smoothed gait amounts, so starting and stopping ease in and out
    hero.w = ease(hero.w, g ? clamp(sp / 2.4) : 0, 10, dt);
    hero.run = ease(hero.run, clamp((sp - 5.4) / 2.8), 7, dt);
    hero.air = ease(hero.air, g ? 0 : 1, 14, dt);
    /* weight. A jump starts folded and pushes off, a landing gives at the knees and comes back up past level, speeding up and braking tip him, and standing still he rests on one leg and looks about. hero.cr is the crouch (a spring), hero.tk the time since he left the ground. */
    if (hero._g === undefined || dt > .1) { hero._g = g; hero._vy = hero.vel.y; hero.cr = 0; hero.crV = 0; hero.tk = 9; hero.al = 0; hero.alV = 0; hero._sp = sp; hero.idK = 0; }
    if (!g && hero._g && hero.vel.y > 3) { hero.cr = .62; hero.crV = 0; hero.tk = 0; } else if (!g && !hero._g && hero.vel.y - hero._vy > 4 && hero.glide < .5) { hero.cr = Math.max(hero.cr, .42); hero.tk = 0; }
    if (g && !hero._g && hero._vy < -1) hero.crV += clamp(-hero._vy / 12, .25, 1.15) * 10.5;
    hero._g = g; hero._vy = hero.vel.y; hero.tk += dt; hero.crV += (-hero.cr * 150 - hero.crV * 15) * dt; hero.cr = clamp(hero.cr + hero.crV * dt, -.12, 1);
    { const acc = dt > 1e-4 ? (sp - hero._sp) / dt : 0; hero._sp = sp; hero.alV += ((( g ? clamp(acc * .016, -.2, .2) : 0) - hero.al) * 90 - hero.alV * 11) * dt; hero.al += hero.alV * dt; }
    const still = g && hero.w < .05 && hero.mine < .05 && hero.glide < .02; hero.idK = ease(hero.idK, still ? 1 : 0, still ? 1.4 : 8, dt);
    const idK = hero.idK, sh = clamp(Math.sin(t * .45) * 1.8, -1, 1) * idK, skyLook = Math.max(0, Math.sin(t * .23 + 1) - .8) * 1.4 * idK, crP = Math.max(0, hero.cr), tkE = 1 - smooth(0, .22, hero.tk), armsUp = smooth(0, .08, hero.tk) * (1 - smooth(.12, .42, hero.tk)) * (1 - hero.glide);
    const crA = clamp(crP * 1.1 + hero.mine * .2, 0, .8), crB = Math.asin(Math.min(.98, 1.35 * Math.sin(crA))), drop = .27 * (1 - Math.cos(crA)) + .2 * (1 - Math.cos(crB));
    const W = hero.w, run = hero.run, A = hero.air, G = hero.glide, Mn = hero.mine;
    // stride matched to ground speed so the feet do not slide
    const stride = hero.strideF ? hero.strideF(sp) : lerp(2.5, 4.3, run); /* onfoot.js */
    if (g && sp > .25) hero.phase += dt * Math.max(sp, hero.strideF ? 0 : 2.2) / stride * Math.PI * 2;
    else if (g) { const rest = Math.round(hero.phase / Math.PI) * Math.PI; hero.phase = ease(hero.phase, rest, 9, dt); }
    else hero.phase += dt * 2.2;
    const p = hero.phase, S = Math.sin(p), Q = Math.cos(p), idle = Math.sin(t * 2.1), amp = W * lerp(.62, 1.02, run);

    // landing squash and stretch
    hero.squashV += (-hero.squash * 260 - hero.squashV * 17) * dt; hero.squash += hero.squashV * dt;
    const q = clamp(hero.squash, -.32, .3); b.scale.set(1 - q * .5, 1 + q, 1 - q * .5);

    // body: two soft bobs per stride, lean into speed and into turns
    const bob = (.5 - .5 * Math.cos(p * 2 + .6));
    b.position.y = W * (bob * lerp(.055, .12, run) - .035 * run - .02) + idle * .008 * (1 - W) - drop;
    b.position.x = S * .022 * W * (1 - run);
    /* in the air the body is a weight on a spring: it tips with speed, hangs upright in a hover, lifts in an updraft, rears back to land, and swings a little past level coming out of a dive */
    const hs = Math.hypot(hero.vel.x, hero.vel.z), hov = G * (1 - smooth(.8, 3.5, hs)) * (1 - hero.dive), fast = G * smooth(11, 20, hs), vnt = (hero.vent || 0) * G, land = (hero.landing || 0) * G, pull = (hero.pulling || 0) * G;
    /* BANKING. A big bird or an airliner turns by rolling its whole body into the turn: the faster it flies and the tighter it turns, the steeper the roll (tan bank = speed x turn rate / gravity), capped near 40 degrees. The roll eases in, is held through the turn and eases out more slowly, with a small settle at the end; the head stays nearly level and looks into the turn. In a dive none of this applies. */
    { let dy = hero.yaw - (hero._yaw === undefined ? hero.yaw : hero._yaw); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hero._yaw = hero.yaw; const om = dt > 1e-4 && dt < .1 ? dy / dt : 0, want = G > .5 ? (BK ? clamp(Math.atan(-om * Math.max(hs, 6) / 9.8 * .8) * 1.12, -BKMAX, BKMAX) : clamp(Math.atan(-om * Math.max(hs, 6) / 9.8 * .55), -.72, .72)) : 0, bt = hero.bankT || 0;
      hero.bankT = ease(bt, want, Math.abs(want) > Math.abs(bt) || want * bt < 0 ? (BK ? 6 : 7) : (BK ? 1.35 : 1.7), dt); if (hero.bank === undefined || dt > .1) { hero.bank = 0; hero.bankV = 0; } hero.bankV += ((hero.bankT - hero.bank) * (BK ? 30 : 34) - hero.bankV * (BK ? 7.2 : 8.5)) * dt; hero.bank += hero.bankV * dt;
      if (BK) { const rollNow = hero.bank * G * (1 - hero.dive); hero.bankRoll = rollNow; hero.bankShift = ease(hero.bankShift || 0, rollNow / BKMAX, Math.abs(rollNow) > Math.abs((hero.bankShift || 0) * BKMAX) ? 3.2 : 1.9, dt); /* -1..1, trails the roll by a beat: main.js slides the camera by it */ } }
    const L2 = lerp((BK ? clamp(hero.bank, -.72, .72) : hero.bank) / 2.1, hero.lean, hero.dive), WB = BK ? hero.bank / BKMAX * (1 - hero.dive) * G : 0;
    const gBase = .8 - .32 * hov + .2 * fast - hero.flare * .22 - vnt * .35 - land * .5 - pull * .45, gT0 = G * lerp(gBase, Math.PI / 2 + clamp(Math.atan2(-hero.vel.y, hs + .01), 0, 1.3) * .75, hero.dive), SO = hero.soar || 0, DV = Math.max(hero.dive, SO), gT = lerp(gT0, .06, SO); /* hero.soar (flaps.js): the fire launch. He stands straight up in the air, limbs and wings swept back as in a dive */
    if (hero.gp === undefined || dt > .1) { hero.gp = gT; hero.gpV = 0; } hero.gpV += ((gT - hero.gp) * 62 - hero.gpV * 8.5) * dt; hero.gp += hero.gpV * dt;
    b.rotation.set(W * lerp(.05, .24, run) * (1 - A) + hero.gp + Mn * .12 + hero.al * (1 - A) * (1 - G), -L2 * lerp(.7, 1.1, hero.dive) * G, hero.lean * .6 * (1 - G) + (BK ? hero.lean * hero.dive : L2) * 2.1 * G);
    hero.hips.rotation.set(0, S * lerp(.14, .22, run) * W, Q * .06 * W + sh * .05); hero.hips.position.x = sh * .024;
    hero.torso.rotation.set(idle * .015 + bob * .04 * W + crP * .38 * (1 - G), -S * lerp(.2, .34, run) * W, -Q * .05 * W - sh * .06);
    hero.torso.scale.y = 1 + idle * .012 * (1 - W);
    // head stays level and looks where it is going
    hero.blink -= dt; if (hero.blink < -.12) hero.blink = Math.random() < .18 ? .16 : 1.6 + Math.random() * 3.5; hero.lidB.position.z = hero.blink < 0 ? 0 : -.07; /* the lids sit inside his head until he blinks */
    hero.eyes.rotation.set(-skyLook * .5, clamp(Math.sin(t * .6 + .6) * .3 * idK - hero.lean * 1.5 * (1 - G) - (BK ? clamp(hero.bank, -.72, .72) : hero.bank) / 2.1 * 1.6 * G * (1 - hero.dive), -.32, .32), 0);
    hero.head.rotation.set(-W * lerp(.03, .16, run) - G * .6 + idle * .02 - bob * .03 * W + Mn * .1 - skyLook - crP * .22 * (1 - G), S * .1 * W + Math.sin(t * .6) * .16 * (1 - W) * (1 - Mn) - hero.lean * .5 * (1 - G) - L2 * 1.4 * G, Q * .02 * W - hero.bank * .6 * G * (1 - hero.dive));

    // legs: swing from the hip, fold the knee on the way forward, roll the foot heel to toe
    const legPose = (L, ph, side) => {
      const s = Math.sin(ph), c2 = Math.cos(ph);
      const swing = -s * amp * lerp(.62, .95, run);
      const fold = Math.pow(Math.max(0, Math.cos(ph - .5)), 1.4);         // recovering leg
      const plant = Math.pow(Math.max(0, -Math.cos(ph + .35)), 2);       // weight-bearing leg
      const knee = amp * (.12 + fold * lerp(1.15, 1.9, run) + plant * .2), rel = Math.max(0, -sh * side);
      L.rotation.set(swing - A * (side > 0 ? .55 : -.25) * (1 - G) + G * (side > 0 ? .3 : .15) - hov * .42 + fast * .12 - land * .7 + Math.sin(t * 1.7 + side) * .05 * hov, 0, side * .03 * W - L2 * G * .7);
      L.low.rotation.x = (knee + A * (side > 0 ? .95 : .55)) * (1 - .9 * Math.max(DV, fast * .6)) + hov * .45; L.rotation.x = lerp(L.rotation.x, .04 * side, DV); L.rotation.z = lerp(L.rotation.z, -side * .05, DV);
      L.foot.rotation.x = amp * (-.38 * Math.max(0, s) * (1 - fold) + .55 * Math.max(0, -s) * Math.max(0, c2) - fold * .3) + A * .45 + DV * .75;
      /* the crouch (both knees, feet flat under him), the push of a take-off down through the toes, and the easy leg when he stands */
      L.rotation.x -= crA + rel * .16; L.low.rotation.x += crA + crB + rel * .36; L.foot.rotation.x += -crB * (1 - A) + tkE * .8 * A - rel * .12; L.rotation.z += side * (hero.mine * .07 + crP * .06);
    };
    legPose(hero.lL, p, 1); legPose(hero.lR, p + Math.PI, -1);

    // arms: counter-swing with a trailing forearm; elbows tuck in when running
    const up = hero.vel.y > 0 ? 1 : .7, armAmp = amp * lerp(.5, .95, run);
    const armPose = (Arm, sgn, side) => {
      const sw = sgn * S * armAmp, lag = sgn * Math.sin(p - .5) * armAmp;
      Arm.rotation.set(sw - A * .45 - G * 2.2 + DV * 2.75, 0, side * (.16 + W * .05 + A * up * .9 * (1 - G) + hero.dive * .1));
      Arm.low.rotation.x = -.22 - run * .95 * W * (1 - A) - Math.max(0, -lag) * .55 - W * .12 - crP * .5 * (1 - G);
      Arm.rotation.x += -armsUp * 1.25 + crP * .3 * (1 - G) * (1 - A) + Math.sin(t * 1.05 + side) * .03 * idK; Arm.rotation.z += side * (crP * .5 * (1 - G) + idle * .012 * idK);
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
    { const D = DV, F = hero.flare, FZ = hero.flapZ || 0, FT = hero.flapTip || 0, /* flaps.js: one wingbeat, roots first and tips a moment behind */ o = hero.open = clamp(hero.open + (G > .5 ? 1.65 : -2.5) * dt, 0, 1), show = hero.hasWings || G > .02 || o > .02, Fm = 1 - smooth(0, .45, o), FO = hero.FOLD, pitch = b.rotation.x, e = smooth(0, .7, o), eo0 = smooth(.25, .9, o), eo = eo0 + Math.sin(eo0 * Math.PI) * .1 * (G > .5 ? 1 : 0), fanO = smooth(.5, 1, o), Dm = Math.max(smooth(.15, .9, D), 1 - fanO - Math.sin(fanO * Math.PI) * .14 * (G > .5 ? 1 : 0)), LK = LOOKS[hero.wingLook] || LOOKS[0], Dt = clamp(Dm, 0, 1);
      /* standing still for a while, he shakes his folded wings out and settles them again, the way a resting bird does */
      const still = W < .04 && G < .02 && o < .01 && A < .04 && Mn < .04; hero.idleT = still ? (hero.idleT || 0) + dt : 0; if (hero.idleT > (hero.rufAt || 7)) { hero.ruf = 1.3; hero.idleT = 0; hero.rufAt = 9 + (Math.sin(t * 12.9898) * .5 + .5) * 7; } hero.ruf = still ? Math.max(0, (hero.ruf || 0) - dt) : 0; /* and just after they fold away from a glide they give one small settling shrug */ if (o < .02 && hero.oWas >= .02) hero.settle = .6; hero.oWas = o; hero.settle = Math.max(0, (hero.settle || 0) - dt); const RF = Math.max(hero.ruf > 0 ? Math.pow(Math.sin(Math.PI * (1 - hero.ruf / 1.3)), 2) : 0, hero.settle > 0 ? .55 * Math.pow(Math.sin(Math.PI * (1 - hero.settle / .6)), 2) : 0);
      for (const w of hero.wings) { const s0 = w.side.userData.s; w.looks.forEach(pair => pair.forEach(m => { m.visible = show && !!m.userData.on; if (m.visible) { const I = m.morphTargetInfluences; I[0] = Dm * (1 - Fm); I[1] = Fm * (1 - .2 * RF); if (I.length > 3) { const ig = hero.ignite === undefined ? 1 : clamp(hero.ignite), q = (1 - .55 * Fm) * ig; I[4] = 1 - ig; /* hero.ignite 0..1: the flames grow out of the feather tips (0 = plain ember feathers) */ I[2] = (.5 + .5 * Math.sin(t * 11.3 + s0)) * q; I[3] = (.5 + .5 * Math.sin(t * 7.1 + 2 + s0 * 2)) * q; } } })); if (!show) continue;
        w.tip.position.set(lerp(.855 + 1.076 * LK.span, .43 + .93 * LK.span, Dt), -.08, lerp(-.445, -.31, Dt) * LK.span); const k = lerp(FO.k / Math.pow(LK.span, .7), 1.3, smooth(0, .55, o)) * (1 - .12 * D) * (1 + .06 * vnt); w.side.scale.set(w.side.userData.s * k, k, k);
        // the wings hold the air rather than sit stiff: each one is on a soft spring, loaded by speed, tilted by turns, with the tips trailing a beat behind
        const s = w.side.userData.s, sp = clamp(Math.hypot(hero.vel.x, hero.vel.z) / 12, 0, 2), sink = clamp(-hero.vel.y / 6, -.5, 2), turn = clamp(L2 * 2.6, -1, 1) * s * lerp(.45, 1, hero.dive), ph = t * 2.1 + s * .6;
        const rest = (1 - e) * (Math.sin(t * 1.6 + s * .4) * .012 + RF * (.2 + Math.sin(t * 27 + s) * .04) + A * .1 + W * Math.sin(p * 2 + .9) * .02), zT = lerp(FO.rz, .2, e) + rest + F * .28 - D * .3 + (1 - D) * (.07 * sink + .05 * sp + hov * .16 + vnt * .26 + land * .34 + pull * .22 - fast * .1 + Math.sin(t * 23 + s) * .018 * hov - turn * (BK ? .12 : .34) + Math.sin(ph) * .045) * e, tipT = (.1 + .13 * sink + .06 * sp + hov * .14 + Math.sin(t * 31 + s * 2) * .05 * vnt - turn * (BK ? .16 : .34) + Math.sin(ph - 1.1) * .07 + Math.sin(t * 15 + s) * .012 * sp) * e * (1 - D);
        const flat = BK ? smooth(0, .55, Math.abs(WB)) * e * (1 - D) : 0, zF = lerp(zT, .03 + Math.sin(ph) * .02, flat), tF = lerp(tipT, .02 + Math.sin(ph - 1.1) * .03, flat); /* BK: in a bank the upward V of the wings flattens out, so both wings lie on one straight tilted line through his shoulders */
        if (w.z === undefined || dt > .1) { w.z = zF; w.tz = tF; w.vz = w.vt = 0; } w.vz += ((zF - w.z) * 55 - w.vz * 7.5) * dt; w.z += w.vz * dt; w.vt += ((tF - w.tz) * 38 - w.vt * 5) * dt; w.tz += w.vt * dt;
        w.root.rotation.set(lerp(FO.rx + A * .12 - W * run * .1, lerp(-pitch * .92 - .2 - land * .45 - pull * .25 - vnt * .12, -1.46, D), e) + Math.sin(ph * .7) * .02 * e, lerp(FO.ry, 0, e) + turn * .08 * e, w.z + FZ * e * (1 - D));
        w.inner.rotation.set(-.04 * sp * e, lerp(FO.ai + rest * 2, lerp(-.06 - hov * .12 + fast * .16, .62, D), e) + w.tz * .25, w.tz * .35); w.outer.rotation.set(-.07 * sp * e + w.tz * .2, lerp(FO.ao, lerp(-.04 + fast * .3 - hov * .06, .8, D), eo) + w.tz * .3, w.tz + FT * e * (1 - D)); } }
    hero.light.intensity = U.uNight.value * 9 * (hero.lantern || 1) * (1 - .65 * Math.max(hero.dive, hero.pulling || 0)); hero.light.distance = 9 * Math.sqrt(hero.lantern || 1); if (BK && hero.bankRoll) b.quaternion.premultiply(bkQ.setFromAxisAngle(bkAx, hero.bankRoll)); /* the bank rolls him about his line of flight, not about his tilted spine, so from behind the whole tilt shows */ hero.root.position.copy(hero.pos); hero.root.rotation.y = hero.yaw; if (hero.foot) hero.foot(t, dt); /* onfoot.js (HELD.onfoot): on foot and at rest */ if (hero.airFeel) hero.airFeel(t, dt); /* airfeel.js (HELD.airfeel) */ hero.root.updateMatrixWorld(true); hero.scarf(t, dt);
  };
})();
