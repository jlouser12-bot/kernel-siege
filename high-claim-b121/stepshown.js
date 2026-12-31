 


(() => {
  if (!(window.HELD && HELD.stepshown)) return; let busy = false; const view0 = trackView;
  trackView = function (id) { const out = view0.apply(this, arguments); if (busy || id === 'project' || !S) return out; busy = true;
    try { const s = window.QOL_STEP && QOL_STEP(), u = s && UPGRADES.find(q => q.id === s.id); if (!u || u.track !== id || owned(u.id) || u.locked || blockerOf(u) || (u.needs && !owned(u.needs))) return out;
      const i = out.findIndex(v => v.u === u); if (i >= 0 && out[i].state !== 'silhouette') return out; if (i >= 0) out.splice(i, 1);
      const k = out.findIndex(v => v.state !== 'owned'); out.splice(k < 0 ? out.length : k, 0, { u, state: 'next' });
    } catch (e) { console.error('stepshown', e); } finally { busy = false; } return out; };
})();
