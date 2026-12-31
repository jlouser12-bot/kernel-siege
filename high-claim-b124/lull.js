 





window.lull = (() => {
  if (!(window.HELD && HELD.lull) || !window.sights) return null;
  const QUIET = 450, AFTER = 540;  
  const api = { err: '', quiet: 0, pulled: 0, QUIET, AFTER }, size = o => Array.isArray(o) ? o.length : o ? Object.keys(o).length : 0;
  let who = null, sig = '', sky = false, poll = 0, here = null, busyT = 99;
  const news = () => size(S.up) + '/' + size(S.seen) + '/' + (S.griffin ? size(S.griffin.told) + '.' + S.griffin.stage : '');
  tick.push((t, dt) => { if (api.err || !S || !state.play) return; try {
    if (who !== S) { who = S; sig = news(); api.quiet = 0; sky = false; here = hero.pos.clone(); }
    if (!state.panel) api.quiet += dt; busyT = hero.mine > .1 ? 0 : busyT + dt;
    if ((poll -= dt) > 0) return; poll = 1;
    if (here.distanceTo(hero.pos) > .5) { busyT = 0; here.copy(hero.pos); }
    const n = news(), on = !!sights.on; if (n !== sig) { sig = n; api.quiet = 0; sky = false; } if (on) { api.quiet = 0; sky = true; }
    if (!on && busyT < 60 && api.quiet > (sky ? AFTER : QUIET) && sights.due !== null && sights.due > S.playtime) { sights.due = S.playtime; api.pulled++; }
  } catch (e) { api.err = String(e && e.stack || e); console.error('lull', e); } });
  return api;
})();
