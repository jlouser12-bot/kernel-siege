 







const Journey = (() => {
  if (!(window.HELD && HELD.journey)) return null;
  const FIRST = { cable7: 'frost1', cable9: 'ruin1', cable11: 'ember1', cable13: 'quiet1' }, SECS = 8;
  const been = k => !!(S.proj && S.proj.been && S.proj.been[k]) || Object.keys(S.seen).some(q => q.startsWith(k.slice(0, -1)) && /\d/.test(q)) || !!S.seen['arrive' + ({ ruin1: 6, ember1: 7 })[k]];
  let ride = null, first = false, push = 0;
   
  function pace(z, c, len, dt, stick) {
    if (z !== ride) { ride = z; push = 0; first = z.dir > 0 && FIRST[c.stat] && z.t < .1 && !been(FIRST[c.stat]); }
    if (!first) return 1;
    push = clamp(push + (stick < -.5 ? dt / .4 : -dt / .8));
    const full = Math.max(15, len / 6) * (ST.trolley ? 1.8 : 1), avg = len / SECS / full, u = z.t, slow = avg * (.78 + 1.1 * (1 - smooth(0, .22, u)) + .25 * smooth(.45, .75, u) * (1 - smooth(.86, 1, u))), k = Math.min(1, lerp(slow, 1, push));
    if (typeof LineRide !== 'undefined' && LineRide) LineRide.R.dur = len / (full * k);
    return ST.trolley ? k * 1.8 - .8 : k;  
  }
   
  const step = e => { if (!first) return 1.2; const x = e.x + Math.sin(hero.yaw) * 2.7, z = e.z + Math.cos(hero.yaw) * 2.7, g = groundAt(x, z, e.y + 1); return g > -1e3 && Math.abs(g - (e.y - 3.2)) < 1.5 && !colliders.some(c => g < c.y1 && g > c.y0 - 1 && Math.hypot(c.x - x, c.z - z) < c.r + .6) ? 2.7 : 1.2; };
   
  const gone = []; { const M = new T.Matrix4(), hit = o => cables.some(c => [c.A, c.B].some(p => p && Math.hypot(o.x - p.x, o.z - p.z) < 3 && Math.abs(o.y - p.y) < 7));
    for (const l of [lists.t0, lists.t1, lists.t2]) for (const o of l) if (o.y > 60 && hit(o)) gone.push(o);  
    if (gone.length) { scene.updateMatrixWorld(true); const p = V3();
      scene.traverse(q => { if (!q.isInstancedMesh || q.material !== MAT.leaf) return; let any = false; for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, M); p.setFromMatrixPosition(M).applyMatrix4(q.matrixWorld); if (gone.some(o => Math.hypot(o.x - p.x, o.z - p.z) < .05 && Math.abs(o.y - p.y) < .5)) { M.makeScale(0, 0, 0).setPosition(p); q.setMatrixAt(i, M); any = true; } } if (any) q.instanceMatrix.needsUpdate = true; });
      for (const a of [canopies, colliders]) for (let i = a.length - 1; i >= 0; i--) { const c = a[i]; if (gone.some(o => Math.abs(o.x - c.x) < .001 && Math.abs(o.z - c.z) < .001)) a.splice(i, 1); } } }
  return { pace, step, gone, get first() { return first; } };
})();
