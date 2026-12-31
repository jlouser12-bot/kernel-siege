/* ---------- boxroom: no box over another, and quiet around a placing hint (switch HELD.boxroom) ----------
   1. The small meters of the roads (Grip on the ice, the carried Flame) stood exactly where the X prompt stands and covered it at every
      steam cock and lamp tree. They stand just above it now.
   2. While he sets down a drum or bellows, lays a belt or moves a machine, X at a station does nothing, but the prompt still offered it.
      During placing only the placing hint, his coin and pack, and messages stay; everything else is back the moment he is done.
   Style and one body class only. No save, nothing drawn in 3D. */
(() => {
  'use strict';
  if (!(window.HELD && HELD.boxroom)) return;
  const st = document.createElement('style'); st.id = 'boxroom'; st.textContent = `
body > div[style*="bottom: 17%"] { bottom: 24% !important }
.play.placing #prompt, .play.placing #goal, .play.placing #ballo, .play.placing #gull, .play.placing #gains, .play.placing #base, .play.placing #charge { opacity: 0 !important }`;
  document.head.appendChild(st); let ids = null, on = false;
  tick.push(() => {
    if (!ids) ids = ['drumHint', 'baseHint'].map(k => document.getElementById(k)).filter(Boolean);
    const now = !!(S && state.play && !state.panel) && ids.some(e => e.style.display !== 'none'); if (now !== on) { on = now; document.body.classList.toggle('placing', on); }
  });
})();
