'use strict';
 


if (window.HELD && window.HELD.rimstep) {
  const HOLD = 2.5, step0 = step; let rode = false, till = -1;
  const drop = (x, z, y) => groundAt(x, z, y + 1.5) < y - 1.3;
  step = function (dt, pad) {
    const p = hero.pos, on = till > state.t && hero.grounded, px = p.x, pz = p.z, py = p.y, r = step0.apply(this, arguments);
    if (state.zip) { rode = true; return r; } if (rode) { rode = false; till = state.t + HOLD; return r; }
    if (till > state.t && pad && Math.hypot(pad.x || 0, pad.y || 0) < .2) till = -1;
    if (on && till > 0 && !(pad && pad.jump) && hero.vel.y < 1) { const v = hero.vel, s = Math.hypot(v.x, v.z); if (s > .1 && drop(p.x + v.x / s * .45, p.z + v.z / s * .45, py)) { p.x = px; p.z = pz; p.y = py; v.set(0, 0, 0); hero.grounded = true; } }
    return r; };
}
