 




const PadSafe = (() => {
  if (window.NO_PADSAFE) return null; const GRACE = .45, FROZEN = 1.2; let last = null, gone = 0, away = false, blurAt = 0, stamp = 0, glide = false, paused = 0;
  const playing = () => typeof state !== 'undefined' && state.play && !state.panel && !state.falling && !state.freeze;
  function pause() { if (!playing()) return false; glide = !hero.grounded && !!(last && last.jump) && !state.ride; UI.open('pause'); if (state.panel !== 'pause') return false; paused++; Save.dirty = true; if (typeof touch !== 'undefined') for (const k in touch) if (touch[k] === true) touch[k] = false; return true; }
  addEventListener('visibilitychange', () => { if (document.hidden) { away = true; pause(); } });
  addEventListener('blur', () => { blurAt = performance.now(); stamp = -1; }); addEventListener('focus', () => { blurAt = 0; });
  return {
     
    lost(dt) { gone += dt; if (!last) return null; if (gone < GRACE && !state.panel) return last; if (gone - dt < GRACE || !state.panel) pause(); last = null; return null; },
     
    back() { const b = gone > 0 || away; gone = 0; away = false; return b; },
    keep(o) { last = state.panel ? null : o; },
     
    frozen(g) { if (!blurAt || !g.timestamp) return; if (g.timestamp !== stamp) { stamp = g.timestamp; blurAt = performance.now(); } else if (performance.now() - blurAt > FROZEN * 1000) { blurAt = 0; away = true; pause(); } },
     
    wings() { const w = glide; glide = false; return w && !hero.grounded; }, get paused() { return paused; } };
})();
