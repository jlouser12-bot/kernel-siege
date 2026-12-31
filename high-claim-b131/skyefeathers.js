 





(() => {
  if (!(window.HELD && HELD.skyefeathers) || typeof griffin === 'undefined' || !griffin || !GRIFFIN.paceOn) return;
  const o = griffin, LEN = 8, N = 46, G = () => S.griffin;
  for (const q of GRIFFIN.steps) if (q.st === 1) q.w = q.k === 'feather' ? 2.2 : .6;  
   
  const tuft = (() => { const g = new T.SphereGeometry(.05, 6, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) * 1.7, z = p.getZ(i) * .32; p.setXYZ(i, x * (1 - y * 3.2), y, z + y * y * 5); } g.computeVertexNormals(); return paint(g.index ? g.toNonIndexed() : g, C('#fffaf2'), .45); })();
  const M = new T.InstancedMesh(tuft, MAT.prop, N), B = [...Array(N)].map(() => ({ on: 0, p: V3(), v: V3(), r: V3(), w: V3(), a: 0, s: 1 })), D = new T.Object3D(); M.frustumCulled = false; M.count = N; M.visible = false; M.castShadow = false; scene.add(M); let live = 0, ground = 0;
  const shed = (n, up, out) => { const s = o.sz; for (const b of B) { if (n < 1) break; if (b.on) continue; n--; const a = Math.random() * 6.283, h = Math.random(), r = s * (.1 + .13 * Math.random()), f = (Math.random() - .5) * s * .4; b.on = 1; b.a = 0; b.s = .8 + Math.random() * .9; b.p.set(o.pos.x + Math.sin(a) * r + Math.sin(o.yaw) * f, o.pos.y + s * (.16 + .3 * h), o.pos.z + Math.cos(a) * r + Math.cos(o.yaw) * f); b.v.set(Math.sin(a) * out * (.6 + Math.random()), up * (.5 + Math.random()), Math.cos(a) * out * (.6 + Math.random())); b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set((Math.random() - .5) * 7, (Math.random() - .5) * 7, (Math.random() - .5) * 7); live++; } M.visible = live > 0; };
  function drift(dt, blow) { if (!live) return; live = 0; const s = o.sz; B.forEach((b, i) => { if (b.on) { b.a += dt; if (blow > 0) { const dx = b.p.x - o.pos.x, dz = b.p.z - o.pos.z, d = Math.hypot(dx, dz) || 1; if (d < 3.4) { const k = blow * (1 - d / 3.6) * dt * 9; b.v.x += dx / d * k; b.v.z += dz / d * k; b.v.y += k * .22; } }
      const dr = Math.exp(-2.1 * dt); b.v.x *= dr; b.v.z *= dr; b.v.y += (-.42 - b.v.y) * (1 - Math.exp(-2.4 * dt)); b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(b.a * 2.7 + i) * .22 * dt; b.p.z += Math.cos(b.a * 2.2 + i * 2) * .22 * dt; const low = b.p.y < ground + .05; if (low) { b.p.y = ground + .05; b.v.set(b.v.x * .8, 0, b.v.z * .8); b.w.multiplyScalar(.9); } b.r.addScaledVector(b.w, dt * .5); if (b.a > 7.5) b.on = 0; else live++; }
      const k = b.on ? b.s * clamp((7.5 - b.a) / 1.6) * clamp(b.a / .12) : 0; D.position.copy(b.p); D.rotation.set(b.r.x, b.r.y, b.r.z); D.scale.setScalar(Math.max(k, .0001)); D.updateMatrix(); M.setMatrixAt(i, D.matrix); }); M.instanceMatrix.needsUpdate = true; if (!live) M.visible = false; }
   
  let dueT = -9, now = 0; if (window.stage && stage.ask) { const a0 = stage.ask; stage.ask = function (id) { if (id === 'roost' && now - dueT < .5) return false; return a0.apply(this, arguments); }; } tick.push((t, dt) => { now += dt; });
  const E = o.fea = { len: LEN, now: 0, lastBlow: 0,
     
    due: (gr, had) => { const st = G().stage | 0; return st > 0 && GRIFFIN.steps.some(q => q.st === st && !q.quiet && gr >= q.at && !had(q.k)); },
     
    keep: dt => { const g = G(); E.wait = (E.wait || 0) + dt; if (E.wait < 400) dueT = now; o.senseCd = Math.max(o.senseCd || 0, 3); g.digAt = Math.max(g.digAt || 0, S.playtime + 3); if (o.pracCd !== undefined) o.pracCd = Math.max(o.pracCd, 4); const f = o.find, gone = !!f && (f.t > 45 || (f.t > 20 && Math.hypot(hero.pos.x - o.pos.x, hero.pos.z - o.pos.z) > 7));   if (gone || (o.mode === 'point' && !o.act)) { o.mode = 'follow'; o.arrived = 0; o.target = null; } if (o.mode === 'nap') { o.mode = 'follow'; o.idle = 0; } if (o.roost && o.roost.r) { const r = o.roost.r; r.cd = Math.max(r.cd, 2); if (r.on && r.ph === 'lie' && r.t > 2 && !g.stay && !o.act && hero.grounded && Math.hypot(hero.pos.x - o.pos.x, hero.pos.z - o.pos.z) < 26) { r.ph = 'up'; r.t = 0; r.slept = 0; }   } return gone; },
    ask: p => { if (!((E.idle || 0) > ((E.wait || 0) > 180 ? .12 : .5))) return false; if ((E.look = (E.look || 0) - 1) > 0) return false; E.at = E.find(p); if (!E.at) { E.look = 12; if ((E.wait || 0) < 240) return false; }   return !window.stage || stage.ask('feathers', { w: 2, on: () => !!(o.spurt && o.spurt.fea) }); },
     
    find: p => { const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z, base = Math.atan2(p.x - cx, p.z - cz), v = new T.Vector3(), ok = (x, z, r) => { const y = groundAt(x, z, p.y + 1.6); if (!(y > -1e3) || Math.abs(y - p.y) > 1.3) return null; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = groundAt(x + u * Math.min(r, 1.6), z + w * Math.min(r, 1.6), y + 1.2); if (!(q > -1e3) || Math.abs(q - y) > .9) return null; }
      for (const h of [.3, 1.9]) { v.set(x, y + h, z).project(camera); if (v.z > 1 || Math.abs(v.x) > .74 || v.y > .82 || v.y < -.8) return null; }
      const L = Math.hypot(x - cx, z - cz), dx = (x - cx) / L, dz = (z - cz) / L; for (const c of colliders) { const ex = c.x - x, ez = c.z - z; if (y < c.y1 && y > c.y0 - 2 && ex * ex + ez * ez < (c.r + r) * (c.r + r)) return null; const k = (c.x - cx) * dx + (c.z - cz) * dz; if (k > .3 && k < L - .5 && c.y1 > y + .5 + (cy - y - .5) * (1 - k / L) && c.y0 < cy && Math.abs((c.x - cx) * dz - (c.z - cz) * dx) < c.r + .15) return null; } return { x, z }; };
      const s0 = (o.pos.x - p.x) * Math.cos(base) - (o.pos.z - p.z) * Math.sin(base) < 0 ? -1 : 1;   for (const r of [2.2, 1.7, 1.1]) for (const d of [3, 3.6, 2.6, 4.4]) for (const a of [.8, 1.05, .55]) for (const sg of [s0, -s0]) { const q = ok(p.x + Math.sin(base + a * sg) * d, p.z + Math.cos(base + a * sg) * d, r); if (q) return q; } return null; },
    spot: (p, free) => E.at || free(p, 3, 1.8) || free(p, 2.8, 1.2),
     
    size: (sp, to) => { const s = sp.k == null ? 0 : sp.k * LEN, k = smooth(.9, 2.7, s); return lerp(sp.from, to, k) * (1 + .05 * Math.sin(clamp((s - 1.7) / 1.4) * Math.PI)); },
    step: (sp, p, dt, told) => { if (state.panel) { drift(dt, 0); return; } const a = sp.k * LEN, b = a + dt, x = t => a < t && b >= t, far = Math.hypot(o.pos.x - p.x, o.pos.z - p.z); sp.k = b / LEN; ground = o.pos.y; E.run = 1; if (state.idle > 3) state.idle = 3;  
      if (o.mode !== 'follow' || state.falling || far > 18) { if (a < 4.1) { E.now = 0; if (sp.shown) o.relook(); sp.k = null; o.stepCd = 8; } o.spurt = null; if (window.stage) stage.done('feathers'); return; }
      const f = Math.atan2(p.x - o.pos.x, p.z - o.pos.z); { const c = Math.atan2(camera.position.x - o.pos.x, camera.position.z - o.pos.z), w = Math.atan2(Math.sin(c - f), Math.cos(c - f)); if (sp.cw === undefined || a < .3) { sp.cw = clamp(w, -1.5, 1.5); } o.yawWant = f + sp.cw * (a < 6.2 ? .75 : .5) + (a < 1.3 ? .35 : .2) * (sp.cw < 0 ? 1 : -1); }  
      if (x(.02) || a === 0) o.voice('ask', 1.05); if (a < 1.5 && (sp.sh = (sp.sh || 0) - dt) <= 0) { sp.sh = .1; shed(3, 1.5, 1.5); }
      if (x(.75)) { shed(12, 2.1, 2.2); sfx('drop', 1.5, .25); } if (x(.8)) { sp.shown = 1; E.now = 1; o.relook(); }
      if (x(1.9)) o.voice('trill', .85); const beat = a > 3.6 && a < 6 ? Math.max(0, Math.sin((a - 3.6) * 9)) : 0; if (a > 3.6 && a < 5.8 && (sp.wb = (sp.wb ?? 0) - dt) <= 0) { sp.wb = .7; sfx('zip', .55, .3); }
      sp.air = b > 3.75 && b < 6.05 ? 1 : 0; if (x(4.1)) { told(); E.now = 0; }
      if (x(6.05)) { o.land = .25; sfx('drop', .7, .5); sfx('fanfare'); shed(4, .8, 1.6); } if (x(6.7)) o.voice('squawk', .8);
      drift(dt, beat); if (b >= LEN) { o.spurt = null; if (window.stage) stage.done('feathers'); if (o.roost && o.roost.r) o.roost.r.cd = Math.max(o.roost.r.cd, 40); o.senseCd = Math.max(o.senseCd || 0, 15); } },  
    idleStep: (p, dt) => { E.idle = Math.hypot(hero.vel.x, hero.vel.z) < .6 && hero.grounded && !(hero.mine > .05) ? (E.idle || 0) + dt : 0; if (!(o.spurt && o.spurt.fea && o.spurt.k != null)) { drift(dt, 0); if (E.run) { E.run = 0; if (E.now) { E.now = 0; o.relook(); } } } },
    pose: (sp, t, F) => { const s = sp.k * LEN, on = (a, b, c, d) => smooth(a, b, s) * (1 - smooth(c, d, s)), sh = on(.1, .3, 1.25, 1.6), st = on(1.45, 2.0, 3.0, 3.35), cr = on(3.05, 3.4, 3.62, 3.8), fl = on(3.6, 3.8, 5.75, 6.05), pr = smooth(6.2, 6.6, s) * (1 - smooth(7.6, 8, s)), up = smooth(3.7, 4.5, s) * (1 - smooth(5.35, 6.05, s));
      F.shk = sh; F.puff = .9 * sh + .25 * st + .55 * pr; F.wing = Math.max(.35 * sh, s > 1.35 ? 1 - .3 * smooth(6.3, 6.7, s) - .7 * smooth(7.5, 7.95, s) : 0); F.flap = 1.15 * fl; F.crouch = .4 * sh + 1.1 * cr + .5 * on(6.02, 6.1, 6.15, 6.4); F.pitch = -.3 * st - .26 * fl - .16 * pr; F.headPit = .25 * sh - .4 * st + .2 * cr - .1 * fl - .3 * pr; F.headTilt = pr * Math.sin(t * 2.4) * .12; F.eyeShut = sh + .9 * on(1.6, 2, 2.7, 3); F.tailUp = .2 + .3 * sh + .75 * st + .55 * fl + .8 * pr; F.beakOpen = .7 * on(1.9, 2.1, 2.5, 2.8) + .5 * on(6.7, 6.8, 7, 7.2); F.hopY = up * (1.15 / Math.max(1, o.sz) + .035 * Math.sin(t * 9 - 1.2)); F.look = s > 6.1; return F; } };
})();
