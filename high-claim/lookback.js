 




if (window.HELD && HELD.lookback && HELD.rimhouse && typeof ruin1 !== 'undefined') (() => {
  const AZ = 188 / 57.2958, ox = Math.cos(AZ), oz = Math.sin(AZ), IN = 14, I = ruin1, L = window.lookback = { on: false, k: 0, u: 0 };
   
  const KEY = [[0, 9.4, 3.4, 16], [.24, 13.6, 4.2, 36], [.6, 17, 4.6, 62], [1, 26, 4.6, 98]];
  const P = V3(), D = V3(), Up = V3(), M = new T.Matrix4(), Q = new T.Quaternion(), Z = V3(); let wait = 0, wrapped = false, yaw0 = 0, pit0 = 0, own = false;
   
  { const e = document.createElement('style'); e.textContent = '#hud,#goal,#guide{transition:opacity .7s}body.lookback #hud,body.lookback #goal,body.lookback #guide,body.lookback #prompt{opacity:0!important}'; document.head.appendChild(e); }
  const here = () => { const p = hero.pos, x = p.x - I.x, z = p.z - I.z, r = x * ox + z * oz, s = -x * oz + z * ox; return hero.grounded && r > 10.2 && r < 12.8 && Math.abs(s) < 1.9 && Math.abs(p.y - I.y + .5) < .8; };
  const free = () => state.play && !state.panel && !state.zip && !state.ride && !state.falling && !(hero.mine > .02) && Math.hypot(hero.vel.x, hero.vel.z) < .2;
  const at = u => { let i = 0; while (i < KEY.length - 2 && u > KEY[i + 1][0]) i++; const a = KEY[Math.max(0, i - 1)], b = KEY[i], c = KEY[i + 1], d = KEY[Math.min(KEY.length - 1, i + 2)], w = c[0] - b[0], f = (u - b[0]) / w, h = n => { const m0 = (c[n] - a[n]) / (c[0] - a[0]) * w, m1 = (d[n] - b[n]) / (d[0] - b[0]) * w, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b[n] + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c[n] + (f3 - f2) * m1; }; return [h(1), h(2), h(3)]; };
  function cam(dt, t) { if (L.k <= 0) return; const e = L.u, [r, h, d0] = at(e * e * (3 - 2 * e)), d = (d0 + Math.sin(t * .23) * 1.4 * L.u) / 57.2958, k = L.k * L.k * (3 - 2 * L.k), c = Math.cos(d), s = Math.sin(d);
    P.set(I.x + ox * r, I.y + h, I.z + oz * r); D.set(ox * c, -s, oz * c); Up.set(ox * s, c, oz * s); M.lookAt(Z.set(0, 0, 0), D, Up); Q.setFromRotationMatrix(M); camera.position.lerp(P, k); camera.quaternion.slerp(Q, k); }
  tick.push((t, dt) => { if (!S) return; if (!wrapped) { wrapped = true; const m0 = moveCamera; moveCamera = function (a, b) { m0(a, b); cam(a, b); }; if (window.stage) stage.add('lookback', { w: 3, cam: 1, on: () => L.on }); }
    const pit = state.camPitch, turned = Math.abs(state.camYaw - yaw0) + Math.abs((pit || 0) - pit0) > .004; yaw0 = state.camYaw; pit0 = pit || 0; if (turned && L.on) own = true; else if (!state.idle) own = false;  
    const ok = free() && here() && state.idle > 0 && !turned && !own; if (!ok) wait = 0; else wait += dt;
    if (!L.on && wait > 3 && L.k <= 0 && (!window.stage || stage.ask('lookback'))) { L.on = true; L.u = 0; document.body.classList.add('lookback'); if (window.QOL_MSG) QOL_MSG.hush();   if (hero.onfoot && hero.onfoot.rt < 24) hero.onfoot.rt = 24; }
    if (L.on && !ok) { L.on = false; document.body.classList.remove('lookback'); if (window.stage) stage.done('lookback'); }
    if (L.on) { L.k = Math.min(1, L.k + dt / 3.2); L.u = Math.min(1, L.u + dt / IN); } else if (L.k > 0) L.k = Math.max(0, L.k - dt / .8); });
})();
