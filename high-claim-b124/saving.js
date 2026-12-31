 



const SAVING = [{ id: 'observatory', name: 'Observatory', parts: ['g_scope1', 'g_scope2', 'g_scope3'] }, { id: 'organ', name: 'Wind organ', parts: ['g_organ1', 'g_organ2', 'g_organ3'] }];
const saving = !(window.HELD && window.HELD.savings && (window.HELD.observatory || window.HELD.organ)) ? null : (() => {
  const U = id => UPGRADES.find(u => u.id === id), list = () => SAVING.filter(p => U(p.parts[0])), left = p => p.parts.filter(id => !owned(id));
   
  function saved(u, kept = {}) { const coin = Math.max(0, S.coin - (kept.coin || 0)), have0 = k => Math.max(0, have(k) - (kept[k] || 0)); let all = u.coin || 0, got = Math.min(coin, all); for (const k in u.mats) { const v = ITEMS[k].price; all += u.mats[k] * v; got += Math.min(have0(k), u.mats[k]) * v; } return { p: Math.floor(got / Math.max(1, all) * 100 + 1e-6), coin: Math.min(S.coin, u.coin || 0), need: u.coin || 0, bars: Object.keys(u.mats).filter(k => have(k) >= u.mats[k]).length, of: Object.keys(u.mats).length }; }
  const bar = p => `<span style="display:inline-block;vertical-align:middle;width:11em;height:.75em;border-radius:.4em;background:#ffffff1c;box-shadow:inset 0 0 0 1.5px #ffffff40;overflow:hidden;margin:0 .6em 0 0"><span style="display:block;height:100%;width:${p}%;background:repeating-linear-gradient(115deg,#ffcf7a 0 .5em,#f0b45a .5em 1em)"></span></span>`;
  function page(p) { const ls = list(), now = ls.find(q => left(q).length), after = ls[ls.indexOf(now) + 1]; if (!now) return; const ids = ls.flatMap(q => q.parts), id = left(now)[0], at = p.rows.findIndex(r => r.img === id), row = p.rows[at]; if (!row || row.sil) return;
    const keep = p.rows.filter(r => !(r !== row && !r.done && ids.includes(r.img))), u = U(id), s = saved(u), n = now.parts.indexOf(id) + 1; keep.splice(keep.indexOf(row), 1); keep.push(row);
    row.html = row.html.replace(/<\/span>.*$/, '</span>') + `${esc(u.name)} <i style="white-space:nowrap">· part ${n} of ${now.parts.length}</i>`; const short = s.need - s.coin;
    row.sub = row.sub.replace(/ Saved so far:[^<]*/, '').replace('<br>', `<br><span style="display:block;margin:.35em 0 .3em">${bar(s.p)}<b>${s.p}% saved</b> · ${short > 0 ? `${short.toLocaleString('en-US')} coin to go` : 'coin ready'} · ${s.bars === s.of ? 'every bar ready' : `${s.bars} of ${s.of} kinds of bars ready`}</span>`);
    if (after && left(after).length) { const kept = {}; for (const q of left(now)) { const w = U(q); kept.coin = (kept.coin || 0) + (w.coin || 0); for (const k in w.mats) kept[k] = (kept[k] || 0) + w.mats[k]; }   const a = saved(U(left(after)[0]), kept); keep.push({ img: left(after)[0], sil: 1, dim: true, html: '<span class="tick">?</span>And after that, something else for the island', sub: `You will see what it is when the ${now.name.toLowerCase()} is finished. With the ${now.name.toLowerCase()} paid for, you would still hold ${a.p}% of its first part.`, act: () => toast(`Finish the ${now.name.toLowerCase()} first.`) }); }
    p.rows = keep; }
  const b0 = UI.build; UI.build = function () { const p = b0.call(this); try { if (state.panel === 'catalog' && !this.swapFor && TRACKS[this.tab] && TRACKS[this.tab].id === 'project') page(p); } catch (e) { console.error('saving', e); } return p; };
  return { saved: id => saved(U(id)), list };
})();
