// no shoulder perch past hatchling size
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 4, mark: 3, grow: 150, grow2: 54, stage: 1, perch: 1, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 1e9, told: {} };
const G = griffin, modes = new Set(), watch = s => { for (let i = 0; i < s * 10; i++) { run(.1); modes.add(G.mode); } };
try {
for (const st of [1, 2, 3]) { S.griffin.stage = st; G.relook(); hero.pos.set(3, groundAt(3, 6, 30), 6); hero.grounded = true; run(2); modes.clear();
  const c0 = typeof cold !== 'undefined' ? cold : null; if (c0) c0.on = true; watch(4); pad.axes[1] = -1; B(4, 1); watch(3); pad.axes[1] = 0; B(4, 0); watch(4); if (c0) c0.on = false;
  log.push('stage ' + st + ' in the cold, standing, running, stopping: modes ' + [...modes].join(',') + ' | cold flag found ' + !!c0 + ' | on him: ' + modes.has('ride')); }
S.griffin.stage = 0; S.griffin.grow = 60; G.relook(); run(2); modes.clear(); pad.axes[1] = -1; B(4, 1); watch(3.5); pad.axes[1] = 0; B(4, 0); log.push('hatchling running: modes ' + [...modes].join(','));
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[1] = 0; return { errs, log };
