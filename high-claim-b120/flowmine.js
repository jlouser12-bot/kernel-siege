/* ---------- from rock to rock without a stumble (brief 65, HELD.flowmine) ----------
   Own file, right after minefeel.js and before dig.js. It wraps findTarget, updateMining, updateChunks and readPad from the outside.
   Nothing here adds ore, speeds up a swing or moves him: it only decides which rock in reach a button that is STILL HELD goes on with,
   when the long cut of the prism pick rests while he walks to the next rock, and how loose pieces travel to him. No save keys. */
const FLOW = { reach: 1.5, cone: .25, ahead: 6, lag: .04, lagMax: .32, near: .62, sway: 5.5, beat: .1 };
const flowMine = window.HELD && HELD.flowmine ? (() => {
  const F = { on: false, sx: 0, sz: 0, push: false, rest: 0, turns: 0, rings: 0 }; let was = false, now = false, endAt = -9, clean = false, bs = 0, own = null;

  /* the stick as a direction on the ground */
  let hooked = false; const hook = () => { hooked = true; const read0 = readPad; readPad = function (dt) { const o = read0(dt); // main.js comes later in the page, so this is put in on the first frame
    const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + touch.mx + (o?.x || 0), z = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) + touch.my + (o?.y || 0), l = Math.hypot(x, z);
    F.push = l > .35; if (F.push) { const c = Math.cos(state.camYaw), s = Math.sin(state.camYaw); F.sx = (x * c + z * s) / l; F.sz = (z * c - x * s) / l; } return o; }; };

  const can = n => n.alive && n.mesh.visible && n.d.tier <= ST.pickTier && Math.abs(n.y - hero.pos.y) <= 2.2;
  /* with the button still held after a break: any rock in reach will do, also one behind him. While he pushes the stick, only a rock that lies that way. */
  const find0 = findTarget; findTarget = function () {
    const a = find0(); if (!F.on || !now || (a && can(a)) || packRoom() <= 0) return a;
    let b = null, best = 1e9; const fx = Math.sin(hero.yaw), fz = Math.cos(hero.yaw);
    for (const n of nodes) { if (!can(n)) continue; const dx = n.x - hero.pos.x, dz = n.z - hero.pos.z, l = Math.hypot(dx, dz) || .01, d = l - n.r; if (d > FLOW.reach) continue;
      if (F.push && (dx * F.sx + dz * F.sz) / l < FLOW.cone) continue; const k = d - (dx * fx + dz * fz) / l * .5 - (n === own ? 2 : 0); if (k < best) { best = k; b = n; } }
    if (b && b !== own) F.turns++; own = b; return b || (a && F.push ? null : a); };
  /* he is on his way to a rock just ahead: the beam of the prism pick would hold him to a crawl, so it waits until he is there or lets the stick go */
  const heading = () => { if (!F.push || !hero.grounded) return false; for (const n of nodes) { if (!can(n)) continue; const dx = n.x - hero.pos.x, dz = n.z - hero.pos.z, l = Math.hypot(dx, dz); if (l - n.r < FLOW.ahead && l > .1 && (dx * F.sx + dz * F.sz) / l > .9) return true; } return false; };

  const hit0 = hitNode; hitNode = function (n) { const alive = n && n.alive, x = n && n.x, y = n && n.y, z = n && n.z, sz = n && n.size, mine = now && n === mining.target; const r = hit0.apply(this, arguments);
    if (mine && alive) { if (!n.alive) { F.on = true; own = null; hero.squashV -= 1.5; } // the breaking blow goes a shade deeper into his knees
      if (clean) { clean = false; F.rings++; sfx('clink', 2.3, .3); if (typeof minefeel !== 'undefined' && minefeel && minefeel.chips) for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283; minefeel.chips.add(x + Math.sin(a) * .3, y + .9 * sz, z + Math.cos(a) * .3, .05, .4, Math.sin(a) * 2.2, 3 + Math.random() * 1.5, Math.cos(a) * 2.2, 14, WHITE, y); } } }
    return r; };
  const WHITE = C('#fff4dc');

  const mine0 = updateMining; updateMining = function (dt, want) { if (!hooked) hook();
    if (!want) { F.on = false; own = null; } else if (!was && (hero.swing > 1 - FLOW.beat / ST.swing * .8 || state.t - endAt < FLOW.beat)) clean = true; // pressed again just as the pick comes back up
    was = want; now = want; let go = want; if (F.on && want && !findTarget() && heading()) { go = false; F.rest += dt; }
    const s0 = hero.swing; now = go; let r; try { r = mine0(dt, go); } finally { now = false; } if (s0 > .6 && hero.swing < .3) endAt = state.t; if (!want && hero.swing === 0 && state.t - endAt > FLOW.beat) clean = false; return r; };

  /* ----- loose pieces come in one behind the other, each on its own small curve, and the notes climb while they do ----- */
  let line = 0, note = 0, noteAt = -9;
  const step0 = updateChunks; updateChunks = function (dt) {
    const p = hero.pos, room = packRoom() > 0 && !state.falling; if (line > 0) line = Math.max(0, line - dt);
    for (const c of chunks) { if (c.debris || c.fly || c.out) continue;
      if (c.fw === undefined) { if (c.age + dt <= .45) continue; c.fw = Math.min(line, FLOW.lagMax); line = Math.min(line + FLOW.lag, FLOW.lagMax + .1); c.fs = (chunks.length + Math.round(c.v.x * 7)) % 2 ? 1 : -1; }
      if (c.fw > 0) { const q = c.m.position, d = Math.hypot(p.x - q.x, p.z - q.z); if (!room || d > ST.magnet * FLOW.near) c.fw = 0; else { c.fw -= dt; c.age = .45 - dt - 1e-6; } } }
    const keep = sfx; sfx = function (k, pitch, v) { if (k !== 'pick' || pitch !== undefined) return keep.apply(this, arguments); note = state.t - noteAt < .35 ? Math.min(note + 1, 9) : 0; noteAt = state.t; return keep(k, 1 + note * .055, v); };
    try { step0(dt); } finally { sfx = keep; }
    if (room) for (const c of chunks) { if (c.debris || c.fly || c.out || c.rest || !(c.age > .45) || c.fs === undefined) continue; const q = c.m.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d > ST.magnet || d < .5) continue; const w = FLOW.sway * c.fs * Math.min(1, (d - .5) / 1.5) * dt; q.x += dz / d * w; q.z -= dx / d * w; } };
  updateChunks.told = step0.told;
  return F;
})() : null;
