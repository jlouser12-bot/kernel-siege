const r = {}; r.s0 = Sound.state(); r.same = actx === Sound.ctx; r.amb = ambient; r.oldLoop = tick.some(f => String(f).includes('next = now + 7'));
r.destIsGain = actx.destination instanceof GainNode;
state.play || start(); run(1); r.play = state.play;
await new Promise(q => setTimeout(q, 300)); try { await actx.resume(); } catch (e) { r.resErr = String(e); }
run(.5); r.s1 = Sound.state();
// count nodes made by a stretch of play
let made = 0; for (const k of ['createOscillator', 'createGain', 'createBufferSource']) { const f = actx[k].bind(actx); actx[k] = (...a) => { made++; return f(...a); }; }
const t0 = performance.now(); run(20); r.ms20s = Math.round(performance.now() - t0); r.made = made; r.s2 = Sound.state();
UI.open('pause'); let p = UI.build(); r.rows = p.rows.map(x => x.html + ' | ' + (x.right || '')).slice(0, 9);
const a = p.rows.find(x => x.html === 'Sound volume'), m = p.rows.find(x => x.html === 'Music volume');
a.left(); a.left(); r.vol = S.settings.vol; m.rightAct(); r.mv = S.settings.musicVol; m.act(); r.musicOff = S.settings.music; m.act(); r.musicOn = [S.settings.music, S.settings.musicVol];
for (let i = 0; i < 12; i++) UI.build().rows.find(x => x.html === 'Sound volume').left(); r.volMin = [S.settings.vol, S.settings.sound]; p = UI.build(); r.offText = p.rows.find(x => x.html === 'Sound volume').right; UI.build().rows.find(x => x.html === 'Sound volume').act(); r.back = [S.settings.vol, S.settings.sound];
await shot('a1_pause'); UI.close();
// sky lookup
const where = {}; for (const k of ['main', 'reef1', 'belt1', 'crest1', 'frost1', 'ruin1', 'ember1', 'quiet1']) { const i = ISLES[k]; hero.pos.set(i.x, i.y + 1, i.z); hero.grounded = true; run(0); Sound.state(); where[k] = null; }
return r;
