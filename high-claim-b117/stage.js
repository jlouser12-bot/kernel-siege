/* stage.js (switch HELD.stage): one moment at a time.
   A shared desk for the little scenes. A scene that starts BY ITSELF asks first: if (!window.stage || stage.ask('hoist')) begin();
   ask() is called every frame while the scene could begin, as the last thing in its test, and answers yes or no. No means: ask again, nothing is lost.
   What he pressed a button for never asks and is never held; the desk only sees it, so nothing else starts on top of it.
   Most scenes already say when they are on, so SCENES looks for itself and nobody has to report the end. A new scene may add a row with
   stage.add(id, { w, on: () => bool }), or pass a length, stage.ask(id, { w, len }), and call stage.done(id) when it ends sooner.
     w 3  has the camera, or asks for his whole attention      w 2  close by, he should see it      w 1  small or far: runs beside anything that is w 2 with no camera
   After a w 3 or w 2 scene the next one waits GAP seconds. Nothing waits longer than MOST, unless something with the camera is still on.
   Draws nothing, saves nothing. */
window.stage = (() => {
  if (!(window.HELD && HELD.stage)) return null;
  const GAP = 3, MOST = 20, has = c => document.body.classList.contains(c), R = () => typeof rewards !== 'undefined' && rewards;
  const SCENES = {
    // by themselves
    arrive: { w: 3, on: () => !!(window.arrive && window.arrive.quiet) },
    ruins: { w: 3, cam: 1, on: () => typeof L6 !== 'undefined' && !!L6.inMoment },
    hoist: { w: 3, on: () => !!(window.frostRoad && frostRoad.hoistUp && frostRoad.hoistUp.act) },
    roost: { w: 2, on: () => typeof roost !== 'undefined' && !!roost && !!(roost.r.on && roost.r.show) },
    sights: { w: 1, on: () => !!(window.sights && sights.on) },
    // his press, or something that happens to him: never held, only seen
    reward: { w: 3, cam: 1, on: () => !!(R() && rewards.cine) },
    fitting: { w: 3, cam: 1, on: () => has('saddling') },
    firstride: { w: 3, on: () => has('firstride') },
    made: { w: 2, gap: .8, on: () => typeof madeit !== 'undefined' && !!madeit && madeit.on },
    view: { w: 3, cam: 1, on: () => has('ending') || typeof windorgan !== 'undefined' && !!windorgan && !!windorgan.view && windorgan.view.on || typeof projects !== 'undefined' && !!projects && !!projects.view && !!projects.view.on },
    fall: { w: 3, on: () => !!state.falling },
    title: { w: 3, on: () => !state.play },
  };
  let now = 0, last = null, endT = -99, endGap = 0; const held = {}, asks = {}, log = [];
  const live = id => { const s = SCENES[id], h = held[id]; if (h !== undefined) { if (now < h) return true; delete held[id]; } if (!s.on) return false; try { return s.on(); } catch (e) { return false; } };
  const what = (id, w) => { for (const k in SCENES) if (k !== id && SCENES[k].w > 1 && (w > 1 || SCENES[k].w > 2) && live(k)) return k; return null; };
  const rest = id => last !== null && last !== id && now - endT < endGap ? last : null;
  const add = (id, o) => { SCENES[id] = { w: 2, ...SCENES[id], ...o }; };
  /* why it has to wait: the scene that is on, or the one that has just ended, or null */
  const busy = id => { scan(); const w = SCENES[id] ? SCENES[id].w : 2; return what(id, w) || rest(id); };
  function ask(id, o) {
    scan(); // a scene that ended a moment ago in this same frame counts
    if (o || !SCENES[id]) add(id, o || {}); const s = SCENES[id], a = asks[id] && now - asks[id].at < 1 ? asks[id] : asks[id] = { t0: now, at: now, for: '' }; a.at = now;
    const on = what(id, s.w); let why = on || rest(id);
    if (!why) for (const k in asks) if (k !== id && now - asks[k].at < .3 && SCENES[k].w > 1 && (SCENES[k].w > s.w || SCENES[k].w === s.w && asks[k].t0 < a.t0)) { why = k; break; } // somebody bigger, or who came first, is waiting too
    if (why && now - a.t0 > MOST && !(on && SCENES[on].cam)) why = null;
    if (why) { a.for = why; return false; }
    log.push({ id, at: +now.toFixed(1), waited: +(now - a.t0).toFixed(1), for: a.for }); if (log.length > 60) log.shift(); delete asks[id];
    held[id] = now + (s.len ? s.len + 1 : .5); // two that ask in the same frame do not both begin
    return true; }
  const done = id => { if (held[id] !== undefined) delete held[id]; };
  const was = {}; function scan() { for (const id in SCENES) { const s = SCENES[id]; if (s.w < 2) continue; const l = live(id); if (was[id] && !l) { const g = s.gap ?? GAP; if (now + g > endT + endGap || last === id) { last = id; endT = now; endGap = g; } } was[id] = l; } }
  tick.push((t, dt) => { if (!S) return; now += dt; scan(); });
  return { ask, done, busy, add, SCENES, log, asks, GAP, MOST, get now() { return now; }, on: () => Object.keys(SCENES).filter(live) };
})();
