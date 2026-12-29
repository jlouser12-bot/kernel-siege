/* ---------- order board: buyers from far off post what they want, and pay well for it ----------
   Own file, loaded after gkit.js (its effects kit). The only hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding new things to acquire and look forward to. Steer: mining, hauling, base, discovery.
   What it is: a notice board in the yard with three slates. Each slate is an order: so many of one or two things he has
   handled before (ore, bars, crystals), for a price well above what the merchant pays. Stand at a slate: the prompt
   says what it wants and what he has. X hands it over out of the stockpile and pack.
   Every filled order earns a stamp; every fourth stamp a parcel arrives with a few pieces of the finest raw ore he has
   ever carried. A slate is wiped and rewritten a few minutes after it is filled, or when nobody has filled it for a
   long while. So there is always a small thing to aim the next trip at.
   No movement. No new button. No menu: the three slates are three X prompts.
   Each slate shows a piece of the thing it wants pinned to it (shape, not colour) and a brass tick when he has enough.
   Light on the picture: one board and at most six small shared-geometry pieces. */
const ORDERS = {
  upgrades: [
    { id: 'w_orders1', track: 'workshop', name: 'Order board', desc: 'A notice board for the yard. Buyers from the far skies chalk up what they need, three orders at a time, and pay well over the merchant\'s price. Every fourth order filled, one of them sends a parcel.', mats: { iron: 6, copper: 8, stone: 20 }, fx: { orders: 1 } },
    { id: 'w_orders2', track: 'workshop', name: 'Standing accounts', desc: 'The buyers know your mark. Orders pay a quarter more, and slates are rewritten sooner.', mats: { cloudsteel: 4, glacier: 2, gear: 2 }, needs: 'w_orders1', fx: { orders: 2 } },
  ], after: 'w_works',
  pay: [0, 1.3, 1.6],         // times the plain price of the goods, by tier
  fresh: [0, 300, 180],      // seconds of play before a filled slate is rewritten
  stale: 1500,               // seconds of play before an unfilled order is wiped and rewritten
  every: 4,                  // stamps per parcel
  parcel: [[0, 0], [3, 4], [3, 4]], // pieces in a parcel, by tier
  parcelGap: 600,            // at most one parcel in this many seconds of play, so the board never becomes a tap for his dearest ore
  value: [30, 220],          // plain value of an order: from this at the start to this at the top pick
  skip: ['bellquartz', 'glowsilk', 'lodestone', 'geyserite', 'northlight', 'ivory', 'skycoral', 'cogstone', 'runeslate', 'anchorlead'],
  yard: [],                  // preferred home island spots for the board (local to the home island); otherwise the nearest clear ground to the cabin
  buyers: ['the reef pilots', 'a storm belt rigger', 'the bell tuners', 'a frost crown smith', 'the lamp keepers', 'an old-house clockmaker', 'a barge captain', 'the ember founders'],
};
{ for (const u of ORDERS.upgrades) if (!UPGRADES.some(x => x.id === u.id)) { const at = UPGRADES.findIndex(x => x.id === (u.needs || ORDERS.after)); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const orders = (() => {
  const tier = () => ST.orders || 0;
  const store = () => { const s = S.orders || (S.orders = {}); s.slate = s.slate || [null, null, null]; s.known = s.known || {}; s.stamps = s.stamps || 0; s.n = s.n || 0; return s; };
  const ok = it => ITEMS[it] && ITEMS[it].price > 0 && !ORDERS.skip.includes(it);
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ----- writing an order ----- */
  function write(i) { const s = store(), known = Object.keys(s.known).filter(ok); if (!known.length) return null;
    const top = Math.max(...known.map(k => ITEMS[k].price)), prog = clamp((ST.pickTier || 0) / 10), target = lerp(ORDERS.value[0], ORDERS.value[1], prog) * rnd(.7, 1.3);
    const others = s.slate.filter((o, j) => o && j !== i).flatMap(o => o.want.map(w => w[0])); let pool = known.filter(k => !others.includes(k) && k !== 'stone'); if (!pool.length) pool = known;
    // lean toward the dearer things he knows, but anything can come up
    const pickOne = ex => { const P = pool.filter(k => k !== ex); if (!P.length) return null; let best = P[Math.random() * P.length | 0]; for (let n = 0; n < 2; n++) { const c = P[Math.random() * P.length | 0]; if (ITEMS[c].price > ITEMS[best].price && Math.random() < .6) best = c; } return best; };
    const a = pickOne(), two = Math.random() < .45 && pool.length > 1, b = two ? pickOne(a) : null, want = [];
    const qty = (it, share) => clamp(Math.round(target * share / ITEMS[it].price), 1, it.endsWith('_ore') || ITEMS[it].natural ? 30 : 16);
    want.push([a, qty(a, b ? .6 : 1)]); if (b) want.push([b, qty(b, .4)]);
    const plain = want.reduce((t, w) => t + ITEMS[w[0]].price * w[1], 0); return { want, plain, who: ORDERS.buyers[(s.n + i * 3 + (Math.random() * 3 | 0)) % ORDERS.buyers.length], t: S.playtime, top };
  }
  const payOf = o => Math.round(o.plain * ORDERS.pay[Math.max(1, tier())]);
  const short = o => o.want.filter(w => have(w[0]) < w[1]);
  const list = (o, counts) => o.want.map(w => `${w[1]} ${ITEMS[w[0]].name.toLowerCase()}${counts ? ` (you have ${Math.min(have(w[0]), 999)})` : ''}`).join(' and ');
  function promptOf(i) { const o = store().slate[i]; if (!o) return 'A clean slate. A new order will be chalked up soon'; if (o.done) { const left = Math.max(1, Math.ceil((o.done - S.playtime) / 60)); return `Order filled. A new one in about ${left} min`; } return `${short(o).length ? 'Order' : 'Fill the order'}: ${list(o, true)} for ${payOf(o)} coins`; }
  function fill(i) { const s = store(), o = s.slate[i]; if (!o) return; if (o.done) return toast('That one is filled and paid. The slate will be rewritten shortly.', 2600);
    const miss = short(o); if (miss.length) return toast(`${o.who[0].toUpperCase() + o.who.slice(1)} want${o.who.startsWith('the ') ? '' : 's'} ${list(o)}. Still short: ${miss.map(w => `${w[1] - have(w[0])} ${ITEMS[w[0]].name.toLowerCase()}`).join(', ')}. It can come from the stockpile or your pack.`, 6500);
    for (const w of o.want) take(w[0], w[1]); const pay = payOf(o); S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; S.stats.orders = (S.stats.orders || 0) + 1; s.n++; s.stamps++; o.done = S.playtime + ORDERS.fresh[Math.max(1, tier())]; sfx('coin'); slots[i].thump = 0;
    if (s.stamps >= ORDERS.every && S.playtime - (s.parcelT || -1e9) < ORDERS.parcelGap) { s.stamps = ORDERS.every - 1; toast(`Paid ${pay} coins by ${o.who}. A parcel is on its way with the next order.`, 4500); }
    else if (s.stamps >= ORDERS.every) { s.stamps = 0; s.parcelT = S.playtime; const known = Object.keys(s.known).filter(k => ok(k) && ITEMS[k].natural && k !== 'stone' && gkit.old(k)), q = ORDERS.parcel[Math.max(1, tier())]; if (known.length) { known.sort((a, b) => ITEMS[b].price - ITEMS[a].price); const it = known[Math.min(known.length - 1, Math.random() * 2 | 0)], n = Math.round(rnd(q[0], q[1])); drop = { t: 0, it, n }; sfx('fanfare'); /* it comes down on a little parachute in front of the board (see the tick) */ toast(`Paid ${pay} coins. And look up: a parcel is coming down with thanks from ${o.who}.`, 6500); } else toast(`Paid ${pay} coins.`, 3000); }
    else toast(`Paid ${pay} coins by ${o.who}. ${ORDERS.every - s.stamps} more order${ORDERS.every - s.stamps > 1 ? 's' : ''} until a parcel.`, 4500);
    Save.dirty = true; Save.tick && Save.tick(true); }

  /* ----- the board ----- */
  const wood = C('#6d4440'), dark = C('#3d3346'), slate = C('#2f3340'), brass = C('#d9a441'), cream = C('#f6ecd8'), roof = C('#2f8f8a');
  const boardGeo = (() => { const P = [paint(move(CYL(.09, .11, 2.6, 6), -1.75, 1.3, 0), wood), paint(move(CYL(.09, .11, 2.6, 6), 1.75, 1.3, 0), wood), paint(move(new T.BoxGeometry(3.7, 1.5, .1), 0, 1.55, 0), wood), paint(move(new T.BoxGeometry(4.2, .1, .7), 0, 2.62, .12, .22), roof), paint(move(new T.BoxGeometry(4.2, .1, .5), 0, 2.6, -.2, -.3), roof)];
    for (const x of [-1.15, 0, 1.15]) { P.push(paint(move(new T.BoxGeometry(.95, 1.15, .06), x, 1.55, .07), slate), paint(move(new T.BoxGeometry(1.03, .05, .1), x, 2.15, .08), dark), paint(move(new T.BoxGeometry(1.03, .05, .1), x, .95, .08), dark), paint(move(new T.BoxGeometry(.05, 1.25, .1), x - .5, 1.55, .08), dark), paint(move(new T.BoxGeometry(.05, 1.25, .1), x + .5, 1.55, .08), dark)); }
    P.push(paint(move(new T.BoxGeometry(3.5, .05, .22), 0, .9, .2), wood), paint(move(CYL(.022, .022, .13, 6), -.9, .945, .22, 0, .5, 1.5708), cream, .1), paint(move(CYL(.022, .022, .09, 6), .3, .945, .24, 0, -.8, 1.5708), cream, .1), paint(move(new T.BoxGeometry(.2, .07, .13), 1.2, .96, .22, 0, .2), dark), paint(move(CYL(.012, .012, .2, 4), 2.02, 2.46, .3), dark), paint(move(CYL(.03, .09, .13, 10, 1, true), 2.02, 2.3, .3), brass, .3), paint(move(ICO(.03, 0), 2.02, 2.22, .3), dark), paint(move(new T.BoxGeometry(.5, .05, .05), 1.9, 2.55, .3), wood)); return merge(P); })();
  // each slate's chalk: three lines that are written out from the left, and wiped before the next order
  const chalkGeo = merge([0, 1, 2].map(l => paint(move(new T.BoxGeometry(.6 - l * .12, .035, .02), (.6 - l * .12) / 2, -l * .13, 0), cream, .1)));
  // the PAID seal that is thumped onto a filled slate: a brass disc with a raised tick
  const sealGeo = merge([paint(move(CYL(.3, .3, .03, 20), 0, 0, 0, 1.5708), brass, .35), paint(move(TOR(.24, .02, 5, 20), 0, 0, .02), dark), paint(move(new T.BoxGeometry(.06, .17, .03), -.07, -.04, .03, 0, 0, .7), dark), paint(move(new T.BoxGeometry(.06, .3, .03), .07, .02, .03, 0, 0, -.6), dark)]);
  const parcelGeo = merge([paint(new T.BoxGeometry(.6, .45, .5), C('#b98a5e')), paint(move(new T.BoxGeometry(.62, .05, .52), 0, 0, 0), cream), paint(move(new T.BoxGeometry(.06, .47, .52), 0, 0, 0), cream), paint(move(ICO(.07, 0), 0, .25, 0), brass, .3), paint(move(new T.SphereGeometry(.85, 12, 5, 0, 6.283, 0, 1.2), 0, 1.35, 0), C('#d8433a')), paint(move(TOR(.79, .035, 4, 14), 0, 1.66, 0, 1.5708), cream), ...[0, 1, 2, 3].map(a => paint(move(CYL(.008, .008, 1.55, 3), Math.sin(a * 1.5708 + .78) * .5, .98, Math.cos(a * 1.5708 + .78) * .5, Math.cos(a * 1.5708 + .78) * .36, 0, -Math.sin(a * 1.5708 + .78) * .36), dark))]);
  const tickGeo = merge([paint(move(new T.BoxGeometry(.07, .22, .04), -.06, -.03, 0, 0, 0, .7), brass, .5), paint(move(new T.BoxGeometry(.07, .4, .04), .1, .05, 0, 0, 0, -.6), brass, .5)]);
  const stampGeo = paint(move(CYL(.09, .09, .03, 10), 0, 0, 0, 1.5708), brass, .4);
  const board = { x: 0, y: 0, z: 0, yaw: 0 };
  { const cand = ORDERS.yard.slice(); for (let gx = -26; gx <= 26; gx += 2) for (let gz = -26; gz <= 26; gz += 2) { const d = Math.hypot(main.x + gx - HOME.x, main.z + gz - HOME.z); if (d > 7 && d < 26) cand.push([gx, gz, d]); } cand.sort((p, q) => (p[2] || 0) - (q[2] || 0)); let got = false;
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; const yaw = Math.atan2(HOME.x - x, HOME.z - z), ux = Math.cos(yaw), uz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
      if ([-1.8, 0, 1.8].some(d => Math.abs(main.at(x + ux * d, z + uz * d) - y) > .5) || Math.abs(main.at(x + fx * 1.6, z + fz * 1.6) - y) > .6) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 3.2) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + 2.6) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .5) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + 4 || streamDist(x, z) < 4))) continue;
      Object.assign(board, { x, y, z, yaw }); got = true; break; }
    if (!got) Object.assign(board, { x: main.x - 3, z: main.z + 14, y: main.at(main.x - 3, main.z + 14), yaw: 0 }); }
  const G = new T.Group(); G.position.set(board.x, board.y, board.z); G.rotation.y = board.yaw; G.visible = false; scene.add(G); { const m = new T.Mesh(boardGeo, MAT.prop); m.castShadow = true; G.add(m); }
  const col = { x: board.x, z: board.z, r: .9, y0: board.y - 1, y1: board.y - 6 }; colliders.push(col);
  const ux = Math.cos(board.yaw), uz = -Math.sin(board.yaw), fx = Math.sin(board.yaw), fz = Math.cos(board.yaw);
  const slots = [-1.15, 0, 1.15].map((d, i) => { const pins = [0, 1].map(j => { const m = new T.Mesh(stampGeo, MAT.prop); m.position.set(d - .2 + j * .4, 1.78, .16); m.visible = false; G.add(m); return m; }), tk = new T.Mesh(tickGeo, MAT.prop); tk.position.set(d + .32, 1.12, .12); tk.visible = false; G.add(tk); const chalk = new T.Mesh(chalkGeo, MAT.prop); chalk.position.set(d - .36, 1.42, .105); chalk.visible = false; G.add(chalk); const seal = new T.Mesh(sealGeo, MAT.prop); seal.position.set(d, 1.5, .12); seal.rotation.z = (i - 1) * .22 - .1; seal.visible = false; G.add(seal);
    const st = { id: 'orderslate', name: 'Order board', x: board.x + ux * d + fx * 1.2, z: board.z + uz * d + fz * 1.2, y: board.y, r: .95, hidden: () => !tier(), prompt: () => promptOf(i), use: () => fill(i) }; stations.push(st); return { pins, tk, st, chalk, seal, d, sig: null, wr: 1, thump: 9 }; });
  const parcel = new T.Mesh(parcelGeo, MAT.prop); parcel.visible = false; parcel.castShadow = true; scene.add(parcel); let drop = null, age = 0; const W = V3(), chalkC = C('#f6ecd8');
  const stamps = [0, 1, 2, 3].map(j => { const m = new T.Mesh(stampGeo, MAT.prop); m.position.set(-.45 + j * .3, 2.34, .09); m.visible = false; G.add(m); return m; });

  let scanT = 0;
  tick.push((t, dt) => {
    if (!S) return; const on = tier() > 0; G.visible = on; col.y1 = on ? board.y + 2.6 : board.y - 6; if (!on) return; const s = store();
    scanT -= dt; if (scanT <= 0) { scanT = 2; for (const bag of [S.pack, S.stock]) for (const k in bag) if (bag[k] > 0 && !s.known[k] && ok(k)) { s.known[k] = 1; Save.dirty = true; }
      for (let i = 0; i < 3; i++) { const o = s.slate[i]; if (!o || (o.done && S.playtime >= o.done) || (!o.done && S.playtime - o.t > ORDERS.stale)) { const w = write(i); if (w) { s.slate[i] = w; Save.dirty = true; } } } }
    age += dt; const near = Math.hypot(hero.pos.x - board.x, hero.pos.z - board.z) < 10, at = (sl, x, y, z = .14) => W.set(sl.d + x, y, z).applyMatrix4(G.matrixWorld);
    slots.forEach((sl, i) => { const o = s.slate[i], live = o && !o.done, sig = live ? o.want.map(w => w[0]).join() : ''; if (sig !== sl.sig) { const first = sl.sig === null; sl.sig = sig; sl.wr = first || age < 1.5 || !sig ? 1 : -.45; /* wipe, then write */ sl.pins.forEach((m, j) => { const w = live && o.want[j]; m.visible = !!w && !!chunkGeo[w[0]]; if (m.visible) { m.geometry = chunkGeo[w[0]]; m.scale.setScalar(.9); m.rotation.set(.4, j * 1.1, .2); } }); }
      if (!live) sl.pins.forEach(m => m.visible = false);
      // chalk: wiped right to left, then the three lines are written one after the other, with dust and a scratch if he is near enough to hear
      if (sl.wr < 1) { const was = sl.wr; sl.wr = Math.min(1, sl.wr + dt / 1.5); if (near && sl.wr > 0 && Math.floor(sl.wr * 12) !== Math.floor(was * 12)) { sfx('step', 2.6, .18); at(sl, -.36 + ((sl.wr * 3) % 1) * .5, 1.42 - Math.floor(sl.wr * 3) * .13); gkit.spark(W.x, W.y, W.z, chalkC, .035, .6, 0, -.2, 0, 2); } if (sl.wr >= 1 && near) sfx('clink', 1.7, .2); }
      const w = sl.wr; sl.chalk.visible = live || w < 0; if (w < 0) sl.chalk.scale.set(Math.max(.001, -w / .45), 1, 1); else sl.chalk.scale.set(Math.max(.001, smooth(0, 1, w)), 1, 1); sl.pins.forEach((m, j) => { if (m.visible) m.scale.setScalar(.9 * smooth(.5, 1, Math.max(0, w))); });
      // the seal comes down hard on a filled slate
      const th = sl.thump; if (th < 9) { sl.thump += dt; if (th < .16 && sl.thump >= .16) { sfx('hit', .7, .8); sfx('ding', 1.2, .5); at(sl, 0, 1.5, .25); gkit.burst(W.x, W.y, W.z, chalkC, 10, 1.6, .05, 1.2); gkit.burst(W.x, W.y, W.z, brass, 12, 2.2, .08, 3); } if (sl.thump > 1.2) sl.thump = 9; }
      sl.seal.visible = !!o && !!o.done; if (sl.seal.visible) { const k = th < 9 ? smooth(0, .16, th) : 1, back = th < 9 ? Math.sin(clamp((th - .16) / .25) * 3.14) * .08 : 0; sl.seal.scale.setScalar(lerp(2.6, 1, k) + back); sl.seal.position.z = lerp(.9, .12, k); }
      sl.tk.visible = !!live && !short(o).length && w >= 1; if (sl.tk.visible) { sl.tk.rotation.z = Math.sin(t * 3 + i) * .12; sl.tk.position.y = 1.12 + Math.abs(Math.sin(t * 2.4 + i)) * .05; } });
    // a parcel on its parachute: it sways down in front of the board, sits a moment, then bursts open
    if (drop) { drop.t += dt; const u = clamp(drop.t / 2.6), gx = board.x + fx * 2.1, gz = board.z + fz * 2.1, gy = groundAt(gx, gz, board.y + 3); parcel.visible = true; parcel.position.set(gx + Math.sin(drop.t * 1.7) * (1 - u) * 1.4, gy + .25 + (1 - u) * 10, gz + Math.cos(drop.t * 1.3) * (1 - u) * .9); parcel.rotation.set(Math.sin(drop.t * 1.7) * .18 * (1 - u), drop.t * .7, Math.cos(drop.t * 1.3) * .14 * (1 - u)); parcel.scale.setScalar(u < 1 ? 1 : 1 + Math.sin(clamp((drop.t - 2.6) / .3) * 3.14) * .12);
      if (drop.t > 2.9) { for (let k = 0; k < drop.n; k++) spawnChunk(drop.it, gx + rnd(-.5, .5), gy + 1.1, gz + rnd(-.5, .5), hero.pos); sfx('break', 1.3, .5); sfx('pick'); gkit.burst(gx, gy + .5, gz, brass, 14, 2.4, .09, 3.4); for (let k = 0; k < 4; k++) gkit.puff(gx + rnd(-.4, .4), gy + .4, gz + rnd(-.4, .4), rnd(.5, .8), .9, rnd(-1.5, 1.5), .7, rnd(-1.5, 1.5)); toast(`The parcel held ${drop.n} ${ITEMS[drop.it].name.toLowerCase()}.`, 3500); drop = null; parcel.visible = false; } }
    stamps.forEach((m, j) => { m.visible = j < s.stamps; m.rotation.z = Math.sin(t * 1.5 + j) * .1; });
  });

  function preview() { const g = new T.Group(), m = new T.Mesh(boardGeo, MAT.prop); m.scale.setScalar(.34); g.add(m); return [g, .9, .5]; }
  return { preview, board, store, write, fill, promptOf, payOf, slots };
})();
