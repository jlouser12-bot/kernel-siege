const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt', 'base']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
state.auto = false; S.clock = .86; run(.2); const out = {};
for (const lv of [0, 3]) { setLevel(lv, 1); for (const m of [1, 0]) { window.SAFE_RUNG = m ? 0 : 8; for (let i = 0; i < 4; i++) renderFrame(); await shot('bm_' + lv + '_' + m); } }
setLevel(0, 1); window.SAFE_RUNG = 2; for (let i = 0; i < 4; i++) renderFrame(); await shot("bm_off"); window.SAFE_RUNG = 7; renderFrame(); renderFrame(); window.SAFE_RUNG = 0; renderFrame();
return { errs, calls: renderer.info.render.calls };
