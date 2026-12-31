'use strict';
 








window.HOMECARE = (() => {
  const ASK = 10; let openAt = -1e9, arm = null, shutAt = -1e9; const now = () => performance.now();
  const open0 = UI.open; UI.open = function (k) { if (k === 'smelter' && state.panel !== 'smelter') openAt = now(); arm = null; return open0.apply(this, arguments); };
  const close0 = UI.close; UI.close = function () { if (state.panel) shutAt = now(); return close0.apply(this, arguments); };
  const input0 = UI.input; UI.input = function (i) { if (state.panel === 'smelter' && arm && (i.a || i.up || i.down || i.left || i.right)) arm = null; return input0.apply(this, arguments); };
  const list = () => RECIPES.filter(x => !(x.needs && !ST[x.needs] && !S.stats.reef)), many = r => r.needs && !ST[r.needs] ? 0 : Math.min(200, ...Object.entries(r.in).map(([k, n]) => Math.floor(have(k) / n)));
  const eatsBars = r => Object.keys(r.in).some(k => ITEMS[k] && ITEMS[k].bar), waits = r => S.smelt.slice(ST.smeltSlots).filter(x => x.r === r.id).length;
  const plural = (n, k) => `${n} ${ITEMS[k].name.toLowerCase()}${n > 1 && /(ingot|bar|crystal)$/.test(ITEMS[k].name) ? 's' : ''}`, uses = (r, n) => Object.entries(r.in).map(([k, c]) => plural(c * n, k)).join(' and ');
  const what = r => { if (!eatsBars(r)) return null; const can = many(r), w = waits(r); return can > ASK ? { k: 'all', n: can, foot: `melt all ${can}`, ask: `press again: melts ${can}, uses ${uses(r, can)}` } : !can && w ? { k: 'back', n: w, foot: `take back the ${w} still waiting`, ask: `press again: ${w} waiting ${w > 1 ? 'bars are' : 'bar is'} not made, you get ${uses(r, w)} back` } : null; };
  const back = r => { let n = 0; for (let i = S.smelt.length - 1; i >= ST.smeltSlots; i--) if (S.smelt[i].r === r.id) { S.smelt.splice(i, 1); for (const k in r.in) give(S.stock, k, r.in[k]); n++; } Save.dirty = true; if (n) { sfx('drop'); toast(`Taken back: ${uses(r, n)}.`); } };
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (state.panel !== 'smelter' || !p || !p.rows) return p;
    const L = list(); if (L.length !== p.rows.length) return p;
    p.rows.forEach((row, i) => { const r = L[i], alt = row.alt; row.alt = () => { if (now() - openAt < 500) return; const w = what(r); if (!w) { arm = null; return alt(); }
      if (!arm || arm.id !== r.id || arm.k !== w.k || now() - arm.at > 8000) { arm = { id: r.id, k: w.k, at: now() }; sfx('ui'); return; } if (now() - arm.at < 250) return; arm = null; if (w.k === 'all') alt(); else back(r); }; });
    const r = L[this.sel], w = r && what(r), on = w && arm && arm.id === r.id && arm.k === w.k && now() - arm.at <= 8000;
    if (w) { const K = key('X', 'F'), at = p.foot.indexOf(K); if (at >= 0) { const end = p.foot.indexOf(' · ', at); p.foot = on ? `${K} <b>${w.ask}</b>` : p.foot.slice(0, at) + `${K} ${w.foot}` + (end < 0 ? '' : p.foot.slice(end)); } }
    return p; };
  return { what, get arm() { return arm; }, shut: ms => now() - shutAt < ms };
})();
