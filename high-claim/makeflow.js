/* ---------- makeflow: from wanting to having (HELD.makeflow) ----------
   One press makes a thing he has the ore for. Until now: find the page, find the row, X to melt the bars, wait, A to make it.
   - A (or X) on something whose bars only have to be melted orders it: the smelter pours, and the thing is made as the last bar
     is ready, as long as he is still about the yard. Gone by then: the old message, and it waits for him at the workbench.
     Nothing is made that he did not press for; prices, times and bars are the game's own (quickBuild, craft).
   - Made something and the next step can be made too: it stands first in the list, one press away.
   Goes with stepshown.js (keeps the goal's row in the list) and firstten.js (opens the workbench on it).
   - Skye's harness and saddle melt their own bars the same way. Fitting them stays his press.
   No mesh, no shader. Saves nothing new (S.quickFor is the game's own). Load after sofamenu.js. */
const MakeFlow = (() => {
  if (!(window.HELD && HELD.makeflow)) return null; window.MAKEFLOW = 1;
  let just = '', gear = null, look = 0, wait = 0, now = 0, madeAt = -9;
  const bars = n => `${n} bar${n > 1 ? 's' : ''}`, secs = s => s >= 90 ? `${Math.round(s / 60)} min` : `${Math.max(1, Math.ceil(s))} s`;
  const plan = u => { if (!ST.smelter || !missingFor(u).length || (u.needs && !owned(u.needs)) || blockerOf(u) || (u.bp && !S.bp[u.id]) || S.coin < (u.coin || 0)) return null; const q = quickPlan(u); return q.plan.length && !q.lack.length ? q : null; };
  const ores = L => { const n = {}; for (const r of L) { for (const k in r.in) n[k] = (n[k] || 0) + r.in[k]; n[r.out] = (n[r.out] || 0) - 1; } const w = Object.keys(n).filter(k => n[k] > 0).map(k => `${n[k]} ${ITEMS[k].name.toLowerCase()}${n[k] > 1 && /(ingot|bar|gear)$/.test(ITEMS[k].name) ? 's' : ''}`); return w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]; };
  const left = () => (S.quick || []).length + S.smelt.length;
  /* one order at a time, so no thing can use up bars that were melted for another */
  const busyWith = () => { if (!S.quickFor || !left()) return ''; const u = UPGRADES.find(q => q.id === S.quickFor); return gear ? gear.name : u ? u.name : ''; };
  const step = () => { const s = window.QOL_STEP && QOL_STEP(), u = s && UPGRADES.find(q => q.id === s.id); return u && !owned(u.id) && !blockerOf(u) && window.QOL_CANMAKE && QOL_CANMAKE(u) ? u : null; };
  const page = u => TRACKS.findIndex(t => t.id === u.track);
  const home = () => { const b = stations.find(s => s.id === 'bench'); return !!b && Math.hypot(hero.pos.x - b.x, hero.pos.z - b.z) < 32 && Math.abs(hero.pos.y - main.y) < 14; };

  const press = (ui, u) => { if (now - madeAt < .8) return; /* the list has just moved on under his thumb: a second tap must not order the next thing */ if (S.quickFor === u.id && left() > 0) toast('The smelter is on it. It is made as soon as the last bar is poured.'); else if (!missingFor(u).length) craft(u); else if (busyWith()) toast(`The smelter is melting for ${busyWith()} first.`); else quickBuild(u); ui.render(); };

  const open0 = UI.open; UI.open = function () { just = ''; return open0.apply(this, arguments); };

  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (!p || !p.rows) return p; try {
    if (state.panel === 'catalog' && !this.swapFor && TRACKS[this.tab]) {
      if (just && just !== TRACKS[this.tab].id) just = '';
      for (const r of p.rows) { if (!r.img || r.done || r.sil || r.lock || r.ready || r.next === undefined) continue; const u = UPGRADES.find(q => q.id === r.img), q = u && plan(u); if (!q) continue;
        const on = S.quickFor === u.id && left() > 0; r.ready = true; r.sub = (r.sub || '') + (on ? '' : `<br>To melt them it takes ${ores(q.plan)}. Nothing else.`); r.html = r.html.replace('<span class="tick">•</span>', `<span class="tick">${on ? '…' : '★'}</span>`);
        r.right = on ? `melting: ${bars(left())} to go, then it is made` : `ready to make<small>melts ${bars(q.plan.length)} first, about ${secs(q.secs)}</small>`;
        r.act = r.alt = () => press(this, u); }
      p.foot = (p.foot || '').replace(/ · (?:<[^>]+>|\S+)?[^·]*quick build[^·]*/i, ' ');
      { const u = step(); if (u && page(u) === this.tab) { const w = p.rows.find(r => r.img === u.id); if (w && !w.sil && !w.lock) for (const r of p.rows) if (r.next || r === w) r.next = r === w; } }
      if (just) { const u = step(); if (u && page(u) >= 0 && page(u) !== this.tab) { for (const r of p.rows) if (r.next) r.next = false; const q = plan(u), on = S.quickFor === u.id && left() > 0;
        p.rows.unshift({ img: u.id, next: true, ready: true, html: `<span class="tick">${on ? '…' : '★'}</span>Next on the way: ${u.name}`, sub: costLine(u) + (q && !on ? `<br>To melt them it takes ${ores(q.plan)}. Nothing else.` : ''), right: on ? `melting: ${bars(left())} to go, then it is made` : `ready to make${q ? `<small>melts ${bars(q.plan.length)} first, about ${secs(q.secs)}</small>` : ''}`, act: () => press(this, u), alt: () => press(this, u) }); } } }
    else if (state.panel === 'griffin' && S.griffin && typeof GRIFFIN !== 'undefined') for (const [re, need, name] of [[/Fit a flight harness/, GRIFFIN.harnessCost, "Skye's harness"], [/Fit a saddle/, GRIFFIN.saddleCost, "Skye's saddle"]]) { const r = p.rows.find(r => re.test(r.html || '')); if (!r || r.ready || !ST.smelter) continue;
      const u = { id: 'skye-gear', name, mats: need }, q = quickPlan(u); if (!q.plan.length || q.lack.length) continue; const on = gear && left() > 0;
      if (!on) r.sub += `<br>To melt them it takes ${ores(q.plan)}. Nothing else.`; r.right = on ? `melting: ${bars(left())} to go` : `melt what it needs<small>${bars(q.plan.length)}, about ${secs(q.secs)}</small>`; r.act = r.alt = () => { if (gear && left() > 0) return toast('The smelter is on it.'); if (busyWith()) return toast(`The smelter is melting for ${busyWith()} first.`); if (quickBuild(u)) gear = { need, name }; this.render(); }; }
  } catch (e) { console.error('makeflow', e); } return p; };

  const craft0 = craft; craft = function (u) { const ok = craft0.apply(this, arguments); if (ok && state.panel === 'catalog' && TRACKS[UI.tab]) { just = TRACKS[UI.tab].id; madeAt = now; } return ok; };

  /* the game's own "poured, build it at the workbench" waits while he is about the yard: the thing itself is on its way */
  const feed0 = quickFeed; quickFeed = function () { if (!(S.quick || []).length && S.quickFor && (gear || home())) return; return feed0.apply(this, arguments); };

  tick.push((t, dt) => { now += dt; if (!S || !state.play || (look -= dt) > 0) return; look = .2;
    if (gear && !(S.quick || []).length && Object.keys(gear.need).every(k => have(k) >= gear.need[k])) { toast(`The metal for ${gear.name} is poured. Fit it from his page.`, 6000); sfx('ui'); gear = null; S.quickFor = ''; if (state.panel === 'griffin') UI.render(); return; }
    if (!S.quickFor || (S.quick || []).length) { wait = 0; return; } const u = UPGRADES.find(q => q.id === S.quickFor); if (!u) return; if (owned(u.id)) { S.quickFor = ''; return; }
    if (missingFor(u).length) return; if (state.falling || (typeof rewards !== 'undefined' && rewards && rewards.cine)) return; if ((wait += .2) < .7) return; /* the last bar is seen to land first */ wait = 0;
    if (!home()) return; /* game.js says it is poured, and the workbench opens on it when he comes back */
    S.quickFor = ''; if (craft(u) && state.panel === 'catalog') { UI.jump = true; UI.render(); } });
  return { plan, step, home };
})();
