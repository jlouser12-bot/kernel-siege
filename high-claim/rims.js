 




const rims = (() => {
  if (!(window.HELD && HELD.rims)) return null;
  const TAU = Math.PI * 2, NB = 72, FAR = 70, stats = { isles: 0, tris: 0, ms: 0 }, done = new WeakSet();
  const SIX = !!HELD.rims6, six = i => { if (!SIX) return false; if (!i.six6) { i.six6 = 2; for (const k in ISLES) if (ISLES[k] === i && /^ruin\d/.test(k)) i.six6 = 1; } return i.six6 === 1; };
   
  const SEV = !!HELD.rims7, ids7 = new WeakMap(), sev = i => { if (!SEV) return 0; let v = ids7.get(i); if (v === undefined) { v = 0; for (const k in ISLES) if (ISLES[k] === i && /^ember\d/.test(k)) v = /^ember3\d/.test(k) && k !== 'ember33' ? 2 : k === 'ember2' ? 3 : 1; ids7.set(i, v); } return v; };
  function ash(isl, geo, kind) { const P = geo.attributes.position, N = geo.attributes.normal, K = geo.attributes.color, sd = isl.seed || 1, to = kind === 3 ? [.72, .52, .26] : [.5, .41, .37], c = K.array.slice();
    for (let i = 0; i < P.count; i++) { const u = smooth(.5, .85, N.getY(i)), y = P.getY(i); if (u <= 0 || y < -2) continue; const x = P.getX(i), z = P.getZ(i), n = noise(x * .42 + sd, 5, z * .42) * .5 + .5, m = noise(x * 1.5, sd, z * 1.5) * .5 + .5, w = u * (kind === 3 ? .35 + .35 * n : .22 + .62 * smooth(.3, .72, n * .6 + m * .4)); for (let k = 0; k < 3; k++) c[i * 3 + k] = lerp(c[i * 3 + k], to[k], w); }
    geo.setAttribute('color', new T.BufferAttribute(c, 3));
    if (kind === 3 && typeof SCATTER !== 'undefined') for (const q of SCATTER) { const m = q.m, A = m && m.instanceMatrix.array, k = m && m.instanceColor; if (!k || q.mat !== MAT.grass) continue; let hit = 0; for (let i = 0; i < m.count; i++) { if (Math.abs(A[i * 16 + 13] - isl.y) > 9 || Math.hypot(A[i * 16 + 12] - isl.x, A[i * 16 + 14] - isl.z) > isl.R + 1) continue; hit = 1; const v = i * 3; k.array[v] = lerp(k.array[v], .95, .5); k.array[v + 1] = lerp(k.array[v + 1], .74, .5); k.array[v + 2] = lerp(k.array[v + 2], .34, .5); } if (hit) k.needsUpdate = true; } }  
  const pick = i => !i.main && !i.solo && (six(i) || sev(i) || islands.indexOf(i) < 70 && i.y > -5 && i.y < 212) && i.R < 14.5 && i.R >= 1.7;
  const STONE = [.47, .42, .34];
   
  const nearRim = (was, c, R, geo, base) => function (rr, ss, cam) { was.apply(this, arguments); const d = Math.hypot(cam.position.x - c.x, cam.position.y - c.y, cam.position.z - c.z) - R; geo.drawRange.count = d < FAR ? Infinity : base; };
  function rim(isl) {
    if (done.has(isl) || !pick(isl)) return; done.add(isl); const mesh = isl.group.children[0]; if (!mesh || !mesh.isMesh) return;
    const geo = mesh.geometry, P = geo.attributes.position, N = geo.attributes.normal; let K = geo.attributes.color; if (!P || !N || !K || Object.keys(geo.attributes).length > 3 || geo.drawRange.count !== Infinity) return;
    const s7 = sev(isl); if (s7 > 1) { ash(isl, geo, s7); K = geo.attributes.color; }
    const old = six(isl), snow = !old && !s7 && isl.y > 170, R = isl.R, seed = isl.seed || 1, r = rng(seed * 17 + 5), sc = clamp(R / 6, .45, 1), n0 = P.count;
    const OT = new Float32Array(361); for (let i = 0; i <= 360; i++) OT[i] = isl.outline(i / 360 * TAU); const outl = a => { const f = (a / TAU + 1) % 1 * 360, i = f | 0; return lerp(OT[i], OT[Math.min(360, i + 1)], f - i); }, seen = new Map();
     
    const cc = new Float32Array(NB * 3), cn = new Float32Array(NB); for (let i = 0; i < n0; i++) { if (N.getY(i) < .72) continue; const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z); if (d < R * .45) continue; const a = Math.atan2(z, x), q = d / outl(a); if (q < .72 || q > .97) continue; const b = Math.floor((a / TAU + 1) % 1 * NB) % NB; cc[b * 3] += K.getX(i); cc[b * 3 + 1] += K.getY(i); cc[b * 3 + 2] += K.getZ(i); cn[b]++; }
    let any = -1; for (let b = 0; b < NB; b++) if (cn[b]) { any = b; for (let k = 0; k < 3; k++) cc[b * 3 + k] /= cn[b]; } if (any < 0) return; for (let s = 1; s <= NB; s++) { const b = (any + s) % NB, p = (b + NB - 1) % NB; if (!cn[b]) { cn[b] = 1; for (let k = 0; k < 3; k++) cc[b * 3 + k] = cc[p * 3 + k]; } }
    const tone = (a, k) => { const f = (a / TAU + 1) % 1 * NB - .5, i = Math.floor(f), u = f - i, p = (i + NB) % NB, q = (i + 1) % NB; return lerp(cc[p * 3 + k], cc[q * 3 + k], u); };
     
    const col = new Float32Array(K.array.subarray(0, n0 * 3)), nor = new Float32Array(N.array.subarray(0, n0 * 3)), lip = R < 4 ? .18 + R * .03 : Math.min(1.25, .32 + R * .035); for (let i = 0; i < n0; i++) { if (N.getY(i) < .05) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = Math.hypot(x, z); if (d < R * .45) continue; const a = Math.atan2(z, x), o = outl(a), q = d / o; if (q < .74 || q > 1.03) continue; const key = Math.round(x * 400) * 32768 + Math.round(z * 400); let h = seen.get(key); if (h === undefined) { h = -1e4; for (let e = 0; e < .9 && h < -50; e += .15) h = isl.local(x * (1 - e / d), z * (1 - e / d)); seen.set(key, h); } if (h < -50 || y > h + .5 || y < h - lip * .8 - .3) continue;
      const w = smooth(.74, .86, q), wh = snow ? .6 * smooth(.84, .99, q) : 0; for (let k = 0; k < 3; k++) col[i * 3 + k] = lerp(col[i * 3 + k], lerp(tone(a, k), [.84, .9, .98][k], wh), w);
      if (y > h - .25) { const f = smooth(.8, .92, q), ny = lerp(N.getY(i), Math.max(N.getY(i), .93), f), s0 = Math.hypot(N.getX(i), N.getZ(i)) || 1, s1 = Math.sqrt(Math.max(0, 1 - ny * ny)), ex = lerp(N.getX(i) / s0, x / d, f), ez = lerp(N.getZ(i) / s0, z / d, f), l = Math.hypot(ex, ez) || 1; nor[i * 3] = ex / l * s1; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = ez / l * s1; } }  
     
    const M = 360, len = [0]; let ox = OT[0], oz = 0; for (let i = 1; i <= M; i++) { const a = i / M * TAU, o = OT[i], x = Math.cos(a) * o, z = Math.sin(a) * o; len.push(len[i - 1] + Math.hypot(x - ox, z - oz)); ox = x; oz = z; }
    const m = Math.max(14, Math.round(len[M] / (.5 * lerp(.7, 1, sc)))), S = []; let j = 0;
    for (let i = 0; i < m; i++) { const w = i / m * len[M]; while (len[j + 1] < w) j++; const a = (j + (w - len[j]) / (len[j + 1] - len[j])) / M * TAU, o = isl.outline(a) * .996, x = Math.cos(a) * o, z = Math.sin(a) * o; S.push({ a, x, z, y: -1e4, k: 1 }); }
    S.forEach((p, i) => { const A = S[(i + m - 1) % m], B = S[(i + 1) % m]; let u = B.z - A.z, v = A.x - B.x; const l = Math.hypot(u, v) || 1; p.ox = u / l; p.oz = v / l; if (p.ox * p.x + p.oz * p.z < 0) { p.ox = -p.ox; p.oz = -p.oz; } for (let d = .02; d < .8; d += .06) { const h = isl.local(p.x - p.ox * d, p.z - p.oz * d); if (h > -50) { p.x -= p.ox * (d - .03); p.z -= p.oz * (d - .03); p.y = h + (snow ? .1 : 0); break; } }   if (p.y < -50) p.k = 0; });
    const y0 = S.map(p => p.y); S.forEach((p, i) => { const a = y0[(i + m - 1) % m], b = y0[(i + 1) % m]; if (a < -50 || b < -50 || Math.abs(y0[(i + 2) % m] - y0[(i + m - 2) % m]) > 1.1) p.k = 0; else p.y = (a + p.y * 2 + b) / 4; });
    const k0 = S.map(p => p.k); S.forEach((p, i) => { if (p.k) for (let d = 1; d < 4; d++) if (!k0[(i + d) % m] || !k0[(i + m - d) % m]) { p.k = Math.min(p.k, .2 + d * .22); } });
     
    const kerb = []; if (old) for (let i = 0; i < m - 3;) { const p = S[i], n = r() < .45 ? 3 : 2, span = [...Array(n + 1)].map((_, h) => S[i + h]); if (noise(p.x * .22 + seed * 3, 7, p.z * .22) > -.08 && span.every(q => q.k === 1) && Math.abs(span[n].y - p.y) < .3 && r() > .14) { kerb.push([i, n]); for (let h = 0; h < n; h++) S[i + h].pav = 1; i += n; } else i++; }
    const xp = [], xn = [], xc = [], tri = (a, b, c) => { for (const v of [a, b, c]) { xp.push(v[0], v[1], v[2]); xn.push(v[3], v[4], v[5]); xc.push(v[6], v[7], v[8]); } };
    const rows = S.map((p, i) => { const g0 = [tone(p.a, 0), tone(p.a, 1), tone(p.a, 2)], ge = g0.map((v, e) => lerp(v, [.2, .15, .12][e], .55)), big = noise(p.x * .6 + seed, 3, p.z * .6) * .5 + .5, fine = noise(p.x * 1.9, seed, p.z * 1.9) * .5 + .5, k = p.k;
      const lipH = (R < 4 ? .18 + R * .03 : Math.min(1.25, .32 + R * .035)), white = [.84, .9, .98], G = u => { const h = isl.local(p.x + p.ox * u, p.z + p.oz * u); return h > -50 && Math.abs(h - p.y) < 1 ? h - p.y : 0; };
      const q = (u, y, ny, sh, wh = 0) => { u = u < 0 ? u : u * k; y = y < 0 ? y * k - .1 * (1 - k) : y - .12 * (1 - k); const no = Math.sqrt(1 - ny * ny), g = p.pav && u >= 0 ? ge : g0; return [p.x + p.ox * u, p.y + y, p.z + p.oz * u, p.ox * no, ny, p.oz * no, lerp(g[0], white[0], wh) * sh, lerp(g[1], white[1], wh) * sh, lerp(g[2], white[2], wh) * sh]; };

       
      if (snow) { const out = (.12 + .26 * big) * sc, th = lipH * (.55 + .5 * big + .45 * fine * fine), u1 = -1.15 * sc, u2 = -.5 * sc; return { k, q, out, th, r: [q(u1, G(u1) - .02, .97, 1), q(u2, G(u2) + .05, .95, 1, .4), q(-.04, G(-.2) + .06, .86, 1, .62), q(out, -.12 * sc, .5, 1, .66), q(out + .03, -th * .8, .02, .9, .6), q(out - .1, -th - .06, -.5, .74, .5)] }; }
      const drop = lipH * (.2 + .75 * big * big + .2 * r()), out = (.12 + .12 * big) * sc, u1 = -.42 * sc, u2 = -.2 * sc; return { k, q, out, drop, base: lipH * .5, r: [q(u1, G(u1) - .02, .93, 1), q(u2, G(u2) + .02, .93, 1), q(out * .5, -.02, .84, 1), q(out + .04, -lipH * .5, .5, .9)] }; });
    let ice = 1; for (let i = 0; i < m; i++) { const a = rows[i], b = rows[(i + 1) % m]; if (!a.k || !b.k) continue; const A = a.r, B = b.r, p = S[i], q = S[(i + 1) % m], flip = (q.x - p.x) * p.oz - (q.z - p.z) * p.ox > 0, T3 = flip ? tri : (x, y, z) => tri(x, z, y), L = A.length - 1, at = (e, f) => A[e].map((v, h) => lerp(v, B[e][h], f));
      for (let e = 0; e < L; e++) { T3(A[e], A[e + 1], B[e]); T3(B[e], A[e + 1], B[e + 1]); }
      if (snow) { ice -= .5; if (ice < 0 && a.k === 1 && R > 2.2) { ice = .5 + r() * r() * 3.4; const c = r() < .4 ? 2 : 1; for (let h = 0; h < c; h++) { const f = c > 1 ? .2 + h * .5 : r(), Lh = (.22 + r() * r() * .95) * sc, w = .045 + Lh * .07, t = at(L, f), x = t[0] + p.ox * .05, y = t[1] + .05, z = t[2] + p.oz * .05, ring = [0, 1, 2].map(s => { const d = s / 3 * TAU + .5, u = Math.cos(d), v = Math.sin(d); return [x + u * w, y, z + v * w, u, .15, v, .62, .8, .93]; }), tip = [x, y - Lh, z, p.ox * .7, .1, p.oz * .7, .93, .98, 1]; for (let s = 0; s < 3; s++) tri(ring[s], ring[(s + 1) % 3], tip); } } }
      else { const lean = noise(p.x * .8, 2, p.z * .8) * .5, tip = (e, w) => { const s = e === 0 ? a : b; return s.q(s.out + .03 - .05 * w, -s.base - s.drop * w, .62, 1.16); }; let f0 = 0; for (let h = 0; h < 3; h++) { const f1 = h === 2 ? 1 : (h + .65 + r() * .7) / 3, fm = (f0 + f1) / 2 + lean + (r() - .5) * .3, w = s7 ? .1 + r() * .5 : (.25 + r() * r() * 1.5) * (S[i].pav ? .3 : 1), t = tip(0, w), t2 = tip(1, w); T3(at(L, f0), t.map((x, d) => lerp(x, t2[d], fm)), at(L, f1)); f0 = f1; } } }
    for (const [i, n] of kerb) { const A = S[i], B = S[i + n], lx = B.x - A.x, lz = B.z - A.z, L = Math.hypot(lx, lz), tx = lx / L, tz = lz / L, mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, s = Math.sign(tz * A.ox - tx * A.oz) || 1, ox = tz * s, oz = -tx * s, my = (A.y + B.y) / 2, sl = (B.y - A.y) / L;
      const two = r() < .4 && R > 6 ? 2 : 1; for (let c = 0; c < two; c++) { const w = L * (c ? .3 + r() * .14 : .46 - r() * .05), sh = c ? (r() - .5) * L * .3 : 0, o1 = (c ? .1 : .2) + r() * .12, o0 = -.34 - r() * .16, h = .3 + r() * .1, y1 = c ? -.36 : .065 + r() * .035, tw = (r() - .5) * .1, tl = (r() - .35) * .12, k = .82 + r() * .3, b = .045, chip = r() < .35 ? 1 + (r() * 2 | 0) : 0;
        const pt = (u, d, y) => { const U = u + d * tw + sh; return [mx + tx * U + ox * d, my + y1 - y + U * sl - d * tl, mz + tz * U + oz * d]; }, face = (q, f) => { let N3 = [0, 0, 0]; q.forEach((a, z) => { const n = q[(z + 1) % q.length]; N3[0] += (a[1] - n[1]) * (a[2] + n[2]); N3[1] += (a[2] - n[2]) * (a[0] + n[0]); N3[2] += (a[0] - n[0]) * (a[1] + n[1]); }); const a = q[0], l = Math.hypot(...N3), cx = pt(0, (o0 + o1) / 2, h / 2); if (l < 1e-4) return; if (N3[0] * (a[0] - cx[0]) + N3[1] * (a[1] - cx[1]) + N3[2] * (a[2] - cx[2]) < 0) { q = q.slice().reverse(); N3 = N3.map(z => -z); } const v = q.map(z => [...z, N3[0] / l, N3[1] / l, N3[2] / l, STONE[0] * k * f, STONE[1] * k * f, STONE[2] * k * f]); for (let z = 1; z < v.length - 1; z++) tri(v[0], v[z], v[z + 1]); };
         
        const g = [chip === 1 ? .2 : b, chip === 2 ? .2 : b], T1 = [[-w + b, o0], [w - b, o0], [w - b, o1 - g[1]], [w - g[1], o1 - b], [-w + g[0], o1 - b], [-w + b, o1 - g[0]]], T2 = [[-w, o0], [w, o0], [w, o1 - g[1]], [w - g[1], o1], [-w + g[0], o1], [-w, o1 - g[0]]];
        face(T1.map(([u, d]) => pt(u, d, 0)), 1.1); for (let e = 1; e < 6; e++) { const f = (e + 1) % 6; face([pt(...T1[e], 0), pt(...T1[f], 0), pt(...T2[f], b), pt(...T2[e], b)], 1.22); face([pt(...T2[e], b), pt(...T2[f], b), pt(...T2[f], h), pt(...T2[e], h)], e === 3 ? .95 : .78); } face(T2.slice(1).concat([T2[0]]).map(([u, d]) => pt(u, d, h)), .5); } }
    const e = xp.length / 3; if (!e) return; const cat = (a, x) => { const o = new Float32Array((n0 + e) * 3); o.set(a.array.subarray(0, n0 * 3)); o.set(x, n0 * 3); return new T.BufferAttribute(o, 3); }, ix = geo.index, base = ix ? ix.count : n0;
    geo.setAttribute('position', cat(P, xp)); geo.setAttribute('normal', cat({ array: nor }, xn)); geo.setAttribute('color', cat({ array: col }, xc)); if (ix) { const a = new (n0 + e < 65536 ? Uint16Array : Uint32Array)(base + e); a.set(ix.array); for (let i = 0; i < e; i++) a[base + i] = n0 + i; geo.setIndex(new T.BufferAttribute(a, 1)); }
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const c = isl.group.position, was = mesh.onBeforeRender; mesh.onBeforeRender = nearRim(was, c, R, geo, base);
    stats.isles++; stats.tris += e / 3;
  }
  let ran = false; const all = () => { if (ran) return; ran = true; const t0 = performance.now(); for (const i of islands) rim(i); stats.ms = performance.now() - t0; };
  tick.push(() => { if (!ran) all(); }); addEventListener('DOMContentLoaded', all);  
  return { stats, all, pick, sev };
})();
