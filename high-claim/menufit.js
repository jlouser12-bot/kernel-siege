/* menufit.js: MENUS THAT FIT THE PAGE HE REALLY HAS (switch HELD.menufit). Load right after sofamenu.js, before main.js.
   His Xbox gives the page 1280 by 672 (his own save says so; 1371 by 720 is only the size the 3D picture is drawn at). At that size this file
   1. keeps every word in a menu at 16 px or more, 2. never leaves the top line of a list cut through, 3. lets him read all of a row that is taller than the list.
   It changes no row, no act() and nothing in the save. With the switch at 0 or missing it does nothing. */
if (window.HELD && window.HELD.menufit) (() => {
  const css = document.createElement('style'), at = (sel, em) => `${sel} { font-size: max(16px, ${em}em) }`;
  css.textContent = [at('#panel .row small', .9), at('#panel .row .r', .95), at('#panel .row.done .r', .88), at('#panel.k-trade .row .r small', .88), at('#panel .foot', .9), at('#panel .chip', 1), at('#panel .cru i', .9), at('#panel .sline.when', .9),
    at('#panel.k-smelter .ri .chip', .92), at('#panel .rn small', .92), at('#panel .hv small', .68), '#panel .foot .key, #panel .chip i, #panel .chip b, #panel .row small b, #panel .row small i, #panel .foot .tip { font-size: 1em }'].join('\n');
  document.head.appendChild(css);
  const list = () => { const p = $('panel'); return p && !p.hidden ? p.querySelector('.rows') : null; };
  let seen = '';
  /* the first line in view is whole: the list goes on by the few pixels that hide the cut one, unless that one is the chosen row */
  const snap = ui => {
    const l = list(); if (!l) return; const k = state.panel + ui.tab + '|' + ui.sel + '|' + l.children.length + '|' + l.clientHeight + '|' + Math.round(l.scrollTop); if (k === seen) return;
    if (l.style.paddingBottom) l.style.paddingBottom = ''; if (l.scrollHeight > l.clientHeight + 2 && l.scrollTop > 0) {
      const top = l.getBoundingClientRect().top, R = [...l.children].map(e => [e, e.getBoundingClientRect()]), i = R.findIndex(([, r]) => r.bottom > top + 4);
      if (i >= 0 && R[i][1].top < top - 3) { const cut = R[i][1], sel = R.find(([e]) => e.classList.contains('sel')), next = R.find(([, r]) => r.top > cut.top + 4 && r.top > top);
        if (next && sel && sel[1].top >= next[1].top - 2) { const to = l.scrollTop + next[1].top - top - 2, more = to - (l.scrollHeight - l.clientHeight); if (more > 0) l.style.paddingBottom = Math.ceil(more + parseFloat(getComputedStyle(l).paddingBottom || 0)) + 'px'; l.scrollTop = to; } } }
    seen = state.panel + ui.tab + '|' + ui.sel + '|' + l.children.length + '|' + l.clientHeight + '|' + Math.round(l.scrollTop); };
  const render0 = UI.render; UI.render = function () { const r = render0.apply(this, arguments); try { if (state.panel && state.panel !== 'map') snap(this); } catch (e) { console.error('menufit', e); } return r; };
  /* a row taller than the list (a full stockpile): down and up first move through it, then on to the next row */
  const input0 = UI.input; UI.input = function (i) {
    if (i && state.panel && state.panel !== 'map' && (i.up || i.down) && !i.a && !i.b && !i.x) { const l = list(), e = l && l.querySelector('.sel'); if (e && e.offsetHeight > l.clientHeight + 4) { const a = l.getBoundingClientRect(), b = e.getBoundingClientRect(), left = i.down ? b.bottom - a.top - l.clientHeight : a.top - b.top; if (left > 4) { l.scrollTop += (i.down ? 1 : -1) * Math.min(left + 3, l.clientHeight * .6); seen = ''; sfx('ui'); return; } } }
    return input0.apply(this, arguments); };
})();
