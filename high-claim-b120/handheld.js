/* handheld.js: THE MENUS ON A PHONE (switch HELD.handheld). Load after gainread.js, before main.js.
   It wakes only on a touch screen that is not the Xbox and has no controller in use: body gets the class `hand`, and every rule and every hook below asks for it.
   On the console and on a laptop nothing changes, not one pixel. Nothing is written to the save.
   What was wrong on a phone: letters and lists ran out of the panel, some pages could not be closed, sliding a list pressed what lay under the finger, and everything on X
   (melt all, sell one, quick build) could not be reached at all. */
if (window.HELD && window.HELD.handheld) (() => {
  const coarse = window.matchMedia ? matchMedia('(pointer: coarse)') : null, B = document.body, P = $('panel'); if (!coarse) return;
  const on = () => B.classList.contains('hand'), H = '.hand:not(.xbox):not(.pad)';
  const css = document.createElement('style'); css.textContent = `
  #handX { display: none }
  ${H}.menu #handX { display: grid; place-content: center; position: fixed; z-index: 9; right: calc(2vw + 8px); top: calc(2vh + 8px); width: 46px; height: 46px; border-radius: 50%; background: #fff3e2; color: #2a1f3d; font-size: 22px; font-weight: 800; line-height: 1 }
  ${H}.menu #ui > button { display: none }
  ${H} #panel { top: 2vh !important; transform: translateX(-50%) !important; width: 96vw !important; max-width: 640px; max-height: 96vh !important; overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding: 16px 14px 0 !important; font-size: 16px !important; display: block }
  ${H} #panel[hidden] { display: none } ${H} #panel h2 { padding-right: 50px; font-size: 22px } ${H} #panel * { touch-action: pan-y }
  ${H} #panel .rows { overflow: visible; min-height: 0; padding: 2px } ${H} #panel .rows.grid { grid-template-columns: minmax(0, 1fr) !important }
  ${H} #panel .row { padding: 10px 12px; gap: 10px; min-width: 0 } ${H} #panel .row .l { min-width: 0; overflow-wrap: break-word } ${H} #panel .row .r:has(.key) { display: none } ${H} #panel .crus { flex-wrap: wrap } ${H} #panel .crus .cru { min-width: 0; flex: 1 1 40%; max-width: 49% } ${H} #panel .row .r { max-width: 44% } ${H} #panel .row img.pv { width: 58px !important; height: 58px !important }
  ${H} #panel .tabs span { padding: 7px 13px } ${H} #panel .foot .tip { white-space: normal; min-height: 0 } ${H} #panel .foot .tip:empty { display: none }
  ${H} #panel .foot { position: sticky; bottom: 0; z-index: 2; margin: 10px -14px 0; padding: 9px 14px 11px; min-height: 0; background: #2a1f3d; border-top: 1px solid #6d5c86; display: flex; flex-wrap: wrap; gap: 8px; align-items: center } ${H} #panel .foot:empty { height: 14px; padding: 0; border: 0 } ${H} #panel .foot > .tip, ${H} #panel .foot > .say { flex-basis: 100% }
  .hb { display: inline-block; padding: 9px 15px; border-radius: 1.3em; background: #fff3e2; color: #2a1f3d; font-weight: 700; text-shadow: none } .hb::first-letter { text-transform: uppercase }
  ${H} #panel .lg { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 14px } ${H} .sg .sl { flex-wrap: wrap } ${H} .cl-now > div { flex-wrap: wrap } ${H} .cl-now .hg { flex-wrap: wrap } ${H} .k-map .key { display: none } ${H} .k-map .rows { padding-bottom: 14px !important } ${H} .k-map .row { padding: 10px 14px }
  ${H} #hud { left: 4vw; top: 3vh; max-width: calc(92vw - 136px) } ${H} #hud > div:not(#coinBox) { font-size: 15px !important } ${H} #coinBox { font-size: 18px }
  ${H} #prompt { pointer-events: auto; font-size: 17px; max-width: 92vw } ${H} #prompt .key { display: none }
  ${H} #rwDial { right: 4vw; top: 3vh } ${H} #bMenu { right: 4vw; top: calc(3vh + 64px) } ${H} #bPack { right: calc(4vw + 64px); top: calc(3vh + 64px) }
  ${H} #bJump { right: 4vw } ${H} #bMine { right: calc(4vw + 80px) } ${H} #bUse { right: 4vw; bottom: calc(7vh + 82px) } ${H} #qtoasts, ${H} #qmeasure { right: 4vw !important; width: min(70vw, 23em) !important; top: calc(3vh + 130px) !important } ${H}.menu #qtoasts { display: none }
  @media (orientation: portrait) { ${H} #prompt { bottom: calc(7vh + 170px); white-space: normal; width: max-content; text-align: center } ${H} .sg { display: block } ${H} .sg img.gpic { width: 8em; height: 8em; margin: 0 auto 6px; display: block } ${H} .k-trade .row .r { max-width: 48% } ${H} #title { padding-right: 4vw } ${H} #title h1 { font-size: min(16vw, 70px) } }
  @media (orientation: landscape) { ${H} #panel { max-width: 780px } ${H} #panel.k-smelter .rows.grid, ${H} #panel.k-pack .rows.grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important } ${H} #panel .lg { grid-template-columns: repeat(3, minmax(0, 1fr)) } ${H} #handX { right: max(2vw + 8px, 50vw - 382px) } ${H} #prompt { bottom: 8vh; max-width: 50vw; white-space: normal; text-align: center } ${H} #qtoasts, ${H} #qmeasure { width: min(42vw, 23em) !important; right: calc(4vw + 130px) !important; top: 3vh !important } }
  `; document.head.appendChild(css);
  const wake = () => { const v = coarse.matches && !B.classList.contains('xbox') && !/xbox/i.test(navigator.userAgent); if (v !== on()) { B.classList.toggle('hand', v); if (typeof state !== 'undefined' && state.panel) UI.render(); } };
  (coarse.addEventListener ? coarse.addEventListener('change', wake) : 0); setTimeout(wake, 0); addEventListener('resize', wake);
  const live = () => on() && !state.pad;

  /* the way out, always in the same corner */
  const x = document.createElement('div'); x.id = 'handX'; x.textContent = '✕'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close'); B.appendChild(x);
  const stop = e => { e.preventDefault(); e.stopPropagation(); };
  let down = 0; /* the finger that opened the menu is still on the glass when the menu comes: only a press that began on it counts */
  x.addEventListener('pointerdown', e => { stop(e); down = 1; }); x.addEventListener('click', e => { stop(e); if (!down) return; down = 0; if (state.panel === 'letter' && !S.seen.letter) UI.input({ a: 1 }); else UI.input({ b: 1 }); });

  /* the bottom line: what the keys do becomes buttons. Changing a page is done on the tabs themselves, choosing by tapping a row twice */
  const KEY = { 'Enter': 'a', 'F': 'x', 'X': 'x', 'Esc': 'b' };
  const buttons = f => { const out = []; let rest = String(f || ''), tip = ''; rest = rest.replace(/^<span class="(tip|say)">[\s\S]*?<\/span>/, m => { tip = m; return ''; });
    rest.replace(/<b class="key">([^<]*)<\/b>\s*([^<]*)/g, (_, k, t) => { const w = t.replace(/\s*·[\s\S]*$/, '').replace(/ \(hold for more\)/, '').trim(), a = KEY[k.trim()]; if (a && a !== 'b' && w && !/^(continue|choose|back)$/.test(w)) out.push(`<span class="hb" data-hk="${a}">${w}</span>`); else if (/← →/.test(k) && !/page|gadgets|place/.test(w)) out.push('<span class="hb" data-hk="left">◀</span><span class="hb" data-hk="right">▶</span>'); return ''; });
    return tip + out.join(''); };
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (!p || !live()) return p;
    if (state.panel === 'controls') p.head = '<span class="sl"><b>Walk</b> <span>drag on the left half of the screen</span></span><span class="sl"><b>Look</b> <span>drag on the right half</span></span><span class="sl"><b>Break rock</b> <span>hold Mine</span></span><span class="sl"><b>Fly</b> <span>Jump, then hold Jump in the air</span></span><span class="sl"><b>Use</b> <span>the Use button, or tap the words on the screen</span></span><span class="sl"><b>In a menu</b> <span>tap a line to choose it, tap it again to do it</span></span><br>';
    if (state.panel !== 'map') p.foot = buttons(p.foot); return p; };

  /* a finger that slides a list must not press it: on a phone the menu answers when the finger lifts without having moved (click), not when it lands */
  P.addEventListener('pointerdown', e => { if (live() && e.pointerType === 'touch') { down = 2; e.stopImmediatePropagation(); } }, true);
  P.addEventListener('click', e => { if (!live() || !state.panel || e.pointerType === 'mouse' || down !== 2) return; down = 0; const h = e.target.closest('[data-hk]'), t = e.target.closest('[data-tab]'), r = e.target.closest('[data-row]');
    if (state.panel === 'map') return; if (h) UI.input({ [h.dataset.hk]: 1 });
    else if (t) { const i = +t.dataset.tab; if (state.panel === 'catalog') { UI.tab = i; UI.sel = 0; UI.jump = true; UI.render(); } else UI.input({ rb: 1 }); }
    else if (r) { const i = +r.dataset.row; if (UI.sel === i) UI.input({ a: 1 }); else { UI.sel = i; sfx('ui'); UI.render(); } } });
  $('prompt').addEventListener('pointerdown', e => { if (!live() || state.panel) return; stop(e); useStation(); });
  const open0 = UI.open; UI.open = function (k) { if (!state.panel) down = 0; const r = open0.apply(this, arguments); if (live() && k !== 'catalog') P.scrollTop = 0; return r; };
  /* a page that redraws while he reads (the smelter counts down) stays where his finger left it */
  let at = ''; const render0 = UI.render; UI.render = function () { const k = state.panel + '|' + this.tab + '|' + this.sel, keep = live() && k === at && !this.jump, y = P.scrollTop, r = render0.apply(this, arguments); if (keep && Math.abs(P.scrollTop - y) > 1) P.scrollTop = y; at = state.panel + '|' + this.tab + '|' + this.sel; return r; };
  window.handheld = { live };
})();
