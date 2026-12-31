 


const yard = (() => {
  const RACK = { max: 4, cost: { bronze: 4 } }, BELT = { cost: { steel: 2, gear: 1 } };
  const wood = C('#8d583f'), woodD = C('#6d4440'), iron = C('#7d879c'), dark = C('#3a3140'), brass = C('#e0b04e');
  const G = g => { if (!g.attributes.glow) g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
  const B = () => (S.base ||= { belts: [], racks: [] });
  const costText = K => Object.keys(K.cost).map(k => `${K.cost[k]} ${ITEMS[k].name.toLowerCase().replace(' bar', '')}`).join(' and ');
  const canPay = K => Object.keys(K.cost).every(k => have(k) >= K.cost[k]);
  const atHome = () => Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < main.R && Math.abs(hero.pos.y - main.y) < 12;
  const gy = (x, z) => { const g = groundAt(x, z, main.y + 8); return g > -1000 ? g : main.y; };

   
  const fixed = { drill: { name: 'the deep drill', x: main.x - 9, z: main.z - 12, r: 1.3, on: () => !!ST.drill }, stock: { name: 'the stockpile', x: 3.2, z: -5.6, r: 1.25, on: () => true }, smelter: { name: 'the smelter', x: 10.4, z: -3.3, r: 1.45, on: () => !!ST.smelter } };
  const end = id => fixed[id] || (id.startsWith('rack') && B().racks[+id.slice(4)] ? { name: 'the bar rack', x: B().racks[+id.slice(4)].x, z: B().racks[+id.slice(4)].z, r: .95, on: () => true } : null);
  const legal = (a, b) => (a === 'drill' && b === 'stock') || (a === 'stock' && b === 'smelter') || (a === 'smelter' && b.startsWith('rack'));
  const given = () => ST.hopper ? [...(ST.drill ? ['drill>stock'] : []), ...(ST.smelter ? ['stock>smelter'] : [])] : [];  
  const belts = () => [...given(), ...B().belts.filter(k => !given().includes(k))].filter(k => { const [a, b] = k.split('>'); return end(a) && end(b) && end(a).on() && end(b).on(); });

   
  const slatG = G(paint(new T.BoxGeometry(.5, .035, .3), C('#ffffff'))), lumpG = G(paint(ICO(.13, 0), C('#ffffff'))), M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = V3(0, 1, 0), SC = V3(1, 1, 1), P = V3(), D = V3(), col = new T.Color();
  const built = {};  
  const route = (a, b) => { const A = end(a), Z = end(b), dx = Z.x - A.x, dz = Z.z - A.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, s = V3(A.x + ux * A.r, 0, A.z + uz * A.r), e = V3(Z.x - ux * Z.r, 0, Z.z - uz * Z.r);
    const blocked = pts => { for (let i = 0; i < pts.length - 1; i++) for (let k = 1; k < 8; k++) { const x = lerp(pts[i].x, pts[i + 1].x, k / 8), z = lerp(pts[i].z, pts[i + 1].z, k / 8); for (const c of colliders) { if (Math.hypot(c.x - A.x, c.z - A.z) < .3 || Math.hypot(c.x - Z.x, c.z - Z.z) < .3 || !(c.y1 > main.y) || Math.abs((c.y0 || 0) - main.y) > 6) continue; if (Math.hypot(c.x - x, c.z - z) < c.r + .45) return true; } } return false; };
    let pts = [s, e]; if (blocked(pts)) for (const off of [1.6, -1.6, 2.6, -2.6, 3.8, -3.8, 5, -5]) { const m = V3((s.x + e.x) / 2 - uz * off, 0, (s.z + e.z) / 2 + ux * off), tryP = [s, m, e]; if (!blocked(tryP)) { pts = tryP; break; } }
    for (const p of pts) p.y = gy(p.x, p.z) + .5; return pts; };
  function make(key) { const [a, b] = key.split('>'), pts = route(a, b), curve = pts.length > 2 ? new T.CatmullRomCurve3(pts, false, 'catmullrom', .5) : new T.LineCurve3(pts[0], pts[1]), len = curve.getLength(), grp = new T.Group(), parts = [];
    const n = Math.max(2, Math.round(len / .9)); for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), g = gy(p.x, p.z); p.y = Math.max(p.y, g + .5); const t = curve.getTangentAt(i / n), ry = Math.atan2(t.x, t.z); for (const s of [-1, 1]) parts.push(G(paint(move(CYL(.035, .045, p.y - g + .05, 5), p.x + Math.cos(ry) * s * .3, (p.y + g) / 2 - .03, p.z - Math.sin(ry) * s * .3), woodD))); parts.push(G(paint(move(new T.BoxGeometry(.72, .05, .08), p.x, p.y - .09, p.z, 0, ry, 0), wood))); }
    const m = 16 + Math.round(len * 2); for (const s of [-1, 1]) { const rail = []; for (let i = 0; i <= m; i++) { const p = curve.getPointAt(i / m), t = curve.getTangentAt(i / m), ry = Math.atan2(t.x, t.z); rail.push(V3(p.x + Math.cos(ry) * s * .3, p.y, p.z - Math.sin(ry) * s * .3)); } parts.push(G(paint(new T.TubeGeometry(new T.CatmullRomCurve3(rail), m, .04, 5, false), s > 0 ? iron : brass))); }
    const frame = new T.Mesh(merge(parts), MAT.prop); frame.castShadow = true; grp.add(frame);
    const ns = Math.max(4, Math.round(len / .34)), slats = new T.InstancedMesh(slatG, MAT.prop, ns), lumps = new T.InstancedMesh(lumpG, MAT.prop, 6); slats.frustumCulled = lumps.frustumCulled = false; for (let i = 0; i < ns; i++) slats.setColorAt(i, col.set(i % 2 ? '#56506a' : '#6d6684')); for (let i = 0; i < 6; i++) lumps.setColorAt(i, col.set('#ffffff')); grp.add(slats, lumps);
    scene.add(grp); return { grp, curve, len, slats, lumps, ns, key, run: 0, item: '' }; }
  const put = (mesh, i, curve, u, lift, s) => { curve.getPointAt(u, P); curve.getTangentAt(u, D); Q.setFromUnitVectors(V3(0, 0, 1), D.normalize()); P.y += lift; SC.set(s, s, s); M4.compose(P, Q, SC); mesh.setMatrixAt(i, M4); };
  const carrying = key => { if (key === 'stock>smelter') { const x = S.smelt && S.smelt[0], r = x && RECIPES.find(q => q.id === x.r); return r ? Object.keys(r.in)[0] : ''; } if (key === 'drill>stock') return drillHeld() < DRILL.cap ? (DRILL.loot[ST.drill] || [['stone']])[Math.floor(performance.now() / 4000) % (DRILL.loot[ST.drill] || [1]).length][0] : ''; const x = S.smelt && S.smelt[0], r = x && RECIPES.find(q => q.id === x.r); return r ? r.out : ''; };
  const sig = () => belts().join('|') + '#' + B().racks.map(r => r.x + ',' + r.z).join(';'); let last = '';
  function sync() { const s = sig(); if (s === last) return; last = s; for (const k in built) { scene.remove(built[k].grp); built[k].grp.traverse(o => { if (o.geometry && o.geometry !== slatG && o.geometry !== lumpG) o.geometry.dispose(); }); delete built[k]; } for (const k of belts()) built[k] = make(k); racksSync(); }

   
  const rackG = (() => { const p = []; for (const s of [-1, 1]) { p.push(G(paint(move(new T.BoxGeometry(.09, 1.5, .09), s * .8, .75, -.28), woodD))); p.push(G(paint(move(new T.BoxGeometry(.09, 1.1, .09), s * .8, .55, .28), woodD))); } for (const y of [.28, .72, 1.16]) p.push(G(paint(move(new T.BoxGeometry(1.7, .05, .62), 0, y, 0, y > 1 ? -.12 : 0, 0, 0), wood))); p.push(G(paint(move(new T.BoxGeometry(1.8, .06, .7), 0, 1.52, -.05, -.3, 0, 0), C('#56698c')))); return merge(p); })();
  const barG = G(paint(new T.BoxGeometry(.26, .09, .13), C('#ffffff'))); let rackMeshes = [];
  function racksSync() { for (const r of rackMeshes) { scene.remove(r.g); stations.splice(stations.indexOf(r.st), 1); colliders.splice(colliders.indexOf(r.col), 1); } rackMeshes = B().racks.map((r, i) => { const g = new T.Group(), y = gy(r.x, r.z); g.position.set(r.x, y, r.z); g.rotation.y = r.ry; const f = new T.Mesh(rackG, MAT.prop); f.castShadow = true; const bars = new T.InstancedMesh(barG, MAT.prop, 54); bars.count = 0; g.add(f, bars); scene.add(g);
      const st = { id: 'rack' + i, name: 'Bar rack', x: r.x, z: r.z, y, r: 1.7, hidden: () => !!lay, prompt: () => fed(i) ? 'Bar rack: take it up' : 'Bar rack: empty until a belt from the smelter reaches it. X takes it up', use: () => lift(i) }, c = { x: r.x, z: r.z, r: .8, y0: y - 1, y1: y + 1.8 }; stations.push(st); colliders.push(c); return { g, bars, st, col: c, shown: '' }; }); }
  const fed = i => belts().includes('smelter>rack' + i);
  function fill(dt) { rackMeshes.forEach((r, i) => { const kinds = fed(i) ? Object.keys(S.stock).filter(k => ITEMS[k] && ITEMS[k].bar && S.stock[k] > 0).sort((a, b) => S.stock[b] - S.stock[a]).slice(i * 3, i * 3 + 3) : [], s = kinds.map(k => k + Math.min(18, Math.ceil(S.stock[k] / 8))).join(); if (s === r.shown) return; r.shown = s; let n = 0;
      kinds.forEach((k, row) => { const cnt = Math.min(18, Math.ceil(S.stock[k] / 8)); col.set(ITEMS[k].color || '#cccccc'); for (let j = 0; j < cnt; j++) { const c = j % 6, lv = j / 6 | 0; M4.makeTranslation(-.68 + c * .27, [.35, .79, 1.2][row] + lv * .095, row === 2 ? -.02 - lv * .012 : (lv % 2 ? .06 : -.06)); r.bars.setMatrixAt(n, M4); r.bars.setColorAt(n, col); n++; } });
      r.bars.count = n; r.bars.instanceMatrix.needsUpdate = true; if (r.bars.instanceColor) r.bars.instanceColor.needsUpdate = true; }); }
  function lift(i) { const R = B(); R.racks.splice(i, 1); R.belts = R.belts.filter(k => !k.startsWith('smelter>rack')).concat(R.belts.filter(k => k.startsWith('smelter>rack')).map(k => +k.slice(12)).filter(n => n !== i).map(n => 'smelter>rack' + (n > i ? n - 1 : n))); for (const k in RACK.cost) give(S.pack, k, RACK.cost[k]); Save.tick(true); sfx('pick', .8); UI.bump(); toast(`Rack taken up: ${costText(RACK)} back in your pack. Its belt came up with it.`, 5000); sync(); }
  function setRack() { if (!atHome()) return toast('Bar racks belong in the yard at home.', 4000); if (!hero.grounded) return toast('Stand on the ground to set a rack down.'); const R = B(); if (R.racks.length >= RACK.max) return toast(`All ${RACK.max} racks are standing. Take one up first (X at a rack).`, 4500);
    const x = hero.pos.x + Math.sin(hero.yaw) * 1.9, z = hero.pos.z + Math.cos(hero.yaw) * 1.9, g = groundAt(x, z, hero.pos.y + 1.5); if (g < -1000 || Math.abs(g - hero.pos.y) > .8 || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1 && c.y1 > g && (c.y0 || 0) < g + 2) || stations.some(s => !(s.hidden && s.hidden()) && Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs((s.y ?? g) - g) < 3)) { sfx('ui', .6); return toast('No room for a rack right there. Try open, level ground a step away from the machines.', 4500); }
    if (!canPay(RACK)) return skiff.short ? toast(`A bar rack takes ${costText(RACK)}.`, 4000) : 0; for (const k in RACK.cost) take(k, RACK.cost[k]); const r = n => Math.round(n * 100) / 100; R.racks.push({ x: r(x), z: r(z), ry: r(hero.yaw + Math.PI) }); S.stats.racks = (S.stats.racks || 0) + 1; Save.tick(true); sfx('build'); UI.bump(); sync();
    toast(R.racks.length === 1 ? 'The rack stands, empty. Now lay a belt to it from the smelter (pack menu) and your bars will show on it.' : 'Another rack stands. Lay a belt to it from the smelter to fill it.', 7000); }

   
  let lay = null, pB = true; const hint = document.createElement('div'); hint.id = 'baseHint'; hint.style.cssText = 'position:absolute;right:5vw;bottom:24vh;width:min(27vw,21em);text-align:left;line-height:1.35;font-size:1.1em;background:#2a1f3dd0;border-radius:1.2em;padding:.45em 1.2em;display:none'; document.getElementById('ui').appendChild(hint);
  const say = t => { if (hint.textContent !== t) hint.textContent = t; hint.style.display = t ? '' : 'none'; };
  const ids = () => ['drill', 'stock', 'smelter', ...B().racks.map((r, i) => 'rack' + i)].filter(id => end(id).on());
  const nearest = () => { let best = null, bd = 4.2; for (const id of ids()) { const e = end(id), d = Math.hypot(e.x - hero.pos.x, e.z - hero.pos.z) - e.r; if (d < bd) { bd = d; best = id; } } return best; };
  const open = () => { const have2 = belts(), out = []; for (const a of ids()) for (const b of ids()) if (legal(a, b) && !have2.includes(a + '>' + b)) out.push(a + '>' + b); return out; };
  function begin() { if (!atHome()) return toast('Belts are laid in the yard at home.', 4000); const o = open(); if (!o.length) return toast(B().racks.length ? 'Every machine that can be joined already is. Set down another rack to have somewhere new to send bars.' : 'Your machines are already joined. Set down a bar rack first, then lay a belt to it from the smelter.', 7000); lay = { a: null }; pB = true; sfx('ui'); }
  function pick() { if (!lay) return; const id = nearest(); if (!id) { sfx('ui', .6); return toast('Stand beside a machine: the drill, the stockpile, the smelter or a rack.', 4000); }
    if (!lay.a) { if (!open().some(k => k.startsWith(id + '>') || k.endsWith('>' + id))) { sfx('ui', .6); return toast(`Nothing new can be joined to ${end(id).name}.`, 4000); } lay.a = id; sfx('pick'); return; }
    if (id === lay.a) return; const key = legal(lay.a, id) ? lay.a + '>' + id : legal(id, lay.a) ? id + '>' + lay.a : ''; if (!key) { sfx('ui', .6); return toast(`A belt cannot run between ${end(lay.a).name} and ${end(id).name}. Ore goes drill to stockpile to smelter; bars go smelter to rack.`, 7000); }
    if (belts().includes(key)) { sfx('ui', .6); return toast('Those two are joined already.', 3500); } if (!canPay(BELT)) { sfx('ui', .6); return toast(`A belt takes ${costText(BELT)}.`, 4500); }
    for (const k in BELT.cost) take(k, BELT.cost[k]); B().belts.push(key); S.stats.belts = (S.stats.belts || 0) + 1; lay = null; say(''); Save.tick(true); sfx('build'); UI.bump(); sync(); toast(`The belt runs from ${end(key.split('>')[0]).name} to ${end(key.split('>')[1]).name}.`, 5000); }
  const cancel = () => { lay = null; say(''); sfx('pick', .8); };

  tick.push((t, dt) => { if (!S || !state.play) return; sync();
    for (const k in built) { const b = built[k], item = carrying(k), on = !!item; b.run = lerp(b.run, on ? 1 : 0, 1 - Math.exp(-3 * dt)); b.ph = ((b.ph || 0) + dt * .9 * b.run / b.len) % 1; if (item) b.item = item;
      if (b.run > .01 || !b.drawn) { b.drawn = 1; for (let i = 0; i < b.ns; i++) put(b.slats, i, b.curve, (i / b.ns + b.ph) % 1, 0, 1); b.slats.instanceMatrix.needsUpdate = true; col.set((ITEMS[b.item] && ITEMS[b.item].color) || '#b9a58f'); for (let i = 0; i < 6; i++) { const u = (i / 6 + b.ph * Math.max(1, Math.round(b.len / 3))) % 1; put(b.lumps, i, b.curve, u, .13, b.run > .2 && i < Math.max(2, Math.min(6, Math.round(b.len / 1.2))) ? .8 + .3 * Math.sin(i * 2.4) : .001); b.lumps.setColorAt(i, col); } b.lumps.instanceMatrix.needsUpdate = true; if (b.lumps.instanceColor) b.lumps.instanceColor.needsUpdate = true; } }
    fill(dt);
    if (lay) { if (state.panel || state.falling || state.zip || !atHome()) { lay = null; say(''); return; } let b = keys.has('KeyQ'); try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons.length >= 10) b = b || g.buttons[1].pressed; } catch (e) {} if (b && !pB) return cancel(); pB = b;
      const id = nearest(), K = state.pad ? ['X', 'B'] : ['F', 'Q']; say(!lay.a ? `Laying a belt (${costText(BELT)}). Stand beside the machine it starts from${id ? ': ' + end(id).name : ''}.  ${K[0]}: start here · ${K[1]}: cancel` : `From ${end(lay.a).name}. Now stand beside where it should go${id && id !== lay.a ? ': ' + end(id).name : ''}.  ${K[0]}: join · ${K[1]}: cancel`); } });
  const packRows = close => !S || !ST.smelter || !atHome() ? [] : [{ img: 'w_hopper', html: 'Lay a belt in the yard', sub: `Two presses: beside one machine, then beside the other. Takes ${costText(BELT)}. ${belts().length} running.`, act: () => { close(); begin(); } }, { img: 'w_hopper', html: 'Set a bar rack down here', sub: `A rack for the yard. A belt from the smelter fills it with the bars you have. Takes ${costText(RACK)}. ${B().racks.length} of ${RACK.max} standing.`, act: () => { close(); setRack(); } }];
  return { packRows, begin, pick, cancel, setRack, belts, sync, get lay() { return lay; }, built };
})();
