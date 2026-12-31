/* rockfeel.js: three rocks that answer the pick each in their own way (switch HELD.rockfeel). Load right before minefeel.js, which calls in here.
   Looks and sound only: same blows, same time, same pieces, no save keys, nothing made in play (it moves the pieces minefeel already cut).
   PRISM snaps: the needles shiver like a struck fork, tips break off first, and at the end they fly out and stand stuck in the ground, quivering.
   NORTHLIGHT bends: the blades lean away from the blow and swing back like reeds; loose ones sail down side to side and land without a sound.
   STORMSILVER is heavy: it hardly moves, the struck side is driven in, a low clang; it splits into a few big lumps that drop dead with a thud. */
(() => {
  if (!(window.HELD && HELD.rockfeel && HELD.minefeel)) return;
  const KIND = {
    prism: { feel: 'snap', cut: 'splinters', out: 3.2, up: 4.6, g: 17, spin: 5, rest: 0, slide: 0, life: 1.05, dust: 2, v: 1.8, slant: .7, pulse: .7, open: .5, ring: 1, top: 2.4,
      chip: { n: 1.4, w: .34, h: 2.6, g: 15, up: 1.5, sp: 1.35, life: 1 } },          // long thin slivers, thrown high
    northlight: { feel: 'bend', cut: 'rind', out: 1.5, up: 1.5, g: 5, spin: .9, rest: 0, slide: .5, life: 1.7, dust: 1, v: 1.6, pulse: 1.1, open: .8, top: 1.4,
      chip: { n: .8, w: 1.5, h: .3, g: 2.2, up: .75, sp: .6, life: 1.7 } },            // a few flat flakes that hang in the air
    storm: { feel: 'heavy', cut: 'halves', out: 2.1, up: .5, g: 27, spin: 2.6, rest: .02, slide: .2, life: 1.15, dust: 9, v: .42, still: .35,
      chip: { n: .7, w: 1.35, h: 1.1, g: 25, up: .6, sp: .8, life: .85 } },            // few, thick, straight down
  };
  const q = [], late = (at, kind, p, v) => q.push({ at, kind, p, v }), UP = V3(0, 1, 0), a3 = V3(), b3 = V3(), Q = new T.Quaternion();
  const near = n => Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) < 14;
  const away = (s, n, out) => out.set(-s.sx, 0, -s.sz).applyAxisAngle(UP, -n.mesh.rotation.y); // straight away from him, in the rock's own directions
  const turn = (p, x, y, z, w) => { a3.set(x, y, z); const L = a3.length(); if (L < 1e-5 || Math.abs(w) < 1e-5) return; Q.setFromAxisAngle(a3.divideScalar(L), w); p.q.premultiply(Q); };
  window.rockFeel = {
    KIND, kinds(o) { Object.assign(o, KIND); },
    /* the pick's own sound on this rock. true: played here */
    hit(K, kind, p, v, play) { if (kind !== 'hit') return false; if (K.feel === 'heavy') { play('hit', .5, .8); play('tick', 1.5, .75); return true; } if (K.feel === 'bend') { play('hit', 1.8, .3); return true; } return false; },
    blow(s, n, mine) { const K = s.K, lost = s.want; if (K.feel === 'snap') { s.ringing = Math.min(1.4, (s.ringing || 0) * .4 + 1); if (near(n)) { late(.035, 'clink', 1.15 + lost * .5, .7); late(.085, 'clink', 1.55 + lost * .5, .5); late(.15, 'clink', 2.05 + lost * .5, .3); } }
      else if (K.feel === 'bend') { away(s, n, b3).multiplyScalar(6.4 + 2 * lost); s.bvx = (s.bvx || 0) * .5 + b3.x; s.bvz = (s.bvz || 0) * .5 + b3.z; if (near(n)) { late(.02, 'ding', .56 - lost * .1, .42); late(.2, 'ding', .75 - lost * .14, .22); } }
      else if (K.feel === 'heavy') { s.dent = Math.min(1.5, (s.dent || 0) + .8); if (near(n)) late(.12, 'drop', .55, .5); } },
    /* every piece still standing, after minefeel has placed it for this frame */
    stand(s, n, dt) { const K = s.K, c = s.f.cells; if (!K || !K.feel) return; const T0 = s.t;
      if (K.feel === 'snap') { const A = s.ringing || 0; if (A < .01) return; s.ringing = A * Math.exp(-5.5 * dt); for (let i = 0; i < c.length; i++) { const p = s.P[i]; if (p.off) continue; const h = Math.max(0, c[i].c.y), w = A * .05 * Math.sin(T0 * (58 + i * 7) + i * 2), x = p.rx * 2, z = p.rz * 2; p.t.x += z * w * h; p.t.z -= x * w * h; turn(p, x, 0, z, w); } }
      else if (K.feel === 'bend') { let x = s.bx || 0, z = s.bz || 0, vx = s.bvx || 0, vz = s.bvz || 0; const st = Math.min(dt, .034), W = 78, D = 3.4; vx += (-x * W - vx * D) * st; vz += (-z * W - vz * D) * st; x += vx * st; z += vz * st; s.bx = x; s.bz = z; s.bvx = vx; s.bvz = vz;
        for (let i = 0; i < c.length; i++) { const p = s.P[i]; if (p.off) continue; const h = Math.max(0, c[i].c.y), lag = .012 * h, X = x - vx * lag, Z = z - vz * lag; p.t.x += X * h * h * .42; p.t.z += Z * h * h * .42; p.t.y -= (X * X + Z * Z) * h * h * .25; turn(p, Z, 0, -X, Math.hypot(X, Z) * h * .8); } }
      else { const d = s.dent || 0; if (d < .01) return; away(s, n, b3); const u = Math.min(1, s.ph / .06); for (let i = 0; i < c.length; i++) { const p = s.P[i]; if (p.off) continue; const k = smooth(1.5, .3, c[i].c.distanceTo(s.U.uStruck.value)) * d * .1 * (.4 + .6 * u); p.t.x += b3.x * k; p.t.z += b3.z * k; p.t.y -= k * .35; } } },
    /* a piece has just let go */
    off(s, i, n, k, kick) { const K = s.K, p = s.P[i], c = s.f.cells[i]; p.stuck = 0; p.sway = hash3(i, 2, 5) * 6.283; p.dx = Math.cos(p.sway * 3); p.dz = Math.sin(p.sway * 3);
      if (K.feel === 'snap') { p.r = Math.max(.03, c.hy * (c.hy > c.hx * 1.3 ? .62 : .25)); p.w.set(0, 0, 0); const L = Math.hypot(c.c.x, c.c.z) || 1, lean = 2.62 + .3 * hash3(i, 7, 7); p.aim = (p.aim || new T.Quaternion()).setFromAxisAngle(a3.set(c.c.z / L || p.rz, 0, -c.c.x / L || -p.rx).normalize(), c.hy > c.hx * 1.3 ? lean : .5); }  // it turns over in the air and comes down point first
      else if (K.feel === 'bend') { p.v.y = Math.max(p.v.y, .5 / k); p.w.y += (p.rx > 0 ? 1 : -1) * 1.6; } },
    /* a loose piece in the air or on the ground, before it is moved */
    air(s, i, k, dt) { const K = s.K, p = s.P[i];
      if (K.feel === 'bend' && !p.down) { p.v.y = Math.max(p.v.y, -1.55 / k); p.v.x *= Math.exp(-1.2 * dt); p.v.z *= Math.exp(-1.2 * dt); if (p.v.y < 0) { p.sway += dt * 5.2; const u = Math.cos(p.sway) * 1.25 / k * dt; p.t.x += u * p.dx; p.t.z += u * p.dz; p.v.y += Math.abs(Math.sin(p.sway)) * dt * 2 / k; const e = Math.sin(p.sway) * dt * 2.2; turn(p, p.dz, 0, -p.dx, e); } }
      if (K.feel === 'snap' && !p.down && p.aim) p.q.slerp(p.aim, 1 - Math.exp(-7.5 * dt));
      if (p.stuck > 0) { p.stuck = Math.max(0, p.stuck - dt * 2.6); const w = p.stuck * p.stuck * .16 * (Math.sin(p.life * 62) - Math.sin((p.life - dt) * 62)); turn(p, p.rz || .1, 0, -p.rx, w); } },
    /* first touch of the ground. true: this kind has said what it sounds like */
    land(s, i, n, hit) { const K = s.K, p = s.P[i];
      if (K.feel === 'snap') { p.stuck = 1; p.w.set(0, 0, 0); p.v.set(0, 0, 0); if (hit > 1 && s.pins > 0 && near(n)) { s.pins--; late(0, 'clink', 2.3 - s.pins * .22, .45); } return true; }
      if (K.feel === 'bend') { p.w.set(0, 0, 0); if (hit > .5 && s.pins > 0 && near(n)) { s.pins--; late(0, 'clink', .62, .16); } return true; }
      return false; },
    /* the last blow lets everything go */
    broke(s, n, loud) { const K = s.K; s.pins = K.feel === 'snap' ? 5 : 3; if (!loud) return; if (K.feel === 'snap') { sfx('break', 1.3, .55); [1.9, 1.5, 1.2, .95].forEach((p, i) => late(i * .045, 'clink', p, .8 - i * .1)); }
      else if (K.feel === 'bend') { sfx('break', 1.5, .18); [.75, .63, .5].forEach((p, i) => late(i * .16, 'ding', p, .5 - i * .08)); }
      else { sfx('break', .8, 1); sfx('tick', .85, 1.1); late(.07, 'drop', .45, .9); } },
  };
  tick.push((t, dt) => { for (let i = q.length - 1; i >= 0; i--) if ((q[i].at -= dt) <= 0) { const o = q.splice(i, 1)[0]; if (state.play) sfx(o.kind, o.p, o.v); } });
})();
