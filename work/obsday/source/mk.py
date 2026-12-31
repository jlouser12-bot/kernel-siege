import re
s=open('base118.js',encoding='utf8').read()
def sub(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90]); s=s.replace(a,b)
# --- the house: walls first, then everything else in the order it is laid
sub("  const houseGeo = merge([\n","  const DAY = !!(window.HELD && window.HELD.obsday), HR = H / 15, COLS = 28;\n"+r'''  /* The day he starts it (switch HELD.obsday). Pieces are put in the order they are laid, so a part goes up by showing more of the same shape: nothing is made in play.
     The key of a piece is course x 28 + how far round from the door; last[] are the finishing touches. Walls come first in the shape: while it rises they are left out and wallGeo, single stones, stands in. */
  const inOrder = (list, first, keyOf) => { const g = merge(list), n = list.map(q => (q.index ? q.index.count : q.attributes.position.count) / 3), P = g.attributes.position.array, U = []; let o = 0; const c = V3(), lo = V3(), hi = V3();
    n.forEach((k, i) => { if (i < first) { o += k; return; } lo.set(1e9, 1e9, 1e9); hi.set(-1e9, -1e9, -1e9); for (let v = o * 9; v < (o + k) * 9; v += 3) { lo.min(c.set(P[v], P[v + 1], P[v + 2])); hi.max(c); } const q = keyOf(i, lo, hi); if (typeof q === 'number') U.push({ o, k, q }); else for (let t = 0; t < k; t++) { let x = 0, z = 0; for (let v = 0; v < 3; v++) { x += P[(o + t) * 9 + v * 3]; z += P[(o + t) * 9 + v * 3 + 2]; } U.push({ o: o + t, k: 1, q: q(x, z) }); } o += k; });
    U.sort((a, b) => a.q - b.q); const w = n.slice(0, first).reduce((a, b) => a + b, 0), keys = []; for (const nm of Object.keys(g.attributes)) { const A = g.attributes[nm], a = A.array, s0 = A.itemSize * 3, b = a.slice(); let d = w * s0; for (const u of U) { b.set(a.subarray(u.o * s0, (u.o + u.k) * s0), d); d += u.k * s0; } a.set(b); } let d = w; for (const u of U) { d += u.k; keys.push([u.q, d]); } g.userData.walls = w; g.userData.keys = keys; return g; };
  const upTo = (g, k) => { const K0 = g.userData.keys; let a = 0, b = K0.length; while (a < b) { const m = a + b >> 1; if (K0[m][0] <= k) a = m + 1; else b = m; } return a ? K0[a - 1][1] : g.userData.walls; };
  const round = (x, z) => (Math.atan2(x, z) + 6.2832) % 6.2832;
  /* the wall with a doorway in it: the two columns either side of the door are left out for the first two rows */
  const holed = g => { g = g.toNonIndexed(); const P = g.attributes.position.array, keep = []; for (let t = 0; t < P.length / 9; t++) { let x = 0, y = 0, z = 0; for (let v = 0; v < 3; v++) { x += P[t * 9 + v * 3] / 3; y += P[t * 9 + v * 3 + 1] / 3; z += P[t * 9 + v * 3 + 2] / 3; } if (!(z > 0 && Math.abs(x) < .72 && y < 2.95)) keep.push(t); } const r = new T.BufferGeometry(); for (const nm in g.attributes) { const A = g.attributes[nm], s0 = A.itemSize * 3, b = new Float32Array(keep.length * s0); keep.forEach((t, i) => b.set(A.array.subarray(t * s0, (t + 1) * s0), i * s0)); r.setAttribute(nm, new T.BufferAttribute(b, A.itemSize)); } return r; };
  const LAST = new Set(), last = g => { if (Array.isArray(g)) g.forEach(last); else LAST.add(g); return g; };
  const housePieces = () => {
'''.replace("  const housePieces = () => {\n","")+"  const houseList = [\n")
a="    paint(move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0), grad(stoneA, stoneB, .4, H + 1.5)),\n    paint(move(CYL(R - .28, R - .28, H, 28, 1, true), 0, H / 2 + .4, 0, 0, 0, 0, -1, 1, 1), C('#5b4a63')),\n"
sub(a,"")
foot="    paint(move(rough(CYL(R + .72, R + .9, 3.2, 20), .03, 1.3, 7), 0, -1.2, 0), grad('#6d6470', '#a59ca0', -2.8, .4)),\n"
sub(foot,"    paint(DAY ? holed(move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0)) : move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0), grad(stoneA, stoneB, .4, H + 1.5)),\n    paint(move(CYL(R - .28, R - .28, H, 28, 1, true), 0, H / 2 + .4, 0, 0, 0, 0, -1, 1, 1), C('#5b4a63')),\n"+foot)
door="    paint(move(new T.BoxGeometry(1.5, 2.5, .5), 0, 1.65, R + .08), C('#d8d0cc')), paint(move(new T.BoxGeometry(1.1, 2.2, .52), 0, 1.5, R + .1), woodD), paint(move(new T.BoxGeometry(.05, 2.2, .54), 0, 1.5, R + .1), C('#4a2f30')),\n    paint(move(TOR(.1, .025, 6, 12), .3, 1.5, R + .38), brass, .2), "
sub(door,"    ...(DAY ? [] : ["+door.strip().rstrip(',')+"]), ")
sub("    ...[.9, 2.1].map(y => paint(move(new T.BoxGeometry(.8, .09, .04), -.12, y, R + .38), iron)),\n",r'''    ...(DAY ? [] : [.9, 2.1].map(y => paint(move(new T.BoxGeometry(.8, .09, .04), -.12, y, R + .38), iron))),
    /* with the door that opens: jambs and a lintel, and what can be seen from the step: boards, a rug with a cushion, a lamp, a box with a book on it */
    ...(!DAY ? [] : [...[-1, 1].map(q => paint(move(new T.BoxGeometry(.2, 2.5, .66), q * .65, 1.65, R + .02), C('#d8d0cc'))), paint(move(new T.BoxGeometry(1.5, .3, .66), 0, 2.78, R + .02), C('#d8d0cc')),
      paint(move(CYL(R - .3, R - .3, .04, 24), 0, .42, 0), (v, k) => k.copy(wood).lerp(woodD, (Math.floor((v.x + 4) / .42) % 2) * .55)), paint(move(CYL(1.25, 1.25, .03, 20), 0, .45, 0), (v, k) => k.set(Math.hypot(v.x, v.z) > .95 ? '#f1e6d2' : '#6a4a72')), paint(move(rough(new T.SphereGeometry(.34, 10, 7), .02, 2, 3), 0, .55, -.75, 0, 0, 0, 1.25, .42, .8), C('#c86a52')),
      last(paint(move(CYL(.13, .15, .3, 6), .95, .75, -1.3), C('#ffc05a'), 1.7)), last(paint(move(new T.ConeGeometry(.2, .16, 6), .95, .98, -1.3), dark)), paint(move(CYL(.16, .18, .12, 6), .95, .53, -1.3), dark), paint(move(new T.BoxGeometry(.7, .42, .5), -1.05, .65, -1.5, 0, .5), woodD), paint(move(new T.BoxGeometry(.3, .07, .22), -1.05, .9, -1.5, 0, .8), C('#c9a04e'))]),
''')
sub("    ...stones, ...vine,\n","    ...stones, ...last(vine),\n")
sub("    ...[-1, 1].flatMap(s => [paint(move(new T.BoxGeometry(.05, .05, .5), s * 1.02, 2.75, R + .3), dark)","    ...last([-1, 1].flatMap(s => [paint(move(new T.BoxGeometry(.05, .05, .5), s * 1.02, 2.75, R + .3), dark)")
sub("paint(move(CYL(.13, .13, .04, 6), s * 1.02, 2.4, R + .5), dark)]),","paint(move(CYL(.13, .13, .04, 6), s * 1.02, 2.4, R + .5), dark)])),")
sub("    paint(move(new T.BoxGeometry(.4, .28, .04), 1.15, 1.9, R + .2, 0, .25), brass, .2),\n  ]);\n",r'''    last(paint(move(new T.BoxGeometry(.4, .28, .04), 1.15, 1.9, R + .2, 0, .25), brass, .2)),
  ];
  const TOP = 15 * COLS, FULL = TOP + 60, courseOf = y => (y - .4) / HR; let lastN = 0;
  const houseGeo = !DAY ? merge(houseList) : inOrder(houseList, 2, (i, lo, hi) => { const q = houseList[i]; if (i === 2) return -1; if (LAST.has(q)) return TOP + 34 + 24 * (lastN++ / LAST.size); const cx = (lo.x + hi.x) / 2, cz = (lo.z + hi.z) / 2, ring = Math.hypot(cx, cz) < .6 && hi.x - lo.x > 2; const y = hi.y - lo.y > 1.5 ? hi.y - .9 : lo.y; return clamp(Math.floor(courseOf(y)), 0, 15) * COLS + (ring ? COLS - .5 : round(cx, cz) / 6.2832 * COLS + 1.5); });
  /* --- only while the house rises: a heap of the first stones, the marking string on its pegs, and the wall stone by stone, 30 corners each --- */
  const HEAP = 9, STONE = 30, wallGeo = !DAY ? null : (() => { const tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d8cabb'].map(q => C(q)), out = [], lo = C(stoneA), hi = C(stoneB);
    const slab = p => { const F = [], q = (a, b, c, d) => F.push(...p[a], ...p[b], ...p[c], ...p[a], ...p[c], ...p[d]); /* 0..3 below: outer a, outer b, inner b, inner a; 4..7 the same above */ q(0, 1, 5, 4); q(2, 3, 7, 6); q(4, 5, 6, 7); q(1, 2, 6, 5); q(3, 0, 4, 7); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); return g; };
    for (let i = 0; i < HEAP; i++) { const w = .36, h = .22, d = .24; out.push(paint(slab([[-w, -h, d], [w, -h, d], [w, -h, -d], [-w, -h, -d], [-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]]), tone[i % 4])); }
    const str = []; for (let i = 0; i < 6; i++) { const a = .3 + i * 1.1366, r = R + .66; str.push(paint(move(CYL(.035, .05, 1.5, 5), Math.sin(a) * r, .75, Math.cos(a) * r), woodD)); if (i < 5) { const b = a + 1.1366, n = 4; for (let k = 0; k < n; k++) { const A = lerp(a, b, k / n), B = lerp(a, b, (k + 1) / n), x0 = Math.sin(A) * r, z0 = Math.cos(A) * r, x1 = Math.sin(B) * r, z1 = Math.cos(B) * r; str.push(paint(move(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .035, .035), (x0 + x1) / 2, 1.3, (z0 + z1) / 2, 0, -Math.atan2(z1 - z0, x1 - x0)), C('#fff3df'), .15)); } } }
    const sg = merge(str), sN = sg.attributes.position.count; out.push(sg);
    for (let r = 0; r < 15; r++) for (let c = 0; c < COLS; c++) { const a = c / COLS * 6.2832 + .004, b = (c + 1) / COLS * 6.2832 - .004, y0 = .4 + r * HR, y1 = y0 + HR - .012, gone = r < 5 && (c === 0 || c === COLS - 1), pt = (A, rr, y) => [Math.sin(A) * rr, y, Math.cos(A) * rr], s0 = gone ? 0 : 1, ro = y => wallR(y) + .004; const P = [pt(a, ro(y0), y0), pt(b, ro(y0), y0), pt(b, R - .28, y0), pt(a, R - .28, y0), pt(a, ro(y1), y1), pt(b, ro(y1), y1), pt(b, R - .28, y1), pt(a, R - .28, y1)].map(q => q.map((v, i) => s0 ? v : [0, -1, 0][i])); const t = tone[(r * 5 + c * 3 + (c >> 2)) % 4]; out.push(paint(slab(P), (v, k) => k.copy(lo).lerp(hi, clamp((v.y - .4) / (H + 1.1))).lerp(t, .3))); }
    const g = merge(out); g.userData = { noWeld: true, string: HEAP * STONE, stones: HEAP * STONE + sN, rest: g.attributes.position.array.slice() }; g.computeBoundingSphere(); g.boundingSphere.radius += 3; return g; })();
  /* the door leaf, hung on its left edge */
  const doorGeo = !DAY ? null : merge([paint(move(new T.BoxGeometry(1.08, 2.2, .09), .54, 0, 0), (v, k) => k.copy(woodD).lerp(wood, (Math.floor((v.x + .01) / .27) % 2) * .5)), ...[-.62, .62].map(y => paint(move(new T.BoxGeometry(.82, .09, .13), .43, y, 0), iron)), ...[-1, 1].map(q => paint(move(TOR(.1, .025, 6, 12), .88, 0, q * .08), brass, .2))]);
''')
sub("  const scafGeo = merge([\n","  const scafList = [\n")
sub("paint(move(new T.BoxGeometry(.5, .4, .5), 0, H - 1, R + 1.7, 0, .4), C('#b9b0b4')),\n  ]);\n","paint(move(new T.BoxGeometry(.5, .4, .5), 0, H - 1, R + 1.7, 0, .4), C('#b9b0b4')),\n  ];\n  const scafGeo = !DAY ? merge(scafList) : inOrder(scafList, 0, (i, lo) => i < 6 ? 12 + i * 3 : i < 24 ? Math.max(1, courseOf(lo.y) - 1.4) * COLS + (i % 6) * 4 : i < 39 ? COLS + i : COLS * 6 + i);\n")
sub("paint(move(CYL(R + 1.05, R + .75, .16, 28), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8)),","...(DAY ? [paint(move(CYL(R + 1.05, R + .75, .16, 28, 1, true), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28, 1, true), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8)), paint(move(new T.RingGeometry(R - .02, R + 1.05, 28, 1), 0, H - .67, 0, -Math.PI / 2), C('#b9b0b4')), paint(move(new T.RingGeometry(R + .5, R + .8, 28, 1), 0, H - .83, 0, Math.PI / 2), C('#8f8790'))] : [paint(move(CYL(R + 1.05, R + .75, .16, 28), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8))]), /* rings and not discs: open to the sky from inside */")
sub("...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(2 + i * .5, .2, .5), 0, .3 - i * .2, R + .5 + i * .45), C('#a59ca0'))),","...(DAY ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]).map(i => paint(move(new T.BoxGeometry(2 + i * (DAY ? .22 : .5), DAY ? .6 : .2, .5), 0, (DAY ? .1 : .3) - i * .2, R + .5 + i * .45), C(i % 2 && DAY ? '#b1a8ab' : '#a59ca0'))),")
sub("y: lo + .15, ok: true","y: lo + (DAY ? .75 : .15) /* the ground rises inside the ring: the floor has to lie above it, or grass looks out of the door */, ok: true")
sub("x: at.x + Math.sin(at.yaw) * (R + 1.6), z: at.z + Math.cos(at.yaw) * (R + 1.6), y: at.y,","x: at.x + Math.sin(at.yaw) * (R + 1.6), z: at.z + Math.cos(at.yaw) * (R + 1.6), y: at.y,")
# --- dome in order round from the slot
sub("  const domeGeo = merge([\n    paint(move(new T.SphereGeometry(DR, 30","  const domeList = [\n    paint(move(new T.SphereGeometry(DR, 30")
sub("paint(move(new T.ConeGeometry(.1, .25, 4), .5, DR + .55, -.5, 0, 0, -1.5708), brassD),\n  ]);\n",r'''paint(move(new T.ConeGeometry(.1, .25, 4), .5, DR + .55, -.5, 0, 0, -1.5708), brassD),
  ];
  /* ring first, then shell and ribs round from the slot, the second band, the rails of the slot, the weather arrow */
  const domeGeo = !DAY ? merge(domeList) : inOrder(domeList, 0, (i, lo, hi) => i < 2 ? (x, z) => .3 + round(x, z) : i < 11 ? .3 + round((lo.x + hi.x) / 2, (lo.z + hi.z) / 2) - .1 : i === 11 ? .01 : 6.62 + (i - 12) * .05);
''')
sub("  /* the fork is merged with the house side","""  const mWall = DAY ? mk(wallGeo) : null, mDoor = DAY ? mk(doorGeo) : null; if (DAY) { mDoor.position.set(-.54, 1.5, R + .24); mDoor.castShadow = false; G.add(mWall, mDoor); }
  /* the fork is merged with the house side""")
sub("top: at.y + H + 4 });","top: at.y + H + 4, y0: at.y - 3, y1: at.y + H + 4 }); /* it had no y0 and y1, so the wall never stopped him: he could walk through the house */")
# --- station
sub("""      prompt: () => stage() >= 3 ? 'Look through the long glass'""","""      prompt: () => DAY && (rising() || stage() < 3) ? dayPrompt() : stage() >= 3 ? 'Look through the long glass'""")
sub("      use: () => { if (stage() >= 3) enter();","      use: () => { if (DAY && (rising() || stage() < 3)) return dayUse(); if (stage() >= 3) enter();")
# --- view
sub("  function leave() { if (!view.on) return; view.on = false;","""  function lie() { if (view.on || state.panel) return; view.on = view.up = true; state.panel = 'scope'; document.body.classList.add('scope'); view.fov0 = camera.fov; view.yaw = at.yaw + Math.PI; view.lift = stage() >= 2 ? .72 : 1.3; ui().style.display = 'block'; ui().firstChild.style.display = document.getElementById('scopecap').style.display = 'none'; document.getElementById('scopehelp').textContent = state.pad ? 'Right stick: look around · B: get up' : 'Q / E: look around · W / S: up and down · Esc: get up'; sfx('ui', .7); if (!S.seen.projLie) { S.seen.projLie = 1; Save.dirty = true; toast(stage() >= 2 ? 'The dome turns with you, and the slot shows one strip of sky at a time.' : 'Stone all round, and the whole sky in the middle. Come back when it is dark.', 6000); } }
  function leave() { if (!view.on) return; if (view.up) { view.up = false; ui().firstChild.style.display = document.getElementById('scopecap').style.display = ''; view.yaw = .8; } view.on = false;""")
sub("UI.input = function (inp) { if (!view.on) return i(inp);","UI.input = function (inp) { if (!view.on) return i(inp); if (view.up) { if (inp.b) leave(); return; }")
sub("  const late = () => { if (!view.on) return;","""  const late = () => { if (!view.on) return; if (view.up) { eye.set(at.x, at.y + (stage() >= 2 ? 6.4 : 3.9), at.z); const c = Math.cos(view.lift); camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(eye.x + Math.sin(view.yaw) * c, eye.y + Math.sin(view.lift), eye.z + Math.cos(view.yaw) * c); if (Math.abs(camera.fov - (stage() >= 2 ? 46 : 64)) > .01) { camera.fov = stage() >= 2 ? 46 : 64; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true); return; }""")
# --- tick
sub("    const s = stage(); if (s !== lastS) {","    const s = DAY ? day(t, dt) : stage(); if (s !== lastS) {")
sub("if (lastS >= 0 && s > lastS) { sfx(","if (!DAY && lastS >= 0 && s > lastS) { sfx(")
sub("    if (G.visible !== s > 0) { G.visible = s > 0; solid(s > 0); } if (mHouse.visible !== s > 0) mHouse.visible = s > 0;\n    mScaf.visible = s === 1; mDome.visible = mFork.visible = s >= 2; mTube.visible = s >= 3;\n","    if (!DAY) { if (G.visible !== s > 0) { G.visible = s > 0; solid(s > 0); } if (mHouse.visible !== s > 0) mHouse.visible = s > 0;\n      mScaf.visible = s === 1; mDome.visible = mFork.visible = s >= 2; mTube.visible = s >= 3; }\n")
sub("      const I = ISLES[cur()]; if (I) { const wd","      if (view.up) { view.yaw += clamp(ax, -1, 1) * PROJ.turn * dt * -.0; view.lift = clamp(view.lift - clamp(ay, -1, 1) * dt * .7 * inv + (typeof keys !== 'undefined' ? ((keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0)) * dt * .7 : 0), stage() >= 2 ? .35 : .55, 1.45); }\n      const I = !view.up && ISLES[cur()]; if (I) { const wd")
sub("      if ((view.capT -= dt) <= 0) {","      if (!view.up && (view.capT -= dt) <= 0) {")
sub("const tI = view.on && ISLES[cur()], wantYaw = tI ?","const tI = view.on && !view.up && ISLES[cur()], wantYaw = view.up ? view.yaw - at.yaw : tI ?")
sub("  let inited = false, domeYaw = 0",open('day.js',encoding='utf8').read()+"\n  let inited = false, domeYaw = 0")
sub("return { preview, tris:","return { rising: () => DAY && rising(), day: D, door: () => mDoor, preview, tris:")
sub("add(houseGeo); if (n === 1)","add(houseGeo); if (DAY) add(doorGeo).position.set(-.54, 1.5, R + .24); if (n === 1)")
# the later plot waits until the part before it stands
sub("if (!p || !at || !at.ok) return; if (!cur) { if (taken(p)) return;","if (!p || !at || !at.ok) return; if (!cur) { if (taken(p) || p.id === 'observatory' && projects.rising()) return;")
s=s.replace('const LAST = new Set(), last = g =>','const LAST = new Set(), last = g =>')
open('projects.js','w',encoding='utf8').write(s)
