 



const Lighter = (() => {
  if (!(window.HELD && HELD.lighter) || window.STILL) return null;  
  let scanIn = 0, n = 0, beat = 0;
  function scan() { n = 0; for (const c of scene.children) if (c.isInstancedMesh && !c.children.length) { const e = c.matrixWorld.elements, p = c.position, s = c.scale; c.still = c.instanceMatrix.usage === T.StaticDrawUsage && p.x === 0 && p.y === 0 && p.z === 0 && s.x === 1 && s.y === 1 && s.z === 1 && c.quaternion.w === 1 && e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0; if (c.still) n++; } }
  tick.push(() => { if (CULL.ran && scanIn-- <= 0) { scanIn = 180; scan(); } });
  const all = scene.updateMatrixWorld;
  scene.updateMatrixWorld = function (f) { if (window.NO_STILL || beat++ < 60 || beat % 60 === 0) return all.call(this, f);   if (this.matrixAutoUpdate) this.updateMatrix(); this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false;
    const l = this.children; for (let i = 0; i < l.length; i++) { const o = l[i]; if (o.visible === false) continue; if (o.still === true) { const p = o.position; if (p.x === 0 && p.y === 0 && p.z === 0 && o.scale.x === 1 && o.quaternion.w === 1) continue; } o.updateMatrixWorld(true); } };
  return { get still() { return n; } };
})();
