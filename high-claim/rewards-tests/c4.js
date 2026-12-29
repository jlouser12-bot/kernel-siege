const out = []; const flat = (x, z) => { const h = groundAt(x, z, 99); if (h < -1e3) return 9; return Math.max(...[[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].map(([u, v]) => Math.abs(groundAt(x + u, z + v, h + 2) - h))); };
let grid = '';
for (let lz = -2; lz <= 24; lz += 1.5) { let row = ''; for (let lx = -12; lx <= 18; lx += 1.5) { const x = main.x + lx, z = main.z + lz, f = flat(x, z) < .4, c = colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.6), s = stations.some(s => Math.hypot(s.x - x, s.z - z) < 2.8), n = nodes.some(n => Math.hypot(n.x - x, n.z - z) < 2.6); row += !f ? '^' : c ? 'T' : s ? 'S' : n ? 'o' : '.'; } grid += row + '\n'; }
console.log(grid); return 0;
