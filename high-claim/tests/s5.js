const o = {}; tap(0); run(.5); tap(0); run(2.5); put(17, -14);
const hop = (x, z) => { let jumped = 0; for (let i = 0; i < 600; i++) { const dx = x - hero.pos.x, dz = z - hero.pos.z, d = Math.hypot(dx, dz); const a = state.camYaw; pad.axes[0] = (dx * Math.cos(a) - dz * Math.sin(a)) / d; pad.axes[1] = (dx * Math.sin(a) + dz * Math.cos(a)) / d; B(4, 1);
  const ahead = groundAt(hero.pos.x + dx / d * 1.1, hero.pos.z + dz / d * 1.1, hero.pos.y + .5);
  if (hero.grounded && !jumped && ahead < hero.pos.y - 1.2) { B(0, 1); jumped = i; } if (jumped && i - jumped > 50) B(0, 0);
  advance(1 / 60); if (jumped && hero.grounded && i - jumped > 20) break; if (d < .8) break; } B(0, 0); pad.axes[0] = pad.axes[1] = 0; run(.5); };
o.steps = []; for (const s of steps) { hop(s.x, s.z); o.steps.push(Pos().concat(hero.grounded)); } hop(spire.x + 2, spire.z + 3); o.spire = Pos().concat(hero.grounded, S.stats.falls); o.stepsAt = steps.map(s => [s.x, +s.group.position.y.toFixed(1), s.z]);
return o;
