 



const OverBank = (() => {
  if (!(window.HELD && HELD.overbank)) return null;
  const OWN = /^(mill|organ|reward|ending)$/, o = { on: 1, own: 0, up: 0, v: 0, to: 0, n: 0, hold: 0 }, CH = .8, ROOM = .5, STEEP = 1.7, F = [.12, .2, .3, .42, .55, .7, .85, 1];
  const active = () => o.on && state.play && !state.panel && !state.ride && !state.zip && !state.skiff && !state.launch && !state.falling && (state.blend === undefined || state.blend >= 1) && (hero.glide || 0) < .2 && !(hero.dive > .1) && !(typeof LineRide !== 'undefined' && LineRide && LineRide.on);
   
  function need(c) { const cy = look.y + CH, dx = c.x - look.x, dz = c.z - look.z, h = Math.hypot(dx, dz), dy = c.y - cy; if (h < 1) return 0; let up = 0;
    for (const f of F) { const x = look.x + dx * f, z = look.z + dz * f, ly = cy + dy * f; let g = groundAt(x, z, Math.max(ly, look.y) + 2.6); if (g > ly) { const l = groundAt(x, z, ly); if (l > look.y - 6 && !(typeof SH !== 'undefined' && SH && SH.banks && look.y < -20 && SH.banks.some(b => (b.x - x) * (b.x - x) + (b.z - z) * (b.z - z) < b.r * b.r))) g = l; }     const q = (g + ROOM - cy) / f - dy; if (q > up) up = q; }
    return clamp(up, 0, Math.max(0, h * STEEP - dy)); }
  const mc = moveCamera; moveCamera = function (dt, t) { mc(dt, t); if (state.panel === 'scope') return; if (state.panel && OWN.test(state.panel)) { o.own = 1; o.v = o.to = 0; if (o.up > 0) { o.up *= Math.exp(-7 * dt); if (o.up < .01) o.up = 0; else camera.position.y += o.up; } return; }   if (o.own > 0) o.own -= dt; const act = o.own <= 0 && active() && camPit() >= -.12; if (state.panel && state.panel !== 'still' && o.up > 0) { camera.position.y += o.up; aim.y = lerp(aim.y, look.y + 1.35, Math.min(1, o.up / .8)); camera.lookAt(aim); return; }   const gone = state.ride || state.zip || state.skiff || state.launch || state.falling; if (!act && (o.up < .01 || !state.play || (state.blend !== undefined && state.blend < 1))) { o.up = o.v = o.to = 0; return; }  
    try { const c = camera.position; if (!act) o.to = 0; else if ((o.n = (o.n + 1) % 2) === 0 || dt > .05) { const q = need(c); if (q >= o.to - .05) { o.to = q; o.hold = 1.2; } else if ((o.hold -= dt * 2) <= 0) o.to = q; }  
      const air = !hero.grounded && hero.vel.y < -3, k = o.to > o.up ? air ? 10 : 5 : gone ? 4 : 2.2, a = (o.to - o.up) * k * k - 2 * k * o.v; o.v = clamp(o.v + clamp(a, -30, air ? 120 : 30) * Math.min(dt, .05), gone ? -6 : -2, air ? 16 : 5);   o.up = Math.max(0, o.up + o.v * Math.min(dt, .05)); if (!o.to && o.up < .004) { o.up = o.v = 0; return; }
      c.y += o.up; const s = Math.min(1, o.up / .8); aim.y = lerp(aim.y, look.y + 1.35, s); camera.lookAt(aim); } catch (e) { o.on = 0; console.error('overbank', e); } };
  o.need = need; return o;
})();
