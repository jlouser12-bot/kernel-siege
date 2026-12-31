/* softstep: taking hold of an ice face, sitting down in a chute, stepping into a sky ray he used to be 1 to 4 m further in one frame. (Cables have their own way, onfoot.js.) Now the picture of him runs over to the new
   place in a fifth of a second. Only the picture: where he is, how fast, what the buttons do is untouched. HELD softstep: 0 switches it off. */
const softstep = (() => {
  if (typeof hero === 'undefined' || (window.HELD && window.HELD.softstep === 0)) return null;
  const d = V3(), was = V3(), at = V3(), T = .2; let mode = -1, k = 1, seen = false;
  const now = () => state.ride ? 9 : state.zip ? 1 : state.frostMove ? 2 : state.rayRide ? 3 : state.falling || state.carry ? 8 : 0;
  const an = hero.animate;
  hero.animate = function (t, dt) {
    const r = an.apply(this, arguments), R = hero.root; if (!S || !(dt > 0)) return r; const m = now(); hero.torso.updateWorldMatrix(true, false); at.setFromMatrixPosition(hero.torso.matrixWorld); /* his chest, not his feet: hanging on a line his body hangs lower in the same place */
    if (m !== mode) { if (seen && state.play && m < 8 && mode < 8 && mode >= 0 && m !== 1 && mode !== 1) { d.subVectors(was, at); const l = d.length(); k = l > .35 && l < 5 ? 0 : 1; } mode = m; }
    if (k < 1 && m < 8) { k = Math.min(1, k + dt / T); const e = 1 - smooth(0, 1, k), c = hero.scarves && hero.scarves[0] && hero.scarves[0].m; R.position.addScaledVector(d, e); at.addScaledVector(d, e); if (c) { c.position.addScaledVector(d, e); c.updateMatrixWorld(true); } R.updateMatrixWorld(true); }
    else k = 1;
    was.copy(at); seen = true; return r; };
  return { get k() { return k; } };
})();
