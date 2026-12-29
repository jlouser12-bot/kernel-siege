tap(0); run(.5); tap(0); run(3); const out = [];
for (const [ax, az] of [[14, 6], [-10, 4], [4, 10], [0, 4]]) { hero.pos.set(main.x + ax, groundAt(main.x + ax, main.z + az, 500), main.z + az); hero.grounded = true; run(.4); const p = hero.pos; let r = '';
 for (let i = 0; i < 12; i++) { const yaw = i * .52, x = p.x + Math.sin(yaw) * 1.7, z = p.z + Math.cos(yaw) * 1.7, y = groundAt(x, z, p.y + 1.2); let why = ''; if (!hero.grounded) why += 'g'; if (!(y > -1e3)) why += 'n'; if (Math.abs(y - p.y) >= 1) why += 'h';
  for (let j = 0; j < 6; j++) { const h = groundAt(x + Math.cos(j * 1.05) * .7, z + Math.sin(j * 1.05) * .7, p.y + 1.2); if (h < -1e3 || Math.abs(h - y) > .6) { why += 's'; break; } }
  for (const s of stations) if (!s.hidden?.() && Math.hypot(s.x - x, s.z - z) < Math.min(s.r, 2.2) && Math.abs((s.y ?? y) - y) < 4) { why += 'S:' + s.id; break; }
  for (const c of colliders) if (c.y1 > y && c.y0 < y + 2 && Math.hypot(c.x - x, c.z - z) < c.r + .9) { why += 'C' + c.r.toFixed(1) + '@' + Math.hypot(c.x - x, c.z - z).toFixed(1) + '/' + c.y0.toFixed(0) + ':' + c.y1.toFixed(0); break; }
  r += (why || 'ok') + ' '; } out.push(r + ' grounded=' + hero.grounded + ' y=' + p.y.toFixed(1)); } return out;
