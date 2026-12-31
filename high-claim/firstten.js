/* firstten.js (switch HELD.firstten): his first ten minutes back, a little calmer. Found by playing them on a copy of his save with a timetable.
   1 The workbench opens on the thing the goal line has just sent him there for ("press X on it at the workbench"), not on whatever page it was
     left on. Once for each thing in five minutes, so a second visit opens where he left it.
   2 "Smelter: 1 melting" no longer blinks. The feed chute melts single pieces in under a second, about every seven seconds, and each one put the
     box up and took it away again, pushing the boxes under it down and up. Now it shows when something has been melting for more than 2.5 s.
   3 Skye's news come one at a time: his move and the first of his new games were ten seconds apart. Each now leaves the other two minutes or more, and he does
     not start growing in the first forty seconds, before the player has looked round.
     When he has come home to make the thing on the goal line and has all it takes, Skye's move waits until it is made (four minutes at most).
   Nothing in the save is new. Loaded after qol.js, firsthour.js and stage.js. */
window.firstTen = (() => {
  if (!(window.HELD && window.HELD.firstten)) return null;
  const AGAIN = 300, MELT = 2.5, SKYE = 120, FIRST = 40, ERRAND = 240, led = {}; let now = 0, from = -1, errand = false, errandT = -9, errand0 = -1e9, errandEnd = -1e9, meltT = -1, who = null;

  const ready = () => { const u = typeof nextGoal === 'function' && nextGoal(); if (!u || owned(u.id)) return null; const can = window.QOL_CANMAKE ? QOL_CANMAKE(u) : !missingFor(u).length; return can ? u : null; };
  const bench = stations.find(s => s.id === 'bench');
  if (bench) { const use0 = bench.use; bench.use = function () { const r = use0.apply(this, arguments);
    try { const u = state.panel === 'catalog' && ready(); if (!u || now - (led[u.id] ?? -1e9) < AGAIN) return r; const was = [UI.tab, UI.sel], i = TRACKS.findIndex(t => trackView(t.id).some(v => v.u === u && v.state === 'next')); if (i < 0) return r;
      UI.tab = i; UI.sel = 0; UI.jump = true; UI.render(); const n = UI.rows.findIndex(q => q.img === u.id && !q.sil); if (n < 0) { [UI.tab, UI.sel] = was; UI.render(); return r; }
      if (n !== UI.sel) { UI.sel = n; UI.render(); document.querySelector('#panel .sel')?.scrollIntoView({ block: 'center' }); } led[u.id] = now; } catch (e) { console.error('firstten', e); } return r; }; }

  const hud0 = UI.hud, box = document.getElementById('melt');
  UI.hud = function () { const r = hud0.apply(this, arguments); if (S && box) { if (!S.smelt.length) meltT = -1; else if (meltT < 0) meltT = now; const hide = meltT < 0 || now - meltT < MELT; if (box.hidden !== hide) box.hidden = hide; } return r; };

  const news = () => S && S.firsthour || null;
  if (window.stage && stage.ask) { const ask0 = stage.ask; stage.ask = function (id) { if (id === 'roost') { const f = news(); if (f && f.last <= S.playtime && S.playtime - f.last < SKYE) return false;
    if (now - errandT > 1) { errandT = now; const e = !!ready(); if (e && !errand) errand0 = now; if (!e && errand) errandEnd = now; errand = e; } if (errand ? now - errand0 < ERRAND : now - errandEnd < 45) return false; } /* he came home to make something and has it all: that first */ return ask0.apply(this, arguments); }; }
  tick.push((t, dt) => { now += dt; if (!S || !state.play) { from = -1; return; } if (who !== S) { who = S; for (const k in led) delete led[k]; } if (from < 0) from = now;
    /* his growing: not in the first moments of a visit, and not on the heels of something else that was news. It asks again, so nothing is lost */
    const o = typeof griffin !== 'undefined' ? griffin : null, f1 = news(); if (o && S.griffin && S.griffin.stage) { const wait = Math.max(FIRST - (now - from), f1 && f1.last <= S.playtime ? SKYE - (S.playtime - f1.last) : 0); if (o.spurt) { if (f1 && o.spurt.step) f1.last = S.playtime; } else if (wait > 0) o.stepCd = Math.max(o.stepCd ?? 12, Math.min(wait, 3)); }
    if (window.stage && ['roost', 'made'].some(k => stage.SCENES[k] && stage.SCENES[k].on())) { const f = news(); if (f && f.last < S.playtime) f.last = S.playtime; } });
  return { ready, led };
})();
