 









const yard = (() => {
  const RACK = { max: 4, cost: { bronze: 4 } }, BELT = { cost: { steel: 2, gear: 1 }, bends: 4 }, POT = { max: 3, cost: { iron: 40, copper: 20, tin: 20 }, every: 4, keep: 20 };
  const wood = C('#8d583f'), woodD = C('#6d4440'), iron = C('#7d879c'), dark = C('#3a3140'), brass = C('#e0b04e'), stone = C('#8a7482'), stoneD = C('#6b5068');
  const G = g => { if (!g.attributes.glow) g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
  const TWO = !!(window.HELD && window.HELD.yard2);  
  const B = () => { const b = (S.base ||= { belts: [], racks: [] }); b.belts ||= []; b.racks ||= []; if (TWO) { b.pots ||= []; b.bends ||= {}; } return b; };
  const pots = () => TWO ? B().pots : [], bends = () => TWO ? B().bends : {};
  const costText = K => Object.keys(K.cost).map(k => `${K.cost[k]} ${ITEMS[k].name.toLowerCase().replace(/ (bar|ingot)$/, '')}`).join(K.cost && Object.keys(K.cost).length > 2 ? ', ' : ' and ');
  const canPay = K => Object.keys(K.cost).every(k => have(k) >= K.cost[k]);
  const pay = K => { for (const k in K.cost) take(k, K.cost[k]); }, refund = K => { for (const k in K.cost) give(S.pack, k, K.cost[k]); };
  const atHome = () => Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < main.R && Math.abs(hero.pos.y - main.y) < 12;
  const gy = (x, z) => { const g = groundAt(x, z, main.y + 8); return g > -1000 ? g : main.y; };
  const r2 = n => Math.round(n * 100) / 100, low = k => ITEMS[k].name.toLowerCase();

   
  const fixed = { drill: { name: 'the deep drill', x: main.x - 9, z: main.z - 12, r: 1.3, on: () => !!ST.drill }, stock: { name: 'the stockpile', x: 3.2, z: -5.6, r: 1.25, on: () => true }, smelter: { name: 'the smelter', x: 10.4, z: -3.3, r: 1.45, on: () => !!ST.smelter } };
  const more = [], ext = () => Object.assign({}, ...more.map(f => f())), isLand = id => id.startsWith('land');  
  const isRack = id => id.startsWith('rack'), isPot = id => id.startsWith('pot');
  const potOf = id => pots().find(p => 'pot' + p.id === id);
  const end = id => fixed[id] || (isRack(id) && B().racks[+id.slice(4)] ? { name: 'the bar rack', x: B().racks[+id.slice(4)].x, z: B().racks[+id.slice(4)].z, r: .95, on: () => true }
    : isPot(id) && potOf(id) ? { name: 'the pot furnace', x: potOf(id).x, z: potOf(id).z, r: 1.15, on: () => true } : isLand(id) && ext()[id] || null);
  const legal = (a, b) => a !== b && ((a === 'drill' && b === 'stock') || (a === 'stock' && b === 'smelter') || (a === 'smelter' && isRack(b)) || (a === 'stock' && isPot(b)) || (isLand(a) && b === 'stock') || (isPot(a) && (b === 'stock' || isRack(b) || isPot(b))));
  const given = () => ST.hopper ? [...(ST.drill ? ['drill>stock'] : []), ...(ST.smelter ? ['stock>smelter'] : [])] : [];  
  const belts = () => [...given(), ...B().belts.filter(k => !given().includes(k))].filter(k => { const [a, b] = k.split('>'); return end(a) && end(b) && end(a).on() && end(b).on(); });
  const fed = i => belts().some(k => k.endsWith('>rack' + i));

   
  const potRecipes = () => RECIPES.filter(r => Object.keys(r.in).length > 1 && (!r.needs || ST[r.needs]) && Object.keys(r.in).every(k => have(k) > 0 || have(r.out) > 0));
  const RT_ = {}, rt = p => (RT_[p.id] ||= { t: 0, run: false, heat: 0, cold: false, cold2: false });  
  const potIn = p => belts().some(k => k.endsWith('>pot' + p.id)), potOut = p => belts().some(k => k.startsWith('pot' + p.id + '>'));
   
  let asks = {}, asksT = -1; const ask = () => { asks = {}; asksT = state.t; for (const t of TRACKS) for (const v of trackView(t.id)) if (v.state === 'next') for (const k in v.u.mats || {}) { const a = asks[k] ||= { n: 0 }; a.n += v.u.mats[k]; } };
  const keep = k => { if (asksT < 0 || Math.abs(state.t - asksT) > .5) ask(); return Math.max(POT.keep, asks[k] ? asks[k].n : 0); };
  const potShort = (p, r) => Object.keys(r.in).find(k => (S.stock[k] || 0) - keep(k) < r.in[k]);
  function potState(p) { const r = RECIPES.find(q => q.id === p.r); if (!r) return { s: 'rest', t: 'resting' }; if (!potIn(p)) return { s: 'wait', need: 'in', t: `set to make ${low(r.out)}s. It waits for a belt in from the stockpile` }; if (!potOut(p)) return { s: 'wait', need: 'out', t: `set to make ${low(r.out)}s. It waits for a belt out, to the stockpile or a rack` };
    const k = potShort(p, r); return k ? { s: 'short', k, t: `set to make ${low(r.out)}s, but it leaves you ${keep(k)} of the ${low(k)}${keep(k) > POT.keep ? ' for what you can build next' : ''}` } : { s: 'run', r, t: `making ${low(r.out)}s from ${Object.keys(r.in).map(low).join(' and ')}` }; }
  function potTurn(p) { const L = potRecipes(), i = L.findIndex(r => r.id === p.r), nx = L[i + 1]; p.r = nx ? nx.id : ''; rt(p).t = 0; Save.tick(true); sfx('ui'); UI.bump();
    if (!L.length) return toast('Nothing to mix yet: a pot furnace makes the bars that take two things, like bronze.', 5000); const st = potState(p); toast(nx ? `The pot furnace is ${st.t}.` : 'The pot furnace rests. X sets it to work again.', 5500); }
  function potTick(dt) { for (const p of pots()) { const st = potState(p), q = rt(p); q.run = st.s === 'run'; if (!q.run) continue; q.t += dt; if (q.t < POT.every) continue; q.t = 0; asksT = -1; if (potShort(p, st.r)) { q.run = false; continue; } for (const k in st.r.in) { S.stock[k] -= st.r.in[k]; if (S.stock[k] <= 0) delete S.stock[k]; } give(S.stock, st.r.out, 1); p.n = (p.n || 0) + 1; S.stats.potBars = (S.stats.potBars || 0) + 1; Save.dirty = true; if (state.panel) UI.bump(); } }

   
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), SC = V3(1, 1, 1), P = V3(), D = V3(), Z1 = V3(0, 0, 1), col = new T.Color(), E0 = new T.Euler();
  const route = key => { const [a, b] = key.split('>'), A = end(a), Z = end(b), mid = (bends()[key] || []).map(([x, z]) => V3(x, 0, z));
    const edge = (E, to) => { const dx = to.x - E.x, dz = to.z - E.z, L = Math.hypot(dx, dz) || 1; return V3(E.x + dx / L * E.r, 0, E.z + dz / L * E.r); };
    const s = edge(A, mid[0] || Z), e = edge(Z, mid[mid.length - 1] || A); let pts = [s, ...mid, e];
    if (!mid.length) { const ux = (e.x - s.x) / (s.distanceTo(e) || 1), uz = (e.z - s.z) / (s.distanceTo(e) || 1);
      const blocked = q => { for (let i = 0; i < q.length - 1; i++) for (let k = 1; k < 8; k++) { const x = lerp(q[i].x, q[i + 1].x, k / 8), z = lerp(q[i].z, q[i + 1].z, k / 8); for (const c of colliders) { if (Math.hypot(c.x - A.x, c.z - A.z) < .3 || Math.hypot(c.x - Z.x, c.z - Z.z) < .3 || !(c.y1 > main.y) || Math.abs((c.y0 || 0) - main.y) > 6) continue; if (Math.hypot(c.x - x, c.z - z) < c.r + .45) return true; } } return false; };
      if (blocked(pts)) for (const off of [1.6, -1.6, 2.6, -2.6, 3.8, -3.8, 5, -5]) { const m = V3((s.x + e.x) / 2 - uz * off, 0, (s.z + e.z) / 2 + ux * off), tryP = [s, m, e]; if (!blocked(tryP)) { pts = tryP; break; } } }
    for (const p of pts) p.y = gy(p.x, p.z) + .5; return pts; };

   
  const slatG = G(paint(new T.BoxGeometry(.5, .035, .3), C('#ffffff'))), lumpG = G(paint(new T.IcosahedronGeometry(.13, 1), C('#ffffff')));
  const rackG = (() => { const p = []; for (const s of [-1, 1]) { p.push(G(paint(move(new T.BoxGeometry(.09, 1.5, .09), s * .8, .75, -.28), woodD))); p.push(G(paint(move(new T.BoxGeometry(.09, 1.1, .09), s * .8, .55, .28), woodD))); } for (const y of [.28, .72, 1.16]) p.push(G(paint(move(new T.BoxGeometry(1.7, .05, .62), 0, y, 0, y > 1 ? -.12 : 0, 0, 0), wood))); p.push(G(paint(move(new T.BoxGeometry(1.8, .06, .7), 0, 1.52, -.05, -.3, 0, 0), C('#56698c')))); return merge(p); })();
  const barG = G(paint(new T.BoxGeometry(.26, .09, .13), C('#ffffff')));
   
  const potG = (() => { const p = [G(paint(move(new T.CylinderGeometry(.66, .76, .5, 14), 0, .25, 0), v => v.y > .42 ? stone : stoneD)), G(paint(move(new T.BoxGeometry(.5, .34, .2), 0, .2, .66), dark)), G(paint(move(new T.BoxGeometry(.62, .07, .26), 0, .4, .68), stone)),
      G(paint(move(new T.CylinderGeometry(.58, .46, .46, 18), 0, .73, 0), iron)), G(paint(move(new T.TorusGeometry(.58, .05, 6, 20), 0, .96, 0, Math.PI / 2), brass)), G(paint(move(new T.BoxGeometry(.2, .07, .42), 0, .93, -.72, .28), brass)),
      G(paint(move(new T.CylinderGeometry(.16, .56, .36, 16, 1, true), 0, 1.62, 0), v => v.y < 1.5 ? brass : C('#59607a'))), G(paint(move(new T.CylinderGeometry(.13, .16, .42, 10), 0, 1.96, 0), iron)), G(paint(move(new T.TorusGeometry(.14, .03, 5, 12), 0, 2.17, 0, Math.PI / 2), brass))];
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; p.push(G(paint(move(new T.CylinderGeometry(.03, .03, .52, 5), Math.sin(a) * .5, 1.2, Math.cos(a) * .5), dark))); } return merge(p); })();
  const meltG = (() => { const hot = C('#ffffff').setRGB(1.05, .57, .2), top = new T.LatheGeometry([[.53, 0], [.5, .014], [.3, .03], [.001, .036]].map(([a, b]) => new T.Vector2(a, b)), 18), c = []; for (const [x, y, z, s] of [[-.12, .12, .68, .09], [.06, .1, .7, .11], [.15, .15, .66, .07], [-.02, .2, .69, .06]]) c.push(paint(move(new T.IcosahedronGeometry(s, 1), x, y, z), hot, 1)); return [paint(top, (v, k) => k.copy(hot).multiplyScalar(.9 + .16 * Math.sin(v.x * 9 + v.z * 5)), 1), merge(c)]; })();  
  const grp = new T.Group(); scene.add(grp); let frame = null, slats = null, lumps = null, barIM = null, list = [], extra = [];
  const dressing = [];  
  const ends = () => ['drill', 'stock', 'smelter', ...B().racks.map((r, i) => 'rack' + i), ...pots().map(p => 'pot' + p.id), ...Object.keys(ext())].map(id => ({ id, e: end(id) })).filter(o => o.e && o.e.on()).map(o => ({ id: o.id, x: o.e.x, z: o.e.z, r: o.e.r }));
  const built = {};  
  const PREVIEW = 44, PUFFS = 3;
  const around = new T.Sphere(), potAt = p => M4.compose(P.set(p.x, gy(p.x, p.z), p.z), Q.setFromEuler(E0.set(0, p.ry, 0)), SC.set(1.3, 1.3, 1.3));
  function rebuild() { for (const m of [frame, slats, lumps, barIM]) if (m) { grp.remove(m); if (m === frame) m.geometry.dispose(); m.dispose?.(); } frame = slats = lumps = barIM = null;
    for (const s of extra) { const i = stations.indexOf(s.st); if (i >= 0) stations.splice(i, 1); const j = colliders.indexOf(s.col); if (j >= 0) colliders.splice(j, 1); } extra = []; for (const k in built) delete built[k];
    const R = B(), parts = []; let off = 0; list = belts().map(key => { const pts = route(key), curve = pts.length > 2 ? new T.CatmullRomCurve3(pts, false, 'catmullrom', .35) : new T.LineCurve3(pts[0], pts[1]), len = curve.getLength();
      const n = Math.max(2, Math.round(len / .9)); for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), g = gy(p.x, p.z); p.y = Math.max(p.y, g + .5); const t = curve.getTangentAt(i / n), ry = Math.atan2(t.x, t.z); for (const s of [-1, 1]) parts.push(G(paint(move(new T.CylinderGeometry(.035, .045, p.y - g + .05, 4, 1, true), p.x + Math.cos(ry) * s * .3, (p.y + g) / 2 - .03, p.z - Math.sin(ry) * s * .3), woodD))); parts.push(G(paint(move(new T.BoxGeometry(.72, .05, .08), p.x, p.y - .09, p.z, 0, ry, 0), wood))); }
      const m = 10 + Math.round(len * 1.6); for (const s of [-1, 1]) { const rail = []; for (let i = 0; i <= m; i++) { const p = curve.getPointAt(i / m), t = curve.getTangentAt(i / m), ry = Math.atan2(t.x, t.z); rail.push(V3(p.x + Math.cos(ry) * s * .3, p.y, p.z - Math.sin(ry) * s * .3)); } parts.push(G(paint(new T.TubeGeometry(new T.CatmullRomCurve3(rail), m, .04, 4, false), s > 0 ? iron : brass))); }
      const ns = Math.max(4, Math.round(len / .34)), b = { key, curve, len, ns, off, run: 0, ph: 0, item: '', drawn: 0 }; off += ns; built[key] = b; return b; });
    for (const r of R.racks) parts.push(rackG.clone().applyMatrix4(M4.compose(P.set(r.x, gy(r.x, r.z), r.z), Q.setFromEuler(E0.set(0, r.ry, 0)), SC.set(1, 1, 1)))); for (const p of pots()) parts.push(potG.clone().applyMatrix4(potAt(p)));
    for (const f of dressing) for (const g of f(list)) parts.push(G(g));
    if (parts.length) { frame = new T.Mesh(merge(parts), MAT.prop); frame.castShadow = true; grp.add(frame); }
    { const bx = new T.Box3(), e = ends(); for (const q of e) bx.expandByPoint(P.set(q.x, main.y + 1.5, q.z)); for (const b of list) for (let u = 0; u <= 1; u += .25) bx.expandByPoint(b.curve.getPointAt(u, P)); bx.getBoundingSphere(around); around.radius += 3; }  
    if (off) { slats = new T.InstancedMesh(slatG, MAT.prop, off); slats.boundingSphere = around; for (let i = 0; i < off; i++) slats.setColorAt(i, col.set(i % 2 ? '#56506a' : '#6d6684')); grp.add(slats); }
    lumps = new T.InstancedMesh(lumpG, MAT.prop, list.length * 6 + pots().length * PUFFS + PREVIEW); lumps.boundingSphere = around; M4.makeScale(0, 0, 0); for (let i = 0; i < lumps.count; i++) { lumps.setMatrixAt(i, M4); lumps.setColorAt(i, col.set('#ffffff')); } grp.add(lumps);
    if (R.racks.length) { barIM = new T.InstancedMesh(barG, MAT.prop, R.racks.length * 54); barIM.boundingSphere = around; barIM.count = 0; grp.add(barIM);
      R.racks.forEach((r, i) => { const y = gy(r.x, r.z);
        const st = { id: 'rack' + i, name: 'Bar rack', x: r.x, z: r.z, y, r: 1.7, hidden: () => !!lay, prompt: () => fed(i) ? 'Bar rack: take it up' : 'Bar rack: empty until a belt reaches it from the smelter or a pot furnace. X takes it up', use: () => liftRack(i) }, c = { x: r.x, z: r.z, r: .8, y0: y - 1, y1: y + 1.8 }; stations.push(st); colliders.push(c); extra.push({ st, col: c }); }); rackShown = null; }
    if (pots().length) {
      pots().forEach((p, i) => { const y = gy(p.x, p.z);
        const st = { id: 'pot' + p.id, name: 'Pot furnace', x: p.x, z: p.z, y, r: 1.9, hidden: () => !!lay, prompt: () => `Pot furnace: ${potState(p).t}. X changes what it makes`, use: () => potTurn(p) }, c = { x: p.x, z: p.z, r: 1, y0: y - 1, y1: y + 2.8 }; stations.push(st); colliders.push(c); extra.push({ st, col: c }); }); } }
   
  let turf = null; 
  function tidy() { if (!turf) { turf = []; scene.traverse(o => { if (!o.isInstancedMesh || (o.material !== MAT.grass && o.material !== MAT.plant)) return; const a = o.instanceMatrix.array, at = []; for (let i = 0; i < o.instanceMatrix.count; i++) { const x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14]; if (Math.hypot(x - main.x, z - main.z) < main.R && Math.abs(y - main.y) < 9) at.push(i); } if (at.length) turf.push({ o, at, was: new Map(), tall: o.material === MAT.plant }); }); }
    const S_ = [...B().racks.map(r => [r.x, r.z, 1.05]), ...pots().map(p => [p.x, p.z, 1.15]), ...Object.values(movable).filter(m => m.now && (m.now.x !== m.x0 || m.now.z !== m.z0)).map(m => [m.now.x, m.now.z, m.R]), ...feet], run = []; for (const b of list) { const n = Math.ceil(b.len / .4); for (let i = 0; i <= n; i++) { b.curve.getPointAt(i / n, P); run.push([P.x, P.z, .5]); } }
    for (const f of turf) { const a = f.o.instanceMatrix.array, L = f.tall ? [...S_, ...run] : S_; let ch = false; for (const i of f.at) { const x = a[i * 16 + 12], z = a[i * 16 + 14], cut = L.some(([u, v, r]) => (u - x) * (u - x) + (v - z) * (v - z) < r * r) || (api.mow ? api.mow(x, z, f.tall) : false), had = f.was.has(i); if (cut === had) continue; ch = true; if (cut) { f.was.set(i, a.slice(i * 16, i * 16 + 12)); a.fill(0, i * 16, i * 16 + 12); } else { a.set(f.was.get(i), i * 16); f.was.delete(i); } } if (ch) f.o.instanceMatrix.needsUpdate = true; } }
  const feet = [];  
  const sig = () => belts().join('|') + '#' + B().racks.map(r => r.x + ',' + r.z).join(';') + '#' + pots().map(p => p.id + ':' + p.x + ',' + p.z).join(';') + '#' + JSON.stringify(bends()) + '#' + (dressing.length ? ends().map(e => e.id + e.x + ',' + e.z).join(';') : '') + (B().at ? JSON.stringify(B().at) : ''); let last = null;
  function sync() { const s = sig(); if (s === last) return; last = s; for (const k in RT_) RT_[k].cold = RT_[k].cold2 = false; rebuild(); tidy(); }
  const put = (mesh, i, curve, u, lift, s) => { curve.getPointAt(u, P); curve.getTangentAt(u, D); Q.setFromUnitVectors(Z1, D.normalize()); P.y += lift; SC.set(s, s, s); M4.compose(P, Q, SC); mesh.setMatrixAt(i, M4); };
  const smeltItem = out => { const x = S.smelt && S.smelt[0], r = x && RECIPES.find(q => q.id === x.r); return r ? (out ? r.out : Object.keys(r.in)[0]) : ''; };
  const carrying = key => { const [a, b] = key.split('>'); if (isLand(a)) { const e = end(a); return e && e.item || ''; } if (isPot(a)) { const p = potOf(a); return p && rt(p).run ? RECIPES.find(q => q.id === p.r).out : ''; } if (isPot(b)) { const p = potOf(b), r = p && rt(p).run && RECIPES.find(q => q.id === p.r); return r ? Object.keys(r.in)[Math.floor(performance.now() / 3000) % Object.keys(r.in).length] : ''; }
    if (key === 'stock>smelter') return smeltItem(0); if (key === 'drill>stock') return drillHeld() < DRILL.cap ? (DRILL.loot[ST.drill] || [['stone']])[Math.floor(performance.now() / 4000) % (DRILL.loot[ST.drill] || [1]).length][0] : ''; return smeltItem(1); };
  let rackShown = null;
  function fill() { if (!barIM) return; const R = B().racks, per = R.map((r, i) => fed(i) ? Object.keys(S.stock).filter(k => ITEMS[k] && ITEMS[k].bar && S.stock[k] > 0).sort((a, b) => S.stock[b] - S.stock[a]).slice(i * 3, i * 3 + 3) : []), s = per.map(kinds => kinds.map(k => k + Math.min(18, Math.ceil(S.stock[k] / 8))).join()).join('|'); if (s === rackShown) return; rackShown = s; let n = 0;
    per.forEach((kinds, i) => { const r = R[i], y = gy(r.x, r.z), cs = Math.cos(r.ry), sn = Math.sin(r.ry); Q.setFromEuler(E0.set(0, r.ry, 0)); SC.set(1, 1, 1);
      kinds.forEach((k, row) => { const cnt = Math.min(18, Math.ceil(S.stock[k] / 8)); col.set(ITEMS[k].color || '#cccccc'); for (let j = 0; j < cnt; j++) { const c = j % 6, lv = j / 6 | 0, lx = -.68 + c * .27, ly = [.35, .79, 1.2][row] + lv * .095, lz = row === 2 ? -.02 - lv * .012 : (lv % 2 ? .06 : -.06); M4.compose(P.set(r.x + lx * cs + lz * sn, y + ly, r.z - lx * sn + lz * cs), Q, SC); barIM.setMatrixAt(n, M4); barIM.setColorAt(n, col); n++; } }); });
    barIM.count = n; barIM.instanceMatrix.needsUpdate = true; if (barIM.instanceColor) barIM.instanceColor.needsUpdate = true; }

   
  function spot(what) { if (!atHome()) return toast(`${what} belong in the yard at home.`, 4000), null; if (!hero.grounded) return toast('Stand on the ground to set it down.'), null;
    const x = hero.pos.x + Math.sin(hero.yaw) * 1.9, z = hero.pos.z + Math.cos(hero.yaw) * 1.9, g = groundAt(x, z, hero.pos.y + 1.5); if (g < -1000 || Math.abs(g - hero.pos.y) > .8 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1 && c.y1 > g && (c.y0 || 0) < g + 2) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs((s.y ?? g) - g) < 3)) { sfx('ui', .6); return toast('No room right there. Try open, level ground a step away from the machines.', 4500), null; } return { x: r2(x), z: r2(z), ry: r2(hero.yaw + Math.PI) }; }
  function setRack() { const R = B(); if (R.racks.length >= RACK.max) return toast(`All ${RACK.max} racks are standing. Take one up first (X at a rack).`, 4500); const s = spot('Bar racks'); if (!s) return;
    if (!canPay(RACK)) return toast(`A bar rack takes ${costText(RACK)}.`, 4000); pay(RACK); R.racks.push(s); S.stats.racks = (S.stats.racks || 0) + 1; Save.tick(true); sfx('build'); UI.bump(); sync();
    toast(R.racks.length === 1 ? 'The rack stands, empty. Now lay a belt to it from the smelter (pack menu) and your bars will show on it.' : 'Another rack stands. Lay a belt to it from the smelter or a pot furnace to fill it.', 7000); }
  function setPot() { if (!TWO) return; const R = B(); if (pots().length >= POT.max) return toast(`All ${POT.max} pot furnaces are standing.`, 4500); const s = spot('Pot furnaces'); if (!s) return;
    if (!canPay(POT)) return toast(`A pot furnace takes ${costText(POT)}.`, 4500); pay(POT); R.seq = (R.seq || 0) + 1; const L = potRecipes(); pots().push({ id: R.seq, ...s, r: L[0] ? L[0].id : '', n: 0 }); S.stats.pots = (S.stats.pots || 0) + 1; Save.tick(true); sfx('build'); UI.bump(); sync();
    toast(`The pot furnace stands${L[0] ? `, set to make ${low(L[0].out)}s` : ''}. Lay one belt to it from the stockpile and one from it to the stockpile or a rack, and it works by itself. X at the pot changes what it makes.`, 9000); }
  const dropBelt = key => { const R = B(); R.belts = R.belts.filter(k => k !== key); if (TWO) delete R.bends[key]; refund(BELT); };
  function liftRack(i, quiet) { const R = B(), re = k => k.split('>').map(e => isRack(e) && +e.slice(4) > i ? 'rack' + (+e.slice(4) - 1) : e).join('>'); let n = 0; for (const k of R.belts.filter(k => k.split('>').includes('rack' + i))) { dropBelt(k); n++; }
    R.racks.splice(i, 1); if (TWO) { const nb = {}; for (const k in R.bends) nb[re(k)] = R.bends[k]; R.bends = nb; } R.belts = R.belts.map(re); refund(RACK); Save.tick(true); sfx('pick', .8); UI.bump(); sync(); if (!quiet) toast(`Rack taken up: ${costText(RACK)} back in your pack${n ? `, and ${n > 1 ? 'its belts' : 'its belt'} with it` : ''}.`, 5000); }
  function liftPot(p) { const R = B(); let n = 0; for (const k of R.belts.filter(k => k.split('>').includes('pot' + p.id))) { dropBelt(k); n++; } pots().splice(pots().indexOf(p), 1); refund(POT); Save.tick(true); sfx('pick', .8); UI.bump(); sync(); toast(`Pot furnace taken up: ${costText(POT)} back in your pack${n ? `, and ${n > 1 ? 'its belts' : 'its belt'} with it` : ''}.`, 5500); }

   
  let lay = null, pB = true; const hint = document.createElement('div'); hint.id = 'baseHint'; hint.style.cssText = 'position:absolute;right:5vw;bottom:24vh;width:min(27vw,21em);text-align:left;line-height:1.35;font-size:1.1em;background:#2a1f3dd0;border-radius:1.2em;padding:.45em 1.2em;display:none'; document.getElementById('ui').appendChild(hint);
  const say = t => { if (hint.textContent !== t) hint.textContent = t; hint.style.display = t ? '' : 'none'; };
  const ids = () => ['drill', 'stock', 'smelter', ...B().racks.map((r, i) => 'rack' + i), ...pots().map(p => 'pot' + p.id), ...Object.keys(ext())].filter(id => end(id).on());
  const nearest = (reach = 4.2) => { let best = null, bd = reach; for (const id of ids()) { const e = end(id), d = Math.hypot(e.x - hero.pos.x, e.z - hero.pos.z) - e.r; if (d < bd) { bd = d; best = id; } } return best; };
  const open = () => { const have2 = belts(), out = []; for (const a of ids()) for (const b of ids()) if (legal(a, b) && !have2.includes(a + '>' + b)) out.push(a + '>' + b); return out; };
  function begin() { if (!atHome()) return toast('Belts are laid in the yard at home.', 4000); const o = open(); if (!o.length) return toast(B().racks.length ? 'Every machine that can be joined already is. Set down another rack or a pot furnace to have somewhere new to send things.' : 'Your machines are already joined. Set down a bar rack or a pot furnace first, then lay a belt to it.', 7000); lay = { a: null, pts: [] }; pB = true; sfx('ui'); }
  function beginTake() { if (!TWO) return; if (!atHome()) return toast('That is done in the yard at home.', 4000); const R = B(); if (!R.belts.length && !R.racks.length && !pots().length) return toast('Nothing of yours stands in the yard yet.', 4000); lay = { take: 1 }; pB = true; sfx('ui'); }
  const takeable = () => { const R = B(); let best = null, bd = 2.6; const see = (d, o) => { if (d < bd) { bd = d; best = o; } };
    pots().forEach(p => see(Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) - .9, { name: 'the pot furnace', go: () => liftPot(p) })); R.racks.forEach((r, i) => see(Math.hypot(r.x - hero.pos.x, r.z - hero.pos.z) - .9, { name: 'the bar rack', go: () => liftRack(i) }));
    for (const k of R.belts) { const b = built[k]; if (!b) continue; let d = 9; for (let u = .2; u <= .81; u += .15) { b.curve.getPointAt(u, P); d = Math.min(d, Math.hypot(P.x - hero.pos.x, P.z - hero.pos.z)); } const [a, z] = k.split('>'); see(d - .2, { name: `the belt from ${end(a).name} to ${end(z).name}`, go: () => { dropBelt(k); Save.tick(true); sfx('pick', .8); UI.bump(); sync(); toast(`Belt taken up: ${costText(BELT)} back in your pack.`, 4500); } }); } return best; };
  function pick() { if (!lay) return; if (lay.mv) return pickMove(); if (lay.take) { const t = takeable(); if (!t) { sfx('ui', .6); return toast('Stand beside a pot furnace, a rack, or the middle of a belt you laid.', 4500); } t.go(); const R = B(); if (!R.belts.length && !R.racks.length && !pots().length) cancel(); return; }
    const id = nearest(lay.a && TWO ? 2.4 : 4.2); if (!lay.a) { if (!id) { sfx('ui', .6); return toast('Stand beside a machine: the drill, the stockpile, the smelter, a pot furnace, a rack or a landing.', 4500); } if (!open().some(k => k.startsWith(id + '>') || k.endsWith('>' + id))) { sfx('ui', .6); return toast(`Nothing new can be joined to ${end(id).name}.`, 4000); } lay.a = id; sfx('pick'); return; }
    if (!TWO && !id) { sfx('ui', .6); return toast('Stand beside the machine it should reach.', 4000); } if (!TWO && id === lay.a) return;
    if (!id || id === lay.a) { if (id === lay.a && Math.hypot(end(id).x - hero.pos.x, end(id).z - hero.pos.z) - end(id).r < 1.6) return; if (!hero.grounded) return; if (lay.pts.length >= BELT.bends) { sfx('ui', .6); return toast(`A belt takes ${BELT.bends} bends at most. Walk on to the machine it should reach.`, 4500); } const L = lay.pts[lay.pts.length - 1]; if (L && Math.hypot(L[0] - hero.pos.x, L[1] - hero.pos.z) < 1.2) return; lay.pts.push([r2(hero.pos.x), r2(hero.pos.z)]); sfx('pick', 1.2); return; }
    const key = legal(lay.a, id) ? lay.a + '>' + id : legal(id, lay.a) ? id + '>' + lay.a : ''; if (!key) { sfx('ui', .6); return toast(`A belt cannot run between ${end(lay.a).name} and ${end(id).name}. Ore goes from a drill or a landing to the stockpile and on to the smelter; bars go from the smelter or a pot furnace to a rack; a pot furnace takes from the stockpile and gives back to it.`, 9000); }
    if (belts().includes(key)) { sfx('ui', .6); return toast('Those two are joined already.', 3500); } if (!canPay(BELT)) { sfx('ui', .6); return toast(`A belt takes ${costText(BELT)}.`, 4500); }
    pay(BELT); const R = B(); R.belts.push(key); if (lay.pts.length) R.bends[key] = key.startsWith(lay.a + '>') ? lay.pts : lay.pts.slice().reverse(); S.stats.belts = (S.stats.belts || 0) + 1; lay = null; say(''); Save.tick(true); sfx('build'); UI.bump(); sync(); toast(`The belt runs from ${end(key.split('>')[0]).name} to ${end(key.split('>')[1]).name}.`, 5000); }
  const cancel = () => { putBack(); lay = null; say(''); sfx('pick', .8); };

   



  const MOVE = !!(window.HELD && window.HELD.yardmove), WHOLE = { ...fixed, bench: { name: 'the workbench', x: 6.3, z: -3.4, r: 1.3, on: () => true } }, movable = {};
   
  for (const [id, front, R] of [['stock', .25, 1.3], ['bench', -.1, 1.35], ['smelter', .67, 1.6]]) { const f = WHOLE[id], x0 = f.x, z0 = f.z, st = stations.find(s => s.id === id), col = colliders.find(c => Math.abs(c.x - x0) < .01 && Math.abs(c.z - z0) < .01);
    const obj = scene.children.filter(o => (o.isMesh || o.isGroup) && Math.abs(o.position.x - x0) < .01 && Math.abs(o.position.z - z0) < .01); if (id === 'smelter') obj.push(smelterFire, smelterGlow); if (!st || !col || !obj.length) continue; const g0 = main.local(x0, z0);
    movable[id] = { id, f, x0, z0, g0, front, R, st, col, s0: [st.x, st.z], c0: [col.y0, col.y1], obj: obj.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone() })), now: null }; }
  const qa = new T.Quaternion(), qb = new T.Quaternion(), va = V3();
   
  function stand(m, x, z, d, dy = 0, lean = 0, roll = 0, solid = true) { const g = main.at(x, z), c = Math.cos(d), s = Math.sin(d); qa.setFromEuler(E0.set(lean, d, roll, 'YXZ')); E0.order = 'XYZ';
    for (const { o, p, q } of m.obj) { va.set(p.x - m.x0, p.y - m.g0, p.z - m.z0).applyQuaternion(qa); o.position.set(x + va.x, g + va.y + dy, z + va.z); if (!o.isLight) o.quaternion.copy(qb.copy(qa).multiply(q)); }
    if (!solid) return; const sx = m.s0[0] - m.x0, sz = m.s0[1] - m.z0; m.st.x = x + sx * c + sz * s; m.st.z = z - sx * s + sz * c; Object.assign(m.col, { x, z, y0: m.c0[0] + g - m.g0, y1: m.c0[1] + g - m.g0 }); m.f.x = x; m.f.z = z; m.now = { x, z, ry: d }; }
  const level = (x, z, R) => { const g = main.at(x, z); if (g < -1000 || Math.hypot(x - main.x, z - main.z) > main.R) return false; for (let i = 0; i < 8; i++) { const h = main.at(x + Math.cos(i * .785) * R, z + Math.sin(i * .785) * R); if (Math.abs(h - g) > .55) return false; } return true; };
  const wet = (x, z, R) => Math.hypot(x - POND.x, z - POND.z) < POND.r + R + .4 || (x < POND.x && streamDist(x, z) < 2 + R);
   
  function badSpot(m, x, z) { const R = m.R, g = main.at(x, z); if (!atHome() || g < -1000) return 'It has to stand in the yard at home'; if (wet(x, z, R)) return 'Too close to the water'; if (!level(x, z, R)) return 'It needs level ground';
    if (Math.hypot(HOME.x - x, HOME.z - z) < R + .7) return 'Leave the middle of the yard clear'; for (const c of colliders) if (c !== m.col && c.y1 > g && (c.y0 || 0) < g + 3 && Math.hypot(c.x - x, c.z - z) < c.r + R + .15) return 'Something is in the way';
    for (const s of stations) if (s !== m.st && !(s.hidden && s.hidden()) && !/^(rack|pot|landing|zip)/.test(s.id) && Math.abs((s.y ?? g) - g) < 3 && Math.hypot(s.x - x, s.z - z) < R + .75) return 'Something is in the way';
    for (const n of nodes) if (n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < (n.r || 1) + R + .3) return 'A rock grows there'; for (const k in built) { if (k.split('>').includes(m.id)) continue; const b = built[k]; for (let u = 0; u <= 1.001; u += Math.min(.1, .5 / b.len)) { b.curve.getPointAt(Math.min(1, u), P); if (Math.hypot(P.x - x, P.z - z) < R + .3) return 'A belt runs there'; } } return ''; }
  function settle() { for (const id in movable) { const m = movable[id], a = (B().at || {})[id], ok = a && [a.x, a.z, a.ry].every(Number.isFinite) && level(a.x, a.z, m.R * .8) && !wet(a.x, a.z, m.R * .5) && !Object.values(movable).some(o => o !== m && o.now && Math.hypot(o.now.x - a.x, o.now.z - a.z) < o.R + m.R - .5); const w = ok ? a : { x: m.x0, z: m.z0, ry: 0 }; if (!m.now || m.now.x !== w.x || m.now.z !== w.z || m.now.ry !== w.ry) stand(m, w.x, w.z, w.ry); } }
  function beginMove() { if (!MOVE) return; if (!atHome()) return toast('That is done in the yard at home.', 4000); lay = { mv: 1 }; pB = true; sfx('ui'); }
  const nearMove = () => { let best = null, bd = 2.4; for (const id in movable) { const m = movable[id]; if (!m.f.on()) continue; const d = Math.hypot(m.f.x - hero.pos.x, m.f.z - hero.pos.z) - m.R; if (d < bd) { bd = d; best = m; } } return best; };
  function putBack() { const m = lay && lay.m; if (m && m.now) { const w = m.now; lay = null; stand(m, w.x, w.z, w.ry); } }
  function pickMove() { if (!lay.m) { const m = nearMove(); if (!m) { sfx('ui', .6); return toast('Stand beside the smelter, the workbench or the stockpile.', 4500); } m.col.y1 = m.c0[0] - 50; lay = { mv: 1, m, x: m.now.x, z: m.now.z, d: m.now.ry, up: 0, vx: 0, vz: 0, bad: '' }; sfx('pick', .7); return; }
    const L = lay, m = L.m; if (L.why) { sfx('ui', .6); L.no = 1; return toast(L.why + '.', 3500); } if (!hero.grounded) return; const R = B(), key = R.belts.filter(k => k.split('>').includes(m.id)); for (const k of key) dropBelt(k);
    (R.at ||= {})[m.id] = { x: r2(L.tx), z: r2(L.tz), ry: r2(Math.atan2(Math.sin(L.td), Math.cos(L.td))) }; const w = R.at[m.id]; lay = null; say(''); stand(m, w.x, w.z, w.ry); fall = { m, t: 0, up: L.up, x: L.x, z: L.z, d: L.d }; S.stats.moved = (S.stats.moved || 0) + 1; Save.tick(true); sfx('drop', .6); UI.bump(); sync();
    const N = WHOLE[m.id].name; toast(`${N[0].toUpperCase() + N.slice(1)} stands here now.${key.length ? ` ${key.length > 1 ? 'Its belts came up' : 'Its belt came up'}, and what ${key.length > 1 ? 'they' : 'it'} cost is back in your pack.` : ''}`, 5500); }
  let fall = null;
  function moveTick(dt) { const L = lay && lay.m ? lay : null; if (L) { const m = L.m, ahead = m.R + 1.35, tx = L.tx = hero.pos.x + Math.sin(hero.yaw) * ahead, tz = L.tz = hero.pos.z + Math.cos(hero.yaw) * ahead, td = L.td = hero.yaw + Math.PI - m.front; L.why = badSpot(m, tx, tz); const e = 1 - Math.exp(-9 * dt), ox = L.x, oz = L.z; L.x = lerp(L.x, tx, e); L.z = lerp(L.z, tz, e); L.d += Math.atan2(Math.sin(td - L.d), Math.cos(td - L.d)) * (1 - Math.exp(-7 * dt));
      L.up = lerp(L.up, L.why ? .75 : .42, 1 - Math.exp(-6 * dt)); L.sw = lerp(L.sw || 0, L.why ? 1 : 0, 1 - Math.exp(-7 * dt)); L.vx = lerp(L.vx, (L.x - ox) / Math.max(dt, .001), .15); L.vz = lerp(L.vz, (L.z - oz) / Math.max(dt, .001), .15); const g = main.at(L.x, L.z), c = Math.cos(L.d), s = Math.sin(L.d), fw = L.vx * s + L.vz * c, sd = L.vx * c - L.vz * s;
      if (g > -1000) stand(m, L.x, L.z, L.d, L.up + .05 * Math.sin(flick * 2.6), clamp(-fw * .035, -.16, .16) + L.sw * .1, clamp(sd * .035, -.16, .16) + L.sw * .13 * Math.sin(flick * 3.1), false); }
     
    if (fall) { const f = fall, m = f.m, w = m.now; f.t += dt; const k = clamp(f.t / .16), e = 1 - (1 - k) * (1 - k), u = Math.max(0, f.t - .16), hop = Math.exp(-7 * u) * Math.sin(u * 15) * .07, land = k >= 1; if (land && !f.hit) { f.hit = 1; sfx('build'); } const dd = Math.atan2(Math.sin(w.ry - f.d), Math.cos(w.ry - f.d));
      if (f.t > .95) { fall = null; stand(m, w.x, w.z, w.ry); } else stand(m, lerp(f.x, w.x, e), lerp(f.z, w.z, e), f.d + dd * e, land ? Math.max(0, hop) : f.up * (1 - k * k), land ? Math.exp(-6 * u) * Math.sin(u * 17) * .05 : 0, land ? Math.exp(-6 * u) * Math.sin(u * 13 + 1) * .04 : 0, false); } }

  let near = false, flick = 0;
  tick.push((t, dt) => { if (!S || !state.play) return; potTick(dt);
    const nowNear = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < 150 && Math.abs(hero.pos.y - main.y) < 90; if (nowNear !== near) { near = nowNear; grp.visible = near; } if (!near) { if (lay) { putBack(); lay = null; say(''); } return; } if (MOVE || B().at) { if (!lay?.m && !fall) settle(); if (MOVE) moveTick(Math.min(dt, .05)); } sync();
    let dirty = false; for (const b of list) { const item = carrying(b.key), on = !!item; b.run = lerp(b.run, on ? 1 : 0, 1 - Math.exp(-3 * dt)); b.ph = (b.ph + dt * .9 * b.run / b.len) % 1; if (item) b.item = item;
      if (b.run > .01 || !b.drawn) { b.drawn = 1; dirty = true; for (let i = 0; i < b.ns; i++) put(slats, b.off + i, b.curve, (i / b.ns + b.ph) % 1, 0, 1); col.set((ITEMS[b.item] && ITEMS[b.item].color) || '#b9a58f'); const li = list.indexOf(b) * 6; for (let i = 0; i < 6; i++) { const u = (i / 6 + b.ph * Math.max(1, Math.round(b.len / 3))) % 1; put(lumps, li + i, b.curve, u, .13, b.run > .2 && i < Math.max(2, Math.min(6, Math.round(b.len / 1.2))) ? .8 + .3 * Math.sin(i * 2.4) : .001); lumps.setColorAt(li + i, col); } } }
     
    const R = B(), pi = list.length * 6; flick += dt; pots().forEach((p, i) => { const q = rt(p); q.heat = lerp(q.heat, q.run ? 1 : 0, 1 - Math.exp(-1.5 * dt)); const h = q.heat;  
      const y = gy(p.x, p.z) + 2.9; for (let j = 0; j < PUFFS; j++) { const u = (flick * .28 + j / PUFFS + i * .37) % 1, s = h > .05 ? (.45 + u * .9) * Math.min(1, (1 - u) * 2.2) * h : 0; if (s > 0 || !q.cold2) { M4.compose(P.set(p.x + Math.sin(u * 5 + j) * .12 * u + u * (q.drift ? q.drift[0] : .3), y + u * 1.5, p.z + Math.cos(u * 4 + j) * .1 * u + u * (q.drift ? q.drift[1] : 0)), Q.identity(), SC.set(s, s, s)); lumps.setMatrixAt(pi + i * PUFFS + j, M4); lumps.setColorAt(pi + i * PUFFS + j, col.set('#e9e4ee')); dirty = true; } } q.cold2 = h <= .05; });
     
    const v0 = pi + pots().length * PUFFS; let nv = 0; if (lay && lay.a) { const A = end(lay.a), pts = [[A.x, A.z], ...lay.pts, [hero.pos.x, hero.pos.z]]; let carry = 0; for (let s = 0; s < pts.length - 1 && nv < PREVIEW; s++) { const L = Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]); for (let d = s ? carry : A.r; d < L && nv < PREVIEW; d += .55) { const x = lerp(pts[s][0], pts[s + 1][0], d / L), z = lerp(pts[s][1], pts[s + 1][1], d / L), sc = 1 + .3 * Math.sin(flick * 6 - nv * .7); M4.compose(P.set(x, gy(x, z) + .62, z), Q.identity(), SC.set(sc, sc, sc)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#ffe9a8')); nv++; carry = d + .55 - L; } }
      for (const [x, z] of lay.pts) if (nv < PREVIEW) { M4.compose(P.set(x, gy(x, z) + .25, z), Q.identity(), SC.set(1.1, 3.6, 1.1)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#8d583f')); nv++; } }
    if (lay && lay.m && !lay.why) for (let i = 0; i < 16 && nv < PREVIEW; i++) { const a = i * Math.PI / 8 + flick * .25, x = lay.tx + Math.sin(a) * lay.m.R, z = lay.tz + Math.cos(a) * lay.m.R; M4.compose(P.set(x, gy(x, z) + .09, z), Q.identity(), SC.set(.75, .45, .75)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#ffe9a8')); nv++; }
    if (lumps && lumps.count !== v0 + nv) { lumps.count = v0 + nv; dirty = true; }
    if (dirty) { if (slats) slats.instanceMatrix.needsUpdate = true; lumps.instanceMatrix.needsUpdate = true; if (lumps.instanceColor) lumps.instanceColor.needsUpdate = true; }
    fill();
    if (lay) { if (state.panel || state.falling || state.zip || !atHome()) { putBack(); lay = null; say(''); return; } let b = keys.has('KeyQ'); try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons.length >= 10) b = b || g.buttons[1].pressed; } catch (e) {} if (b && !pB) return cancel(); pB = b;
      const id = nearest(lay.a && TWO ? 2.4 : 4.2), K = state.pad ? ['X', 'B'] : ['F', 'Q'];
      if (lay.mv) { const m = lay.m, q = !m && nearMove(); say(m ? `${lay.why ? lay.why + '. ' : ''}Carrying ${WHOLE[m.id].name}. It goes down in front of you.  ${lay.why ? '' : K[0] + ': set it down · '}${K[1]}: put it back` : `Moving a machine. Stand beside the smelter, the workbench or the stockpile${q ? ': ' + WHOLE[q.id].name : ''}.  ${q ? K[0] + ': pick it up · ' : ''}${K[1]}: done`); }
      else if (lay.take) { const tk = takeable(); say(`Taking up. Stand beside a pot furnace, a rack, or the middle of a belt you laid${tk ? ': ' + tk.name : ''}. Everything it cost comes back.  ${tk ? K[0] + ': take it up · ' : ''}${K[1]}: done`); }
      else say(!lay.a ? `Laying a belt (${costText(BELT)}). Stand beside the machine it starts from${id ? ': ' + end(id).name : ''}.  ${K[0]}: start here · ${K[1]}: cancel` : id && id !== lay.a ? `From ${end(lay.a).name} to ${end(id).name}.  ${K[0]}: join · ${K[1]}: cancel` : `From ${end(lay.a).name}. Walk to where it should go.${TWO ? ` On open ground, ${K[0]} sets a bend here${lay.pts.length ? ` (${lay.pts.length} set)` : ''}.` : ''}  ${K[1]}: cancel`); } });
  const rowsMore = [];
  const packRows = close => { const far = rowsMore.flatMap(f => f(close)); return [...far, ...homeRows(close)]; };
  const homeRows = close => { if (!S || !ST.smelter || !atHome()) return []; const R = B(), rows = [{ img: 'w_hopper', html: 'Lay a belt in the yard', sub: `Two presses: beside one machine, then beside the other. ${TWO ? 'X on open ground on the way sets a bend. ' : ''}Takes ${costText(BELT)}. ${belts().length} running.`, act: () => { close(); begin(); } },
      { img: 'w_hopper', html: 'Set a bar rack down here', sub: `A rack for the yard. A belt from the smelter or a pot furnace fills it with the bars you have. Takes ${costText(RACK)}. ${R.racks.length} of ${RACK.max} standing.`, act: () => { close(); setRack(); } }];
    if (TWO && ST.furnace) rows.push({ img: 'w_blast', html: 'Set a pot furnace down here', sub: `A small furnace of your own that makes one kind of mixed bar, like bronze or steel, by itself. It needs a belt in from the stockpile and a belt out. Takes ${costText(POT)}. ${pots().length} of ${POT.max} standing.`, act: () => { close(); setPot(); } });
    if (TWO && (R.belts.length || R.racks.length || pots().length)) rows.push({ img: 'w_hopper', html: 'Take up a belt or a yard piece', sub: 'Stand beside it and press X. Everything it cost comes back to your pack, so nothing is lost by trying a different layout.', act: () => { close(); beginTake(); } }); if (MOVE) rows.push({ img: 'w_smelter', html: 'Move a machine', sub: 'Pick up the smelter, the workbench or the stockpile and set it down where you want it. It costs nothing, and it keeps working. Belts you laid to it come up and are paid back.', act: () => { close(); beginMove(); } }); return rows; };
  const dropEnd = id => { for (const k of B().belts.filter(k => k.split('>').includes(id))) dropBelt(k); sync(); };  
  const api = { more: f => more.push(f), rows: f => rowsMore.push(f), dropEnd, atHome, packRows, begin, beginTake, pick, cancel, setRack, setPot, beginMove, movable, belts, sync, dress: f => { dressing.push(f); last = null; }, ends, feet, potState, keep, potLook: rt, potAt, meltG, get lay() { return lay; }, built, POT, BELT, RACK, mow: null, refresh: () => { last = null; } };
  return api;
})();
