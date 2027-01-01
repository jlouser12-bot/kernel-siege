 









const campKeep = window.HELD && window.HELD.campkeep ? (() => {
  const REACH = 120, FAR = 170, UP = 5, SKY = 35, KEEP = 20, BASE = /^(main|east|spire|reef1|belt1|crest1|frost1|ruin1|ember1|quiet1)$/;
  const h2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), far2 = c => c.ring ? 110 : 45, r2 = v => +v.toFixed(2);

   
  const isleAt = p => { let best = '', bd = 1e9; for (const id in ISLES) { const I = ISLES[id], d = h2(I, p); if (d < I.R * 1.2 && Math.abs(p.y - I.y) < 14 && d < bd) { bd = d; best = id; } } return best; };
  const been = id => { if (!id) return false; if ((S.proj && S.proj.been && S.proj.been[id]) || S.seen[id]) return true; if (id === 'main') return true; const m = BASE.test(id) && /^[a-z]+/.exec(id); return !!(m && S.stats[m[0]]); };
  const inRock = (x, y, z) => colliders.some(c => y < c.y1 && y + 1.2 > c.y0 && Math.hypot(x - c.x, z - c.z) < c.r + .3);
   
  const ground = (x, y, z) => { const g = groundAt(x, z, y + 1.4); if (!(Math.abs(g - y) < 1.4) || inRock(x, g, z)) return null; for (const [a, b] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) if (Math.abs(groundAt(x + a, z + b, g + 1.4) - g) > 1.1) return null; return g; };
  const beside = (q, tx, tz) => { const a0 = Math.atan2(tx - q.x, tz - q.z); for (const d of q.kind === 'fire' ? [2.2, 2.7, 1.7] : [1.3, 1.9]) for (const t of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 3.14]) { const x = q.x + Math.sin(a0 + t) * d, z = q.z + Math.cos(a0 + t) * d, g = ground(x, q.y, z); if (g !== null) return V3(x, g, z); } return null; };
  const south = [['crests3', -3.5, 3], ['crests6', -4.5, -2.5], ['crests7', -7, 6]];  
  function rings() { const out = []; for (const m of [typeof road !== 'undefined' && road, typeof roadN !== 'undefined' && roadN, typeof frostRoad !== 'undefined' && frostRoad, typeof L6 !== 'undefined' && L6]) if (m && m.rings) out.push(...m.rings);
    for (const [id, x, z] of south) { const I = ISLES[id]; if (I) out.push({ x: I.x + x, y: I.y + I.local(x, z), z: I.z + z }); } return out; }
  function places() { const out = []; for (const s of stations) if (/^zip-?1$/.test(s.id) && !(s.hidden && s.hidden())) out.push({ x: s.x, y: s.y, z: s.z, kind: 'cable' });
    for (const r of rings()) out.push({ x: r.x, y: r.y, z: r.z, kind: 'ring' }); for (const b of fires) if (b.lit && b.warm !== false) out.push({ x: b.x, y: b.y, z: b.z, kind: 'fire' }); return out; }
  const WORDS = { cable: 'at the cable', ring: 'in the rest ring', fire: 'by the brazier', home: 'at the workshop', near: 'close by', beside: 'beside the rest ring' };
  const kindOf = p => { for (const q of places()) if (h2(q, p) < (q.kind === 'ring' ? 1.2 : 3) && Math.abs(q.y - p.y) < 3) return q.kind; return 'near'; };

   
  const isleBy = p => { const a = isleAt(p); if (a) return a; let best = '', bd = 45; for (const id in ISLES) { const I = ISLES[id], d = h2(I, p) - I.R; if (Math.abs(p.y - I.y) < 14 && d < bd) { bd = d; best = id; } } return best; };
  const skyOf = id => { const m = /^(reef|belt|crest|frost|ruin|ember|quiet)/.exec(id); return m ? m[1] : 'home'; };
  const sameSky = (p, q) => { const a = isleBy(p), b = isleBy(q), k = skyOf(a); return a && b && k !== 'home' ? k === skyOf(b) : Math.abs(p.y - q.y) < 60; };
  function choose() {
    if (lastCamp && h2(lastCamp, safe) < far2(lastCamp) && sameSky(lastCamp, safe)  ) return { p: lastCamp.clone(), kind: kindOf(lastCamp) };  
    const here = isleBy(safe), sky = skyOf(here), home = { p: HOME.clone(), kind: 'home' }; if (here === 'main') return home;
     
    const list = []; for (const q of places()) { const d = h2(q, safe), dy = q.y - safe.y; if (d > FAR || dy > SKY - 10) continue; const near = d <= REACH && dy <= UP, other = dy < -SKY || skyOf(isleBy(q)) !== sky; if (!near && other || dy < -75) continue; list.push({ q, c: d + 2 * Math.abs(dy) + (other ? 1000 : near ? 0 : 500) }); }
    const dh = h2(HOME, safe); if (dh < REACH && Math.abs(safe.y - HOME.y) < SKY) list.push({ q: null, c: dh + 2 * Math.abs(safe.y - HOME.y) });
    list.sort((a, b) => a.c - b.c);
    for (const { q } of list) { if (!q) return home; const id = isleBy(q); if (!id || id !== here && !been(id)) continue; const I = ISLES[id]; if (q.kind === 'ring') { const g = ground(q.x, q.y, q.z); if (g !== null) return { p: V3(q.x, g, q.z), kind: 'ring' }; } const p = I && beside(q, I.x, I.z); if (p) return { p, kind: q.kind }; }
    return home;
  }

   
  const BACK = !!window.HELD.campback; let woke = [], wokeS = null;
  function back(w) { if (!BACK || w.kind === 'home') return w; if (wokeS !== S) { wokeS = S; woke = []; } woke = woke.filter(q => S.playtime - q.t < 300 && S.playtime >= q.t); if (woke.filter(q => h2(q, w.p) < 15 && Math.abs(q.y - w.p.y) < 6).length < 3) return w;
    const at = isleBy(w.p), here = isleBy(safe), sky = skyOf(here), base = ISLES[sky + '1'], list = []; for (const q of places()) { const id = isleBy(q), d = h2(q, w.p); if (!id || id === at || id === here || skyOf(id) !== sky || !been(id) || d > FAR || q.y > safe.y + SKY - 10 || q.y > w.p.y + 5 || base && h2(q, base) > h2(w.p, base) - 5) continue;   list.push({ q, id, d: d + 2 * Math.abs(q.y - w.p.y) }); }
    list.sort((a, b) => a.d - b.d); for (const { q, id } of list) { if (q.kind === 'ring') { const g = ground(q.x, q.y, q.z); if (g !== null) return { p: V3(q.x, g, q.z), kind: 'ring', back: 1 }; } const I = ISLES[id], p = beside(q, I.x, I.z); if (p) return { p, kind: q.kind, back: 1 }; } return w; }

   
  const DIR = Array.from({ length: 16 }, (_, i) => [Math.sin(i * Math.PI / 8), Math.cos(i * Math.PI / 8)]), ROOM = 3.4;
   
  const reach = (x, y, z, a, b, max) => { let g = y, d = .5; for (; d <= max; d += .5) { const n = groundAt(x + a * d, z + b * d, g + 1.2); if (n < g - 1.6) return d - .5; g = n; } return max; };
  const room = (x, y, z, max = ROOM) => { let m = max; for (const [a, b] of DIR) { m = Math.min(m, reach(x, y, z, a, b, max)); if (m <= .5) break; } return m; };
   
  function inland(p) { let best = p, bm = room(p.x, p.y, p.z); if (bm >= ROOM) return p; for (let d = 1; d <= 9; d += 1) for (let i = 0; i < 16; i++) { const x = p.x + DIR[i][0] * d, z = p.z + DIR[i][1] * d; if (reach(p.x, p.y, p.z, DIR[i][0], DIR[i][1], d) < d) continue; const g = ground(x, p.y, z); if (g === null) continue; const m = room(x, g, z); if (m > bm + .2) { bm = m; best = V3(x, g, z); if (m >= ROOM) return best; } } return best; }
   
  const vA = V3(), mA = new T.Matrix4(), sp = new T.Sphere(), NEAR = 8;
  function* gather(p, out) { const him = hero.group, sk = typeof griffin !== 'undefined' && griffin && griffin.rig && griffin.rig.root, list = []; (function walk(o) { if (!o.visible || o === him || o === sk || o === bundleMesh || o.userData.warm) return; const g = o.geometry; if (o.isMesh && !o.isSkinnedMesh && g && g.attributes.position && !g.attributes.position.isInterleavedBufferAttribute && !o.material.transparent && !(o.isInstancedMesh && o.count > 400)) list.push(o); for (const c of o.children) walk(c); })(scene);
    let work = 0; for (const o of list) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const one = M => { sp.copy(g.boundingSphere).applyMatrix4(M); if (Math.hypot(sp.center.x - p.x, sp.center.z - p.z) > sp.radius + NEAR || Math.abs(sp.center.y - p.y) > sp.radius + NEAR) return; const e = M.elements, P = g.attributes.position.array, ix = g.index && g.index.array, n = ix ? ix.length : P.length / 3; if (n > 9e5 || P.length > 9e5) return; work += n;
          const inv = mA.copy(M).invert(), l = vA.set(p.x, p.y + 1.5, p.z).applyMatrix4(inv), r = NEAR * inv.getMaxScaleOnAxis(), r2 = r * r, lx = l.x, ly = l.y, lz = l.z;
        for (let k = 0; k + 2 < n; k += 3) { const a = 3 * (ix ? ix[k] : k), b = 3 * (ix ? ix[k + 1] : k + 1), c = 3 * (ix ? ix[k + 2] : k + 2); let dx = P[a] - lx, dy = P[a + 1] - ly, dz = P[a + 2] - lz; if (dx * dx + dy * dy + dz * dz > r2) { dx = P[b] - lx; dy = P[b + 1] - ly; dz = P[b + 2] - lz; if (dx * dx + dy * dy + dz * dz > r2) { dx = P[c] - lx; dy = P[c + 1] - ly; dz = P[c + 2] - lz; if (dx * dx + dy * dy + dz * dz > r2) continue; } }
          for (const q of [a, b, c]) out.push(e[0] * P[q] + e[4] * P[q + 1] + e[8] * P[q + 2] + e[12], e[1] * P[q] + e[5] * P[q + 1] + e[9] * P[q + 2] + e[13], e[2] * P[q] + e[6] * P[q + 1] + e[10] * P[q + 2] + e[14]); } };
      if (o.isInstancedMesh) { const L = new T.Matrix4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, L); one(L.premultiply(o.matrixWorld)); } } else one(o.matrixWorld); if (work > 6e4) { work = 0; yield; } } }
   
  const AZ = [-.5, -.32, -.16, 0, .16, .32, .5], EL = [-.1, .06, .24];
  function covered(p, yaw, pitch, tris) { const a = yaw + Math.PI, D = 6.2, cp = Math.cos(pitch), ox = p.x + Math.sin(a) * cp * D, oz = p.z + Math.cos(a) * cp * D, oy = Math.max(p.y + 1.55 + Math.sin(pitch) * D, groundAt(ox, oz, p.y + 5) + 1.05), el0 = Math.atan2(p.y + 1.35 - oy, D), hit = new Uint8Array(21), fx = Math.sin(yaw), fz = Math.cos(yaw);
    const rays = []; for (const az of AZ) for (const el of EL) { const e = el0 + el; rays.push([Math.sin(yaw + az) * Math.cos(e), Math.sin(e), Math.cos(yaw + az) * Math.cos(e)]); }
    for (let i = 0; i < tris.length; i += 9) { const x0 = tris[i] - ox, y0 = tris[i + 1] - oy, z0 = tris[i + 2] - oz, x1 = tris[i + 3] - ox, y1 = tris[i + 4] - oy, z1 = tris[i + 5] - oz, x2 = tris[i + 6] - ox, y2 = tris[i + 7] - oy, z2 = tris[i + 8] - oz; const f0 = x0 * fx + z0 * fz, f1 = x1 * fx + z1 * fz, f2 = x2 * fx + z2 * fz; if (f0 > 5 && f1 > 5 && f2 > 5 || f0 < 0 && f1 < 0 && f2 < 0) continue;
      const s0 = x0 * fz - z0 * fx, s1 = x1 * fz - z1 * fx, s2 = x2 * fz - z2 * fx; if (s0 > 3 && s1 > 3 && s2 > 3 || s0 < -3 && s1 < -3 && s2 < -3) continue;
      const ex = x1 - x0, ey = y1 - y0, ez = z1 - z0, gx = x2 - x0, gy = y2 - y0, gz = z2 - z0; for (let k = 0; k < 21; k++) { if (hit[k]) continue; const d = rays[k], px = d[1] * gz - d[2] * gy, py = d[2] * gx - d[0] * gz, pz = d[0] * gy - d[1] * gx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-9) continue; const q = 1 / det, u = -(x0 * px + y0 * py + z0 * pz) * q; if (u < 0 || u > 1) continue; const qx = -y0 * ez + z0 * ey, qy = -z0 * ex + x0 * ez, qz = -x0 * ey + y0 * ex, v = (d[0] * qx + d[1] * qy + d[2] * qz) * q; if (v < 0 || u + v > 1) continue; const t = (gx * qx + gy * qy + gz * qz) * q; if (t > .05 && t < 4.9) hit[k] = 1; } }
    let n = 0; for (let k = 0; k < 21; k++) if (hit[k]) n += Math.abs(AZ[k / 3 | 0]) < .2 ? 2 : 1; return n / 30; }
   
   
  const trunk = (p, y) => { const a = -Math.sin(y), c = -Math.cos(y); return colliders.some(q => { const x = q.x - p.x, z = q.z - p.z, f = x * a + z * c; return q.r < 2.5 && f > .4 && f < 6.8 && Math.abs(x * c - z * a) < q.r + .45 && q.y1 > p.y + (f < 3.4 ? .45 : 1) && q.y0 < p.y + 2.6; }) ? .6 : 0; };
  function* face(p, b, pitch = .2) { const w = (a, c) => reach(p.x, p.y, p.z, a, c, 14), I = ISLES[isleAt(p)], ways = []; let ore = null; if (b) { const d = h2(b, p); if (d > .8) { const a = (b.x - p.x) / d, c = (b.z - p.z) / d; if (w(a, c) >= Math.min(d, 7)) ore = [a, c]; } }
    if (ore) ways.push([...ore, 40]); for (const [a, c] of DIR) { let k = w(a, c); if (k < 3) continue; if (I) { const d = h2(I, p); if (d > 1) k += 2.5 * (a * (I.x - p.x) + c * (I.z - p.z)) / d; } if (inRock(p.x + a * 1.6, p.y, p.z + c * 1.6)) k -= 6; if (ore) k += 24 * (a * ore[0] + c * ore[1]); ways.push([a, c, k]); }
    if (!ways.length) return 2.2; ways.sort((x, y) => y[2] - x[2]); yield; const tris = []; yield* gather(p, tris); let yaw = 2.2, bs = -1e9; for (const [a, c, k] of ways.slice(0, 9)) { yield; const y = Math.atan2(a, c), v = Math.max(covered(p, y, pitch, tris), trunk(p, y)), s = k - 45 * Math.max(0, v - .06); if (s > bs) { bs = s; yaw = y; } if (v <= .06) break; } return yaw; }

   
  const byFire = b => { const p = beside({ x: b.x, y: b.y, z: b.z, kind: 'fire' }, b.isl ? b.isl.x : b.x, b.isl ? b.isl.z : b.z - 1); if (!p) return; const J = face(p, b); let r; do r = J.next(); while (!r.done); hero.pos.copy(p); hero.yaw = r.value; state.camYaw = r.value + Math.PI; state.camPitch = .2; };

   
  function* plan() { const w = back(choose()); yield; { const q = inland(w.p); if (w.kind === 'ring' && h2(q, w.p) > 1.2) w.kind = 'beside'; w.p = q; } yield; const b = S.bundle, up = !!b && !(Math.abs(b.y - w.p.y) < SKY + 10 && h2(b, w.p) < 260), pitch = b && !up ? clamp((w.p.y - b.y) * .01 + .16, -.05, .35) : null; w.up = up; w.pitch = pitch; w.yaw = yield* face(w.p, up ? null : b, pitch === null ? state.camPitch : pitch); return w; }
   
   
  let flown = 0; tick.push((t, dt) => { if (state.ride) flown = 9; else if (hero.grounded || state.zip || state.falling) flown = 0; else if (hero.glide > .5) flown += dt; });
  let rk = '', rv = false; const ringWaits = () => { if (flown > 4) return false; const k = safe.x.toFixed(1) + safe.z.toFixed(1); if (k !== rk) { rk = k; rv = false; const id = isleAt(safe); if (safe.y > 100 && id && !BASE.test(id)) { const w = choose(); rv = w.kind !== 'home' && Math.abs(w.p.y - safe.y) < SKY; } } return rv; };
  let job = null, done = null; const step1 = () => { if (!job) return; try { const r = job.next(); if (r.done) { done = r.value; job = null; } } catch (e) { job = null; const w = choose(); done = { p: w.p, kind: w.kind, yaw: 2.2, pitch: null, up: false }; } };

   
  function wake() {
    if (!job && !done) job = plan(); while (job) step1(); const w = done, b = S.bundle, up = w.up, yaw = w.yaw; done = null; let ore = ''; if (w.pitch !== null) state.camPitch = w.pitch;
    if (state.lost) ore = up ? ' Your ore is where you last stood, under the light.' : ' Your ore is under the light.'; else if (b) ore = ' Your dropped ore is still under the light.';
    if (w.back) woke = []; else if (BACK) { if (wokeS !== S) { wokeS = S; woke = []; } woke.push({ t: S.playtime, x: w.p.x, y: w.p.y, z: w.p.z }); }
    stickT = REST; held = null; jumpHeld = true; jumpBuf = 0; jumpT = .5;  
    return { p: w.p.clone().setY(w.p.y - .28)  , yaw, kind: w.kind, text: `You fell. You woke up ${WORDS[w.kind]}${w.back ? ', one camp further back this time' : ''}.${ore}` };
  }

   
  const rec = () => S.camp && typeof S.camp === 'object' ? S.camp : (S.camp = {}); let kept = '', last = null;
  const keyOf = c => c ? `${r2(c.x)},${r2(c.y)},${r2(c.z)},${c.ring ? 1 : 0},${c.sh || ''}` : '';
  function restore() { lastCamp = null; kept = ''; const c = S.camp, p = c && c.p; if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) return;
    if (c.s && !(window.SH && SH.open())) return; const g = groundAt(p[0], p[2], p[1] + 1.4); if (!(Math.abs(g - p[1]) < 1.6)) return;  
    lastCamp = V3(p[0], g, p[2]); if (c.r) lastCamp.ring = 1; if (c.s) lastCamp.sh = c.s; kept = keyOf(lastCamp); }
  const start0 = startGame; startGame = function (sv) { const was = sv && Array.isArray(sv.pos) ? sv.pos.slice() : null, r = start0.apply(this, arguments); restore(); air = 0; firm = null; if (was) footing(was); return r; };
   
  let firm = null, steady = 0; const solid = p => { const g = groundAt(p[0], p[2], p[1] + 1.4); return Math.abs(g - p[1]) < 1.6 ? V3(p[0], g, p[2]) : null; };
  function footing(p) { if (!p.every(Number.isFinite) || Math.abs(hero.pos.y - p[1]) < 3 && h2(hero.pos, { x: p[0], z: p[2] }) < 3) return; const o = S.camp && S.camp.o; let q = Array.isArray(o) && o.length === 3 && o.every(Number.isFinite) && Math.abs(o[1] - p[1]) < 60 && Math.hypot(o[0] - p[0], o[2] - p[2]) < 260 ? solid(o) : null; if (q && inRock(q.x, q.y, q.z)) { const I = ISLES[isleAt(q)]; q = I && beside(q, I.x, I.z) || q; }
    if (!q && lastCamp && Math.abs(lastCamp.y - p[1]) < 40 && h2(lastCamp, { x: p[0], z: p[2] }) < FAR) q = inland(lastCamp); if (!q) return; hero.pos.copy(q); safe.copy(q); look.copy(q); S.pos = [r2(q.x), r2(q.y), r2(q.z)]; }
  const onMoving = () => typeof L6 !== 'undefined' && L6 && L6.decks.some(d => L6.onDeck(d));
  function foot() { if (!hero.grounded || state.falling || riding()) { steady = 0; return; } if (!onMoving()) { if (++steady < 15 || steady % 5) return; const p = hero.pos; if (Math.abs(groundAt(p.x, p.z, p.y + .5) - p.y) > .3) return; if (!firm) firm = [0, 0, 0]; firm[0] = r2(p.x); firm[1] = r2(p.y); firm[2] = r2(p.z); if (S.camp && S.camp.o) delete S.camp.o;
     
    if ((h2(safe, p) > 2 || Math.abs(safe.y - p.y) > 1.5) && [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(o => Math.abs(groundAt(p.x + o[0], p.z + o[1], p.y + 2) - p.y) < 1.6)) safe.copy(p); } else { steady = 0; if (firm && !(S.camp && S.camp.o)) { rec().o = firm.slice(); Save.dirty = true; } } }

   
  let air = 0, wings = false, was = false, rideT = -9, rideK = 0;
  const riding = () => state.zip ? 5 : state.launch ? 6 : state.ride ? 7 : state.frostMove ? 8 : state.skiff ? 9 : state.rayRide || state.grapple ? 10 : 0;
  function watch(t) {
    if (state.falling) { if (!was) { was = true; job = plan(); done = null; const f = rec().f || (S.camp.f = []); f.push([air ? (air < 5 && wings ? air + 1 : air) : 0, Math.round(safe.x), Math.round(safe.y), Math.round(safe.z)]); while (f.length > KEEP) f.shift(); Save.dirty = true; } else step1(); return; }
    was = false; const k = riding(); if (k) { rideT = t; rideK = k; air = k; wings = false; return; }
    if (hero.grounded) { air = 0; wings = false; return; } if (!air) { air = t - rideT < .4 ? rideK : hero.vel.y > 2.5 ? 1 : 3; wings = false; } if (hero.glide > .5) wings = true;
  }

   
  const flag = (() => {
    const wood = C('#4a3038'), iron = C('#2b2a3a'), ink = C('#33398a'), cream = C('#fff1cf'), brass = C('#d9a441'), H = 6.6, B = [], F = [];
    B.push(paint(move(rough(ICO(.42, 1), .16, 2, 3), 0, .33, 0, 0, 0, 0, 1.05, .82, 1), grad('#7d4a34', '#d29a63', 0, .75)), paint(move(TOR(.17, .045, 6, 12), 0, .68, 0, Math.PI / 2), C('#f2dcbc')), paint(move(new T.ConeGeometry(.2, .24, 9), 0, .8, 0, Math.PI), grad('#a86a44', '#d29a63', .7, .95)));
    B.push(paint(move(CYL(.055, .085, H, 8), .5, H / 2 - .1, -.12, .012, 0, .02), wood), paint(move(CYL(.13, .17, .3, 8), .5, .1, -.12), iron)); for (const y of [1.6, 3.2, 4.8]) B.push(paint(move(TOR(.085, .03, 6, 10), .5, y, -.12, Math.PI / 2), brass));
    for (let i = 0; i < 5; i++) { const a = i * 1.257; B.push(paint(move(rough(ICO(.16, 0), .2, 2, 40 + i), .5 + Math.cos(a) * .24, .04, -.12 + Math.sin(a) * .24, 0, a, 0, 1, .7, 1), C('#6f6a80'))); }
     
    F.push(paint(move(CYL(.045, .045, 1.95, 7), .42, 0, 0, 0, 0, Math.PI / 2), wood), paint(move(ICO(.09, 1), 1.42, 0, 0), brass), paint(move(ICO(.1, 1), 0, .1, 0), brass), paint(move(CYL(.025, .025, .55, 5), .25, -.18, 0, 0, 0, -.95), wood));
    const L = V3(-.5, -.86, 0), Q = 1.45, f = (g, y, rx = 0, x = 0, z = 0) => move(g, L.x + x * Q, L.y + y * Q, z * Q, rx, 0, 0, Q);
    F.push(paint(move(CYL(.014, .014, .3, 5), L.x, -.14, 0), iron), paint(f(TOR(.07, .02, 6, 10), .37), iron), paint(f(new T.ConeGeometry(.31, .22, 6), .22), iron), paint(f(CYL(.22, .24, .07, 6), -.31), iron), paint(f(CYL(.15, .19, .46, 6), -.05), C('#ffd98a'), 1.6)); for (let i = 0; i < 6; i++) { const a = i * 1.047; F.push(paint(f(CYL(.02, .02, .5, 4), -.05, 0, Math.sin(a) * .2, Math.cos(a) * .2), iron)); }
     
    const NX = 6, NY = 16, W = 1.12, LEN = 2.7, g = new T.BoxGeometry(W, LEN, .035, NX, NY), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = .5 - p.getY(i) / LEN, k = smooth(0, .22, u), cut = smooth(.72, 1, u), ax = 1 - Math.abs(x) / (W / 2); p.setXYZ(i, x * (1 - u * .1) + .78, -.06 - u * (LEN - .3) - ax * .3 * k * (1 - cut * 2.4), p.getZ(i) + Math.sin(u * 4.4) * .12 * (.25 + u)); }
    const rows = g.toNonIndexed(), rp = rows.attributes.position, src = new T.BoxGeometry(W, LEN, .035, NX, NY).toNonIndexed().attributes.position, bar = r => r === 4 || r === 5 || r === 8 || r === 9; rows.computeVertexNormals(); let row = 0;
    F.push(paint(rows, (v, c, i) => { if (i % 3 === 0) row = Math.floor((.5 - (src.getY(i) + src.getY(i + 1) + src.getY(i + 2)) / 3 / LEN) * NY); return c.copy(bar(row) ? cream : ink); }));
    bundleMesh.geometry.dispose(); bundleMesh.geometry = merge(B); bundleMesh.castShadow = true; const m = new T.Mesh(merge(F), MAT.prop); m.position.set(.5 + .1, H - .15, -.12); m.name = 'campFlag'; bundleMesh.add(m); m.rotation.order = 'YXZ'; let ry = 0, seen = false;
    return t => { if (!bundleMesh.visible) { seen = false; return; } const c = camera.position, want = Math.atan2(c.x - bundleMesh.position.x, c.z - bundleMesh.position.z); if (!seen) { seen = true; ry = want; } let d = want + Math.sin(t * .37) * .28 - ry; d = Math.atan2(Math.sin(d), Math.cos(d)); ry += d * .03;  
      m.rotation.set(Math.sin(t * 1.35) * .05, ry, Math.sin(t * 1.05 + 1) * .045); m.position.y = H - .15 + Math.sin(t * 1.6) * .05; };
  })();

  tick.push(t => { if (!S) return; flag(t); if (!state.play) return; watch(t); foot(); const k = keyOf(lastCamp); if (lastCamp && k !== kept) { const drift = lastCamp === last;   last = lastCamp; kept = k; const c = rec(); c.p = [r2(lastCamp.x), r2(lastCamp.y), r2(lastCamp.z)]; if (lastCamp.ring) c.r = 1; else delete c.r; if (lastCamp.sh) c.s = lastCamp.sh; else delete c.s; if (!drift) Save.dirty = true; } });
   

  const REST = 1.5; let stickT = 0, held = null, jumpT = 0;
   
  const drumAhead = (p, a, b) => typeof launchers !== 'undefined' && launchers.drums().concat(launchers.fixed || []).some(d => { const x = d.x - p.x, z = d.z - p.z, f = x * a + z * b; return Math.abs(d.y - p.y) < 3 && f > 0 && f < 4.2 && Math.abs(x * b - z * a) < 1.9; });
  const hold = (x, z, dt) => { if (jumpT > 0) { jumpT -= dt; jumpHeld = true; } if (stickT <= 0 && !held) return false; const m = Math.hypot(x, z); if (m < .15) { stickT = 0; held = null; return false; }
    if (!held) held = { x, z, c: state.camYaw, t: 0 }; if (Math.hypot(x - held.x, z - held.z) > .5 || Math.abs(state.camYaw - held.c) > .6 || hero.vel.y > 2.5 || held.t > 10) { if (stickT > 0) { stickT -= dt; return true; } held = null; return false; }  
    if (stickT > 0) { stickT -= dt; return true; } const p = hero.pos, c = Math.cos(state.camYaw), s = Math.sin(state.camYaw); { const a = (x * c + z * s) / m, b = (z * c - x * s) / m; if (hero.grounded && (reach(p.x, p.y, p.z, a, b, 3) < 3 || drumAhead(p, a, b))) return true; } held.t += dt; return false; };
   
  tick.push(() => { if (typeof griffin !== 'undefined' && griffin && griffin.carry && griffin.carry.kind === 'catch') { stickT = REST; held = null; } });
  if (window.roadS && roadS.reel) { const r0 = roadS.reel; roadS.reel = function () { const x = hero.pos.x, h = hero.pos.y, z = hero.pos.z, y = r0.apply(this, arguments);   if (y && Math.hypot(hero.pos.x - x, hero.pos.y - h, hero.pos.z - z) > 3) { stickT = REST; held = null; } return y; }; }
  return { byFire, wake, choose, ringWaits, places, restore, hold, room, inland, face, covered, gather, plan };
})() : null;
