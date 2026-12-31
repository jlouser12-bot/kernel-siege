/* canopy.js: trees that are worth standing under (switch HELD.canopy). Loads before world.js.

   What he sees: near him a crown is made of leaves (its edge is leaves, not a smooth lump), light comes through the underside
   in soft moving spots, branches fork up into it, the trunk has bark and roots. Further off the trees look as they always did.

   How it works
   - The three round trees keep their very shapes, places, sizes and colliders. Each comes in these versions made once at load:
     `rich` (leaves, branches, bark; worn within 23 m), `mid` (the old look, minus the triangles buried inside other puffs, so it
     is a quarter lighter than before) and `lite` (from 36 m, and all the way out: the old far copy was a different tree). A small tick picks the
     version per batch of trees. The fir has a needled near version and its old shape.
   - The big islands round home carry a whole wood in one batch, so standing there costs about 80,000 triangles more than before
     (a view of about 260,000, a third of the yard). Lifting only the near trees out of the batch was tried: it cost more, not less.
   - Nothing pops: leaves and small limbs are drawn shrunk to their root at 22 m and open one by one as he comes nearer (vertex shader).
     Further out the puffs carry painted leaf clumps and a nibbled edge (fragment shader), fading by 120 m, so far crowns are leafy as well.
   - One material as before (MAT.leaf), so no extra draws and no extra shader program: this one replaces the old one.
     attribute `glow` = how much light comes through here (0 = wood; 2 is added on leaves, which are drawn from both sides); attribute `leafOff` = from a leaf's root to this corner.
     Shapes without them (other files' plants) read 0 and look exactly as they did.
   With HELD.canopy 0 or missing CANOPY is null and nothing here runs. No save data, no ids, no colliders, no text. */
const CANOPY = !(window.HELD && HELD.canopy) ? null : (() => {
  const TAU = Math.PI * 2, NEAR = 23, LITE = 36, SPRIGS = 320, SPEC = [[1, 3.6, 6, ['#8e2f57', '#e8636b', '#ffb27a']], [4, 4.6, 7, ['#7d2a5a', '#df5472', '#ff9d85']], [7, 2.7, 5, ['#a0482f', '#f0914a', '#ffd487']]];

  /* ---------- the material ---------- */
  function leafMat() {
    const m = flat({ sway: .16, bendH: 5, leaf: .30 }, { side: T.DoubleSide, shadowSide: T.BackSide }), base = m.onBeforeCompile;
    m.onBeforeCompile = s => { base(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; attribute vec3 leafOff; varying float vThin, vLeaf;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vLeaf = step(1.5, glow); vThin = glow - 2. * vLeaf;
        { vec3 lo = modelMatrix[3].xyz, lw = (modelMatrix * vec4(position - leafOff, 1.)).xyz;
        #ifdef USE_INSTANCING
          lo = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; lw = (modelMatrix * instanceMatrix * vec4(position - leafOff, 1.)).xyz;
        #endif
          float ls = 22.6 - 7. * (.5 + .5 * sin(dot(position - leafOff, vec3(13., 17., 11.)))), lk = smoothstep(ls, ls - 4.5, distance(lo, cameraPosition)) /* each leaf has its own moment to open, so a crown fills in leaf by leaf */ * smoothstep(1.2, 3.8, distance(lw, cameraPosition)) /* leaves right before the lens shrink away, so they never hang in his view */, ll = dot(leafOff, leafOff);
          transformed += leafOff * (lk - 1.);
          if (vLeaf > .5) transformed.y += sin(uTime * 2.3 + dot(position, vec3(2.1, 3.3, 2.7)) + lo.x) * sqrt(ll) * .13 * lk; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vThin, vLeaf;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (!gl_FrontFacing && vLeaf < .5) discard;') /* only leaves have two sides: with the camera inside a crown he looks out through it, as before */
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;') /* a leaf is lit the same from both sides, like the puff it grows on */
        .replace('#include <color_fragment>', `#include <color_fragment>
        if (vThin > 0. && vLeaf < .5) { vec3 bq = cameraPosition + vFogRel; float bd = length(vFogRel), bl = sin(bq.x * 5.6 + sin(bq.y * 4.7) * 1.3) * sin(bq.y * 6.8 + sin(bq.z * 5.3) * 1.3) * sin(bq.z * 6.1 + sin(bq.x * 4.3) * 1.3); /* the puffs under the leaves are leaves too: soft-edged clumps, light and dark */
          diffuseColor.rgb *= 1. + (smoothstep(-.12, .2, bl) - .55) * (.22 * smoothstep(120., 60., bd) + .06 * smoothstep(40., 14., bd));
          vec3 eq = bq * 1.9; float el = sin(eq.x * 5.6 + sin(eq.y * 4.7) * 1.3) * sin(eq.y * 6.8 + sin(eq.z * 5.3) * 1.3) + .6 * bl, ev = abs(dot(normalize(vNormal), normalize(vViewPosition))); /* the edge of a puff is nibbled into leaves, so from far off a crown is a crown and not a balloon */
          if (ev < (.08 + .22 * el) * smoothstep(120., 70., bd)) discard; }`)
        .replace('#include <opaque_fragment>', `if (vThin > 0.) { vec3 lq = cameraPosition + vFogRel; float lt = uTime * .22; /* daylight through the leaves: a steady warm glow and soft round spots that drift as the crown moves */
          vec2 lp = lq.xz * 2.1 + vec2(sin(lq.z * 1.3 + lt), cos(lq.x * 1.1 - lt * .8)) * .9 + lq.y * .7;
          float sp = smoothstep(.45, .95, sin(lp.x) * sin(lp.y) * .5 + .5);
          outgoingLight += diffuseColor.rgb * vec3(1.12, .86, .62) * uSunCol * vThin * (GLOW + SPOT * sp); }
        #include <opaque_fragment>`.replace('GLOW', '.10').replace('SPOT', '.42')); };
    m.customProgramCacheKey = () => 'canopy' + m.type; return m;
  }

  /* ---------- the shapes ---------- */
  function tube(pts, r0, r1, seg, sides, col) { // a bent, tapering limb, open at the ends (both ends sit inside something)
    const cv = new T.QuadraticBezierCurve3(...pts), pos = [], ring = [], t = V3(), a = V3(), b = V3(), P = V3();
    for (let i = 0; i <= seg; i++) { const u = i / seg, r = lerp(r0, r1, u); cv.getPoint(u, P); cv.getTangent(u, t); a.crossVectors(t, Math.abs(t.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0)).normalize(); b.crossVectors(a, t); const l = []; for (let k = 0; k < sides; k++) { const q = k / sides * TAU, c = Math.cos(q) * r, s = Math.sin(q) * r; l.push([P.x + a.x * c + b.x * s, P.y + a.y * c + b.y * s, P.z + a.z * c + b.z * s]); } ring.push(l); }
    for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const A = ring[i][k], B = ring[i][(k + 1) % sides], D = ring[i + 1][(k + 1) % sides], E = ring[i + 1][k]; pos.push(...A, ...D, ...B, ...A, ...E, ...D); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return paint(g, col);
  }
  const zero = g => { g.setAttribute('leafOff', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; };
  const join = parts => { const n = parts.map(g => zeroIf(g)); return T.mergeGeometries(n); }, zeroIf = g => { if (!g.attributes.leafOff) zero(g); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow', 'leafOff'].includes(k)) g.deleteAttribute(k); return g; };

  function tree([seed, h, blobs, cols], lod) { const rich = lod === 2, lite = lod === 0;
    /* the first part draws the same random numbers in the same order as world.js treeGeo, so the crown is the same crown */
    const r = rng(seed), parts = [], bx = y => Math.sin(y / h * 2.4 + seed) * .55 * (y / h), bz = y => Math.cos(y / h * 2 + seed * 2) * .4 * (y / h) - .4 * (y / h) * Math.cos(seed * 2);
    const W = 1.55 + blobs * .16, cx = bx(h), cy = h + .55, cz = bz(h), puffs = [[0, .1, 0, 1.5]], n1 = blobs - 1, n2 = blobs > 5 ? blobs - 3 : 3, a0 = r() * 6.28;
    for (let i = 0; i < n1; i++) { const a = a0 + i / n1 * 6.28 + (r() - .5) * .5, d = W * (.6 + r() * .14); puffs.push([Math.cos(a) * d, -.2 + (r() - .5) * .45, Math.sin(a) * d, .98 + r() * .3]); }
    for (let i = 0; i < n2; i++) { const a = a0 + 1 + i / n2 * 6.28 + (r() - .5) * .6, d = W * (.27 + r() * .1); puffs.push([Math.cos(a) * d, .78 + r() * .25, Math.sin(a) * d, .86 + r() * .2]); }
    puffs.push([(r() - .5) * .5, 1.42, (r() - .5) * .5, .72]);
    const lo = C(cols[0]), mi = C(cols[1]), hi = C(cols[2]), top = Math.max(...puffs.map(q => q[1] + q[3] * .8)), bot = Math.min(...puffs.map(q => q[1] - q[3] * .4)), q2 = rng(seed + 50);

    /* trunk: ridged bark, roots that run out into the ground and go below it, so no gap shows on a slope */
    { const S = rich ? 16 : lite ? 7 : 10, H = rich ? 11 : lite ? 4 : 6, ys = []; for (let j = 0; j <= H; j++) { const u = j / H; ys.push(-.45 + (h + .85) * Math.pow(u, 1.55)); }
      const g = new T.CylinderGeometry(1, 1, 1, S, H, true), p = g.attributes.position, lob = 5, bark = new Map();
      for (let i = 0; i < p.count; i++) { const j = H - Math.round((p.getY(i) + .5) * H), y = ys[H - j], a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.max(0, 1 - Math.max(y, 0) / 1.15), root = k * k * k * (.17 + .17 * Math.cos(a * lob + seed)), ridge = 1 + (rich ? .075 * Math.cos(a * 8 + Math.sin(y * 1.7 + seed) * 1.4) * (1 - .5 * y / h) : 0), R = lerp(.37, .15, clamp(y / h)) * ridge * (j === H ? .35 : 1) + root, tw = .3 * y / h; p.setXYZ(i, Math.cos(a + tw) * R + bx(Math.max(y, 0)), y, Math.sin(a + tw) * R + bz(Math.max(y, 0))); }
      const dk = C('#4d303c'), md = C('#9a6353'), lt = C('#c08a6a');
      parts.push(paint(g, (v, c) => { const a = Math.atan2(v.z - bz(Math.max(v.y, 0)), v.x - bx(Math.max(v.y, 0))) - .3 * v.y / h, u = clamp(v.y / h); c.copy(dk).lerp(md, smooth(-.1, .75, u)); if (rich) { const rd = Math.cos(a * 8 + Math.sin(v.y * 1.7 + seed) * 1.4), n = noise(v.x * 5, v.y * 1.3, v.z * 5); c.lerp(lt, smooth(.1, .9, rd + n * .5) * .34).multiplyScalar(1 - .3 * smooth(.1, .9, -rd + n * .4)); } return c.multiplyScalar(1 - .3 * smooth(.72, 1, u)); })); }

    /* branches: from the trunk out into the puffs, each with a fork, so looking up shows a tree and not a plate on a pole */
    const wood = C('#7b4f4c'), woodD = C('#4d3140'), bcol = (v, c) => c.copy(woodD).lerp(wood, smooth(h * .55, h, v.y) * .5 + .5 * (noise(v.x * 4, v.y * 4, v.z * 4) * .5 + .5));
    const lim = rich ? puffs.slice(1, 1 + n1) : puffs.slice(1, 4);
    lim.forEach((q, k) => { const y0 = h * (.56 + (k * .618 % 1) * .3), A = V3(bx(y0), y0, bz(y0)), B = V3(cx + q[0] * .86, cy + q[1] - q[3] * (rich ? .3 : .25), cz + q[2] * .86), M = V3(lerp(A.x, B.x, .62), lerp(A.y, B.y, .38), lerp(A.z, B.z, .62));
      const grow = (g, o) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a[i * 3] = p.getX(i) - o.x; a[i * 3 + 1] = p.getY(i) - o.y; a[i * 3 + 2] = p.getZ(i) - o.z; } g.setAttribute('leafOff', new T.BufferAttribute(a, 3)); return g; }; /* limbs only the near tree has grow out of the wood as he comes nearer */
      parts.push((k > 2 ? g => grow(g, A) : g => g)(tube([A, M, B], rich ? .13 : .1, .045, rich ? 4 : lite ? 1 : 2, rich ? 6 : lite ? 3 : 4, bcol)));
      if (rich) for (const sd of [-1, 1]) { const u = .5, P0 = V3().copy(A).multiplyScalar((1 - u) * (1 - u)).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(B, u * u), an = Math.atan2(q[2], q[0]) + sd * (.55 + q2() * .3), L = .75 + q2() * .4, E = V3(P0.x + Math.cos(an) * L, cy + q[1] - q[3] * .22, P0.z + Math.sin(an) * L); parts.push(grow(tube([P0, V3(lerp(P0.x, E.x, .6), lerp(P0.y, E.y, .3), lerp(P0.z, E.z, .6)), E], .055, .022, 2, 4, bcol), P0)); } });

    const pos = [], nor = [], col = [], glo = [], off = [], tot = [];
    const inside = (x, y, z, k) => { for (let m = 0; m < puffs.length; m++) if (m !== k) { const o = puffs[m], dy = y - cy - o[1]; if (dy > -.2 * o[3] && Math.hypot(x - cx - o[0], dy / .8, z - cz - o[2]) < o[3] * .84) return true; } return false; };
    puffs.forEach((q, k) => { const s = q[3], g = rough(new T.IcosahedronGeometry(1, lite ? 1 : 2), .13, 1.5, seed + k * 3), gp = g.attributes.position;
      for (let i = 0; i < gp.count; i++) { const y = gp.getY(i); if (y < -.3) gp.setY(i, -.3 + (y + .3) * .4); }
      move(g, cx + q[0], cy + q[1], cz + q[2], 0, r() * 6, 0, s, s * .8, s); const tone = 1 + (r() - .5) * .12, warm = (r() - .5) * .1;
      const shade = (v, c) => { const t = clamp((v.y - (cy + q[1] - s * .46)) / (s * 1.25)), tc = clamp((v.y - cy - bot) / (top - bot)), u = t * .6 + tc * .4; let occ = 0;
        for (let m = 0; m < puffs.length; m++) if (m !== k) { const o = puffs[m], d = Math.hypot(v.x - cx - o[0], (v.y - cy - o[1]) / .8, v.z - cz - o[2]) / o[3]; if (d < 1.2) occ += smooth(1.2, .75, d); }
        c.copy(lo).lerp(mi, smooth(.05, .55, u)).lerp(hi, smooth(.5, 1, u) * .9); c.lerp(hi, .2 * smooth(.5, .8, noise(v.x * 2.1 + seed, v.y * 2.1, v.z * 2.1) * .5 + .5) * u); if (warm > 0) c.lerp(hi, warm); else c.lerp(lo, -warm);
        return c.multiplyScalar(tone * (1 - .4 * Math.min(occ, 1)) * (.8 + .2 * smooth(0, .35, t))); };
      const pg = paint(g, shade), P = pg.attributes.position.array, N = pg.attributes.normal.array, K = pg.attributes.color.array, tri = [];
      for (let i = 0; i < P.length; i += 9) { if (inside(P[i], P[i + 1], P[i + 2], k) && inside(P[i + 3], P[i + 4], P[i + 5], k) && inside(P[i + 6], P[i + 7], P[i + 8], k)) continue; /* buried in the next puff: nobody can ever see it */
        const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], ux = P[i + 6] - P[i], uy = P[i + 7] - P[i + 1], uz = P[i + 8] - P[i + 2]; tri.push([i, Math.hypot(ay * uz - az * uy, az * ux - ax * uz, ax * uy - ay * ux) / 2]);
        for (let j = i; j < i + 9; j += 3) { pos.push(P[j], P[j + 1], P[j + 2]); nor.push(N[j], N[j + 1], N[j + 2]); col.push(K[j], K[j + 1], K[j + 2]); off.push(0, 0, 0); glo.push(thin(N[j + 1], P[j], P[j + 1], P[j + 2])); } }
      tot.push({ tri, P, N, K, s, q }); });
    function thin(ny, x, y, z) { const rr = Math.hypot(x - cx, z - cz) / (W + .5); return .02 + .98 * smooth(.25, -.55, ny) * (.45 + .55 * smooth(.25, 1, rr)); } /* most light at the rim of the underside, least round the trunk */

    if (rich) { /* leaves in sprigs of three, laid over everything that can be seen like shingles: each points out and down over the next, so they read as foliage and not as scraps */
      const area = tot.reduce((a, t) => a + t.tri.reduce((b, x) => b + x[1], 0), 0), cand = [], n = V3(), p = V3(), d = V3(), w = V3(), e = V3(), f = V3(), dn = V3(), c = new T.Color(); let carry = 0;
      for (const { tri, P, N, K, s } of tot) for (const [i, A] of tri) { carry += A / area * SPRIGS * 7; while (carry > q2()) { carry -= 1; let u = q2(), v = q2(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const l0 = 1 - u - v, at = (B, o) => B[i + o] * l0 + B[i + 3 + o] * u + B[i + 6 + o] * v; cand.push([at(P, 0), at(P, 1), at(P, 2), at(N, 0), at(N, 1), at(N, 2), at(K, 0), at(K, 1), at(K, 2), q2()]); } }
      cand.sort((a, b) => a[9] - b[9]); const kept = [], gap = Math.sqrt(area / SPRIGS) * .82; for (const q of cand) { if (inside(q[0] + q[3] * .1, q[1] + q[4] * .1, q[2] + q[5] * .1, -1)) continue; let ok = true; for (const o of kept) if ((o[0] - q[0]) ** 2 + (o[1] - q[1]) ** 2 + (o[2] - q[2]) ** 2 < gap * gap) { ok = false; break; } if (ok) kept.push(q); }
      for (const q of kept) { n.set(q[3], q[4], q[5]).normalize(); const under = smooth(.05, -.5, n.y), x0 = q[0] - cx, z0 = q[2] - cz, rr = Math.hypot(x0, z0) || 1;
        dn.set(x0 / rr * (.35 + under), -1 + under * .75, z0 / rr * (.35 + under)); if (n.y > .75) dn.add(V3(q2() - .5, 0, q2() - .5)); d.copy(dn).addScaledVector(n, -dn.dot(n)).normalize(); /* down along the surface; under the crown, outward to the rim */
        w.crossVectors(n, d).normalize(); const spin = (q2() - .5) * .9, th0 = Math.max(.1, thin(n.y, q[0], q[1], q[2])) * 1.15, big = .9 + q2() * .35, tint = .93 + q2() * .2;
        for (let k = -1; k <= 1; k++) { const an = spin + k * .72 + (q2() - .5) * .2, L = (k ? .38 : .44) * big, B = L * .3, lift = .34 + q2() * .22 + under * .35, ca = Math.cos(an), sa = Math.sin(an), br = tint * (k ? .97 : 1.05) * (.96 + q2() * .1);
          f.copy(d).multiplyScalar(ca).addScaledVector(w, sa).addScaledVector(n, lift).normalize(); e.crossVectors(f, n).normalize(); p.set(q[0], q[1], q[2]).addScaledVector(n, .012); c.setRGB(q[6], q[7], q[8]); c.lerp(mi, under * .22).lerp(hi, .06 + under * .06);
          const V = [[0, 0, 0, .84], [.42, 1, .02, .98], [1, 0, -.03, 1.13], [.42, -1, .02, 1], [.06, 1.05, .03, .88], [.06, -1.05, .03, .88]], cup = .06; /* root, one side, tip, other side; the two outer leaves of a sprig are one triangle each */
          for (const m of k ? [4, 5, 2] : [0, 1, 2, 0, 2, 3]) { const [a, b, g_, kk] = V[m], hgt = L * (g_ - cup * a * a * 1.5), ox = f.x * L * a + e.x * B * b + n.x * hgt, oy = f.y * L * a + e.y * B * b + n.y * hgt, oz = f.z * L * a + e.z * B * b + n.z * hgt; pos.push(p.x + ox, p.y + oy, p.z + oz); off.push(ox, oy, oz); nor.push(n.x + f.x * .3 * a, n.y + f.y * .3 * a + .12, n.z + f.z * .3 * a); col.push(c.r * br * kk, c.g * br * kk, c.b * br * kk); glo.push(2 + th0 * (.9 + .3 * a)); } } } }
    const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['glow', glo, 1], ['leafOff', off, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); parts.push(g);
    return join(parts);
  }

  /* the fir: the same five skirts, with needles standing off them in fans of three, longest along the hems, and a little daylight under each skirt */
  function fir(src) {
    const g = src.index ? src.toNonIndexed() : src.clone(), P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color.array, n0 = P.length / 3, q2 = rng(91), pos = Array.from(P), nor = Array.from(N), col = Array.from(K), glo = [], off = new Array(P.length).fill(0), cand = [], tip = C('#a5e6b2'), c = new T.Color(), n = V3(), d = V3(), w = V3(), f = V3();
    for (let i = 0; i < n0; i++) { const rr = Math.hypot(P[i * 3], P[i * 3 + 2]); glo.push(P[i * 3 + 1] < 1 && rr < .3 ? 0 : .015 + .3 * smooth(-.1, -.7, N[i * 3 + 1]) * smooth(.3, 1.2, rr)); }
    for (let i = 0; i < P.length; i += 9) { const y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, rr = Math.hypot(P[i] + P[i + 3] + P[i + 6], P[i + 2] + P[i + 5] + P[i + 8]) / 3; if (rr < .2 || (N[i + 1] + N[i + 4] + N[i + 7]) / 3 < 0) continue; /* skirts only, their outer side */
      const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], ux = P[i + 6] - P[i], uy = P[i + 7] - P[i + 1], uz = P[i + 8] - P[i + 2], A = Math.hypot(ay * uz - az * uy, az * ux - ax * uz, ax * uy - ay * ux) / 2;
      for (let m = 0; m < A * 90; m++) { let u = q2(), v = q2(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const l0 = 1 - u - v, at = (B, o) => B[i + o] * l0 + B[i + 3 + o] * u + B[i + 6 + o] * v; cand.push([at(P, 0), at(P, 1), at(P, 2), at(N, 0), at(N, 1), at(N, 2), at(K, 0), at(K, 1), at(K, 2)]); } }
    /* only spots in the open: not under the skirt above */
    const R0 = [1.42, 1.17, .92, .67, .42], Y0 = [1.05, 1.83, 2.61, 3.39, 4.17], hid = q => { for (let i = 0; i < 5; i++) { const H = 1.5 - i * .1, t = (q[1] - Y0[i]) / H; if (t > .02 && t < 1 && Math.hypot(q[0], q[2]) < R0[i] * (1 - t) - .06) return true; } return false; };
    const kept = []; for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(q2() * (i + 1)), t = cand[i]; cand[i] = cand[j]; cand[j] = t; } for (const q of cand) { if (hid(q)) continue; let ok = true; for (const o of kept) if ((o[0] - q[0]) ** 2 + (o[1] - q[1]) ** 2 + (o[2] - q[2]) ** 2 < .053) { ok = false; break; } if (ok) kept.push(q); }
    for (const q of kept) { n.set(q[3], q[4], q[5]).normalize(); d.set(q[0], -.75 * Math.hypot(q[0], q[2]), q[2]).addScaledVector(n, 0); d.addScaledVector(n, -d.dot(n)).normalize(); w.crossVectors(n, d).normalize(); const spin = (q2() - .5) * .4, sz = .85 + q2() * .4;
      for (let k = -1; k <= 1; k++) { const an = spin + k * .5, L = (k ? .27 : .36) * sz, B = .048 * sz, br = .92 + q2() * .22; f.copy(d).multiplyScalar(Math.cos(an)).addScaledVector(w, Math.sin(an)).addScaledVector(n, .3 + q2() * .15).normalize(); const ex = w.x * Math.cos(an) - d.x * Math.sin(an), ey = w.y * Math.cos(an) - d.y * Math.sin(an), ez = w.z * Math.cos(an) - d.z * Math.sin(an);
        for (const [a, b, kk] of [[0, 1, .9], [1, 0, 1.12], [0, -1, .9]]) { const ox = f.x * L * a + ex * B * b, oy = f.y * L * a + ey * B * b, oz = f.z * L * a + ez * B * b; c.setRGB(q[6], q[7], q[8]).lerp(tip, .1 + .22 * a).multiplyScalar(br * kk); pos.push(q[0] + ox, q[1] + oy, q[2] + oz); off.push(ox, oy, oz); nor.push(n.x, n.y + .1, n.z); col.push(c.r, c.g, c.b); glo.push(2.05); } } }
    const o = new T.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['glow', glo, 1], ['leafOff', off, 3]]) o.setAttribute(k, new T.Float32BufferAttribute(a, s)); return o;
  }

  let lite = [], mid = [], rich = [], farG = [];
  /* called by world.js in place of the three treeGeo() lines */
  const trees = () => { lite = SPEC.map(s => tree(s, 0)); mid = SPEC.map(s => tree(s, 1)); rich = SPEC.map(s => tree(s, 2)); return mid.slice(); }; /* a copy: the fir joins our own list later, and other files count on three round trees */
  const far = f => { farG = f.slice(); /* the old far copy was another tree altogether, so whole crowns changed shape at once: the lite one is worn all the way out instead */ mid.forEach((g, i) => { g.userData.far = rich[i].userData.far = lite[i].userData.far = lite[i]; }); tick.push(step); };

  /* ---------- which version each batch wears ---------- */
  const list = []; let n = 0, first = true; const c = V3();
  function gather() { mid[3] = lite[3] = farG[3] = pineGeo; rich[3] = fir(pineGeo); scene.traverse(o => { if (!o.isInstancedMesh || o.material !== MAT.leaf) return; let i = mid.indexOf(o.geometry), plain = false; if (i < 0) { i = farG.indexOf(o.geometry); plain = true; } if (i >= 0) list.push({ o, i, plain }); });
    for (const g of new Set(rich.concat(mid, lite))) { if (typeof weld === 'function') weld(g); if (typeof ADMIT !== 'undefined') ADMIT.ok.add(g); }
    /* the near shapes are handed to the graphics chip on the title screen: one speck of each, for a second */
    const den = [...new Set(rich.concat(mid, lite))].map(g => { const m = new T.InstancedMesh(g, MAT.leaf, 1); m.setMatrixAt(0, new T.Matrix4().makeScale(0, 0, 0)); m.setColorAt(0, new T.Color()); m.frustumCulled = false; m.receiveShadow = true; m.userData.keep = 1; m.userData.warm = 1; scene.add(m); return m; }); CANOPY && (CANOPY.den = den); }
  const step = () => { if (first) { first = false; gather(); } if (CANOPY.den && n === 90) { for (const m of CANOPY.den) { scene.remove(m); m.dispose(); } CANOPY.den = null; } if (n++ % 6) return;
    for (const q of list) { const o = q.o; if (o.userData.nearGeo) continue; const bs = o.boundingSphere, e = c.copy(bs.center).applyMatrix4(o.matrixWorld).distanceTo(camera.position) - bs.radius, g = o.geometry, L = [rich[q.i], mid[q.i], lite[q.i]], now = L.indexOf(g), ends = q.plain ? [NEAR, NEAR] : [NEAR, LITE]; let k = 0; while (k < 2 && e > ends[k] * (now <= k ? 1.06 : 1)) k++; const want = L[k]; if (want !== g) o.geometry = want;
      if (typeof SHJ !== 'undefined') { const r = SHJ.rec.get(o); if (r) r.strikes = 0; } } /* a tree changing its version is no reason for post.js to stop joining its shadow */ };
  return { trees, far, leafMat, get mid() { return mid; }, get rich() { return rich; }, get lite() { return lite; }, list, den: null };
})();
