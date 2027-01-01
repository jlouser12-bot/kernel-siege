 










window.skyenotice = (() => {
  if (!(window.HELD && HELD.skyenotice) || typeof griffin === 'undefined' || !griffin) return null;
  const o = griffin, AGAIN = 180, GAP = 20, FULL = .75, MANY = 60, FEW = 15,  
    sz = () => o.sz || 1, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), st = () => S.griffin.stage | 0, big = () => clamp((sz() - 1.9) / 1.8);  
  const KEEP = { fall: 25, near: 9, tool: 25, goal: 25, haul: 14 }, ORDER = ['fall', 'near', 'tool', 'goal', 'haul'], GO = 2.4;
  const size = u => Array.isArray(u) ? u.length : Object.keys(u || {}).length, gy = (x, z, y) => { const h = groundAt(x, z, y + 1.3); return h > -1e3 && Math.abs(h - y) < 1 ? h : null; };
  const once = (q, k) => q[k] ? false : (q[k] = 1), bump = (a, b, c, d, u) => smooth(a, b, u) * (1 - smooth(c, d, u));

   
  const clear = (x, z, r, me) => { const p = hero.pos, y = gy(x, z, p.y); if (y === null) return false; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (gy(x + a, z + b, y) === null) return false; const n = mining.target; if (n && Math.hypot(n.x - x, n.z - z) < n.r + .35 + r) return false; for (const c of colliders) if (y < c.y1 && y > c.y0 - 2 && Math.hypot(c.x - x, c.z - z) < c.r + r * .8) return false; for (const f of fires) if (Math.abs(f.y - p.y) < 3 && Math.hypot(f.x - x, f.z - z) < .7 + r) return false; return true; };
   
  const open = (x, z) => { const c = camera.position, y = hero.pos.y, dx = x - c.x, dz = z - c.z, l2 = dx * dx + dz * dz || 1, hit = (q, R) => { const u = ((q.x - c.x) * dx + (q.z - c.z) * dz) / l2; return u > .05 && u < .93 && Math.hypot(c.x + dx * u - q.x, c.z + dz * u - q.z) < R; }; if (hit(hero.pos, .3)) return false; for (const q of colliders) if (y < q.y1 && y > q.y0 - 2 && hit(q, q.r + .1)) return false; return true; };
  const beside = (r, L, must, room) => { let back = null; const p = hero.pos, away = Math.atan2(p.x - camera.position.x, p.z - camera.position.z), s = Math.sign(wrap(Math.atan2(o.pos.x - p.x, o.pos.z - p.z) - away)) || 1; for (const a of L) for (const k of [s, -s]) { const b = away + a * k, x = p.x + Math.sin(b) * r, z = p.z + Math.cos(b) * r; if (clear(x, z, room || .14 + .13 * sz())) { if (open(x, z)) return { x, z }; back ||= { x, z }; } } return must ? null : back; };
  const face = v => { o.yawWant = Math.atan2(v.x - o.pos.x, v.z - o.pos.z); };
   
  const edge = d => { const p = hero.pos; let best = null, bd = d + .01; for (let i = 0; i < 16; i++) { const a = i * .3927; for (let e = .5; e <= d; e += .25) if (groundAt(p.x + Math.sin(a) * e, p.z + Math.cos(a) * e, p.y + .6) < p.y - 8) { if (e < bd) { bd = e; best = a; } break; } } return best; };

   
  const tmp = V3(), ACTS = {
    haul: { T: 2.3, spot: () => beside(.5 + .43 * sz(), [1.95, 1.7, 1.5, 1.15]), pose(q, u, f) { const p = hero.pos, sn = bump(.05, .25, 1.25, 1.5, u), up = smooth(1.45, 1.7, u); if (u < 1.4) face(tmp.set(p.x - Math.sin(hero.yaw) * .28, 0, p.z - Math.cos(hero.yaw) * .28)); else face(p);   f.headPit = lerp(-.42, .5, big()) * sn + .06 * Math.sin(u * 23) * sn; f.headYaw = Math.sin(u * 4.2) * .34 * sn; f.beakOpen = .1 * sn + .55 * bump(1.5, 1.65, 1.95, 2.2, u); f.pitch = lerp(-.16, .1, big()) * sn; f.earBack = 0; f.tailUp = .55 + .4 * up; f.wig = .25 * up; f.crouch = .25 * bump(1.3, 1.45, 1.5, 1.65, u); f.wing = .5 * bump(1.5, 1.68, 1.95, 2.2, u); if (up > .3) { f.look = p; f.headTilt = .3 * up; } if (u > 1.5 && once(q, 'v')) o.voice('chirp', 1.05); } },
    near: { T: 2.4, spot(q) { const p = hero.pos, r = .66 + .36 * sz(); for (const k of [1.35, -1.35, 1.7, -1.7, .9, -.9]) { const a = q.a + k, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (clear(x, z, .12 + .1 * sz())) return { x, z }; } return beside(r, [1.4, 2]); },
      run(f) { f.earBack = 1; f.tailUp = .1; f.crouch = .3; }, pose(q, u, f) { const lo = bump(0, .15, 1.15, 1.35, u), k = bump(1.35, 1.5, 2, 2.2, u); if (u < 1.2) o.yawWant = q.a; else face(hero.pos); f.crouch = .75 * lo; f.earBack = lo; f.headPit = .55 * lo; f.tailUp = .05 + .7 * smooth(1.9, 2.2, u); f.puff = .55 * lo + .3 * k; f.wing = .22 * lo + .6 * k; f.flap = .3 * k; f.shk = k; f.eyeShut = k; f.headYaw = Math.sin(u * 5) * .25 * lo; if (u > 2.05) { f.look = hero.pos; f.headTilt = .25; } if (once(q, 'v')) o.voice('peep', 1.3); } },
    tool: { T: 2.5, spot: () => beside(.95 + .42 * sz(), [1.1, .7, 1.5]) || beside(.6 + .42 * sz(), [1.1, .7, 1.5, 1.9]), pose(q, u, f) { const h = hero.pick && hero.pick.getWorldPosition(tmp); face(hero.pos); f.look = h || hero.pos; f.sit = .8 * smooth(0, .3, u) * (1 - smooth(2.1, 2.4, u)); f.headTilt = u < 1 ? .62 * smooth(.15, .4, u) : lerp(.62, -.62, smooth(1, 1.25, u)); if (u > 2) { f.headTilt = 0; f.look = hero.pos; } f.headPit = -.1; f.tailUp = .5 + .35 * smooth(1.9, 2.2, u); f.beakOpen = .18; f.earBack = 0; f.eyeShut = u > .88 && u < .98 ? 1 : 0; if (u > 1.05 && once(q, 'v')) o.voice('peep', 1.1); } },
    goal: { T: 2, spot: () => beside(1.1 + .7 * sz(), [.85, .6, 1.15, 1.5], 1, .27 * sz()) || beside(.85 + .55 * sz(), [.85, .6, 1.15, 1.5, .3], 1), pose(q, u, f) { const c = bump(0, .22, .32, .42, u), e = clamp((u - .36) / .74), air = Math.sin(e * Math.PI), s = sz(); if (q.y0 === undefined) { q.y0 = o.yaw; q.d = wrap(Math.atan2(hero.pos.x - o.pos.x, hero.pos.z - o.pos.z) - o.yaw); if (q.d < 0) q.d += 6.2832; q.d += q.d < 3.2 ? 6.2832 : 0; } const w = e * e * (3 - 2 * e); if (u > .3) o.yaw = o.yawWant = wrap(q.y0 + q.d * w); else o.yawWant = o.yaw;  
        f.hopY = .3 * air; f.crouch = .85 * c + .7 * bump(1.08, 1.14, 1.2, 1.4, u); f.wing = u > .3 && e < 1 ? 1 : .35 * bump(1.05, 1.1, 1.3, 1.5, u); f.flap = e > 0 && e < .55 ? 1.1 : .1; f.tailUp = .3 + .65 * smooth(.3, .5, u); f.pitch = -.22 * air; f.headPit = -.2 * air; f.beakOpen = .6 * air; f.earBack = .35 * air; if (e > 0 && once(q, 'v')) o.voice('trill', 1.05); if (e >= 1 && once(q, 'l') && typeof gkit !== 'undefined') for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; gkit.puff(o.pos.x + Math.sin(a) * .18 * s, o.pos.y + .05, o.pos.z + Math.cos(a) * .18 * s, .1 + .05 * s, .5, Math.sin(a) * .8, .25, Math.cos(a) * .8); } if (u > 1.35) { f.look = hero.pos; f.headTilt = .3; } } },
    fall: { T: 2.5, spot: () => beside(.34 + .42 * sz(), [1.45, 1.75, 1.1]), run(f) { f.earBack = .5; f.tailUp = .3; }, pose(q, u, f) { const p = hero.pos, on = bump(.05, .4, 2.05, 2.4, u), nudge = on * (.55 + .45 * Math.sin(u * 5.2)); face(p); f.headPit = lerp(.3, .75, big()) * on; f.pitch = lerp(.1, .16, big()) * nudge; f.headTilt = Math.sin(u * 2.6) * .4 * on; f.headYaw = Math.sin(u * 2.6 + .7) * .25 * on; f.eyeShut = smooth(.3, .5, u) * (1 - smooth(1.9, 2.05, u)); f.earBack = .55 * on; f.puff = .35 * on; f.tailUp = .25 + .5 * smooth(.5, 1, u); f.crouch = .12 * nudge; if (u > 2.1) f.look = p; if (once(q, 'v')) o.voice('purr'); } },
  };

   
  const seen_ = [], want = {}, did = {}, log = []; let D = null, last = '', lastT = -1e9, owner = null, poll = 0, goal = null, ups = null, armed = true, fell = false, air = 0, top = 0, late = 0, drop = 0;
  const see = (k, x) => { if (S.playtime - (did[k] ?? -1e9) < AGAIN || k === last && S.playtime - lastT < 900) return; want[k] = { ...x, till: S.playtime + KEEP[k] }; seen_.push([k, Math.round(S.playtime)]); if (seen_.length > 80) seen_.shift(); };
  function reset() { owner = S; for (const k in want) delete want[k]; for (const k in did) delete did[k]; D = null; last = ''; lastT = -1e9; ups = new Set(Array.isArray(S.up) ? S.up : Object.keys(S.up)); goal = null; armed = packCount() < FEW; fell = false; air = late = 0; }
  function watch(dt) {
    const p = hero.pos, vy = hero.vel.y;
    if (state.falling) { fell = true; air = late = 0; return; } if (fell && hero.grounded) { fell = false; see('fall'); }
     
    if (state.zip || state.ride || state.skiff || state.launch || o.mode === 'mount' || o.mode === 'carry') air = late = drop = 0;
    else if (!hero.grounded) { if (!air) top = p.y; air += dt; top = Math.max(top, p.y); if ((hero.dive || 0) > .5 && vy < -15) drop = 1; else if (drop) { drop = 0; const g = groundAt(p.x, p.z, p.y); if (g > -1e3 && p.y - g < 7) late = 8; } late = Math.max(0, late - dt); }
    else if (air) { if (air > .6 && top - p.y > 2.5 || air > 2) { const a = edge(1.35); if (a !== null) see('near', { a }); else if (late > 0 || drop) see('near', { a: hero.yaw }); } air = late = drop = 0; }
    if ((poll -= dt) > 0) return; poll = .5;
    const n = packCount(); if (n < FEW) armed = true; else if (armed && n >= Math.min(MANY, FULL * ST.packCap)) { armed = false; see('haul'); }
    if (size(S.up) !== ups.size) { for (const id of Array.isArray(S.up) ? S.up : Object.keys(S.up)) if (!ups.has(id)) { ups.add(id); const u = UPGRADES.find(q => q.id === id); if (/^t_pick/.test(id)) see('tool'); else if (goal === id) see('goal'); else if (u && u.track === 'tools') see('tool'); } goal = null; }
    else if (!state.panel && (goal === null || Math.random() < .15) && typeof nextGoal === 'function') { const g = nextGoal(); goal = g ? g.id : ''; }
  }
  const free = () => (o.mode === 'follow' || o.mode === 'nap' && !want.haul) && !!o.rig && S.griffin && S.griffin.born && st() > 0 && hero.grounded && !state.panel && !state.falling && !state.zip && !state.ride && !o.prac && !o.spurt && !o.sad && !o.sadWant && !(o.greetT > 0) && !(o.frRest > 0) && !o.asking() && !(o.watch && hero.mine > .3) && !(window.stage && stage.busy('skyenotice')) && !(window.skyeplaces && skyeplaces.st.on);
  function start(k) { const A = ACTS[k], w = want[k], q = { ...w }, at = A.spot(q); if (!at) return false; if (o.days && o.days.on && o.days.stop) o.days.stop(); D = { k, A, q, u: 0, w: 0, there: false, x: at.x, z: at.z, hx: hero.pos.x, hz: hero.pos.z }; if (o.mode === 'nap') o.mode = 'follow'; o.act = 'nt_' + k; o.actT = 9; o.idle = Math.min(o.idle || 0, 4); keep(); delete want[k]; return true; }
  const keep = () => { o.roam = { x: D.x, z: D.z, t: 1, st: 1, fast: 1 }; o.workT = Math.max(o.workT || 0, .8); };
  function stop() { if (o.act === 'nt_' + D.k) o.act = ''; if (o.roam && o.roam.st) o.roam = null; if (D.there) { did[D.k] = S.playtime; last = D.k; lastT = S.playtime; log.push([D.k, Math.round(S.playtime), +D.w.toFixed(1), +D.u.toFixed(1)]); if (log.length > 80) log.shift(); } D = null; }
  const F = {}, ZERO = { crouch: 0, pitch: 0, headYaw: 0, headPit: 0, headTilt: 0, wing: 0, flap: 0, tailUp: .5, eyeShut: 0, beakOpen: 0, puff: 0, sit: 0, paw: 0, earBack: 0, hopY: 0, wig: 0, shk: 0, kneel: 0, curl: 0, look: null };
  function pose(A, k, t, dt) { if (!D || A !== 'nt_' + D.k) return null; Object.assign(F, ZERO); keep(); o.actT = 9;
    if (!D.there) { D.w += dt; const d = Math.hypot(D.x - o.pos.x, D.z - o.pos.z); if (D.A.run) D.A.run(F); if (d < .42 || D.w > .5 && o.speed < .3 && d < 1) { D.there = true; D.x = o.pos.x; D.z = o.pos.z; } else if (D.w > GO) D.end = 1; }
    else { D.u += dt; D.A.pose(D.q, D.u, F, dt); if (D.u >= D.A.T) D.end = 1; } return F; }
   
  if (o.days) { const p0 = o.days.pose; o.days.pose = (A, k, t, dt) => pose(A, k, t, dt) || p0(A, k, t, dt); } else o.days = { place: () => null, go() {}, pose, stop() {}, on: null };
  if (window.stage) stage.add('skyenotice', { w: 1, on: () => !!D });
  const api = { err: '', rest() { lastT = -1e9; last = ''; for (const k in did) delete did[k]; }, ACTS, want, did, log, see, seen: seen_, free, get on() { return D && D.k; }, get D() { return D; } };
  tick.push((t, dt) => { if (api.err || !S || !state.play || !S.griffin) return; try { if (owner !== S) reset(); watch(dt);
    if (D) { if (D.end || o.act !== 'nt_' + D.k || o.mode !== 'follow' || !hero.grounded || state.falling || state.panel || Math.hypot(hero.pos.x - D.hx, hero.pos.z - D.hz) > (D.k === 'near' ? 5 : 2.2)) stop(); return; }
    let any = false; for (const k of ORDER) if (want[k]) { if (S.playtime > want[k].till) delete want[k]; else any = true; }
    if (!any || S.playtime - lastT < GAP || o.act && !/^(sniff|preen|scratch|tail|flap|pounce|day_)/.test(o.act) || Math.hypot(hero.vel.x, hero.vel.z) > 2.6 || Math.hypot(o.pos.x - hero.pos.x, o.pos.z - hero.pos.z) > 12 || !free()) return;
    for (const k of ORDER) if (want[k] && !(S.playtime < want[k].next)) { if (start(k)) break; want[k].next = S.playtime + .4; }  
  } catch (e) { api.err = String(e && e.stack || e); if (D) stop(); console.error('skyenotice', e); } });
  return api;
})();
