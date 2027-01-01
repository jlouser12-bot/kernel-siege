 

const loosekeep = (() => {
  if (!(window.HELD && window.HELD.loosekeep) || typeof chunks === 'undefined' || typeof spawnChunk !== 'function') return { on: false };
  const MOST = 90, o = { on: true, back: 0 }; let seen = null, key = '';
  const lies = c => !c.debris && !c.fly && !c.out && c.rest, r1 = v => Math.round(v * 100) / 100;
  function restore() { const list = Array.isArray(S.loose) ? S.loose.slice(-MOST) : []; o.back = 0;
    for (const e of list) { if (!Array.isArray(e) || !ITEMS[e[0]] || !chunkGeo[e[0]] || !e.slice(1, 4).every(v => typeof v === 'number' && isFinite(v))) continue;
      const g = groundAt(e[1], e[3], e[2] + 1.5); if (g < e[2] - 6) { give(S.stock, e[0]); o.back++; continue; }  
      spawnChunk(e[0], e[1], e[2], e[3]); const c = chunks[chunks.length - 1]; c.m.position.set(e[1], g + .1, e[3]); c.v.set(0, 0, 0); c.rest = true; c.age = 1; o.back++; } }
  const clear = () => { for (let i = chunks.length - 1; i >= 0; i--) if (!chunks[i].debris) { scene.remove(chunks[i].m); chunks.splice(i, 1); } };
  const sync = () => { if (!S || !state.play) return;
    if (seen !== S) { if (seen) clear(); seen = S; key = ''; restore(); }  
    let n = 0, h = 0; for (const c of chunks) if (lies(c)) { n++; h += c.m.position.x * 3 + c.m.position.z + c.m.position.y * 7; } const k = n + ':' + h.toFixed(1); if (k === key) return; key = k;
    if (n) S.loose = chunks.filter(lies).slice(-MOST).map(c => [c.item, r1(c.m.position.x), r1(c.m.position.y), r1(c.m.position.z)]); else delete S.loose; Save.dirty = true; };
  tick.push(sync); const upd = updateChunks; updateChunks = function (dt) { upd(dt); sync(); }; updateChunks.told = upd.told;  
  return o;
})();
