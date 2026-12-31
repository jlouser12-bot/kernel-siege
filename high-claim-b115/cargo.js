/* cargo.js (switch HELD.cargo): the barge carries what he really gave it.
   Three slatted crates stand on the deck (joined into the hull's own shape: no extra draw). His pieces hop from the pack into
   them, lie there in their own shapes, are roped down when the barge leaves, and hop into the stockpile when it lands at home
   and he is there to see it. An order comes out of the crates into his pack the same way.
   Looks only: every count is changed by game.js exactly as before and at the same moment; this file only watches S.barge.items.
   Two shapes of a fixed size are made at load (the heap, the pieces in the air) and are only ever filled again.
   It also picks the spot where a called barge stops: not in a trunk or a post, not between the camera and him. Nothing is saved. */
const cargo = (() => {
  if (!(window.HELD && HELD.cargo) || typeof skiff === 'undefined') return null;
  const grp = skiff.grp, kids = grp.children.filter(c => c.isMesh), body = kids[0], loads = kids.slice(3, 7), sides = grp.children.filter(c => !c.isMesh);
  const CAP = () => [0, 120, 200, 300][Math.min(3, ST.skiff | 0)] || 120, sum = bag => { let n = 0; for (const k in bag) n += bag[k]; return n; };
  const wood = C('#a87a52'), dark = C('#6d4440'), iron = C('#56698c'), rope = C('#e9dcc0');
  /* ----- the crates: posts, two slats a side, a dark floor, iron corners ----- */
  const DECK = .165, CR = [{ z: .36, w: 1.0, d: .82, ry: .03 }, { z: -.66, w: .92, d: .74, ry: -.05 }, { z: 1.02, w: .54, d: .4, ry: .06 }], WALL = .34;
  const box = (w, h, d, x, y, z, c) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
  const crateParts = c => { const P = [box(c.w - .04, .03, c.d - .04, 0, .02, 0, dark)];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { P.push(box(.075, WALL + .05, .075, sx * (c.w / 2 - .02), WALL / 2 + .02, sz * (c.d / 2 - .02), dark)); P.push(box(.1, .05, .1, sx * (c.w / 2 - .02), WALL + .03, sz * (c.d / 2 - .02), iron)); }
    for (const y of [.1, .27]) { for (const s of [-1, 1]) { P.push(box(c.w, .115, .035, 0, y, s * c.d / 2, y > .1 ? wood : wood.clone().multiplyScalar(.86))); P.push(box(.035, .115, c.d, s * c.w / 2, y, 0, y > .1 ? wood.clone().multiplyScalar(.94) : wood.clone().multiplyScalar(.8))); } }
    return P.map(g => g.rotateY(c.ry).translate(0, DECK, c.z)); };
  /* the old deck plate ran wider than the hull near the bow and stuck out underneath: its edge is brought in to the hull's own width there */
  const trim = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - .16) < 1e-4 && p.getZ(i) > .9) { const u = (p.getZ(i) + 1.75) / 3.8, w = Math.max(.86 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .8))), .6), .03), d = .62 * (.5 + .5 * Math.sin(Math.PI * Math.pow(u, .9))), top = .3 + .55 * Math.pow(Math.abs(u - .42) * 1.72, 2.2) + .12 * (u - .42), sn = Math.pow(clamp((top - .16) / d, 0, 1), 1 / .75), hw = Math.sqrt(Math.max(0, 1 - sn * sn)) * w * (1 - .12 * sn) * .93; if (Math.abs(p.getX(i)) > hw) p.setX(i, Math.sign(p.getX(i)) * hw); } return g; };
  try { const g = merge([trim(body.geometry.clone()), ...CR.flatMap(crateParts)]); if (g) { body.geometry.dispose(); body.geometry = g; } } catch (e) { console.warn('cargo crates', e.message); }

  /* the barge's own wings (their shapes are not shared with his) burned white in full sun right in front of the camera: only the palest feathers are taken down */
  for (const s of sides) s.traverse(m => { const c = m.isMesh && m.geometry.attributes.color; if (!c || m.userData.calm) return; m.userData.calm = 1; for (let i = 0; i < c.count; i++) { const l = c.getX(i) * .3 + c.getY(i) * .55 + c.getZ(i) * .15, k = 1 - .36 * clamp((l - .3) / .5, 0, 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } c.needsUpdate = true; });

  /* ----- places in the crates, from the floor up: 15 + 12 + 8 ----- */
  const PLAN = [[[3, 2], [3, 2], [2, 1], [1, 1]], [[3, 2], [2, 2], [2, 1]], [[2, 2], [3, 1], [1, 1]]];
  const SLOTS = CR.map((c, i) => { const L = []; PLAN[i].forEach(([nx, nz], lay) => { const sh = 1 - lay * .2; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const h = q => hash3(a * 7 + b, lay * 5 + q, i + 3), x = ((a + .5) / nx - .5) * (c.w - .16) * sh + (h(1) - .5) * .06, z = ((b + .5) / nz - .5) * (c.d - .16) * sh + (h(2) - .5) * .06, cs = Math.cos(c.ry), sn = Math.sin(c.ry);
      L.push({ p: V3(x * cs + z * sn, DECK + .24 + lay * .175 + h(3) * .03, c.z - x * sn + z * cs), q: new T.Quaternion().setFromEuler(new T.Euler((h(4) - .5) * .9, h(5) * 6.28, (h(6) - .5) * .9)), s: 1.62 + h(7) * .28 }); } }); return L; });
  const TOTAL = SLOTS.reduce((a, l) => a + l.length, 0);

  /* ----- the two fixed shapes ----- */
  const mk = N => { const g = new T.BufferGeometry(), at = {}; for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) { at[n] = new T.BufferAttribute(new Float32Array(N * k), k); at[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, at[n]); } g.setDrawRange(0, 3); g.boundingSphere = new T.Sphere(V3(0, .6, 0), 2.6); g.boundingBox = new T.Box3(V3(-2, -1, -2), V3(2, 3, 2));
    const m = new T.Mesh(g, MAT.prop); m.castShadow = true; m.userData.noJoin = true; m.userData.keep = 1; m.matrixAutoUpdate = false; m.frustumCulled = false; m.matrix.makeTranslation(0, -9000, 0); scene.add(m); return { m, g, at, N }; };
  const NH = 20000, NF = 9000, heap = mk(NH), air = mk(NF); air.m.castShadow = false;
  const raw = {}, src = k => { if (raw[k]) return raw[k]; let g = chunkGeo[k] || chunkGeo.stone; if (g.index) g = g.toNonIndexed(); const a = g.attributes; return raw[k] = { p: a.position.array, n: a.normal.array, c: a.color.array.map((v, i, q) => { const j = i - i % 3, l = q[j] * .3 + q[j + 1] * .55 + q[j + 2] * .15; return v * (1 - .34 * clamp((l - .35) * 2.2, 0, 1)); }), g: a.glow.array.map(v => v * .22), N: a.position.count }; }; /* pieces that shine lie in the crate as a dim glow, and pale ones are a shade deeper, so their shape reads in full sun */
  const mx = new T.Matrix4(), v1 = V3(), v2 = V3(), v3 = V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(), sc3 = V3();
  function put(B, off, r, p, q, s, fresh = true) { mx.compose(p, q, sc3.set(s, s, s)); const e = mx.elements, P = B.at.position.array, N = B.at.normal.array, k = 1 / (s || 1); let o = off * 3;
    for (let i = 0, n = r.N * 3; i < n; i += 3, o += 3) { const x = r.p[i], y = r.p[i + 1], z = r.p[i + 2], a = r.n[i], b = r.n[i + 1], c = r.n[i + 2]; P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; N[o] = (e[0] * a + e[4] * b + e[8] * c) * k; N[o + 1] = (e[1] * a + e[5] * b + e[9] * c) * k; N[o + 2] = (e[2] * a + e[6] * b + e[10] * c) * k; }
    if (fresh) { B.at.color.array.set(r.c, off * 3); B.at.glow.array.set(r.g, off); } }
  const send = (B, from, n, fresh) => { if (n <= 0) return; for (const k in B.at) { if (!fresh && (k === 'color' || k === 'glow')) continue; const a = B.at[k]; a.addUpdateRange(from * a.itemSize, n * a.itemSize); a.needsUpdate = true; } };

  /* ----- the heap: pieces lie where they landed; more are added, the last in is the first out ----- */
  let on = [], used = 0, tied = 0; const taken = CR.map(() => 0), kindOf = CR.map(() => ''); /* on: { k, r, c, s, off, age } */
  const target = n => n > 0 ? Math.max(1, Math.min(TOTAL, Math.round(TOTAL * Math.pow(Math.min(1, n / CAP()), .75)))) : 0;
  const crateFor = k => { let i = kindOf.findIndex((q, j) => q === k && taken[j] < SLOTS[j].length); if (i < 0) i = kindOf.findIndex((q, j) => !q && !taken[j]); if (i < 0) i = taken.findIndex((n, j) => n < SLOTS[j].length); return i; };
  function add(k, soft) { const c = crateFor(k), r = src(k); if (c < 0 || used + r.N > NH) return null; if (!kindOf[c]) kindOf[c] = k; const o = { k, r, c, s: SLOTS[c][taken[c]++], off: used, age: soft ? 0 : 9 }; used += r.N; on.push(o); put(heap, o.off, r, o.s.p, o.s.q, o.s.s * (soft ? .3 : 1)); send(heap, o.off, r.N, true); heap.g.setDrawRange(0, used); return o; }
  function pop() { const o = on.pop(); if (!o) return null; used = o.off; if (!--taken[o.c]) kindOf[o.c] = ''; heap.g.setDrawRange(0, used); return o; }
  function clear() { on = []; used = 0; tied = 0; taken.fill(0); kindOf.fill(''); ties = 0; heap.g.setDrawRange(0, 0); }
  /* which kinds stand for a load of `bag` in n places: the three commonest, by their share, each at least once */
  function share(bag, n) { const ks = Object.keys(bag).filter(k => bag[k] > 0).sort((a, b) => bag[b] - bag[a]).slice(0, 3), all = ks.reduce((a, k) => a + bag[k], 0), out = []; let left = n; ks.forEach((k, i) => { const rest = ks.length - 1 - i, q = i === ks.length - 1 ? left : Math.max(Math.min(1, left), Math.min(left - Math.min(rest, left - 1), Math.round(n * bag[k] / all))); for (let j = 0; j < q; j++) out.push(k); left -= q; }); return out; }
  function rebuild(bag) { clear(); for (const k of share(bag, target(sum(bag)))) add(k); }
  function lie(dt) { let lo = 1e9, hi = 0; for (let i = on.length - 1; i >= 0; i--) { const o = on[i]; if (o.age > .3) { if (o.age >= 9) continue; o.age = 9; put(heap, o.off, o.r, o.s.p, o.s.q, o.s.s, false); } else { o.age += dt; const t = Math.min(1, o.age / .3), s = o.s.s * (.3 + .7 * t + .22 * Math.sin(t * Math.PI)); put(heap, o.off, o.r, o.s.p, o.s.q, s, false); } lo = Math.min(lo, o.off); hi = Math.max(hi, o.off + o.r.N); } if (hi) send(heap, lo, hi - lo, false); }

  /* ----- ropes over the full crates, drawn tight when the barge leaves ----- */
  let ties = 0; const ropeGeo = {};
  const topOf = c => { let y = DECK + WALL; for (const o of on) if (o.c === c) y = Math.max(y, o.s.p.y + .19); return y; };
  function ropeRaw(c) { const w = CR[c].w / 2 + .03, d = CR[c].d / 2 + .03, y0 = DECK + .12, y1 = topOf(c) + .02, key = c + ':' + y1.toFixed(2); if (ropeGeo[key]) return ropeGeo[key]; const arc = (ax, az, bx, bz) => new T.TubeGeometry(new T.CatmullRomCurve3([[0, y0], [.04, DECK + WALL + .04], [.28, y1 * .93 + .02], [.5, y1 + .03], [.72, y1 * .93 + .02], [.96, DECK + WALL + .04], [1, y0]].map(([t, y]) => V3(lerp(ax, bx, t), y, lerp(az, bz, t))), false, 'catmullrom', .35), 14, .017, 5);
    const P = [arc(-w, -d * .4, w, -d * .4), arc(-w, d * .4, w, d * .4), arc(0, -d, 0, d)].map(g => paint(g.rotateY(CR[c].ry).translate(0, 0, CR[c].z), rope)), g = merge(P), a = g.attributes; return ropeGeo[key] = { p: a.position.array, n: a.normal.array, c: a.color.array, g: a.glow.array, N: a.position.count }; }
  const ropes = []; const ZERO = V3(), IDQ = new T.Quaternion();
  function tie(yes, now) { if (yes && !ties && on.length) { ropes.length = 0; let off = used; for (let c = 0; c < 3; c++) if (taken[c] > 2) { const r = ropeRaw(c); if (off + r.N > NH) break; ropes.push({ r, off, c }); off += r.N; } ties = off - used; tied = now ? 1 : 0; tight(true); } else if (!yes && ties) { ties = 0; tied = 0; heap.g.setDrawRange(0, used); } }
  function tight(fresh) { if (!ties) return; const k = tied * tied * (3 - 2 * tied), P = heap.at.position.array; for (const o of ropes) { put(heap, o.off, o.r, ZERO, IDQ, 1, fresh); const y0 = DECK + .1, slack = (1 - k) * .16; for (let i = o.off * 3 + 1, n = (o.off + o.r.N) * 3; i < n; i += 3) { const h = P[i] - y0; if (h > .1) P[i] += slack; else if (k < .3) P[i] = y0 + h * k / .3; } } send(heap, used, ties, fresh); heap.g.setDrawRange(0, used + ties); }

  /* ----- pieces in the air ----- */
  const fly = [], GO = .62, SPREAD = .68; const packAt = v => v.set(hero.pos.x - Math.sin(hero.yaw) * .32, hero.pos.y + 1.25, hero.pos.z - Math.cos(hero.yaw) * .32);
  const pileOf = () => { const s = stations.find(q => q.id === 'stock'); return s && s.pile ? s : null; };
  const pileAt = v => { const s = pileOf(); return s ? s.pile.getWorldPosition(v).add(v3.set((Math.random() - .5) * .8, .35, (Math.random() - .5) * .5)) : packAt(v); };
  function sound(k, i, vol) { const it = ITEMS[k] || {}; if (/wool|silk|cap/.test(k)) sfx('step', 1, vol); else if (it.bar) sfx('clink', .75 + (i % 3) * .06, vol); else if (/ore|stone/.test(k) && !/sun|lode/.test(k)) sfx('pick', .5 + (i % 3) * .05, vol); else sfx('clink', 1.05 + (i % 4) * .09, vol); }
  /* pieces of `bag` go aboard: `from` is where they start, the heap grows as they land */
  function aboard(bag, from) { const n = sum(bag), F = Math.min(14, n), want = target(sum(S.barge.items)), grow = Math.max(0, want - on.length - fly.reduce((a, f) => a + (f.in ? f.add.length : 0), 0)), L = share(bag, F), H = share(bag, grow), by = {}; for (const k of H) (by[k] = by[k] || []).push(k);
    const left = {}; for (const k of L) left[k] = (left[k] || 0) + 1;
    L.forEach((k, i) => { const q = by[k] || [], m = Math.round(q.length / left[k]--), addN = q.splice(0, m), a = from(V3()); a.x += (hash3(i, 1, 9) - .5) * .2; a.y += (hash3(i, 2, 9) - .5) * .15;
      fly.push({ in: true, k, r: src(k), add: addN, t: -i * SPREAD / Math.max(1, F - 1), T: GO, a, b: null, s: null, r0: hash3(i, 3, 9) * 6, i, h: .75 + hash3(i, 4, 9) * .3 }); }); }
  /* everything aboard leaves for `to`: the heap shrinks as they jump */
  function ashore(bag, to, far) { tie(false); const n = sum(bag), F = Math.min(14, n), out = []; const list = on.map(o => o.k), L = []; for (let i = 0; i < F; i++) L.push(list.length ? list[Math.min(list.length - 1, Math.floor((1 - (i + .5) / F) * list.length))] : Object.keys(bag)[0]);
    let gone = 0; L.forEach((k, i) => { const m = Math.round((i + 1) * on.length / F) - gone; gone += m; fly.push({ in: false, k, r: src(k), drop: m, t: -i * SPREAD / Math.max(1, F - 1), T: far ? .85 : GO, a: null, to, b: null, r0: hash3(i, 3, 9) * 6, i, h: far ? 1.5 : .7, far }); }); }
  const kick = { y: 0, v: 0, r: 0, w: 0 };
  const slotWorld = (o, v) => v.copy(o.p).applyMatrix4(grp.matrixWorld);
  function flyers(dt) { let off = 0, live = false; if (!fly.length) { if (air.m.visible) { air.m.visible = false; } return; }
    for (let i = 0; i < fly.length; i++) { const f = fly[i]; f.t += dt; if (f.t < 0) { live = true; continue; }
      if (!f.b && !f.on) { f.on = true; if (f.in) { const c = crateFor(f.k), j = c < 0 ? 0 : c; f.s = SLOTS[j][Math.min(SLOTS[j].length - 1, taken[j])]; } else { let last = null; for (let m = 0; m < f.drop; m++) last = pop(); const s = last ? last.s : SLOTS[0][0]; if (last) { f.k = last.k; f.r = last.r; } f.s = s; f.a = slotWorld(s, V3()); f.b = f.to(V3()); kick.v += .28; } }
      const k = Math.min(1, f.t / f.T);
      if (k >= 1) { if (f.in) { for (const q of f.add) add(q, true); kick.v -= .42; kick.w += (f.s.p.x > 0 ? -1 : 1) * .05; sound(f.k, f.i, .3); } else { sound(f.k, f.i, .3); if (f.far) { const s = pileOf(); if (s) s.pop = 1; } else if (f.i % 4 === 0) hero.squashV += .4; } fly.splice(i--, 1); continue; }
      live = true; if (f.in) slotWorld(f.s, v2); else v2.copy(f.b); const ez = k; v1.lerpVectors(f.a, v2, ez); v1.y += Math.sin(k * Math.PI) * f.h * (f.far ? 1 : 1) + 0;
      if (!f.in && !f.far) { packAt(v3); v1.lerp(v3, k * k * .9); }
      const spin = (1 - k) * (1 - k); q1.setFromEuler(e1.set(f.r0 + spin * 6, f.r0 * 2 + spin * 4, spin * 3)); if (f.in) { q2.setFromRotationMatrix(grp.matrixWorld).multiply(f.s.q); q1.slerp(q2, k * k); }
      const s = (f.in ? lerp(.9, f.s.s, k) : lerp(f.s.s, f.far ? 1 : .55, k)) * Math.min(1, .35 + k * 6); if (off + f.r.N > NF) continue; v1.sub(grp.position); put(air, off, f.r, v1, q1, s); off += f.r.N; }
    if (off) { send(air, 0, off, true); air.g.setDrawRange(0, off); air.m.matrix.makeTranslation(grp.position.x, grp.position.y, grp.position.z); air.m.matrixWorldNeedsUpdate = true; } air.m.visible = off > 0; if (!live) fly.length = 0; }
  function stopAir() { fly.length = 0; air.m.visible = false; }

  /* ----- where a called barge stops ----- */
  const HULL = [-1.5, -.5, .5, 1.5], mv = V3(), mm = new T.Matrix4();
  /* tall plants, crystals and boulders within reach that have no collider of their own: they would stick up through the deck */
  function tall(p) { const L = [], y0 = p.y + .6, near = (x, z) => Math.abs(x - p.x) < 7 && Math.abs(z - p.z) < 7;
    if (typeof lists !== 'undefined') for (const [k, h] of [['cap', 1.1], ['fan', 1], ['pod', 1.2], ['r0', 1], ['r1', 1], ['r2', 1], ['c0', 1.6], ['c1', 1.6], ['c2', 1.6]]) for (const q of lists[k] || []) if (near(q.x, q.z) && q.y < p.y + 3 && q.y + h * q.s > y0) L.push([q.x, q.z]);
    scene.traverse(o => { if (!o.isMesh || !o.userData.dress || !o.geometry.attributes.position) return; const g = o.geometry; if (o.isInstancedMesh) { if (!g.boundingBox) g.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mm); mm.premultiply(o.matrixWorld); const e = mm.elements; if (near(e[12], e[14]) && e[13] < p.y + 3 && e[13] + g.boundingBox.max.y * Math.hypot(e[4], e[5], e[6]) > y0) L.push([e[12], e[14]]); } return; }
      if (!g.boundingSphere) g.computeBoundingSphere(); mv.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); if (mv.distanceTo(p) > g.boundingSphere.radius + 8) return; const a = g.attributes.position; for (let i = 0; i < a.count; i++) { mv.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (mv.y > y0 && mv.y < p.y + 5 && near(mv.x, mv.z)) L.push([mv.x, mv.z]); } });
    return L; }
  /* looked for a little per frame, so calling the barge never holds up the picture: it has barely left by the time the spot is known */
  let job = null; const pick = (b, side, then) => { job = { b, side, then, p: hero.pos.clone(), n: -1, best: null, bc: 1e9 }; }, RR = [2.4, 2.8, 3.6];
  function search() { const J = job, b = J.b, side = J.side; if (S.barge !== b || b.mode !== 'out') { job = null; return; } if (J.n < 0) { J.high = tall(J.p); J.n = 0; return; }
    const p = J.p, py = p.y, f = grp.position, high = J.high, posts = stations.filter(s => s !== skiff.st && Math.hypot(s.x - p.x, s.z - p.z) < 7 && !(s.hidden && s.hidden())), cam = state.camYaw, cx = Math.sin(cam), cz = Math.cos(cam); let best = J.best, bc = J.bc; const near = colliders.filter(c => (c.y1 ?? 99) > py + .4 && (c.y0 ?? -99) < py + 2.4 && Math.hypot(c.x - p.x, c.z - p.z) < 8 + (c.r || 0));
    for (const end = Math.min(48, J.n + 6); J.n < end; J.n++) { const r = RR[J.n >> 4], i = J.n & 15, a = side + i / 16 * 6.283, dx = Math.sin(a), dz = Math.cos(a), x = p.x + dx * r, z = p.z + dz * r, h = Math.atan2(x - f.x, z - f.z), hx = Math.sin(h), hz = Math.cos(h); let c = Math.min(i, 16 - i) * .075 + (r - 2.4) * .55, top = -1e9;
        const dot = dx * cx + dz * cz; if (dot > .1) c += (dot - .1) * 4; /* the camera's side */
        for (const l of HULL) { const qx = x + hx * l, qz = z + hz * l; if (Math.hypot(qx - p.x, qz - p.z) < 1.35) c += 3; for (const o of near) { const over = o.r + 1.0 - Math.hypot(qx - o.x, qz - o.z); if (over > 0) c += 1.5 + over * 3; } for (const o of high) if (Math.hypot(qx - o[0], qz - o[1]) < .95) { c += .7; break; } }
        if (c >= bc) continue; for (const l of [-1.4, 0, 1.4]) { const g = groundAt(x + hx * l, z + hz * l, py + 2.2); if (g > -1e3) top = Math.max(top, g); else c += .15; } /* the ground is only asked for where the spot is still in the running */
        for (const s of posts) if (Math.hypot(x - s.x, z - s.z) < 1.8) c += .5;
        const up = Math.max(0, top - py); if (up > .9) c += up * 4; if (c < bc) { bc = c; best = [x, Math.max(py, top) + 1.1, z]; } }
    J.best = best; J.bc = bc; if (J.n >= 48) { job = null; if (best) J.then(best); } }
  const r2 = v => +v.toFixed(2);
  let goal = null, look2 = 0, rest = 0, off = 0;
  const wrap = n => { const f = skiff[n]; skiff[n] = function (...a) { const b = S && S.barge; grp.position.y -= off; const k0 = b ? b.t.join() + b.mode : ''; const out = f.apply(this, a); grp.position.y += off; const c = S && S.barge; if (c && c.mode === 'out' && c.k === 0 && c.t.join() + c.mode !== k0) { goal = null; pick(c, Math.atan2(c.t[0] - hero.pos.x, c.t[2] - hero.pos.z), t => { c.t = t.map(r2); }); } return out; }; };
  wrap('call'); wrap('request');

  /* ----- every frame, after the barge itself has moved ----- */
  let was = null, bagWas = {}, mode = '', pack = 0, leave = 9, order = false, checked = true; const o = { get pieces() { return on.length; }, get air() { return fly.length; }, get tied() { return !!ties; }, heap, airM: air, kick, on: () => on, kinds: kindOf };
  const copy = q => { const r = {}; for (const k in q) if (q[k] > 0) r[k] = q[k]; return r; };
  tick.push((t, dt) => {
    if (!state.play && !was) { return; } /* title screen: both shapes are drawn once as a speck with no size, so they are on the chip before play */
    for (const m of loads) m.visible = false;
    const b = S && S.barge, live = b && grp.visible; if (!live) { heap.m.visible = air.m.visible = false; if (!b) { was = null; if (state.play) was = {}; } return; }
    if (b !== was) { was = b; bagWas = copy(b.items); mode = b.mode; order = !!b.order; pack = packCount(); goal = null; stopAir(); rebuild(b.items); tie(b.mode === 'back' || (b.mode === 'out' && order), true); kick.y = kick.v = kick.r = kick.w = 0; }
    grp.updateMatrixWorld(); const far = camera.position.distanceTo(grp.position), seen = far < 55, now = packCount();
    /* what changed since the last frame */
    let up = {}, dn = {}, u = 0, d = 0; for (const k in b.items) { const q = b.items[k] - (bagWas[k] || 0); if (q > 0) { up[k] = q; u += q; } } for (const k in bagWas) { const q = bagWas[k] - (b.items[k] || 0); if (q > 0) { dn[k] = q; d += q; } }
    if (u || d) { const packed = pack - now; checked = false; if (fly.length && (fly.length > 14 || (u > 0) !== fly[0].in)) { stopAir(); rebuild(bagWas); } /* a new load on top of one still in the air: that one is put down first */
      if (!seen) { stopAir(); rebuild(b.items); if (b.mode === 'back' || b.order) tie(true, true); }
      else if (u && !d) { if (b.mode === 'out' && b.order) { tie(false); aboard(up, pileAt); } else if (packed >= u || u > 3) aboard(up, packAt); else while (on.length < target(sum(b.items)) && add(share(up, 1)[0], true)); }
      else if (d && !u && !sum(b.items)) { if (mode === 'back' || b.mode === 'home') ashore(dn, pileAt, true); else ashore(dn, packAt, false); }
      else { stopAir(); rebuild(b.items); }
      bagWas = copy(b.items); }
    pack = now; if (!checked && !fly.length) { checked = true; if (on.length !== target(sum(b.items))) rebuild(b.items); }
    if (b.mode !== mode) { if (b.mode === 'back' || (b.mode === 'out' && mode === 'home')) leave = 0; if (b.mode === 'wait' || b.mode === 'home') kick.v -= 1.1; mode = b.mode; }
    /* tied down once everything is aboard, loose again when it is time to unload */
    if (!fly.length && (b.mode === 'back' || (b.mode === 'out' && b.order)) && on.length) tie(true); else if (b.mode === 'wait' && !b.order && ties) tie(false);
    if (ties && tied < 1) { tied = Math.min(1, tied + dt / .45); tight(false); }
    if (job) search();
    /* on the last stretch it makes room if he has walked into its place, or the camera has */
    if (b.mode === 'out' && b.k > .55 && b.k < .985) { if (!job && !goal && (look2 -= dt) < 0) { look2 = .5; const hx = hero.pos.x - b.t[0], hz = hero.pos.z - b.t[2], cx = camera.position.x - b.t[0], cz = camera.position.z - b.t[2]; if (Math.abs(hero.pos.y + 1.1 - b.t[1]) < 3 && hero.grounded && (Math.hypot(hx, hz) < 1.9 || (Math.hypot(cx, cz) < 2.3 && Math.hypot(hx, hz) < 9))) pick(b, Math.atan2(-hx, -hz), t => { goal = t; }); }
      if (goal) { let m = 0; for (let i = 0; i < 3; i++) { const q = (goal[i] - b.t[i]) * Math.min(1, dt * 1.6); b.t[i] += q; m += Math.abs(goal[i] - b.t[i]); } if (m < .03) { b.t = goal.map(r2); goal = null; } } } else if (goal) { b.t = b.t.map(r2); goal = null; }
    /* weight: it dips as pieces land, sinks and strokes once before it goes, settles when it stops */
    leave += dt; const L = leave < 1.9 ? leave / 1.9 : 1, sway = leave < 1.9 ? Math.sin(L * Math.PI) : 0; kick.v += (-90 * kick.y - 9 * kick.v) * dt; kick.y = clamp(kick.y + kick.v * dt, -.16, .16); kick.w += (-70 * kick.r - 7 * kick.w) * dt; kick.r = clamp(kick.r + kick.w * dt, -.09, .09);
    rest = lerp(rest, b.mode === 'wait' || b.mode === 'home' ? -.27 : 0, 1 - Math.exp(-2.4 * dt)); /* it settles low beside him, so he looks down into the crates */ const dip = leave < 1.9 ? -Math.sin(Math.min(1, L * 1.7) * Math.PI) * .2 : 0; off = kick.y + dip + rest; grp.position.y += off; grp.rotation.z += kick.r; grp.rotation.x -= sway * .07;
    if (sway) for (const s of sides) { const w = s.children[0]; if (w) w.rotation.z += Math.sin(L * 6.283) * .42 * sway; }
    grp.updateMatrixWorld(); lie(dt); flyers(dt);
    const show = (used + ties) > 0 && far < 260; heap.m.visible = show; if (show) { heap.m.frustumCulled = true; heap.m.matrix.copy(grp.matrixWorld); heap.m.matrixWorldNeedsUpdate = true; }
  });
  return o;
})();
