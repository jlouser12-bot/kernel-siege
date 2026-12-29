const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1;
for (const id of ['g_beacon1', 'g_beacon2', 'g_engine1', 'g_engine2', 'g_engine3', 'n_cable4', 'n_cable5']) S.up[id] = 1; computeStats(); run(.5); const out = { sink: ST.glideSink, sp: ST.glideSpeed };
const fly = (from, lx, lz, to, viaVent) => { hero.pos.set(from.x + lx, from.y + from.local(lx, lz) + .1, from.z + lz); hero.vel.set(0, 0, 0); hero.grounded = true; run(.3);
  let tx = to.x, tz = to.z; if (viaVent) { tx = viaVent.x; tz = viaVent.z; }
  const steer = () => { const dx = tx - hero.pos.x, dz = tz - hero.pos.z, a = Math.atan2(dx, dz) - state.camYaw - Math.PI; pad.axes[0] = -Math.sin(a) * -1; pad.axes[1] = -Math.cos(a); };
  state.camYaw = Math.atan2(hero.pos.x - tx, hero.pos.z - tz); steer(); run(.6); B(0, 1); run(.1); B(0, 0); run(.3); B(0, 1); run(.1); B(0, 0); run(.3); B(0, 1); let t = 0, top = -1e9, phase = viaVent ? 0 : 1;
  while (t < 40) { state.camYaw = Math.atan2(hero.pos.x - tx, hero.pos.z - tz); steer(); if (phase === 0 && Math.hypot(hero.pos.x - tx, hero.pos.z - tz) < 2) { pad.axes[0] = pad.axes[1] = 0; if (hero.pos.y > viaVent.y1 - 1.5) { phase = 1; tx = to.x; tz = to.z; } } run(.1); t += .1; top = Math.max(top, hero.pos.y); if (hero.grounded && t > 1.5) break; if (hero.pos.y < to.y - 30) break; }
  B(0, 0); pad.axes[0] = pad.axes[1] = 0; return { landed: hero.grounded && Math.hypot(hero.pos.x - to.x, hero.pos.z - to.z) < to.R + 1, y: +hero.pos.y.toFixed(1), top: +top.toFixed(1), t: +t.toFixed(1) }; };
const dir = (a, b, r) => { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); return [dx / d * r, dz / d * r]; };
out.hubToShelf = fly(crest1, ...dir(crest1, crest4, 9.5), crest4);
const v4 = vents[vents.length - 1], v1 = vents[vents.length - 2];
out.shelfToHub = fly(crest4, ...dir(crest4, crest1, 6), crest1, v4);
out.hubToStar = fly(crest1, ...dir(crest1, v1, 8), crest5, v1); out.v1 = [v1.x - crest1.x, v1.z - crest1.z, crest1.local(-3, -11), crest1.local(-3, -13)];
out.starToHub = fly(crest5, ...dir(crest5, crest1, 6.5), crest1);
out.chimeToShelf = fly(crest3, ...dir(crest3, crest4, 6.5), crest4);
out.errs = errs; return out;
