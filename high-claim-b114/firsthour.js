/* firsthour.js: what is new, one thing at a time.
   Several new pieces arrived in one night. This file says each of them once, in one short line at the right edge, in the place where it
   matters, only when he can do it right then, and never two inside five minutes. It adds no feature and changes no other piece.
   Order when two could speak at once: the way up he has begun, the yard, the observatory, the outpost drills.
   Skye's practice has its own first line (griffin.js), so it counts as one of these: it waits its turn, and the others wait for it.
   outpost.js has a first line of its own too; with this file on, that one stays quiet (one word added there) and the line here speaks.
   Save, additive: S.firsthour = { said: { pot: playtime }, last: playtime }. With HELD.firsthour 0 nothing here exists. */
const firstHour = (() => {
  if (!(window.HELD && window.HELD.firsthour)) return null;
  const GAP = 300, START = 60, CALM = 2.5, QUIET = 4, LATE = 1200; // seconds: between two lines, before the first of a visit, standing still, since the last message left the screen, until the bench may speak for Great works by itself
  const fh = () => { const f = (S.firsthour ||= { said: {}, last: -1e9 }); f.said ||= {}; if (!(f.last <= S.playtime)) f.last = S.playtime; return f; };
  const low = k => ITEMS[k].name.toLowerCase(), has = m => Object.keys(m).every(k => have(k) >= m[k]), add = (...L) => { const o = {}; for (const m of L) for (const k in m) o[k] = (o[k] || 0) + m[k]; return o; };
  const isle = () => { const p = hero.pos; for (const id in ISLES) { const i = ISLES[id]; if (Math.abs(p.x - i.x) > i.R * 1.3 || Math.abs(p.z - i.z) > i.R * 1.3) continue; const h = i.at(p.x, p.z); if (h > -1000 && Math.abs(h - p.y) < .9) return id; } return ''; };
  const WORD = ['no mirrors', 'one mirror', 'two mirrors', 'three mirrors', 'four mirrors', 'five mirrors'], pack = () => state.pad ? 'Y' : 'Tab';

  /* what he could sell at the trade post without touching anything an open upgrade asks for */
  const spareCoin = () => { const w = {}; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') for (const k in v.u.mats || {}) w[k] = (w[k] || 0) + v.u.mats[k]; let c = 0; for (const k in ITEMS) c += Math.max(0, have(k) - (w[k] || 0)) * sellPrice(k); return c; };
  const SKY = { reef: () => ST.skylift, belt: () => ST.beacon >= 2, crest: () => ST.cable6, frost: () => ST.cable9, ruin: () => ST.cable11 }; // when a sky lies behind him

  /* each step: over() he has done it already or it is not in this build; line(where) the words, or '' when this is not the place or he cannot do it now */
  const STEPS = [
    { id: 'lightway', over: () => typeof frostRoad === 'undefined' || !!(frostRoad.R5().l || {}).loom,
      line: at => { if (!at.startsWith('frost') || /^frostl[5-9]/.test(at) || !S.seen.frostl2) return ''; const L = frostRoad.L, left = L.mirrors.filter(m => !(L.isOn(m) && L.facing(m) === m.targets[0])), m = left[0], l = frostRoad.R5().l || {}; if (left.length > 3) return '';
        if (!m) return 'Every mirror on the Lightway is turned. Its far end is waiting for you.';
        const bare = m.job === 'cast' && !l.cast; if (m.job === 'salt' && !l.salt || bare && !has({ aurora: 4, starmetal: 2 })) return '';
        return `The Lightway is ${WORD[left.length]} from its end. ${bare ? 'The next stand is empty, and you have the glass and starmetal to fill it.' : 'The next one only needs turning.'}`; } },
    { id: 'pot', over: () => typeof yard === 'undefined' || !yard.POT || !(window.HELD && HELD.yard2) || S.stats.pots > 0,
      line: at => { if (!ST.furnace || !ST.smelter || !yard.atHome()) return ''; const all = add(yard.POT.cost, yard.BELT.cost, yard.BELT.cost), base = 'New for the yard: a pot furnace. Press ' + pack() + ' here at home to set one down.'; if (has(all)) return base;
        const short = Object.keys(all).filter(k => have(k) < all[k]); if (short.length !== 1 || short[0] !== 'steel') return ''; const q = quickPlan({ id: 'firsthour', mats: all }); return q && q.plan.length && !q.lack.length ? base + ` Melt ${all.steel - have('steel')} steel first, for its belts.` : ''; } },
    { id: 'scope', over: () => typeof projects === 'undefined' || !projects || ST.scope > 0, /* an open menu covers the edge of the screen, so the line waits until he steps back from the bench */
      line: () => { const plot = typeof homePlot !== 'undefined' && homePlot && homePlot.cur && homePlot.cur.p.id === 'observatory' && homePlot.near(25) && yard.atHome();
        /* its plot stands in the yard: say what it is the first time he is near it. The older line below waited for him to open and close Great works, which he never did. */
        if (plot) { const u = homePlot.cur.u, c = (u.coin || 0) - S.coin; return 'The pegs and the first stones by your yard are for an observatory. ' + (!has(u.mats) ? 'Its pallets fill as you save.' : c > 0 ? `You have the metal, and are ${c.toLocaleString('en-US')} coin short.` : 'You have all that its first part takes.'); }
        if (!(upT - sawT < 45 && yard.atHome()) && !(nearestStation()?.id === 'bench' && upT > LATE)) return ''; const u = UPGRADES.find(x => x.id === 'g_scope1'); if (!u || !trackView('project').some(v => v.u === u && v.state === 'next') || !has(u.mats)) return '';
        const c = (u.coin || 0) - S.coin; if (c > 0 && spareCoin() < c) return ''; return 'New under Great works: an observatory, in three parts. ' + (c > 0 ? `You are ${c.toLocaleString('en-US')} coin short of the first, and the trade post buys spare bars.` : 'You have all that the first part takes.'); } },
    { id: 'outpost', over: () => typeof outposts === 'undefined' || !outposts || S.stats.outposts > 0 || !!S.seen.outpost,
      line: at => { const sky = Object.keys(SKY).find(k => at.startsWith(k)); if (!sky || !SKY[sky]() || !(fh().said.pot || STEPS[1].over())) return ''; const p = hero.pos; let n = null, d = 1e9; for (const q of nodes) { if (q.isle !== at || !q.alive || !outposts.ORES[q.type] || !outposts.ORES[q.type].ok() || !nodeOpen(q)) continue; const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; n = q; } } if (!n) return '';
        const len = Math.hypot(p.x - main.x, p.y - main.y, p.z - main.z) * 1.2; if (!has(add(outposts.DRILL.cost, { iron: Math.ceil(len / 5), tin: Math.ceil(len / 20) }))) return ''; /* the drill and, near enough, its line home */
        return `A drill of your own could work the ${low(n.d.item)} on this island. Stand beside a rock of it and press ${pack()}.`; }, said: () => { S.seen.outpost = 1; } },
  ];

  /* nothing else is going on: he stands on the ground with no menu, tool, ride or message up */
  const boxes = ['baseHint', 'drumHint'], shown = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.style.display !== 'none' && !!e.textContent; };
  const talking = () => { const t = document.getElementById('qtoasts'); return !!t && t.children.length > 0 || boxes.some(shown); };
  const busy = () => !hero.grounded || state.falling || state.zip || state.skiff || state.launch || state.ride || state.rayRide || state.frostMove || state.grapple || hero.mine > .1 || launchers.aim || (typeof yard !== 'undefined' && yard.lay) || (typeof outposts !== 'undefined' && outposts && outposts.lay);

  /* Skye's first spring, stones and kneel say a line of their own. Until each has been said, the practice waits out the gap after ours, and ours after it. */
  const SKYE = ['spring', 'stone1', 'stone2', 'stone3', 'kneel']; let skyeN = -1;
  const skye = f => { const g = S.griffin, o = typeof griffin !== 'undefined' ? griffin : null; if (!g || !o) return; const n = SKYE.filter(k => g.told && g.told[k]).length; if (skyeN >= 0 && n > skyeN) { f.last = S.playtime; Save.dirty = true; } skyeN = n; const w = GAP - (S.playtime - f.last); if (w > 0 && n < SKYE.length && !o.prac) o.pracCd = Math.max(o.pracCd ?? 14, Math.min(w, 3)); };
  /* the first minute of a visit: when the yard has something to say here, Skye lets it go first, because he may leave home for an hour */
  const yardFirst = f => { const o = typeof griffin !== 'undefined' ? griffin : null, s = STEPS[1]; if (o && !o.prac && upT < START + 40 && !f.said.pot && !s.over() && s.line('')) o.pracCd = Math.max(o.pracCd ?? 14, 3); };

  let who = null, upT = 0, calm = 0, quiet = 0, dwell = 0, sawT = -1e9, poll = 0;
  tick.push((t, dt) => { try {
    if (!S || !state.play) return; if (who !== S) { who = S; upT = calm = quiet = dwell = 0; sawT = -1e9; skyeN = -1; }
    upT += dt; const tab = state.panel === 'catalog' && TRACKS[UI.tab] ? TRACKS[UI.tab].id : ''; quiet = talking() ? 0 : quiet + dt; calm = state.panel || busy() ? 0 : calm + dt; dwell = tab === 'project' ? dwell + dt : 0; if (dwell > 1) sawT = upT;
    if ((poll -= dt) > 0) return; poll = .5; const f = fh(); skye(f); yardFirst(f);
    if (upT < START || S.playtime - f.last < GAP || quiet < QUIET || calm < CALM) return;
    const at = isle();
    for (const s of STEPS) { if (f.said[s.id] || s.over()) continue; const line = s.line(at); if (!line) continue;
      f.said[s.id] = Math.round(S.playtime) || 1; f.last = S.playtime; s.said && s.said(); Save.dirty = true; toast(line, 9000); break; }
  } catch (e) { if (!firstHour.err) { firstHour.err = String(e && e.stack || e); console.error('firsthour', e); } } });
  return { STEPS, GAP, isle, err: '', get why() { return { upT, calm, quiet, sawT, busy: busy(), at: isle(), lines: STEPS.map(s => s.over() ? 'over' : s.line(isle())) }; } };
})();
window.firstHour = firstHour;
