/* bignum.js: LONG NUMBERS READ AT A GLANCE (switch HELD.bignum). Load directly before main.js.
   1234567 is shown as 1,234,567 wherever he reads it: coin, menus, prompts, messages, the goal line. Half the game did so already.
   Only what is shown changes: no number, no save key, no text another file compares. BIG(text) leaves everything inside a tag alone, and picture sizes, times and names with digits in them.
   Digits are all one width, so nothing shuffles sideways while a number counts. With the switch at 0 or missing BIG is not there and every patched line shows what it always did. */
if (window.HELD && window.HELD.bignum) (() => {
  const one = s => s.replace(/(?<![\w.,:#&×]|\d × |\d-)\d{4,12}(?![\w,:×]|\.\d| ×|-\d)/g, n => n.replace(/\B(?=(\d{3})+$)/g, ','));
  const BIG = window.BIG = t => { if (typeof t === 'number') t = String(t); if (typeof t !== 'string' || !/\d{4}/.test(t)) return t; return t.indexOf('<') < 0 ? one(t) : t.replace(/<[^>]*>|[^<]+/g, p => p[0] === '<' ? p : one(p)); };
  const css = document.createElement('style'); css.textContent = '#coin, #gainCoin, #hud b, #prompt, #goal, #panel, #qtoasts { font-variant-numeric: tabular-nums }'; document.head.appendChild(css);
  const build0 = UI.build; UI.build = function () { const p = build0.apply(this, arguments); if (!p) return p;
    if (state.panel !== 'pause' && p.head) p.head = BIG(p.head); /* the pause menu's top line is the picture report */ if (p.foot) p.foot = BIG(p.foot);
    if (p.rows) for (const r of p.rows) for (const k of ['html', 'right', 'sub']) if (typeof r[k] === 'string') r[k] = BIG(r[k]); return p; };
})();
