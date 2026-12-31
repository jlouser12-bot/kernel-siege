/* padsafe.js: the controller falls asleep, the Xbox guide opens, or he goes to another app and comes back.
   Before: the moment the controller was gone the game took it as every button let go, so a glide ended and he fell; and after coming back the game ran on at once,
   before his thumbs were back. Now a gap under half a second changes nothing (what he held stays held), and a longer one opens the pause menu, where the world waits.
   The press that wakes the controller does nothing else. If he was gliding, holding A when he closes the menu opens the wings again without a new press.
   Asked by readPad in main.js. Nothing is saved, nothing is drawn. */
const PadSafe = (() => {
  if (window.NO_PADSAFE) return null; const GRACE = .45, FROZEN = 1.2; let last = null, gone = 0, away = false, blurAt = 0, stamp = 0, glide = false, paused = 0;
  const playing = () => typeof state !== 'undefined' && state.play && !state.panel && !state.falling && !state.freeze;
  function pause() { if (!playing()) return false; glide = !hero.grounded && !!(last && last.jump) && !state.ride; UI.open('pause'); if (state.panel !== 'pause') return false; paused++; Save.dirty = true; if (typeof touch !== 'undefined') for (const k in touch) if (touch[k] === true) touch[k] = false; return true; }
  addEventListener('visibilitychange', () => { if (document.hidden) { away = true; pause(); } });
  addEventListener('blur', () => { blurAt = performance.now(); stamp = -1; }); addEventListener('focus', () => { blurAt = 0; });
  return {
    /* no controller this frame: true while the gap is still short, with what he held a moment ago */
    lost(dt) { gone += dt; if (!last) return null; if (gone < GRACE && !state.panel) return last; if (gone - dt < GRACE || !state.panel) pause(); last = null; return null; },
    /* a controller is there. true: it has just come back, so what is down now is the press that woke it */
    back() { const b = gone > 0 || away; gone = 0; away = false; return b; },
    keep(o) { last = state.panel ? null : o; },
    /* the guide can lie over the page without hiding it: the page has lost the focus and the controller's clock stands still */
    frozen(g) { if (!blurAt || !g.timestamp) return; if (g.timestamp !== stamp) { stamp = g.timestamp; blurAt = performance.now(); } else if (performance.now() - blurAt > FROZEN * 1000) { blurAt = 0; away = true; pause(); } },
    /* the pause menu he did not open himself has closed: may a held A count at once? */
    wings() { const w = glide; glide = false; return w && !hero.grounded; }, get paused() { return paused; } };
})();
