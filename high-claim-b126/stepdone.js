 






const stepDone = (() => {
  if (!(window.HELD && HELD.stepdone && HELD.onegoal)) return null;
  const st = document.createElement('style'), TICK = '<path d="M5.2 10.4 8.6 13.8 15 6.6" fill="none" stroke="#2a1f3d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  st.textContent = `#stepdone { position: fixed; z-index: 3; pointer-events: none; font-weight: 600; line-height: 1.3; background: #2a1f3de0; padding: .35em .75em .4em; border-radius: .6em; opacity: 0; transform: translateX(0); will-change: opacity, transform; transition: opacity .3s, transform .4s; white-space: nowrap }
#stepdone.on { opacity: 1 } #stepdone.off { opacity: 0; transform: translateX(-1.6em) } #stepdone b { font-size: 1.22em; line-height: 1.15; color: #ffcf7a } #stepdone svg { display: inline-block; vertical-align: -.22em; overflow: visible } #stepdone .sdt { width: 1.35em; height: 1.35em; margin-right: .4em }
#stepdone .sdm { display: flex; gap: .3em; margin-top: .3em; align-items: center } #stepdone .sdm svg { width: 1.05em; height: 1.05em } #stepdone .new { transform: scale(.2); transition: transform .35s cubic-bezier(.3, 1.6, .5, 1) .25s } #stepdone.on .new { transform: scale(1) } #goal.sdwait { opacity: 0 !important }`;
  document.head.appendChild(st); const box = document.createElement('div'); box.id = 'stepdone'; box.hidden = true; document.body.appendChild(box);
  const full = n => `<svg viewBox="0 0 20 20"><path d="M10 1.2 18.8 10 10 18.8 1.2 10Z" fill="none" stroke="#fff4dc" stroke-width="1.6" stroke-linejoin="round" opacity=".75"/><g ${n ? 'class="new" style="transform-origin: 10px 10px"' : ''}><path d="M10 .6 19.4 10 10 19.4 .6 10Z" fill="#fff4dc"/>${TICK.replace('5.2 10.4 8.6 13.8 15 6.6', '6.4 10.3 9 12.9 13.8 7.4').replace('2.6"', '2.2"')}</g></svg>`, none = '<svg viewBox="0 0 20 20"><path d="M10 2.4 17.6 10 10 17.6 2.4 10Z" fill="none" stroke="#fff4dc" stroke-width="1.6" stroke-linejoin="round" opacity=".75"/></svg>';
  const o = { log: [], box, get pending() { return ev; } }, esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let was = null, save = null, ev = null, wait = 0, show = 0, lastT = -99, scan = 0, note = 0, told = {}, quiet = 0;
  const goal = () => document.getElementById('goal'), busy = () => state.panel || state.falling || state.zip || (typeof madeit !== 'undefined' && madeit && madeit.on) || (typeof stage !== "undefined" && stage && stage.on && stage.on().length > 0) || (typeof arrive !== 'undefined' && arrive && arrive.act);
  const clear = () => { goal() && goal().classList.remove('sdwait'); ev = null; wait = 0; };
  const read = () => { const q = window.QOL_STEP && QOL_STEP(), w = window.wayOn && wayOn(); if (!q || !w) return null; const u = w.u; return { id: q.id, name: q.name, to: q.to, step: q.step, of: q.of, ride: !!w.ride, can: !w.ride && !!(window.QOL_CANMAKE && u && QOL_CANMAKE(u)) }; };
  tick.push((t, dt) => {
    if (!S || !state.play) return; if (save !== S) { save = S; was = null; told = {}; quiet = 1.5; clear(); }
    if (quiet > 0) { quiet -= dt; was = null; return; }
    if ((scan -= dt) <= 0) { scan = .25; let n = null; try { n = read(); } catch (e) { } const g = goal();
      if (n && was && S.settings.goal !== false && g) {
        if (!was.ride && was.id !== n.id && S.up[was.id]) { const same = n.to === was.to && !n.ride; ev = { kind: 'step', names: ev && ev.kind === 'step' ? [...ev.names, was.name] : [was.name], of: n.ride ? was.of : was.of, done: same ? n.step - 1 : was.of, from: ev && ev.kind === 'step' ? ev.from : was.step - 1 }; wait = 0; g.classList.add('sdwait'); }
        else if (!ev && !show && was.id === n.id && !was.can && n.can && !(told[n.id] > t - 120) && t - lastT > 10) { told[n.id] = t; ev = { kind: 'got', names: [n.name] }; wait = 0; }
        else if (!was.ride && was.id !== n.id && n.can) told[n.id] = t;  
      } else if (n && n.can && !was) told[n.id] = t; if (n) was = n; }
    if (ev && !show) { wait += dt; if (wait > 20) return clear(); const near = t - lastT < 10; if (ev.kind === 'step') goal().classList.toggle('sdwait', !near || !!busy()); if (near || busy() || document.body.classList.contains('menu')) { o.free = 0; if (near) wait -= dt; return; }   o.free = (o.free || 0) + dt; if (o.free < .35) return;
      const g = goal(), cs = getComputedStyle(g), r = g.getBoundingClientRect(); if (cs.display === 'none' || !r.width) return clear(); const N = ev.of, big = ev.kind === 'step';
      const nm = ev.names.length > 2 ? `${esc(ev.names[0])} and ${ev.names.length - 1} more` : ev.names.map(esc).join(' and ');
      box.className = ''; box.style.cssText = `left:${r.left}px;bottom:${innerHeight - r.bottom}px;font-size:${cs.fontSize};font-family:${cs.fontFamily};color:${cs.color}`;
      box.innerHTML = `<div><svg class="sdt" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.6" fill="#fff4dc"/>${TICK}</svg>${big ? `<b>${nm}</b>` : `Enough for: <b>${nm}</b>`}</div>` + (big && N > 1 ? `<div class="sdm">${Array.from({ length: N }, (_, i) => i < ev.done ? full(i >= ev.from) : none).join('')}</div>` : '');
      box.hidden = false; g.classList.add('sdwait'); void box.offsetWidth; box.classList.add('on'); show = 1e-3; lastT = t; note = 1; sfx('ding', 1, big ? .3 : .2); o.log.push({ t: +t.toFixed(1), ...ev, wait: +wait.toFixed(1) }); o.free = 0; }
    if (show) { show += dt; if (note && show > .17) { note = 0; sfx('ding', 1.5, ev && ev.kind === 'got' ? .18 : .26); } const L = ev && ev.kind === 'got' ? 1.7 : 2.4; if (state.panel) show = Math.max(show, L + .5); if (show > L) box.classList.add('off'); if (show > L + .45) { show = 0; box.hidden = true; clear(); } }
  });
  return o;
})();
