/* Loftstone: a light knock in the hands. HELD.knock, 0 or missing = this file does nothing.
   A few short, weak rumbles of the controller, never longer than 120 ms and never two within a quarter of a second:
     a rock breaks, the big blow lands, a bounce drum throws, he lands from high up, he hooks onto a line, his wings open at the end of a dive.
   Nothing for walking, wind or menus, nothing while a scene runs (stage.js), nothing when the controller lay still for a minute.
   It only watches: no function of the game is changed but UI.build, which gets one row in the pause menu. Saved as S.settings.knock (missing = soft, false = off).
   Edge has gamepad.vibrationActuator; where it is missing or says no, nothing happens and nothing waits.
   Loaded before sofamenu.js, so the row gets the look of the others. */
const knock = (() => {
  if (!(window.HELD && HELD.knock)) return null;
  // ms, big slow motor, small quick motor. rank: of two in the same moment the bigger one is felt
  const KIND = {
    rock: [55, .16, .3, 1], drum: [90, .3, .22, 3], blow: [120, .45, .3, 4], land: [80, .3, .1, 2], line: [45, 0, .3, 1], wings: [70, .12, .22, 2],
  }, REST = .25, HARD = 14, o = { log: [], n: 0, off: false, last: -9, fail: '', bad: 0 };
  const pad = () => { try { let g = null; for (const p of navigator.getGamepads()) if (p?.connected && p.buttons.length >= 10 && (!g || p.mapping === 'standard')) { g = p; if (p.mapping === 'standard') break; } return g; } catch { return null; } };
  const on = () => !!S && S.settings.knock !== false;
  const scene = () => { const s = window.stage; if (!s || !s.on) return false; try { return s.on().some(k => s.SCENES[k].w > 1); } catch { return false; } };
  let time = 0;
  /* the one place that talks to the controller */
  const motor = () => { const g = pad(), a = g && g.vibrationActuator; return a && typeof a.playEffect === 'function' ? a : null; };
  function send(k, f = 1) {
    const a = motor(); if (!a || o.bad > 2) return false; // three times no: this controller is left in peace
    o.last = time;
    const [ms, big, small] = KIND[k]; try { const r = a.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(.5, big * f), weakMagnitude: Math.min(.5, small * f) }); if (r && r.then) r.then(() => { o.bad = 0; }, e => { o.bad++; o.fail = String(e && e.name || e); }); }
    catch (e) { o.bad++; o.fail = String(e && e.name || e); return false; }
    o.n++; return true;
  }
  let want = null, wantF = 1, zip = null, grap = null, drum = null, thrown = 0, mined = -1, hit = false, ct = 9, vy = 0, air = 0, dive = 0, ground = true, who = null;
  const ask = (k, f = 1) => { if (!want || KIND[k][3] > KIND[want][3]) { want = k; wantF = f; } };
  const still = () => { const g = pad(); return !g || g.timestamp > 0 && performance.now() - g.timestamp > 60000; };
  tick.push((t, dt) => {
    if (!S || !hero) return; time += dt; want = null;
    // what has just happened
    if (S.stats.mined > mined) ask('rock'); if (state.zip && !zip || state.grapple && !grap) ask('line'); zip = state.zip; grap = state.grapple;
    const L = state.launch; if (L && L.h && (L !== drum || L.n !== thrown)) { ask('drum'); drum = L; thrown = L.n; } if (!L) drum = null;
    const B = typeof bigblow !== 'undefined' && bigblow; if (B && B.hit && !hit || charge.t < ct && charge.t < .1) ask('blow'); hit = !!(B && B.hit); ct = charge.t;
    if (!state.ride && !L && !zip && !grap) {
      if (hero.grounded && !ground && air > .3 && vy < -HARD) ask('land', clamp(.7 + (-vy - HARD) / 25, .7, 1.4));
      if (hero.dive > .7) dive += dt; else if (dive > .4 && !hero.grounded && hero.glide > .5) { if (hero.dive < .5) { ask('wings'); dive = 0; } } else dive = 0;
    } else dive = 0;
    ground = hero.grounded; air = ground ? 0 : air + dt; vy = hero.vel.y;
    const first = who !== S; who = S; mined = S.stats.mined; // a save that has just been loaded is no rock broken
    if (!want || first || !on() || !state.pad || !state.play || state.panel || state.falling || time - o.last < REST || still() || scene()) return;
    if (send(want, wantF)) { o.log.push([+time.toFixed(2), want]); if (o.log.length > 200) o.log.shift(); }
  });
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); try {
    if (state.panel === 'pause' && p && state.pad && S) { const i = p.rows.findIndex(r => r.html === 'Up and down look'), flip = () => { S.settings.knock = S.settings.knock === false; Save.dirty = true; if (on()) { o.bad = 0; send('drum'); } };
      p.rows.splice(i < 0 ? p.rows.length : i + 1, 0, { html: 'Controller rumble', right: !on() ? 'off' : motor() ? 'soft' : 'soft, but this controller does not answer', sub: 'A light knock when a rock breaks, a drum throws you or you land hard.', act: flip }); }
  } catch (e) { console.error('knock', e); } return p; };
  o.KIND = KIND; o.send = send; return o;
})();
