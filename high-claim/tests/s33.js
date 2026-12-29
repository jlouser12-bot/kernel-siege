tap(0); run(.5); tap(0); run(2.5); const bad = []; for (const c of cables) for (const q of [c.A, c.B]) { const g = groundAt(q.x, q.z, q.y + 5); if (Math.abs(g - (q.y - 3.2)) > .5) bad.push([c.stat, +g.toFixed(1), +q.y.toFixed(1)]); }
for (const s of stations) { const g = groundAt(s.x, s.z, 500); if (g < -1000) bad.push(['station', s.id]); }
for (const n of nodes) if (groundAt(n.x, n.z, 500) < -1000) bad.push(['node', n.id]);
// nodes too close to cable posts or each other
const close = []; for (const c of cables) for (const q of [c.A, c.B]) for (const n of nodes) if (Math.hypot(n.x - q.x, n.z - q.z) < 1.6) close.push([c.stat, n.id]);
for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (Math.abs(nodes[i].y - nodes[j].y) < 5 && Math.hypot(nodes[i].x - nodes[j].x, nodes[i].z - nodes[j].z) < 1.5) close.push([nodes[i].id, nodes[j].id]);
return { bad, close, n: nodes.length, expect: NODES.length };
