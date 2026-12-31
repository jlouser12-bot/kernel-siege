 
 
 
 
 
 
 
(() => {
  if (!(window.HELD && window.HELD.calmpaint)) return;
  const st = document.createElement('style'); st.textContent = '#hud, #guide, #goal, #prompt, #toast, #title, #rwDial, #qtoasts > div { will-change: opacity } #rwCard, #arrive { will-change: opacity, transform } #load.away { display: none } #title { transition: opacity .6s, visibility 0s } .play #title { visibility: hidden; transition: opacity .6s, visibility 0s .6s }'; document.head.appendChild(st);
  const load = document.getElementById('load'), put = setInterval(() => { if (!document.body.classList.contains('ready')) return; clearInterval(put); setTimeout(() => load.classList.add('away'), 1500); }, 500);

  const coarse = setInterval(() => { const d = document.getElementById('rwDialT'); if (!d) return; clearInterval(coarse); for (const id of ['rwDialT', 'rwSun', 'rwMoon']) { const e = document.getElementById(id); let last = ''; e.setAttribute = function (n, v) { if (n === 'transform') { v = String(v).replace(/-?\d+(\.\d+)?/, x => Math.round(x)); if (v === last) return; last = v; } Element.prototype.setAttribute.call(this, n, v); }; } }, 1000);
})();
