 



window.useHands = (() => {
  'use strict';
  if (!(window.HELD && HELD.usehands) || typeof gkit === 'undefined' || !gkit.late || typeof hero === 'undefined' || !hero.aR.low) return null;
  const UPPER = .28, FORE = .25, FAR = .52, UP = .13, HOLD = .3, END = .62, NOT = /^(linepost|zip|ride|cable)/;
  const o = { t: -1, x: 0, y: 0, z: 0, side: 0, turn: 0, n: 0 }, p = V3(), a = V3(), u = V3(), v = V3(), el = V3(), X = V3(), Y = V3(), Z = V3(), M = new T.Matrix4(), q = new T.Quaternion();
  const busy = () => state.zip || state.ride || state.skiff || state.launch || state.frostMove || state.rayRide || state.grapple || state.falling || !hero.grounded || hero.mine > .08 || typeof griffin !== 'undefined' && (griffin.sad || griffin.sadWant) || typeof madeit !== 'undefined' && madeit && madeit.on || (typeof yard !== 'undefined' && yard.lay) || launchers.aim;
  function go(s) { const dx = s.x - hero.pos.x, dz = s.z - hero.pos.z, d = Math.hypot(dx, dz); if (NOT.test(s.id || '') || d < .5 || d > 4) return; o.t = 0; o.n++; o.x = s.x; o.z = s.z; o.y = (s.y ?? hero.pos.y) + clamp(s.handY ?? .95, .4, 1.5); if (Math.abs(o.y - hero.pos.y) > 1.8) o.y = hero.pos.y + 1; let w = Math.atan2(dx, dz) - hero.yaw; w = Math.atan2(Math.sin(w), Math.cos(w)); o.turn = Math.abs(w) < 2.2 ? w : 0; o.side = w > .25 ? 1 : -1; }
  const use0 = useStation; useStation = function () { const s = state.panel || busy() ? null : nearestStation(); const r = use0.apply(this, arguments); try { if (s && !busy()) go(s); } catch (e) { console.warn('usehands', e); } return r; };
  tick.push((t, dt) => {
    if (o.t < 0) return; dt = Math.min(dt, .05); o.t += dt; if (o.t >= END || busy() || !state.play) { o.t = -1; return; }
    if (state.idle > 0 && o.turn) { const k = o.turn * (1 - Math.exp(-13 * dt)); hero.yaw += k; o.turn -= k; } else o.turn = 0; });
  gkit.late(() => { if (o.t < 0) return;
    const k = smooth(0, UP, o.t) * (1 - smooth(HOLD, END, o.t)), A = o.side > 0 ? hero.aL : hero.aR; hero.torso.rotation.x += .13 * k; hero.torso.rotation.y += -o.side * .16 * k; hero.head.rotation.x += .1 * k; hero.root.updateMatrixWorld(true);
    p.set(o.x, o.y, o.z); hero.torso.worldToLocal(p); a.copy(A.position); u.copy(p).sub(a); if (u.z < .12) u.z = .12; const L = clamp(u.length(), .2, FAR); u.normalize();
    const c = (UPPER * UPPER + L * L - FORE * FORE) / (2 * UPPER * L), out = UPPER * Math.sqrt(Math.max(0, 1 - c * c)); v.set(o.side * .7, -.8, -.2); v.addScaledVector(u, -v.dot(u)).normalize(); el.copy(u).multiplyScalar(UPPER * c).addScaledVector(v, out);
    Z.copy(u).multiplyScalar(L).sub(el).normalize(); Y.copy(el).normalize(); const f = clamp(Z.dot(Y), -1, 1); Z.addScaledVector(Y, -f); if (Z.lengthSq() < 1e-6) Z.copy(v).negate(); Z.normalize(); Y.negate(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); q.setFromRotationMatrix(M);
    A.quaternion.slerp(q, k); A.low.rotation.set(lerp(A.low.rotation.x, -Math.acos(f), k), lerp(A.low.rotation.y, 0, k), lerp(A.low.rotation.z, 0, k)); hero.root.updateMatrixWorld(true); });
  return o;
})();
