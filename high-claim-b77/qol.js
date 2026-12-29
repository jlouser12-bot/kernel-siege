// Small comforts layered over the menus (quality of life thread). Load after ui.js, before main.js.
// It only wraps UI.build and toast, so ui.js and game.js stay untouched. Nothing here writes to the save.
(() => {
  const GOLD = '<b style="color:#ffcf7a">', pic = id => `<img class="mi" data-pv="item:${id}" alt="">`;
  const openUps = () => { const out = []; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') out.push({ u: v.u, t }); return out; };
  // what the upgrades he can see right now ask for, per item: { n, names }
  const wanted = () => { const w = {}; for (const { u } of openUps()) for (const k in u.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); e.n += u.mats[k]; e.names.push(u.name); } return w; };
  const chips = bag => { const ids = Object.keys(ITEMS).filter(i => bag[i] > 0); return ids.length ? ids.map(i => `<span class="chip">${pic(i)}<b>${bag[i]}</b> ${esc(ITEMS[i].name.toLowerCase())}</span>`).join('') : 'empty'; };

  let ctrlText = '', mapZoom = null, mapOre = 'all', spareSure = null, spareSel = -1;
  // Long roads for the map. Other threads can add theirs: QOL_ROADS.push({ sky, name, end (the last island's map name, optional), started: () => bool, done: () => bool })
  const ROADS = window.QOL_ROADS = [
    { sky: 'Crystal heights', name: 'West, the Chime road', end: 'The Great Bell', started: () => S.seen.crestw2, done: () => S.road && S.road.w && S.road.w.bell },
    { sky: 'Crystal heights', name: 'South, the Lantern deeps', end: 'The Mother cap', started: () => S.seen.crests2, done: () => S.road && S.road.s && S.road.s.cap },
    { sky: 'Crystal heights', name: 'North, the Cold fall', end: 'The Anvil', started: () => S.seen.crestn2, done: () => S.road && S.road.n && S.road.n.anvil },
  ];
  // after making something you have to go and use, say where it is (the stock line said "in use straight away, nothing to equip")
  const WHERE = { n_stream1: 'Raise a beacon from the pack menu when you are far from home, then fly the stream from the wind vane in your yard.', t_line1: 'Stand at the rim of any island and press X to cast.', w_garden1: 'It stands in the yard: walk up to a plot and press X to plant raw ore.', w_orders1: 'It stands in the yard: walk up to a slate to see what the buyers want.', t_thumper1: 'Set it down from the pack menu.', a_vent1: 'Set one down from the pack menu.', n_drum1: 'Build one from the pack menu, at the edge you want to cross.', w_kit: 'Set pieces down from the pack menu.' };
  const tweak = {
    trade(p, ui) {
      if (spareSel !== ui.sel) spareSure = null; spareSel = ui.sel;
      const w = wanted(), ids = Object.keys(ITEMS).filter(id => have(id) > 0), byName = {}; for (const id in ITEMS) byName[ITEMS[id].name.toLowerCase()] = id;
      p.rows.forEach((r, i) => {
        if (!r.html || !r.html.includes('class="dot"')) return; let id = i < ids.length ? ids[i] : null;
        if (!id) { const m = /Buy 5 (.+)$/.exec(r.html.replace(/<[^>]+>/g, '')); id = m && byName[m[1].replace(/&#39;/g, "'")]; } if (!id) return;
        if (i < ids.length) r.qid = id;
        r.html = r.html.replace(/<span class="dot"[^>]*><\/span>/, pic(id) + ' '); // a picture with its own shape, not a colour dot
        if (i < ids.length && w[id] && have(id) > w[id].n) { // A sells only the spare first, so what his open upgrades want stays; once he is down to that amount A is the old sell-all with its confirmation
          const spare = have(id) - w[id].n, price = sellPrice(id), tag = id + ':spare', all0 = r.act;
          r.right = spareSure === tag ? `<b class="no">Sell the ${spare} spare for ${spare * price} coin: press again to confirm</b>` : `${price} coin each · the ${spare} spare for ${spare * price}`;
          r.act = () => { if (spareSure !== tag) { spareSure = tag; ui.render(); return; } spareSure = null; if (have(id) - w[id].n !== spare) return all0(); const c = sell(id, spare); toast(`Sold ${spare} for ${c} coin. Kept ${w[id].n}.`); };
        }
        if (i < ids.length && w[id]) { const n = have(id), e = w[id]; r.qkeep = e.n; r.sub = `${n > e.n ? `Keep ${e.n}` : 'Keep these'}: wanted for ${esc(e.names[0])}${e.names.length > 1 ? ` and ${e.names.length - 1} more` : ''}`; }
      });
      p.foot = p.foot.replace('sell all', 'sell the spare, then all').replace('sell one', 'sell one, hold to keep selling');
    },
    pack(p, ui) {
      for (const r of p.rows) { if (!r.html) continue; if (r.html.startsWith('In your pack')) r.sub = chips(S.pack); else if (r.html === 'In the stockpile') r.sub = chips(S.stock); }
      // more than one pair of special wings earned: a row to choose which pair he wears (upgrades thread's feats.wings; named in words, never by colour)
      try { const W = typeof feats !== 'undefined' && feats.wings, own = W && W.owned ? W.owned() : []; if (own.length >= 2) { const cur = W.worn(), nice = n => n ? n.charAt(0).toUpperCase() + n.slice(1) + ' wings' : 'None', step = d => { const i = own.indexOf(W.worn()); W.wear(own[(i + d + own.length) % own.length]); };
        p.rows.push({ html: 'Wings you wear', right: `◀ ${esc(nice(cur))} ▶`, sub: `Only the pair you wear is active. You have ${own.length} pairs: ${own.map(n => esc(nice(n))).join(', ')}.`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } }); } } catch (e) { }
      // out on the far islands the things he opens this menu for (drum, bellows, barge, kit, map) sat under a dozen tall rows: bring them up
      const top = ['In your pack', 'Dropped ore', 'Wings you wear', 'Call the cargo barge', 'Build a bounce drum', 'Set a wind bellows', 'Set something down', 'Fire the merchant flare', 'Map of the claim'], rank = r => { const i = top.findIndex(t => (r.html || '').startsWith(t)); return i < 0 ? top.length : i; };
      p.rows = p.rows.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map(x => x.r);
      p.foot = `${key('A', 'Enter')} choose, or put a gadget on or take it off · ${key('B', 'Esc')} close`;
    },
    catalog(p) {
      if (p.tabs) p.tabs = p.tabs.map((name, i) => trackView(TRACKS[i].id).some(v => v.state === 'next' && !missingFor(v.u).length) ? name + ' ★' : name);
      if (Object.keys(S.up).length > 12) p.head = p.head.replace('Everything here is built from materials alone, counted from your pack and the stockpile together.', '').trim();
      p.foot = `${key('LB / RB', '← →')} change page · ${key('A', 'Enter')} make it · ${key('X', 'X')} quick build (smelts the bars it lacks) · ${key('B', 'Esc')} close` + (p.tabs.some(t => t.endsWith('★')) ? ' · ★ something there is ready to make' : '');
    },
    controls(p, ui) {
      const cap = t => t.charAt(0).toUpperCase() + t.slice(1), list = a => a.map(t => `<div style="break-inside:avoid;padding:.12em 0">• ${esc(cap(t.trim()))}</div>`).join('');
      p.title = 'Controls'; const extra = state.pad ? ['B at the workbench opens the catalog', 'In menus: LB and RB change page, LT and RT jump five rows', 'At the trade post: hold X to keep selling'] : [];
      p.head = `<div style="columns:2;column-gap:2.2em;font-size:1.08em;line-height:1.45">${list(ctrlText.split(' · ').concat(extra))}</div>`;
      p.rows = [{ html: 'Back to the pause menu', act: () => ui.open('pause') }]; p.foot = `${key('A', 'Enter')} back · ${key('B', 'Esc')} close`;
    },
    pause(p, ui) {
      { const c = p.rows.find(r => r.html === 'Controls'); if (c && c.sub) { ctrlText = c.sub; c.sub = 'The full list, one to a line.'; c.right = 'open'; c.act = () => ui.open('controls'); } } // was one long sentence in small print
      p.rows = p.rows.filter(r => r.html !== 'To-do line'); // the to-do no longer shows in play, so the switch did nothing
      const mark = '<b style="color:#ffcf7a">To do</b>', at = p.head.startsWith(mark) ? p.head.indexOf('<br><br>') : -1, rest = at >= 0 ? p.head.slice(at + 8) : p.head;
      const g = guideStep(), lines = []; if (g) lines.push(`${GOLD}To do</b> ${esc(!state.pad && g.keys || g.text)}`);
      const gn = greatNeed().replace(/^\s*Great work in reach:\s*/, ''); if (gn) lines.push(`${GOLD}Great work</b> ${esc(gn)}`);
      const ups = openUps(), ready = ups.filter(o => !missingFor(o.u).length);
      if (ready.length) lines.push(`${GOLD}Ready to make</b> ${ready.slice(0, 4).map(o => `${esc(o.u.name)} <i>(${esc(o.t.name)})</i>`).join(', ')}${ready.length > 4 ? ` and ${ready.length - 4} more` : ''}`);
      else { const near = ups.filter(o => o.u.track !== 'project').map(o => ({ o, m: missingFor(o.u) })).sort((a, b) => a.m.length - b.m.length)[0]; if (near) lines.push(`${GOLD}Closest</b> ${esc(near.o.u.name)} <i>(${esc(near.o.t.name)})</i>: still needs ${esc(near.m.slice(0, 3).join(', '))}${near.m.length > 3 ? ' and more' : ''}`); }
      { const qb = ST.smelter ? ups.filter(o => { const u = o.u; if (!missingFor(u).length || (u.needs && !owned(u.needs)) || (u.bp && !S.bp[u.id]) || S.coin < (u.coin || 0)) return false; const q = quickPlan(u); return q && q.plan.length && !q.lack.length; }) : [];
        if (qb.length) lines.push(`${GOLD}Quick build can finish</b> ${qb.slice(0, 4).map(o => `${esc(o.u.name)} <i>(${esc(o.t.name)})</i>`).join(', ')}${qb.length > 4 ? ` and ${qb.length - 4} more` : ''}: press X on it at the workbench`); }
      p.head = (lines.length ? lines.join('<br>') + '<br><br>' : '') + rest;
    },
    map(p, ui) {
      let h = p.head; const X = x => (x + 185) * 2.05, Z = z => (z + 130) * 2.05, at = {}; for (const n of nodes) if (n.alive) at[X(n.x).toFixed(1) + ',' + Z(n.z).toFixed(1)] = n.d.item;
      // rock dots were told apart by colour alone: pick one ore and only its rocks stay, as ringed dots
      const seen = {}; h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="2.6"/g, (_, x, y) => { const it = at[x + ',' + y]; if (it) seen[it] = (seen[it] || 0) + 1; return _; });
      const opts = ['all', ...Object.keys(ITEMS).filter(i => seen[i])]; if (!opts.includes(mapOre)) mapOre = 'all';
      if (mapOre !== 'all') h = h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="2.6"[^>]*\/>/g, (_, x, y) => at[x + ',' + y] === mapOre ? `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#1b1426" stroke-width="2"/>` : '');
      // fit the picture to every island he knows by name (and to him), so their names are not cut off at the edge
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const grow = (x, y, rx, ry) => { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
      h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="[^"]*" opacity="[^"]*"\/><text x="([-\d.]+)" y="([-\d.]+)"[^>]*>([^<]*)</g, (_, x, y, r, tx, ty, t) => { if (t && t !== '?') { grow(+x, +y, +r, +r); grow(+tx, +ty - 4, t.length * 3.6 + 4, 8); } return _; });
      h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="4.5"/, (_, x, y) => (grow(+x, +y, 12, 12), _));
      let me = null; h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="4.5"/, (_, x, y) => (me = [+x, +y], _));
      const big = x1 - x0 > 700 || y1 - y0 > 470; if (mapZoom === null) mapZoom = big ? 'near' : 'all'; // the whole claim no longer fits readably on one picture: open on the part round him
      if (x1 > x0) { const pad = 28, near = big && mapZoom === 'near' && me; h = h.replace(/viewBox="[^"]*"/, near ? `viewBox="${Math.round(me[0] - 240)} ${Math.round(me[1] - 158)} 480 316"` : `viewBox="${Math.floor(x0 - pad)} ${Math.floor(y0 - pad)} ${Math.ceil(x1 - x0 + pad * 2)} ${Math.ceil(y1 - y0 + pad * 2)}"`); }
      if (big) { const flip = () => { mapZoom = mapZoom === 'near' ? 'all' : 'near'; }; p.rows.unshift({ html: 'Map shows', right: `◀ ${mapZoom === 'near' ? 'near you' : 'the whole claim'} ▶`, left: flip, rightAct: flip, act: () => { flip(); ui.render(); } }); }
      if (opts.length > 1) {
        h = h.replace('Small dots: standing rocks, coloured by their ore.', mapOre === 'all' ? 'Small dots: standing rocks. Pick an ore below to see only its rocks.' : `White ringed dots: ${seen[mapOre]} ${seen[mapOre] > 1 ? 'places' : 'place'} to get ${esc(ITEMS[mapOre].name.toLowerCase())} right now.`);
        const step = d => { mapOre = opts[(opts.indexOf(mapOre) + d + opts.length) % opts.length]; };
        p.rows.unshift({ html: 'Show rocks', right: `◀ ${mapOre === 'all' ? 'all' : esc(ITEMS[mapOre].name.toLowerCase())} ▶`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } });
        p.foot = `${key('◀ ▶', '← →')} change · ${key('B', 'Esc')} close`;
      }
      // the long roads, in words: which he has started and which he has finished; a finished road's last island gets a tick on the map
      const roads = ROADS.filter(r => { try { return r.started() || r.done(); } catch (e) { return false; } });
      for (const r of roads) { let d = false; try { d = !!r.done(); } catch (e) { } if (d && r.end) h = h.replace('>' + r.end + '</text>', '>' + r.end + ' ✓</text>'); }
      if (roads.length) { const bySky = {}; for (const r of roads) { let d = false; try { d = !!r.done(); } catch (e) { } (bySky[r.sky] ||= []).push(`${esc(r.name)}: <b>${d ? '✓ finished' : 'started, not finished'}</b>`); }
        p.rows.splice(p.rows.length - 1, 0, { html: 'Long roads', sub: Object.keys(bySky).map(k => `${esc(k)}: ${bySky[k].join(' · ')}`).join('<br>'), act: () => { } }); }
      p.head = h;
    },
  };
  { const st = document.createElement('style'); st.textContent = '.k-pack .row img.pv { width: 3.4em; height: 3.4em; margin: 0 }'; document.head.appendChild(st); } // pack menu rows half as tall: same pictures, drawn smaller
  const build0 = UI.build;
  UI.build = function () { const p = build0.call(this); try { tweak[state.panel]?.(p, this); if (state.pad && p.rows.length > 8 && p.foot) p.foot += ` · ${key('LT / RT', '')} jump`; } catch (e) { console.error('qol', e); } return p; };
  // after making something the workbench moves on to the next thing that is open, instead of resting on the row just finished
  const craft0 = craft; craft = function (u) { const ok = craft0(u); if (ok && state.panel === 'catalog') UI.jump = true; if (ok && WHERE[u.id]) toast(`Made: ${u.name}. ${WHERE[u.id]}`, 9000); return ok; };

  // "Pack is full" used to come back every 5 seconds beside loose ore; now every 20, and it names the barge once he owns it
  const toast0 = toast; let fullAt = -1e9;
  toast = function (text, ms) {
    if (text === 'Pack is full. Unload at the stockpile.') { const now = performance.now(); if (now - fullAt < 20000) return; fullAt = now; if (ST.skiff) return toast0(`Pack is full. Call the cargo barge with ${state.pad ? 'D-pad right' : 'G'}, or unload at the stockpile.`, 3600); }
    if (text === 'An updraft. Keep your wings open and it carries you up.') { let n = 0; try { n = +localStorage.getItem('highclaim.qol.updraft') || 0; localStorage.setItem('highclaim.qol.updraft', n + 1); } catch (e) { } if (n >= 3) return; } // it came back for every vent after every update
    return toast0(text, ms);
  };
  // the "Suggested" line named the cheapest open upgrade even while another one was ready to build: a ready one now comes first
  const goal0 = nextGoal;
  nextGoal = function () { try { const r = openUps().filter(o => !missingFor(o.u).length).map(o => o.u).sort((a, b) => matCount(a) - matCount(b))[0]; if (r) return r; } catch (e) { } return goal0(); };

  // station prompts carry the one thing he walks up to find out: what is ready, what is melting, what he can afford
  const fmtT = t => t >= 90 ? `${Math.round(t / 60)} min` : `${Math.ceil(t)} s`;
  const extra = {
    bench: () => { const n = openUps().filter(o => !missingFor(o.u).length).length; return n ? ` · ${n} ready to make` : ''; },
    smelter: () => { const q = S.smelt.length; if (!ST.smelter) return ''; if (!q) return ' · idle'; const t = S.smelt.reduce((a, b) => a + b.left, 0) / ST.smeltSpeed / Math.min(ST.smeltSlots, q); return ` · ${q} melting, about ${fmtT(t)} left`; },
    trade: () => blueprintsOnOffer().some(b => S.coin >= b.bp) ? ' · a blueprint you can afford' : '',
  };
  let wrapped = false; const wrap = () => { wrapped = true; for (const st of stations) { const f = extra[st.id]; if (!f || st.qol) continue; const p0 = st.prompt; st.qol = 1; st.prompt = () => { let t = p0(); try { t += f(); } catch (e) { } return t; }; } };
  // after his first 60 rocks the "RT hold to break the" reminder goes: the prompt just names the rock (a rock too hard for his pick still says so)
  const hud0 = UI.hud;
  UI.hud = function () {
    if (!wrapped && typeof stations !== 'undefined' && S) wrap(); hud0.call(this);
    const e = $('prompt'); if (!S || e.innerHTML === e.qolSeen) return; const m = S.stats.mined >= 60 && /hold to (?:break|dig in the|dig up the) (.+)$/.exec(e.textContent);
    if (m) e.textContent = m[1].replace(/^the /, '').replace(/^./, c => c.toUpperCase()); e.qolSeen = e.innerHTML;
  };

  // hold X at the trade post to keep selling one after another; it stops by itself at the amount open upgrades want
  let heldFor = 0, stopped = false, lt = false, rt = false;
  setInterval(() => {
    let down = false, l = false, r2 = false; try { for (const g of navigator.getGamepads()) if (g?.connected) { if (g.buttons[2]?.pressed) down = true; if (g.buttons[6]?.pressed) l = true; if (g.buttons[7]?.pressed) r2 = true; } } catch { }
    // LT and RT jump five rows (two lines in the smelter grid) in any menu
    if (state.panel && UI.rows.length && ((l && !lt) || (r2 && !rt))) { const step = (UI.cols > 1 ? UI.cols * 2 : 5) * (r2 && !rt ? 1 : -1), s = Math.max(0, Math.min(UI.rows.length - 1, UI.sel + step)); if (s !== UI.sel) { UI.sel = s; sfx('ui'); UI.render(); } }
    lt = l; rt = r2;
    if (!down || state.panel !== 'trade') { heldFor = 0; stopped = false; return; }
    heldFor += 110; if (heldFor < 450 || stopped) return; const r = UI.rows[UI.sel]; if (!r || !r.alt || !r.qid) return;
    if (have(r.qid) <= 0 || (r.qkeep && have(r.qid) === r.qkeep)) { stopped = true; return; }
    UI.input({ x: 1 });
  }, 110);
})();
