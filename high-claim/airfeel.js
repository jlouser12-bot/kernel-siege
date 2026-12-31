/* airfeel.js: his body knows what the air is doing (switch HELD.airfeel, brief 89).
   Rising air: the wings cup and the tips bend up and open, he hangs under them with his feet down, the scarf blows up; near the top he levels, gives one soft beat and settles.
   A wind stream: he stretches out along it, wings drawn back a little, feathers trembling, rocking slightly.
   Sinking air: the tips are bent, he arches and beats short and hard against it, and the scarf is pressed down.
   Pose only. Lift, speed, dive and camera are the game's own and are not touched here. hero.js calls hero.airFeel(t, dt) after it has posed him in a glide, and everything here is added on top
   of that pose by three weights that take half a second to come and go. On foot, in a dive, on a line, on Skye or in a throw all three are 0.
   Also: hero.windUp, how fast the air itself rises past him (the scarf in hero.js reads it), and hero.airSwell 0..1 (the wind in audio.js reads it).
   No draw, no save, no text. Load after streams.js and roads.js, before main.js. With HELD.airfeel 0 or missing nothing here exists. */
(() => {
  if (!(window.HELD && HELD.airfeel)) return;
  const K = { up: 0, st: 0, sk: 0, top: 0 }, sm = x => x * x * (3 - 2 * x), b = hero.body; let last = null, beat = 9, bob = 0, bobV = 0, was = 0;
  const go = (k, on, dt, d = .5) => K[k] = clamp(K[k] + (on ? dt : -dt) / d);
  const find = p => vents.find(v => (!v.gate || v.gate()) && p.y > v.y0 - 3 && p.y < v.y1 && Math.hypot(p.x - v.x, p.z - v.z) < v.r) || null; /* the same rule main.js lifts him by */
  hero.airState = K;
  hero.airFeel = (t, dt) => {
    if (dt > .1) dt = .1; const p = hero.pos, G = hero.glide, air = G > .3 && !hero.grounded && !state.zip && !state.ride && !state.launch && !state.skiff;
    const v = air && hero.wantGlide ? find(p) : null, inS = !!v && typeof streams !== 'undefined' && v === streams.hold; if (v && !inS) last = v; if (!air) last = null;
    const high = last && p.y > last.y1 - 2.2 && p.y < last.y1 + 1.5 && Math.hypot(p.x - last.x, p.z - last.z) < last.r, up = (!!v && !inS) || !!high, sink = air && !v && typeof roadN !== 'undefined' && !!roadN.lane && roadN.lane(p);
    go('up', up, dt); go('st', inS, dt); go('sk', sink, dt); if (high && K.top === 0) beat = 0; go('top', high, dt, .7); beat += dt;
    /* the air takes hold of him: a small lift as he meets it, a small drop as it lets go. A picture only, on a soft spring */
    const on = (up || inS ? 1 : 0) - (sink ? 1 : 0); if (on !== was) { bobV += (on - was) * .75; was = on; } bobV += (-bob * 38 - bobV * 7) * dt; bob += bobV * dt; if (!air) { bob *= .8; bobV *= .8; }
    const w0 = G * (1 - clamp(Math.max(hero.dive || 0, hero.soar || 0) * 1.4)), U = sm(K.up) * w0, S2 = sm(K.st) * w0, D = sm(K.sk) * w0, Tp = sm(K.top), Ur = U * (1 - .75 * Tp), any = U + S2 + D;
    hero.windUp = Ur * (9 + Math.max(0, hero.vel.y)) + S2 * 2 - D * (7 + Math.max(0, -hero.vel.y)); hero.airSwell = clamp(Ur + S2 * .6 + D * .85);
    if (any < .002 && Math.abs(bob) < .002) return;
    const vn = (hero.vent || 0) * G, e = smooth(.3, .9, hero.open || 0), hz = 5.6, wb = D * Math.sin(t * hz), wl = D * Math.sin(t * hz - 1.1), one = beat < 1.5 ? Math.sin(beat / 1.5 * Math.PI * 2) * Math.sin(beat / 1.5 * Math.PI) * U : 0;
    b.position.y += bob;
    b.rotation.x += -.1 * Ur + S2 * vn * .22 - D * .2 + D * Math.cos(t * hz) * .05 + Ur * Math.sin(t * 1.5) * .03; b.rotation.z += S2 * (Math.sin(t * 1.9) * .075 + Math.sin(t * .83 + 1) * .05) + Ur * Math.sin(t * 1.1) * .04;
    hero.head.rotation.x += -.12 * Ur - S2 * vn * .2 + D * .06; hero.torso.rotation.x += -.06 * Ur - .1 * D;
    /* feet: hanging and a little apart in rising air, straight out behind in a stream, pedalling a little against the sink */
    for (const [L, s] of [[hero.lL, 1], [hero.lR, -1]]) { const sw = Math.sin(t * 1.7 + s * .9); L.rotation.x += Ur * (-.16 + sw * .07) + S2 * .1 - D * (.3 + s * .22 * Math.sin(t * hz * .5)); L.rotation.z += s * (.07 * Ur + .1 * D); L.low.rotation.x += Ur * (.3 + s * .1 - sw * .06) - S2 * L.low.rotation.x * .7 + D * (.5 + s * .25 * Math.sin(t * hz * .5 + .6)); L.foot.rotation.x += .4 * Ur + .3 * S2; }
    for (const [A, s] of [[hero.aL, 1], [hero.aR, -1]]) { A.rotation.z += s * (.3 * Ur + .4 * D + .1 * wb); A.rotation.x += .25 * Ur - S2 * .1 + .3 * D; A.low.rotation.x -= .15 * Ur + .3 * D; }
    if (hero.wings && e > 0) for (const w of hero.wings) { const s = w.side.userData.s, tr = Math.sin(t * 27 + s * 1.7) * .5 + Math.sin(t * 41 + s) * .5, br = Math.sin(t * 1.9 + s * .3);
      w.root.rotation.z += e * (Ur * (-.2 + br * .035) - S2 * vn * .06 + D * -.34 + wb * .3 - one * .22 + tr * .008 * S2);
      w.root.rotation.x += e * (-S2 * vn * .1 - Ur * .06);
      w.inner.rotation.z += e * (Ur * .1 + D * .1 + wl * .06); w.inner.rotation.y += e * (-Ur * .05 + S2 * .15);
      w.outer.rotation.z += e * (Ur * (.3 + br * .04) + S2 * tr * .035 + D * .42 + wl * .28 + one * .18); w.outer.rotation.y += e * (-Ur * .1 + S2 * .2 - D * .04); w.outer.rotation.x += e * S2 * tr * .02; }
  };
})();
