 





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
