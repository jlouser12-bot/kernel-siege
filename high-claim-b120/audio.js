// audio.js: sound start-up, volume, wind and the music. Owned by the sound thread. Loads after ui.js (and qol.js), before main.js.
// It edits no other file. It takes over three things that live in game.js, all without touching it:
//   1. the sound context `actx` is made here, early, and everything any file sends to `actx.destination` passes through one volume and a soft limiter;
//   2. the old wind inside sfx() is switched off (ambient = true) and replaced by the wind below, and by machines he hears when he is near them;
//   3. the old 7 second chord loop is taken off the tick list and replaced by the music below.
// Save: only S.settings.vol and S.settings.musicVol (0 to 10) are added; S.settings.sound and S.settings.music keep their old meaning.
const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const VOL0 = 7, MUS0 = 6, curve = (v, d) => v <= 0 ? 0 : Math.pow(v / d, 1.7); // the default step is exactly the old loudness

  /* ---------- the skies ---------- */
  // ch: chords, low to high, as note numbers (60 is middle C); the lowest note is also played an octave down as the bass.
  // mel: the notes the lead may play. lead: bell, pluck, glass or flute. bar: seconds per chord. dens: lead notes per chord, on average.
  const SKIES = [
    { name: 'home isles', pad: 'sine', lead: 'pluck', bar: 13, dens: 1.5, ch: [[50, 57, 64, 66], [43, 55, 62, 66, 71], [47, 57, 62, 66], [45, 57, 61, 64]], mel: [69, 71, 74, 76, 78, 81, 83] },
    { name: 'canyon reefs', pad: 'triangle', lead: 'pluck', bar: 12, dens: 1.7, ch: [[43, 55, 62, 67, 71], [41, 53, 60, 65, 69], [48, 55, 64, 67], [50, 57, 65, 69]], mel: [67, 69, 71, 74, 76, 79, 81] },
    { name: 'storm belt', pad: 'triangle', lead: 'bell', bar: 15, dens: 1.1, ch: [[40, 52, 59, 62, 66], [45, 57, 61, 64], [47, 57, 62, 66], [43, 55, 59, 62, 66]], mel: [64, 67, 69, 71, 74, 76, 79] },
    { name: 'crystal heights', pad: 'sine', lead: 'glass', bar: 14, dens: 1.8, ch: [[41, 53, 60, 64, 71], [41, 55, 62, 67, 71], [45, 57, 60, 64, 71], [48, 55, 59, 64, 67]], mel: [76, 79, 81, 83, 84, 88, 91] },
    { name: 'frost crown', pad: 'sine', lead: 'bell', bar: 18, dens: .9, ch: [[45, 57, 64, 71], [41, 53, 60, 64, 69], [43, 55, 62, 69], [40, 52, 59, 64, 67]], mel: [76, 79, 81, 83, 84, 88] },
    { name: 'old houses', pad: 'sine', lead: 'flute', bar: 16, dens: 1.1, ch: [[38, 50, 57, 64, 65], [34, 46, 57, 62, 65], [43, 55, 58, 62, 65], [45, 57, 62, 64]], mel: [62, 64, 65, 69, 70, 74, 76] },
    { name: 'ember sky', pad: 'triangle', lead: 'bell', bar: 15, dens: 1.2, ch: [[42, 54, 57, 61, 68], [38, 50, 57, 61, 66], [40, 52, 56, 59, 64], [37, 49, 56, 59, 64]], mel: [61, 64, 66, 68, 69, 73, 76] },
    { name: 'quiet sky', pad: 'sine', lead: 'glass', bar: 20, dens: .6, ch: [[36, 48, 55, 62, 67], [41, 53, 60, 67], [33, 45, 52, 64], [43, 55, 62, 69]], mel: [72, 74, 79, 84, 86] },
  ];
  // The top sky once the engine is wound: the same place, warmer, with the home isles' chords coming back into it.
  const WOUND = { name: 'quiet sky, wound', pad: 'sine', lead: 'glass', bar: 17, dens: 1.1, ch: [[38, 50, 57, 64, 66], [43, 55, 62, 66, 71], [47, 54, 62, 66, 69], [45, 52, 57, 61, 64]], mel: [69, 74, 76, 78, 81, 83, 86] };
  // The ending: written out note by note, once in the game. Each line is one chord: [seconds, chord, tune as [second, note, seconds held]].
  const ENDING = [
    [9, [36, 48, 55, 62], [[3, 79, 5]]],
    [9, [41, 53, 60, 64], [[1, 76, 3], [4, 79, 4]]],
    [9, [45, 57, 60, 64], [[1, 81, 3], [4, 79, 2], [6, 76, 3]]],
    [10, [43, 55, 59, 62], [[1, 74, 5], [6, 71, 3.5]]],
    [8, [38, 50, 57, 64, 66], [[0, 69, 2], [2, 74, 2], [4, 78, 4]]],
    [8, [43, 55, 62, 66, 71], [[0, 79, 2], [2, 78, 2], [4, 74, 4]]],
    [8, [47, 54, 62, 66], [[0, 71, 2], [2, 74, 2], [4, 78, 2], [6, 81, 2]]],
    [8, [45, 57, 61, 64], [[0, 81, 3], [3, 79, 1], [4, 76, 4]]],
    [8, [38, 50, 57, 62, 66], [[0, 69, 2], [2, 74, 2], [4, 78, 2], [6, 83, 2]]],
    [8, [43, 55, 62, 66, 71], [[0, 86, 3], [3, 83, 1], [4, 81, 4]]],
    [8, [40, 52, 59, 62, 67], [[0, 79, 2], [2, 78, 2], [4, 76, 2], [6, 74, 2]]],
    [9, [45, 57, 62, 64], [[0, 76, 4], [4, 73, 4.5]]],
    [12, [38, 50, 57, 62, 66], [[0, 74, 6], [5, 81, 3], [7, 86, 5]]],
  ];
  const PREFIX = [['reef', 1], ['belt', 2], ['crest', 3], ['frost', 4], ['ruin', 5], ['ember', 6], ['quiet', 7], ['far', 7]];
  let sky = 0;
  // Which sky he stands in, by the nearest island's name (heights alone would be wrong: some roads dip far below their sky). Only while on the ground.
  function findSky() {
    if (typeof ISLES === 'undefined' || typeof hero === 'undefined' || !hero.grounded) return sky;
    let best = null, bd = 1e9; const p = hero.pos;
    for (const k in ISLES) { const i = ISLES[k]; if (!i || i.x === undefined) continue; const d = Math.max(0, Math.hypot(p.x - i.x, p.z - i.z) - (i.R || 8)) + Math.abs(p.y - i.y) * .5; if (d < bd) { bd = d; best = k; } }
    if (best) { sky = 0; for (const [pre, n] of PREFIX) if (best.startsWith(pre)) { sky = n; break; } }
    return sky;
  }
  const nightAmt = () => { const c = (typeof S !== 'undefined' && S) ? S.clock : .3; return c > .8 && c < .97 ? Math.min(1, (c - .8) / .04, (.97 - c) / .03) : 0; };

  /* ---------- one chord's worth of music, written onto any context (the live one or an offline one for tests) ---------- */
  // Returns nothing; every node it makes stops by itself.
  function writeBar(ac, out, t, sk, step, night, lastNote) {
    const ch = sk.ch[step % sk.ch.length], L = sk.bar, tail = 5;
    const padV = .034 * (night ? .85 : 1);
    const voice = (m, v, type, det) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = mtof(m); o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + L * .42); g.gain.setValueAtTime(v, t + L * .8); g.gain.linearRampToValueAtTime(0, t + L + tail); o.connect(g); g.connect(out.pad); o.start(t); o.stop(t + L + tail + .1); };
    voice(ch[0] - (ch[0] > 44 ? 12 : 0), padV * 1.5, 'sine', 0); // bass
    for (let i = 1; i < ch.length; i++) { const v = padV * (sk.pad === 'triangle' ? .86 : 1) * (i === ch.length - 1 ? .7 : 1); voice(ch[i], v, sk.pad, -4); voice(ch[i], v, sk.pad, 5); }
    // the lead: a few unhurried notes, small steps, never two close together
    let n = Math.floor(sk.dens * (night ? .5 : 1) + Math.random()), at = rnd(1.5, 4), idx = lastNote;
    if (step % 8 === 7) n = 0; // every eighth chord the lead rests
    while (n-- > 0 && at < L - 1) {
      idx = Math.max(0, Math.min(sk.mel.length - 1, idx + pick([-2, -1, -1, 1, 1, 2]))); const f = mtof(sk.mel[idx] - (night && sk.mel[idx] > 76 ? 12 : 0)), s = t + at, v = rnd(.035, .055);
      const part = (mult, vol, len, type = 'sine', att = .008) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f * mult; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + att); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g); g.connect(out.lead); o.start(s); o.stop(s + len + .05); return o; };
      if (sk.lead === 'bell') { part(1, v, 4.2); part(2.003, v * .22, 2.4); part(3.01, v * .06, 1.2); }
      else if (sk.lead === 'pluck') { part(1, v * .8, 2.4, 'triangle'); part(2, v * .18, 1.1); }
      else if (sk.lead === 'glass') { part(1, v * .9, 5); part(2.76, v * .09, 1.8); part(.5, v * .25, 3.5); }
      else { const o = part(1, v * 1.1, 3.2, 'sine', .35), lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 4.6; lg.gain.value = f * .004; lf.connect(lg); lg.connect(o.frequency); lf.start(s); lf.stop(s + 3.3); part(2, v * .1, 2.2, 'sine', .4); }
      at += pick([1.5, 3, 3, 4.5, 6]);
    }
    return idx;
  }
  // One chord of the ending. The first third is bare; from the fifth chord a soft second voice joins an octave under the tune.
  function writeEnding(ac, out, t, i) {
    const [L, ch, tune] = ENDING[i], n = ENDING.length, full = i < 4 ? .75 : i > n - 2 ? .8 : 1;
    const v = (m, lv, s, len, type, att, rel, to, det = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = mtof(m); o.detune.value = det; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(lv, s + att); g.gain.setValueAtTime(lv, Math.max(s + att, s + len - rel)); g.gain.linearRampToValueAtTime(0, s + len); o.connect(g); g.connect(to); o.start(s); o.stop(s + len + .05); };
    v(ch[0] - (ch[0] > 44 ? 12 : 0), .037 * full, t, L + 3, 'sine', 2.2, 3.5, out.pad);
    ch.slice(1).forEach(m => { v(m, .021 * full, t, L + 3, 'triangle', 2.5, 4, out.pad, -4); v(m, .021 * full, t, L + 3, 'sine', 2.5, 4, out.pad, 5); });
    for (const [at, m, len] of tune) { const s = t + at + .05, ring = (mult, lv, d) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = mtof(m) * mult; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(lv, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g); g.connect(out.lead); o.start(s); o.stop(s + d + .05); };
      ring(1, .05, 3 + len * .4); ring(2.003, .01, 2); if (i > 3) v(m - 12, .02, s, len + .5, 'triangle', .3, .6, out.lead); }
    return L;
  }
  // The music's own little mixer: soft top cut, a quiet echo for space. Returns the two inputs.
  function musicChain(ac, dest) {
    const pad = ac.createGain(), lead = ac.createGain(), tone = ac.createBiquadFilter(), d = ac.createDelay(1), fb = ac.createGain(), df = ac.createBiquadFilter(), wet = ac.createGain();
    tone.type = 'lowpass'; tone.frequency.value = 1500; tone.Q.value = .3; pad.connect(tone); tone.connect(dest);
    lead.connect(dest); lead.connect(d); d.delayTime.value = .47; df.type = 'lowpass'; df.frequency.value = 1700; d.connect(df); df.connect(fb); fb.gain.value = .42; fb.connect(d); df.connect(wet); wet.gain.value = .5; wet.connect(dest);
    return { pad, lead, tone };
  }

  /* ---------- the live side ---------- */
  let ctx = null, limiter, sfxBus, musBus, chain, started = false, nextBar = 0, step = 0, lastNote = 3, restUntil = 0, wind = null, slow = 0, wasGlide = false, endStep = -1, ends = -1;
  let hidden = false; // the game is in the background: silent, so the wind does not go on behind another app
  const st = () => (typeof S !== 'undefined' && S) ? S.settings : null;
  const vol = () => { const s = st(); return hidden || !s || s.sound === false ? 0 : s.vol === undefined ? VOL0 : s.vol; };
  const musVol = () => { const s = st(); return !s || s.music === false ? 0 : s.musicVol === undefined ? MUS0 : s.musicVol; };
  let soft = -1, setTo = ''; const wanted = () => vol() + '/' + musVol();
  function applyVolume(fast) {
    if (!ctx) return; const t = ctx.currentTime, k = vol() > 0 && (soft < 0 || t - soft < 4) ? 1.5 : fast ? .03 : .25; setTo = wanted(); if (soft < 0 && started && vol() > 0) soft = t;
    sfxBus.gain.setTargetAtTime(curve(vol(), VOL0), t, k); musBus.gain.setTargetAtTime(vol() > 0 ? curve(vol(), VOL0) * curve(musVol(), MUS0) * .63 : 0, t, k);
  }
  function make() {
    try {
      ctx = new AC({ latencyHint: 'interactive' });
      const real = ctx.destination; limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -9; limiter.knee.value = 9; limiter.ratio.value = 8; limiter.attack.value = .004; limiter.release.value = .2; const trim = ctx.createGain(); trim.gain.value = .85; limiter.connect(trim); trim.connect(real); /* the limiter adds a little gain of its own; this keeps hard hits off the ceiling */
      sfxBus = ctx.createGain(); sfxBus.connect(limiter); musBus = ctx.createGain(); musBus.gain.value = 0; musBus.connect(limiter);
      Object.defineProperty(ctx, 'destination', { value: sfxBus, configurable: true }); // every other file's sound now passes the volume and the limiter
      chain = musicChain(ctx, musBus);
      actx = ctx; ambient = true; // game.js: use this context, and do not start the old wind
      ctx.addEventListener('statechange', () => { if (ctx.state === 'running' && !started) begin(); });
      if (ctx.state === 'running') begin();
    } catch (e) { ctx = null; console.error('audio', e); }
  }
  // The browser only lets sound start from a real press (pointer, touch or key; a controller button does not count). Try on every kind of press.
  const wake = () => { if (ctx && ctx.state !== 'running' && vol() > 0) { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => { }); } catch { } } };
  for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup']) addEventListener(ev, wake, { capture: true, passive: true });
  addEventListener('visibilitychange', () => { hidden = !!document.hidden; applyVolume(true); if (!hidden) wake(); }); addEventListener('focus', wake); addEventListener('pageshow', wake);

  /* ---------- machines: each is a slice of the one wind noise (and sometimes a low note), shaped and beating at its own pace, heard only near it ---------- */
  // kind: [filter, pitch of the noise, sharpness, loudness, beats a second, depth of the beat 0 to 1, low note or 0, its loudness]
  const VOICES = {
    drill: ['lowpass', 260, .7, .17, 1.273, .75, 47, .02],   // turning and thumping; 1.273 is the pace of its shaft
    belt: ['bandpass', 1500, 1.1, .7, 4.5, .6, 0, 0],       // slats ticking over rollers
    barge: ['lowpass', 420, .8, .22, .64, .9, 0, 0],        // slow wingbeats
    water: ['bandpass', 1250, .5, .5, .23, .2, 0, 0],       // the home stream
    engine: ['lowpass', 200, .7, .16, .5, .5, 55, .035],     // something large, turning
    furnace: ['lowpass', 300, .7, .13, .7, .3, 58, .022],
    ship: ['lowpass', 210, .8, .2, 3.1, .55, 73, .014],      // HELD.heard from here down: the merchant ship's two propellers
    melt: ['bandpass', 620, .9, .34, 7.3, .45, 0, 0],        // metal running into the mould
    haul: ['bandpass', 430, 2.6, .5, 2.4, .8, 82, .02],      // a loaded rope going over a wheel
    line: ['bandpass', 760, 3, .5, 11, .22, 110, .02],       // the wheel singing on the cable he rides
    skim: ['bandpass', 1050, .45, .3, .8, .3, 0, 0],         // cloud running past under him
  };
  const machines = []; let furnaceAt = null;
  // where() gives { x, y, z } or null, on() says whether it is running. Any file may add one: Sound.machine('belt', where, on, 12).
  function machine(kind, where, on, range = 14, level = 1, quick = .35) { const m = { kind, where, on, range, level, quick, now: 0 }; if (!VOICES[kind]) return null; machines.push(m); if (wind) build(m); return m; }
  function build(m) {
    const [type, f, q, lv, rate, depth, low, lowLv] = VOICES[m.kind], fl = ctx.createBiquadFilter(), n = ctx.createGain(), beat = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); m.g = ctx.createGain(); m.g.gain.value = 0; m.pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    fl.type = type; fl.frequency.value = f; fl.Q.value = q; n.gain.value = lv; beat.gain.value = 1 - depth / 2; l.frequency.value = rate; lg.gain.value = depth / 2; l.connect(lg); lg.connect(beat.gain); l.start();
    wind.src.connect(fl); fl.connect(n); n.connect(beat); if (low) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'triangle'; o.frequency.value = low; og.gain.value = lowLv; o.connect(og); og.connect(beat); o.start(); }
    beat.connect(m.g); if (m.pan) { m.g.connect(m.pan); m.pan.connect(sfxBus); } else m.g.connect(sfxBus);
  }
  const near = (p, range) => { const d = Math.hypot(hero.pos.x - p.x, hero.pos.z - p.z, (hero.pos.y - (p.y || 0)) * 1.3); return d < range ? Math.pow(1 - d / range, 1.6) : 0; };
  // left or right of where he looks; never fully to one side
  const side = p => { if (typeof camera === 'undefined' || !camera.matrixWorld) return 0; const e = camera.matrixWorld.elements, dx = p.x - hero.pos.x, dz = p.z - hero.pos.z, d = Math.hypot(dx, dz); return d < 1.5 ? 0 : Math.max(-.6, Math.min(.6, (dx * e[0] + dz * e[2]) / d * .6 * Math.min(1, d / 5))); };
  function machineLevels(now) {
    for (const m of machines) { if (!m.g) continue; let v = 0, p = null; try { const on = m.on(); p = on ? m.where() : null; if (p) v = near(p, m.range) * m.level * (typeof on === 'number' ? on : 1) * (state.play ? 1 : .5); } /* on() may answer with a number: how strongly */ catch (e) { v = 0; }
      if (v === 0 && m.now === 0) continue; m.g.gain.setTargetAtTime(v, now, m.quick); m.now = v; if (p && m.pan) m.pan.pan.setTargetAtTime(side(p), now, .2); }
  }
  machine('drill', () => ({ x: main.x - 9, z: main.z - 12, y: main.y + 1 }), () => typeof main !== 'undefined' && ST.drill && S.drill && drillHeld() < DRILL.cap, 15);
  machine('furnace', () => (furnaceAt = furnaceAt || stations.find(s => s.id === 'smelter')), () => typeof stations !== 'undefined' && ST.smelter !== 0 && S.smelt && S.smelt.length > 0, 16);
  machine('water', () => ({ x: POND.x - 4.5, z: POND.z, y: POND.y }), () => typeof POND !== 'undefined', 15, .55);
  machine('barge', () => skiff.grp.position, () => typeof skiff !== 'undefined' && ST.skiff && S.barge && (S.barge.mode === 'out' || S.barge.mode === 'back') && !(S.barge.hold > 0), 26);
  // the nearest running belt speaks for all of them
  machine('belt', () => { let best = null, bd = 1e9; for (const k in yard.built) { const b = yard.built[k]; if (!(b.run > .3)) continue; const c = b.sndMid || (b.sndMid = b.curve.getPointAt(.5)), d = Math.hypot(c.x - hero.pos.x, c.z - hero.pos.z); if (d < bd) { bd = d; best = c; } } return best; }, () => typeof yard !== 'undefined' && yard.built, 11, .5);
  // the great engine in the top sky: it only ticks at first, and unevenly; with each part he fits it turns more smoothly
  machine('engine', () => ({ x: quiet1.x, z: quiet1.z - 1.5, y: quiet1.y + 3 }), () => typeof quiet1 !== 'undefined' && ST.anchor >= 2, 34);
  let tickAt = 0, tock = 0;
  function engineTicks(now) {
    if (typeof quiet1 === 'undefined' || (ST.anchor | 0) >= 3 || now < tickAt || Math.abs(hero.pos.y - quiet1.y) > 40) return; const v = near({ x: quiet1.x, z: quiet1.z - 1.5, y: quiet1.y + 3 }, 34); if (v <= 0) return;
    tock ^= 1; tickAt = now + (ST.anchor >= 1 ? 1.5 : rnd(1.1, 2.9)); play('tick', tock ? 1 : .84, v * (ST.anchor >= 1 ? .8 : 1));
  }

  function begin() {
    started = true; const t = ctx.currentTime; sfxBus.gain.value = 0;
    // wind: one stretch of soft noise, looped with its ends blended, heard twice: a low body and a thin rush that follows his speed through the air
    const sr = ctx.sampleRate, n = Math.floor(sr * 5), b = ctx.createBuffer(1, n, sr), a = b.getChannelData(0), X = 6000; let last = 0;
    for (let i = 0; i < n; i++) { last = last * .985 + (Math.random() * 2 - 1) * .015; a[i] = last * 6; }
    for (let i = 0; i < X; i++) { const k = i / X; a[i] = a[i] * k + a[n - X + i] * (1 - k); }
    const src = ctx.createBufferSource(), lo = ctx.createBiquadFilter(), g = ctx.createGain(), hi = ctx.createBiquadFilter(), hg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    src.buffer = b; src.loop = true; src.loopEnd = (n - X) / sr; lo.type = 'lowpass'; lo.frequency.value = 520; g.gain.value = 0; g.gain.setTargetAtTime(.06, t, 1.5);
    hi.type = 'bandpass'; hi.frequency.value = 900; hi.Q.value = .6; hg.gain.value = 0; lfo.frequency.value = .09; lg.gain.value = .025;
    lfo.connect(lg); lg.connect(g.gain); src.connect(lo); lo.connect(g); g.connect(sfxBus); src.connect(hi); hi.connect(hg); hg.connect(sfxBus); src.start(); lfo.start();
    wind = { lo, g, hi, hg, src }; machines.forEach(build);
    applyVolume(true); nextBar = t + 1.5;
  }

  /* ---------- the small sounds (replaces sfx() from game.js; same call, same names, plus 'deny' and 'build' which used to be silent) ---------- */
  let noiseBuf = null; const lastAt = {};
  // Measured (tests/mix.js): the music sits near -20 LUFS, and these used to be 11 to 32 below it, so a television would have swallowed them. The last three were too loud.
  const LIFT = { hit: .66, break: .6, blast: .75, step: 5.6, ui: 2.8, pick: 2, clink: 2.1, drop: 1.6, deny: 2, wings: 2.8, zip: 1.4, build: 1.4, bar: 1.2, coin: 1.4, roadend: .58, still: .62, stage: .75, project: .85, sightold: .8, sightbirds: .7, sightlights: .7, v_small: 1.12, v_tool: .97, v_wings: .86, v_machine: 1.35, v_kit: 1.42, v_skye: 1.85, v_find: 1.08, v_step: 1.08, v_great: .9, m_move: 2.2, m_pick: 1.1, m_no: 1.4,
    n_snow: .6, n_board: .85, n_stone: .95, n_flump: .6, n_winch: 2.6, n_net: .9, n_creak: 2, n_tip: 2.6, n_quench: .22, n_straw: .9, n_breath: .6, n_knock: 1, n_split: .5, n_cloud: .6, n_lamp: 1.1, n_door: 1 };
  const TIRE = { pick: .16, drop: .14, clink: .12, hit: .03, break: .05 }, tired = {}; // the same sound again and again sinks back, and comes up again after a few quiet seconds
  const EVEN = /^(v_|m_|ui|ding|deny|stage|project|roadend|still|sight)/;
  function worn(kind, t) { let m = EVEN.test(kind) ? 1 : rnd(.86, 1.12); const w = TIRE[kind]; if (w) { const q = tired[kind] || (tired[kind] = { n: 0, t }); q.n *= Math.exp(-Math.max(0, t - q.t) / 2.5); q.t = t; m /= 1 + w * q.n; q.n++; } return m; }
  const ringing = []; // the long sounds still in the air, so a skipped moment can let them go
  const GAP = { wings: 1, still: 4, bar: 2.6, roadend: 4, stage: 1, project: 4, sightold: 20, sightbirds: 5, sightlights: 20 }, OWN = new Set(['hit', 'clink', 'pick', 'drop', 'ding', 'ui', 'zip', 'bar', 'tick', 'v_skye']); if (window.HELD && window.HELD.voices) GAP.m_no = .2; // OWN: these place the pitch themselves
  /* ---------- VOICES (HELD.voices): big things do not sound like small things. One 'fanfare' was asked for in 94 places; here it is sorted into
     small (two soft notes), made or earned (a short phrase by kind) and great (the old fanfare, now in the key of the sky he stands in). ---------- */
  const VOX = !!(window.HELD && window.HELD.voices);
  const KEYS = [[62, 1], [67, 1], [64, 0], [60, 1], [57, 0], [62, 0], [54, 0], [60, 1]]; // the home note and major or minor of each sky's music above
  const keyNow = () => { const n = findSky(); return n === 7 && typeof S !== 'undefined' && S.seen && S.seen.summit ? [62, 1] : KEYS[n] || KEYS[0]; };
  const RANK = { v_small: 1, v_tool: 2, v_wings: 2, v_machine: 2, v_kit: 2, v_skye: 2, v_find: 2, v_step: 2, stage: 2, v_great: 3, project: 3, roadend: 4 }; // the greater one wins
  const LASTS = { v_small: .55, v_tool: 1.3, v_wings: 1.5, v_machine: 1.4, v_kit: .7, v_skye: 1.45, v_find: 1, v_step: 1.5, stage: 1, v_great: 1.7, project: 2.2, roadend: 3.5 }; // how long each keeps the floor; its last ring may go on under the next
  let floor = null; // the one that is sounding: { rank, until, out }
  /* ---------- HEARD (HELD.heard): tonight's new things have their own small voices, each where it happens. This half is the placing and the limit;
     the voices are the n_ cases in play(), and heardTick() further down listens to the other files, so they need no lines of their own. ---------- */
  const NEW = !!(window.HELD && window.HELD.heard) && VOX, ON = []; let place = 0; // ON: when each sound now in the air ends
  const LEN = { step: .08, ui: .06, tick: .3, pick: .1, clink: .12, hit: .2, drop: .13, coin: .3, break: .4, blast: .55, zip: .9, n_snow: .15, n_board: .1, n_stone: .07, n_winch: .05, n_breath: 3, n_door: 1.2, n_quench: .75, n_cloud: .8 };
  // Never more than eight small sounds at once. Only the new ones ever wait; whatever the game already said is still said.
  function busy(kind) { const t = ctx.currentTime; for (let i = ON.length - 1; i >= 0; i--) if (ON[i] <= t) ON.splice(i, 1); if (ON.length >= 8 && kind[1] === '_' && kind[0] === 'n') return true; ON.push(t + (LEN[kind] || .5)); return false; }
  // Sound.at(kind, { x, y, z }, pitch, loudness, range): fades with distance, a little to the side it is on. Any file may call it.
  function at(kind, p, pitch = 1, v = 1, range = 18) { if (!p || !ctx || typeof hero === 'undefined') return; const k = near(p, range) * v * (state.panel ? .5 : 1); if (k < .03) return; place = side(p); try { play(kind, pitch, k); } finally { place = 0; } }
  function play(kind, pitch = 1, v = 1) {
    if (v <= .01 || !ctx || vol() <= 0) return; if (ctx.state !== 'running') { wake(); return; } if (!started) begin();
    if (NEW && busy(kind)) return;
    const t = ctx.currentTime; if (kind === 'wake') return; const rank = VOX ? RANK[kind] | 0 : 0; if (rank && floor && t < floor.until && rank < floor.rank) return; const key = kind + Math.round(pitch * 20); // chords (the same sound at several pitches at once) are allowed, the very same sound twice in one instant is not
    if (t - (lastAt[key] ?? -9) < (GAP[kind] || .045)) return; lastAt[key] = t; const P = OWN.has(kind) ? 1 : pitch;
    const out = ctx.createGain(); out.gain.value = v * (LIFT[kind] || 1) * worn(kind, t); if (place && ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.value = place; out.connect(s); s.connect(sfxBus); } else out.connect(sfxBus); if (rank) { if (floor && t < floor.end) floor.out.gain.setTargetAtTime(0, t, .05); floor = { rank, kind, out, until: t + LASTS[kind], end: t + 6 }; } if (kind === 'roadend' || kind === 'still') { ringing.length = 0; ringing.push(out); } const j = rnd(.96, 1.04);
    // tone(start pitch, seconds, shape, loudness, delay, slide to, attack)
    const tone = (f, d, type = 'sine', lv = .1, at = 0, slide = 1, att = .004) => { const o = ctx.createOscillator(), g = ctx.createGain(); f *= P; o.type = type; o.frequency.setValueAtTime(f, t + at); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(lv, t + at + att); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + d + .03); };
    // noise(seconds, loudness, filter kind, pitch, delay, slide to): a slice of the one shared noise buffer, so nothing is allocated per sound
    const noise = (d, lv, type, f, at = 0, slide = 1, q = .8) => { const sr = ctx.sampleRate; if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, sr * 2, sr); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
      const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); f *= P; n.buffer = noiseBuf; if (VOX) g.gain.value = 0; /* or its first sample slips out at full strength: a click on some hits and not on others */ fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t + at); if (slide !== 1) fl.frequency.exponentialRampToValueAtTime(f * slide, t + at + d); g.gain.setValueAtTime(lv, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); n.connect(fl); fl.connect(g); g.connect(out); n.start(t + at, Math.random() * 1.5, d + .05); };
    const K = () => { const [r, maj] = keyNow(); return [n => mtof(r + n), maj ? 4 : 3]; };
    // breath(delay, seconds, loudness, from, to): air that swells and falls, where noise() only falls
    const breath = (at, d, lv, f0, f1) => { noise(.001, .0001, 'bandpass', 400); const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; fl.type = 'bandpass'; fl.Q.value = .8; fl.frequency.setValueAtTime(f0, t + at); fl.frequency.exponentialRampToValueAtTime(f1, t + at + d * .5); fl.frequency.exponentialRampToValueAtTime(f0, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(lv, t + at + d * .4); g.gain.linearRampToValueAtTime(.0001, t + at + d); n.connect(fl); fl.connect(g); g.connect(out); n.start(t + at, Math.random(), d + .05); };
    switch (kind) {
      case 'step': noise(.06, .2, 'bandpass', rnd(230, 380), 0, .7, 1.1); break;
      case 'dig': noise(.05, .3, 'bandpass', rnd(620, 820), 0, .6, .8); noise(.2, .42, 'lowpass', rnd(300, 380), .02, .45); tone(96, .13, 'triangle', .13, .01, .6); for (let i = 0; i < 3; i++) noise(.045, .07, 'bandpass', rnd(900, 1900), .1 + i * rnd(.04, .08), .8, 1.6); break; // blade into earth: the bite, the weight, crumbs falling back
      case 'slump': noise(.7, .22, 'lowpass', 420, 0, .5); for (let i = 0; i < 7; i++) noise(.05, .06, 'bandpass', rnd(600, 1600), .06 + i * rnd(.05, .09), .7, 1.5); break; // a bank of earth sliding in
      case 'hit': { // pick on rock: the chip, the ring of the steel, the weight behind it. Better picks ring a little lower and fuller; crystal (pitch 1.8) sings.
        const tier = Math.min(1, (typeof ST !== 'undefined' && ST.pickPower ? Math.log2(Math.max(1, ST.pickPower)) : 0) / 6), glass = pitch > 1.4, r = (glass ? 2500 : (1750 - tier * 420) * Math.sqrt(pitch)) * j;
        noise(.045, .42, 'highpass', glass ? 3200 : 1900); noise(.11, .3, 'bandpass', 700 * j, 0, .5);
        tone(r, glass ? .5 : .13 + tier * .08, 'sine', glass ? .05 : .06); tone(r * 1.52, glass ? .24 : .07, 'sine', glass ? .017 : .03); if (glass) tone(r * 2.24, .14, 'sine', .009);
        tone(170 - tier * 35, .09, 'triangle', .13 + tier * .05, 0, .55); break; }
      case 'break': noise(.4, .5, 'lowpass', 1800, 0, .18); noise(.08, .3, 'highpass', 2200); tone(105, .26, 'triangle', .17, 0, .5); for (let i = 0; i < 3; i++) noise(.05, .13, 'bandpass', rnd(500, 1300), rnd(.1, .38), .7, 2); break;
      case 'clink': tone(2150 * j * pitch, .1, 'sine', .04); tone(3260 * j * pitch, .06, 'sine', .022); break;
      case 'blast': noise(.55, .7, 'lowpass', 900, 0, .12); tone(88, .45, 'triangle', .22, 0, .4); tone(640, .12, 'sine', .05, 0, .3); break;
      case 'pick': if (pitch < .9) { noise(.13, .12, 'bandpass', 500 * pitch * 2, 0, 1.9, .7); tone(300 * pitch, .1, 'sine', .05, 0, 1.5); } // used for jumps and hops: a soft push of air
        else { tone(540 * j * pitch, .09, 'sine', .09, 0, 1.6); tone(1080 * j * pitch, .05, 'sine', .025, .03); noise(.03, .07, 'bandpass', 900); } break; // a piece into the pack
      case 'drop': tone(190 * pitch, .11, 'triangle', .13, 0, .6); noise(.09, .24, 'lowpass', 520 * pitch, 0, .5); break;
      case 'coin': tone(1250, .1, 'sine', .07); tone(1660, .22, 'sine', .07, .07); tone(3320, .1, 'sine', .015, .07); break;
      case 'ding': tone(880 * pitch, .55, 'sine', .08); tone(1763 * pitch, .3, 'sine', .022); tone(440 * pitch, .3, 'sine', .03); break;
      case 'ui': tone(520 * pitch, .045, 'sine', .045, 0, 1, .006); break;
      case 'zip': { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150 * pitch, t); o.frequency.exponentialRampToValueAtTime(330 * pitch, t + .9); f.type = 'lowpass'; f.frequency.value = 1100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.045, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .9); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + .95); noise(.8, .08, 'bandpass', 900, 0, 2.2, 1.5); break; }
      case 'fanfare': [523.3, 659.3, 784, 1046.5].forEach((f, i) => { tone(f, .5 + i * .12, 'triangle', .075, i * .11); tone(f * 2, .3, 'sine', .018, i * .11); }); tone(261.6, 1.1, 'sine', .05, .33, 1, .05); break;
      case 'deny': tone(233, .1, 'sine', .07, 0, .94, .008); tone(196, .16, 'sine', .07, .1, .92, .008); break;
      case 'build': noise(.07, .3, 'lowpass', 700, 0, .5); tone(150, .1, 'triangle', .14, 0, .6); tone(660, .16, 'sine', .055, .07); tone(990, .32, 'sine', .055, .16); break;
      case 'bar': noise(.5, .1, 'bandpass', 2600, 0, .35, .6); noise(.3, .12, 'lowpass', 420, .05, .6); tone(784, .7, 'sine', .07, .34); tone(1571, .35, 'sine', .018, .34); tone(392, .4, 'sine', .03, .34); break; // metal running into the mould, then the bar rings
      case 'tick': noise(.03, .12, 'bandpass', 1500 * pitch, 0, 1, 3); tone(330 * pitch, .16, 'triangle', .06, 0, .9); tone(98 * pitch, .3, 'sine', .09, .01, .8); break; // the great engine
      case 'stage': { const n = [0, 4, 7, 9, 12]; noise(.12, .3, 'lowpass', 600, 0, .5); tone(131, .3, 'triangle', .15, 0, .6); [0, 1, 2].forEach(i => tone(392 * Math.pow(2, n[i] / 12), .9, 'sine', .06, .12 + i * .12)); break; } // a part of a big home project goes in; pitch it up a little per stage
      case 'project': noise(.2, .35, 'lowpass', 500, 0, .5); tone(98, .7, 'triangle', .17, 0, .6); [392, 493.9, 587.3, 784, 987.8].forEach((f, i) => { tone(f, 1.4 + i * .2, 'triangle', .055, .15 + i * .14); tone(f * 2, .8, 'sine', .014, .15 + i * .14); }); tone(196, 2.6, 'sine', .06, .7, 1, .3); break; // the whole project stands
      case 'roadend': { const c = SKIES[findSky()].ch[0], up = [c[1], c[2], c[3], c[2] + 12, c[3] + 12].map(mtof); // the end of a long road: a deep bell in the key of that sky, then its own chord opening slowly upward
        tone(mtof(c[1] - 12), 4.5, 'sine', .15, 0, 1, .02); tone(mtof(c[1]) * 2.4, 1.6, 'sine', .02, 0); noise(.5, .16, 'lowpass', 240, 0, .5);
        up.forEach((f, i) => { tone(f, 3.4 - i * .2, 'triangle', .05, .5 + i * .42, 1, .05); tone(f * 2.003, 1.8, 'sine', .014, .5 + i * .42); }); break; }
      case 'still': { const c = SKIES[findSky()].ch[0]; tone(mtof(c[1]), 5, 'sine', .07, 0, 1, .8); [c[2], c[3], c[2] + 12].map(mtof).forEach((f, i) => { tone(f, 4 - i * .3, 'triangle', .045, .4 + i * .7, 1, .12); tone(f * 2.003, 2, 'sine', .01, .4 + i * .7); }); break; } // a quiet moment
      case 'sightold': { const f = mtof(SKIES[findSky()].ch[0][1]); tone(f, 3.4, 'sine', .11, 0, .84, 1.1); tone(f * 1.5, 2.6, 'sine', .045, .15, .84, 1.0); noise(3, .05, 'lowpass', 300, 0, .6); tone(f * .84, 3.8, 'sine', .09, 3.2, 1.12, 1.3); tone(f * 1.26, 3, 'sine', .035, 3.4, 1.12, 1.2); break; } // the old turtle: two long low breaths, in the key of that sky
      case 'sightbirds': for (let i = 0; i < 5; i++) { const at = [0, .34, .95, 1.22, 1.9][i], f = [620, 700, 590, 660, 545][i] * j; tone(f, .3, 'triangle', .04, at, 1.1, .05); tone(f * 2.01, .22, 'sine', .016, at + .02, 1.12, .05); tone(f * .5, .28, 'sine', .02, at, 1.08, .05); } break; // cranes calling to each other, soft and far off
      case 'sightlights': { const c = SKIES[findSky()].ch[0]; [c[3], c[2], c[1] + 12, c[3] + 12, c[2] + 12].map(mtof).forEach((f, i) => { tone(f, 3.2, 'sine', .035, i * .55, 1, .35); tone(f * 2.004, 1.8, 'sine', .009, i * .55 + .05, 1, .3); }); break; } // the river of lights: five slow glass notes
      // the families: f(n) is n half steps over the sky's home note, th its third
      case 'v_small': { const [f] = K(); tone(f(12), .3, 'sine', .062, 0, 1, .012); tone(f(19), .5, 'sine', .055, .15, 1, .012); tone(f(24), .3, 'sine', .009, 0); break; } // two soft notes
      case 'v_tool': { const [f] = K(); [[12, 0, .3, .5], [12, .15, .35, .6], [19, .33, 1.3, 1]].forEach(([n, at, d, a]) => { noise(.028, .09 * a, 'highpass', 3000, at); tone(f(n), d, 'sine', .062 * a, at, 1, .002); tone(f(n) * 2.76, d * .55, 'sine', .026 * a, at, 1, .002); tone(f(n) * 5.4, d * .22, 'sine', .01 * a, at, 1, .002); }); tone(120, .07, 'triangle', .07, .33, .6); break; } // hammer on steel: two light, one that rings
      case 'v_wings': { const [f, th] = K(); [[0, .5], [.5, .75]].forEach(([at, d], i) => { breath(at, d, .1 + i * .04, 420, 1500); }); [[7, 0, .7], [12, .3, .7], [12 + th, .62, 1.1]].forEach(([n, at, d]) => { tone(f(n), d, 'sine', .055, at, 1, .13); tone(f(n) * 2, d * .7, 'sine', .008, at, 1, .16); }); break; } // two breaths of air, and three notes that run into each other
      case 'v_machine': { const [f] = K(); [[0, 1], [.2, .8]].forEach(([at, a]) => { noise(.07, .34 * a, 'lowpass', 750, at, .5); tone(104, .12, 'triangle', .17 * a, at, .6); tone(f(7) * 1.41, .06, 'sine', .016 * a, at, .9, .002); }); for (let i = 0; i < 4; i++) { const at = .42 + i * .21, a = 1 - i * .16; tone(f(-12), .3, 'triangle', .085 * a, at, 1, .07); tone(f(0), .3, 'triangle', .05 * a, at, 1, .07); tone(f(7), .3, 'sine', .03 * a, at, 1, .07); } tone(f(12), .8, 'sine', .035, .63, 1, .05); break; } // clunk, clunk, then it runs
      case 'v_kit': { const [f, th] = K(); noise(.022, .3, 'bandpass', 1900, 0, .8, 2); noise(.03, .34, 'bandpass', 1100, .09, .7, 2); [12, 12 + th, 19].forEach((n, i) => { tone(f(n), .3 + i * .12, 'triangle', .062, .17 + i * .085, 1, .003); tone(f(n) * 2, .14, 'sine', .014, .17 + i * .085, 1, .003); }); break; } // a buckle, and a quick plucked run
      case 'v_skye': { const [f, th] = K(), o = pitch < .9 ? -12 : 0; [[19, 24, .13, .34], [24, 24 + th, .14, .54], [24 + th, 31, .2, .74], [31, 30.6, .4, .94]].forEach(([a, b, d, at]) => { tone(f(a + o), d, 'sine', .05, at, Math.pow(2, (b - a) / 12), d * .3); tone(f(a + o) * 2, d * .8, 'sine', .006, at, Math.pow(2, (b - a) / 12), d * .3); }); break; } // his own whistle, sliding up and held; lower once he is grown. It starts after the trill he usually gives at the same moment
      case 'v_find': { const [f, th] = K(); noise(.16, .2, 'lowpass', 520, 0, .6); tone(140, .1, 'triangle', .1, .02, .7); [12, 19, 12 + th, 24].forEach((n, i) => { tone(f(n), .55, 'sine', .055, .16 + i * .11, 1, .006); tone(f(n) * 2.76, .2, 'sine', .007, .16 + i * .11, 1, .004); }); for (let i = 0; i < 3; i++) tone(f(31 + [5, 0, -7][i]), .16, 'sine', .009, .64 + i * .08, 1, .004); break; } // a lid, then something glinting in it
      case 'v_step': { const [f] = K(); [[0, 1], [.24, .75]].forEach(([at, a]) => { noise(.13, .3 * a, 'lowpass', 420, at, .5); tone(88, .2, 'triangle', .17 * a, at, .6); }); tone(f(0), 1.3, 'triangle', .04, .42, 1, .25); tone(f(7), 1.25, 'sine', .045, .52, 1, .25); tone(f(12), 1.2, 'sine', .05, .66, 1, .22); break; } // stone settles twice and the way opens
      case 'v_great': { const [f, th] = K(); [12, 12 + th, 19, 24].forEach((n, i) => { tone(f(n), .5 + i * .12, 'triangle', .072, i * .11); tone(f(n) * 2, .3, 'sine', .017, i * .11); }); tone(f(0), 1.3, 'sine', .05, .33, 1, .05); [12, 12 + th, 19].forEach(n => tone(f(n), 2.2, 'sine', .017, .5, 1, .3)); break; } // the old fanfare, in the key of the sky, with its chord left hanging
      case 'm_move': noise(.014, .2, 'bandpass', 2300, 0, .8, 1.4); break; // a dry tick
      case 'm_pick': noise(.03, .2, 'lowpass', 620, 0, .6); tone(392, .075, 'triangle', .05, 0, .82, .003); tone(196, .09, 'sine', .07, 0, .85, .003); break; // a warm knock
      case 'm_no': { const [f] = K(); tone(f(-5), .2, 'sine', .085, 0, 1, .014); tone(f(7), .12, 'sine', .012, 0, 1, .014); break; } // one soft low note
      case 'wings': noise(.24, .16, 'bandpass', 380, 0, 3.2, .7); noise(.1, .07, 'lowpass', 300, .05); break; // wings snapping open
      // HELD.heard: the new things of this night. Short, low and dry, so that none of them sits where the music's tune is; the pitch asked for bends them all.
      case 'n_snow': noise(.075, .55, 'bandpass', rnd(900, 1150), 0, .6, .9); noise(.09, .5, 'bandpass', rnd(1500, 1900), .045, .55, 1.3); noise(.1, .5, 'lowpass', 260, .01, .6); break; // a boot pressing snow together: two grains and a soft weight
      case 'n_board': noise(.03, .5, 'bandpass', rnd(480, 600), 0, .7, 1.6); tone(rnd(128, 150), .1, 'triangle', .17, 0, .72); tone(rnd(300, 340), .045, 'sine', .05, 0, .8); break; // a plank with air under it
      case 'n_stone': noise(.028, .6, 'bandpass', rnd(1150, 1500), 0, .75, 1.3); noise(.06, .5, 'lowpass', 330, 0, .6); break; // a heel on stone
      case 'n_flump': noise(.3, .85, 'lowpass', 420, 0, .4); breath(.02, .42, .22, 700, 1300); break; // landing in snow
      case 'n_winch': noise(.018, .3, 'bandpass', 1500, 0, .8, 3); tone(410 * j, .035, 'triangle', .05, 0, .8, .002); break; // one tooth of a ratchet
      case 'n_net': breath(0, .5, .16, 380, 900); for (let i = 0; i < 4; i++) noise(.04, .2, 'bandpass', rnd(500, 800), .1 + i * .085, .7, 3); break; // ropes drawn together
      case 'n_creak': { let at = 0; for (let i = 0; i < 6; i++) { const f = (170 + i * 11) * j; tone(f, .05, 'triangle', .055, at, 1.07, .008); noise(.035, .13, 'bandpass', f * 3.1, at, 1.1, 5); at += .05 + .02 * Math.sin(i * 1.3) + rnd(0, .012); } break; } // a rope or a beam taking weight: small slips, not a howl
      case 'n_tip': tone(520 * j, .16, 'sine', .028, 0, 1.16, .03); tone(781 * j, .13, 'sine', .012, .03, 1.16, .03); noise(.05, .2, 'bandpass', 620, .16, .7, 2); break; // the crane arm on its pin
      case 'n_quench': noise(.75, .3, 'highpass', 2600, 0, .8, .5); noise(.4, .3, 'bandpass', 900, .02, .5); break; // hot metal meets damp sand
      case 'n_straw': for (let i = 0; i < 5; i++) noise(.05, .22, 'bandpass', rnd(1700, 2900), i * rnd(.045, .075), .7, 1.2); breath(0, .3, .1, 900, 1700); break;
      case 'n_breath': breath(0, 1.25, .15, 260, 420); breath(1.55, 1.5, .11, 330, 230); break; // in, and out: he is asleep
      case 'n_knock': noise(.05, .4, 'lowpass', 600, 0, .5); tone(112, .15, 'triangle', .19, 0, .7); tone(231, .06, 'sine', .05, 0, .8); break; // weight set down on wood
      case 'n_split': noise(.02, .5, 'highpass', 2800); noise(.03, .3, 'bandpass', 2100, .055, .8, 2); for (let i = 0; i < 5; i++) tone((1320 + i * 330) * rnd(.95, 1.05), .16 + i * .03, 'sine', .026 - i * .003, .03 + i * .042, 1, .003); break; // a crystal letting go: the crack, then the small pieces
      case 'n_cloud': breath(0, .8, .3, 420, 760); noise(.4, .12, 'lowpass', 380, .1, .6); break; // into a cloud, or out of it
      case 'n_lamp': noise(.02, .2, 'bandpass', 2400, 0, .8, 2); breath(.03, .26, .1, 500, 900); tone(587, .7, 'sine', .035, .07, 1, .05); tone(880, .45, 'sine', .01, .09, 1, .05); break; // a wick catching
      case 'n_door': { let at = 0; for (let i = 0; i < 9; i++) { const f = (98 + i * 5) * j; tone(f, .075, 'triangle', .07, at, 1.05, .01); noise(.05, .12, 'bandpass', f * 4, at, 1, 5); at += .07 + rnd(0, .02); } tone(74, .32, 'triangle', .2, at + .12, .75, .006); noise(.12, .4, 'lowpass', 420, at + .12, .5); break; } // heavy leaves on old hinges, and the stop
    }
  }

  // Every long road's end sets one of these in the save, in the same breath as it asks for the fanfare. Counting them tells a road's end from an ordinary "made" fanfare.
  const ROADS = ['bell', 'cap', 'anvil', 'loom', 'boil', 'jaw', 'waterstair', 'sleeper', 'orrery', 'plumb', 'railway', 'glassworks', 'slag', 'farLight'];
  if (window.HELD && window.HELD.voices) ROADS.push('rayRun', 'reedChannel', 'salvageRoad', 'vineRoad');
  const roadEnds = () => { let n = 0; if (typeof S !== 'undefined' && S && S.stats) for (const k of ROADS) if (S.stats[k]) n++; return n; };
  // Lets the music fall silent for a moment and come back by itself. What is already sounding fades with it.
  function hush(secs) { if (!ctx || !started || endStep >= 0) return; const now = ctx.currentTime; for (const g of [chain.pad.gain, chain.lead.gain]) { g.cancelScheduledValues(now); g.setTargetAtTime(0, now, .5); g.setTargetAtTime(1, now + secs, .4); } restUntil = now + secs; nextBar = now + secs; }
  // The ending may be asked for by its panel, by its moment, or by both; it begins once.
  let finaleAt = -999;
  function finale() { const now = ctx.currentTime; if (endStep >= 0 || now - finaleAt < 150) return; finaleAt = now; if (musVol() > 0) { hush(4.5); restUntil = 0; nextBar = now + 4.5; endStep = 0; } play('roadend', 1, 1); }
  // The quiet moments at the road ends (ruins.js). The road's own bell is usually still ringing when one starts, so nothing is laid over it; if it is not, a soft chord plays. When the moment ends, or he skips it, what still rings fades and the music comes back.
  addEventListener('hc-moment', e => { try {
    if (!ctx || ctx.state !== 'running' || !started || vol() <= 0) return; const { id, phase } = e.detail || {};
    if (phase === 'start') { e.preventDefault(); if (id === 'summit') return finale(); hush(12); if (ctx.currentTime - (lastAt.roadend20 ?? -99) > 3) play('still'); }
    else if (phase === 'end' && id !== 'summit') { for (const g of ringing) g.gain.setTargetAtTime(0, ctx.currentTime, .7); hush(2.5); }
  } catch (err) { } });
  // What a fanfare means where it is asked for: the end of the story, the end of a road, or simply something made.
  function big(pitch, v) {
    if (state.panel === 'summit') return finale();
    const n = roadEnds(); if (ends >= 0 && n > ends) { ends = n; hush(9); return play('roadend', 1, 1); } ends = n; play('fanfare', pitch, v);
  }

  // Which voice a fanfare gets. c says what just happened: file (who asked), made (the upgrade), whole (it finished a great work), bp, slot, gift (his stock or coin jumped).
  const NEWSKY = new Set(['n_lift', 'g_engine3', 'n_cable5', 'n_cable7', 'n_cable9', 'n_cable11', 'n_cable13']); // the lines that open the next sky
  const LITTLE = new Set(['orders', 'hoops', 'gems', 'stars', 'cairns', 'flightlog', 'feats', 'yardlife']), GREAT = new Set(['rewards', 'shoals-end']);
  function sortOut(c) {
    if (c.made) { const id = c.made.id, tr = c.made.track; if (c.whole || NEWSKY.has(id)) return 'v_great'; if (tr === 'griffin') return 'v_skye';
      if (/^a_(glider|storm|spars|veil|flap|meteor)/.test(id)) return 'v_wings'; if (/^a_(log|hoops)/.test(id)) return 'v_kit'; if (tr === 'tools') return 'v_tool'; if (tr === 'workshop' || tr === 'network' || tr === 'project' || tr === 'air') return 'v_machine'; return 'v_kit'; }
    if (c.bp) return 'v_small'; if (c.slot) return 'v_kit'; if (c.file === 'griffin') return 'v_skye'; if (GREAT.has(c.file) || c.ember) return 'v_great'; if (LITTLE.has(c.file)) return 'v_small';
    if (c.file === 'after') return c.won ? 'v_small' : c.built ? 'v_machine' : 'v_great'; if (c.pitch === 1.2) return 'v_machine'; /* a drum or bellows built on the spot */ return c.gift ? 'v_find' : 'v_step';
  }
  // Who asked, from the call itself; the files that only pass the sound on are stepped over.
  function asker() { try { for (const l of String(new Error().stack).split('\n')) { const m = /\/([\w-]+)\.js/.exec(l); if (m && m[1] !== 'audio' && m[1] !== 'made' && m[1] !== 'minefeel') return m[1]; } } catch (e) { } return ''; }
  // What he had a moment ago, so that the new thing can be told from the old. Refreshed eight times a second; the counting is over a few dozen numbers.
  const had = { up: -1, bp: 0, slots: 0, coin: 0, stock: 0, ids: null };
  const rich = () => { let n = 0; for (const k in S.stock) n += S.stock[k]; return n; };
  function remember() { let u = 0; for (const k in S.up) if (S.up[k]) u++; if (u !== had.up) { had.up = u; had.ids = new Set(Object.keys(S.up).filter(k => S.up[k])); } had.bp = Object.keys(S.bp || {}).length; had.slots = S.slots; had.coin = S.coin; had.stock = rich(); had.ember = !!(S.road5 && S.road5.ember); had.race = town(1); had.town = town(0); }
  const town = race => { const d = S.town; return !d ? 0 : race ? (d.races ? d.races[0] : 0) : d.st | 0; };
  let asks = null;
  // A fanfare waits for the end of the moment it was asked for in (the same frame), so that of several only the greatest is heard, and once.
  function ask(pitch, v = 1) {
    const c = { file: asker(), pitch, v }; if (had.up >= 0) { for (const k in S.up) if (S.up[k] && !had.ids.has(k)) { c.made = UPGRADES.find(u => u.id === k) || { id: k, track: '' }; break; } c.bp = !c.made && Object.keys(S.bp || {}).length > had.bp; c.slot = !c.made && S.slots > had.slots; c.gift = S.coin - had.coin >= 150 || rich() - had.stock >= 4; }
    if (c.made) { const stem = c.made.id.replace(/(\d+|_(collar|head|rope|boiler|lamp|drum))$/, ''), all = typeof UPGRADES === 'undefined' ? [] : UPGRADES.filter(u => u.track === 'project' && u.id !== c.made.id && u.id.replace(/(\d+|_(collar|head|rope|boiler|lamp|drum))$/, '') === stem); c.whole = c.made.track === 'project' && all.every(u => S.up[u.id]); }
    c.ember = c.file === 'frost' && S.road5 && S.road5.ember && had.ember === false; c.won = town(1) !== had.race; c.built = town(0) !== had.town; remember();
    if (!asks) { asks = []; queueMicrotask(() => { const L = asks; asks = null; try { answer(L); } catch (e) { console.error('audio', e); } }); } asks.push(c);
  }
  function answer(L) {
    if (state.panel === 'summit') return finale(); const n = roadEnds(); if (ends >= 0 && n > ends) { ends = n; hush(9); return play('roadend', 1, 1); } ends = n;
    let best = null; for (const c of L) { c.kind = sortOut(c); if (!best || RANK[c.kind] > RANK[best.kind]) best = c; } log.push([best.kind, best.file, best.made ? best.made.id : '']); if (log.length > 40) log.shift();
    if (best.kind === 'v_great') hush(3); const grown = best.kind === 'v_skye' && S.griffin && S.griffin.stage > 2; play(best.kind, grown ? .8 : 1, Math.min(1, best.v));
  }
  const log = [];

  /* ---------- HEARD, the listening half: looks at the other files eight times a second and speaks when something in them has moved ---------- */
  const V_ = (x, y, z) => ({ x, y, z }), seen_ = { pour: 9, hook: 0, stage: 0, tied: 0, bm: '', ph: '', rt: 0, breath: 0, cloud: null, act: '', creak: 0, vy: 0, g: true };
  if (NEW) {
    machine('ship', () => { const e = airship.matrixWorld.elements; return V_(e[12], e[13], e[14]); } /* where it was drawn: world.js puts it on its circle first and merchant.js moves it after */, () => typeof airship !== 'undefined', 38, 1);
    let mouth = null; machine('melt', () => mouth, () => { const P = typeof pour !== 'undefined' && pour && pour.P; if (!P || P.t < .95 || P.t > 2.2) return false; const e = pour.root.matrixWorld.elements; mouth = V_(e[12], e[13] + 1, e[14]); return true; }, 16, 1.1, .09);
    machine('haul', () => { const p = frostRoad.hoistUp.G.position; return V_(p.x, p.y, p.z); }, () => { const h = typeof frostRoad !== 'undefined' && frostRoad.hoistUp, a = h && h.act; return !!a && (a.k === 'run' && a.t > 1 || a.k === 'line' && a.t > .7 && a.t < 7 || a.k === 'd' && a.t < 3 || a.k === 'b' && a.t < 3.7); }, 34, .7, .2);
    machine('line', () => hero.pos, () => !!state.zip, 9, 1, .12);
    machine('skim', () => hero.pos, () => { const c = typeof cloudskim !== 'undefined' && cloudskim; return c && c.low > .05 ? c.low * Math.min(1, hero.vel.length() / 20) : false; }, 9, 1, .15);
  }
  // What he is walking on: snow, planks, dressed stone or (null) the plain ground the old step was made for.
  const STONY = /^(frost|ruin|ember|quiet)/;
  function under() {
    let best = null, bh = -1e9; const p = hero.pos; for (const i of islands) { if (Math.abs(p.x - i.x) > i.R * 1.3 || Math.abs(p.z - i.z) > i.R * 1.3) continue; const h = i.at(p.x, p.z); if (h > bh && h < p.y + .5) { bh = h; best = i; } }
    if (best && best !== under.isle) { under.isle = best; under.key = ''; for (const k in ISLES) if (ISLES[k] === best) { under.key = k; break; } } // looked up once for each island he steps on to
    if (!best || p.y - bh > .14) return STONY.test(under.key || '') ? 'n_stone' : 'n_board'; return /^frost/.test(under.key) ? 'n_snow' : null;
  }
  // The old calls that now mean something of their own. True: it has been said.
  function better(kind, pitch, v) {
    if (kind === 'step' && pitch === undefined && v === undefined && hero.grounded) { const u = under(); if (!u) return false; play(u, rnd(.93, 1.07), rnd(.8, 1)); return true; }
    if (kind === 'wings' && pitch === .7) { play('n_cloud', 1, Math.min(1, v * 2.6)); return true; } // cloudlets.js: he flies into one
    if (kind === 'clink' && v === .9 && pitch > .5) play('n_split', Math.max(.8, Math.min(1.4, pitch)), .8); // minefeel.js: a singing rock has come apart; its two notes follow as before
    return false;
  }
  function heardTick(now) {
    const s = seen_, p = hero.pos; if (!state.play) { s.g = true; s.vy = 0; return; }
    // landing in snow
    if (hero.grounded && !s.g && s.vy < -5 && under() === 'n_snow') play('n_flump', 1, Math.min(1, -s.vy / 16)); s.g = hero.grounded; s.vy = hero.grounded ? 0 : hero.vel.y;
    // the smelter's crane: the arm swings, the metal runs (above), the bar is quenched
    if (typeof pour !== 'undefined' && pour) { const t = pour.P ? pour.P.t : 9, e = pour.root.matrixWorld.elements, w = V_(e[12], e[13] + 1, e[14]); if (t < 1 && s.pour >= 1) at('n_tip', w, 1, .9, 15); if (t >= 2.2 && t < 3 && s.pour < 2.2) at('n_quench', w, 1, .8, 15); if (t >= 2.7 && t < 9 && s.pour < 2.7) at('n_tip', w, .84, .7, 15); s.pour = t; }
    // the merchant ship: teeth of the winch while the hook runs, the net closing, the ropes taking the load
    const M = window.Merchant, leg = M && M.leg; if (leg && M.hook && M.hook.on) { const L = M.hook.L, d = M.deck; if (Math.abs(L - s.hook) > .22) { at('n_winch', V_(d.x, d.y + 2, d.z), L > s.hook ? 1 : .8, .9, 34); s.hook = L; } if (leg.stage !== s.stage) { if (leg.stage === 2) at('n_net', d, 1, 1, 30); if (leg.stage === 3) at('n_creak', V_(d.x, d.y + 2, d.z), .8, 1, 30); s.stage = leg.stage; } } else s.stage = 0;
    // the barge: ropes made fast over the load, and the hull settling beside him
    if (typeof cargo !== 'undefined' && cargo && typeof skiff !== 'undefined' && S.barge) { const q = skiff.grp.position, y = cargo.tied > .5 ? 1 : 0, m = S.barge.mode; if (y && !s.tied) at('n_creak', q, 1.15, .8, 18); s.tied = y; if (m !== s.bm) { if (s.bm && (m === 'wait' || m === 'home')) at('n_knock', q, .8, .9, 20); s.bm = m; } }
    // Skye's own place: his weight on the beam, the straw as he turns round in it, and his breath when he sleeps
    if (typeof roost !== 'undefined' && roost && roost.up) { const r = roost.r, a = roost.at, on = r.on ? r.ph : ''; if (on !== s.ph) { if (on === 'land') at('n_knock', a, 1.1, .9, 20); if (on === 'lie' && s.ph === 'turn') at('n_straw', a, .8, 1, 14); s.ph = on; s.rt = now; } if (on === 'turn' && now - s.rt > .7) { s.rt = now; at('n_straw', a, rnd(.9, 1.1), .7, 14); } if (on === 'lie' && r.asleep && now - s.breath > 4.4) { s.breath = now; at('n_breath', a, 1, .8, 8); } }
    // out of a small cloud again
    const c = window.cloudlets && window.cloudlets.inside; if (!c && s.cloud && hero.glide > .5) play('n_cloud', 1.25, .28); s.cloud = c || null;
    // the hoist on the crown: timber and rope while it works
    const h = typeof frostRoad !== 'undefined' && frostRoad.hoistUp, ac = h && h.act; if (ac) { if (now > s.creak) { s.creak = now + rnd(1.1, 1.9); at('n_creak', h.G.position, rnd(.7, .9), .8, 34); } }
  }
  // Menus: a tick for moving, a knock for choosing, one low note for "not yet". Which it is follows from the press and what came of it.
  let press = null, spoke = false, told = false;
  function menuVoices() {
    const input0 = UI.input, open0 = UI.open, toast0 = toast; toast = function () { told = true; return toast0.apply(this, arguments); };
    UI.open = function () { const p = press; press = 'pick'; try { return open0.apply(this, arguments); } finally { press = p; } };
    UI.input = function (i) { const pick = i.a || i.x; if (!pick) { const html = this.last, panel = state.panel; press = i.b ? 'pick' : 'move'; spoke = false; try { return input0.apply(this, arguments); } finally { press = null; if (!spoke && (i.left || i.right) && state.panel && state.panel === panel && this.last !== html && !view3d(panel)) play('m_move'); /* a setting turned one step */ } }
      if (vol() <= 0 || !ctx || ctx.state !== 'running') return input0.apply(this, arguments); // silent: do no work for it
      const row = this.rows[this.sel], panel = state.panel, html = this.last, was = JSON.stringify(S); press = 'pick'; spoke = told = false;
      try { return input0.apply(this, arguments); } finally { press = null; if (!spoke && !asks && !view3d(panel)) { const same = JSON.stringify(S) === was && state.panel === panel; if (i.a && row && row.disabled || same && told) play('m_no'); else if (!same || this.last !== html) play('m_pick'); } } };
  }
  const view3d = p => p === 'reward' || p === 'still' || p === 'ending' || p === 'organ' || p === 'mill' || p === 'scope'; // these answer a press with their own sounds
  function voiced(kind, pitch, v) { // true: it has been dealt with
    if (kind === 'fanfare') { if (pitch === .5 || pitch === 1.5) return false; /* the horn and the cart whistle are things that blow, not news */ ask(pitch, v); return true; }
    if (kind === 'deny') { spoke = true; play('m_no', 1, v); return true; }
    if (kind === 'ui') { if (pitch === .6) { spoke = true; play('m_no', 1, v); return true; } if (pitch !== undefined && pitch !== 1) return false; const k = press || (state.panel ? 'move' : 'pick'); /* closing a menu */ if (k === 'pick') spoke = true; play(k === 'pick' ? 'm_pick' : 'm_move', 1, v); return true; }
    if (asks && (kind === 'coin' || kind === 'ding')) return true; /* the news itself says it */ spoke = true; return false;
  }

  // Runs every frame but does almost nothing: a few number compares, real work about eight times a second and once per chord.
  function frame(tm, dt) { if (ctx && started && wanted() !== setTo) applyVolume(true); /* the browser may let sound begin before his save is there: the volume was then set to nothing and stayed so */
    if (!ctx) return; if (ctx.state !== 'running') { slow += dt; if (slow > 1.5) { slow = 0; wake(); } return; } if (!started) begin();
    const now = ctx.currentTime;
    if (typeof hero !== 'undefined') { const gl = hero.glide > .5; if (gl && !wasGlide && state.play) play('wings'); wasGlide = gl; }
    if (now >= nextBar - 1 && musVol() > 0 && vol() > 0) {
      if (nextBar < now + .2) nextBar = now + .3; // after a pause or a hidden tab: start cleanly, never a pile of late notes
      if (now < restUntil) nextBar = restUntil; else {
        if (endStep >= 0) { nextBar += writeEnding(ctx, chain, nextBar, endStep++); chain.tone.frequency.setTargetAtTime(1900, now, 2); if (endStep >= ENDING.length) { endStep = -1; step = 0; restUntil = nextBar + 20; } return; }
        const at = findSky(), sk = at === 7 && S.seen && S.seen.summit ? WOUND : SKIES[at], night = nightAmt() > .5;
        chain.tone.frequency.setTargetAtTime(night ? 850 : 1500, now, 4);
        lastNote = writeBar(ctx, chain, nextBar, sk, step++, night, lastNote); nextBar += sk.bar;
        if (step % 16 === 0) { restUntil = nextBar + rnd(18, 30); } // after sixteen chords, half a minute of just the wind
      }
    }
    slow += dt; if (slow < .125) return; slow = 0;
    if (typeof hero !== 'undefined' && wind) {
      const air = hero.grounded ? 0 : Math.min(1, Math.max(0, (hero.vel.length() - 5) / 22)), high = Math.min(1, Math.max(0, hero.pos.y / 300)), menu = state.play ? 1 : .5, still = 1 - .4 * nightAmt(); // nights are quieter
      const sw = hero.airSwell || 0; /* airfeel.js: moving air round him */ wind.g.gain.setTargetAtTime((.055 + high * .03 + air * .05 + sw * .045) * menu * still, now, .6); wind.lo.frequency.setTargetAtTime(480 + high * 260 + air * 500 + sw * 240, now, .5);
      wind.hg.gain.setTargetAtTime(air * air * .2 + sw * .03, now, .25); wind.hi.frequency.setTargetAtTime(700 + air * 1300, now, .3);
    }
    if (wind && typeof hero !== 'undefined' && typeof S !== 'undefined' && S) { machineLevels(now); engineTicks(now); if (NEW) heardTick(now); ends = roadEnds(); if (VOX && !asks) remember(); }
  }

  /* ---------- wiring into the game ---------- */
  make();
  if (ctx && typeof sfx === 'function') { const old = sfx; sfx = (kind, pitch, v) => { try { if (typeof S === 'undefined' || !S || S.settings.sound === false) return; if (NEW && ctx.state === 'running' && started && better(kind, pitch, v)) return; if (VOX && ctx.state === 'running' && started && voiced(kind, pitch, v)) return; if (kind === 'fanfare' && (pitch === undefined || pitch === 1) && ctx.state === 'running' && started) return big(pitch, v); if (kind === 'ding' && pitch === 1 && v <= .4) kind = 'bar'; /* only a finished bar asks for this */ play(kind, pitch, v); } catch (e) { } }; sfx.old = old; }
  if (ctx && typeof tick !== 'undefined') {
    const old = tick.findIndex(f => String(f).includes('next = now + 7')); if (old >= 0) tick.splice(old, 1); // the old chord loop in game.js
    tick.push(frame);
  }
  if (VOX && ctx && typeof UI !== 'undefined' && UI.input && typeof toast === 'function') menuVoices();
  // Pause menu: Sound and Music become volume rows. Left and right change the level, A switches it off and back on.
  if (typeof UI !== 'undefined' && UI.build) {
    const build0 = UI.build;
    UI.build = function () {
      const p = build0.call(this);
      try {
        if (state.panel === 'pause' && S) {
          const s = S.settings, set = (key, def, flag, v) => { s[key] = Math.max(0, Math.min(10, v)); s[flag] = s[key] > 0; applyVolume(true); Save.dirty = true; if (key === 'vol') sfx('ui'); else if (ctx && started) { nextBar = Math.min(nextBar, ctx.currentTime + .4); restUntil = 0; } };
          const row = (r, key, def, flag) => {
            const on = () => s[flag] !== false, lv = () => s[key] === undefined ? def : s[key], cur = () => on() ? lv() : 0, blocked = flag === 'sound' && on() && !(ctx && ctx.state === 'running');
            r.right = cur() === 0 ? '◀ off ▶' : `◀ ${cur()} ▶` + (blocked ? ' · waiting for the browser' : flag === 'sound' ? ' · playing' : '');
            r.left = () => set(key, def, flag, cur() - 1); r.rightAct = () => set(key, def, flag, cur() + 1);
            r.act = () => { if (cur() > 0) { s[flag] = false; applyVolume(true); Save.dirty = true; } else set(key, def, flag, lv() || def); };
          };
          const a = p.rows.find(r => r.html === 'Sound'), m = p.rows.find(r => r.html === 'Music');
          if (a) { a.html = 'Sound volume'; row(a, 'vol', VOL0, 'sound'); }
          if (m) { m.html = 'Music volume'; row(m, 'musicVol', MUS0, 'music'); if (a) { p.rows.splice(p.rows.indexOf(m), 1); p.rows.splice(p.rows.indexOf(a) + 1, 0, m); } }
        }
      } catch (e) { console.error('audio', e); }
      return p;
    };
  }
  return { at, under, on: ON, NEW, heard: lastAt, sortOut, log, get floor() { return floor; }, KEYS, RANK, windNow: () => wind ? wind.hg.gain.value : 0, SKIES, ENDING, ROADS, machine, machines, writeEnding, hush, get ending() { return endStep; }, play, findSky, writeBar, musicChain, applyVolume, get ctx() { return ctx; }, get sky() { return sky; }, get started() { return started; }, state: () => ({ ctx: ctx && ctx.state, started, sky, step, nextBar, vol: vol(), musVol: musVol() }) };
})();
