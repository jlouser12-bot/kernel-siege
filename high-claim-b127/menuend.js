 




if (window.HELD && window.HELD.menuend) (() => {
  const css = document.createElement('style'); css.textContent = `#panel .foot { position: relative } #panel .foot.me-more::after { content: "▾ more"; position: absolute; right: .3em; bottom: .42em; color: #ffdf9e; font-weight: 700 }
    #panel.k-pack .me-top { min-height: 2.75em }`; document.head.appendChild(css);
  const LONG = 'It flies out to you slowly. Load it with X, then call again to send it home.', SHORT = 'It flies out to you. X loads it, and a second call sends it home.';
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); try { if (state.panel === 'pack' && p && !p.cols) { const m = /<div>((?:Barge|Yard is loading the barge)[^<]*)<\/div>/.exec(p.head), i = p.head.indexOf('<div class="cl-now">'); if (m && i > 0) p.head = `${p.head.slice(0, i)} · ${m[1]}${p.head.slice(i).replace(m[0], '')}`; }
    if (state.panel === 'pack' && p && p.cols) {
    const barge = p.rows.find(r => r.html === 'Call the cargo barge'), map = p.rows.find(r => r.html === 'Map of the claim'); if (map && !map.img) map.img = 'y_map';
    if (barge) { if (!barge.img) barge.img = 'a_ship'; p.head = p.head.replace(LONG, SHORT); const m = /<div>((?:Barge|Yard is loading the barge)[^<]*)<\/div>/.exec(p.head); if (m) { p.head = p.head.replace(m[0], ''); const w = m[1].replace(/^Barge /, ''); barge.sub = w.charAt(0).toUpperCase() + w.slice(1); } }
    for (const r of p.rows) if (r.sub) r.sub = r.sub.replace(/^(\d+ of \d+) standing · takes (.+)$/, '$1 set · $2').replace(/^(\d+ of \d+) standing · takes (.+?) and (.+)$/, '$1 set · $2, $3').replace(/^(\d+ of \d+) standing · takes (.+)$/, '$1 set · $2');  
    const i = p.head.indexOf('<div class="cl-now">'), a = i < 0 ? p.head : p.head.slice(0, i); p.head = `<span class="me-top" style="display:block">${a}</span>${i < 0 ? '' : p.head.slice(i)}`; } } catch (e) { console.error('menuend', e); } return p; };
   
  const cutRows = (l, on) => { for (const e of l.children) { const h = !!on && on(e); if ((e.style.visibility === 'hidden') !== h) e.style.visibility = h ? 'hidden' : ''; } };
  function end(cols) { const p = $('panel'), l = p && !p.hidden && p.querySelector('.rows'); if (!l) return; const f = p.querySelector('.foot'), over = l.scrollHeight - l.clientHeight; let more = false, hide = null;
    if (over > 0) { const s = l.querySelector('.sel'), low = Math.max(...[...l.children].slice(-(cols || 1)).map(e => e.offsetTop + e.offsetHeight)); if (s && cols !== undefined && s.offsetTop + s.offsetHeight >= low - 1) l.scrollTop = over; }  
    if (over > 2) { const box = l.getBoundingClientRect(), edge = box.bottom + 1; let whole = box.top, sel = false; const C = new Set(); for (const e of l.children) { const r = e.getBoundingClientRect(); if (r.bottom <= edge) whole = Math.max(whole, r.bottom); else { more = true; if (r.top < edge) { C.add(e); if (e.classList.contains('sel')) sel = true; } } }
      if (C.size && !sel && edge - whole < box.height * .4) hide = e => C.has(e); }
    cutRows(l, hide); if (f) f.classList.toggle('me-more', more); }
  const render0 = UI.render; UI.render = function () { const r = render0.apply(this, arguments); try { if (state.panel && state.panel !== 'map') end(this.cols || 1); } catch (e) { console.error('menuend', e); } return r; };
   
  let touchAt = -1e9; addEventListener('touchmove', () => { touchAt = performance.now(); }, { passive: true }); addEventListener('wheel', () => { touchAt = performance.now(); }, { passive: true });
  $('panel').addEventListener('scroll', e => { const l = e.target; if (!l.classList || !l.classList.contains('rows')) return; if (performance.now() - touchAt < 1500) cutRows(l, null); else end(); }, true);
})();
