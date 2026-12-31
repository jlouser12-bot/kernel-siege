/* FLARE (HELD.flare). Landing where he means to.
   Gliding low, with ground he can stand on under him or just ahead, the stick pulled back no longer turns him round: he rears up, the wings
   spread and beat against the air, the speed bleeds away and he comes down where he is. It only ever takes speed and height, it gives neither.
   Above 13 m, over nothing, in a dive, in an updraft, in sinking air or on a wingbeat it does nothing, and with the stick anywhere else the glide is what it was.
   A soft round shadow straight under him (and under Skye when he rides) shows the spot: wide and faint high up, small with a crisp edge close to the ground.
   main.js asks flare.step() once a step while he glides; with HELD.flare 0 or missing it is not asked and nothing is made. */
const flare = (() => {
  if (!(window.HELD && HELD.flare)) return null;
  const T = THREE, TOP = 13, AHEAD = 15, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), out = { x: 0, z: 1, v: 0, k: 0, sink: 0 };
  let on = false, h0 = 0, beat = 9, held = 0, came = false, k_ = 0;
  const api = { get on() { return on; }, n: 0, last: null,
    /* wx, wz: where the stick points in the world; m: how far. Returns the way, the speed to come down to, how fast, and the sink; or null */
    step(dt, m, wx, wz, v, gliding, stop) { const p = hero.pos; if (hero.grounded) return null;
      if (!gliding || stop || m < (on ? .3 : .5)) { on = false; return null; }
      const sp = Math.hypot(v.x, v.z), st = Math.atan2(wx, wz); if (!on) { h0 = sp > 1.5 ? Math.atan2(v.x, v.z) : hero.yaw; if (Math.abs(wrap(st - h0)) < 2.1 || v.y > 1.2) return null; }
      const d = wrap(st - h0); if (Math.abs(d) < 1.45) { on = false; return null; }
      const sx = Math.sin(h0), cz = Math.cos(h0), g = groundAt(p.x, p.z, p.y + .5), h = p.y - g; let over = g > -1e3 && h < TOP, ahead = 0;
      let back = 0; if (!over && on && came && g < p.y - 4) { for (const q of [1, 2, 3.2]) if (groundAt(p.x - sx * q, p.z - cz * q, p.y + .5) > p.y - TOP) { back = 1; break; } }
      if (!over && !back) { if (g > -1e3) { on = false; return null; } for (let q = 2; q <= AHEAD; q += 1.6) { const a = groundAt(p.x + sx * q, p.z + cz * q, p.y + .3); if (a > p.y - TOP) { ahead = q; break; } } if (!ahead) { on = false; return null; } }
      if (!on) { on = true; beat = 9; api.n++; }
      h0 += clamp(Math.sin(d), -1, 1) * -.9 * dt; /* leaning the stick a little to one side still steers him, gently */ out.x = Math.sin(h0); out.z = Math.cos(h0);
      if (over) { const rim = groundAt(p.x + sx * (sp * .34 + .9), p.z + cz * (sp * .34 + .9), p.y + 1), edge = rim < g - 4; out.v = edge ? -1.4 : 1.3; out.k = edge ? 4.5 : sp > 9 ? 2.9 : 2.1; /* a rim just ahead: he beats back from it */ out.sink = clamp(1.2 + h * .38, 1.4, 4.8); came = true; }
      else if (back) { out.v = -3.2; out.k = 4; out.sink = 0; } /* he slid a step past the rim he was landing on */
      else { out.v = 8; out.k = 1.9; out.sink = 0; } /* not over it yet: he slows, and sinks no faster than he glides */
      out.h = h0; return out; },
    /* still holding the stick back as his feet touch: he does not run off backwards. Half a second at most, and a fresh push counts at once */
    settle(dt, m, ground) { if (!ground) { held = came && on ? .5 : 0; came = came && on; return 1; } if (held > 0) { held -= dt; if (m < .3) held = 0; came = false; on = false; return held > 0 ? smooth(.3, 0, held) * .9 : 1; } on = false; return 1; } };

  /* the spot under him: 28 points round, a full middle and a rim that fades; the closer he is the narrower the rim */
  const N = 28, P = new Float32Array((N * 2 + 1) * 3), A = new Float32Array((N * 2 + 1) * 4), ix = []; for (let i = 0; i < N; i++) { const a = i + 1, b = (i + 1) % N + 1, c = a + N, d = b + N; ix.push(0, b, a, a, b, d, a, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(A, 4)); g.setIndex(ix);
  const spot = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); spot.frustumCulled = false; spot.userData.keep = true; spot.renderOrder = 2; spot.name = 'landing spot'; scene.add(spot);
  const draw = (r, soft, al, sx, sz) => { for (let i = 0; i <= N * 2; i++) { const a = (i - 1) % N / N * 6.2832, q = i === 0 ? 0 : i <= N ? r * (1 - soft) : r, x = Math.cos(a) * q, z = Math.sin(a) * q; P[i * 3] = x; P[i * 3 + 1] = x * sx + z * sz; P[i * 3 + 2] = z; A[i * 4] = .055; A[i * 4 + 1] = .04; A[i * 4 + 2] = .12; A[i * 4 + 3] = i <= N ? al : 0; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; };
  let warm = 0, sx = 0, sz = 0; api.spot = spot; draw(.01, .5, 0, 0, 0);
  tick.push((t, dt) => { const rid = typeof griffin !== 'undefined' && griffin.ride, up = state.play && !state.falling && (rid ? !!griffin.ride.air : !hero.grounded && hero.glide > .5); let show = 0;
    if (up) { const p = rid ? griffin.pos : hero.pos, y = groundAt(p.x, p.z, p.y + .5), h = p.y - y; if (y > -1e3 && h < 14) { show = 1; const e = .6, f = groundAt(p.x + e, p.z, y + .8), q = groundAt(p.x, p.z + e, y + .8); sx = lerp(sx, f > y - 1 ? clamp((f - y) / e, -.8, .8) : 0, .3); sz = lerp(sz, q > y - 1 ? clamp((q - y) / e, -.8, .8) : 0, .3); const u = clamp(h / 13); k_ = Math.min(1, k_ + dt * 4); draw((rid ? 1.5 : .62) * (1 + u * 1.5), .14 + .4 * Math.sqrt(u), lerp(.85, .6, Math.sqrt(u)) * k_ * smooth(14, 11.5, h), sx, sz); spot.position.set(p.x, y + .16, p.z);
        /* slid a little toward the eye along the line of sight (and shrunk to match), so blades of grass and low beds do not hide it; none of that once he is down */
        const d = camera.position.distanceTo(spot.position), s = 1 - Math.min(.9, h * .35) / Math.max(3, d); spot.position.sub(camera.position).multiplyScalar(s).add(camera.position); spot.scale.setScalar(s); } }
    if (!show) k_ = 0; spot.visible = !!show || warm < 4; if (warm < 4) { warm++; if (!show) spot.position.copy(hero.pos); }
    /* the wings beat against the air while he brakes, hard at first */
    if (on) { beat += dt; if (beat > .5) { beat = 0; sfx('zip', .5, .16); } const b = beat, s = b < .12 ? .5 * smooth(0, .12, b) : b < .3 ? lerp(.5, -.4, smooth(.12, .3, b)) : -.4 * (1 - smooth(.3, .5, b)), k = clamp(Math.hypot(hero.vel.x, hero.vel.z) / 8, .35, 1); hero.flapZ = (hero.flapZ || 0) + s * k; hero.flapTip = (hero.flapTip || 0) + s * .7 * k; api.was = 1; } else if (api.was) { api.was = 0; if (typeof flaps === 'undefined' || !HELD.flaps) hero.flapZ = hero.flapTip = 0; } });
  /* braking he holds his arms out wide and his feet down, not his hands before his face. hero.foot is the last word on his pose (onfoot.js) */
  let br = 0; const foot0 = hero.foot; hero.foot = (t, dt) => { if (foot0) foot0(t, dt); br += ((on && !hero.grounded ? 1 : 0) - br) * (1 - Math.exp(-(on ? 7 : 10) * Math.min(dt, .1))); if (br < .01) return; const u = hero.flapZ || 0;
    for (const [Q, s] of [[hero.aL, 1], [hero.aR, -1]]) { Q.rotation.x = lerp(Q.rotation.x, -.35, br); Q.rotation.z = lerp(Q.rotation.z, s * (1.05 + u * .5), br); Q.low.rotation.x = lerp(Q.low.rotation.x, -.4, br); } hero.head.rotation.x = lerp(hero.head.rotation.x, .1, br); };
  return api;
})();
window.flare = flare;
