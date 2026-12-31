 








const yardLife = (() => {
  if (typeof yard === 'undefined') return null;
  const wood = C('#8d583f'), woodD = C('#6d4440'), dark = C('#3a3140'), brass = C('#e0b04e'), brassD = C('#a97a35'), cream = C('#f3e6c8'), teal = C('#2c6f7a'), iron = C('#7d879c'), stoneC = C('#8a7482');
  const H = 3.45, LOW_H = 2.75;  
  const SPH = (r, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0, rx = 0, w = 12, h = 8) => move(new T.SphereGeometry(r, w, h), x, y, z, rx, 0, rz, sx, sy, sz);
  const box = (w, h, d, r, x, y, z, rx = 0, ry = 0, rz = 0) => move(new T.RoundedBoxGeometry(w, h, d, 2, r), x, y, z, rx, ry, rz);
  const ring = (R, r, a, b, ...m) => move(new T.TorusGeometry(R, r, a, b), ...m), rod = (a, b, h, n, ...m) => move(new T.CylinderGeometry(a, b, h, n, 1), ...m), bar1 = (w, h, d, r, ...m) => { const g = new T.RoundedBoxGeometry(w, h, d, 1, r); return move(g, ...m); };
  const slab = (w, h, d, ...m) => move(new T.BoxGeometry(w, h, d), ...m);
  const lathe = (pts, n = 24) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n);

   
  const HEAD = merge([
    paint(move(lathe([[.43, .02], [.37, .045], [.2, .07], [.001, .075]]), 0, 0, 0, Math.PI / 2), (v, c) => { const r = Math.hypot(v.x, v.y); return c.copy(r > .375 ? C('#cdb890') : cream); }, .16),  
    paint(ring(.44, .056, 6, 24, 0, 0, .015), brass), paint(ring(.365, .012, 3, 20, 0, 0, .05), brassD),
    ...Array.from({ length: 4 }, (_, i) => paint(SPH(.026, Math.sin(i * Math.PI / 2) * .44, Math.cos(i * Math.PI / 2) * .44, .07, 1, 1, .7, 0, 0, 6, 4), iron))
  ]), BACK = merge([  
    paint(move(lathe([[.001, -.07], [.3, -.07], [.4, -.07], [.45, -.02]]), 0, 0, 0, Math.PI / 2, 0, 0), (v, c) => c.copy(woodD).multiplyScalar(.8 + .3 * (Math.abs(Math.floor(v.x * 7)) % 2))),
    paint(slab(.62, .05, .03, 0, .2, -.085), wood), paint(slab(.62, .05, .03, 0, -.2, -.085), wood),
    (() => { const s = new T.Shape(); s.absarc(0, 0, .19, .9, 5.4, false); s.absarc(.1, .02, .15, 4.95, 1.25, true); return paint(move(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1, curveSegments: 7 }), .0, 0, -.09, 0, Math.PI, 0), cream, .3); })() ]), FORK = merge([  
    paint(move(new T.TorusGeometry(.53, .028, 5, 14, Math.PI), 0, 0, -.01, 0, 0, Math.PI), iron), paint(SPH(.05, -.53, 0, -.01, 1, 1, 1, 0, 0, 7, 5), brass), paint(SPH(.05, .53, 0, -.01, 1, 1, 1, 0, 0, 7, 5), brass), paint(rod(.045, .06, .16, 8, 0, -.6, -.01), iron), paint(SPH(.055, 0, .54, 0, 1, 1, 1, 0, 0, 7, 5), brass) ]);
  const PADDLES = (() => { const p = [paint(ring(.5, .022, 4, 22, 0, 0, -.12), iron)]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = SPH(1, 0, 0, 0, .145, .21, .024, 0, 0, 8, 4); g.applyMatrix4(new T.Matrix4().makeRotationY(.5)); g.translate(0, .72, -.12); g.applyMatrix4(new T.Matrix4().makeRotationZ(a)); p.push(paint(g, i % 2 ? teal : cream, i % 2 ? 0 : .12)); const s = rod(.014, .018, .26, 5, 0, .6, -.12); s.applyMatrix4(new T.Matrix4().makeRotationZ(a)); p.push(paint(s, brassD)); } return merge(p); })();
  const CORNERS = (() => { const p = [], s = new T.Shape(); s.moveTo(.67, .67); s.lineTo(.36, .67); s.lineTo(.34, .62); s.lineTo(.36, .56); s.lineTo(.56, .56); s.lineTo(.56, .36); s.lineTo(.62, .34); s.lineTo(.67, .36); s.closePath(); const L = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 });
    for (let i = 0; i < 4; i++) { const g = L.clone(); g.rotateZ(i * Math.PI / 2); p.push(paint(g, cream, .22)); p.push(paint(rod(.016, .016, .34, 5, 0, .66, -.02, 0, 0, 0).applyMatrix4(new T.Matrix4().makeRotationZ(i * Math.PI / 2 + .785)), brassD)); p.push(paint(SPH(.04, Math.cos(i * Math.PI / 2 + .785) * .87, Math.sin(i * Math.PI / 2 + .785) * .87, .075, 1, 1, .6, 0, 0, 7, 5), brass)); } return merge(p); })();
  const CROSS = merge([1, -1].flatMap(s => [paint(bar1(1.75, .2, .05, .02, 0, 0, -.13 - (s > 0 ? .05 : 0), 0, 0, s * Math.PI / 4), (v, c) => c.copy(Math.floor(Math.hypot(v.x, v.y) * 5.2) % 2 ? dark : cream), .06), ...[-1, 1].map(e => paint(SPH(.032, e * .8 * Math.cos(s * Math.PI / 4), e * .8 * Math.sin(s * Math.PI / 4), -.09 - (s > 0 ? .05 : 0), 1, 1, 1, 0, 0, 7, 5), brass))]));
  const HAND = merge([paint(slab(.045, .1, .03, 0, .41, .07), dark), paint(move(new T.ConeGeometry(.06, .12, 8), 0, .5, .07), dark)]);
  const HOOP = merge([paint(lathe([[.09, -.06], [.19, -.066], [.235, -.03], [.235, .03], [.19, .066], [.09, .06]], 14), (v, c) => c.copy(Math.abs(v.y) < .04 ? cream : C('#cdb890')), .1)]);
   
  const beltIcon = out => { const p = [paint(bar1(.17, .4, .12, .03, out ? -.24 : .24, 0, .02), woodD), paint(bar1(.21, .06, .15, .02, out ? -.24 : .24, .2, .02), brassD)]; const x0 = out ? -.1 : -.32; for (let i = 0; i < 4; i++) p.push(paint(slab(.07, .17, .05, x0 + .035 + i * .09, -.12, .02), i % 2 ? iron : dark)); for (const y of [-.03, -.21]) p.push(paint(slab(.37, .028, .07, x0 + .17, y, .02), brassD));
    p.push(paint(bar1(.22, .1, .07, .02, x0 + .1, .1, .03), dark)); p.push(paint(move(new T.ConeGeometry(.15, .2, 12), x0 + .27, .1, .03, 0, 0, -Math.PI / 2, 1, 1, .45), dark)); return merge(p); };
  const ICON = { '>in': beltIcon(false), '>out': beltIcon(true) };
  const iconOf = k => { if (ICON[k]) return ICON[k]; const src = chunkGeo[k] || chunkGeo.stone; let g = src.index ? src.toNonIndexed() : src.clone(); if (g.attributes.position.count <= 24 && ITEMS[k] && !ITEMS[k].bar) { g.computeBoundingSphere(); const r = g.boundingSphere.radius; g = merge([[0, 0, .5, 1], [-.95, -.25, -.7, .72], [.85, -.35, 2.2, .66]].map(([x, y, a, s]) => { const q = g.clone(); q.rotateZ(a); q.scale(s, s, s); q.translate(x * r, y * r, 0); return q; })); }   g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(V3()), c = b.getCenter(V3());  
    g.translate(-c.x, -c.y, -c.z); if (s.y < s.z) g.rotateX(1.05); g.rotateY(.35); g.rotateZ(-.3); g.computeBoundingBox(); const q = g.boundingBox.getSize(V3()), f = .54 / Math.max(q.x, q.y); g.scale(f, f, f * .7); const ink = g.clone(); ink.scale(1 + .09 / (q.x * f), 1 + .09 / (q.y * f), .1); ink.translate(0, 0, -.05); return ICON[k] = merge([paint(ink, dark), g]); };
  const POST = (h, y) => { const p = [paint(rod(.062, .09, h - .62, 8, 0, (h - .62) / 2, 0), (v, c) => c.copy(woodD).lerp(wood, clamp(v.y / h))), paint(move(lathe([[.23, -.35], [.22, .02], [.18, .11], [.07, .16]], 10), 0, 0, 0), stoneC), paint(ring(.1, .024, 4, 10, 0, .22, 0, Math.PI / 2), brass), paint(ring(.088, .03, 4, 10, 0, h - 1.93, 0, Math.PI / 2), brass), paint(move(lathe([[.06, 0], [.095, .03], [.08, .08], [.05, .12]], 8), 0, h - .72, 0), brass)]; const g = merge(p); g.translate(0, y, 0); return g; };

   
  const RUNWAY = [1, 6, 15, 40, 100], runs = r => { let n = 1e9; for (const k in r.in) n = Math.min(n, Math.floor(((S.stock[k] || 0) - yard.keep(k)) / r.in[k])); return n; };
  let wanted = '';  
  function oreWanted() { const L = lowHint.low, ok = k => L[k] && RECIPES.some(r => Object.keys(r.in).length === 1 && r.in[k] && (!r.needs || ST[r.needs])); if (wanted && ok(wanted)) return wanted; wanted = Object.keys(L).filter(ok).sort((a, b) => L[b].n - L[a].n)[0] || ''; return wanted; }
  const REST = { s: 'rest', item: '', n: 0, p: 0 };
  let dig = 0, digT = 0;
  const says = {
    drill() { const loot = DRILL.loot[ST.drill], held = drillHeld(), t = S.drill ? S.drill.t : 0; if (!loot) return REST; if (t < digT) dig++; digT = t; const item = loot[dig % loot.length][0]; return { s: held >= DRILL.cap ? 'full' : 'run', item, n: ST.hopper ? 0 : Math.ceil(held / DRILL.cap * 5), p: t / DRILL.every[ST.drill] }; },
    smelter() { const x = S.smelt[0], r = x && RECIPES.find(q => q.id === x.r); if (r) return { s: 'run', item: r.out, n: Math.max(1, Math.round(S.smelt.length / Math.max(1, ST.smeltSlots) * 5)), p: clamp(1 - x.left / r.time) }; const w = oreWanted(); return w ? { s: 'wait', item: w, n: 0, p: 0 } : REST; },
    pot(id) { const p = S.base.pots.find(q => 'pot' + q.id === id), r = p && RECIPES.find(q => q.id === p.r); if (!r) return REST; const st = yard.potState(p); if (st.s === 'run') { const n = runs(r); return { s: 'run', item: r.out, n: RUNWAY.filter(v => n >= v).length, p: yard.potLook(p).t / yard.POT.every }; } if (st.s === 'short') return { s: 'wait', item: st.k, n: 0, p: 0 }; return { s: 'wait', item: st.need === 'in' ? '>in' : '>out', n: 0, p: 0 }; },
    rack() { return { s: 'wait', item: '>in', n: 0, p: 0 }; },
    land(id) { const d = typeof outposts !== 'undefined' && outposts && outposts.list.find(q => 'land' + q.id === id); if (!d) return REST; const n = Math.ceil(d.bin / outposts.LINE.bin * 5); return yard.belts().includes(id + '>stock') ? { s: 'run', item: d.item, n, p: d.n / outposts.LINE.load % 1 } : { s: d.bin >= outposts.LINE.bin ? 'full' : 'wait', item: d.bin >= outposts.LINE.bin ? d.item : '>out', n, p: 0 }; } };
  const kind = id => id.replace(/\d+$/, '');
   
  const could = id => { const k = kind(id), u = ['>in', '>out']; if (k === 'drill') u.push(...DRILL.loot.flat().map(l => l[0])); if (k === 'smelter') for (const r of RECIPES) if (Object.keys(r.in).length === 1 && (!r.needs || ST[r.needs])) u.push(...Object.keys(r.in)); if (k === 'smelter' || k === 'pot') for (const r of RECIPES) if (!r.needs || ST[r.needs]) { u.push(r.out); if (k === 'pot') u.push(...Object.keys(r.in)); } if (k === 'land') { const d = outposts.list.find(q => 'land' + q.id === id); if (d) u.push(d.item); } return u; };

   
  const REACH = { drill: 1.45, smelter: 1.42, pot: 1.24, rack: 1.12, land: 1.2 }, posts = {};  
  function site(id, e, belts, taken) { const R = REACH[kind(id)] || 1.3, home = Math.atan2(HOME.x - e.x, HOME.z + 9 - e.z), old = posts[id]; let best = null, bs = 1e9;
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = e.x + Math.sin(a) * R, z = e.z + Math.cos(a) * R, y = groundAt(x, z, main.y + 8); if (y < -1000 || Math.abs(y - (e.y ?? groundAt(e.x, e.z, main.y + 8))) > .9) continue; const off = Math.abs(Math.atan2(Math.sin(a - home), Math.cos(a - home))); let s = 0;  
      for (const b of belts) for (let u = 0; u <= 1.001; u += Math.min(.1, .5 / b.len)) { b.curve.getPointAt(Math.min(1, u), P); const d = Math.hypot(P.x - x, P.z - z); if (d < .75) s += (.75 - d) * 12; }
      for (const c of colliders) { if (!(c.y1 > y) || (c.y0 || 0) > y + 3 || Math.hypot(c.x - e.x, c.z - e.z) < .3) continue; const d = Math.hypot(c.x - x, c.z - z) - c.r; if (d < .5) s += (.5 - d) * 8; }
      for (const t of stations) { if (t.hidden && t.hidden() || Math.abs((t.y ?? y) - y) > 3) continue; const d = Math.hypot(t.x - x, t.z - z); if (d < .9 && Math.hypot(t.x - e.x, t.z - e.z) > .3) s += (.9 - d) * 5; }
      for (const t of taken) { const d = Math.hypot(t.x - x, t.z - z); if (d < 1.9) s += (1.9 - d) * 6; }
      if (old && s < .35 && Math.hypot(old.x - x, old.z - z) < .1) return { x, z, y };   s += Math.abs(off - 1.6) * 2.4; if (s < bs) { bs = s; best = { x, z, y }; } } return best; }

   
  const P = V3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), SC = V3(), M = new T.Matrix4(), M2 = new T.Matrix4(), SK = new T.Matrix4();
  const FACE = merge([HEAD, FORK]), PARTS = [FACE, PADDLES, CORNERS, CROSS, HAND, BACK], N = PARTS.length + 1 + 5;  
  const extras = [];  
  let mesh = null, skel = null, order = [], built = '';
  function compose(list) {  
    let n = 0; const at = list.map(g => { const a = n; n += g.room || (g.index ? g.index.count : g.attributes.position.count); return a; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glo = new Float32Array(n), si = new Uint16Array(n * 4), sw = new Uint8Array(n * 4);
    list.forEach((g, b) => { const a = at[b], c = g.room || g.attributes.position.count; for (let i = a; i < a + c; i++) { si[i * 4] = b; sw[i * 4] = 255; } if (g.room) return; pos.set(g.attributes.position.array, a * 3); nor.set(g.attributes.normal.array, a * 3); col.set(g.attributes.color.array, a * 3); glo.set(g.attributes.glow.array, a); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('glow', new T.BufferAttribute(glo, 1)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.userData.at = [...at, n]; g.setIndex(new T.BufferAttribute(new Uint32Array(n), 1)); g.setDrawRange(0, 0); return g; }
  function drop() { if (!mesh) return; scene.remove(mesh); mesh.geometry.dispose(); skel.dispose(); mesh = skel = null; }
  function make() { drop(); const list = []; for (const p of order) { p.bone = list.length; p.room = Math.max(...could(p.id).map(k => iconOf(k).attributes.position.count)); list.push(...PARTS, { room: p.room }, HOOP, HOOP, HOOP, HOOP, HOOP); p.shown = ''; } for (const x of extras) if (x.on()) { x.bone = list.length; list.push(...x.geos()); } else x.bone = -1; if (!list.length) return;
    const g = compose(list); skel = new T.Skeleton(list.map(() => new T.Bone())); skel.update = () => {}; seen = new Uint8Array(list.length); full = list.map(q => q.room ? 0 : q.attributes.position.count); seenNew = true; skel.computeBoneTexture(); mesh = new T.SkinnedMesh(g, MAT.prop); mesh.bind(skel, new T.Matrix4()); mesh.frustumCulled = true; mesh.boundingSphere = new T.Sphere(); const bx = new T.Box3(); for (const p of order) bx.expandByPoint(P.set(p.x, p.y + 2.5, p.z)); if (toy.at) bx.expandByPoint(P.set(toy.at.x, toy.y + 3, toy.at.z)); if (previewSrc.smelter) bx.expandByPoint(P.copy(previewSrc.smelter.position).setY(P.y + 4)); bx.getBoundingSphere(mesh.boundingSphere); mesh.boundingSphere.radius += 3.2; mesh.receiveShadow = false; scene.add(mesh); }
  let seen = null, seenNew = false;  
  const bone = (i, m) => { m.toArray(skel.boneMatrices, i * 16); const e = m.elements, v = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] > 1e-5 ? 1 : 0; if (seen[i] !== v) { seen[i] = v; seenNew = true; } };
  function sift() { if (!seenNew) return; seenNew = false; const g = mesh.geometry, at = g.userData.at, ix = g.index.array; let n = 0; for (let b = 0; b < seen.length; b++) if (seen[b]) for (let i = at[b], e = at[b] + full[b]; i < e; i++) ix[n++] = i; g.setDrawRange(0, n); g.index.needsUpdate = true; }
  let full = [];  
  function show(p, k) { if (p.shown === k) return; p.shown = k; seenNew = true; const g = iconOf(k || 'stone'), n = Math.min(p.room, g.attributes.position.count), a = mesh.geometry.userData.at[p.bone + PARTS.length]; full[p.bone + PARTS.length] = n; for (const [nm, s] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { const A = mesh.geometry.attributes[nm], src = g.attributes[nm] ? g.attributes[nm].array : new Float32Array(n * s); A.array.set(src.subarray(0, n * s), a * s); A.addUpdateRange(a * s, p.room * s); A.needsUpdate = true; } }

   
  function dress(belts) { const ends = yard.ends(), ids = ends.map(e => e.id).filter(id => says[kind(id)] && !(kind(id) === 'rack' && belts.some(b => b.key.endsWith('>' + id)))), out = []; order = []; const gone = { ...posts };
    for (const id of ids) { const e = ends.find(q => q.id === id), s = site(id, e, belts, order); if (!s) continue; const low = kind(id) === 'rack', o = posts[id] || { id, yaw: Math.PI, born: 0, spin: 0, w: 0, v: {}, st: null, hold: 0, seed: (id.length * 7 + e.x * 3) % 6 }; if (posts[id] && Math.hypot(o.x - s.x, o.z - s.z) > .1) o.v = {}; Object.assign(o, s, { h: low ? LOW_H : H, k: low ? .78 : 1 }); posts[id] = o; order.push(o); delete gone[id]; if (kind(id) === 'pot') yard.potLook({ id: +id.slice(3) }).drift = [(e.x - s.x) / 2.2, (e.z - s.z) / 2.2];   const g = POST(o.h, 0); out.push(move(g, o.x, o.y, o.z)); }
    for (const id in gone) delete posts[id]; yard.feet.length = 0; for (const p of order) yard.feet.push([p.x, p.z, .32]); built = ''; return out; }
  yard.dress(dress);

   
  const spring = (o, key, to, dt, k = 90, d = 11) => { const s = (o.v[key] ||= { x: to, v: 0 }); s.v += ((to - s.x) * k - s.v * d) * dt; s.x += s.v * dt; return s.x; };
  const CHECK = .25; let wait = 0;
  function read(p, first) { const n = says[kind(p.id)](p.id); if (!p.st || first) { p.st = p.next = n; return; } if (n.s !== p.st.s || n.item !== p.st.item) { if (p.next && p.next.s === n.s && p.next.item === n.item) { if ((p.hold += CHECK) > .3) { p.st = n; p.hold = 0; p.swap = 1; } } else { p.next = n; p.hold = 0; } } else { p.st = n; p.hold = 0; } }
  function pose(p, t, dt) { const st = p.st, s = st.s, dx = camera.position.x - p.x, dz = camera.position.z - p.z, far = Math.hypot(dx, dz), run = s === 'run', b = p.bone, tt = t + p.seed;
     
    const flip = spring(p, 'flip', s === 'rest' ? 1 : 0, dt, 40, 8.5), yaw = Math.atan2(dx, dz); let dy = yaw - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * (1 - Math.exp(-5 * dt));
    const wt = spring(p, 'wait', s === 'wait' ? 1 : 0, dt), fu = spring(p, 'full', s === 'full' ? 1 : 0, dt), rn = spring(p, 'run', run ? 1 : 0, dt, 70, 10), pop = spring(p, 'pop', 1, dt, 160, 13); if (p.swap) { p.swap = 0; p.v.pop.x = .15; p.v.pop.v = 0; } if (p.v.pop.x > .1 && st.item) show(p, st.item);
    p.w = lerp(p.w, run ? 1.7 : 0, 1 - Math.exp(-(run ? 1.4 : 2.2) * dt)); p.spin = (p.spin - p.w * dt) % (Math.PI * 2);
    if (!p.v.grow) p.v.grow = { x: 0, v: 0 }; const K = Math.max(.001, spring(p, 'grow', 1, dt, 75, 10)) * p.k * clamp(.95 + (far - 9) * .036, .95, 1.6), look = wt * .16 * Math.sin(tt * 1.7) + .012 * Math.sin(tt * 1.1), nod = Math.max(0, flip) * (.2 + .04 * Math.sin(tt * 1.05)) - .06 * wt, y = p.y + p.h + Math.max(-.25, K / p.k - 1) * .62 + .012 * Math.sin(tt * 1.3) + wt * .035 * Math.abs(Math.sin(tt * 1.7));
    M.compose(P.set(p.x, y, p.z), Q.setFromEuler(E.set(nod, p.yaw + flip * Math.PI + look, wt * .1 * Math.sin(tt * 1.7 + .6), 'YXZ')), SC.setScalar(K)); bone(b, M);
    const sub = (i, x, yy, z, rz, k, kz = k) => { M2.compose(P.set(x, yy, z), Q2.setFromEuler(E.set(0, 0, rz, 'XYZ')), SC.set(Math.max(0, k), Math.max(0, k), Math.max(0, kz))); M2.premultiply(M); bone(b + i, M2); };
    sub(1, 0, 0, 0, p.spin, rn > .02 ? .45 + .55 * rn : 0); sub(2, 0, 0, .05, 0, wt > .02 ? wt * (1 + .07 * Math.sin(tt * 3.4)) : 0); sub(3, 0, 0, 0, (1 - fu) * .8, fu > .02 ? fu : 0);
       p.hand = p.hand ?? 0; const to = run ? st.p : 0; let da = to - p.hand; if (da < -.5) da += 1; p.hand = (p.hand + da * (1 - Math.exp(-6 * dt)) + 1) % 1; sub(4, 0, 0, 0, -p.hand * Math.PI * 2, rn > .02 ? rn : 0);
    sub(5, 0, 0, 0, 0, flip > .03 ? 1 : 0);
    M2.compose(P.set(0, 0, run ? .19 : .16), Q2.setFromEuler(E.set(0, .28 * Math.sin(tt * .9), 0)), SC.setScalar(st.item ? Math.max(0, p.v.pop.x) * (s === 'wait' ? 1.15 : 1) : 0)); M2.premultiply(M); bone(b + PARTS.length, M2);
     
    for (let i = 0; i < 5; i++) { const on = i < st.n ? 1 : 0, h = spring(p, 'h' + i, on, dt, on ? 60 : 45, on ? 8 : 9), yy = p.y + p.h - 1.8 + i * .195 + Math.max(0, 1 - h) * (.95 - i * .19), k = clamp(h * 1.6); M2.compose(P.set(p.x, yy, p.z), Q2.setFromEuler(E.set(.05 * Math.sin(i * 2.1), 0, .05 * Math.cos(i * 1.7))), SC.setScalar(k * p.k ** .5)); bone(b + PARTS.length + 1 + i, M2); } }

  const drillBar = drill.children[drill.children.length - 1];  
  let on = false;
  const wants = () => order.map(p => p.id).join() + '|' + extras.map(x => x.on() ? 1 : 0).join('') + '|' + ST.furnace; let early = 0;  
  tick.push((t, dt) => { if (!S) return; if (!playing()) { if (order.length && ++early > 3) { early = 0; const w = wants(); if (w !== built) { make(); built = w; for (const p of order) read(p, !p.st); if (mesh) mesh.visible = on; } } return; } const near = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < 110 && Math.abs(hero.pos.y - main.y) < 90; if (near !== on) { on = near; if (mesh) mesh.visible = on; } drillBar.visible = !posts.drill; if (!near) return;
    const want = wants(); if (want !== built) { make(); built = want; for (const p of order) read(p, !p.st); }
    if (!mesh) return; dt = Math.min(dt, .05); if ((wait -= dt) < 0) { wait = CHECK; for (const p of order) read(p); } else for (const p of order) if (p.st.s === 'run') { const n = says[kind(p.id)](p.id); if (n.s === 'run' && n.item === p.st.item) p.st = n; }
    for (const p of order) pose(p, t, dt); for (const x of extras) if (x.bone >= 0) x.set(x.bone, t, dt); skel.boneTexture.needsUpdate = true; sift(); });

   
  extras.push({ on: () => !!ST.smelter, geos: () => { const g = paint(new T.IcosahedronGeometry(.2, 1), C('#a59bb0')); return Array(7).fill(g); }, set(b) { if (smFx && smFx.bar.parent) { scene.remove(smFx.bar); for (const p of smFx.puffs) scene.remove(p.m); } for (let i = 0; i < 7; i++) { const m = smFx && smFx.puffs[i].m; if (m && m.visible) M2.compose(m.position, Q.identity(), m.scale); else M2.makeScale(0, 0, 0); bone(b + i, M2); } } });
   
  for (let n = 0; n < 3; n++) { const it = () => window.HELD && HELD.yard2 && S.base && (S.base.pots || [])[n]; extras.push({ on: () => !!it(), geos: () => yard.meltG, set(b, t) { const p = it(), q = p && yard.potLook(p), h = q ? q.heat || 0 : 0; if (h < .02) { M2.makeScale(0, 0, 0); bone(b, M2); bone(b + 1, M2); return; } M.copy(yard.potAt(p)); const f = Math.sin(t * 2.3 + n * 2) * Math.sin(t * 1.1 + n);
    M2.compose(P.set(0, .9 + .068 * h + .006 * f, 0), Q2.setFromEuler(E.set(.02 * Math.sin(t * 1.7 + n), t * .12, .02 * Math.cos(t * 1.3 + n), 'XYZ')), SC.set(.75 + .25 * h, 1 + .5 * f, .75 + .25 * h)); M2.premultiply(M); bone(b, M2); const c = h * (1 + .05 * Math.sin(t * 8 + n) * Math.sin(t * 5.3)); M2.compose(P.set(0, .2 * (1 - c), .68 * (1 - c)), Q2.identity(), SC.setScalar(c)); M2.premultiply(M); bone(b + 1, M2); } }); }

   


  const TWO = !!(window.HELD && window.HELD.yard2), OUT = !!(window.HELD && window.HELD.outpost);
  const GOALS = [ { id: 'away', left: () => 'a belt from the smelter to a bar rack, and one bar down it', done: () => S.base.belts.some(k => k.startsWith('smelter>rack')) && away, say: 'The yard puts its own bars away now. Look at the pole by the path.' },
    ...(TWO ? [{ id: 'pour', left: () => `a pot furnace pouring 25 bars by itself (${Math.min(25, S.stats.potBars || 0)} so far)`, done: () => (S.stats.potBars || 0) >= 25, say: 'The yard mixes its own metal now. Somebody new has started work on the pole by the path.' }] : []),
    ...(OUT ? [{ id: 'line', left: () => `40 pieces brought home by an outpost line and carried in by a belt (${Math.min(40, S.stats.lineOre || 0)} so far)`, done: () => (S.stats.lineOre || 0) >= 40 && yard.belts().some(k => /^land\d+>stock$/.test(k)), say: 'Ore comes home by itself now, all the way into the stockpile. Look up at the pole by the path.' }] : []) ];
  let away = false, smelt0 = -1;  
  const skin = C('#e7a983'), coat = C('#2f7f86'), hat = C('#6b3a30'), red = C('#d8433a'), apron = C('#a8653f'), white = C('#efe9e4'), slate = C('#5a5470');
  const doll = (c, h, sc) => [paint(lathe([[.105, 0], [.11, .04], [.085, .2], [.05, .3], [.001, .32]], 10), c), paint(SPH(.085, 0, .39, 0, 1, 1.05, 1, 0, 0, 10, 7), skin), paint(lathe([[.13, 0], [.125, .02], [.085, .03], [.08, .09], [.001, .12]], 10).translate(0, .43, 0), h), paint(ring(.07, .025, 5, 10, 0, .3, 0, Math.PI / 2), sc), paint(SPH(.014, .08, .4, .032, 1, 1, 1, 0, 0, 5, 4), dark), paint(SPH(.014, .08, .4, -.032, 1, 1, 1, 0, 0, 5, 4), dark)];
  const TOY = (() => { const beam = [paint(bar1(2, .1, .24, .03, 0, 0, 0), wood), paint(bar1(.3, .16, .28, .03, 0, -.08, 0), woodD), paint(rod(.018, .018, 1.5, 6, -.35, .13, -.09, 0, 0, Math.PI / 2), iron), ...[-.86, .34].map(x => paint(bar1(.06, .12, .1, .015, x, .09, -.09), brassD)), paint(rod(.03, .03, .16, 8, -1.05, .13, -.09, 0, 0, Math.PI / 2), brass)];
    const fin = new T.Shape(); fin.moveTo(0, -.05); fin.quadraticCurveTo(.2, -.34, .46, -.3); fin.quadraticCurveTo(.36, 0, .46, .34); fin.quadraticCurveTo(.18, .36, 0, .05); beam.push(paint(new T.ExtrudeGeometry(fin, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 6 }).scale(.85, .85, 1).translate(.96, .02, -.015), (v, c) => c.copy(Math.floor((v.x + v.y * .15) * 9) % 2 ? red : cream), .05));
    const prop = [paint(SPH(.075, -.06, 0, 0, 1.3, 1, 1, 0, 0, 9, 6), brass)]; for (let i = 0; i < 6; i++) { const g = SPH(1, 0, 0, 0, .02, .2, .095, 0, 0, 8, 5); g.applyMatrix4(new T.Matrix4().makeRotationY(.55)); g.translate(0, .3, 0); const r = rod(.014, .014, .3, 5, 0, .16, 0); for (const q of [g, r]) q.applyMatrix4(new T.Matrix4().makeRotationX(i * Math.PI / 3)); prop.push(paint(g, i % 2 ? red : cream, .06), paint(r, brassD)); }
    const smith = [...doll(coat, hat, red), paint(bar1(.14, .05, .1, .015, .36, .19, 0), iron), paint(bar1(.07, .1, .07, .012, .36, .12, 0), iron), paint(rod(.09, .1, .09, 9, .36, .045, 0), woodD), paint(bar1(.1, .03, .05, .01, .36, .23, 0), C('#ffb45e'), .9)], arm = [paint(rod(.028, .024, .24, 6, .12, 0, 0, 0, 0, Math.PI / 2), coat), paint(SPH(.034, .24, 0, 0, 1, 1, 1, 0, 0, 7, 5), skin), paint(rod(.013, .013, .2, 5, .25, .07, 0), woodD), paint(bar1(.13, .075, .075, .015, .25, .17, 0), slate)];
    const cook = [...doll(apron, slate, cream), paint(lathe([[.07, .02], [.12, .08], [.13, .17], [.105, .17], [.1, .15], [.001, .15]], 12).translate(.36, 0, 0), iron), paint(rod(.1, .1, .012, 12, .36, .158, 0), C('#ffc46a'), 1)], ladle = [paint(rod(.028, .024, .24, 6, .12, 0, 0, 0, 0, Math.PI / 2), apron), paint(SPH(.034, .24, 0, 0, 1, 1, 1, 0, 0, 7, 5), skin), paint(rod(.012, .012, .2, 5, .3, .03, 0, 0, 0, 1.2), brassD), paint(lathe([[.001, -.05], [.05, -.035], [.062, .02], [.045, .02], [.001, -.02]], 9).translate(.4, .06, 0), brass)];
    const bird = [paint(rod(.014, .018, .52, 6, 0, -.3, 0), brass), paint(SPH(.13, 0, 0, 0, 1.55, .85, .8, 0, 0, 10, 7), (v, c) => c.copy(white).lerp(slate, clamp(.5 - v.x * 5))), paint(SPH(.088, .22, .12, 0, 1.05, 1, .95, 0, 0, 9, 7), white), paint(move(new T.ConeGeometry(.036, .1, 7), .335, .105, 0, 0, 0, -1.8), brass), ...[-1, 1].flatMap(z => [paint(move(new T.ConeGeometry(.026, .08, 5), .19, .215, z * .045, 0, 0, .3), slate), paint(SPH(.016, .285, .14, z * .05, 1, 1, 1, 0, 0, 5, 4), dark), paint(SPH(.035, .1, -.1, z * .05, .8, 1.3, .8, 0, 0, 6, 5), brass)]), paint(rod(.018, .012, .26, 5, -.3, .02, 0, 0, 0, 1.25), slate), paint(SPH(.035, -.42, .06, 0, 1.4, 1, 1, 0, 0, 7, 5), slate)];
    const wing = z => { const p = []; for (let i = 0; i < 4; i++) { const g = SPH(1, 0, 0, 0, .06, .012, .15 + .035 * (i < 2 ? i : 3 - i), 0, 0, 8, 5); g.translate(.07 - i * .075, .005 * i, z * (.15 + .03 * (3 - i))); g.applyMatrix4(new T.Matrix4().makeRotationY(-z * .12 * i)); p.push(paint(g, i % 2 ? slate : white)); } p.push(paint(SPH(1, .05, .01, z * .16, .03, .022, .17, 0, 0, 7, 5), brassD)); return merge(p); };
    return [beam, prop, smith, arm, cook, ladle, bird].map(merge).concat([wing(1), wing(-1)]); })();
  const WH = 2.7, toy = { v: {}, ph: 0, spin: 0, w: .5, yaw: -.4, at: null };
  const mine = () => { const b = S && S.base; return !!b && (b.belts.length > 0 || b.racks.length > 0 || !!(TWO && b.pots && b.pots.length)); };
  function clearAt(x, z, belts) { const y = main.at(x, z); if (y < -1000) return false; for (let i = 0; i < 6; i++) if (Math.abs(main.at(x + Math.cos(i * 1.05) * .6, z + Math.sin(i * 1.05) * .6) - y) > .35) return false; if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 1.6) return false;
    if (colliders.some(c => c !== toy.col && c.y1 > y && (c.y0 || 0) < y + 4 && Math.hypot(c.x - x, c.z - z) < c.r + 1.5) || stations.some(q => q !== toy.st && !(q.hidden && q.hidden()) && Math.abs((q.y ?? y) - y) < 4 && Math.hypot(q.x - x, q.z - z) < 2.7) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < (n.r || 1) + 1.2) || order.some(p => Math.hypot(p.x - x, p.z - z) < 1.9) || canopies.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .9 && Math.abs(c.y - y) < 5)) return false;
    for (const b of belts) for (let u = 0; u <= 1.001; u += Math.min(.1, .5 / b.len)) { b.curve.getPointAt(Math.min(1, u), P); if (Math.hypot(P.x - x, P.z - z) < 1) return false; } return true; }
  function toySpot(belts) { const w = S.base.whirl; if (w && clearAt(w.x, w.z, belts)) return w; const c = [];   for (let x = -12; x <= 16; x += 1) for (let z = -2; z <= 15; z += 1) { const d = Math.hypot(x - 2, z - 6); if (x < -1.2 || x > 4) c.push([x, z, d]); } c.sort((a, b) => a[2] - b[2]); const g = c.find(([x, z]) => clearAt(x, z, belts)); if (!g) return w || null; S.base.whirl = { x: g[0], z: g[1] }; Save.dirty = true; return S.base.whirl; }
  yard.dress(belts => { const had = toy.at; toy.at = mine() ? toySpot(belts) : null; if (toy.st) { stations.splice(stations.indexOf(toy.st), 1); colliders.splice(colliders.indexOf(toy.col), 1); toy.st = toy.col = null; } if (!toy.at) return []; const { x, z } = toy.at, y = main.at(x, z); toy.y = y;
    toy.st = { id: 'whirligig', name: 'Whirligig', x, z, y, r: 1.7, hidden: () => !!yard.lay, prompt: () => { const M_ = S.base.marks || {}, nx = GOALS.find(g => !M_[g.id]), n = GOALS.filter(g => M_[g.id]).length; return nx ? `Whirligig: ${n} of ${GOALS.length} at work. The next one wants ${nx.left()}` : 'Whirligig: everyone is at work. Give it a spin'; }, use: () => { toy.w += 9; sfx('ui', .8); } }; toy.col = { x, z, r: .3, y0: y - 1, y1: y + 2.4 }; stations.push(toy.st); colliders.push(toy.col); yard.feet.push([x, z, .45]);
    const g = merge([paint(rod(.07, .1, WH - .1, 9, 0, (WH - .1) / 2, 0), (v, c) => c.copy(woodD).lerp(wood, clamp(v.y / WH))), paint(lathe([[.34, -.4], [.32, .05], [.24, .17], [.1, .22]], 10), (v, c) => c.copy(stoneC).multiplyScalar(.85 + .3 * hash3(v.x * 9, v.y * 9, v.z * 9))), ...[.3, 1.5, 2.2].map(h => paint(ring(.1 - h * .008, .026, 5, 11, 0, h, 0, Math.PI / 2), brass)), paint(lathe([[.075, 0], [.12, .05], [.12, .1], [.06, .14]], 10).translate(0, WH - .2, 0), brassD), ...[0, 1, 2, 3].map(i => paint(bar1(.05, .42, .06, .015, Math.sin(i * 1.571) * .17, .3, Math.cos(i * 1.571) * .17, -.42 * Math.cos(i * 1.571), 0, .42 * Math.sin(i * 1.571)), woodD))]); return [move(g, x, y, z)]; });
  const ease = u => u * u * (3 - 2 * u);
  extras.push({ on: () => !!toy.at, geos: () => TOY, set(b, t, dt) { const at = toy.at, M_ = S.base.marks || {}; if (!at) { for (let i = 0; i < TOY.length; i++) { M2.makeScale(0, 0, 0); bone(b + i, M2); } return; }
      const busy = order.filter(p => p.st && p.st.s === 'run').length, all = Math.max(2, order.filter(p => kind(p.id) !== 'rack').length); toy.w = lerp(toy.w, .7 + 4.6 * Math.min(1, busy / all), 1 - Math.exp(-.8 * dt)); toy.spin = (toy.spin + toy.w * dt) % (Math.PI * 2); toy.ph = (toy.ph + toy.w * dt * .16) % 1;
      const yaw = toy.yaw + .16 * Math.sin(t * .31) + .07 * Math.sin(t * .83); M.compose(P.set(at.x, toy.y + WH, at.z), Q.setFromEuler(E.set(.012 * Math.sin(t * 1.9), yaw, .014 * Math.sin(t * 1.4), 'YXZ')), SC.setScalar(1.32)); bone(b, M);
      const put = (i, x, y, z, rx, rz, k) => { M2.compose(P.set(x, y, z), Q2.setFromEuler(E.set(rx, 0, rz, 'XYZ')), SC.setScalar(Math.max(0, k))); M2.premultiply(M); bone(b + i, M2); }; put(1, -1.12, .13, -.09, toy.spin, 0, 1);
      const k1 = spring(toy, 'away', M_.away ? 1 : 0, dt, 60, 7), k2 = spring(toy, 'pour', M_.pour && TWO ? 1 : 0, dt, 60, 7), k3 = spring(toy, 'line', M_.line && OUT ? 1 : 0, dt, 60, 7), u = toy.ph;
       
      const h = u < .55 ? ease(u / .55) : u < .64 ? 1 : u < .74 ? 1 - ((u - .64) / .1) ** 2 : .1 * Math.sin((u - .74) / .26 * Math.PI) * (1 - (u - .74) / .26), dip = u > .7 && u < .95 ? Math.sin((u - .7) / .25 * Math.PI) : 0; put(2, -.62, .05 - .012 * dip, .03, 0, -.05 * dip + .05 * h, k1); put(3, -.62 + .03 * k1, .05 + (.27 - .012 * dip) * k1, .03 + .1 * k1, 0, -.12 + h * 1.25, k1);
       
      const v = (u + .4) % 1, d = v < .3 ? ease(v / .3) : v < .6 ? 1 : 1 - ease((v - .6) / .4); put(4, .3, .05, .03, 0, -.07 * Math.sin(v * Math.PI * 2), k2); put(5, .3 + .03 * k2, .05 + .27 * k2, .03 + .1 * k2, v > .3 && v < .6 ? .9 * Math.sin((v - .3) / .3 * Math.PI) : 0, -.35 + d * .75, k2);
       
      const w = u * 2 % 1, f = Math.sin(w * Math.PI * 2) * (u < .72 ? 1 : .15), gy = .92 + .05 * -f; put(6, -.02, .05 + gy * k3, -.02, 0, .08 * Math.sin(u * Math.PI * 2), k3 * 1.2); for (const [i, z] of [[7, 1], [8, -1]]) put(i, -.02, .05 + (gy + .05) * k3, -.02 + z * .06, -z * (.15 + .55 * f), .08 * Math.sin(u * Math.PI * 2), k3 * 1.35); } });
  let gw = 2; tick.push((t, dt) => { if (!S || !state.play || !on || !toy.at || (gw -= dt) > 0) return; gw = 1; const b = S.base, fed = b.belts.some(k => k.startsWith('smelter>rack')); if (fed) { if (smelt0 < 0) smelt0 = S.stats.smelted; if (S.stats.smelted > smelt0) away = true; } else { smelt0 = -1; away = false; }
    if (state.panel || state.falling || state.zip) return; for (const g of GOALS) if (!(b.marks || {})[g.id] && g.done()) { (b.marks ||= {})[g.id] = 1; Save.tick(true); sfx('fanfare'); toast(g.say, 7000); gw = 6; break; } });

  return { posts, says, toy, GOALS, get mesh() { return mesh; }, extras, bone, tris: () => ({ HEAD: FACE, BACK, PADDLES, CORNERS, CROSS, HAND, HOOP, POST: POST(H, 0) }), get order() { return order; } };
})();
