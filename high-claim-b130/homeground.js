 




const homeGround = (() => {
  if (!(window.HELD && HELD.homeground)) return null;
  const S_M = 60, N = 256, TILE = 6, TN = 512;  
  const D = 0, P = 1, SH = 2, LI = 3;  
  const COURT = [[1.2, -4.3, 1.7], [3.8, -4, 2.5], [6.8, -3.4, 2.6], [10.2, -2.4, 2.3], [9, -5.6, 2.1], [5.6, -1.3, 1.5]];
  const idx = v => (v / S_M + .5) * N - .5;
  const make = () => new Float32Array(N * N * 4);
  const soft = (d, w, f) => { const t = clamp((w + f - d) / (2 * f)); return t * t * (3 - 2 * t); };
  function seg(A, x0, z0, x1, z1, w, ch, k = 1, f = .4) { const m = w + f, dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; const i0 = Math.max(0, Math.floor(idx(Math.min(x0, x1) - m))), i1 = Math.min(N - 1, Math.ceil(idx(Math.max(x0, x1) + m))), j0 = Math.max(0, Math.floor(idx(Math.min(z0, z1) - m))), j1 = Math.min(N - 1, Math.ceil(idx(Math.max(z0, z1) + m)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ((i + .5) / N - .5) * S_M, z = ((j + .5) / N - .5) * S_M, t = clamp(((x - x0) * dx + (z - z0) * dz) / l2), v = soft(Math.hypot(x - x0 - dx * t, z - z0 - dz * t), w, f) * k, q = (j * N + i) * 4 + ch; if (v > A[q]) A[q] = v; } }
  const dot = (A, x, z, r, ch, k, f) => seg(A, x, z, x, z, r, ch, k, f);
  function read(A, x, z, ch) { const u = clamp(idx(x), 0, N - 1.001), v = clamp(idx(z), 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (p, q) => A[(q * N + p) * 4 + ch]; return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); }

   
  const base = make(), curve = pts => { let q = pts; for (let k = 0; k < 3; k++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; o.push([lerp(a[0], b[0], .25), lerp(a[1], b[1], .25)], [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)]); } o.push(q[q.length - 1]); q = o; } return q; };
  let line = [];
  function still() { line = curve(PATH.slice(0, 4)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) base[(j * N + i) * 4 + D] = smooth(1.72, .95, pathDist(((i + .5) / N - .5) * S_M, ((j + .5) / N - .5) * S_M));
    for (const [x, z, r] of COURT) { dot(base, x, z, r, P, 1, .8); dot(base, x, z, r + .3, D, 1, .55); } }
  const now = make(), goal = make(), bytes = new Uint8Array(N * N * 4), tex = new T.DataTexture(bytes, N, N, T.RGBAFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false;
  const send = () => { for (let i = 0; i < bytes.length; i++) bytes[i] = now[i] * 255; tex.needsUpdate = true; };

   
  const wrap = (a, n) => ((a % n) + n) % n;
   
  const TBL = {}, tn = (x, y, n, s) => { let t = TBL[s]; if (!t || t.n !== n) { t = TBL[s] = new Float64Array(n * n); t.n = n; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) t[b * n + a] = hash3(a, b, s); }
    const X = Math.floor(x), Y = Math.floor(y), k = x - X, m = y - Y, u = k * k * (3 - 2 * k), v = m * m * (3 - 2 * m), a = ((X % n) + n) % n, b = ((Y % n) + n) % n * n, a1 = a + 1 === n ? 0 : a + 1, b1 = b + n === n * n ? 0 : b + n, p = t[b + a], q = t[b1 + a], c = p + (t[b + a1] - p) * u, d = q + (t[b1 + a1] - q) * u; return c + (d - c) * v; };
  function pictures() {
    const C_ = 7, cs = TILE / C_, H = new Float32Array(TN * TN), A = new Uint8Array(TN * TN * 4), B = new Uint8Array(TN * TN * 4), cen = (i, j) => [(i + .5 + (hash3(wrap(i, C_), wrap(j, C_), 71) - .5) * .62 + (wrap(j, 2) ? .22 : -.22)) * cs, (j + .5 + (hash3(wrap(i, C_), wrap(j, C_), 72) - .5) * .56) * cs];
    const K = 26, near = []; for (let j = -2; j < C_ + 2; j++) for (let i = -2; i < C_ + 2; i++) near[(j + 2) * 11 + i + 2] = cen(i, j);
    for (let q = 0; q < TN; q++) for (let p = 0; p < TN; p++) { const x = (p + .5) / TN * TILE, z = (q + .5) / TN * TILE, ci = Math.floor(x / cs), cj = Math.floor(z / cs), wx = x + (tn(x * 2, z * 2, 12, 5) - .5) * .09, wz = z + (tn(x * 2, z * 2, 12, 6) - .5) * .09; let bd = 1e9, bx = 0, bz = 0, bi = 0, bj = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const [cx, cz] = near[(cj + j + 2) * 11 + ci + i + 2], d = (cx - wx) ** 2 + (cz - wz) ** 2; if (d < bd) { bd = d; bx = cx; bz = cz; bi = ci + i; bj = cj + j; } }
      let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const ii = ci + i, jj = cj + j; if (ii === bi && jj === bj) continue; const [cx, cz] = near[(jj + 2) * 11 + ii + 2], dx = cx - bx, dz = cz - bz, l = Math.hypot(dx, dz), e = (((bx + cx) / 2 - wx) * dx + ((bz + cz) / 2 - wz) * dz) / l; s += Math.exp(-K * e); }
      const e = -Math.log(s) / K, k = q * TN + p, h = smooth(.02, .13, e); H[k] = h; const id = hash3(wrap(bi, C_), wrap(bj, C_), 9), o = k * 4;
      A[o + 2] = h * 255; A[o + 3] = 255 * clamp(id * .72 + .28 * tn(x * 3, z * 3, 18, 7));
      B[o] = 255 * clamp((bx - x) / 2.4 + .5); B[o + 1] = 255 * clamp((bz - z) / 2.4 + .5);
      B[o + 2] = 255 * clamp(.5 + (tn(x * 1.5, z * 1.5, 9, 11) - .5) * .5 + (tn(x * 5, z * 5, 30, 12) - .5) * .3 + (tn(x * 14, z * 14, 84, 13) - .5) * .16); B[o + 3] = 255 * clamp(tn(x * 2.5, z * 2.5, 15, 14) * .6 + tn(x * 7, z * 7, 42, 15) * .4); }
    for (let q = 0; q < TN; q++) for (let p = 0; p < TN; p++) { const g = (a, b) => H[wrap(q + b, TN) * TN + wrap(p + a, TN)], o = (q * TN + p) * 4; A[o] = 255 * clamp(.5 - (g(2, 0) - g(-2, 0)) * .9); A[o + 1] = 255 * clamp(.5 - (g(0, 2) - g(0, -2)) * .9); }
    const r = rng(31); for (let n = 0; n < 150; n++) { const x = r() * TN, y = r() * TN, a = 2 + r() * r() * 5, b = a * (.65 + r() * .3), t = r() * 3.1, ct = Math.cos(t), st = Math.sin(t), L = Math.ceil(a + 3), tone = .74 + r() * .24;  
      for (let j = -L; j <= L; j++) for (let i = -L; i <= L; i++) { const f = (u, v) => Math.hypot((u * ct + v * st) / a, (-u * st + v * ct) / b), o = (wrap(Math.floor(y + j), TN) * TN + wrap(Math.floor(x + i), TN)) * 4 + 2, dk = clamp((1.1 - f(i - 1.4, j - 1.6)) * a * .5), on = clamp((1 - f(i, j)) * a * .7); B[o] = lerp(B[o], B[o] * .45, dk); B[o] = lerp(B[o], 255 * clamp(tone - (i + j) / a * .06), on); } }
    return [A, B].map(d => { const t = new T.DataTexture(d, TN, TN, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
  }

   




  const BANKS = !!HELD.banks, BW = 6, BH = 3, bank = { lips: [], tris: 0, cut: 0 };
  const steep = (x, z) => { const e = .35, h = main.local(x, z), a = main.local(x + e, z), b = main.local(x - e, z), c = main.local(x, z + e), d = main.local(x, z - e); return Math.min(a, b, c, d) < -50 ? 0 : Math.hypot(a - b, c - d) / (2 * e); };
  const inPlate = (x, z) => Math.hypot(x - 16, z + 13) + noise(x * .25, 1, z * .25) * 2.2, inShelf = (x, z) => Math.hypot(x + 9, z + 20) + noise(x * .3, 5, z * .3) * 1.6;  
  function stonePicture() { const W = TN, Hh = TN, H = new Float32Array(W * Hh), A = new Uint8Array(W * Hh * 4), r = rng(44), rows = []; let y = 0;  
    const th = [.5, .2, .4, .62, .16, .34, .56, .24], sum = th.reduce((a, b) => a + b); for (const t of th) { const h = t / sum * BH, joints = []; let x = r() * .8; while (x < BW - .35) { joints.push(x); x += h * 1.5 + .3 + r() * r() * 1.9; } rows.push({ y, h, joints, k: r(), out: .3 + .7 * r() }); y += h; }
    const px = BW / W, pz = BH / Hh;
    for (let q = 0; q < Hh; q++) for (let p = 0; p < W; p++) { const x = (p + .5) * px, z = (q + .5) * pz, X = x + (tn(x * 2, z * 2, 12, 41) - .5) * .16, Z = wrap(z + (tn(x * 1, z * 0, 6, 42) - .5) * .2 + (tn(x * 3, z * 2, 18, 43) - .5) * .07, BH);
      let j = 0; while (j < rows.length - 1 && Z >= rows[j].y + rows[j].h) j++; const R = rows[j], J = R.joints, xx = wrap(X + (Z - R.y) * (R.k - .5) * .5, BW); let c = J.length - 1; for (let i = 0; i < J.length; i++) if (xx >= J[i]) c = i; if (xx < J[0]) c = J.length - 1;
      const x0 = J[c], x1 = c === J.length - 1 ? J[0] + BW : J[c + 1], xa = xx < x0 ? xx + BW : xx, dx = Math.min(xa - x0, x1 - xa), dy0 = Z - R.y, dy1 = R.y + R.h - Z, id = hash3(j, c, 45), open = clamp((tn(x * 2, z * 2, 12, 49) - .24) * 2.4), e = -Math.log(Math.exp(-30 * (dx * 1.5 + (1 - open) * .2)) + Math.exp(-30 * dy0 * 1.3) + Math.exp(-30 * dy1 * .8)) / 30;  
      const o = q * W + p, body = smooth(-.012, .05, e), lean = (dy0 / R.h - .5) * .16; H[o] = .1 + body * (.34 + .34 * R.out + .16 * id + lean) + (tn(x * 4, z * 4, 24, 46) - .5) * .13 + (tn(x * 11, z * 11, 66, 47) - .5) * .05; A[o * 4 + 3] = 255 * clamp(hash3(j, 3, 50) * .5 + id * .3 + .3 * tn(x * 2, z * 6, 12, 48) - .05); }
    for (let q = 0; q < Hh; q++) for (let p = 0; p < W; p++) { const g = (a, b) => H[wrap(q + b, Hh) * W + wrap(p + a, W)], o = (q * W + p) * 4; A[o] = 255 * clamp(.5 - (g(1, 0) - g(-1, 0)) * 1.5); A[o + 1] = 255 * clamp(.5 - (g(0, 1) - g(0, -1)) * .8); A[o + 2] = 255 * clamp(H[q * W + p]); }
    const t = new T.DataTexture(A, W, Hh, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }

   
  function level(f, v, x0, z0, x1, z1) { const c = .45, segs = new Map(), key = (i, j, e) => e ? `${i},${j}v` : `${i},${j}h`, nx = Math.ceil((x1 - x0) / c), nz = Math.ceil((z1 - z0) / c), F = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) F.push(f(x0 + i * c, z0 + j * c) - v);
    const at = (i, j) => F[j * (nx + 1) + i], pts = new Map(), pt = (i, j, e) => { const k = key(i, j, e); if (!pts.has(k)) { const a = at(i, j), b = e ? at(i, j + 1) : at(i + 1, j), t = a / (a - b); pts.set(k, [x0 + (i + (e ? 0 : t)) * c, z0 + (j + (e ? t : 0)) * c]); } return k; }, link = (a, b) => { (segs.get(a) || segs.set(a, []).get(a)).push(b); (segs.get(b) || segs.set(b, []).get(b)).push(a); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const s = [at(i, j) < 0, at(i + 1, j) < 0, at(i + 1, j + 1) < 0, at(i, j + 1) < 0], E = []; if (s[0] !== s[1]) E.push(pt(i, j, 0)); if (s[1] !== s[2]) E.push(pt(i + 1, j, 1)); if (s[2] !== s[3]) E.push(pt(i, j + 1, 0)); if (s[3] !== s[0]) E.push(pt(i, j, 1)); for (let q = 0; q + 1 < E.length; q += 2) link(E[q], E[q + 1]); }
    const seen = new Set(), loops = []; for (const s of segs.keys()) { if (seen.has(s)) continue; const l = []; let k = s; while (k && !seen.has(k)) { seen.add(k); l.push(pts.get(k)); k = segs.get(k).find(q => !seen.has(q)); } if (l.length > 24) loops.push(l); } return loops; }
  function even(l, step) { let q = l; for (let n = 0; n < 2; n++) q = q.map((p, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; }); const out = []; let acc = 0, tot = 0; const n = q.length, L = q.map((p, i) => { const b = q[(i + 1) % n], d = Math.hypot(b[0] - p[0], b[1] - p[1]); tot += d; return d; }); const m = Math.round(tot / step), st = tot / m; let want = 0; for (let i = 0; i < n; i++) { while (want <= acc + L[i] && out.length < m) { const t = (want - acc) / (L[i] || 1), a = q[i], b = q[(i + 1) % n]; out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); want += st; } acc += L[i]; } return out; }
   
  function findLips() { const L = []; const row = (pts, dirOf, rim) => { const n = pts.length; L.push({ rim, p: pts.map(([x, z], i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; let ox = b[1] - a[1], oz = a[0] - b[0]; const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l; if (dirOf(x + ox * .3, z + oz * .3) < dirOf(x - ox * .3, z - oz * .3)) { ox = -ox; oz = -oz; } const y = main.local(x - ox * (rim ? .45 : .12), z - oz * (rim ? .45 : .12)); let low = 1e9; for (const d of [.8, 1.3, 1.9]) low = Math.min(low, main.local(x + ox * d, z + oz * d)); return { x, z, y, ox, oz, fall: rim ? 1.6 : y - low }; }) }); };
    for (const l of level(inPlate, 9.75, 2, -27, 30, 1)) row(even(l, .4), inPlate, 0); for (const l of level(inPlate, 5.6, 6, -23, 26, -3)) row(even(l, .4), inPlate, 0); for (const l of level(inShelf, 6.05, -19, -30, 1, -10)) row(even(l, .4), inShelf, 0);
    const ring = []; for (let i = 0; i < 900; i++) { const a = i / 900 * Math.PI * 2, o = main.outline(a) * .996; ring.push([Math.cos(a) * o, Math.sin(a) * o]); } row(even(ring, .42), (x, z) => Math.hypot(x, z), 1);
    for (const l of L) { for (const p of l.p) if (p.y < -50 || streamDist(p.x, p.z) < 2.3) p.fall = 0; const n = l.p.length, f = l.p.map(p => p.fall), y = l.p.map(p => p.y); l.p.forEach((p, i) => { p.fall = Math.min(f[i], (f[(i + n - 1) % n] + f[i] * 2 + f[(i + 1) % n]) / 4); p.k = smooth(.45, 1.05, p.fall); p.y = p.y < -50 ? p.y : (y[(i + n - 1) % n] + p.y * 2 + y[(i + 1) % n]) / 4; if (y[(i + n - 1) % n] < -50 || y[(i + 1) % n] < -50 || Math.abs(y[(i + 2) % n] - y[(i + n - 2) % n]) > .85) p.k = 0; }); const k0 = l.p.map(p => p.k); l.p.forEach((p, i) => { for (let d = 1; d < 5; d++) for (const q of [k0[(i + d) % n], k0[(i + n - d) % n]]) if (q < .3) p.k = Math.min(p.k, .1 + d * .22); });   }
    return L; }
   
  function lipGrass(list) { const mi = islands.indexOf(main), n0 = list.length, r = rng(58), near = new Map(), ck = (x, z) => Math.floor(x) + '_' + Math.floor(z); bank.lips = findLips();
    for (const l of bank.lips) l.p.forEach((p, i) => { if (p.k > .3) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = ck(p.x + a, p.z + b); (near.get(k) || near.set(k, []).get(k)).push(p); } });
    const solid = colliders.filter(c => c.r > .3 && (c.y0 || 0) < main.y + 6 && c.y1 > main.y && Math.hypot(c.x, c.z) < 32), dense = new Map();
    list = list.filter(o => { if (o.ii !== mi) return true; if ((inPlate(o.x, o.z) < 12.5 || inShelf(o.x, o.z) < 9) && steep(o.x, o.z) > 1.2) return false; for (const c of solid) if ((c.x - o.x) ** 2 + (c.z - o.z) ** 2 < (c.r * .8) ** 2) return false; for (const p of near.get(ck(o.x, o.z)) || []) { const u = (o.x - p.x) * p.ox + (o.z - p.z) * p.oz, w = Math.abs((o.x - p.x) * p.oz - (o.z - p.z) * p.ox); if (w < .3 && u > .05 && u < 1.1 && !p.rim) return false; } const k = Math.round(o.x / .17) + '_' + Math.round(o.z / .17); if (dense.has(k)) return false; dense.set(k, 1); return true; });
    bank.cut = n0 - list.length; const n1 = list.length; const c0 = new T.Color(), full = new Map(); for (const o of list) if (o.ii === mi) { const k = ck(o.x, o.z); full.set(k, (full.get(k) || 0) + 1); }
    for (const l of bank.lips) for (const p of l.p) { if (p.k < .3) continue; const deep = l.rim ? 3.4 : .8, want = l.rim ? 20 : 6; for (let q = 0; q < want; q++) { const hang = q < (l.rim ? 2 : 3), u = hang ? -.06 + r() * .24 : -.05 - r() * deep, w = (r() - .5) * .44, x = p.x + p.ox * u - p.oz * w, z = p.z + p.oz * u + p.ox * w; const k = Math.floor(x) + '_' + Math.floor(z), have = full.get(k) || 0; if (!hang && (have >= 12 || r() < have / 14)) continue; const y0 = main.local(x, z); if (hang && Math.abs(main.local(p.x - p.ox * .5, p.z - p.oz * .5) - p.y) > .4) continue; if (!hang && (y0 < -50 || bare(x, z) > .3 || Math.abs(y0 - p.y) > .9 && !l.rim || steep(x, z) > 1.2)) continue; full.set(k, have + 1);
        const t = hang ? Math.min(.98, .4 + r() * .5 + Math.max(0, u) * 1.5) : .12 * r(), y = hang ? p.y + .05 - Math.max(0, u) * .55 : y0; main.ground(x, z, y, c0); list.push({ x, y: main.y + y, z, s: (.68 + r() * .5) * .62, rx: p.oz * t, ry: (r() - .5) * (hang ? .6 : 6), rz: -p.ox * t, ii: mi, gi: 0, c: c0.clone().multiplyScalar(.95 + r() * .3) }); } }
    bank.added = list.length - n1; return list; }

   

  function rimGrass(list) { const n0 = list.length, r = rng(63), full = new Map(), seen = new Set(), ck = (k, x, z) => k + '_' + Math.floor(x) + '_' + Math.floor(z), ok = islands.map((i, k) => !i.main && !i.solo && k < 70 && i.y > -5 && i.y < 212 && i.R < 14.5 && i.R >= 1.7), c0 = new T.Color();
    list = list.filter(o => { if (!ok[o.ii]) return true; const k = o.ii + '_' + Math.round(o.x / .19) + '_' + Math.round(o.z / .19); if (seen.has(k)) return false; seen.add(k); const c = ck(o.ii, o.x, o.z); full.set(c, (full.get(c) || 0) + 1); return true; }); const n1 = list.length;
    islands.forEach((isl, k) => { if (!ok[k] || !list.some(o => o.ii === k)) return; const R = isl.R, snow = isl.y > 170, max = snow ? 6 : 9, n = Math.round(R * R * (snow ? 8 : 15)); for (let i = 0; i < n; i++) { const a = r() * 6.283, o = isl.outline(a), q = Math.sqrt(lerp(.6, 1, r())), d = o * q - .02, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -50) continue; const wx = isl.x + x, wz = isl.z + z, c = ck(k, wx, wz), have = full.get(c) || 0; if (have >= max || r() < have / (max + 2) || isl.slope(x, z) > 1.5) continue; full.set(c, have + 1);
        const e = clamp((d - o + .7) / .7), t = e * e * (.35 + r() * .5); isl.ground(x, z, h, c0); list.push({ x: wx, y: isl.y + h, z: wz, s: (.68 + r() * .5) * .62, rx: Math.sin(a) * t, ry: t ? (r() - .5) * .6 : r() * 6.28, rz: -Math.cos(a) * t, ii: k, gi: 0, c: c0.clone().multiplyScalar(.95 + r() * .3) }); }
      if (!snow) for (let i = 0, m = Math.round(R * 6.5 * 2); i < m; i++) { const a = r() * 6.283, o = isl.outline(a), ca = Math.cos(a), sa = Math.sin(a), in0 = [.05, .12, .2, .3, .42, .55].find(e => isl.local(ca * (o - e), sa * (o - e)) > -50); if (in0 === undefined) continue; const h = isl.local(ca * (o - in0), sa * (o - in0)), v = r() * .3 - .06, d = o - in0 + v, t = .5 + r() * .5; isl.ground(ca * o * .95, sa * o * .95, h, c0); list.push({ x: isl.x + ca * d, y: isl.y + h + .03 - Math.max(0, v) * .7, z: isl.z + sa * d, s: (.6 + r() * .5) * .62, rx: sa * t, ry: (r() - .5) * .6, rz: -ca * t, ii: k, gi: 0, c: c0.clone().multiplyScalar(.95 + r() * .3) }); } });
    bank.rimCut = n0 - n1; bank.rimAdd = list.length - n1; return list; }

   
  let dressed = false;
  function dressBanks() { if (dressed) return; dressed = true; const t0 = performance.now(), geo = main.group.children[0].geometry, P0 = geo.attributes.position, N0 = geo.attributes.normal, C0 = geo.attributes.color, n = P0.count, ix0 = geo.index; bank.late = !!ix0; const bk = new Float32Array(n * 3), col = new Float32Array(C0.array), c = new T.Color();
    for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), ny = N0.getY(i); if (y < -2.2) continue; const d1 = inPlate(x, z), d2 = inShelf(x, z); if (d1 > 12.5 && d2 > 9) continue; const g = main.local(x, z); const edge = Math.hypot(x, z) > main.outline(Math.atan2(z, x)) * .93 && ny < .7 && y > -.4 && Math.min(d1, d2 + 3) < 12; if (!edge && (y < -.6 || g > -50 && Math.abs(g - y) > .7)) continue;
      let lo = 1e9, hi = -1e9; for (let a = 0; a < 12; a++) for (const r of [.7, 1.3]) { const h = main.local(x + Math.cos(a * .5236) * r, z + Math.sin(a * .5236) * r); if (h < -50) continue; if (h < lo) lo = h; if (h > hi) hi = h; } if (hi < lo) continue;
      bk[i * 3] = clamp((y - lo) / Math.max(.4, hi - lo)); bk[i * 3 + 1] = smooth(.55, 1.15, hi - lo); if (edge) { bk[i * 3] = .5; bk[i * 3 + 1] = 1; }   if (ny <= .62) { main.ground(x, z, y, c); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } }
    const xp = [], xn = [], xc = [], xb = [], r = rng(91), tri = (a, b, d) => { for (const v of [a, b, d]) { xp.push(v[0], v[1], v[2]); xn.push(v[3], v[4], v[5]); xc.push(v[6], v[7], v[8]); xb.push(v[9], 1, v[10]); } };
     
    for (const l of bank.lips) { const m = l.p.length, S1 = l.p.map((p, i) => { const g = main.ground(p.x, p.z, p.y, new T.Color()), big = noise(p.x * .55 + 9, 3, p.z * .55) * .5 + .5, k = p.k, sm = l.rim ? 1.7 : 1, drop = (.16 + .42 * big * big + .12 * r()) * sm * Math.min(1, p.fall / 1.2), out = (.13 + .1 * big) * (l.rim ? 1.3 : 1);
        const q = (u, y, ny, sh) => { u = u < 0 ? u : u * k; y = y * k - .16 * (1 - k); const c = [g.r * sh, g.g * sh, g.b * sh], no = Math.sqrt(1 - ny * ny); return [p.x + p.ox * u, p.y + y, p.z + p.oz * u, p.ox * no, ny, p.oz * no, ...c, 0, 1]; };
        return { k, r: [q(-.42, -.05, .97, 1), q(-.06, .075, .9, 1.06), q(out, -.03, .66, 1.02), q(out + .06, -.14 - drop * .35, .42, .78)], tip: w => { const d = drop * w, b = q(out + .05 - .04 * w, -.14 - drop * .35 - d, .55, 1.16); return b; } }; });
      for (let i = 0; i < m; i++) { const a = S1[i], b = S1[(i + 1) % m]; if (a.k < .3 || b.k < .3) continue; const R = a.r, Q = b.r, p = l.p[i], q = l.p[(i + 1) % m], flip = (q.x - p.x) * p.oz - (q.z - p.z) * p.ox > 0, T3 = flip ? tri : (x, y, z) => tri(x, z, y);
        for (let k = 0; k < 3; k++) { T3(R[k], R[k + 1], Q[k]); T3(Q[k], R[k + 1], Q[k + 1]); }
        const at3 = f => R[3].map((v, j) => lerp(v, Q[3][j], f)), nb = l.rim ? 2 : 3, lean = noise(p.x * .8, 2, p.z * .8) * .5; let f0 = 0; for (let b1 = 0; b1 < nb; b1++) { const f1 = b1 === nb - 1 ? 1 : (b1 + .6 + r() * .8) / nb, fm = (f0 + f1) / 2 + lean + (r() - .5) * .3, w = .12 + r() * r() * 1.35, t = a.tip(w), t2 = b.tip(w); T3(at3(f0), t.map((x, j) => lerp(x, t2[j], fm)), at3(f1)); f0 = f1; } } }
    const put3 = (g, tag, fn) => { g = g.index ? g.toNonIndexed() : g; smoothN(g, 80); const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c, q.getY(i)); xp.push(p.getX(i), p.getY(i), p.getZ(i)); xn.push(q.getX(i), q.getY(i), q.getZ(i)); xc.push(c.r, c.g, c.b); xb.push(.5, 1, tag); } };
     
    const root = C('#6a463c'), rootL = C('#b08a66'), fern = C('#1f7a63'), fernL = C('#8fdc7e'); let ns = 0, nr = 0, nf = 0;
    for (const l of bank.lips) { if (l.rim) continue; let sS = 1, sR = .5, sF = 1.4; l.p.forEach((p, i) => { sS -= .4; sR -= .4; sF -= .4; if (p.k < .75 || p.fall < .9) return; const foot = p.y - p.fall, a = Math.atan2(p.ox, p.oz);
        if (sS < 0) { sS = 1.1 + r() * 2.4; const f = .2 + r() * .55, s = .26 + r() * .3, u = .38 + (1 - f) * .75, x = p.x + p.ox * u, z = p.z + p.oz * u, y = main.local(x, z); if (y > -50 && y < p.y - .3 && !brink(x, z)) { const g = new T.IcosahedronGeometry(1, 1), gp = g.attributes.position; for (let k = 0; k < gp.count; k++) { const e = 1 + .24 * noise(gp.getX(k) * 1.4 + i, gp.getY(k) * 1.4, gp.getZ(k) * 1.4); const Y = gp.getY(k); gp.setXYZ(k, gp.getX(k) * e, Math.max(-.62, Math.min(.5, Y)) * e, gp.getZ(k) * e); } move(g, x - p.ox * .08, y, z - p.oz * .08, (r() - .5) * .25, a + (r() - .5) * .5, (r() - .5) * .25, s * 1.5, s * .8, s * .85); put3(g, 2, (x, y, z, c) => main.ground(x, z, y, c)); ns++; } }
        if (sR < 0 && p.fall > 1.1) { sR = .8 + r() * 2.6; const Ln = Math.min(p.fall * .75, .5 + r() * 1.1), pts = []; for (let k = 0; k <= 4; k++) { const v = k / 4, d = v * Ln, u = .2 + .3 * v + .13 * Math.sin(v * 5 + i), w = Math.sin(v * 3 + i * 1.7) * .16, x = p.x + p.ox * u - p.oz * w, z = p.z + p.oz * u + p.ox * w; pts.push(V3(x, Math.max(p.y - .12 - d, main.local(x, z) + .015), z)); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 5, .034 + r() * .02, 4, false), gp = g.attributes.position; for (let k = 0; k <= 5; k++) { const ce = g.parameters.path.getPointAt(k / 5), tp = 1 - .7 * k / 5; for (let s = 0; s < 5; s++) { const o = k * 5 + s; gp.setXYZ(o, lerp(ce.x, gp.getX(o), tp), lerp(ce.y, gp.getY(o), tp), lerp(ce.z, gp.getZ(o), tp)); } } put3(g, 1, (x, y, z, c, ny) => c.copy(root).lerp(rootL, clamp(ny * .5 + .4))); nr++; }
        if (sF < 0) { sF = 1.2 + r() * 2.6; const u = 1.35 + r() * .35, x = p.x + p.ox * u, z = p.z + p.oz * u, y = main.local(x, z); if (y < -50 || y > p.y - .6 || solidAt(x, z) || brink(x, z)) return; const s = .3 + r() * .22, nb = 6; for (let b = 0; b < nb; b++) { const t = b / nb * 6.283 + r() * .6, cx = Math.cos(t), cz = Math.sin(t), L = s * (.8 + r() * .5), w = L * .2, v = (k, side, sh) => { const d = L * k, h = L * (1.25 * k - .85 * k * k), f = w * Math.sin(Math.min(1, k * 1.15 + .18) * Math.PI) * side; c.copy(fern).lerp(fernL, k * .85).multiplyScalar(sh); return [x + cx * d - cz * f, y + h + .01, z + cz * d + cx * f, cx * -.35, .93, cz * -.35, c.r, c.g, c.b, .5, 1]; }, two = (A, B, D) => { tri(A, B, D); tri(A, D, B); }; for (const [k0, k1] of [[0, .5], [.5, 1]]) { const m0 = v(k0, 0, .7), m1 = v(k1, 0, .75), a0 = v(k0, 1, 1), b0 = v(k0, -1, 1), a1 = v(k1, 1, 1), b1 = v(k1, -1, 1); two(m0, a0, m1); two(m0, m1, b0); if (k1 < 1) { two(a0, a1, m1); two(b0, m1, b1); } } } nf++; } }); }
    const m = xp.length / 3, cat = (a, b) => { const o = new Float32Array((n + m) * 3); o.set(a); o.set(b, n * 3); return new T.BufferAttribute(o, 3); };
    geo.setAttribute('position', cat(P0.array, xp)); geo.setAttribute('normal', cat(N0.array, xn)); geo.setAttribute('color', cat(col, xc)); geo.setAttribute('bank', cat(bk, xb)); geo.computeBoundingSphere(); geo.computeBoundingBox(); if (ix0) { const m0 = ix0.count, a = new (n + m < 65536 ? Uint16Array : Uint32Array)(m0 + m); a.set(ix0.array); for (let i = 0; i < m; i++) a[m0 + i] = n + i; geo.setIndex(new T.BufferAttribute(a, 1)); }  
    Object.assign(bank, { tris: m / 3, ns, nr, nf, ms: performance.now() - t0 }); }
  const brink = (x, z) => Math.hypot(x, z) > main.outline(Math.atan2(z, x)) * .94;
  const solidAt = (x, z) => colliders.some(q => q.y1 > main.y && (q.y0 || 0) < main.y + 6 && Math.hypot(q.x - x, q.z - z) < q.r + .15);
  if (BANKS) { addEventListener('DOMContentLoaded', dressBanks); }  

   
  const v3 = c => { const k = C(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
  let UN = null;
  function materials() { const [a, b] = pictures(); UN = { uYM: { value: tex }, uYA: { value: a }, uYB: { value: b }, ...(BANKS ? { uYC: { value: stonePicture() } } : {}) };
    const m = flat({ rim: .35 }), f0 = m.onBeforeCompile; m.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, UN); const B = (t, e = '') => BANKS ? t : e;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYP;' + B(' attribute vec3 bank; varying vec3 vBK, vBQ;')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvYP = vec3(position.x, normal.y, position.z);' + B(' vBK = bank; vBQ = vec3(normal.x, position.y, normal.z);'));
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYP; uniform sampler2D uYM, uYA, uYB; vec2 yTilt; float yLamp, yOn;' + B(' varying vec3 vBK, vBQ; uniform sampler2D uYC; vec3 bTilt; float bOn;')).replace('#include <color_fragment>', `#include <color_fragment>
        vec4 ym = texture2D(uYM, vYP.xz / ${S_M.toFixed(1)} + .5), ya = texture2D(uYA, vYP.xz / ${TILE.toFixed(1)}), yb = texture2D(uYB, vYP.xz / ${TILE.toFixed(1)});
        ${B('float bPart = step(.5, vBK.z);')} float yUp = smoothstep(.62, .82, vYP.y)${B(' * (1. - bPart)')}, yE = ym.r + (yb.a - .5) * .62, yD = smoothstep(.4, .54, yE) * yUp, yLip = smoothstep(.16, .4, yE) * yUp * (1. - yD);
        float yP = textureLod(uYM, (vYP.xz + (yb.rg - .5) * 2.4) / ${S_M.toFixed(1)} + .5, 0.).g, yS = smoothstep(.36, .44, yP + (ya.a - .5) * .3) * yUp, yT = yS * smoothstep(.12, .5, ya.b);
        vec3 yEarth = mix(${v3('#8f5638')}, ${v3('#d39a63')}, yb.b), yStone = mix(${v3('#85707f')}, ${v3('#c4a9a2')}, ya.a) * (.8 + .24 * ya.b);
        yEarth = mix(yEarth, mix(${v3('#6b4a3c')}, diffuseColor.rgb * .8, smoothstep(.95, .35, yP) * .85), yS * .9); // between the stones: dark earth, then moss towards the rim
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .38 * yLip), mix(yEarth * (.78 + .22 * smoothstep(.4, .75, yE)), yStone, yT), max(yD, yT));
        diffuseColor.rgb *= 1. - ym.b * vec3(.5, .46, .36)${B(' * (1. - bPart)')}; yTilt = (ya.rg - .5) * 2. * yS; yOn = max(yD, yT); yLamp = ym.a * mix(.55, 1., yOn);${B(`
        bTilt = vec3(0.); bOn = 0.;
        { vec2 bx = vec2(vYP.z, vBQ.y) / vec2(${BW.toFixed(1)}, ${BH.toFixed(1)}), bz = vec2(vYP.x, vBQ.y) / vec2(${BW.toFixed(1)}, ${BH.toFixed(1)}) + vec2(.37, 0.); vec2 bxx = dFdx(bx), bxy = dFdy(bx), bzx = dFdx(bz), bzy = dFdy(bz); // read only where the ground is steep: the flat yard pays nothing for this
          float bS = (1. - smoothstep(.66, .86, vYP.y)) * vBK.y * (1. - bPart); if (vBK.z > 1.5) bS = 1.;
          if (bS > .01) { vec4 ca = textureGrad(uYC, bx, bxx, bxy), cb = textureGrad(uYC, bz, bzx, bzy); float wa = abs(vBQ.x) + ca.b * .22, wb = abs(vBQ.z) + cb.b * .22, w = smoothstep(-.09, .09, wa - wb); vec4 q = mix(cb, ca, w); float rel = vBK.x + (q.a - .5) * .22 + (yb.a - .5) * .3;
            float own = step(1.5, vBK.z), turf = max(max(smoothstep(.86, .98, rel), 1. - smoothstep(.02, .2, rel)) * (1. - own), smoothstep(.56 + .1 * own, .8 + .12 * own, vYP.y + (q.b - .5) * .4) * (.75 - .2 * own));
            float ledge = smoothstep(.5, .7, q.g) * smoothstep(.35, .6, q.b);
            vec3 st = mix(${v3('#6d5468')}, ${v3('#c99c93')}, q.a); st = mix(st, ${v3('#e8c6b0')}, ledge * .6) * (.5 + .74 * smoothstep(.15, .85, q.b)); st = mix(st, ${v3('#38293f')}, (1. - smoothstep(.08, .3, q.b)) * .62);
            float moss = smoothstep(.62, .9, yb.a * .55 + yb.b * .3 + ledge * .3 + (1. - vBK.x) * .22); st = mix(st, diffuseColor.rgb * vec3(.62, .72, .6), moss * .75);
            bOn = smoothstep(.35, .65, bS + (q.b - .5) * .5) * (1. - turf); diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .8, bS), st, bOn);
            vec2 tl = (q.rg - .5) * 2.; bTilt = vec3(tl.x * (1. - w), tl.y, tl.x * w) * bOn; } }`)}`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normal + (viewMatrix * vec4(yTilt.x, 0., yTilt.y, 0.)).xyz * .62' + B(' + (viewMatrix * vec4(bTilt, 0.)).xyz * .85') + ');')
        .replace('#include <opaque_fragment>', `outgoingLight += mix(vec3(1., .74, .46) * dot(diffuseColor.rgb, vec3(.33)) * .8 + diffuseColor.rgb * .16, diffuseColor.rgb * vec3(1.5, .82, .34), clamp(yOn, 0., 1.)) * yLamp * uNight * 1.9;\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'homeground' + (BANKS ? 'B' : ''); main.group.children[0].material = m; mat = m;
    const g = MAT.grass, g0 = g.onBeforeCompile, k0 = g.customProgramCacheKey(); g.onBeforeCompile = s => { g0(s); Object.assign(s.uniforms, UN);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uYM; uniform float uNight;').replace('#include <color_vertex>', `#include <color_vertex>
        #ifdef USE_INSTANCING
        { vec3 yo = instanceMatrix[3].xyz; if (abs(yo.y - ${(main.y + 2).toFixed(1)}) < 7. && max(abs(yo.x), abs(yo.z)) < 29.) { vec4 yq = textureLod(uYM, yo.xz / ${S_M.toFixed(1)} + .5, 0.); vColor.rgb *= (1. - yq.b * vec3(.5, .46, .36)) ; float yl = yq.a * uNight; vColor.rgb = mix(vColor.rgb, vec3(1., .72, .42) * dot(vColor.rgb, vec3(.33)), .72 * yl) * (1. + 2.1 * yl); } }
        #endif`); };
    g.customProgramCacheKey = () => k0 + 'hg'; g.needsUpdate = true; }
  let mat = null;
  const bare = (x, z) => Math.max(read(base, x, z, D), read(base, x, z, P));

   
  function prep(lists) { still(); now.set(base); goal.set(base); send(); materials(); const mi = islands.indexOf(main), left = {};
    for (const k of ['grass', 'fl', 'pod', 'fan', 'cap']) { const n = lists[k].length; lists[k] = lists[k].filter(o => { if (o.ii !== mi) return true; const v = bare(o.x, o.z); if (v > (k === 'grass' ? .46 : .2)) return false; if (k === 'grass' && v > .04) o.s *= 1 - v * .95; return true; }); left[k] = n - lists[k].length; } if (HELD.rims) lists.grass = rimGrass(lists.grass); if (BANKS) { lists.grass = lipGrass(lists.grass); tick.push(() => { if (!dressed) dressBanks(); }); } api.left = left; }

   
  const G = 120, gs = S_M / G, gx = i => (i + .5) * gs - S_M / 2, gi = x => clamp(Math.floor((x + S_M / 2) / gs), 0, G - 1);
  let hgt = null; const SKIP = /^(yardoffer|skiff|cart|find|griffin|gwild|gpet|hoop|seam)/, roams = new Set(), was = new Map(), known = new Set(), byHome = () => Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < main.R + 8 && Math.abs(hero.pos.y - main.y) < 16;    
  const places = () => stations.filter(s => { if (!s.hidden || yard.lay || !s.hidden()) { if (s.hidden && !yard.lay) known.add(s); return true; } if ((window.HELD || {}).even === 0 || byHome()) { known.delete(s); return false; } return known.has(s); }).filter(s =>  !SKIP.test(s.id) && !roams.has(s) && Math.hypot(s.x - main.x, s.z - main.z) < main.R * .95).map(s => ({ s, id: s.id, x: s.x, z: s.z, y: s.y ?? groundAt(s.x, s.z, main.y + 8), r: s.r || 1.5 })).filter(s => Math.abs(s.y - main.at(s.x, s.z)) < 1.2);
  let cost0 = null, bare0 = null;  
  function trails(L) { if (!hgt) { hgt = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) hgt[j * G + i] = main.at(gx(i), gx(j)); }
    if (!cost0) { const cost = cost0 = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = gx(i), z = gx(j), h = hgt[j * G + i]; cost[j * G + i] = h < -5 || Math.hypot(x - POND.x, z - POND.z) < POND.r + .9 || streamDist(x, z) < 1.9 ? 1e6 : 1 + .7 * (noise(x * .45, 8, z * .45) * .5 + .5); } bare0 = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (bare(gx(i), gx(j)) > .8) bare0.push(j * G + i); }
    const cost = new Float32Array(cost0), dist = new Float32Array(G * G).fill(1e9), from = new Int32Array(G * G).fill(-1);
    for (const c of colliders) { if (!(c.y1 > main.y) || (c.y0 || 0) > main.y + 7 || Math.hypot(c.x, c.z) > 32) continue; const r = c.r + .75; for (let j = gi(c.z - r); j <= gi(c.z + r); j++) for (let i = gi(c.x - r); i <= gi(c.x + r); i++) { const d = Math.hypot(gx(i) - c.x, gx(j) - c.z); if (d < r) cost[j * G + i] += d < c.r ? 14 : 5; } }
    for (const n of typeof nodes !== 'undefined' ? nodes : []) if (n.isle === 'main') { const r = (n.r || 1) + .8; for (let j = gi(n.z - r); j <= gi(n.z + r); j++) for (let i = gi(n.x - r); i <= gi(n.x + r); i++) if (Math.hypot(gx(i) - n.x, gx(j) - n.z) < r) cost[j * G + i] += 8; }
    const heap = [], push = (d, k) => { let i = heap.push([d, k]) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const o = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return o; };
    for (const k of bare0) { dist[k] = 0; push(0, k); }
    while (heap.length) { const [d, k] = pop(); if (d > dist[k]) continue; if (d > 130) break; const i = k % G, j = (k - i) / G; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b || i + a < 0 || j + b < 0 || i + a >= G || j + b >= G) continue; const q = (j + b) * G + i + a, st = Math.hypot(a, b) * gs, sl = Math.abs(hgt[q] - hgt[k]) / st; if (sl > 1.25) continue; const e = d + st * cost[q] * (1 + sl * 3); if (e < dist[q]) { dist[q] = e; from[q] = k; push(e, q); } } }
    return L.map(s => { let best = -1, bd = 120; const R = Math.min(1.6, s.r); for (let j = gi(s.z - R); j <= gi(s.z + R); j++) for (let i = gi(s.x - R); i <= gi(s.x + R); i++) { const k = j * G + i, d = dist[k] + Math.hypot(gx(i) - s.x, gx(j) - s.z) * 2; if (d < bd && Math.abs(hgt[k] - s.y) < 1) { bd = d; best = k; } } if (best < 0) return null; const pts = []; for (let k = best; k >= 0; k = from[k]) pts.push([gx(k % G), gx(Math.floor(k / G))]); if (pts.length < 2) return pts; const thin = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1); return curve(thin); }); }

   
  const wood = C('#8d583f'), woodD = C('#6d4440'), brass = C('#e0b04e'), brassD = C('#a97a35'), dark = C('#3a3140'), stone = C('#8a7482'), stoneL = C('#b59d9d');
  const lathe = (pts, n) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n), rod = (a, b, h, n, ...m) => move(new T.CylinderGeometry(a, b, h, n, 1), ...m);
  const LAMP = (() => { const arm = new T.CatmullRomCurve3([V3(0, 1.32, 0), V3(.02, 1.62, 0), V3(.17, 1.8, 0), V3(.36, 1.76, 0), V3(.42, 1.64, 0)]), at = [.42, 1.4, 0];
    return merge([paint(move(rough(new T.SphereGeometry(.23, 9, 6), .2, 3, 4), 0, .03, 0, 0, 0, 0, 1, .62, 1), (v, c) => c.copy(stone).lerp(stoneL, clamp(v.y * 6))), paint(rod(.042, .07, 1.32, 7, 0, .7, 0), (v, c) => c.copy(woodD).lerp(wood, clamp(v.y / 1.3))), paint(move(new T.TorusGeometry(.062, .018, 5, 10), 0, .5, 0, Math.PI / 2), brass), paint(move(new T.TorusGeometry(.05, .02, 5, 10), 0, 1.33, 0, Math.PI / 2), brass), paint(new T.TubeGeometry(arm, 9, .026, 6, false), dark), paint(move(new T.SphereGeometry(.036, 7, 5), .42, 1.63, 0), brass),
      paint(lathe([[.1, .06], [.14, .065], [.135, .085], [.05, .15], [.035, .19], [.001, .2]], 10).translate(...at), (v, c) => c.copy(v.y > at[1] + .12 ? brass : brassD)), paint(lathe([[.001, -.1], [.075, -.095], [.105, -.03], [.1, .04], [.08, .07]], 10).translate(...at), (v, c) => c.set('#ffd489'), HELD.evening ? -.62 : .62), paint(lathe([[.001, -.15], [.05, -.14], [.085, -.105], [.09, -.085], [.07, -.08]], 10).translate(...at), brassD),
      ...[0, 1, 2, 3].map(i => paint(rod(.009, .009, .16, 4, at[0] + Math.cos(i * 1.571 + .785) * .1, at[1] - .01, Math.sin(i * 1.571 + .785) * .1), dark))]); })();
  const ROCK = [2, 5, 8].map(s => paint(rough(new T.IcosahedronGeometry(1, 1), .22, 1.2, s), (v, c) => c.copy(stone).multiplyScalar(.82).lerp(stoneL, smooth(-.1, .8, v.y))));
  let lamps = [], rocks = [];
  let posts_ = null, rocks_ = null;  
  function clearOf(x, z, belts, L, R) { let s = 0; for (const q of L) { const d = Math.hypot(q.x - x, q.z - z); if (d < R + .9) s += R + .9 - d; } for (const c of posts_ || (posts_ = colliders.filter(c => c.y1 > main.y && !((c.y0 || 0) > main.y + 6)))) { const d = Math.hypot(c.x - x, c.z - z) - c.r; if (d < R) s += R - d; } for (const n of rocks_ || (rocks_ = typeof nodes !== 'undefined' ? nodes.filter(n => n.isle === 'main') : [])) { const d = Math.hypot(n.x - x, n.z - z) - (n.r || 1); if (d < R) s += R - d; } for (const f of yard.feet) { const d = Math.hypot(f[0] - x, f[1] - z); if (d < R + .4) s += R + .4 - d; } for (const b of belts) for (let i = 0, n = Math.ceil(b.len / .5); i <= n; i++) { b.curve.getPointAt(i / n, Pt); const d = Math.hypot(Pt.x - x, Pt.z - z); if (d < R + .3) s += R + .3 - d; } return s; }
  const Pt = V3();
  function lampSites(belts, L) { const old = lamps; lamps = []; const cand = []; const along = (pts, off, step) => { let acc = step * .5; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b) || 1; acc += l; if (acc < step) continue; acc = 0; for (const s of [-1, 1]) cand.push({ x: a - (d - b) / l * off * s, z: b + (c - a) / l * off * s, ry: Math.atan2(-(b - (b + (c - a) / l * off * s)), a - (a - (d - b) / l * off * s)) }); } };
    along(line, 1.75, .9);  
    for (const o of old) if (cand.some(c => Math.hypot(c.x - o.x, c.z - o.z) < .3) && clearOf(o.x, o.z, belts, L, .45) < .05) lamps.push(o);
    cand.forEach((c, i) => { if (lamps.length >= 7 || lamps.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 5.6) || Math.max(read(goal, c.x, c.z, D), bare(c.x, c.z)) > .45 || clearOf(c.x, c.z, belts, L, .45) > .02) return; const y = main.at(c.x, c.z); if (y < main.y - 3) return; lamps.push({ ...c, y }); }); }
  function rockSites(belts, L) { rocks = []; const r = rng(12); let last = null; for (const [x, z, R] of COURT) for (let a = 0; a < 6.28; a += .5 / R) { const px = x + Math.cos(a) * (R + .34), pz = z + Math.sin(a) * (R + .34); if (COURT.some(c => Math.hypot(c[0] - px, c[1] - pz) < c[2] + .3)) continue; const k = r(), s = .13 + r() * .17, t = r() * 6; if (k < .3 || last && Math.hypot(last.x - px, last.z - pz) < last.s + s * .8) continue; if (line.some(q => Math.hypot(q[0] - px, q[1] - pz) < 1.5) || clearOf(px, pz, belts, L, .3) > .3) continue; const e = [[.4, 0], [-.4, 0], [0, .4], [0, -.4]].some(([u, v]) => read(goal, px + u, pz + v, D) > .7 && bare(px + u, pz + v) < .3); if (e) continue; rocks.push(last = { x: px, z: pz, s, t, k: rocks.length % 3, y: main.at(px, pz) }); } }

   
  let hurry = true, moving = 0, laid = '';
  function lay(belts) { posts_ = rocks_ = null; const E = yard.ends(), L = places(); for (const e of E) if (!L.some(q => q.id === e.id)) L.push({ id: e.id, x: e.x, z: e.z, y: main.at(e.x, e.z), r: 1.6 }); const ways = trails(L); goal.set(base);
    ways.forEach((w, n) => { const s = L[n]; if (!w) return; for (let i = 0; i < w.length - 1; i++) seg(goal, ...w[i], ...w[i + 1], .34 + .1 * noise(w[i][0] * .8, 5, w[i][1] * .8), D, .92, .42); });
    for (const s of L) { const e = E.find(q => q.id === s.id); if (e || !ways[L.indexOf(s)]) continue; if (read(base, s.x, s.z, P) < .5) dot(goal, s.x, s.z, .55, D, .85, .5); }
    for (const s of L) if (/^(stock|bench|smelter)$/.test(s.id) && read(base, s.x, s.z, P) < .6) { const m = yard.movable[s.id], q = m && m.now || s; dot(goal, q.x, q.z, m ? m.R + .15 : 1.4, P, 1, .6); dot(goal, q.x, q.z, m ? m.R + .4 : 1.6, D, 1, .5); }  
    for (const e of E) { const pot = /^pot/.test(e.id); dot(goal, e.x, e.z, pot ? 1.25 : 1, D, 1, .5); if (pot || e.id === 'drill') dot(goal, e.x, e.z, 1.35, P, .8, .6); }
    for (const c of colliders) if (c.y1 > main.y && (c.y0 || 0) < main.y + 7 && c.r < 2.6 && Math.hypot(c.x, c.z) < 28 && !((rocks_ || (rocks_ = typeof nodes !== 'undefined' ? nodes.filter(n => n.isle === 'main') : [])).some(n => Math.hypot(n.x - c.x, n.z - c.z) < .3)) && Math.abs((c.y0 || 0) + 1 - main.at(c.x, c.z)) < 1.6) dot(goal, c.x, c.z, c.r * .75, SH, .85, c.r * .55 + .25);
    for (const b of belts) { const q = b.curve.getPoints(Math.ceil(b.len / .8)); for (let i = 0; i < q.length - 1; i++) { seg(goal, q[i].x, q[i].z, q[i + 1].x, q[i + 1].z, .3, D, .62, .4); seg(goal, q[i].x, q[i].z, q[i + 1].x, q[i + 1].z, .2, SH, .5, .3); } }
    lampSites(belts, L); rockSites(belts, L); for (const o of lamps) { const x = o.x + Math.cos(o.ry) * .42, z = o.z - Math.sin(o.ry) * .42; dot(goal, x, z, .4, LI, 1, 2.6); dot(goal, o.x, o.z, .2, SH, .7, .3); } for (const o of rocks) dot(goal, o.x, o.z, o.s * .9, SH, .6, .22);
    if (hurry) { now.set(goal); send(); hurry = false; } else moving = 1; api.L = L; api.ways = ways; laid = places().map(q => q.id + q.x.toFixed(1) + q.z.toFixed(1)).join();
    return [...lamps.map(o => move(LAMP.clone(), o.x, o.y - .04, o.z, 0, o.ry, .03)), ...rocks.map(o => move(ROCK[o.k].clone(), o.x, o.y + o.s * .12, o.z, .2 * Math.sin(o.t), o.t, .2 * Math.cos(o.t), o.s * 1.25, o.s * .72, o.s))]; }
  const mown = (x, z, tall) => Math.max(read(goal, x, z, D), read(goal, x, z, P)) > (tall ? .42 : .5) || lamps.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < .1);

  addEventListener('DOMContentLoaded', () => { if (typeof yard === 'undefined' || !yard.refresh) return; yard.mow = mown; yard.dress(lay); let wait = 0, sig = '', step = 0;
    tick.push((t, dt) => { if (typeof S === 'undefined' || !S || !playing() || Math.abs(hero.pos.y - main.y) > 90 || Math.hypot(hero.pos.x, hero.pos.z) > 110) return;
      if (moving > 0 && (step -= dt) < 0) { step = .1; let d = 0; for (let i = 0; i < now.length; i++) { const e = goal[i] - now[i]; if (e) { now[i] = Math.abs(e) < .01 ? goal[i] : now[i] + e * .16; d = 1; } } send(); moving = d; }  
      if ((wait -= dt) < 0) { wait = 1.5; if (yard.lay) return; const pl = places(); for (const q of pl) { const o = was.get(q.s); if (o && !/^(stock|bench|smelter)$/.test(q.id) && Math.hypot(o[0] - q.x, o[1] - q.z) > .05) roams.add(q.s); was.set(q.s, [q.x, q.z]); } const s = pl.filter(q => !roams.has(q.s)).map(q => q.id + q.x.toFixed(1) + q.z.toFixed(1)).join(); if (s !== sig) { sig = s; if (s !== laid) yard.refresh();   } } }); });
  const api = { prep, bare, mown, get mat() { return mat; }, get lamps() { return lamps; }, get rocks() { return rocks; }, now, goal, read, COURT, tex, bank };
  return api;
})();
