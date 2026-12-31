/* isles.js: the view while flying (switch HELD.isles).
   Every island's sides and underside are rebuilt in the island's own mesh: a turf lip with a shaded undercut,
   stacked rock tiers with ledges, thin strata, a root of broken rock, and a few hanging pieces that belong to
   the sky it floats in. The walkable top is not touched: vertices at or above the rim keep their place and
   colour, and the height map the game walks on was made before this file runs.
   No new meshes, no new draw calls. With the switch off this file does nothing. */
const isleLook = (() => {
  if (!(window.HELD && HELD.isles)) return null;
  const TAU = Math.PI * 2, frac = x => x - Math.floor(x), h1 = (i, s) => hash3(i | 0, s | 0, 77);
  const FLAV = {
    home: { a: '#8d5f66', b: '#c18670', s: '#e0a877', deep: '#3d3357', ledge: '#5f9a63', soil: '#6b4038', hang: 'root' },
    reef: { a: '#94605c', b: '#c98b68', s: '#e6b47c', deep: '#3f3154', ledge: '#7d9a55', soil: '#70443a', hang: 'root' },
    belt: { a: '#6c6478', b: '#988692', s: '#bfaaa6', deep: '#2f2c4a', ledge: '#5d8a80', soil: '#4d3a48', hang: 'root', col: 1.5 },
    crest: { a: '#6a5286', b: '#ae88a8', s: '#dcbacc', deep: '#3a2f5c', ledge: '#9a86c8', soil: '#5a4468', hang: 'shard', gem: '#cdb8ff' },
    frost: { a: '#4f4a78', b: '#787ca8', s: '#c6d6ea', deep: '#2b3864', ledge: '#f2f6ff', soil: '#56627e', hang: 'ice', gem: '#c4ecf6' },
    ruin: { a: '#80767a', b: '#b0a294', s: '#d0c2a8', deep: '#3b3848', ledge: '#cfc6ae', soil: '#5e5458', hang: 'block', even: 1 },
    ember: { a: '#4c3b42', b: '#73504a', s: '#b05e40', deep: '#241c2a', ledge: '#3c3338', soil: '#33282e', hang: 'none', col: 1.8 },
    quiet: { a: '#8787a4', b: '#b6b4ca', s: '#e2deee', deep: '#454a70', ledge: '#efedf8', soil: '#6a6a88', hang: 'shard', gem: '#f4f0ff' },
  };
  for (const f of Object.values(FLAV)) for (const k of ['a', 'b', 's', 'deep', 'ledge', 'soil', 'gem']) if (f[k]) f[k] = new T.Color(f[k]);
  const flavourOf = isl => isl.flavour || (isl.solo ? 'home' : isl.y > 290 ? 'quiet' : isl.y > 250 ? 'ember' : isl.y > 212 ? 'ruin' : isl.y > 170 ? 'frost' : isl.y > 120 ? 'crest' : isl.y > 75 ? 'belt' : isl.y > 20 ? 'reef' : 'home');
  /* the ball every island is pressed from: its corners are stored once per triangle, so work is done once per distinct corner */
  const unit = {}, unitOf = d => {
    if (unit[d]) return unit[d];
    const B = ballOf(d), U = B.A, n = B.n, id = new Uint32Array(n), map = new Map(), t = [], a = [], x = [], z = [], to = new Uint32Array(B.first.length); /* ballOf (world.js) has already found the distinct corners: only those are looked at */
    for (let w = 0; w < to.length; w++) {
      const i = B.first[w], ux = U[i * 3], uy = U[i * 3 + 1], uz = U[i * 3 + 2], l = Math.hypot(ux, uy, uz), key = (Math.round(ux / l * 8e3) + 8192) * 268435456 + (Math.round(uy / l * 8e3) + 8192) * 16384 + Math.round(uz / l * 8e3) + 8192;
      let u = map.get(key); if (u === undefined) { u = t.length; map.set(key, u); t.push(Math.acos(clamp(uy / l, -1, 1)) / (Math.PI / 2)); a.push(Math.atan2(uz, ux)); x.push(ux / l); z.push(uz / l); } to[w] = u;
    }
    for (let i = 0; i < n; i++) id[i] = to[B.id[i]];
    return unit[d] = { id, nu: t.length, t: Float32Array.from(t), a: Float32Array.from(a), x: Float32Array.from(x), z: Float32Array.from(z) };
  };
  setTimeout(() => { for (const k in unit) delete unit[k]; }, 20000);
  const done = new WeakSet(), stats = { isles: 0, tris0: 0, tris1: 0, ms: 0 };

  function rework(isl) {
    if (done.has(isl)) return; done.add(isl);
    const mesh = isl.group && isl.group.children[0]; if (!mesh || !mesh.isMesh) return;
    const geo = mesh.geometry, P0 = geo.attributes.position, C0 = geo.attributes.color; if (geo.index || !P0 || !C0) return;
    const n = P0.count, detail = Math.round(Math.sqrt(n / 60)) - 1; if (detail < 3 || 60 * (detail + 1) * (detail + 1) !== n) return;
    const U = unitOf(detail), id = U.id, nu = U.nu, R = isl.R, seed = isl.seed || 1, F = FLAV[flavourOf(isl)] || FLAV.home, t0 = performance.now();
    const pos = new Float32Array(P0.array), col = new Float32Array(C0.array);
    /* what the old body was: how deep it hangs, where the rim sits around the edge, what the grass looks like there */
    const NB = 96, rimY = new Float32Array(NB).fill(1e9), rimC = new Float32Array(NB * 3), rimN = new Float32Array(NB); let D = 0;
    const tOf = U.t, aOf = U.a;
    for (let i = 0; i < n; i++) {
      const u = id[i], t = tOf[u], y = pos[i * 3 + 1];
      if (t > 1.0001) { if (-y > D) D = -y; }
      else if (t > .7) { const b = Math.floor(frac(aOf[u] / TAU + 1) * NB) % NB; if (t > .93 && y < rimY[b]) rimY[b] = y; if (t < .9) { rimC[b * 3] += col[i * 3]; rimC[b * 3 + 1] += col[i * 3 + 1]; rimC[b * 3 + 2] += col[i * 3 + 2]; rimN[b]++; } }
    }
    for (let pass = 0; pass < NB; pass++) { let hole = false; for (let b = 0; b < NB; b++) { const p = (b + NB - 1) % NB, q = (b + 1) % NB; if (rimY[b] > 1e8) { hole = true; if (rimY[p] < 1e8) rimY[b] = rimY[p]; else if (rimY[q] < 1e8) rimY[b] = rimY[q]; } if (!rimN[b] && rimN[p]) { rimC[b * 3] = rimC[p * 3] / rimN[p]; rimC[b * 3 + 1] = rimC[p * 3 + 1] / rimN[p]; rimC[b * 3 + 2] = rimC[p * 3 + 2] / rimN[p]; rimN[b] = 1; } } if (!hole) break; }
    for (let b = 0; b < NB; b++) if (rimN[b] > 1) { rimC[b * 3] /= rimN[b]; rimC[b * 3 + 1] /= rimN[b]; rimC[b * 3 + 2] /= rimN[b]; rimN[b] = 1; }
    const ring = (arr, a, st = 1, o = 0) => { const f = frac(a / TAU + 1) * NB - .5, i = Math.floor(f), u = f - i, p = ((i % NB) + NB) % NB, q = (p + 1) % NB; return lerp(arr[p * st + o], arr[q * st + o], u); };
    if (D < 1) return;

    /* the profile, top to bottom, as a function of k (0 at the rim, 1 at the lowest point) */
    const small = R < 4, dk = 1 / (detail + 1) / 1.5, /* about one ring of vertices */
      kLip = Math.max(.03, dk * 1.05), wCut = Math.max(.04, dk * 1.7), lipH = small ? .18 + R * .03 : Math.min(1.25, .32 + R * .035), cut = small ? .015 : .07,
      tiers = small ? [] : [[.2 + .05 * h1(seed, 1), .06 + .03 * h1(seed, 2)], [.4 + .07 * h1(seed, 3), .05 + .03 * h1(seed, 4)], [.62 + .05 * h1(seed, 5), .04 + .03 * h1(seed, 6)]],
      wT = Math.max(.04, dk * 2), bandH = Math.max(1.5, D * (F.even ? .09 : .1), D * dk * 5.2), colF = Math.max(1.6, R / (5.5 * (F.col || 1))), dipA = h1(seed, 11) * TAU, dipK = .04 + .1 * h1(seed, 12), dipX = Math.cos(dipA) * dipK, dipZ = Math.sin(dipA) * dipK, flat0 = kLip + wCut;
    let hold = wCut; for (const t of tiers) hold += wT;
    const body = (a, k, sx, sz, out) => {
      const cx = Math.cos(a), cz = Math.sin(a), o = isl.outline(a);
      /* y only moves between the shelves, so every shelf has a level ceiling */
      let prog = k, q = 1, tier = 0, ceil = 0; prog -= kLip;
      const c0 = clamp((k - kLip) / wCut); prog -= c0 * wCut; q -= cut * c0 * (.75 + .5 * (noise(cx * 2.2 + seed, 1, cz * 2.2) * .5 + .5)); if (k > kLip) ceil = Math.max(ceil, 1 - (k - kLip) / .14);
      for (let i = 0; i < tiers.length; i++) { const kt = tiers[i][0] + .035 * noise(cx * 1.7 + seed * 3 + i * 5, i, cz * 1.7), c = clamp((k - kt) / wT); prog -= c * wT; q -= tiers[i][1] * c * (.6 + .8 * (noise(cx * 2.6 + i * 9, seed, cz * 2.6) * .5 + .5)); if (c > 0) { tier = i + 1; ceil = Math.max(ceil, 1 - (k - kt) / .11); } }
      const ky = clamp(prog / (1 - kLip - hold), 0, 1);
      const sp = Math.pow(clamp(noise(sx * 2.6 + seed * 3, seed, sz * 2.6) * .5 + .5), 1.5), sp2 = clamp(noise(sx * 6.1 + seed, seed + 9, sz * 6.1) * .5 + .5);
      const yy = -(D - lipH - 1) * Math.pow(ky, 1.18) * lerp(1, Math.min(1.04, .8 + .3 * sp + .1 * sp2), smooth(.1, .8, ky));
      /* envelope: a bulge under the cap, then the taper; then strata and split columns cut into it */
      let env = Math.pow(1 - ky, .5) * (1 + .07 * Math.sin(Math.min(ky * 8, Math.PI)));
      const fade = (1 - smooth(.55, .98, ky)) * smooth(0, .05, ky);
      const ph = (-yy + (F.even ? 0 : (cx * dipX + cz * dipZ) * o * q + .3 * bandH * noise(cx * 3 + seed, 7, cz * 3))) / bandH, f = frac(ph), bi = Math.floor(ph);
      const saw = Math.cos(TAU * f + .9 * Math.sin(TAU * f)); /* leans in going down, then steps back out: a shelf, soft enough for the mesh to carry */
      const colN = noise(cx * colF + tier * 17 + seed, bi * .37 + tier * 3, cz * colF), ridge = 1 - Math.abs(colN);
      const chip = .022 * noise(cx * R * .3, yy * .3, cz * R * .3);
      const rel = fade * ((F.even ? .03 : .036) * saw * (.6 + .8 * h1(bi, seed)) + (F.col ? .075 : .055) * (ridge * ridge - .42) * lerp(1, .45, smooth(.3, .8, ky)) + chip * .8) + chip * .25 * smooth(0, .1, ky);
      const lobes = lerp(1, .85 + .4 * sp, smooth(.5, .95, ky));
      const r = k <= kLip ? o * (1 - .012 * k / kLip) : o * Math.max(.002, (q * env + rel) * lobes);
      const y = ring(rimY, a) * (1 - smooth(0, .5, k)) - lipH * clamp(k / kLip) + yy; /* never deeper than the old body was */
      out.x = cx * r; out.y = y; out.z = cz * r; out.ky = ky; out.f = f; out.bi = bi; out.tier = tier; out.ceil = clamp(ceil);
      return out;
    };
    const o = {}, info = new Float32Array(nu * 5), up = new Float32Array(nu * 3), un = new Float32Array(nu * 3), uc = new Float32Array(nu * 3), nor = new Float32Array(geo.attributes.normal.array);
    for (let u = 0; u < nu; u++) {
      const t = tOf[u]; if (t <= 1.0001) continue;
      body(aOf[u], Math.min(t - 1, 1), U.x[u], U.z[u], o);
      up[u * 3] = o.x; up[u * 3 + 1] = o.y; up[u * 3 + 2] = o.z; info[u * 5] = o.ky; info[u * 5 + 1] = o.f; info[u * 5 + 2] = o.bi; info[u * 5 + 3] = o.ceil; info[u * 5 + 4] = o.tier;
    }
    for (let i = 0; i < n; i++) { const u = id[i]; if (tOf[u] > 1.0001) { pos[i * 3] = up[u * 3]; pos[i * 3 + 1] = up[u * 3 + 1]; pos[i * 3 + 2] = up[u * 3 + 2]; } }
    /* shading first, because the paint looks at which way a face points. Smooth everywhere, a little crisper across a shelf edge. */
    const fn = new Float32Array(n);
    for (let i = 0; i < n; i += 3) {
      const u0 = id[i], u1 = id[i + 1], u2 = id[i + 2]; if (tOf[u0] <= 1.0001 && tOf[u1] <= 1.0001 && tOf[u2] <= 1.0001) continue;
      const ax = pos[i * 3], ay = pos[i * 3 + 1], az = pos[i * 3 + 2], bx = pos[i * 3 + 3] - ax, by = pos[i * 3 + 4] - ay, bz = pos[i * 3 + 5] - az, cx = pos[i * 3 + 6] - ax, cy = pos[i * 3 + 7] - ay, cz = pos[i * 3 + 8] - az;
      const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx; fn[i] = nx; fn[i + 1] = ny; fn[i + 2] = nz;
      un[u0 * 3] += nx; un[u0 * 3 + 1] += ny; un[u0 * 3 + 2] += nz; un[u1 * 3] += nx; un[u1 * 3 + 1] += ny; un[u1 * 3 + 2] += nz; un[u2 * 3] += nx; un[u2 * 3 + 1] += ny; un[u2 * 3 + 2] += nz;
    }
    for (let u = 0; u < nu; u++) { const l = Math.hypot(un[u * 3], un[u * 3 + 1], un[u * 3 + 2]) || 1; un[u * 3] /= l; un[u * 3 + 1] /= l; un[u * 3 + 2] /= l; }
    for (let i = 0; i < n; i += 3) {
      for (let j = i; j < i + 3; j++) { const u = id[j]; if (tOf[u] <= 1.0001) continue; let x = un[u * 3], y = un[u * 3 + 1], z = un[u * 3 + 2]; nor[j * 3] = x; nor[j * 3 + 1] = y; nor[j * 3 + 2] = z; }
    }
    const c = new T.Color(), c2 = new T.Color();
    for (let u = 0; u < nu; u++) {
      const t = tOf[u]; if (t <= 1.0001) continue;
      const k = Math.min(t - 1, 1), a = aOf[u], x = up[u * 3], y = up[u * 3 + 1], z = up[u * 3 + 2], ny = un[u * 3 + 1], ky = info[u * 5], f = info[u * 5 + 1], bi = info[u * 5 + 2], ceil = info[u * 5 + 3];
      const tone = h1(bi, seed + 5), fine = noise(x * .7, y * .7, z * .7) * .5 + .5;
      c.copy(F.a).lerp(F.b, F.even ? (bi & 1 ? .25 : .8) : .15 + .8 * tone);
      const shelf = smooth(.5, .74, f) * (1 - smooth(.86, 1, f));
      c.lerp(F.s, shelf * .5);                                                /* the shelf of each band catches the light */
      c.multiplyScalar(lerp(.8, 1, smooth(0, .2, f)));                        /* a dark seam under it */
      c.lerp(F.deep, smooth(.12, 1, ky) * .72);
      if (F.gem && ky > .5) c.lerp(F.gem, smooth(.55, 1, ky) * .6);           /* ice or crystal shows through at the tip */
      if (k > kLip + wCut) c.lerp(F.ledge, Math.max(smooth(.35, .75, ny), shelf * smooth(-.25, .2, ny) * (F.hang === 'ice' ? .95 : .45)) * lerp(F.hang === 'ice' ? .9 : .6, .12, smooth(.15, .75, ky)));  /* moss, dust or snow lies on what faces up */
      c.multiplyScalar(lerp(1, .58, ceil * ceil) * (.93 + .14 * fine));         /* shade under the turf and under every shelf */
      if (k <= kLip + wCut * .5) {
        c2.setRGB(ring(rimC, a, 3, 0), ring(rimC, a, 3, 1), ring(rimC, a, 3, 2));
        const drape = .55 + .45 * noise(Math.cos(a) * R * .55, seed, Math.sin(a) * R * .55);                 /* how far the turf hangs over, uneven round the edge */
        const edge = kLip * (.35 + drape), w = smooth(edge * .55, edge * 1.45, k); c2.multiplyScalar(.9 - .12 * clamp(k / kLip)); c.copy(F.soil).multiplyScalar(.8 + .3 * fine); c.lerp(c2, 1 - w); /* blended, so a coarse little island gets a soft edge and not teeth */
      }
      uc[u * 3] = c.r; uc[u * 3 + 1] = c.g; uc[u * 3 + 2] = c.b;
    }
    const N0 = geo.attributes.normal.array;
    for (let i = 0; i < n; i++) {
      const u = id[i], t = tOf[u];
      if (t > 1.0001) { col[i * 3] = uc[u * 3]; col[i * 3 + 1] = uc[u * 3 + 1]; col[i * 3 + 2] = uc[u * 3 + 2]; }
      else if (t > .9 && N0[i * 3 + 1] <= .62 && pos[i * 3 + 1] < ring(rimY, aOf[u]) + 1.2) { /* the rounded shoulder above the rim was bare rock: the turf or snow now laps over it. Colour only; it does not move. */
        const a = aOf[u], w = smooth(.62, .3, N0[i * 3 + 1]) * .88, sh = .9 - .1 * smooth(.9, 1, t);
        col[i * 3] = lerp(col[i * 3], ring(rimC, a, 3, 0) * sh, w); col[i * 3 + 1] = lerp(col[i * 3 + 1], ring(rimC, a, 3, 1) * sh, w); col[i * 3 + 2] = lerp(col[i * 3 + 2], ring(rimC, a, 3, 2) * sh, w);
      }
    }
    /* hanging pieces, in the same mesh */
    const xp = [], xn = [], xc = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), rr = rng(seed * 31 + 7);
    const add = (g, x, y, z, rx, ry, rz, sx, sy, sz, paintFn) => {
      g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V3(sx, sy, sz))); smoothN(g, 50);
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) { xp.push(p[i], p[i + 1], p[i + 2]); xn.push(nn[i], nn[i + 1], nn[i + 2]); paintFn(p[i], p[i + 1], p[i + 2], c); xc.push(c.r, c.g, c.b); }
      g.dispose();
    };
    const at = (a, k) => body(a, k, Math.sin((1 + k) * Math.PI / 2) * Math.cos(a), Math.sin((1 + k) * Math.PI / 2) * Math.sin(a), o);
    /* home is where the frame rate is tightest: the home island and the low islands seen from it get the new body and no extra triangles at all */
    const bare = isl.y < 75 && !isl.solo, budget = bare ? 0 : Math.floor(n / 3 * .13); let used = 0;
    if (!small) {
      /* crumbs: small pieces that have not quite let go, each with its own cap of turf */
      const nr = clamp(Math.round(R / 7), 1, 4);
      for (let i = 0; i < nr && used + 80 <= budget * .45; i++) {
        const a = rr() * TAU, k = .42 + rr() * .3; at(a, k); const s = R * (.07 + rr() * .045), rad = Math.hypot(o.x, o.z) + s * (1.3 + rr() * 1.5), y = o.y - s * (.2 + rr() * 1.5), tall = 1.35 + rr() * .7, ox = (rr() - .5) * .5, oz = (rr() - .5) * .5;
        const g = new T.IcosahedronGeometry(1, 1), gp = g.attributes.position; c2.setRGB(ring(rimC, a, 3, 0), ring(rimC, a, 3, 1), ring(rimC, a, 3, 2));
        for (let j = 0; j < gp.count; j++) { const x = gp.getX(j), yv = gp.getY(j), z = gp.getZ(j), w = 1 + .22 * noise(x * 1.7 + seed + i, yv * 1.7, z * 1.7); const w2 = 1 + .3 * noise(x * 1.1 + seed * 2 + i, yv * 2.2, z * 1.1); if (yv > 0) gp.setXYZ(j, x * w, yv * .2 + .06 * noise(x * 2, i, z * 2), z * w); else { const d = -yv, tp = lerp(1, .36, Math.pow(d, 1.1)) * lerp(1, w2, smooth(0, .3, d)); gp.setXYZ(j, x * w * tp + ox * d * d, yv * tall * (.8 + .2 * w2), z * w * tp + oz * d * d); } }
        add(g, Math.cos(a) * rad, y, Math.sin(a) * rad, (rr() - .5) * .5, rr() * 6, (rr() - .5) * .5, s * (.8 + rr() * .5), s, s * (.8 + rr() * .5), (px, py, pz, c) => { const d = (py - y) / s; if (d > .05) c.copy(c2).multiplyScalar(.95); else { const b = Math.sin(d * 7 + i) * .5 + .5; c.copy(F.a).lerp(F.b, .25 + b * .7).lerp(F.deep, smooth(-.3, -tall, d) * .45).multiplyScalar(lerp(.72, 1, smooth(0, -.4, d))); if (d > -.12) c.lerp(F.soil, .6); } }); used += 80;
      }
    }
    if (F.hang === 'root' && R >= 5) {
      /* roots that used to hold on to something */
      const nr = clamp(Math.round(R * .7), 4, 22), brown = C('#5a3a34'), tip = C('#a8805e');
      for (let i = 0; i < nr && used + 60 <= budget; i++) {
        const a = rr() * TAU; at(a, kLip + wCut * 1.15); const x0 = o.x * .985, y0 = o.y + .15, z0 = o.z * .985, L = (1.4 + rr() * rr() * 4.2) * clamp(R / 12, .7, 1.5), sway = (rr() - .5) * 1.4, out = .25 + rr() * .5, ca = Math.cos(a), sa = Math.sin(a), r0 = .1 + L * .022;
        const pts = []; for (let j = 0; j <= 5; j++) { const u = j / 5, w = u * u; pts.push(V3(x0 + ca * out * Math.sin(u * 2.2) * .6 - sa * sway * w * .5, y0 - L * u, z0 + sa * out * Math.sin(u * 2.2) * .6 + ca * sway * w * .5)); }
        const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 5, r0, 3, false), gp = g.attributes.position, cen = V3(), q = V3();
        for (let j = 0; j <= 5; j++) { const u = j / 5, tp = lerp(1, .12, u); cen.copy(g.parameters.path.getPointAt(u)); for (let s = 0; s <= 3; s++) { const ix = j * 4 + s; q.fromBufferAttribute(gp, ix).sub(cen).multiplyScalar(tp).add(cen); gp.setXYZ(ix, q.x, q.y, q.z); } }
        add(g, 0, 0, 0, 0, 0, 0, 1, 1, 1, (px, py, pz, c) => c.copy(brown).lerp(tip, clamp((y0 - py) / L) * .7)); used += 30;
      }
    }
    if ((F.hang === 'ice' || F.hang === 'shard') && R >= 3) {
      /* icicles under the turf of the frost crown; crystal growing from the underside of the crystal heights */
      const ice = F.hang === 'ice', nr = clamp(Math.round(R * (ice ? 2.6 : 1.1)), 5, ice ? 60 : 26), tipC = C(ice ? '#ffffff' : '#f0e4ff');
      for (let i = 0; i < nr && used + 12 <= budget; i++) {
        const a = rr() * TAU, low = !ice || rr() < .3, k = low ? (ice ? [.2, .4, .62][(rr() * 3) | 0] + .06 : .5 + rr() * .42) : kLip + wCut * 1.2; at(a, k);
        const L = ice ? (.6 + rr() * rr() * 2.6) * clamp(R / 11, .6, 1.4) : R * (.08 + rr() * .14), r0 = ice ? .1 + L * .07 : L * .16, y0 = o.y + (ice ? .1 : L * .15), tilt = ice ? 0 : .25 + rr() * .5;
        const g = new T.ConeGeometry(r0, L, ice ? 5 : 6, 1, true); g.translate(0, -L / 2, 0); if (!ice) g.rotateX(Math.PI), g.translate(0, -L, 0);
        add(g, o.x * (ice ? .97 : 1.02), y0, o.z * (ice ? .97 : 1.02), ice ? 0 : Math.sin(a) * tilt, rr() * 6, ice ? 0 : -Math.cos(a) * tilt, 1, 1, 1, (px, py, pz, c) => c.copy(F.gem).lerp(tipC, clamp((y0 - py) / L) * .6).multiplyScalar(ice ? 1 : .92)); used += ice ? 5 : 6;
      }
    }
    if (F.hang === 'block' && R >= 5) {
      /* cut stone: foundation blocks that still stand proud of the cliff */
      const nr = clamp(Math.round(R * .9), 5, 16);
      for (let i = 0; i < nr && used + 12 <= budget; i++) {
        const a = rr() * TAU, k = kLip + wCut + .02 + rr() * .1; at(a, k); const w = 1 + rr() * 1.3, hgt = .7 + rr() * .5, sh = .8 + rr() * .3;
        add(new T.BoxGeometry(w, hgt, .9), o.x * 1.01, o.y, o.z * 1.01, 0, -a + Math.PI / 2, 0, 1, 1, 1, (px, py, pz, c) => c.copy(F.s).lerp(F.b, .4).multiplyScalar(sh * (py > o.y ? 1 : .86))); used += 12;
      }
    }
    /* one new shape: old top, new body, hanging pieces. New arrays, so post.js can still weld it. */
    const m = xp.length / 3, np = new Float32Array((n + m) * 3), nn = new Float32Array((n + m) * 3), nc = new Float32Array((n + m) * 3);
    np.set(pos); nc.set(col); nn.set(nor); /* the top keeps its own place, colour and shading, to the last digit */
    np.set(xp, n * 3); nn.set(xn, n * 3); nc.set(xc, n * 3);
    geo.setAttribute('position', new T.BufferAttribute(np, 3)); geo.setAttribute('normal', new T.BufferAttribute(nn, 3)); geo.setAttribute('color', new T.BufferAttribute(nc, 3));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    stats.isles++; stats.tris0 += n / 3; stats.tris1 += (n + m) / 3; stats.ms += performance.now() - t0;
  }
  const all = () => { for (const i of islands) rework(i); };
  all();
  /* islands made by later files (roads, further skies, any new sky) are reworked as soon as the file that made them has
     finished with them, before anything is drawn */
  const make0 = makeIsland; let queued = false;
  makeIsland = function (o) { const isl = make0(o); if (!queued) { queued = true; queueMicrotask(() => { queued = false; all(); }); } return isl; };
  return { rework, all, stats, FLAV };
})();
