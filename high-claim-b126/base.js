 









const yard = (() => {
  const RACK = { max: 4, cost: { bronze: 4 } }, BELT = { cost: { steel: 2, gear: 1 }, bends: 4 }, POT = { max: 3, cost: { iron: 40, copper: 20, tin: 20 }, every: 4, keep: 20 };
  const wood = C('#8d583f'), woodD = C('#6d4440'), iron = C('#7d879c'), dark = C('#3a3140'), brass = C('#e0b04e'), stone = C('#8a7482'), stoneD = C('#6b5068');
  const G = g => { if (!g.attributes.glow) g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
  const JOY = !!(window.HELD && window.HELD.yardjoy);  
  const TWO = !!(window.HELD && window.HELD.yard2);  
  const B = () => { const b = (S.base ||= { belts: [], racks: [] }); b.belts ||= []; b.racks ||= []; if (TWO) { b.pots ||= []; b.bends ||= {}; } return b; };
  const pots = () => TWO ? B().pots : [], bends = () => TWO ? B().bends : {};
  const costText = K => Object.keys(K.cost).map(k => `${K.cost[k]} ${ITEMS[k].name.toLowerCase().replace(/ (bar|ingot)$/, '')}`).join(K.cost && Object.keys(K.cost).length > 2 ? ', ' : ' and ');
  const canPay = K => Object.keys(K.cost).every(k => have(k) >= K.cost[k]);
  const pay = K => { for (const k in K.cost) take(k, K.cost[k]); }, refund = K => { for (const k in K.cost) give(S.pack, k, K.cost[k]); };
   
  const melts = K => { if (canPay(K) || !ST.smelter) return null; const q = quickPlan({ mats: K.cost }); return q.plan.length && !q.lack.length ? q : null; }, canGet = K => canPay(K) || !!melts(K);
  const lacks = K => { const q = ST.smelter ? quickPlan({ mats: K.cost }) : null; return q && q.lack.length ? ` Still to find: ${q.lack.join(', ')}.` : ''; };
  const atHome = () => Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < main.R && Math.abs(hero.pos.y - main.y) < 12;
  const gy = (x, z) => { const g = groundAt(x, z, main.y + 8); return g > -1000 ? g : main.y; };
  const r2 = n => Math.round(n * 100) / 100, low = k => ITEMS[k].name.toLowerCase();

   
  const fixed = { drill: { name: 'the deep drill', x: main.x - 9, z: main.z - 12, r: 1.3, on: () => !!ST.drill }, stock: { name: 'the stockpile', x: 3.2, z: -5.6, r: 1.25, on: () => true }, smelter: { name: 'the smelter', x: 10.4, z: -3.3, r: 1.45, on: () => !!ST.smelter } };
  const more = [], ext = () => Object.assign({}, ...more.map(f => f())), isLand = id => id.startsWith('land');  
  const rackId = r => 'rack@' + r.x + ',' + r.z, beltId = key => key.replace(/rack(\d+)/, (m, i) => B().racks[+i] ? rackId(B().racks[+i]) : m);  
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
        const stops = colliders.filter(c => !(Math.hypot(c.x - A.x, c.z - A.z) < .3 || Math.hypot(c.x - Z.x, c.z - Z.z) < .3 || !(c.y1 > main.y) || Math.abs((c.y0 || 0) - main.y) > 6)); const blocked = q => { for (let i = 0; i < q.length - 1; i++) for (let k = 1; k < 8; k++) { const x = lerp(q[i].x, q[i + 1].x, k / 8), z = lerp(q[i].z, q[i + 1].z, k / 8); for (const c of stops) { if (Math.hypot(c.x - x, c.z - z) < c.r + .45) return true; } } return false; };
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
  const PREVIEW = JOY ? 84 : 44, PUFFS = 3;
  const around = new T.Sphere(), potAt = p => M4.compose(P.set(p.x, gy(p.x, p.z), p.z), Q.setFromEuler(E0.set(0, p.ry, 0)), SC.set(1.3, 1.3, 1.3));
  function rebuild() { for (const m of [frame, slats, lumps, barIM]) if (m) { grp.remove(m); if (m === frame) m.geometry.dispose(); m.dispose?.(); } frame = slats = lumps = barIM = null;
    for (const s of extra) { const i = stations.indexOf(s.st); if (i >= 0) stations.splice(i, 1); const j = colliders.indexOf(s.col); if (j >= 0) colliders.splice(j, 1); } extra = []; const was = {}; for (const k in built) { was[k] = built[k]; delete built[k]; }
    const R = B(), parts = [], cnt = a => { let n = 0; for (const g of a) n += g.index ? g.index.count : g.attributes.position.count; return n; }; let off = 0, vn = 0, pn = 0; const mark = (id, o) => { const n = cnt(parts.slice(pn)); if (JOY) joy.piece(id, { a: vn, n, ...o }); vn += n; pn = parts.length; };
    if (JOY) joy.clear(); list = belts().map(key => { const pts = route(key), curve = pts.length > 2 ? new T.CatmullRomCurve3(pts, false, 'catmullrom', .35) : new T.LineCurve3(pts[0], pts[1]), len = curve.getLength();
      const n = Math.max(2, Math.round(len / .9)), foot = []; for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), g = gy(p.x, p.z); p.y = Math.max(p.y, g + .5); const t = curve.getTangentAt(i / n), ry = Math.atan2(t.x, t.z); for (const s of [-1, 1]) parts.push(G(paint(move(new T.CylinderGeometry(.035, .045, p.y - g + .05, 4, 1, true), p.x + Math.cos(ry) * s * .3, (p.y + g) / 2 - .03, p.z - Math.sin(ry) * s * .3), woodD))); parts.push(G(paint(move(new T.BoxGeometry(.72, .05, .08), p.x, p.y - .09, p.z, 0, ry, 0), wood))); foot.push([p.x, g, p.z, i / n]); }
      const legs = cnt(parts.slice(pn)), m = 10 + Math.round(len * 1.6); for (const s of [-1, 1]) { const rail = []; for (let i = 0; i <= m; i++) { const p = curve.getPointAt(i / m), t = curve.getTangentAt(i / m), ry = Math.atan2(t.x, t.z); rail.push(V3(p.x + Math.cos(ry) * s * .3, p.y, p.z - Math.sin(ry) * s * .3)); } parts.push(G(paint(new T.TubeGeometry(new T.CatmullRomCurve3(rail), m, .04, 4, false), s > 0 ? iron : brass))); }
      const ns = Math.max(4, Math.round(len / .34)), b = { key, curve, len, ns, off, run: 0, ph: 0, item: '', drawn: 0 }; off += ns; built[key] = b; if (JOY && was[key] && was[key].len === len) { b.ph = was[key].ph; b.run = was[key].run; b.item = was[key].item; } mark(beltId(key), { belt: b, foot, legs, m }); return b; });
    for (const r of R.racks) { parts.push(rackG.clone().applyMatrix4(M4.compose(P.set(r.x, gy(r.x, r.z), r.z), Q.setFromEuler(E0.set(0, r.ry, 0)), SC.set(1, 1, 1)))); mark(rackId(r), { rack: r }); } for (const p of pots()) { parts.push(potG.clone().applyMatrix4(potAt(p))); mark('pot' + p.id, { pot: p }); }
    dressing.forEach((f, i) => { for (const g of pre && pre.geo[i] || f(list)) parts.push(G(g)); }); pre = null;
    if (parts.length) { frame = new T.Mesh(merge(parts), MAT.prop); frame.castShadow = true; grp.add(frame); if (JOY) { frame.geometry.computeBoundingSphere(); if (typeof ADMIT !== 'undefined') ADMIT.ok.add(frame.geometry); } }
    { const bx = new T.Box3(), e = ends(); for (const q of e) bx.expandByPoint(P.set(q.x, main.y + 1.5, q.z)); for (const b of list) for (let u = 0; u <= 1; u += .25) bx.expandByPoint(b.curve.getPointAt(u, P)); bx.getBoundingSphere(around); around.radius += 3; }  
    if (off) { slats = new T.InstancedMesh(slatG, MAT.prop, off); slats.boundingSphere = around; for (let i = 0; i < off; i++) slats.setColorAt(i, col.set(i % 2 ? '#56506a' : '#6d6684')); grp.add(slats); }
    lumps = new T.InstancedMesh(lumpG, MAT.prop, list.length * 6 + pots().length * PUFFS + PREVIEW); lumps.boundingSphere = around; M4.makeScale(0, 0, 0); for (let i = 0; i < lumps.count; i++) { lumps.setMatrixAt(i, M4); lumps.setColorAt(i, col.set('#ffffff')); } grp.add(lumps);
    if (R.racks.length) { barIM = new T.InstancedMesh(barG, MAT.prop, R.racks.length * 54); barIM.boundingSphere = around; barIM.count = 0; grp.add(barIM);
      R.racks.forEach((r, i) => { const y = gy(r.x, r.z);
        const st = { id: 'rack' + i, name: 'Bar rack', x: r.x, z: r.z, y, r: 1.7, hidden: () => !!lay || !!(JOY && joy.offer && joy.offer.key && joy.offer.key.endsWith('>rack' + i)), prompt: () => fed(i) ? 'Bar rack: take it up' : 'Bar rack: empty until a belt reaches it from the smelter or a pot furnace. X takes it up', use: () => liftRack(i) }, c = { x: r.x, z: r.z, r: .8, y0: y - 1, y1: y + 1.8 }; stations.push(st); colliders.push(c); extra.push({ st, col: c }); }); rackShown = null; }
    if (pots().length) {
      pots().forEach((p, i) => { const y = gy(p.x, p.z);
        const st = { id: 'pot' + p.id, name: 'Pot furnace', x: p.x, z: p.z, y, r: 1.9, hidden: () => !!lay, prompt: () => `Pot furnace: ${potState(p).t}. X changes what it makes`, use: () => potTurn(p) }, c = { x: p.x, z: p.z, r: 1, y0: y - 1, y1: y + 2.8 }; stations.push(st); colliders.push(c); extra.push({ st, col: c }); }); } }
   
  let turf = null; 
  function tidy() { if (!turf) { turf = []; scene.traverse(o => { if (!o.isInstancedMesh || (o.material !== MAT.grass && o.material !== MAT.plant)) return; const a = o.instanceMatrix.array, at = []; for (let i = 0; i < o.instanceMatrix.count; i++) { const x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14]; if (Math.hypot(x - main.x, z - main.z) < main.R && Math.abs(y - main.y) < 9) at.push(i); } if (at.length) turf.push({ o, at, was: new Map(), tall: o.material === MAT.plant }); }); }
    const S_ = [...B().racks.map(r => [r.x, r.z, 1.05]), ...pots().map(p => [p.x, p.z, 1.15]), ...Object.values(movable).filter(m => m.now && (m.now.x !== m.x0 || m.now.z !== m.z0)).map(m => [m.now.x, m.now.z, m.R]), ...feet], run = []; for (const b of list) { const n = Math.ceil(b.len / .4); for (let i = 0; i <= n; i++) { b.curve.getPointAt(i / n, P); run.push([P.x, P.z, .5]); } }
    const cells = list => { const m = new Map(); for (const q of list) for (let i = Math.floor((q[0] - q[2]) / 2); i <= Math.floor((q[0] + q[2]) / 2); i++) for (let j = Math.floor((q[1] - q[2]) / 2); j <= Math.floor((q[1] + q[2]) / 2); j++) { const k = i * 4096 + j; m.has(k) ? m.get(k).push(q) : m.set(k, [q]); } return m; }, low_ = cells(S_), high_ = cells([...S_, ...run]), none = [];
    for (const f of turf) { const a = f.o.instanceMatrix.array, near_ = f.tall ? high_ : low_; let ch = false; for (const i of f.at) { const x = a[i * 16 + 12], z = a[i * 16 + 14], cut = (near_.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)) || none).some(([u, v, r]) => (u - x) * (u - x) + (v - z) * (v - z) < r * r) || (api.mow ? api.mow(x, z, f.tall) : false), had = f.was.has(i); if (cut === had) continue; ch = true; if (cut) { f.was.set(i, a.slice(i * 16, i * 16 + 12)); a.fill(0, i * 16, i * 16 + 12); } else { a.set(f.was.get(i), i * 16); f.was.delete(i); } } if (ch) f.o.instanceMatrix.needsUpdate = true; } }
  const feet = [];  
  const sig = () => belts().join('|') + '#' + B().racks.map(r => r.x + ',' + r.z).join(';') + '#' + pots().map(p => p.id + ':' + p.x + ',' + p.z).join(';') + '#' + JSON.stringify(bends()) + '#' + (dressing.length ? ends().map(e => e.id + e.x + ',' + e.z).join(';') : '') + (B().at ? JSON.stringify(B().at) : ''); let last = null;
  function sync() { const s = sig(); if (s === last) return; last = s; for (const k in RT_) RT_[k].cold = RT_[k].cold2 = false; soft = 0; rebuild(); if (JOY) joy.seen(); if (state.play) mowIn = 2; else tidy(); }
   
  let pre = null; function ahead() { if (pre.s !== sig()) { pre = null; last = null; return; } if (pre.geo.length === dressing.length) { last = null; return; } const at = [];
    for (const q of extra) for (const [A, o] of [[stations, q.st], [colliders, q.col]]) { const i = A.indexOf(o); if (i >= 0) { A.splice(i, 1); at.push([A, i, o]); } }  
    try { pre.geo.push(dressing[pre.geo.length](list)); } catch (e) { pre = null; last = null; } finally { while (at.length) { const [A, i, o] = at.pop(); A.splice(i, 0, o); } } }
  let mowIn = 0, soft = 0;  
  const put = (mesh, i, curve, u, lift, s, bar) => { curve.getPointAt(u, P); curve.getTangentAt(u, D); Q.setFromUnitVectors(Z1, D.normalize()); P.y += lift; bar ? SC.set(s * 1.05, s * .6, s * 1.75) : SC.set(s, s, s); M4.compose(P, Q, SC); mesh.setMatrixAt(i, M4); };
  const smeltItem = out => { const x = S.smelt && S.smelt[0], r = x && RECIPES.find(q => q.id === x.r); return r ? (out ? r.out : Object.keys(r.in)[0]) : ''; };
  const carrying = key => { const [a, b] = key.split('>'); if (isLand(a)) { const e = end(a); return e && e.item || ''; } if (isPot(a)) { const p = potOf(a); return p && rt(p).run ? RECIPES.find(q => q.id === p.r).out : ''; } if (isPot(b)) { const p = potOf(b), r = p && rt(p).run && RECIPES.find(q => q.id === p.r); return r ? Object.keys(r.in)[Math.floor(performance.now() / 3000) % Object.keys(r.in).length] : ''; }
    if (key === 'stock>smelter') return smeltItem(0); if (key === 'drill>stock') return drillHeld() < DRILL.cap ? (DRILL.loot[ST.drill] || [['stone']])[Math.floor(performance.now() / 4000) % (DRILL.loot[ST.drill] || [1]).length][0] : ''; return smeltItem(1); };
  let rackShown = null;
  function fill() { if (!barIM) return; const R = B().racks, per = R.map((r, i) => fed(i) && !(JOY && joy.waits(i)) ? Object.keys(S.stock).filter(k => ITEMS[k] && ITEMS[k].bar && S.stock[k] > 0).sort((a, b) => S.stock[b] - S.stock[a]).slice(i * 3, i * 3 + 3) : []), s = per.map((kinds, i) => kinds.map(k => k + Math.min(18, Math.ceil(S.stock[k] / 8))).join() + (JOY ? '/' + joy.cap(i) : '')).join('|'); if (s === rackShown) return; rackShown = s; let n = 0;
    per.forEach((kinds, i) => { const r = R[i], y = gy(r.x, r.z), cs = Math.cos(r.ry), sn = Math.sin(r.ry); Q.setFromEuler(E0.set(0, r.ry, 0)); SC.set(1, 1, 1);
      kinds.forEach((k, row) => { const cnt = Math.min(18, Math.ceil(S.stock[k] / 8), JOY ? joy.cap(i) : 18); col.set(ITEMS[k].color || '#cccccc'); for (let j = 0; j < cnt; j++) { const c = j % 6, lv = j / 6 | 0, lx = -.68 + c * .27, ly = [.35, .79, 1.2][row] + lv * .095, lz = row === 2 ? -.02 - lv * .012 : (lv % 2 ? .06 : -.06); M4.compose(P.set(r.x + lx * cs + lz * sn, y + ly, r.z - lx * sn + lz * cs), Q, SC); barIM.setMatrixAt(n, M4); barIM.setColorAt(n, col); n++; } }); });
    barIM.count = n; barIM.instanceMatrix.needsUpdate = true; if (barIM.instanceColor) barIM.instanceColor.needsUpdate = true; }

   
  function spot(what) { if (!atHome()) return toast(`${what} belong in the yard at home.`, 4000), null; if (!hero.grounded) return toast('Stand on the ground to set it down.'), null;
    const x = hero.pos.x + Math.sin(hero.yaw) * 1.9, z = hero.pos.z + Math.cos(hero.yaw) * 1.9, g = groundAt(x, z, hero.pos.y + 1.5); if (wet(x, z, .9)) { sfx('ui', .6); return toast('That would stand in the water. A step further from the pond is fine.', 4500), null; }   if (g < -1000 || Math.abs(g - hero.pos.y) > .8 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1 && c.y1 > g && (c.y0 || 0) < g + 2) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs((s.y ?? g) - g) < 3)) { sfx('ui', .6); return toast('No room right there. Try open, level ground a step away from the machines.', 4500), null; } return { x: r2(x), z: r2(z), ry: r2(hero.yaw + Math.PI) }; }
  function setRack(at) { const R = B(); if (R.racks.length >= RACK.max) return toast(`All ${RACK.max} racks are standing. Take one up first (X at a rack).`, 4500); const s = at && at.ry !== undefined ? at : spot('Bar racks'); if (!s) return;
    if (!canPay(RACK)) return toast(`A bar rack takes ${costText(RACK)}.`, 4000); pay(RACK); R.racks.push(s); S.stats.racks = (S.stats.racks || 0) + 1; Save.tick(true); sfx('build'); UI.bump(); sync();
    toast(R.racks.length === 1 && JOY ? `The rack stands. A belt from the smelter fills it with your bars. ${canGet(BELT) ? 'The arrows show where it could run' : `One takes ${costText(BELT)}, and the pack menu lays it`}.` : R.racks.length === 1 ? 'The rack stands, empty. Now lay a belt to it from the smelter (pack menu) and your bars will show on it.' : 'Another rack stands. Lay a belt to it from the smelter or a pot furnace to fill it.', 7000); }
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
   
  let owed = null; function place(key, pts) { if (owed) return toast('The smelter is still pouring the bars for your belt.', 3500), false; const q = melts(BELT); if (q) { S.quick = (S.quick || []).concat(q.plan.map(r => r.id)); quickFeed(); Save.tick(true); owed = { key, pts, t: 0, S }; const n = {}; for (const r of q.plan) { const k = low(r.out).replace(/ (bar|ingot)$/, ''); n[k] = (n[k] || 0) + 1; } sfx('drop'); toast(`The smelter pours ${Object.keys(n).map(k => n[k] + ' ' + k).join(', ')} for it. Then the belt lays itself.`, 5000); return true; }
    if (!canPay(BELT)) { sfx('ui', .6); toast(`A belt takes ${costText(BELT)}.${lacks(BELT)}`, 5000); return false; }
    pay(BELT); const R = B(), [a, b] = key.split('>'); R.belts.push(key); if (pts && pts.length) R.bends[key] = pts; S.stats.belts = (S.stats.belts || 0) + 1; Save.tick(true); sfx('build'); UI.bump(); sync(); toast(isRack(b) && S.stats.belts === 1 ? 'The belt runs. Follow the first bar to the rack.' : `The belt runs from ${end(a).name} to ${end(b).name}.`, 5000); return true; }
  function owedTick(dt) { const o = owed; if (o.S !== S || !o.key.split('>').every(end) || belts().includes(o.key)) { owed = null; return; } o.t += dt; if (canPay(BELT)) { owed = null; place(o.key, o.pts); } else if (o.t > 4 && !S.smelt.length && !(S.quick || []).length) { owed = null; toast(`The bars went to something else. A belt takes ${costText(BELT)}.`, 5000); } }
  function begin() { if (!atHome()) return toast('Belts are laid in the yard at home.', 4000); if (!canGet(BELT)) return sfx('ui', .6), toast(`A belt takes ${costText(BELT)}.${lacks(BELT)}`, 5500); const o = open(); if (!o.length) return toast(B().racks.length ? 'Every machine that can be joined already is. Set down another rack or a pot furnace to have somewhere new to send things.' : 'Your machines are already joined. Set down a bar rack or a pot furnace first, then lay a belt to it.', 7000); lay = { a: null, pts: [] }; pB = true; sfx('ui'); }
  function beginTake() { if (!TWO) return; if (!atHome()) return toast('That is done in the yard at home.', 4000); const R = B(); if (!R.belts.length && !R.racks.length && !pots().length) return toast('Nothing of yours stands in the yard yet.', 4000); lay = { take: 1 }; pB = true; sfx('ui'); }
  const takeable = () => { const R = B(); let best = null, bd = 2.6; const see = (d, o) => { if (d < bd) { bd = d; best = o; } };
    pots().forEach(p => see(Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) - .9, { name: 'the pot furnace', go: () => liftPot(p) })); R.racks.forEach((r, i) => see(Math.hypot(r.x - hero.pos.x, r.z - hero.pos.z) - .9, { name: 'the bar rack', go: () => liftRack(i) }));
    for (const k of R.belts) { const b = built[k]; if (!b) continue; let d = 9; for (let u = .2; u <= .81; u += .15) { b.curve.getPointAt(u, P); d = Math.min(d, Math.hypot(P.x - hero.pos.x, P.z - hero.pos.z)); } const [a, z] = k.split('>'); see(d - .2, { name: `the belt from ${end(a).name} to ${end(z).name}`, go: () => { dropBelt(k); Save.tick(true); sfx('pick', .8); UI.bump(); sync(); toast(`Belt taken up: ${costText(BELT)} back in your pack.`, 4500); } }); } return best; };
  function pick() { if (!lay) return; if (lay.mv) return pickMove(); if (lay.take) { const t = takeable(); if (!t) { sfx('ui', .6); return toast('Stand beside a pot furnace, a rack, or the middle of a belt you laid.', 4500); } t.go(); const R = B(); if (!R.belts.length && !R.racks.length && !pots().length) cancel(); return; }
    const id = nearest(lay.a && TWO ? 2.4 : 4.2); if (!lay.a) { if (!id) { sfx('ui', .6); return toast('Stand beside a machine: the drill, the stockpile, the smelter, a pot furnace, a rack or a landing.', 4500); } if (!open().some(k => k.startsWith(id + '>') || k.endsWith('>' + id))) { sfx('ui', .6); return toast(`Nothing new can be joined to ${end(id).name}.`, 4000); } lay.a = id; sfx('pick'); return; }
    if (!TWO && !id) { sfx('ui', .6); return toast('Stand beside the machine it should reach.', 4000); } if (!TWO && id === lay.a) return;
    if (!id || id === lay.a) { if (id === lay.a && Math.hypot(end(id).x - hero.pos.x, end(id).z - hero.pos.z) - end(id).r < 1.6) return; if (!hero.grounded) return; if (lay.pts.length >= BELT.bends) { sfx('ui', .6); return toast(`A belt takes ${BELT.bends} bends at most. Walk on to the machine it should reach.`, 4500); } const L = lay.pts[lay.pts.length - 1]; if (L && Math.hypot(L[0] - hero.pos.x, L[1] - hero.pos.z) < 1.2) return; lay.pts.push([r2(hero.pos.x), r2(hero.pos.z)]); sfx('pick', 1.2); return; }
    const key = legal(lay.a, id) ? lay.a + '>' + id : legal(id, lay.a) ? id + '>' + lay.a : ''; if (!key) { sfx('ui', .6); return toast(`A belt cannot run between ${end(lay.a).name} and ${end(id).name}. Ore goes from a drill or a landing to the stockpile and on to the smelter; bars go from the smelter or a pot furnace to a rack; a pot furnace takes from the stockpile and gives back to it.`, 9000); }
    if (belts().includes(key)) { sfx('ui', .6); return toast('Those two are joined already.', 3500); } { const pts = !TWO || !lay.pts.length ? null : key.startsWith(lay.a + '>') ? lay.pts : lay.pts.slice().reverse(); if (place(key, pts)) { lay = null; say(''); } } }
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
     
    if (fall) { const f = fall, m = f.m, w = m.now; f.t += dt; const k = clamp(f.t / .16), e = 1 - (1 - k) * (1 - k), u = Math.max(0, f.t - .16), hop = Math.exp(-7 * u) * Math.sin(u * 15) * .07, land = k >= 1; if (land && !f.hit) { f.hit = 1; sfx('build'); if (JOY) joy.thump(w.x, w.z, m.R); } const dd = Math.atan2(Math.sin(w.ry - f.d), Math.cos(w.ry - f.d));
      if (f.t > .95) { fall = null; stand(m, w.x, w.z, w.ry); } else stand(m, lerp(f.x, w.x, e), lerp(f.z, w.z, e), f.d + dd * e, land ? Math.max(0, hop) : f.up * (1 - k * k), land ? Math.exp(-6 * u) * Math.sin(u * 17) * .05 : 0, land ? Math.exp(-6 * u) * Math.sin(u * 13 + 1) * .04 : 0, false); } }

   
  const poured = b => JOY && !!window.HELD.pour && b.key.startsWith('smelter>rack') && b === list.find(q => q.key.startsWith('smelter>rack')) && Math.hypot(hero.pos.x - end('smelter').x, hero.pos.z - end('smelter').z) < 26;
   



  const joy = JOY ? (() => {
    const pieces = {}, base = {}, live = {}, tilt = {}, hops = [], turfs = []; let known = null, whose = null, lo = 1e9, hi = -1, side = V3(), up = V3(), F = V3(), W = V3(), tmp = V3();
    const Y = V3(0, 1, 0), out = (a, k = 9, w = 13) => a <= 0 ? 0 : 1 - Math.exp(-k * a) * Math.cos(w * a), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
    const puff = (x, y, z, s, l, vx, vy, vz) => { if (typeof gkit !== 'undefined') gkit.puff(x, y, z, s, l, vx, vy, vz); };
    const spark = (...a) => { if (typeof gkit !== 'undefined') gkit.spark(...a); };
    const pos = () => frame && frame.geometry.attributes.position;
    const piece = (id, o) => { pieces[id] = o; };
    const clear = () => { for (const k in pieces) delete pieces[k]; for (const k in base) delete base[k]; };
     
    const corners = id => { const p = pieces[id]; return base[id] ||= pos().array.slice(p.a * 3, (p.a + p.n) * 3); };
    const pose = (id, f) => { const p = pieces[id], at = pos(); if (!p || !at || (p.a + p.n) > at.count || frame.geometry.index) return false; const b = corners(id), a = at.array, o = p.a * 3; for (let i = 0; i < p.n; i++) { W.set(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]); f(W, i); a[o + i * 3] = W.x; a[o + i * 3 + 1] = W.y; a[o + i * 3 + 2] = W.z; } lo = Math.min(lo, o); hi = Math.max(hi, o + p.n * 3); return true; };
    const flush = () => { if (hi < 0) return false; const at = pos(); at.clearUpdateRanges(); at.addUpdateRange(lo, hi - lo); at.needsUpdate = true; lo = 1e9; hi = -1; return true; };

     
    function seen() { const now = new Set(Object.keys(pieces)); if (whose !== S) { whose = S; known = null; for (const k in live) delete live[k]; } if (known) for (const id of now) if (!known.has(id)) live[id] = { id, t: 0, d: 0, n: 0 }; for (const k in live) if (!now.has(k)) delete live[k]; known = now;
      for (const id in live) step(live[id], 0); flush(); }

     
    function shake(x, z, r) { if (!turf) return; for (const f of turf) { const a = f.o.instanceMatrix.array, L = []; for (const i of f.at) { if (f.was.has(i)) continue; const dx = a[i * 16 + 12] - x, dz = a[i * 16 + 14] - z, d = Math.hypot(dx, dz); if (d < r + 1.7) L.push({ i, m: a.slice(i * 16, i * 16 + 16), dx: dx / (d || 1), dz: dz / (d || 1), k: 1 - clamp((d - r) / 1.7), d }); } if (L.length) turfs.push({ f, L, t: 0 }); } }
    function turfTick(dt) { for (let q = turfs.length - 1; q >= 0; q--) { const { f, L } = turfs[q], t = turfs[q].t += dt, a = f.o.instanceMatrix.array, end_ = t > .9; let i0 = 1e9, i1 = -1; for (const g of L) { if (f.was.has(g.i)) continue; const u = t - g.d * .03, k = end_ || u < 0 ? 0 : g.k * Math.exp(-4.2 * u) * Math.cos(u * 13) * Math.min(1, u * 22), m = g.m, o = g.i * 16, h = Math.hypot(m[4], m[5], m[6]); a[o + 4] = m[4] + g.dx * h * 1.1 * k; a[o + 5] = m[5] * (1 - .62 * Math.abs(k)); a[o + 6] = m[6] + g.dz * h * 1.1 * k; i0 = Math.min(i0, o); i1 = Math.max(i1, o + 16); }
        if (i1 > 0) { const M = f.o.instanceMatrix; M.clearUpdateRanges(); M.addUpdateRange(i0, i1 - i0); M.needsUpdate = true; } if (end_) turfs.splice(q, 1); } }
    function thump(x, z, r, soft, y0) { const y = y0 === undefined ? gy(x, z) : y0, n = soft ? 6 : 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3; puff(x + Math.sin(a) * r * .9, y + .12, z + Math.cos(a) * r * .9, soft ? .4 : .62, .7, Math.sin(a) * 1.5, .35, Math.cos(a) * 1.5); } for (let i = 0; i < (soft ? 5 : 10); i++) { const a = i * 2.4; spark(x + Math.sin(a) * r, y + .15, z + Math.cos(a) * r, i % 2 ? '#7fae5a' : '#a7cb6c', .09, .7, Math.sin(a) * 1.6, 2 + (i % 3) * .5, Math.cos(a) * 1.6); } shake(x, z, r); }

     
    function rollBelt(l, p) { const b = p.belt, T_ = .6 + Math.min(.55, b.len * .045), f = l.t >= T_ ? 1 : .15 * (l.t / T_) + .85 * ease(l.t / T_); if (!p.C) { p.C = []; for (let j = 0; j <= p.m; j++) p.C.push(b.curve.getPointAt(j / p.m).clone()); } b.curve.getPointAt(f, F);
      const fresh = l.f || 0; for (let i = 0; i < p.foot.length; i++) if (p.foot[i][3] <= f && (p.foot[i][3] > fresh || !l.f && i === 0) && l.t > 0) { if (i % 2 === 0) sfx('clink', .55 + .35 * i / p.foot.length, .8); else sfx('tick', 1.5, .5); puff(p.foot[i][0], p.foot[i][1] + .08, p.foot[i][2], .28, .5, 0, .3, 0); } l.f = f;
      const per = p.legs / p.foot.length, O6 = [0, 1, 0, 1, 1, 0], done = l.t > T_ + .5;
      pose(l.id, (v, i) => { if (done) return; if (i < p.legs) { const q = p.foot[Math.floor(i / per)], a = f >= 1 && q[3] >= 1 ? l.t - T_ : l.t - (l.at ||= {})[Math.floor(i / per)] || 0; if (q[3] > f) { v.set(q[0], q[1] - .05, q[2]); return; } const e = out(l.at[Math.floor(i / per)] === undefined ? 0 : a, 10, 15); v.y = q[1] + (v.y - q[1]) * e; }
        else { const j = i - p.legs, s = Math.floor((j % (p.m * 24)) / 24) + O6[j % 6], u = s / p.m; if (u > f) { const c = p.C[s]; v.x += F.x - c.x; v.y += F.y - c.y; v.z += F.z - c.z; } } });
      l.at ||= {}; p.foot.forEach((q, i) => { if (q[3] <= f && l.at[i] === undefined) l.at[i] = l.t; });
      if (!slats) return; const h = .062, r0 = .075, rem = (1 - f) * b.len, R = Math.sqrt(r0 * r0 + h * rem / Math.PI);
      for (let i = 0; i < b.ns; i++) { const u = i / b.ns; if (u <= f) { b.curve.getPointAt(u, P); b.curve.getTangentAt(u, D).normalize(); const age = (f - u) * b.len; side.crossVectors(Y, D).normalize(); up.crossVectors(D, side); P.y += f < 1 ? .07 * Math.exp(-age * 2.2) * Math.sin(age * 7) : .05 * Math.exp(-7 * (l.t - T_)) * Math.sin((l.t - T_) * 26 + u * 9) * u; SC.set(1, 1, 1); }
        else { b.curve.getTangentAt(f, D).normalize(); side.crossVectors(Y, D).normalize(); up.crossVectors(D, side); const s = (u - f) * b.len, r = Math.sqrt(Math.max(r0 * r0, R * R - h * s / Math.PI)), th = 2 * Math.PI / h * (R - r), c = Math.cos(th), n = Math.sin(th); P.copy(F).addScaledVector(up, R - c * r).addScaledVector(D, n * r); tmp.copy(D).multiplyScalar(c).addScaledVector(up, n); up.crossVectors(tmp, side); D.copy(tmp); SC.set(1, 1, .8); }
        M4.makeBasis(side, up, D); M4.scale(SC); M4.setPosition(P); slats.setMatrixAt(b.off + i, M4); }
      const li = list.indexOf(b) * 6; M4.makeScale(0, 0, 0); for (let i = 0; i < 6; i++) lumps.setMatrixAt(li + i, M4);
      if (f >= 1 && !l.laid) { l.laid = 1; sfx('drop', 1.1); const q = p.foot[p.foot.length - 1]; for (let i = 0; i < 5; i++) puff(q[0] + (i - 2) * .16, q[1] + .15, q[2], .4, .6, (i - 2) * .5, .4, .2); }
      if (done) { l.rolled = 1; b.ph = 0; b.drawn = 0; const [a, z] = b.key.split('>'); l.z = z; l.item = carrying(b.key) || first(a, z); if (!l.item) { wake(z); delete live[l.id]; } } }
     
    const first = (a, z) => { const bars = isRack(z), k = Object.keys(S.stock).filter(k => ITEMS[k] && !!ITEMS[k].bar === bars && S.stock[k] > 0).sort((p, q) => S.stock[q] - S.stock[p])[0]; return k || ''; };
     
    function ride(b) { const l = live[beltId(b.key)]; if (!l) return null; if (!l.rolled) return { rolling: 1 }; const n = Math.max(1, Math.round(b.len / 3)); return { item: l.item, go: d => { l.d += d; if (l.d >= .97 && !l.woke) { l.woke = 1; wake(l.z); } if (l.d >= (carrying(b.key) ? 1.9 : 1)) { delete live[l.id]; b.drawn = 0; } }, shows: (i, u) => i === 0 ? l.d < 1 : l.d >= 1 ? u <= l.d - .97 : !!carrying(b.key) && u <= l.d, first: i => i === 0 && l.d < 1 }; }
    const waits = i => { for (const k in live) { const p = pieces[k]; if (p && p.belt && !live[k].woke && p.belt.key.endsWith('>rack' + i)) return true; } return false; };
    const caps = {}, cap = i => { const c = caps[i]; return c === undefined ? 18 : Math.floor(c); };
     
    function wake(id) { const e = end(id); if (!e) return; sfx('ding', .75, .8); if (isRack(id)) caps[+id.slice(4)] = 0; hops.push({ id, t: 0 }); if (typeof yardLife !== 'undefined' && yardLife) { const q = yardLife.posts[id]; if (q && q.v && q.v.grow) q.v.grow.v += 5; } const y = gy(e.x, e.z); for (let i = 0; i < 6; i++) { const a = i * 1.047; puff(e.x + Math.sin(a) * e.r, y + .1, e.z + Math.cos(a) * e.r, .35, .55, Math.sin(a), .3, Math.cos(a)); } }

     
    function openRack(l, p) { const r = p.rack, g = gy(r.x, r.z), c = Math.cos(r.ry), n = Math.sin(r.ry), t = l.t, w = .14 + .86 * out(t, 13, 12), h = .06 + .94 * out(t - .14, 9, 11), tip = 1 - ease((t - .62) / .2), ey = [.28, .72, 1.16];
      const beat = (k, at, f) => { if (t > at && !(l.n & k)) { l.n |= k; f(); } }; beat(1, .02, () => { sfx('drop', .9); thump(r.x, r.z, .9, true); }); [.34, .46, .58].forEach((at, i) => beat(2 << i, at, () => sfx('clink', .5 + i * .12, 1))); beat(16, .82, () => { sfx('drop', 1.25); });
      const end_ = t > 1.25; pose(l.id, (v, i) => { if (end_) return; let x = v.x - r.x, y = v.y - g, z = v.z - r.z, lx = x * c - z * n, lz = x * n + z * c; const part = Math.floor(i / 36); lx *= w; if (part < 4) y *= h; else if (part < 7) { const j = part - 4, e = out(t - .24 - j * .12, 12, 12), low_ = .07 + j * .07; y = y - (ey[j] - low_) * (1 - e); } else { const a = -tip * 1.45, py = 1.42, pz = -.36; let yy = y - py, zz = lz - pz; const ca = Math.cos(a), sa = Math.sin(a); y = py * h + yy * ca - zz * sa; lz = pz + yy * sa + zz * ca; }
        v.set(r.x + lx * c + lz * n, g + y, r.z - lx * n + lz * c); }); if (end_) delete live[l.id]; }
     
    function dropPot(l, p) { const q = p.pot, g = gy(q.x, q.z), t = l.t, k = clamp(t / .24), u = t - .24, sq = u > 0 ? Math.exp(-8 * u) * Math.cos(u * 21) * .17 : 0, dy = 1.25 * (1 - k * k); if (u >= 0 && !l.n) { l.n = 1; sfx('drop', .55); sfx('build', .8); thump(q.x, q.z, 1.05); } const end_ = t > .95; pose(l.id, v => { if (end_) return; v.y = g + (v.y - g) * (1 - sq) + dy; v.x = q.x + (v.x - q.x) * (1 + sq * .55); v.z = q.z + (v.z - q.z) * (1 + sq * .55); }); if (end_) delete live[l.id]; }
    function step(l, dt) { const p = pieces[l.id]; if (!p) { delete live[l.id]; return; } l.t += dt; if (p.belt) { if (!l.rolled) rollBelt(l, p); } else if (p.rack) openRack(l, p); else dropPot(l, p); }

     
    const T0 = {}; let clock = 0;
    function wants() { const w = {}; if (!lay || lay.mv || lay.take) return w; const o = open(), id = nearest(lay.a && TWO ? 2.4 : 4.2), toward = (a, x, z, k) => { const e = end(a); if (!e) return; const dx = x - e.x, dz = z - e.z, L = Math.hypot(dx, dz) || 1; w[a] = [dx / L * k, dz / L * k]; }, joins = (a, b) => o.includes(a + '>' + b) || o.includes(b + '>' + a);
      if (!lay.a) { if (id && o.some(k => k.split('>').includes(id))) for (const b of ids()) if (joins(id, b)) { toward(b, end(id).x, end(id).z, .45 + .3 * Math.sin(clock * 5)); toward(id, hero.pos.x, hero.pos.z, .7); } return w; }
      if (id && id !== lay.a && joins(lay.a, id)) { const k = 1 + .16 * Math.sin(clock * 6); toward(lay.a, end(id).x, end(id).z, k); toward(id, end(lay.a).x, end(lay.a).z, k); return w; }
      toward(lay.a, hero.pos.x, hero.pos.z, .7); const u = clock % 1.6, nod = u < .7 ? Math.sin(u / .7 * Math.PI) : 0; for (const b of ids()) if (joins(lay.a, b)) toward(b, end(lay.a).x, end(lay.a).z, nod * .8); return w; }
    function leanTick(dt) { clock += dt; const w = wants(); for (const id in w) tilt[id] ||= { x: 0, z: 0, vx: 0, vz: 0 }; const hop = {}; for (let i = hops.length - 1; i >= 0; i--) { const h = hops[i]; h.t += dt; if (h.t > .8) { hops.splice(i, 1); hop[h.id] = 0; } else hop[h.id] = Math.max(0, Math.sin(Math.min(1, h.t / .24) * Math.PI)) * .16 - (h.t > .24 ? .05 * Math.exp(-9 * (h.t - .24)) * Math.sin((h.t - .24) * 24) : 0); }
      const all = new Set([...Object.keys(tilt), ...Object.keys(hop)]); for (const id of all) { const q = tilt[id] ||= { x: 0, z: 0, vx: 0, vz: 0 }, [tx, tz] = w[id] || [0, 0]; q.vx += ((tx - q.x) * 90 - q.vx * 11) * dt; q.vz += ((tz - q.z) * 90 - q.vz * 11) * dt; q.x += q.vx * dt; q.z += q.vz * dt; const still = !w[id] && !hop[id] && Math.hypot(q.x, q.z, q.vx * .1, q.vz * .1) < .01; if (still) { q.x = q.z = 0; delete tilt[id]; } bow(id, q.x * .13, q.z * .13, hop[id] || 0, still); } }
    function bow(id, x, z, dy, still) { const m = movable[id]; if (m) { if (!m.now || fall && fall.m === m || lay && lay.m === m) return; if (still) return stand(m, m.now.x, m.now.z, m.now.ry); const c = Math.cos(m.now.ry), s = Math.sin(m.now.ry); return stand(m, m.now.x, m.now.z, m.now.ry, dy, x * s + z * c, -(x * c - z * s), false); }
      if (id === 'drill') { drill.rotation.set(z, 0, -x); if (T0.y === undefined) T0.y = drill.position.y; drill.position.y = T0.y + dy; return; }
      const pid = isRack(id) ? B().racks[+id.slice(4)] && rackId(B().racks[+id.slice(4)]) : id; if (!pieces[pid] || live[pid]) return; const e = end(id), g = gy(e.x, e.z); pose(pid, v => { const h = v.y - g; if (h > .1) { v.x += x * h * 1.3; v.z += z * h * 1.3; v.y += dy; } }); }

     
    const way = { k: '', pts: null }; let nv_ = 0;
    const lump = (v0, x, y, z, sx, sy, sz, q, c) => { if (nv_ >= PREVIEW) return; M4.compose(P.set(x, y, z), q, SC.set(sx, sy, sz)); lumps.setMatrixAt(v0 + nv_, M4); lumps.setColorAt(v0 + nv_, col.set(c)); nv_++; }, q1 = new T.Quaternion(), e1 = new T.Euler();
    const chevron = (v0, x, y, z, ry, s) => { for (const k of [-1, 1]) { e1.set(0, ry + k * 2.45, 0); q1.setFromEuler(e1); lump(v0, x + Math.sin(ry + k * 2.45) * .15 * s, y, z + Math.cos(ry + k * 2.45) * .15 * s, .42 * s, .36 * s, 1.5 * s, q1, '#ffe9a8'); } };
    function march(v0, pts, cut0 = 0, cut1 = 0, lift = .14) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; } const gap = Math.max(.8, tot / 30), len = tot - cut0 - cut1; for (let d = (clock * 1.3) % gap; d < len; d += gap) { let q = d + cut0, i = 0; while (i < L.length - 1 && q > L[i]) q -= L[i++]; const u = q / (L[i] || 1), a = pts[i], b = pts[i + 1], x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), s = Math.min(1, d / .5, (len - d) / .5); if (s > .05) chevron(v0, x, gy(x, z) + .5 + lift, z, Math.atan2(b[0] - a[0], b[1] - a[1]), s); } }
    const real = (key, bend) => { const k = key + JSON.stringify(bend || 0) + (last || ''); if (way.k !== k) { way.k = k; const R = B(), old = TWO && R.bends[key]; if (TWO && bend && bend.length) R.bends[key] = bend; const pts = route(key); if (TWO) { if (old) R.bends[key] = old; else delete R.bends[key]; } const c = pts.length > 2 ? new T.CatmullRomCurve3(pts, false, 'catmullrom', .35) : new T.LineCurve3(pts[0], pts[1]); way.pts = []; const n = pts.length > 2 ? 14 : 2; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); way.pts.push([p.x, p.z]); } } return way.pts; };
    function arrows(v0) { nv_ = 0; if (!lay || !lay.a) return 0; const id = nearest(TWO ? 2.4 : 4.2), o = open(), k1 = lay.a + '>' + id, k2 = id + '>' + lay.a;
      if (id && id !== lay.a && (o.includes(k1) || o.includes(k2))) { const f = o.includes(k1); march(v0, real(f ? k1 : k2, f ? lay.pts : lay.pts.slice().reverse())); return nv_; }
      const A = end(lay.a), pts = [[A.x, A.z], ...lay.pts, [hero.pos.x, hero.pos.z]], gives = o.some(k => k.startsWith(lay.a + '>')); if (gives) march(v0, pts, A.r, .5); else march(v0, pts.reverse(), .5, A.r); return nv_; }

     

    let offer = null, look_ = 0; const offSt = { id: 'yardoffer', name: '', x: 0, z: 0, y: 0, r: 2.1, hidden: () => !offer || !!lay, prompt: () => offer ? offer.say() : '', use: () => { const o = offer; if (!o) return; offer = null; o.go(); } }; stations.push(offSt);
    const no = () => (B().no ||= {}), clearSpot = (x, z) => level(x, z, 1.1) && !wet(x, z, 1) && Math.hypot(HOME.x - x, HOME.z - z) > 3 && !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1.35 && c.y1 > main.y) && !stations.some(q => q !== offSt && !(q.hidden && q.hidden()) && Math.hypot(q.x - x, q.z - z) < 2.5 && Math.abs((q.y ?? main.y) - main.y) < 5) && !nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < (n.r || 1) + 1.4) && !list.some(b => { for (let u = 0; u <= 1; u += .1) { b.curve.getPointAt(u, P); if (Math.hypot(P.x - x, P.z - z) < 1.5) return true; } return false; });
    function rackSpot() { const s = end('smelter'); let best = null, bs = 1e9; for (const d of [4.6, 5.4, 6.2]) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (!clearSpot(x, z)) continue; const f = movable.smelter && movable.smelter.st, fx = f ? f.x - s.x : 0, fz = f ? f.z - s.z : 0, front = Math.max(0, (Math.sin(a) * fx + Math.cos(a) * fz) / (Math.hypot(fx, fz) || 1)), m = Math.hypot(x - HOME.x, z - HOME.z) * .3 + d * .5 + front * front * 5; if (m < bs) { bs = m; best = { x: r2(x), z: r2(z), ry: r2(Math.atan2(HOME.x - x, HOME.z - z)) }; } } return best; }
    function find() { if (!S || !ST.smelter || !atHome() || lay) return null; const R = B(), n = no(), kept = offer;
      if (!R.racks.length && !(S.stats.racks > 0) && !((n.rack || 0) >= 3) && canPay(RACK)) { if (kept && kept.kind === 'rack' && clearSpot(kept.at.x, kept.at.z)) return kept; const at = rackSpot(); return at && { kind: 'rack', at, x: at.x, z: at.z, say: () => `Set a bar rack here (${costText(RACK)}). Your bars will stand on it`, go: () => setRack(at) }; }
      if (R.racks.length && !(S.stats.belts > 0) && !R.belts.length && !((n.belt || 0) >= 3) && !owed && canGet(BELT)) { const key = open().find(k => /^smelter>rack/.test(k)); if (!key) return null; if (kept && kept.key === key) return kept; const pts = real(key), m = pts[Math.floor(pts.length / 2)], q = pts.length === 3 ? pts[1] : m; return { kind: 'belt', key, x: q[0], z: q[1], pts: pts.slice(), say: () => `Lay a belt to the rack: ${costText(BELT)}`, go: () => { if (!belts().includes(key)) place(key); } }; }
      return null; }
    function offerTick(dt) { if ((look_ -= dt) < 0) { look_ = .5; const o = find(); if (o !== offer) { offer = o; if (o) { offSt.x = o.x; offSt.z = o.z; offSt.y = gy(o.x, o.z); offSt.name = o.kind === 'rack' ? 'Bar rack' : 'Belt'; offSt.r = o.kind === 'rack' ? 2.1 : 3.6; } } } if (!offer) return; const d = Math.hypot(hero.pos.x - offer.x, hero.pos.z - offer.z); if (d < 2.6 && !state.panel) offer.met = (offer.met || 0) + dt; else if (d > 7 && offer.met > .6) { const n = no(); n[offer.kind] = (n[offer.kind] || 0) + 1; offer.met = 0; Save.dirty = true; look_ = 0; } }
     
    function ghost(v0, nv) { nv_ = nv; if (!offer || lay || Math.hypot(hero.pos.x - offer.x, hero.pos.z - offer.z) > 26) return nv; const C_ = '#ffeeca';
      if (offer.kind === 'belt') { march(v0, offer.pts); return nv_; }
      const { x, z, ry } = offer.at, g = gy(x, z), c = Math.cos(ry), n = Math.sin(ry), w = .34 + .05 * Math.sin(clock * 2.2); q1.setFromEuler(e1.set(0, ry, 0));
      const dash = (lx, y, lz, a, b, d) => lump(v0, x + lx * c + lz * n, g + y, z - lx * n + lz * c, a, b, d, q1, C_);  
      for (const sx of [-.8, .8]) { for (let i = 0; i < 4; i++) dash(sx, .2 + i * .4, -.28, w, 1.05, w); for (let i = 0; i < 3; i++) dash(sx, .2 + i * .4, .28, w, 1.05, w); for (const y of [.28, .72, 1.16]) dash(sx, y, 0, w, w, 1.2); dash(sx, 1.52, -.05, w, w, 2); }
      for (const y of [.28, .72, 1.16]) for (let i = 0; i < 4; i++) dash(-.6 + i * .4, y, .28, 1.05, w, w); for (let i = 0; i < 4; i++) { dash(-.6 + i * .4, 1.44, .28, 1.05, w, w); dash(-.6 + i * .4, 1.62, -.38, 1.05, w, w); } return nv_; }

    function tick_(dt) { turfTick(dt); for (const id in live) step(live[id], dt); for (const i in caps) { const w = Math.floor(caps[i]); caps[i] += dt * 20; if (caps[i] >= 18) delete caps[i]; else if (Math.floor(caps[i]) > w && w % 5 === 0) sfx('clink', .8 + w * .03, .6); } leanTick(dt); offerTick(dt); flush(); return Object.keys(live).length > 0; }
    return { piece, clear, seen, tick: tick_, ride, waits, cap, thump, arrows, ghost, live, tilt, wake, get offer() { return offer; }, pieces };
  })() : null;

  let near = false, flick = 0;
  tick.push((t, dt) => { if (!S || !playing()) return; potTick(dt); if (owed) owedTick(dt);
    const nowNear = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < 150 && Math.abs(hero.pos.y - main.y) < 90; if (nowNear !== near) { near = nowNear; grp.visible = near; } if (!near) { if (lay) { putBack(); lay = null; say(''); } return; } if (MOVE || B().at) { if (!lay?.m && !fall) settle(); if (MOVE) moveTick(Math.min(dt, .05)); } if (soft > 0 && (soft -= dt) <= 0) pre = { s: sig(), geo: [] }; if (pre) ahead(); if (mowIn && !--mowIn) tidy(); sync();
    let dirty = JOY ? joy.tick(Math.min(dt, .05)) : false; for (const b of list) { const jr = JOY ? joy.ride(b) : null; if (jr && jr.rolling) { b.drawn = 0; dirty = true; continue; } const item = carrying(b.key) || (jr && jr.item) || '', on = !!item; b.run = lerp(b.run, on ? 1 : 0, 1 - Math.exp(-3 * dt)); b.ph = (b.ph + dt * .9 * b.run / b.len) % 1; if (item) b.item = item;
      if (b.run > .01 || !b.drawn) { b.drawn = 1; dirty = true; const k3 = Math.max(1, Math.round(b.len / 3)); if (jr) jr.go(dt * .9 * b.run / b.len * k3); for (let i = 0; i < b.ns; i++) put(slats, b.off + i, b.curve, (i / b.ns + b.ph) % 1, 0, 1); col.set((ITEMS[b.item] && ITEMS[b.item].color) || '#b9a58f'); const li = list.indexOf(b) * 6; for (let i = 0; i < 6; i++) { const u = (i / 6 + b.ph * Math.max(1, Math.round(b.len / 3))) % 1; put(lumps, li + i, b.curve, u, .13, jr && !jr.shows(i, u) || !jr && poured(b) ? .001 : jr && jr.first(i) ? 1.45 : b.run > .2 && i < Math.max(2, Math.min(6, Math.round(b.len / 1.2))) ? .8 + .3 * Math.sin(i * 2.4) : .001, JOY && ITEMS[b.item] && ITEMS[b.item].bar); lumps.setColorAt(li + i, col); } } }
     
    const R = B(), pi = list.length * 6; flick += dt; pots().forEach((p, i) => { const q = rt(p); q.heat = lerp(q.heat, q.run ? 1 : 0, 1 - Math.exp(-1.5 * dt)); const h = q.heat;  
      const y = gy(p.x, p.z) + 2.9; for (let j = 0; j < PUFFS; j++) { const u = (flick * .28 + j / PUFFS + i * .37) % 1, s = h > .05 ? (.45 + u * .9) * Math.min(1, (1 - u) * 2.2) * h : 0; if (s > 0 || !q.cold2) { M4.compose(P.set(p.x + Math.sin(u * 5 + j) * .12 * u + u * (q.drift ? q.drift[0] : .3), y + u * 1.5, p.z + Math.cos(u * 4 + j) * .1 * u + u * (q.drift ? q.drift[1] : 0)), Q.identity(), SC.set(s, s, s)); lumps.setMatrixAt(pi + i * PUFFS + j, M4); lumps.setColorAt(pi + i * PUFFS + j, col.set('#e9e4ee')); dirty = true; } } q.cold2 = h <= .05; });
     
    const v0 = pi + pots().length * PUFFS; let nv = 0; if (JOY) nv = joy.arrows(v0); else if (lay && lay.a) { const A = end(lay.a), pts = [[A.x, A.z], ...lay.pts, [hero.pos.x, hero.pos.z]]; let carry = 0; for (let s = 0; s < pts.length - 1 && nv < PREVIEW; s++) { const L = Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]); for (let d = s ? carry : A.r; d < L && nv < PREVIEW; d += .55) { const x = lerp(pts[s][0], pts[s + 1][0], d / L), z = lerp(pts[s][1], pts[s + 1][1], d / L), sc = 1 + .3 * Math.sin(flick * 6 - nv * .7); M4.compose(P.set(x, gy(x, z) + .62, z), Q.identity(), SC.set(sc, sc, sc)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#ffe9a8')); nv++; carry = d + .55 - L; } }
      for (const [x, z] of lay.pts) if (nv < PREVIEW) { M4.compose(P.set(x, gy(x, z) + .25, z), Q.identity(), SC.set(1.1, 3.6, 1.1)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#8d583f')); nv++; } }
    if (lay && lay.m && !lay.why) for (let i = 0; i < 16 && nv < PREVIEW; i++) { const a = i * Math.PI / 8 + flick * .25, x = lay.tx + Math.sin(a) * lay.m.R, z = lay.tz + Math.cos(a) * lay.m.R; M4.compose(P.set(x, gy(x, z) + .09, z), Q.identity(), SC.set(.75, .45, .75)); lumps.setMatrixAt(v0 + nv, M4); lumps.setColorAt(v0 + nv, col.set('#ffe9a8')); nv++; }
    if (JOY) nv = joy.ghost(v0, nv); if (nv) dirty = true; if (lumps && lumps.count !== v0 + nv) { lumps.count = v0 + nv; dirty = true; }
    if (dirty) { if (slats) slats.instanceMatrix.needsUpdate = true; lumps.instanceMatrix.needsUpdate = true; if (lumps.instanceColor) lumps.instanceColor.needsUpdate = true; }
    fill();
    if (lay) { if (state.panel || state.falling || state.zip || !atHome()) { putBack(); lay = null; say(''); return; } let b = keys.has('KeyQ'); try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons.length >= 10) b = b || g.buttons[1].pressed; } catch (e) {} if (b && !pB) return cancel(); pB = b;
      const id = nearest(lay.a && TWO ? 2.4 : 4.2), K = state.pad ? ['X', 'B'] : ['F', 'Q'];
      if (lay.mv) { const m = lay.m, q = !m && nearMove(); say(m ? `${lay.why ? lay.why + '. ' : ''}Carrying ${WHOLE[m.id].name}. It goes down in front of you.  ${lay.why ? '' : K[0] + ': set it down · '}${K[1]}: put it back` : `Moving a machine. Stand beside the smelter, the workbench or the stockpile${q ? ': ' + WHOLE[q.id].name : ''}.  ${q ? K[0] + ': pick it up · ' : ''}${K[1]}: done`); }
      else if (lay.take) { const tk = takeable(); say(`Taking up. Stand beside a pot furnace, a rack, or the middle of a belt you laid${tk ? ': ' + tk.name : ''}. Everything it cost comes back.  ${tk ? K[0] + ': take it up · ' : ''}${K[1]}: done`); }
      else say(!lay.a ? `Laying a belt (${costText(BELT)}). Stand beside the machine it starts from${id ? ': ' + end(id).name : ''}.  ${K[0]}: start here · ${K[1]}: cancel` : id && id !== lay.a ? `From ${end(lay.a).name} to ${end(id).name}.  ${K[0]}: join · ${K[1]}: cancel` : `From ${end(lay.a).name}. Walk to where it should go.${TWO ? ` On open ground, ${K[0]} sets a bend here${lay.pts.length ? ` (${lay.pts.length} set)` : ''}.` : ''}  ${K[1]}: cancel`); } });
  const rowsMore = [];
  const packRows = close => { const far = rowsMore.flatMap(f => f(close)); return [...far, ...homeRows(close)]; };
  const homeRows = close => { if (!S || !ST.smelter || !atHome()) return []; const R = B(), rows = [{ img: 'w_hopper', html: 'Lay a belt in the yard', sub: !open().length ? 'Every machine is joined already. Set down another rack or a pot furnace first.' : `Two presses: beside one machine, then beside the other. ${TWO ? 'X on open ground on the way sets a bend. ' : ''}Takes ${costText(BELT)}. ${belts().length} running.`, act: () => { close(); begin(); } },
      { img: 'w_hopper', html: 'Set a bar rack down here', sub: `A rack for the yard. A belt from the smelter or a pot furnace fills it with the bars you have. Takes ${costText(RACK)}. ${R.racks.length} of ${RACK.max} standing.`, act: () => { close(); setRack(); } }];
    if (TWO && ST.furnace) rows.push({ img: 'w_blast', html: 'Set a pot furnace down here', sub: `A small furnace of your own that makes one kind of mixed bar, like bronze or steel, by itself. It needs a belt in from the stockpile and a belt out. Takes ${costText(POT)}. ${pots().length} of ${POT.max} standing.`, act: () => { close(); setPot(); } });
    if (TWO && (R.belts.length || R.racks.length || pots().length)) rows.push({ img: 'w_hopper', html: 'Take up a belt or a yard piece', sub: 'Stand beside it and press X. Everything it cost comes back to your pack, so nothing is lost by trying a different layout.', act: () => { close(); beginTake(); } }); if (MOVE) rows.push({ img: 'w_smelter', html: 'Move a machine', sub: 'Pick up the smelter, the workbench or the stockpile and set it down where you want it. It costs nothing, and it keeps working. Belts you laid to it come up and are paid back.', act: () => { close(); beginMove(); } }); return rows; };
  const dropEnd = id => { for (const k of B().belts.filter(k => k.split('>').includes(id))) dropBelt(k); sync(); };  
  const api = { more: f => more.push(f), rows: f => rowsMore.push(f), dropEnd, atHome, packRows, begin, beginTake, pick, cancel, setRack, setPot, beginMove, movable, belts, sync, dress: f => { dressing.push(f); last = null; }, ends, feet, potState, keep, potLook: rt, potAt, meltG, get lay() { return lay; }, built, POT, BELT, RACK, mow: null, refresh: () => { if (state.play && last !== null) soft = .35; else last = null; }, get joy() { return JOY ? joy : null; } };
  return api;
})();
