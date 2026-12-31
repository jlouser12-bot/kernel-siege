const PICK_NAMES = ['starter', 'copper', 'bronze', 'skyglass-edged', 'steel', 'sunstone', 'storm', 'prism', 'starmetal', 'sunbrass', 'ember'];
const previewSrc = {}; // models the catalog pictures are drawn from
// The game itself: ore rocks, loose pieces, the pack, the workshop stations, smelting, selling, upgrades.
let S = null;                 // the save (see save.js)
let ST = { ...BASE_STATS };   // what your upgrades add up to
const ISLES = { main, east, spire, reef1, reef2, reef3, belt1, belt2, crest1, crest2, crest3, crest4, crest5, crests2, crests3, crests4, crests5a, crestsr, crests5b, crests6, crests7, crestsm, crestw2, crestw3a, crestw3b, crestw4, crestw4t, crestw5, crestw6, crestwl, crestw7, crestn2, crestn3a, crestn3b, crestn3, crestn4, crestn5, crestn6, crestn7, frost1, frost2, frost3, frost4, frost5, frostn2, frostn3, frostn4, frostn5, frostn6, frostn7, frostnx, frostl2, frostl3, frostlx, frostl4, frostl4t, frostl5, frostl6, frostl7, frostw2, frostw3, frostw4, frostw5, frostwx, frostw6, frostw7, ruin1, ruin2, ember1, ember2, quiet1, wreck1: far[0], wreck2: far[5], wreck3: far[4], wreck4: far[3] };
const HOME = V3(4.2, 0, -1.5);

/* ---------- inventory helpers ---------- */
const packCount = () => Object.values(S.pack).reduce((a, b) => a + b, 0);
const packRoom = () => ST.packCap - packCount();
const have = item => (S.stock[item] || 0) + (S.pack[item] || 0);
function take(item, n) { // from the stockpile first, then the pack
  const a = Math.min(n, S.stock[item] || 0); if (a) S.stock[item] -= a;
  const b = n - a; if (b) S.pack[item] = (S.pack[item] || 0) - b;
  for (const bag of [S.stock, S.pack]) if (!bag[item]) delete bag[item];
}
const give = (bag, item, n = 1) => { bag[item] = (bag[item] || 0) + n; };
const owned = id => !!S.up[id];

function computeStats() {
  ST = { ...BASE_STATS };
  for (const u of UPGRADES) if (S.up[u.id] && u.fx && (!u.gadget || S.equip.includes(u.id))) Object.assign(ST, u.fx);
  ST.regrow *= ST.regrowMul; ST.warm *= ST.warmMul; ST.glideSink *= ST.sinkMul; ST.packCap += ST.packBonus; ST.regrow *= ST.brine; ST.packCap += ST.packBonus2; ST.glideSink *= ST.sinkMul2; ST.pickPower *= ST.powerMul; ST.jump *= ST.jumpMul; ST.magnet *= ST.magnetMul;
  if (ST.anchor >= 3) ST.regrow *= .5; // the wound engine: everything grows back twice as fast
  hero.lantern = ST.lantern;
  bridge.built = !!ST.bridge; bridge.mesh.visible = bridge.built;
  for (const c of cables) c.group.visible = !!ST[c.stat];
  if (typeof engineFx !== 'undefined') engineFx.forEach((m, i) => m.visible = ST.engine > i);
  { const tech = UPGRADES.filter(u => /^p_pack\d+$/.test(u.id) && S.up[u.id]).length, wl = ['a_glider1', 'a_glider2', 'a_glider3', 'a_glider4', 'a_balloon', 'a_storm'].filter(id => S.up[id]).length; hero.setGear(ST.pickTier, ST.packLevel, tech, wl); }
  smelterFix.visible = !ST.smelter;
}

/* ---------- ore rocks ---------- */
const nodes = [];
const nodeGeo = {};
function rockNodeGeo(type, seed) {
  if (window.rockSkin) return rockSkin.boulder(type, seed); /* rockskin.js */
  // a lumpy boulder with seams of ore running right round it and nuggets of the ore standing proud along the seams
  const d = NODE_TYPES[type], g = rough(rough(new T.IcosahedronGeometry(1, 8), .34, 1.05, seed), .12, 3.1, seed + 4);
  const lo = C(d.base[0]), hi = C(d.base[1]), dark = C(d.base[0]).multiplyScalar(.62), vein = d.vein && C(d.vein), hot = vein && C(d.vein).lerp(C('#ffffff'), .35), u = V3();
  const planes = vein ? [0, 1].map(k => V3(hash3(seed, k, 1) - .5, .35 + hash3(seed, k, 2) * .5, hash3(seed, k, 3) - .5).normalize()) : [];
  const seam = v => { if (!vein) return 0; u.copy(v).normalize(); const w = .1 * noise(v.x * 2.2 + seed, v.y * 2.2, v.z * 2.2); let m = 9; planes.forEach((n, k) => { m = Math.min(m, Math.abs(u.dot(n) + w) / (k ? .7 : 1)); }); return 1 - smooth(.035, .12, m); };
  const crack = v => 1 - smooth(.0, .05, Math.abs(noise(v.x * 2.7 + 9 + seed, v.y * 2.7, v.z * 2.7)));
  const parts = [paint(g, (v, c) => { const s = seam(v), band = .5 + .5 * Math.sin(v.y * 7 + noise(v.x * 1.2, v.y, v.z * 1.2 + seed) * 3);
    c.copy(lo).lerp(hi, clamp(v.y * .5 + .5) * .8 + band * .2).lerp(dark, crack(v) * .5 * (1 - s)); if (s > 0) c.lerp(s > .8 ? hot : vein, s); return c; }, v => seam(v) * .45)];
  if (vein) { const p = g.attributes.position, q = V3(), dir = V3(), A = V3(), B = V3(); let i = 0;
    planes.forEach((n, k) => { A.set(1, 0, 0).cross(n).normalize(); B.copy(n).cross(A); const count = k ? 6 : 9;
      for (let j = 0; j < count; j++, i++) { const a = (j + hash3(i, seed, 6) * .7) / count * 6.283; dir.copy(A).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); if (dir.y < -.25) continue;
        let best = -2; for (let t = 0; t < p.count; t += 3) { u.fromBufferAttribute(p, t); const dt = u.dot(dir) / u.length(); if (dt > best) { best = dt; q.copy(u); } }
        const s = (.085 + hash3(i, seed, 2) * .085) * (type === 'copper' ? 1.1 : 1.3), e = [hash3(i, seed, 3) * 6, hash3(i, seed, 4) * 6, hash3(i, seed, 5) * 6], at = q.clone();
        const ng = type === 'star' ? new T.TetrahedronGeometry(1.35, 0) : type === 'pearl' ? new T.SphereGeometry(1.15, 8, 6) : type === 'tin' ? new T.BoxGeometry(1.5, 1.5, 1.5) : type === 'iron' ? new T.BoxGeometry(2.6, .55, 1.6) : type === 'storm' ? new T.ConeGeometry(.9, 3.2, 3) : type === 'brass' ? new T.TorusGeometry(1.05, .38, 5, 12) : type === 'ember' ? move(new T.OctahedronGeometry(1.25, 0), 0, 0, 0, 0, 0, 0, .8, 1.3, .8) : rough(new T.IcosahedronGeometry(1.1, 1), .2, 2.2, seed + i);
        if (type === 'iron' || type === 'storm' || type === 'brass') { ng.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), at.clone().normalize())); e[0] = e[1] = e[2] = 0; } // plates lie on the rock, spikes point out of it, rings sit on it
        parts.push(paint(move(ng, at.x * .97, at.y * .97, at.z * .97, e[0], e[1], e[2], s, s * (type === 'tin' ? 1 : .8), s), (vv, c) => c.copy(vein).lerp(hot, clamp((vv.distanceTo(at) / s - .6) * 1.2)), .55)); } }); }
  return move(merge(parts), 0, .42, 0, 0, 0, 0, 1, .82, .95);
}
['stone', 'copper', 'tin', 'iron', 'storm', 'brass', 'ember', 'star', 'pearl'].forEach(t => nodeGeo[t] = [1, 2, 3].map(s => rockNodeGeo(t, s * 7 + t.length)));
// lodestone: the boulder wears a horseshoe of dark iron bristling with filings (the shape is the tell, not the colour)
nodeGeo.lode = [1, 2].map(s => merge([rockNodeGeo('lode', s * 7 + 4), paint(move(new T.TorusGeometry(.62, .19, 6, 14, 3.7), 0, 1.0, 0, 0, s, -.28), C('#1c1e30'))].concat(Array.from({ length: 8 }, (_, i) => { const e = i < 4 ? 0 : 3.7, a = e - .28, cx = Math.cos(a) * .62, cy = Math.sin(a) * .62, k = (i % 4) - 1.5; return paint(move(new T.ConeGeometry(.04, .34, 4), cx * Math.cos(s) + k * .07, 1.0 + cy + (i < 4 ? -.2 : .12), -cx * Math.sin(s) + k * .07, k * .35, 0, (i < 4 ? 1 : -1) * 1.2 + k * .2), C('#dfe6ff')); }))));
nodeGeo.skyglass = CRYSTALS; nodeGeo.sunstone = SUNSTONES; nodeGeo.heart = STORMHEARTS; nodeGeo.prism = PRISMS; nodeGeo.glacier = GLACIERS; nodeGeo.chime = CHIMES; nodeGeo.bellquartz = [0, 1].map(i => paint(merge([CYL(.3, .36, 1.9 + i * .4, 6).translate(0, .95 + i * .2, 0), CYL(0, .3, .45, 6).translate(0, 2.1 + i * .4, 0), move(TOR(.4, .09, 6, 12), 0, 1.05 + i * .15, 0, 1.5708), CYL(.2, .24, 1.0, 6).translate(.45, .4, .2)]), (v, c) => c.set('#7fc4e8').lerp(C('#f4fdff'), clamp(v.y / 2.2)), .55)); nodeGeo.aurora = AURORAS; Object.assign(nodeGeo, FROST_NODEGEO());
// spring salt: a crust of pale cubes round the hot spring, broken off by hand
nodeGeo.salt = [0, 1].map(s => merge([0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.1 + s * .7, r = i ? .22 + (i % 3) * .13 : 0, k = .2 + (i % 3) * .08; return paint(move(new T.BoxGeometry(k, k, k), Math.cos(a) * r, k * .45, Math.sin(a) * r, .1 * i, a, .12 * (i % 2)), (v, c) => c.set('#d9d3c4').lerp(C('#ffffff'), clamp(v.y * 3)), 0); })));
// lantern caps: a cluster of little glowing mushrooms, picked by hand
nodeGeo.glowsilk = [0, 1].map(s => merge([0, 1, 2].map(i => { const a = i * 2.1 + s, r = i ? .34 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, k = 1 - i * .18; return paint(merge([move(new T.SphereGeometry(.2, 8, 6), 0, .42, 0, 0, 0, 0, k, 2.1 * k, k), move(TOR(.17, .025, 4, 10), 0, .3, 0, 1.5708, 0, 0, k, k, k), move(TOR(.19, .025, 4, 10), 0, .45, 0, 1.3, 0, 0, k, k, k), move(TOR(.15, .025, 4, 10), 0, .6, 0, 1.75, 0, 0, k, k, k)].map(q => move(q, x, 0, z, 0, a, .15 * i))), (v, c) => c.set('#f6f0d8').lerp(C('#bfe9ff'), clamp(v.y * 1.2)), .55); })));
nodeGeo.lamp = [0, 1].map(s => merge([0, 1, 2, 3, 4].map(i => { const a = i * 1.3 + s, r = i ? .3 + (i % 2) * .12 : 0, h = .32 + (i % 3) * .16, x = Math.cos(a) * r, z = Math.sin(a) * r, cap = new T.SphereGeometry(.2 + (i % 2) * .05, 8, 5, 0, 6.283, 0, 1.75); cap.scale(1, .7, 1);
  return [paint(move(CYL(.035, .05, h, 5), x, h / 2, z), C('#f3e6cf')), paint(move(cap, x, h, z), (v, c) => c.set('#ffd27a').lerp(C('#ff9a4a'), clamp((v.y - h) * 4)), 1.35)]; }).flat()));
nodeGeo.moss = [0, 1].map(s => merge([0, 1, 2, 3, 4].map(i => paint(move(rough(ICO(.2 + (i % 3) * .06, 1), .12, 3, 40 + i + s), Math.cos(i * 1.3 + s) * .28, .16 + (i % 2) * .08, Math.sin(i * 1.3 + s) * .28), (v, c) => c.set('#f4f7fb').lerp(C('#bcd3ea'), clamp(.6 - v.y * 2))))));
nodeGeo.wreck = [0, 1].map(s => { const wd = C('#6d4440'), lt = C('#8d583f'), parts = [paint(move(new T.BoxGeometry(.16, .14, 2.6), 0, .12, 0, 0, 0, .06), wd)];
  for (let i = 0; i < 5; i++) { const r = .62 - Math.abs(i - 2) * .09, t = new T.TorusGeometry(r, .05, 5, 9, Math.PI); t.rotateZ(Math.PI); t.translate(0, r + .1, 0); parts.push(paint(move(t, 0, 0, -1 + i * .5, (i + s) % 2 ? .1 : -.08, 0, .18), i % 2 ? lt : wd)); }
  parts.push(paint(move(CYL(.05, .07, 1.5, 6), .1, .8, .2 - s * .5, .3, 0, -.25), wd), paint(move(new T.BoxGeometry(.02, .32, .5), .35, 1.35, .45 - s * .5, .3, 0, -.25), C('#d8433a')), paint(move(new T.BoxGeometry(.5, .4, .5), -.5, .2, .8, 0, .5, .2), C('#e0b04e')), paint(move(new T.BoxGeometry(1.3, .05, .4), .45, .1, -.5, 0, .3, .5), lt));
  return merge(parts); });
nodeGeo.vault = [0, 1].map(s => { const st = C('#5b4a63'), dk = C('#3d3346'); const m = CYL(1.05, 1.2, .5, 14); return merge([paint(rough(m, .06, 2, 60 + s).translate(0, .15, 0), (v, c) => c.copy(dk).lerp(st, clamp(v.y * 2 + .2))),
  paint(move(TOR(.55, .09, 6, 18), 0, .46, 0, Math.PI / 2, 0, 0), C('#c98a3a'), .25), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(1.05, .07, .1), 0, .46, 0, 0, i * 1.047 + s, 0), C('#c98a3a'), .25)), paint(move(CYL(.14, .14, .16, 8), 0, .5, 0), C('#e8c24a'), .5)]); });
nodeGeo.soft = nodeGeo.pit = [0, 1, 2].map(s => { const dirt = C('#7a5a44'), dark = C('#4a332c'); const m = ICO(1, 2); m.scale(1.05, .46, 1.05); return merge([paint(rough(m, .14, 2.4, 70 + s), (v, c) => c.copy(dark).lerp(dirt, clamp(v.y * 3.5 + .35))),
  ...[0, 1, 2, 3].map(i => paint(move(ICO(.16 + (i % 2) * .07, 0), Math.cos(i * 1.7 + s) * .6, .22, Math.sin(i * 1.7 + s) * .6), C(['#8a8fa8', '#c8624a', '#e8c24a', '#b9d2de'][(i + s) % 4]), i === 2 ? .4 : 0)), paint(move(new T.BoxGeometry(.9, .06, .16), .2, .42, -.3, .1, .6 + s, .08), C('#8d583f')), paint(move(CYL(.03, .04, 1.3, 5), .7, .65, .35, 0, 0, -.1), C('#6d4440')), paint(move(new T.BoxGeometry(.3, .18, .02), .84, 1.18, .35, 0, 0, -.1), C('#f2ead8'))]); });
nodeGeo.dig = [0, 1].map(s => { const dirt = C('#6b4a3a'), dark = C('#4a332c'); const m = ICO(.9, 2); m.scale(1, .38, 1); return merge([paint(rough(m, .12, 2.2, 40 + s), (v, c) => c.copy(dark).lerp(dirt, clamp(v.y * 3 + .3))),
  paint(move(new T.BoxGeometry(.62, .42, .44), .1, .3, 0, .25, .5 + s, .2), C('#8d583f')), paint(move(new T.BoxGeometry(.66, .08, .48), .1, .42, 0, .25, .5 + s, .2), C('#e8c24a'), .5),
  paint(move(CYL(.035, .045, 1.5, 5), -.55, .7, .3, 0, 0, .12), C('#6d4440')), paint(move(new T.BoxGeometry(.36, .22, .02), -.42, 1.3, .3, 0, 0, .12), C('#d8433a'))]); });
const ringMat = new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .0, depthWrite: false, side: T.DoubleSide, fog: false });
const ring = new T.Mesh(new T.RingGeometry(.9, 1.02, 40).rotateX(-Math.PI / 2), ringMat); ring.renderOrder = 3; scene.add(ring);

function buildNodes() {
  NODES.forEach(([type, isle, x, z, size], i) => {
    const isl = ISLES[isle], d = NODE_TYPES[type], h = isl.local(x, z); if (h < -100) return;
    const wx = isl.x + x, wz = isl.z + z, wy = isl.y + h, geos = nodeGeo[type];
    const mesh = new T.Mesh(geos[i % geos.length], d.crystal ? MAT.crystal : MAT.prop); mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(wx, wy - .12, wz); mesh.rotation.y = hash3(i, 3, 9) * 6.28; scene.add(mesh);
    const r = d.crystal ? .55 * size : .95 * size, col = { x: wx, z: wz, r, y0: wy - 1, y1: wy + 1.4 * size };
    colliders.push(col);
    nodes.push({ id: `${type}@${isle}:${x},${z}`, isl, lx: x, lz: z, type, d, isle, x: wx, y: wy, z: wz, size: d.crystal ? size * .62 : size, r, mesh, col, hp: d.hp, alive: true, given: 0, shake: 0, grow: 1 });
  });
}
// Put a rock at an offset from where it was first placed. Offsets are saved, so a rock that came back somewhere new stays there.
function placeNode(n, dx = 0, dz = 0) {
  const lx = n.lx + dx, lz = n.lz + dz, h = n.isl.local(lx, lz); if (h < -100) return false;
  n.x = n.isl.x + lx; n.z = n.isl.z + lz; n.y = n.isl.y + h; n.mesh.position.set(n.x, n.y - .12, n.z);
  n.col.x = n.x; n.col.z = n.z; n.col.y0 = n.y - 1; n.col.y1 = n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; return true;
}
const wetRock = (n, x, z, pad) => n.isl === main && Math.hypot(x - POND.x, z - POND.z) < POND.r + pad;
// When a rock is broken, the next one grows a short walk away instead of on the same spot.
function moveNode(n) {
  const h0 = n.isl.local(n.lx, n.lz);
  for (let t = 0; t < 30; t++) {
    const a = Math.random() * 6.28, d = 3 + Math.random() * 5, dx = Math.cos(a) * d, dz = Math.sin(a) * d, lx = n.lx + dx, lz = n.lz + dz, h = n.isl.local(lx, lz);
    if (h < -100 || Math.abs(h - h0) > 2.5 || [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([u, v]) => Math.abs(n.isl.local(lx + u, lz + v) - h) > 1)) continue;
    const wx = n.isl.x + lx, wz = n.isl.z + lz; if (wetRock(n, wx, wz, .3) || stations.some(o => Math.abs((o.y ?? h + n.isl.y) - h - n.isl.y) < 3 && Math.hypot(o.x - wx, o.z - wz) < n.r + 1 && !(o.hidden && o.hidden()))) continue;
    if (colliders.some(c => c !== n.col && Math.hypot(c.x - wx, c.z - wz) < c.r + n.r + 1.6) || nodes.some(o => o !== n && Math.hypot(o.x - wx, o.z - wz) < 3) || Math.hypot(HOME.x - wx, HOME.z - wz) < 4) continue;
    S.nodePos[n.id] = [+dx.toFixed(2), +dz.toFixed(2)]; placeNode(n, dx, dz); return;
  }
}
const nodeOpen = n => n.d.open ? !!n.d.open(n) : n.d.road5 ? frostNodeOpen(n) : n.type === 'star' && n.isle === 'crestn4' ? ST.beacon >= 2 && !!(S && S.road && S.road.n && S.road.n.star) : n.type === 'glowsilk' ? ST.beacon >= 2 && !!(S && S.road && S.road.s && S.road.s.cap) : n.type === 'bellquartz' ? ST.beacon >= 2 && !!(S && S.road && S.road.w.bell) : HI[hiKey(n.isle)] ? !!hiOpen(n.isle) : n.isle.startsWith('frost') ? !!ST.cable6 : n.isle.startsWith('crest') ? ST.beacon >= 2 : n.isle.startsWith('belt') ? !!ST.skylift : n.isle.startsWith('wreck') ? !!ST.ride : true;
function setNodeAlive(n, alive) {
  n.alive = alive; const show = alive && nodeOpen(n); n.mesh.visible = show; n.col.y1 = show ? n.y + 1.4 * n.size : n.col.y0 - 5;
  if (alive) { n.hp = n.d.hp; n.given = 0; }
}
function updateNodes(dt) {
  for (const n of nodes) {
    if (!n.alive) { if (S.nodes[n.id] !== undefined && S.playtime >= S.nodes[n.id]) { delete S.nodes[n.id]; setNodeAlive(n, true); n.grow = 0; } continue; }
    n.grow = Math.min(1, n.grow + dt * 1.5); n.shake = Math.max(0, n.shake - dt * 5);
    const k = n.size * (.5 + .5 * n.hp / n.d.hp) * (1 - Math.pow(1 - n.grow, 3)) * (1 + Math.sin(n.shake * 18) * n.shake * .08);
    n.mesh.scale.set(k, k * (1 - n.shake * .08), k);
  }
}
const lootOf = n => { const L = n.d.loot; if (!L) return n.d.item; let t = 0; for (const [, w] of L) t += w; let r = Math.random() * t; for (const [k, w] of L) if ((r -= w) <= 0) return k; return L[0][0]; };
function hitNode(n, mult = 1) {
  n.hp -= ST.pickPower * mult * (n.d.crystal ? ST.crystalPower : 1); n.shake = 1; sfx('hit', n.d.crystal ? 1.8 : 1);
  const drops = n.d.drops + (SCARCE.has(n.d.item) ? 0 : n.d.crystal ? ST.crystalDrop : n.d.dig ? 0 : ST.extraDrop) + (n.charged > S.playtime ? 3 : 0), want = n.hp <= 0 ? drops : Math.floor((1 - n.hp / n.d.hp) * drops);
  for (; n.given < want; n.given++) spawnChunk(lootOf(n), n.x, n.y + .7 * n.size, n.z, hero.pos);
  for (let i = 0; i < 5; i++) spawnChunk(n.d.item, n.x, n.y + .6 * n.size, n.z, hero.pos, true);
  if (n.hp <= 0 && !SCARCE.has(n.d.item) && Math.random() < ST.bonus) spawnChunk(n.d.item, n.x, n.y + .7 * n.size, n.z, hero.pos);
  if (n.hp <= 0) { setNodeAlive(n, false); moveNode(n); S.nodes[n.id] = S.playtime + n.d.regrow * ST.regrow * (n.d.tier >= SLOW_TIER && n.d.regrow < 1e8 ? SLOW_REGROW : 1); if (n.isle.startsWith('reef')) S.stats.reef = 1; if (n.isle.startsWith('belt')) S.stats.belt = 1; if (n.isle.startsWith('crest')) S.stats.crest = 1; if (n.isle.startsWith('frost')) S.stats.frost = 1; if (HI[hiKey(n.isle)]) S.stats[hiKey(n.isle)] = 1; S.stats.mined++; Save.dirty = true; sfx('break'); if (n.isle === 'spire') S.stats.spire = 1; }
  if (n.hp <= 0 && n.d.crystal && ST.shatter && !hitNode.chain && (hitNode.rest || 0) < S.playtime) { hitNode.rest = S.playtime + 40; hitNode.chain = 1; let k = 0; for (const o of nodes) if (o !== n && o.alive && o.d.crystal && nodeOpen(o) && o.d.tier <= ST.pickTier && Math.hypot(o.x - n.x, o.z - n.z) < 8 && Math.abs(o.y - n.y) < 5) { hitNode(o, 1e6); k++; } hitNode.chain = 0; if (k) { sfx('clink', .5); if (window.road) road.shock(n.x, n.y + .5, n.z); toast(`Shatter note: ${k} more crystal${k > 1 ? 's' : ''} broke with it. It rests for 40 seconds.`, 4000); } else hitNode.rest = 0; }
}

/* ---------- loose pieces ---------- */
const chunks = [];
const chunkGeo = {};
// Every material has its own SHAPE as well as its own colour, so nothing has to be told apart by colour alone.
// The same idea runs through the loose piece, the nuggets in the rock, the bar and every menu picture (they are drawn from these).
const FORM = (() => {
  const ext = (pts, len) => { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); const e = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); e.translate(0, 0, -len / 2); e.rotateY(Math.PI / 2); return e; }; // profile in x,y, run along x after the turn
  const ngon = (n, r, rot = 0, r2 = 0) => Array.from({ length: r2 ? n * 2 : n }, (_, i) => { const a = rot + i / (r2 ? n * 2 : n) * 6.283, rr = r2 && i % 2 ? r2 : r; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  const up = (e, y) => (e.computeBoundingBox(), e.translate(0, y - e.boundingBox.min.y, 0));
  const flat = pts => { const e = ext(pts, .11); e.rotateY(-Math.PI / 2); e.rotateX(-Math.PI / 2); return up(e, -.06); }; // a shape lying flat, like a coin
  return {
    ...FROST_FORMS(),
    lump: id => rough(ICO(.17, 0), .35, 2.5, id.length * 3),
    bar: () => new T.BoxGeometry(.34, .13, .17),
    stone: () => move(new T.CylinderGeometry(.11, .19, .17, 5), 0, 0, 0, 0, .3, 0),                 // a squat five-sided block
    // loose pieces
    copper_ore: () => rough(ICO(.16, 1), .16, 2.2, 5),                                   // a round nugget
    tin_ore: () => move(new T.BoxGeometry(.24, .24, .24), 0, 0, 0, .3, .5, .2),             // a cube
    iron_ore: () => move(new T.BoxGeometry(.36, .08, .24), 0, 0, 0, 0, .3, .12),            // a flat plate
    storm_ore: () => move(new T.ConeGeometry(.15, .36, 3), 0, .03, 0, 0, .4, .25),          // a three-sided spike
    brass_ore: () => move(new T.TorusGeometry(.13, .05, 6, 14), 0, 0, 0, -.25, .5, 0),       // a ring
    ember: () => merge([...[1, -1].map(s => move(new T.ConeGeometry(.15, .2, 4), 0, s * .15, 0, s < 0 ? Math.PI : 0, .4, 0)), move(new T.CylinderGeometry(.06, .06, .12, 4), 0, 0, 0, 0, .4, 0)]), // a diamond split across the middle, held by its core
    skyglass: () => move(new T.ConeGeometry(.1, .42, 6), 0, .04, 0, 0, 0, .2),              // a tall shard
    sunstone: () => new T.DodecahedronGeometry(.17, 0),                                    // a cut gem
    heart: () => up(ext([[-.02, .2], [.1, .2], [.02, .04], [.11, .04], [-.07, -.2], [-.01, -.03], [-.1, -.03]], .08), -.2), // a lightning bolt
    chime: () => merge([move(new T.BoxGeometry(.05, .3, .06), -.07, .07, 0), move(new T.BoxGeometry(.05, .3, .06), .07, .07, 0), move(new T.BoxGeometry(.19, .05, .06), 0, -.08, 0), move(new T.BoxGeometry(.05, .16, .06), 0, -.17, 0)]), // a tuning fork
    salt: () => merge([move(new T.BoxGeometry(.17, .17, .17), -.06, -.06, 0), move(new T.BoxGeometry(.13, .13, .13), .09, -.08, .02, 0, .5, 0), move(new T.BoxGeometry(.12, .12, .12), .01, .08, 0, 0, .3, 0)]), // three stacked cubes
    aurora: () => move(new T.TorusGeometry(.15, .045, 5, 10, 3.6), 0, 0, 0, 0, 0, .9), // an open crescent
    pearl: () => merge([new T.SphereGeometry(.13, 10, 7), move(new T.TorusGeometry(.15, .025, 4, 12), 0, -.02, 0, Math.PI / 2, 0, 0)]), // a ball in a ring
    star_iron: () => { const g = merge([[0, 0, 0], [Math.PI, 0, 0], [0, 0, 1.5708], [0, 0, -1.5708], [1.5708, 0, 0], [-1.5708, 0, 0]].map(r => new T.ConeGeometry(.075, .22, 4).translate(0, .11, 0).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r))))); return move(g, 0, 0, 0, .35, .3, .4); }, // a jack: six points, the star in the rock
    gear: () => { const s = new T.Shape(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 6.283, r = i % 4 < 2 ? .2 : .145; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); })); s.holes.push(new T.Path(ngon(8, .06).reverse().map(p => new T.Vector2(p[0], p[1])))); const e = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }); e.translate(0, 0, -.04); return move(e, 0, 0, 0, -.25, .5, 0); }, // a toothed wheel
    relic: () => merge([move(new T.LatheGeometry([[0, -.18], [.08, -.18], [.13, -.06], [.12, .03], [.05, .1], [.05, .14], [.1, .19]].map(p => new T.Vector2(p[0], p[1])), 9), 0, 0, 0), ...[-1, 1].map(k => move(new T.TorusGeometry(.06, .018, 4, 8), k * .12, .07, 0))]), // a little jar with two handles
    glowsilk: () => merge([move(new T.SphereGeometry(.1, 8, 6), 0, 0, 0, 0, 0, 0, 1, 2.1, 1), move(new T.TorusGeometry(.09, .02, 4, 10), 0, .06, 0, 1.5708), move(new T.TorusGeometry(.09, .02, 4, 10), 0, -.06, 0, 1.5708)]), // a spindle wound with thread
    lampcap: () => { const cap = new T.SphereGeometry(.15, 8, 5, 0, 6.283, 0, 1.75); cap.scale(1, .7, 1); return merge([move(cap, 0, .02, 0), move(new T.CylinderGeometry(.035, .045, .2, 5), 0, -.08, 0)]); }, // a little mushroom
    lodestone: () => merge([move(new T.TorusGeometry(.13, .05, 5, 10, 3.6), 0, 0, 0, 0, 0, -.25), move(new T.BoxGeometry(.11, .07, .11), .12, -.07, 0), move(new T.BoxGeometry(.11, .07, .11), -.14, .02, 0)]), // a horseshoe with two square feet
    bellquartz: () => merge([move(new T.CylinderGeometry(.09, .09, .34, 6), 0, 0, 0), move(new T.TorusGeometry(.12, .035, 5, 10), 0, 0, 0, 1.57)]), // a six-sided column with a raised ring round its middle
    prism: () => merge([move(new T.CylinderGeometry(.08, .08, .22, 6), 0, 0, 0, 0, 0, 1.57), move(new T.ConeGeometry(.08, .1, 6), .16, 0, 0, 0, 0, -1.57), move(new T.ConeGeometry(.08, .1, 6), -.16, 0, 0, 0, 0, 1.57)]), // a rod pointed at both ends
    glacier: () => merge([move(new T.ConeGeometry(.07, .34, 5), 0, .05, 0), move(new T.ConeGeometry(.055, .24, 5), .1, 0, .03, 0, 0, -.5), move(new T.ConeGeometry(.055, .24, 5), -.1, 0, -.02, 0, 0, .5)]), // three icicles
    frostwool: () => merge([[0, 0, 0, .12], [.11, .02, .03, .09], [-.1, .01, -.03, .09], [.02, .09, -.02, .085], [-.02, -.01, .1, .08]].map(p => move(ICO(p[3], 1), p[0], p[1], p[2]))), // a puff
    // bars: each metal is cast in its own mould
    copper: () => up(ext([[-.085, 0], [.085, 0], [.055, .12], [-.055, .12]], .34), -.065),                        // the classic sloped ingot
    tin: () => new T.BoxGeometry(.27, .07, .27),                                                              // a flat square plate
    bronze: () => merge([up(ext([[-.095, 0], [.095, 0], [.07, .11], [-.07, .11]], .36), -.065), move(new T.CylinderGeometry(.07, .082, .05, 12), 0, .068, 0)]), // a cast bar with a round boss raised in the middle
    iron: () => merge([new T.BoxGeometry(.34, .11, .19), move(new T.BoxGeometry(.05, .03, .19), -.09, .07, 0), move(new T.BoxGeometry(.05, .03, .19), .09, .07, 0)]), // a brick with two bands
    steel: () => up(ext([[-.09, 0], [.09, 0], [.09, .035], [.025, .035], [.025, .105], [.09, .105], [.09, .14], [-.09, .14], [-.09, .105], [-.025, .105], [-.025, .035], [-.09, .035]], .34), -.07), // a girder
    stormsilver: () => { const e = ext([[-.18, 0], [.18, 0], [.17, .04], [.1, .05], [.09, .09], [.02, .1], [.01, .145], [-.17, .145]], .17); e.rotateY(-Math.PI / 2); return up(e, -.065); }, // a cast bar, one end cut down in steps
    cloudsteel: () => flat([1, -1].flatMap(s => [0, 1, 2].flatMap(i => [0, 1, 2, 3, 4].map(j => { const a = Math.PI * (j + .5) / 5; return [s * (.12 - i * .12 + Math.cos(a) * .068), s * (.055 + Math.sin(a) * .06)]; })))), // a cast bar with soft scalloped sides, like a cloud
    starmetal: () => flat(ngon(5, .19, .31, .085)),                                                            // a star
    sunbrass: () => { const s = new T.Shape(ngon(10, .22, 0, .15).map(p => new T.Vector2(p[0], p[1]))); s.holes.push(new T.Path(ngon(14, .075).reverse().map(p => new T.Vector2(p[0], p[1])))); const e = new T.ExtrudeGeometry(s, { depth: .09, bevelEnabled: false }); e.translate(0, 0, -.045); e.rotateX(-.25); e.rotateY(.5); return e; }, // a ring with ten rays
    embersteel: () => merge([flat([[0, .22], [.15, 0], [0, -.22], [-.15, 0]]), move(new T.ConeGeometry(.13, .17, 4), 0, .125, 0)]), // a diamond plate with a peak on it
  };
})();
for (const id in ITEMS) {
  const it = ITEMS[id];
  const g = (FORM[id] || (it.bar ? FORM.bar : FORM.lump))(id);
  const c = C(it.color);
  chunkGeo[id] = paint(g, (v, col) => col.copy(c).multiplyScalar(.75 + .5 * clamp(v.y * 3 + .5)), it.glow ? .8 : (id.includes('ore') ? .12 : 0));
}
function spawnChunk(item, x, y, z, awayFrom, debris = false) {
  const m = new T.Mesh(chunkGeo[item], MAT.prop); m.castShadow = !debris;
  let a = Math.random() * 6.28; if (awayFrom) a = Math.atan2(awayFrom.x - x, awayFrom.z - z) + (Math.random() - .5) * 2.6;
  const sp = debris ? 2 + Math.random() * 3 : .7 + Math.random() * 1.1;
  m.position.set(x + Math.sin(a) * .5, y, z + Math.cos(a) * .5); m.scale.setScalar(debris ? .22 + Math.random() * .2 : 1);
  scene.add(m);
  chunks.push({ item, m, v: V3(Math.sin(a) * sp, 3.2 + Math.random() * 2.2, Math.cos(a) * sp), age: 0, debris, rest: false, spin: V3(Math.random() * 8, Math.random() * 8, Math.random() * 8), full: 0 });
}
function updateChunks(dt) {
  const hp = hero.pos;
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i], p = c.m.position; c.age += dt;
    let gone = c.debris && c.age > .8 || p.y < -45;
    if (!gone && !c.debris && c.age > .45) { // hop into the pack when you are close enough and have room
      const dx = hp.x - p.x, dy = hp.y + .9 - p.y, dz = hp.z - p.z, d = Math.hypot(dx, dy, dz);
      if (d < ST.magnet && packRoom() > 0 && !state.falling) {
        c.rest = false; const pull = 9 + c.age * 4; c.v.set(dx / d * pull, dy / d * pull + 1.5, dz / d * pull);
        if (d < .55) { give(S.pack, c.item); Save.dirty = true; sfx('pick'); hero.squashV += .6; gone = true; UI.bump(); }
      } else if (d < 1.4 && packRoom() <= 0) { c.full += dt; if (c.full > .1 && performance.now() - (updateChunks.told || 0) > 5000) { updateChunks.told = performance.now(); toast('Pack is full. Unload at the stockpile.'); } }
    }
    if (gone) { scene.remove(c.m); chunks.splice(i, 1); continue; }
    if (c.rest) continue;
    c.v.y -= 22 * dt; p.addScaledVector(c.v, dt);
    c.m.rotation.x += c.spin.x * dt; c.m.rotation.y += c.spin.y * dt;
    const g = groundAt(p.x, p.z, p.y + .6) + .1;
    if (p.y < g && c.v.y < 0) {
      p.y = g; if (c.v.y > -2.5) { c.v.set(0, 0, 0); c.rest = !c.debris; } else { c.v.y *= -.35; c.v.x *= .55; c.v.z *= .55; c.spin.multiplyScalar(.5); }
    }
  }
}

/* ---------- mining ---------- */
const mining = { target: null, told: 0, hitDone: false };
function findTarget() {
  let best = null, bs = 1e9; const fx = Math.sin(hero.yaw), fz = Math.cos(hero.yaw), cx = -Math.sin(state.camYaw), cz = -Math.cos(state.camYaw);
  for (const n of nodes) {
    if (!n.alive) continue; const dx = n.x - hero.pos.x, dz = n.z - hero.pos.z, d = Math.hypot(dx, dz) - n.r;
    if (d > 1.5 || Math.abs(n.y - hero.pos.y) > 2.2) continue;
    const facing = Math.max((dx * fx + dz * fz), (dx * cx + dz * cz)) / (d + n.r + .01); if (facing < -.2) continue;
    const score = d - facing * .8; if (score < bs) { bs = score; best = n; }
  }
  return best;
}
function updateMining(dt, wantMine) {
  const n = mining.target = state.panel || state.zip || !hero.grounded ? null : findTarget();
  ring.visible = !!n; if (n) { ring.position.set(n.x, n.y + .08, n.z); ring.scale.setScalar(n.r * 1.25); ringMat.opacity = .35 + .2 * Math.sin(state.t * 4); }
  let active = false;
  if (n && wantMine) {
    if (ST.pickTier < n.d.tier) { if (state.t - mining.told > 2.5) { mining.told = state.t; toast(`${n.d.name} is too hard for your ${PICK_NAMES[ST.pickTier]} pick. It needs the ${PICK_NAMES[n.d.tier]} pick, made at the workbench under Tools.`, 4500); sfx('clink'); } }
    else {
      active = true; let d = Math.atan2(n.x - hero.pos.x, n.z - hero.pos.z) - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); hero.yaw += d * (1 - Math.exp(-14 * dt));
      hero.swing += dt / ST.swing;
      if (hero.swing > .56 && !mining.hitDone) { mining.hitDone = true; hitNode(n); }
      if (hero.swing >= 1) { hero.swing = 0; mining.hitDone = false; }
    }
  }
  if (!active) { if (hero.swing > 0) { hero.swing += dt / ST.swing; if (hero.swing >= 1 || hero.swing < .3) { hero.swing = 0; mining.hitDone = false; } } }
  hero.mine = lerp(hero.mine, active || hero.swing > 0 ? 1 : 0, 1 - Math.exp(-(active ? 16 : 7) * dt));
  return active;
}

/* ---------- the workshop yard: stations you walk up to and press X ---------- */
const stations = [];
const smelterGlow = new T.PointLight('#ff8a3c', 0, 8, 1.8);
let smelterFix = new T.Group(), smelterFire = null;
const zip = { group: new T.Group(), A: V3(), B: V3(), stat: 'zip' }, cables = [zip]; let lastCamp = null; // lastCamp: where a fall puts you back (the last cable you rode in on)
(() => {
  const wood = (h = '#a56a48') => C(h).multiplyScalar(.85 + R() * .3);
  const place = (parts, x, z, ry = 0, mat = MAT.prop) => { const m = new T.Mesh(merge(parts), mat); m.position.set(x, main.local(x, z), z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const rbox = (w, h, d, x, y, z, c, ry = 0, rz = 0, glow = 0) => paint(move(new T.RoundedBoxGeometry(w, h, d, 1, .03), x, y, z, 0, ry, rz), c, glow);
  const cylp = (a, b, h, x, y, z, c, n = 8, glow = 0, rx = 0, rz = 0) => paint(move(CYL(a, b, h, n), x, y, z, rx, 0, rz), c, glow);

  // stockpile: a big open crate
  let x = 3.2, z = -5.6; const P = [];
  P.push(rbox(2.0, .12, 1.4, 0, .1, 0, wood('#8d583f')));
  for (const s of [-1, 1]) { P.push(rbox(2.0, .8, .1, 0, .5, s * .7, wood())); P.push(rbox(.1, .8, 1.4, s * 1.0, .5, 0, wood())); P.push(rbox(.14, .95, .14, s * 1.0, .5, .7, wood('#6d4440'))); P.push(rbox(.14, .95, .14, s * 1.0, .5, -.7, wood('#6d4440'))); }
  P.push(rbox(.5, .32, .04, 0, .55, .76, C('#f2dcbc'))); P.push(rbox(.28, .14, .05, 0, .55, .78, C('#3b7f86')));
  place(P, x, z, .25); colliders.push({ x, z, r: 1.0, y0: 0, y1: 2.6 });
  const pile = new T.Group(); pile.position.set(x, main.local(x, z) + .2, z); pile.rotation.y = .25; scene.add(pile);
  stations.push({ id: 'stock', name: 'Stockpile', x, z, r: 2.5, pile, prompt: () => packCount() ? 'Unload your pack' : 'Stockpile (your pack is empty)', use: unloadPack });

  // trade post: a flag pole, a scale and a mail crate for the merchant ship
  x = .2; z = -4.2; const Tp = [];
  Tp.push(cylp(.07, .1, 4.2, 0, 2.1, 0, wood('#6d4440'), 6)); Tp.push(paint(move(new T.BoxGeometry(1.2, .7, .03), .62, 3.75, 0), (v, c) => c.copy(C(Math.floor(v.x * 5) % 2 ? '#f2dcbc' : '#e2664f'))));
  Tp.push(rbox(1.3, .1, .8, .9, .95, 0, wood('#b87f52'))); for (const [a, b] of [[.35, -.3], [1.45, -.3], [.35, .3], [1.45, .3]]) Tp.push(rbox(.1, .95, .1, a, .47, b, wood('#6d4440')));
  Tp.push(cylp(.03, .03, .5, .9, 1.25, 0, C('#e6a94c'), 5)); Tp.push(rbox(.8, .03, .05, .9, 1.5, 0, C('#e6a94c'))); for (const s of [-1, 1]) Tp.push(cylp(.17, .1, .06, .9 + s * .36, 1.3, 0, C('#e6a94c'), 8));
  Tp.push(rbox(.7, .6, .6, -.75, .3, .1, wood('#c79060'), .3)); Tp.push(paint(move(ICO(.12, 1), 0, 4.28, 0), C('#ffc45e'), 1.2));
  place(Tp, x, z, -.5); colliders.push({ x: x + .7, z: z + .3, r: .8, y0: 0, y1: 2.6 });
  stations.push({ id: 'trade', name: 'Trade post', x: x + .6, z: z + .3, r: 2.4, prompt: () => 'Sell at the trade post', use: () => UI.open('trade') });

  // workbench: a heavy table with a vice, a plan and a tool rack
  x = 6.3; z = -3.4; const Wb = [];
  Wb.push(rbox(2.4, .16, 1.1, 0, .98, 0, wood('#b87f52'))); for (const [a, b] of [[-1, -.4], [1, -.4], [-1, .4], [1, .4]]) Wb.push(rbox(.16, .95, .16, a, .47, b, wood('#6d4440')));
  Wb.push(rbox(2.1, .08, .9, 0, .3, 0, wood('#8d583f'))); Wb.push(rbox(.9, .02, .6, -.45, 1.07, 0, C('#dfeee8'), .15)); Wb.push(rbox(.5, .02, .03, -.45, 1.085, .1, C('#3b7f86'), .15)); Wb.push(rbox(.3, .02, .03, -.55, 1.085, -.1, C('#e2664f'), .15));
  Wb.push(rbox(.3, .26, .22, .8, 1.18, .25, C('#5b6b7c'))); Wb.push(cylp(.03, .03, .4, .8, 1.25, .45, C('#b9c6d6'), 5, 0, 0, Math.PI / 2));
  const nWb = Wb.length; Wb.push(rbox(2.4, 1.0, .08, 0, 1.75, -.52, wood('#8d583f'))); for (let i = 0; i < 4; i++) Wb.push(cylp(.03, .03, .6, -.8 + i * .5, 1.8, -.45, C(['#b9c6d6', '#e08a4c', '#d9b45a', '#8d583f'][i]), 5, 0, 0, .2 * (i - 1.5))); if (window.HELD && HELD.toolwall) { Wb.length = nWb; Wb.push(rbox(2.64, 1.66, .05, 0, 2.03, -.61, C('#8d583f'))); } /* toolwall.js hangs his real tools here; this plain back throws the shadow for them */
  Wb.push(paint(move(ICO(.13, 1), 1.05, 1.2, -.3), C('#ffc45e'), 1.6));
  place(Wb, x, z, -.1); colliders.push({ x, z, r: 1.05, y0: 0, y1: 2.8 });
  stations.push({ id: 'bench', name: 'Workbench', x, z: z + .5, r: 2.5, prompt: () => 'Open the catalog', use: () => UI.open('catalog') });

  // smelter: a squat stone furnace with a chimney; cold and cracked until relit
  x = 10.4; z = -3.3; const Sm = [];
  const stone = () => C('#6f5563').multiplyScalar(.8 + R() * .45);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r * .35, rad = 1.05 - r * .1; if (r < 2 && i === 2) continue; Sm.push(paint(move(rough(new T.BoxGeometry(.72, .5, .5), .08, 2, r * 9 + i), Math.sin(a) * rad, .28 + r * .46, Math.cos(a) * rad, 0, a), stone())); }
  Sm.push(cylp(.55, .98, .6, 0, 2.2, 0, C('#5b4a63'), 9)); Sm.push(cylp(.3, .42, 1.7, 0, 3.2, 0, C('#6f5563'), 8)); Sm.push(cylp(.4, .34, .2, 0, 4.1, 0, C('#8a6f7c'), 8));
  Sm.push(rbox(.9, .1, .6, 1.5, .5, .3, wood('#8d583f'), .2)); Sm.push(rbox(.1, .5, .1, 1.2, .25, .1, wood('#6d4440'))); Sm.push(rbox(.1, .5, .1, 1.8, .25, .5, wood('#6d4440')));
  const sm = place(Sm, x, z, -.9); previewSrc.smelter = sm; colliders.push({ x, z, r: 1.25, y0: 0, y1: 4 });
  const a0 = 2 / 9 * 6.28 + .17 - .9; // the mouth of the furnace, in world space
  smelterFire = new T.Mesh(paint(ICO(.3, 1), C('#ff8a2c'), .9), MAT.prop); smelterFire.position.set(x + Math.sin(a0) * .55, sm.position.y + .45, z + Math.cos(a0) * .55); scene.add(smelterFire);
  smelterGlow.position.copy(smelterFire.position).add(V3(Math.sin(a0) * .6, .4, Math.cos(a0) * .6)); scene.add(smelterGlow);
  smelterFix = place([rbox(.9, .06, .5, 0, 1.2, 1.12, wood('#8d583f'), 0, .5), rbox(.9, .06, .5, 0, 1.1, 1.15, wood('#a56a48'), 0, -.4), cylp(.2, .2, .04, .7, 1.9, .8, C('#3b7f86'), 6)], x, z, -.9 + a0 + .9);
  stations.push({ id: 'smelter', name: 'Smelter', x: x + Math.sin(a0) * 1.3, z: z + Math.cos(a0) * 1.3, r: 2.4, prompt: () => ST.smelter ? 'Use the smelter' : 'The smelter is cold. Relight it at the workbench', use: () => ST.smelter ? UI.open('smelter') : toast('Relight the smelter at the workbench first: 6 stone.') });

  // cables: the hilltop zipline to the spire, then the lines up through the canyon reefs (each appears when built)
  const post = (isl, lx, lz) => { const q = V3(isl.x + lx, 0, isl.z + lz); q.y = isl.y + isl.local(lx, lz) + 3.2; return q; };
  const cable = (c, a, bq, name) => { c.A.copy(a); c.B.copy(bq); c.sag = Math.min(5, a.distanceTo(bq) * .06); const Z = [];
    for (const q of [a, bq]) { Z.push(paint(move(CYL(.1, .15, 3.4, 6), q.x, q.y - 1.6, q.z), C('#6d4440'))); Z.push(paint(move(new T.BoxGeometry(.9, .12, .12), q.x, q.y, q.z, 0, Math.atan2(bq.x - a.x, bq.z - a.z) + Math.PI / 2), C('#6d4440'))); Z.push(paint(move(ICO(.14, 1), q.x, q.y + .2, q.z), C('#ffc45e'), 1.4)); }
    const pts = []; for (let i = 0; i <= 24; i++) pts.push(zipPoint(i / 24, V3(), c)); Z.push(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .035, 5), C('#e0b483')));
    const zm = new T.Mesh(merge(Z), MAT.prop); zm.castShadow = true; zm.frustumCulled = false; c.group.add(zm); scene.add(c.group);
    for (const [q, dir] of [[a, 1], [bq, -1]]) stations.push({ id: 'zip' + dir, name, x: q.x, z: q.z, y: q.y - 3.2, r: 2.2, hidden: () => !ST[c.stat], prompt: () => 'Ride the ' + name.toLowerCase(), use: () => { state.zip = { t: dir > 0 ? 0 : 1, dir, c }; hero.grounded = false; sfx('zip'); } }); };
  const a = V3(19.2, 0, -16.8); a.y = main.local(a.x, a.z) + 3.2; const bq = V3(spire.x + 3.4, 0, spire.z + 4.6); bq.y = spire.at(bq.x, bq.z) + 3.2;
  cable(zip, a, bq, 'Zipline');
  const more = (stat, A, B, name) => { const c = { group: new T.Group(), A: V3(), B: V3(), stat }; cables.push(c); cable(c, A, B, name); };
  more('lift', post(spire, -0.5, -5.2), post(reef1, 7.6, 3.4), 'Reef cable');
  more('homeline', post(main, -4, -24.5), post(reef1, 8.4, -1.3), 'Home line');
  more('cable2', post(reef1, -8.5, 4.5), post(reef2, 5, -1.8), 'Amber stack cable');
  more('cable3', post(reef2, -5.6, -3.9), post(reef3, 7.5, 5.5), 'Old works cable');
  more('skylift', post(reef3, -6.5, -4.5), post(belt1, 9, 6.5), 'Engine lift');
  more('cable4', post(belt1, -9.5, 3.5), post(belt2, 6, -3.5), 'Thunderhead cable');
  more('cable5', post(belt2, -6.5, .5), post(crest1, 3.5, -7.2), 'Beacon line');
  more('cable6', post(crest1, 8.5, 5.5), post(crest2, -6.5, -3), 'Crown cable');
  more('chime', post(crest1, -10, -5.5), post(crest3, 6.2, 1.8), 'Chime line');
  more('deepLine', post(crest1, -7.6, 8.6), post(crests7, 4, -9.5), 'Deep line');
  more('bellLine', post(crest1, -11.3, 1.2), post(crestw7, 8.6, 2.5), 'Bell line'); more('anvilLine', post(crest1, 1.5, -9.8), post(crestn7, -2, 8.8), 'Anvil line');
  more('cable7', post(crest2, 6.5, -2.5), post(frost1, -6, 6), 'Frost line');
  more('aurora', post(frost1, -3, 10.4), post(frost4, 3.4, -5.6), 'Aurora line');
  more('cable8', post(frost1, 5.5, 2.5), post(frost2, -2, -3), 'Upper frost cable');
  more('kettleLine', post(frost1, .5, -11.5), post(frostn7, 4.5, 8.5), 'Kettle line'); more('loomLine', post(frost1, 2, 9), post(frostl7, -8, -4), 'Loom line'); more('jawLine', post(frost1, 9.3, -1.5), post(frostw7, -3.5, 7), 'Jaw line');
  more('cable9', post(frost2, 5.5, -2.8), post(ruin1, -5.5, 3.8), 'Ruin line');
  more('cable10', post(ruin1, 3.5, -4.5), post(ruin2, -5, 3.2), 'Colonnade cable');
  more('cable11', post(ruin2, 4.5, -3.5), post(ember1, -5.5, 3.5), 'Ember line');
  more('cable12', post(ember1, 4.5, 5), post(ember2, -4.5, -2.8), 'Cinder cable');
  more('cable13', post(ember2, -1.8, -5.6), post(quiet1, 2, 8), 'The long cable');
})();
function zipPoint(t, out, c = zip) { return out.lerpVectors(c.A, c.B, t).setY(lerp(c.A.y, c.B.y, t) - Math.sin(t * Math.PI) * (c.sag || 2.2)); }
// Ore cart: a linked machine on the home line. Load the pack on the first reef; the cart rolls down to the stockpile and comes back.
const cart = (() => {
  const line = cables.find(c => c.stat === 'homeline'), grp = new T.Group(), wood = C('#8d583f');
  const body = new T.Mesh(merge([paint(move(new T.BoxGeometry(.9, .5, .6), 0, -.75, 0), wood), paint(move(new T.BoxGeometry(.96, .08, .66), 0, -.5, 0), C('#6f86a8')), paint(move(CYL(.03, .03, .55, 5), 0, -.25, 0), C('#6d4440')), paint(move(CYL(.16, .16, .1, 10), 0, .02, 0, Math.PI / 2), C('#e0b04e'))]), MAT.prop); body.castShadow = true; grp.add(body);
  const wheel = new T.Mesh(paint(move(new T.BoxGeometry(.5, .05, .05), 0, .02, .07), C('#6d4440')), MAT.prop); grp.add(wheel);
  const load = new T.Mesh(merge([0, 1, 2, 3].map(i => paint(move(ICO(.17, 0), -.25 + i * .17, -.42, (i % 2 - .5) * .2), C(['#c8624a', '#ffb52e', '#b9d2de', '#c8624a'][i]), .15))), MAT.prop); grp.add(load);
  const back = new T.Mesh(new T.PlaneGeometry(1.1, .13), new T.MeshBasicMaterial({ color: '#2a2233', transparent: true, opacity: .8, depthTest: false, fog: false })), fill = new T.Mesh(new T.PlaneGeometry(1, .08), new T.MeshBasicMaterial({ color: '#ffc45e', depthTest: false, fog: false })); back.renderOrder = 5; fill.renderOrder = 6; back.position.y = fill.position.y = .55; fill.position.z = .001; const bar = new T.Group(); bar.add(back, fill); bar.scale.setScalar(2.4); bar.position.y = .6; grp.add(bar);
  scene.add(grp); const TRIP = 22, q = V3();
  stations.push({ id: 'cart', name: 'Ore cart', x: line.B.x - 1.4, z: line.B.z + .6, r: 2.2, hidden: () => !ST.cart, prompt: () => S.cart ? `The cart is ${S.cart.back ? 'coming back' : 'rolling home'}: ${Math.ceil(S.cart.left)} s` : packCount() ? 'Send your pack home in the ore cart' : 'Ore cart (your pack is empty)',
    use: () => { if (S.cart) return toast('The cart is still on the line.'); const n = packCount(); if (!n) return toast('Your pack is empty.'); S.cart = { items: S.pack, left: TRIP, n }; S.pack = {}; Save.tick(true); sfx('zip'); toast(`${n} piece${n > 1 ? 's' : ''} loaded. The cart is rolling home to the stockpile.`); UI.bump(); } });
  tick.push((t, dt) => {
    grp.visible = !!ST.cart; if (!grp.visible) return; const c = S.cart; let u = 1; // u: 1 at the reef, 0 at home
    if (c) { c.left -= dt; u = c.back ? 1 - c.left / (TRIP / 2) : c.left / TRIP;
      if (c.left <= 0 && !c.back) { for (const k in c.items) give(S.stock, k, c.items[k]); toast(`The ore cart reached the stockpile with ${c.n} piece${c.n > 1 ? 's' : ''}.`); sfx('drop'); S.cart = { back: 1, left: TRIP / 2, items: {}, n: 0 }; Save.tick(true); UI.bump(); }
      else if (c.left <= 0) { S.cart = null; Save.dirty = true; } }
    zipPoint(clamp(u * .94 + .03), q, line); grp.position.copy(q); grp.rotation.y = Math.atan2(line.B.x - line.A.x, line.B.z - line.A.z) + Math.PI / 2; wheel.rotation.z = c ? t * 9 : 0; body.rotation.z = c ? Math.sin(t * 5) * .06 : 0;
    load.visible = !!(c && !c.back); bar.visible = !!c; if (c) { const f = c.back ? 1 - c.left / (TRIP / 2) : 1 - c.left / TRIP; fill.scale.x = Math.max(.02, f); fill.position.x = -.5 + f / 2; fill.material.color.set(c.back ? '#9aa3b5' : '#ffc45e'); bar.quaternion.copy(camera.quaternion).premultiply(grp.quaternion.clone().invert()); }
  });
  return grp;
})();
// The storm belt stays out of the world until the lift engine runs; its rocks appear with it.
for (const k in HI) { let was = null; tick.push(() => { const open = !!HI[k](); if (open === was) return; was = open; for (const n of nodes) if (hiKey(n.isle) === k) { n.mesh.visible = open && n.alive; n.col.y1 = open && n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
/* a rock is only there while its island is: the roads of the higher skies open one by one, and their rocks hung in the open air before that */
{ let w = 0; tick.push((t, dt) => { if ((w -= dt) > 0) return; w = .3; for (const n of nodes) { const I = ISLES[n.isle]; if (!I || !I.group || !n.mesh) continue; const shut = !I.group.visible; if (shut) { if (n.mesh.visible) { n.mesh.visible = false; n.col.y1 = n.col.y0 - 5; n.shut = 1; } }
  else if (n.shut) { n.shut = 0; const show = n.alive && nodeOpen(n); n.mesh.visible = show; n.col.y1 = show ? n.y + 1.4 * n.size : n.col.y0 - 5; } } }); }
{ let was = null; tick.push(() => { const open = !!ST.cable6; if (open === was) return; was = open; for (const n of nodes) if (n.isle.startsWith('frost')) { n.mesh.visible = open && n.alive; n.col.y1 = open && n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
{ let was = null; tick.push(() => { const open = ST.beacon >= 2; if (open === was) return; was = open; for (const n of nodes) if (n.isle.startsWith('crest')) { n.mesh.visible = open && n.alive && nodeOpen(n); n.col.y1 = open && n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
{ let was = null; tick.push(() => { const open = !!ST.ride; if (open === was) return; was = open; for (const n of nodes) if (n.isle.startsWith('wreck')) { n.mesh.visible = open && n.alive; n.col.y1 = open && n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
{ let was = null; tick.push(() => { const open = !!ST.skylift; if (open === was) return; was = open; for (const n of nodes) if (n.isle.startsWith('belt')) { n.mesh.visible = open && n.alive; n.col.y1 = open && n.alive ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
// Storm beacon: the second great work, on the thunderhead.
const beaconFx = (() => {
  const x = belt2.x + 1.5, z = belt2.z + 7, y = belt2.y + belt2.local(1.5, 7), mk = parts => { const m = new T.Mesh(merge(parts), MAT.prop); m.position.set(x, y, z); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  const st = C('#56698c'), sil = C('#cfe6ff');
  const tower = mk([paint(move(CYL(1.5, 1.9, 1, 10), 0, .4, 0), C('#5b4a63')), paint(move(CYL(.7, 1.2, 9, 10), 0, 5.2, 0), st), ...[0, 1, 2].map(i => paint(move(TOR(.95 - i * .1, .1, 6, 16), 0, 2.5 + i * 2.6, 0, Math.PI / 2), sil)), paint(move(CYL(1.3, .8, .5, 10), 0, 9.9, 0), sil)]);
  const lamp = mk([paint(move(ICO(.8, 1), 0, 11, 0), C('#b48cff'), 2), ...[0, 1, 2, 3].map(i => paint(move(CYL(.05, .05, 1.8, 5), Math.cos(i * 1.571) * .85, 11, Math.sin(i * 1.571) * .85), sil)), paint(move(CYL(.9, .1, .9, 8), 0, 12.3, 0), st)]);
  const hl = new T.PointLight('#b48cff', 0, 30, 1.6); hl.position.set(x, y + 11, z); scene.add(hl);
  const bcol = { x, z, r: 1.7, y0: y - 1, y1: y - 6 }; colliders.push(bcol);
  tick.push(t => { tower.visible = ST.beacon > 0 && !!ST.skylift; bcol.y1 = tower.visible ? y + 12 : y - 6; lamp.visible = ST.beacon > 1; hl.intensity = lamp.visible ? 10 + 4 * Math.sin(t * 2) : 0; });
  stations.push({ id: 'beacon', name: 'Storm beacon', x: x + 1, z: z - 2.6, r: 2.6, hidden: () => !ST.skylift, prompt: () => ST.beacon > 1 ? 'The storm beacon is lit' : 'The beacon site', use: () => toast(['Bare rock at the highest point anyone has stood. A tower here would be seen from every island: see Great works at the workbench.', 'The tower stands. It needs a lamp of storm crystal.', 'The beacon turns. Far off in the dark cloud, a second light blinks back.'][ST.beacon], 7000) });
  return [tower, lamp];
})();
// Deep drill: a machine behind the workshop that brings up ore by itself. It holds up to 40 pieces; with the feed chute built it is linked to the stockpile and empties itself.
const DRILL = { every: [0, 18, 11, 7, 7], cap: 40, loot: [[], [['stone', 4], ['copper_ore', 4], ['tin_ore', 3]], [['stone', 2], ['copper_ore', 4], ['tin_ore', 3], ['iron_ore', 4]], [['copper_ore', 3], ['tin_ore', 3], ['iron_ore', 5], ['storm_ore', 2], ['sunstone', .6]], [['iron_ore', 4], ['storm_ore', 5], ['prism', 2.5], ['sunstone', 1]]] };
const drillHeld = () => Object.values(S.drill?.n || {}).reduce((a, b) => a + b, 0);
function drillCollect() { const n = drillHeld(); if (!n) return 0; for (const k in S.drill.n) give(S.stock, k, S.drill.n[k]); S.drill.n = {}; Save.dirty = true; return n; }
const drill = (() => {
  const x = main.x - 9, z = main.z - 12, y = main.y + main.local(-9, -12), wood = C('#8d583f'), ironc = C('#9aa3b5');
  const grp = new T.Group(); grp.position.set(x, y, z); grp.visible = false; scene.add(grp);
  const frame = new T.Mesh(merge([...[0, 1, 2, 3].map(i => { const a = i * 1.571 + .785; return paint(move(CYL(.07, .1, 4.2, 6), Math.cos(a) * .75, 2, Math.sin(a) * .75, Math.sin(a) * .28, 0, -Math.cos(a) * .28), wood); }), paint(move(new T.BoxGeometry(1.5, .12, 1.5), 0, .06, 0), C('#5b4a63')), paint(move(new T.BoxGeometry(.7, .1, .7), 0, 4, 0), wood), paint(move(new T.BoxGeometry(.9, .7, .7), 1.25, .35, 0), wood), paint(move(new T.BoxGeometry(.96, .08, .76), 1.25, .72, 0), ironc)]), MAT.prop); frame.castShadow = frame.receiveShadow = true; grp.add(frame);
  const shaft = new T.Mesh(merge([paint(move(CYL(.09, .09, 3.4, 8), 0, 2.2, 0), ironc), paint(move(new T.ConeGeometry(.2, .5, 8), 0, .35, 0, Math.PI), C('#56698c')), paint(move(new T.BoxGeometry(.5, .08, .08), 0, 3.3, 0), C('#e0b04e'))]), MAT.prop); shaft.castShadow = true; grp.add(shaft);
  const fan = new T.Mesh(merge([0, 1, 2, 3].map(i => paint(move(new T.BoxGeometry(.9, .03, .28), Math.cos(i * 1.571) * .5, 0, Math.sin(i * 1.571) * .5, .25, -i * 1.571, 0), C('#e9d9b0')))), MAT.prop); fan.position.y = 4.35; grp.add(fan);
  const back = new T.Mesh(new T.PlaneGeometry(1.1, .13), new T.MeshBasicMaterial({ color: '#2a2233', transparent: true, opacity: .8, fog: false })), fill = new T.Mesh(new T.PlaneGeometry(1, .08), new T.MeshBasicMaterial({ color: '#ffc45e', fog: false })); fill.position.z = .004; const bar = new T.Group(); bar.add(back, fill); bar.scale.setScalar(1.5); bar.position.y = 5; grp.add(bar);
  const col = { x, z, r: 1.2, y0: y - 1, y1: y - 6 }; colliders.push(col);
  stations.push({ id: 'drill', name: 'Deep drill', x: x + 1.4, z: z + 1.3, r: 2.4, hidden: () => !ST.drill, prompt: () => `Deep drill (holding ${drillHeld()} of ${DRILL.cap})`, use: () => UI.open('drill') });
  let pTick = 0;
  tick.push((t, dt) => {
    grp.visible = !!ST.drill; col.y1 = grp.visible ? y + 4 : y - 6; if (!grp.visible || !state.play) return; S.drill ||= { n: {}, t: 0 };
    const full = drillHeld() >= DRILL.cap, every = DRILL.every[ST.drill];
    if (!full) { S.drill.t += dt; if (S.drill.t >= every) { S.drill.t = 0; const L = DRILL.loot[ST.drill]; let tot = 0; for (const [, w] of L) tot += w; let r = Math.random() * tot, pick = L[0][0]; for (const [k, w] of L) if ((r -= w) <= 0) { pick = k; break; } give(S.drill.n, pick, 1); Save.dirty = true; if (ST.hopper) drillCollect(); } }
    fan.rotation.y = full ? fan.rotation.y : t * 5; shaft.position.y = full ? 0 : Math.abs(Math.sin(t * 4)) * .35; shaft.rotation.y = full ? 0 : t * 9;
    const f = full ? 1 : S.drill.t / every; fill.scale.x = Math.max(.02, f); fill.position.x = -.5 + f / 2; fill.material.color.set(full ? '#ff7a5a' : '#ffc45e'); bar.quaternion.copy(camera.quaternion);
    if (state.panel === 'drill' && (pTick += dt) > .25) { pTick = 0; UI.render(); }
  });
  return grp;
})();
// Pack smelter: melts carried ore into ingots, one batch every few seconds, with a little puff of smoke from the pack.
{ let t0 = 0; const puff = new T.Mesh(new T.IcosahedronGeometry(.12, 0), new T.MeshBasicMaterial({ color: '#f2ead8', transparent: true, opacity: 0, depthWrite: false, fog: false })); scene.add(puff); let life = 0;
  tick.push((t, dt) => { if (life > 0) { life -= dt; puff.position.y += dt * .9; puff.scale.setScalar(1 + (1 - life) * 1.6); puff.material.opacity = Math.max(0, life) * .5; } puff.visible = life > 0;
    if (!ST.packSmelt || !state.play || (t0 += dt) < 5) return; t0 = 0;
    const r = RECIPES.find(q => Object.keys(q.in).length === 1 && (!q.needs || ST[q.needs]) && Object.entries(q.in).every(([k, n]) => (S.pack[k] || 0) >= n)); if (!r) return;
    for (const k in r.in) { S.pack[k] -= r.in[k]; if (S.pack[k] <= 0) delete S.pack[k]; } give(S.pack, r.out, 1); S.stats.smelted++; Save.dirty = true; UI.bump(); life = 1; puff.position.set(hero.pos.x - Math.sin(hero.yaw) * .35, hero.pos.y + 1.7, hero.pos.z - Math.cos(hero.yaw) * .35); }); }
// Skiff: a small sky boat, the last step of the air ladder. It waits where you left it (saved), and can be whistled for from the pack menu.
const skiff = (() => {
  /* The cargo barge: a planked sky boat with a carved bird at the bow, a fan of tail feathers for a rudder, and feathered wings of the same make as his own. Each hold upgrade dresses it further. */
  const wood = C('#8d583f'), woodD = C('#6d4440'), woodL = C('#b98a5e'), brass = C('#e0b04e'), cloth = C('#f2ead8'), red = C('#d8433a'), grp = new T.Group(); grp.visible = false; scene.add(grp);
  const NS = 14, NA = 8, sec = i => { const u = i / NS, z = lerp(-1.75, 2.05, u), w = Math.max(.86 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .6), u < .2 ? .46 : .03), d = .62 * (.5 + .5 * Math.sin(Math.PI * Math.pow(u, .9))), top = .3 + .55 * Math.pow(Math.abs(u - .42) * 1.72, 2.2) + (u > .42 ? .12 * (u - .42) : 0); return { z, w, d, top }; };
  const hullG = (() => { const P = [], I = [], N = NA + 1, pt = (i, j, k) => { const s = sec(i), a = j / NA * Math.PI; return [Math.cos(a) * s.w * (1 - .12 * Math.sin(a)) * k, s.top - Math.pow(Math.sin(a), .75) * s.d * (k < 1 ? k - .04 : 1), s.z + (k < 1 && i === 0 ? .07 : 0)]; };
    for (const k of [1, .9]) for (let i = 0; i <= NS; i++) for (let j = 0; j <= NA; j++) P.push(...pt(i, j, k));
    const O = (NS + 1) * N; for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * N + j, b = a + N; I.push(a, a + 1, b, a + 1, b + 1, b); I.push(O + a, O + b, O + a + 1, O + a + 1, O + b, O + b + 1); }
    for (let i = 0; i < NS; i++) for (const j of [0, NA]) { const a = i * N + j, b = a + N; if (j === 0) I.push(a, b, O + a, b, O + b, O + a); else I.push(a, O + a, b, b, O + a, O + b); }
    for (let j = 0; j < NA; j++) { I.push(0, j + 1, j); I.push(O, O + j, O + j + 1); I.push(j, j + 1, O + j, j + 1, O + j + 1, O + j); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const n = g.toNonIndexed(); n.computeVertexNormals(); return n; })();
  const deckG = (() => { const P = []; for (let i = 1; i < NS - 1; i++) { const a = sec(i), b = sec(i + 1), y = .16; P.push(-a.w * .86, y, a.z, b.w * .86, y, b.z, a.w * .86, y, a.z, -a.w * .86, y, a.z, -b.w * .86, y, b.z, b.w * .86, y, b.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; })();
  const railPts = []; for (let i = 0; i <= NS; i++) { const s = sec(i); railPts.push(V3(s.w, s.top + .02, s.z)); } for (let i = NS; i >= 0; i--) { const s = sec(i); railPts.push(V3(-s.w, s.top + .02, s.z)); }
  const rail = r => new T.TubeGeometry(new T.CatmullRomCurve3(railPts, true), 64, r, 5, true);
  const bow = sec(NS), parts = [paint(hullG, (v, c) => { const band = Math.floor((v.y + 1) / .115) % 2; c.copy(band ? wood : woodL).multiplyScalar(.78 + .22 * clamp(v.y * 1.6 + .7)); if (v.y < -.2) c.lerp(C('#5b3a45'), clamp((-.2 - v.y) * 3)); }), paint(deckG, (v, c) => c.copy(Math.floor((v.x + 2) / .2) % 2 ? woodL : wood).multiplyScalar(.82)), paint(rail(.06), woodD),
    paint(move(CYL(.07, .1, 1.0, 6), 0, bow.top + .28, bow.z + .1, .5, 0, 0), woodD), paint(move(ICO(.2, 2), 0, bow.top + .82, bow.z + .36, 0, 0, 0, 1, 1, 1.25), cloth), paint(move(new T.ConeGeometry(.085, .34, 6), 0, bow.top + .78, bow.z + .72, Math.PI / 2 + .25, 0, 0), brass), paint(move(ICO(.035, 1), .13, bow.top + .88, bow.z + .5), C('#2a2230')), paint(move(ICO(.035, 1), -.13, bow.top + .88, bow.z + .5), C('#2a2230')),
    ...[-1, 1].flatMap(s => [-.9, .9].map(z => paint(move(CYL(.035, .045, .62, 5), s * .62, .62, z), woodD))), ...[-1, 1].map(s => paint(move(CYL(.014, .014, 1.8, 4), s * .62, .9, 0, Math.PI / 2, 0, 0), cloth)), ...[-.9, .9].map(z => paint(move(CYL(.014, .014, 1.24, 4), 0, .9, z, 0, 0, Math.PI / 2), cloth)),
    paint(move(CYL(.025, .03, .7, 5), 0, bow.top + .1, bow.z - .45, -.5, 0, 0), woodD), paint(move(ICO(.085, 1), 0, bow.top + .2, bow.z - .12), C('#ffc45e'), 1.45), paint(move(CYL(.1, .07, .05, 6), 0, bow.top + .3, bow.z - .12), woodD),
    ...[0, 1, 2, 3, 4].map(i => { const a = (i - 2) * .3; return move(hero.feather(1.25 - Math.abs(i - 2) * .12, .26, cloth, i % 2 ? red : C('#ffb08f'), 0, .05), 0, .62 + Math.abs(i - 2) * .02, -1.6, .28, a, 0); })];
  const body = new T.Mesh(merge(parts.map(p => { if (!p.attributes.glow) p.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(p.attributes.position.count), 1)); return p; })), MAT.prop); body.castShadow = true; grp.add(body);
  const trim2 = new T.Mesh(merge([paint(rail(.075), brass), ...[-1, 1].flatMap(s => [-.9, .9].map(z => paint(move(ICO(.07, 1), s * .62, .96, z), brass))), paint(move(new T.TorusGeometry(.16, .035, 5, 12), 0, bow.top + .55, bow.z + .22, 1.1, 0, 0), brass)]), MAT.prop); grp.add(trim2);
  const trim3 = new T.Mesh(merge([paint(move(CYL(.03, .04, 1.9, 5), 0, 1.2, -1.15), woodD), ...[0, 1, 2, 3, 4, 5].map(i => paint(move(new T.ConeGeometry(.09, .26, 3), 0, 1.92 - i * .2, -1.02 + i * .36, Math.PI, 0, 0, .25, 1, 1), i % 2 ? red : brass)), paint(move(CYL(.008, .008, 2.3, 3), 0, 1.5, -.1, 1.02, 0, 0), cloth), paint(move(ICO(.07, 1), 0, 2.2, -1.15), brass), paint(move(new T.ConeGeometry(.09, .3, 5), 0, bow.top + 1.08, bow.z + .3, -.5, 0, 0), brass)]), MAT.prop); grp.add(trim3);
  const mkWing = (z, k, lookAt) => [1, -1].map(s => { const side = new T.Group(), root = new T.Group(), inner = new T.Group(), outer = new T.Group(); side.position.set(s * .7, .62, z); side.scale.set(s * k, k, k); grp.add(side); side.add(root); root.add(inner); inner.add(outer); outer.position.x = .7;
    const looks = [1, 3, 4].map(L => [0, 1].map(part => { const m = new T.Mesh(hero.plume(L, part), hero.WM); m.castShadow = true; (part ? outer : inner).add(m); return m; })); return { s, root, inner, outer, looks, z }; });
  const wings = [...mkWing(.35, 1.25), ...mkWing(-.95, .8)]; let fly = 0;
  const crate = (w, h2, x, y, z, c, ry = 0) => paint(move(new T.BoxGeometry(w, h2, w), x, y + h2 / 2, z, 0, ry, 0), c), sack = (x, y, z) => paint(move(ICO(.2, 1), x, y + .15, z, 0, 0, 0, 1, .8, 1.2), cloth), barrel = (x, y, z) => paint(move(CYL(.17, .17, .42, 8), x, y + .21, z), woodD);
  const loads = [[crate(.42, .36, -.25, .17, .45, wood), sack(.28, .17, .5), barrel(-.3, .17, -.2)], [crate(.4, .34, .28, .17, -.15, woodL, .3), sack(-.05, .17, -.6), sack(.3, .17, -.62), barrel(.02, .17, .12)], [crate(.38, .32, -.22, .53, .42, woodL, .2), crate(.36, .3, .22, .51, -.12, wood, -.2), sack(-.28, .59, -.2), paint(move(new T.BoxGeometry(.5, .05, .5), -.22, .86, .42), C('#56698c'))], [crate(.34, .3, 0, .85, .15, woodD, .5), sack(.26, .52, .5), sack(-.02, .5, -.55), barrel(.25, .81, -.12), paint(move(CYL(.012, .012, 1.5, 3), 0, 1.18, .1, Math.PI / 2, 0, .4), cloth)]].map(L => { const m = new T.Mesh(merge(L), MAT.prop); m.castShadow = true; grp.add(m); return m; });
  const HOME_DOCK = () => V3(main.x - .6, main.y + main.local(-.6, -9.6) + 1.5, main.z - 9.6);
  const CAP = () => [0, 120, 200, 300][Math.min(3, ST.skiff | 0)], SPEED = () => [0, 3.2, 4.4, 6.2][Math.min(3, ST.skiff | 0)];
  const B = () => { if (!S.barge) { const d = HOME_DOCK(); S.barge = { mode: 'home', k: 0, f: [d.x, d.y, d.z], t: [d.x, d.y, d.z], items: {} }; } return S.barge; };
  const aboard = () => Object.values(B().items).reduce((a, n) => a + n, 0), r2 = v => +v.toFixed(2);
  let lock = 0; const NUM = ['', 'one', 'two', 'three'], list = bag => Object.keys(bag).map(k => `${bag[k]} ${ITEMS[k].name.toLowerCase().replace(' bar', '')}`).join(', ');
  const dist = b => Math.max(1, Math.hypot(b.t[0] - b.f[0], b.t[1] - b.f[1], b.t[2] - b.f[2])), left = b => Math.ceil((1 - b.k) * dist(b) / SPEED() + (b.hold || 0));
  const go = (b, mode, to) => { const p = grp.position; b.f = [r2(p.x), r2(p.y), r2(p.z)]; b.t = [r2(to.x), r2(to.y), r2(to.z)]; b.k = 0; b.mode = mode; Save.tick(true); };
  const st = { id: 'skiff', name: 'Cargo barge', x: 0, z: 0, y: 0, r: 3, hidden: () => !ST.skiff || (B().mode !== 'wait' && B().mode !== 'home'),
    prompt: () => B().order && B().mode === 'wait' ? `Take your order from the barge (${list(B().items)})` : performance.now() < lock ? 'Order taken. The barge waits here; D-pad right sends it home' : B().mode === 'home' ? 'Cargo barge: call it to you anywhere with D-pad right' : aboard() >= CAP() ? `The barge is full (${CAP()}). D-pad right sends it home` : packCount() ? `Load your pack into the barge (${aboard()} of ${CAP()} aboard)` : `Barge: ${aboard()} of ${CAP()} aboard. D-pad right sends it home`,
    use: () => { const b = B(); if (b.order && b.mode === 'wait') { const what = list(b.items), o = b.order; for (const k in b.items) give(S.pack, k, b.items[k]); b.items = {}; delete b.order; lock = performance.now() + 2500; Save.tick(true); sfx('drop'); UI.bump(); toast(`You take ${what} into your pack: enough for ${NUM[o.n]} ${o.name}. The barge waits here if you want to load it; D-pad right sends it home.`, 7000); return; } if (performance.now() < lock) return; if (b.mode !== 'wait') { toast('The barge rests here until you call it. Press D-pad right (or G) anywhere and it flies out to you.', 6000); return; }
      let room = CAP() - aboard(), n = 0; if (room <= 0) { toast(`The barge is full at ${CAP()} pieces. Press D-pad right to send it home.`); return; } if (!packCount()) { toast('Your pack is empty.'); return; }
      for (const k of Object.keys(S.pack)) { const q = Math.min(S.pack[k], room); if (q <= 0) continue; give(b.items, k, q); S.pack[k] -= q; if (!S.pack[k]) delete S.pack[k]; room -= q; n += q; }
      Save.tick(true); sfx('drop'); UI.bump(); toast(`Loaded ${n} piece${n > 1 ? 's' : ''}. The barge holds ${aboard()} of ${CAP()}. Press D-pad right when you want it to go home.`, 5000); } }; stations.push(st);
  const o = { grp, st, leave() { state.skiff = false; }, whistle() { o.call(); },
    /* He is out on the islands, wants to build something and is short: the yard pours up to three builds' worth from the stockpile and the barge flies it out. The flight is the price. */
    can() { return !!ST.skiff; },
    short(cost, one, many, text) { const now = performance.now(); if (!ST.skiff) { toast(text, 5000); return false; } if (o.asked === one && now - o.askedAt < 10000) { o.asked = ''; return o.request(cost, one, many); } o.asked = one; o.askedAt = now; toast(text + ' Choose it again and the barge brings enough for three.', 7000); return false; },
    request(cost, one, many) { if (!ST.skiff || !state.play) return false; const b = B(), p = hero.pos;
      if (b.order && b.mode !== 'home') { toast(b.mode === 'wait' ? 'Your order is waiting aboard the barge. Press X beside it.' : `The barge already has your order aboard. About ${left(b)} s.`, 4500); return false; }
      if (b.mode !== 'home') { toast('The barge is out already. Send it home first (D-pad right beside it), then ask again.', 5500); return false; }
      if (!hero.grounded) { toast('Stand on solid ground to send for the barge.'); return false; }
      let n = 3, q, mats; for (; n > 0; n--) { mats = {}; for (const k in cost) mats[k] = cost[k] * n; q = quickPlan({ mats }); if (!q.lack.length && (ST.smelter || !q.plan.length)) break; }
      if (!n) { sfx('ui', .6); toast(q.lack.length ? `The stockpile cannot make ${one} yet. Still to mine: ${q.lack.join(', ')}.` : `That needs a smelter at home to pour the bars for ${one}.`, 7500); return false; }
      const net = { ...mats }; for (const r of q.plan) { net[r.out] = (net[r.out] || 0) - 1; for (const k in r.in) net[k] = (net[k] || 0) + r.in[k]; } for (const k in net) if (net[k] > 0) take(k, net[k]);
      b.items = { ...mats }; b.order = { name: n > 1 ? many : one, n }; go(b, 'out', V3(p.x + Math.cos(hero.yaw) * 2.4, p.y + 1.1, p.z - Math.sin(hero.yaw) * 2.4)); b.hold = Math.round(q.secs); S.stats.bargeOrders = (S.stats.bargeOrders || 0) + 1; Save.tick(true); sfx('wake'); UI.bump();
      toast(`The yard ${q.plan.length ? 'pours' : 'packs'} ${list(mats)} and loads the barge: enough for ${NUM[n]} ${b.order.name}.${n < 3 ? ' The stockpile had no more than that.' : ''} It is slow: about ${left(b)} s to reach you.`, 8000); return true; },
    call() { if (!ST.skiff || !state.play || state.panel) return; const b = B(), p = hero.pos, near = Math.hypot(p.x - grp.position.x, p.z - grp.position.z, p.y - grp.position.y) < 10;
      if (b.mode === 'out') { const moved = Math.hypot(p.x - b.t[0], p.z - b.t[2], p.y - b.t[1]) > 6; if (!moved || !hero.grounded) return toast(`The barge is on its way to you. About ${left(b)} s.${moved ? ' Stand on solid ground to send it to where you are now.' : ''}`); go(b, 'out', V3(p.x + Math.cos(hero.yaw) * 2.4, p.y + 1.1, p.z - Math.sin(hero.yaw) * 2.4)); sfx('wake', 1.2); return toast(`The barge turns for where you are now. About ${left(b)} s.`, 4500); } if (b.mode === 'back') return toast(`The barge is on its way home with ${aboard()} piece${aboard() === 1 ? '' : 's'}. About ${left(b)} s.`);
      if (b.mode === 'wait' && near) { go(b, 'back', HOME_DOCK()); sfx('wake'); return toast(`The barge casts off for home with ${aboard()} piece${aboard() === 1 ? '' : 's'}. About ${left(b)} s.`, 5000); }
      if (b.mode === 'home' && near) return toast('The barge is right here. Call it when you are out on the islands.');
      if (!hero.grounded) return toast('Stand on solid ground to call the barge.');
      go(b, 'out', V3(p.x + Math.cos(hero.yaw) * 2.4, p.y + 1.1, p.z - Math.sin(hero.yaw) * 2.4)); sfx('wake'); toast(`You call the barge. It is slow: about ${left(b)} s to reach you.`, 5000); } };
  let shown = '';
  tick.push((t, dt) => { const el = document.getElementById('gull'); grp.visible = !!(S && ST.skiff); if (!grp.visible || !playing()) { if (el && !el.hidden) { el.hidden = true; shown = ''; } return; } const b = B();
    if (b.mode === 'out' || b.mode === 'back') { if (b.hold > 0) b.hold = Math.max(0, b.hold - dt); else b.k = Math.min(1, b.k + SPEED() * dt / dist(b)); Save.dirty = true;
      if (b.k >= 1) { if (b.mode === 'out') { b.mode = 'wait'; sfx('ding'); toast(b.order ? `The barge is here with enough for ${NUM[b.order.n]} ${b.order.name}. Press X beside it to take it.` : 'The barge is here. Press X beside it to load your pack.', 6000); } else { const n = aboard(); for (const k in b.items) give(S.stock, k, b.items[k]); b.items = {}; delete b.order; b.mode = 'home'; if (n) { S.stats.barge = (S.stats.barge || 0) + n; toast(`The barge is home. ${n} piece${n > 1 ? 's are' : ' is'} in the stockpile.`, 5000); UI.bump(); } } Save.tick(true); } }
    const k = b.mode === 'out' || b.mode === 'back' ? b.k : 1, e = k * k * (3 - 2 * k), ferried = !!o.ferry && b.mode === 'home', flying = k < 1 || ferried, arc = k < 1 ? Math.sin(k * Math.PI) * Math.min(14, dist(b) * .12) : 0, px = grp.position.x, pz = grp.position.z;
    const bx = lerp(b.f[0], b.t[0], e), bz = lerp(b.f[2], b.t[2], e), hd = Math.hypot(bx - main.x + .6, bz - main.z + 9.6), lift_ = flying ? 9.5 * smooth(.2, 3.4, hd) * (1 - smooth(32, 56, hd)) * smooth(0, 6, Math.hypot(bx - b.f[0], bz - b.f[2])) * smooth(0, 6, Math.hypot(bx - b.t[0], bz - b.t[2])) : 0; /* up from the dock first, over the cabin and the trees, and the same way down */
    grp.position.set(bx, lerp(b.f[1], b.t[1], e) + arc + lift_ + Math.sin(t * 1.6) * .06, bz); if (o.ferry && b.mode === 'home') { grp.position.add(o.ferry); } /* projects.js: it brings the first stones to a building site at home */
    if (flying) { const dx = grp.position.x - px, dz = grp.position.z - pz; if (Math.hypot(dx, dz) > .0005) { let d = Math.atan2(dx, dz) - grp.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); grp.rotation.y += d * Math.min(1, dt * 3); } }
    grp.rotation.z = Math.sin(t * 1.1) * .04; st.x = grp.position.x; st.z = grp.position.z; st.y = grp.position.y - 1.1; const fill = aboard() / CAP(), tier = Math.min(3, ST.skiff | 0); loads.forEach((m, i) => m.visible = fill > i / 4); trim2.visible = tier >= 2; trim3.visible = tier >= 3;
    fly = lerp(fly, flying ? 1 : 0, 1 - Math.exp(-2.2 * dt)); grp.rotation.x = -fly * .06 + Math.sin(t * .9) * .025; const fold = 1 - fly;
    wings.forEach((w, i) => { const rear = i > 1, on = !rear || tier >= 2; w.looks.forEach((pair, L) => pair.forEach(m => { m.visible = on && L === tier - 1; if (m.visible) m.morphTargetInfluences[0] = fold * .9; })); if (!on) return; const ph = t * (2.4 + fly * 1.6) + (rear ? 1.3 : 0), A = lerp(.03, .36, fly);
      w.root.rotation.set(-.1, 0, lerp(.5, .16, fly) + Math.sin(ph) * A); w.inner.rotation.set(0, lerp(.6, -.05, fly), Math.sin(ph - .5) * A * .35); w.outer.rotation.set(0, lerp(.75, -.05, fly), Math.sin(ph - 1.1) * A * .9 - fly * .1); });
    if (el) { const txt = b.mode === 'home' ? 'Barge at home' : b.mode === 'out' ? (b.hold > 0 ? `Yard is loading the barge, ${left(b)} s` : b.order ? `Barge bringing your order, ${left(b)} s` : `Barge coming, ${left(b)} s`) : b.mode === 'back' ? `Barge home in ${left(b)} s` : `Barge waiting, ${aboard()} of ${CAP()}`; if (txt !== shown) { shown = txt; el.hidden = false; el.className = b.mode === 'home' || b.mode === 'wait' ? 'ready' : ''; el.innerHTML = `<span class="k">D-pad &#9656;</span> ${txt}`; } } });
  return o;
})();
// Maren's notes: a small cairn with a page under the top stone, one on each of five islands.
{ const geo = merge([paint(move(rough(ICO(.34, 1), .05, 2, 5), 0, .2, 0), C('#8c8494')), paint(move(rough(ICO(.26, 1), .04, 2, 6), .05, .58, 0), C('#9a92a0')), paint(move(rough(ICO(.18, 1), .03, 2, 7), -.02, .88, .02), C('#a89fae')), paint(move(new T.BoxGeometry(.3, .012, .22), .04, .76, .03, 0, .4, .08), C('#f2ead8')), paint(move(CYL(.02, .025, 1.5, 5), .42, .75, -.1), C('#6d4440')), paint(move(new T.BoxGeometry(.02, .2, .34), .42, 1.4, .08), C('#d8433a'))]);
  NOTES.forEach((nt, i) => { const isl = ISLES[nt.isle], x = isl.x + nt.x, z = isl.z + nt.z, y = isl.y + isl.local(nt.x, nt.z), m = new T.Mesh(geo, MAT.prop); m.position.set(x, y - .05, z); m.rotation.y = i * 1.3; m.castShadow = true; scene.add(m);
    const open = () => HI[hiKey(nt.isle)] ? !!hiOpen(nt.isle) : nt.isle.startsWith('frost') ? !!ST.cable6 : nt.isle.startsWith('crest') ? ST.beacon >= 2 : nt.isle.startsWith('belt') ? !!ST.skylift : true, col = { x, z, r: .45, y0: y - 1, y1: y + 1 }; colliders.push(col);
    tick.push(() => { const o = open(); if (m.visible !== o) { m.visible = o; col.y1 = o ? y + 1 : y - 6; } });
    stations.push({ id: 'note' + i, name: 'A cairn', x, z, y, r: 1.9, hidden: () => !open(), prompt: () => nt.title ? 'Read the old plate' : S.seen['note' + i] ? 'Read Maren\'s note again' : 'Read the page under the stones', use: () => { UI.note = i; UI.open('note'); } }); }); }
const notesFound = () => NOTES.filter((n, i) => S.seen['note' + i]).length;
// The sunken ruins: fallen colonnades left by the builders, and their gate, which is the fourth great work.
{ const stn = C('#d9cfae'), dk = C('#a89a78'), br = C('#ffcf5a'), cut = stn.old = dk.old = 1, /* ruinstone.js cuts these in blocks when it is on */ col = (x, z, h, tilt = 0) => [paint(move(CYL(.42, .48, h, 10), x, h / 2, z, tilt, 0, tilt * .6), stn), paint(move(new T.BoxGeometry(1.15, .22, 1.15), x, .11, z), dk), ...(h > 3 ? [paint(move(new T.BoxGeometry(1.1, .24, 1.1), x, h + .1, z), dk)] : [])];
  const put = (isl, parts, cols) => { const m = new T.Mesh(merge(parts), MAT.prop); m.position.set(isl.x, 0, isl.z); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); const cs = cols.map(([x, z, r]) => { const c = { x: isl.x + x, z: isl.z + z, r, y0: isl.y - 2, y1: isl.y - 8 }; colliders.push(c); return c; }); tick.push(() => { const on = !!HI.ruin(); if (m.visible !== on) { m.visible = on; for (const c of cs) c.y1 = on ? isl.y + 6 : isl.y - 8; } }); return m; };
  const at = (isl, x, z, parts) => parts.map(p => move(p, 0, isl.y + isl.local(x, z) - .1, 0));
  const A = [[-8.5, -3, 4.6], [-8, 3, 2.2], [6.5, 0, 4.6], [2.5, -8.5, 1.4], [-1, 7, 3.4], [-2, -9.5, 4.6]];
  put(ruin1, A.flatMap(([x, z, h], i) => at(ruin1, x, z, col(x, z, h, h < 3 ? .08 : 0))).concat(at(ruin1, -2.5, 2.6, [paint(move(CYL(.42, .46, 3.6, 10), -2.5, .4, 2.6, 0, .4, Math.PI / 2 - .06), stn)])), A.map(([x, z]) => [x, z, .6]));
  const gx = -2, gz = -5.5, gy = ruin2.y + ruin2.local(gx, gz) - .1, G = (parts) => parts.map(p => move(p, ruin2.x + gx, gy, ruin2.z + gz));
  const mk = parts => { const m = new T.Mesh(merge(G(parts)), MAT.prop); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  const base = mk([paint(move(new T.BoxGeometry(7, .4, 2.2), 0, .2, 0), dk), paint(move(CYL(.6, .66, 1.6, 10), -2.6, 1, 0), stn), paint(move(CYL(.6, .66, 2.4, 10), 2.6, 1.4, 0, 0, 0, .1), stn), paint(move(new T.BoxGeometry(1.6, .5, 1), 1, .55, 1.4, 0, .5, .2), stn)]);
  const pillars = mk([paint(move(CYL(.55, .6, 6.4, 10), -2.6, 3.6, 0), stn), paint(move(CYL(.55, .6, 6.4, 10), 2.6, 3.6, 0), stn), paint(move(new T.BoxGeometry(1.5, .3, 1.5), -2.6, 6.9, 0), dk), paint(move(new T.BoxGeometry(1.5, .3, 1.5), 2.6, 6.9, 0), dk)]);
  const key = mk([paint(move(TOR(2.6, .3, 8, 24, Math.PI), 0, 7, 0), stn), paint(move(new T.BoxGeometry(.7, .9, .7), 0, 9.6, 0), br, 1.6), paint(move(TOR(2.0, .07, 6, 24), 0, 4.2, 0), br, 2)]);
  const c1 = { x: ruin2.x + gx - 2.6, z: ruin2.z + gz, r: .75, y0: gy - 1, y1: gy - 8 }, c2 = { x: ruin2.x + gx + 2.6, z: ruin2.z + gz, r: .75, y0: gy - 1, y1: gy - 8 }; colliders.push(c1, c2);
  tick.push(() => { const on = !!HI.ruin(); base.visible = on; pillars.visible = on && ST.gate >= 1; key.visible = on && ST.gate >= 2; c1.y1 = c2.y1 = on ? gy + (ST.gate >= 1 ? 7 : 2.4) : gy - 8; });
  stations.push({ id: 'gate', name: 'Builders\' gate', x: ruin2.x + gx, z: ruin2.z + gz + 2.2, y: gy, r: 2.6, hidden: () => !HI.ruin(), prompt: () => ST.gate >= 2 ? 'Look through the gate' : 'Look over the broken gate', use: () => toast(ST.gate >= 2 ? 'Through the ring the sky is a different colour: a warm red glow, far up and away. Something is burning quietly up there.' : ST.gate >= 1 ? 'The pillars stand again. The ring that sat between them lies in pieces: it needs a keystone (Great works).' : 'A gate facing nothing but sky. The pillars are down, but the footings are sound. It could be raised again (Great works at the workbench).', 8000) });
  pillars.name = 'gate-pillars'; key.name = 'gate-ring'; previewSrc.gate = pillars; }
// The sky lens on the second ember isle: the fifth great work. Its glass shows the way to the quiet sky.
{ const lx = -1, lz = -1, x = ember2.x + lx, z = ember2.z + lz, y = ember2.y + ember2.local(lx, lz) - .1, st = C('#5a3a3a'), br = C('#ffcf5a'), mk = parts => { const m = new T.Mesh(merge(parts), MAT.prop); m.position.set(x, y, z); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  const base = mk([paint(move(CYL(1.6, 1.9, .5, 12), 0, .25, 0), st), paint(move(CYL(.3, .4, 1.2, 8), 0, 1, 0), st), paint(move(new T.BoxGeometry(.9, .3, .9), 1.1, .6, .6, 0, .5, .3), st)]);
  const frame = mk([...[0, 1, 2].map(i => paint(move(CYL(.09, .12, 3.6, 6), Math.cos(i * 2.094) * 1.1, 2.2, Math.sin(i * 2.094) * 1.1, Math.sin(i * 2.094) * -.3, 0, Math.cos(i * 2.094) * .3), br)), paint(move(TOR(1.5, .14, 8, 28), 0, 4.1, 0, Math.PI / 2), br)]);
  const glass = mk([paint(move(CYL(1.42, 1.42, .1, 28), 0, 4.1, 0), C('#bfeaff'), 1.8), paint(move(CYL(.02, .3, 60, 6), 0, 34, 0), C('#eaf6ff'), 1.2)]);
  const col = { x, z, r: 1.7, y0: y - 1, y1: y - 8 }; colliders.push(col);
  tick.push(() => { const on = !!HI.ember(); base.visible = on; frame.visible = on && !!ST.lensFrame; glass.visible = on && !!ST.lens; col.y1 = on ? y + 2 : y - 8; });
  stations.push({ id: 'lens', name: 'Sky lens', x: x + 2.4, z: z + 1, y, r: 2.6, hidden: () => !HI.ember(), prompt: () => ST.lens ? 'Look up through the lens' : 'Look over the lens mount', use: () => toast(ST.lens ? 'Straight up, where the sky goes pale and still, a single island hangs with something turning slowly on top of it. The skiff could reach it. So could a very long cable.' : ST.lensFrame ? 'The frame stands and points straight up. It needs its glass (Great works).' : 'A round stone mount with three sockets, aimed at the top of the sky. Something large sat here once (Great works at the workbench).', 9000) });
  frame.name = 'lens-frame'; glass.name = 'lens-glass'; previewSrc.lens = frame; }
// Every fire in the world shares ONE light, which sits on whichever lit fire is nearest. More lights would cost every pixel on the console.
const fires = [];
{ const l = new T.PointLight('#ffb060', 0, 10, 1.6); scene.add(l); tick.push(t => { let best = null, bd = 45; const p = hero.pos; for (const f of fires) { if (!f.lit) continue; const d = Math.hypot(p.x - f.x, p.z - f.z) + Math.abs(p.y - f.y); if (d < bd) { bd = d; best = f; } } if (best) { l.position.set(best.x, best.y + (best.h || 1.3), best.z); l.intensity = 7 + Math.sin(t * 9) * 1.1; } else l.intensity = 0; }); }
// The quiet sky: the anchor engine that holds every island to the storm, and Maren, who has been winding it by hand.
const MAREN = [
  ['You came. I hoped the letter would be enough, and I was afraid it would be.', 'I climbed for an answer and found a job. The engine behind me holds every island to the storm. It is running down. I have been winding it by hand for longer than I ever meant to stay.', 'My hands are done. Yours are not. It needs a new mainspring, a governor and a heart: Great works, at your bench. I will keep it turning until you are back.'],
  ['That is the mainspring in. Listen: it has stopped ticking unevenly.', 'The governor next. Then it will hold its speed without a hand on it.'],
  ['It keeps time by itself now. I slept a whole night through, the first in years.', 'One thing left: the heart. It takes a little of every sky you have climbed through.'],
  ['It will run for a hundred years. Longer than either of us needs.', 'I am not going down. I like the quiet, and somebody ought to be here to hear it. But the claim is yours, all of it, right down to the first stone.', 'There is more sky than this, you know. The builders went somewhere. Come and tell me when you find out where.']];
{ const ex = 0, ez = -1.5, x = quiet1.x + ex, z = quiet1.z + ez, y = quiet1.y + quiet1.local(ex, ez) - .1, st = C('#cfc6a8'), dk = C('#8f8468'), br = C('#ffcf5a'), mk = (parts, px = x, py = y, pz = z) => { const m = new T.Mesh(merge(parts), MAT.prop); m.position.set(px, py, pz); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  const base = mk([paint(move(CYL(3, 3.4, 1, 16), 0, .5, 0), st), paint(move(CYL(2.2, 2.6, .5, 16), 0, 1.25, 0), dk), ...[0, 1, 2, 3].map(i => paint(move(CYL(.22, .26, 5.4, 8), Math.cos(i * 1.571 + .785) * 2.5, 3.7, Math.sin(i * 1.571 + .785) * 2.5), st)), paint(move(TOR(2.55, .16, 8, 28), 0, 6.4, 0, Math.PI / 2), dk)]);
  const ringA = mk([paint(TOR(2.0, .13, 8, 32), br), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(3.9, .1, .1), 0, 0, 0, 0, 0, i * 1.047), br))], x, y + 3.8, z);
  const ringB = mk([paint(TOR(1.35, .1, 8, 28), C('#bfeaff')), paint(move(CYL(.07, .07, 2.7, 6), 0, 0, 0), C('#bfeaff'))], x, y + 3.8, z);
  const heart = mk([paint(ICO(.55, 2), C('#ffb52e'), 1.55), paint(move(CYL(.03, .2, 70, 6), 0, 36, 0), C('#fff0c8'), 1.2)], x, y + 3.8, z);
  const col = { x, z, r: 3.3, y0: y - 1, y1: y - 8 }; colliders.push(col);
  const mx = quiet1.x - 5.5, mz = quiet1.z + 4.5, my = quiet1.y + quiet1.local(-5.5, 4.5) - .05, skin = C('#c98f6a'), coat = C('#3f8f84'), red = C('#d8433a'), hair = C('#d9dde4');
  const camp = mk([paint(move(new T.ConeGeometry(1.5, 2.1, 6), -1.9, 1.05, -.6), C('#b98a5e')), paint(move(new T.BoxGeometry(.7, .5, .6), 1.5, .25, -.5, 0, .4, 0), C('#8d583f')),
    paint(move(new T.BoxGeometry(.7, .12, .6), 0, .42, 0), C('#6d4440')), ...[[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25]].map(([a, b]) => paint(move(CYL(.04, .04, .42, 5), a, .21, b), C('#6d4440'))),
    paint(move(new T.ConeGeometry(.42, .8, 10), 0, .86, 0), coat), paint(move(ICO(.2, 2), 0, 1.42, .02), skin), paint(move(ICO(.21, 2), 0, 1.5, -.05, 0, 0, 0, 1, .7, 1), hair), paint(move(ICO(.1, 1), 0, 1.6, -.18), hair), paint(move(TOR(.2, .05, 6, 14), 0, 1.24, 0, Math.PI / 2), red), paint(move(new T.BoxGeometry(.26, .06, .06), 0, 1.585, .13), C('#e0b04e')), paint(move(ICO(.028, 0), .075, 1.45, .185), C('#2b2233')), paint(move(ICO(.028, 0), -.075, 1.45, .185), C('#2b2233')),
    paint(move(CYL(.06, .06, .5, 6), -.2, .75, .3, 1.2), coat), paint(move(CYL(.06, .06, .5, 6), .2, .75, .3, 1.2), coat), paint(move(CYL(.03, .03, 1.3, 5), .9, .65, .3, 0, 0, .25), C('#8d583f')), paint(move(new T.BoxGeometry(.5, .08, .1), 1.05, 1.28, .3, 0, 0, .25), C('#b9c6d6'))], mx, my, mz); camp.rotation.y = 2.5;
  const ccol = { x: mx, z: mz, r: .7, y0: my - 1, y1: my - 8 }; colliders.push(ccol); const fire = { x: mx + 1.2, y: my, z: mz + 1.3, lit: false, h: 1 }; fires.push(fire);
  const fm = mk([paint(move(CYL(.4, .5, .3, 8), 0, .15, 0), C('#5b4a63')), paint(move(ICO(.24, 1), 0, .5, 0), C('#ffb52e'), 1.55)], fire.x, my, fire.z);
  tick.push((t, dt) => { const on = !!HI.quiet(); base.visible = ringA.visible = ringB.visible = camp.visible = fm.visible = on; heart.visible = on && ST.anchor >= 3; fire.lit = on; col.y1 = on ? y + 7 : y - 8; ccol.y1 = on ? my + 1.6 : my - 8; if (!on) return;
    const sp = [.12, .3, .5, .9][ST.anchor | 0] * (ST.anchor ? 1 : .6 + .4 * Math.sin(t * .7)); ringA.rotation.y += dt * sp; ringA.rotation.x = .5; ringB.rotation.y -= dt * sp * 1.6; ringB.rotation.z = .7;
    if (S && state.play && !S.stats.quietSeen && Math.hypot(hero.pos.x - quiet1.x, hero.pos.z - quiet1.z) < 16 && Math.abs(hero.pos.y - quiet1.y) < 10) { S.stats.quietSeen = 1; Save.dirty = true; toast('The quiet sky. No wind at all up here. Something large is turning, slowly, and there is a camp beside it.', 8000); }
    if (S && state.play && ST.anchor >= 3 && !S.seen.summit && !state.panel && hero.grounded && !state.zip && !state.skiff && Math.hypot(hero.pos.x - quiet1.x, hero.pos.z - quiet1.z) < 18 && Math.abs(hero.pos.y - quiet1.y) < 10) { UI.open('summit'); sfx('fanfare'); } });
  stations.push({ id: 'maren', name: 'Maren', x: mx + .6, z: mz + .9, y: my, r: 2.4, hidden: () => !HI.quiet(), prompt: () => 'Talk to Maren', use: () => { S.seen.maren = 1; Save.dirty = true; UI.open('maren'); } });
  stations.push({ id: 'anchor', name: 'The anchor engine', x: x + 3.9, z: z + 1.5, y, r: 2.4, hidden: () => !HI.quiet(), prompt: () => 'Look over the anchor engine', use: () => toast(['Two great rings, one inside the other, turning so slowly you have to watch a mark to see it. Every so often it hesitates.', 'The new mainspring is in. The rings turn evenly now, though still slowly.', 'The governor ticks. The rings keep perfect time.', 'The heart burns steadily and its light goes straight up. The whole sky is tied to this, and it is not going anywhere.'][ST.anchor | 0], 8000) });
  previewSrc.anchor = ringA; }
// The frost crown is cold. Warmth runs down while you are out on the white islands and comes back beside a brazier.
// Nothing is ever lost to the cold: at worst you wake beside the last brazier you warmed at.
const cold = { w: 1, on: false, last: null, braziers: [], shown: '' };
{ const mk = (isl, lx, lz) => { const x = isl.x + lx, z = isl.z + lz, y = isl.y + isl.local(lx, lz), st = C('#5b4a63');
    const m = new T.Mesh(merge([paint(move(CYL(.5, .62, .5, 8), 0, .25, 0), st), paint(move(CYL(.62, .42, .3, 8), 0, .62, 0), C('#3d3346')), ...[0, 1, 2].map(i => paint(move(CYL(.04, .04, .9, 4), Math.cos(i * 2.1) * .45, .3, Math.sin(i * 2.1) * .45, 0, 0, .2), st)), paint(move(ICO(.3, 1), 0, .9, 0), C('#ffb52e'), 1.55), paint(move(ICO(.18, 1), .12, 1.12, .05), C('#ffe98a'), 1.55)]), MAT.prop); m.position.set(x, y, z); m.castShadow = true; m.visible = false; scene.add(m);
    const col = { x, z, r: .7, y0: y - 1, y1: y - 6 }; colliders.push(col); const b = { x, y, z, m, col, isl, lit: false }; cold.braziers.push(b); fires.push(b); };
  mk(frost1, -3.5, 4); mk(frost1, 2.5, -2); mk(frost1, 5.5, -6); mk(frost2, .5, -4.5); mk(frost2, -1.5, 2.8); mk(frost4, 1.8, 3.2); mk(frost5, -2.5, 4.5); mk(frost3, 4.2, 4.8);
  tick.push((t, dt) => { const open = !!ST.cable6; for (const b of cold.braziers) { if (b.m.visible !== open) { b.m.visible = open; b.col.y1 = open ? b.y + 1.2 : b.y - 6; } b.lit = open; }
    const el = document.getElementById('warm'); if (!S || !state.play) return; const p = hero.pos, isl = open && [frost1, frost2, frost4, frost5].find(i => Math.hypot(p.x - i.x, p.z - i.z) < i.R + 10 && Math.abs(p.y - i.y) < 30); cold.on = !!isl && ST.warm < 100;
    if (!state.panel && !state.falling) { if (cold.on) { const b = fires.find(q => q.lit && q.warm !== false && Math.hypot(p.x - q.x, p.z - q.z) < 4.5 && Math.abs(p.y - q.y) < 4); if (b) { cold.w = Math.min(1, cold.w + dt / 4); cold.last = b; if (!S.seen.brazier) { S.seen.brazier = 1; toast('A brazier. Stand by it and the warmth comes back.', 5000); } } else if (!state.zip) cold.w -= dt / (80 * ST.warm); }
      else cold.w = Math.min(1, cold.w + dt / 6);
      if (cold.on && cold.w < .3 && !cold.warned) { cold.warned = 1; toast('You are getting cold. Get back to a brazier.', 4500); sfx('clink'); } if (cold.w > .5) cold.warned = 0;
      if (cold.w <= 0) { const b = cold.last || cold.braziers[0]; if (state.skiff) { state.skiff = false; skiff.park(V3(p.x, p.y, p.z)); } hero.pos.set(b.x + 1.4, b.y + .3, b.z + .6); hero.vel.set(0, 0, 0); hero.glide = 0; look.copy(hero.pos); state.fade = 0; cold.w = .7; cold.warned = 0; S.stats.chills = (S.stats.chills || 0) + 1; toast('The cold got into you. You came round beside the brazier, with everything you were carrying.', 6500); } }
    if (el) { const txt = cold.on || cold.w < .98 && open && isl ? String(Math.round(cold.w * 20)) : ''; if (txt !== cold.shown) { cold.shown = txt; el.hidden = !txt; el.innerHTML = txt ? `Warmth <span class="bar"><i style="width:${Math.max(0, Math.round(cold.w * 100))}%;background:${cold.w < .3 ? '#7fb6e8' : '#ffb52e'}"></i></span>` : ''; } } }); }
// Storm belt weather: now and then lightning comes down on the island you stand on. A struck rock holds the charge for a while and gives more.
const lightning = { t: 30, phase: 0, x: 0, y: 0, z: 0, node: null, charged: null, seen: 0 };
{ const ring = new T.Mesh(new T.TorusGeometry(2.3, .07, 5, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: .7, depthWrite: false })); ring.visible = false; scene.add(ring);
  const bolt = new T.Mesh(merge([0, 1, 2, 3, 4].map(i => move(new T.BoxGeometry(.11, 8.4, .11), Math.sin(i * 2.4) * .5, 4 + i * 8, Math.cos(i * 1.7) * .5, 0, 0, Math.sin(i * 3.1) * .12))), new T.MeshBasicMaterial({ color: '#eaf2ff' })); bolt.visible = false; scene.add(bolt);
  const halo = new T.Mesh(new T.TorusGeometry(.9, .035, 5, 20).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#b48cff', transparent: true, opacity: .8, depthWrite: false })); halo.visible = false; scene.add(halo);
  tick.push((t, dt) => { const L = lightning, c = L.charged; if (c && (c.charged <= S.playtime || !c.alive)) { c.charged = 0; L.charged = null; } halo.visible = !!L.charged; if (L.charged) { halo.position.set(L.charged.x, L.charged.y + 1.1 * L.charged.size + Math.sin(t * 3) * .12, L.charged.z); halo.rotation.y = t * 2; }
    /* Josh, build 61: the strikes read as something shooting at the rocks and added nothing, so the storm no longer strikes. Rocks already charged run out by themselves. */ if (!S || !state.play || state.panel || !ST.skylift || !lightning.on) { ring.visible = bolt.visible = false; return; } const isl = [belt1, belt2, crest1, crest2].find(i => (i === belt1 || i === belt2 || ST.beacon >= 2) && Math.hypot(hero.pos.x - i.x, hero.pos.z - i.z) < i.R + 6 && Math.abs(hero.pos.y - i.y) < 25);
    if (L.phase === 0) { if (!isl) return; if ((L.t -= dt) > 0) return; const rocks = nodes.filter(n => n.alive && n.isl === isl && !n.d.dig), n = Math.random() < .7 && rocks.length ? rocks[Math.random() * rocks.length | 0] : null;
      if (n) { L.x = n.x; L.z = n.z; L.y = n.y; } else { const a = Math.random() * 6.28, d = 4 + Math.random() * 5; L.x = hero.pos.x + Math.cos(a) * d; L.z = hero.pos.z + Math.sin(a) * d; L.y = groundAt(L.x, L.z, hero.pos.y + 6); if (L.y < -1000) { L.t = 2; return; } } L.node = n; L.phase = 1; L.t = 1.7; ring.position.set(L.x, L.y + .45, L.z); sfx('clink'); }
    else if (L.phase === 1) { L.t -= dt; ring.visible = true; ring.scale.setScalar(1.5 - (1.7 - L.t) * .45); ring.material.opacity = .4 + .4 * Math.sin(t * 30);
      if (L.t <= 0) { ring.visible = false; bolt.visible = true; bolt.position.set(L.x, L.y, L.z); bolt.rotation.y = Math.random() * 6; L.phase = 2; L.t = .16; sfx('blast'); if (L.node && L.node.alive) { L.node.charged = S.playtime + 30; L.charged = L.node; L.node.shake = 1; }
        const dx = hero.pos.x - L.x, dz = hero.pos.z - L.z, d = Math.hypot(dx, dz); if (d < 3 && !state.zip && !state.skiff) { const k = 7 / Math.max(d, .4); hero.vel.x += dx * k / 3; hero.vel.z += dz * k / 3; hero.vel.y = 6; hero.grounded = false; hero.squashV = -5; }
        if (!S.seen.bolt) { S.seen.bolt = 1; toast(L.node ? 'Lightning. The rock it struck holds the charge for a while: break it now and it gives more.' : 'Lightning. Stand clear of the ring and it only makes you jump.', 6500); } } }
    else { if ((L.t -= dt) <= 0) { bolt.visible = false; L.phase = 0; L.t = 35 + Math.random() * 25; } } }); }
// The last thing built: one quiet page to mark it.
{ let wait = 0; tick.push((t, dt) => { if (!S || S.seen.whole || !state.play || state.panel || (wait += dt) < 3) return; wait = 0; if (UPGRADES.every(u => u.locked || S.up[u.id]) && hero.grounded && !state.zip && !state.skiff) { UI.open('whole'); sfx('coin'); } }); }
// Thunder charge: RB breaks into every rock close by, then recharges.
const charge = { cd: 0, ring: null, t: 9, shown: '' };
{ const ring = new T.Mesh(new T.TorusGeometry(1, .06, 5, 40).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0, depthWrite: false })); ring.visible = false; scene.add(ring); charge.ring = ring;
  tick.push((t, dt) => { if (state.play && !state.panel) charge.cd = Math.max(0, charge.cd - dt); charge.t += dt; if (charge.t < .5) { ring.visible = true; ring.scale.setScalar(.5 + charge.t * 12); ring.material.opacity = .8 * (1 - charge.t / .5); } else ring.visible = false;
    const el = document.getElementById('charge'); if (!el) return; const txt = !ST.charge || !state.play ? '' : charge.cd > 0 ? `Charge ${Math.ceil(charge.cd)}` : 'Charge ready'; if (txt !== charge.shown) { charge.shown = txt; el.hidden = !txt; el.innerHTML = txt ? `<b class="k">${state.pad ? 'RB' : 'Q'}</b> ${txt}` : ''; el.classList.toggle('ready', txt === 'Charge ready'); } }); }
function blast() {
  if (!ST.charge || !state.play || state.panel || state.zip || state.skiff || state.falling) return false; if (charge.cd > 0) { sfx('clink'); return false; } if (charge.big) return charge.big(); /* bigblow.js, HELD.bigblow */
  let hitAny = 0; for (const n of nodes) { if (!n.alive || !nodeOpen(n) || n.d.tier > ST.pickTier || Math.abs(n.y - hero.pos.y) > 4 || Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z) - n.r > 6 || packRoom() <= 0) continue; hitNode(n, 4); hitAny++; }
  charge.cd = ST.chargeFast ? 15 : 25; charge.t = 0; charge.ring.position.set(hero.pos.x, hero.pos.y + .3, hero.pos.z); sfx('blast'); hero.squashV = -4; if (!hitAny) toast('The charge cracks, but there is no rock close enough.', 3500); return true;
}
// Sorter: sells relics and surplus stone from the stockpile, one piece every few seconds.
const sorter = { t: 0, busy: 0, m: null, keep: 80, look: 0 };
{ const st = stations.find(s => s.id === 'stock'), x = st.x - 1.0, z = st.z - 2.4, y = main.at(x, z), wd = C('#8d583f'), dk = C('#56698c');
  const m = new T.Mesh(merge([paint(move(new T.BoxGeometry(.8, .7, .7), 0, .45, 0), dk), ...[[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25]].map(([a, b]) => paint(move(CYL(.05, .05, .2, 5), a, .08, b), wd)), paint(move(new T.BoxGeometry(.9, .06, .5), .2, .95, 0, 0, 0, .5), wd), paint(move(new T.BoxGeometry(.5, .05, .3), -.55, .5, 0, 0, 0, -.5), wd), paint(move(new T.BoxGeometry(.3, .1, .04), 0, .55, .36), C('#e0b04e'))]), MAT.prop);
  const wheel = new T.Mesh(merge([paint(new T.TorusGeometry(.26, .05, 5, 12), C('#e0b04e')), paint(new T.BoxGeometry(.5, .05, .05), wd), paint(new T.BoxGeometry(.05, .5, .05), wd)]), MAT.prop); wheel.position.set(0, .5, -.4);
  const bar = new T.Mesh(new T.BoxGeometry(.6, .06, .03), new T.MeshBasicMaterial({ color: '#7fe6a0' })); bar.position.set(0, .9, .37);
  const grp = new T.Group(); grp.add(m, wheel, bar); grp.position.set(x, y, z); grp.rotation.y = 2.9; grp.scale.setScalar(1.35); m.castShadow = true; grp.visible = false; scene.add(grp); sorter.m = grp; previewSrc.sorter = m;
  const col = { x, z, r: .55, y0: y - 1, y1: y - 6 }; colliders.push(col);
  tick.push((t, dt) => { grp.visible = !!ST.sorter; col.y1 = grp.visible ? y + 1 : y - 6; if (!grp.visible || !state.play) return;
    if ((sorter.look -= dt) <= 0) { sorter.look = 2; let k = 0; for (const tr of TRACKS) for (const v of trackView(tr.id)) if (v.state === 'next') k += v.u.mats?.stone || 0; sorter.keep = Math.max(80, k); } /* never sells stone an open upgrade asks for */
    const on = S.settings.sorter !== false, pick = !on ? null : (S.stock.relic || 0) > 0 ? 'relic' : (S.stock.stone || 0) > sorter.keep ? 'stone' : null; sorter.busy = pick ? 1 : 0;
    if (pick) { wheel.rotation.z += dt * 5; sorter.t += dt; bar.scale.x = Math.max(.02, sorter.t / 4); if (sorter.t >= 4) { sorter.t = 0; S.stock[pick]--; if (!S.stock[pick]) delete S.stock[pick]; const c = sellPrice(pick); S.coin += c; S.stats.sold++; S.stats.earned += c; Save.tick(); if (Math.hypot(hero.pos.x - x, hero.pos.z - z) < 14) sfx('coin'); } } else { sorter.t = 0; bar.scale.x = .02; } }); }
// Sky harbor: a dock by the trade post, the third great work.
{ const hx = main.x - 2.2, hz = main.z - 8.4, hy = main.y + main.local(-2.2, -8.4), wood = C('#8d583f'), dark = C('#6d4440');
  const m = new T.Mesh(merge([paint(move(new T.BoxGeometry(3.4, .14, 1.8), 0, 1.5, 0), wood), ...[[-1.5, -.8], [1.5, -.8], [-1.5, .8], [1.5, .8]].map(([a, b]) => paint(move(CYL(.09, .11, 1.6, 6), a, .75, b), dark)), paint(move(CYL(.08, .1, 3.2, 6), 1.3, 3.1, -.6), dark), paint(move(new T.BoxGeometry(2.2, .1, .1), .3, 4.6, -.6, 0, 0, .12), dark), paint(move(CYL(.012, .012, 1.4, 4), -.7, 3.8, -.6), C('#e0b483')), paint(move(new T.BoxGeometry(.5, .45, .5), -.7, 2.95, -.6), C('#e0b04e')),
    ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.55, .5, .55), -1 + i * .62, 1.82, .45, 0, i * .4, 0), i % 2 ? C('#56698c') : wood)), paint(move(ICO(.13, 1), 1.3, 4.8, -.6), C('#ffc45e'), 1.5), paint(move(new T.BoxGeometry(.9, .5, .04), 1.3, 2.3, .95), C('#d8433a'))]), MAT.prop); m.position.set(hx, hy, hz); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m);
  const col = { x: hx, z: hz, r: 1.5, y0: hy - 1, y1: hy - 6 }; colliders.push(col); tick.push(() => { m.visible = !!ST.harbor; col.y1 = m.visible ? hy + 3 : hy - 6; }); previewSrc.harbor = m; }
// Clockwork fetcher: a small flying helper (a gadget). It hovers by your shoulder, then goes and chips at the nearest rock.
const drone = (() => {
  const grp = new T.Group(), body = new T.Mesh(merge([paint(ICO(.17, 1), C('#e0b04e')), paint(move(CYL(.05, .05, .1, 6), 0, .17, 0), C('#6d4440')), paint(move(ICO(.06, 0), 0, -.05, .15), C('#7fe6f0'), 1.6), paint(move(new T.BoxGeometry(.05, .16, .05), 0, -.2, 0), C('#9aa3b5'))]), MAT.prop); body.castShadow = true;
  const rotor = new T.Mesh(merge([paint(move(new T.BoxGeometry(.62, .015, .07), 0, .23, 0), C('#cfe6ff')), paint(move(new T.BoxGeometry(.07, .015, .62), 0, .23, 0), C('#cfe6ff'))]), MAT.prop); grp.add(body, rotor); grp.visible = false; scene.add(grp);
  let target = null, wait = 2, hitT = 0; const want = V3();
  tick.push((t, dt) => {
    grp.visible = !!ST.drone && !!state.play; if (!grp.visible) return; rotor.rotation.y = t * 30; const p = hero.pos;
    if (target && (!target.alive || Math.hypot(target.x - p.x, target.z - p.z) > 16 || packRoom() <= 0)) target = null;
    if (!target && (wait -= dt) < 0) { wait = 1.5; if (packRoom() > 0) { let best = 9; for (const n of nodes) { if (!n.alive || !n.mesh.visible || n.d.tier > ST.pickTier || Math.abs(n.y - p.y) > 6) continue; const dd = Math.hypot(n.x - p.x, n.z - p.z); if (dd < best && dd > 1.6) { best = dd; target = n; } } } }
    if (target) { want.set(target.x, target.y + 1.5 * target.size + .5 + Math.sin(t * 6) * .08, target.z); if (grp.position.distanceTo(want) < .6 && (hitT -= dt) < 0) { hitT = 1.1; hitNode(target, .5); grp.position.y -= .35; } }
    else want.set(p.x - Math.sin(hero.yaw + 1) * .9, p.y + 2.3 + Math.sin(t * 2.2) * .12, p.z - Math.cos(hero.yaw + 1) * .9);
    if (grp.position.distanceTo(want) > 40) grp.position.copy(want); grp.position.lerp(want, 1 - Math.exp(-(target ? 2.2 : 5) * dt)); grp.rotation.y = Math.atan2(want.x - grp.position.x, want.z - grp.position.z) || grp.rotation.y;
  });
  return grp;
})();
// The storm gull: a creature, not a machine. It nests on the storm island, takes to you for a gift of skyglass,
// then follows you everywhere and will carry a full pack home to the stockpile (D-pad right), so you can keep working.
// The storm gull is gone (Josh: carrying the pack home by itself was too strong). A save that befriended it gets its skyglass back, once.
{ let done = 0; tick.push(() => { if (done || !S || !state.play) return; done = 1; if (S.friends && S.friends.gull) { delete S.friends.gull; give(S.stock, 'skyglass', 4); Save.tick(true); toast('The storm gull has flown on with the season. The 4 skyglass you gave it are back in your stockpile.', 8000); } }); }
// The three reaches of the crystal heights. Each has a landmark you can see from the hub, and one thing to find.
{ const open = () => ST.beacon >= 2, grp = new T.Group(); scene.add(grp); const P = [], at = (isl, lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  const teal = C('#5fd6c4'), pale = C('#e9fffb'), stone = C('#5b4a63'), dark = C('#2a2c3a'), wood = C('#8d583f');
  // crest3, the Chime reach: a ring of tall singing stones round a hanging chime
  const NC = !!(window.HELD && HELD.nightcalm); /* the stones burnt flat white at night: now they are stone, with three bright rings that sing */
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .3, [x, y, z] = at(crest3, Math.cos(a) * 3.1, Math.sin(a) * 3.1), h = 3.4 + (i % 3) * .9; P.push(paint(move(CYL(.16, .34, h, 6), x, y + h / 2 - .2, z, Math.cos(a) * .07, a, Math.sin(a) * .07), (v, c) => c.copy(teal).multiplyScalar(.55).lerp(pale, clamp((v.y - y) / h) * (NC ? .6 : 1)), NC ? .07 : .5)); if (NC) for (const f of [.42, .62, .8]) { const r = lerp(.34, .16, f) + .012, b = CYL(r - .006, r + .006, .07, 6); b.translate(0, h * (f - .5), 0); P.push(paint(move(b, x, y + h / 2 - .2, z, Math.cos(a) * .07, a, Math.sin(a) * .07), teal, .42)); } if (NC) { const g = P[P.length - 4], q = g.attributes.position, k = g.attributes.color; for (let j = 0; j < q.count; j++) { const u = .45 + .55 * smooth(-.05, .7, q.getY(j) - y); k.setXYZ(j, k.getX(j) * u, k.getY(j) * u, k.getZ(j) * u); } /* they stand in the ground: dark at the foot, a few stones packed round it */ for (let j = 0; j < 6; j++) { const b = j * 1.047 + i, r = .13 + hash3(i, j, 3) * .1, X = Math.cos(a) * 3.1 + Math.cos(b) * .42, Z = Math.sin(a) * 3.1 + Math.sin(b) * .42, w = at(crest3, X, Z); P.push(paint(move(rough(new T.IcosahedronGeometry(r, 1), .25, 3, i * 7 + j), w[0], w[1] + r * .2, w[2], 0, b, 0, 1.25, .75, 1), (v, c) => c.copy(stone).lerp(pale, clamp((v.y - w[1]) / .5) * .35))); } } colliders.push({ x, z, r: .4, y0: y - 1, y1: y + h }); }
  { const [x, y, z] = at(crest3, 0, 0); P.push(paint(move(TOR(1.5, .09, 6, 18), x, y + 3.5, z, 0, 0, 0), stone), paint(move(CYL(.08, .08, 3.6, 6), x - 1.5, y + 1.75, z), stone), paint(move(CYL(.08, .08, 3.6, 6), x + 1.5, y + 1.75, z), stone), paint(move(CYL(.22, .3, 1.1, 8), x, y + 2.5, z), (v, c) => c.copy(teal).lerp(pale, .4), NC ? .5 : 1.1), paint(move(CYL(.02, .02, .8, 4), x, y + 3.4, z), stone));
    stations.push({ id: 'find3', name: 'The great chime', x, z, y, r: 2.2, hidden: () => !open(), prompt: () => S.seen.find3 ? 'Strike the great chime again' : 'Strike the great chime', use: () => { sfx('ding', .5); sfx('ding', .75, .6); if (S.seen.find3) { toast('It rings a long while. The stones round you answer, each a little late.', 4500); return; } S.seen.find3 = 1; give(S.stock, 'gear', 3); give(S.stock, 'relic', 4); Save.tick('big'); UI.bump(); toast('The note shakes something loose under the ring: an old cache. 3 old gears and 4 relics, sent home to your stockpile.', 8000); } }); }
  // crest4, the Lantern shelf: giant lantern caps and a keeper's hut
  for (let i = 0; i < 6; i++) { const a = i * 1.9 + .4, r = 4.2 + (i % 3) * 1.3, [x, y, z] = at(crest4, Math.cos(a) * r, Math.sin(a) * r), h = 2.6 + (i % 4) * .8, cap = new T.SphereGeometry(1.1 + (i % 2) * .35, 12, 6, 0, 6.283, 0, 1.7); cap.scale(1, .55, 1); if (y < crest4.y - 50) continue;
    P.push(paint(move(CYL(.13, .22, h, 7), x, y + h / 2 - .1, z, 0, 0, (i % 2 ? .06 : -.05)), C('#f3e6cf')), paint(move(cap, x, y + h - .15, z), (v, c) => c.set('#ffcf7a').lerp(C('#ff8f5a'), clamp((v.y - (y + h)) * 1.4 + .2)), .7)); colliders.push({ x, z, r: .3, y0: y - 1, y1: y + h }); }
  { const [x, y, z] = at(crest4, -1.5, -2.5); P.push(paint(move(new T.BoxGeometry(1.9, 1.3, 1.6), x, y + .65, z, 0, .5, 0), wood), paint(move(new T.ConeGeometry(1.55, 1, 4), x, y + 1.8, z, 0, .5 + Math.PI / 4, 0), C('#6d4440')), paint(move(new T.BoxGeometry(.5, .8, .06), x + .72, y + .4, z + .42, 0, .5, 0), C('#3d3346')), paint(move(ICO(.12, 1), x + 1.0, y + 1.25, z + .62), C('#ffd27a'), 1.4)); colliders.push({ x, z, r: 1.2, y0: y - 1, y1: y + 2.4 });
    stations.push({ id: 'find4', name: 'The keeper\'s hut', x: x + 1.3, z: z + .9, y, r: 2, hidden: () => !open(), prompt: () => S.seen.find4 ? 'Look in the hut again' : 'Look inside the hut', use: () => { if (S.seen.find4) { toast('A cot, a kettle, a shelf of dried caps. Somebody tended these lights for years.', 4500); sfx('clink'); return; } S.seen.find4 = 1; give(S.stock, 'sunstone', 3); give(S.stock, 'steel', 6); Save.tick('big'); sfx('fanfare'); UI.bump(); toast('Under the cot: a keeper\'s strongbox. 3 sunstone and 6 steel bars, sent home to your stockpile.', 8000); } }); }
  // crest5, Starfall: a crater ringed with thrown rock, the fallen star still warm in the middle
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 3.3 + (i % 2) * .5, [x, y, z] = at(crest5, Math.cos(a) * r, Math.sin(a) * r), s = .5 + (i % 3) * .22; P.push(window.rockSkin ? rockSkin.thrown(s, i, x, y + s * .35, z) : paint(move(rough(ICO(s, 1), .25, 2.2, 90 + i), x, y + s * .35, z), (v, c) => c.copy(dark).lerp(C('#4b5068'), clamp((v.y - y) / s)))); colliders.push({ x, z, r: s * .8, y0: y - 1, y1: y + s }); }
  { const [x, y, z] = at(crest5, 0, 0); P.push(window.rockSkin ? rockSkin.fallen(x, y + .55, z) : paint(move(rough(ICO(1.15, 2), .2, 2, 77), x, y + .55, z), (v, c) => { const k = clamp(Math.sin(v.x * 5 + v.z * 3) * Math.sin(v.y * 6 + v.x * 2) * 2.2); c.copy(dark).lerp(C('#ffb347'), k * k); }, .9)); colliders.push({ x, z, r: 1.15, y0: y - 1, y1: y + 1.7 });
    stations.push({ id: 'find5', name: 'The fallen star', x, z, y, r: 2.6, hidden: () => !open(), prompt: () => S.seen.find5 ? 'Lay a hand on the fallen star' : 'Chip a piece off the fallen star', use: () => { if (S.seen.find5) { toast('Still warm, after however long. It hums the same note as the chimes to the west.', 4500); sfx('clink'); return; } S.seen.find5 = 1; give(S.stock, 'star_iron', 6); give(S.stock, 'heart', 2); Save.tick('big'); sfx('fanfare'); UI.bump(); toast('A slab splits off clean: 6 star iron and 2 storm crystals from its core, sent home to your stockpile.', 8000); } }); }
  const m = new T.Mesh(merge(P), MAT.prop); m.castShadow = true; grp.add(m);
  tick.push(() => { grp.visible = open(); if (!S || !state.play || !hero.grounded) return; for (const [k, isl] of [['c3', crest3], ['c4', crest4], ['c5', crest5]]) if (!S.seen[k] && Math.hypot(hero.pos.x - isl.x, hero.pos.z - isl.z) < isl.R && Math.abs(hero.pos.y - isl.y) < 8) { S.seen[k] = 1; Save.dirty = true; toast(k === 'c3' ? 'The Chime reach. The stones are singing.' : k === 'c4' ? 'The Lantern shelf. Somebody grew these.' : 'Starfall. Something hit this island hard, once.', 6000); } }); }
// The three reaches of the frost crown: a hot spring below, the aurora ledge above, the whale fall across the gap.
{ const open = () => !!ST.cable6, grp = new T.Group(); scene.add(grp); const P = [], at = (isl, lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  const ice = C('#9ad0f2'), snow = C('#ffffff'), stone = C('#5b6478'), bone = C('#efe7d6'), brass = C('#d9a441'), dark = C('#3d3346');
  /* frost3, the hot spring: a steaming pool in a ring of round stones. The only warm ground on the crown. */
  { const [x, y, z] = at(frost3, 0, 0); P.push(paint(move(CYL(2.5, 2.7, .3, 20), x, y + .02, z), (v, c) => c.set('#2f9aa0').lerp(C('#bff4ee'), clamp(1 - Math.hypot(v.x - x, v.z - z) / 2.4) * .8), .35));
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, s = .42 + (i % 3) * .13, sx = x + Math.cos(a) * 2.75, sz = z + Math.sin(a) * 2.75; P.push(paint(move(rough(ICO(s, 2), .12, 2, 60 + i), sx, y + s * .3, sz, 0, a, 0, 1, .7, 1), (v, c) => c.copy(stone).lerp(snow, clamp((v.y - y - s * .25) * 3)))); colliders.push({ x: sx, z: sz, r: s * .8, y0: y - 1, y1: y + s * .6 }); }
    if (typeof STEAM !== 'undefined' && STEAM) STEAM.spring(grp, x, y, z); else { const steam = new T.Mesh(merge([0, 1, 2, 3, 4, 5].map(i => move(new T.SphereGeometry(.34 + (i % 3) * .14, 7, 5), Math.cos(i * 2.2) * 1.2, i * .55, Math.sin(i * 2.2) * 1.2))), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .16, depthWrite: false })); steam.position.set(x, y + .3, z); grp.add(steam); tick.push(t => { const k = (t * .22) % 1; steam.position.y = y + .3 + k * 1.6; steam.material.opacity = .2 * Math.sin(k * Math.PI); steam.rotation.y = t * .3; }); }
    stations.push({ id: 'find6', name: 'The hot spring', x, z, y, r: 3.4, hidden: () => !open(), prompt: () => S.seen.find6 ? 'Warm up in the spring' : 'Step into the spring', use: () => { cold.w = 1; sfx('clink', .6); if (S.seen.find6) { toast('Warm right through. The cold will take a while to find you again.', 4000); return; } S.seen.find6 = 1; give(S.stock, 'salt', 6); give(S.stock, 'sunstone', 3); Save.tick('big'); sfx('fanfare'); UI.bump(); toast('Warm right through. Your boot finds something on the bottom: a salt-crusted satchel. 6 spring salt and 3 sunstone, sent home to your stockpile.', 8000); } }); }
  /* frost4, the aurora ledge: an arch of old ice with the sky lights hanging over it, and a brass telescope somebody left pointing east */
  { const [x, y, z] = at(frost4, 0, 0); for (const s of [-1, 1]) { P.push(paint(move(CYL(.3, .62, 5.2, 7), x + s * 2.3, y + 2.4, z, 0, 0, s * .2), (v, c) => c.copy(ice).multiplyScalar(.7).lerp(snow, clamp((v.y - y) / 5) * (window.HELD && HELD.nightcalm ? .55 : 1)), window.HELD && HELD.nightcalm ? .04 : .25)); colliders.push({ x: x + s * 2.5, z, r: .6, y0: y - 1, y1: y + 5 }); }
    P.push(paint(move(new T.TorusGeometry(1.95, .3, 6, 14, Math.PI), x, y + 4.7, z), (v, c) => c.copy(ice).lerp(snow, clamp((v.y - y - 4.7) / 2)), .25));
    for (let i = 0; i < 5; i++) P.push(paint(move(new T.ConeGeometry(.09, .5 + (i % 2) * .3, 5), x - 1.4 + i * .7, y + 6.2 - Math.abs(i - 2) * .32 - (.25 + (i % 2) * .15), z, Math.PI, 0, 0), snow, .2)); }
  { const [x, y, z] = at(frost4, -3.2, -3.4); for (let i = 0; i < 3; i++) P.push(paint(move(CYL(.035, .035, 1.5, 4), x + Math.cos(i * 2.1) * .3, y + .7, z + Math.sin(i * 2.1) * .3, Math.sin(i * 2.1) * .4, 0, -Math.cos(i * 2.1) * .4), dark)); P.push(paint(move(CYL(.1, .15, 1.3, 8), x, y + 1.55, z, 0, 0, -1.1), brass), paint(move(CYL(.16, .16, .08, 8), x + .58, y + 1.85, z, 0, 0, -1.1), dark)); colliders.push({ x, z, r: .45, y0: y - 1, y1: y + 2 });
    stations.push({ id: 'find7', name: 'The old telescope', x, z, y, r: 2, hidden: () => !open(), prompt: () => S.seen.find7 ? 'Look through the telescope again' : 'Look through the telescope', use: () => { sfx('clink'); if (S.seen.find7) { toast('Far out to the east, past everything on your map, one island sits alone with a light on it.', 5000); return; } S.seen.find7 = 1; give(S.stock, 'prism', 5); give(S.stock, 'cloudsteel', 3); Save.tick('big'); sfx('fanfare'); UI.bump(); toast('Far to the east one island sits alone, with a light on it. In the case under the tripod: spare lenses and fittings. 5 prisms and 3 cloudsteel bars, sent home to your stockpile.', 9000); } }); }
  { const g = new T.PlaneGeometry(46, 7, 40, 1), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 46 + .5, top = p.getY(i) > 0; p.setZ(i, Math.sin(u * 9) * 3 + Math.sin(u * 23) * .8); const c = C('#3fcf9a').lerp(C('#8f7cf0'), top ? .75 : .1).multiplyScalar(top ? .15 : 1); col.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const rib = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); rib.position.set(frost4.x - 4, frost4.y + 22, frost4.z + 6); rib.rotation.y = .5; grp.add(rib); tick.push(t => { rib.position.y = frost4.y + 22 + Math.sin(t * .2) * 1.2; rib.rotation.y = .5 + Math.sin(t * .07) * .12; rib.material.opacity = .08 + .2 * U.uNight.value + .03 * Math.sin(t * .6); }); }
  /* frost5, the whale fall: the ribs of something very large that came down here a long time ago */
  for (let i = 0; i < 6; i++) { const lx = -3.6 + i * 1.45, r = 2.3 - Math.abs(i - 2) * .22, [x, y, z] = at(frost5, lx, 0); if (!window.FROSTLOOK) P.push(paint(move(new T.TorusGeometry(r, .13 - i * .008, 5, 12, Math.PI), x, y - .15, z, 0, Math.PI / 2, 0, 1, 1.25, 1), (v, c) => c.copy(bone).multiplyScalar(.75).lerp(snow, clamp((v.y - y) / 3)))); for (const s of [-1, 1]) colliders.push({ x, z: z + s * r, r: .3, y0: y - 1, y1: y + 1.6 }); }
  { const [x, y, z] = at(frost5, -3.6, 0), [x2, y2, z2] = at(frost5, 5.4, 0); if (window.FROSTLOOK) P.push(...FROSTLOOK.whaleFall(frost5)); else P.push(paint(move(CYL(.16, .16, 8.2, 6), (x + x2) / 2 - .4, Math.max(y, y2) + 2.55, z, 0, 0, Math.PI / 2), bone));
    if (!window.FROSTLOOK) P.push(paint(move(rough(ICO(1.25, 2), .1, 1.6, 31), x2 + .3, y2 + .75, z2, 0, 0, 0, 1.5, .8, 1), (v, c) => c.copy(bone).multiplyScalar(.8).lerp(snow, clamp((v.y - y2 - .6) * 1.5))), paint(move(ICO(.3, 1), x2 + .9, y2 + .95, z2 + .9), dark), paint(move(ICO(.3, 1), x2 + .9, y2 + .95, z2 - .9), dark)); colliders.push({ x: x2 + .3, z: z2, r: 1.35, y0: y2 - 1, y1: y2 + 1.7 });
    stations.push({ id: 'find8', name: 'The sky whale', x: x2 + .3, z: z2, y: y2, r: 2.9, hidden: () => !open(), prompt: () => S.seen.find8 ? 'Rest a hand on the old skull' : 'Look inside the skull', use: () => { sfx('clink', .7); if (S.seen.find8) { toast('It must have sung, once. The ribs still hum a little when the wind is right.', 4500); return; } S.seen.find8 = 1; give(S.stock, 'pearl', 6); give(S.stock, 'relic', 5); Save.tick('big'); sfx('fanfare'); UI.bump(); toast('Behind the jaw, where the ice never reached: 6 ice pearls and 5 relics some earlier climber tucked away. Sent home to your stockpile.', 8000); } }); }
  const m = new T.Mesh(merge(P), MAT.prop); m.castShadow = true; grp.add(m);
  tick.push(() => { grp.visible = open(); if (!S || !state.play || !hero.grounded) return; for (const [k, isl] of [['c6', frost3], ['c7', frost4], ['c8', frost5]]) if (!S.seen[k] && Math.hypot(hero.pos.x - isl.x, hero.pos.z - isl.z) < isl.R && Math.abs(hero.pos.y - isl.y) < 8) { S.seen[k] = 1; Save.dirty = true; toast(k === 'c6' ? 'A hot spring. The only warm ground on the frost crown.' : k === 'c7' ? 'The aurora ledge. The sky lights hang right overhead.' : 'The whale fall. Something very large came down here, long ago.', 6000); } }); }
// Builder's kit: crates, braziers and lamps the player sets down anywhere (S.placed) and can pick up again for the materials back.
const kit = (() => {
  const wood = C('#8d583f'), dark = C('#6d4440'), st = C('#5b4a63'), brass = C('#e0b04e');
  const GEO = { crate: merge([paint(move(new T.BoxGeometry(.9, .7, .7), 0, .37, 0), wood), paint(move(new T.BoxGeometry(.96, .08, .76), 0, .74, 0), dark), paint(move(new T.BoxGeometry(.96, .08, .76), 0, .06, 0), dark), paint(move(new T.BoxGeometry(.12, .7, .74), 0, .37, 0), C('#56698c')), paint(move(CYL(.03, .03, 1.1, 5), .4, 1.1, -.3), dark), paint(move(new T.BoxGeometry(.34, .22, .02), .57, 1.5, -.3), C('#d8433a'))]),
    fire: merge([paint(move(CYL(.4, .5, .4, 8), 0, .2, 0), st), paint(move(CYL(.5, .34, .24, 8), 0, .5, 0), C('#3d3346')), paint(move(ICO(.24, 1), 0, .74, 0), C('#ffb52e'), 1.55), paint(move(ICO(.14, 1), .1, .92, .04), C('#ffe98a'), 1.55)]),
    lamp: merge([paint(move(CYL(.06, .09, 2.3, 6), 0, 1.15, 0), dark), paint(move(CYL(.2, .2, .06, 6), 0, .03, 0), dark), paint(move(new T.BoxGeometry(.5, .06, .06), .22, 2.26, 0), dark), paint(move(ICO(.16, 1), .44, 2.02, 0), C('#ffd27a'), 1.55), paint(move(CYL(.19, .12, .1, 6), .44, 2.2, 0), brass)]) };
  const live = [], o = { live };
  const add = (e, quiet) => { const def = KITS.find(q => q.k === e.k); if (!def) return; const m = new T.Mesh(GEO[e.k], MAT.prop); m.position.set(e.x, e.y, e.z); m.rotation.y = e.r || 0; m.castShadow = true; scene.add(m);
    const col = { x: e.x, z: e.z, r: e.k === 'lamp' ? .2 : .55, y0: e.y - 1, y1: e.y + (e.k === 'lamp' ? 2.3 : .9) }; colliders.push(col);
    const it = { e, m, col, x: e.x, y: e.y, z: e.z, lit: e.k !== 'crate', warm: e.k === 'fire', h: e.k === 'lamp' ? 2 : 1.1 }; if (it.lit) fires.push(it);
    it.st = { id: 'kit', name: def.name, x: e.x, z: e.z, y: e.y, r: 1.9, prompt: () => e.k === 'crate' && packCount() ? 'Unload your pack into the supply crate' : `Pick up the ${def.name.toLowerCase()}`, use: () => { if (e.k === 'crate' && packCount()) unloadPack(); else remove(it); } }; stations.push(it.st); live.push(it); return it; };
  const remove = it => { const def = KITS.find(q => q.k === it.e.k); scene.remove(it.m); it.col.y1 = it.col.y0 - 5; const ci = colliders.indexOf(it.col); if (ci >= 0) colliders.splice(ci, 1); let i = stations.indexOf(it.st); if (i >= 0) stations.splice(i, 1); i = fires.indexOf(it); if (i >= 0) fires.splice(i, 1); live.splice(live.indexOf(it), 1); i = S.placed.indexOf(it.e); if (i >= 0) S.placed.splice(i, 1);
    for (const k in def.mats) give(S.stock, k, def.mats[k]); Save.tick(true); sfx('drop'); UI.bump(); toast(`Picked up the ${def.name.toLowerCase()}. Its materials are back in the stockpile.`, 3500); };
  o.count = k => S.placed.filter(e => e.k === k).length;
  o.place = k => { const def = KITS.find(q => q.k === k); if (!def || !ST.kit) return false; if (S.placed.length >= KIT_MAX) { toast(`You have all ${KIT_MAX} pieces out. Pick one up first.`, 4000); return false; }
    for (const m in def.mats) if (have(m) < def.mats[m]) { toast(`Not enough ${ITEMS[m].name.toLowerCase()} for a ${def.name.toLowerCase()}.`, 3500); return false; }
    const p = hero.pos, x = p.x + Math.sin(hero.yaw) * 1.7, z = p.z + Math.cos(hero.yaw) * 1.7, y = groundAt(x, z, p.y + 1.2); let ok = hero.grounded && !state.zip && !state.skiff && y > -1e3 && Math.abs(y - p.y) < 1;
    for (let i = 0; i < 6 && ok; i++) { const h = groundAt(x + Math.cos(i * 1.05) * .7, z + Math.sin(i * 1.05) * .7, p.y + 1.2); if (h < -1e3 || Math.abs(h - y) > .6) ok = false; }
    if (ok) for (const s of stations) if (!s.hidden?.() && Math.hypot(s.x - x, s.z - z) < Math.min(s.r, 2.2) && Math.abs((s.y ?? y) - y) < 4) ok = false;
    if (ok) for (const c of colliders) if (c.y1 > y && c.y0 < y + 2 && Math.hypot(c.x - x, c.z - z) < c.r + .9) ok = false;
    if (!ok) { toast('No room for it there. Try flat, clear ground a step away from rocks and machines.', 4500); sfx('clink'); return false; }
    for (const m in def.mats) take(m, def.mats[m]); const e = { k, x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), r: +(hero.yaw + Math.PI).toFixed(2) }; S.placed.push(e); add(e); Save.tick(true); sfx('ding'); UI.bump(); toast(`${def.name} set down. Press X beside it to ${k === 'crate' ? 'unload, or with an empty pack to pick it up' : 'pick it up again'}.`, 5000); return true; };
  o.load = () => { while (live.length) { const it = live[0]; scene.remove(it.m); const ci = colliders.indexOf(it.col); if (ci >= 0) colliders.splice(ci, 1); let i = stations.indexOf(it.st); if (i >= 0) stations.splice(i, 1); i = fires.indexOf(it); if (i >= 0) fires.splice(i, 1); live.shift(); } if (!Array.isArray(S.placed)) S.placed = []; for (const e of S.placed) add(e); };
  return o;
})();
// Scenery only: a small flock of sky birds wheeling above wherever you are. Five tiny meshes, no shadows.
{ const geo = merge([paint(move(new T.BoxGeometry(.7, .03, .22), -.33, .1, 0, 0, 0, -.32), C('#f4f6fa')), paint(move(new T.BoxGeometry(.7, .03, .22), .33, .1, 0, 0, 0, .32), C('#f4f6fa')), paint(move(new T.BoxGeometry(.14, .1, .5), 0, 0, 0), C('#c9d3e6'))]);
  const birds = [0, 1, 2, 3, 4].map(i => { const m = new T.Mesh(geo, MAT.prop); m.frustumCulled = true; scene.add(m); return m; }), c = V3(0, 0, 0); let init = false;
  tick.push((t, dt) => { const p = hero.pos; if (!init || c.distanceTo(p) > 140) { c.copy(p); init = true; } c.lerp(p, 1 - Math.exp(-.12 * dt));
    for (let i = 0; i < 5; i++) { const b = birds[i], a = t * (.16 + i * .012) + i * 1.3, R = 34 + i * 4 + Math.sin(t * .11 + i) * 6; b.visible = true; b.position.set(c.x + Math.cos(a) * R, c.y + 17 + i * 1.6 + Math.sin(t * .3 + i * 2) * 2.5, c.z + Math.sin(a) * R * .8); b.rotation.y = -a; b.scale.set(2.2, .3 + Math.abs(Math.sin(t * 3.2 + i * 1.7)) * 2, 2.2); } }); }
// A streak of wind: a ribbon curling a third of the way round and rising, thin and clear at both ends (alpha is in the vertex colour).
const streak = (turn, rise, wide, a) => { const g = new T.BufferGeometry(), P = [], Cc = [], n = 14; for (let i = 0; i <= n; i++) { const u = i / n, an = u * turn, w = wide * Math.sin(u * Math.PI), al = a * Math.pow(Math.sin(u * Math.PI), 1.5); for (const s of [-1, 1]) { P.push(Math.cos(an), u * rise + s * w, Math.sin(an)); Cc.push(1, 1, 1, al); } }
  const idx = []; for (let i = 0; i < n; i++) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 4)); g.setIndex(idx); return g; };
const ventGeo = merge([streak(2.4, 1, .05, .5), move(streak(1.7, .8, .035, .38), 0, .35, 0, 0, 2.6, 0, .72, 1, .72)].map(g => g.toNonIndexed())), ventFoot = merge([0, 1, 2].map(i => move(streak(1.5, 0, .03, .42), 0, 0, 0, 0, i * 2.094, 0).toNonIndexed()));
// Wingtip trails: two faint ribbons that follow the wingtips while the wings are open, stronger the faster you fly.
const trails = (() => { const N = 26, mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }), tmp = V3(), dir = V3(), sd = V3();
  const R = [0, 1].map(() => { const g = new T.BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 8), idx = []; for (let i = 0; i < N - 1; i++) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 4)); g.setIndex(idx); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.visible = false; scene.add(m); return { m, g, pos, col, pts: Array.from({ length: N }, () => V3()), live: false }; });
  return { step() { const open = hero.open || 0, sp = hero.vel.length(), k = open > .6 && !hero.grounded ? smooth(9.5, 17, sp) * smooth(.6, 1, open) : 0;
    R.forEach((r, wi) => { const w = hero.wings[wi]; if (k <= 0) { r.m.visible = false; r.live = false; return; } w.tip.getWorldPosition(tmp); if (!r.live) { r.pts.forEach(p => p.copy(tmp)); r.live = true; }
      if (r.pts[1].distanceTo(tmp) > .32) { const last = r.pts.pop(); r.pts.unshift(last); } r.pts[0].copy(tmp); r.m.visible = true;
      for (let i = 0; i < N; i++) { const p = r.pts[i], q = r.pts[Math.min(i + 1, N - 1)], o = r.pts[Math.max(i - 1, 0)]; dir.copy(o).sub(q); sd.copy(camera.position).sub(p); sd.crossVectors(dir, sd); const L = sd.length(); if (L > 1e-5) sd.multiplyScalar(1 / L); else sd.set(0, 1, 0); const u = i / (N - 1), wd = .03 * (1 - u * .6), al = k * .85 * Math.pow(1 - u, 1.4) * smooth(0, .08, u);
        r.pos.set([p.x + sd.x * wd, p.y + sd.y * wd, p.z + sd.z * wd, p.x - sd.x * wd, p.y - sd.y * wd, p.z - sd.z * wd], i * 6); r.col.set([1, 1, 1, al, 1, 1, 1, al], i * 8); }
      r.g.attributes.position.needsUpdate = true; r.g.attributes.color.needsUpdate = true; }); } }; })();
// Updraft vents: columns of rising wind. Open the glider inside one and it carries you up.
const vents = [[-18, -38, 2, 34], [-50, -50, 24, 44], [-79, -50, 33, 54], [30, 14, -4, 14], [ember1.x + 9, ember1.z + 12, 254, 284, () => ST.gate >= 2], [ember2.x - 2, ember2.z - 13, 262, 300, () => ST.gate >= 2], [crest1.x - 3, crest1.z - 15, 133, 163, () => ST.beacon >= 2], [crest4.x + 8.5, crest4.z - 8, 122, 150, () => ST.beacon >= 2], [frost3.x + 3, frost3.z + 10.5, 174, 199, () => !!ST.cable6], [frost5.x - 10.5, frost5.z + 4, 184, 204, () => !!ST.cable6]].map(a => mkVent(...a));
function mkVent(x, z, y0, y1, gate) {
  // drawn as wind you can read by shape, not colour: curled streaks that spiral up the column, plus a slow ring at the foot marking where to stand
  const N = 9, mat = new T.MeshBasicMaterial({ color: gate ? '#ffc79a' : '#ffffff', vertexColors: true, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide });
  /* all nine streaks of a column are one instanced mesh: one draw per vent instead of nine */ const sw = new T.InstancedMesh(ventGeo, mat, N), dm = new T.Object3D(); sw.boundingSphere = new T.Sphere(V3(x, (y0 + y1) / 2 + 1, z), (y1 - y0) / 2 + 7); /* covers the whole column, so a column behind him is not drawn */ sw.userData.keep = true; scene.add(sw);
  const foot = new T.Mesh(ventFoot, mat); foot.position.set(x, y0 + .3, z); scene.add(foot);
  const v = { x, z, y0, y1, r: 4.2, gate };
  tick.push(t => { const on = !!ST.glide && (!gate || !!gate()); foot.visible = on; foot.rotation.y = -t * .5; const fs = 3.6 + Math.sin(t * 1.3) * .25; foot.scale.set(fs, 1, fs);
    sw.visible = on; if (!on) return; let n = 0;
    for (let i = 0; i < N; i++) { const m = dm, f = (t * .16 + i / N) % 1, fade = smooth(0, .12, f) * (1 - smooth(.8, 1, f)); if (fade <= .02) continue;
      m.position.set(x, lerp(y0, y1, f), z); const s = (1.5 + Math.sin(f * 3.14) * 1.5 + (i % 3) * .45) * (.5 + .5 * fade); m.scale.set(s, (2.2 + (i % 2) * 1.2) * fade, s); m.rotation.y = t * (1.5 + (i % 3) * .3) + i * 2.4; m.updateMatrix(); sw.setMatrixAt(n++, m.matrix); }
    sw.count = n; sw.instanceMatrix.needsUpdate = true; });
  return v;
}
// The old lift engine on the far reef: a ruin that is rebuilt in three stages (the Great works page of the catalog).
const engineFx = (() => {
  const x = reef3.x - 1, z = reef3.z + 1, y = reef3.y + reef3.local(-1, 1), mk = parts => { const m = new T.Mesh(merge(parts), MAT.prop); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const stone = C('#5b4a63'), rust = C('#8a5a48'), steel = C('#6f86a8'), sun = C('#ffb52e');
  mk([paint(move(CYL(3.2, 3.6, .9, 12), 0, .3, 0), stone), paint(move(CYL(1.1, 1.5, 2.2, 8), 0, 1.6, 0), rust), ...[0, 1, 2, 3, 4].map(i => paint(move(new T.BoxGeometry(.7, 1.1 + (i % 3) * .5, .7), Math.cos(i * 1.257) * 2.6, 1.1, Math.sin(i * 1.257) * 2.6, 0, i, .12 * (i % 2 ? 1 : -1)), stone)), paint(move(TOR(1.5, .16, 6, 16), 1.9, .95, 1.2, 1.2, .3, 0), rust)]);
  colliders.push({ x, z, r: 3.3, y0: y - 1, y1: y + 3 });
  const frame = mk([0, 1, 2, 3].flatMap(i => { const a = i * 1.571 + .785; return [paint(move(CYL(.16, .2, 7, 6), Math.cos(a) * 2.5, 4, Math.sin(a) * 2.5, Math.cos(a) * -.16, 0, Math.sin(a) * .16), rust), paint(move(new T.BoxGeometry(3.6, .22, .22), Math.cos(a + .785) * 1.75, 6.2, Math.sin(a + .785) * 1.75, 0, -a - .785 + Math.PI / 2, 0), C('#8d583f'))]; }));
  const wheel = mk([paint(TOR(2.1, .2, 8, 28), steel), ...[0, 1, 2, 3, 4, 5].map(i => paint(move(new T.BoxGeometry(4.1, .16, .16), 0, 0, 0, 0, 0, i * .5236), steel)), paint(move(CYL(.4, .4, .5, 10), 0, 0, 0, Math.PI / 2), C('#e0b04e'))]); wheel.position.y = y + 5; tick.push((t, dt) => { if (wheel.visible) wheel.rotation.z += dt * (ST.engine > 2 ? 1.4 : .25); });
  const heart = mk([paint(move(ICO(.75, 2), 0, 3.4, 0), sun, 2.2), paint(move(CYL(.03, .16, 44, 6), 0, 26, 0), C('#ffd27a'), 1.1)]); const hl = new T.PointLight('#ffb52e', 0, 26, 1.6); hl.position.set(x, y + 3.6, z); scene.add(hl); tick.push(t => { hl.intensity = heart.visible ? 9 + 2 * Math.sin(t * 3) : 0; });
  stations.push({ id: 'engine', name: 'Old lift engine', x: x + 3.6, z: z + 2.2, r: 3, prompt: () => ST.engine > 2 ? 'The lift engine is running' : 'Look over the old lift engine', use: () => toast(ST.engine > 2 ? 'The engine turns and its light climbs out of sight. Whatever it lifts to is still up there.' : ['A huge engine, broken long before your aunt found it. Her chalk marks are still on the stone. It could be rebuilt: see Great works at the workbench.', 'The new frame stands. The drive wheel is next.', 'The wheel turns slowly in the wind. It needs a heart of sunstone.'][ST.engine], 7000) });
  return [frame, wheel, heart];
})();
function nearestStation() {
  if (typeof yard !== 'undefined' && yard.lay) return null; // no other prompt over a belt being laid
  if (BESTX) return BESTX.pick();
  let best = null, bd = 1e9;
  for (const s of stations) { if (s.hidden?.()) continue; const d = Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z); if (d < s.r && d < bd && Math.abs((s.y ?? (hero.grounded ? hero.pos.y : groundAt(hero.pos.x, hero.pos.z, hero.pos.y + .5))) - hero.pos.y) < 3) { bd = d; best = s; } } /* stations with no height of their own no longer answer from far above */
  return best;
}

/* ---------- stockpile, selling, smelting, crafting ---------- */
function unloadPack() {
  const n = packCount(); if (!n) { toast('Your pack is empty.'); return; }
  for (const k in S.pack) give(S.stock, k, S.pack[k]); S.pack = {}; S.stats.unloaded++; Save.tick(true); sfx('drop'); toast(`Unloaded ${n} piece${n > 1 ? 's' : ''} into the stockpile`); UI.bump();
}
// Walking up to the stockpile unloads what you dug up by itself. Ingots and built parts stay in the pack, so they can still be carried to a machine by hand; X unloads everything.
const MADE = new Set(RECIPES.map(r => r.out));
{ const fly = [], pool = []; let armed = true, trip = false;
  tick.push((t, dt) => { if (!S || !state.play) return; const s = stations.find(q => q.id === 'stock'); if (!s) return; const p = hero.pos, d = Math.hypot(p.x - s.x, p.z - s.z), py = s.pile.position.y;
    if (d > 5.5) armed = true; if (window.HELD && HELD.packhome && (d > 90 || p.y - py > 30)) trip = true; /* home from a trip: the bars his pocket smelter made up there go in too. Bars he picks up in the yard still stay with him */
    if (armed && d < 3.4 && Math.abs(p.y - py) < 3 && !state.panel && S.settings.autoUnload !== false) { const ks = Object.keys(S.pack).filter(k => trip || !MADE.has(k)); if (ks.length) { armed = trip = false; let n = 0, i = 0;
        for (const k of ks) { const q = S.pack[k]; n += q; give(S.stock, k, q); delete S.pack[k]; for (let j = 0; j < Math.min(3, q) && i < 10; j++, i++) { const m = pool.pop() || new T.Mesh(chunkGeo[k], MAT.prop); m.geometry = chunkGeo[k]; m.visible = true; scene.add(m); fly.push({ m, t: -i * .07, x: p.x, y: p.y + 1.25, z: p.z, r: Math.random() * 6 }); } }
        S.stats.unloaded++; Save.tick(true); sfx('drop'); UI.bump(); s.pop = 1; toast(`${n} piece${n > 1 ? 's' : ''} unloaded into the stockpile`, 2600); } }
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt * 2.2; const k = clamp(f.t, 0, 1); f.m.visible = f.t > 0; f.m.position.set(lerp(f.x, s.pile.position.x, k), lerp(f.y, py + .6, k) + Math.sin(k * Math.PI) * 1.5, lerp(f.z, s.pile.position.z, k)); f.m.rotation.set(f.r + k * 5, f.r, k * 4); f.m.scale.setScalar(1 - k * .35);
      if (f.t >= 1) { f.m.visible = false; scene.remove(f.m); pool.push(f.m); fly.splice(i, 1); s.pop = 1; sfx('clink', 1.2 + Math.random() * .3, .35); } }
    if (s.pop > 0) { s.pop = Math.max(0, s.pop - dt * 3.5); const b = 1 + Math.sin(s.pop * Math.PI) * .16; s.pile.scale.set(1 / Math.sqrt(b), b, 1 / Math.sqrt(b)); } }); }
const sellPrice = item => Math.round(ITEMS[item].price * (ST.harbor ? 1.34 : 1)), buyPrice = item => ITEMS[item].price * (ST.harbor ? 2 : 3);
function sell(item, n) {
  n = Math.min(n, have(item)); if (!n) return 0; take(item, n); const c = n * sellPrice(item); S.coin += c; S.stats.sold += n; S.stats.earned += c; Save.tick(true); sfx('coin'); return c;
}
const canSmelt = r => (!r.needs || ST[r.needs]) && Object.entries(r.in).every(([k, n]) => have(k) >= n);
// the to-do follows what you have actually done: a step you walked past (never sold anything, say) does not hold the line up
// The great work in reach, and exactly what it still lacks, so the to-do line never leaves him guessing.
function greatNeed() { if (!S.stats.reef) return ''; const u = UPGRADES.find(q => q.track === 'project' && !q.locked && !owned(q.id) && !blockerOf(q)); if (!u) return ''; const m = missingFor(u); return ` Great work in reach: ${u.name}. ` + (m.length ? `Still needed: ${m.join(', ')}.` : 'Everything for it is at base: build it at the workbench.'); }
function guideStep() { const w = window.wayOn && wayOn(); if (w) return { text: w.text }; let last = -1; for (let i = 0; i < GUIDE.length; i++) if (GUIDE[i].done(S)) last = i; for (let i = last + 1; i < GUIDE.length; i++) if (!GUIDE[i].done(S)) return GUIDE[i]; return null; }
function queueSmelt(r, quiet) { if (!canSmelt(r)) return false; for (const k in r.in) take(k, r.in[k]); S.smelt.push({ r: r.id, left: r.time }); Save.dirty = true; if (!quiet) sfx('drop'); return true; }
// Quick build (Josh, build 68): from a workbench row, one press starts smelting every bar the item still lacks, as long as the raw
// materials are at hand. Steps that need a bar from an earlier step wait in S.quick (a list of recipe ids) until it is poured.
function quickPlan(u) { const inv = {}, plan = [], lack = {}, hv = k => (k in inv ? inv[k] : (inv[k] = have(k)));
  const need = (item, n) => { const use = Math.min(hv(item), n); inv[item] -= use; let rest = n - use; if (rest <= 0) return; const r = RECIPES.find(q => q.out === item && (!q.needs || ST[q.needs])); if (!r) { lack[item] = (lack[item] || 0) + rest; return; } while (rest-- > 0) { for (const k in r.in) need(k, r.in[k]); plan.push(r); } };
  for (const k in u.mats || {}) need(k, u.mats[k]); const pend = {}; for (const id of S.quick || []) pend[id] = (pend[id] || 0) + 1; for (const x of S.smelt) pend[x.r] = (pend[x.r] || 0) + 1;
  return { plan, lackMap: lack, lack: Object.keys(lack).map(k => `${lack[k]} ${ITEMS[k].name.toLowerCase()}`), secs: plan.reduce((a, r) => a + r.time, 0) / ST.smeltSpeed / Math.max(1, Math.min(ST.smeltSlots, plan.length)), busy: plan.length > 0 && plan.every(r => pend[r.id]-- > 0) }; }
function quickBuild(u) { if (!ST.smelter) { toast('Quick build needs a smelter.'); return false; } const q = quickPlan(u); if (!q.plan.length) return false; if (q.lack.length) { toast('Quick build cannot start yet. Still to mine: ' + q.lack.join(', ') + '.', 5000); return false; } if (q.busy) { toast(`The smelter is already on it: ${u.name}.`, 3500); return false; }
  S.quick = (S.quick || []).concat(q.plan.map(r => r.id)); S.quickFor = u.id; quickFeed(); Save.tick(true); sfx('drop'); const n = {}; for (const r of q.plan) n[r.name] = (n[r.name] || 0) + 1; toast(`Smelting for ${u.name}: ${Object.keys(n).map(k => n[k] + ' ' + k.toLowerCase()).join(', ')}. About ${q.secs >= 90 ? Math.round(q.secs / 60) + ' min' : Math.ceil(q.secs) + ' s'}.`, 6000); return true; }
function quickFeed() { const Q = S.quick; if (!Q || !Q.length) { if (S.quickFor && !S.smelt.length) { const u = UPGRADES.find(q => q.id === S.quickFor); S.quickFor = ''; if (u && !owned(u.id) && !missingFor(u).length) { toast(`Everything for ${u.name} is poured. Build it at the workbench.`, 6000); sfx('ui'); } } return; }
  for (let i = 0; i < Q.length; i++) { const r = RECIPES.find(q => q.id === Q[i]); if (!r) { Q.splice(i--, 1); continue; } if (canSmelt(r)) { queueSmelt(r, true); Q.splice(i--, 1); } }
  if (Q.length && !S.smelt.length) { S.quick = []; S.quickFor = ''; } }
function updateSmelter(dt) { quickFeed();
  // feed chute: an idle crucible takes ore from the stockpile by itself
  if (ST.hopper && ST.smelter && S.smelt.length < ST.smeltSlots) { const r = RECIPES.find(q => Object.keys(q.in).length === 1 && Object.entries(q.in).every(([k, n]) => ITEMS[k].natural && (S.stock[k] || 0) >= n) && canSmelt(q)); if (r) queueSmelt(r, true); }
  const busy = S.smelt.length > 0 && ST.smelter;
  for (let i = 0; i < Math.min(ST.smeltSlots, S.smelt.length) && busy; i++) S.smelt[i].left -= dt * ST.smeltSpeed;
  for (let i = S.smelt.length - 1; i >= 0; i--) if (S.smelt[i].left <= 0) { const r = RECIPES.find(q => q.id === S.smelt[i].r); S.smelt.splice(i, 1); if (r) { give(S.stock, r.out); S.stats.smelted++; const sm = stations.find(q => q.id === 'smelter'); sfx('ding', 1, sm ? .4 * clamp(1 - (Math.hypot(hero.pos.x - sm.x, hero.pos.z - sm.z, hero.pos.y - (sm.y || 0)) - 10) / 30, 0, 1) : .4); } Save.dirty = true; UI.refresh(); }
  const k = busy ? 1 : ST.smelter ? .25 : 0, fl = 1 + .15 * Math.sin(state.t * 11) * Math.sin(state.t * 7.3);
  smelterFire.visible = k > 0; smelterFire.scale.setScalar((.5 + .5 * k) * fl); smelterGlow.intensity = k * 9 * fl;
  smelterWork(dt, busy);
}
// The smelter at work: it huffs, smoke climbs from the chimney, and a bar above it fills as the batch melts, with a pip for each batch still waiting.
let smFx = null, smTick = 0;
function smelterWork(dt, busy) {
  const sm = previewSrc.smelter; if (!sm) return; busy = busy && S.smelt.length > 0;
  if (!smFx) { sm.geometry.computeBoundingBox(); const top = sm.geometry.boundingBox.max.y, grey = C('#d9cfe0');
    smFx = { top, puffs: Array.from({ length: 7 }, (_, i) => { const m = new T.Mesh(paint(ICO(.2, 1), grey), MAT.prop); m.visible = false; scene.add(m); return { m, t: i / 7 }; }), bar: new T.Group() };
    const back = new T.Mesh(paint(new T.RoundedBoxGeometry(1.5, .22, .06, 2, .03), C('#2a1f3d')), MAT.prop), fill = new T.Mesh(paint(new T.BoxGeometry(1.4, .13, .08).translate(.7, 0, 0), C('#ffb347'), 1.3), MAT.prop); fill.position.x = -.7;
    const icon = new T.Mesh(new T.BoxGeometry(.3, .14, .18), new T.MeshBasicMaterial({ fog: false })); icon.position.set(-.98, 0, 0); icon.rotation.z = .2;
    const pips = Array.from({ length: 8 }, (_, i) => { const m = new T.Mesh(paint(ICO(.055, 1), C('#ffe2a8'), 1), MAT.prop); m.position.set(-.62 + i * .18, -.24, 0); return m; });
    smFx.bar.add(back, fill, icon, ...pips); Object.assign(smFx, { fill, icon, pips }); smFx.bar.position.set(sm.position.x, sm.position.y + top + .55, sm.position.z); scene.add(smFx.bar); }
  const t = state.t; sm.scale.set(1 + (busy ? .012 * Math.sin(t * 5) : 0), 1 + (busy ? .018 * Math.sin(t * 5 + 1.6) : 0), 1 + (busy ? .012 * Math.sin(t * 5) : 0));
  for (const p of smFx.puffs) { if (busy || p.t > 0 && p.t < 1) p.t += dt * .42; if (p.t >= 1) p.t = busy ? p.t - 1 : 1; const u = p.t; p.m.visible = u > 0 && u < 1 && (busy || u > .02);
    if (p.m.visible) { p.m.position.set(sm.position.x + Math.sin(u * 5 + p.m.id) * .18 * u + u * u * .9, sm.position.y + smFx.top + .1 + u * 2.6, sm.position.z + Math.cos(u * 4 + p.m.id) * .18 * u); p.m.scale.setScalar(Math.sin(Math.min(u * 1.25, 1) * Math.PI) * (1 + u * 1.6) + .001); } }
  smFx.bar.visible = busy; if (!busy) return;
  const cur = S.smelt[0], r = RECIPES.find(q => q.id === cur.r), prog = r ? clamp(1 - cur.left / r.time) : 0;
  smFx.fill.scale.x = Math.max(.02, prog); if (r) smFx.icon.material.color.set(ITEMS[r.out].color); smFx.pips.forEach((m, i) => m.visible = i < S.smelt.length - 1);
  smFx.bar.rotation.y = Math.atan2(camera.position.x - smFx.bar.position.x, camera.position.z - smFx.bar.position.z);
  if (state.panel === 'smelter' && (smTick += dt) > .2) { smTick = 0; UI.render(); }
}
// What stands in front of an upgrade: a stated need, or the earlier step of the same thing (same tab, shares a stat), so a weaker version is never bought after a stronger one.
// The network tab stays a strict line, because each cable starts from the island the one before it reaches.
const blockerOf = u => { if (u.needs && !owned(u.needs)) return UPGRADES.find(q => q.id === u.needs); if (u.needsAll) { const m = u.needsAll.find(id => !owned(id)); if (m) return UPGRADES.find(q => q.id === m); } const l = UPGRADES.filter(q => q.track === u.track), i = l.indexOf(u);
  for (let k = i - 1; k >= 0; k--) { const p = l[k]; if ((u.track === 'network' && !u.needs) || (p.fx && u.fx && Object.keys(u.fx).some(s => s in p.fx))) return owned(p.id) ? null : p; } return null; };
function trackView(trackId) { // what the catalog shows for one ladder: everything owned, up to three open choices, then one outline of what follows
  const list = UPGRADES.filter(u => u.track === trackId), out = []; let open = 0, sil = 0;
  for (const u of list) { if (owned(u.id)) { out.push({ u, state: 'owned' }); continue; }
    if (u.locked) { if (!open && !sil) out.push({ u, state: 'locked' }); sil = 1; continue; }
    if (u.needsAll && (!u.needs || owned(u.needs)) && u.needsAll.some(id => !owned(id))) { out.push({ u, state: 'gated' }); continue; }
    if (!blockerOf(u) && open < 3) { open++; out.push({ u, state: 'next' }); } else if (!sil) { sil = 1; out.push({ u, state: 'silhouette' }); } }
  return out;
}
function buyBlueprint(u) { if (!u.bp || S.bp[u.id]) return false; if (S.coin < u.bp) { toast(`You need ${u.bp - S.coin} more coin for that blueprint.`); return false; } S.coin -= u.bp; S.bp[u.id] = 1; Save.tick(true); sfx('fanfare'); toast(`Blueprint bought: ${u.name}. Build it at the workbench.`, 4500); return true; }
const blueprintsOnOffer = () => { const out = []; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next' && v.u.bp && !S.bp[v.u.id]) out.push(v.u); return out; };
function missingFor(u) {
  const miss = []; if (u.needs && !owned(u.needs)) miss.push(UPGRADES.find(q => q.id === u.needs).name); for (const id of u.needsAll || []) if (!owned(id)) miss.push(UPGRADES.find(q => q.id === id).name);
  if (u.bp && !S.bp[u.id]) miss.push(`its blueprint (${u.bp} coin at the trade post)`);
  if (S.coin < (u.coin || 0)) miss.push(`${u.coin - S.coin} more coin`);
  for (const k in u.mats || {}) if (have(k) < u.mats[k]) miss.push(`${u.mats[k] - have(k)} more ${ITEMS[k].name.toLowerCase()}`);
  return miss;
}
function craft(u) {
  if (u.locked || owned(u.id) || blockerOf(u) || missingFor(u).length) return false;
  S.coin -= u.coin || 0; for (const k in u.mats || {}) take(k, u.mats[k]); S.up[u.id] = 1; if (u.gadget && S.equip.length < S.slots) S.equip.push(u.id); computeStats(); Save.tick('big'); sfx('fanfare'); toast(`Made: ${u.name}. ` + (u.gadget ? (S.equip.includes(u.id) ? 'It is clipped to your pack and working.' : 'Your gadget slots are full. Swap it in from the pack menu (Y).') : 'It is in use straight away, nothing to equip.'), 5200); return true;
}
function toggleGadget(id) {
  const i = S.equip.indexOf(id);
  if (i >= 0) S.equip.splice(i, 1); else if (S.equip.length < S.slots) S.equip.push(id); else { toast('Every gadget slot is in use. Take one off first, or buy another slot at the workbench.'); return; }
  computeStats(); Save.tick(true); sfx('drop');
}
function buySlot() {
  const cost = SLOT_COSTS[S.slots - 1]; if (cost === undefined) return; if (S.coin < cost) { toast(`A new slot costs ${cost} coin. You need ${cost - S.coin} more.`); return; }
  S.coin -= cost; S.slots++; const spare = UPGRADES.find(u => u.gadget && owned(u.id) && !S.equip.includes(u.id)); if (spare) S.equip.push(spare.id);
  computeStats(); Save.tick('big'); sfx('fanfare'); toast(`Your pack now has ${S.slots} gadget slots`, 3200);
}
const matCount = u => Object.entries(u.mats || {}).reduce((a, [k, n]) => a + n * ITEMS[k].price, 0);
function nextGoal() { // the cheapest thing you could work toward right now, for the HUD
  let best = null; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next' && (!v.u.needs || owned(v.u.needs)) && (!best || matCount(v.u) < matCount(best))) best = v.u; return best;
}

/* ---------- falling: your carried ore lands where you last stood ---------- */
const bundleMesh = new T.Mesh(merge([paint(move(rough(ICO(.42, 1), .2, 2, 3), 0, .36, 0, 0, 0, 0, 1, .85, 1), grad('#a4552f', '#e79a55', 0, .8)), paint(move(TOR(.2, .05, 5, 10), 0, .72, 0, Math.PI / 2), C('#5c3a34')), paint(move(CYL(.03, .03, 5, 5), 0, 3.4, 0), C('#ffe9a8'), 1.55)]), MAT.prop);
bundleMesh.visible = false; scene.add(bundleMesh);
function dropBundle(at) {
  const items = {}; let n = 0; for (const k in S.pack) if (ITEMS[k].natural) { items[k] = S.pack[k]; n += S.pack[k]; delete S.pack[k]; }
  S.stats.falls++;
  if (n) { const old = S.bundle?.items || {}; for (const k in old) items[k] = (items[k] || 0) + old[k]; S.bundle = { x: at.x, y: at.y, z: at.z, items }; }
  Save.tick(true); return n;
}
function updateBundle() {
  const b = S.bundle; bundleMesh.visible = !!b; if (!b) return; bundleMesh.position.set(b.x, b.y, b.z);
  if (Math.hypot(b.x - hero.pos.x, b.z - hero.pos.z) < 1.3 && Math.abs(b.y - hero.pos.y) < 2 && packRoom() > 0) {
    let moved = 0; for (const k in b.items) { const n = Math.min(b.items[k], packRoom()); if (n) { give(S.pack, k, n); b.items[k] -= n; moved += n; } if (!b.items[k]) delete b.items[k]; }
    if (!Object.keys(b.items).length) { S.bundle = null; toast('You got your dropped ore back'); } else if (moved) toast('Pack is full. The rest is still here.');
    if (moved) { sfx('pick'); Save.tick(true); UI.bump(); }
  }
}

/* ---------- the stockpile shows what is in it ---------- */
let pileKey = '';
function updatePile() {
  // one mesh, not one for each piece: up to 40 draw calls become one, and it is made anew only when the pieces on show change
  const show = []; for (const k in S.stock) for (let n = 0; n < Math.min(S.stock[k], 12) && show.length < 40; n++) show.push(k);
  const key = show.join(); if (key === pileKey) return; pileKey = key; const pile = stations[0].pile; for (const m of pile.children) m.geometry.dispose(); pile.clear(); if (!show.length) return;
  const m = new T.Mesh(merge(show.map((k, i) => { const g = chunkGeo[k].index ? chunkGeo[k].toNonIndexed() : chunkGeo[k].clone(); return move(g, -.75 + (i % 6) * .3 + hash3(i, 1, 1) * .08, .08 + Math.floor(i / 18) * .2 + hash3(i, 4, 1) * .05, -.4 + (Math.floor(i / 6) % 3) * .4, 0, hash3(i, 2, 2) * 6, 0, 1.15); })), MAT.prop); pile.add(m);
}

/* ---------- day and night ---------- */
const DAY_LENGTH = 1800; // seconds for a full day: 20 minutes of daylight, 10 of sunset, night and dawn together (Josh)
const DAY = [[0, 2], [.02, 2], [.06, 3], [.727, 3], [.78, 0], [.815, 0], [.86, 1], [.955, 1], [1, 2]]; // [clock, look]
function updateClock(dt) {
  S.clock = (S.clock + dt / DAY_LENGTH) % 1;
  for (let i = 0; i < DAY.length - 1; i++) if (S.clock >= DAY[i][0] && S.clock < DAY[i + 1][0]) { state.from = DAY[i][1]; state.look = DAY[i + 1][1]; state.mix = (S.clock - DAY[i][0]) / (DAY[i + 1][0] - DAY[i][0]); break; }
}

// If the browser is still blocking sound a while into play, say so once, with the way to fix it.
{ let told = false, since = 0; tick.push((t, dt) => { if (told || !S || !state.play || !S.settings.sound) return; if (actx && actx.state === 'running') { told = true; return; } since += dt; if (since > 20 && !state.panel) { told = true; toast('No sound yet: the browser needs one press on the page with its pointer. The pause menu (press the right stick) says how.', 8000); } }); }
/* ---------- small sounds, made in code ---------- */
let actx = null, ambient = false, lastStep = 0;
function sfx(kind, pitch = 1, vol = 1) {
  if (vol <= .01) return;
  if (!S?.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); if (actx.state !== 'running') return;
    const t = actx.currentTime, out = actx.createGain(); out.gain.value = vol; out.connect(actx.destination);
    const tone = (f, d, type = 'sine', v = .12, at = 0, slide = 1) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f * pitch, t + at); o.frequency.exponentialRampToValueAtTime(f * pitch * slide, t + at + d); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + d); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + d + .02); };
    const noiseHit = (d, v, f) => { const b = actx.createBuffer(1, actx.sampleRate * d, actx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 2); const s = actx.createBufferSource(), g = actx.createGain(), fl = actx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; s.buffer = b; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(out); s.start(t); };
    if (!ambient) { // a soft wind that rises and falls, so the world is never silent
      const b = actx.createBuffer(1, actx.sampleRate * 3, actx.sampleRate), a = b.getChannelData(0); let last = 0; for (let i = 0; i < a.length; i++) { last = last * .985 + (Math.random() * 2 - 1) * .015; a[i] = last * 6; }
      for (let i = 0; i < 4000; i++) { const k = i / 4000; a[i] = a[i] * k + a[a.length - 4000 + i] * (1 - k); }
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain(); s.buffer = b; s.loop = true; s.loopEnd = 3 - 4000 / actx.sampleRate; fl.type = 'lowpass'; fl.frequency.value = 520; g.gain.value = .11; lfo.frequency.value = .09; lg.gain.value = .06;
      lfo.connect(lg); lg.connect(g.gain); s.connect(fl); fl.connect(g); g.connect(actx.destination); s.start(); lfo.start(); ambient = true;
    }
    if (kind === 'step') noiseHit(.07, .16, 260 + Math.random() * 120);
    else if (kind === 'hit') { noiseHit(.12, .5, 1400 * pitch); tone(190, .09, 'triangle', .14, 0, .6); }
    else if (kind === 'break') { noiseHit(.35, .6, 600); tone(110, .25, 'triangle', .16, 0, .5); }
    else if (kind === 'clink') tone(1400, .08, 'square', .04);
    else if (kind === 'blast') { noiseHit(.5, .7, 320); tone(90, .4, 'triangle', .2, 0, .4); tone(900, .12, 'sine', .08, 0, .3); }
    else if (kind === 'pick') tone(620, .09, 'sine', .1, 0, 1.6);
    else if (kind === 'drop') { tone(220, .1, 'triangle', .12, 0, .7); noiseHit(.1, .25, 500); }
    else if (kind === 'coin') { tone(1250, .08, 'sine', .09); tone(1660, .16, 'sine', .09, .07); }
    else if (kind === 'ding') tone(990, .4, 'sine', .1);
    else if (kind === 'ui') tone(520, .04, 'sine', .05);
    else if (kind === 'zip') tone(300, .9, 'sawtooth', .03, 0, 2.2);
    else if (kind === 'fanfare') [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, 'triangle', .1, i * .1));
  } catch { }
}

/* ---------- start-up and the per-frame update ---------- */
function startGame(save) {
  S = save; Save.data = save;
  for (const n of nodes) { const o = S.nodePos[n.id]; if (!o || !placeNode(n, o[0], o[1])) placeNode(n); } for (const n of nodes) if (S.nodePos[n.id] && wetRock(n, n.x, n.z, -1)) moveNode(n);
  for (const n of nodes) setNodeAlive(n, !(S.nodes[n.id] !== undefined && S.playtime < S.nodes[n.id]));
  for (let i = chunks.length - 1; i >= 0; i--) scene.remove(chunks[i].m); chunks.length = 0;
  if (!S.seen.autoPic) { S.seen.autoPic = 1; S.settings.quality = -1; } // once: back to Automatic, which now steps the picture up and down by itself
  kit.load(); if (!S.seen.gadgets) { S.seen.gadgets = 1; for (const u of UPGRADES) if (u.gadget && S.up[u.id] && !S.equip.includes(u.id) && S.equip.length < S.slots) S.equip.push(u.id); }
  S.equip = S.equip.filter(id => S.up[id]);
  computeStats(); pileKey = '';
  HOME.y = main.local(HOME.x, HOME.z);
  if (S.pos) { hero.pos.set(...S.pos); hero.yaw = S.yaw || 0; const g = groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 1.5); if (g < -1e3) hero.pos.copy(HOME); else hero.pos.y = g; }
  else { hero.pos.set(5, 0, 19); hero.pos.y = groundAt(5, 19, 99); hero.yaw = Math.PI; }
  hero.vel.set(0, 0, 0); hero.grounded = true; safe.copy(hero.pos); look.copy(hero.pos);
  updateClock(0); UI.bump();
}
function updateGame(dt, wantMine) {
  S.playtime += dt; updateClock(dt); updateNodes(dt); updateChunks(dt); updateSmelter(dt); updateBundle(); updatePile();
  const active = updateMining(dt, wantMine);
  const stepN = Math.floor(hero.phase / Math.PI); if (stepN !== lastStep) { lastStep = stepN; if (hero.grounded && hero.w > .4 && state.play) sfx('step'); }
  if (hero.grounded && !state.falling) { S.pos = [+hero.pos.x.toFixed(2), +hero.pos.y.toFixed(2), +hero.pos.z.toFixed(2)]; S.yaw = +hero.yaw.toFixed(2); }
  if (Math.floor(S.playtime / 20) !== Math.floor((S.playtime - dt) / 20)) Save.dirty = true;
  Save.tick();
  return active;
}
buildNodes();

// Sun showers: a short rain every 13 minutes of play. While it falls, broken rocks grow back three times as fast.
const rain = (() => {
  const N = 420, pos = new Float32Array(N * 6), seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const mat = new T.LineBasicMaterial({ color: '#d6ecff', transparent: true, opacity: 0, depthWrite: false, fog: false });
  const m = new T.LineSegments(geo, mat); m.frustumCulled = false; m.visible = false; scene.add(m);
  const o = { on: false, amt: 0 };
  tick.push((t, dt) => {
    const want = state.started !== false && S && (S.playtime % 780) > 690; if (want && !o.on) toast('A sun shower. Rocks grow back faster while it rains.', 6000); o.on = want;
    o.amt = clamp(o.amt + (want ? dt : -dt) * .4, 0, 1); m.visible = o.amt > .01; if (!m.visible) return;
    if (want) for (const id in S.nodes) S.nodes[id] -= dt * 2;
    mat.opacity = .34 * o.amt; const c = camera.position, B = 26, H = 18;
    for (let i = 0; i < N; i++) { const fall = (seed[i * 3 + 1] + t * (.9 + seed[i * 3] * .3)) % 1, x = c.x + ((seed[i * 3] * B + B * 64 - c.x) % B + B) % B - B / 2 + c.x * 0, y = c.y + H / 2 - fall * H, z = ((seed[i * 3 + 2] * B - c.z) % B + B) % B - B / 2 + c.z, j = i * 6;
      const xx = ((seed[i * 3] * B - c.x) % B + B) % B - B / 2 + c.x; pos[j] = xx; pos[j + 1] = y; pos[j + 2] = z; pos[j + 3] = xx + .05; pos[j + 4] = y - .55; pos[j + 5] = z; }
    geo.attributes.position.needsUpdate = true;
  });
  return o;
})();

// Quiet music: slow soft chords with the odd high note, made on the fly. Off switch in the pause menu.
{ let next = 0, step = 0; const CH = [[220, 277.2, 329.6, 415.3], [185, 220, 277.2, 329.6], [164.8, 207.7, 246.9, 329.6], [246.9, 329.6, 370, 493.9]], HI = [659.3, 740, 830.6, 987.8, 1108.7];
  tick.push(t => { if (!S || !S.settings.sound || S.settings.music === false || typeof actx === 'undefined' || !actx || actx.state !== 'running' || !state.play) return; const now = actx.currentTime; if (now < next) return; next = now + 7;
    try { const out = actx.createGain(); out.gain.value = .05; out.connect(actx.destination); const ch = CH[step++ % CH.length];
      const note = (f, at, len, vol, type) => { const o = actx.createOscillator(), a = actx.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, now + at); a.gain.linearRampToValueAtTime(vol, now + at + len * .35); a.gain.linearRampToValueAtTime(0, now + at + len); o.connect(a); a.connect(out); o.start(now + at); o.stop(now + at + len + .1); };
      ch.forEach((f, i) => note(f / 2, i * .12, 8.5, .5, 'sine')); note(ch[0] / 4, 0, 8.5, .45, 'triangle');
      if (step % 2) [0, 1, 2].forEach(i => note(HI[(step * 3 + i * 2) % HI.length], 1.5 + i * 1.3 + Math.random() * .4, 2.2, .16, 'sine'));
      setTimeout(() => out.disconnect(), 10500);
    } catch (e) { } });
}

// Low-stock hint (Josh, build 69): a rock or crystal he is short of gets a bobbing marker when he comes near, and one line says why.
// "Short" = an open workbench choice still lacks it (counted through the smelter recipes), or fewer than 6 in pack and stockpile together.
const lowHint = (() => {
  // Josh, build 76: no arrow and no glow. A small four-point glint sits on top of the rock and twinkles slowly (it swells, shrinks and turns), with a smaller one beside it: told by shape and motion, not colour.
  const spark = (x, y, z, k) => [[.075, .36, .075], [.27, .065, .065], [.065, .065, .27]].map(([a, b, c]) => { const g = new T.OctahedronGeometry(1); g.scale(a * k, b * k, c * k); return paint(move(g, x, y, z), C('#ffd46a'), 1); });
  const geo = merge([...spark(0, 0, 0, 1), ...spark(.42, -.34, .16, .5)]);
  const marks = Array.from({ length: 3 }, () => { const m = new T.Mesh(geo, MAT.prop); m.visible = false; m.frustumCulled = false; scene.add(m); return m; });
  let low = {}, wait = 0, near = []; const told = {};
  function scan() { low = {}; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') { const u = v.u, q = quickPlan(u); for (const k in q.lackMap) if (!low[k] || q.lackMap[k] > low[k].n) low[k] = { n: q.lackMap[k], why: u.name }; }
    for (const ty in NODE_TYPES) { const it = NODE_TYPES[ty].item; if (it && !low[it] && ITEMS[it] && eff(it) > 0 && eff(it) < 6) low[it] = { n: 0, why: '' }; } }
  const eff = it => have(it) + RECIPES.reduce((a, r) => a + (Object.keys(r.in).length === 1 && r.in[it] ? have(r.out) : 0), 0);
  tick.push((t, dt) => { if (!S || !state.play || S.settings.lowHint === false) { for (const m of marks) m.visible = false; return; }
    if ((wait -= dt) < 0) { wait = 1.2; scan(); const G = window.QOL_LOW ? QOL_LOW() : null; let low2 = low; if (G) { low2 = {}; for (const ty in NODE_TYPES) { const it = NODE_TYPES[ty].item; if (it && ITEMS[it] && eff(it) > 0 && eff(it) < 6) low2[it] = { n: 0, why: '' }; } Object.assign(low2, G); } const p = hero.pos; near = []; for (const n of nodes) { if (!n.alive || !n.mesh.visible || !nodeOpen(n) || !low2[n.d.item] || n.d.tier > ST.pickTier) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < 34 && Math.abs(n.y - p.y) < 14) near.push([d, n]); } near.sort((a, b) => (G ? !low2[a[1].d.item].why - !low2[b[1].d.item].why : 0) || a[0] - b[0]); near.length = Math.min(near.length, marks.length);
      const f = near[0]; if (f && f[0] < 16 && packRoom() > 0) { const it = f[1].d.item, L = low2[it]; if (!told[it] || state.t - told[it] > 240) { told[it] = state.t; toast(L.why ? `You are short of ${ITEMS[it].name.toLowerCase()}: ${L.why} still needs ${L.n} more. The marked rock has it.` : `You are low on ${ITEMS[it].name.toLowerCase()}: ${eff(it)} left. The marked rock has it.`, 5000); } } }
    marks.forEach((m, i) => { const e = near[i]; m.visible = !!e && e[1].alive; if (!m.visible) return; const n = e[1], k = (.8 + n.size * .25) * (.72 + .34 * Math.abs(Math.sin(t * 1.5 + i * 1.3))); m.position.set(n.x, n.y + n.size * (n.d.crystal ? 2.3 : 1.5) + .38, n.z); m.rotation.y = t * 1.1 + i; m.scale.setScalar(k); }); });
  return { get low() { return low; }, get near() { return near; }, marks };
})();
