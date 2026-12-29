const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(2);
const rows = []; for (const id in ISLES) { const i = ISLES[id]; let mx = -1e9, mn = 1e9; for (let a = 0; a < 6.283; a += .1) for (let r = 0; r <= 1; r += .05) { const d = i.outline(a) * r, h = i.local(Math.cos(a) * d, Math.sin(a) * d); if (h > -100) { mx = Math.max(mx, h); if (r > .7) mn = Math.min(mn, h); } }
  const bs = i.group.children[0].geometry.boundingBox || (i.group.children[0].geometry.computeBoundingBox(), i.group.children[0].geometry.boundingBox);
  rows.push([id, Math.round(i.x), Math.round(i.y), Math.round(i.z), Math.round(i.R), +(i.y + mx).toFixed(1), +(i.y + mn).toFixed(1), +(i.y + bs.min.y).toFixed(1)].join(' ')); }
console.log(rows.join('\n')); return { errs, up: Object.keys(S.up).length, g: typeof grapple, cat: UPGRADES.filter(u => u.id.startsWith('f_gr')).map(u => u.id) };
