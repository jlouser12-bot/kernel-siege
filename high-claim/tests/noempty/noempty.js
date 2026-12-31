/* noempty.js: a list of things with nothing in it (no pears on the trees, no sparks in the air) still had its whole paint set up for every frame.
   Each such list goes through once, so its paint and its shape are ready when it fills, and is then passed over until it holds something.
   After a lost picture every list goes through once again. Switch HELD.noempty; window.NO_NOEMPTY = 1 goes back while playing. */
const NoEmpty = (() => {
  if (!(window.HELD && window.HELD.noempty)) return { on: false, skipped: 0 };
  const draw0 = renderer.renderBufferDirect, me = { on: true, skipped: 0 }; let ready = new WeakMap(), gl = renderer.getContext();
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    if (object.isInstancedMesh === true && object.count === 0 && !window.NO_NOEMPTY) {
      const now = renderer.getContext(); if (now !== gl) { gl = now; ready = new WeakMap(); }
      let s = ready.get(object); if (s === undefined) ready.set(object, s = new Set());
      const id = material.id + '/' + material.version + '/' + geometry.id; if (s.has(id)) { me.skipped++; return; } s.add(id); }
    return draw0.call(this, camera, scene, geometry, material, object, group); };
  return me;
})();
