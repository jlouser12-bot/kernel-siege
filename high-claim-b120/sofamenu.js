/* sofamenu.js: MENUS THAT READ FROM THE SOFA (switch HELD.sofamenu). Load after saving.js, made.js and audio.js, before main.js.
   Open any menu and know in two seconds what it says and what to press. It only rearranges what UI.build made: no act() of any row is changed, nothing is
   written to the save, and no picture is asked for that the menu did not ask for before. Everything here makes a menu lighter to draw, not heavier: a solid
   panel instead of a see-through one, no 80 pixel shadow, no blurred rows, no half-clear groups, the boxes behind an open menu switched off, and no box on
   top of it. With the switch at 0 or missing this file does nothing at all. */
if (window.HELD && window.HELD.sofamenu) (() => {
  const css = document.createElement('style'); css.textContent = `
  .menu #hud { visibility: hidden }
  #panel { font-size: clamp(15px, 2.55vh, 46px); width: min(88vw, 50em); max-height: 90vh; background: #2a1f3d; box-shadow: none; border-color: #6d5c86; padding: 1em 1.4em .8em }
  #panel h2 { font-size: 1.45em; margin-bottom: .3em }
  #panel .head { opacity: 1; margin-bottom: .6em } #panel i { opacity: 1; color: #d6cadf }
  #panel > * { flex-shrink: 0 } #panel > .rows { flex-shrink: 1; min-height: 0 }
  #panel .foot { opacity: 1; font-size: .9em; margin-top: .6em; min-height: 1.75em }
  #panel .foot .say { color: #ffdf9e; font-weight: 700 } #panel .foot .say::before { content: "▸ " }
  .row small { font-size: .9em; opacity: 1; color: #e6dcec } .row .r { font-size: .95em }
  .row.dim .l, .row.shadow .l { opacity: 1; filter: none; color: #cbbfd6 } .row.dim small { color: #cbbfd6 } .row.dim:not(.sel) { background: #ffffff08 } .row.done.sel .r, .row.done .r { font-size: .88em; opacity: 1; color: #d6cadf }
  .chip { font-size: 1em } .k-smelter .ri .chip { font-size: .92em } .rn small { font-size: .92em } .hv small { font-size: .68em; opacity: 1 }
  #panel.k-catalog, #panel.k-griffin { width: min(90vw, 62em) } #panel.k-smelter { width: min(92vw, 74em); max-height: 92vh } .k-smelter .cru { opacity: 1 } #panel.k-smelter { font-size: clamp(15px, 2.4vh, 44px) } .k-smelter .crus { margin: 0 0 .5em } .k-smelter p.head, .k-smelter p:empty { margin: 0 }
  #panel .foot .tip { display: block; min-height: 1.6em; color: #e6dcec; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
  .sl { display: block; margin: .15em 0 } .sl > b:first-child { color: #ffcf7a } .sbig { font-size: 1.12em }
  .sg { display: flex; gap: 1.4em; align-items: center } .sg img.gpic { float: none; margin: 0; width: 10.5em; height: 10.5em; flex-shrink: 0 } .sg .sgt { flex: 1; min-width: 0 }
  .sg .sl { display: flex; gap: .7em; align-items: center; min-height: 2.1em } .sg .sl > b:first-child { width: 5.6em; flex-shrink: 0 } .sg .sbig > b:first-child { width: 5em } .sg .chip { margin: 0 .4em 0 0 } .sg .bar { width: 14em; margin-left: 0 }
  .lg { display: grid; grid-template-columns: repeat(3, auto); gap: .25em 1.6em; margin: .7em 0; padding: .6em .9em; background: #ffffff10; border-radius: .8em } .lg b { color: #ffcf7a }
  .k-trade .row .r small { font-size: .88em } .k-trade .row .r b.c { font-size: 1.12em }
  `; document.head.appendChild(css);
  const num = n => Math.round(n).toLocaleString('en-US'), plain = h => String(h || '').replace(/<[^>]+>/g, ''), label = (t, x) => `<span class="sl"><b>${t}</b> <span>${x}</span></span>`;

  /* ---------- the answer to a press: the bottom line of the menu says it for a moment, then the buttons are back. qol.js sends it here ---------- */
  let ans = null, ansT = 0;
  UI.answer = (text, ms) => { ans = { text: String(text), t: performance.now(), k: state.panel }; clearTimeout(ansT); ansT = setTimeout(() => { ans = null; if (state.panel) UI.render(); }, Math.max(2200, Math.min(6500, Math.max(ms || 0, 1300 + ans.text.length * 45)))); setTimeout(() => { if (ans && state.panel) UI.render(); }, 0); };

  /* ---------- the trade post ---------- */
  let order = null, askAll = 0, lastSel = -1, rowSure = '', wantAll = {}, near = {}, free = new Set();
  /* what anything still to build, seen or not yet seen, could ever ask for. Finds from up high are kept back for all of it. The plain metals and stone, which the drills, the barge and any
     round of the lower skies bring back, are kept only for what is open now and for the whole of the home project he can see: they are what the trade post is for */
  const PLAIN = new Set(['stone', 'copper_ore', 'copper', 'tin_ore', 'tin', 'bronze', 'iron_ore', 'iron', 'skyglass', 'sunstone', 'storm_ore', 'stormsilver']);
  const everNeeded = () => { const base = {}, add = (m, k = 1) => { for (const i in m || {}) base[i] = (base[i] || 0) + m[i] * k; };
    for (const u of UPGRADES) if (!owned(u.id)) add(u.mats); try { for (const s of town.SITES.slice(S.town ? S.town.st | 0 : 0)) add(s.mats); } catch (e) { } try { const st = S.griffin ? S.griffin.stage | 0 : 0; if (st < 2) add(GRIFFIN.harnessCost); if (st < 3) add(GRIFFIN.saddleCost); } catch (e) { }
    return melt(base); };
  const melt = base => { let t = { ...base }; for (let p = 0; p < 7; p++) { const n = { ...base }; for (const r of RECIPES) { const lack = (t[r.out] || 0) - have(r.out); if (lack > 0) for (const i in r.in) n[i] = (n[i] || 0) + r.in[i] * lack; } t = n; } return t; }; // bars he lacks, worked back to what they are melted from
  /* all that is asked for now: every open upgrade, the rest of the climb his goal line leads up, and the home project; bars he lacks worked back to their metal */
  const nowNeeds = w => { const o = { ...yard }, add = (k, n) => { o[k] = (o[k] || 0) + n; }; for (const k in w) add(k, w[k].n); try { const c = window.wayOn && wayOn(); for (const u of c && c.climb ? c.climb.left : c ? [c.u] : []) for (const k in u.mats) add(k, u.mats[k]); } catch (e) { } return melt(o); };
  /* what his own drill has been bringing up by itself, and the bars made of only that. Crystals are never counted */
  const comesIn = () => { const o = new Set(['stone', 'copper_ore', 'tin_ore']); try { for (let i = 1; i <= (ST.drill | 0); i++) for (const [k] of DRILL.loot[i]) if (k !== 'prism') o.add(k); } catch (e) { } for (let p = 0; p < 2; p++) for (const q of RECIPES) if (PLAIN.has(q.out) && Object.keys(q.in).every(k => o.has(k))) o.add(q.out); return o; };
  let need = null, yard = {}; const homeNeeds = () => { const o = {}; try { for (const p of saving.list()) { const l = p.parts.filter(id => !owned(id)); if (!l.length) continue; for (const id of l) { const m = (UPGRADES.find(u => u.id === id) || {}).mats; for (const k in m) o[k] = (o[k] || 0) + m[k]; } break; } } catch (e) { } return o; };
  const keepOf = (w, id) => Math.max(PLAIN.has(id) ? yard[id] || 0 : need[id] ? need[id] + 10 : 0, w[id] ? w[id].n : 0); // ten over, for the odd drum or meal
  /* what stays, the same for one row and for the press that sells many kinds, so the rows add up to the big number and selling them one by one can never eat what the big press would have kept. */
  const kept = (w, id) => Math.max(keepOf(w, id), free.has(id) ? near[id] || 0 : wantAll[id] ? wantAll[id] + 10 : 0, 40);
  /* how much that is: what he must go out and find is kept for all later work, seen or not; plain metal and stone that the drill brings are kept for all that is asked for now, goal and home project included */
  const spareAll = w => { const out = []; let coin = 0; for (const id in ITEMS) { const n = have(id) - kept(w, id); if (n > 0) { out.push([id, n]); coin += n * sellPrice(id); } } return { out, coin }; };
  const page = {
    trade(p, ui) {
      if (lastSel !== ui.sel) rowSure = ''; lastSel = ui.sel;
      const w = p.wanted || {}, sells = p.rows.filter(r => r.qid), prints = p.rows.filter(r => /^<b>Blueprint:/.test(r.html || '')), rest = p.rows.filter(r => !sells.includes(r) && !prints.includes(r)), worth = r => Math.max(0, have(r.qid) - (r.qkeep || 0)) * sellPrice(r.qid);
      need = wantAll = everNeeded(); yard = homeNeeds(); near = nowNeeds(w); free = comesIn();
      if (askAll) { const a = spareAll(w); p.title = 'Sell all spare?'; const big = [...a.out].sort((x, y) => sellPrice(y[0]) * y[1] - sellPrice(x[0]) * x[1]), rest = big.length > 24 ? big.splice(23) : []; p.head = `<span class="lg">${big.map(([id, n]) => `<span>${esc(ITEMS[id].name)} <b>${num(n)}</b></span>`).join('')}${rest.length ? `<span>and <b>${rest.length} more kinds</b></span>` : ''}</span>A sale cannot be taken back.`; p.rows = [{ html: '<b>Keep it all</b>', act: () => { askAll = 0; ui.sel = 0; } }, { html: 'Sell all of this', right: `<b class="c">${num(a.coin)} coin</b>`, act: () => { askAll = 0; let c = 0; for (const [id, n] of spareAll(w).out) c += sell(id, n); order = null; toast(`Sold all spare for ${num(c)} coin.`); } }]; p.foot = `${key('A', 'Enter')} choose · ${key('B', 'Esc')} back`; return; }
      /* the list now puts the dearest pile first, so a pile that something further on will ask for must not be a sale of everything: A sells down to what is still wanted, then, as before, asks before the rest */
      for (const r of sells) { const id = r.qid, k = kept(w, id), n = have(id), why = Math.max(keepOf(w, id), free.has(id) ? near[id] || 0 : wantAll[id] || 0) >= k - 10 && k > 40 || w[id]; if (k <= (r.qkeep || 0)) continue; r.qkeep = k; r.sub = r.sub ? r.sub.replace(/^(?:Keep \d+|Keep these): (.*)$/, (_, t) => `${n > k ? `Keep ${k}` : 'Keep these'}: ${t.replace(/ and \d+ more$/, '')} and later work`) : `${n > k ? `Keep ${k}` : 'Keep these'}: ${yard[id] === k ? `the ${esc(saving.list().find(p => p.parts.some(q => !owned(q))).name.toLowerCase())} takes them` : why ? `later work asks for ${ITEMS[id].bar || /s$/.test(ITEMS[id].name) ? 'them' : 'it'}` : 'a small store for repairs, drums and meals'}`;
        if (n > k) { const all0 = r.act, s = n - k; if (rowSure === id) r.right = `<b class="no">Sell the ${num(s)} spare for ${num(s * sellPrice(id))} coin? Press again</b>`; else r.right = ''; r.act = () => { if (rowSure !== id) { rowSure = id; ui.render(); return; } rowSure = ''; const m = have(id) - k; if (m <= 0) return all0(); const c = sell(id, m); toast(`Sold ${m} for ${num(c)} coin. Kept ${k}.`); }; } }
      for (const r of sells) if (r.qkeep && have(r.qid) <= r.qkeep) r.act = () => { rowSure = ''; UI.answer ? UI.answer('Kept for later work. X sells one at a time, if you want to all the same.', 3600) : 0; }; // A never sells what is kept: that takes X, one by one, on purpose
      const fresh = !order; if (fresh) order = Object.fromEntries(sells.slice().sort((a, b) => worth(b) - worth(a)).map((r, i) => [r.qid, i])); // worked out once, when the menu opens: rows must not move under his thumb while he sells
      sells.sort((a, b) => (order[a.qid] ?? 999) - (order[b.qid] ?? 999));
      for (const r of sells) { if (/press again/i.test(r.right)) continue; const n = have(r.qid), s = Math.max(0, n - (r.qkeep || 0)), c = sellPrice(r.qid); r.right = s ? `<b class="c">${num(s * c)} coin</b><small>${r.qkeep ? `for the ${num(s)} spare` : `for all ${num(n)}`} · ${c} each</small>` : `<small>nothing to spare · ${c} each</small>`; r.dim = !s; }
      const a = spareAll(w), top = []; 
      if (a.out.length > 1) top.push({ html: '<b>Sell all spare</b>', sub: `${a.out.length} kinds. Keeps your finds, and metal for what is next. You see the list first.${typeof homePlot !== 'undefined' && homePlot ? ' ' + homePlot.wouldStart(a.coin) : ''}`, right: `<b class="c">${num(a.coin)} coin</b>`, act: () => { askAll = 1; ui.sel = 0; } });
      for (const r of prints) { const b = /(\d+) coin/.exec(plain(r.right)); r.html = `<span class="tick">${b && S.coin >= +b[1] ? '★' : '•'}</span>${r.html}`; }
      p.rows = [...top, ...prints, ...sells, ...rest]; if (fresh) ui.sel = lastSel = sells.length ? top.length + prints.length : 0; /* opens on the best single sale: never on the row that sells many kinds */ p.head = `You have <b>${num(S.coin)} coin</b>.${sells.length ? ' Best sale first; what you still need is kept back.' : ' The merchant ship collects what you leave here and pays in coin.'}`; p.foot = p.foot.replace('sell the spare, then all', 'sell the spare').replace('sell one, hold to keep selling', 'sell one (hold for more)');
    },
    catalog(p) {
      for (const r of p.rows) if (r.right === 'made, in use') r.right = '';
      const s = window.QOL_STEP && QOL_STEP(), at = s && p.rows.find(r => r.img === s.id && !r.done); if (at) for (const r of p.rows) if (r.next !== undefined || r === at) r.next = r === at; // the page opens on the step his goal line names
      p.head = p.head.replace(/Gadgets only work while they sit in a slot on your pack: (<b>.*?<\/b>) slots in use\. Press X on a gadget you own to put it on or take it off\./, '$1 slots in use. X puts a gadget on or takes it off.');
      p.foot = p.foot.replace(' (smelts the bars it lacks)', '').replace(/ · ★ something there is ready to make/, ' · ★ ready').replace(/ · <b class="key">LT \/ RT<\/b> jump/, '');
    },
    pause(p, ui) {
      const s = window.QOL_STEP && QOL_STEP(), g = s ? null : guideStep(), i = p.rows.findIndex(r => r.html === 'Picture'), pic = /Picture now: (.*?)(?:<br>|$)/.exec(p.head), saved = plain((/(?:<br>)([^<]*played[^<]*)/.exec(p.head) || [])[1]);
      if (i >= 0 && pic) p.rows[i].sub = `Picture now: ${pic[1]}`;
      const full = p.head; p.head = (s ? `<span class="sbig">${label(s.to ? `To ${esc(s.to)}${s.of > 1 ? `, step ${s.step} of ${s.of}` : ''}` : 'The last work', `<b>${esc(s.name)}</b>`)}</span>${label('Now', s.why)}${s.rest ? label('After that', s.rest) : ''}` : g ? label('To do', esc(!state.pad && g.keys || g.text)) : '') + (saved ? `<span class="sl"><i>${saved}</i></span>` : '');
      const take = h => { const k = p.rows.findIndex(r => r.html === h); return k < 0 ? [] : p.rows.splice(k, 1); }, back = take('Back to the claim'), map = take('Map of the claim');
      more.pause = full; p.rows = [...back, ...map, { html: 'What you can make, and your pick', right: 'open', sub: 'Everything ready to make, what your pick can do, and the whole way in words.', act: () => ui.open('more') }, ...p.rows]; p.foot = p.foot.replace(/ · <b class="key">LT \/ RT<\/b> jump/, '');
      /* what the chosen row is for stands in one fixed line above the buttons: the rows keep their height, so moving down the list redraws two rows and not the whole list */
      const cur = p.rows[Math.max(0, Math.min(p.rows.length - 1, ui.sel))], tip = cur && cur.sub ? plain(cur.sub) : ''; for (const r of p.rows) r.sub = ''; p.foot = `<span class="tip">${tip.length > 88 && !/^Picture now/.test(tip) ? tip.replace(/([.!?]) .*$/, '$1') : tip}</span>${p.foot}`;
    },
    griffin(p, ui) {
      const f = typeof griffin !== 'undefined' && griffin.facts && griffin.facts(); if (!f) return; const has = (r, re) => re.test(plain(r.html)), fits = p.rows.filter(r => /class="tick"/.test(r.html)), fills = p.rows.filter(r => has(r, /^Fill the pouch with /)), feeds = p.rows.filter(r => has(r, /^Feed (?:it|him|her) /)), stay = p.rows.filter(r => has(r, /^(?:Call|Ask) (?:it|him|her) to /)), none = p.rows.filter(r => has(r, /^Nothing here /)), info = p.rows.filter(r => has(r, /^Feed pouch/)), others = p.rows.filter(r => ![...fits, ...fills, ...feeds, ...stay, ...none, ...info].includes(r)); // fits: harness, saddle, perch
      if (more.griffin) { p.title = `More about ${f.name}`; p.head = p.head.replace(/<img class="pv gpic"[^>]*>/, '').replace(/<br>Growing <span class="bar">.*?<\/span>[^<]*/, ''); p.rows = [{ html: `Back to ${esc(f.name)}`, act: () => { more.griffin = 0; ui.sel = 0; } }, ...others]; p.foot = `${key('A', 'Enter')} choose · ${key('◀ ▶', '← →')} change · ${key('B', 'Esc')} back`; return; }
      const img = (/<img class="pv gpic"[^>]*>/.exec(p.head) || [''])[0], food = r => plain(r.html).replace(/^(?:Fill the pouch with|Feed \S+) /, '');
      /* one row to fill the pouch and one to feed by hand, each with the food to choose left and right, instead of two rows for every ore he owns */
      const pickRow = (list, slot, html, right, sub, ready) => { if (!list.length) return []; let k = list.findIndex(r => food(r) === choice[slot]); if (k < 0) k = 0; const r = list[k], step = d => { choice[slot] = food(list[(k + d + list.length) % list.length]); }; return [{ html, right: `◀ ${esc(food(r))} ▶${right}`, sub: sub(r), ready, left: () => step(-1), rightAct: () => step(1), act: r.act }]; };
      const count = r => (/you have (\d+)/.exec(plain(r.right) + ' ' + plain(r.sub)) || [])[1], does = r => plain(r.sub).replace(/ · you have \d+/, '').replace(/\s*Uses \d+\./, '').replace(/\.\s*$/, '');
      p.title = f.name; p.rows = [...fits, ...pickRow(fills, 'fill', 'Fill the feed pouch', '', r => `${f.pouch ? `<b>${f.pouch.n} of ${f.pouch.cap}</b> meals in it. ` : ''}${does(r).replace(/^./, c => c.toUpperCase())}. You have ${count(r)}.`), ...pickRow(feeds, 'feed', 'Feed him by hand', '', r => `<b>${f.hungry ? 'He is hungry' : `Full for ${f.fullFor}`}</b>. ${does(r).replace(/^./, c => c.toUpperCase())}. You have ${count(r)}.`, f.hungry), ...none, ...stay.map(r => ({ ...r, sub: '' })), { html: `More about ${esc(f.name)}`, sub: '', right: 'temper, looks, name', act: () => { more.griffin = 1; ui.sel = 0; } }];
      const need = f.need ? Object.keys(f.need).map(k => { const ok = have(k) >= f.need[k]; return `<span class="chip ${ok ? 'ok' : 'no'}"><img class="mi" data-pv="item:${k}" alt=""><b>${f.need[k]} ${esc(ITEMS[k].name.toLowerCase())}</b> <i>${ok ? '✓' : `you have ${have(k)}`}</i></span>`; }).join('') : '';
      p.head = `<span class="sg">${img}<span class="sgt"><span class="sl sbig"><b>${esc(f.kind[0].toUpperCase() + f.kind.slice(1))}</b> <span class="bar"><i style="width:${f.pct}%"></i></span> <span>${f.pct}% · ${f.tall}</span></span>${label('Next', `<b>${esc(f.next[0])}</b>${f.next[1] ? `, ${esc(f.next[1])}` : ''}`)}${need && !fits.length ? label(f.gear[0].toUpperCase() + f.gear.slice(1), need) : ''}${f.ride ? label(f.stage > 2 ? 'Riding' : 'First ride', esc(f.ride)) : ''}</span></span>`;
      p.foot = `${key('A', 'Enter')} choose · ${key('◀ ▶', '← →')} change food · ${key('B', 'Esc')} close`;
    },
    pack(p) { p.head = p.head.replace(/<b>(\d+) coin<\/b>/, (_, n) => `<b>${num(+n)} coin</b>`); for (const r of p.rows) if (/^Your pick:/.test(r.html || '')) r.sub = String(r.sub).replace(' Each pick has only its own ability.', ''); },
    ledger(p) { // two facts to a line, in columns, instead of three lines of small print
      const [top, tracks, , a, b, c] = p.head.split('<br>'); if (!b) return; const cells = t => t.split(' · ').map(x => { const [k, v] = x.split(': '); return v ? `<span>${k.replace(/^./, q => q.toUpperCase())} <b>${/^\d+$/.test(v) ? num(+v) : v}</b></span>` : `<span>${x.replace(/played (.*)/, 'Played <b>$1</b>')}</span>`; }).join('');
      p.head = `<span class="sl sbig">${top}</span><span class="lg">${cells(tracks)}</span><span class="lg">${cells(a + ' · ' + b)}</span>${c ? `<span class="sl">${c}</span>` : ''}`; },
    more(p, ui) { p.title = 'What you can make, and your pick'; p.head = more.pause || ''; p.rows = [{ html: 'Back to the pause menu', act: () => ui.open('pause') }]; p.foot = `${key('A', 'Enter')} back · ${key('B', 'Esc')} close`; },
  };
  const more = { pause: '', griffin: 0 }, choice = {};
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (!p) return p; try { const f = page[state.panel]; if (f) f(p, this); } catch (e) { console.error('sofamenu', e); } if (ans && ans.k === state.panel) p.foot = `<span class="say">${esc(ans.text)}</span>`; return p; };
  const open0 = UI.open; UI.open = function (k) { order = null; askAll = 0; rowSure = ''; more.griffin = 0; ans = null; return open0.apply(this, arguments); };
  /* a press that shut the menu as well: its answer moves to the side of the picture */
  const close0 = UI.close; UI.close = function () { const a = ans; ans = null; const r = close0.apply(this, arguments); if (a && !state.panel && performance.now() - a.t < 400) toast(a.text); return r; };
  const input0 = UI.input; UI.input = function (i) { if (i && i.b && state.panel === 'griffin' && more.griffin) { more.griffin = 0; this.sel = 0; sfx('ui'); this.render(); return; } if (i && i.b && state.panel === 'trade' && askAll) { askAll = 0; this.sel = 0; sfx('ui'); this.render(); return; } if (i && i.b && state.panel === 'more') { this.open('pause'); return; } return input0.apply(this, arguments); };
})();
