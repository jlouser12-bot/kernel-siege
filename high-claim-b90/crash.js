// crash.js: the game's flight recorder. Loaded before every other game script, touches no game state.
//
// Why: the page can restart for reasons that all look the same on screen (a new build arriving, the console
// dropping the 3D picture, the browser closing the page to free memory, a plain reload). This file keeps a short
// record of each visit in this browser (key highclaim.runlog) and copies the last few into the save (S.runlog),
// so the reason for the last restart can be read afterwards, by the player on the title screen and by us from
// the account save.
//
// One entry per visit:
//   b build, t0 start, t1 last heartbeat (every 5 s), play seconds actually in play,
//   end: 'hide' (the page was told it was going away), 'lost' (3D picture lost, the game reloads itself), or absent
//        (the page died with no warning: closed by the browser, crash, power),
//   hidAt when the page went into the background (absent while on screen), nav how this visit was opened,
//   why: filled in at the NEXT start, about how this visit ended: update, picture, killed, away, reload,
//   lost count of picture losses, errs first few script errors, lvl/res/fps/calls/tris/geo/tex/heap/slow: last readings,
//   pos where he stood, trail the last few things done (menus opened, pictures drawn) with seconds since start,
//   losses up to three records of a lost picture (seconds in, position, slowest frame just before, open menu, trail),
//   kept how many times the picture came back without a reload.
const RunLog = (() => {
  const KEY = 'highclaim.runlog', MAX = 12, now = Date.now(), B = window.BUILD || 0;
  let list = []; try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch { } if (!Array.isArray(list)) list = [];
  const prev = list[list.length - 1] || null;
  let nav = ''; try { nav = performance.getEntriesByType('navigation')[0]?.type || ''; } catch { }
  const cur = { b: B, t0: now, t1: now, play: 0, nav };
  /* how did the visit before this one end? */
  const judge = hot => {
    if (!prev || prev.why && !hot) return;
    const gap = Math.round((now - prev.t1) / 1000); prev.gap = gap;
    if (hot || prev.b !== B) prev.why = 'update';            /* a new build arrived (the host page reloads for it) */
    else if (prev.end === 'lost') prev.why = 'picture';      /* the console dropped the 3D picture; the game restarted itself */
    else if (prev.hidAt && prev.t1 - prev.hidAt > 3000) prev.why = 'away';                    /* he had left the page or the browser; consoles drop a page left in the background */
    else if (prev.end === 'hide') prev.why = 'reload';       /* reloaded while on screen, same build: by hand or by the host page */
    else prev.why = 'killed';                                /* no warning at all while on screen: the browser closed or crashed the page */
  };
  judge(false);
  list.push(cur); if (list.length > MAX) list = list.slice(-MAX);
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { } };
  write();

  /* the host page says so itself when it reloads for a new version: it hands back what snapshot() returned */
  const hot = () => { try { const h = window.claude && window.claude.hot; if (!h || hot.done) return; hot.done = true;
    const seen = d => { if (d && d.hcAt && now - d.hcAt < 120000 && prev) { judge(true); prev.hot = 1; write(); note(); } };
    if (h.snapshot) h.snapshot(() => ({ hcAt: Date.now(), hcB: B })); if (h.data) seen(h.data); if (h.ready) h.ready(seen); } catch { } };
  hot(); setTimeout(hot, 1500); setTimeout(hot, 6000);

  /* readings; every global here belongs to a later script, so each is guarded */
  let slow = 0, lastFrame = 0;
  const gaps = []; /* the last few gaps between frames, in ms: shows whether the game froze just before a loss */
  const watch = t => { if (lastFrame && !document.hidden) { const g = t - lastFrame; slow = Math.max(slow, g); gaps.push(Math.round(g)); if (gaps.length > 10) gaps.shift(); } lastFrame = t; requestAnimationFrame(watch); }; requestAnimationFrame(watch);
  const read = () => {
    try { if (typeof level !== 'undefined' && typeof LEVELS !== 'undefined') cur.lvl = LEVELS[level].name; } catch { }
    try { if (typeof canvas !== 'undefined') cur.res = [canvas.width, canvas.height]; } catch { }
    try { if (typeof fps !== 'undefined' && fps.avg) cur.fps = Math.round(1000 / fps.avg); } catch { }
    try { if (typeof renderer !== 'undefined') { const i = renderer.info; cur.geo = i.memory.geometries; cur.tex = i.memory.textures; cur.calls = i.render.calls; cur.tris = i.render.triangles; cur.prog = i.programs ? i.programs.length : 0; } } catch { }
    try { if (performance.memory) cur.heap = Math.round(performance.memory.usedJSHeapSize / 1048576); } catch { }
    try { if (typeof hero !== 'undefined' && typeof state !== 'undefined' && state.play) cur.pos = hero.pos.toArray().map(Math.round); } catch { }
    cur.slow = Math.round(slow); slow = 0;
  };
  let beats = 0, lostAt = 0;
  const beat = () => {
    const t = Date.now(), dt = (t - cur.t1) / 1000; cur.t1 = t; hidden();
    try { if (typeof state !== 'undefined' && state.play && !document.hidden && dt < 30) cur.play = Math.round(cur.play + dt); } catch { }
    if (cur.end === 'hide' && !document.hidden) delete cur.end; /* it came back (the page was only parked) */
    read(); trialBeat(); write(); share(++beats % 12 === 3);
  };
  setInterval(beat, 5000);
  /* a copy of the last few visits rides in the save, so it reaches the account save too */
  const share = mark => { try { if (typeof S === 'undefined' || !S) return; S.runlog = list.slice(-8); S.trial = trial; if (mark && typeof Save !== 'undefined') Save.dirty = true; } catch { } };

  /* hidAt: when the page went into the background. A reload also hides the page for an instant on its way out, so only a page hidden for a while counts as 'away' */
  const hidden = () => { if (!document.hidden) delete cur.hidAt; else if (!cur.hidAt) cur.hidAt = Date.now(); };
  addEventListener('pagehide', () => { cur.end = cur.end || 'hide'; cur.t1 = Date.now(); write(); });
  addEventListener('visibilitychange', () => { hidden(); cur.t1 = Date.now(); write(); });
  const err = (m, where) => { cur.errs = cur.errs || []; if (cur.errs.length < 4) { cur.errs.push({ m: String(m || 'unknown').slice(0, 140), w: where || '', s: Math.round((Date.now() - cur.t0) / 1000) }); write(); share(true); } };
  addEventListener('error', e => err(e.message, String(e.filename || '').split('/').pop() + ':' + (e.lineno || '?')));
  /* When the browser refuses to start 3D at all (it does that for a while after several lost pictures), do not leave him on a dead
     screen: wait and try again by itself, a few times, before asking him to quit the browser. */
  addEventListener('error', e => { if (!/3D graphics would not start/.test(e.message || '') || err.retry) return; err.retry = 1;
    let n = 0; try { n = +sessionStorage.getItem('highclaim.retry3d') || 0; } catch { } const f = document.getElementById('fail');
    if (n >= 6) { cur.gave = 1; write(); return; } /* after six tries the full message with the way to quit the browser stays up */
    try { sessionStorage.setItem('highclaim.retry3d', n + 1); } catch { } cur.retry = n + 1; write(); let left = 15 + n * 10;
    const tickDown = () => { if (f) { f.hidden = false; f.textContent = `The console is taking a moment to get its 3D picture back. Trying again in ${left} seconds… (try ${n + 1} of 6). Your progress is saved.`; } if (left-- <= 0) location.reload(); else setTimeout(tickDown, 1000); };
    setTimeout(tickDown, 50); });
  addEventListener('load', () => setTimeout(() => { try { if (typeof renderer !== 'undefined') sessionStorage.removeItem('highclaim.retry3d'); } catch { } }, 8000));
  addEventListener('unhandledrejection', e => err(e.reason && (e.reason.message || e.reason), 'promise'));
  /* THE TRIAL. Nobody can watch the console's graphics chip from here, so the game finds out by itself which part of the picture
     the console cannot hold. After each lost picture ONE part is switched off (post.js reads window.SAFE_RUNG): 0 nothing off,
     8 the picture is copied to a second target before the glow is added (the path used before build 69), 1 sun shafts off, 2 glow off,
     4 shadows redrawn less often; the next loss moves on to the next. For each setting it adds up the seconds
     run and the pictures lost, and that table rides in the save as S.trial. A setting that runs long without a loss is the answer. */
  const RUNGS = [0, 8, 1, 2, 4], TKEY = 'highclaim.trial';
  let trial = null; try { trial = JSON.parse(localStorage.getItem(TKEY)); } catch { } if (!trial || trial.v !== 1 || !RUNGS.includes(trial.rung)) trial = { v: 1, rung: 0, r: {} };
  const row = () => trial.r[trial.rung] || (trial.r[trial.rung] = { secs: 0, lost: 0 }), saveTrial = () => { try { localStorage.setItem(TKEY, JSON.stringify(trial)); } catch { } };
  window.SAFE_RUNG = trial.rung; cur.rung = trial.rung; let trialAt = Date.now();
  /* the same count per build (seconds on screen, pictures lost), so each release can be judged by its loss rate */
  const brow = () => { trial.b = trial.b || {}; const k = Object.keys(trial.b); if (!trial.b[B] && k.length > 7) delete trial.b[k[0]]; return trial.b[B] || (trial.b[B] = { secs: 0, lost: 0 }); };
  const trialBeat = () => { const t = Date.now(), dt = (t - trialAt) / 1000; trialAt = t; if (!document.hidden && dt < 30 && !window.TRIAL_HOLD) { row().secs = Math.round(row().secs + dt); brow().secs = Math.round(brow().secs + dt); saveTrial(); } };
  const trialLost = () => { trialBeat(); row().lost++; brow().lost++; trial.rung = RUNGS[(RUNGS.indexOf(trial.rung) + 1) % RUNGS.length]; row(); saveTrial(); window.SAFE_RUNG = trial.rung; cur.rung = trial.rung; };
  /* breadcrumbs: the last few things the game did (menus opened, pictures drawn), with seconds since the visit began */
  const trail = [];
  const mark = tag => { trail.push([Math.round((Date.now() - cur.t0) / 100) / 10, String(tag).slice(0, 40)]); if (trail.length > 14) trail.shift(); cur.trail = trail; };
  addEventListener('load', () => { try { const o = UI.open; UI.open = function (n) { mark('open:' + n); return o.apply(this, arguments); }; } catch { } try { const o = UI.close; UI.close = function () { mark('close'); return o.apply(this, arguments); }; } catch { } });
  const cv = document.getElementById('view');
  if (cv) {
    cv.addEventListener('webglcontextlost', () => { cur.lost = (cur.lost || 0) + 1; cur.end = 'lost'; cur.t1 = Date.now(); const sl = Math.round(slow); read(); cur.slow = Math.max(cur.slow, sl); mark('LOST'); lostAt = performance.now(); const was = trial.rung; trialLost(); (cur.losses = cur.losses || []).push({ s: Math.round((cur.t1 - cur.t0) / 1000), rung: was, gaps: gaps.slice(), since: Math.round(lostAt - lastFrame), heap: cur.heap, pos: cur.pos, slow: cur.slow, panel: (() => { try { return state.panel || ''; } catch { return ''; } })(), trail: trail.slice(-8) }); if (cur.losses.length > 3) cur.losses.shift(); write(); share(true); try { if (typeof Save !== 'undefined' && typeof S !== 'undefined' && S) Save.writeLocal(); } catch { } });
    cv.addEventListener('webglcontextrestored', () => { cur.back = (cur.back || 0) + 1; try { if (typeof setLevel === 'function') setLevel(level, resScale); } catch { } /* rebuild the picture targets, so a setting that changes them (8) takes hold */ try { const l = cur.losses[cur.losses.length - 1]; if (l && lostAt) l.backMs = Math.round(performance.now() - lostAt); } catch { } write(); });
  }

  /* a plain line on the title screen, so a restart is never mistaken for an update or the other way round */
  const WHY = {
    update: () => prev.b !== B ? `The game updated itself to build ${B}.` : 'The game updated itself.',
    picture: () => 'The game restarted itself because the console dropped the 3D picture. This was not an update. Your progress was saved.',
    killed: () => 'The browser closed the game by itself and reopened it. This was not an update. Your progress was saved.',
    reload: () => 'The page was reloaded. This was not an update.',
  };
  function note() { try {
    if (!prev || !WHY[prev.why] || now - prev.t1 > 6 * 3600e3) return; const box = document.getElementById('title'); if (!box) return;
    let p = document.getElementById('runNote'); if (!p) { p = document.createElement('p'); p.id = 'runNote'; p.style.cssText = 'font-size:1em;opacity:.9;margin-top:.5em'; box.insertBefore(p, box.querySelector('small')); }
    p.textContent = WHY[prev.why]();
  } catch { } }
  note();

  /* main.js calls this when the picture came back without a reload: the visit goes on */
  const recovered = () => { if (cur.end === 'lost') delete cur.end; cur.kept = (cur.kept || 0) + 1; mark('BACK'); write(); share(true); };
  return { list, cur, prev, mark, recovered, why: () => prev && prev.why || '',
    /* for a pause menu line, if wanted: "Restarts in the last 3 hours: 4 updates, 1 by the browser" */
    text() { const c = {}; for (const e of list) if (e !== cur && e.why && now - e.t1 < 3 * 3600e3) c[e.why] = (c[e.why] || 0) + 1; const n = (k, one, many) => c[k] ? [`${c[k]} ${c[k] === 1 ? one : many}`] : [];
      const parts = [...n('update', 'update', 'updates'), ...n('picture', 'picture loss', 'picture losses'), ...n('killed', 'by the browser', 'by the browser'), ...n('reload', 'reload', 'reloads')]; return parts.length ? 'Restarts in the last 3 hours: ' + parts.join(', ') : 'No restarts in the last 3 hours'; } };
})();
