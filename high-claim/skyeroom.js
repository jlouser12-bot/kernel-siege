 



window.skyeroom = (() => {
  const st = { side: 1, a: 1.35, w: 1.35, k: 1, k1: 1, t: 0, ok: 0, held: null, last: null, px: 0, pz: 0, stuck: 0, keep: 0, wx: 0, wz: 0, wn: 0, pass: 0 }, out = { x: 0, z: 0, held: 0 }, V = { x: 0, z: 0 };
  const PL = [[1.35, 1], [1.05, 1], [1.65, 1], [1.35, 1.5], [.75, 1.2], [1, 1.6], [1.75, 1.7], [.6, 1.9]];  
  const wrap_ = a => Math.atan2(Math.sin(a), Math.cos(a)), reach = sc => .62 * sc + 1.05, body = sc => .4 * sc + .45;
  const view = p => { const dx = p.x - camera.position.x, dz = p.z - camera.position.z; return dx * dx + dz * dz > .04 ? Math.atan2(dx, dz) : state.camYaw + Math.PI; };
  function free(x, z, p, sc, air) {
    const e = .22 * sc;
    if (!air) for (const [i, k] of [[0, 0], [e, 0], [-e, 0], [0, e], [0, -e]]) { const y = groundAt(x + i, z + k, p.y + 1.3); if (y < -1e3 || Math.abs(y - p.y) > 1.5) return false; }
    for (const c of colliders) if (p.y + (air ? 1.4 : .4) < c.y1 && p.y + .4 > c.y0 - 1 && Math.hypot(c.x - x, c.z - z) < c.r + (air ? .5 : .24) * sc) return false;
    const m = typeof mining !== 'undefined' && mining.target; if (!m) return true; if (Math.hypot(m.x - x, m.z - z) < m.r + .3 * sc + .4) return false;
    const cx = camera.position.x, cz = camera.position.z, ex = m.x - cx, ez = m.z - cz, L = ex * ex + ez * ez || 1, u = ((x - cx) * ex + (z - cz) * ez) / L; return u < 0 || u > 1 || Math.hypot(x - cx - ex * u, z - cz - ez * u) > m.r * .7 * u + .35 * sc; }  
   
  function clear(x, z, p, sc) { const v = view(p), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = Math.abs(wrap_(Math.atan2(dx, dz) - v)), side = Math.sin(a) * d; if (d < reach(sc) * .78) return false; if (a > 1.9) return false; if (side < .3 * sc + .5) return false; return true; }
   
  function place(p, sc, dt, air, pos) {
    if (pos && !air) { const q = st.held || st.last; if (q && Math.hypot(q.x - pos.x, q.z - pos.z) > .8 && Math.hypot(pos.x - st.px, pos.z - st.pz) < .25 * dt) st.stuck += dt; else st.stuck = Math.max(0, st.stuck - dt * 2); st.px = pos.x; st.pz = pos.z;
      if (st.stuck > .45) { st.stuck = 0; st.held = null; st.t = 0; st.side = -Math.sign(st.w) || 1; st.w = st.side * 1.35; st.k = 1; st.keep = 3; } }   st.keep = Math.max(0, st.keep - dt);
    const r = reach(sc) + (air ? .55 : 0), v = view(p), moving = air || Math.hypot(hero.vel.x, hero.vel.z) > .8 || !hero.grounded; out.held = 0;
    if (!moving && st.held) { const h = st.held; if (Math.hypot(h.x - p.x, h.z - p.z) < r * 2 + .5 && clear(h.x, h.z, p, sc) && ((st.t -= dt) > 0 || (st.t = .4, free(h.x, h.z, p, sc)))) { out.x = h.x; out.z = h.z; out.held = 1; return out; } st.held = null; st.t = 0; }
    if ((st.t -= dt) <= 0) { st.t = .2; const at = (a, k = 1) => free(p.x + Math.sin(v + a) * r * k, p.z + Math.cos(v + a) * r * k, p, sc, air); let s = st.side; if (pos && !moving && !st.keep) { const now = wrap_(Math.atan2(pos.x - p.x, pos.z - p.z) - v); if (Math.abs(now) > .3 && Math.abs(now) < 2.9) s = Math.sign(now); }
      st.ok = 0; if (Math.sign(st.w) === s && at(st.w, st.k)) st.ok = 1; else for (const [a, k] of PL) { if (at(s * a, k)) { st.w = s * a; st.k = k; st.ok = 1; break; } if (at(-s * a, k)) { st.w = -s * a; st.k = k; st.ok = 1; break; } } st.side = Math.sign(st.w) || 1; }
     
    st.a += Math.max(-dt * 2.6, Math.min(dt * 2.6, st.w - st.a)); st.k1 += Math.max(-dt, Math.min(dt, st.k - st.k1)); const a = st.a, rr = r * st.k1; out.x = p.x + Math.sin(v + a) * rr; out.z = p.z + Math.cos(v + a) * rr; out.ok = st.ok; st.last = { x: out.x, z: out.z }; if (!moving && st.ok && Math.abs(st.a - st.w) < .01) { st.held = { x: out.x, z: out.z }; st.t = .4; } return out; }
   
  function round(x, z, p, sc, tx, tz, y, px, pz) { V.x = x; V.z = z; if (st.pass > 0) { st.pass--; return V; } if (++st.wn >= 60) {   if (Math.hypot(px - st.wx, pz - st.wz) < .3 && Math.hypot(tx - px, tz - pz) > 1) st.pass = 45; st.wx = px; st.wz = pz; st.wn = 0; } const R = body(sc), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d >= R || Math.abs(y - p.y) > 1.6) return V; const a = Math.atan2(dx, dz), b = wrap_(Math.atan2(tx - p.x, tz - p.z) - a), v = wrap_(view(p) - a), dir = Math.abs(b) > 2.2 ? Math.sign(v) || 1 : Math.sign(b) || 1, n = a + dir * Math.min(Math.abs(b), .035), q = Math.min(R, Math.max(d, Math.hypot(px - p.x, pz - p.z)) + .06); V.x = p.x + Math.sin(n) * q; V.z = p.z + Math.cos(n) * q; return V; }
   
  function glad(p, sc, t) { const a = view(p) + Math.sin(t * 2.6) * 1.2, r = body(sc) + .45; out.x = p.x + Math.sin(a) * r; out.z = p.z + Math.cos(a) * r; return out; }
   
  function aside(x, z, p, sc) { const v = view(p), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = wrap_(Math.atan2(dx, dz) - v); V.x = x; V.z = z; const w = body(sc) + .55, b = d > .1 ? Math.PI - Math.asin(Math.min(1, w / Math.max(d, w))) : 0; if (Math.abs(a) > b) { const n = v + (Math.sign(a) || 1) * b, q = Math.max(d, w); V.x = p.x + Math.sin(n) * q; V.z = p.z + Math.cos(n) * q; } return V; }
  return { place, glad, aside, round, reach, body, clear, st, reset() { st.held = null; } };
})();
