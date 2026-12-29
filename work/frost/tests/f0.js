// islands exist, heights: report top of each frost road island
S.up.n_cable6 = 1; S.up.n_cable7 = 1; S.up.g_beacon2 = 1; computeStats();
const out = {};
for (const k of Object.keys(ISLES).filter(k => /^frost/.test(k))) { const i = ISLES[k]; let hi = -1e9, lo = 1e9; for (let a = 0; a < 6.28; a += .2) for (let r = 0; r < i.R * 1.2; r += .5) { const h = i.at(i.x + Math.cos(a) * r, i.z + Math.sin(a) * r); if (h > -1e3) { hi = Math.max(hi, h); lo = Math.min(lo, h); } } out[k] = [+(hi).toFixed(1), +lo.toFixed(1)]; }
{ const i = ISLES.ruin1; let lo = 1e9; for (let a = 0; a < 6.28; a += .1) for (let r = 0; r < i.R * 1.2; r += .5) { const h = i.at(i.x + Math.cos(a) * r, i.z + Math.sin(a) * r); if (h > -1e3) lo = Math.min(lo, h); } out.ruin1lo = lo; }
return out;
