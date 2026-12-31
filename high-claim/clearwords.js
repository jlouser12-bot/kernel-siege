/* clearwords.js (HELD.clearwords): every word on the screen can be read over snow, cloud and sun. Style only.
   The plates behind the words let too much of a white background through, and the small gold and pale-blue lines were see-through on top of that.
   The plates get a little denser (never bigger) and the small words are drawn in full. Menus are not touched. */
(() => {
  'use strict';
  if (!(window.HELD && window.HELD.clearwords)) return;
  const P = '#2a1f3dcc', st = document.createElement('style'); st.id = 'clearwords'; st.textContent = `
.play #hud > div:not(:empty), .play #guide, .play #goal, .play #goal.one, .play #prompt, .play #flapHud, .play #arrive, .play #gwind { background-color: ${P} }
#ui > div[style*="rgba(20, 16, 34, 0.6)"], body > div[style*="rgba(20, 16, 34, 0.6)"] { background: ${P} !important }
#flapHud, #gwind, #heat, #gale, #gearhud { background-color: ${P} !important }
#hud .hh, #base .hh { opacity: 1 } #base .hh { color: #ffdb98 } #base .qrest { opacity: 1 }
#qtoasts.calm div.small.on { opacity: .94 }
#prompt[data-two]::after { background: ${P} }`;
  document.head.appendChild(st);
})();
