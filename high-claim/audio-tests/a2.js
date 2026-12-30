const r = {}; state.play || start(); run(1); try { await actx.resume(); } catch (e) {} run(.2);
r.s = Sound.state(); r.isNew = !!sfx.old;
const kinds = ['step','hit','break','clink','blast','pick','drop','coin','ding','ui','zip','fanfare','deny','build','wings','wake','nonsense'];
for (const k of kinds) { Sound.play(k); await new Promise(q => setTimeout(q, 60)); } sfx('hit', 1.8); sfx('pick', .6); sfx('drop', .7); sfx('ding', 1, .2);
// cost of the per-frame part
const f = tick.find(q => String(q).includes('nextBar')); let t0 = performance.now(); for (let i = 0; i < 60000; i++) f(i / 60, 1 / 60); r.msPerFrame = +((performance.now() - t0) / 60000).toFixed(5);
t0 = performance.now(); for (let i = 0; i < 2000; i++) { Sound.play('hit'); } r.note = 'rate limit holds'; 
// mining for real with his save: any errors?
run(5); r.end = Sound.state(); return r;
