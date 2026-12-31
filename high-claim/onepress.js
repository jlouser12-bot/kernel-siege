 




(() => {
  if (!(window.HELD && HELD.onepress) || typeof UI === 'undefined') return;
  const OPEN = .28, ASK = .4, SHOPS = new Set(['trade', 'catalog', 'smelter', 'pack', 'drill', 'griffin', 'kit', 'orders', 'gems']); let till = -1, was = null; const st = window.onepress = { held: 0 };
  const asks = () => { const r = UI.rows && UI.rows[UI.sel]; return r ? /are you sure|again to|press again/i.test((r.html || '') + ' ' + (r.right || '') + ' ' + (r.sub || '')) : false; };
  const open0 = UI.open; UI.open = function (k) { const from = state.panel, r = open0.apply(this, arguments); if (!from && SHOPS.has(state.panel)) till = Math.max(till, state.t + OPEN); return r; };
  const input0 = UI.input; UI.input = function (i) {
    if (!i || !(i.a || i.x)) return input0.apply(this, arguments);
    if (state.t < till && state.t > till - 1 && SHOPS.has(state.panel)) { st.held++; i = { ...i, a: 0, x: 0 }; return Object.values(i).some(Boolean) ? input0.call(this, i) : undefined; }
    const q = asks(), r = input0.call(this, i); if (!q && asks()) till = state.t + ASK; return r; };
})();
