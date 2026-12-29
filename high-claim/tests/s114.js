const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
const before = JSON.stringify(S.up); const v = {}; for (const t of TRACKS) v[t.id] = trackView(t.id).filter(x => x.state !== 'owned').map(x => x.u.id + ':' + x.state[0]).join(' ');
UI.open('catalog'); UI.tab = 0; UI.build && 0; renderFrame(); await new Promise(r => setTimeout(r, 900)); await shot('cat_choice');
return { errs, same: before === JSON.stringify(S.up), owned: Object.keys(S.up).join(','), v, pos: [hero.pos.x | 0, hero.pos.y | 0, hero.pos.z | 0] };
