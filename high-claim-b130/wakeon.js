 




(() => {
  if (!(window.HELD && window.HELD.nolockfar) || typeof startGame !== 'function') return;
  const DROP = 14, FAR = 80, UP = 26;
  const isles = () => { const s = new Set(typeof ISLES !== 'undefined' ? Object.values(ISLES) : []); for (const L of [typeof L6 !== 'undefined' && L6, typeof L7 !== 'undefined' && L7, window.SH]) if (L && L.isles) for (const i of Object.values(L.isles)) s.add(i); return [...s].filter(i => i && typeof i.local === 'function' && i.R > 0); };
  const clear = (x, y, z) => !colliders.some(c => Math.hypot(c.x - x, c.z - z) < (c.r || 0) + .7 && c.y0 < y + 1.8 && c.y1 > y + .2);
   
  function spot(i, px, pz) {
    const a0 = Math.atan2(pz - i.z, px - i.x);
    for (let r = Math.max(0, i.R - 4); r > -1; r -= 1) for (const da of [0, .35, -.35, .7, -.7, 1.1, -1.1]) {
      const lx = Math.cos(a0 + da) * Math.max(0, r), lz = Math.sin(a0 + da) * Math.max(0, r), h = i.local(lx, lz); if (h < -100) continue;
      if ([[3, 0], [-3, 0], [0, 3], [0, -3], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => Math.abs(i.local(lx + u, lz + v) - h) > (Math.abs(u + v) > 1 ? 1.8 : .7))) continue;
      const x = i.x + lx, z = i.z + lz, y = i.y + h, g = groundAt(x, z, y + 1.5); if (Math.abs(g - y) > .5 || !clear(x, y, z)) continue; return V3(x, g, z); }
    return null;
  }
  const s0 = startGame;
  startGame = function (save) {
    const p = save && Array.isArray(save.pos) && save.pos.length === 3 && save.pos.every(Number.isFinite) ? [...save.pos] : null, r = s0.apply(this, arguments);
    try {
      if (!p || (S.town && S.town.on) || Math.hypot(hero.pos.x - p[0], hero.pos.z - p[2]) < 2 && Math.abs(hero.pos.y - p[1]) < DROP) return r;
      const L = isles().map(i => { const y = i.y + Math.max(-9, i.local(0, 0)); return { i, d: Math.max(0, Math.hypot(i.x - p[0], i.z - p[2]) - i.R), dy: Math.abs(y - p[1]) }; }).filter(q => q.d < FAR && q.dy < UP).sort((a, b) => a.d + 2 * a.dy - b.d - 2 * b.dy);
      let to = null; for (const q of L.slice(0, 6)) if ((to = spot(q.i, p[0], p[2]))) break;
      if (!to && typeof campKeep !== 'undefined' && campKeep) { safe.set(p[0], p[1], p[2]); const w = campKeep.wake(); to = w && w.p; }
      if (!to) { safe.copy(hero.pos); return r; }
      hero.pos.copy(to); hero.vel.set(0, 0, 0); hero.grounded = true; safe.copy(to); look.copy(to);
    } catch (e) { safe.copy(hero.pos); }
    return r;
  };
})();
