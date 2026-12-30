const r = {}; state.play || start(); run(.5);
for (const k of ['main', 'spire', 'reef2', 'belt1', 'crest3', 'crestw4', 'frost2', 'frostl3', 'ruin1', 'ember2', 'quiet1']) { const i = ISLES[k]; if (!i) { r[k] = 'none'; continue; } hero.pos.set(i.x, i.y + .5, i.z); hero.grounded = true; r[k] = Sound.findSky(); }
const low = Object.keys(ISLES).filter(k => k.startsWith('ruin')).sort((a, b) => ISLES[a].y - ISLES[b].y)[0]; { const i = ISLES[low]; hero.pos.set(i.x, i.y + .5, i.z); r['lowest ' + low + ' y' + Math.round(i.y)] = Sound.findSky(); }
return r;
