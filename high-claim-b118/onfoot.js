/* ONFOOT (HELD.onfoot). How the prospector moves on his own two feet, and what he does when he is left standing.
   Poses only: nothing here changes where he is, how fast he goes, how high he jumps or when a button counts. hero.js calls
   hero.foot(t, dt) once a frame after it has posed him, and this file puts its own pose over that one by weight:
   - on the ground the feet are placed, not swung: each has a spot on the ground (slope and stairs included) that it keeps while
     the body travels over it, and the legs are bent to reach it. The weight sinks on each step and rises between them.
   - a jump lifts one knee, opens the folded wings a hand's width at the top and reaches for the ground on the way down.
   - out of a glide he runs the landing off; out of a dive he comes down on one knee and a hand.
   - left alone he looks at what is worth looking at (8 s), warms his hands by a fire, and sits down (25 s), on the edge if one is near.
   In a glide, a dive, on a line, a ride, the skiff or a throw every weight here is 0 and the old pose stands.
   With HELD.onfoot 0 or missing hero.foot does not exist. */
(() => {
  if (!(window.HELD && HELD.onfoot) || !HELD.herolook) return;
  const T = THREE, PI = Math.PI, b = hero.body, H = hero.hips, L1 = .27, L2 = .2, HIP = .6, ANK = .137;
  const ez = (a, c, k, dt) => a + (c - a) * (1 - Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), bump = (a, c, x) => smooth(a, (a + c) / 2, x) * (1 - smooth((a + c) / 2, c, x));
  const F = hero.onfoot = { k: 1, dig: 0, digT: 9, kneel: 0, kneelT: 9, runOut: 9, wb: 0, wbV: 0, by: 0, gs: 0, gx: 0, yl: 0, yr: 0, rt: 0, look: 0, sit: 0, sitT: 0, fire: 0, yo: 0, ox: 0, oz: 0, kind: '', lx: 0, ly: 0, brow: 0, loose: 0 };
  /* stride length for his speed. The foot keeps its place on the ground for as long as the leg can reach it, so the pace, not the slide, makes up the speed */
  hero.strideF = sp => sp < 2 ? lerp(.9, 1.55, sp / 2) : sp < 5 ? lerp(1.55, 2.4, (sp - 2) / 3) : sp < 8 ? lerp(2.4, 3.8, (sp - 5) / 3) : 3.8 + (sp - 8) * .4;

  const M = new T.Matrix4(), v = V3(), ONE = V3(1, 1, 1);
  /* bend a leg so its ankle comes to (x, y, z) in his own frame, the sole tipped by pitch; mixed over the pose that is there by k */
  const reach = (L, x, y, z, pitch, k, lean) => { if (k <= 0) return; v.set(x, y, z).applyMatrix4(M).sub(L.position); let D = v.length(); const mx = L1 + L2 - .004; if (D > mx) { v.multiplyScalar(mx / D); D = mx; } if (D < .14) { v.multiplyScalar(.14 / Math.max(D, .01)); D = .14; }
    const rz = Math.asin(clamp(v.x / D, -.8, .8)), yz = Math.atan2(-v.z, -v.y), kn = PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)), be = Math.atan2(L2 * Math.sin(kn), L1 + L2 * Math.cos(kn)), a = yz - be;
    L.rotation.x += wrap(a - L.rotation.x) * k; L.rotation.z = lerp(L.rotation.z, rz, k); L.low.rotation.x = lerp(L.low.rotation.x, kn, k); L.foot.rotation.x = lerp(L.foot.rotation.x, clamp(pitch - lean - a - kn, -1.3, 1.3), k); };
  const gnd = (x, z, y, d = .8) => { const g = groundAt(x, z, y + d); return g > y - d ? g : null; };

  /* one foot of the gait. ph runs with hero.phase; the foot is down round ph = PI and swings through round 0 */
  const G = { z: 0, y: 0, p: 0 };
  const gait = (ph, R, d, run, W, up) => { let s = (ph / (2 * PI) - .5 + d / 2) % 1; if (s < 0) s++;
    if (s < d) { const q = s / d; G.z = R * (1 - 2 * q); const off = smooth(.55, 1, q); G.p = off * lerp(.45, .8, run) - smooth(.2, 0, q) * .22 * (1 - run * .6); G.y = off * .06; }
    else { const q = (s - d) / (1 - d), kick = bump(-.1, .72, q), back = smooth(0, .12, q); G.z = -R * Math.cos(PI * q) - kick * .1 * run; G.y = .06 * (1 - back) + Math.sin(PI * Math.pow(q, .82)) * (lerp(.1, .24, run) + up) + kick * .07 * run; G.p = lerp(lerp(.45, .8, run) + kick * .55, -.24, smooth(.3, .95, q)); }
    G.z *= W; G.y *= W; G.p *= W; };

  /* ---- what he looks at, and where he sits ---- */
  const quiet = () => state.play && !state.panel && !state.falling && !(typeof prev !== 'undefined' && prev.some(Boolean)) && !keys.size && !touch.mx && !touch.my && !touch.jump && !touch.mine;
  const eyeAt = { x: 0, y: 0, z: 0, t: 0, n: 0, far: 0 };
  const inView = (x, z) => Math.abs(wrap(Math.atan2(x - hero.pos.x, z - hero.pos.z) - hero.yaw - F.yo)) < 1.75;
  const pickLook = () => { const p = hero.pos, C = []; eyeAt.n++; eyeAt.t = 3 + Math.random() * 2.4;
    const s = window.sights && sights.on && sights.eye; if (s && inView(s.x, s.z)) C.push([s.x, s.y, s.z, 1], [s.x, s.y, s.z, 1]);
    try { if (typeof griffin !== 'undefined' && griffin.pos && !griffin.ride) { const q = griffin.pos, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 22 && d > .8 && Math.abs(q.y - p.y) < 14 && inView(q.x, q.z)) C.push([q.x, q.y + .7, q.z, 0]); } } catch { }
    if (typeof cables !== 'undefined') { let top = null; for (const c of cables) if (c.stat && ST[c.stat] && (!top || c.B.y > top.B.y)) top = c; if (top) { const d = Math.hypot(top.B.x - p.x, top.B.z - p.z); if (d > 14 && inView(top.B.x, top.B.z)) C.push([top.B.x, top.B.y + 2, top.B.z, 1]); } }
    if (!(eyeAt.n % 3) || !C.length) { const a = hero.yaw + F.yo + (eyeAt.n % 2 ? 1 : -1) * (.35 + Math.random() * .7); C.length = 0; C.push([p.x + Math.sin(a) * 60, p.y + 2 + Math.random() * 14, p.z + Math.cos(a) * 60, 0]); }
    const c = C[(Math.random() * C.length) | 0]; eyeAt.x = c[0]; eyeAt.y = c[1]; eyeAt.z = c[2]; eyeAt.far = c[3]; };
  const fireNear = r => { let best = null, bd = r; if (typeof fires !== 'undefined') for (const f of fires) { if (!f.lit || f.warm === false) continue; const d = Math.hypot(f.x - hero.pos.x, f.z - hero.pos.z); if (d < bd && Math.abs(f.y - hero.pos.y) < 1.5) { bd = d; best = f; } } return best; };
  /* an edge close by with nothing under it, and flat ground up to it: he sits with his legs over it */
  const edge = () => { const p = hero.pos; let best = null; for (let i = 0; i < 12; i++) { const a = hero.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 6, sx = Math.sin(a), cz = Math.cos(a); for (let r = .3; r <= 1.15; r += .12) { const g = groundAt(p.x + sx * r, p.z + cz * r, p.y + .5); if (g > p.y - .1 && g < p.y + .12) continue; if (g < p.y - 1.3 && groundAt(p.x + sx * (r + .5), p.z + cz * (r + .5), p.y + 1) < p.y - 1.3 && (!best || r < best.r - .1)) best = { r, a }; break; } } return best; };
  const seat = () => { const p = hero.pos, f = fireNear(3.4); F.ox = F.oz = 0; F.toYaw = 0; if (f) { F.kind = 'fire'; F.toYaw = wrap(Math.atan2(f.x - p.x, f.z - p.z) - hero.yaw); return true; }
    const e = edge(); if (e) { F.kind = 'edge'; const r = e.r - .14; F.ox = Math.sin(e.a) * r; F.oz = Math.cos(e.a) * r; F.toYaw = wrap(e.a - hero.yaw); return true; }
    const s = Math.sin(hero.yaw), c = Math.cos(hero.yaw), y = p.y; for (const [x, z] of [[0, .45], [0, -.3], [.3, 0], [-.3, 0]]) { const g = gnd(p.x + s * z + c * x, p.z + c * z - s * x, y, .4); if (g === null || Math.abs(g - y) > .16) return false; } F.kind = 'ground'; return true; };

  let wasG = true, wasGlide = 0, wasDive = 0, wasVy = 0, side = 0, noseat = 0, stepT = 0;
  hero.foot = (t, dt) => { const p = hero.pos, sp = Math.hypot(hero.vel.x, hero.vel.z), g = hero.grounded, A = hero.air, GL = hero.glide, Mn = hero.mine, run = hero.run, ph = hero.phase, idle = Math.sin(t * 2.1); let W = hero.w; if (dt > .1) dt = .1;
    const other = state.zip || state.ride || state.skiff || state.grapple || state.launch || state.frostMove || state.rayRide || (typeof griffin !== 'undefined' && (griffin.sad || griffin.sadWant)) || (typeof madeit !== 'undefined' && madeit && madeit.on) || state.panel === 'reward' || state.panel === 'ending';
    F.k = other ? Math.max(0, F.k - dt * 8) : Math.min(1, F.k + dt * 5); const own = F.k * (1 - clamp(GL * 1.6)) * (1 - clamp((hero.soar || 0) * 3)), kF = own * (1 - A);

    /* ---- what just happened ---- */
    if (g && !wasG) { const kn = wasDive > .45 && !other; if (kn) { F.kneelT = 0; } else if (wasGlide > .4 && sp > 3) { F.runOut = 0; hero.phase = (Math.round(ph / PI) + .62) * PI; } F.wbV += clamp(-wasVy / 9, .2, 1.4) * 3.2; F.digT = 9; }
    if (!g) { F.kneelT = 9; F.dig = Math.max(0, F.dig - dt * 9); wasGlide = GL; wasDive = Math.max(hero.dive || 0, wasDive - dt * 2.5) * (GL > .2 || wasDive > .6 ? 1 : .9); wasVy = hero.vel.y; } wasG = g; F.kneelT += dt; F.runOut += dt; F.digT += dt;
    { const dec = dt > 1e-4 ? (F.sp0 - sp) / dt : 0; if (g && dec > 26 && F.sp0 > 5.6 && state.idle > 0 && F.digT > .8 && F.kneelT > 1 && F.runOut > .3 && !Mn) { F.digT = 0; side = Math.sin(ph) > 0 ? -1 : 1; } F.sp0 = sp; }
    const dig = F.dig = F.digT < .7 ? smooth(0, .07, F.digT) * (1 - smooth(.26, .66, F.digT)) * (state.idle > 0 ? 1 : .3) : 0, move = state.idle > 0 ? 0 : 1;
    const KT = F.kneelT, kneel = F.kneel = KT < 1.1 ? smooth(0, .07, KT) * (1 - smooth(move ? .16 : .42, move ? .42 : .95, KT)) * F.k : 0; /* from the first frame on the ground, though the glide is still fading */
    if (kneel > 0) W *= 1 - kneel;

    /* ---- the ground under him ---- */
    const sy = Math.sin(hero.yaw), cy = Math.cos(hero.yaw), still = g && sp < .3;
    if (g && kF > 0 && !still) { const f = gnd(p.x + sy * .42, p.z + cy * .42, p.y), r = gnd(p.x - sy * .42, p.z - cy * .42, p.y); const s = clamp(((f === null ? p.y : f) - (r === null ? p.y : r)) / .84, -.7, .7); F.gs = ez(F.gs, s, 12, dt); F.gx = ez(F.gx, 0, 10, dt); F.yl = ez(F.yl, 0, 10, dt); F.yr = ez(F.yr, 0, 10, dt); F.at = null; }
    else if (g && kF > 0) { if (!F.at || Math.hypot(F.at.x - p.x, F.at.z - p.z) > .03 || Math.abs(F.at.y - p.y) > .05 || t - F.at.t > .5) { const L = gnd(p.x + cy * .14, p.z - sy * .14, p.y, .5), R = gnd(p.x - cy * .14, p.z + sy * .14, p.y, .5), f = gnd(p.x + sy * .3, p.z + cy * .3, p.y, .5), r = gnd(p.x - sy * .3, p.z - cy * .3, p.y, .5); F.at = { x: p.x, y: p.y, z: p.z, t, l: L === null ? 0 : clamp(L - p.y, -.22, .22), r: R === null ? 0 : clamp(R - p.y, -.22, .22), s: f === null || r === null ? 0 : clamp((f - r) / .6, -.6, .6) }; }
      F.gs = ez(F.gs, F.at.s, 10, dt); F.yl = ez(F.yl, F.at.l, 10, dt); F.yr = ez(F.yr, F.at.r, 10, dt); }
    const gs = F.gs, upH = Math.max(0, gs), dnH = Math.max(0, -gs);

    /* ---- left alone ---- */
    const calm = still && kF > .9 && Mn < .02 && quiet() && !other && F.kneelT > 1 && F.digT > .7; F.rt = calm ? F.rt + dt : 0; if (!calm) noseat = 0;
    const fr = calm && F.rt > 2.5 && F.sit <= 0 ? ((F.ft = (F.ft || 0) - dt) < 0 ? (F.ft = .5, F.fr = fireNear(3.4)) : F.fr) : calm ? F.fr : null, wantFire = calm && F.rt > 3 && !!fr;
    F.fire = calm ? clamp(F.fire + (wantFire ? dt / .7 : -dt / .5)) : Math.max(0, F.fire - dt / .22);
    if (calm && F.rt > 25 && !F.sitT && !noseat) { if (seat()) F.sitT = .0001; else noseat = 1; }
    if (F.sitT) { F.sitT = calm ? Math.min(3, F.sitT + dt) : Math.min(F.sitT, 2) - dt * 9; if (F.sitT <= 0) F.sitT = 0; }
    const shuf = F.sitT ? smooth(0, .75, F.sitT) : 0, sit = F.sit = smooth(.6, 1.7, F.sitT); /* first he turns and steps to the place, then he lets himself down */
    if (wantFire && !F.sitT) F.toYaw = wrap(Math.atan2(fr.x - p.x, fr.z - p.z) - hero.yaw); const yoK = Math.max(shuf, F.sitT ? 0 : smooth(0, 1, F.fire)), yoWas = F.yo; F.yo = yoK > 0 ? (F.toYaw || 0) * yoK : 0; if (calm && Math.abs(F.yo - yoWas) > 1e-4) stepT = .2; stepT = Math.max(0, stepT - dt); const shuffle = calm ? smooth(0, .1, stepT) * (1 - sit) : 0;
    const wantLook = calm && F.rt > 8; F.look = calm ? clamp(F.look + (wantLook ? dt / .8 : -dt)) : Math.max(0, F.look - dt / .22);
    if (F.look > 0 && calm) { if ((eyeAt.t -= dt) < 0) pickLook(); const dx = eyeAt.x - p.x, dz = eyeAt.z - p.z, a = clamp(wrap(Math.atan2(dx, dz) - hero.yaw - F.yo), -1.45, 1.45), e = clamp(Math.atan2(eyeAt.y - p.y - 1.4, Math.hypot(dx, dz)), -.5, .7); F.lx = ez(F.lx, a, 3.4, dt); F.ly = ez(F.ly, e, 3.4, dt); F.brow = ez(F.brow, eyeAt.far && F.sit < .05 && !fr && eyeAt.t > .5 ? 1 : 0, 4, dt); } else { F.lx = ez(F.lx, 0, 9, dt); F.ly = ez(F.ly, 0, 9, dt); F.brow = ez(F.brow, 0, 12, dt); }
    const lk = smooth(0, 1, F.look);

    /* ---- the body ---- */
    const cr = Math.max(0, hero.cr), m = Math.pow(Math.cos(ph) ** 2, lerp(1, 1.5, run)), beat = W * ((1 - m) * lerp(.05, .115, run) - m * lerp(.035, .06, run)), stand = Math.min(0, F.yl, F.yr) * (1 - W);
    if (kF > 0) {
      const lean = W * lerp(.05, .2, run) + clamp(hero.al * 1.5, -.24, .32) + gs * (gs > 0 ? .34 : .26) * W - dig * .3 + Mn * .12, roll = hero.lean * lerp(.6, 1.05, run);
      b.rotation.x = lerp(b.rotation.x, lean, kF); b.rotation.z = lerp(b.rotation.z, roll, kF);
      b.position.y = lerp(b.position.y, beat - W * .03 - cr * .29 - dig * .1 - Mn * .035 - upH * .03 * W - dnH * .07 * W + stand + idle * .006 * (1 - W), kF);
      b.position.x = lerp(b.position.x, Math.sin(ph) * .03 * W * (1 - run * .5), kF);
      hero.torso.rotation.x += (dig * .2 + upH * .14 * W + cr * .12) * kF; hero.head.rotation.x += (-lean * .55 + Mn * .06 - upH * .1 * W + dig * .1) * kF * (1 - Mn);
      hero.torso.rotation.y += dig * side * .22 * kF; H.rotation.y += shuffle * Math.sin(t * 17) * .1;
      /* a stop throws the arms out for balance; downhill they stay out a little */
      for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.z += s * (dig * .62 + dnH * W * .5) * kF * (1 - Mn); Q.rotation.x += dig * (s === side ? .5 : -.45) * kF * (1 - Mn); Q.low.rotation.x -= dig * .35 * kF * (1 - Mn); }
    }

    /* ---- in the air, wings folded ---- */
    const air = own * A * (1 - GL), vy = hero.vel.y; let ap = 0, near = 0;
    if (air > .01 && !g) { ap = Math.exp(-((vy / 3.1) ** 2)) * smooth(.12, .3, hero.tk) * (hero.tk < 1.6 ? 1 : 0); const rise = smooth(.5, 5, vy), fall = smooth(-.5, -7, vy); if (vy < -2) { const gy = groundAt(p.x, p.z, p.y + .4); near = 1 - smooth(.35, 2.6, p.y - gy); } const s1 = Math.cos(ph) > 0 ? 1 : -1; if (hero.tk < .03 || !F.kn) F.kn = s1; const kk = F.kn, mid = 1 - rise - fall;
      for (const [L, s] of [[hero.lL, 1], [hero.lR, -1]]) { const lead = s === kk, x = lead ? rise * -1.05 + mid * -.95 + fall * lerp(-.62, -.5, near) : rise * .3 + mid * -.2 + fall * lerp(-.12, -.22, near), n = lead ? rise * 1.35 + mid * 1.25 + fall * lerp(.85, .42, near) : rise * .42 + mid * .95 + fall * lerp(.7, .3, near), f = lead ? rise * .35 + mid * .3 + fall * lerp(.25, -.05, near) : rise * .8 + mid * .5 + fall * lerp(.4, -.05, near), k = air * smooth(.02, .12, hero.tk); L.rotation.x = lerp(L.rotation.x, x, k); L.low.rotation.x = lerp(L.low.rotation.x, n, k); L.foot.rotation.x = lerp(L.foot.rotation.x, f, k); }
      hero.torso.rotation.x += (rise * .1 + mid * .12 - fall * .02 + near * .12) * air; hero.head.rotation.x += (-rise * .16 + fall * .2) * air;
      for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.z += s * (fall * .32 - rise * .3) * air; Q.rotation.x += (rise * (s === kk ? .5 : -.35) - fall * .1) * air; Q.low.rotation.x += -(.3 * mid + .2 * fall) * air; } }

    /* ---- down on one knee and a hand, out of a dive ---- */
    if (kneel > 0) { const u = smooth(.4, .85, KT); b.scale.lerp(ONE, kneel); /* no squash under him here: the pose is the give */ b.rotation.x = lerp(b.rotation.x, .2, kneel); b.rotation.z *= 1 - kneel; b.position.y = lerp(b.position.y, -.27, kneel); b.position.z = -.04 * kneel; b.position.x *= 1 - kneel;
      hero.torso.rotation.set(lerp(hero.torso.rotation.x, lerp(1.0, .5, u), kneel), lerp(hero.torso.rotation.y, .28, kneel), lerp(hero.torso.rotation.z, -.1, kneel)); hero.head.rotation.set(lerp(hero.head.rotation.x, lerp(-.4, -.62, u), kneel), lerp(hero.head.rotation.y, -.15, kneel), 0);
      const R = hero.aR, L = hero.aL; R.rotation.set(lerp(R.rotation.x, -1.05 + u * .5, kneel), 0, lerp(R.rotation.z, -.1, kneel)); R.low.rotation.x = lerp(R.low.rotation.x, -.08, kneel); L.rotation.set(lerp(L.rotation.x, .75, kneel), 0, lerp(L.rotation.z, .75, kneel)); L.low.rotation.x = lerp(L.low.rotation.x, -.35, kneel); } else if (b.position.z) b.position.z = 0;

    /* ---- at rest ---- */
    if (lk > 0 || F.brow > .01 || Math.abs(F.lx) > .01) { const y = F.lx, e = F.ly; hero.torso.rotation.y += y * .3 * lk; H.rotation.y += y * .1 * lk * (1 - sit); hero.head.rotation.y = lerp(hero.head.rotation.y, y * .58, lk); hero.head.rotation.x = lerp(hero.head.rotation.x, -e * .75 - .02, lk); hero.eyes.rotation.y = clamp(y * .35, -.3, .3) * lk + hero.eyes.rotation.y * (1 - lk);
      const br = F.brow * (1 - Mn) * (1 - A); if (br > .01) { const R = hero.aR; R.rotation.set(lerp(R.rotation.x, -2.36, br), lerp(0, -.1, br), lerp(R.rotation.z, .34, br)); R.low.rotation.x = lerp(R.low.rotation.x, -1.55, br); } } /* a hand over his eyes for something far off */
    const fk = smooth(0, 1, F.fire) * (F.sitT && F.kind !== 'fire' ? 0 : 1); if (fk > 0) { const rub = smooth(.2, .6, Math.sin(t * .7)) * Math.sin(t * 9) * .09, tn = Math.sin(t * .9) * .06; for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.set(lerp(Q.rotation.x, -.98 + tn + s * rub, fk), 0, lerp(Q.rotation.z, -s * .2, fk)); Q.low.rotation.x = lerp(Q.low.rotation.x, -.62 - tn, fk); } hero.torso.rotation.x += .12 * fk; if (!lk) hero.head.rotation.x += .1 * fk; }
    if (sit > 0) { const edge = F.kind === 'edge' ? 1 : 0, br = Math.sin(t * 1.3) * .014; b.rotation.x = lerp(b.rotation.x, 0, sit); b.position.y = lerp(b.position.y, edge ? -.525 : -.585, sit) + Math.sin(sit * PI) * -.02; hero.torso.rotation.x = lerp(hero.torso.rotation.x, (edge ? .06 : .16) + br, sit); hero.torso.rotation.z *= 1 - sit; H.rotation.x = lerp(0, -.12, sit) + Math.sin(sit * PI) * .25; H.rotation.z *= 1 - sit;
      if (fk < .5) for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.set(lerp(Q.rotation.x, edge ? -.02 : -.5, sit), 0, lerp(Q.rotation.z, edge ? s * .34 : -s * .02, sit)); Q.low.rotation.x = lerp(Q.low.rotation.x, edge ? -.16 : -.3, sit); } } else H.rotation.x = 0;

    /* ---- the legs, last, so the feet are where the ground is ---- */
    if (kF > 0 || kneel > 0) { b.updateMatrix(); H.updateMatrix(); M.multiplyMatrices(b.matrix, H.matrix).invert(); const e = b.rotation.x + H.rotation.x, hz = Math.sin(b.rotation.x) * HIP, slope = Math.atan(gs), k = Math.max(kF, kneel), Ls = hero.strideF(sp), R = Math.min(.345, Ls * .3), d = clamp(2 * R / Ls, .17, .6), over = sit > 0 && F.kind === 'edge' ? 1 : 0;
      for (const [L, s] of [[hero.lL, 1], [hero.lR, -1]]) { gait(ph + (s > 0 ? 0 : PI), R, d, run, W, upH * .16); let z = G.z + hz * .62 * W, y = G.y, q = G.p, x = s * (lerp(.135, .085, run * W) + cr * .05 + Mn * .035); const sn = 1 - W; z += s * .025 * sn + Mn * s * .09; y += (s > 0 ? F.yl : F.yr) * sn;
        if (dig > 0) { const f = s === side ? 1 : 0; z = lerp(z, f ? .36 : -.1, dig); y = lerp(y, f ? .015 : .03, dig); q = lerp(q, f ? -.3 : .35, dig); x = lerp(x, s * .15, dig); }
        if (shuffle > 0) { const h = Math.max(0, Math.sin(t * 17) * s); y += h * .06 * shuffle; }
        if (kneel > 0) { const f = s > 0; z = lerp(z, f ? .2 : -.3, kneel); y = lerp(y, f ? 0 : -.03, kneel); q = lerp(q, f ? 0 : 1.25, kneel); x = lerp(x, s * .15, kneel); }
        if (sit > 0 && !over) { z = lerp(z, .44 + s * .012, sit); y += Math.sin(sit * PI) * .02 - .055 * sit; q = lerp(q, -.95, sit); x = lerp(x, s * .19, sit); }
        const gy = gs * z * (1 - sit); reach(L, x, y + ANK + gy, z, q - slope * (1 - clamp(G.y * 6)) * (1 - sit), k, e);
        if (over) { const w = Math.sin(t * 1.7 + (s > 0 ? 0 : 2.2)) * .16; L.rotation.x = lerp(L.rotation.x, -1.42, sit); L.rotation.z = lerp(L.rotation.z, s * .08, sit); L.low.rotation.x = lerp(L.low.rotation.x, 1.4 + w, sit); L.foot.rotation.x = lerp(L.foot.rotation.x, .25, sit); } } }

    /* ---- the folded wings: held close, thrown a little by each step and landing, a hand's width open at the top of a jump, and let go when he sits ---- */
    { const y = b.position.y, vyb = dt > 1e-4 ? clamp((y - F.by) / dt, -4, 4) : 0; F.by = y; F.wbV += ((-vyb * .055 * (1 - A) - F.wb) * 210 - F.wbV * 12) * dt; F.wb = clamp(F.wb + F.wbV * dt, -.16, .3); F.loose = ez(F.loose, sit, sit > F.loose ? 3 : 12, dt); const fold = (1 - smooth(0, .3, hero.open || 0)) * F.k, lo = F.loose; if (fold > 0 && hero.wings) for (const w of hero.wings) { const s = w.side.userData.s; w.root.rotation.z += (F.wb + ap * .44 - W * run * .06 + dig * .12 + lo * .42) * fold; w.root.rotation.x += (ap * .12 + W * run * .06 + lo * .3 + kneel * .1) * fold; w.root.rotation.y += lo * .1 * fold; w.inner.rotation.y += (ap * .3 + F.wb * .5 + lo * .22) * fold; w.outer.rotation.y -= (ap * .42 + F.wb * .4 + lo * .16) * fold; } }

    /* sitting on an edge or by a fire he is drawn turned and a step aside; where he stands for the game does not change */
    if (F.yo) hero.root.rotation.y = hero.yaw + F.yo; if (shuf > 0 && (F.ox || F.oz)) { hero.root.position.x += F.ox * shuf; hero.root.position.z += F.oz * shuf; } };
})();
