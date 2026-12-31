 







(() => {
  if (!(window.HELD && HELD.rockskin)) return;
  const TAU = Math.PI * 2, mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], u = V3();

   
  function body(seed, soft = 20, ledge = 0) {  
    const r = rng(seed * 31 + 7), F = [], n = 11; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + seed + (r() - .5) * .9, k = Math.sqrt(1 - y * y), v = V3(Math.cos(a) * k, y + (r() - .5) * .3, Math.sin(a) * k).normalize(); F.push([v.x, v.y, v.z, y > .8 ? .92 + r() * .16 : .74 + r() * .34, (r() - .5) * 2]); }
    const sx = .98 + r() * .12, sz = .9 + r() * .1;
    return (x, y, z, o) => { let s = 0, m = 0, t = 0, nx = 0, ny = 0, nz = 0, s7 = 0, m7 = 0; for (const f of F) { const d = (x * f[0] + y * f[1] + z * f[2]) / f[3]; if (d <= 0) continue; const w = Math.pow(d, soft); s += w; if (w > m) m = w; const w7 = d * d * d * d * d * d * d * d; s7 += w7; if (w7 > m7) m7 = w7; t += w * f[4]; const q = w / f[3]; nx += q * f[0]; ny += q * f[1]; nz += q * f[2]; }
      let R = Math.pow(s, -1 / soft); o.edge = 1 - m7 / s7; o.tone = t / s;  
      const px = x * R, py = y * R, pz = z * R; R *= 1 + .05 * noise(px * 2.3 + seed, py * 2.3, pz * 2.3) + .022 * noise(px * 5.7, py * 5.7 + seed, pz * 5.7); if (ledge) { const q = y * R * 2.7 + .35 * noise(px * 1.3, seed, pz * 1.3) + seed * .37, f = q - Math.floor(q); R += ledge * (smooth(0, .22, f) - f) * smooth(1, .55, Math.abs(y)); } { const k = 1 / Math.hypot(nx, ny, nz), a = .3, b = 4.1; o.nx = nx * k / sx + a * noise(px * b, py * b, pz * b + seed) * .5; o.ny = ny * k + a * noise(px * b + 31, py * b, pz * b) * .5; o.nz = nz * k / sz + a * noise(px * b, py * b + 57, pz * b) * .5; }   o.x = x * R * sx; o.y = y * R * 1.06; o.z = z * R * sz; return o; }; }

   
  const LINES = {
    copper: (r, s) => [great(r, .115, .5, s, .2)],
    tin: (r, s) => { const g = great(r, .062, .45, s, 0), n = g.n, a = g.a, b = g.b, f = (x, y, z) => { const t = Math.atan2(x * b.x + y * b.y + z * b.z, x * a.x + y * a.y + z * a.z), q = t / TAU * 9; return (x * n.x + y * n.y + z * n.z - (Math.abs(q - Math.floor(q) - .5) - .25) * .5) / .058; }; f.n = n; return [f]; },
    iron: (r, s) => { const g = great(r, .034, .12, s, .05, .85), f = k => (x, y, z) => { const d = g.raw(x, y, z) + k; return d / (.034 * (.8 + .5 * noise(x * 2 + k * 40, y * 2, z * 2))); }; return [f(-.22), f(-.03), f(.15)]; },
    storm: (r, s) => { const g = great(r, .055, .35, s, .2), h = great(r, .04, .35, s + 5, .22); const jag = (f, w, k) => (x, y, z) => (f.raw(x, y, z) + .09 * noise(x * 5.5 + k, y * 5.5, z * 5.5)) / w; return [jag(g, .055, 0), jag(h, .038, 9)]; },
    lode: (r, s) => [great(r, .035, .3, s, .05), great(r, .035, .3, s + 3, .05)],
    ember: (r, s) => { const L = []; for (let i = 0; i < 4; i++) { const g = great(r, .03, .5, s + i, .16); L.push((x, y, z) => (g.raw(x, y, z) + .05 * noise(x * 4.5 + i * 7, y * 4.5, z * 4.5) + (i % 2 ? .3 : -.18) * (i > 1 ? 1 : .4)) / .034); } return L; },
    star: (r, s) => { const c = V3(r() - .5, .55 + r() * .3, r() - .5).normalize(), L = []; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + s, n = V3(1, 0, 0).cross(c).normalize(), m = V3().crossVectors(c, n), q = n.multiplyScalar(Math.cos(a)).addScaledVector(m, Math.sin(a)); L.push((x, y, z) => { const near = Math.max(0, x * c.x + y * c.y + z * c.z); return (x * q.x + y * q.y + z * q.z) / (.012 + .085 * near * near); }); } L.c = c; return L; },
    brass: (r, s) => { const L = []; for (let i = 0; i < 3; i++) { const a = i * 2.1 + s + r() * .5, y = .35 + (i === 2 ? .5 : 0) - r() * .15, k = Math.sqrt(Math.max(.05, 1 - y * y)), c = V3(Math.cos(a) * k, y, Math.sin(a) * k).normalize(), R0 = .36 + r() * .1; L.push((x, y2, z) => (Math.acos(clamp(x * c.x + y2 * c.y + z * c.z, -1, 1)) - R0) / .052); } return L; },
  };
  function great(r, w, vary, s, wave, flat = 0) {  
    const n = V3((r() - .5) * (1 - flat), .45 + r() * .4 + flat, (r() - .5) * (1 - flat)).normalize(); if (!flat) { const a = r() * TAU, k = .78 + r() * .15; n.set(Math.cos(a) * k, .6 + r() * .14, Math.sin(a) * k).normalize(); }
    const a = V3(1, 0, 0).cross(n).normalize(), b = V3().crossVectors(n, a), raw = (x, y, z) => x * n.x + y * n.y + z * n.z + wave * noise(x * 1.9 + s * 3, y * 1.9, z * 1.9) - .13, f = (x, y, z) => raw(x, y, z) / (w * (1 + vary * 1.6 * noise(x * 2.6 + s, y * 2.6 + 9, z * 2.6))); f.raw = raw; f.n = n; f.a = a; f.b = b; return f; }

   
  function split(T3, k, at) { const out = []; for (const t of T3) { const a = t[0][k] - at, b = t[1][k] - at, c = t[2][k] - at; if (a >= 0 && b >= 0 && c >= 0 || a <= 0 && b <= 0 && c <= 0) { out.push(t); continue; }
      if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) > 40) { out.push(t); continue; }
      const P = []; for (let i = 0; i < 3; i++) { const p = t[i], q = t[(i + 1) % 3], d = p[k] - at, e = q[k] - at; P.push([p, d]); if (d > 0 && e < 0 || d < 0 && e > 0) { let A = p, B = q, dA = d, dB = e; if (A[0] < B[0] || A[0] === B[0] && (A[1] < B[1] || A[1] === B[1] && A[2] < B[2])) { A = q; B = p; dA = e; dB = d; } let m = dA / (dA - dB); m = m < .06 ? .06 : m > .94 ? .94 : m; const v = A.map((x, j) => x + (B[j] - x) * m); v[k] = at; P.push([v, 0]); } }
      for (const s of [1, -1]) { const q = P.filter(e => e[1] * s >= 0).map(e => e[0]); for (let i = 1; i + 1 < q.length; i++) out.push([q[0], q[i], q[i + 1]]); } } return out; }

   
  function cube(b = .16) { const P = [], c = (x, y, z, ax) => { const v = [x, y, z].map((q, i) => i === ax ? q : q * (1 - b)); return v; }, tri = (...v) => { const n = V3().crossVectors(V3(...v[1]).sub(V3(...v[0])), V3(...v[2]).sub(V3(...v[0]))), m = v[0].map((_, i) => v[0][i] + v[1][i] + v[2][i]); if (n.x * m[0] + n.y * m[1] + n.z * m[2] < 0) v.reverse(); for (const q of v) P.push(...q); }, quad = (a, b2, c2, d) => { tri(a, b2, c2); tri(a, c2, d); }, S2 = [-1, 1];
    for (let ax = 0; ax < 3; ax++) for (const s of S2) { const q = (i, j) => { const v = [0, 0, 0]; v[ax] = s; v[(ax + 1) % 3] = i; v[(ax + 2) % 3] = j; return c(...v, ax); }; quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)); }
    for (let ax = 0; ax < 3; ax++) for (const i of S2) for (const j of S2) { const q = (k, f) => { const v = [0, 0, 0]; v[ax] = k; v[(ax + 1) % 3] = i; v[(ax + 2) % 3] = j; return c(...v, f); }; quad(q(-1, (ax + 1) % 3), q(1, (ax + 1) % 3), q(1, (ax + 2) % 3), q(-1, (ax + 2) % 3)); }
    for (const x of S2) for (const y of S2) for (const z of S2) tri(c(x, y, z, 0), c(x, y, z, 1), c(x, y, z, 2)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); return g; }
  function star4() { const g = new T.TetrahedronGeometry(1.35, 0); return g; }
  const LUMP = {  
    copper: [(i, small) => rough(small ? new T.SphereGeometry(1.05, 6, 4) : new T.IcosahedronGeometry(1.05, 1), .2, 1.9, i * 3.7), 0, .185, 4, 3], tin: [(i, small) => small ? new T.BoxGeometry(1.8, 1.8, 1.8) : cube(), 0, .135, 4, 3], iron: [() => { const g = cube(.3); g.scale(1.75, .42, 1.1); return g; }, 1, .15, 4, 2],
    storm: [i => { const g = new T.ConeGeometry(.62, 3.1, 5, 1); g.translate(0, 1.1, 0); return g; }, 1, .13, 3, 4], brass: [() => new T.TorusGeometry(1.05, .36, 6, 14).rotateX(Math.PI / 2), 1, .16, 3, 2], ember: [() => new T.OctahedronGeometry(1.2, 0).scale(.75, 1.5, .75), 1, .14, 4, 2],
    star: [star4, 0, .16, 3, 3], pearl: [() => new T.SphereGeometry(1, 8, 6), 0, .19, 5, 2], lode: [i => rough(new T.IcosahedronGeometry(1, 1), .3, 2.2, i * 2.9), 0, .12, 3, 2] };
   
  const COVER = { moss: ['#666548', '#99925f', 0, .74, .34, 1], snow: ['#b9cce6', '#ffffff', .1, .5, .22], dust: ['#a89468', '#dccb98', .045, .6, .3], ash: ['#3a343c', '#7a7078', .03, .66, .4] };
  const ON = { stone: 'moss', copper: 'moss', tin: 'moss', iron: 'moss', pearl: 'snow', brass: 'dust', ember: 'ash' };
  const GLOW = { ember: [.5, .55], star: [.16, .2], storm: [.13, .17], pearl: [.05, .1], lode: [.1, .12] }, COMMON = [.09, .13];  

  function boulder(type, seed, o = {}) {
    const d = NODE_TYPES[type] || { base: o.base, vein: o.vein }, r = rng(seed * 17 + type.length), B = body(seed, o.soft, type === 'stone' ? .12 : 0), lines = o.lines || (d.vein && LINES[type] ? LINES[type](r, seed) : []), K = lines.length, detail = o.detail ?? (K > 2 || type === "stone" ? 5 : 6), cov = o.cover === undefined ? COVER[ON[type]] : o.cover;
    const src = new T.IcosahedronGeometry(1, detail).attributes.position, q = {}, seen = new Map(), IX = 3  , EDGE = 3 + K, TONE = 4 + K, COV = 5 + K, NX = 6 + K;
    const corner = i => { let x = src.getX(i), y = src.getY(i), z = src.getZ(i); const key = Math.round(x * 4e3) + '_' + Math.round(y * 4e3) + '_' + Math.round(z * 4e3); let c = seen.get(key); if (c) return c; const L = Math.hypot(x, y, z); x /= L; y /= L; z /= L; B(x, y, z, q); c = [q.x, q.y, q.z]; let near = 99; for (const f of lines) { const e = f(x, y, z); c.push(e); near = Math.min(near, Math.abs(e)); }
      c.push(q.edge, q.tone); let v = -9; if (cov) { v = q.y + cov[4] * noise(q.x * 2.4 + seed * 3, 4, q.z * 2.4) + cov[4] * .2 * noise(q.x * 5, seed, q.z * 6.5) - cov[3] - 1.2 * smooth(3.4, 1.4, near); } c.push(v, q.nx, q.ny, q.nz); seen.set(key, c); return c; };
    let tr = []; for (let i = 0; i < src.count; i += 3) tr.push([corner(i), corner(i + 1), corner(i + 2)]);
    const RIM = 2.2; for (let k = 0; k < K; k++) for (const at of K > 1 ? [-1, 1] : [-1, 0, 1]) tr = split(tr, IX + k, at); if (cov && !cov[5]) tr = split(tr, COV, 0);
     
    const lift = o.lift ?? .035, moved = new Map(), place = c => { let p = moved.get(c); if (p) return p; let e = 9; for (let k = 0; k < K; k++) e = Math.min(e, Math.abs(c[IX + k])); const L = Math.hypot(c[0], c[1], c[2]) || 1; let h = e < 1 ? lift * (1 - e * e) : e < RIM + .6 ? -.02 * Math.sin(clamp((e - 1) / (RIM - .4)) * Math.PI) : 0; if (cov && !cov[5] && c[COV] > 0) h += cov[2] * .7 * smooth(0, .22, c[COV]); const m = 1 + h / L; p = [c[0] * m, c[1] * m, c[2] * m]; moved.set(c, p); return p; };
    const lo = C(d.base[0]), hi = C(d.base[1]), vein = d.vein && C(d.vein), [gv, gl] = o.glow || GLOW[type] || COMMON, dark = lo.clone().multiplyScalar(.55), edgeC = hi.clone().lerp(C('#ffffff'), .22), veinD = vein && vein.clone().multiplyScalar(.62), veinL = vein && vein.clone().lerp(C('#ffffff'), .3), c1 = cov && C(cov[0]), c2 = cov && C(cov[1]), rimC = lo.clone().multiplyScalar(.42);
    const P = [], CC = [], G = [], KN = [], c = new T.Color();
    for (const t of tr) { let kind = 0; const mean = k => (t[0][k] + t[1][k] + t[2][k]) / 3; for (let k = 0; k < K; k++) { const e = Math.abs(mean(IX + k)); if (e < 1) kind = 2; } if (!kind && cov && !cov[5] && mean(COV) > 0) kind = 3;
      for (const v of t) { const p = place(v), y = p[1]; let g = 0;
        if (kind === 2) { let e = 9; for (let k = 0; k < K; k++) e = Math.min(e, Math.abs(v[IX + k])); c.copy(veinL).lerp(veinD, clamp(e * .9)); c.lerp(vein, .35); g = gv * (1 - .5 * clamp(e)); } else if (kind === 3) c.copy(c1).lerp(c2, clamp(smooth(0, .5, v[COV]) * .75 + .3 * noise(p[0] * 5, p[1] * 5, p[2] * 5)));
        else { const n = noise(p[0] * 1.6 + 3, p[1] * 5.5 + noise(p[0] * 1.3, 2, p[2] * 1.3 + seed) * 1.4, p[2] * 1.6);  
          c.copy(lo).lerp(hi, clamp(.52 + y * .36 + v[TONE] * .34 + n * .13)); c.lerp(edgeC, smooth(.36, .6, v[EDGE]) * .85 * clamp(.5 + y)); c.lerp(dark, smooth(-.05, -.7, y) * .6); if (K) { let e = 99; for (let k = 0; k < K; k++) e = Math.min(e, Math.abs(v[IX + k])); c.lerp(rimC, smooth(type === 'copper' ? 1.7 : 2.4, 1, e) * (type === 'copper' ? .45 : .7)); } if (cov && cov[5]) { const w = v[COV] + .16 * noise(p[0] * 7.3, p[1] * 7.3, p[2] * 7.3); c.lerp(new T.Color().copy(c1).lerp(c2, clamp(.5 + .9 * noise(p[0] * 4.1, 7, p[2] * 4.1))), smooth(-.14, .3, w) * .62); }   }
        P.push(p[0], p[1], p[2]); CC.push(c.r, c.g, c.b); G.push(g); KN.push(type === 'stone' ? .3 : kind === 2 ? 0 : kind === 3 ? .5 : 1, v[NX], v[NX + 1], v[NX + 2]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(CC, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(G, 1)); smoothN(g, 62); { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const k = KN[i * 4]; if (!k) continue; u.set(KN[i * 4 + 1], KN[i * 4 + 2], KN[i * 4 + 3]).normalize(); n.setXYZ(i, n.getX(i) * (1 - k) + u.x * k, n.getY(i) * (1 - k) + u.y * k, n.getZ(i) * (1 - k) + u.z * k); } g.normalizeNormals(); }
    const parts = [g], lum = d.vein && !o.bare && LUMP[type];
    if (lum) {  
      const [make, up, size, nC, nIn] = lum, all = [...seen.values(), ...moved.keys()].filter(v => v[1] > -.3 && (K ? Math.min(...lines.map((_, k) => Math.abs(v[IX + k]))) < .25 : v[1] < .85)), got = []; let guard = 0, i = 0;
      const n0 = lines.c ? { x: -lines.c.x, z: -lines.c.z } : lines[0] && lines[0].n && K < 3 && lines[0].n, hid = n0 && (() => { const k = Math.hypot(n0.x, n0.z) || 1, X = n0.x / k, Z = n0.z / k; return [...seen.values()].filter(v => { const L = Math.hypot(v[0], v[1], v[2]); return (v[0] * X + v[1] * .22 + v[2] * Z) / L > .93; }); })();  
      while (got.length < nC + (hid ? 1 : 0) && guard++ < 60 && all.length) { if (hid && got.length === 0) { all.length && (all.was = all.slice()); all.length = 0; all.push(...hid); } else if (all.was) { all.length = 0; all.push(...all.was); all.was = 0; } const v = all[Math.floor(r() * all.length)]; if (got.some(w => Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) < 1.15 - guard * .012)) continue; got.push(v);
        const put = []; for (let j = 0; j < nIn; j++) { let b = v; if (j) { let bd = 9; for (let n = 0; n < 40; n++) { const w = all[Math.floor(r() * all.length)], e = Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]), clash = put.some(([a, s]) => Math.hypot(w[0] - a[0], w[1] - a[1], w[2] - a[2]) < s + size * .75); if (!clash && e < bd) { bd = e; b = w; } } if (bd > .62) continue; }
          const s = size * (j ? .5 + r() * .22 : .95 + r() * .3), D = V3(b[0], b[1], b[2]), n = D.clone().normalize(), m = make(i++ + seed * 5, j > 0), Q = up ? new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), n.clone().add(V3(r() - .5, r() - .3, r() - .5).multiplyScalar(type === 'storm' ? .75 : .3)).normalize()).multiply(new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), r() * TAU)) : new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6));
          put.push([b, s]); m.applyMatrix4(new T.Matrix4().compose(D.addScaledVector(n, s * (up ? .12 : type === 'pearl' ? .05 : .3)), Q, V3(s, s, s))); const at = V3(b[0], b[1], b[2]);
          parts.push(paint(m, (w, k) => { const h = clamp((u.copy(w).sub(at).dot(n) / s) * .55 + .35); return k.copy(veinD).lerp(vein, clamp(h * 1.6)).lerp(veinL, smooth(.55, 1, h)); }, gl)); } } }
    if (!o.bare) for (let i = 0; i < 2; i++) {  
      const a = seed * 2.1 + i * 2.4 + r(), s = .17 + r() * .1, D = 1.0 + r() * .08, f = body(seed + 40 + i, 9), e = {}, ch = new T.IcosahedronGeometry(1, 1), cp = ch.attributes.position; for (let k = 0; k < cp.count; k++) { u.fromBufferAttribute(cp, k).normalize(); f(u.x, u.y, u.z, e); cp.setXYZ(k, e.x, e.y, e.z); } parts.push(paint(move(ch, Math.cos(a) * D, -.40 + s * .3, Math.sin(a) * D, 0, a, 0, s * 1.3, s * .85, s), (w, k) => k.copy(dark).lerp(hi, clamp((w.y + .5) * 2.4)))); }
    return o.raw ? merge(parts) : move(merge(parts), 0, .42, 0, 0, 0, 0, 1, .82, .95); }

   

  function fallen(x, y, z) { const r = rng(77), L = []; for (let i = 0; i < 5; i++) { const g = great(r, .03, .5, i * 3 + 1, .2); L.push((a, b, c) => (g.raw(a, b, c) + .06 * noise(a * 4 + i * 5, b * 4, c * 4) + (i - 2) * .16) / .03); }
    const g = boulder('fallen', 5, { base: ['#23222e', '#5a5768'], vein: '#ffb347', lines: L, detail: 8, cover: null, glow: [.55, .5], bare: 1, raw: 1, soft: 9, lift: .012 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { u.fromBufferAttribute(p, i); const n = noise(u.x * 3.1 + 7, u.y * 3.1, u.z * 3.1); u.multiplyScalar(1.13 * (1 - .1 * smooth(.1, .75, n))); p.setXYZ(i, u.x + x, u.y + y, u.z + z); } smoothN(g, 70); return g; }
  function thrown(s, i, x, y, z) { return move(boulder('thrown', 90 + i, { base: ['#2a2c3a', '#5b6078'], detail: 3, cover: null, bare: 1, raw: 1 }), x, y, z, 0, i * 1.7, 0, s * 1.08); }

  window.rockSkin = { boulder, fallen, thrown, body, get tris() { const o = {}; for (const k in nodeGeo) if (NODE_TYPES[k] && NODE_TYPES[k].base) o[k] = nodeGeo[k].map(g => (g.index ? g.index.count : g.attributes.position.count) / 3); return o; } };
})();
