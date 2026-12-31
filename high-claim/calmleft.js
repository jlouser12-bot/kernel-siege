/* calmleft.js: THE LEFT SIDE OF THE SCREEN GIVES THE VIEW BACK (switch HELD.calmleft). Load after sofamenu.js, before main.js.
   Standing or flying, only the coin and the pack count stay. Every other box in #hud comes when it has something to say and leaves a few seconds later.
   Nobody else's box is rewritten: whoever owns a box still fills it and still sets its own `hidden`. This file only adds or takes away one class (cl-off)
   on top of that, so with the switch at 0 or missing the page is as it was. Nothing is written to the save, nothing is drawn, no picture is asked for.
   A box that is not named in RULES (balloons in tow, wingbeats, pick heat, old map pointer ...) is left alone: those already come and go by themselves.
   A new box that wants manners: one line in RULES, returning true while it has something to say. */
window.calmleft = (() => {
  if (!(window.HELD && window.HELD.calmleft)) return null;
  const $id = i => document.getElementById(i), hud = $id('hud'); if (!hud) return null;
  const BURST = 15, HOLD = { machine: 20, goal: 8, list: 7, charge: 5, barge: 8, melt: 7, warm: 3 }, COLD = .7;
  const MACHINES = /^(stock|trade|bench|smelter|nest|gnest|plot|cart|linepost|skiff|hoist|mast)/; /* where he decides what to do with what he has */
  const st = document.createElement('style'); st.textContent = `
  #hud > div { transition: opacity .3s }
  #hud > div.cl-fade { opacity: 0 !important }
  #hud > div.cl-off { display: none !important }
  #pack .hg { transition: opacity .3s } #pack.cl-fade2 .hg { opacity: 0 } #pack.cl-short .hg { display: none }
  #base .qrest { display: none }
  #hud > #pack { padding: .25em .9em; border-radius: 1em } #pack .hh { font-size: 1em; opacity: 1 }
  #pack b.full::after { content: " full" }
  #warm.cl-low::after { content: "▼ low"; font-weight: 700 }
  .cl-now { display: flex; flex-wrap: wrap; gap: .2em 1.5em; margin-top: .35em } .cl-now > div { display: inline-flex; align-items: center; gap: .5em } .cl-now .hh { color: #ffcf7a; font-size: 1em; opacity: 1 }
  .cl-now .hg { display: inline-flex; gap: .7em; font-size: 1em }`; document.head.appendChild(st);

  /* ---- what each box is waiting for ---- */
  let t = 0, save = null; const until = {}, was = {}, say = (k, s) => { until[k] = Math.max(until[k] || 0, t + s); }, on = k => t < (until[k] || 0);
  const forget = () => { for (const k in until) delete until[k]; for (const k in was) delete was[k]; };
  const machine = () => { const s = state.zip || !hero.grounded ? null : nearestStation(); return !!(s && MACHINES.test(s.id || '')); };
  let atM = false, cameT = -99, warmUp = false, lastW = 1, riseT = -9;

  /* the numbers of "For what is next": a new thing to aim for, or more of what it asks for. One or two at a time in the stockpile, or a few less, is a drill dripping
     or the hopper eating, not something he did (what he makes or sells himself, he does at a machine, and there the box is up anyway) */
  let lastHit = -99;
  const goalNews = () => { const e = $id('base'), ids = [...e.querySelectorAll('.hh')].some(h => h.textContent === 'For what is next') ? [...e.querySelector('.hg').querySelectorAll('img.mi')].map(i => i.dataset.pv.slice(5)) : [];
    const key = ids.join(), now = {}; for (const k of ids) now[k] = [S.pack[k] || 0, S.stock[k] || 0]; const w = was.goal; was.goal = { key, now }; if (!w || !ids.length) return false; if (w.key !== key) return true;
    const hit = ids.some(k => { const a = w.now[k], b = now[k]; return b[0] > a[0] && a[0] + a[1] !== b[0] + b[1] || b[1] - a[1] > 2; }); if (!hit) return false;
    const fresh = t - lastHit > BURST; lastHit = t; return fresh; }; /* a whole rock of it is one piece of news, not twelve */

  const RULES = {
    base: () => atM || on('goal'),
    melt: () => false, /* a count that ticks down is no news: the smelter's own prompt has it, and the end of a batch has its own line below */
    charge: () => charge.cd > 0 || on('charge'),
    warm: () => warmUp || on('warm'),
    gull: () => { const m = S.barge && S.barge.mode; return m === 'out' || m === 'back' || on('barge'); },
  };

  /* the end of a batch HE put in. The hopper feeds the smelter by itself all day, one bar at a time, and that is no news */
  const mine = new WeakSet(), q0 = queueSmelt; queueSmelt = function (r, quiet) { const ok = q0.apply(this, arguments); if (ok && !quiet) mine.add(S.smelt[S.smelt.length - 1]); return ok; };
  const done = document.createElement('div'); done.id = 'meltDone'; done.hidden = true; $id('melt').after(done);

  function look1() {
    { const m = machine(); if (!m) cameT = -99; else if (cameT < 0 || state.panel) cameT = t; atM = m && t - cameT < HOLD.machine; } /* and if he just stands there, it leaves too; a look in the menu brings it back */
    if (goalNews()) say('goal', HOLD.goal);
    { const k = Object.keys(S.pack).filter(i => S.pack[i] > 0).map(i => i + S.pack[i]).join(); if (was.pack !== undefined && was.pack !== k) say('list', HOLD.list); was.pack = k; }
    { const f = packCount() >= ST.packCap; if (f && was.full === false && ST.skiff) say('barge', HOLD.barge); was.full = f; } /* the pack has filled: this is when the barge is worth a thought */
    { let n = 0; for (const x of S.smelt) if (mine.has(x)) n++; if (was.n > 0 && !n) { done.textContent = 'Smelter: all poured ✓'; say('melt', HOLD.melt); } was.n = n; }
    { const r = charge.cd > 0; if (was.rest && !r) say('charge', HOLD.charge); was.rest = r; }
    { const m = S.barge && S.barge.mode || 'home'; if (was.m !== undefined && was.m !== m) say('barge', HOLD.barge); was.m = m; }
    { const w = cold.w; if (w > lastW + 1e-6) riseT = t; if (w < COLD) warmUp = true; else if (warmUp && (w >= .98 || t - riseT > 3)) { warmUp = false; say('warm', HOLD.warm); } lastW = w; } /* once it has come it stays while he warms up, so he sees it fill */
  }

  /* ---- showing and hiding: fade, then out of the column ---- */
  const S8 = {}; /* id: 0 gone, 1 there, 2 fading */
  function put(id, want) { const e = $id(id); if (!e) return; const s = S8[id] ??= { v: -1, at: 0 };
    if (want) { if (s.v !== 1) { const first = s.v === 0; s.v = 1; e.classList.remove('cl-off'); if (first) { e.classList.add('cl-fade'); requestAnimationFrame(() => requestAnimationFrame(() => { if (S8[id].v === 1) e.classList.remove('cl-fade'); })); } else e.classList.remove('cl-fade'); } return; }
    if (s.v === 1) { s.v = 2; s.at = t + .32; e.classList.add('cl-fade'); } else if (s.v === 2 ? t >= s.at : s.v === -1) { s.v = 0; e.classList.add('cl-off'); e.classList.add('cl-fade'); } }
  let listV = -1, listAt = 0;
  function list(want) { const c = $id('pack').classList; if (want) { if (listV !== 1) { listV = 1; c.remove('cl-short'); requestAnimationFrame(() => { if (listV === 1) c.remove('cl-fade2'); }); } return; }
    if (listV === 1) { listV = 2; listAt = t + .32; c.add('cl-fade2'); } else if (listV === 2 ? t >= listAt : listV === -1) { listV = 0; c.add('cl-short', 'cl-fade2'); } }

  let wait = 0;
  tick.push((_, dt) => { if (!S || !state.play) return; t += dt; if (save !== S) { save = S; forget(); warmUp = false; lastW = 1; lastHit = -99; }
    if ((wait -= dt) > 0) return; wait = .1; look1(); if (state.panel) return;
    for (const id in RULES) put(id, !!RULES[id]());
    list(atM || on('list') || packCount() >= ST.packCap);
    { const d = !was.n && on('melt'); if (done.hidden === d) done.hidden = !d; }
    $id('warm').classList.toggle('cl-low', cold.w < .3); });

  /* ---- the pack menu has everything at once ---- */
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); try { if (state.panel === 'pack' && p) p.head = (p.head || '') + now(); } catch (e) { console.error('calmleft', e); } return p; };
  function now() { const b = [], one = x => b.push(`<div>${x}</div>`), e = $id('base');
    { const h = [...e.querySelectorAll('.hh')].find(q => q.textContent === 'For what is next'), g = h && h.nextElementSibling; if (!e.hidden && g) one(`<span class="hh">For what is next</span><span class="hg">${g.innerHTML}</span>`); }
    if (S.smelt.length) one(`Smelter: ${S.smelt.length} melting`);
    if (ST.charge) one(charge.cd > 0 ? `Charge back in ${Math.ceil(charge.cd)} s` : 'Charge ready');
    if (cold.on || cold.w < .98) one(`Warmth ${Math.round(cold.w * 100)} of 100`);
    if (ST.skiff) { const g = $id('gull'), x = g.textContent.replace(/^D-pad\s*\S\s*/, ''); if (x) one(x); }
    return b.length ? `<div class="cl-now">${b.join('')}</div>` : ''; }
  return { on, say: (box, s) => say(box, s), rules: RULES, info: () => ({ t, atM, warmUp, until: { ...until }, S8 }) };
})();
