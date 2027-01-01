 




if (window.HELD && window.HELD.handheld) (() => {
  const B = document.body, xbox = () => B.classList.contains('xbox') || /xbox/i.test(navigator.userAgent), hand = () => B.classList.contains('hand'), live = () => !xbox() && typeof state !== 'undefined' && !state.pad;
  const H = '.hand:not(.xbox):not(.pad)', L = 'body:not(.hand):not(.xbox):not(.pad)', css = document.createElement('style'); css.textContent = `
  @media (orientation: portrait) { ${H} #panel.k-catalog .row:not(.done) { flex-wrap: wrap } ${H} #panel.k-catalog .row:not(.done) .l { flex: 1 1 calc(100% - 80px); max-width: calc(100% - 68px) } ${H} #panel.k-catalog .row:not(.done) .r { flex: 1 1 100%; max-width: 100%; text-align: left; margin: 0; padding-left: 68px } }
  ${L} .k-map .rows { flex-wrap: nowrap; gap: .4em } ${L} .k-map .row { font-size: .92em; padding: .35em .7em; min-width: 0; white-space: nowrap }`; document.head.appendChild(css);
  const say = t => { if (typeof t !== 'string' || !/ress X\b/.test(t)) return t; if (!hand()) return t.replace(/ress X\b/g, 'ress F');
    return t.replace(/\bpress X on it at the workbench/g, 'choose it at the workbench and tap Quick build').replace(/Press X on a gadget you own/g, 'Tap the button below on a gadget you own').replace(/\bPress X\b/g, 'Tap Use').replace(/\bpress X\b/g, 'tap Use'); };
  const b0 = UI.build; UI.build = function () { const p = b0.apply(this, arguments); if (!p || !live()) return p; p.head = say(p.head); for (const r of p.rows || []) { if (r.html) r.html = say(r.html); if (r.sub) r.sub = say(r.sub); } return p; };
  const t0 = toast; toast = function (t, ...a) { return t0.call(this, live() ? say(t) : t, ...a); };
})();
