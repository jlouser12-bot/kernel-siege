// a bot that chains stoops and pull-outs for a minute, trying to gain height
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; const o = { best: {} };
for (const [dive, rest] of [[.6, 1.5], [1.2, 2.5], [2, 4], [.3, .6]]) { hero.pos.set(140, 200, 140); hero.vel.set(0, 0, 0); hero.grounded = false; state.camPitch = -.3; run(.2); B(0, 1); run(.05); B(0, 0); run(.05); B(0, 1); run(2); const y0 = hero.pos.y; let top = -1e9, t = 0, x0 = hero.pos.x, z0 = hero.pos.z; (pad.axes[0] = [0, -1][0], pad.axes[1] = [0, -1][1]);
  while (t < 40) { B(7, 1); run(dive); B(7, 0); const ys = hero.pos.y; for (let i = 0; i < rest * 10; i++) { run(.1); top = Math.max(top, hero.pos.y - ys); } t += dive + rest; }
  o.best[dive] = { regainAfterDive: +top.toFixed(2), net: +(hero.pos.y - y0).toFixed(1), plainSinkWouldBe: +(-ST.glideSink * t).toFixed(1) }; B(0, 0); run(.3); }
o.errs = errs; return o;
