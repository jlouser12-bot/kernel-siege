'use strict';
 
 
 
 
 
const newPage = !(window.HELD && window.HELD.newpage) ? null : (() => {
  const OLD = 109, MORE = 6, has = id => !!(S && S.up && S.up[id]), on = k => !!(window.HELD && window.HELD[k]);
  const spare = () => { try { return !has('g_scope1') && !!window.spareStart && /^Enough to start/.test(window.spareStart()); } catch { return false; } };
  const seenLow = () => Object.keys(S.seen || {}).some(k => /^shoal/.test(k));
  const THREE = [
    ['Something has surfaced in the cloud sea, east of home', 'a_glider3', 'Flying', () => on('shoals') && !seenLow() && has('a_glider1')],
    ['Skye grows faster and packs his own pouch', 'c_pouch', 'Skye', () => S.griffin && S.griffin.born && (S.griffin.stage | 0) < 3 && has('c_pouch') && on('skyepace')],
    ['“Sell all spare” is enough to start the observatory', 'g_scope1', 'Home', spare],
  ], REST = [
    ['Fall, and you wake by the nearest fire. A tall light marks your ore', 'p_lantern', 'Out there', () => on('campkeep')],
    ['Ice looks like cut crystal, and trees that hide you open up', 'item:glacier', 'Out there', () => on('ice') && on('seethru') && !!ST.cable6],
    ['Sound could fail before. It should play now, with new music', 'n_bell', 'Everywhere', () => on('tunes')],
    ['The smelter pours, and the merchant ship comes for what you sell', 'w_smelter', 'Home', () => on('pour') && on('merchant')],
    ['A new map of every sky you know. Press A here to open it', 't_maps', 'Flying', () => on('bigmap'), () => UI.open('map')],
    ['Wingbeats: a harness in the Air tab that lifts you a little', 'a_flap1', 'Flying', () => on('flaps') && has('a_storm') && !has('a_flap1')],
    ['Skye flies along with you and notices what you do', 'c_whistle', 'Skye', () => S.griffin && S.griffin.born && on('wingmate')],
    ['Your first belt lays itself. Look for the dotted outline by the smelter', 'w_sorter', 'Home', () => !(S.base && S.base.belts && S.base.belts.length)],
  ];
  const good = l => l.filter(r => { try { return !!r[3](); } catch { return false; } });
  let three = null, list = null;
  const pick = (s, f) => { if (s !== S || !f || f >= OLD) return null; if (!three || three.s !== s) { const a = good(THREE); three = { s, a: a.concat(good(REST)).slice(0, 3) }; } return three.a; };
   
  const lines = (s, f) => { const a = pick(s, f); return a && a.length === 3 ? a.map(r => r[0]) : null; };
   
  const keep = f => { if (f && !S.newFrom && !(list && list.s === S)) S.newFrom = f; };
   
  const since = () => S.newFrom || (S.news && S.news < (window.BUILD || 0) ? S.news : 0);
  const rows = f => { const t = pick(S, f); if (t) return t.concat(good(REST).filter(r => !t.includes(r))).slice(0, 3 + MORE);
    return News.NEWS.filter(n => n[0] > f && n[0] <= window.BUILD && n[1]).sort((a, b) => (b[2] || 0) - (a[2] || 0) || b[0] - a[0]).slice(0, 3 + MORE).map(n => [n[1].replace(/\.$/, ''), '', '']); };
  const fresh = () => { if (list && list.s === S) return list.r; const f = since(); if (!f || !(S.playtime > 60)) return null; const r = rows(f); return r.length ? r : null; };
   
  const row = () => { const r = fresh(); return r ? [{ html: 'New since you last played', right: 'open', sub: `${r.length === 1 ? 'One thing' : `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][r.length]} things`}, in a few words.`, act: () => { list = { s: S, r }; UI.open('fresh'); if (S.newFrom) { delete S.newFrom; Save.dirty = true; } } }] : []; };
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (state.panel !== 'fresh' || !p) return p;
    p.title = 'New since you last played'; p.head = ''; const back = () => UI.open('pause');
    p.rows = [...((list && list.r) || []).map(r => ({ img: r[1] || undefined, html: esc(r[0]), right: r[2] ? `<small>${r[2]}</small>` : '', act: r[4] || back })), { html: 'Back to the pause menu', act: back }];
    p.foot = `${key('A', 'Enter')} back · ${key('B', 'Esc')} back`; return p; };
  const input0 = UI.input; UI.input = function (i) { if (i && i.b && state.panel === 'fresh') { this.open('pause'); return; } return input0.apply(this, arguments); };
  const css = document.createElement('style'); css.textContent = `
  .k-fresh .rows { gap: .3em } .k-fresh .row { padding-top: .3em; padding-bottom: .3em; min-height: 0; align-items: center } .k-fresh .row img.pv { width: 2.5em; height: 2.5em } .k-fresh .head { display: none } .k-fresh .row .r small { opacity: .8 }`; document.head.appendChild(css);
  return { lines, keep, row, since, get list() { return fresh(); } };
})();
