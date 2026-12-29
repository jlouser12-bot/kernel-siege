// Small comforts layered over the menus (quality of life thread). Load after ui.js, before main.js.
// It only wraps UI.build and toast, so ui.js and game.js stay untouched. Nothing here writes to the save.
(() => {
  const GOLD = '<b style="color:#ffcf7a">', pic = id => `<img class="mi" data-pv="item:${id}" alt="">`;
  const openUps = () => { const out = []; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') out.push({ u: v.u, t }); return out; };
  // what the upgrades he can see right now ask for, per item: { n, names }
  const wanted = () => { const w = {}; for (const { u } of openUps()) for (const k in u.mats || {}) { const e = w[k] || (w[k] = { n: 0, names: [] }); e.n += u.mats[k]; e.names.push(u.name); } return w; };
  const chips = bag => { const ids = Object.keys(ITEMS).filter(i => bag[i] > 0); return ids.length ? ids.map(i => `<span class="chip">${pic(i)}<b>${bag[i]}</b> ${esc(ITEMS[i].name.toLowerCase())}</span>`).join('') : 'empty'; };

  let mapOre = 'all';
  const tweak = {
    trade(p) {
      const w = wanted(), ids = Object.keys(ITEMS).filter(id => have(id) > 0), byName = {}; for (const id in ITEMS) byName[ITEMS[id].name.toLowerCase()] = id;
      p.rows.forEach((r, i) => {
        if (!r.html || !r.html.includes('class="dot"')) return; let id = i < ids.length ? ids[i] : null;
        if (!id) { const m = /Buy 5 (.+)$/.exec(r.html.replace(/<[^>]+>/g, '')); id = m && byName[m[1].replace(/&#39;/g, "'")]; } if (!id) return;
        if (i < ids.length) r.qid = id;
        r.html = r.html.replace(/<span class="dot"[^>]*><\/span>/, pic(id) + ' '); // a picture with its own shape, not a colour dot
        if (i < ids.length && w[id]) { const n = have(id), e = w[id]; r.qkeep = e.n; r.sub = `${n > e.n ? `Keep ${e.n}` : 'Keep these'}: wanted for ${esc(e.names[0])}${e.names.length > 1 ? ` and ${e.names.length - 1} more` : ''}`; }
      });
      p.foot = p.foot.replace('sell one', 'sell one, hold to keep selling');
    },
    pack(p) {
      for (const r of p.rows) { if (!r.html) continue; if (r.html.startsWith('In your pack')) r.sub = chips(S.pack); else if (r.html === 'In the stockpile') r.sub = chips(S.stock); }
    },
    catalog(p) {
      if (p.tabs) p.tabs = p.tabs.map((name, i) => trackView(TRACKS[i].id).some(v => v.state === 'next' && !missingFor(v.u).length) ? name + ' ★' : name);
      if (Object.keys(S.up).length > 12) p.head = p.head.replace('Everything here is built from materials alone, counted from your pack and the stockpile together.', '').trim();
      p.foot = `${key('LB / RB', '← →')} change page · ${key('A', 'Enter')} make it · ${key('X', 'X')} quick build (smelts the bars it lacks) · ${key('B', 'Esc')} close` + (p.tabs.some(t => t.endsWith('★')) ? ' · ★ something there is ready to make' : '');
    },
    pause(p) {
      p.rows = p.rows.filter(r => r.html !== 'To-do line'); // the to-do no longer shows in play, so the switch did nothing
      const mark = '<b style="color:#ffcf7a">To do</b>', at = p.head.startsWith(mark) ? p.head.indexOf('<br><br>') : -1, rest = at >= 0 ? p.head.slice(at + 8) : p.head;
      const g = guideStep(), lines = []; if (g) lines.push(`${GOLD}To do</b> ${esc(!state.pad && g.keys || g.text)}`);
      const gn = greatNeed().replace(/^\s*Great work in reach:\s*/, ''); if (gn) lines.push(`${GOLD}Great work</b> ${esc(gn)}`);
      const ups = openUps(), ready = ups.filter(o => !missingFor(o.u).length);
      if (ready.length) lines.push(`${GOLD}Ready to make</b> ${ready.slice(0, 4).map(o => `${esc(o.u.name)} <i>(${esc(o.t.name)})</i>`).join(', ')}${ready.length > 4 ? ` and ${ready.length - 4} more` : ''}`);
      else { const near = ups.filter(o => o.u.track !== 'project').map(o => ({ o, m: missingFor(o.u) })).sort((a, b) => a.m.length - b.m.length)[0]; if (near) lines.push(`${GOLD}Closest</b> ${esc(near.o.u.name)} <i>(${esc(near.o.t.name)})</i>: still needs ${esc(near.m.slice(0, 3).join(', '))}${near.m.length > 3 ? ' and more' : ''}`); }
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
      if (x1 > x0) { const pad = 28; h = h.replace(/viewBox="[^"]*"/, `viewBox="${Math.floor(x0 - pad)} ${Math.floor(y0 - pad)} ${Math.ceil(x1 - x0 + pad * 2)} ${Math.ceil(y1 - y0 + pad * 2)}"`); }
      if (opts.length > 1) {
        h = h.replace('Small dots: standing rocks, coloured by their ore.', mapOre === 'all' ? 'Small dots: standing rocks. Pick an ore below to see only its rocks.' : `White ringed dots: ${seen[mapOre]} ${seen[mapOre] > 1 ? 'places' : 'place'} to get ${esc(ITEMS[mapOre].name.toLowerCase())} right now.`);
        const step = d => { mapOre = opts[(opts.indexOf(mapOre) + d + opts.length) % opts.length]; };
        p.rows.unshift({ html: 'Show rocks', right: `◀ ${mapOre === 'all' ? 'all' : esc(ITEMS[mapOre].name.toLowerCase())} ▶`, left: () => step(-1), rightAct: () => step(1), act: () => { step(1); ui.render(); } });
        p.foot = `${key('◀ ▶', '← →')} pick an ore · ${key('B', 'Esc')} close`;
      }
      p.head = h;
    },
  };
  const build0 = UI.build;
  UI.build = function () { const p = build0.call(this); try { tweak[state.panel]?.(p, this); } catch (e) { console.error('qol', e); } return p; };

  // "Pack is full" used to come back every 5 seconds beside loose ore; now every 20, and it names the barge once he owns it
  const toast0 = toast; let fullAt = -1e9;
  toast = function (text, ms) {
    if (text === 'Pack is full. Unload at the stockpile.') { const now = performance.now(); if (now - fullAt < 20000) return; fullAt = now; if (ST.skiff) return toast0(`Pack is full. Call the cargo barge with ${state.pad ? 'D-pad right' : 'G'}, or unload at the stockpile.`, 3600); }
    return toast0(text, ms);
  };
  // hold X at the trade post to keep selling one after another; it stops by itself at the amount open upgrades want
  let heldFor = 0, stopped = false;
  setInterval(() => {
    let down = false; try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons[2]?.pressed) down = true; } catch { }
    if (!down || state.panel !== 'trade') { heldFor = 0; stopped = false; return; }
    heldFor += 110; if (heldFor < 450 || stopped) return; const r = UI.rows[UI.sel]; if (!r || !r.alt || !r.qid) return;
    if (have(r.qid) <= 0 || (r.qkeep && have(r.qid) === r.qkeep)) { stopped = true; return; }
    UI.input({ x: 1 });
  }, 110);
})();
