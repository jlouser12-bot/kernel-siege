 




const WallCam = (() => {
  if (!(window.HELD && HELD.wallcam)) return null;
  const o = { on: 1, op: 0, oy: 0, tp: 0, ty: 0, hold: 0, off: 0, vy: 0, n: 0, v: 0, vs: 0, walkT: 0, y0: null }, near = [], leaf = [], thin = []; let at = V3(0, -9999, 0), age = 9; const NEED = 4.3, UPS = [.22, .42, .62, .82, 1.02], SIDE = [0, .28, -.28, .62, -.62];
  const active = () => o.on && state.play && !state.panel && !state.ride && !state.zip && !state.skiff && !state.launch && !state.falling && (hero.glide || 0) < .2 && !(hero.dive > .1) && !(typeof LineRide !== 'undefined' && LineRide && LineRide.on);
  function gather() { at.copy(look); age = 0; near.length = leaf.length = thin.length = 0; const R = state.dist + 2.5; for (const c of colliders) if (c.y1 > look.y - 1 && c.y0 < look.y + 9 && Math.hypot(c.x - look.x, c.z - look.z) < R + c.r) (c.r > .9 ? near : thin).push(c); for (const c of canopies) if (Math.hypot(c.x - look.x, c.z - look.z) < R + c.r && !(typeof SeeThru !== 'undefined' && SeeThru && SeeThru.leaf(c))) leaf.push(c); }
   
  function free(yaw, pit, D) { const cp = Math.cos(pit), dx = Math.sin(yaw) * cp, dz = Math.cos(yaw) * cp, dy = Math.sin(pit); for (let d = 1; d <= D; d += .35) { const x = look.x + dx * d, y = look.y + 1.55 + dy * d, z = look.z + dz * d; for (const c of near) if (y > c.y0 && y < c.y1 + .15 && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + .4) ** 2) return d - .4; for (const c of leaf) if ((x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2 < c.r * c.r) return d - .4; } return D; }
   
  function post(yaw, pit, d) { const cp = Math.cos(pit), x = look.x + Math.sin(yaw) * cp * d, y = look.y + 1.55 + Math.sin(pit) * d, z = look.z + Math.cos(yaw) * cp * d; for (const c of thin) if (y > c.y0 && y < c.y1 && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + .9) ** 2) return true; return false; }
  function step(dt) { const y = state.camYaw, p = state.camPitch; { const v = o.y0 === null || dt < 1e-4 ? 0 : Math.atan2(Math.sin(y - o.y0), Math.cos(y - o.y0)) / dt; o.y0 = y; o.vy += (clamp(v, -4, 4) - o.vy) * (1 - Math.exp(-12 * dt)); }
    const push = typeof camV !== 'undefined' ? Math.abs(camV.y) : 0; o.off = push > .25 ? .9 : Math.max(0, o.off - dt); age += dt; if (age > .5 || Math.abs(at.x - look.x) + Math.abs(at.z - look.z) + Math.abs(at.y - look.y) > 1) gather();
    let tp = 0, ty = 0; o.walkT = Math.hypot(hero.vel.x, hero.vel.z) > 1 ? 1.2 : Math.max(0, o.walkT - dt); const walk = o.walkT > 0, D = state.dist, need = Math.min(D, walk ? 3.1 : NEED);
    if (active() && p > -.12 && o.off <= 0 && (near.length || leaf.length)) if (o.n = (o.n + 1) % 3) { tp = o.tp; ty = o.ty; o.hold -= dt; } else { const a1 = o.vy * .16, a2 = o.vy * .34, fr = (dy, q) => Math.min(free(y + dy, q, D), Math.abs(a1) > .03 ? free(y + dy + a1, q, D) : D, Math.abs(a2) > .06 ? free(y + dy + a2, q, D) : D);
      if (fr(0, p) < need) { if (walk && o.tp > .1 && o.tp < .45 && fr(o.ty, Math.min(1.25, p + o.tp)) >= need) { tp = o.tp; ty = o.ty; o.hold = 7; } else { let best = 1e9, most = 0; for (const u of UPS) { if (walk && u !== .42) continue;   const q = Math.min(1.25, p + u); for (const s of SIDE) { if (walk && Math.abs(s) > .3) continue;   const f = fr(s, q), c = u + Math.abs(s) * 1.5 - (Math.abs(u - o.tp) < .05 && s === o.ty ? .12 : 0) + (f < need ? 20 - f * 3 : 0) + (thin.length && post(y + s, q, f) ? .45 : 0); if (c < best) { best = c; tp = q - p; ty = s; most = f; } } if (best < u) break; } if (most < 2) tp = Math.min(tp, .4); if (walk && o.hold > 0) tp = Math.max(tp, Math.min(.42, o.tp)); o.hold = walk ? 7 : .6; } }
      else if ((o.hold -= dt) > 0) { tp = o.tp; ty = o.ty; } }
    else o.hold = 0;
    o.tp = tp; o.ty = ty;  
    const go = (x, v, t, k, top) => { const a = clamp((t - x) * k * k - 2 * k * v, -9, 9); v = clamp(v + a * dt, -top, top); return [x + v * dt, v]; }; const up = tp > o.op, off = !active(), k = up ? 6.5 : off ? 5 : o.off > 0 ? 6 : 2;
    [o.op, o.v] = go(o.op, o.v, tp, k, up ? 1.5 : off ? 1.1 : o.off > 0 ? 1.6 : .45); [o.oy, o.vs] = go(o.oy, o.vs, ty, ty || off ? 5 : 2, ty || off ? 1.3 : .5); if (!tp && Math.abs(o.op) < .002) o.op = o.v = 0; if (!ty && Math.abs(o.oy) < .002) o.oy = o.vs = 0; }
  const mc = moveCamera; moveCamera = function (dt, t) { try { if (!state.panel) step(dt);   } catch (e) { o.on = 0; o.op = o.oy = o.v = o.vs = 0; console.error('wallcam', e); } if (!o.op && !o.oy || !o.on || state.blend < 1) { if (state.blend < 1) o.op = o.oy = o.v = o.vs = 0; return mc(dt, t); }  
    const y = state.camYaw, p = state.camPitch; state.camYaw = y + o.oy; state.camPitch = p + o.op; try { return mc(dt, t); } finally { state.camYaw = y; state.camPitch = p; } };
  o.free = free; return o;
})();
