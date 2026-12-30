// Small comforts layered over the menus (quality of life thread). Load after ui.js, before main.js.
// It only wraps UI.build and toast, so ui.js and game.js stay untouched. Nothing here writes to the save.
(() => {
  const GOLD = '<b style="color:#ffcf7a">', pic = id => `<img class="mi" data-pv="item:${id}" alt="">`;
  const openUps = () => { const out = []; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') out.push({ u: v.u, t }); return out; };
  // what the upgrades he can see right now ask for, per item: { n, names }
  const wanted = () => { const w = {}; for (const { u } of openUps()) for (const k in u.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); e.n += u.mats[k]; e.names.push(u.name); } return w; };
  const chips = bag => { const ids = Object.keys(ITEMS).filter(i => bag[i] > 0); return ids.length ? ids.map(i => `<span class="chip">${pic(i)}<b>${bag[i]}</b> ${esc(ITEMS[i].name.toLowerCase())}</span>`).join('') : 'empty'; };

  let packTabs = false, lastPlace = '', tabStash = null, ctrlText = '', mapZoom = null, mapOre = 'all', spareSure = null, spareSel = -1;
  // Long roads for the map. Other threads can add theirs: QOL_ROADS.push({ sky, name, end (the last island's map name, optional), started: () => bool, done: () => bool })
  const ROADS = window.QOL_ROADS = [
    { sky: 'Crystal heights', name: 'West, the Chime road', end: 'The Great Bell', started: () => S.seen.crestw2, done: () => S.road && S.road.w && S.road.w.bell },
    { sky: 'Crystal heights', name: 'South, the Lantern deeps', end: 'The Mother cap', started: () => S.seen.crests2, done: () => S.road && S.road.s && S.road.s.cap },
    { sky: 'Crystal heights', name: 'North, the Cold fall', end: 'The Anvil', started: () => S.seen.crestn2, done: () => S.road && S.road.n && S.road.n.anvil },
    // the frost crown keeps its roads in S.road5 (frost.js R5): l the Lightway, n the Frozen falls, w the Whale road
    ...[['l', 'South-east, the Lightway', 'loom'], ['n', 'North, the Frozen falls', 'boil'], ['w', 'East, the Whale road', 'jaw']].map(([k, name, f]) => ({ sky: 'Frost crown', name, started: () => { const b = S.road5 && S.road5[k]; return !!b && Object.keys(b).some(q => b[q]); }, done: () => !!(S.road5 && S.road5[k] && S.road5[k][f]) })),
  ];
  // after making something you have to go and use, say where it is (the stock line said "in use straight away, nothing to equip")
  const WHERE = { n_stream1: 'Raise a beacon from the pack menu when you are far from home, then fly the stream from the wind vane in your yard.', t_line1: 'Stand at the rim of any island and press X to cast.', w_garden1: 'It stands in the yard: walk up to a plot and press X to plant raw ore.', w_orders1: 'It stands in the yard: walk up to a slate to see what the buyers want.', t_thumper1: 'Set it down from the pack menu.', a_vent1: 'Set one down from the pack menu.', n_drum1: 'Build one from the pack menu, at the edge you want to cross.', w_kit: 'Set pieces down from the pack menu.' };
  // what each pick does beyond breaking rock (feats.js: exact tier only, a new pick replaces the old ability). Keep in step with FEAT in feats.js.
  const ABIL = { 5: ['Vein burst', 'the breaking blow fountains the pieces and they fly into your pack'], 6: ['Arcs', 'the breaking blow jumps as lightning to the two nearest rocks and softens them'], 7: ['The lance', 'hold the trigger with no rock in reach and a beam cuts a rock some way off'], 8: ['Starlight twin', 'walk away from a rock you have started and a twin of the pick finishes it'], 9: ['Bell blow', 'every fourth blow rings, and up to four rocks of the same kind nearby give a piece each'], 10: ['Ember heat', 'four rocks broken by hand fill the heat, and the fifth erupts with a second helping'] };
  const abilLine = t => ABIL[t] ? `<b>${ABIL[t][0]}</b>: ${ABIL[t][1]}.` : 'This pick has no ability of its own yet; the sunstone pick is the first that does.';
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
      { const r = p.rows.find(r => (r.html || '').startsWith('Your pick:')); if (r) { r.sub = String(r.sub || '').replace(' Tools and boots work as soon as they are made. Only gadgets need a slot.', '') + `<br>Its ability: ${abilLine(ST.pickTier)} Each pick has only its own ability.`; } } // he did not know which pick he held or why the lightning had stopped
      // more than one pair of special wings earned: a row to choose which pair he wears (upgrades thread's feats.wings; named in words, never by colour)
      try { const W = typeof feats !== 'undefined' && feats.wings, own = W && W.owned ? W.owned() : []; if (own.length >= 2) { const cur = W.worn(), nice = n => n ? n.charAt(0).toUpperCase() + n.slice(1) + ' wings' : 'None', step = d => { const i = own.indexOf(W.worn()); W.wear(own[(i + d + own.length) % own.length]); };
        p.rows.push({ html: 'Wings you wear', right: `◀ ${esc(nice(cur))} ▶`, sub: `Only the pair you wear is active. You have ${own.length} pairs: ${own.map(n => esc(nice(n))).join(', ')}.`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } }); } } catch (e) { }
      // out on the far islands the things he opens this menu for (drum, bellows, barge, kit, map) sat under a dozen tall rows: bring them up
      const top = ['In your pack', 'Dropped ore', 'Your pick:', 'Wings you wear', 'Call the cargo barge', 'Build a bounce drum', 'Set a wind bellows', 'Set something down', 'Fire the merchant flare', 'Map of the claim'], rank = r => { const i = top.findIndex(t => (r.html || '').startsWith(t)); return i < 0 ? top.length : i; };
      p.rows = p.rows.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map(x => x.r);
      p.foot = `${key('A', 'Enter')} choose, or put a gadget on or take it off · ${key('B', 'Esc')} close`;
      // Josh, 18:23 ET: everything he places or uses from the pack gets its own page of tiles, first, instead of sitting in the long list
      const isInfo = r => { const h = r.html || ''; return /^(In your pack|In the stockpile|Your pick:|Within reach:|Dropped ore|Wings you wear)/.test(h) || h.includes('class="tick"'); };
      const acts = p.rows.filter(r => !isInfo(r)); packTabs = acts.length >= 2;
      if (packTabs) { p.tabs = ['Place and use', 'Pack and gadgets']; ui.tab = ui.tab === 1 ? 1 : 0;
        if (ui.tab === 0) { const cur = acts[Math.max(0, Math.min(acts.length - 1, ui.sel))], full = cur ? String(cur.qfull || cur.sub || '') : '';
          for (const r of acts) { if (r.qfull === undefined) { r.qfull = String(r.sub || ''); const t = r.qfull.replace(/<[^>]+>/g, ' '), n = /(\d+ of \d+ [a-z]+)\.?\s*$/.exec(t), c = /Takes ([^.]+)\./.exec(t); r.sub = [n && n[1], c && 'takes ' + c[1]].filter(Boolean).join(' · '); const a0 = r.act; r.act = () => { lastPlace = r.html; a0(); }; } r.next = r.html === lastPlace; }
          p.rows = acts; p.cols = 2; p.head += (cur ? ` · <b>${cur.html.replace(/<[^>]+>/g, '')}</b>` + (full ? `: ${full}` : '') : '');
          p.foot = `${key('A', 'Enter')} place or use it · ${key('LB / RB', '← →')} pack and gadgets · ${key('B', 'Esc')} close`;
        } else { p.rows = p.rows.filter(isInfo); p.foot = `${key('A', 'Enter')} put a gadget on or take it off · ${key('LB / RB', '← →')} place and use · ${key('B', 'Esc')} close`; } }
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
      lines.push(`${GOLD}Your pick</b> ${esc(PICK_NAMES[ST.pickTier])}. ${abilLine(ST.pickTier)}`);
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
  // the pack menu borrows the tab strip the catalog uses; keep the catalog's own page safe while it does
  const open0 = UI.open, close0 = UI.close, input0 = UI.input;
  UI.open = function (kind) { if (kind === 'pack') { if (tabStash === null) tabStash = this.tab; this.tab = 0; } else if (tabStash !== null) { this.tab = tabStash; tabStash = null; } return open0.call(this, kind); };
  UI.close = function () { const r = close0.call(this); if (tabStash !== null && !state.panel) { this.tab = tabStash; tabStash = null; } return r; };
  UI.input = function (i) { if (state.panel === 'pack' && packTabs && (i.lb || i.rb)) { this.tab = this.tab === 1 ? 0 : 1; this.sel = 0; this.jump = true; sfx('ui'); i = { ...i, lb: 0, rb: 0 }; this.render(); if (!Object.values(i).some(Boolean)) return; } return input0.call(this, i); };
  { const st = document.createElement('style'); st.textContent = '.k-pack .rows.grid .row { flex-direction: row; align-items: center; gap: .7em; min-height: 4.2em } .k-pack .rows.grid .row .l small { opacity: .85 }'; document.head.appendChild(st); }
  const build0 = UI.build;
  UI.build = function () { const p = build0.call(this); try { tweak[state.panel]?.(p, this); if (state.pad && p.rows.length > 8 && p.foot) p.foot += ` · ${key('LT / RT', '')} jump`; } catch (e) { console.error('qol', e); } return p; };
  // after making something the workbench moves on to the next thing that is open, instead of resting on the row just finished
  const craft0 = craft; craft = function (u) { const t0 = ST.pickTier, ok = craft0(u); if (ok && state.panel === 'catalog') UI.jump = true; if (ok && WHERE[u.id]) toast(`Made: ${u.name}. ${WHERE[u.id]}`, 9000); if (ok && u.fx && u.fx.pickTier && ABIL[u.fx.pickTier]) { const a = ABIL[u.fx.pickTier], b = ABIL[t0]; toast(`Made: ${u.name}. New ability, ${a[0]}: ${a[1]}.` + (b ? ` It replaces your old pick's ability, ${b[0]}.` : ''), 11000); } return ok; };

  // "Pack is full" used to come back every 5 seconds beside loose ore; now every 20, and it names the barge once he owns it
  const toast0 = toast; let fullAt = -1e9;
  toast = function (text, ms) {
    if (text === 'Pack is full. Unload at the stockpile.') { const now = performance.now(); if (now - fullAt < 20000) return; fullAt = now; if (ST.skiff) return sideToast(`Pack is full. Call the cargo barge with ${state.pad ? 'D-pad right' : 'G'}, or unload at the stockpile.`, 3600); }
    if (text === 'An updraft. Keep your wings open and it carries you up.') { let n = 0; try { n = +localStorage.getItem('highclaim.qol.updraft') || 0; localStorage.setItem('highclaim.qol.updraft', n + 1); } catch (e) { } if (n >= 3) return; } // it came back for every vent after every update
    return sideToast(text, ms);
  };
  // Josh, 18:41 ET: messages sat in the middle of the screen and blocked his view. They now stack in a narrow column on the right edge.
  const tBox = document.createElement('div'); tBox.id = 'qtoasts'; document.getElementById('ui').appendChild(tBox);
  { const st = document.createElement('style'); st.textContent = '#toast { display: none !important } #qtoasts { position: absolute; right: 5vw; top: 15vh; width: min(27vw, 21em); display: flex; flex-direction: column; gap: .5em; align-items: flex-end } #qtoasts div { font-size: 1.02em; line-height: 1.3; font-weight: 500; text-align: left; background: #2a1f3dd8; border-left: .25em solid #fff3e2; border-radius: .6em; padding: .4em .8em; opacity: 0; transition: opacity .4s; max-width: 100% } #qtoasts div.on { opacity: 1 } .menu #qtoasts { right: 1.5vw; width: min(15vw, 21em); top: 9vh }'; document.head.appendChild(st); }
  const sideToast = (text, ms = 2400) => { text = String(text);
    let e = [...tBox.children].find(c => c.textContent === text && !c.gone);
    if (!e) { while (tBox.children.length >= 4) tBox.firstChild.remove(); e = document.createElement('div'); e.textContent = text; tBox.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => e.classList.add('on'), 60); }
    clearTimeout(e.tm); e.tm = setTimeout(() => { e.gone = 1; e.classList.remove('on'); setTimeout(() => e.remove(), 450); }, Math.max(ms, 1800 + text.length * 45)); };
  // the "Suggested" line named the cheapest open upgrade even while another one was ready to build: a ready one now comes first
  // ...but not for ever: he skips some on purpose. After 8 minutes of play on one, everything ready right now counts as passed over and the line moves to
  // wayOn() (ember-end.js), the thing the climb waits for. Something that becomes ready later still gets its own 8 minutes. Kept on the device, not in the save.
  const goal0 = nextGoal, PASS = 480, passKey = 'highclaim.qol.passed'; let pass = null, passT = -1, passId = '', passSaved = 0;
  const passed = () => { if (!pass || pass.save !== S.created) { try { pass = JSON.parse(localStorage.getItem(passKey)); } catch (e) { pass = null; } if (!pass || pass.save !== S.created || !pass.t) pass = { save: S.created, t: {} }; passT = -1; } return pass.t; };
  const keepPass = () => { passSaved = S.playtime; try { localStorage.setItem(passKey, JSON.stringify(pass)); } catch (e) { } };
  nextGoal = function () { try {
    const t = passed(), up = openUps().map(o => o.u).sort((a, b) => matCount(a) - matCount(b)), ready = up.filter(u => !missingFor(u).length), way = window.wayOn ? wayOn() : null;
    if (way && way.u && ready.includes(way.u)) { passT = -1; return way.u; }
    const r = ready.find(u => !(t[u.id] >= PASS));
    if (r) { const d = S.playtime - passT; if (passT >= 0 && passId === r.id && d > 0 && d < 5) t[r.id] = (t[r.id] || 0) + d; passT = S.playtime; passId = r.id;
      if (t[r.id] >= PASS) { for (const u of ready) t[u.id] = PASS; keepPass(); } else { if (Math.abs(S.playtime - passSaved) > 20) keepPass(); return r; } } else passT = -1;
    if (way && way.u) return way.u;
    const c = up.find(u => !(t[u.id] >= PASS)); if (c) return c;
  } catch (e) { } return goal0(); };

  // station prompts carry the one thing he walks up to find out: what is ready, what is melting, what he can afford
  const fmtT = t => t >= 90 ? `${Math.round(t / 60)} min` : `${Math.ceil(t)} s`;
  const extra = {
    bench: () => { const n = openUps().filter(o => !missingFor(o.u).length).length; return n ? ` · ${n} ready to make` : ''; },
    smelter: () => { const q = S.smelt.length; if (!ST.smelter) return ''; if (!q) return ' · idle'; const t = S.smelt.reduce((a, b) => a + b.left, 0) / ST.smeltSpeed / Math.min(ST.smeltSlots, q); return ` · ${q} melting, about ${fmtT(t)} left`; },
    trade: () => blueprintsOnOffer().some(b => S.coin >= b.bp) ? ' · a blueprint you can afford' : '',
  };
  // ice mirrors on the Lightway: say the goal in the prompt, and explain them once
  const once = (k, text, ms) => { try { if (localStorage.getItem('highclaim.qol.' + k)) return; localStorage.setItem('highclaim.qol.' + k, 1); } catch (e) { return; } setTimeout(() => toast(text, ms), 50); };
  const mirrorMore = t => { if (t !== 'Turn the mirror one notch') return ''; once('mirror', 'Ice mirrors hand a beam of sky light from island to island. Press X to turn one a notch, and keep turning until its beam lands on the next mirror. The first one is on the Aurora ledge.', 12000); return ': aim its beam at the next mirror'; };
  let wrapped = false; const wrap = () => { wrapped = true; for (const st of stations) { const f = extra[st.id] || (String(st.id).startsWith('mir_') ? mirrorMore : null); if (!f || st.qol) continue; const p0 = st.prompt; st.qol = 1; st.prompt = () => { let t = p0(); try { t += f(t); } catch (e) { } return t; }; } };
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
