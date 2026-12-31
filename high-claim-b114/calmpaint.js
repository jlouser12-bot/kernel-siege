// calmpaint.js (switch HELD.calmpaint): less work for the browser's own drawing of the boxes over the 3D picture. Nothing looks different.
//
// Found 31 December: whenever any box faded (every menu that opens fades five of them, and so do prompts and notes in play), the browser redrew one sheet
// as large as the whole screen on every frame of the fade, 0.6 to 0.8 seconds long. Most picture drops with a menu began in exactly that moment.
// 1. Each box that fades gets its own small sheet, so a fade only changes how see-through that sheet is and nothing is drawn again.
// 2. The sun and moon dial turns in steps of one degree (less than a pixel at its rim) instead of being redrawn twice a second.
// 3. The loading screen and the title are put away once they have faded, instead of lying invisible over the game.
(() => {
  if (!(window.HELD && window.HELD.calmpaint)) return;
  const st = document.createElement('style'); st.textContent = '#hud, #guide, #goal, #prompt, #toast, #title, #rwDial, #qtoasts > div { will-change: opacity } #rwCard, #arrive { will-change: opacity, transform } #load.away { display: none } #title { transition: opacity .6s, visibility 0s } .play #title { visibility: hidden; transition: opacity .6s, visibility 0s .6s }'; document.head.appendChild(st);
  const load = document.getElementById('load'), put = setInterval(() => { if (!document.body.classList.contains('ready')) return; clearInterval(put); setTimeout(() => load.classList.add('away'), 1500); }, 500);

  const coarse = setInterval(() => { const d = document.getElementById('rwDialT'); if (!d) return; clearInterval(coarse); for (const id of ['rwDialT', 'rwSun', 'rwMoon']) { const e = document.getElementById(id); let last = ''; e.setAttribute = function (n, v) { if (n === 'transform') { v = String(v).replace(/-?\d+(\.\d+)?/, x => Math.round(x)); if (v === last) return; last = v; } Element.prototype.setAttribute.call(this, n, v); }; } }, 1000);
})();
