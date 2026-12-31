/* ---------- stepshown: the step his goal line names is always in the workbench list (HELD.stepshown) ----------
   A page shows three open choices and hides the rest. On his save of 2026-12-31 the Starmetal pick and the Ruin line were among
   the hidden ones, while the goal line said to make them. Display only: prices, needs and order are untouched. After qol.js. */
(() => {
  if (!(window.HELD && HELD.stepshown)) return; let busy = false; const view0 = trackView;
  trackView = function (id) { const out = view0.apply(this, arguments); if (busy || id === 'project' || !S) return out; busy = true;
    try { const s = window.QOL_STEP && QOL_STEP(), u = s && UPGRADES.find(q => q.id === s.id); if (!u || u.track !== id || owned(u.id) || u.locked || blockerOf(u) || (u.needs && !owned(u.needs))) return out;
      const i = out.findIndex(v => v.u === u); if (i >= 0 && out[i].state !== 'silhouette') return out; if (i >= 0) out.splice(i, 1);
      const k = out.findIndex(v => v.state !== 'owned'); out.splice(k < 0 ? out.length : k, 0, { u, state: 'next' });
    } catch (e) { console.error('stepshown', e); } finally { busy = false; } return out; };
})();
