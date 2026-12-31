'use strict';
 










const roost = (() => {
  if (!(window.HELD && HELD.roost) || typeof griffin === 'undefined' || !griffin.moveHome) return null;
  const ROOST = { curl: .7,
    spots: [[-3.6, .6], [-3.1, 3.3], [-4.6, -2.6], [-12, 15.6]],  
    face: [6.6, -2.2],        
    near: 24, away: 46,       
    day: { wait: 70, rest: [38, 60], gap: 170 }, night: { wait: 38, flies: 110 },  
  };
  const TAU = Math.PI * 2, wood = C('#9a6547'), woodL = C('#c3936a'), woodD = C('#6b4438'), rope = C('#d8bd8a'), brass = C('#e6ac4c'), stone = C('#8b8398'), stoneL = C('#b9b0bd'), stoneD = C('#5d556c'), moss = C('#5f9a4c'), mossL = C('#9cc257'), fleece = C('#fbf1de'), red = C('#e0453f'), cream = C('#fff3dc'), dusk = C('#5d4a6e');
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, R_ = (a, b) => a + (b - a) * rnd();
  const tube = (pts, r, seg = 12, rad = 6, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed, 'catmullrom', .5), seg, r, rad, closed);
  const rod = (a, b, h, n, ...m) => move(new T.CylinderGeometry(a, b, h, n, 1), ...m), ring = (R, r, a, b, ...m) => move(new T.TorusGeometry(R, r, a, b), ...m), ball = (d, ...m) => { const k = m[6] ?? 1; return move(d < 2 && k < .13 ? new T.SphereGeometry(1, 7, 4) : new T.IcosahedronGeometry(1, d), ...m); }, plank = (w, h, d, ...m) => move(new T.BoxGeometry(w, h, d), ...m), box = (w, h, d, r, ...m) => move(new T.RoundedBoxGeometry(w, h, d, 1, r), ...m);
  const lathe = (pts, n = 18) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n);
  const grain = (a, b, k = 7) => (v, c) => c.copy(a).lerp(b, .5 + .5 * Math.sin(v.y * k + Math.atan2(v.z, v.x) * 3 + v.x * 2.3));
  const logTo = (a, b, r0, r1, n = 9) => { const d = V3().subVectors(b, a), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, n, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.multiplyScalar(1 / L))); return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };

   
  const DECK = 1.5, ROCK = .74, NR = [0, .56, .92, 1.34, 1.62], TOP = [0, ROCK + .16, ROCK + .16, DECK + .16, DECK + .16];
  const parts = [];  
  const add = (on, ...g) => { for (const q of g) parts.push([on, q]); };
  const from = a => k => k.step >= a, only = (a, b) => k => k.step >= a && k.step <= b;
   
  { const lump = (seed, x, y, z, sx, sy, sz, top) => { const g = rough(rough(new T.IcosahedronGeometry(1, top < 9 ? 7 : 3), .17, 1.3, seed), .055, 4.2, seed * 3); move(g, x, y, z, 0, seed, 0, sx, sy, sz); const p = g.attributes.position; if (top) for (let i = 0; i < p.count; i++) { const yy = p.getY(i); if (yy > top) p.setY(i, top + (yy - top) * .1); else if (top < 9) { const q = yy * 5.2 + noise(p.getX(i) * 1.4, seed, p.getZ(i) * 1.4) * 1.6, st = (q - Math.floor(q)), k = 1 + .085 * (smooth(.0, .3, st) - smooth(.75, 1, st)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
      { const N = g.attributes.normal.array.slice(); g.computeVertexNormals(); const F = g.attributes.normal.array; for (let i = 0; i < F.length; i += 3) { const x = F[i] * 1.3 + N[i], y = F[i + 1] * 1.3 + N[i + 1], z = F[i + 2] * 1.3 + N[i + 2], l = Math.hypot(x, y, z) || 1; F[i] = x / l; F[i + 1] = y / l; F[i + 2] = z / l; } }  
      { const keep = []; for (let i = 0; i < p.count; i += 3) if (Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) > -.22) keep.push(i, i + 1, i + 2); for (const k in g.attributes) { const A = g.attributes[k], n = A.itemSize, out = new Float32Array(keep.length * n); keep.forEach((v, j) => { for (let c = 0; c < n; c++) out[j * n + c] = A.array[v * n + c]; }); g.setAttribute(k, new T.BufferAttribute(out, n)); } }  
      return paint(g, (v, c) => { const h = clamp(v.y / ROCK); c.copy(stoneD).lerp(stone, smooth(-.1, .5, h)).lerp(stoneL, smooth(.55, 1, h) * .75); { const q = v.y * 5.2 + noise(v.x * 1.4, seed, v.z * 1.4) * 1.6, st = q - Math.floor(q); c.multiplyScalar(1 - .34 * smooth(.2, 0, Math.abs(st - .95)) * smooth(1.02, .85, h)); } return c; }); };
    const rk = from(1); rk.rock = 1; add(rk, lump(3, 0, .05, 0, 1.92, .92, 1.72, ROCK), lump(8, -1.45, .1, -.75, .82, .82, .78, 9), lump(12, 1.5, -.05, -.6, .72, .62, .8, 9), lump(17, -1.25, -.12, 1.05, .6, .5, .52, 9)); 
    for (const [x, z, s, a] of [[.12, 2.02, .4, .2], [.5, 2.62, .34, 1.1]]) add(from(1), paint(move(rough(new T.IcosahedronGeometry(1, 2), .12, 1.4, x * 9), x, .06, z, 0, a, 0, s, .16, s * .84), (v, c) => c.copy(stone).lerp(stoneL, smooth(0, .2, v.y))));  
  }
   
  const weave = (R, r, y, rows, waves, thick, ends) => { const out = [paint(lathe([[.001, y + .015], [R * .6, y + .03], [R * .93, y + r * .9], [R, y + r * 1.3]], 22), (v, c) => c.copy(woodD).multiplyScalar(.8))];
    for (let j = 0; j < rows; j++) { const u = j / (rows - 1), a = lerp(-1.25, 2.05, u), rr = R + Math.cos(a) * r, yy = y + r * .95 + Math.sin(a) * r * .95, pts = [], N = waves * 2; for (let i = 0; i < N; i++) { const th = i / N * TAU + j * .37, s = (i % 2 ? 1 : -1) * thick * .62; pts.push(V3(Math.cos(th) * (rr + s * Math.cos(a)), yy + s * Math.sin(a) + R_(-.02, .02), Math.sin(th) * (rr + s * Math.cos(a)))); }
      const col = [wood, woodL, woodD, C('#b07a50')][j % 4]; out.push(paint(tube(pts, thick * R_(.9, 1.15), N * 2, 4, true), (v, c) => c.copy(col).multiplyScalar(.86 + .2 * Math.sin(Math.atan2(v.z, v.x) * 7 + j)))); }
    for (let i = 0; i < ends; i++) { const th = i / ends * TAU + R_(0, .3), L = R_(.28, .5) * Math.sqrt(R), tilt = R_(-.2, .75), q = V3(Math.cos(th) * (R + r * .5), y + r * R_(.7, 1.7), Math.sin(th) * (R + r * .5)), t2 = th + 1.1 * (i % 2 ? 1 : -1); out.push(paint(logTo(q, V3(q.x + Math.cos(t2) * L, q.y + tilt * L * .7, q.z + Math.sin(t2) * L), thick * .55, thick * .18, 5), i % 3 ? wood : woodL)); }
    return out; };
  const featherG = (len, w, tip, root, x, y, z, rx, ry, rz) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w * .7, len * .25, w * .5, len * .72); s.quadraticCurveTo(w * .3, len * .95, 0, len); s.quadraticCurveTo(-w * .3, len * .95, -w * .5, len * .72); s.quadraticCurveTo(-w * .7, len * .25, 0, 0); const g = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false, curveSegments: 4 }); return move(paint(g, (v, c) => c.copy(root).lerp(tip, smooth(.62, .7, v.y / len))), x, y, z, rx, ry, rz); };
  const bed = (R, y, n, big) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 2) * .2, r = R * (i % 2 ? .74 : .5); out.push(paint(ball(1, Math.cos(a) * r, y + .03, Math.sin(a) * r, i, i * 2, 0, .24 * big, .1 * big, .2 * big), (v, c) => c.copy(fleece).multiplyScalar(.9 + .12 * Math.sin(i * 2.1)))); } out.push(paint(ball(2, 0, y - .015, 0, 0, 0, 0, R * .8, .07, R * .8), fleece)); return out; };
  const scrap = (R, y, a, s) => { const g = new T.BoxGeometry(.24, .028, .92, 2, 1, 14), p = g.attributes.position, L = s; for (let i = 0; i < p.count; i++) { const u = p.getZ(i) / .92 + .5, w = p.getX(i); p.setXYZ(i, w * (1 + .25 * Math.sin(u * 7)) + .05 * Math.sin(u * 9), p.getY(i) + .05 * Math.sin(u * 11 + w * 9) + (u < .55 ? .1 * smooth(0, .55, u) : .1 - .7 * (u - .55) ** 2 * 2.4), (u - .5) * .92 - (u > .7 ? (u - .7) * .5 : 0)); } g.computeVertexNormals(); return paint(move(g, Math.cos(a) * R, y, Math.sin(a) * R, 0, Math.PI / 2 - a, 0, L), (v, c) => c.copy(red)); };  
  add(only(1, 1), ...weave(NR[1], .13, ROCK - .04, 6, 7, .042, 12), ...bed(.42, ROCK + .1, 7, .8), scrap(.6, ROCK + .3, .62, .7));
  add(only(2, 2), ...weave(NR[2], .17, ROCK - .05, 7, 9, .05, 18), scrap(.94, ROCK + .37, .62, .85));
  add(k => k.step === 2 && k.bed, ...bed(.78, ROCK + .11, 12, 1.05), ...[0, 1, 2, 3, 4].map(i => featherG(.36, .12, dusk, cream, Math.cos(i * 1.26 + .4) * .86, ROCK + .22, Math.sin(i * 1.26 + .4) * .86, -.6, -i * 1.26, .7)));
  add(k => k.step === 2 && !k.bed, ...bed(.62, ROCK + .08, 8, .85));
   
  { const bark = grain(woodD, wood, 6), A = V3(.98, .2, -1.05), B_ = V3(1.12, 1.35, -1.12), D = V3(.7, 2.1, -.98); add(only(2, 2), paint(tube([A, V3(1.12, .8, -1.16), B_, V3(.98, 1.8, -1.06), D], .085, 12, 8), bark), paint(tube([V3(1.1, 1.3, -1.12), V3(1.4, 1.62, -1.1), V3(1.52, 2.0, -1.0)], .055, 6, 7), bark), paint(ball(1, 1.52, 2.0, -1.0, 0, 0, 0, .056), woodL), paint(logTo(V3(-.12, 2.1, -.92), V3(1.36, 2.14, -1.02), .07, .058, 9), grain(wood, woodL)), ...[-.08, 1.32].map(x => paint(ball(1, x, 2.12, x < 0 ? -.92 : -1.02, 0, 0, 0, .075), woodL)), ...[0, 1, 2].map(i => paint(ring(.092, .02, 3, 8, .66 + i * .05, 2.115, -.97, 0, Math.PI / 2, .1), rope)), ...[[1.55, 2.05, 0], [1.5, 1.9, 2], [.4, 1.2, 4]].slice(0, 2).map(([x, y, i]) => paint(move(new T.IcosahedronGeometry(1, 1), x + .06, y + .05, -.98, .5, i, .4, .13, .025, .07), mossL))); }
   
  { const P5 = [.62, 1.88, 3.14 + .06, 4.42, 5.66].map(a => [Math.sin(a) * 1.72, Math.cos(a) * 1.62]), bark = grain(woodD, wood, 5);
    P5.forEach(([x, z], i) => { const tall = i === 1 || i === 3 ? .52 : i === 2 ? .3 : .1, a = V3(x * 1.1, -.7, z * 1.1), b = V3(x, DECK + tall, z); add(from(3), paint(logTo(a, b, .135, .105, 10), bark), paint(ball(1, b.x, b.y, b.z, 0, 0, 0, .112, .06, .112), woodL), ...[0, 1, 2].map(j => { const q = V3().lerpVectors(a, b, (DECK - .1 + j * .052 + .7) / (DECK + tall + .7)); return paint(ring(.124, .024, 3, 8, q.x, q.y, q.z, Math.PI / 2), rope); })); });
    P5.forEach(([x, z], i) => { const [u, w] = P5[(i + 1) % 5], e = V3(u - x, 0, w - z).normalize().multiplyScalar(.2); add(from(3), paint(logTo(V3(x - e.x, DECK - .07 + (i % 2) * .05, z - e.z), V3(u + e.x, DECK - .07 + (i % 2) * .05, w + e.z), .088, .078, 8), grain(wood, woodL))); });
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .39, h = Math.sqrt(Math.max(.1, 1.78 ** 2 - x * x)); add(from(3), paint(plank(.34, .07, h * 1.86, x, DECK, R_(-.05, .05), 0, R_(-.02, .02), 0), (v, c) => c.copy(i % 2 ? wood : C('#a8714c')).lerp(woodD, .25 * (.5 + .5 * Math.sin(v.z * 5 + i * 2))))); }
    add(only(3, 3), ...weave(NR[3], .2, DECK + .02, 8, 11, .06, 22), scrap(1.38, DECK + .5, 1.05, 1.2)); add(k => k.step === 3, ...bed(1.12, DECK + .13, 14, 1.3));
    add(from(4), ...weave(NR[4], .23, DECK + .02, 9, 12, .068, 24), scrap(1.68, DECK + .57, 1.05, 1.3)); add(from(4), ...bed(1.36, DECK + .14, 16, 1.55));
    add(k => k.step >= 3 && k.bed, ...[...Array(8)].map((_, i) => { const a = i * .785 + .3, r = 1.5; return featherG(.5, .16, dusk, cream, Math.cos(a) * r, DECK + .36, Math.sin(a) * r, -.7, -a, .75); }));
     
    const SR = 1.98, a0 = Math.PI - 1.12, a1 = Math.PI + 1.12, at = (u, y, off = 0) => { const a = lerp(a0, a1, u); return V3(Math.sin(a) * (SR + off), y, Math.cos(a) * (SR + off) * .96); }, H = u => DECK + 1.18 + .3 * Math.sin(u * Math.PI), NS = 9;
    for (let i = 0; i < NS; i++) { const u = i / (NS - 1), b = at(u, H(u) + (i % 2 ? .06 : .2), .05); add(from(3), paint(logTo(at(u, DECK - .28), b, .052, .042, 7), grain(woodD, wood)), paint(ball(1, b.x, b.y + .02, b.z, 0, 0, 0, .062, .085, .062), i % 2 ? woodL : brass)); }
    for (let j = 0; j < 9; j++) { const pts = []; for (let i = 0; i <= (NS - 1) * 2; i++) { const u = i / ((NS - 1) * 2), y = lerp(DECK + .12, H(u) - .08, j / 8), s = i % 2 ? 0 : ((i / 2 + j) % 2 ? 1 : -1) * .072; pts.push(at(u, y, s)); } const col = j === 4 || j === 5 ? C('#e9cfa0') : j % 2 ? woodL : wood; add(from(3), paint(tube(pts, .054, 24, 4), (v, c) => c.copy(col).multiplyScalar(.9 + .16 * Math.sin(v.x * 9 + v.z * 7 + j)))); }
    { const pts = [...Array(9)].map((_, i) => at(i / 8, H(i / 8) + .02)); add(from(3), paint(tube(pts, .062, 20, 7), grain(wood, woodL)), ...[0, 8].map(i => paint(ball(1, pts[i].x, pts[i].y, pts[i].z, 0, 0, 0, .085), woodL))); }
     
    for (const [u, L] of [[.3, .5], [.42, .38], [.58, .38], [.7, .5]]) { const q = at(u, H(u) - .06, -.13), a = lerp(a0, a1, u); add(from(3), featherG(L, .17, dusk, cream, q.x, q.y, q.z, Math.PI - .12, 0, 0).applyMatrix4(new T.Matrix4().makeTranslation(-q.x, -q.y, -q.z)).applyMatrix4(new T.Matrix4().makeRotationY(a + Math.PI)).applyMatrix4(new T.Matrix4().makeTranslation(q.x, q.y, q.z)), paint(ball(1, q.x, q.y, q.z, 0, 0, 0, .035), brass)); } }
   
  const BEAM = [V3(1.0, DECK - .12, .8), V3(1.66, DECK + .02, 1.62), V3(2.2, DECK + .2, 2.42), V3(2.62, DECK + .42, 3.2)], beamC = new T.CatmullRomCurve3(BEAM);
  { const bark = (v, c) => { const k = Math.sin(v.x * 4 - v.z * 3 + v.y * 9), top = smooth(.3, 1, clamp((v.y - (DECK - .1)) / .7)); return c.copy(wood).lerp(woodL, .35 + .3 * k + .2 * top); }; const tp = BEAM[3]; add(from(4), paint(tube(BEAM, .165, 14, 11), bark), paint(ball(2, tp.x, tp.y, tp.z, 0, 0, 0, .168), woodL), paint(tube([V3(2.3, DECK + .26, 2.6), V3(2.02, DECK + .52, 2.86), V3(1.98, DECK + .78, 2.98)], .06, 6, 7), bark), paint(ball(1, 1.98, DECK + .78, 2.98, 0, 0, 0, .062), woodL));
    for (const u of [.6, .635, .67, .82, .855]) { const q = beamC.getPointAt(u), t = beamC.getTangentAt(u), g = new T.TorusGeometry(.176, .03, 5, 12); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 0, 1), t)); add(from(4), paint(g.translate(q.x, q.y, q.z), rope)); }  
    const s = beamC.getPointAt(.72); for (const k of [-1, 1]) add(from(4), paint(logTo(V3(s.x + k * .62, -.7, s.z - k * .3 + .1), V3(s.x - k * .16, s.y + .16, s.z + k * .08), .105, .075, 9), grain(woodD, wood))); add(from(4), ...[0, 1].map(i => paint(ring(.15, .026, 3, 8, s.x, s.y - .2 - i * .055, s.z, Math.PI / 2, 0, 0, 1.15, .9, 1), rope))); }
   
  const HANG = V3(-2.02, 3.5, 1.2);
  add(k => k.lamp, paint(tube([V3(-1.62, -.5, 1.02), V3(-1.62, 1.4, 1.0), V3(-1.56, 2.9, .94), V3(-1.7, 3.6, 1.02), V3(-2.02, 3.68, 1.2)], .072, 16, 8), grain(woodD, wood, 5)), paint(ball(1, -2.02, 3.68, 1.2, 0, 0, 0, .085), brass), ...[0, 1, 2].map(i => paint(ring(.09, .02, 3, 8, -1.6, 1.62 + i * .045, 1.0, Math.PI / 2), rope)), paint(ring(.05, .012, 4, 9, HANG.x, HANG.y + .07, HANG.z), brass));
   
  const ST_ = V3(-1.72, 0, 2.5), STY = .98, STA = .62;  
  { const tp = []; for (const k of [-1, 1]) { for (const s of [-1, 1]) tp.push(paint(logTo(V3(k * .5, -.35, s * .36), V3(k * .42, STY, s * .03), .058, .045, 7), grain(woodD, wood))); tp.push(paint(logTo(V3(k * .47, .34, -.27), V3(k * .47, .34, .27), .032, .032, 6), wood)); } tp.push(paint(logTo(V3(-.62, STY + .04, 0), V3(.62, STY + .04, 0), .085, .085, 10), grain(wood, woodL)), ...[-1, 1].map(k => paint(ball(1, k * .63, STY + .04, 0, 0, 0, 0, .09), brass)), ...[-1, 1].map(k => paint(ring(.1, .02, 3, 8, k * .42, STY + .02, 0, 0, Math.PI / 2), rope))); add(from(3), ...tp.map(g => move(g, ST_.x, 0, ST_.z, 0, STA, 0))); }
   
  add(k => k.larder, ...[paint(box(.56, .36, .4, .03, 0, .2, 0), C('#8a5a3a')), paint(box(.62, .07, .46, .025, 0, .41, 0), woodD), ...[-1, 1].map(k => paint(box(.045, .4, .43, .012, k * .19, .21, 0), brass)), paint(ball(1, .46, .07, .12, 1, 2, 0, .1, .08, .09), C('#f09a55')), paint(ball(1, .5, .06, -.1, 2, 1, 0, .075, .065, .075), C('#cfd6e6'))].map(g => move(g, 1.14, -.05, 2.12, 0, .5, 0)));
   
  const rockAt = (() => { const P = parts.filter(p => p[0].rock).map(p => p[1].attributes.position); return (x, z) => { let b = 0; for (const p of P) for (let i = 0; i < p.count; i += 3) { const x0 = p.getX(i), z0 = p.getZ(i), x1 = p.getX(i + 1) - x0, z1 = p.getZ(i + 1) - z0, x2 = p.getX(i + 2) - x0, z2 = p.getZ(i + 2) - z0, D = x1 * z2 - x2 * z1; if (Math.abs(D) < 1e-7) continue; const u = ((x - x0) * z2 - x2 * (z - z0)) / D, w = (x1 * (z - z0) - (x - x0) * z1) / D; if (u < 0 || w < 0 || u + w > 1) continue; b = Math.max(b, p.getY(i) + u * (p.getY(i + 1) - p.getY(i)) + w * (p.getY(i + 2) - p.getY(i))); } return b; }; })();
  for (const [a, R, n] of [[1.3, 1.62, 6], [2.5, 1.4, 6], [3.5, 1.35, 5], [-1.35, 1.6, 6]]) for (let i = 0; i < n; i++) { const b = a + (i ? Math.cos(i * 2.2) * .085 : 0), q = R + (i ? Math.sin(i * 2.2) * .13 : 0), x = Math.sin(b) * q, z = Math.cos(b) * q * .9, y0 = rockAt(x, z), s = i ? R_(.11, .17) : .24; if (y0 > .1) add(from(1), paint(move(rough(new T.IcosahedronGeometry(1, 1), .2, 2.6, i + a * 7), x, y0 - s * .1, z, 0, i, 0, s, s * .38, s * .9), (v, c) => c.copy(moss).multiplyScalar(.62).lerp(mossL, smooth(y0, y0 + s * .5, v.y) * .5))); }  
  const FIND = [  
    ['shell', () => 1, () => [paint(move(new T.SphereGeometry(1, 14, 7, 0, TAU, 0, 1.5), 0, .1, 0, 2.75, 0, .25, .13, .16, .13), (v, c) => c.copy(C('#e6d8c0')).lerp(C('#5a3826'), Math.sin(v.x * 60) * Math.sin(v.y * 55 + 1) * Math.sin(v.z * 50) > .3 ? .8 : 0))]],  
    ['moult', g => (g.stage | 0) > 0, () => [featherG(.42, .15, dusk, cream, 0, .02, .1, -1.35, .4, 0)]],                                                                    
    ['gear', g => (g.dug | 0) >= 3, () => [paint(ring(.09, .032, 5, 12, 0, .045, 0, Math.PI / 2), brass), ...[...Array(6)].map((_, i) => paint(plank(.05, .05, .05, Math.cos(i * 1.047) * .135, .045, Math.sin(i * 1.047) * .135, 0, -i * 1.047, 0), brass)), paint(rod(.03, .03, .05, 8, 0, .045, 0), woodD)]],  
    ['crumb', g => (g.meals | 0) >= 10, () => [paint(move(rough(new T.IcosahedronGeometry(1, 2), .22, 1.5, 6), 0, .08, 0, .3, 1, 0, .12, .1, .11), (v, c) => c.copy(C('#e08a4e')).lerp(C('#7a4632'), v.x > .05 ? .75 : 0))]],  
    ['bell', () => !!(S.seen && S.seen.collar), () => [paint(lathe([[.09, .02], [.1, 0], [.11, .01], [.075, .06], [.06, .15], [.03, .185], [.001, .19]], 12), brass), paint(ring(.03, .01, 4, 8, 0, .205, 0), brass)]],   
    ['ice', () => !!(S.seen && (S.seen.frostw3 || S.seen.frostl3 || S.seen.frostn3)), () => [[0, .24, 0, .05], [.075, .15, .5, .04], [-.06, .17, -.45, .04]].map(([x, h, t, r]) => paint(move(new T.CylinderGeometry(.001, r, h, 6), x, h * .42, 0, 0, x * 9, -t * .5), (v, c) => c.set('#c9ecff').lerp(C('#7fb6e8'), smooth(.12, 0, v.y)), .12))],  
    ['stones', g => (g.stage | 0) > 1 && !!(g.told && g.told.p_two), () => [[0, .05, .11], [.01, .12, .085], [-.01, .175, .06]].map(([x, y, r]) => paint(ball(1, x, y, 0, 0, y * 20, 0, r, .04, r * .85), stoneL))],                 
  ];
  FIND.forEach(([k, , mk], i) => { const a = (i - 3) * .225 + .02, x = Math.sin(a) * 1.46, z = Math.cos(a) * 1.3, e = .07, up = V3(rockAt(x - e, z) - rockAt(x + e, z), e * 2, rockAt(x, z - e) - rockAt(x, z + e)).normalize(), Q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), up).multiply(new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), i * .9)), y = (rockAt(x, z) + rockAt(x + e, z) + rockAt(x - e, z) + rockAt(x, z + e) + rockAt(x, z - e)) / 5;  
    const g = mk(); let low = 9; for (const q of g) { q.computeBoundingBox(); low = Math.min(low, q.boundingBox.min.y); } add(q => q.finds.includes(k), ...g.map(q => q.translate(0, -low - .012, 0).scale(1.15, 1.15, 1.15).applyQuaternion(Q).translate(x, y, z))); });

   
  const whole = merge(parts.map(p => p[1])), spans = []; { let at = 0; for (const [on, g] of parts) { const n = g.attributes.position.count; spans.push([on, at, n]); at += n; } } if (typeof weld === 'function') weld(whole); if (!whole.index) whole.setIndex([...Array(whole.attributes.position.count).keys()]); const allIdx = whole.index.array.slice(); whole.userData.noWeld = 1; whole.boundingSphere = new T.Sphere(V3(.2, 1.7, .5), 4.4); whole.index.setUsage && whole.index.setUsage(T.DynamicDrawUsage);
  if (window.ROOST_DEBUG) for (const [on, , n] of spans) console.log(n / 3, String(on).slice(0, 60));
  parts.length = 0;
  const grp = new T.Group(); grp.visible = false; scene.add(grp); const mesh = (g, cast = true) => { const m = new T.Mesh(g, MAT.prop); m.castShadow = cast; m.receiveShadow = true; grp.add(m); return m; };
  const body = mesh(whole); body.name = 'roost';
  const lampM = mesh(merge([paint(rod(.01, .01, .16, 4, 0, -.02, 0), woodD), paint(lathe([[.12, -.24], [.175, -.235], [.17, -.21], [.06, -.13], [.04, -.09], [.001, -.08]], 14), (v, c) => c.copy(brass)), paint(lathe([[.001, -.62], [.08, -.61], [.125, -.5], [.125, -.34], [.09, -.24]], 12), C('#ffd489'), .75), paint(lathe([[.001, -.7], [.06, -.69], [.11, -.63], [.115, -.6], [.09, -.585]], 12), brass), ...[0, 1, 2, 3].map(i => paint(logTo(V3(Math.cos(i * 1.571) * .15, -.24, Math.sin(i * 1.571) * .15), V3(Math.cos(i * 1.571) * .11, -.62, Math.sin(i * 1.571) * .11), .011, .011, 4), woodD))])); lampM.position.copy(HANG); lampM.name = 'roostlamp';
  const saddleG = merge([paint(ball(2, 0, .13, 0, 0, 0, 0, .4, .12, .29), C('#7a4a2e')), paint(ball(2, 0, .19, 0, 0, 0, 0, .3, .08, .21), C('#96603c')), paint(ball(1, .36, .28, 0, 0, 0, 0, .09, .13, .1), brass), paint(ball(1, -.37, .25, 0, 0, 0, 0, .09, .12, .23), C('#5e3824')), ...[1, -1].flatMap(s => [paint(box(.34, .5, .05, .02, 0, -.12, s * .27, s * -.12, 0, 0), C('#6d4229')), paint(box(.06, .34, .03, .01, .02, -.48, s * .33), C('#5e3824')), paint(ring(.075, .017, 5, 12, .02, -.7, s * .335, 0, 0, 0), brass)])]);
  const harnessG = merge([...[0, 1].map(k => paint(move(new T.TorusGeometry(.3, .032, 5, 18), k * .1 - .05, -.2, 0, 0, Math.PI / 2 + (k - .5) * .3, 0, 1, 1.15, 1), C('#7a4a2e'))), paint(ring(.07, .02, 5, 10, 0, .12, 0, Math.PI / 2), brass), paint(box(.12, .11, .045, .015, 0, -.55, .0), brass)]);
  const saddle = mesh(saddleG), harness = mesh(harnessG); for (const m of [saddle, harness]) { m.visible = false; m.rotation.y = STA; }
  { const c = Math.cos(STA), s = Math.sin(STA); saddle.position.set(ST_.x, STY + .06, ST_.z); harness.position.set(ST_.x - .5 * c, STY + .06, ST_.z + .5 * s); }
  const glowL = new T.PointLight('#ffbf74', 0, 11, 1.7); glowL.position.set(0, -60, 0); scene.add(glowL);  
  const trestleCol = { x: 0, z: 0, r: .5, y0: 0, y1: -99 }, beamCol = { x: 0, z: 0, r: .42, y0: 0, y1: -99 }; colliders.push(trestleCol, beamCol);

   
  const at = { i: -1, x: 0, y: 0, z: 0, a: 0, step: 0, key: '' }, tmp = V3(), toW = (v, out) => { const c = Math.cos(at.a), s = Math.sin(at.a); return out.set(at.x + v.x * c + v.z * s, at.y + v.y, at.z - v.x * s + v.z * c); };
   
  function clearAt([lx, lz]) { const x = main.x + lx, z = main.z + lz, hits = []; const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 4) return; if (typeof o.x === 'number' && typeof o.z === 'number' && Math.abs((o.y ?? main.y) - main.y) < 12) hits.push([o.x, o.z, 1.1]); for (const k in o) walk(o[k], d + 1); }; for (const k of ['base', 'drums', 'vents', 'streams', 'placed', 'garden', 'outposts', 'bundle']) walk(S[k], 0);
    if (typeof yard !== 'undefined') { for (const k in yard.built) { const c = yard.built[k].curve; for (let u = 0; u <= 1; u += .04) { c.getPointAt(u, tmp); hits.push([tmp.x, tmp.z, .4]); } } for (const e of yard.ends()) hits.push([e.x, e.z, e.r || 1]); }
    return !hits.some(([u, w, r]) => Math.hypot(u - x, w - z) < 2.75 + r) ? 1 : 0; }
  let feet = null; if (typeof yard !== 'undefined' && yard.dress) yard.dress(() => { if (feet && at.i >= 0) for (const f of feet) if (!yard.feet.includes(f)) yard.feet.push(f); return []; });  
  function place(i) { const [lx, lz] = ROOST.spots[i]; at.i = i; at.x = main.x + lx; at.z = main.z + lz; at.a = Math.atan2(main.x + ROOST.face[0] - at.x, main.z + ROOST.face[1] - at.z); let y = main.at(at.x, at.z); for (let k = 0; k < 8; k++) y = Math.min(y, main.at(at.x + Math.cos(k * .785) * 1.3, at.z + Math.sin(k * .785) * 1.3) + .12); at.y = y;
    grp.position.set(at.x, at.y, at.z); grp.rotation.y = at.a; toW(tmp.set(.35, 0, 2.5), tmp); const sx = tmp.x, sz = tmp.z; toW(tmp.set(-2.75, 0, .75), tmp); const px = tmp.x - at.x, pz = tmp.z - at.z;
    griffin.moveHome(at.x, at.z, { post: [px, pz], st: { x: sx, z: sz, y: main.at(sx, sz), r: 1.75 } }); toW(HANG, tmp); glowL.position.set(tmp.x, tmp.y - .5, tmp.z);
    for (const [c, v] of [[trestleCol, ST_], [beamCol, beamC.getPointAt(.72)]]) { toW(v, tmp); c.x = tmp.x; c.z = tmp.z; c.y0 = at.y - 1; }
    if (typeof yard !== 'undefined' && yard.feet) { if (feet) for (const f of feet) { const k = yard.feet.indexOf(f); if (k >= 0) yard.feet.splice(k, 1); } toW(ST_, tmp); const t = [tmp.x, tmp.z, .7]; toW(beamC.getPointAt(.72), tmp); feet = [[at.x, at.z, 2.0], t, [tmp.x, tmp.z, .7], [at.x + px, at.z + pz, .35], [sx, sz, .45]]; yard.feet.push(...feet); yard.refresh(); } }
  const want = g => g.born && g.nest ? Math.min(4, (g.stage | 0) + 1) : 0;
  function dress(g) { const q = { step: at.step, bed: !!ST.gBedding, larder: ST.gPouch > 6, lamp: at.step > 3 || (at.step > 2 && !!ST.gLamp), finds: FIND.filter(f => f[1](g)).map(f => f[0]) }, key = at.step + '|' + +q.bed + +q.larder + +q.lamp + '|' + q.finds.join(); if (key === at.key) return; at.key = key; at.lamp = q.lamp;
    let n = 0; const use = spans.filter(s => s[0](q)); for (const s of use) n += s[2]; const ix = whole.index; let o = 0; for (const [, a, c] of use) { ix.array.set(allIdx.subarray(a, a + c), o); o += c; } ix.needsUpdate = true; whole.setDrawRange(0, n);   api.tris = n / 3; lampM.visible = q.lamp; }
  function raise(step) { at.step = step; beamCol.y1 = step > 3 ? at.y + DECK + .1 : -99; trestleCol.y1 = step > 2 ? at.y + 1.2 : -99; }

   
  const r = { ph: '', t: 0, on: 0, home: 0, cd: 25, show: 0, gear: 0, from: V3(), k: 0, seg: null, up: 0 }, L_ = V3(), N_ = V3(), v1 = V3(), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const bedAt = out => toW(tmp.set(0, TOP[at.step], at.step > 2 ? -.12 : 0), out);
  const landAt = out => at.step > 3 ? toW(tmp.copy(beamC.getPointAt(.86)).setY(beamC.getPointAt(.86).y + .16), out) : at.step === 3 ? toW(tmp.set(.5, DECK + .42, 1.42), out) : at.step === 2 ? toW(tmp.set(.62, 2.19, -.97), out) : toW(tmp.set(.1, ROCK - .02, 1.05), out);
  const start = show => { r.on = 1; r.ph = ''; r.t = 0; r.show = show ? 1 : 0; r.rest = 0; r.up = 0; };
  const release = () => { r.on = 0; r.ph = ''; r.cd = ROOST.day.gap; };
  const nightNow = () => U.uNight.value > .55;

   
  function pre(o, g, dt, dp, play, hs) { const p = hero.pos, dy = Math.abs(p.y - main.y), dist = dy > 40 ? 999 : Math.hypot(p.x - main.x - 1, p.z - main.z + 1), W = want(g);
    if (S !== r.S) { r.S = S; at.i = -1; at.key = ''; at.step = 0; release(); r.home = 0; r.gear = 0; r.cd = 25; r.pt = S.playtime; r.wasPlay = false; }
    if (!W) { grp.visible = false; return; }
    if (at.i < 0) { let i = typeof g.roostAt === 'number' && ROOST.spots[g.roostAt] && clearAt(ROOST.spots[g.roostAt]) ? g.roostAt : ROOST.spots.findIndex(clearAt); if (i < 0) i = 0; place(i); const up = play && dist < ROOST.away && !g.roostUp ? 0 : Math.min(W, 4), had = g.roostUp | 0; raise(up && (!play || dist > ROOST.away) ? up : had || up); if (at.step !== had || g.roostAt !== i) { g.roostUp = at.step; g.roostAt = i; Save.dirty = true; } }
    else if (at.step < W && dist > ROOST.away && !(r.on && g.stay)) { raise(W); g.roostUp = W; Save.dirty = true; }
    grp.visible = at.step > 0; if (!at.step) return; dress(g);
     
    const off = r.on && (r.ph === 'lie') && r.t > .5 && (r.asleep || g.stay) ? 1 : 0; r.gear = ease(r.gear, off, 6, dt); const R = o.rig, k = r.gear, st = g.stage | 0; for (const [m, b, s] of [[saddle, R && R.saddle, 3], [harness, R && R.harness, 2]]) { m.visible = st >= s && at.step > 2 && k > .03; if (m.visible) m.scale.setScalar(k * (1 + .12 * Math.sin(k * Math.PI))); if (b) b.scale.setScalar(k > .03 ? Math.max(.002, 1 - k * 1.05) : 1); }
    if (!play) { r.wasPlay = false; return; }
    const quick = !!state.zip || !!state.skiff || !!state.launch || hero.glide > .5 || state.falling || !!state.ride; r.home = dist < 27 && hero.grounded && !quick ? r.home + dp : dist > 32 || quick ? 0 : r.home; r.cd -= dp;
    if (r.on && o.mode !== 'nest' && o.mode !== 'hop') release();
    if (!r.on && o.mode === 'follow' && !g.stay && at.step && hero.grounded && !quick) { const calm = !o.act && !o.prac && !o.spurt && !o.find && !(o.greetT > 0) && !state.panel && o.pos.distanceTo(p) < 26;
      if (at.step > (g.roost | 0) && dist < ROOST.near && calm && r.home > 1.5 && (!window.stage || stage.ask('roost'))) { o.roam = null; o.mode = 'nest'; o.perched = 0; start(1); }
      else if (calm && !(hero.mine > .3) && r.cd <= 0 && !griffinHungry(o)) { const n = nightNow(), flies = n && o.ff && o.ff.P && o.ff.out > .5; if (r.home > (n ? flies ? ROOST.night.flies : ROOST.night.wait : ROOST.day.wait)) { o.roam = null; o.mode = 'nest'; o.perched = 0; start(0); r.stay = n ? 1e9 : lerp(...ROOST.day.rest, Math.random()); } } }
    if (r.on && !g.stay) { if (dist > 30 || quick) { release(); r.cd = 20; o.mode = (g.stage | 0) ? 'fly' : 'follow'; if (g.stage | 0) { o.flyTo = null; o.fv.set(0, 2.5, 0); } else { o.pos.y = main.at(o.pos.x, o.pos.z); } } } }
  const griffinHungry = o => o.asking ? o.asking() : false;

   
  function step(o, g, dt, t, play) { if (!at.step || !g.born) return null; const p = hero.pos, st = g.stage | 0, sc = o.sz || (o.rig ? o.rig.root.scale.x : 1), f = { tailUp: .2 }; if (!r.on) start(0); bedAt(N_); landAt(L_); r.t += dt; o.perched = 1; api.air = false; const rest = at.a + (at.step > 2 ? -.35 : .2);
    const go = ph => { r.ph = ph; r.t = 0; r.k = 0; r.from.copy(o.pos); };
    if (!play) { r.ph = 'lie'; r.t = 9; r.asleep = 1; o.pos.copy(N_); o.yaw = o.yawWant = rest; o.speed = 0; f.curl = ROOST.curl; f.kneel = 1; f.crouch = .9; f.headPit = .35; f.eyeShut = 1; f.snap = 1; o.pos.y -= .045 * sc; return f; }
    if (!r.ph) { if (o.pos.distanceTo(L_) > 60) { o.pos.copy(N_); o.yaw = rest; go('lie'); } else go('come'); }
    const act = o.act; if (act) { o.actT -= dt; if (o.actT <= 0) o.act = ''; }
    if (r.ph === 'come') {  
      if (!st) { const a = Math.atan2(o.pos.x - at.x, o.pos.z - at.z), ex = at.x + Math.sin(at.a) * 2.15, ez = at.z + Math.cos(at.a) * 2.15, d = Math.hypot(ex - o.pos.x, ez - o.pos.z); if (r.k <= 0 && d > .3 && r.t < 9) { o.walk(ex, ez, .15, 6, dt); f.tailUp = .8; } else { if (r.k <= 0) r.from.copy(o.pos); r.k += dt / .5; const k = clamp(r.k); o.pos.lerpVectors(r.from, L_, smooth(0, 1, k)); o.pos.y += Math.sin(k * Math.PI) * .45; o.yawWant = at.a + Math.PI; f.wing = 1; f.flap = 1; f.snap = 1; o.speed = 0; if (k >= 1) go(r.show ? 'land' : 'in'); } return f; }
      api.air = true; const d = o.pos.distanceTo(L_), hd = Math.hypot(o.pos.x - L_.x, o.pos.z - L_.z), up = hd > 1.6 ? Math.min(2.2, .5 + hd * .22) : 0; o.flyStep(L_.x, L_.y + up + .04, L_.z, 9, dt); f.wing = 1; f.flap = hd > 3 ? .75 : 1.05; f.tailUp = .6; f.pitch = hd < 3 ? -.34 : -.1; f.paw = hd < 2.5 ? 1 : 0; if (hd < 2.4) o.yawWant = Math.atan2(N_.x - L_.x, N_.z - L_.z); if (d < .16 || r.t > 9) { go('land'); o.land = .25; o.fv.set(0, 0, 0); if (o.voice && r.show) o.voice('trill', .9); } return f; }
    if (r.ph === 'land') { o.pos.lerp(L_, 1 - Math.exp(-14 * dt)); o.speed = 0; const T_ = r.show ? 4.6 : .9;
      if (r.show) {  
        o.yawWant = r.t < .7 ? Math.atan2(N_.x - L_.x, N_.z - L_.z) : Math.atan2(p.x - L_.x, p.z - L_.z); const u = smooth(.7, 1.3, r.t) * (1 - smooth(3.5, 4.2, r.t)); f.wing = Math.max(1 - smooth(.1, .5, r.t), u); f.flap = u * (r.t > 1.4 && r.t < 2.6 ? .5 : .05); f.pitch = -.22 * u; f.tailUp = .5 + .5 * u; f.beakOpen = r.t > 1.4 && r.t < 1.9 ? .8 : 0; f.puff = .3 * u; f.look = p;
        if (!r.said && r.t > .8) { r.said = 1; const s = at.step; g.roost = s; Save.tick(true); o.say(['', '$N has a place of his own now: the rock above the pond.', '$N has moved out of the old nest. He has picked the rock above the pond, and he wants you to see it.', '$N has been busy while you were away: a nest up on posts, out of the wind.', '$N has a nest fit for a grown griffin now, with a beam to land on. Look how he fills it.'][s], 8000); } }
      else { f.wing = 1 - smooth(.15, .6, r.t); f.crouch = Math.sin(clamp(r.t / .5) * Math.PI) * .5; f.tailUp = .6; } if (r.t > T_) { r.said = 0; r.show = 0; go('in'); } return f; }
    if (r.ph === 'in') {  
      const d = r.from.distanceTo(N_), T_ = Math.max(.8, d / (.55 + sc * .28)), k = clamp(r.t / T_), kk = k * k * (3 - 2 * k), hop = at.step === 2 || at.step === 1; o.pos.lerpVectors(r.from, N_, kk); const rim = TOP[at.step] + at.y + (at.step > 2 ? .3 : .16); o.pos.y = hop ? lerp(r.from.y, N_.y, kk) + Math.sin(k * Math.PI) * .3 : k < .62 ? lerp(r.from.y, Math.max(rim, r.from.y - .1), k / .62) : lerp(Math.max(rim, r.from.y - .1), N_.y, smooth(.62, 1, k)); o.yawWant = Math.atan2(N_.x - r.from.x, N_.z - r.from.z); o.speed = hop ? 0 : d / T_ * Math.sin(clamp(k, .1, .9) * Math.PI) * 1.3; o.gaitStep(o.speed, dt); if (hop) { f.wing = .9; f.flap = .8; } f.headPit = .3; f.tailUp = .5; if (k >= 1) { o.speed = 0; go('turn'); r.y0 = o.yaw; } return f; }
    if (r.ph === 'turn') { const T_ = 3.6, k = clamp(r.t / T_), kk = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), tot = TAU * 2 + wrap(rest - r.y0); o.yaw = r.y0 + tot * kk; o.yawWant = o.yaw; o.pos.copy(N_); o.speed = .34 * sc * Math.sin(k * Math.PI); o.gaitStep(o.speed, dt); o.pos.x += Math.sin(o.yaw) * .05 * sc * Math.sin(k * Math.PI); o.pos.z += Math.cos(o.yaw) * .05 * sc * Math.sin(k * Math.PI); f.headPit = .55; f.headYaw = .7; f.crouch = .25 + .35 * smooth(.6, 1, k); f.tailUp = .45; if (k >= 1) { o.speed = 0; go('lie'); } return f; }
    if (r.ph === 'lie') { o.pos.lerp(N_, 1 - Math.exp(-6 * dt)); o.speed = 0; o.yawWant = rest; const near = Math.hypot(p.x - at.x, p.z - at.z), n = nightNow(), d = smooth(0, 1.1, r.t); r.rest = (r.rest || 0) + dt; r.asleep = (n || (g.stay && near > 13) || r.t > 26) && !(near < 3.4 && !n) && !act ? 1 : 0; if (r.asleep) r.slept = 1;
      f.kneel = d; o.pos.y -= (.045 * sc) * d * (1 - Math.exp(-6 * dt));  
      if (r.asleep) { f.crouch = .9 * d; f.curl = ROOST.curl * d; f.eyeShut = r.t > .8 ? 1 : 0; f.headPit = .35; f.wing = 0; f.tailUp = .1; }
      else { f.crouch = .9 * d; f.curl = .12 * d; f.look = near < 16 ? p : null; f.headTilt = Math.sin(t * .8) * .15; f.tailUp = .25; if (near >= 16) f.headYaw = Math.sin(t * .35) * .8; const c = (r.t + 3) % 14; if (c < 2.4 && r.t > 5) { f.look = null; f.headYaw = 1.8; f.headPit = .4; f.beakOpen = Math.abs(Math.sin(t * 9)) * .4; } }
      if (act === 'pet') { f.curl = .4; f.eyeShut = 1; f.headPit = -.25; f.headTilt = .35 + Math.sin(t * 5) * .1; f.puff = .35; f.look = p; } else if (act === 'eat') { f.look = p; f.headPit = o.actT > 1.2 ? .4 + Math.sin(t * 22) * .25 : -.4; f.beakOpen = o.actT > 1.2 ? Math.abs(Math.sin(t * 22)) : .6; }
      if (!g.stay) { if (r.slept && !n && (near < 8 || r.t > 14)) go('up'); else if (!n && (r.rest > (r.stay || 45) || griffinHungry(o))) go('up'); }
      else if (r.slept && !n && near < 7 && !r.up) { r.up = 1; go('up'); } if (near > 14) r.up = 0; return f; }
    if (r.ph === 'up') { o.pos.lerp(N_, 1 - Math.exp(-6 * dt)); const u = r.t; f.look = p; if (u < .5) f.crouch = .5; else if (u < 2) { const k = Math.sin((u - .5) / 1.5 * Math.PI); f.pitch = .34 * k; f.crouch = .3 * k; f.wing = k > .1 ? k : 0; f.tailUp = .3 + .7 * k; f.beakOpen = .8 * k; f.eyeShut = k > .4 ? 1 : 0; f.look = null; if (!r.yawn) { r.yawn = 1; o.voice && o.voice('yawn'); } } else { f.wing = 0; f.tailUp = .8; f.headTilt = .2; }
      if (u > 2.6) { r.yawn = 0; r.slept = 0; if (g.stay) go('lie'); else { release(); if (st) { o.mode = 'fly'; o.flyTo = null; o.fv.set(0, 2.5, 0); o.onT = 3; } else o.hopTo(toW(tmp.set(.2, 0, 2.6), v1).setY(main.at(v1.x, v1.z)), 'follow', .5); } } return f; }
    return null; }

   
  function wake(o, g) { if (!at.step || g.stay || Math.abs(hero.pos.y - main.y) > 12 || Math.hypot(hero.pos.x - at.x, hero.pos.z - at.z) > 34) return false; bedAt(o.pos); o.mode = 'nest'; r.on = 1; r.ph = 'up'; r.t = 0; r.slept = 1; r.yawn = 0; r.show = 0; r.cd = 60; return true; }

  tick.push((t, dt) => { if (!grp.visible || !at.lamp) { glowL.intensity = 0; return; } const w = Math.sin(t * 1.25) * .06 + Math.sin(t * .47 + 1) * .05; lampM.rotation.set(w, 0, Math.sin(t * .9 + 2) * .06); const n = smooth(.2, .65, U.uNight.value); glowL.intensity = 7 * n * (.94 + .06 * Math.sin(t * 7.3) * Math.sin(t * 3.1)); });
  const api = { ROOST, at, r, grp, body, pre, step, wake, air: false, tris: 0, get hold() { return !!r.on; }, get hung() { return r.on && at.lamp && r.ph !== 'come' && r.ph !== 'up'; }, get up() { return at.step > 0; }, toW, bedAt, landAt, clearAt, place, raise, dress, want };
  griffin.roost = api; return api;
})();
