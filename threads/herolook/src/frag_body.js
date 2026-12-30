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
