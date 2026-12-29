tap(0); run(.5); tap(0); run(1); const out = []; for (const c of cables) for (const [nm, q] of [['A', c.A], ['B', c.B]]) { let ok = 0; for (let i = 0; i < 8; i++) if (groundAt(q.x + Math.cos(i * .785) * 1.6, q.z + Math.sin(i * .785) * 1.6, q.y + 2) > -1000) ok++; if (ok < 7) out.push([c.stat, nm, ok]); }
for (const s of stations) { let ok = 0; for (let i = 0; i < 8; i++) if (groundAt(s.x + Math.cos(i * .785) * 1.2, s.z + Math.sin(i * .785) * 1.2, 500) > -1000) ok++; if (ok < 7) out.push(['st', s.id, s.name, ok]); }
return out;
