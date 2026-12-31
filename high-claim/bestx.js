 





const BESTX = window.BESTX = (() => {
  if (!(window.HELD && HELD.bestx)) return null;
  const LOW = { gpet: 1, cloudline: 1 }, LOOK = 1.7, KEEP = .5, X = { other: null, rock: false }; let cur = null, curT = 0, line = '', lineT = 0, want = '';
  const face = s => { const dx = s.x - hero.pos.x, dz = s.z - hero.pos.z, d = Math.hypot(dx, dz); return d < .5 ? 1 : (dx * Math.sin(hero.yaw) + dz * Math.cos(hero.yaw)) / d; };
  const near = d => .75 * clamp(1.6 - .65 * d);
  const faced = s => face(s) > (s === cur ? .62 : .8), asks = s => s.id !== 'gpet' || /^Feed/.test(s.prompt());
   
  const pv = new T.Vector3(), truly = s => { if (s.id !== 'gpet') return faced(s); const d = Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z); if (face(s) < (s === cur ? .86 : .92) || d > Math.min(s.r, 2.6)) return false; pv.set(s.x, (s.y ?? hero.pos.y) + .4, s.z).project(camera); return Math.abs(pv.x) < .92 && Math.abs(pv.y) < .92 && pv.z < 1; };
   
  let goalAt = '', goalN = 0; const goal = () => { if (goalN-- <= 0) { goalN = 30; const e = document.getElementById('goal'), t = e && !e.hidden ? e.textContent : ''; goalAt = /at the workbench/i.test(t) ? 'bench' : /at the smelter/i.test(t) ? 'smelter' : /at the trade post/i.test(t) ? 'trade' : ''; } return goalAt; };
  X.pick = () => { const p = hero.pos, main = [], low = [], gy = hero.grounded ? p.y : groundAt(p.x, p.z, p.y + .5);   let close = false; goal();
    for (const s of stations) { const dx = s.x - p.x, q = s.r + 1.7; if (dx > q || dx < -q) continue; const dz = s.z - p.z; if (dz > q || dz < -q) continue; const d = Math.hypot(dx, dz), r = s.r + (s === cur ? .35 : 0); if (!(d < r + 1.3)) continue; if (Math.abs((s.y ?? gy) - p.y) >= 3 || (s.hidden && s.hidden())) continue;
      if (d < r) (LOW[s.id] ? low : main).push({ s, v: d - LOOK * Math.max(face(s), near(d))   - (s === cur ? KEEP : 0) - (goalAt && s.id === goalAt ? .4 : 0) }); else if (!LOW[s.id] && face(s) > .6) close = true; }
    main.sort((a, b) => a.v - b.v); low.sort((a, b) => a.v - b.v); X.other = null; X.rock = false;
    let best = main[0] && main[0].s, cl = low.find(q => q.s.id === 'cloudline'), l = cl && !/^(Cast|The drift)/.test(cl.s.prompt()) ? cl : low.find(q => q !== cl && faced(q.s)) || cl || low.find(q => asks(q.s)); const reel = l && l === cl && !/^(Cast|The drift)/.test(cl.s.prompt()); l = l && l.s;
     
    if (l && l.id === 'gpet' && (best || !truly(l))) l = cl && !best ? cl.s : null;
    if (reel) best = l;  
    else if (best) { const second = main[1] && main[1].s; if (l && truly(l) && face(best) < face(l) - .15) { X.other = best; best = l; } else X.other = second || null;   }
    else if (l && (close ? truly(l) : true)) { best = l; X.rock = !!mining.target && !faced(l); const o = low.find(q => q.s !== l && asks(q.s)); X.other = o ? o.s : null; }
     
    const now = state.t * 1000, at0 = best && Math.hypot(best.x - p.x, best.z - p.z) < .6; if (best !== cur) { if (cur && best && !at0 && now - curT < 300 && !(cur.id === 'gpet' && (main.length || !truly(cur))) && (main.some(q => q.s === cur) || low.some(q => q.s === cur))) { X.other = LOW[best.id] ? null : best; X.rock = false; best = cur; } else curT = now; }
    return cur = best || null; };
   
  const dir = new T.Vector3(), low1 = t => t.charAt(0).toLowerCase() + t.slice(1), short = s => s.id === 'gpet' ? low1(s.prompt().split(' a piece')[0].split(' behind')[0]) : s.name.replace(/^(?:The|An?) /, a => a.toLowerCase());
  X.small = () => { if (!cur || state.panel || state.zip || !state.play) return ''; if (X.rock) return `${state.pad ? 'X' : 'F'}  ${short(cur)}`; const o = X.other; if (!o) return '';
    camera.getWorldDirection(dir); const n = Math.hypot(dir.x, dir.z) || 1, dx = o.x - hero.pos.x, dz = o.z - hero.pos.z, d = Math.hypot(dx, dz) || 1, f = (dx * dir.x + dz * dir.z) / n / d, r = (dz * dir.x - dx * dir.z) / n / d;
     
    const bx = cur.x - hero.pos.x, bz = cur.z - hero.pos.z, b = Math.hypot(bx, bz) || 1, turn = LOW[o.id] || LOW[cur.id] || d - LOOK < b - LOOK * Math.max((bx * dx + bz * dz) / b / d, near(b)) - KEEP;
    return `${turn ? 'turn' : 'step'} ${f > .75 ? 'forward' : f < -.75 ? 'back' : r > 0 ? 'right' : 'left'} ${o.id === 'gpet' ? 'to' : 'for'} ${short(o)}`; };
  document.head.insertAdjacentHTML('beforeend', '<style>#prompt[data-two]::after{content:attr(data-two);position:absolute;left:50%;top:calc(100% + .3em);transform:translateX(-50%);font-size:.74em;font-weight:600;background:#2a1f3dc0;border-radius:1.2em;padding:.25em 1em;white-space:pre}</style>');
  X.hud = () => { const e = document.getElementById('prompt'), now = performance.now(), t = e.classList.contains('on') ? X.small() : ''; if (t !== want) { want = t; lineT = now; } if (want !== line && now - lineT > (want ? 250 : 600)) { line = want; if (line) e.setAttribute('data-two', line); else e.removeAttribute('data-two'); } };
  return X;
})();
