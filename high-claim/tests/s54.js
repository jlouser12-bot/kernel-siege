tap(0); run(.5); tap(0); run(2.5); const o = { err: [] }; window.addEventListener('error', e => o.err.push(e.message));
// find a spot just off the home island's edge, a little below the rim, facing in
const a = 1.1; let r = 20; while (main.local(Math.cos(a) * r, Math.sin(a) * r) > -100) r += .25; const ex = main.x + Math.cos(a) * (r + .5), ez = main.z + Math.sin(a) * (r + .5), top = main.at(main.x + Math.cos(a) * (r - .6), main.z + Math.sin(a) * (r - .6));
const tryIt = () => { hero.pos.set(ex, top - 1.2, ez); hero.vel.set(0, -1, 0); hero.grounded = false; state.camYaw = Math.atan2(Math.cos(a), Math.sin(a)); pad.axes[1] = -1; run(1.6); pad.axes[1] = 0; run(.4); const res = [hero.grounded, +(hero.pos.y - top).toFixed(1), +Math.hypot(hero.pos.x - ex, hero.pos.z - ez).toFixed(1)]; run(5); return res; };
o.rim = [+r.toFixed(1), +top.toFixed(1)]; o.without = tryIt(); state.falling = false; state.fade = 1; run(3);
S.up.f_climb = 1; computeStats(); o.with = tryIt();
// a normal jump on flat ground is unchanged
hero.pos.set(main.x + 2, main.at(main.x + 2, main.z + 14), main.z + 14); hero.grounded = true; hero.vel.set(0, 0, 0); run(.3); const y0 = hero.pos.y; B(0, 1); let top2 = 0; for (let i = 0; i < 50; i++) { run(.02); top2 = Math.max(top2, hero.pos.y - y0); } B(0, 0); run(1); o.jump = +top2.toFixed(2); o.pv = Preview.get('f_climb').length; return o;
