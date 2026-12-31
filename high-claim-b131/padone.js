 





(() => {
  if (window.NO_PADONE || !navigator.getGamepads) return; const ask = navigator.getGamepads.bind(navigator), raw = () => ask() || [];
  const out = { id: '', index: 0, connected: true, mapping: '', timestamp: 0, axes: [0, 0, 0, 0], buttons: [], vibrationActuator: null, hapticActuators: null }, list = [out], none = []; let cur = -1;
  const down = (b, i) => !!b && (i === 6 || i === 7 ? b.value > .35 || b.pressed && b.value === 0 : b.pressed || b.value > .5), used = g => { for (let i = 0; i < g.buttons.length; i++) if (down(g.buttons[i], i)) return true; for (const a of g.axes) if (Math.abs(a) > .5) return true; return false; };
  const one = () => { let now = null, first = null, busy = null; for (const g of raw()) { if (!g || !g.connected || g.buttons.length < 10) continue; if (g.index === cur) now = g; if (!first || g.mapping === 'standard' && first.mapping !== 'standard') first = g; if (!busy && used(g)) busy = g; }
    const g = now && (!busy || used(now)) ? now : busy || first; if (!g) { cur = -1; return none; } cur = g.index;
    out.id = g.id; out.index = g.index; out.mapping = g.mapping; out.timestamp = g.timestamp; out.vibrationActuator = g.vibrationActuator || null; out.hapticActuators = g.hapticActuators || null;
    const n = g.buttons.length; while (out.buttons.length < n) out.buttons.push({ pressed: false, touched: false, value: 0 }); out.buttons.length = n;
    for (let i = 0; i < n; i++) { const b = g.buttons[i], q = out.buttons[i], t = i === 6 || i === 7; q.pressed = down(b, i); q.value = t && !q.pressed ? 0 : b.value; q.touched = !!b.touched; }
    for (let i = 0; i < Math.max(4, g.axes.length); i++) { const v = g.axes[i] || 0; out.axes[i] = Math.abs(v) < .14 ? 0 : v; } return list; };
  navigator.getGamepads = () => { try { return one(); } catch { return raw(); } }; window.PadOne = { raw, get index() { return cur; } };
})();
