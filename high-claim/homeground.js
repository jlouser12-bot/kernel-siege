/* homeground.js: the ground of the home yard, so the pieces standing on it read as one place.
   A paved court where the old machines stand, worn earth on the path, and thin trodden trails that find their own way to
   everything he has built or set down. Soft shade under each piece, a few path lanterns with a pool of light on the ground at night.
   Behind HELD.homeground. Writes nothing to the save. Loaded after core.js; world.js calls prep() once, before it plants the grass.
   Drawing: no new draws. The ground is the island's own mesh with three small textures; the lanterns and edge stones go into the yard's one merged frame. */
const homeGround = (() => {
  if (!(window.HELD && HELD.homeground)) return null;
  const S_M = 60, N = 256, TILE = 6, TN = 512; // the map of the yard: 60 m across, 256 squares. The stone pattern repeats every 6 m
  const D = 0, P = 1, SH = 2, LI = 3; // what the map holds: earth, paving, shade, lamplight
  const COURT = [[1.2, -4.3, 1.7], [3.8, -4, 2.5], [6.8, -3.4, 2.6], [10.2, -2.4, 2.3], [9, -5.6, 2.1], [5.6, -1.3, 1.5]];
  const idx = v => (v / S_M + .5) * N - .5;
  const make = () => new Float32Array(N * N * 4);
  const soft = (d, w, f) => { const t = clamp((w + f - d) / (2 * f)); return t * t * (3 - 2 * t); };
  function seg(A, x0, z0, x1, z1, w, ch, k = 1, f = .4) { const m = w + f, dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; const i0 = Math.max(0, Math.floor(idx(Math.min(x0, x1) - m))), i1 = Math.min(N - 1, Math.ceil(idx(Math.max(x0, x1) + m))), j0 = Math.max(0, Math.floor(idx(Math.min(z0, z1) - m))), j1 = Math.min(N - 1, Math.ceil(idx(Math.max(z0, z1) + m)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ((i + .5) / N - .5) * S_M, z = ((j + .5) / N - .5) * S_M, t = clamp(((x - x0) * dx + (z - z0) * dz) / l2), v = soft(Math.hypot(x - x0 - dx * t, z - z0 - dz * t), w, f) * k, q = (j * N + i) * 4 + ch; if (v > A[q]) A[q] = v; } }
  const dot = (A, x, z, r, ch, k, f) => seg(A, x, z, x, z, r, ch, k, f);
  function read(A, x, z, ch) { const u = clamp(idx(x), 0, N - 1.001), v = clamp(idx(z), 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (p, q) => A[(q * N + p) * 4 + ch]; return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); }

  /* what never changes: the path and the court */
  const base = make(), curve = pts => { let q = pts; for (let k = 0; k < 3; k++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; o.push([lerp(a[0], b[0], .25), lerp(a[1], b[1], .25)], [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)]); } o.push(q[q.length - 1]); q = o; } return q; };
  let line = [];
  function still() { line = curve(PATH.slice(0, 4)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) base[(j * N + i) * 4 + D] = smooth(1.72, .95, pathDist(((i + .5) / N - .5) * S_M, ((j + .5) / N - .5) * S_M));
    for (const [x, z, r] of COURT) { dot(base, x, z, r, P, 1, .8); dot(base, x, z, r + .3, D, 1, .55); } }
  const now = make(), goal = make(), bytes = new Uint8Array(N * N * 4), tex = new T.DataTexture(bytes, N, N, T.RGBAFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false;
  const send = () => { for (let i = 0; i < bytes.length; i++) bytes[i] = now[i] * 255; tex.needsUpdate = true; };

  /* the stones and the earth, drawn once into two small repeating pictures */
  const wrap = (a, n) => ((a % n) + n) % n;
  const tn = (x, y, n, s) => { const X = Math.floor(x), Y = Math.floor(y), u = smooth(0, 1, x - X), v = smooth(0, 1, y - Y), h = (a, b) => hash3(wrap(a, n), wrap(b, n), s); return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v); };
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
    const r = rng(31); for (let n = 0; n < 150; n++) { const x = r() * TN, y = r() * TN, a = 2 + r() * r() * 5, b = a * (.65 + r() * .3), t = r() * 3.1, ct = Math.cos(t), st = Math.sin(t), L = Math.ceil(a + 3), tone = .74 + r() * .24; /* small stones pressed into the earth: a light face and a dark side */
      for (let j = -L; j <= L; j++) for (let i = -L; i <= L; i++) { const f = (u, v) => Math.hypot((u * ct + v * st) / a, (-u * st + v * ct) / b), o = (wrap(Math.floor(y + j), TN) * TN + wrap(Math.floor(x + i), TN)) * 4 + 2, dk = clamp((1.1 - f(i - 1.4, j - 1.6)) * a * .5), on = clamp((1 - f(i, j)) * a * .7); B[o] = lerp(B[o], B[o] * .45, dk); B[o] = lerp(B[o], 255 * clamp(tone - (i + j) / a * .06), on); } }
    return [A, B].map(d => { const t = new T.DataTexture(d, TN, TN, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
  }

  /* the ground's own material, and the grass that takes the same shade and lamplight */
  const v3 = c => { const k = C(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
  let UN = null;
  function materials() { const [a, b] = pictures(); UN = { uYM: { value: tex }, uYA: { value: a }, uYB: { value: b } };
    const m = flat({ rim: .35 }), f0 = m.onBeforeCompile; m.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, UN);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYP = vec3(position.x, normal.y, position.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYP; uniform sampler2D uYM, uYA, uYB; vec2 yTilt; float yLamp, yOn;').replace('#include <color_fragment>', `#include <color_fragment>
        vec4 ym = texture2D(uYM, vYP.xz / ${S_M.toFixed(1)} + .5), ya = texture2D(uYA, vYP.xz / ${TILE.toFixed(1)}), yb = texture2D(uYB, vYP.xz / ${TILE.toFixed(1)});
        float yUp = smoothstep(.62, .82, vYP.y), yE = ym.r + (yb.a - .5) * .62, yD = smoothstep(.4, .54, yE) * yUp, yLip = smoothstep(.16, .4, yE) * yUp * (1. - yD);
        float yP = textureLod(uYM, (vYP.xz + (yb.rg - .5) * 2.4) / ${S_M.toFixed(1)} + .5, 0.).g, yS = smoothstep(.36, .44, yP + (ya.a - .5) * .3) * yUp, yT = yS * smoothstep(.12, .5, ya.b);
        vec3 yEarth = mix(${v3('#8f5638')}, ${v3('#d39a63')}, yb.b), yStone = mix(${v3('#85707f')}, ${v3('#c4a9a2')}, ya.a) * (.8 + .24 * ya.b);
        yEarth = mix(yEarth, mix(${v3('#6b4a3c')}, diffuseColor.rgb * .8, smoothstep(.95, .35, yP) * .85), yS * .9); // between the stones: dark earth, then moss towards the rim
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .38 * yLip), mix(yEarth * (.78 + .22 * smoothstep(.4, .75, yE)), yStone, yT), max(yD, yT));
        diffuseColor.rgb *= 1. - ym.b * vec3(.5, .46, .36); yTilt = (ya.rg - .5) * 2. * yS; yOn = max(yD, yT); yLamp = ym.a * mix(.55, 1., yOn);`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normal + (viewMatrix * vec4(yTilt.x, 0., yTilt.y, 0.)).xyz * .62);')
        .replace('#include <opaque_fragment>', `outgoingLight += mix(vec3(1., .74, .46) * dot(diffuseColor.rgb, vec3(.33)) * .8 + diffuseColor.rgb * .16, diffuseColor.rgb * vec3(1.5, .82, .34), clamp(yOn, 0., 1.)) * yLamp * uNight * 1.9;\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'homeground'; main.group.children[0].material = m; mat = m;
    const g = MAT.grass, g0 = g.onBeforeCompile, k0 = g.customProgramCacheKey(); g.onBeforeCompile = s => { g0(s); Object.assign(s.uniforms, UN);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uYM; uniform float uNight;').replace('#include <color_vertex>', `#include <color_vertex>
        #ifdef USE_INSTANCING
        { vec3 yo = instanceMatrix[3].xyz; if (abs(yo.y - ${(main.y + 2).toFixed(1)}) < 7. && max(abs(yo.x), abs(yo.z)) < 29.) { vec4 yq = textureLod(uYM, yo.xz / ${S_M.toFixed(1)} + .5, 0.); vColor.rgb *= (1. - yq.b * vec3(.5, .46, .36)) ; float yl = yq.a * uNight; vColor.rgb = mix(vColor.rgb, vec3(1., .72, .42) * dot(vColor.rgb, vec3(.33)), .72 * yl) * (1. + 2.1 * yl); } }
        #endif`); };
    g.customProgramCacheKey = () => k0 + 'hg'; g.needsUpdate = true; }
  let mat = null;
  const bare = (x, z) => Math.max(read(base, x, z, D), read(base, x, z, P));

  /* called from world.js after every plant has its place, before they are planted: nothing else in the world moves, some tufts are simply left out */
  function prep(lists) { still(); now.set(base); goal.set(base); send(); materials(); const mi = islands.indexOf(main), left = {};
    for (const k of ['grass', 'fl', 'pod', 'fan', 'cap']) { const n = lists[k].length; lists[k] = lists[k].filter(o => { if (o.ii !== mi) return true; const v = bare(o.x, o.z); if (v > (k === 'grass' ? .46 : .2)) return false; if (k === 'grass' && v > .04) o.s *= 1 - v * .95; return true; }); left[k] = n - lists[k].length; } api.left = left; }

  /* ---- trails: the way feet would go from the path to each thing in the yard ---- */
  const G = 120, gs = S_M / G, gx = i => (i + .5) * gs - S_M / 2, gi = x => clamp(Math.floor((x + S_M / 2) / gs), 0, G - 1);
  let hgt = null; const SKIP = /^(skiff|cart|find|griffin|gwild|gpet|hoop|seam)/, roams = new Set(), was = new Map(); // roams: anything seen to move on its own gets no trail
  const places = () => stations.filter(s => !(s.hidden && !yard.lay && s.hidden()) && !SKIP.test(s.id) && !roams.has(s) && Math.hypot(s.x - main.x, s.z - main.z) < main.R * .95).map(s => ({ s, id: s.id, x: s.x, z: s.z, y: s.y ?? groundAt(s.x, s.z, main.y + 8), r: s.r || 1.5 })).filter(s => Math.abs(s.y - main.at(s.x, s.z)) < 1.2);
  function trails(L) { if (!hgt) { hgt = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) hgt[j * G + i] = main.at(gx(i), gx(j)); }
    const cost = new Float32Array(G * G), dist = new Float32Array(G * G).fill(1e9), from = new Int32Array(G * G).fill(-1);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = gx(i), z = gx(j), h = hgt[j * G + i]; cost[j * G + i] = h < -5 || Math.hypot(x - POND.x, z - POND.z) < POND.r + .9 || streamDist(x, z) < 1.9 ? 1e6 : 1 + .7 * (noise(x * .45, 8, z * .45) * .5 + .5); }
    for (const c of colliders) { if (!(c.y1 > main.y) || (c.y0 || 0) > main.y + 7 || Math.hypot(c.x, c.z) > 32) continue; const r = c.r + .75; for (let j = gi(c.z - r); j <= gi(c.z + r); j++) for (let i = gi(c.x - r); i <= gi(c.x + r); i++) { const d = Math.hypot(gx(i) - c.x, gx(j) - c.z); if (d < r) cost[j * G + i] += d < c.r ? 14 : 5; } }
    for (const n of typeof nodes !== 'undefined' ? nodes : []) if (n.isle === 'main') { const r = (n.r || 1) + .8; for (let j = gi(n.z - r); j <= gi(n.z + r); j++) for (let i = gi(n.x - r); i <= gi(n.x + r); i++) if (Math.hypot(gx(i) - n.x, gx(j) - n.z) < r) cost[j * G + i] += 8; }
    const heap = [], push = (d, k) => { let i = heap.push([d, k]) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const o = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return o; };
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (bare(gx(i), gx(j)) > .8) { dist[j * G + i] = 0; push(0, j * G + i); }
    while (heap.length) { const [d, k] = pop(); if (d > dist[k]) continue; if (d > 130) break; const i = k % G, j = (k - i) / G; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b || i + a < 0 || j + b < 0 || i + a >= G || j + b >= G) continue; const q = (j + b) * G + i + a, st = Math.hypot(a, b) * gs, sl = Math.abs(hgt[q] - hgt[k]) / st; if (sl > 1.25) continue; const e = d + st * cost[q] * (1 + sl * 3); if (e < dist[q]) { dist[q] = e; from[q] = k; push(e, q); } } }
    return L.map(s => { let best = -1, bd = 120; const R = Math.min(1.6, s.r); for (let j = gi(s.z - R); j <= gi(s.z + R); j++) for (let i = gi(s.x - R); i <= gi(s.x + R); i++) { const k = j * G + i, d = dist[k] + Math.hypot(gx(i) - s.x, gx(j) - s.z) * 2; if (d < bd && Math.abs(hgt[k] - s.y) < 1) { bd = d; best = k; } } if (best < 0) return null; const pts = []; for (let k = best; k >= 0; k = from[k]) pts.push([gx(k % G), gx(Math.floor(k / G))]); if (pts.length < 2) return pts; const thin = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1); return curve(thin); }); }

  /* ---- lanterns by the path and rough stones along the court ---- */
  const wood = C('#8d583f'), woodD = C('#6d4440'), brass = C('#e0b04e'), brassD = C('#a97a35'), dark = C('#3a3140'), stone = C('#8a7482'), stoneL = C('#b59d9d');
  const lathe = (pts, n) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n), rod = (a, b, h, n, ...m) => move(new T.CylinderGeometry(a, b, h, n, 1), ...m);
  const LAMP = (() => { const arm = new T.CatmullRomCurve3([V3(0, 1.32, 0), V3(.02, 1.62, 0), V3(.17, 1.8, 0), V3(.36, 1.76, 0), V3(.42, 1.64, 0)]), at = [.42, 1.4, 0];
    return merge([paint(move(rough(new T.SphereGeometry(.23, 9, 6), .2, 3, 4), 0, .03, 0, 0, 0, 0, 1, .62, 1), (v, c) => c.copy(stone).lerp(stoneL, clamp(v.y * 6))), paint(rod(.042, .07, 1.32, 7, 0, .7, 0), (v, c) => c.copy(woodD).lerp(wood, clamp(v.y / 1.3))), paint(move(new T.TorusGeometry(.062, .018, 5, 10), 0, .5, 0, Math.PI / 2), brass), paint(move(new T.TorusGeometry(.05, .02, 5, 10), 0, 1.33, 0, Math.PI / 2), brass), paint(new T.TubeGeometry(arm, 9, .026, 6, false), dark), paint(move(new T.SphereGeometry(.036, 7, 5), .42, 1.63, 0), brass),
      paint(lathe([[.001, .2], [.035, .19], [.05, .15], [.135, .085], [.14, .065], [.1, .06]], 10).translate(...at), (v, c) => c.copy(v.y > at[1] + .12 ? brass : brassD)), paint(lathe([[.001, -.1], [.075, -.095], [.105, -.03], [.1, .04], [.08, .07]], 10).translate(...at), (v, c) => c.set('#ffd489'), .62), paint(lathe([[.001, -.15], [.05, -.14], [.085, -.105], [.09, -.085], [.07, -.08]], 10).translate(...at), brassD),
      ...[0, 1, 2, 3].map(i => paint(rod(.009, .009, .16, 4, at[0] + Math.cos(i * 1.571 + .785) * .1, at[1] - .01, Math.sin(i * 1.571 + .785) * .1), dark))]); })();
  const ROCK = [2, 5, 8].map(s => paint(rough(new T.IcosahedronGeometry(1, 1), .22, 1.2, s), (v, c) => c.copy(stone).multiplyScalar(.82).lerp(stoneL, smooth(-.1, .8, v.y))));
  let lamps = [], rocks = [];
  function clearOf(x, z, belts, L, R) { let s = 0; for (const q of L) { const d = Math.hypot(q.x - x, q.z - z); if (d < R + .9) s += R + .9 - d; } for (const c of colliders) { if (!(c.y1 > main.y) || (c.y0 || 0) > main.y + 6) continue; const d = Math.hypot(c.x - x, c.z - z) - c.r; if (d < R) s += R - d; } for (const n of typeof nodes !== 'undefined' ? nodes : []) if (n.isle === 'main') { const d = Math.hypot(n.x - x, n.z - z) - (n.r || 1); if (d < R) s += R - d; } for (const f of yard.feet) { const d = Math.hypot(f[0] - x, f[1] - z); if (d < R + .4) s += R + .4 - d; } for (const b of belts) for (let i = 0, n = Math.ceil(b.len / .5); i <= n; i++) { b.curve.getPointAt(i / n, Pt); const d = Math.hypot(Pt.x - x, Pt.z - z); if (d < R + .3) s += R + .3 - d; } return s; }
  const Pt = V3();
  function lampSites(belts, L) { const old = lamps; lamps = []; const cand = []; const along = (pts, off, step) => { let acc = step * .5; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b) || 1; acc += l; if (acc < step) continue; acc = 0; for (const s of [-1, 1]) cand.push({ x: a - (d - b) / l * off * s, z: b + (c - a) / l * off * s, ry: Math.atan2(-(b - (b + (c - a) / l * off * s)), a - (a - (d - b) / l * off * s)) }); } };
    along(line, 1.75, .9); /* only along the main path, so they stay put while he builds elsewhere */
    for (const o of old) if (cand.some(c => Math.hypot(c.x - o.x, c.z - o.z) < .3) && clearOf(o.x, o.z, belts, L, .45) < .05) lamps.push(o);
    cand.forEach((c, i) => { if (lamps.length >= 7 || lamps.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 5.6) || Math.max(read(goal, c.x, c.z, D), bare(c.x, c.z)) > .45 || clearOf(c.x, c.z, belts, L, .45) > .02) return; const y = main.at(c.x, c.z); if (y < main.y - 3) return; lamps.push({ ...c, y }); }); }
  function rockSites(belts, L) { rocks = []; const r = rng(12); let last = null; for (const [x, z, R] of COURT) for (let a = 0; a < 6.28; a += .5 / R) { const px = x + Math.cos(a) * (R + .34), pz = z + Math.sin(a) * (R + .34); if (COURT.some(c => Math.hypot(c[0] - px, c[1] - pz) < c[2] + .3)) continue; const k = r(), s = .13 + r() * .17, t = r() * 6; if (k < .3 || last && Math.hypot(last.x - px, last.z - pz) < last.s + s * .8) continue; if (line.some(q => Math.hypot(q[0] - px, q[1] - pz) < 1.5) || clearOf(px, pz, belts, L, .3) > .3) continue; const e = [[.4, 0], [-.4, 0], [0, .4], [0, -.4]].some(([u, v]) => read(goal, px + u, pz + v, D) > .7 && bare(px + u, pz + v) < .3); if (e) continue; rocks.push(last = { x: px, z: pz, s, t, k: rocks.length % 3, y: main.at(px, pz) }); } }

  /* the yard is being drawn anew: lay the ground to match it, and hand over the standing parts */
  let hurry = true, moving = 0;
  function lay(belts) { const E = yard.ends(), L = places(); for (const e of E) if (!L.some(q => q.id === e.id)) L.push({ id: e.id, x: e.x, z: e.z, y: main.at(e.x, e.z), r: 1.6 }); const ways = trails(L); goal.set(base);
    ways.forEach((w, n) => { const s = L[n]; if (!w) return; for (let i = 0; i < w.length - 1; i++) seg(goal, ...w[i], ...w[i + 1], .34 + .1 * noise(w[i][0] * .8, 5, w[i][1] * .8), D, .92, .42); });
    for (const s of L) { const e = E.find(q => q.id === s.id); if (e || !ways[L.indexOf(s)]) continue; if (read(base, s.x, s.z, P) < .5) dot(goal, s.x, s.z, .55, D, .85, .5); }
    for (const s of L) if (/^(stock|bench|smelter)$/.test(s.id) && read(base, s.x, s.z, P) < .6) { const m = yard.movable[s.id], q = m && m.now || s; dot(goal, q.x, q.z, m ? m.R + .15 : 1.4, P, 1, .6); dot(goal, q.x, q.z, m ? m.R + .4 : 1.6, D, 1, .5); } // a machine he has moved takes a patch of paving with it
    for (const e of E) { const pot = /^pot/.test(e.id); dot(goal, e.x, e.z, pot ? 1.25 : 1, D, 1, .5); if (pot || e.id === 'drill') dot(goal, e.x, e.z, 1.35, P, .8, .6); }
    for (const c of colliders) if (c.y1 > main.y && (c.y0 || 0) < main.y + 7 && c.r < 2.6 && Math.hypot(c.x, c.z) < 28 && !(typeof nodes !== 'undefined' && nodes.some(n => n.isle === 'main' && Math.hypot(n.x - c.x, n.z - c.z) < .3)) && Math.abs((c.y0 || 0) + 1 - main.at(c.x, c.z)) < 1.6) dot(goal, c.x, c.z, c.r * .75, SH, .85, c.r * .55 + .25);
    for (const b of belts) { const q = b.curve.getPoints(Math.ceil(b.len / .8)); for (let i = 0; i < q.length - 1; i++) { seg(goal, q[i].x, q[i].z, q[i + 1].x, q[i + 1].z, .3, D, .62, .4); seg(goal, q[i].x, q[i].z, q[i + 1].x, q[i + 1].z, .2, SH, .5, .3); } }
    lampSites(belts, L); rockSites(belts, L); for (const o of lamps) { const x = o.x + Math.cos(o.ry) * .42, z = o.z - Math.sin(o.ry) * .42; dot(goal, x, z, .4, LI, 1, 2.6); dot(goal, o.x, o.z, .2, SH, .7, .3); } for (const o of rocks) dot(goal, o.x, o.z, o.s * .9, SH, .6, .22);
    if (hurry) { now.set(goal); send(); hurry = false; } else moving = 1; api.L = L; api.ways = ways;
    return [...lamps.map(o => move(LAMP.clone(), o.x, o.y - .04, o.z, 0, o.ry, .03)), ...rocks.map(o => move(ROCK[o.k].clone(), o.x, o.y + o.s * .12, o.z, .2 * Math.sin(o.t), o.t, .2 * Math.cos(o.t), o.s * 1.25, o.s * .72, o.s))]; }
  const mown = (x, z, tall) => Math.max(read(goal, x, z, D), read(goal, x, z, P)) > (tall ? .42 : .5) || lamps.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < .1);

  addEventListener('DOMContentLoaded', () => { if (typeof yard === 'undefined' || !yard.refresh) return; yard.mow = mown; yard.dress(lay); let wait = 0, sig = '', step = 0;
    tick.push((t, dt) => { if (typeof S === 'undefined' || !S || !state.play || Math.abs(hero.pos.y - main.y) > 90 || Math.hypot(hero.pos.x, hero.pos.z) > 110) return;
      if (moving > 0 && (step -= dt) < 0) { step = .1; let d = 0; for (let i = 0; i < now.length; i++) { const e = goal[i] - now[i]; if (e) { now[i] = Math.abs(e) < .01 ? goal[i] : now[i] + e * .16; d = 1; } } send(); moving = d; } // new ground wears in over a few seconds
      if ((wait -= dt) < 0) { wait = 1.5; if (yard.lay) return; const pl = places(); for (const q of pl) { const o = was.get(q.s); if (o && !/^(stock|bench|smelter)$/.test(q.id) && Math.hypot(o[0] - q.x, o[1] - q.z) > .05) roams.add(q.s); was.set(q.s, [q.x, q.z]); } const s = pl.filter(q => !roams.has(q.s)).map(q => q.id + q.x.toFixed(1) + q.z.toFixed(1)).join(); if (s !== sig) { sig = s; yard.refresh(); } } }); });
  const api = { prep, bare, mown, get mat() { return mat; }, get lamps() { return lamps; }, get rocks() { return rocks; }, now, goal, read, COURT, tex };
  return api;
})();
