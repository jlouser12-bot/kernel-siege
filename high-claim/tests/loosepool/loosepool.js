/* loosepool.js: loose pieces that lie still on the ground are drawn together, one list per material.
   Every loose piece is a shape of its own (one draw, and one more in the shadow), and a piece that does not fit in the pack stays for the whole visit.
   Pieces that move, hop or are hidden are left alone; the piece itself stays in the scene and in `chunks`, only out of the camera's layer. Switch HELD.loosepool; window.NO_LOOSEPOOL = 1 goes back while playing. */
const loosePool = (() => {
  const LEAST = 3, FAR2 = 150 * 150, HIDE = 64, pools = {}, count = {}; let seen = 0, far = 0;
  if (!(window.HELD && window.HELD.loosepool) || typeof updateChunks !== 'function' || typeof chunks === 'undefined') return { on: false };
  const lies = c => c.rest && !c.debris && c.m.visible && c.m.parent === scene && !window.NO_LOOSEPOOL;
  const give1 = c => { c.lp = 0; if (c.m.layers.mask === HIDE) c.m.layers.mask = 1; };
  function pool(item, n) { let q = pools[item]; if (q && q.cap >= n) return q; const cap = Math.max(32, n * 2);
    if (q) { scene.remove(q.m); q.m.dispose(); }
    const m = new T.InstancedMesh(chunkGeo[item], MAT.prop, cap); m.castShadow = true; m.count = 0; m.visible = false; m.userData.noJoin = 1; m.name = 'loose:' + item; m.traverse = m.traverseVisible = () => { };
    scene.add(m); return pools[item] = { m, cap, n: 0 }; }
  function build() { for (const k in count) count[k] = 0; for (const c of chunks) if (lies(c)) count[c.item] = (count[c.item] || 0) + 1;
    for (const k in pools) pools[k].n = 0; seen = 0;
    for (const c of chunks) { if (!lies(c) || count[c.item] < LEAST) { if (c.lp) give1(c); c.lq = lies(c) ? 1 : 0; seen += c.lq; continue; }
      const q = pool(c.item, count[c.item]), p = c.m.position; c.lp = c.lq = 1; seen++; c.m.layers.mask = HIDE; if ((p.x - hero.pos.x) ** 2 + (p.z - hero.pos.z) ** 2 > FAR2) continue; /* under a pixel out there */
      c.m.updateMatrix(); q.m.setMatrixAt(q.n++, c.m.matrix); }
    for (const k in pools) { const q = pools[k]; q.m.count = q.n; q.m.visible = q.n > 0; if (q.n) { q.m.instanceMatrix.needsUpdate = true; q.m.computeBoundingSphere(); } } }
  const upd0 = updateChunks;
  updateChunks = function (dt) { upd0(dt); if (!chunks.length && !seen) return; let k = 0, dirty = false; for (const c of chunks) { const l = lies(c) ? 1 : 0; k += l; if (l !== (c.lq || 0)) dirty = true; }
    far += dt; if (far > 2) { far = 0; if (k) dirty = true; } if (dirty || k !== seen) build(); };
  return { on: true, get n() { let t = 0; for (const k in pools) t += pools[k].n; return t; }, pools, build };
})();
