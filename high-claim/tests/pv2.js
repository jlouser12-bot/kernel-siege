tap(0); run(.3); tap(0); run(3); setLevel(0, 1); state.auto = false; for (let i = 0; i < 6; i++) renderFrame();
const ids = UPGRADES.map(u => u.id).slice(0, 40), t0 = performance.now(); let blank = 0; for (const id of ids) if (Preview.get(id).startsWith('data:image/gif')) blank++; const ms = Math.round(performance.now() - t0);
const im = document.createElement('img'); im.dataset.pv = ids[5]; document.body.appendChild(im);
await new Promise(r => setTimeout(r, 4000)); let ready = 0; for (const id of ids) if (Preview.get(id).startsWith('data:image/png')) ready++;
return { ms, blank, pendingAfter: Preview.pending(), ready, imgFilled: im.src.startsWith('data:image/png') };
