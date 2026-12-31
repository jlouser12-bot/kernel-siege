  /* ---------- the day he starts it, and the two after (switch HELD.obsday) ----------
     What he paid for is his at once (the save says so as before). S.proj.rise = { n, p }: part n is going up, p from 0 to 1. No entry: everything he owns stands. Without this switch the entry is not read.
     It rises while he plays, wherever he is; faster when he is near, faster still when he watches, and he can lay stones himself. */
  const D = { T: 0, k: 0, heap: null, ferry: 0, skye: 0, skyeT: 0, door: 0, doorV: 0, saved: 0, drop: 0, asked: false, lay: 0, who: null, anim: 0, wallAt: -1, was: -1 };
  const SECS = [0, [210, 95, 62], [130, 70, 45], [40, 7, 7]], R0 = () => S.proj && S.proj.rise, rising = () => { const r = R0(); return r && r.n <= stage() ? r.n : 0; }, gap = V3();
  const dist = () => Math.hypot(hero.pos.x - at.x, hero.pos.z - at.z), close = d => dist() < d && Math.abs(hero.pos.y - at.y) < 25, W3 = (x, y, z) => gap.set(at.x + Math.cos(at.yaw) * x + Math.sin(at.yaw) * z, at.y + y, at.z - Math.sin(at.yaw) * x + Math.cos(at.yaw) * z);
  const dayPrompt = () => { const n = rising(), r = R0(); return n === 1 ? r.p * FULL < TOP ? `Lend a hand: lay stones (course ${Math.min(15, Math.floor(r.p * FULL / COLS) + 1)} of 15)` : 'Lend a hand: hang the lamps' : n === 2 ? `Lend a hand with the dome (${Math.min(9, Math.floor(r.p * 9.6))} of 9 ribs)` : n === 3 ? 'The long glass is going in' : stage() === 2 ? 'Lie down under the dome and look up' : 'Lie down in the round house and look up'; };
  const dayUse = () => { const n = rising(), r = R0(); if (!n) return lie(); if (n === 3 || D.lay > 0 || D.skye === 2) return; D.lay = .32; D.push = (D.push || 0) + (n === 1 ? 7 / FULL : .03); sfx('clink', .8 + Math.random() * .2, .7); };
  /* ring of small round stops while the middle is still open, one big one as before when it is not */
  const ring = DAY ? Array.from({ length: 15 }, (_, i) => ({ a: .42 + i * .3893, x: 0, z: 0, r: .5, y0: 0, y1: 0 })) : []; let ringOn = false;
  const ringed = (v, top) => { if (v) for (const c of ring) c.y1 = at.y + top; if (v === ringOn) return; ringOn = v; if (v) for (const c of ring) { const w = W3(Math.sin(c.a) * R, 0, Math.cos(c.a) * R); c.x = w.x; c.z = w.z; c.y0 = at.y - 2; colliders.push(c); } else for (const c of ring) { const i = colliders.indexOf(c); if (i >= 0) colliders.splice(i, 1); } };
  /* write one stone of the wall mesh: from its resting place, moved; or folded to a point */
  const put = (i0, dx, dy, dz, show = true, turn = 0) => { const a = wallGeo.attributes.position, r = wallGeo.userData.rest, c = Math.cos(turn), s = Math.sin(turn); for (let v = i0; v < i0 + STONE; v++) { const x = r[v * 3], z = r[v * 3 + 2]; a.array[v * 3] = show ? x * c + z * s + dx : 0; a.array[v * 3 + 1] = show ? r[v * 3 + 1] + dy : -1; a.array[v * 3 + 2] = show ? z * c - x * s + dz : 0; } if (a.addUpdateRange) a.addUpdateRange(i0 * 3, STONE * 3); a.needsUpdate = true; };
  const heapAt = i => { const row = i < 5 ? 0 : i < 8 ? 1 : 2, j = i < 5 ? i : i < 8 ? i - 5 : 0, x = R + 2.6 + (j % 2 ? .3 : -.3) * (row ? .5 : 1), z = 1.2 - j * .56 - row * .3; return [x, z, row]; };
  const heapY = () => { if (D.hy === undefined) { const w = W3(R + 2.6, 0, .4); const h = main.at(w.x, w.z); D.hy = h > -100 ? h - at.y : 0; } return D.hy; };
  const berth = () => typeof skiff !== 'undefined' && ST.skiff && S.barge && S.barge.mode === 'home';
  const FLY = 8, HOVER = 5.4;
  function ferry(dt) { /* the barge brings the first stones: only while it lies at home; called away, it goes, and the stones not yet unloaded are set down at once */
    if (!D.ferry) return; D.T += dt; const T0 = D.T, g = skiff.grp.position, b = S.barge; if (D.ferry === 1) { if (!berth()) { D.ferry = 0; skiff.ferry = null; D.heap = 99; return; } const e = smooth(0, FLY, T0) * (1 - smooth(FLY + HOVER, FLY * 2 + HOVER, T0)), w = W3(R + 3.6, 0, .2), h = heapY(); if (!skiff.ferry) skiff.ferry = V3(); skiff.ferry.set((w.x - b.t[0]) * e, (at.y + h + 2.3 - b.t[1]) * e + Math.sin(Math.min(1, e) * Math.PI) * 8.5, (w.z - b.t[2]) * e);
      if (T0 > FLY * 2 + HOVER) { D.ferry = 0; skiff.ferry = null; } }
    for (let i = 0; i < HEAP; i++) { const t0 = FLY + .5 + i * .42, [x, z, row] = heapAt(i), y = heapY() + .22 + row * .44; if (T0 > t0 + .7) { if (D.set <= i) { D.set = i + 1; put(i * STONE, x, y, z, true, i * .7); if (close(35)) sfx('drop', .8 + i * .03, .35); const w = W3(x, y, z); gkit.puff(w.x, w.y - .2, w.z, .5, .8, 0, .3, 0); } continue; }
      const dx = g.x - at.x, dz = g.z - at.z, c = Math.cos(at.yaw), s = Math.sin(at.yaw), bx = c * dx - s * dz + (i % 3 - 1) * .45, bz = s * dx + c * dz + (Math.floor(i / 3) - 1) * .4, by = g.y - at.y + .5, k = clamp((T0 - t0) / .7); put(i * STONE, lerp(bx, x, k), lerp(by, y, k * k) + Math.sin(k * Math.PI) * .6, lerp(bz, z, k), true, i * .7 * k); } }
  function skye(dt, r) { /* Skye thinks the first course was laid for him. Only what his own file offers to others is used: where he is to wander, and what he does there */
    const g = typeof griffin !== 'undefined' && griffin; if (D.skye === 3 || !g || !g.pos || !S.griffin || !S.griffin.born || S.griffin.stay) return false; const c = g.pos, d = Math.hypot(c.x - at.x, c.z - at.z), hd = dist(), nest = typeof roost !== 'undefined' && roost && roost.r; if (nest && hd < 12.5) nest.cd = Math.max(nest.cd || 0, 12); /* not to bed just now */
    if (D.waited > 75) { if (D.skye > 0) { g.roam = null; g.workT = 0; } D.skye = 3; return false; } /* all told, whatever happens: nothing holds the house up for longer */
    let hold = false; if (D.skye === 0) { if (r.p * FULL > COLS * 2.4 && hd < 12 && d < 40) { hold = true; /* he is about: the masons wait a moment for him */ if ((D.hold = (D.hold || 0) + dt) > 14) { D.skye = 3; return false; } }
      if (r.p * FULL < COLS || !['follow', 'point', 'nest'].includes(g.mode) || !hero.grounded || hd > 11 || hd < R + .8 || d > 34 || g.act) return hold; if (window.stage && !window.stage.ask('foundation', { w: 1, on: () => D.skye === 1 || D.skye === 2 })) return false; D.skye = 1; D.skyeT = 0; g.mode = 'follow'; }
    g.senseCd = Math.max(g.senseCd || 0, 25);
    D.skyeT += dt; const off = () => { D.skye = 3; g.roam = null; g.workT = 0; g.act = ''; g.idle = 0; };
    if (g.mode !== 'follow' && D.skye === 1) { D.skye = 0; return false; } /* something of his own came first: again later, if there is still time */
    if (g.mode !== 'follow' || hd > 12.3 || D.skyeT > 45) { off(); return false; }
    /* first to the open doorway, then in */ const door = W3(0, 0, R + 1.3), inside = d < R - .9; D.no = g.roam ? 0 : (D.no || 0) + dt; if (D.no > 4) { D.skye = 3; return false; } /* hungry, or busy with something of his own */ g.workT = 4;
    if (D.skye === 1) { const near = inside || D.in || Math.hypot(c.x - door.x, c.z - door.z) < 1.1; D.in = near; g.roam = near ? { x: at.x, z: at.z, t: 9, st: 0, fast: true } : { x: door.x, z: door.z, t: 9, st: 0, fast: true }; if (d < .9) { D.skye = 2; D.skyeT = 0; sfx('ui', .6, .4); toast((S.griffin.name || 'Skye') + ' has sat down in the middle of it. Walk up to him if you want a house there.', 6000); } else if (D.skyeT > 20) { off(); return false; } return D.skyeT > 1; }
    g.roam = { x: at.x, z: at.z, t: 9, st: 1 }; g.act = 'preen'; g.actT = 1; if (hd < R + 1.6 && D.skyeT > 1.2 || D.skyeT > 24) { off(); if (g.voice) g.voice('peep', 1.2); for (let i = 0; i < 6; i++) { const a = i * 1.05; gkit.puff(at.x + Math.sin(a) * .7, at.y + .5, at.z + Math.cos(a) * .7, .6, .9, Math.sin(a), .4, Math.cos(a)); } return false; } return true; }
  function begin(n) { store().rise = { n, p: 0 }; Save.dirty = true; Object.assign(D, { T: 0, k: 0, set: 0, skye: n === 1 ? 0 : 3, skyeT: 0, hold: 0, waited: 0, in: false, heap: null, ferry: 0, hello: true, push: 0 }); }
  function hello(n) { D.hello = false; if (n !== 1) { sfx('stage', 1.06, .8); return; }
    if (berth() && close(90)) { D.ferry = 1; for (let i = 0; i < HEAP; i++) put(i * STONE, 0, 0, 0, false); } else D.heap = 99; sfx('stage', 1.06, .8);
    if (window.Merchant && !Merchant.leg) D.hoot = 6; /* the ship that circles home has seen the strings */
}
  function finish(n) { delete S.proj.rise; D.skye = 3; Save.dirty = true; D.doorV = 0; const near = close(45); if (skiff_()) skiff.ferry = null;
    if (near) { sfx('project', n === 3 ? 1 : 1.05, n === 3 ? 1 : .8); const k = K(); if (n === 1) for (const q of [-1, 1]) { const w = W3(q * 1.02, 2.55, R + .5); k.burst(w.x, w.y, w.z, brass, 9, 1.6, .06, 1.2); } else { const w = W3(0, n === 2 ? H + 4 : PROJ.eye, 0); k.burst(w.x, w.y, w.z, brass, 22, 4, .08, 1.6); } }
    if (n === 1) toast('The round house stands, and the lamps are lit. The door is on the latch.', 6500); else if (n === 2) toast('The dome is on. It turns with the sun by day, and with you when you lie under it.', 6500); if (stage() > n) begin(n + 1); }
  const skiff_ = () => typeof skiff !== 'undefined' && skiff;
  /* every frame. Gives back how many parts stand, for the rest of this file */
  function day(t, dt) {
    const s = stage(); if (D.who !== S) { D.who = S; D.was = s; D.skye = 3; D.heap = 99; D.ferry = 0; D.wallAt = -1; if (skiff_()) skiff.ferry = null; }
    if (s > D.was && s > 0 && !R0()) begin(D.was + 1); D.was = s; const n = rising(), r = R0(), stood = n ? n - 1 : s, on = s > 0;
    if (G.visible !== on) G.visible = on; if (!on) { solid(false); ringed(false); return 0; } mHouse.visible = true;
    D.lay -= dt; let k = 0;
    if (n && !state.panel) { if (D.hello) hello(n); const near = close(30); let look = false; if (near) { camera.getWorldDirection(gap); const x = at.x - camera.position.x, z = at.z - camera.position.z; look = (x * gap.x + z * gap.z) / (Math.hypot(x, z) * Math.hypot(gap.x, gap.z) + .001) > .72; }
      if (D.hoot > 0 && (D.hoot -= dt) <= 0) { sfx('fanfare', .5, .22); }
      if (n === 1) { ferry(dt); if (D.heap === 99) { D.heap = 1; for (let i = 0; i < HEAP; i++) { const [x, z, row] = heapAt(i); put(i * STONE, x, heapY() + .22 + row * .44, z, true, i * .7); } D.set = HEAP; } }
      const wait = n === 1 && (D.ferry && D.set < 2 || skye(dt, r) && (D.waited += dt) > 0 || r.p * FULL > COLS * 2.6 && dist() < R + .9 && Math.abs(hero.pos.y - at.y) < 4 /* he stands inside: nobody is walled in */);
      if (!wait) { const add = Math.min(D.push || 0, dt * (n === 1 ? .055 : .12)); D.push = Math.max(0, (D.push || 0) - add); r.p = Math.min(1, r.p + dt / SECS[n][near ? look ? 2 : 1 : 0] + add); if ((D.saved -= dt) < 0) { D.saved = 6; Save.dirty = true; } } }
    if (n === 1) k = r.p * FULL;
    /* what is shown of each part */
    const g = mHouse.geometry; if (n === 1) { const a = g.userData.walls * 3; g.setDrawRange(a, Math.max(0, upTo(g, k) * 3 - a)); lay(k, dt); const sc = scafGeo; sc.setDrawRange(0, upTo(sc, k) * 3); mWall.visible = true; }
    else if (mWall.visible || g.drawRange.start || D.wallAt !== -2) { D.wallAt = -2; g.setDrawRange(0, Infinity); scafGeo.setDrawRange(0, Infinity); mWall.visible = false; }
    mScaf.visible = s >= 1 && stood < 2; mDome.visible = stood >= 2 || n === 2; if (n === 2) { domeGeo.setDrawRange(0, upTo(domeGeo, r.p * 7.05) * 3); const c = Math.floor(r.p * 28); if (c !== D.c && D.c !== undefined && close(35)) { const a = round(0, 0) + r.p * 6.6, w = W3(Math.sin(a + domeYaw) * DR, H + .8, Math.cos(a + domeYaw) * DR); gkit.burst(w.x, w.y, w.z, brass, 4, 1.4, .06, 1); sfx('clink', .7 + (c % 5) * .05, .35); } D.c = c; } else if (domeGeo.drawRange.count !== Infinity) domeGeo.setDrawRange(0, Infinity);
    mFork.visible = stood >= 2 || n === 2 && r.p > .9; mTube.visible = stood >= 3 || n === 3; const dn = n === 3 ? 1 - smooth(.05, .8, r.p) : 0; pivot.position.y = PROJ.eye - (H + .6) + dn * 7.5;
    /* nobody walks through it: small stops along the course while it is low, then the round one */
    const low = n === 1 && k < COLS * 2.6; ringed(low && k > 6, .4 + k / COLS * HR); solid(!low);
    /* the door swings open as he comes up to it, and shuts behind him */
    const want = !n || n > 1 ? view.up ? 0 : close(5.2) ? 1 : close(7.5) && D.door > .5 ? 1 : 0 : 0; mDoor.visible = (n !== 1 || k > COLS * 5.2) && close(70); if (mDoor.visible) { if (want && D.door < .02 && D.doorV === 0) { sfx('build', .55, .22); D.doorV = .01; } D.door += (want - D.door) * (1 - Math.exp(-2.6 * dt)); if (D.door < .01 && !want) { D.door = 0; D.doorV = 0; } mDoor.rotation.y = D.door * 1.75; }
    if (n && r.p >= 1) finish(n); return n ? n - 1 : s; }
  /* the wall up to stone k; the newest three are still coming down into their bed */
  function lay(k, dt) { const u = wallGeo.userData, i1 = Math.min(TOP, Math.floor(k) + 1), base = u.stones, near = close(60); mWall.geometry.setDrawRange(0, base + i1 * STONE); if (D.wallAt < 0) D.wallAt = i1; const from = Math.max(0, Math.min(D.wallAt, i1) - 5);
    if (near) for (let i = from; i < i1; i++) { const e = clamp((k - i) / 3), y = (1 - e * e * (3 - 2 * e)) * .75; put(base + i * STONE, 0, y, 0); }
    if (i1 > D.wallAt) { if (near) { const c0 = Math.floor(D.wallAt / COLS), c1 = Math.floor(i1 / COLS); if (i1 >> 2 !== D.wallAt >> 2) { const a = i1 / COLS * 6.2832, w = W3(Math.sin(a) * (R + .2), .4 + Math.floor(i1 / COLS) * HR, Math.cos(a) * (R + .2)); gkit.puff(w.x, w.y, w.z, .45, .7, 0, .25, 0); if (close(26)) sfx('clink', .62 + (i1 % 7) * .03, .16); } if (c1 > c0 && close(35)) sfx('drop', .7 + c1 * .02, .4); }
      /* the heap goes down as the courses go up */ const left = Math.max(0, HEAP - Math.floor(i1 / COLS / 1.4)); if (D.set >= HEAP && left !== D.left) { D.left = left; for (let i = left; i < HEAP; i++) put(i * STONE, 0, 0, 0, false); } D.wallAt = i1; } }

  /* grass is folded away under the house and on the way to its door, as it was under the plot */
  if (DAY) addEventListener('DOMContentLoaded', () => { if (typeof yard !== 'undefined' && yard.dress) yard.dress(() => { if (at.ok && S && S.up && stage() > 0) { D.feet = D.feet || [[at.x, at.z, 4.4], ...[4.6, 5.8, 7].map(d => { const w = W3(0, 0, d); return [w.x, w.z, 1.5]; }), (() => { const w = W3(R + 2.6, 0, .4); return [w.x, w.z, 1.5]; })()]; for (const f of D.feet) if (!yard.feet.includes(f)) yard.feet.push(f); } return []; }); });
  /* the floor and the steps carry feet: a flat round and a slope over the six steps */
  if (DAY) walks.push({ at(x, z) { if (!at.ok || !S || stage() < 1) return -1e4; const dx = x - at.x, dz = z - at.z; if (dx * dx + dz * dz > 49) return -1e4; if (Math.hypot(dx, dz) < R + .7) return at.y + .44; const c = Math.cos(at.yaw), s = Math.sin(at.yaw), a = c * dx - s * dz, b = s * dx + c * dz; return Math.abs(a) < 1.2 && b > 0 && b < R + 2.95 ? at.y + .42 - Math.max(0, b - R - .72) * .445 : -1e4; } });
  /* what he reads when he makes a part: said in place of the stock line, at the bench, at once */
  const SAY = { g_scope1: 'The strings are up. It rises by itself from here, so go about your day, or stay and lay a few stones.', g_scope2: 'It goes on rib by rib by itself. Lend a hand and it goes faster.', g_scope3: 'It is coming down through the slot.' };
  if (DAY) addEventListener('DOMContentLoaded', () => { const c0 = craft; craft = function (u) { if (!u || !SAY[u.id]) return c0(u); const t0 = toast; toast = (m, ...a) => t0(/^Made: /.test(m) ? `Made: ${u.name}. ${SAY[u.id]}` : m, ...a); try { return c0(u); } finally { toast = t0; } }; });
