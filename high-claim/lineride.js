/* ---------- lineride: riding a cable, seen properly (HELD.lineview) ----------
   Own file, loaded before main.js. Nothing here changes a speed, a length, a prompt or the mid-line jump: main.js still moves him.
     He hangs by both hands from a small trolley. He lags behind as it sets off, streams out with speed, lifts his legs and half
     opens his wings for the last metres, and drops the last step to the ground.
     LineRide.cam(want, aim, look, dt) is called from moveCamera: the camera stands to one side of the cable and just under it,
     so the cable never runs across him. The right stick still turns it as always.
   Two small meshes in MAT.prop, made at load, shown only on a ride. No new shader. Nothing is saved. */
const LineRide = (() => {
  if (!(window.HELD && HELD.lineview)) return null;
  const brass = C('#e0b04e'), dark = C('#4d566b'), wood = C('#8d583f'), rope = C('#e9d3a4'), AX = .15, BAR = .5; /* the axle sits AX above the cable, the bar BAR under the axle */
  const wheelG = [paint(move(TOR(.125, .032, 6, 20), 0, 0, 0), brass), paint(move(CYL(.036, .036, .13, 8), 0, 0, 0, Math.PI / 2), dark)]; for (let i = 0; i < 4; i++) wheelG.push(paint(move(CYL(.014, .014, .25, 5), 0, 0, 0, 0, 0, i * Math.PI / 4), i ? brass : dark));
  const hangG = []; for (const s of [-1, 1]) hangG.push(paint(move(new T.BoxGeometry(.055, .3, .02), 0, -.13, s * .066), dark), paint(move(ICO(.026, 1), 0, 0, s * .08), brass));
  hangG.push(paint(move(new T.BoxGeometry(.075, .05, .17), 0, -.29, 0), brass), paint(move(CYL(.022, .022, .2, 6), 0, -.4, 0), dark), paint(move(CYL(.027, .027, .74, 8), 0, -BAR, 0, Math.PI / 2), wood));
  for (const s of [-1, 1]) hangG.push(paint(move(CYL(.034, .034, .17, 8), 0, -BAR, s * .2, Math.PI / 2), rope), paint(move(ICO(.042, 1), 0, -BAR, s * .37), brass));
  const wheel = new T.Mesh(merge(wheelG), MAT.prop), hang = new T.Mesh(merge(hangG), MAT.prop); for (const m of [wheel, hang]) { m.visible = false; m.frustumCulled = false; m.userData.warm = 1; m.userData.keep = 1; scene.add(m); } /* userData.warm: seethru.js leaves it alone */

  const R = { on: false, k: 0, t: 0, z: null, c: null, dir: 1, u: 0, dur: 1, th: 0, thv: 0, spin: 0, free: 0, off: V3(), offK: 0, brake: 0, camK: 0, side: 1, sh: 0, flip: 0, dirty: false, fl: 0 };
  const last = V3(), W = V3(), D = V3(0, 0, 1), q = V3(), q2 = V3(), hA = V3(), hB = V3(), e = V3(), Yq = new T.Quaternion(), Zq = new T.Quaternion(), up = V3(0, 1, 0), zz = V3(0, 0, 1), yy = V3(0, 1, 0);
  const at = u => { zipPoint(clamp(u), W, R.c); zipPoint(clamp(u + .01), q, R.c); zipPoint(clamp(u - .01), q2, R.c); D.subVectors(q, q2).normalize().multiplyScalar(R.dir); };
  /* which side has room: count what stands in the way along each side of the line */
  function openSide() { const n = [0, 0], near = cables.filter(o => o !== R.c && o.group.visible && (o.L2 = (o.B.x - o.A.x) ** 2 + (o.B.z - o.A.z) ** 2) > 1); /* another line running beside this one would hang in front of him */ for (let j = 1; j < 24; j++) { at(j / 24); const l = Math.hypot(D.x, D.z) || 1, sx = D.z / l, sz = -D.x / l; [1, -1].forEach((s, i) => { for (const o of [1.6, 2.8]) { const x = W.x + sx * s * o, z = W.z + sz * s * o, y = W.y - .8; if (groundAt(x, z, y + 5) > y - 1.2) n[i]++; for (const o2 of near) { const u = clamp(((x - o2.A.x) * (o2.B.x - o2.A.x) + (z - o2.A.z) * (o2.B.z - o2.A.z)) / o2.L2); zipPoint(u, q, o2); if (Math.hypot(q.x - x, q.z - z) < 1.7 && Math.abs(q.y - y) < 4) n[i] += 1.5; } for (const c of colliders) if (y > c.y0 && y < c.y1 + .4 && Math.hypot(x - c.x, z - c.z) < c.r + .5) n[i]++; for (const c of canopies) if (Math.hypot(x - c.x, y - c.y, z - c.z) < c.r + .4) n[i]++; } }); } if (R.c.poleS) { const s = -R.c.poleS * R.dir > 0 ? 0 : 1; n[1 - s] += 6; } R.n = n; return n[0] > n[1] ? -1 : 1; }

  function begin(z) { const c = z.c || zip; R.on = true; R.z = z; R.c = c; R.dir = z.dir; R.t = 0; R.th = 0; R.thv = 5.2; R.free = 0; R.brake = 0; R.len = c.A.distanceTo(c.B); R.dur = R.len / (Math.max(15, R.len / 6) * (ST.trolley ? 1.8 : 1)); R.side = openSide(); R.sh = 0; R.off.subVectors(last, hero.pos); R.offK = R.off.length() < 6 ? 1 : 0; }
  function end() { R.on = false; if (hero.grounded) { R.off.subVectors(last, hero.pos); R.offK = R.off.length() < 6 ? 1 : 0; R.free = .3; hero.crV = 7; } else { R.offK = 0; R.free = 1.1; } }

  tick.push((t, dt) => { if (R.on && state.zip && hero.hasWings && R.brake > .02) hero.open = Math.min(.62 * R.brake + 2.5 * dt, hero.open + 4.4 * dt); }); /* hero.js lets them fall shut by 2.5 a second */

  /* Some lines ran straight through the rim of an island, or through one standing halfway, and took him and the camera through the rock.
     Those lines are now carried over it on a pole set where the rock stands highest. Ends, length and speed stay as they were. */
  { const zp0 = zipPoint, HANG = 2.95;
    zipPoint = function (t, out, c = zip) { const P = c.sup; if (!P) return zp0(t, out, c); out.lerpVectors(c.A, c.B, t); let i = 1; while (i < P.length - 1 && t > P[i][0]) i++; const a = P[i - 1], b = P[i], w = b[0] - a[0], f = clamp((t - a[0]) / w, -1, 2); out.y = lerp(a[1], b[1], f) - Math.sin(clamp(f) * Math.PI) * (c.sag || 2.2) * w * w; return out; };
    let near = islands; const need = (c, u, len) => { zipPoint(u, q, c); if (u * len < 1.6 || (1 - u) * len < 1.6) return 0; let n = 0; for (const i of near) { const dx = q.x - i.x, dz = q.z - i.z, r = Math.hypot(dx, dz); if (r > i.R * 1.3) continue; const o = i.outline(Math.atan2(dz, dx)); if (r > o * 1.06) continue; const k = Math.min(1, o * .97 / Math.max(r, .01)), top = i.at(i.x + dx * k, i.z + dz * k), y = q.y - 2.3; if (top > y - .1 && y > i.y - i.R * 1.2 * (1 - k * r / o) - 1) n = Math.max(n, top + HANG - q.y); } return n; };
    for (const c of cables) { const len = c.A.distanceTo(c.B), P = [[0, c.A.y], [1, c.B.y]]; let any = 0; near = islands.filter(i => { const m = i.R * 1.3 + 1, a = c.A, b = c.B; return i.x > Math.min(a.x, b.x) - m && i.x < Math.max(a.x, b.x) + m && i.z > Math.min(a.z, b.z) - m && i.z < Math.max(a.z, b.z) + m; }); /* only the islands this line can pass over */
      for (let k = 0; k < 6; k++) { let best = .85, bu = 0; for (let j = 1; j < 300; j++) { const n = need(c, j / 300, len); if (n > best) { best = n; bu = j / 300; } } if (!bu) break; any = 1; zipPoint(bu, q, c); const old = P.findIndex(p => Math.abs(p[0] - bu) * len < 2.5 && p[0] > 0 && p[0] < 1); if (old > 0) P.splice(old, 1); P.push([bu, q.y + best]); P.sort((x, y) => x[0] - y[0]); c.sup = P; }
      if (!any) continue; const m = c.group.children.find(o => o.isMesh); if (!m) continue; const Z = [], yaw = Math.atan2(c.B.x - c.A.x, c.B.z - c.A.z) + Math.PI / 2, pw = C('#6d4440');
      const post = (x, y, z, h) => Z.push(paint(move(CYL(.1, .15, h, 6), x, y - h / 2 + .1, z), pw), paint(move(ICO(.14, 1), x, y + .2, z), C('#ffc45e'), 1.4)), sx = Math.sin(yaw), sz = Math.cos(yaw);
      for (const p of P) { zipPoint(p[0], q, c); if (p[0] === 0 || p[0] === 1) { post(q.x, q.y, q.z, 3.4); Z.push(paint(move(new T.BoxGeometry(.9, .12, .12), q.x, q.y, q.z, 0, yaw), pw)); continue; }
        /* the pole in between stands to one side and holds the cable on an arm, so he passes it by */
        let bs = 1, bq = 1e9, px = 0, pz = 0, pg = 0; const ux = (c.B.x - c.A.x) / len, uz = (c.B.z - c.A.z) / len; for (const s of [-1, 1]) for (const d of [0, .7, -.7, 1.4, -1.4, 2.1, -2.1]) { const x = q.x + sx * s * 1.25 + ux * d, z = q.z + sz * s * 1.25 + uz * d, g = groundAt(x, z, q.y - .5); let v = g > -1e3 ? Math.abs(q.y - g - 2.9) * .4 + Math.abs(d) * .3 : 60; for (const [a, b] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) { const h = groundAt(x + a, z + b, q.y - .3); if (h < g - .9) v += 4; } /* standing on the island, not out on its lip */ for (const k of colliders) if (Math.hypot(k.x - x, k.z - z) < k.r + .35 && q.y > k.y0 && g < k.y1) v += 20; if (c.poleS && c.poleS !== s) v += 1.5; if (v < bq) { bq = v; bs = s; px = x; pz = z; pg = g; } }
        c.poleS = c.poleS || bs; (c.poles ||= []).push([px, q.y + .3, pz, (pg > -1e3 ? Math.min(7, q.y - pg) : 3) + .55, q.x, q.y, q.z]); post(px, q.y + .3, pz, (pg > -1e3 ? Math.min(7, q.y - pg) : 3) + .55); const ax = q.x - px, az = q.z - pz, al = Math.hypot(ax, az);
        Z.push(paint(move(new T.BoxGeometry(al + .2, .1, .1), px + ax / 2, q.y + .22, pz + az / 2, 0, Math.atan2(-az, ax)), pw), paint(move(CYL(.03, .03, .24, 6), q.x, q.y + .11, q.z), brass)); }
      const pts = [], N = 72; for (let i = 0; i <= N; i++) pts.push(zipPoint(i / N, V3(), c)); for (const p of P) if (p[0] > 0 && p[0] < 1) pts[Math.round(p[0] * N)] = zipPoint(p[0], V3(), c); Z.push(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 150, .035, 5), C('#e0b483'))); const g0 = m.geometry; m.geometry = merge(Z); g0.dispose(); } }

  /* after hero.js has posed him and before the scarf is drawn, so the scarf and Skye on his shoulder follow the swing */
  const scarf0 = hero.scarf; hero.scarf = (t, dt) => { pose(t, dt); scarf0(t, dt); };
  function pose(t, dt) {
    const z = state.zip; if (z && z !== R.z) begin(z); else if (!z && R.on) { end(); R.z = null; }
    if (z) { R.t += dt; R.u = z.t; } else if (R.free > 0) { R.free -= dt; R.u += R.dir * dt / R.dur; }
    R.k = clamp(R.k + (z ? dt / .2 : -dt / .24)); R.offK = Math.max(0, R.offK - dt / (z ? .3 : .24)); const b = hero.body;
    const show = R.c && (z || R.free > 0) && R.u > -.001 && R.u < 1.001; wheel.visible = hang.visible = !!show;
    if (R.k <= 0 && R.offK <= 0) { if (R.dirty) { b.position.z = 0; R.dirty = false; } if (show) trolley(dt, 1 - smooth(.2, 1, 1 - R.free / 1.1)); last.copy(hero.pos); return; }
    R.dirty = true; const k = smooth(0, 1, R.k), left = Math.max(0, (R.dir > 0 ? 1 - R.u : R.u) * R.dur), short = Math.min(1.15, R.dur * .35);
    if (z) R.brake = smooth(0, 1, 1 - left / short);
    /* the swing: a weight on a soft spring. Positive = legs trailing behind him */
    at(R.u); const T0 = lerp(.62 * (1 - .6 * clamp(D.y)) + Math.sin(t * 2.3) * .06 + Math.sin(t * 5.1) * .02, -.5, R.brake); R.thv += ((z ? T0 : 0) - R.th) * 26 * dt - R.thv * 4.4 * dt; R.th = clamp(R.th + R.thv * dt, -.75, 1.05);
    trolley(dt, z ? smooth(0, .12, R.t) : hero.grounded ? smooth(0, .3, R.free) : smooth(0, .4, R.free));
    const th = R.th, br = R.brake, sway = Math.sin(t * 1.7) * .05;
    b.position.z = 0; b.rotation.x = lerp(b.rotation.x, th, k); b.rotation.z = lerp(b.rotation.z, sway, k); b.rotation.y = lerp(b.rotation.y, 0, k);
    hero.hips.rotation.x += k * (.1 * th - .25 * br); hero.torso.rotation.x = lerp(hero.torso.rotation.x, -.1 * th + .12 * br, k); hero.head.rotation.x = lerp(hero.head.rotation.x, -th * .75 - .05, k); hero.head.rotation.y = lerp(hero.head.rotation.y, Math.sin(t * .8) * .22 * (1 - br), k);
    const arm = (A, s) => { A.rotation.x = lerp(A.rotation.x, -Math.PI - .02 + .1 * s, k); A.rotation.y = lerp(A.rotation.y, 0, k); A.rotation.z = lerp(A.rotation.z, s * .16, k); A.low.rotation.x = lerp(A.low.rotation.x, -.16 - .22 * br, k); }; arm(hero.aL, 1); arm(hero.aR, -1);
    const leg = (L, s) => { const fl = Math.sin(t * 3.1 + s * 1.3) * .06; L.rotation.x = lerp(L.rotation.x, lerp(.1 + s * .13 + fl, -.95 + s * .12, br), k); L.rotation.z = lerp(L.rotation.z, s * .03, k); L.low.rotation.x = lerp(L.low.rotation.x, lerp(.34 - s * .16 - fl, .95, br), k); L.foot.rotation.x = lerp(L.foot.rotation.x, lerp(.6, -.1, br), k); }; leg(hero.lL, 1); leg(hero.lR, -1);
    /* bring his gloves to the bar exactly, wherever the swing has him */
    const root = hero.root; root.updateMatrixWorld(true); if (z || !hero.grounded) { hA.set(0, -.27, 0).applyMatrix4(hero.aL.low.matrixWorld); hB.set(0, -.27, 0).applyMatrix4(hero.aR.low.matrixWorld); q.addVectors(hA, hB).multiplyScalar(.5); q2.set(0, -BAR, 0).applyQuaternion(hang.quaternion).add(hang.position).sub(q); if (z) R.grip = q2.length(); if (q2.length() < 3) q2.multiplyScalar(k); else q2.set(0, 0, 0); if (z) R.hang = (R.hang || V3()).copy(q2); } else q2.set(0, 0, 0);
    if (!z && !hero.grounded) q2.copy(R.hang || q2).multiplyScalar(k); if (R.offK > 0) { const o = smooth(0, 1, R.offK); q2.addScaledVector(R.off, o); if (!z && R.hang) q2.addScaledVector(R.hang, o); }
    const cy = Math.cos(hero.yaw), sy = Math.sin(hero.yaw); b.position.x += q2.x * cy - q2.z * sy; b.position.y += q2.y; b.position.z += q2.x * sy + q2.z * cy; root.updateMatrixWorld(true); last.copy(hero.pos);
  }
  function trolley(dt, s) { at(R.u); const yaw = Math.atan2(-D.z, D.x); Yq.setFromAxisAngle(up, yaw); e.copy(up).addScaledVector(D, -D.y).normalize(); wheel.position.copy(W).addScaledVector(e, AX); hang.position.copy(wheel.position); R.spin -= dt * (R.len / R.dur) / .16 * (state.zip || R.free > 0 ? 1 : 0) * .45; /* slower than it would truly turn, so the spokes can be seen going round */
    wheel.quaternion.copy(Yq).multiply(Zq.setFromAxisAngle(zz, Math.asin(clamp(D.y, -1, 1)))).multiply(Zq.setFromAxisAngle(zz, R.spin)); hang.quaternion.copy(Yq).multiply(Zq.setFromAxisAngle(zz, -R.th * .3)); s = Math.max(.001, s); wheel.scale.setScalar(s); hang.scale.setScalar(s);
    /* a few solid flecks off the wheel: frost up in the cold, amber chips in the storm belt and canyon, leaf green low down */
    if (state.zip && typeof gkit !== 'undefined' && (R.fl -= dt) <= 0) { R.fl = .1 + Math.random() * .12; const y = W.y, c = y > 205 ? FL[0] : y > 60 ? FL[1] : FL[2]; gkit.spark(W.x - D.x * .15, W.y + .05, W.z - D.z * .15, c, .045 + Math.random() * .03, .55, D.x * 5 + (Math.random() - .5) * 1.4, .8 + Math.random(), D.z * 5 + (Math.random() - .5) * 1.4, 5); } }
  const FL = [C('#eef6ff'), C('#f0b65a'), C('#9fc46a')];

  /* the camera */
  const cw = V3(), sv = V3(), uv = V3();
  /* how much steeper the camera must look down on point p for the ground between them not to hide it (0: free as it is). x, y, z: from p to the camera */
  function rise(p, x, y, z) { const h = Math.hypot(x, z) || 1, D_ = Math.hypot(h, y), e0 = Math.atan2(y, h); for (let e = e0; e < 1.35; e += .12) { let ok = true; for (let i = 1; i <= 8 && ok; i++) { const d = D_ * i / 8, X = p.x + x / h * d * Math.cos(e), Z = p.z + z / h * d * Math.cos(e), Y = p.y + d * Math.sin(e), g = groundAt(X, Z, Y + 9); if (g > Y - (i === 8 ? 1.05 : .25)) ok = false; } if (ok) return e - e0; } return Math.max(0, 1.35 - e0); }
  /* where he steps off a rock, trunk or wall may stand right behind him, and clearDist then presses the camera against his back. In the last moments of the ride the view turns by itself to the nearest way with room, once, and never against his stick.
     free: how far the camera could stand back from place p in direction yaw, the same test as clearDist */
  const free = (p, yaw, far = 6.4) => { const cp = Math.cos(state.camPitch), sp = Math.sin(state.camPitch), sx = Math.sin(yaw) * cp, sz = Math.cos(yaw) * cp; for (let d = 1; d <= far; d += .35) { const x = p.x + sx * d, y = p.y + 1.55 + sp * d, z = p.z + sz * d; for (const c of colliders) if (c.r > .9 && y > c.y0 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r + .45) return d - .4; for (const c of canopies) if (Math.hypot(x - c.x, y - c.y, z - c.z) < c.r && !(typeof SeeThru !== 'undefined' && SeeThru && SeeThru.leaf(c))) return d - .4; } return far; };
  const turn = { on: false, asked: null, left: 0, T: 0, by: 0 };
  function turnView(dt) { if (Math.abs(camV.x) > .12) { turn.on = false; turn.asked = R.z; return; }
    if (R.on && turn.asked !== R.z && (1 - (R.dir > 0 ? R.u : 1 - R.u)) * R.dur < .8) { turn.asked = R.z; turn.on = false; const e = R.dir > 0 ? R.c.B : R.c.A, o = R.dir > 0 ? R.c.A : R.c.B, l = Math.hypot(e.x - o.x, e.z - o.z) || 1; q.set(e.x + (e.x - o.x) / l * 1.2, 0, e.z + (e.z - o.z) / l * 1.2); q.y = groundAt(q.x, q.z, e.y + 1); const now = free(q, state.camYaw); if (now < 5.4) { let best = 0, bf = now; for (let i = 1; i <= 10 && bf < 6; i++) for (const s of [1, -1]) { const a = s * i * .16, f = Math.min(free(q, state.camYaw + a), free(q, state.camYaw + a + s * .12)); if (f > bf + .3) { bf = f; best = a; } } if (best) { turn.on = true; turn.by = best; turn.T = .7 + Math.abs(best) * .35; turn.left = turn.T; } } }
    if (turn.on) { const a = smooth(0, 1, 1 - turn.left / turn.T); turn.left = Math.max(0, turn.left - dt); state.camYaw += turn.by * (smooth(0, 1, 1 - turn.left / turn.T) - a); if (!turn.left) turn.on = false; } }
  function cam(want, aim, look, dt) { if (R.z) turnView(dt);
    let to = 0; if (R.on) { to = smooth(0, .12, R.t + .06); R.stay = 1; } else if (R.stay) { const e = R.dir > 0 ? R.c.B : R.c.A, far = Math.hypot(hero.pos.x - e.x, hero.pos.z - e.z); to = hero.grounded && Math.abs(hero.pos.y - e.y) < 6 && !state.ride ? 1 - smooth(2, 7, far) : 0; if (!to) R.stay = 0; } /* after he has landed the camera stays beside the line until he walks clear of the post, or post and cable would stand right in front of him */
    R.camK += (to - R.camK) * (1 - Math.exp(-(R.on ? 8 : 4) * dt)); if (R.camK < .003 || !R.c) { R.camK = R.on ? R.camK : 0; return; }
    const ru = clamp(R.u); at(ru); { const b = ru - R.dir * 6 / R.len; if (R.t > 0 && b > 0 && b < 1) { zipPoint(b, q, R.c); D.subVectors(W, q).normalize(); } } /* the stretch between the camera and him, which may bend over a pole */ const l = Math.hypot(D.x, D.z) || 1; sv.set(D.z / l, 0, -D.x / l); uv.crossVectors(sv, D); if (uv.y < 0) uv.negate();
    { const f = R.on ? .92 * R.camK : 0, x = (hero.pos.x - look.x) * f, y = (hero.pos.y - look.y) * f, z = (hero.pos.z - look.z) * f; want.x += x; want.y += y; want.z += z; aim.x += x; aim.y += y; aim.z += z; } /* the usual camera trails a fast climb by several metres and lost him off the top of the screen */
    cw.subVectors(want, W); const a = cw.dot(D), al = smooth(.35, .8, Math.abs(cw.x * D.x + cw.z * D.z) / (l * (Math.hypot(cw.x, cw.z) || 1))); let ex = cw.dot(sv), ey = cw.dot(uv);
    if (ex * R.side < -1.1) { R.side = Math.sign(ex); } R.sh += (R.side - R.sh) * (1 - Math.exp(-4 * dt)); /* he turned the view to the other side of the line: the camera crosses over with him */
    const K = R.camK * al, dn = clamp(ey + .75, 0, 2.6) * K, ny = ey - dn, st = smooth(.16, .62, -D.y * Math.sign(a)), X = Math.max(1.9, ny * .95) + 2.5 * st /* on a steep climb both the cable and his legs run down toward the camera, so it stands wider */, dx = R.sh * clamp(X - ex * R.side, 0, X * 1.4) * K;
    want.addScaledVector(sv, dx).addScaledVector(uv, -dn); const fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw); aim.addScaledVector(sv, clamp(dx * .3, -.57, .57)); aim.y -= .25 * K; aim.x += fx * 2 * K * (1 - st); aim.z += fz * 2 * K * (1 - st);
    { /* going over a rim: he drops below the edge while the camera is still above the grass behind him, and the ground would hide him. The camera then climbs over him and looks down, begun a moment ahead */
      let need = 0; if (R.on && R.dir * (R.c.B.y - R.c.A.y) < -.4 * R.len) for (const k of [0, .1, .2]) { const u = clamp(ru + R.dir * k); zipPoint(u, q, R.c); q.y -= 1.3; need = Math.max(need, rise(q, want.x - hero.pos.x, want.y - hero.pos.y - 1.1, want.z - hero.pos.z)); }
      R.up = (R.up || 0) + (need - (R.up || 0)) * (1 - Math.exp(-(need > (R.up || 0) ? 12 : 4) * dt)); if (R.up > .01) { const x = want.x - hero.pos.x, y = want.y - hero.pos.y - 1.1, z = want.z - hero.pos.z, h = Math.hypot(x, z) || 1, D_ = Math.hypot(h, y), e = Math.min(1.35, Math.atan2(y, h) + R.up), k = smooth(0, .3, R.up); want.set(hero.pos.x + x / h * D_ * Math.cos(e), hero.pos.y + 1.1 + D_ * Math.sin(e), hero.pos.z + z / h * D_ * Math.cos(e)); aim.lerp(q.set(hero.pos.x, hero.pos.y + 1.1, hero.pos.z), k); } }
    R.dbg = { ex: ex + dx, ey: ny, K };
  }
  return { cam, R };
})();
