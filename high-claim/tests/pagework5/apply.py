#!/usr/bin/env python3
"""pagework5: less work per picture on sky 5, same picture. Usage: python3 apply.py <game folder> [--check]
Each swap must be found exactly once, or nothing at all is written. Built on build 131."""
import sys, os
S = [
# 1. see-through two-sided strips were drawn twice, with a full material set-up each time (post.js already mends every one that can be culled; these three cannot be)
('streams.js', "const ribMat = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, opacity: .72, depthWrite: false, fog: false, side: T.DoubleSide });",
 "const ribMat = new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, opacity: .72, depthWrite: false, fog: false, side: T.DoubleSide, forceSinglePass: (window.HELD || {}).trim5 !== 0 });"),
('roads.js', "streaks = new T.InstancedMesh(chev, new T.MeshBasicMaterial({ color: '#3c4a7c', vertexColors: true, transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide }), NS);",
 "streaks = new T.InstancedMesh(chev, new T.MeshBasicMaterial({ color: '#3c4a7c', vertexColors: true, transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide, forceSinglePass: (window.HELD || {}).trim5 !== 0 }), NS);"),
('frostroads.js', "const lightMat = op => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, fog: false, side: T.DoubleSide });",
 "const lightMat = op => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, fog: false, side: T.DoubleSide, forceSinglePass: (window.HELD || {}).trim5 !== 0 });"),
# 2. the mirrors' beams were drawn also when they were out of view
('frost.js', "lit); m.beam.frustumCulled = false; grp.add(m.beam);",
 "lit); if ((window.HELD || {}).trim5 === 0) m.beam.frustumCulled = false; else m.beam.userData.keep = true; /* out of view: not drawn */ grp.add(m.beam);"),
# 3. the seven rings on each hub post are one shape; a ring not yet earned is left out of its list
('frost.js', "m.rotation.y = ang + 1.5708; grp.add(m); return { fn, m }; });\n      tick.push(() => { if (!S) return; for (const a of ms) a.m.visible = !!a.fn(); });",
 """m.rotation.y = ang + 1.5708; if (!TR) grp.add(m); return { fn, m }; });
      if (!TR) tick.push(() => { if (!S) return; for (const a of ms) a.m.visible = !!a.fn(); });
      else { const g = merge(ms.map(a => { a.m.updateMatrix(); return a.m.geometry.clone().applyMatrix4(a.m.matrix); })), nv = g.attributes.position.count, per = nv / ms.length, ix = new Uint16Array(nv), one = new T.Mesh(g, MAT.prop); for (let i = 0; i < nv; i++) ix[i] = i; g.setIndex(new T.BufferAttribute(ix, 1)); g.userData.noWeld = 1; g.computeBoundingSphere(); one.userData.noJoin = 1; grp.add(one); let was = (1 << ms.length) - 1, wait = 0, who = null;
        tick.push(() => { if (!S || (who === S && wait-- > 0)) return; who = S; wait = 7; let now = 0; for (let k = 0; k < ms.length; k++) if (ms[k].fn()) now |= 1 << k; if (now === was) return; was = now; let n = 0; for (let k = 0; k < ms.length; k++) if (now >> k & 1) for (let i = 0; i < per; i++) ix[n++] = k * per + i; g.setDrawRange(0, n); g.index.needsUpdate = true; one.visible = n > 0; }); }"""),
('frost.js', "  { const post = (lx, lz, ang, name, marks, text) => {", "  const TR = (window.HELD || {}).trim5 !== 0;\n  { const post = (lx, lz, ang, name, marks, text) => {"),
# 4. rocks standing still keep the size they have
('game.js', "    n.grow = Math.min(1, n.grow + dt * 1.5); n.shake = Math.max(0, n.shake - dt * 5);\n",
 "    if (n.grow === 1 && n.shake === 0 && n.hpK === n.hp && n.szK === n.size && n.mesh.scale.x === n.kK && n.mesh.scale.y === n.kK) continue; /* nothing about it changed */\n    n.grow = Math.min(1, n.grow + dt * 1.5); n.shake = Math.max(0, n.shake - dt * 5);\n"),
('game.js', "    n.mesh.scale.set(k, k * (1 - n.shake * .08), k);\n", "    n.mesh.scale.set(k, k * (1 - n.shake * .08), k); n.hpK = n.hp; n.szK = n.size; n.kK = k;\n"),
# 5. which sky he is in: islands too far away to count are passed over before the costly sums
('moods.js', "dz = p.z - I.z, d = Math.max(0, Math.sqrt(dx * dx + dy * dy + dz * dz) - I.R),", "dz = p.z - I.z, q = dx * dx + dy * dy + dz * dz, far = I.R + SIG * 3.04; if (q > far * far) continue; const d = Math.max(0, Math.sqrt(q) - I.R),"),
# 6. the X button: of about 500 places only those near him are asked each picture; the short list is made anew every 10 pictures, after 2 m, and when a place is added
('bestx.js', "let close = false; goal();\n    for (const s of stations) {",
 "let close = false; goal();\n    if (T5 && (nearN-- <= 0 || nearL !== stations.length || (p.x - nearX) ** 2 + (p.z - nearZ) ** 2 > 4)) { nearN = 9; nearL = stations.length; nearX = p.x; nearZ = p.z; nearS.length = 0; for (const s of stations) { const q = s.r + 7.7, dx = s.x - p.x, dz = s.z - p.z; if (LOW[s.id] || !(dx > q || dx < -q || dz > q || dz < -q)) nearS.push(s); } }\n    for (const s of T5 ? nearS : stations) {"),
('bestx.js', "  let goalAt = '', goalN = 0; const goal = () =>", "  const T5 = HELD.trim5 !== 0, nearS = []; let nearN = 0, nearL = -1, nearX = 1e9, nearZ = 1e9;\n  let goalAt = '', goalN = 0; const goal = () =>"),
# 7. the "At base" box: its words were written anew every picture and then found to be the same
('qol.js', "  const calmBase = () => { const e = $('base'); if (e.hidden) return; if (cSave !== S) { cSave = S; cSeen = null; cAt = {}; }\n    for (const k in ITEMS) { const n = S.stock[k] || 0; if (cSeen && n > (cSeen[k] || 0) + 1) cAt[k] = S.playtime; } cSeen = { ...S.stock };",
 "  const T5 = (window.HELD || {}).trim5 !== 0, KEYS5 = Object.keys(ITEMS); let cWait = 0, cLast = null;\n  const calmBase = () => { const e = $('base'); if (e.hidden) { cWait = 0; return; } if (cSave !== S) { cSave = S; cSeen = null; cAt = {}; cWait = 0; }\n    if (T5) { const st = S.stock; let moved = !cSeen; if (!cSeen) cSeen = { ...st }; else for (const k of KEYS5) { const n = st[k] || 0, w = cSeen[k] || 0; if (n !== w) { if (n > w + 1) cAt[k] = S.playtime; cSeen[k] = n; moved = true; } } if (!moved && cLast === last && e.firstChild === calmBox && cWait-- > 0) return; cWait = 14; cLast = last; }\n    else { for (const k in ITEMS) { const n = S.stock[k] || 0; if (cSeen && n > (cSeen[k] || 0) + 1) cAt[k] = S.playtime; } cSeen = { ...S.stock }; }"),
# 8. the ground under a place: islands out of reach are told apart from a plain list of numbers
('world.js', "function groundAt(x, z, feet) { let b = -1e4; for (const i of islands) { if (Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const h",
 "let isleN = null; const isleNums = () => { isleN = new Float64Array(islands.length * 3); islands.forEach((i, k) => { isleN[k * 3] = i.x; isleN[k * 3 + 1] = i.z; isleN[k * 3 + 2] = i.R * 1.3; }); }; /* islands may bob but never move sideways; a new one makes the list anew */\nfunction groundAt(x, z, feet) { let b = -1e4; if (isleN === null || isleN.length !== islands.length * 3) isleNums(); for (let k = 0, j = 0, N = isleN; j < N.length; k++, j += 3) { const r = N[j + 2], ex = x - N[j], ez = z - N[j + 1]; if (ex > r || ex < -r || ez > r || ez < -r) continue; const i = islands[k], h"),
]
root = sys.argv[1]; T = {}; bad = 0
for f, a, b in S:
    p = os.path.join(root, f)
    if f not in T: T[f] = open(p, encoding='utf-8').read()
    n = T[f].count(a)
    if n != 1: print('NOT FOUND ONCE', f, n, a[:80]); bad += 1; continue
    T[f] = T[f].replace(a, b)
if bad: sys.exit('nothing written')
if '--check' in sys.argv: print('all', len(S), 'swaps fit'); sys.exit()
for f in T: open(os.path.join(root, f), 'w', encoding='utf-8').write(T[f])
print('done:', len(S), 'swaps in', ', '.join(T))
