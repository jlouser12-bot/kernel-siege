/* lighter.js: less work for the same picture (HELD.lighter).
   three.js worked out the place of every one of about 3,800 things again on every frame, hidden or not. Hidden things are
   passed over until they are shown (they are placed in the same frame, before it is drawn), and so are the batches of plants
   and trees that hang in the world itself and never move. No save data, no text, no shapes, no shaders. Test: window.NO_STILL = 1. */
const Lighter = (() => {
  if (!(window.HELD && HELD.lighter)) return null;
  let scanIn = 0, n = 0, beat = 0;
  function scan() { n = 0; for (const c of scene.children) if (c.isInstancedMesh && !c.children.length) { const e = c.matrixWorld.elements, p = c.position, s = c.scale; c.still = c.instanceMatrix.usage === T.StaticDrawUsage && p.x === 0 && p.y === 0 && p.z === 0 && s.x === 1 && s.y === 1 && s.z === 1 && c.quaternion.w === 1 && e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0; if (c.still) n++; } }
  tick.push(() => { if (CULL.ran && scanIn-- <= 0) { scanIn = 180; scan(); } });
  const all = scene.updateMatrixWorld;
  scene.updateMatrixWorld = function (f) { if (window.NO_STILL || beat++ < 60 || beat % 60 === 0) return all.call(this, f); /* once a second everything, hidden too */ if (this.matrixAutoUpdate) this.updateMatrix(); this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false;
    const l = this.children; for (let i = 0; i < l.length; i++) { const o = l[i]; if (o.visible === false) continue; if (o.still === true) { const p = o.position; if (p.x === 0 && p.y === 0 && p.z === 0 && o.scale.x === 1 && o.quaternion.w === 1) continue; } o.updateMatrixWorld(true); } };
  return { get still() { return n; } };
})();
