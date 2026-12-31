/* gainread.js: WHAT HE JUST GOT, READ FROM THE COUCH (switch HELD.gainread). Load after calmleft.js, before main.js.
   1. Under the pack count: "+6 glacier ice". The same kind adds up in its one line; three lines at most; a line leaves 2.6 s after the last piece. Coin the same, right beside the coin count.
      It stands where the pack's contents used to flash up, so there is less on screen than before, not more. At a machine, and with a full pack once the lines have gone, the whole contents show as always.
   2. Every word outside the menus is 18 px or more on his 1280 by 672 page (it was 11 to 16).
   Nothing in the save, no 3D drawing, no picture that the pack line did not ask for already. With the switch at 0 or missing it does nothing. */
if (window.HELD && window.HELD.gainread) (() => {
  const pack = document.getElementById('pack'), coin = document.getElementById('coinBox'); if (!pack || !coin) return;
  const STAY = 2.6, MAX = 3, COIN = 20, big = em => `font-size: max(18px, ${em}em)`;
  const css = document.createElement('style'); css.textContent = `
  #hud > div:not(#coinBox) { ${big(1)} !important } #hud > div:not(#coinBox) :is(span, b, i, div, small) { font-size: 1em }
  #coinBox { font-size: max(21px, 1.35em) } #hud .k { font-size: .9em !important; min-width: 1.6em; text-align: center }
  .play #goal, .play #goal.one { font-size: max(18px, 1.1em); max-width: 60vw } #prompt { bottom: 18vh } #guide { ${big(1)} } #help { ${big(1)}; max-width: 46vw }
  #qtoasts div, #qmeasure div, #qtoasts.calm div.small, #qmeasure div.small { ${big(1.05)} } #arrive i { ${big(.9)} }
  body > div[style*="0.85em"], body > div[style*="font-size: 15px"], #orgS, #orgH, #milS, #milH { font-size: max(18px, 1em) !important }
  #hud > #gains { padding: .3em .9em .35em .6em; display: none; flex-direction: column; gap: .1em } #hud > #gains.on { display: flex }
  #gains > span { display: flex; align-items: center; gap: .35em; white-space: nowrap; transition: opacity .35s } #gains > span.go { opacity: 0 } #gains b { font-variant-numeric: tabular-nums; font-weight: 800; color: #ffdf9e }
  #gains img.mi { width: 1.5em; height: 1.5em } #gainCoin { font-weight: 800; color: #ffdf9e; margin-left: .25em } #gainCoin:empty { display: none }
  #hud > #ballo { max-width: 19em; line-height: 1.3 }
  #pack.gr-hide .hg { display: none !important }`; document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'gains'; pack.after(box); const plus = document.createElement('span'); plus.id = 'gainCoin'; coin.appendChild(plus);
  let was = null, save = null, coinWas = 0, coinN = 0, coinT = 0, t = 0, wait = 0, hid = false; const L = []; /* { id, n, until, el, num } in the order they came */
  const words = id => { const s = ITEMS[id] ? ITEMS[id].name : id; return s.charAt(0).toLowerCase() + s.slice(1); };
  const drop = o => { o.el.remove(); L.splice(L.indexOf(o), 1); };
  function gain(id, n) {
    let o = L.find(x => x.id === id); if (o && o.going) { drop(o); o = null; }
    if (!o) { if (L.length >= MAX) drop(L.reduce((a, b) => a.until <= b.until ? a : b)); const el = document.createElement('span'), im = document.createElement('img'), num = document.createElement('b'), nm = document.createElement('span'); im.className = 'mi'; im.alt = ''; im.dataset.pv = 'item:' + id; nm.textContent = words(id); el.append(im, num, nm); setPic(im, Preview.get(im.dataset.pv)); o = { id, n: 0, el, num }; L.push(o); box.appendChild(el); }
    o.n += n; o.num.textContent = '+' + o.n; o.until = t + STAY; }
  const calm = () => window.calmleft && window.calmleft.info ? window.calmleft.info() : null;
  tick.push((_, dt) => {
    if (!S || !state.play) return; t += dt; if ((wait -= dt) > 0) return; wait = .1;
    if (save !== S || state.panel || !was) { save = S; was = { ...S.pack }; coinWas = S.coin; if (!state.panel) return; } /* what he moves about in a menu he can see there */
    else {
      let sum = 0; const up = []; for (const id of new Set([...Object.keys(S.pack), ...Object.keys(was)])) { const d = (S.pack[id] || 0) - (was[id] || 0); sum += d; if (d > 0) up.push([id, d]); } was = { ...S.pack };
      if (sum > 0) for (const [id, d] of up) gain(id, d); /* ore the pack furnace turned into bars is not something he picked up */
      const c = S.coin - coinWas; coinWas = S.coin; if (c > 0) { coinN += c; coinT = t + STAY; }
    }
    for (const o of [...L]) if (t > o.until + .4) drop(o); else if (t > o.until && !o.going) { o.going = 1; o.el.classList.add('go'); }
    box.classList.toggle('on', L.length > 0);
    if (coinN && t > coinT) coinN = 0; const w = coinN >= COIN ? '+' + coinN.toLocaleString('en-US') : ''; if (plus.textContent !== w) plus.textContent = w;
    const q = calm(), h = !!q && !q.atM && (L.length > 0 || packCount() < ST.packCap); if (h !== hid) { hid = h; pack.classList.toggle('gr-hide', h); } });
  window.gainread = { lines: () => L.map(o => [o.id, o.n, +(o.until - t).toFixed(1)]) };
})();
