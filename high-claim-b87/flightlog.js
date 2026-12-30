/* ---------- flight ledger: his best glides and dives kept in a book, medals for them, and a mark to land on ----------
   Own file, loaded after gkit.js (its effects kit). Hooks into shared files are listed in gadgets/GADGET-HOOKS.md.
   Josh's standing ask: keep adding things to acquire, also for the higher skies. He said the diving "feels really good", so
   this one gives his own wings something to aim for. It adds no movement and no button, hands out no ore and hauls nothing.
   What it is: a ledger on a stand in the yard, and a landing mark painted on the grass beside it. From then on every flight
   on his own wings is measured: how far it carried him from take-off to landing, and the longest single dive in it. A
   landing on the mark after a real flight counts as well. Each of the three has four medals to earn, which hang on the
   stand, and each medal pays a small purse. The higher skies are what make the far medals possible, so the ledger keeps
   filling up as he climbs.
   Only his own wings count: a flight that used the griffin, a cable, the skiff, a drum or a wind stream is not written
   down, and neither is one that ends in a fall.
   Draws: the stand (one mesh), up to twelve medals (one instanced mesh), the mark (one mesh). Medals are read by their
   place on the stand and by the words, never by colour. No flash, no shake. */
const FLOG = {
  upgrade: { id: 'a_log', track: 'air', name: 'Flight ledger', desc: 'A ledger on a stand in the yard, and a landing mark on the grass. It keeps your longest glide and your deepest dive, on your own wings only, and counts your landings on the mark. There are medals for each.', mats: { cloudsteel: 3, skyglass: 3, gear: 1 }, fx: { flightLog: 1 } },
  after: 'a_storm',
  glide: [120, 220, 340, 480],   // metres from take-off to landing, for medals 1 to 4
  dive: [25, 50, 90, 140],      // metres of height in one unbroken dive
  mark: [1, 3, 6, 10],          // landings on the mark
  markFrom: 120,                // a landing on the mark counts after a flight of at least this many metres
  markR: 2.6,                   // radius of the mark
  purse: 60,                    // coins for a medal: purse x (1, 2, 3, 4)
  yard: [[-12, -4], [14, 12], [-14, 8], [0, 22]], // preferred spots for the mark (main island local); a search follows
};
{ const u = FLOG.upgrade; if (!UPGRADES.some(x => x.id === u.id)) { let at = UPGRADES.findIndex(x => x.id === FLOG.after); if (at < 0) at = UPGRADES.map(x => x.track).lastIndexOf('air'); UPGRADES.splice(at < 0 ? UPGRADES.length : at + 1, 0, u); } }

const flightlog = (() => {
  const on = () => (ST.flightLog || 0) > 0, store = () => S.flight || (S.flight = { glide: 0, dive: 0, mark: 0, medals: { glide: 0, dive: 0, mark: 0 } }), K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const wood = C('#6d4440'), woodL = C('#8a5a4c'), dark = C('#3d3346'), brass = C('#d9a441'), cream = C('#f6ecd8'), red = C('#d8433a');
  const NAMES = { glide: 'glide', dive: 'dive', mark: 'landings on the mark' }, ROW = ['glide', 'dive', 'mark'], MEDAL = ['', 'first', 'second', 'third', 'fourth'];
  /* the stand: a post, a sloped desk with an open book, and a back board with three rows of four pegs */
  const standGeo = merge([paint(move(CYL(.07, .1, 1, 7), 0, .5, 0), wood), paint(move(new T.BoxGeometry(.8, .06, .55), 0, 1.02, .08, -.45), woodL), paint(move(new T.BoxGeometry(.3, .03, .4), -.16, 1.07, .09, -.45, 0, .06), cream, .1), paint(move(new T.BoxGeometry(.3, .03, .4), .16, 1.07, .09, -.45, 0, -.06), cream, .1), paint(move(new T.BoxGeometry(.03, .035, .4), 0, 1.075, .09, -.45), red),
    paint(move(new T.BoxGeometry(1.1, .8, .05), 0, 1.75, -.2), dark), paint(move(new T.BoxGeometry(1.2, .06, .1), 0, 2.18, -.2), wood), paint(move(new T.BoxGeometry(.06, 1.3, .06), -.52, 1.5, -.2), wood), paint(move(new T.BoxGeometry(.06, 1.3, .06), .52, 1.5, -.2), wood),
    ...[0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => paint(move(CYL(.012, .012, .05, 5), -.36 + c * .24, 2 - r * .25, -.16, 1.5708), brass, .2))),
    /* a small shape at the head of each row: a long wing, a point down, a ring */
    paint(move(new T.BoxGeometry(.13, .025, .02), -.47, 2, -.165), cream, .2), paint(move(new T.ConeGeometry(.035, .1, 4), -.47, 1.75, -.165, 3.1416), cream, .2), paint(move(TOR(.035, .011, 4, 10), -.47, 1.5, -.165), cream, .2),
    ...[0, 1, 2].map(i => paint(move(rough(ICO(.15, 0), .2, 2, i), Math.sin(i * 2.1) * .24, .06, Math.cos(i * 2.1) * .24, 0, i, 0, 1, .6, 1), C('#8f8791')))]);
  const medalGeo = merge([paint(move(CYL(.075, .075, .02, 12), 0, -.09, 0, 1.5708), brass, .35), paint(move(new T.BoxGeometry(.05, .1, .012), 0, -.02, 0), red, .1)]);
  /* the mark: two flat rings and a centre stone, lying on the grass */
  const markGeo = merge([paint(move(new T.RingGeometry(FLOG.markR - .34, FLOG.markR, 28), 0, .16, 0, -1.5708), cream, .12), paint(move(new T.RingGeometry(1.1, 1.38, 22), 0, .16, 0, -1.5708), cream, .12), paint(move(CYL(.36, .42, .2, 10), 0, .1, 0), brass, .25), ...[0, 1, 2, 3].map(i => paint(move(new T.BoxGeometry(.12, .02, .5), Math.sin(i * 1.5708) * 1.9, .16, Math.cos(i * 1.5708) * 1.9, 0, i * 1.5708, 0), cream, .12)),
    /* four short stakes with pennants at the rim, so the mark can be picked out from the air over the grass */
    ...[0, 1, 2, 3].flatMap(i => { const a = i * 1.5708 + .7854, x = Math.sin(a) * FLOG.markR, z = Math.cos(a) * FLOG.markR; return [paint(move(CYL(.03, .04, 1.1, 6), x, .55, z), wood), paint(move(new T.ConeGeometry(.15, .42, 3), x + .2, .95, z, 0, 0, -1.5708, 1, 1, .12), cream, .15), paint(move(ICO(.05, 0), x, 1.13, z), brass, .4)]; })]);
  const mark = { x: 0, y: 0, z: 0 }, stand = { x: 0, y: 0, z: 0, yaw: 0 }, GS = new T.Group(), GM = new T.Group(); GS.visible = GM.visible = false; scene.add(GS, GM);
  { const m = new T.Mesh(standGeo, MAT.prop); m.castShadow = true; GS.add(m); const k = new T.Mesh(markGeo, MAT.prop); GM.add(k); }
  const medals = new T.InstancedMesh(medalGeo, MAT.prop, 12); medals.count = 0; medals.frustumCulled = false; GS.add(medals); const dm = new T.Object3D();
  function hang() { const s = store(); let n = 0; ROW.forEach((k, r) => { for (let c = 0; c < (s.medals[k] || 0); c++) { dm.position.set(-.36 + c * .24, 2 - r * .25, -.14); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); dm.updateMatrix(); medals.setMatrixAt(n++, dm.matrix); } }); medals.count = n; medals.instanceMatrix.needsUpdate = true; }

  const col = { x: 0, z: 0, r: .45, top: 0 }; let colOn = false; const solid = v => { if (v === colOn) return; colOn = v; const i = colliders.indexOf(col); if (v && i < 0) colliders.push(col); else if (!v && i >= 0) colliders.splice(i, 1); };
  const fmt = k => { const s = store(); return k === 'mark' ? `${s.mark}` : `${Math.round(s[k])} m`; }, next = k => FLOG[k][store().medals[k] || 0];
  function init() { /* on the first frame of play, so every other yard piece is already standing */
    const cand = FLOG.yard.slice(); for (let gx = -30; gx <= 30; gx += 2) for (let gz = -30; gz <= 30; gz += 2) { const d = Math.hypot(main.x + gx - HOME.x, main.z + gz - HOME.z); if (d > 9 && d < 30) cand.push([gx, gz, d]); } cand.sort((p, q) => (p[2] || 0) - (q[2] || 0)); let got = false; const R = FLOG.markR;
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue;
      if ([0, 1, 2, 3, 4, 5, 6, 7].some(i => Math.abs(main.at(x + Math.sin(i * .7854) * R, z + Math.cos(i * .7854) * R) - y) > .4)) continue;
      if (colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + R + 1) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < R + 1.5) || stations.some(s => Math.hypot(s.x - x, s.z - z) < (s.r || 2) + R + .6) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + R) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + R + 2 || streamDist(x, z) < R + 2))) continue;
      Object.assign(mark, { x, y, z }); got = true; break; }
    if (!got) { const [lx, lz] = FLOG.yard[0]; Object.assign(mark, { x: main.x + lx, z: main.z + lz, y: main.at(main.x + lx, main.z + lz) }); }
    /* the stand goes at the edge of the mark, on the side away from the cabin, facing the mark */
    let a = Math.atan2(mark.x - HOME.x, mark.z - HOME.z), sx = 0, sz = 0, sy = -1e4; for (const da of [0, .6, -.6, 1.2, -1.2, 3.14]) { sx = mark.x + Math.sin(a + da) * (R + 1.1); sz = mark.z + Math.cos(a + da) * (R + 1.1); sy = main.at(sx, sz); if (sy > -100 && Math.abs(sy - mark.y) < .6 && !colliders.some(c => Math.hypot(c.x - sx, c.z - sz) < c.r + .8)) break; }
    Object.assign(stand, { x: sx, z: sz, y: sy < -100 ? mark.y : sy, yaw: Math.atan2(mark.x - sx, mark.z - sz) });
    GM.position.set(mark.x, mark.y, mark.z); GS.position.set(stand.x, stand.y, stand.z); GS.rotation.y = stand.yaw; Object.assign(col, { x: stand.x, z: stand.z, top: stand.y + 2.2 });
    stations.push({ id: 'flightlog', name: 'Flight ledger', x: stand.x + Math.sin(stand.yaw) * .8, z: stand.z + Math.cos(stand.yaw) * .8, y: stand.y, r: 1.5, hidden: () => !on(),
      prompt: () => { const s = store(); return `Flight ledger: glide ${fmt('glide')}, dive ${fmt('dive')}, on the mark ${s.mark}`; },
      use: () => { const parts = ROW.map(k => { const n = next(k); return n ? (k === 'mark' ? `${n} landing${n === 1 ? '' : 's'} on the mark` : `a ${k} of ${n} m`) : null; }).filter(Boolean); toast(parts.length ? `Next medals: ${parts.join(', ')}. Only your own wings count, and a landing on the mark counts after a flight of ${FLOG.markFrom} m.` : 'Every medal hangs on the stand.', 7500); } });
    hang(); }

  function medal(k, msgs) { const s = store(); let got = 0, pay = 0; while ((s.medals[k] || 0) < 4 && s[k] >= FLOG[k][s.medals[k] || 0]) { s.medals[k] = (s.medals[k] || 0) + 1; pay += FLOG.purse * s.medals[k]; got++; } if (!got) return 0; S.coin += pay; S.stats.earned = (S.stats.earned || 0) + pay; msgs.push(`The ${MEDAL[s.medals[k]]} medal for ${NAMES[k]}: ${pay} coins.`); hang(); return pay; }

  /* one flight: from the last ground he stood on to the next */
  let inited = false, air = null, last = V3(), hadGround = false, dv = null;
  const tainted = () => state.ride || state.zip || state.skiff || state.launch || (typeof streams !== 'undefined' && streams.inside);
  tick.push((t, dt) => {
    if (!S || !state.play) return; if (!inited) { inited = true; init(); }
    const o = on(); if (GS.visible !== o) { GS.visible = GM.visible = o; solid(o); if (o) hang(); } if (!o) { air = null; return; }
    const p = hero.pos;
    if (state.falling) { air = null; hadGround = false; return; }
    if (hero.grounded) {
      if (air && !air.bad && !tainted()) { const s = store(), d = Math.hypot(p.x - air.x, p.z - air.z), msgs = []; let best = false;
        if (dv) { air.dive = Math.max(air.dive, dv - p.y); dv = null; }
        if (d > s.glide + 1 && d >= 40) { best = s.glide > 0 && d < FLOG.glide[0]; s.glide = d; medal('glide', msgs); if (!msgs.length && d >= FLOG.glide[0]) msgs.push(`Your longest glide yet: ${Math.round(d)} m.`); }
        if (air.dive > s.dive + 1 && air.dive >= 12) { const m0 = msgs.length; s.dive = air.dive; medal('dive', msgs); if (msgs.length === m0 && air.dive >= FLOG.dive[0]) msgs.push(`Your deepest dive yet: ${Math.round(air.dive)} m.`); }
        const md = Math.hypot(p.x - mark.x, p.z - mark.z); if (md < FLOG.markR && Math.abs(p.y - mark.y) < 1.5 && d >= FLOG.markFrom) { s.mark++; const m0 = msgs.length; medal('mark', msgs); if (msgs.length === m0) msgs.push(md < .8 ? `Dead centre on the mark. That is ${s.mark}.` : `On the mark. That is ${s.mark}.`); const k = K(); if (k) k.burst(p.x, p.y + .2, p.z, cream, 10, 1.6, .06, 1.2); sfx('ding', 1.4, .6); }
        if (msgs.length) { toast(msgs.join(' '), 5500); if (msgs.some(m => m.includes('medal'))) { sfx('fanfare', 1, .6); sfx('coin', 1.2, .5); } else sfx('ding', 1.2, .4); } }
      air = null; dv = null; last.copy(p); hadGround = true; return; }
    if (!air) { if (!hadGround) return; air = { x: last.x, z: last.z, y: last.y, dive: 0, bad: false }; }
    if (tainted()) air.bad = true;
    if ((hero.dive || 0) > .5) { if (dv === null) dv = p.y; } else if (dv !== null) { air.dive = Math.max(air.dive, dv - p.y); dv = null; }
  });
  function preview() { const g = new T.Group(), m = new T.Mesh(standGeo, MAT.prop); m.scale.setScalar(.48); g.add(m); return [g, .6, .5]; }
  return { preview, mark, stand, store, get air() { return air; } };
})();
