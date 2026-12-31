/* ---------- flaps.js: wingbeats, and the fire wings' launch ----------
   Josh, 2026-12-30 evening, by voice: "With the wings that I'm currently carrying, can you make it be an upgrade that I have
   to craft that after I do my double jumps, I get 2 or 3 wing flaps once my wings are extended? By using the right RT
   trigger." "But you can balance it the way you see is fit." And for the flame wings: "soar me up in the air with some
   fiery, cool animation, and they're pointed straight back towards my feet... it like catapults me into the air... pretty high."

   What it is. Two things to craft in the Air tab (a_flap1: two beats, a_flap2: three). With the wings out, RT beats them once:
   a real stroke, up and then hard down, and it lifts him FLAP.rise metres. The beats come back only when his feet are on the
   ground, so they add a fixed height to one flight and can never be chained into flying. With the fire wings worn, LB is a
   launch: the wings sweep back along his body to his feet, burn, and throw him FLAP.launch
   metres straight up, then snap open again.

   The launch has its own button (Josh, 23:58 ET: "make the flame wings launch on their own button... either RB or LB"): LB, once a
   flight, and it spends one beat, so the most height in a flight is what it was.
   Limits, all in step(): not in a dive, not in sinking air, not in an updraft (it already lifts), not on the griffin.
   RT is the pick. With the wings out he is in the air and cannot mine, so RT is free there; main.js asks flaps.hold() and
   leaves the pick alone while it is true. Keyboard: R. Touch: the mine button.

   Switch: window.HELD.flaps. Off: no catalog rows, no stat, no tick work, no writes to his save, the two hooks in main.js
   and the pose hooks in hero.js read zeros. Draws: nothing of its own. Effects are gkit's lumps and chips (already made at
   load), so no shader is built in play. No flash, no shake. Nothing is told by colour: the beats left are drawn as shapes. */
const FLAP = {
  rise: 2.5,        // metres one beat lifts him
  speed: 7.5,       // fastest climb in a beat, m/s
  gap: .42,         // seconds before the next beat can start
  windup: .09,      // the upstroke, before the lift comes
  launch: 12,       // metres the fire launch throws him
  launchSpeed: 19,  // fastest climb in the launch, m/s
  launchWind: .3,   // wings sweep back and the fire gathers, before he goes
  ups: [
    { id: 'a_flap1', track: 'air', name: 'Wingbeat harness', desc: 'A sprung harness across the shoulders that lets the wings do more than hold the air. With your wings out, press RT to beat them: each beat lifts you a little. Two beats a flight, and they come back when your feet touch the ground.', mats: { stormsilver: 12, frostwool: 10, cloudsteel: 4 }, needs: 'a_storm', fx: { flaps: 2 } },
    { id: 'a_flap2', track: 'air', name: 'Starmetal wing roots', desc: 'Cold-forged roots that take a harder pull. A third beat in every flight.', mats: { starmetal: 4, aurora: 10, glacier: 6 }, needs: 'a_flap1', fx: { flaps: 3 } },
  ],
  after: 'a_veil',
};
const flaps = (() => {
  const ON = !!(window.HELD && HELD.flaps);
  if (ON) { Object.assign(BASE_STATS, { flaps: 0 }); let at = UPGRADES.findIndex(x => x.id === FLAP.after); if (at < 0) at = UPGRADES.map(x => x.track).lastIndexOf('air'); FLAP.ups.forEach((u, i) => { if (!UPGRADES.some(x => x.id === u.id)) UPGRADES.splice(at + 1 + i, 0, u); }); }
  let left = 0, prev = false, prevL = false, shot = false, up = 0, kind = 0, cool = 0, st = -1, wind = 0, top = 0, hud = null, hudTx = '', pulse = 0, noise = null, told = 0, emit = 0;
  const owns = () => ON && typeof ST !== 'undefined' && ST && (ST.flaps || 0) > 0;
  const fire = () => (ST.emberWings || 0) > 0 && (S.plume || 'ember') === 'ember';
  const K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const cEmber = C('#ff8a3a'), cSun = C('#f2b85a'), cWhite = C('#fff1d0');
  /* the fire of the launch: one instanced mesh of solid flame tongues, made at load (so its shader is built on the title screen with the rest) and not drawn while none is alive */
  const NF = 110, fl = { m: null, a: [], n: 0 }, fm = new T.Matrix4(), fq = new T.Quaternion(), fs = V3(), fp = V3(), fc = new T.Color(), fAx = V3(0, 1, 0), cHot = C('#fff4c8'), cMid = C('#ffb030'), cRed = C('#e2411c'), cDark = C('#7a1a2c');
  if (ON) { const g = new T.OctahedronGeometry(.5, 0); g.scale(1, 2.1, 1); g.translate(0, -.35, 0); fl.m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), NF); fl.m.setColorAt(0, fc.set('#ffffff')); fl.m.count = 0; fl.m.visible = false; fl.m.frustumCulled = false; fl.m.userData.keep = 1; scene.add(fl.m); for (let i = 0; i < NF; i++) fl.a.push({ t: 1, life: 0, p: V3(), v: V3(), s: 0, r: 0 }); }
  function flame(x, y, z, vx, vy, vz, s, life) { if (!fl.m) return; const o = fl.a[fl.n = (fl.n + 1) % NF]; o.t = 0; o.life = life; o.p.set(x, y, z); o.v.set(vx, vy, vz); o.s = s; o.r = Math.random() * 6.283; }
  function flames(dt) { if (!fl.m) return; let n = 0; for (const o of fl.a) { if (o.t >= o.life) continue; o.t += dt; const k = o.t / o.life; if (k >= 1) continue; o.p.addScaledVector(o.v, dt); o.v.multiplyScalar(Math.exp(-1.6 * dt)); const sz = o.s * (k < .15 ? k / .15 : 1 - smooth(.15, 1, k)); fs.set(sz, sz * (1 + .6 * (1 - k)), sz); fq.setFromAxisAngle(fAx, o.r + o.t * 5); fl.m.setMatrixAt(n, fm.compose(o.p, fq, fs)); fc.copy(k < .3 ? cHot : k < .6 ? cMid : k < .85 ? cRed : cDark); if (k < .3) fc.lerp(cMid, k / .3); else if (k < .6) fc.lerp(cRed, (k - .3) / .3); else if (k < .85) fc.lerp(cDark, (k - .6) / .25); fl.m.setColorAt(n, fc); n++; }
    fl.m.count = n; fl.m.visible = n > 0; if (n) { fl.m.instanceMatrix.needsUpdate = true; fl.m.instanceColor.needsUpdate = true; } }
  /* sound: air pushed down by a wing is a short breath of noise that falls in pitch; the launch is a longer one that rises, over a low note */
  function whoosh(big) {
    try { if (!S || !S.settings.sound || typeof actx === 'undefined' || !actx || actx.state !== 'running') return; const vol = (S.settings.vol === undefined ? 10 : S.settings.vol) / 10; if (vol <= 0) return;
      if (!noise) { noise = actx.createBuffer(1, actx.sampleRate * 1.2 | 0, actx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const t = actx.currentTime, src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), len = big ? 1.1 : .34; src.buffer = noise; f.type = 'bandpass'; f.Q.value = big ? .9 : 1.3;
      if (big) { f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1500, t + .5); f.frequency.exponentialRampToValueAtTime(500, t + len); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.3 * vol, t + .16); g.gain.exponentialRampToValueAtTime(.001, t + len);
        const o = actx.createOscillator(), og = actx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(150, t + .55); og.gain.setValueAtTime(.001, t); og.gain.exponentialRampToValueAtTime(.16 * vol, t + .12); og.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(og); og.connect(actx.destination); o.start(t); o.stop(t + .95); }
      else { f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(240, t + len); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.24 * vol, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + len); }
      src.connect(f); f.connect(g); g.connect(actx.destination); src.start(t); src.stop(t + len + .05); } catch (e) { }
  }
  /* the air a beat throws down: a ring of small cloud lumps pushed out and down from under each wing */
  function gust(p) { const k = K(); if (!k) return; const sy = Math.sin(hero.yaw), cy = Math.cos(hero.yaw); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, s = i % 2 ? 1 : -1, ox = cy * s * 1.5, oz = -sy * s * 1.5; k.puff(p.x + ox + Math.sin(a) * .5, p.y + .9, p.z + oz + Math.cos(a) * .5, .5 + (i % 3) * .14, .7 + (i % 4) * .08, Math.sin(a) * 3 + hero.vel.x * .5, -5 - (i % 3), Math.cos(a) * 3 + hero.vel.z * .5); } }
  function step(dt, pad, gl, stoop, vent, lane, free) {
    if (!owns()) return;
    const p = hero.pos, v = hero.vel, max = ST.flaps | 0;
    if (hero.grounded) { left = max; up = 0; kind = 0; wind = 0; shot = false; if (told === 1) told = 2; }
    cool -= dt; pulse = Math.max(0, pulse - dt);
    const m = !!(free && !state.ride && (pad?.mine || keys.has('KeyR') || touch.mine)), hit0 = m && !prev, ml = !!(free && !state.ride && fire() && (pad?.lb || keys.has('KeyT'))), hitL = ml && !prevL, hit = hit0 || hitL; prev = m; prevL = ml; /* LB with the fire wings out is the launch: once a flight, and it takes the place of one beat. LB only runs on the ground and sinks the barge, so in the air with the wings out it is free; RB is the charge blast */
    if (hit && !hero.grounded && hero.glide > .5 && hero.wantGlide && cool <= 0 && up <= 0 && wind <= 0) {
      if (stoop || lane || vent) pulse = .5;
      else if (left > 0 && !(hitL && shot)) { left--; const big = hitL; if (big) shot = true; kind = big ? 2 : 1; up = big ? FLAP.launch : FLAP.rise; wind = big ? FLAP.launchWind : FLAP.windup; cool = big ? 1.2 : FLAP.gap; st = 0; top = p.y; whoosh(big); pullUp = 0;
        S.stats.flaps = (S.stats.flaps || 0) + 1; if (big) S.stats.fireLaunches = (S.stats.fireLaunches || 0) + 1; Save.dirty = true; }
      else { pulse = .5; sfx('pick', .35, .25); }
    }
    if (st >= 0) st += dt;
    if (up > 0 || wind > 0) {
      if (lane || hero.grounded || !hero.wantGlide || stoop) { up = 0; wind = 0; }
      else if (wind > 0) { wind -= dt; v.y = lerp(v.y, kind === 2 ? -1.2 : Math.min(v.y, -.4), 1 - Math.exp(-12 * dt)); /* he sinks a touch as the wings lift, like a bird gathering itself */
        if (wind <= 0) { hero.squashV = kind === 2 ? 5 : 2.6; if (kind === 2) { const k = K(); if (k) { k.burst(p.x, p.y + .2, p.z, cEmber, 16, 5, .16, -1); k.burst(p.x, p.y + .2, p.z, cSun, 10, 3, .12, -2); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 3.5 + (i % 3) * 1.6; flame(p.x + Math.sin(a) * .4, p.y + .1, p.z + Math.cos(a) * .4, Math.sin(a) * r, -1 - (i % 4), Math.cos(a) * r, .5 + (i % 3) * .14, .5 + (i % 5) * .06); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.puff(p.x + Math.sin(a) * .5, p.y, p.z + Math.cos(a) * .5, .5, .8, Math.sin(a) * 3.2, -1.5, Math.cos(a) * 3.2); } } } else gust(p); } }
      else { const big = kind === 2, vT = big ? clamp(up * 3.2 + 2, 2, FLAP.launchSpeed) : clamp(up * 6 + 1.5, 1.5, FLAP.speed); v.y = lerp(v.y, vT, 1 - Math.exp(-(big ? 10 : 16) * dt)); up -= Math.max(v.y, 0) * dt; glideTop = Math.max(glideTop, p.y + v.y * dt + .3);
        if (big) { const dr = Math.exp(-2.2 * dt); v.x *= dr; v.z *= dr; glideS = Math.max(glideS * dr, ST.glideSpeed * .35); /* straight up: the launch trades his forward speed for height */
          const k = K(); emit += dt; while (emit > .016) { emit -= .016; const a = Math.random() * 6.283, r = .15 + Math.random() * .45, ws = Math.random() < .5 ? 1 : -1, wx = Math.cos(hero.yaw) * ws * .45, wz = -Math.sin(hero.yaw) * ws * .45; flame(p.x + wx + Math.sin(a) * r * .5, p.y - .2 - Math.random() * .5, p.z + wz + Math.cos(a) * r * .5, Math.sin(a) * 1.3, v.y * (.25 + Math.random() * .45) - 2, Math.cos(a) * 1.3, .5 + Math.random() * .5, .4 + Math.random() * .35); if (k && Math.random() < .5) k.spark(p.x + Math.sin(a) * r, p.y - .1, p.z + Math.cos(a) * r, Math.random() < .3 ? cWhite : Math.random() < .5 ? cSun : cEmber, .13 + Math.random() * .12, .3 + Math.random() * .22, Math.sin(a) * 1.2, -v.y * .35 - 2, Math.cos(a) * 1.2, 2); } }
        if (up <= 0) up = 0; }
    }
    if (!S.seen.flaps && hero.glide > .9 && told !== 1) { told = 1; S.seen.flaps = 1; Save.dirty = true; toast(state.pad ? `Wings out. Press RT to beat them: ${max === 2 ? 'two' : 'three'} beats in a flight, and they come back when you land.` : `Wings out. Press R to beat them: ${max === 2 ? 'two' : 'three'} beats in a flight, and they come back when you land.`, 8000); }
    if (!S.seen.fireLaunch && fire() && hero.glide > .9 && told !== 1) { S.seen.fireLaunch = 1; Save.dirty = true; toast(`The flame wings can launch you. With your wings out, press ${state.pad ? 'LB' : 'T'}: once a flight, straight up. It uses one of your beats.`, 8000); }
  }
  /* the pose, read by hero.js: flapZ lifts and drives the wing roots, flapTip the outer wing a beat behind, soar sweeps the wings back along an upright body */
  const stroke = t => t < 0 ? 0 : t < .09 ? .62 * smooth(0, .09, t) : t < .26 ? lerp(.62, -.85, smooth(.09, .26, t)) : t < .6 ? -.85 * (1 - smooth(.26, .6, t)) : 0;
  function pose(t, dt) {
    if (!ON) return; flames(dt); const f = kind === 1 && st >= 0 && st < .65;
    hero.flapZ = f ? stroke(st) : 0; hero.flapTip = f ? stroke(st - .05) * 1.25 : 0; if (st > 1.6) st = -1;
    const want = kind === 2 && (wind > 0 || up > 1.4) ? 1 : 0; hero.soar = lerp(hero.soar || 0, want, 1 - Math.exp(-(want ? 13 : 6) * dt)); if (hero.soar < .002) hero.soar = 0;
    /* the beats left, as shapes: a filled bar for each one he still has, an empty one for each used, and a point for the launch */
    const show = owns() && state.play && !state.panel && !hero.grounded && (hero.glide > .3 || left < (ST.flaps | 0)), max = ST ? ST.flaps | 0 : 0; let tx = '';
    if (show) { const fl = fire(); for (let i = 0; i < max; i++) tx += i < left ? '▰' : '▱'; tx = `Wingbeats ${tx.split('').join(' ')} · ${left ? (state.pad ? 'RT' : 'R') + (fl && !shot ? (state.pad ? ' · ▲ Launch LB' : ' · ▲ Launch T') : '') : 'land to get them back'}`; }
    if (!hud && show) { hud = document.createElement('div'); hud.id = 'flapHud'; hud.style.cssText = 'font-size:.85em;background:#2a1f3dc0;border-radius:1em;padding:.25em .8em;margin-top:.3em;width:max-content;transition:transform .12s'; const h = document.getElementById('hud'); if (h) h.appendChild(hud); }
    if (hud) { if (tx !== hudTx) { hudTx = tx; hud.textContent = tx; hud.hidden = !tx; } hud.style.transform = pulse > 0 ? `translateX(${Math.sin(pulse * 40) * 3}px)` : ''; }
  }
  if (ON) tick.push(pose);
  return { on: ON, step, owns, rising: () => ON && (up > 0 || wind > 0), hold: () => owns() && !hero.grounded && hero.glide > .5, left: () => left, info: () => ({ left, up, kind, wind, st, top }) };
})();
