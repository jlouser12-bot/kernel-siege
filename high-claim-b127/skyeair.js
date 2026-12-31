 






(() => {
  if (!(window.HELD && HELD.skyeair) || typeof griffin === 'undefined' || !griffin) return;
  const o = griffin, K = o.airK = { up: 0, st: 0, sk: 0, tn: 0, all: 0 }, sm = x => x * x * (3 - 2 * x); let bob = 0, bobV = 0, was = 0, look = 0, kind = 0, tr = 0;
  const ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)), go = (k, on, dt) => K[k] = clamp(K[k] + (on ? dt : -dt) / .5);
  const vent = p => vents.some(v => (!v.gate || v.gate()) && p.y > v.y0 - 3 && p.y < v.y1 + 2 && (p.x - v.x) ** 2 + (p.z - v.z) ** 2 < (v.r + 1.5) ** 2);
  const stream = p => { if (typeof streams === 'undefined' || !ST.stream) return false; for (const r of streams.routes) { if (!r.ok) continue; const q = streams.nearest(r, p); if (q.h < 9 && Math.abs(p.y - q.cy) < 9 && q.u > .01 && q.u < .99) return true; } return false; };
  o.airRide = (R, r, t, dt) => {
    if (dt > .1) dt = .1; const air = !!r && r.air && !(r.in > 0) && !r.show; if (!air && !K.all) { bob = bobV = 0; was = 0; return; }
    if ((look -= dt) <= 0) { look = .06; kind = !air ? 0 : r.lane ? 3 : vent(o.pos) ? 1 : stream(o.pos) ? 2 : 0; }  
    go('up', kind === 1, dt); go('st', kind === 2, dt); go('sk', kind === 3, dt); const b = air ? r.bank || 0 : 0, want = Math.sign(b) * smooth(.3, .6, Math.abs(b)); K.tn += clamp(want - K.tn, -dt / .45, dt / .45);
    K.all = air || K.up + K.st + K.sk + Math.abs(K.tn) > .001 ? 1 : 0;
     
    const on = kind === 1 ? 1 : kind === 2 ? .5 : kind === 3 ? -1 : 0; if (on !== was) { bobV += (on - was) * .42; was = on; } bobV += (-bob * 36 - bobV * 7) * dt; bob += bobV * dt;
    const calm = 1 - smooth(0, .6, o.airDv = ease(o.airDv || 0, air && r.dive ? 1 : 0, 6, dt)), U = sm(K.up) * calm, S2 = sm(K.st) * calm, D = sm(K.sk) * calm, N = K.tn * calm, aN = Math.abs(N), hz = 5.4, wb = Math.sin(t * hz) * D, wl = Math.sin(t * hz - 1.1) * D;
    R.all.position.y += bob * .5; tr += dt;
    if (R.fly) R.fly.forEach((w, i) => { const s = i ? -1 : 1, inn = Math.max(0, -N * s), ou = Math.max(0, N * s), tb = Math.sin(tr * 25 + i * 1.7) * .5 + Math.sin(tr * 39 + i) * .5, br = Math.sin(tr * 2.1 + i * .4);
      w.rotation.z += s * (U * (.17 + br * .03) + S2 * .06 - D * .2 + wb * .2 + ou * .08 - inn * .05); w.rotation.y += s * (S2 * .34 + inn * .2 - ou * .07); w.rotation.x += -U * .05 + tb * .006 * S2;
      w.hand.rotation.z += s * (U * (.26 + br * .04) + D * .34 + wl * .2 + ou * .2 + tb * .03 * S2 - inn * .08); w.hand.rotation.y += s * (S2 * .32 + inn * .34 - ou * .06); });
     
    R.neck.rotation.x += -.16 * U + .1 * S2 + .2 * D + .07 * aN; R.head.rotation.x += .1 * U - .12 * S2 - .1 * D - .05 * aN; R.neck.rotation.y += -N * .3; R.head.rotation.y += -N * .16; R.head.rotation.z -= N * .24;  
    R.body.rotation.x += -.05 * U + .06 * D; R.ears.forEach(e => { e.rotation.x += .45 * D + .3 * S2; });
    const n = R.tail.length; R.tail.forEach((j, i) => { const k = (i + 1) / n; j.rotation.x += -.1 * U * k + D * (.12 + .06 * Math.sin(t * hz - i * .8)) - (i ? j.rotation.x * .55 * S2 : 0); j.rotation.y += N * .16 * k - j.rotation.y * .5 * S2 + Math.sin(tr * 9 - i * 1.1) * .03 * S2; });
    o.airW = [U, S2, D, N];
  };
  o.airSeat = () => { const w = o.airW; if (!w || !K.all) return; const [U, S2, D, N] = w; hero.torso.rotation.x += -.09 * U + .1 * S2 + .16 * D; hero.torso.rotation.z += N * .12; hero.head.rotation.x += .02 * U - .08 * S2 - .1 * D; hero.head.rotation.y -= N * .3; for (const [A, s] of [[hero.aL, 1], [hero.aR, -1]]) { A.rotation.x += .06 * U - .12 * S2 - .1 * D - N * s * .1; } };
})();
