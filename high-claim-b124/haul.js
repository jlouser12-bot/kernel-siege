 





const HAUL = (() => {
  if (!(window.HELD && HELD.haul) || typeof chunkGeo === 'undefined') return null;
  const CAP = 3600, NF = 7200, BAYS = 6, STEPS = [1, 16, 61, 201], PER = [4, 7, 11, 15], GO = .4, SPREAD = .62, st = stations.find(s => s.id === 'stock'); if (!st || !st.pile) return null;
  const flat = G => { if (G.index) G = G.toNonIndexed(); const a = G.attributes; return { p: a.position.array, n: a.normal.array, c: a.color.array, g: a.glow ? a.glow.array : new Float32Array(a.position.count), N: a.position.count }; };
  const raws = {}, src = k => { if (raws[k]) return raws[k]; const r = flat(chunkGeo[k] || chunkGeo.stone); const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < r.p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], r.p[i]); hi[i % 3] = Math.max(hi[i % 3], r.p[i]); } return raws[k] = { ...r, y0: lo[1], sx: hi[0] - lo[0], sy: hi[1] - lo[1], sz: hi[2] - lo[2], g: Array.from(r.g, v => v * .25), c: Array.from(r.c, (v, i) => { const j = i - i % 3, l = r.c[j] * .3 + r.c[j + 1] * .55 + r.c[j + 2] * .15; return v * (1 - .3 * clamp((l - .35) * 2.2)); }) }; };  
   
  const inner = (() => { const w = C('#a87a52'), d = C('#6d4440'), f = C('#5a3a34'), b = (sx, sy, sz, x, y, z, c) => paint(new T.BoxGeometry(sx, sy, sz).translate(x, y, z), c); return flat(merge([b(1.9, .05, 1.3, 0, .435, 0, f), b(1.9, .4, .05, 0, .54, 0, w), b(.05, .4, 1.3, -.32, .54, 0, d), b(.05, .4, 1.3, .32, .54, 0, d)])); })();
  const V = inner.N + CAP * BAYS + NF, g = new T.BufferGeometry(), at = {}; for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { at[n] = new T.BufferAttribute(new Float32Array(V * k), k); at[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, at[n]); }
  g.boundingSphere = new T.Sphere(V3(0, 1, 0), 3.2); const mesh = new T.Mesh(g, MAT.prop); mesh.castShadow = mesh.receiveShadow = true; mesh.userData.noJoin = true; mesh.name = 'haul'; for (const m of [...st.pile.children]) { m.geometry.dispose(); st.pile.remove(m); } st.pile.add(mesh);
  const mx = new T.Matrix4(), q1 = new T.Quaternion(), e1 = new T.Euler(), sv = V3(), v1 = V3(), v2 = V3(), v3 = V3();
  function put(off, r, p, q, s, fresh) { mx.compose(p, q, sv.set(s, s, s)); const e = mx.elements, P = at.position.array, N = at.normal.array, k = 1 / (s || 1); let j = off * 3; for (let i = 0, n = r.N * 3; i < n; i += 3, j += 3) { const x = r.p[i], y = r.p[i + 1], z = r.p[i + 2], a = r.n[i], b = r.n[i + 1], c = r.n[i + 2]; P[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; N[j] = (e[0] * a + e[4] * b + e[8] * c) * k; N[j + 1] = (e[1] * a + e[5] * b + e[9] * c) * k; N[j + 2] = (e[2] * a + e[6] * b + e[10] * c) * k; }
    if (fresh) { at.color.array.set(r.c, off * 3); at.glow.array.set(r.g, off); } }
  const sent = (off, n, all) => { for (const k in at) { if (!all && (k === 'color' || k === 'glow')) continue; const a = at[k]; a.addUpdateRange(off * a.itemSize, n * a.itemSize); a.needsUpdate = true; } };
  const empty = (off, n) => at.position.array.fill(0, off * 3, (off + n) * 3);
  put(0, inner, V3(), new T.Quaternion(), 1, true); sent(0, V, true);

   
  const LAY = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, -.95, 1], [.95, .1, 1], [-.7, .75, 1], [-.95, -.35, 1], [.55, .6, 2], [-.5, .1, 2], [.35, -.65, 2], [.15, .3, 3], [-.45, -.35, 3], [.4, -.25, 3], [-.02, 0, 4]];
  const bays = Array.from({ length: BAYS }, (_, i) => ({ i, x: (i % 3 - 1) * .635, z: i < 3 ? .325 : -.325, k: '', lv: -1, want: -1, off: inner.N + i * CAP })), air = [], slots = []; let told = {}, held = {}, recent = [], wait = 0, S0 = null, last = null, landed = 0, pend = null;
  const level = n => n < 1 ? 0 : n < STEPS[1] ? 1 : n < STEPS[2] ? 2 : n < STEPS[3] ? 3 : 4;
  function heapSpot(b, r, i, s, p) { const [a, c, y] = LAY[i], h = (n) => hash3(b.i * 7 + i, n, 3) - .5; return p.set(b.x + a * .145 + h(1) * .05, .475 + y * .215 - r.y0 * s + h(2) * .02, b.z + c * .145 + h(4) * .05); }
   
  function stackSpot(b, r, i, s, p, e) { const long = Math.max(r.sx, r.sz) > 1.25 * Math.min(r.sx, r.sz), per = long ? 3 : 4, l = Math.floor(i / per), j = i % per, w = Math.min(r.sx, r.sz) * s, h = q => hash3(b.i * 7 + i, q, 5) - .5, turn = (l % 2 ? Math.PI / 2 : 0); let u, v; if (long) { u = (j - 1) * Math.min(.185, w * 1.04); v = h(1) * .03; } else { u = (j % 2 - .5) * .3 + h(4) * .02; v = (j > 1 ? .5 : -.5) * .3 + h(6) * .02; }
      const along = r.sx >= r.sz; p.set(b.x + (l % 2 ? v : u) * 1, .475 + l * r.sy * s * .98 - r.y0 * s, b.z + (l % 2 ? u : v)); if (!long) p.set(b.x + u, p.y, b.z + v); e.set(0, turn + (along ? Math.PI / 2 : 0) + h(3) * .2, 0); return p; }
  function build(b) { const n = b.lv < 1 ? 0 : PER[b.lv - 1]; empty(b.off, CAP); if (n) { const r = src(b.k), bar0 = !!(ITEMS[b.k] || {}).bar && r.sy < .3, n2 = bar0 ? Math.max(1, Math.round([.16, .32, .5, .72][b.lv - 1] / (r.sy * 1.03))) * (Math.max(r.sx, r.sz) > 1.25 * Math.min(r.sx, r.sz) ? 3 : 4) : n, m = Math.max(1, Math.min(n2, Math.floor(CAP / r.N))), s = (bar0 ? 1 : 1.02) * Math.min(clamp(Math.cbrt(n2 / m), 1, 1.55), .62 / Math.max(r.sx, r.sz, .1));   const bar = bar0; for (let i = 0; i < m; i++) { if (bar) { const q = .94 * Math.min(1.1, s); stackSpot(b, r, i, q, v1, e1); put(b.off + i * r.N, r, v1, q1.setFromEuler(e1), q, true); continue; } const h = q => hash3(b.i * 5 + i, q, 11); put(b.off + i * r.N, r, heapSpot(b, r, i, s, v1), q1.setFromEuler(e1.set((h(1) - .5) * .7, h(2) * 6.28, (h(3) - .5) * .7)), s * (.94 + h(4) * .12), true); } } sent(b.off, CAP, true); }

   
  const shown = k => ITEMS[k] && chunkGeo[k] && k !== 'charm';
  function choose() { const n = k => (S.stock[k] || 0) - (held[k] || 0), all = Object.keys(S.stock).filter(k => shown(k) && S.stock[k] > 0).sort((a, b) => S.stock[b] - S.stock[a]); recent = recent.filter(k => S.stock[k] > 0).slice(0, 3);
     
    const front = [...recent], back = all.filter(k => !recent.includes(k)).slice(0, 3); for (const k of all) if (front.length < 3 && !front.includes(k) && !back.includes(k)) front.push(k); [[front, 0], [back, 3]].forEach(([L, o]) => { const R = bays.slice(o, o + 3); for (const b of R) if (b.k && !L.includes(b.k)) b.k = ''; for (const k of L) if (!R.some(b => b.k === k)) { const b = R.find(q => !q.k); if (b) { b.k = k; b.lv = -1; } } });
    for (const b of bays) b.want = b.k ? level(n(b.k)) : 0; }

   
  function add(k, n) { if (!shown(k)) return; (pend ||= {})[k] = (pend[k] || 0) + n; }
  function depart() { const bag = pend; pend = null; const ks = Object.keys(bag).sort((a, b) => bag[b] - bag[a]), all = ks.reduce((a, k) => a + bag[k], 0), F = clamp(Math.round(2 * Math.sqrt(all)), 1, 24); recent = [...ks.filter(k => !RECIPES.some(r => r.out === k)).slice(0, 3), ...recent.filter(k => !bag[k])].slice(0, 3); for (const k in bag) held[k] = (held[k] || 0) + bag[k]; choose();
    const L = []; for (const k of ks) { const c = Math.max(1, Math.round(F * bag[k] / all)); for (let j = 0; j < c && L.length < 26; j++) L.push([k, j === c - 1 ? bag[k] - Math.floor(bag[k] / c) * (c - 1) : Math.floor(bag[k] / c)]); } landed = 0;
    st.pile.updateWorldMatrix(true, false); L.forEach(([k, q], i) => { const b = bays.find(o => o.k === k), a = V3(hero.pos.x - Math.sin(hero.yaw) * .3, hero.pos.y + 1.25, hero.pos.z - Math.cos(hero.yaw) * .3); st.pile.worldToLocal(a); a.x += (hash3(i, 1, 9) - .5) * .25; a.y += (hash3(i, 2, 9) - .5) * .2; const to = b ? V3(b.x, .5 + .2 * Math.max(0, b.lv), b.z) : V3((hash3(i, 5, 9) - .5) * 1.2, .7, (hash3(i, 6, 9) - .5) * .8); air.push({ k, q, r: src(k), a, to, i, n: L.length, t: -i * SPREAD / Math.max(1, L.length - 1) - .02, h: .7 + hash3(i, 4, 9) * .4, off: -1, w: hash3(i, 3, 9) * 6 }); });
    for (const k in bag) if (!L.some(l => l[0] === k)) held[k] = Math.max(0, held[k] - bag[k]); }
  const room = n => { let o = inner.N + CAP * BAYS; slots.sort((a, b) => a[0] - b[0]); for (const s of slots) { if (s[0] - o >= n) break; o = s[0] + s[1]; } return o + n <= V ? o : -1; };
  const note = (f, big) => { const it = ITEMS[f.k] || {}, up = f.i / Math.max(1, f.n - 1); if (/wool|silk|cap/.test(f.k)) sfx('step', 1, .4); else if (it.bar) sfx('clink', .8 + up * .25, .3); else if (/ore|stone/.test(f.k) && !/sun|lode/.test(f.k)) sfx('pick', .55 + up * .12, .3); else sfx('clink', 1.1 + up * .35, .28); if (big) { sfx('drop', big > 60 ? .7 : .95, big > 60 ? .9 : .5); st.pop = 1; } };

  let sum = 0; const total = () => { let n = 0; for (const k in S.stock) n += S.stock[k]; return n; };
  tick.push((t, dt) => { if (!S || !S.stock) return; if (S !== S0) { S0 = S; held = {}; pend = null; air.length = slots.length = 0; recent = []; last = null; for (const b of bays) { b.k = ''; b.lv = -1; } wait = 0; empty(inner.N + CAP * BAYS, NF); sent(inner.N + CAP * BAYS, NF, true); }
    if (pend) depart();
    if ((wait -= dt) <= 0) { wait = .8;   const now = total(); if (now !== sum || !last) { if (last && !air.length) for (const k in S.stock) if (S.stock[k] - (last[k] || 0) >= 10 && shown(k) && !RECIPES.some(r => r.out === k) && !recent.includes(k)) recent.unshift(k); last = { ...S.stock }; sum = now; choose(); } }
    { const b = bays.find(q => q.lv !== q.want); if (b) { b.lv = b.want; build(b); } } g.setDrawRange(0, air.length ? V : inner.N + CAP * BAYS);  
    for (let i = air.length - 1; i >= 0; i--) { const f = air[i]; f.t += dt; if (f.t < 0) continue; const u = f.t / GO;
      if (u >= 1) { if (f.off >= 0) { empty(f.off, f.r.N); sent(f.off, f.r.N); slots.splice(slots.findIndex(s => s[0] === f.off), 1); } air.splice(i, 1); held[f.k] = Math.max(0, (held[f.k] || 0) - f.q); landed += f.q; const b = bays.find(o => o.k === f.k); if (b) b.want = level((S.stock[f.k] || 0) - held[f.k]); note(f, air.length ? 0 : landed); if (!air.length) { held = {}; last = { ...S.stock }; sum = total(); } continue; }
      let fresh = false; if (f.off < 0) { f.off = room(f.r.N); if (f.off < 0) continue; slots.push([f.off, f.r.N]); fresh = true; } const s = 1.02 * (.75 + .25 * smooth(0, .3, u)); v2.lerpVectors(f.a, f.to, u); v2.y += Math.sin(u * Math.PI) * f.h * (1 - u * .25); put(f.off, f.r, v2, q1.setFromEuler(e1.set(f.w + u * 4, f.w, u * 3)), s, fresh); sent(f.off, f.r.N, fresh); } });
  return { add, mesh, bays, air, get recent() { return recent; }, get held() { return held; } };
})();
window.HAUL = HAUL;
