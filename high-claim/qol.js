 
 
(() => {
  const GOLD = '<b style="color:#ffcf7a">', pic = id => `<img class="mi" data-pv="item:${id}" alt="">`;
  const openUps = () => { const out = []; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') out.push({ u: v.u, t }); return out; };
   
  const ONE = !!(window.HELD && window.HELD.onegoal);  
  const wanted = () => { const w = {}; for (const { u } of openUps()) for (const k in u.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); e.n += u.mats[k]; e.names.push(u.name); }
    try { const nx = window.wayOn && wayOn()?.next; if (nx) for (const k in nx.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); if (!e.names.includes(nx.name)) { e.n += nx.mats[k]; e.names.push(nx.name); } } } catch (e) { }  
    if (ONE) try { const c = window.wayOn && wayOn()?.climb; if (c) for (const u of c.left) for (const k in u.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); if (!e.names.includes(u.name)) { e.n += u.mats[k]; e.names.push(u.name); } } } catch (e) { }  
    return w; };
  const chips = bag => { const ids = Object.keys(ITEMS).filter(i => bag[i] > 0); return ids.length ? ids.map(i => `<span class="chip">${pic(i)}<b>${bag[i]}</b> ${esc(ITEMS[i].name.toLowerCase())}</span>`).join('') : 'empty'; };

  let packTabs = false, lastPlace = '', tabStash = null, ctrlText = '', mapZoom = null, mapOre = 'all', spareSure = null, spareSel = -1;
   
  const ROADS = window.QOL_ROADS = [
    { sky: 'Crystal heights', name: 'West, the Chime road', end: 'The Great Bell', started: () => S.seen.crestw2, done: () => S.road && S.road.w && S.road.w.bell },
    { sky: 'Crystal heights', name: 'South, the Lantern deeps', end: 'The Mother cap', started: () => S.seen.crests2, done: () => S.road && S.road.s && S.road.s.cap },
    { sky: 'Crystal heights', name: 'North, the Cold fall', end: 'The Anvil', started: () => S.seen.crestn2, done: () => S.road && S.road.n && S.road.n.anvil },
     
    ...[['l', 'South-east, the Lightway', 'loom'], ['n', 'North, the Frozen falls', 'boil'], ['w', 'East, the Whale road', 'jaw']].map(([k, name, f]) => ({ sky: 'Frost crown', name, started: () => { const b = S.road5 && S.road5[k]; return !!b && Object.keys(b).some(q => b[q]); }, done: () => !!(S.road5 && S.road5[k] && S.road5[k][f]) })),
  ];
   
  const WHERE = { ...(window.HELD && window.HELD.journey ? { g_hoist_boiler: 'It goes up on its footing at the upper white isle when you stand by it.', g_hoist_lamp: 'It goes up on its footing at the upper white isle when you stand by it.', g_hoist_drum: 'It goes up on its footing at the upper white isle when you stand by it.', n_cable9: 'It starts at the upper white isle, by the hoist.' } : {}), n_stream1: 'Raise a beacon from the pack menu when you are far from home, then fly the stream from the wind vane in your yard.', t_line1: 'Stand at the rim of any island and press X to cast.', w_garden1: 'It stands in the yard: walk up to a plot and press X to plant raw ore.', w_orders1: 'It stands in the yard: walk up to a slate to see what the buyers want.', t_thumper1: 'Set it down from the pack menu.', t_thumper2: 'Set it down from the pack menu, as before.', n_lightpost: 'Set the posts down from the pack menu.', w_gems: 'It stands in the yard: walk up to the wheel and press X.', a_log: 'It stands in the yard, with the landing mark on the grass.', t_cairn: 'A stake now stands at the top of every island in the high skies: climb to one and press X.', a_hoops: 'Look for a post at the edge of an island in the high skies and press X.', t_starnet: 'It works by itself after dark in the high skies. The jar stands in the yard.', t_maps: 'It works by itself while you mine in the high skies.', n_lowline: 'It starts on the east isle of home.', n_gardenline: 'It starts on Landfall in the Shoals.', n_breakline: 'It starts on Landfall in the Shoals.', n_driftline: 'It starts on Crossways in the Shoals.', n_rayline: 'It starts on Crossways in the Shoals.', a_vent1: 'Set one down from the pack menu.', n_drum1: 'Build one from the pack menu, at the edge you want to cross.', w_kit: 'Set pieces down from the pack menu.' };
   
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
        r.html = r.html.replace(/<span class="dot"[^>]*><\/span>/, pic(id) + ' ');  
        if (i < ids.length && w[id] && have(id) > w[id].n) {  
          const spare = have(id) - w[id].n, price = sellPrice(id), tag = id + ':spare', all0 = r.act;
          r.right = spareSure === tag ? `<b class="no">Sell the ${spare} spare for ${spare * price} coin: press again to confirm</b>` : `${price} coin each · the ${spare} spare for ${spare * price}`;
          r.act = () => { if (spareSure !== tag) { spareSure = tag; ui.render(); return; } spareSure = null; if (have(id) - w[id].n !== spare) return all0(); const c = sell(id, spare); toast(`Sold ${spare} for ${c} coin. Kept ${w[id].n}.`); };
        }
        if (i < ids.length && w[id]) { const n = have(id), e = w[id]; r.qkeep = e.n; r.sub = `${n > e.n ? `Keep ${e.n}` : 'Keep these'}: wanted for ${esc(e.names[0])}${e.names.length > 1 ? ` and ${e.names.length - 1} more` : ''}`; }
      });
      p.wanted = w; p.foot = p.foot.replace('sell all', 'sell the spare, then all').replace('sell one', 'sell one, hold to keep selling');
    },
    pack(p, ui) {
      for (const r of p.rows) { if (!r.html) continue; if (r.html.startsWith('In your pack')) r.sub = chips(S.pack); else if (r.html === 'In the stockpile') r.sub = chips(S.stock); }
      { const r = p.rows.find(r => (r.html || '').startsWith('Your pick:')); if (r) { r.sub = String(r.sub || '').replace(' Tools and boots work as soon as they are made. Only gadgets need a slot.', '') + `<br>Its ability: ${abilLine(ST.pickTier)} Each pick has only its own ability.`; } }  
       
      try { const W = typeof feats !== 'undefined' && feats.wings, own = W && W.owned ? W.owned() : []; if (own.length >= 2) { const cur = W.worn(), nice = n => n ? n.charAt(0).toUpperCase() + n.slice(1) + ' wings' : 'None', step = d => { const i = own.indexOf(W.worn()); W.wear(own[(i + d + own.length) % own.length]); };
        p.rows.push({ html: 'Wings you wear', right: `◀ ${esc(nice(cur))} ▶`, sub: `Only the pair you wear is active. You have ${own.length} pairs: ${own.map(n => esc(nice(n))).join(', ')}.`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } }); } } catch (e) { }
       
      const top = ['In your pack', 'Dropped ore', 'Your pick:', 'Wings you wear', 'Call the cargo barge', 'Build a bounce drum', 'Set a wind bellows', 'Set something down', 'Fire the merchant flare', 'Map of the claim'], rank = r => { const i = top.findIndex(t => (r.html || '').startsWith(t)); return i < 0 ? top.length : i; };
      p.rows = p.rows.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map(x => x.r);
      p.foot = `${key('A', 'Enter')} choose, or put a gadget on or take it off · ${key('B', 'Esc')} close`;
       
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
       
      { const base = {}; let own = 0; for (const u of UPGRADES) if (/^p_pack\d+$/.test(u.id) && u.fx && u.fx.packCap) { base[u.id] = u.fx.packCap; if (S.up[u.id]) own = Math.max(own, u.fx.packCap); }
        if (own) for (const r of p.rows) { const n = base[r.img]; if (!n || !r.sub || n < own) continue; r.sub = r.sub.replace(`Carry ${n} pieces`, () => `Carry ${n + ST.packCap - own} pieces${n > own ? ` (you carry ${ST.packCap} now)` : ''}`); } }
      const gu = goalUp(); if (p.tabs) p.tabs = p.tabs.map((name, i) => trackView(TRACKS[i].id).some(v => v.state === 'next' && (typeof MakeFlow !== 'undefined' && MakeFlow ? MakeFlow.ready(v.u) : !missingFor(v.u).length)) || gu && gu.track === TRACKS[i].id ? name + ' ★' : name);
      if (Object.keys(S.up).length > 12) p.head = p.head.replace('Everything here is built from materials alone, counted from your pack and the stockpile together.', '').trim();
      p.foot = `${key('LB / RB', '← →')} change page · ${key('A', 'Enter')} make it · ${key('X', 'X')} quick build (smelts the bars it lacks) · ${key('B', 'Esc')} close` + (p.tabs.some(t => t.endsWith('★')) ? ' · ★ something there is ready to make' : '');
    },
    controls(p, ui) {
      const cap = t => t.charAt(0).toUpperCase() + t.slice(1), list = a => a.map(t => `<div style="break-inside:avoid;padding:.12em 0">• ${esc(cap(t.trim()))}</div>`).join('');
      p.title = 'Controls'; const sk = (S.griffin && S.griffin.name) || 'your griffin', gs = S.griffin && S.griffin.born ? S.griffin.stage | 0 : 0, extra = state.pad ? [...(ST.flaps ? ['RT with the wings out beats them'] : []), ...(gs > 2 ? [`D-pad left climbs on ${sk}, then RT beats the wings, LT dives, X gets down`] : gs > 1 ? [`D-pad left in a glide: ${sk} carries you a little higher`] : []), 'B at the workbench opens the catalog', 'In menus: LB and RB change page, LT and RT jump five rows', 'At the trade post: hold X to keep selling'] : [];
      p.head = `<div style="columns:2;column-gap:2.2em;font-size:1.08em;line-height:1.45">${list(ctrlText.split(' · ').filter(t => /thunder charge/.test(t) ? ST.charge : /cargo barge/.test(t) ? ST.skiff : /while gliding/.test(t) ? ST.glide : true).map(t => /to glide/.test(t) && !ST.glide ? t.replace(/ \(.*\)/, '') : t).concat(state.pad ? ['press the left stick to keep running'] : [], extra))}</div>`;
      p.rows = [{ html: 'Back to the pause menu', act: () => ui.open('pause') }]; p.foot = `${key('A', 'Enter')} back · ${key('B', 'Esc')} close`;
    },
    pause(p, ui) {
      { const c = p.rows.find(r => r.html === 'Controls'); if (c && c.sub) { ctrlText = c.sub; c.sub = 'The full list, one to a line.'; c.right = 'open'; c.act = () => ui.open('controls'); } }  
      if (ONE) { const r = p.rows.find(r => r.html === 'To-do line'); if (r) { const st = S.settings; r.html = 'Goal line'; r.right = st.goal === false ? 'off' : 'on'; r.sub = 'What the climb needs next, at the bottom left.'; r.act = () => { st.goal = st.goal === false; UI.hudKey = ''; UI.hud(); }; } }
      p.rows = p.rows.filter(r => r.html !== 'To-do line');  
      const mark = '<b style="color:#ffcf7a">To do</b>', at = p.head.startsWith(mark) ? p.head.indexOf('<br><br>') : -1, rest = at >= 0 ? p.head.slice(at + 8) : p.head;
      const g = guideStep(), lines = [], one = ONE ? oneText() : ''; if (one) lines.push(`${GOLD}To do</b> ${esc(one)}`); else if (g) lines.push(`${GOLD}To do</b> ${esc(!state.pad && g.keys || g.text)}`);
      const gn = greatNeed().replace(/^\s*Great work in reach:\s*/, ''); if (gn && !one) lines.push(`${GOLD}Great work</b> ${esc(gn)}`);
      lines.push(`${GOLD}Your pick</b> ${esc(PICK_NAMES[ST.pickTier])}. ${abilLine(ST.pickTier)}`);
      let ups = openUps(); if (ONE && one) { const w = { mats: wayOn().climb.left.reduce((a, u) => plus(a, u.mats), {}) }; ups = ups.filter(o => wayOn().climb.left.includes(o.u) || !eats(o.u, w)); }   const ready = ups.filter(o => !missingFor(o.u).length);
      if (ready.length) lines.push(`${GOLD}Ready to make</b> ${ready.slice(0, 4).map(o => `${esc(o.u.name)} <i>(${esc(o.t.name)})</i>`).join(', ')}${ready.length > 4 ? ` and ${ready.length - 4} more` : ''}`);
      else if (!one) { const near = ups.filter(o => o.u.track !== 'project').map(o => ({ o, m: missingFor(o.u) })).sort((a, b) => a.m.length - b.m.length)[0]; if (near) lines.push(`${GOLD}Closest</b> ${esc(near.o.u.name)} <i>(${esc(near.o.t.name)})</i>: still needs ${esc(near.m.slice(0, 3).join(', '))}${near.m.length > 3 ? ' and more' : ''}`); }
      { const qb = ST.smelter ? ups.filter(o => { const u = o.u; if (!missingFor(u).length || (u.needs && !owned(u.needs)) || (u.bp && !S.bp[u.id]) || S.coin < (u.coin || 0)) return false; const q = quickPlan(u); return q && q.plan.length && !q.lack.length; }) : [];
        if (qb.length) lines.push(`${GOLD}Quick build can finish</b> ${qb.slice(0, 4).map(o => `${esc(o.u.name)} <i>(${esc(o.t.name)})</i>`).join(', ')}${qb.length > 4 ? ` and ${qb.length - 4} more` : ''}: press X on it at the workbench`); }
      p.qlines = lines; p.head = (lines.length ? lines.join('<br>') + '<br><br>' : '') + rest;
    },
    map(p, ui) {
      let h = p.head; const X = x => (x + 185) * 2.05, Z = z => (z + 130) * 2.05, at = {}; for (const n of nodes) if (n.alive) at[X(n.x).toFixed(1) + ',' + Z(n.z).toFixed(1)] = n.d.item;
       
      const seen = {}; h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="2.6"/g, (_, x, y) => { const it = at[x + ',' + y]; if (it) seen[it] = (seen[it] || 0) + 1; return _; });
      const opts = ['all', ...Object.keys(ITEMS).filter(i => seen[i])]; if (!opts.includes(mapOre)) mapOre = 'all';
      if (mapOre !== 'all') h = h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="2.6"[^>]*\/>/g, (_, x, y) => at[x + ',' + y] === mapOre ? `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#1b1426" stroke-width="2"/>` : '');
       
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const grow = (x, y, rx, ry) => { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
      h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="[^"]*" opacity="[^"]*"\/><text x="([-\d.]+)" y="([-\d.]+)"[^>]*>([^<]*)</g, (_, x, y, r, tx, ty, t) => { if (t && t !== '?') { grow(+x, +y, +r, +r); grow(+tx, +ty - 4, t.length * 3.6 + 4, 8); } return _; });
      h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="4.5"/, (_, x, y) => (grow(+x, +y, 12, 12), _));
      let me = null; h.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="4.5"/, (_, x, y) => (me = [+x, +y], _));
      const big = x1 - x0 > 700 || y1 - y0 > 470; if (mapZoom === null) mapZoom = big ? 'near' : 'all';  
      if (x1 > x0) { const pad = 28, near = big && mapZoom === 'near' && me; h = h.replace(/viewBox="[^"]*"/, near ? `viewBox="${Math.round(me[0] - 240)} ${Math.round(me[1] - 158)} 480 316"` : `viewBox="${Math.floor(x0 - pad)} ${Math.floor(y0 - pad)} ${Math.ceil(x1 - x0 + pad * 2)} ${Math.ceil(y1 - y0 + pad * 2)}"`); }
      if (big) { const flip = () => { mapZoom = mapZoom === 'near' ? 'all' : 'near'; }; p.rows.unshift({ html: 'Map shows', right: `◀ ${mapZoom === 'near' ? 'near you' : 'the whole claim'} ▶`, left: flip, rightAct: flip, act: () => { flip(); ui.render(); } }); }
      if (opts.length > 1) {
        h = h.replace('Small dots: standing rocks, coloured by their ore.', mapOre === 'all' ? 'Small dots: standing rocks. Pick an ore below to see only its rocks.' : `White ringed dots: ${seen[mapOre]} ${seen[mapOre] > 1 ? 'places' : 'place'} to get ${esc(ITEMS[mapOre].name.toLowerCase())} right now.`);
        const step = d => { mapOre = opts[(opts.indexOf(mapOre) + d + opts.length) % opts.length]; };
        p.rows.unshift({ html: 'Show rocks', right: `◀ ${mapOre === 'all' ? 'all' : esc(ITEMS[mapOre].name.toLowerCase())} ▶`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } });
        p.foot = `${key('◀ ▶', '← →')} change · ${key('B', 'Esc')} close`;
      }
       
      const roads = ROADS.filter(r => { try { return r.started() || r.done(); } catch (e) { return false; } });
      for (const r of roads) { let d = false; try { d = !!r.done(); } catch (e) { } if (d && r.end) h = h.replace('>' + r.end + '</text>', '>' + r.end + ' ✓</text>'); }
      if (roads.length) { const bySky = {}; for (const r of roads) { let d = false; try { d = !!r.done(); } catch (e) { } (bySky[r.sky] ||= []).push(`${esc(r.name)}: <b>${d ? '✓ finished' : 'started, not finished'}</b>`); }
        p.rows.splice(p.rows.length - 1, 0, { html: 'Long roads', sub: Object.keys(bySky).map(k => `${esc(k)}: ${bySky[k].join(' · ')}`).join('<br>'), act: () => { } }); }
      p.head = h;
    },
  };
  { const st = document.createElement('style'); st.textContent = '.k-pack .row img.pv { width: 3.4em; height: 3.4em; margin: 0 }'; document.head.appendChild(st); }  
   
  const open0 = UI.open, close0 = UI.close, input0 = UI.input;
  UI.open = function (kind) { if (kind === 'pack') { if (tabStash === null) tabStash = this.tab; this.tab = 0; } else if (tabStash !== null) { this.tab = tabStash; tabStash = null; } return open0.call(this, kind); };
  UI.close = function () { const r = close0.call(this); if (tabStash !== null && !state.panel) { this.tab = tabStash; tabStash = null; } return r; };
  UI.input = function (i) { if (state.panel === 'pack' && packTabs && (i.lb || i.rb)) { this.tab = this.tab === 1 ? 0 : 1; this.sel = 0; this.jump = true; sfx('ui'); i = { ...i, lb: 0, rb: 0 }; this.render(); if (!Object.values(i).some(Boolean)) return; } return input0.call(this, i); };
  { const st = document.createElement('style'); st.textContent = '.k-pack .rows.grid .row { flex-direction: row; align-items: center; gap: .7em; min-height: 4.2em } .k-pack .rows.grid .row .l small { opacity: .85 }'; document.head.appendChild(st); }
  const build0 = UI.build;
  UI.build = function () { const p = build0.call(this); try { tweak[state.panel]?.(p, this); if (state.pad && p.rows.length > 8 && p.foot) p.foot += ` · ${key('LT / RT', '')} jump`; } catch (e) { console.error('qol', e); } return p; };
   
  const craft0 = craft; craft = function (u) { const t0 = ST.pickTier, tt = toast; if (WHERE[u.id] || (u.fx && u.fx.pickTier && ABIL[u.fx.pickTier])) toast = (x, ...r) => /^Made: /.test(x) ? 0 : tt(x, ...r);   let ok; try { ok = craft0(u); } finally { toast = tt; } if (ok && state.panel === 'catalog') UI.jump = true; if (ok && WHERE[u.id]) toast(`Made: ${u.name}. ${WHERE[u.id]}`, 9000); if (ok && u.fx && u.fx.pickTier && ABIL[u.fx.pickTier]) { const a = ABIL[u.fx.pickTier], b = ABIL[t0]; toast(`Made: ${u.name}. New ability, ${a[0]}: ${a[1]}.` + (b ? ` It replaces your old pick's ability, ${b[0]}.` : ''), 11000); } return ok; };

   
  const toast0 = toast; let fullAt = -1e9;
  toast = function (text, ms) {
    if (text === 'Pack is full. Unload at the stockpile.') { const now = performance.now(); if (window.calmnotes ? !calmnotes.packFull() : now - fullAt < 20000) return; fullAt = now; if (ST.skiff) return sideToast(`Pack is full. Call the cargo barge with ${state.pad ? 'D-pad right' : 'G'}, or unload at the stockpile.`, 3600); }
    if (text === 'An updraft. Keep your wings open and it carries you up.') { let n = 0; try { n = +localStorage.getItem('highclaim.qol.updraft') || 0; localStorage.setItem('highclaim.qol.updraft', n + 1); } catch (e) { } if (n >= 3) return; }  
    return sideToast(text, ms);
  };
   
  const tBox = document.createElement('div'); tBox.id = 'qtoasts'; document.getElementById('ui').appendChild(tBox);
  { const st = document.createElement('style'); st.textContent = '#toast { display: none !important } #qtoasts { position: absolute; right: 5vw; top: 15vh; width: min(27vw, 21em); display: flex; flex-direction: column; gap: .5em; align-items: flex-end } #qtoasts div { font-size: 1.02em; line-height: 1.3; font-weight: 500; text-align: left; background: #2a1f3dd8; border-left: .25em solid #fff3e2; border-radius: .6em; padding: .4em .8em; opacity: 0; transition: opacity .4s; max-width: 100% } #qtoasts div.on { opacity: 1 } .menu #qtoasts { right: 1.5vw; width: min(15vw, 21em); top: 9vh }'; document.head.appendChild(st); }
  const stackToast = (text, ms = 2400) => { text = String(text);
    let e = [...tBox.children].find(c => c.textContent === text && !c.gone);
    if (!e) { while (tBox.children.length >= 4) tBox.firstChild.remove(); e = document.createElement('div'); e.textContent = text; tBox.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => e.classList.add('on'), 60); }
    clearTimeout(e.tm); e.tm = setTimeout(() => { e.gone = 1; e.classList.remove('on'); setTimeout(() => e.remove(), 450); }, Math.max(ms, 1800 + text.length * 45)); };
   








  const CALMMSG = !!(window.HELD && window.HELD.calmmsg);
  const calmToast = !CALMMSG ? null : (() => {
    const css = document.createElement('style'); css.textContent = '#qtoasts.calm, #qmeasure { width: min(30vw, 23em) } #qmeasure { position: absolute; right: 5vw; top: 15vh; visibility: hidden; pointer-events: none; display: flex; flex-direction: column; align-items: flex-end } .menu #qtoasts.calm, .menu #qmeasure { width: min(34vw, 26em) } #qmeasure div { font-size: 1.02em; line-height: 1.3; font-weight: 500; text-align: left; border-left: .25em solid #fff3e2; padding: .4em .8em; max-width: 100% }'
      + ' #qtoasts.calm div { transition: opacity .4s; position: relative } #qtoasts.calm div span { transition: opacity .16s } #qtoasts.calm div.turn span { opacity: 0 } #qtoasts.calm div.small, #qmeasure div.small { font-size: .84em; font-weight: 400; border-left-width: .15em; padding: .25em .7em } #qtoasts.calm div.small.on { opacity: .82 }'
      + ' #qtoasts.calm div.urg { border-left-width: .5em; border-left-style: double } #qtoasts.calm b.pg { display: flex; gap: .3em; justify-content: flex-end; margin: .2em -.2em .05em 0; height: .62em } #qtoasts.calm b.pg i { width: .42em; height: .42em; border: .1em solid #fff3e2; border-radius: 50%; opacity: .8 } #qtoasts.calm b.pg i.f { background: #fff3e2; width: 1.15em; border-radius: .3em; opacity: 1 }';
    document.head.appendChild(css); tBox.classList.add('calm');
    const meas = document.createElement('div'), mBox = document.createElement('div'); meas.id = 'qmeasure'; meas.appendChild(mBox); document.getElementById('ui').appendChild(meas);
    const N = window.calmnotes || null;   const REPEAT = 150000, now = () => performance.now(), seen = new Map(); const queue = []; let cur = null, fading = null, pumpT = 0, keyAt = -1e9;
    addEventListener('keydown', e => { if (N && !inMenu() && /^(?:Key[WASD]|Arrow|Space|Shift)/.test(e.code)) return; keyAt = now(); }, true);  
     
    const SOFA = !!(window.HELD && window.HELD.sofamenu); if (SOFA) addEventListener('pointerdown', () => { keyAt = now(); }, true);
    const stepAside = () => { if (!SOFA || !inMenu() || !cur) return; const m = cur, half = now() - m.t0 > dur(m) * .6, from = half ? m.i + 1 : m.i; clearTimeout(m.tm); m.el.remove(); cur = null; if (fading) { fading.remove(); fading = null; }
      if (!m.small && from < m.pages.length) put(from === 0 ? again(m) : { ...(N ? again(m) : {}), text: m.pages.slice(from).join(' '), ms: m.ms, K: undefined, key: undefined, data: undefined }, 1); pump(); };
    const inMenu = () => typeof state !== 'undefined' && !!state.panel;
    const pressed = a => { if (now() - keyAt < 350) return true; try { for (const g of navigator.getGamepads()) if (g && g.connected) for (const i of N && !a ? [1, 2, 3, 4, 5, 8, 9, 12, 13, 14, 15] : [0, 1, 2, 3, 4, 5, 8, 9, 12, 13, 14, 15]) if (g.buttons[i] && g.buttons[i].pressed) return true; } catch (e) { } return false; };
    const hushed = () => (!!(window.arrive && window.arrive.quiet) || !!(window.skyeplaces && skyeplaces.st.hush) || !!(window.lookback && lookback.on) || !!N && N.quiet()) && !inMenu();  
    const URG = /picture (dropped|was too slow|is now)|richer picture|Measuring the picture|3D graphics|could not (?:save|start|load)|not saved|save failed|retrying/i;
    const FIRST = /^You fell/;  
    const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
     
    const KINDS = [
      { k: 'short', re: /^You are (?:short of|low on) (.+?): (?:(.+) still needs (\d+) more|(\d+) left)\. The marked rock has it\.$/,
        add: (m, d) => { const a = (d.items ||= []), it = { name: m[1], why: m[2] || '', n: m[3], left: m[4] }, i = a.findIndex(x => x.name === it.name); if (i >= 0) a[i] = it; else a.push(it); },
        text: d => { const a = d.items, x = a[0]; return a.length > 1 ? `Short of ${list(a.map(q => q.name))}: marked rocks have them.` : x.why ? `Short of ${x.name}: ${x.why} needs ${x.n} more. The marked rock has it.` : `Low on ${x.name}: ${x.left} left. The marked rock has it.`; } },
      { k: 'unload', event: 1, re: /^(?:(\d+) pieces? unloaded into the stockpile|Unloaded (\d+) pieces? into the stockpile)$/, add: (m, d) => { d.n = (d.n || 0) + +(m[1] || m[2]); }, text: d => `${d.n} piece${d.n === 1 ? '' : 's'} unloaded into the stockpile` },
    ];
     
    const lineCount = (t, small) => { mBox.className = small ? 'small' : ''; mBox.textContent = t; const cs = getComputedStyle(mBox), h = mBox.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), lh = parseFloat(cs.lineHeight); mBox.textContent = ''; return h > 0 && lh > 0 ? Math.round(h / lh) : Math.ceil(t.length / 36); };
    const sentences = t => { const out = []; let a = 0; for (let i = 0; i < t.length - 2; i++) if ('.!?…'.includes(t[i]) && t[i + 1] === ' ' && /[A-Z0-9"“'(]/.test(t[i + 2]) && !/(?:^| )[A-Za-z]$/.test(t.slice(a, i))) { out.push(t.slice(a, i + 1)); a = i + 2; } out.push(t.slice(a)); return out; };
    const restOf = (m, from) => m.pages.slice(from).map((x, i) => (m.pages.cut || []).includes(from + i) ? x.slice(0, -1) : x).join(' ');  
    const paginate = (t, small) => { const fits = x => lineCount(x, small) <= 2; if (fits(t)) return [t]; const pages = []; pages.cut = []; let p = '';
      for (let s of sentences(t)) { const both = p ? p + ' ' + s : s; if (fits(both)) { p = both; continue; } if (p) pages.push(p); p = '';
        for (let guard = 0; !fits(s) && guard < 8; guard++) { const cuts = []; const re = /[:;,] | (?=(?:and|but|or|so|then) )|\) | (?=\()/g; let m; while ((m = re.exec(s))) cuts.push(m.index + (m[0].trim() ? m[0].length - 1 : 0)); const w = s.split(' '); let n = w.length - 1; while (n > 1 && !fits(w.slice(0, n).join(' ') + '…')) n--; const c = cuts.filter(i => i > Math.max(12, w.slice(0, n).join(' ').length * .45) && fits(s.slice(0, i))).pop();  
          if (c == null) { pages.cut.push(pages.length); pages.push(w.slice(0, n).join(' ') + '…'); s = w.slice(n).join(' '); } else { pages.push(s.slice(0, c)); s = s.slice(c).trim(); } }
        p = s; }
      if (p) pages.push(p); return pages; };
     
    const rank = m => m.small ? 4 : N.RANK[m.kind] ?? 2, put = (m, front) => { if (!N) { front ? queue.unshift(m) : queue.push(m); return; } m.at ??= now(); const r = rank(m); let i = 0; while (i < queue.length && (front ? rank(queue[i]) < r : rank(queue[i]) <= r)) i++; queue.splice(i, 0, m); };
    const again = c => ({ text: c.text, ms: c.ms, K: c.K, key: c.key, data: c.data, kind: c.kind, brief: c.brief, keys: c.keys, visit: c.visit, job: c.job, place: c.place }), reading = m => Math.max(2000, 1300 + m.pages[m.i].length * 40);
    const late = m => { if (!N) return ''; if (m.brief && now() - m.at > 8000) return 'no longer true'; if (m.kind === 'remind' && (now() - m.at > N.WAIT || m.visit !== N.visit)) return 'he has moved on'; if (m.place && N.left(m.place)) { N.owe(m.place, m.text); return 'he has left that island'; } return ''; };
    const hurry = () => { const m = cur; if (!N || !m || !m.el.isConnected || m.i < m.pages.length - 1) return; clearTimeout(m.tm); m.tm = setTimeout(() => step(m), Math.max(60, Math.min(dur(m), reading(m)) - (now() - m.t0))); };
    const dur = m => { const n = m.pages[m.i].length; if (queue.length) return Math.max(2000, 1300 + n * 40); const read = Math.max(2400, 1800 + n * 45); return m.pages.length > 1 ? read : Math.max(read, Math.min(m.ms, 9000)); };  
     
    const place = () => { const p = document.getElementById('panel'), ui = document.getElementById('ui'); if (!inMenu() || !p || p.hidden) { if (tBox.style.cssText) tBox.style.cssText = ''; if (tBox.parentNode !== ui) ui.appendChild(tBox); return; }
      const r = p.getBoundingClientRect(); if (r.width < 50) return; const cs = getComputedStyle(ui), fs = parseFloat(cs.fontSize) || 16; if (tBox.parentNode !== document.body) document.body.appendChild(tBox);  
      tBox.style.cssText = `position: fixed; z-index: 6; pointer-events: none; font-size: ${fs}px; text-shadow: ${cs.textShadow}; top: ${Math.max(4, Math.round(r.top - fs * .9))}px; right: ${Math.round(innerWidth - r.right + fs * 1.2)}px`; };
    new MutationObserver(() => { stepAside(); place(); setTimeout(place, 0); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const paint = m => { const e = m.el; e.textContent = ''; const s = document.createElement('span'); s.textContent = m.pages[m.i]; e.appendChild(s); if (m.pages.length > 1) { const b = document.createElement('b'); b.className = 'pg'; m.pages.forEach((_, i) => { const d = document.createElement('i'); if (i === m.i) d.className = 'f'; b.appendChild(d); }); e.appendChild(b); } e.className = (m.small ? 'small ' : '') + (e.classList.contains('on') ? 'on' : ''); };
    const arm = m => { clearTimeout(m.tm); m.tm = setTimeout(() => step(m), dur(m)); };
    const show = m => { clearTimeout(pumpT); place(); if (fading) { fading.remove(); fading = null; }
      let e = cur && cur.el.isConnected ? cur.el : null; if (cur) clearTimeout(cur.tm); if (!e) { e = document.createElement('div'); tBox.appendChild(e); requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => e.classList.add('on'), 60); }
      m.el = e; m.pages = paginate((window.BIG || String)(m.text), m.small); m.i = 0; m.t0 = now(); cur = m; if (N && m.keys) N.said(m.keys); seen.set(m.text, m.t0); if (seen.size > 300) seen.delete(seen.keys().next().value); paint(m); arm(m); };
    const step = m => { if (cur !== m) return; if (!m.el.isConnected) { cur = null; return pump(); }
      if (m.i < m.pages.length - 1) { m.i++; m.el.classList.add('turn'); setTimeout(() => { if (cur !== m) return; paint(m); }, 170); m.t0 = now(); return arm(m); }
      const e = m.el; cur = null; fading = e; e.gone = 1; e.classList.remove('on'); setTimeout(() => { e.remove(); if (fading === e) fading = null; }, 420); pumpT = setTimeout(pump, queue.length ? 440 : 560); };
    const pump = () => { clearTimeout(pumpT); if (cur && !cur.el.isConnected) cur = null; if (cur || !queue.length) return; if (inMenu() || hushed()) { pumpT = setTimeout(pump, 400); return; } if (fading && fading.isConnected) { pumpT = setTimeout(pump, 150); return; } while (N && queue.length && late(queue[0])) { const x = queue.shift(); N.drop(x.text, late(x)); } if (queue.length) show(queue.shift()); };
    const urgent = (text, ms) => { let e = [...tBox.children].find(c => c.classList.contains('urg') && !c.gone); if (!e) { e = document.createElement('div'); e.className = 'urg'; tBox.insertBefore(e, tBox.firstChild); requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => e.classList.add('on'), 60); } e.textContent = text;
      clearTimeout(e.tm); e.tm = setTimeout(() => { e.gone = 1; e.classList.remove('on'); setTimeout(() => e.remove(), 450); }, Math.max(ms, 1800 + text.length * 45)); };
     
    const SHORT = [[/^The bounty bell hums: /, () => 'The bounty bell hums.'], [/^(.+) drops something at your feet and stares at you until you notice: (.+)\.$/, m => `${m[1]} brought you something: ${m[2]}.`], [/^A sun shower\. /, () => 'A sun shower.']], oftenKey = 'highclaim.qol.often'; let often = null;
    const short = t => { if (!N) return t; for (let i = 0; i < SHORT.length; i++) { const m = SHORT[i][0].exec(t); if (!m) continue; if (!often) { try { often = JSON.parse(localStorage.getItem(oftenKey)); } catch (e) { } if (!Array.isArray(often)) often = [0, 0, 0]; } if (often[i] >= 3) return SHORT[i][1](m); often[i] = (often[i] || 0) + 1; try { localStorage.setItem(oftenKey, JSON.stringify(often)); } catch (e) { } return t; } return t; };
    const say = (text, ms = 2400) => { text = short(String(text)); if (URG.test(text)) return urgent(text, ms);
      const m = { text, ms };
      if (/^Saved .+ · Picture: /.test(text)) { const fact = text.replace(/^Saved on this device\. Checking your account…/, 'Saved to your account'); let o = null; try { o = JSON.parse(localStorage.getItem('highclaim.qol.saveline')); } catch (e) { } if (o && o.x === fact && Date.now() - o.t < 12 * 3600e3) return; try { localStorage.setItem('highclaim.qol.saveline', JSON.stringify({ x: fact, t: Date.now() })); } catch (e) { } m.small = 1; m.ms = 3500; }
      let n = null; if (N && !m.small) { n = N.row(text); m.kind = n.kind; m.brief = n.brief; m.visit = N.visit; if (n.kind === 'news' && N.placeOf) m.place = N.placeOf(text); if (N.job) { m.job = N.job; m.kind = 'act'; } const gone = m.job ? null : N.outdates(text);
        if (m.job) { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].job === m.job) { N.drop(queue[i].text, 'next step'); queue.splice(i, 1); } if (cur && cur.job === m.job && cur.i < cur.pages.length - 1) cur.pages.length = cur.i + 1; }  
        if (gone) { for (let i = queue.length - 1; i >= 0; i--) if (gone(queue[i].text)) { N.drop(queue[i].text, 'overtaken'); queue.splice(i, 1); } if (cur && gone(cur.text)) cur.gone = 1; }
        if (n.kind === 'remind') { const why = N.hold(n); if (why) return N.drop(text, why); m.keys = [n.key]; } }
      let mm = null; for (const K of KINDS) if ((mm = K.re.exec(text))) { m.K = K; m.key = K.k; m.data = {}; K.add(mm, m.data); m.text = K.text(m.data); break; }
      const fold = x => { if (m.keys) x.keys = [...new Set([...(x.keys || []), ...m.keys])]; if (!m.K) return; m.K.add(mm, x.data); x.text = m.K.text(x.data); };
      if (cur && cur.el.isConnected && (m.key ? cur.key === m.key : cur.text === m.text)) { if (m.K) { fold(cur); if (N && cur.keys) N.said(cur.keys); cur.pages = paginate(cur.text); cur.i = 0; seen.set(cur.text, now()); paint(cur); } cur.ms = Math.max(cur.ms, m.ms); cur.t0 = now(); return arm(cur); }  
      const w = queue.find(x => m.key ? x.key === m.key : x.text === m.text); if (w) return fold(w);  
      const inside = SOFA && inMenu() && UI.answer && !document.getElementById('panel').hidden; if (inside && !m.small && pressed(1))   return UI.answer(m.text, m.ms);
      const danger = !!N && m.kind === 'danger' && !inMenu(), reply = !inside && !m.small && m.kind !== 'remind' && (danger || inMenu() || (!hushed() || !!N && N.quiet() && !(window.arrive && window.arrive.quiet)) && (pressed() || pressed(1) && !!window.HOMECARE && window.HOMECARE.shut(150)));  
      if (!reply && !(n && n.event) && !(m.K && m.K.event) && !FIRST.test(m.text)) { const s = seen.get(m.text); if (s && now() - s < REPEAT) return; }
      if (N && !reply) { put(m, !!m.place); const c = cur && cur.el.isConnected ? cur : null;  
        if (c && m.kind === 'act' && c.kind === 'remind' && !hushed()) { if (now() - c.t0 < reading(c) * .6 && !c.i) put(again(c), 1); queue.splice(queue.indexOf(m), 1); return show(m); } if (!hushed()) hurry(); return pump(); }
      if (!reply) { if (FIRST.test(m.text)) { let i = 0; while (i < queue.length && FIRST.test(queue[i].text)) i++; queue.splice(i, 0, m); } else queue.push(m); return pump(); }
      const c = cur && cur.el.isConnected ? cur : null;  
      if (c && (!c.reply || danger) && !c.small && !(N && c.gone)) { const had = window.HELD.seenpage && !c.i ? c.had || 0 : 0, half = now() - c.t0 + had > (N ? Math.min(dur(c), reading(c)) : dur(c)) * .6, from = half ? c.i + 1 : c.i; if (from < c.pages.length && !(m.job && c.job === m.job)) put(Object.assign(from === 0 ? again(c) : { ...(N ? again(c) : {}), text: restOf(c, from), ms: c.ms, K: undefined, key: undefined, data: undefined }, { had: from === c.i ? had + Math.max(900, now() - c.t0) : 0 }), 1); }
      m.reply = 1; show(m); };
    window.QOL_MSG = { queue,   hush() { const c = cur; if (!c || !c.el.isConnected || c.small) return; clearTimeout(c.tm); put(again(c), 1); cur = null; fading = c.el; c.el.gone = 1; c.el.classList.remove('on'); setTimeout(() => { c.el.remove(); if (fading === c.el) fading = null; }, 420); pumpT = setTimeout(pump, 560); }, waiting: () => queue.length, get now() { return cur ? cur.pages[cur.i] : ''; }, paginate, say,   forget: k => { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].key === k) queue.splice(i, 1); if (cur && cur.key === k) { clearTimeout(cur.tm); cur.i = cur.pages.length - 1; step(cur); } } };
    return say;
  })();
  const sideToast = calmToast || stackToast;
   
   
   
   
   
  const goal0 = nextGoal, PASS = 480, PASSHOME = 900, passKey = 'highclaim.qol.passed'; let pass = null, passT = -1, passId = '', passSaved = 0;
  const passed = () => { if (!pass || pass.save !== S.created) { try { pass = JSON.parse(localStorage.getItem(passKey)); } catch (e) { pass = null; } if (!pass || pass.save !== S.created || !pass.t) pass = { save: S.created, t: {} }; passT = -1; } return pass.t; };
  const keepPass = () => { passSaved = S.playtime; try { localStorage.setItem(passKey, JSON.stringify(pass)); } catch (e) { } };
  const passing = (t, id, d) => { if (passT >= 0 && passId === id && S.playtime - passT > 0 && S.playtime - passT < 5) t[id] = (t[id] || 0) + S.playtime - passT; passT = S.playtime; passId = id; if (d || Math.abs(S.playtime - passSaved) > 20) keepPass(); };
   
  const solve = mats => { const inv = {}, lack = {}, melt = {}, hv = k => k in inv ? inv[k] : (inv[k] = have(k));
    for (const x of S.smelt) { const r = RECIPES.find(q => q.id === x.r); if (r) inv[r.out] = hv(r.out) + 1; }
    for (const id of S.quick || []) { const r = RECIPES.find(q => q.id === id); if (r) { inv[r.out] = hv(r.out) + 1; for (const k in r.in) inv[k] = hv(k) - r.in[k]; } }
    const need = (k, n, top) => { const use = Math.max(0, Math.min(hv(k), n)); inv[k] -= use; let rest = n - use; if (rest <= 0) return; const r = RECIPES.find(q => q.out === k && (!q.needs || ST[q.needs])); if (!r) { lack[k] = (lack[k] || 0) + rest; return; } if (top) melt[k] = (melt[k] || 0) + rest; for (const i in r.in) need(i, r.in[i] * rest); };
    for (const k in mats || {}) need(k, mats[k], true); return { lack, melt }; };
  const plus = (a, b) => { const o = { ...a }; for (const k in b || {}) o[k] = (o[k] || 0) + b[k]; return o; };
  const eats = (u, way) => { const a = solve(way.mats).lack, b = solve(u.mats).lack, c = solve(plus(way.mats, u.mats)).lack; for (const k in c) if (c[k] > (a[k] || 0) + (b[k] || 0)) return true; return !!(u.coin && way.coin) && S.coin + spareCoin() - u.coin < way.coin; };
   
  const SKY = [['reef', 'the canyon reefs'], ['belt', 'the storm belt'], ['crest', 'the crystal heights'], ['frost', 'the frost crown'], ['ruin', 'the ruins'], ['ember', 'the ember isles'], ['quiet', 'the quiet sky'], ['wreck', 'the wrecks'], ['far', 'the far light']];
  const REACH = { frost: () => ST.cable6, ruin: () => ST.cable9, ember: () => ST.cable11, quiet: () => ST.cable13 };  
  const whereIs = k => { const c = {}; for (const n of nodes) if (n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n)) { const e = SKY.find(q => n.isle.startsWith(q[0])); if (e && REACH[e[0]] && !REACH[e[0]]()) continue; const w = e ? e[1] : 'home'; c[w] = (c[w] || 0) + 1; } return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || ''; };
  const many = (k, n) => { const t = ITEMS[k].name.toLowerCase(); return `${n.toLocaleString('en-US')} ${n > 1 && /(bar|ingot|gear|crystal|pearl|cap|relic|ember stone)$/.test(t) ? t + 's' : t}`; };
  const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
   
  window.WANTED = wanted;
  const spareCoin = () => { const w = wanted(); let c = 0; for (const k in ITEMS) c += Math.max(0, have(k) - (w[k] ? w[k].n : 0)) * sellPrice(k); return c; };
  const waits = k => !!(window.wayOn && wayOn.waits && wayOn.waits(k));
   
   
  window.QOL_USES = u => { try { const w = ONE && window.wayOn && wayOn(), g = w && w.climb && !w.ride && w.u; if (!g || g.id === u.id || !eats(u, g)) return ''; const a = solve(g.mats).lack, b = solve(u.mats).lack, c = solve(plus(g.mats, u.mats)).lack, k = Object.keys(u.mats || {}).find(k => g.mats[k]) || Object.keys(c).find(k => c[k] > (a[k] || 0) + (b[k] || 0)); return `Uses ${k ? ITEMS[k].name.toLowerCase().replace(/ (bar|ingot)$/, '') : 'coin'} your next step needs`; } catch (e) { return ''; } };
  const tight = l => { const g = {}; for (const n of nodes) if (l[n.d.item] && n.d.tier <= ST.pickTier && nodeOpen(n)) g[n.d.item] = (g[n.d.item] || 0) + (n.d.drops || 1); return Object.keys(l).sort((a, b) => l[b] / (g[b] || .1) - l[a] / (g[a] || .1)); };
   
  const both = (u, way, most, lead) => { const nx = way.next, can = l => tight(l).filter(k => whereIs(k) && !waits(k)), one = solve(u.mats).lack;
    const l = nx ? solve(plus(u.mats, nx.mats)).lack : one, ids = can(l), more = nx && can(l).some(k => l[k] > (one[k] || 0)); if (!ids.length || (!more && lead !== '. Also')) return '';
    const bits = ids.slice(0, most).map(k => `${pic(k)} ${esc(many(k, l[k]))} <i>(${whereIs(k)})</i>`); if (ids.length > most) bits.push('a little more'); return `${lead}${more ? ` for this and the next one (${esc(nx.name)})` : ''}: ${and(bits)}`; };
   
  const stand = (u, way) => { const { lack, melt } = solve(u.mats), coin = Math.max(0, (u.coin || 0) - S.coin), L = Object.keys(lack), M = Object.keys(melt), road = way && way.road, blueprint = u.bp && !S.bp[u.id] ? u.bp : 0, spare = coin && !way ? spareCoin() : 0;
    const now = !missingFor(u).length ? 0 : !L.length && !road && !blueprint && (!coin || spare >= coin) ? 1 : 2; let left = L.reduce((a, k) => a + lack[k] * ITEMS[k].price, 0) + (now === 2 ? coin : 0) + blueprint + (road ? 6000 : 0);
    const page = (TRACKS.find(t => t.id === u.track) || {}).name || ''; let say;
    if (now === 0) say = `<em>ready at the workbench</em>${page ? ` (${esc(page)})` : ''}`;
    else if (road && / It grows at .+$/.test(way.text)) say = `needs ${pic(road)} ${esc(ITEMS[road].name.toLowerCase())}, ${esc(way.text.replace(/^.* It grows at/, 'which grows at').replace(both(u, way, 2, '. Also') ? /:.*$/ : /$^/, ''))}${both(u, way, 2, '. Also')}`;
    else if (now === 1 && coin) say = `${coin.toLocaleString('en-US')} coin short, and the trade post buys your spare bars`;
    else if (now === 1) say = M.length ? `press ${key('X', 'X')} on it at the workbench: the smelter makes ${and(M.map(k => `${pic(k)} ${esc(many(k, melt[k]))}`))} first` : 'the smelter is pouring the last of it';
    else if (way && both(u, way, 3, 'still to get')) say = both(u, way, 3, 'still to get') + (coin ? ` and ${coin.toLocaleString('en-US')} coin` : '');
    else { const a = tight(lack), bits = a.slice(0, 3).map(k => { const w = whereIs(k); return `${pic(k)} ${esc(many(k, lack[k]))}${w ? ` <i>(${w})</i>` : ''}`; }); if (a.length > 3) bits.push('a little more'); if (coin) bits.push(`${coin.toLocaleString('en-US')} coin`); if (blueprint) bits.push(`its blueprint, ${blueprint} coin at the trade post`); say = 'still to get: ' + and(bits); }
    return { u, now, left, say, stuck: L.some(k => !waits(k) && !whereIs(k)) }; };
  const home = () => { try { if (typeof saving === 'undefined' || !saving) return null; for (const p of saving.list()) for (const id of p.parts) if (!owned(id)) { const u = UPGRADES.find(q => q.id === id); return u && !u.locked && !blockerOf(u) ? u : null; } } catch (e) { } return null; };
  const before = up => { const t = passed(), ready = up.filter(u => !missingFor(u).length), r = ready.find(u => !(t[u.id] >= PASS));
    if (r) { passing(t, r.id); if (t[r.id] >= PASS) { for (const u of ready) t[u.id] = PASS; keepPass(); } else return r; } else passT = -1;
     
    return (window.HELD && window.HELD.nextshort && up.find(u => !(t[u.id] >= PASS) && !stand(u).stuck)) || up.find(u => !(t[u.id] >= PASS)) || null; };
   

  const canMake = u => { if (S.coin < (u.coin || 0) || (u.bp && !S.bp[u.id])) return false; return !Object.keys(solve(u.mats).lack).length; };
  if (ONE) { window.QOL_CANMAKE = canMake; window.QOL_EATS = eats; }
   

  const goalUp = any => { try { const w = ONE && window.wayOn && wayOn(), u = w && w.climb && !(any && w.ride) && w.u; return u && u.track && (any || canMake(u)) ? u : null; } catch (e) { return null; } };
   
  const BENCHONCE = !(window.HELD && HELD.benchonce === 0);
  if (ONE && BENCHONCE) { const open1 = UI.open; UI.open = function (k) { if (k !== 'catalog') return open1.apply(this, arguments); let r; this.dry = true; try { r = open1.apply(this, arguments); } finally { this.dry = false; }
      if (state.panel !== 'catalog') return r; const u = goalUp() || (this.rows || []).some(q => q.ready && !q.done) ? goalUp() : goalUp(1), i = u ? TRACKS.findIndex(t => t.id === u.track) : -1;
      if (i >= 0) { if (this.tab !== i) { this.tab = i; this.jump = true; this.dry = true; try { this.render(); } finally { this.dry = false; } } const n = (this.rows || []).findIndex(q => q.img === u.id && !q.sil); if (n >= 0) this.sel = n; }
      this.jump = false; this.fresh = true; this.render(); return r; };
     
    let done = 0, still = 0, page = 0; tick.push((t, dt) => { if (done || !S) return; if (state.play) { done = 1; return; } if (state.panel) { still = 0; return; } if ((still += dt) < 1.5) return; const n = page++; if (n > TRACKS.length) { done = 1; return; } still = 1.4;
      const el = $('panel'), tab0 = UI.tab, sel0 = UI.sel, rows0 = UI.rows, cols0 = UI.cols, jump0 = UI.jump; if (!el || !el.hidden) { done = 1; return; }
      try { state.panel = 'catalog'; UI.tab = n % TRACKS.length; if (n < TRACKS.length) { UI.build(); goalUp(1); } else { const u = goalUp(1); UI.tab = Math.max(0, u ? TRACKS.findIndex(t => t.id === u.track) : 0); el.style.visibility = 'hidden'; UI.fresh = true; UI.render(); void el.offsetHeight; } } catch (e) { done = 1; }
      finally { state.panel = null; UI.tab = tab0; UI.sel = sel0; UI.rows = rows0; UI.cols = cols0; UI.jump = jump0; UI.fresh = false; UI.last = ''; el.hidden = true; el.className = ''; el.style.visibility = ''; } }); }
  if (ONE && !BENCHONCE) { const open1 = UI.open; UI.open = function (k) { const r = open1.apply(this, arguments); if (k !== 'catalog' || state.panel !== 'catalog') return r; const u = goalUp() || (this.rows || []).some(q => q.ready && !q.done) ? goalUp() : goalUp(1), i = u ? TRACKS.findIndex(t => t.id === u.track) : -1; if (i < 0) return r;
    this.tab = i; this.render(); const n = (this.rows || []).findIndex(q => q.img === u.id && !q.sil); if (n >= 0) { this.jump = false; this.sel = n; this.render(); } return r; }; }
   
  window.QOL_STEP = () => { const f = ONE && facts(); if (!f) return null; const l = whys({ ...f, noside: 1 }).filter(t => !/ The rest takes | After it: /.test(t)), key1 = f.can || f.w.road ? '' : f.need[0], after = f.rest.filter(k => k !== key1 && (f.can || f.w.road || f.all.lack[k] > (f.one.lack[k] || 0)));
    const lay = k => f.fell[k] ? ` <i>(${Math.min(f.fell[k], f.all.lack[k])} where you fell)</i>` : '';
    return { id: f.w.ride ? f.w.ride.id : f.w.u.id, to: f.c.to || '', step: f.c.step, of: f.c.of, name: f.short, why: l[0] || '', rest: after.slice(0, 2).map(k => `${pic(k)} ${esc(many(k, f.all.lack[k]))}${lay(k)}`).join(', ') + (after.length > 2 ? ' and a little more' : '') }; };
  const SHORT = { g_hoist_boiler: 'Hoist boiler', g_hoist_lamp: 'Hoist guide lamp', g_hoist_drum: 'Hoist winding drum', g_gate1: 'Gate pillars', g_gate_mortar: 'Gate mortar', g_gate_lock: 'Gate lock', g_gate_lintel: 'Gate lintel', g_gate_foot: 'Gate footing', g_gate2: 'Gate ring', g_lens1: 'Lens frame', g_lens_blank: 'Lens blank', g_lens_grind: 'Lens grinding', g_lens_polish: 'Lens polish', g_lens2: 'Sky lens', g_anchor1: 'Engine mainspring', g_anchor2: 'Engine governor', g_anchor3: 'Engine heart' };
   
  const kept = {}; const steady = (slot, id, l) => { const q = kept[slot], p = hero.pos; if (q && q.id === id && q.S === S && l.includes(q.o[0]) && (Math.hypot(p.x - q.x, p.z - q.z) < 150 && Math.abs(p.y - q.y) < 60 || near2(q.o[0]))) { for (const k of l) if (!q.o.includes(k)) q.o.push(k); return q.o.filter(k => l.includes(k)); }
    kept[slot] = { id, S, o: l.slice(), x: p.x, y: p.y, z: p.z }; if (!l.length) delete kept[slot]; return l; };
   
  let isleNow = ''; const hereOn = k => { const p = hero.pos, d = id => { const I = ISLES[id]; return I && Math.abs(p.y - I.y) < 30 ? Math.hypot(p.x - I.x, p.z - I.z) - I.R * 1.2 : 1e9; }; if (hero.grounded || !isleNow || d(isleNow) > 60) { let b = '', bd = hero.grounded ? 3 : 0; for (const id in ISLES) { const q = d(id); if (q < bd) { bd = q; b = id; } } isleNow = b; }
    return !!isleNow && nodes.some(n => n.alive && n.isle === isleNow && n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n)); };
   
  let dug = null; const digHere = (id, l, left) => { if (!window.HELD.digsome) return l.filter(q => left(q) > 0 && hereOn(q))[0]; const t = S.playtime, was = dug && dug.S === S && dug.id === id && t - dug.t >= 0 ? dug : null, k = l.filter(q => left(q) > 0 && hereOn(q))[0] || ''; if (was && k !== was.k && t - was.t < 12 && (!was.k || left(was.k) > 0)) return was.k; if (!was || k !== was.k) dug = { S, id, k, t }; return k; };
  const holds = k => { let d = 0; for (const n of nodes) if (n.alive && n.isle === isleNow && n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n)) d += (n.d.drops || 1) * 1.5; return d; };
  const facts = () => { const w = window.wayOn && wayOn(), c0 = w && w.climb, rd = w && w.ride, c = rd ? { ...c0, to: rd.to, step: 1, of: 1 } : c0; if (!c) return null; const mats = c.left.reduce((a, u) => plus(a, u.mats), {}), one = solve(w.u.mats), all = solve(mats), fell = S.bundle?.items || {};
      const fetch = l => { const a = tight(l).filter(k => !waits(k)); if (!window.HELD.journey) return a; const D = {}; for (const k of a) { D[k] = near2(k) ? 0 : 1e6; for (const n of D[k] ? [] : nodes) if (n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n)) { const d = Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) + 3 * Math.abs(n.y - hero.pos.y); if (!D[k] || d < D[k]) D[k] = d; } D[k] = Math.round(D[k] / 60); } return a.map((k, i) => [k, i]).sort((x, y) => D[x[0]] - D[y[0]] || x[1] - y[1]).map(x => x[0]); };  
    return { w, c, one, all, fell, need: steady('need', w.u.id, fetch(one.lack)), rest: steady('rest', c.to, fetch(all.lack)), coin: Math.max(0, (w.u.coin || 0) - S.coin), can: !rd && canMake(w.u), short: rd ? `Ride the ${rd.name.replace(/^The /i, '')}` : SHORT[w.id] || w.u.name }; };
  let homeNow = false; const atHome = () => homeNow = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < (homeNow ? 90 : 65) && Math.abs(hero.pos.y - main.y) < (homeNow ? 50 : 38);
  const near2 = k => nodes.some(n => n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n) && Math.abs(n.y - hero.pos.y) < 45 && Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) < 260);
  const c0Mats = f => f.c.left.reduce((a, u) => plus(a, u.mats), {});
  const near3 = n => { const e = SKY.find(q => n.isle.startsWith(q[0])); return !(e && REACH[e[0]] && !REACH[e[0]]()); };
  const rocks = (k, n) => { let d = 0, c = 0; for (const q of nodes) if (q.d.item === k && q.d.tier <= ST.pickTier && nodeOpen(q)) { d += q.d.drops || 1; c++; } return c ? Math.ceil(n / (d / c)) : 0; };
   

  const EXTRA = [['w_coralbed', 'Coral bed'], ['w_sundial', 'Builders\' sundial'], ['w_littlesleeper', 'little Sleeper'], ['w_bubble', 'Yard blowpipe']], sideSince = {}; let sideS = null;
  const sideOf = f => { if (f.noside || f.can || f.w.ride || !atHome()) { if (!f.noside) for (const k in sideSince) delete sideSince[k]; return null; } if (sideS !== S) { sideS = S; for (const k in sideSince) delete sideSince[k]; }
    const bare = m => { const o = { ...m }; delete o.stone; return o; }, way = { mats: bare(f.c.left.reduce((a, u) => plus(a, u.mats), {})) };
    for (const [id, name] of EXTRA) { const u = UPGRADES.find(q => q.id === id); if (!u || S.up[id] || (u.needs && !S.up[u.needs]) || (id === 'w_bubble' && !S.up.g_lens2)) continue;   const l = solve(u.mats).lack; if (Object.keys(l).some(k => k !== 'stone') || eats({ mats: bare(u.mats) }, way)) continue;
      if (sideSince[id] === undefined) sideSince[id] = S.playtime; if (S.playtime - sideSince[id] > 90) continue; const wake = id === 'w_littlesleeper';
      return l.stone ? [`${pic('stone')} ${l.stone} more stone, and you can ${wake ? 'wake' : 'make'} the ${name} too`, `${pic('stone')} ${l.stone} stone more: the ${name}`] : [`You can ${wake ? 'wake' : 'make'} the ${name} now, at the workbench (${esc((TRACKS.find(t => t.id === u.track) || {}).name || '')})`, `You can ${wake ? 'wake' : 'make'} the ${name} now`, `Ready: the ${name}`]; } return null; };
   
  const whys = f => { const { w, one, all, need, rest, fell, coin, can } = f, it = (k, n) => `<span class="qit">${pic(k)} ${esc(many(k, n))}</span>`, page = (TRACKS.find(t => t.id === w.u.track) || {}).name || '', out = [];
    const side = sideOf(f); if (side) return side;
    if (w.ride) { const q = w.ride, d = Math.hypot(hero.pos.x - q.x, hero.pos.z - q.z); if (state.zip && state.zip.c && cables.find(c => c.stat === q.stat) === state.zip.c || hero.pos.y > q.y + 15) return ['On the way up']; if (d < 40 && Math.abs(hero.pos.y - q.y) < 12) return [window.lineflag ? 'It is strung: the post with the ribbons, on this island' : 'It is strung. Its post stands on this island']; const at = q.to === 'the ruins' ? 'the upper white isle' : 'the upper end of this sky', k = need.find(k => /frost|ember/.test((nodes.find(n => n.d.item === k && nodeOpen(n) && Math.abs(n.y - q.y) < 45) || {}).isle || '')); return (k ? [`It starts at ${at}. Dig ${it(k, one.lack[k])} on the way`, `From ${at}. Dig ${it(k, one.lack[k])} on the way`] : []).concat(`It starts at ${at}`); }
    if (can) { const press = missingFor(w.u).length && !window.MAKEFLOW ? `press ${key('X', 'X')} on it at the workbench` : `make it at the workbench${page ? ` (${esc(page)})` : ''}`;
      if (atHome()) out.push(`You have it all: ${press}`); else { const L = k => Math.max(0, all.lack[k] - (fell[k] || 0));   if (rest.length && rest.every(k => !L(k)) && rest.some(k => fell[k])) return ['You have it all. Some of it lies where you fell', 'You have it all: some is where you fell']; const rest2 = rest.filter(k => L(k)), r = rest2.slice(0, 2).map(k => it(k, L(k))); if (window.HELD.journey) { const left = k => all.lack[k] - Math.min(fell[k] || 0, all.lack[k]), k = digHere(w.u.id, rest, left);   if (k && left(k) > 0 && window.HELD.digsome && holds(k) < left(k)) out.push(`Enough for this one. ${it(k, left(k))} still to get, some of it here`, `Enough for this. ${it(k, left(k))} to get, some here`); else if (k && left(k) > 0) out.push(`Enough for this one. Dig ${it(k, left(k))} more here and save trips`, `Enough for this. ${it(k, left(k))} more saves trips`); } if (rest2.length === 2) out.push(`You have it all: make it at home. The rest takes ${and(r)}`); if (rest2.length) out.push(`You have it all: make it at home. The rest takes ${r[0]}${rest2.length > 1 ? ' and more' : ''}`, `You have it all: make it at home. After it: ${r[0]}`); out.push('You have it all: make it at home'); }
      return out.concat('You have it all: make it at the workbench'); }
     
    let D = ''; if (atHome()) { const l = window.ROAD_TAKES ? solve(plus(c0Mats(f), ROAD_TAKES(f.c.left))).lack : all.lack, up = n => /^(frost|ruin|ember|quiet)/.test(n.isle), n0 = q => l[q] - (fell[q] || 0);
      const d = Object.keys(l).find(q => (w.road || q !== need[0]) && !waits(q) && n0(q) > 0 && nodes.some(n => n.d.item === q && n.alive && !up(n) && !/^(wreck|far|crest)/.test(n.isle) && n.d.tier <= ST.pickTier && nodeOpen(n)) && nodes.reduce((a, n) => a + (n.d.item === q && up(n) && n.d.regrow < 1e6 && nodeOpen(n) && near3(n) ? n.d.drops || 1 : 0), 0) < n0(q)); if (d) D = `First dig ${it(d, n0(d))} down here`; else if (w.road) { const low = /^(sunglass|emery|pumice)$/.test(w.road) ? /frost|ruins/ : /frost/, u = Object.keys(l).find(q => n0(q) > 0 && !waits(q) && low.test(whereIs(q)) && nodes.some(n => n.d.item === q && n.alive && /^frost|^ruin[12]$/.test(n.isle) && nodeOpen(n))); if (u) D = `Dig ${it(u, n0(u))} on the way up`; } }
    if (w.road) { const [a, b] = [ITEMS[w.road].name, w.at.replace(/:.*$/, '')]; const RS = /^(skycoral|anchorlead|cogstone|runeslate)$/.test(w.road) ? ['ruin', 'ensd'] : /^(sunglass|emery|pumice)$/.test(w.road) ? ['ember', 'wes'] : null, rn = RS ? [...RS[1]].map(q => !!((S[RS[0]] || {})[q] || {}).done) : [], RN = rn.length ? `Road ${rn.filter(Boolean).length + 1} of ${rn.length}. ` : ''; return (D ? [`${pic(w.road)} ${esc(a)}: end of ${esc(b.split(',')[0])}. ${D}`, `${D}`] : []).concat(RN ? [`${RN}${pic(w.road)} ${esc(a)}: at the end of ${esc(b)}`, `${RN}${pic(w.road)} ${esc(a)}: end of ${esc(b)}`, `${RN}${pic(w.road)} ${esc(a)}: ${esc(b.split(',')[0])}`] : [], [`${pic(w.road)} ${esc(a)}: at the end of ${esc(b)}`, `${pic(w.road)} ${esc(a)}: end of ${esc(b)}`, `${pic(w.road)} ${esc(a)}: ${esc(b)}`, `${pic(w.road)} ${esc(a)}: ${esc(b.split(',')[0])}`]); }
    if (!need.length) return coin ? [`${coin.toLocaleString('en-US')} coin more, and the trade post buys spare bars`, `${coin.toLocaleString('en-US')} coin more`] : ['The smelter is pouring the last of it'];
    const k = need[0], n = one.lack[k], sum = all.lack[k] || n, cash = coin ? `${coin.toLocaleString('en-US')} coin` : '', here = near2(k), r = rocks(k, sum), place = whereIs(k), extra = need.length === 1 && !cash;
    if (D && !fell[k] && !/^home$|reefs|storm belt/.test(place)) out.push(`Get ${it(k, n)} for it. ${D}`, `Get ${it(k, n)}. ${D}`, `${D}`);
    if (fell[k]) { const m = Math.min(fell[k], n), at = m === n ? `it lies where you fell` : `${m} ${m > 1 ? 'lie' : 'lies'} where you fell`; out.push(`Get ${it(k, n)} for it: ${at}`, `Get ${it(k, n)}: ${at}`); return out; }
    if (window.MEAN && !cash) out.push(...MEAN(need, one.lack, n => { const e = SKY.find(q => n.isle.startsWith(q[0])); return !(e && REACH[e[0]] && !REACH[e[0]]()); }, pic, many));
    if (extra && sum > n) { const tail = here && r ? ` (${r} rocks)` : place ? ` (${place})` : ''; out.push(`Get ${it(k, n)} for it, ${sum} for the whole way${tail}`, `Get ${it(k, n)}, ${sum} for the whole way${tail}`, `Get ${it(k, n)}, ${sum} for the whole way`); }
    const bits = need.map(q => it(q, one.lack[q])).concat(cash || []), m = b => `Get ${and(b)}`; const rn = rocks(k, n); if (extra) out.push(m(bits) + (here && rn > 1 ? ` (about ${rn} rocks)` : place ? ` (${place})` : '')); out.push(m(bits)); if (bits.length > 3) out.push(`Get ${bits.slice(0, 3).join(', ')} and more`); if (bits.length > 2) out.push(`Get ${bits.slice(0, 2).join(', ')} and more`); if (bits.length > 1) out.push(`Get ${bits[0]} and more`); return out; };
  const headline = f => `${f.c.to ? `To ${esc(f.c.to)}` : 'The last work'}${f.c.of > 1 ? `, step ${f.c.step} of ${f.c.of}` : ''}: <b>${esc(f.short)}</b>`;
   
  const oneText = () => { const f = facts(); if (!f) return ''; const { w, c, one, all, need, rest, fell, coin, can } = f, lay = (k, l) => fell[k] ? ` (${Math.min(fell[k], l[k])} of it lying where you fell)` : '', where = (k, l) => { const p = whereIs(k), r = rocks(k, l[k]); return lay(k, l) || (p ? ` (${r > 1 ? `about ${r} rocks ` : ''}${p === 'home' ? 'at home' : `${/ruins|sky|wrecks|light/.test(p) ? 'in' : 'on'} ${p}`})` : ''); };
    let t = `${c.to ? `The way to ${c.to}` : 'The last work'}${c.of > 1 ? `, step ${c.step} of ${c.of}` : ''}: ${w.u.name}. `;
    if (can) t += missingFor(w.u).length && !window.MAKEFLOW ? 'You have everything for it: press X on it at the workbench and the smelter makes the bars. ' : 'You have everything for it: make it at the workbench. ';
    else { if (w.road) t += w.text.replace(/^The way on needs/, 'It needs').replace(/\.?$/, '. '); const l = need.map(k => many(k, one.lack[k])).concat(coin ? `${coin.toLocaleString('en-US')} coin` : []); if (l.length && !w.road) t += `Still to get for it: ${and(l)}. `; }
    if (c.left.length > 1 && rest.length && (can || rest.some(k => all.lack[k] > (one.lack[k] || 0)))) t += `${can ? 'The rest of the way takes' : 'The whole way takes'} ${and(rest.slice(0, 3).map(k => many(k, all.lack[k]) + where(k, all.lack)).concat(rest.length > 3 ? 'a little more' : []))}. `;
    const M = Object.keys(all.melt); if (M.length && !w.road) t += `Bars to melt at home: ${and(M.map(k => many(k, all.melt[k])))}.`; return t.trim(); };
   
  let landed = -1; if (ONE) window.QOL_LOW = () => { const f = facts(); if (!f) return null; const o = {}; if (f.w.ride) { landed = -2; return o; } if (landed === -2) landed = S.playtime; if (landed >= 0 && S.playtime - landed < 120) return o;   for (const k of f.rest) o[k] = { n: f.all.lack[k], why: f.c.to ? `The way to ${f.c.to}` : 'The last work' }; if (!f.can) for (const k of f.need) o[k] = { n: f.one.lack[k], why: f.w.u.name }; return o; };
  let last = null, lastAt = -1e9, lastKey = '', goalId = ''; const isUp = id => !!(S.up && S.up[id]);
  const pick = () => { const way = window.wayOn ? wayOn() : null, h = ST.cable6 ? home() : null, cheap = () => openUps().map(o => o.u).sort((a, b) => matCount(a) - matCount(b));
    if (ONE && way && way.climb) { const f = facts(); passT = -1; if (goalId && goalId !== way.id && window.QOL_MSG) QOL_MSG.forget('short'); goalId = way.id; return { u: way.u, one: f, head: headline(f), whys: whys(f), say: ' ' }; }
    if (!(way && way.u) && !h) return { u: before(cheap()) || goal0() };
    const t = passed(), W = way && way.u ? stand(way.u, way) : null, H = h && !(W && (window.wayOn.roadOpen?.() || t[h.id] >= PASSHOME || eats(h, way.u))) ? stand(h) : null;
    let g = !H ? W : !W ? H : W.now < 2 ? W : H.now < 2 ? H : W;  
    if (g && g.now === 2 && g.stuck) { const o = g === W ? H : W; if (o && !o.stuck) g = o; else { const s = cheap().find(u => !missingFor(u).length && !(way && way.u && eats(u, way.u))); if (s) g = { u: s }; } }
    if (W && g === H && H.now < 2) passing(t, h.id); else passT = -1; return g; };
  const suggest = () => { const k = Object.keys(S.up).length + '|' + S.created, n = performance.now(); if (last && k === lastKey && n - lastAt < 500 && n >= lastAt && !isUp(last.u && last.u.id)) return last; lastKey = k; lastAt = n; return last = pick(); };
  nextGoal = function () { try { const g = suggest(); return g.u || null; } catch (e) { if (!nextGoal.err) { nextGoal.err = 1; console.error('suggested', e); } } return goal0(); };
  window.QOL_SUGGEST = () => { last = null; return suggest(); };  

   
  const fmtT = t => t >= 90 ? `${Math.round(t / 60)} min` : `${Math.ceil(t)} s`;
  const extra = {
    bench: () => { const g = goalUp(); if (g) return ` · ${SHORT[g.id] || g.name} can be made`; const n = openUps().filter(o => typeof MakeFlow !== 'undefined' && MakeFlow ? MakeFlow.ready(o.u) : !missingFor(o.u).length).length; return n ? ` · ${n} ready to make` : ''; },
    smelter: () => { const q = S.smelt.length; if (!ST.smelter) return ''; if (!q) return ' · idle'; const t = S.smelt.reduce((a, b) => a + b.left, 0) / ST.smeltSpeed / Math.min(ST.smeltSlots, q); return q === 1 && t < 2.5 ? ' · idle' : ` · ${q} melting, about ${fmtT(t)} left`; },  
    trade: () => blueprintsOnOffer().some(b => S.coin >= b.bp) ? ' · a blueprint you can afford' : '',
  };
   
  const once = (k, text, ms) => { try { if (localStorage.getItem('highclaim.qol.' + k)) return; localStorage.setItem('highclaim.qol.' + k, 1); } catch (e) { return; } setTimeout(() => toast(text, ms), 50); };
  const mirrorMore = t => { if (t !== 'Turn the mirror one notch' || (window.HELD && window.HELD.journey && S.road5 && S.road5.l && S.road5.l.loom)) return ''; once('mirror', 'Ice mirrors hand a beam of sky light from island to island. Press X to turn one a notch, and keep turning until its beam lands on the next mirror. The first one is on the Aurora ledge.', 12000); return ': aim its beam at the next mirror'; };
  let wrapped = false; const wrap = () => { wrapped = true; for (const st of stations) { const f = extra[st.id] || (String(st.id).startsWith('mir_') ? mirrorMore : null); if (!f || st.qol) continue; const p0 = st.prompt; st.qol = 1; st.prompt = () => { let t = p0(); try { t += f(t); } catch (e) { } return t; }; } };
   
  const hud0 = UI.hud, pics = e => e.querySelectorAll('img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv)));
   
  let goalBox = null, goalText = '';
  const sayOne = (e, g) => { const t = g.head + '|' + g.whys.join('|') + innerWidth + (document.body.classList.contains('play') ? 'p' : ''); if (goalBox && e.firstChild === goalBox && goalText === t) return; goalText = t; goalBox = document.createElement('div'); goalBox.innerHTML = `<div>${g.head}</div><div class="qwhy"></div>`; e.replaceChildren(goalBox); const w = goalBox.lastChild, cs = getComputedStyle(e), room = parseFloat(cs.maxWidth) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    w.style.whiteSpace = 'nowrap'; for (const s of g.whys) { w.innerHTML = `<span>${s}</span>`; pics(w); if (!(room > 0) || w.firstChild.offsetWidth + [...w.querySelectorAll('img.mi')].filter(i => i.offsetWidth < 4).length * parseFloat(cs.fontSize) * 1.35 <= room) break; }  
    if (!w.firstChild || !w.firstChild.offsetWidth) goalText = ''; w.style.whiteSpace = '';   };
  const sayGoal = () => { const e = $('goal'), g = last; { const v = window.arrive && window.arrive.quiet ? 'hidden' : ''; if (e.style.visibility !== v) e.style.visibility = v; }   if (ONE) { const off = !!S && S.settings.goal === false; if (e.hidden !== off) e.hidden = off; e.classList.toggle('one', !!(g && g.one)); if (g && g.one) return sayOne(e, g); } if (!g || !g.say) { if (goalBox && e.firstChild === goalBox) { e.quiet = null; UI.bump(); goalBox = null; } return; } const t = `Suggested: <b>${esc(g.u.name)}</b><div class="qwhy">${g.say}</div>`; if (goalBox && e.firstChild === goalBox && goalText === t) return; goalText = t; if (!QUIET || !goalBox || e.firstChild !== goalBox) { goalBox = document.createElement('div'); goalBox.innerHTML = t; pics(goalBox); e.replaceChildren(goalBox); } else { morph(goalBox, t); pics(goalBox); } };
  if (ONE) { const st = document.createElement('style'); st.textContent = '#goal[hidden] { display: none } .play #goal.one { font-size: max(16px, 1.06em); font-weight: 600; line-height: 1.3; max-width: 46vw; background: #2a1f3dc8; opacity: 1; padding: .35em .75em; border-radius: .6em } #goal.one b { font-size: 1.22em; line-height: 1.15 } #goal .qit, #goal.one b { white-space: nowrap } #goal img.mi:not([src]) { visibility: hidden } #goal.one .qwhy { line-height: 1.3; font-weight: 500; margin-top: 0 } #goal.one .qwhy > span { display: inline-block }'; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = '.play #goal { background: #2a1f3db0 } #goal b.key { color: #2a1f3d } #goal .qwhy { line-height: 1.4; margin-top: .1em } #goal .qwhy::first-letter { text-transform: uppercase } #goal .qwhy i { opacity: .85 } #goal .qwhy img.mi { vertical-align: -.25em }'; document.head.appendChild(st); }
   
  const CALM = !!(window.HELD && window.HELD.calmhud), FRESH = 45; let cSeen = null, cAt = {}, cSave = null, calmText = '', calmBox = null;
  const calmBase = () => { const e = $('base'); if (e.hidden) return; if (cSave !== S) { cSave = S; cSeen = null; cAt = {}; }
    for (const k in ITEMS) { const n = S.stock[k] || 0; if (cSeen && n > (cSeen[k] || 0) + 1) cAt[k] = S.playtime; } cSeen = { ...S.stock };  
    const way = window.wayOn ? wayOn() : null, mats = {}; for (const u of ONE && way && way.climb ? [way.u] : [last && last.u, way && way.u]) if (u) for (const k in u.mats || {}) mats[k] = Math.max(mats[k] || 0, u.mats[k]);
    for (const k of Object.keys(mats)) if (have(k) < mats[k]) { const r = RECIPES.find(q => q.out === k); if (r) for (const i in r.in) if (!(i in mats)) mats[i] = 0; }  
    const ids = Object.keys(ITEMS), goal = ids.filter(k => k in mats), fresh = ids.filter(k => !(k in mats) && S.stock[k] > 0 && S.playtime - (cAt[k] ?? -1e9) < FRESH).sort((a, b) => cAt[b] - cAt[a]).slice(0, 6), rest = ids.filter(k => S.stock[k] > 0 && !goal.includes(k) && !fresh.includes(k)).length;
    const cell = (k, t) => `<span><img class="mi" data-pv="item:${k}" alt="">${t}</span>`, L1 = ONE && way && way.climb ? solve(way.u.mats).lack : {}, of = k => L1[k] ? `<b>${have(k)}</b> of ${have(k) + L1[k]}` : mats[k] ? have(k) >= mats[k] ? `${have(k)} ✓` : `<b>${have(k)}</b> of ${mats[k]}` : have(k);
    let t = (goal.length ? `<div class="hh">For what is next</div><div class="hg">${goal.map(k => cell(k, of(k))).join('')}</div>` : '') + (fresh.length ? `<div class="hh">Just in</div><div class="hg">${fresh.map(k => cell(k, S.stock[k])).join('')}</div>` : '') + (rest ? `<div class="qrest">${goal.length || fresh.length ? '+ ' : ''}${rest} more kind${rest > 1 ? 's' : ''} in the pack menu</div>` : '');
    if (calmBox && e.firstChild === calmBox && calmText === t) return; calmText = t; t = (window.BIG || String)(t); if (!QUIET || !calmBox || e.firstChild !== calmBox) { calmBox = document.createElement('div'); calmBox.innerHTML = t; pics(calmBox); e.replaceChildren(calmBox); } else { morph(calmBox, t); pics(calmBox); } };
  if (CALM) UI.calmBase = true;
  if (CALM) { const st = document.createElement('style'); st.textContent = '#base .hh + .hg { font-size: 1.08em; column-gap: 1em; margin-bottom: .2em } #base .hg b { color: #ffcf7a } #base .qrest { font-size: .8em; opacity: .85; margin-top: .15em }'; document.head.appendChild(st); }
  UI.hud = function () {
    if (!wrapped && typeof stations !== 'undefined' && S) wrap(); hud0.call(this); if (S) { sayGoal(); if (CALM) calmBase(); }
    const e = $('prompt'); if (!S || e.innerHTML === e.qolSeen) return; const m = S.stats.mined >= 60 && /hold to (?:break|dig in the|dig up the) (.+)$/.exec(e.textContent);
    if (m) e.textContent = m[1].replace(/^the /, '').replace(/^./, c => c.toUpperCase()); e.qolSeen = e.innerHTML;
  };

   
  let heldFor = 0, stopped = false, lt = false, rt = false;
  setInterval(() => {
    if (typeof state === 'undefined' || typeof UI === 'undefined') return;  
    let down = false, l = false, r2 = false; try { for (const g of navigator.getGamepads()) if (g?.connected) { if (g.buttons[2]?.pressed) down = true; if (g.buttons[6]?.pressed) l = true; if (g.buttons[7]?.pressed) r2 = true; } } catch { }
     
    if (state.panel && UI.rows.length && !$('panel').hidden && ((l && !lt) || (r2 && !rt))) { const step = (UI.cols > 1 ? UI.cols * 2 : 5) * (r2 && !rt ? 1 : -1), s = Math.max(0, Math.min(UI.rows.length - 1, UI.sel + step)); if (s !== UI.sel) { UI.sel = s; sfx('ui'); UI.render(); } }
    lt = l; rt = r2;
    if (!down || state.panel !== 'trade') { heldFor = 0; stopped = false; return; }
    heldFor += 110; if (heldFor < 450 || stopped) return; const r = UI.rows[UI.sel]; if (!r || !r.alt || !r.qid) return;
    if (have(r.qid) <= 0 || (r.qkeep && have(r.qid) === r.qkeep)) { stopped = true; return; }
    UI.input({ x: 1 });
  }, 110);
})();
