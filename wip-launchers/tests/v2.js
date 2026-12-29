const o = {}; const R = {};
for (const k in ISLES) { const i = ISLES[k], r = (i.R || i.r || 12) + 4; let hi = -1e9, lo = 1e9; for (let x = -r; x <= r; x += .5) for (let z = -r; z <= r; z += .5) { if (Math.hypot(x, z) > r) continue; const g = groundAt(i.x + x, i.z + z, i.y + 12); if (g > i.y - 8) { hi = Math.max(hi, g); lo = Math.min(lo, g); } } R[k] = [+lo.toFixed(1), +hi.toFixed(1)]; }
o.R = R; const ks = Object.keys(R).filter(k => !/wreck/.test(k)); const out = [];
for (const up of [10, 16]) for (const a of ks) for (const b of ks) if (a !== b && R[b][0] > R[a][1] - 0 && R[b][0] <= R[a][1] + up && ISLES[b].y > ISLES[a].y + 3) out.push(`${up}: ${a}>${b} needs ${(R[b][0] - R[a][1]).toFixed(1)}`);
o.reach = out; o.wreck = ['wreck1','wreck2','wreck3','wreck4'].map(k => R[k]); return o;
