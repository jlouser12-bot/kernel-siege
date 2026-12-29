const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; await new Promise(r => setTimeout(r, 1700));
const ids = UPGRADES.map(u => u.id).slice(0, 30); const go = async () => { for (const id of ids) Preview.get(id); let g = 0; const c0 = renderer.info.render.frame; for (let i = 0; i < 80 && Preview.queue.length; i++) { run(.02); renderFrame(); } return ids.filter(id => Preview.get(id).startsWith('data:image/png')).length; };
const made = await go(), hits1 = Preview.store.hits, keys = Object.keys(Preview.store.map).length, sigA = Preview.store.map[ids[3]].sig;
const first = ids.map(id => Preview.get(id)); Preview.forget(); const made2 = await go(), same = ids.filter((id, i) => Preview.get(id) === first[i]).length;
const all = UPGRADES.map(u => u.id); Preview.forget(); for (const id of all) Preview.get(id); for (let i = 0; i < 600 && Preview.queue.length; i++) { run(.02); renderFrame(); } const h0 = Preview.store.hits; Preview.forget(); for (const id of all) Preview.get(id); for (let i = 0; i < 600 && Preview.queue.length; i++) { run(.02); renderFrame(); }
return { errs, made, made2, same, hitsAfterSecond: hits1 + ' -> ' + Preview.store.hits, allIds: all.length, reusedOfAll: Preview.store.hits - h0, db: !!Preview.store.db };
