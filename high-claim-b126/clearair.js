 




const clearair = (() => {
  if (!(window.HELD && HELD.clearair) || typeof airship === 'undefined') return null;
  const birds = []; scene.children.forEach(g => { if (g.isGroup && g.children.length === 3 && g.children.every(c => c.isMesh) && g.children[1].geometry.attributes.position.count < 20) birds.push({ g, o: V3() }); });
  const a = V3(), b = V3(), d = V3(), LOWB = .6, TOPB = 10.4, GAP = 4.6, NA = 72;  
  let up = 0, vy = 0, side = 0, err = 0, mapIn = 0; const hi = new Float32Array(NA), lo = new Float32Array(NA);
  const flying = () => S && state.play && !state.panel && !hero.grounded && (hero.glide > .2 || state.ride || state.zip || Math.abs(hero.vel.y) > 1);
   
  function room() { hi.fill(13); lo.fill(-13); const put = (x, y0, y1, z, r) => { for (let i = 0; i < NA; i++) { const w = i / NA * 6.28319, h = Math.hypot(4 + Math.cos(w) * 58 - x, -6 + Math.sin(w) * 58 - z); if (h > r + 9) continue; if (y0 > 18) hi[i] = Math.min(hi[i], Math.max(0, y0 - 1 - 15 - TOPB)); else if (y1 < 17) lo[i] = Math.max(lo[i], Math.min(0, y1 + 1.5 - 15 + LOWB)); else hi[i] = lo[i] = 0; } };
    for (const k in ISLES) { const I = ISLES[k]; if (I.y < 60 && Math.hypot(I.x - 4, I.z + 6) - I.R < 72) put(I.x, I.y - I.R * .9, I.y + 9, I.z, I.R); }
    for (const c of cables) if (c.group.visible) { const n = Math.ceil(c.A.distanceTo(c.B) / 3); for (let i = 0; i <= n; i++) { b.lerpVectors(c.A, c.B, i / n); b.y -= Math.sin(i / n * Math.PI) * (c.sag || 0); if (b.y < 45 && Math.abs(Math.hypot(b.x - 4, b.z + 6) - 58) < 9) put(b.x, b.y, b.y, b.z, -3); } } }
  function ship(dt) {
    const p = airship.position, busy = typeof Merchant !== 'undefined' && Merchant && Merchant.leg; let want = 0;
    if (!busy && flying()) {
       
      const vx = hero.vel.x - ship.vx, vz = hero.vel.z - ship.vz, rx = hero.pos.x - p.x, rz = hero.pos.z - p.z, vv = vx * vx + vz * vz, t = clamp(-(rx * vx + rz * vz) / Math.max(vv, .5), 0, 6), m = Math.min(Math.hypot(rx + vx * t, rz + vz * t), Math.hypot(rx, rz), Math.hypot(camera.position.x - p.x, camera.position.z - p.z));
      const near = 1 - smooth(13, 19, m); if (near > 0) {
        if (!hi.on || state.t - mapIn > 30) { hi.on = 1; mapIn = state.t; room(); }
        const w = Math.atan2(p.z + 6, p.x - 4), at = Math.round(((w / 6.28319) % 1 + 1) * NA) % NA, H = hi[at], L = lo[at], y = hero.pos.y + .9 + clamp(hero.vel.y, -6, 4) * t - p.y, over = Math.max(0, y + GAP + LOWB), under = Math.min(0, y - GAP - TOPB);
        const canO = over <= H + .5, canU = under >= L - .5; if (!side || Math.abs(up) < .5) side = canO && (!canU || over <= -under) ? 1 : canU ? -1 : H - over > under - L ? 1 : -1;  
        want = clamp(side > 0 ? over : under, L, H) * near; } }
     
    const acc = clamp((want - up) * 1.6 - vy * 2.4, -7, 7); vy = clamp(vy + acc * dt, -6, 6); up += vy * dt; if (!want && Math.abs(up) < .01 && Math.abs(vy) < .01) { up = vy = 0; side = 0; }
    if (up) { p.y += up; airship.rotation.x -= clamp(vy * .016, -.09, .09); } }
  ship.vx = ship.vz = 0; let lx = 0, lz = 0;
  function bird(q, dt, on) { const g = q.g; let px = 0, py = 0, pz = 0;
    if (on) { a.copy(hero.pos); a.y += .9; d.subVectors(camera.position, a); const t = clamp(((g.position.x - a.x) * d.x + (g.position.y - a.y) * d.y + (g.position.z - a.z) * d.z) / Math.max(d.lengthSq(), .01)); b.copy(a).addScaledVector(d, t); b.subVectors(g.position, b); const L = b.length(), R = 9; 
      if (L < R) { const k = (R - L) * .7 / Math.max(L, .3); px = b.x * k; py = Math.abs(b.y) * k * .6 + (R - L) * .35; pz = b.z * k; } }
    const f = 1 - Math.exp(-7 * dt); q.o.x += (px - q.o.x) * f; q.o.y += (py - q.o.y) * f; q.o.z += (pz - q.o.z) * f; if (q.o.lengthSq() > 1e-5) g.position.add(q.o); }
  tick.push((t, dt) => { if (err || !(dt > 0)) return; try {
      const p = airship.position, x = p.x, z = p.z; if (Math.hypot(x - lx, z - lz) < 3) { ship.vx = lerp(ship.vx, (x - lx) / dt, .1); ship.vz = lerp(ship.vz, (z - lz) / dt, .1); } lx = x; lz = z;
      if (Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) > 170 && !up) return;  
      ship(dt); const on = flying(); for (const q of birds) bird(q, dt, on);
    } catch (e) { err = 1; console.warn('clearair', e); } });
  return { birds, hi, lo, room, get up() { return up; }, get err() { return err; } };
})();
