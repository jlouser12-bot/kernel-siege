/* ---------- cloud line: fishing the drift under the islands ----------
   Own file, loaded after gkit.js (its effects kit). The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new things to acquire so he is "consistently entertained"; the coordinator's steer after
   he removed the dash and the grapple: lean toward mining, hauling, base and discovery, not movement.
   What it is: stand at the rim of any island and a prompt offers to cast. The line drops a lure into the wind below the
   island. When something takes it the lure jerks down three times and the line snaps taut: press X to reel in.
   Up come a few pieces of what that island grows, or a drift crate of coins, or a CURIO: one of 18 odd lost things, three
   to each sky, that go on a rack in the yard at home. A full set of three pays a gift.
   It is a side thing on purpose: an island's drift is fished out after a few catches and needs a rest.
   No movement comes from it. No new button (X at a prompt). Walking away reels the line in. No flash, no shake.
   The bite is read by motion (the lure jerks, the rod bows) and sound, never by colour. */
const CLOUD = {
  upgrades: [
    { id: 't_line1', track: 'tools', name: 'Cloud line', desc: 'A rod, a long line and a lure that rides the wind under the islands. Stand at the rim of any island and cast. Things drift down there: ore shaken loose, crates off old barges, and stranger things worth keeping. An island gives up a few catches and then needs a rest.', mats: { steel: 4, stormsilver: 3, gear: 1 }, fx: { cloudLine: 1 } },
    { id: 't_line2', track: 'tools', name: 'Deep sinker', desc: 'A heavier lure on twice the line. Bites come sooner, catches are bigger, and the stranger things turn up more often.', mats: { cloudsteel: 4, glacier: 2, gear: 2 }, needs: 't_line1', fx: { cloudLine: 2 } },
  ], after: 't_thumper2',
  wait: [[0, 0], [4, 9], [2.5, 6]],   // seconds before a bite, by tier
  window: 1.9,                        // seconds he has to press X once it bites
  perIsle: 4,                         // catches before an island's drift is fished out
  rest: 900,                          // seconds of play before it gives again
  curio: [0, .2, .3],                 // chance of a curio per catch, by tier (while that sky still has one he lacks)
  crate: .22,                         // chance of a coin crate
  pieces: [[0, 0], [2, 3], [3, 4]],   // pieces of ore per catch, by tier
  skip: ['bellquartz', 'glowsilk', 'lodestone', 'geyserite', 'northlight', 'ivory', 'skycoral', 'cogstone', 'runeslate', 'anchorlead'], // road-end materials never come up on a line
  yard: [[-6.5, -9], [10.5, 4.5], [-9, 3], [12, -9], [-3, 12], [14, 10], [-14, -4], [-12, 14], [18, -2], [0, 16], [-18, 8]], // home island spots tried for the curio rack
  heights: [20, 70, 100, 160, 215],   // island height where each next band of curios begins (reefs, storm belt, crystal heights, frost crown, above)
  // three curios to a sky; the band is chosen by the height of the island he fishes from
  sets: [
    { sky: 'the home isles', items: ['a bent weathervane', 'a sailor\'s brass button', 'a blue glass float'] },
    { sky: 'the canyon reefs', items: ['a shell whistle', 'a painted oar blade', 'a diver\'s bell'] },
    { sky: 'the storm belt', items: ['a key fused by lightning', 'a petrel-feather quill', 'a brass barometer'] },
    { sky: 'the crystal heights', items: ['a tuning fork', 'a crystal chess knight', 'a prism monocle'] },
    { sky: 'the frost crown', items: ['a skate blade', 'a frosted hourglass', 'one wool mitten'] },
    { sky: 'the high skies', items: ['a clockwork sparrow', 'a teacup that is still warm', 'a scrap of a star chart'] },
  ],
};
{ for (const u of CLOUD.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === (u.needs || CLOUD.after)); if (at < 0) at = UPGRADES.findIndex(x => x.id === 't_pearl'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const cloudline = (() => {
  const tier = () => ST.cloudLine || 0;
  const store = () => { const s = S.cloud || (S.cloud = {}); s.n = s.n || {}; s.rest = s.rest || {}; s.got = s.got || {}; s.paid = s.paid || {}; return s; };
  const isleAt = (x, z, y) => { let best = null, bd = 1.5; for (const k in ISLES) { const i = ISLES[k]; if (!i || !i.group.visible || Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const d = Math.abs(i.at(x, z) - y); if (d < bd) { bd = d; best = k; } } return best; };
  const band = k => { const y = ISLES[k] ? ISLES[k].y : 0; let b = 0; for (let i = 0; i < CLOUD.heights.length; i++) if (y >= CLOUD.heights[i]) b = i + 1; return b; }; /* by height, so skies added later fall into a band by themselves */
  const found = () => Object.keys(store().got).length, total = CLOUD.sets.length * 3;

  /* ----- models ----- */
  const red = C('#d8433a'), cream = C('#f6ecd8'), wood = C('#6d4440'), dark = C('#3d3346'), brass = C('#d9a441'), glass = C('#8fd0e6'), steel = C('#b9c6d6'), lilac = C('#b9a6f0'), frost = C('#dfe9f5'), navy = C('#39456e'), cork = C('#c99a6b');
  const BX = (w, h, d) => new T.BoxGeometry(w, h, d), CONE = (r, h, n = 8) => new T.ConeGeometry(r, h, n), HALF = Math.PI / 2;
  // the rod is three lengths that bow one after the other, a reel with a crank that turns, and a little bell at the tip that jingles on a bite
  const buttGeo = merge([paint(move(CYL(.03, .036, .5, 8), 0, .1, 0), cork), paint(move(CYL(.04, .04, .04, 8), 0, -.16, 0), brass, .2), paint(move(CYL(.024, .03, .62, 6), 0, .62, 0), wood), paint(move(CYL(.085, .085, .07, 12), .075, .42, 0, 0, 0, HALF), brass, .2), paint(move(CYL(.06, .06, .09, 10), .075, .42, 0, 0, 0, HALF), dark), paint(move(TOR(.03, .008, 5, 10), 0, .9, .03, HALF), brass, .2)]);
  const midGeo = merge([paint(move(CYL(.016, .024, .9, 6), 0, .45, 0), wood), paint(move(TOR(.026, .007, 5, 10), 0, .45, .026, HALF), brass, .2), paint(move(TOR(.022, .006, 5, 10), 0, .86, .022, HALF), brass, .2)]);
  const tipGeo = merge([paint(move(CYL(.006, .016, .86, 5), 0, .43, 0), wood), paint(move(TOR(.018, .005, 5, 8), 0, .5, .018, HALF), brass, .2), paint(move(TOR(.016, .005, 5, 8), 0, .84, .012, HALF), brass, .2)]);
  const crankGeo = merge([paint(move(BX(.02, .13, .02), 0, .05, 0), dark), paint(move(CYL(.018, .018, .07, 6), .035, .11, 0, 0, 0, HALF), cream)]);
  const bellGeo = merge([paint(move(CYL(.012, .034, .05, 8, 1, true), 0, -.05, 0), brass, .3), paint(move(ICO(.014, 0), 0, -.085, 0), dark), paint(move(CYL(.003, .003, .03, 4), 0, -.012, 0), dark)]);
  // the lure: a little striped drogue that rides the wind, with a brass weight under it
  const lureGeo = merge([paint(move(CYL(.02, .26, .5, 8, 1, true), 0, .25, 0), red, .1), paint(move(CYL(.26, .3, .12, 8, 1, true), 0, .56, 0), cream, .1), paint(move(TOR(.3, .03, 5, 14), 0, .62, 0, HALF), dark), paint(move(ICO(.09, 0), 0, -.12, 0), brass, .3)]);
  const crateGeo = merge([paint(BX(.5, .4, .4), wood), paint(move(BX(.54, .06, .44), 0, .12, 0), dark), paint(move(BX(.54, .06, .44), 0, -.12, 0), dark), paint(move(ICO(.06, 0), 0, 0, .21), brass, .4), paint(move(TOR(.09, .02, 5, 10), 0, .24, 0), cream)]);
  const netGeo = merge([paint(move(ICO(.3, 1), 0, -.26, 0, 0, 0, 0, 1, 1.15, 1), cream), paint(move(TOR(.2, .025, 5, 12), 0, .04, 0, HALF), dark), paint(move(TOR(.3, .012, 4, 12), 0, -.24, 0, HALF), dark), paint(move(TOR(.3, .012, 4, 12), 0, -.26, 0), dark), paint(move(TOR(.3, .012, 4, 12), 0, -.26, 0, 0, HALF), dark)]);
  // eighteen curios, each its own small model on a dark foot; shape carries the meaning, colour only helps
  const foot = () => paint(move(CYL(.05, .07, .03, 8), 0, .015, 0), dark), on = (parts, y = .03) => merge([foot(), ...parts.map(g => move(g, 0, y, 0))]);
  const curioGeo = [
    /* a bent weathervane */ on([paint(move(CYL(.01, .01, .26, 5), 0, .13, 0), dark), paint(move(BX(.26, .016, .016), 0, .26, 0, 0, 0, .28), brass, .2), paint(move(CONE(.035, .08, 4), .14, .3, 0, 0, 0, -HALF + .28), brass, .2), paint(move(BX(.07, .07, .008), -.11, .23, 0, 0, 0, .28), red), paint(move(BX(.12, .01, .01), 0, .12, 0), dark), paint(move(BX(.01, .01, .12), 0, .12, 0), dark)]),
    /* a sailor's brass button */ on([paint(move(CYL(.12, .12, .028, 14), 0, .14, 0, HALF), brass, .25), paint(move(TOR(.115, .014, 5, 16), 0, .14, .012), brass, .25), paint(move(BX(.012, .09, .012), 0, .14, .02), dark), paint(move(BX(.07, .012, .012), 0, .13, .02), dark), paint(move(TOR(.03, .008, 4, 8, Math.PI), 0, .17, .02), dark)]),
    /* a blue glass float */ on([paint(move(ICO(.125, 1), 0, .15, 0), glass, .25), paint(move(TOR(.127, .009, 4, 14), 0, .15, 0), dark), paint(move(TOR(.127, .009, 4, 14), 0, .15, 0, 0, HALF), dark), paint(move(TOR(.09, .009, 4, 12), 0, .235, 0, HALF), dark), paint(move(TOR(.025, .008, 4, 8), 0, .295, 0), wood)]),
    /* a shell whistle */ on([paint(move(CONE(.075, .26, 9), 0, .11, 0, 0, 0, HALF), cream), paint(move(TOR(.062, .012, 4, 10), .05, .11, 0, 0, HALF), C('#e58a5a')), paint(move(TOR(.042, .01, 4, 10), -.01, .11, 0, 0, HALF), C('#e58a5a')), paint(move(TOR(.024, .008, 4, 8), -.06, .11, 0, 0, HALF), C('#e58a5a')), paint(move(CYL(.014, .02, .05, 6), .13, .13, 0, 0, 0, -1.1), dark)]),
    /* a painted oar blade */ on([paint(move(BX(.12, .22, .018), 0, .19, 0), red), paint(move(BX(.124, .035, .022), 0, .2, 0), cream), paint(move(BX(.124, .02, .022), 0, .27, 0), cream), paint(move(CYL(.014, .014, .1, 6), 0, .05, 0), wood), paint(move(CONE(.06, .05, 4), 0, .1, 0, Math.PI, .785), wood)]),
    /* a diver's bell */ on([paint(move(CYL(.07, .125, .18, 12), 0, .09, 0), brass, .25), paint(move(ICO(.07, 1), 0, .18, 0, 0, 0, 0, 1, .6, 1), brass, .25), paint(move(TOR(.03, .009, 4, 8), 0, .24, 0), dark), paint(move(CYL(.035, .035, .012, 10), 0, .11, .1, HALF - .3), glass, .3), paint(move(TOR(.036, .008, 4, 10), 0, .11, .1, -.3), dark), paint(move(TOR(.125, .012, 4, 16), 0, .005, 0, HALF), dark)]),
    /* a key fused by lightning */ on([paint(move(TOR(.05, .014, 5, 12), 0, .26, 0), brass, .25), paint(move(CYL(.012, .012, .12, 6), 0, .16, 0), brass, .25), paint(move(CYL(.012, .012, .1, 6), .02, .07, 0, 0, 0, .45), brass, .25), paint(move(ICO(.028, 0), .005, .11, 0), dark), paint(move(BX(.045, .014, .014), .06, .05, 0, 0, 0, .45), brass, .25), paint(move(BX(.035, .014, .014), .05, .085, 0, 0, 0, .45), brass, .25)]),
    /* a petrel-feather quill */ on([paint(move(CONE(.06, .3, 6), 0, .19, 0, 0, 0, .35, 1, 1, .12), cream), paint(move(CONE(.035, .1, 6), -.062, .36, 0, 0, 0, .35, 1, 1, .12), dark), paint(move(CYL(.005, .008, .4, 4), -.01, .2, 0, 0, 0, .35), dark), paint(move(CONE(.012, .04, 4), .062, .02, 0, 0, 0, Math.PI + .35), brass, .2)]),
    /* a brass barometer */ on([paint(move(CYL(.12, .12, .04, 16), 0, .15, 0, HALF), brass, .25), paint(move(CYL(.1, .1, .045, 16), 0, .15, 0, HALF), cream), paint(move(BX(.012, .085, .008), .02, .175, .026, 0, 0, -.6), dark), paint(move(ICO(.014, 0), 0, .15, .028), dark), paint(move(TOR(.028, .009, 4, 8), 0, .295, 0), brass, .25), ...[0, 1, 2, 3, 4].map(i => paint(move(BX(.008, .02, .006), Math.sin((i - 2) * .6) * .085, .15 + Math.cos((i - 2) * .6) * .085, .025, 0, 0, -(i - 2) * .6), dark))]),
    /* a tuning fork */ on([paint(move(CYL(.012, .012, .2, 6), -.035, .24, 0), steel, .2), paint(move(CYL(.012, .012, .2, 6), .035, .24, 0), steel, .2), paint(move(TOR(.035, .012, 5, 10, Math.PI), 0, .14, 0, 0, 0, Math.PI), steel, .2), paint(move(CYL(.011, .011, .1, 6), 0, .055, 0), steel, .2), paint(move(ICO(.022, 0), 0, .012, 0), steel, .2)]),
    /* a crystal chess knight */ on([paint(move(CYL(.06, .08, .04, 10), 0, .02, 0), lilac, .3), paint(move(CYL(.035, .06, .12, 8), 0, .1, 0), lilac, .3), paint(move(BX(.06, .15, .07), 0, .2, .01, .35), lilac, .3), paint(move(BX(.05, .06, .12), 0, .25, .06, .5), lilac, .3), paint(move(CONE(.016, .05, 4), -.018, .3, -.01), lilac, .3), paint(move(CONE(.016, .05, 4), .018, .3, -.01), lilac, .3)]),
    /* a prism monocle */ on([paint(move(TOR(.095, .012, 5, 18), 0, .17, 0), brass, .25), paint(move(CYL(.09, .09, .012, 6), 0, .17, 0, HALF), glass, .35), paint(move(TOR(.018, .006, 4, 8), .1, .25, 0), brass, .25), paint(move(TOR(.018, .006, 4, 8), .125, .22, 0, 0, HALF), brass, .25), paint(move(TOR(.018, .006, 4, 8), .14, .185, 0), brass, .25), paint(move(CYL(.008, .008, .08, 5), 0, .04, 0), brass, .25)]),
    /* a skate blade */ on([paint(move(BX(.3, .035, .01), 0, .06, 0), steel, .25), paint(move(TOR(.035, .01, 4, 8, HALF), .15, .095, 0, 0, 0, -HALF), steel, .25), paint(move(BX(.012, .07, .012), -.08, .11, 0), dark), paint(move(BX(.012, .07, .012), .06, .11, 0), dark), paint(move(BX(.24, .014, .06), -.01, .15, 0), wood), paint(move(BX(.03, .02, .07), -.09, .165, 0), red), paint(move(BX(.03, .02, .07), .06, .165, 0), red)]),
    /* a frosted hourglass */ on([paint(move(CONE(.07, .11, 10), 0, .2, 0), frost, .3), paint(move(CONE(.07, .11, 10), 0, .09, 0, Math.PI), frost, .3), paint(move(CYL(.085, .085, .018, 10), 0, .025, 0), wood), paint(move(CYL(.085, .085, .018, 10), 0, .265, 0), wood), ...[0, 1, 2].map(i => paint(move(CYL(.007, .007, .24, 4), Math.sin(i * 2.094) * .075, .145, Math.cos(i * 2.094) * .075), brass, .2)), paint(move(CONE(.04, .04, 8), 0, .055, 0), cream)]),
    /* one wool mitten */ on([paint(move(new T.CapsuleGeometry(.07, .1, 4, 10), 0, .2, 0, 0, 0, 0, 1, 1, .6), red), paint(move(new T.CapsuleGeometry(.03, .05, 4, 8), .085, .17, 0, 0, 0, -.7, 1, 1, .7), red), paint(move(CYL(.075, .075, .06, 10), 0, .075, 0, 0, 0, 0, 1, 1, .65), cream), paint(move(BX(.1, .014, .09), 0, .19, 0), cream), paint(move(BX(.1, .014, .09), 0, .23, 0), cream)]),
    /* a clockwork sparrow */ on([paint(move(ICO(.075, 1), 0, .12, 0, 0, 0, 0, 1, .85, 1.35), brass, .25), paint(move(ICO(.05, 1), 0, .19, .08), brass, .25), paint(move(CONE(.016, .05, 4), 0, .185, .14, HALF), dark), paint(move(BX(.05, .01, .11), 0, .13, -.14, .3), dark), paint(move(BX(.012, .08, .1), .075, .125, -.01, 0, 0, -.25), steel, .2), paint(move(BX(.012, .08, .1), -.075, .125, -.01, 0, 0, .25), steel, .2), paint(move(CYL(.006, .006, .06, 4), 0, .21, -.02), dark), paint(move(TOR(.022, .007, 4, 8), 0, .255, -.02, 0, HALF), dark), paint(move(CYL(.005, .005, .06, 4), -.02, .03, 0), dark), paint(move(CYL(.005, .005, .06, 4), .02, .03, 0), dark)]),
    /* a teacup that is still warm */ on([paint(move(CYL(.13, .1, .014, 14), 0, .01, 0), cream), paint(move(CYL(.085, .055, .1, 12, 1, true), 0, .075, 0), cream), paint(move(CYL(.055, .055, .01, 12), 0, .03, 0), cream), paint(move(CYL(.078, .078, .006, 12), 0, .105, 0), C('#a8663a')), paint(move(TOR(.035, .01, 4, 10, Math.PI), .08, .075, 0, 0, 0, -HALF), cream), paint(move(TOR(.086, .006, 4, 14), 0, .122, 0, HALF), navy)]),
    /* a scrap of a star chart */ on([paint(move(BX(.26, .2, .008), 0, .16, 0, -.25, 0, .08), navy), paint(move(CYL(.014, .014, .21, 6), -.13, .16, .005, -.25, 0, .08), cream), paint(move(BX(.05, .05, .009), .115, .245, -.02, -.25, 0, .5), cream), ...[[-.05, .2], [.03, .23], [.06, .14], [-.02, .11], [.09, .19]].map(([x, y], i) => paint(move(new T.OctahedronGeometry(i ? .012 : .02, 0), x, y, .012 + (.16 - y) * .25), brass, .5)), paint(move(BX(.09, .004, .004), -.01, .215, .012, -.25, 0, .36), cream), paint(move(BX(.1, .004, .004), .045, .185, .014, -.25, 0, -1.2), cream)]),
  ], curioAt = (b, i) => b * 3 + i;
  // the rack: a little open cabinet with a pitched top, six bays (one a sky) of three shelves, and a brass star over each bay that is complete
  const rackGeo = (() => { const P = [paint(move(BX(.09, 2.1, .4), -1.3, 1.05, 0), wood), paint(move(BX(.09, 2.1, .4), 1.3, 1.05, 0), wood), paint(move(BX(2.7, 1.95, .04), 0, 1.1, -.19), C('#4f3a52')), paint(move(BX(2.9, .07, .56), 0, 2.13, 0), dark), paint(move(BX(1.5, .06, .58), -.72, 2.3, 0, 0, 0, .22), red), paint(move(BX(1.5, .06, .58), .72, 2.3, 0, 0, 0, -.22), red), paint(move(BX(2.7, .1, .44), 0, .12, 0), wood)];
    for (let r = 0; r < 3; r++) P.push(paint(move(BX(2.56, .045, .36), 0, .55 + r * .5, 0), wood)); for (let c = 1; c < 6; c++) P.push(paint(move(BX(.03, 1.5, .3), -1.28 + c * .4267, 1.3, 0), wood)); return merge(P); })();
  const starGeo = paint(move(new T.OctahedronGeometry(.07, 0), 0, 0, 0, 0, 0, 0, 1, 1.5, .5), brass, .5);
  const NL = 18, line = gkit.ribbon(NL, '#f6ecd8'), tails = [gkit.ribbon(6, '#d8433a'), gkit.ribbon(6, '#f6ecd8')];
  const rod = new T.Group(), mid = new T.Group(), top = new T.Group(); { const a = new T.Mesh(buttGeo, MAT.prop), b = new T.Mesh(midGeo, MAT.prop), c = new T.Mesh(tipGeo, MAT.prop); a.castShadow = true; rod.add(a, mid); mid.position.y = .93; mid.add(b, top); top.position.y = .9; top.add(c); rod.visible = false; scene.add(rod); rod.traverse(o => o.frustumCulled = false); }
  const crank = new T.Mesh(crankGeo, MAT.prop); crank.position.set(.12, .42, 0); crank.rotation.z = -HALF; rod.add(crank); const bellM = new T.Mesh(bellGeo, MAT.prop); bellM.position.set(0, .84, .03); top.add(bellM);
  const lure = new T.Mesh(lureGeo, MAT.prop); lure.visible = false; lure.frustumCulled = false; scene.add(lure);
  const prize = new T.Mesh(crateGeo, MAT.prop); prize.visible = false; prize.frustumCulled = false; scene.add(prize);

  /* ----- the curio rack at home ----- */
  const rack = { x: 0, y: 0, z: 0, yaw: 0 };
  { let ok = false; for (const [lx, lz] of CLOUD.yard) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100 || [[1.4, 0], [-1.4, 0], [0, 1.2], [0, -1.2]].some(([u, v]) => Math.abs(main.at(x + u, z + v) - y) > .6)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.4) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 1.6) || Math.hypot(HOME.x - x, HOME.z - z) < 4) continue; Object.assign(rack, { x, y, z, yaw: Math.atan2(HOME.x - x, HOME.z - z) }); ok = true; break; }
    if (!ok) { const x = main.x + CLOUD.yard[0][0], z = main.z + CLOUD.yard[0][1]; Object.assign(rack, { x, y: main.at(x, z), z }); } }
  const rackG = new T.Group(); rackG.position.set(rack.x, rack.y, rack.z); rackG.rotation.y = rack.yaw; rackG.visible = false; scene.add(rackG);
  { const m = new T.Mesh(rackGeo, MAT.prop); m.castShadow = true; rackG.add(m); }
  const onRack = curioGeo.map((g, n) => { const m = new T.Mesh(g, MAT.prop), b = n / 3 | 0, i = n % 3; m.position.set(-1.067 + b * .4267, .575 + i * .5, .02); m.scale.setScalar(1.25); m.visible = false; rackG.add(m); return m; });
  const stars = CLOUD.sets.map((_, b) => { const m = new T.Mesh(starGeo, MAT.prop); m.position.set(-1.067 + b * .4267, 2.13, .31); m.visible = false; rackG.add(m); return m; });
  let fresh = -1, freshT = 0, steamT = 0; // the newest curio turns on its shelf for a while, and the teacup steams
  const rackCol = { x: rack.x, z: rack.z, r: 1.1, y0: rack.y - 1, y1: rack.y - 6 }; colliders.push(rackCol);
  stations.push({ id: 'curiorack', name: 'Curio rack', x: rack.x + Math.sin(rack.yaw) * 1.3, z: rack.z + Math.cos(rack.yaw) * 1.3, y: rack.y, r: 2.2, hidden: () => !tier() || !!fish, prompt: () => `Curio rack: ${found()} of ${total} found`,
    use: () => { const s = store(), miss = CLOUD.sets.map((q, b) => [q.sky, 3 - q.items.filter((_, i) => s.got[curioAt(b, i)]).length]).filter(q => q[1] > 0); toast(!found() ? 'Nothing on the rack yet. Odd things drift under the islands: cast a line from any rim.' : miss.length ? 'Still out there: ' + miss.slice(0, 3).map(q => `${q[1]} under ${q[0]}`).join(', ') + (miss.length > 3 ? ', and more higher up.' : '.') : 'Every curio is home. The rack is full.', 7000); } });

  /* ----- where he can cast: a rim with open air beyond it ----- */
  const spot = { ok: false, dx: 0, dz: 0, k: null }; let scanT = 0;
  function scan() {
    spot.ok = false; const p = hero.pos; if (!tier() || !hero.grounded || state.zip || state.skiff || state.falling || state.launch || state.panel || state.ride) return;
    const k = isleAt(p.x, p.z, p.y); if (!k) return; const open = (dx, dz) => { let rim = 0; for (const d of [1.2, 2.2, 3.2]) { if (groundAt(p.x + dx * d, p.z + dz * d, p.y + 2) < p.y - 12) { rim = d; break; } } if (!rim) return false; for (const d of [5, 8, 11]) if (groundAt(p.x + dx * d, p.z + dz * d, p.y + 2) > p.y - 14) return false; return true; };
    const f = [Math.sin(hero.yaw), Math.cos(hero.yaw)]; if (open(f[0], f[1])) { spot.ok = true; spot.dx = f[0]; spot.dz = f[1]; spot.k = k; return; }
    for (let a = 0; a < 8; a++) { const dx = Math.sin(a * .7854), dz = Math.cos(a * .7854); if (dx * f[0] + dz * f[1] > .3 && open(dx, dz)) { spot.ok = true; spot.dx = dx; spot.dz = dz; spot.k = k; return; } }
  }
  let asking = false; // other stations may ask about this one from their own hidden(): never answer by asking them back
  const crowded = () => { if (asking) return false; asking = true; try { return near(); } finally { asking = false; } }, near = () => stations.some(s => s !== st && !(window.BESTX && s.id === 'gpet') && !(s.hidden && s.hidden()) && Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z) < (s.r || 2) + .4 && Math.abs((s.y ?? hero.pos.y) - hero.pos.y) < 3);

  /* ----- fishing ----- */
  let fish = null; const rnd = (a, b) => a + Math.random() * (b - a);
  const resting = k => { const s = store(), left = (s.rest[k] || 0) - S.playtime; return left > 0 ? left : 0; };
  const st = { id: 'cloudline', name: 'Cloud line', x: 0, z: 0, y: 0, r: 1.6, hidden: () => fish ? fish.phase === 'show' : !(spot.ok && !crowded()),
    prompt: () => { if (fish) return fish.phase === 'bite' ? 'Reel in!' : fish.phase === 'reel' ? 'Reeling in' : 'Waiting for a bite. Walk away to reel in'; const r = resting(spot.k); return r ? `The drift under this island is fished out (${Math.ceil(r / 60)} min)` : 'Cast the cloud line'; },
    use: () => { if (!fish) return cast(); if (fish.phase === 'bite') return hook(); if (fish.phase === 'wait' && fish.t > .6) { toast('Nothing on it yet.', 1800); stop(); } } };
  stations.push(st);
  function cast() { const r = resting(spot.k); if (r) { toast(`Nothing is drifting under this island for now. Try another, or come back in ${Math.ceil(r / 60)} minutes.`, 4500); return false; } if (!spot.ok) return false;
    const p = hero.pos, w = CLOUD.wait[tier()]; fish = { k: spot.k, x: p.x, y: p.y, z: p.z, dx: spot.dx, dz: spot.dz, t: 0, phase: 'out', next: rnd(w[0], w[1]), depth: tier() > 1 ? 17 : 11, jerk: 0, missed: 0 }; hero.yaw = Math.atan2(spot.dx, spot.dz); sfx('zip', 1.3, .5);
    if (!S.seen.cloudCast) { S.seen.cloudCast = 1; Save.dirty = true; toast('The lure is out. When it jerks down and the line snaps tight, press X to reel in.', 7000); } return true; }
  function stop() { fish = null; rod.visible = lure.visible = prize.visible = false; line.hide(); tails[0].hide(); tails[1].hide(); }
  function localItem(k) { const pool = []; for (const n of nodes) { if (n.isle !== k || n.geode || n.d.dig || CLOUD.skip.includes(n.type) || gkit.scarce(n.d.item) || gkit.scarce(n.type) || n.d.tier > ST.pickTier || !nodeOpen(n) || !ITEMS[n.d.item]) continue; pool.push(n.d.item); } return pool.length ? pool[Math.random() * pool.length | 0] : 'stone'; }
  function hook() { const s = store(), b = band(fish.k), T = tier(), miss = [0, 1, 2].filter(i => !s.got[curioAt(b, i)]), r = Math.random(); let c;
    if (miss.length && (!found() || r < CLOUD.curio[T])) c = { kind: 'curio', n: curioAt(b, miss[Math.random() * miss.length | 0]) };
    else if (r > 1 - CLOUD.crate) c = { kind: 'crate', coin: Math.round((8 + b * 9) * rnd(1, 2) * (T > 1 ? 1.4 : 1)) };
    else { const it = localItem(fish.k), q = CLOUD.pieces[T]; c = { kind: 'ore', item: it, n: Math.round(rnd(q[0], q[1])) }; }
    fish.catch = c; fish.phase = 'reel'; fish.t = 0; fish.click = 0; prize.geometry = c.kind === 'curio' ? curioGeo[c.n] : c.kind === 'crate' ? crateGeo : netGeo; prize.scale.setScalar(c.kind === 'curio' ? 2.2 : 1); prize.rotation.set(0, 0, 0); sfx('zip', .9, .6); const q = lure.position; for (let i = 0; i < 5; i++) gkit.puff(q.x + rnd(-.5, .5), q.y - .3, q.z + rnd(-.5, .5), rnd(.5, .9), rnd(.7, 1.2), rnd(-1, 1), rnd(.3, 1.2), rnd(-1, 1)); }
  function land() { const c = fish.catch, s = store(), k = fish.k, p = hero.pos; S.stats.cloudCatches = (S.stats.cloudCatches || 0) + 1; fish.phase = 'show'; fish.t = 0; fish.hold = c.kind === 'curio' ? 2.6 : c.kind === 'crate' ? 1.3 : .7;
    if (c.kind === 'ore') { for (let i = 0; i < c.n; i++) spawnChunk(c.item, p.x - fish.dx * .9 + rnd(-.4, .4), p.y + 1.6, p.z - fish.dz * .9 + rnd(-.4, .4)); sfx('pick'); toast(`Up comes ${c.n} ${ITEMS[c.item].name.toLowerCase()}.`, 2600); }
    else if (c.kind === 'crate') { S.coin += c.coin; S.stats.earned = (S.stats.earned || 0) + c.coin; sfx('coin'); toast(`A drift crate. ${c.coin} coins inside.`, 3000); }
    else { const b = c.n / 3 | 0, q = CLOUD.sets[b]; s.got[c.n] = 1; fresh = c.n; freshT = 1e9; sfx('ding', 1.1, .6); sfx('ding', 1.65, .45); const have = [0, 1, 2].filter(i => s.got[curioAt(b, i)]).length;
      if (have === 3 && !s.paid[b]) { s.paid[b] = 1; const gift = 60 * (b + 1); S.coin += gift; S.stats.earned = (S.stats.earned || 0) + gift; sfx('fanfare'); toast(`You fished up ${q.items[c.n % 3]}. That is all three from ${q.sky}: someone left ${gift} coins tucked in with it. (${found()} of ${total} curios)`, 8000); }
      else toast(`You fished up ${q.items[c.n % 3]}. It goes on the curio rack at home. (${found()} of ${total})`, 6000); }
    s.n[k] = (s.n[k] || 0) + 1; if (s.n[k] >= CLOUD.perIsle) { s.n[k] = 0; s.rest[k] = S.playtime + CLOUD.rest; } Save.dirty = true; Save.tick && Save.tick(true); }

  const A = V3(), tip = V3(), hd = V3(), rest = V3(), W = V3(); let pose = 0;
  tick.push((t, dt) => {
    if (!S) return; const on = tier() > 0; rackG.visible = on; rackCol.y1 = on ? rack.y + 2.2 : rack.y - 6;
    if (on) { const s = store(), near = Math.hypot(hero.pos.x - rack.x, hero.pos.z - rack.z) < 9; for (let i = 0; i < onRack.length; i++) { const m = onRack[i]; m.visible = !!s.got[i]; m.rotation.y = i === fresh ? t * 1.6 : Math.sin(t * .5 + i) * .25; } for (let b = 0; b < stars.length; b++) { stars[b].visible = !!s.paid[b]; stars[b].rotation.y = t * 1.2 + b; }
      if (fresh >= 0 && near && freshT > 60) freshT = 60; if (fresh >= 0 && (freshT -= dt) <= 0) fresh = -1; // the newest keeps turning until he has stood by the rack a minute
      if (near && s.got[16] && (steamT -= dt) <= 0) { steamT = 1.1; const m = onRack[16]; W.set(m.position.x, m.position.y + .2, m.position.z).applyMatrix4(rackG.matrixWorld); gkit.puff(W.x, W.y, W.z, .12, 1.6, 0, .22, 0); } }
    if (!on) { if (fish) stop(); spot.ok = false; return; }
    if (!fish) { scanT -= dt; if (scanT <= 0) { scanT = .2; scan(); } if (spot.ok) { st.x = hero.pos.x + spot.dx * .5; st.z = hero.pos.z + spot.dz * .5; st.y = hero.pos.y; } return; }
    const f = fish, p = hero.pos; st.x = f.x; st.z = f.z; st.y = f.y;
    if (!hero.grounded || Math.hypot(p.x - f.x, p.z - f.z) > .7 || state.zip || state.skiff || state.launch || state.falling) return stop(); // walking off reels it in
    f.t += dt; hero.yaw = Math.atan2(f.dx, f.dz);
    if (f.phase === 'out' && f.t > 1.5) { f.phase = 'wait'; f.t = 0; }
    else if (f.phase === 'wait' && f.t > f.next) { f.phase = 'bite'; f.t = 0; f.jerks = 0; }
    else if (f.phase === 'bite' && f.t > CLOUD.window) { const w = CLOUD.wait[tier()]; f.phase = 'wait'; f.t = 0; f.next = rnd(w[0], w[1]) * .7; f.missed++; if (f.missed === 1) toast('It got away. Wait for the next one.', 2200); }
    else if (f.phase === 'reel' && f.t > 1.7) land();
    else if (f.phase === 'show' && f.t > f.hold) return stop();
    if (f.phase === 'bite') { const j = Math.floor(f.t * 10.5 / 6.283 + .25); if (j > f.jerks - 1 && f.t < 1.85) { f.jerks = j + 1; sfx('clink', 1.2 + j * .12, j < 2 ? .8 : .45); const q = lure.position; for (let i = 0; i < 3; i++) gkit.puff(q.x + rnd(-.4, .4), q.y - .5, q.z + rnd(-.4, .4), rnd(.4, .7), rnd(.6, 1), rnd(-1.4, 1.4), rnd(.2, .9), rnd(-1.4, 1.4)); } }
    if (f.phase === 'reel' && f.t > f.click) { f.click = f.t + .11; sfx('step', 2.2, .22); } // the reel's ratchet
    if ((f.phase === 'wait' || f.phase === 'bite') && (f.wisp = (f.wisp || 0) - dt) <= 0) { f.wisp = rnd(.5, 1.1); const q = lure.position; gkit.puff(q.x + f.dz * 4 + rnd(-.6, .6), q.y + rnd(-1.2, 1), q.z - f.dx * 4 + rnd(-.6, .6), rnd(.5, 1), 2.6, -f.dz * 3, 0, f.dx * 3); } // wisps crossing on the wind show the drift
  });
  /* draw, after his body has been posed for the frame: rod in his hands, line out over the rim and down, lure riding the wind */
  gkit.late((t, dt) => {
    const f = fish; pose = lerp(pose, f ? 1 : 0, clamp(dt * 9)); if (!f) return; const p = hero.pos, ph = f.phase, ft = f.t;
    // how far the rod is tipped from upright (forward is positive), by phase
    const wind = ph === 'out' ? smooth(0, .42, ft) * (1 - smooth(.42, .6, ft)) : 0, thrown = ph === 'out' ? smooth(.42, .6, ft) : 1, bite = ph === 'bite' ? Math.max(0, Math.sin(ft * 10.5)) * (ft < .9 ? 1 : .4) : 0, reel = ph === 'reel' ? 1 : 0, show = ph === 'show' ? smooth(0, .3, ft) : 0;
    const lift = reel * smooth(1.25, 1.7, ft), pitch = lerp(.25, .85, thrown) - wind * 1.25 + (ph === 'out' ? Math.sin(smooth(.6, 1.2, ft) * 3.14) * .25 : 0) - bite * .12 - reel * (.18 + Math.sin(ft * 9) * .05) - lift * .5 - show * .7 + Math.sin(t * 1.1) * .02;
    const load = bite * .26 + reel * (.16 + Math.sin(ft * 9) * .03) * (1 - lift) + (ph === 'wait' ? .03 + Math.sin(t * 1.7) * .012 : 0) - wind * .08; // how much the rod bows
    gkit.arms(pose, -1.15 + wind * 1.5 - thrown * .1 + bite * .25 + show * .5, -.75 + wind * .3 - bite * .3, -.95 + wind * .9 + (reel ? Math.sin(ft * 16) * .16 : 0) - show * 1.5, -1.05 + (reel ? Math.cos(ft * 16) * .2 : 0) + show * .5, -bite * .1 - reel * .06 + wind * .08);
    gkit.hand(hd); rod.visible = true; rod.position.copy(hd); rod.rotation.set(0, Math.atan2(f.dx, f.dz), 0); rod.rotateX(pitch); mid.rotation.x = load; top.rotation.x = load * 1.5; crank.rotation.x += dt * (reel ? 16 : ph === 'out' && ft > .5 && ft < 1.4 ? -22 : 0);
    bellM.rotation.set(-pitch - load * 2.5 + (bite ? Math.sin(t * 38) * .7 : Math.sin(t * 2) * .05), 0, bite ? Math.cos(t * 31) * .5 : 0); rod.updateMatrixWorld(true); tip.set(0, .86, 0).applyMatrix4(top.matrixWorld);
    // where the lure hangs, and where it is now
    const sway = Math.sin(t * .9) * 1.2 + Math.sin(t * 2.3) * .3, reach = 6.5; rest.set(p.x + f.dx * reach - f.dz * sway, p.y - f.depth - bite * 1.3 + Math.sin(t * 1.7) * .25, p.z + f.dz * reach + f.dx * sway);
    if (ph === 'out') { const u = clamp((ft - .5) / .95), e = 1 - (1 - u) * (1 - u); if (ft < .5) A.copy(tip).y -= .35; else { A.set(lerp(tip.x, rest.x, e), 0, lerp(tip.z, rest.z, e)); A.y = lerp(tip.y, rest.y, u * u) + Math.sin(u * 3.14) * 3.2; } } // thrown out in an arc, then it drops
    else if (ph === 'reel') { const u = smooth(0, 1.25, ft), sw = Math.sin(ft * 5) * 1.6 * (1 - u) * u * 2; A.set(lerp(rest.x, tip.x + f.dx * .5, u) - f.dz * sw, lerp(rest.y, tip.y - 1.1, u), lerp(rest.z, tip.z + f.dz * .5, u) + f.dx * sw); if (lift) { W.copy(hd).addScaledVector(V3(f.dx, 0, f.dz), .25); W.y += .6; A.lerp(W, lift); A.y += Math.sin(lift * 3.14) * .5; } } // up it comes, swinging, then in over the rim to his hand
    else if (ph === 'show') { A.copy(hd); A.x += f.dx * .25; A.z += f.dz * .25; A.y += .6; } else A.copy(rest);
    lure.visible = ph !== 'show'; lure.position.copy(A); lure.rotation.set(Math.sin(t * 1.3) * .25, t * .6, Math.cos(t * 1.1) * .25); if (ph === 'reel') lure.scale.setScalar(1 - lift * .7); else lure.scale.setScalar(1);
    if (ph === 'show') { line.hide(); tails[0].hide(); tails[1].hide(); } else {
      const sag = (1 - bite) * (reel ? .15 : ph === 'out' ? .5 : 1.6), fly = ph === 'out' && ft > .5 ? Math.sin(clamp((ft - .5) / .95) * 3.14) * 1.4 : 0; for (let i = 0; i < NL; i++) { const u = i / (NL - 1); line.pts[i].set(lerp(tip.x, A.x, u), lerp(tip.y, A.y, u) - Math.sin(Math.PI * u) * sag * (1 - u * .5) + Math.sin(Math.PI * u) * fly, lerp(tip.z, A.z, u)); } line.draw(.014);
      for (let k = 0; k < 2; k++) { const r = tails[k], s = k ? 1 : -1; for (let i = 0; i < 6; i++) { const u = i / 5; r.pts[i].set(A.x - f.dz * (u * 1.1) + f.dx * s * .16 * (1 - u), A.y + .5 - u * .25 + Math.sin(t * 6 - u * 5 + k * 2) * .12 * u, A.z + f.dx * (u * 1.1) + f.dz * s * .16 * (1 - u)); } r.draw(.05, .8); } }
    // the catch: under the lure on the way up, then held up in front of him
    const c = f.catch; prize.visible = !!c && (ph === 'reel' || (ph === 'show' && c.kind !== 'ore'));
    if (prize.visible) { if (ph === 'reel') { prize.position.copy(A); prize.position.y -= c.kind === 'curio' ? .75 : .45; prize.rotation.y = t * 2.4; prize.scale.setScalar((c.kind === 'curio' ? 2.2 : 1) * (1 - lift * .25)); if (Math.random() < dt * 9) gkit.puff(A.x, A.y - .8, A.z, .3, .7, 0, -.6, 0); }
      else if (c.kind === 'curio') { const u = ft / f.hold, out = 1 - smooth(.85, 1, u); prize.position.set(A.x, A.y + .1 + smooth(0, .25, u) * .3 + Math.sin(t * 2.2) * .04, A.z); prize.rotation.y = t * 1.5; prize.scale.setScalar(2.4 * out + .01); if (!f.rung && u > .12) { f.rung = 1; gkit.burst(prize.position.x, prize.position.y + .3, prize.position.z, brass, 12, 1.6, .07, 2); } if (Math.random() < dt * 7) { const a = Math.random() * 6.28; gkit.spark(prize.position.x + Math.sin(a) * .55, prize.position.y + .1 + Math.random() * .5, prize.position.z + Math.cos(a) * .55, cream, .05, .7, 0, .5, 0, 0); } }
      else { const u = ft / f.hold, g = groundAt(p.x - f.dx * .2, p.z - f.dz * .2, p.y + 1); prize.position.set(lerp(A.x, p.x - f.dx * .2 + f.dz * .6, smooth(0, .3, u)), lerp(A.y, g + .2, smooth(0, .3, u)) + Math.sin(smooth(0, .3, u) * 3.14) * .4, lerp(A.z, p.z - f.dz * .2 - f.dx * .6, smooth(0, .3, u))); prize.rotation.y = 1; prize.scale.setScalar(1 - smooth(.8, 1, u)); if (!f.rung && u > .32) { f.rung = 1; gkit.burst(prize.position.x, prize.position.y + .25, prize.position.z, brass, 14, 1.8, .08, 3.2); } } }
  });

  function preview() { const g = new T.Group(), r = new T.Group(), l = new T.Mesh(lureGeo, MAT.prop); { const a = new T.Mesh(buttGeo, MAT.prop), b = new T.Mesh(midGeo, MAT.prop), d = new T.Mesh(tipGeo, MAT.prop), k = new T.Mesh(crankGeo, MAT.prop); b.position.y = .93; b.rotation.x = .05; d.position.y = 1.83; d.rotation.x = .1; k.position.set(.12, .42, 0); k.rotation.z = -HALF; r.add(a, b, d, k); } r.scale.setScalar(.5); r.rotation.z = -.5; r.position.set(-.3, 0, 0); l.scale.setScalar(.8); l.position.set(.45, .35, 0); g.add(r, l); return [g, .7, .5]; }
  return { preview, cast, hook, stop, scan, spot, rack, store, band, st, get fish() { return fish; }, found };
})();
