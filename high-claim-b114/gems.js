/* ---------- gem wheel: cut one fine gem from each kind of ore, for a case in the yard ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. The steer: a new thing to do, nothing that
   hauls for him, no movement button, modest reward, calm soft effects. And since he asked for a little grinding (18:03 ET),
   this one spends ore instead of handing it out.
   What it is: a treadle grinding wheel and a glass-fronted case in the yard. At the wheel he gives up five pieces of one
   kind of ore and cuts a gem from them in three facets: a brass tick slides along a gauge, and he presses X when it is on
   the mark. Three good facets make a flawless gem, fewer make a fine, fair or rough one. The best gem of each kind sits in
   the case, bigger the better it is cut, and he can cut a kind again to better it. Every new sky brings new kinds, so the
   case keeps having empty places to fill up to the top of the game. A first gem of a kind pays a small fee from a collector,
   and every fifth flawless gem pays a gift. It never takes the rare road-end ores.
   Draws: the wheel (two meshes), the case (one mesh) and one instanced mesh for the gems. A gem's cut is read by its size and
   by the words at the case, never by colour. No flash, no shake. */
const GEMS = {
  upgrade: { id: 'w_gems', track: 'workshop', name: 'Gem wheel', desc: 'A treadle grinding wheel and a glass case for the yard. Give the wheel five pieces of an ore and cut a gem from them, three facets, each on the mark. The best gem of every kind you find goes in the case.', mats: { cloudsteel: 4, gear: 2, glacier: 2 }, fx: { gems: 1 } },
  after: 'w_orders2',
  need: 5,                 // pieces of ore per gem
  mark: [.2, .16, .13],    // width of the mark on the gauge for facet 1, 2, 3 (of 1)
  speed: [.75, .95, 1.15], // sweeps of the tick per second for facet 1, 2, 3
  fee: 2, feeMin: 30, feeMax: 150, // coins for a first gem of a kind: fee x the ore's price, within these bounds
  better: 20,              // coins for each step a recut betters the gem in the case
  giftEvery: 5, gift: 200, // every fifth flawless gem: gift x (1, 2, 3...)
  skip: ['stone', 'relic', 'frostwool', 'lampcap', 'gear', 'heart', 'glowsilk'], // not stones to cut
  yard: [[-8, 8], [-10, 4], [12, 8], [-12, 10]], // preferred spots (main island local); a search follows
};
{ const u = GEMS.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === GEMS.after); if (at < 0) at = UPGRADES.findIndex(x => x.id === 'w_orders1'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const gems = (() => {
  const on = () => (ST.gems || 0) > 0, store = () => S.gems || (S.gems = {}), K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const wood = C('#6d4440'), woodL = C('#8a5a4c'), dark = C('#3d3346'), brass = C('#d9a441'), stoneC = C('#b9b3bd'), cream = C('#f6ecd8');
  const CUT = ['', 'rough', 'fair', 'fine', 'flawless']; /* S.gems[item] = 1..4 */
  let kinds = [];
  const scarce = it => (K() && K().scarce ? K().scarce(it) : typeof SCARCE !== 'undefined' && SCARCE.has(it));
  /* the wheel: a bench with a treadle and a splash guard; the stone turns by itself as its own mesh */
  const benchGeo = merge([paint(move(new T.BoxGeometry(1.5, .1, .7), 0, .78, 0), woodL), ...[[-.65, -.28], [.65, -.28], [-.65, .28], [.65, .28]].map(([x, z]) => paint(move(new T.BoxGeometry(.09, .78, .09), x, .39, z), wood)), paint(move(new T.BoxGeometry(1.3, .06, .08), 0, .25, .28), wood), paint(move(new T.BoxGeometry(.5, .04, .3), 0, .1, .52, .25), dark), paint(move(new T.BoxGeometry(.06, .5, .06), -.24, 1.05, 0), wood), paint(move(new T.BoxGeometry(.06, .5, .06), .24, 1.05, 0), wood), paint(move(CYL(.03, .03, .6, 6), 0, 1.22, 0, 0, 0, 1.5708), brass, .2), paint(move(new T.BoxGeometry(.3, .05, .22), .5, .86, .1), dark), paint(move(ICO(.06, 0), .5, .92, .1), cream, .3)]);
  const stoneGeo = merge([paint(move(CYL(.36, .36, .12, 18), 0, 0, 0, 0, 0, 1.5708), stoneC), paint(move(CYL(.07, .07, .14, 8), 0, 0, 0, 0, 0, 1.5708), brass, .2), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.13, .05, .05), 0, Math.sin(i * 2.094) * .22, Math.cos(i * 2.094) * .22), dark))]);
  /* the case: three shelves in a frame with a little roof */
  const COLS = 8, ROWS = 3, caseGeo = merge([paint(move(new T.BoxGeometry(2.3, .08, .34), 0, .5, 0), wood), ...[0, 1, 2].map(r => paint(move(new T.BoxGeometry(2.2, .05, .3), 0, .82 + r * .42, 0), woodL)), paint(move(new T.BoxGeometry(.08, 1.7, .34), -1.12, 1.1, 0), wood), paint(move(new T.BoxGeometry(.08, 1.7, .34), 1.12, 1.1, 0), wood), paint(move(new T.BoxGeometry(2.24, 1.5, .04), 0, 1.25, -.15), dark), paint(move(new T.BoxGeometry(2.5, .07, .5), 0, 2.02, .02, .12), wood), paint(move(new T.BoxGeometry(.1, .5, .1), -1, .25, 0), wood), paint(move(new T.BoxGeometry(.1, .5, .1), 1, .25, 0), wood), paint(move(ICO(.07, 0), 0, 2.12, .1), brass, .4)]);
  const gemGeo = (() => { const g = new T.OctahedronGeometry(.1, 0); g.scale(.8, 1.15, .8); return g; })();
  const wheel = { x: 0, y: 0, z: 0, yaw: 0 }, box = { x: 0, y: 0, z: 0, yaw: 0 };
  const GW = new T.Group(), GC = new T.Group(); GW.visible = GC.visible = false; scene.add(GW, GC);
  { const m = new T.Mesh(benchGeo, MAT.prop); m.castShadow = true; GW.add(m); const c = new T.Mesh(caseGeo, MAT.prop); c.castShadow = true; GC.add(c); }
  const stone = new T.Mesh(stoneGeo, MAT.prop); stone.position.set(0, 1.22, 0); GW.add(stone);
  const held = new T.Mesh(gemGeo, new T.MeshLambertMaterial({ color: '#ffffff' })); held.visible = false; scene.add(held);
  let inst = null; const dm = new T.Object3D(), col = new T.Color();
  function fill() { if (!inst) return; let n = 0; const s = store(); kinds.forEach((it, i) => { const v = s[it] || 0; if (!v) return; const cx = i % COLS, r = Math.floor(i / COLS) % ROWS; dm.position.set(-.96 + cx * .274, .93 + (ROWS - 1 - r) * .42 + v * .012, .02); dm.rotation.set(0, i * .9, 0); dm.scale.setScalar(.55 + v * .2); dm.updateMatrix(); inst.setMatrixAt(n, dm.matrix); inst.setColorAt(n, col.set(ITEMS[it].color)); n++; }); inst.count = n; inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; }
  const count = () => { const s = store(); let n = 0, f = 0; for (const it of kinds) { if (s[it]) n++; if (s[it] === 4) f++; } return [n, f]; };

  /* the gauge on screen: a bar, a mark, a tick */
  let el = null, elMark = null, elTick = null, elTxt = null;
  function gauge() { if (el) return; const host = document.getElementById('toast').parentElement; el = document.createElement('div'); el.style.cssText = 'position:absolute;left:50%;top:33vh;transform:translateX(-50%);width:min(46vw,30em);text-align:center;font-size:1.05em;display:none;pointer-events:none';
    el.innerHTML = '<div style="background:#2a1f3db0;border-radius:1em;padding:.3em 1em;display:inline-block;margin-bottom:.5em"></div><div style="position:relative;height:1.5em;background:#2a1f3dd0;border-radius:.75em;border:.14em solid #f6ecd8"><div style="position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,#f6ecd8 0 .28em,#d9a441 .28em .56em);border-left:.16em solid #fff;border-right:.16em solid #fff"></div><div style="position:absolute;top:-.45em;bottom:-.45em;width:.36em;margin-left:-.18em;background:#fff;border-radius:.2em;box-shadow:0 0 0 .1em #2a1f3d"></div></div>';
    host.appendChild(el); elTxt = el.children[0]; elMark = el.children[1].children[0]; elTick = el.children[1].children[1]; }

  /* a cut in progress: { item, f (facet 0..2), good, x (tick 0..1), dir, at (mark start), w, pause, done } */
  let cut = null; const hp = V3();
  const pick = () => { const s = store(); let best = null, bs = -1; for (const it of kinds) { if (have(it) < GEMS.need || (s[it] || 0) >= 4) continue; const sc = (4 - (s[it] || 0)) * 1e5 + (ITEMS[it].price || 0); if (sc > bs) { bs = sc; best = it; } } return best; };
  function facet() { const f = cut.f; cut.w = GEMS.mark[f]; cut.at = .12 + Math.random() * (.76 - cut.w); cut.x = Math.random() < .5 ? 0 : 1; cut.dir = cut.x ? -1 : 1; cut.pause = .35; gauge(); el.style.display = 'block'; elMark.style.left = (cut.at * 100) + '%'; elMark.style.width = (cut.w * 100) + '%'; elTxt.textContent = `${ITEMS[cut.item].name}: facet ${f + 1} of 3. Press X when the tick is on the mark.`; }
  function begin() { const it = pick(); if (!it) return; const pk = S.pack[it] || 0; take(it, GEMS.need); cut = { item: it, f: 0, good: 0, spin: 0, pack: pk - (S.pack[it] || 0) }; held.material.color.set(ITEMS[it].color); sfx('build', 1.3, .5); facet(); }
  function press() { if (!cut || cut.done || cut.pause > 0) return; const hit = cut.x >= cut.at - .012 && cut.x <= cut.at + cut.w + .012; if (hit) cut.good++; sfx(hit ? 'ding' : 'clink', hit ? 1.3 + cut.f * .2 : .8, .6); const k = K(); if (k) { const p = held.position; k.burst(p.x, p.y, p.z, hit ? cream : stoneC, hit ? 8 : 4, 1.1, .045, 1.2); }
    elTxt.textContent = hit ? 'On the mark.' : 'Off the mark.'; cut.f++; if (cut.f < 3) { const c = cut; c.pause = .8; c.next = true; } else finish(); }
  function finish() { const s = store(), it = cut.item, v = cut.good + 1, old = s[it] || 0, name = ITEMS[it].name.toLowerCase(); let msg, pay = 0;
    if (!old) { pay = clamp(Math.round(GEMS.fee * (ITEMS[it].price || 1)), GEMS.feeMin, GEMS.feeMax); msg = `A ${CUT[v]} ${name} gem for the case. A collector pays ${pay} coins for the first of its kind.`; } else if (v > old) { pay = GEMS.better * (v - old); msg = `A ${CUT[v]} ${name} gem: better than the ${CUT[old]} one in the case. ${pay} coins.`; } else msg = `A ${CUT[v]} ${name} gem. The ${CUT[old]} one in the case stays.`;
    if (v > old) { s[it] = v; if (v === 4) { const f = count()[1]; if (f % GEMS.giftEvery === 0) { const g = GEMS.gift * (f / GEMS.giftEvery); pay += g; msg += ` ${f} flawless gems: a gift of ${g} coins.`; sfx('fanfare', 1, .6); } } }
    if (pay) { S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; sfx('coin', 1.2, .5); } S.stats.gems = (S.stats.gems || 0) + 1; if (v < 4 && !S.seen.gemAgain) { S.seen.gemAgain = 1; msg += ' Cut that kind again to better it.'; } toast(msg, 6500); fill(); cut.done = 1.2; el.style.display = 'none'; }
  function stop(refund) { if (!cut) return; if (refund && !cut.done) { const p = cut.pack || 0, st = GEMS.need - p; if (p) S.pack[cut.item] = (S.pack[cut.item] || 0) + p; if (st) S.stock[cut.item] = (S.stock[cut.item] || 0) + st; toast('You left the wheel. The ore is back where it came from.', 3500); } cut = null; held.visible = false; if (el) el.style.display = 'none'; }

  function place(o, pref, w, taken) { const cand = pref.slice(); for (let gx = -28; gx <= 28; gx += 2) for (let gz = -28; gz <= 28; gz += 2) { const d = Math.hypot(main.x + gx - HOME.x, main.z + gz - HOME.z); if (d > 7 && d < 28) cand.push([gx, gz, d]); } cand.sort((p, q) => (p[2] || 0) - (q[2] || 0));
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; const yaw = Math.atan2(HOME.x - x, HOME.z - z), ux = Math.cos(yaw), uz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
      if ([-w, 0, w].some(d => Math.abs(main.at(x + ux * d, z + uz * d) - y) > .45) || Math.abs(main.at(x + fx * 1.5, z + fz * 1.5) - y) > .55) continue;
      if (taken && Math.hypot(taken.x - x, taken.z - z) < 4.2) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + w + 1.2) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 3) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + w + 1.4) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .5) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + 3.5 || streamDist(x, z) < 3.5))) continue;
      Object.assign(o, { x, y, z, yaw }); return; }
    const [lx, lz] = pref[0]; Object.assign(o, { x: main.x + lx, z: main.z + lz, y: main.at(main.x + lx, main.z + lz), yaw: 0 }); }
  const cols = []; let colOn = false; const solid = v => { if (v === colOn) return; colOn = v; for (const c of cols) { const i = colliders.indexOf(c); if (v && i < 0) colliders.push(c); else if (!v && i >= 0) colliders.splice(i, 1); } };
  function init() { /* on the first frame of play: every ore of the later sky files is known, and every other yard piece stands */
    kinds = Object.keys(ITEMS).filter(it => ITEMS[it].natural && !GEMS.skip.includes(it) && !scarce(it) && nodes.some(n => n.d && n.d.item === it && !n.geode)).slice(0, COLS * ROWS);
    place(wheel, GEMS.yard, .8, null); place(box, GEMS.yard.map(([a, b]) => [a + 4, b + 2]), 1.2, wheel);
    GW.position.set(wheel.x, wheel.y, wheel.z); GW.rotation.y = wheel.yaw; GC.position.set(box.x, box.y, box.z); GC.rotation.y = box.yaw;
    inst = new T.InstancedMesh(gemGeo, new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), COLS * ROWS); inst.count = 0; inst.frustumCulled = false; GC.add(inst);
    cols.push({ x: wheel.x, z: wheel.z, r: .7, top: wheel.y + 1.3 }, { x: box.x, z: box.z, r: .9, top: box.y + 2.1 });
    stations.push({ id: 'gemwheel', name: 'Gem wheel', x: wheel.x + Math.sin(wheel.yaw) * .9, z: wheel.z + Math.cos(wheel.yaw) * .9, y: wheel.y, r: 1.7, hidden: () => !on(),
      prompt: () => { if (cut) return cut.done ? 'Gem wheel' : 'Cut the facet'; const it = pick(); if (it) { const o = store()[it]; return `Cut a ${ITEMS[it].name.toLowerCase()} gem (${GEMS.need} pieces)${o ? `, to better the ${CUT[o]} one` : ''}`; } const [n, f] = count(); return f >= kinds.length ? 'Gem wheel: every kind is cut flawless' : `Gem wheel: it takes ${GEMS.need} pieces of one ore`; },
      use: () => { if (cut) return press(); if (pick()) return begin(); const [n, f] = count(); toast(f >= kinds.length ? 'Every kind you can find is in the case, flawless.' : `The wheel takes ${GEMS.need} pieces of one kind of ore, from your pack or the stockpile. ${n} of ${kinds.length} kinds are in the case.`, 5500); } });
    stations.push({ id: 'gemcase', name: 'Gem case', x: box.x + Math.sin(box.yaw) * .8, z: box.z + Math.cos(box.yaw) * .8, y: box.y, r: 1.6, hidden: () => !on(), prompt: () => { const [n, f] = count(); return `Gem case: ${n} of ${kinds.length} kinds${f ? `, ${f} flawless` : ''}`; },
      use: () => { const s = store(), miss = kinds.filter(it => !s[it]).slice(0, 4).map(it => ITEMS[it].name.toLowerCase()), low = kinds.filter(it => s[it] && s[it] < 4).slice(0, 4).map(it => `${ITEMS[it].name.toLowerCase()} (${CUT[s[it]]})`); toast(miss.length ? `Still empty: ${miss.join(', ')}${kinds.filter(it => !s[it]).length > 4 ? ' and more' : ''}.` : low.length ? `Could be cut better: ${low.join(', ')}.` : 'Every place is filled with a flawless gem.', 6500); } });
    fill(); }

  let inited = false, armK = 0;
  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!inited) { inited = true; init(); }
    const o = on(); if (GW.visible !== o) { GW.visible = GC.visible = o; solid(o); if (o) fill(); } if (!o) { if (cut) stop(true); return; }
    const want = cut ? 9 : 0; wheel.spin = lerp(wheel.spin || 0, want, 1 - Math.exp(-3 * dt)); if (wheel.spin > .05) stone.rotation.x += wheel.spin * dt;
    armK = lerp(armK, cut ? 1 : 0, 1 - Math.exp(-8 * dt));
    if (!cut) return; const c = cut;
    if (Math.hypot(hero.pos.x - wheel.x, hero.pos.z - wheel.z) > 3.6 || state.panel) { if (!state.panel) return stop(true); return; }
    hero.yaw = Math.atan2(wheel.x - hero.pos.x, wheel.z - hero.pos.z);
    if (c.done) { if ((c.done -= dt) <= 0) stop(false); return; }
    if (c.pause > 0) { c.pause -= dt; if (c.pause <= 0 && c.next) { c.next = false; facet(); } } else { c.x += c.dir * GEMS.speed[c.f] * dt; if (c.x > 1) { c.x = 1; c.dir = -1; } else if (c.x < 0) { c.x = 0; c.dir = 1; } }
    if (elTick) elTick.style.left = (c.x * 100) + '%';
    if ((c.chip = (c.chip || 0) - dt) <= 0 && K()) { c.chip = .22; const p = held.position; K().spark(p.x, p.y - .04, p.z, cream, .03, .45, (Math.random() - .5) * .6, .5 + Math.random() * .5, (Math.random() - .5) * .6, 4); }
  });
  if (K()) K().late(t => { if (armK < .02) return; K().arms(armK, -1.05, -.5, -1.0, -.55, .16, -.3, .3); if (cut) { K().hand(hp); held.visible = true; held.position.set(wheel.x, wheel.y + 1.62, wheel.z).lerp(hp, .35); held.rotation.set(t * .8, t * 1.1, 0); held.scale.setScalar(.7 + cut.f * .12); } });
  function preview() { const g = new T.Group(), m = new T.Mesh(benchGeo, MAT.prop), s = new T.Mesh(stoneGeo, MAT.prop); s.position.set(0, 1.22, 0); g.add(m, s); g.scale.setScalar(.6); const o = new T.Group(); o.add(g); return [o, .6, .5]; }
  return { preview, wheel, box, store, count, pick, press, get cut() { return cut; }, get kinds() { return kinds; } };
})();
