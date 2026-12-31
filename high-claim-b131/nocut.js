 




(() => {
  if (!(window.HELD && HELD.nocut)) return;
   
  const edge = x => x < .35 ? .47 + 1.03 * x : .83 - (x - .35) * .8, front = (p, top) => p.z + .25 - .31 * (p.y - top);
  const OVER = 5, GAP = .045;  
  hero.scarfKeep = (p, r, wind) => {
    const x = Math.abs(p.x); if (x > .5) return false; const top = edge(x), d = front(p, top);
    if (wind > 3.5 && r < 6) { if (d > .06) return false; const lim = Math.min(top + .05, .6 + r * .064); if (p.y >= lim) return false; p.y += (lim - p.y) * smooth(3.5, 7, wind); return true; }  
    if (wind > 3.5) { if (p.y > top + .02 || p.y < -.2 || r > 8 || Math.abs(d) > .05) return false; p.y = Math.min(top + .05, p.y + .06); return true; }
    if (r < OVER) { if (d < -.05) return false; const lim = Math.min(top + .045, .6 + r * .05); if (p.y >= lim) return false; p.y += (lim - p.y) * .6; return true; }  
    if (d < -GAP || d > .3 || p.y > top || p.y < -.62) return false; p.z -= d + GAP; return true; };
   
  const NC = window.NOCUT = { dive: -.6, z: 0 }, X = V3(1, 0, 0), q = new THREE.Quaternion(), v = V3(), base = hero.packPicks.map(m => { const L = V3(0, 0, .8 * m.scale.x); return { L, q: m.quaternion.clone(), at: L.clone().applyQuaternion(m.quaternion).add(m.position) }; }); let k0 = -1, lv = -1;
  tick.push(() => { const k = clamp(Math.max(hero.dive || 0, hero.soar || 0, (hero.glide || 0) * .7)), i = hero.pickLevel; if (i === lv && Math.abs(k - k0) < .004 && !NC.live) return; lv = i; k0 = k; const m = hero.packPicks[i], b = base[i]; if (!m || !b) return;
    m.quaternion.copy(q.setFromAxisAngle(X, .16 * (1 - k) + NC.dive * k)).multiply(b.q); v.copy(b.L).applyQuaternion(m.quaternion); m.position.copy(b.at).sub(v); m.position.x += .055 * (1 - k); m.position.z += .02 * (1 - k) + NC.z * k; });
})();
