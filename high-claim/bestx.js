/* bestx.js: one X, the right thing. Loads before game.js finishes a frame (it only needs `stations`, `hero`, `camera`, `mining`).
   X does what he is facing and came for: first what he looks at within reach, then the nearest. Skye and the cloud line go with
   him everywhere, so they only speak when he turns to them or when nothing else is there; a rock he faces keeps its own line and
   Skye's stands small beneath it. When two things are truly in reach the other one stands small beneath too, with the turn that gets it.
   Nothing is out of reach that was in reach before: turning to a thing always gets it.
   Switch: HELD.bestx, read once at load. 0 leaves nearestStation and the prompt as they were. */
const BESTX = window.BESTX = (() => {
  if (!(window.HELD && HELD.bestx)) return null;
  const LOW = { gpet: 1, cloudline: 1 }, LOOK = 1.7, KEEP = .5, X = { other: null, rock: false }; let cur = null, curT = 0, line = '', lineT = 0, want = '';
  const face = s => { const dx = s.x - hero.pos.x, dz = s.z - hero.pos.z, d = Math.hypot(dx, dz); return d < .5 ? 1 : (dx * Math.sin(hero.yaw) + dz * Math.cos(hero.yaw)) / d; };
  const near = d => .75 * clamp(1.6 - .65 * d);
  const faced = s => face(s) > (s === cur ? .62 : .8), asks = s => s.id !== 'gpet' || /^Feed/.test(s.prompt());
  /* beside any machine or post Skye is only offered when he stands close, straight ahead and in the picture: a press there must never spend ore by surprise */
  const pv = new T.Vector3(), truly = s => { if (s.id !== 'gpet') return faced(s); const d = Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z); if (face(s) < (s === cur ? .86 : .92) || d > Math.min(s.r, 2.6)) return false; pv.set(s.x, (s.y ?? hero.pos.y) + .4, s.z).project(camera); return Math.abs(pv.x) < .92 && Math.abs(pv.y) < .92 && pv.z < 1; };
  /* the machine the goal line names wins a tie */
  let goalAt = '', goalN = 0; const goal = () => { if (goalN-- <= 0) { goalN = 30; const e = document.getElementById('goal'), t = e && !e.hidden ? e.textContent : ''; goalAt = /at the workbench/i.test(t) ? 'bench' : /at the smelter/i.test(t) ? 'smelter' : /at the trade post/i.test(t) ? 'trade' : ''; } return goalAt; };
  X.pick = () => { const p = hero.pos, main = [], low = [], gy = hero.grounded ? p.y : groundAt(p.x, p.z, p.y + .5); /* a machine without a height of its own stands on the ground: it does not answer him in the air above it */ let close = false; goal();
    for (const s of stations) { const d = Math.hypot(s.x - p.x, s.z - p.z), r = s.r + (s === cur ? .35 : 0); if (!(d < r + 1.3)) continue; if (Math.abs((s.y ?? gy) - p.y) >= 3 || (s.hidden && s.hidden())) continue;
      if (d < r) (LOW[s.id] ? low : main).push({ s, v: d - LOOK * Math.max(face(s), near(d)) /* a step away is as good as facing it: he walked up to it */ - (s === cur ? KEEP : 0) - (goalAt && s.id === goalAt ? .4 : 0) }); else if (!LOW[s.id] && face(s) > .6) close = true; }
    main.sort((a, b) => a.v - b.v); low.sort((a, b) => a.v - b.v); X.other = null; X.rock = false;
    let best = main[0] && main[0].s, cl = low.find(q => q.s.id === 'cloudline'), l = cl && !/^(Cast|The drift)/.test(cl.s.prompt()) ? cl : low.find(q => q !== cl && faced(q.s)) || cl || low.find(q => asks(q.s)); const reel = l && l === cl && !/^(Cast|The drift)/.test(cl.s.prompt()); l = l && l.s;
    if (reel) best = l; /* a line that is out always comes first */
    else if (best) { const second = main[1] && main[1].s; if (l && truly(l) && face(best) < face(l) - .15) { X.other = best; best = l; } else X.other = second || null; /* Skye's own bubble says he is hungry: no second line for that at every machine */ }
    else if (l && (close ? truly(l) : true)) { best = l; X.rock = !!mining.target && !faced(l); const o = low.find(q => q.s !== l && asks(q.s)); X.other = o ? o.s : null; }
    /* the one he has keeps the line for a moment, so a walk past two things does not make it jump */
    const now = state.t * 1000, at0 = best && Math.hypot(best.x - p.x, best.z - p.z) < .6; if (best !== cur) { if (cur && best && !at0 && now - curT < 300 && (main.some(q => q.s === cur) || low.some(q => q.s === cur))) { X.other = LOW[best.id] ? null : best; X.rock = false; best = cur; } else curT = now; }
    return cur = best || null; };
  /* the small line beneath: what else is here, and which way to turn for it. It never changes more than about twice a second */
  const dir = new T.Vector3(), low1 = t => t.charAt(0).toLowerCase() + t.slice(1), short = s => s.id === 'gpet' ? low1(s.prompt().split(' a piece')[0].split(' behind')[0]) : s.name.replace(/^(?:The|An?) /, a => a.toLowerCase());
  X.small = () => { if (!cur || state.panel || state.zip || !state.play) return ''; if (X.rock) return `${state.pad ? 'X' : 'F'}  ${short(cur)}`; const o = X.other; if (!o) return '';
    camera.getWorldDirection(dir); const n = Math.hypot(dir.x, dir.z) || 1, dx = o.x - hero.pos.x, dz = o.z - hero.pos.z, d = Math.hypot(dx, dz) || 1, f = (dx * dir.x + dz * dir.z) / n / d, r = (dz * dir.x - dx * dir.z) / n / d;
    /* would turning alone get it? If he stands right at the first one, he has to take a step */
    const bx = cur.x - hero.pos.x, bz = cur.z - hero.pos.z, b = Math.hypot(bx, bz) || 1, turn = LOW[o.id] || LOW[cur.id] || d - LOOK < b - LOOK * Math.max((bx * dx + bz * dz) / b / d, near(b)) - KEEP;
    return `${turn ? 'turn' : 'step'} ${f > .75 ? 'forward' : f < -.75 ? 'back' : r > 0 ? 'right' : 'left'} ${o.id === 'gpet' ? 'to' : 'for'} ${short(o)}`; };
  document.head.insertAdjacentHTML('beforeend', '<style>#prompt[data-two]::after{content:attr(data-two);position:absolute;left:50%;top:calc(100% + .3em);transform:translateX(-50%);font-size:.74em;font-weight:600;background:#2a1f3dc0;border-radius:1.2em;padding:.25em 1em;white-space:pre}</style>');
  X.hud = () => { const e = document.getElementById('prompt'), now = performance.now(), t = e.classList.contains('on') ? X.small() : ''; if (t !== want) { want = t; lineT = now; } if (want !== line && now - lineT > (want ? 250 : 600)) { line = want; if (line) e.setAttribute('data-two', line); else e.removeAttribute('data-two'); } };
  return X;
})();
