 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
const RunLog = (() => {
  const KEY = 'highclaim.runlog', MAX = 12, now = Date.now(), B = window.BUILD || 0;
  let list = []; try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch { } if (!Array.isArray(list)) list = [];
  const prev = list[list.length - 1] || null;
  let nav = ''; try { nav = performance.getEntriesByType('navigation')[0]?.type || ''; } catch { }
  const cur = { b: B, t0: now, t1: now, play: 0, nav };
   
  const judge = hot => {
    if (!prev || prev.why && !hot) return;
    const gap = Math.round((now - prev.t1) / 1000); prev.gap = gap;
    if (hot || prev.b !== B) prev.why = 'update';             
    else if (prev.end === 'lost') prev.why = 'picture';       
    else if (prev.hidAt && prev.t1 - prev.hidAt > 3000) prev.why = 'away';                     
    else if (prev.end === 'hide') prev.why = 'reload';        
    else prev.why = 'killed';                                 
  };
  judge(false);
  list.push(cur); if (list.length > MAX) list = list.slice(-MAX);
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { } };
  write();

   
  const hot = () => { try { const h = window.claude && window.claude.hot; if (!h || hot.done) return; hot.done = true;
    const seen = d => { if (d && d.hcAt && now - d.hcAt < 120000 && prev) { judge(true); prev.hot = 1; write(); note(); } };
    if (h.snapshot) h.snapshot(() => ({ hcAt: Date.now(), hcB: B })); if (h.data) seen(h.data); if (h.ready) h.ready(seen); } catch { } };
  hot(); setTimeout(hot, 1500); setTimeout(hot, 6000);

   
  let slow = 0, lastFrame = 0;
  const gaps = [];  
  const watch = t => { if (lastFrame && !document.hidden) { const g = t - lastFrame; slow = Math.max(slow, g); gaps.push(Math.round(g)); if (gaps.length > 10) gaps.shift(); } lastFrame = t; requestAnimationFrame(watch); }; requestAnimationFrame(watch);
  const read = () => {
    try { if (typeof level !== 'undefined' && typeof LEVELS !== 'undefined') cur.lvl = LEVELS[level].name; } catch { }
    try { if (typeof canvas !== 'undefined') cur.res = [canvas.width, canvas.height]; } catch { }
    try { if (typeof fps !== 'undefined' && fps.avg) cur.fps = Math.round(1000 / fps.avg); } catch { }
    try { if (typeof renderer !== 'undefined') { const i = renderer.info; cur.geo = i.memory.geometries; cur.tex = i.memory.textures; cur.calls = i.render.calls; cur.tris = i.render.triangles; cur.prog = i.programs ? i.programs.length : 0; } } catch { }
    try { if (performance.memory) cur.heap = Math.round(performance.memory.usedJSHeapSize / 1048576); } catch { }
    try { if (typeof hero !== 'undefined' && typeof state !== 'undefined' && state.play) cur.pos = hero.pos.toArray().map(Math.round); } catch { }
    cur.slow = Math.round(slow); slow = 0;
  };
  let beats = 0, lostAt = 0;
  const beat = () => {
    const t = Date.now(), dt = (t - cur.t1) / 1000; cur.t1 = t; hidden();
    try { if (typeof state !== 'undefined' && state.play && !document.hidden && dt < 30) cur.play = Math.round(cur.play + dt); } catch { }
    if (cur.end === 'hide' && !document.hidden) delete cur.end;  
    read(); if (!document.hidden) sample(); trialBeat(); write(); share(++beats % 12 === 3);
  };
  setInterval(beat, 5000);
   
  const share = mark => { try { if (typeof S === 'undefined' || !S) return; S.runlog = list.slice(-8); S.trial2 = trial; if (mark && typeof Save !== 'undefined') Save.dirty = true; } catch { } };

   
  const hidden = () => { if (!document.hidden) delete cur.hidAt; else if (!cur.hidAt) cur.hidAt = Date.now(); };
  addEventListener('pagehide', () => { cur.end = cur.end || 'hide'; cur.t1 = Date.now(); write(); });
  addEventListener('visibilitychange', () => { hidden(); cur.t1 = Date.now(); write(); });
  const err = (m, where) => { cur.errs = cur.errs || []; if (cur.errs.length < 4) { cur.errs.push({ m: String(m || 'unknown').slice(0, 140), w: where || '', s: Math.round((Date.now() - cur.t0) / 1000) }); write(); share(true); } };
  addEventListener('error', e => err(e.message, String(e.filename || '').split('/').pop() + ':' + (e.lineno || '?')));
   

  addEventListener('error', e => { if (!/3D graphics would not start/.test(e.message || '') || err.retry) return; err.retry = 1;
    let n = 0; try { n = +sessionStorage.getItem('highclaim.retry3d') || 0; } catch { } const f = document.getElementById('fail');
    if (n >= 6) { cur.gave = 1; write(); return; }  
    try { sessionStorage.setItem('highclaim.retry3d', n + 1); } catch { } cur.retry = n + 1; write(); let left = 15 + n * 10;
    const tickDown = () => { if (f) { f.hidden = false; f.textContent = `The console is taking a moment to get its 3D picture back. Trying again in ${left} seconds… (try ${n + 1} of 6). Your progress is saved.`; } if (left-- <= 0) location.reload(); else setTimeout(tickDown, 1000); };
    setTimeout(tickDown, 50); });
  addEventListener('load', () => setTimeout(() => { try { if (typeof renderer !== 'undefined') sessionStorage.removeItem('highclaim.retry3d'); } catch { } }, 8000));
  addEventListener('unhandledrejection', e => err(e.reason && (e.reason.message || e.reason), 'promise'));
   





  const ARMS = [0, 1, 2, 3], TKEY = 'highclaim.trial2';
  let trial = null; try { trial = JSON.parse(localStorage.getItem(TKEY)); } catch { } if (!trial || trial.v !== 1 || !ARMS.includes(trial.arm)) trial = { v: 1, arm: 0, r: {} };
  const row = () => trial.r[trial.arm] || (trial.r[trial.arm] = { secs: 0, lost: 0 }), saveTrial = () => { try { localStorage.setItem(TKEY, JSON.stringify(trial)); } catch { } };
  const setArm = () => { cur.arm = trial.arm; window.ARM_BUF = trial.arm === 2; window.ARM_OPAQUE = trial.arm === 3; document.documentElement.classList.toggle('plainui', trial.arm === 1); };
  if (window.ARM !== undefined) trial.arm = window.ARM; window.SAFE_RUNG = 0; setArm(); let trialAt = Date.now();
  { const st = document.createElement('style'); st.textContent = 'html.plainui #ui *, html.plainui #panel, html.plainui #panel * { transition: none !important; animation: none !important; box-shadow: none !important; filter: none !important }'; document.head.appendChild(st); }
   
  const brow = () => { trial.b = trial.b || {}; const k = Object.keys(trial.b); if (!trial.b[B] && k.length > 7) delete trial.b[k[0]]; return trial.b[B] || (trial.b[B] = { secs: 0, lost: 0 }); };
  const trialBeat = () => { const t = Date.now(), dt = (t - trialAt) / 1000; trialAt = t; if (!document.hidden && dt < 30 && !window.TRIAL_HOLD) { row().secs = Math.round(row().secs + dt); brow().secs = Math.round(brow().secs + dt); saveTrial(); } };
  const trialLost = () => { trialBeat(); row().lost++; brow().lost++; const fresh = ARMS.find(a => !(trial.r[a] && trial.r[a].lost)), rate = a => (trial.r[a].lost + .5) / (trial.r[a].secs + 300); trial.arm = fresh !== undefined ? fresh : ARMS.slice().sort((a, b) => rate(a) - rate(b))[0]; row(); saveTrial(); setArm(); };

   
  const G = { buf: 0, tex: 0, nb: 0, nt: 0, up: 0, nup: 0, made: 0, e: 0 };  
  try { const Q = WebGL2RenderingContext.prototype, bs = new WeakMap(), ts = new WeakMap(), ep = new WeakMap(), on = {}, tx = {}, BPP = { 0x881A: 8, 0x8814: 16, 0x8229: 1, 0x1903: 1, 0x81A5: 2, 0x822D: 2, 0x822F: 4 };
    const w = (n, f) => { const o = Q[n]; Q[n] = function () { return f(o, this, arguments); }; };
    w('bindBuffer', (o, g, a) => { on[a[0]] = a[1]; return o.apply(g, a); }); w('bindTexture', (o, g, a) => { tx[a[0]] = a[1]; return o.apply(g, a); });
    w('bufferData', (o, g, a) => { const n = typeof a[1] === 'number' ? a[1] : a[1] ? a[1].byteLength : 0, b = on[a[0]]; if (b) { const h = bs.get(b); if (h && h.e === G.e) G.buf += n - h.n; else { G.nb++; G.made++; G.buf += n; } bs.set(b, { n, u: a[2], e: G.e }); } G.up += n; G.nup++; return o.apply(g, a); });
    w('bufferSubData', (o, g, a) => { const v = a[2], n = v ? (a[4] ? a[4] * v.BYTES_PER_ELEMENT : v.byteLength) : 0; G.up += n; G.nup++; if (window.ARM_BUF && !a[1] && v && !a[3]) { const h = bs.get(on[a[0]]); if (h && h.n === v.byteLength && !a[4]) return g.bufferData.call(g, a[0], v, h.u); } return o.apply(g, a); });
    w('deleteBuffer', (o, g, a) => { const h = a[0] && bs.get(a[0]); if (h) { if (h.e === G.e) { G.buf -= h.n; G.nb--; } bs.delete(a[0]); } return o.apply(g, a); });
    const setT = (tg, k, n) => { const t = tx[tg >= 0x8515 && tg <= 0x851A ? 0x8513 : tg]; if (!t) return; let m = ts.get(t); if (!m) { ts.set(t, m = {}); ep.set(t, G.e); G.nt++; G.made++; } G.tex += n - (m[k] || 0); m[k] = n; };
    w('texStorage2D', (o, g, a) => { let n = 0; for (let i = 0; i < a[1]; i++) n += Math.max(1, a[3] >> i) * Math.max(1, a[4] >> i); setT(a[0], 's', n * (BPP[a[2]] || 4) * (a[0] === 0x8513 ? 6 : 1)); return o.apply(g, a); });
    w('texStorage3D', (o, g, a) => { setT(a[0], 's', a[3] * a[4] * a[5] * (BPP[a[2]] || 4)); return o.apply(g, a); });
    w('texImage2D', (o, g, a) => { const own = typeof a[3] === 'number' && a.length > 6, s = own ? null : a[a.length - 1], n = own ? a[3] * a[4] * (BPP[a[2]] || 4) : s ? s.width * s.height * 4 : 0; setT(a[0], a[0] + '/' + a[1], n); if (s || a[8]) { G.up += n; G.nup++; } return o.apply(g, a); });
    w('texSubImage2D', (o, g, a) => { const s = a[a.length - 1]; G.up += s ? s.byteLength || (s.width || 0) * (s.height || 0) * 4 : 0; G.nup++; return o.apply(g, a); });
    w('deleteTexture', (o, g, a) => { const m = a[0] && ts.get(a[0]); if (m) { if (ep.get(a[0]) === G.e) { for (const k in m) G.tex -= m[k]; G.nt--; } ts.delete(a[0]); } return o.apply(g, a); });
  } catch { }
   
  const D = { n: 0, img: 0, at: 0, id: '' };
  addEventListener('DOMContentLoaded', () => { try { const mo = new MutationObserver(l => { for (const m of l) { if (m.type === 'attributes') { D.n++; if (m.attributeName === 'src') D.img++; } else D.n++; } const m = l[l.length - 1]; let e = m.target.nodeType === 1 ? m.target : m.target.parentElement; while (e && !e.id) e = e.parentElement; D.id = e ? e.id : ''; D.at = performance.now(); });
    for (const id of ['ui', 'panel']) { const e = document.getElementById(id); if (e) mo.observe(e, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src', 'class', 'hidden', 'style'] }); } } catch { } });
   
  const ring = []; let ringAt = performance.now(), first = null, ctxAt = performance.now(), lastG = { up: 0, nup: 0, made: 0, n: 0, img: 0 };
  const sample = () => { const t = performance.now(), s = Math.max(.5, (t - ringAt) / 1000); ringAt = t; const l = [Math.round((Date.now() - cur.t0) / 1000), +(G.buf / 1048576).toFixed(1), +(G.tex / 1048576).toFixed(1), G.nb + G.nt, Math.round((G.up - lastG.up) / 1024 / s), Math.round((G.nup - lastG.nup) / s), G.made - lastG.made, Math.round((D.n - lastG.n) / s), Math.round((D.img - lastG.img) / s), cur.heap || 0, cur.calls || 0, Math.round((cur.tris || 0) / 1000)];
    lastG = { up: G.up, nup: G.nup, made: G.made, n: D.n, img: D.img }; ring.push(l); if (ring.length > 6) ring.shift(); if (!first && l[0] > 40) first = l; cur.gpu = l; return l; };
   
  const trail = [];
  const mark = tag => { trail.push([Math.round((Date.now() - cur.t0) / 100) / 10, String(tag).slice(0, 40)]); if (trail.length > 14) trail.shift(); cur.trail = trail; };
  addEventListener('load', () => { try { const o = UI.open; UI.open = function (n) { mark('open:' + n); return o.apply(this, arguments); }; } catch { } try { const o = UI.close; UI.close = function () { mark('close'); return o.apply(this, arguments); }; } catch { } });
  const cv = document.getElementById('view');
  if (cv) {
    cv.addEventListener('webglcontextlost', ev => { const smp = [first, ...ring.slice(-3), sample()].filter(Boolean), now2 = performance.now(), age = Math.round((now2 - ctxAt) / 1000); G.buf = G.tex = G.nb = G.nt = 0; G.e++; cur.lost = (cur.lost || 0) + 1; cur.end = 'lost'; cur.t1 = Date.now(); const sl = Math.round(slow); read(); cur.slow = Math.max(cur.slow, sl); mark('LOST'); lostAt = performance.now(); const was = trial.arm; trialLost(); (cur.losses = cur.losses || []).push({ s: Math.round((cur.t1 - cur.t0) / 1000), arm: was, age, msg: String(ev.statusMessage || '').slice(0, 80), dom: [D.id, Math.round(now2 - D.at)], gpu: smp, aud: (() => { try { return actx ? actx.state : ''; } catch { return ''; } })(), gaps: gaps.slice(), since: Math.round(lostAt - lastFrame), heap: cur.heap, pos: cur.pos, slow: cur.slow, panel: (() => { try { return state.panel || ''; } catch { return ''; } })(), trail: trail.slice(-8) }); if (cur.losses.length > 5) cur.losses.shift(); write(); share(true); try { if (typeof Save !== 'undefined' && typeof S !== 'undefined' && S) Save.writeLocal(); } catch { } });
    cv.addEventListener('webglcontextrestored', () => { ctxAt = performance.now(); ring.length = 0; cur.back = (cur.back || 0) + 1; try { if (typeof setLevel === 'function') setLevel(level, resScale); } catch { }   try { const l = cur.losses[cur.losses.length - 1]; if (l && lostAt) l.backMs = Math.round(performance.now() - lostAt); } catch { } write(); });
  }

   
  const WHY = {
    update: () => prev.b !== B ? `The game updated itself to build ${B}.` : 'The game updated itself.',
    picture: () => 'The game restarted itself because the console dropped the 3D picture. This was not an update. Your progress was saved.',
    killed: () => 'The browser closed the game by itself and reopened it. This was not an update. Your progress was saved.',
    reload: () => 'The page was reloaded. This was not an update.',
  };
  function note() { try {
    if (!prev || !WHY[prev.why] || now - prev.t1 > 6 * 3600e3) return; const box = document.getElementById('title'); if (!box) return;
    let p = document.getElementById('runNote'); if (!p) { p = document.createElement('p'); p.id = 'runNote'; p.style.cssText = 'font-size:1em;opacity:.9;margin-top:.5em'; box.insertBefore(p, box.querySelector('small')); }
    p.textContent = WHY[prev.why]();
  } catch { } }
  note();

   
  const recovered = () => { if (cur.end === 'lost') delete cur.end; cur.kept = (cur.kept || 0) + 1; mark('BACK'); write(); share(true); };
   
  const lossNote = o => { const l = cur.losses && cur.losses[cur.losses.length - 1]; if (!l) return; Object.assign(l, o); if (o.drawnMs) l.drawnMs = o.drawnMs; write(); share(true); };
  return { list, cur, prev, mark, recovered, lossNote, meter: G, dom: D, sample, ring, trial: () => trial, why: () => prev && prev.why || '',
     
    text() { const c = {}; for (const e of list) if (e !== cur && e.why && now - e.t1 < 3 * 3600e3) c[e.why] = (c[e.why] || 0) + 1; const n = (k, one, many) => c[k] ? [`${c[k]} ${c[k] === 1 ? one : many}`] : [];
      const parts = [...n('update', 'update', 'updates'), ...n('picture', 'picture loss', 'picture losses'), ...n('killed', 'by the browser', 'by the browser'), ...n('reload', 'reload', 'reloads')]; return parts.length ? 'Restarts in the last 3 hours: ' + parts.join(', ') : 'No restarts in the last 3 hours'; } };
})();
