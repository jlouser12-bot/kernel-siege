/* arrive.js: the first step onto a new sky (switch HELD.arrive). Once per sky, the first time he stands on it:
     the music falls away for a breath, that sky's own light comes up over three seconds, its name shows small at the lower left,
     and something far off that was already standing there answers him.
       the sunken ruins   the stone giant asleep at the Foundry lifts itself half up, turns its head to him, and bows back to sleep
       the ember drift    the lava spill on the nearest slag island throws up a fountain, and the next two down the river reply
   He keeps control all the time. The last sky is left alone: it already opens with its own line and its own scene.
   Load after ember-quiet.js and moods.js, before main.js. Reads ruinS.g and emberS.ways, changes no file and no number of theirs for good.
   Save, additive: S.seen.arrive6, S.seen.arrive7 (1 = shown, or he was past it already), set at the start so it never plays twice.
   With HELD.arrive 0 or missing nothing here exists. */
const arrive = (() => {
  if (!(window.HELD && window.HELD.arrive)) return null;
  const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, v0 = V3(), v1 = V3();
  const on = (I, p) => I && Math.hypot(p.x - I.x, p.z - I.z) < I.R + 1 && Math.abs(p.y - I.y) < 14;
  const SKY = {
    6: { name: 'The sunken ruins', nth: 'The sixth sky', mood: 'ruins', open: () => !!ST.cable9, isles: () => [ruin1, ruin2, ...L6.mine.filter(i => !/^7/.test(L6.roadOf[Object.keys(L6.isles).find(k => L6.isles[k] === i)] || ''))],
      past: () => !!(S.up.n_cable10 || Object.keys(S.seen).some(k => /^ruin\d\d/.test(k)) || Object.values(S.ruin || {}).some(o => Object.keys(o).length)) },
    7: { name: 'The ember drift', nth: 'The seventh sky', mood: 'ember', open: () => !!ST.cable11, isles: () => [ember1, ember2, ...L7.mine],
      past: () => !!(S.up.n_cable12 || S.up.g_lens1 || Object.keys(S.seen).some(k => /^ember\d\d/.test(k)) || Object.values(S.ember || {}).some(o => Object.keys(o).length)) } };
  for (const n in SKY) { const k = SKY[n]; k.n = +n; k.list = null; k.at = p => (k.list ||= k.isles()).some(I => on(I, p)); }

  /* ---------- the light: that sky's own mood waits at a small share until he stands there, swells a little past itself, and settles ---------- */
  const LOW = .12, hold = {};
  function light(k, h) { if (!(window.MOODS && MOODS.on)) return; const e = MOODS.list.find(e => e.name === k.mood); if (!e) return; const o = hold[k.n] ||= { h: 1, mult: e.mult.map(m => Object.fromEntries(Object.entries(m).map(([q, a]) => [q, a.slice()]))), sc: e.sc.map(s => ({ ...s, band: s.band.slice() })), crisp: e.crisp }; if (o.h === h) return; o.h = h;
    const f = v => Math.max(.03, 1 + (v - 1) * h); e.mult.forEach((m, i) => { for (const q in m) m[q] = h === 1 ? o.mult[i][q].slice() : o.mult[i][q].map(f); }); e.sc.forEach((s, i) => { const b = o.sc[i]; s.exp = 1 + (b.exp - 1) * h; s.el = b.el * Math.min(1, h); s.stars = f(b.stars); s.river = f(b.river); s.band = b.band.map(v => v * h); }); e.crisp = o.crisp * Math.min(1, h); }
  const swell = t => t < 3 ? LOW + (1.3 - LOW) * ease(t / 3) : t < 8 ? 1.3 - .3 * ease((t - 3.4) / 4.6) : 1;

  /* ---------- the name ---------- */
  const css = document.createElement('style'); css.textContent = '#arrive{position:absolute;left:8vw;bottom:17.5vh;opacity:0;transform:translateX(-.6em);transition:opacity 1.1s,transform 1.4s cubic-bezier(.2,.7,.2,1);pointer-events:none;background:#2a1f3da6;border-radius:.8em;padding:.4em 1em .45em .9em;font-weight:600;font-size:1.12em;line-height:1.25}#arrive i{display:block;font-style:normal;font-weight:500;font-size:.62em;opacity:.85}#arrive u{display:block;text-decoration:none;height:2px;width:0;margin-top:.22em;background:#fff3d6;transition:width 2.2s cubic-bezier(.2,.7,.2,1) .5s}#arrive.on{opacity:1;transform:none}#arrive.on u{width:100%}.menu #arrive,body.still #arrive{opacity:0}'; document.head.appendChild(css);
  const tag = document.createElement('div'); tag.id = 'arrive'; const box = document.getElementById('goal'); (box ? box.parentNode : document.body).appendChild(tag);
  const label = k => { tag.innerHTML = k ? `<i>${k.nth}</i>${k.name}<u></u>` : tag.innerHTML; void tag.offsetWidth; tag.classList.toggle('on', !!k); };

  /* ---------- can he see it: on the screen, and no tree, post or column in the way ---------- */
  function sees(q) { v0.copy(q).project(camera); if (v0.z > 1 || Math.abs(v0.x) > .86 || Math.abs(v0.y) > .86) return false; const c = camera.position, dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z, L2 = dx * dx + dz * dz || 1, L = Math.sqrt(L2);
    const cut = (x, z, r, lo, hi) => { const u = ((x - c.x) * dx + (z - c.z) * dz) / L2; if (u * L < .3 || u * L > L - 5) return false; const ex = c.x + dx * u - x, ez = c.z + dz * u - z, y = c.y + dy * u; return ex * ex + ez * ez < r * r && y > lo && y < hi; };
    if (cut(hero.pos.x, hero.pos.z, .75, hero.pos.y, hero.pos.y + 2.3)) return false; /* not behind his own back */ for (const o of canopies) if (cut(o.x, o.z, o.r * .85, o.y - o.r * .8, o.y + o.r * .9)) return false; for (const o of colliders) if (o.r && o.r < 4 && cut(o.x, o.z, o.r, o.y0, o.y1)) return false; return true; }

  /* ---------- six: the giant ---------- */
  // ruins-south.js poses the giant every frame and eases kneel, bow and lookY toward sleep. Nudging those three after it has run lifts it; letting go puts it back.
  let chest = null, cold = null; const gHead = V3();
  const giant = { t: 0, up: 0, seen: 0, held: 0, q: gHead, ok: () => typeof ruinS !== 'undefined' && ruinS && ruinS.g && !ruinS.awake(),
    aim() { const I = L6.isles.ruin31; return giant.find() ? gHead.set(giant.head.position.x, giant.head.position.y + 1.5, giant.head.position.z) : gHead.set(I.x, I.y + 9, I.z + 14); },
    begin() { giant.t = giant.up = giant.seen = giant.held = 0; giant.phase = 'up'; giant.said = 0; giant.find(); },
    find() { if (giant.head === undefined) { let best = null; L6.grp.traverse(m => { if (m.isMesh && m.children.length === 2 && m.geometry) { m.geometry.computeBoundingBox(); const h = m.geometry.boundingBox.max.y - m.geometry.boundingBox.min.y, c = m.children[0]; if (!c.geometry || !c.isMesh) return; c.geometry.computeBoundingBox(); const cy = (c.geometry.boundingBox.max.y + c.geometry.boundingBox.min.y) / 2; if (Math.abs(cy - 1) < .15) { best = m; } else if (Math.abs(cy - 2.7) < .15) { chest = m.children[0]; cold = m.children[1]; chest.userData.keep = true; } } }); giant.head = best; } return giant.head; },
    step(t, dt) { const g = ruinS.g; if (ruinS.awake()) return true; const h = giant.head, p = h ? h.position : giant.aim(); gHead.set(p.x, p.y + 1, p.z); giant.t += dt;
      const see = sees(gHead); if (giant.phase === 'up') { giant.up = Math.min(1, giant.up + dt / 3.1); if (giant.up >= 1) giant.phase = 'hold'; } else if (giant.phase === 'hold') { giant.held += dt; if (see) giant.seen += dt; if (giant.seen > 3 || giant.held > 14) { giant.phase = 'down'; sfx('blast', .4, .22); } } else giant.up = Math.max(0, giant.up - dt / 4.2);
      const e = ease(giant.up), late = ease(giant.up * 1.7 - .7); // the back first, then the head
      g.kneel = 1 - .95 * e - .012 * Math.sin(t * 1.3) * e; g.bow = 1 - .98 * late; let dl = Math.atan2(hero.pos.x - gHead.x, hero.pos.z - gHead.z) - g.yaw; dl = clamp(Math.atan2(Math.sin(dl), Math.cos(dl)), -1.25, 1.25); g.lookY = dl * late;
      if (chest) { const w = late * (.5 + .5 * Math.sin(t * 2.2) * .25 + .25); chest.visible = w > .12; cold.visible = true; chest.scale.setScalar(Math.max(.01, Math.min(1, w * 1.15))); chest.position.set(0, 2.7 * (1 - chest.scale.x), 1.375 - 1.36 * chest.scale.x); }
      if (giant.phase === 'up' && typeof gkit !== 'undefined') { const n = Math.floor(giant.t / .16); if (n !== giant.said) { giant.said = n; for (let i = 0; i < 2; i++) { const s = Math.random() * 6 - 3; gkit.spark(gHead.x + s, gHead.y - .6 + Math.random(), gHead.z + Math.random() * 2 - 1, STONE, .3 + Math.random() * .6, 2.6, (Math.random() - .5) * 1.4, .3, (Math.random() - .5) * 1.4, 7); } } }
      if (giant.phase === 'down' && giant.up <= 0) { giant.rest(); return true; } return false; },
    rest() { if (chest) { chest.scale.setScalar(1); chest.position.set(0, 0, 0); chest.visible = false; } if (typeof ruinS !== 'undefined' && ruinS && !ruinS.awake()) { ruinS.g.kneel = 1; ruinS.g.bow = 1; ruinS.g.lookY = 0; } },
    call() { sfx('blast', .34, .5); sfx('tick', .55, .9); setTimeout(() => sfx('drop', .32, .6), 1400); }, far() { sfx('blast', .3, .3); sfx('tick', .5, .5); } };
  const STONE = C('#8f8a78');

  /* ---------- seven: the lava ---------- */
  // lumps of lava thrown up from the lip where the river falls off an island: long while they fly fast, round at the top, yellow to dark as they cool. One draw, hidden when not in use.
  const N = 150, geo = paint(rough(new T.IcosahedronGeometry(.5, 1), .1, 2.6, 4), (v, c) => c.setScalar(lerp(.24, 1, smooth(-.2, .06, noise(v.x * 4.2 + 2, v.y * 4.2, v.z * 4.2)))), .7), M = new T.InstancedMesh(geo, MAT.prop, N), lumps = [], d0 = new T.Object3D(), d1 = new T.Quaternion(), HOT = C('#ffc64a'), MID = C('#ff7426'), CLD = C('#5a1f1c'), col = new T.Color();
  M.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); M.frustumCulled = false; M.visible = false; M.count = 0; M.castShadow = M.receiveShadow = false; M.userData.keep = true; M.name = 'arrive-lava'; scene.add(M);
  const G = 7.5, SURGE = [[0, 0, 9, 34], [1.5, 0, 14, 44], [3.1, 0, 22, 62], [5.2, 1, 20, 44], [7.0, 2, 22, 40]]; // when, which spill, how high (m), how many
  const lava = { t: 0, q: V3(), i: 0, runs: 0, seen: 0, ok: () => typeof emberS !== 'undefined' && emberS && emberS.ways && emberS.ways.length > 3 && !emberS.Sv().q1,
    aim() { return lava.q.copy(emberS.ways[0].fall).setY(emberS.ways[0].fall.y + 8); }, begin() { lava.t = lava.i = lava.seen = 0; lumps.length = 0; lava.runs++; lava.aim(); M.visible = true; }, call() { sfx('blast', .38, .5); }, far() { sfx('blast', .34, .3); },
    step(t, dt) { lava.t += dt; if (sees(lava.q)) lava.seen += dt;
      while (lava.i < SURGE.length && lava.t >= SURGE[lava.i][0]) { const [, w, h, n] = SURGE[lava.i++], f = emberS.ways[w].fall, k = 1 + w * .5, v = Math.sqrt(2 * G * h); if (lava.i > 1) sfx('blast', .5 - w * .06, w ? .22 : .42); for (let i = 0; i < n && lumps.length < N; i++) { const a = Math.random() * 6.283, s = (.3 + Math.random() * 1.9) * (1 + h * .03), q = Math.pow(i / n, .8); lumps.push({ x: f.x + Math.cos(a) * .35, y: f.y - .3, z: f.z + Math.sin(a) * .35, vx: Math.cos(a) * s, vy: v * (1 - q * .62) * (.96 + Math.random() * .08), vz: Math.sin(a) * s, s: k * (.32 + Math.pow(Math.random(), 3) * 1.7), t: -q * .75, r: Math.random() * 6 }); } }
      let n = 0; for (let i = lumps.length - 1; i >= 0; i--) { const p = lumps[i]; p.t += dt; if (p.t < 0) continue; p.vy -= G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.t > 6) { lumps.splice(i, 1); continue; }
        const sp = Math.hypot(p.vx, p.vy, p.vz), long = 1 + Math.min(.75, sp * .06), sz = p.s * smooth(0, .12, p.t) * (1 - smooth(4.2, 6, p.t)); d0.position.set(p.x, p.y, p.z); v1.set(p.vx, p.vy, p.vz).normalize(); d0.quaternion.setFromUnitVectors(UP, v1); d1.setFromAxisAngle(UP, p.r + p.t * 3); d0.quaternion.multiply(d1); d0.scale.set(sz / Math.sqrt(long), sz * long, sz / Math.sqrt(long)); d0.updateMatrix(); M.setMatrixAt(n, d0.matrix);
        col.copy(HOT).lerp(MID, smooth(.1, 1.3, p.t)).lerp(CLD, smooth(1.8, 4.2, p.t) * .85); M.instanceColor.setXYZ(n++, col.r, col.g, col.b); }
      M.count = n; M.instanceMatrix.needsUpdate = M.instanceColor.needsUpdate = true; if (lava.i >= SURGE.length && !lumps.length) { M.visible = false; return true; } return false; },
    rest() { lumps.length = 0; M.count = 0; M.visible = false; } }, UP = V3(0, 1, 0);
  const ANSWER = { 6: giant, 7: lava };

  /* ---------- running it ---------- */
  let was = null, act = null, still = 0, look0 = 0;
  const free = () => state.play && !state.panel && !state.falling && !state.zip && !state.skiff && !state.launch && !state.ride && !state.frostMove && hero.grounded && !(typeof rewards !== 'undefined' && rewards && rewards.cine) && !L6.inMoment;
  const calm = () => !(window.sights && sights.on);
  function stop() { if (!act) return; label(null); light(act.k, 1); if (act.ans) act.ans.rest(); act = null; }
  function load() { stop(); was = S; for (const n in SKY) { const k = SKY[n]; k.wait = false; if (S.seen['arrive' + n]) { light(k, 1); continue; } if (k.past() || (k.open() && k.at(hero.pos))) { S.seen['arrive' + n] = 1; Save.dirty = true; light(k, 1); } } }
  const hush = () => { if (window.QOL_MSG && QOL_MSG.hush) QOL_MSG.hush(); };
  function begin(k) { hush(); S.seen['arrive' + k.n] = 1; Save.dirty = true; act = { k, t: 0, ans: null, started: 0, done: false }; if (typeof Sound !== 'undefined' && Sound.hush) Sound.hush(4.2); }
  tick.push((t, dt) => {
    if (!S || !S.seen || !S.up) return; if (S !== was) load();
    if (!act) { let near = null; for (const n in SKY) { const k = SKY[n]; if (S.seen['arrive' + n] || !k.open()) continue; light(k, LOW); if (free() && k.at(hero.pos)) near = k; } still = near ? still + dt : 0; if (near && still > .35 && (!window.stage || stage.ask('arrive'))) { still = 0; begin(near); } return; }
    const k = act.k; act.t += dt; light(k, swell(act.t));
    if (act.t > 1.1 && !act.named) { act.named = 1; label(k); sfx('ding', .5, .5); } if (act.named === 1 && act.t > 8.5) { act.named = 2; label(null); }
    const A = ANSWER[k.n]; if (!act.ans && !act.done) { if (!A.ok() || act.t > 400) act.done = true; else if (act.t > 2.6 && (act.look = (act.look || 0) + dt) > .16) { act.look = 0; const see = calm() && free() && sees(A.aim()) && hero.pos.distanceTo(A.q) < 140; act.eyes = see ? (act.eyes || 0) + 1 : 0; if (act.eyes > 1 && (!window.stage || stage.ask('arrive'))) { hush(); act.ans = A; A.begin(); A.call(); } /* it waits until he can see it, wherever he has walked by then; one far call tells him something is out there */ else if (act.t > 9 && !act.far && calm()) { act.far = 1; A.far(); } } }
    if (act.ans) { if (hero.pos.distanceTo(A.q) > 150 || !A.ok()) { A.rest(); act.ans = null; act.done = true; } else if (A.step(t, dt)) { act.ans = null; act.done = true; } }
    if (act.done && act.t > 9.8) { light(k, 1); act = null; } });
  return { /* true while nothing else should speak: the opening, and the answer */ get quiet() { return !!act && !state.falling && (act.t < 9.8 || !!act.ans); }, SKY, giant, lava, sees, M, get act() { return act; }, light };
})();
window.arrive = arrive;
