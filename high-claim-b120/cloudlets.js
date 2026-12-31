/* cloudlets.js: small solid clouds in the gaps between the islands (switch HELD.cloudlets).
   Flat underneath, heaped on top, lit by the same sun and the same cloud colours as the cloud sea (U.uCloudLit, U.uCloudDark), so they follow every sky and every hour.
   Their places are fixed by a seed. None hangs on a cable, an updraft, a hoop course, over a landing, or on the straight line between two islands a wing can join.
   Flying into one opens it: the puffs near him and near the camera's line to him draw in, so he goes through a passage of cloud and the picture never turns white.
   Two small tufts come away behind the wing tips. Nothing is gained, nothing slows him. No save, no upgrade, no text.
   Three draws at most (near, middle and far puffs), one material, everything made at load. Load it last of the world files, before main.js.
   With HELD.cloudlets 0 or missing nothing here exists. */
const cloudlets = (() => {
  if (!(window.HELD && window.HELD.cloudlets)) return null;
  const R = rng(9241), LOW = 62, FAR = 270, MAXC = 60, HOMEY = [34, 60];
  /* ---------- five kinds. A puff is x, y, z, r in shares of the cloud's size; the belly is cut flat at y = 0 ---------- */
  const KINDS = (() => {
    const out = [], ring = (n, rx, rz, r, y, a0 = 0, j = .12) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return [Math.cos(a) * rx * (1 + (R() - .5) * j), y + (R() - .5) * j * .5, Math.sin(a) * rz * (1 + (R() - .5) * j), r * (1 + (R() - .5) * .3)]; });
    out.push([[0, .16, 0, .5], ...ring(7, .78, .44, .34, .07), [-.3, .34, .04, .36], [.22, .4, -.04, .38], [.0, .5, .06, .28]]); // a broad heap
    out.push([[-.45, .17, 0, .42], [.4, .15, .04, .42], [0, .14, -.06, .42], ...ring(5, 1.02, .4, .26, .04, .4), [-.46, .4, 0, .32], [-.2, .44, .04, .26], [.36, .34, 0, .3]]); // two rises on one wide foot
    out.push([[-.55, .1, 0, .3], [-.2, .14, .06, .36], [.2, .15, -.05, .37], [.6, .1, .02, .29], [.95, .05, 0, .19], [-.92, .05, .02, .19], [.02, .32, 0, .28], [.32, .28, .04, .22], [-.36, .26, -.04, .22]]); // a long loaf
    out.push([[0, .14, 0, .42], ...ring(5, .54, .38, .27, .05, .7), [.08, .34, 0, .3]]); // a small one
    out.push([[-.3, .14, 0, .4], [.16, .17, .05, .44], [.58, .1, -.05, .33], [-.72, .06, 0, .26], [.98, .04, .04, .2], [.14, .4, 0, .34], [-.14, .38, .05, .28], [.42, .34, 0, .27], ...ring(3, .3, .56, .28, .05, .3)]); // one that leans
    return out; })();

  /* ---------- places ---------- */
  const all = [];
  const by = (l, x, y, z, d) => { const a = l[0], b = l[1]; return !(x < a[0] - d && x < b[0] - d || x > a[0] + d && x > b[0] + d || z < a[2] - d && z < b[2] - d || z > a[2] + d && z > b[2] + d || y < a[1] - d && y < b[1] - d || y > a[1] + d && y > b[1] + d); }; // could the line come this close at all? most cannot, and the exact distance is only worked out for the rest
  const segD = (x, y, z, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1)); return Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y, a[2] + dz * u - z); };
  const Q3 = [0, 0, 0], segQ = (x, y, z) => { const dx = b0[0] - a0[0], dy = b0[1] - a0[1], dz = b0[2] - a0[2], u = clamp(((x - a0[0]) * dx + (y - a0[1]) * dy + (z - a0[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1)); Q3[0] = a0[0] + dx * u; Q3[1] = a0[1] + dy * u; Q3[2] = a0[2] + dz * u; };
  function lay() {
    const I = Object.values(ISLES).filter(i => i && i.R && i.y > 40), eye = i => { const h = i.at(i.x, i.z); return [i.x, (h > -100 ? h : i.y) + 5, i.z]; }, E = I.map(eye), ways = [], near = [];
    for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) { const d = Math.hypot(I[a].x - I[b].x, I[a].z - I[b].z), h = Math.abs(I[a].y - I[b].y); if (d > 175 || h > 90) continue; ways.push([E[a], E[b]]); if (d > 26 && d < 125 && h < 55) near.push([a, b, d]); }
    const lines = []; for (const c of cables) { const N = 5, P = i => { const u = i / N; return [lerp(c.A.x, c.B.x, u), lerp(c.A.y, c.B.y, u) - Math.sin(u * Math.PI) * (c.sag || 0), lerp(c.A.z, c.B.z, u)]; }; for (let i = 0; i < N; i++) lines.push([P(i), P(i + 1)]); }
    if (typeof hoops !== 'undefined' && hoops && hoops.sites) for (const s of hoops.sites) for (let i = 1; i < s.pts.length; i++) { const p = s.pts[i - 1], q = s.pts[i]; if (p && q && p.x !== undefined) lines.push([[p.x, p.y, p.z], [q.x, q.y, q.z]]); }
    if (typeof emberS !== 'undefined' && emberS && emberS.ways) for (const w of emberS.ways) for (const i of [ember1, ember2]) ways.push([eye(i), [w.fall.x, w.fall.y + 8, w.fall.z]]);
    const ok = (x, y, z, r) => { if (y < LOW) return false;
      for (const i of I) { const d = Math.hypot(x - i.x, z - i.z); if (d < i.R + r + 7 && y < i.y + 42 && y > i.y - i.R * 1.7 - r - 5) return false; }
      for (const v of vents) if (Math.hypot(x - v.x, z - v.z) < v.r + r + 5 && y > v.y0 - 8 && y < v.y1 + 24) return false;
      for (const l of lines) if (by(l, x, y, z, r + 7) && segD(x, y, z, l[0], l[1]) < r + 7) return false;
      for (const l of ways) if (by(l, x, y, z, r * 1.1 + 4) && segD(x, y, z, l[0], l[1]) < r * 1.1 + 4) return false;
      for (const c of all) if (Math.hypot(x - c.x, (y - c.y) * 1.3, z - c.z) < 20 + (r + c.r) * 1.1) return false; return true; };
    const put = (x, y, z, r) => { const k = Math.floor(R() * KINDS.length), rr = k === 3 ? r * .7 : r; if (!ok(x, y, z, rr)) return false; all.push({ x, y, z, r: rr, k, yaw: R() * 6.283, ph: R() * 6.283, sp: .011 + R() * .012, open: null, show: 0, px: x, pz: z }); return true; };
    // beside the ways he flies: close enough to weave round, never on them
    for (let n = 0; n < 9; n++) for (const [a, b, d] of near) { const u = .22 + R() * .56, w = (12 + R() * 28) * (R() < .5 ? -1 : 1), dx = (I[b].x - I[a].x) / d, dz = (I[b].z - I[a].z) / d; put(lerp(I[a].x, I[b].x, u) - dz * w, lerp(E[a][1], E[b][1], u) - 12 + R() * 22, lerp(I[a].z, I[b].z, u) + dx * w, 5 + R() * R() * 9); }
    // and a loose scatter further out and below
    for (let n = 0; n < 1400; n++) { const i = I[Math.floor(R() * I.length)], a = R() * 6.283, q = i.R + 24 + R() * 90; put(i.x + Math.cos(a) * q, i.y - 34 + R() * 56, i.z + Math.sin(a) * q, 7 + R() * R() * 12); }
    for (const c of all) { const K = KINDS[c.k], cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), mir = R() < .5 ? -1 : 1; c.puffs = K.map(p => ({ x: (p[0] * mir * cs - p[2] * sn) * c.r, y: p[1] * c.r, z: (p[0] * mir * sn + p[2] * cs) * c.r, r: p[3] * c.r, s: 1, ox: 0, oy: 0, oz: 0, a: R() * 6.283, kids: [] }));
      // small heaps on the big ones, only drawn from near by: where a puff meets the air it breaks up into rounder, smaller cloud
      for (const p of c.puffs) for (let i = 0; i < 7; i++) { const y = -.02 + (i + .5) / 7 * .96, q = Math.sqrt(1 - y * y), a = i * 2.4 + p.a, e = .56 + R() * .14, X = p.x + Math.cos(a) * q * p.r * e, Y = p.y + y * p.r * e, Z = p.z + Math.sin(a) * q * p.r * e, rr = p.r * (.46 + R() * .2); if (Y < 0 || c.puffs.some(o => o !== p && Math.hypot(o.x - X, o.y - Y, o.z - Z) < o.r - rr * .55)) continue; p.kids.push({ x: X - p.x, y: Y - p.y, z: Z - p.z, r: rr, a: R() * 6.283 }); } }
  }

  /* ---------- drawing ---------- */
  const mat = new T.ShaderMaterial({ uniforms: { ...U, uBil: { value: billow }, fogDensity: { value: 0 }, fogColor: { value: C('#fff') } },
    vertexShader: `attribute vec4 aP, aC; attribute vec4 aB; varying vec3 vW, vN, vG, vK; varying vec2 vA;
      void main(){ float c = cos(aB.y), s = sin(aB.y); mat2 m = mat2(c, s, -s, c); vec3 p = position, n = normalize(position); float wisp = step(1.01, aB.w); p.x *= aB.w; n.x /= aB.w; n = normalize(n); p.xz = m * p.xz; n.xz = m * n.xz; vec3 w = aP.xyz + p * aP.w;
        float under = smoothstep(aB.x + .10 * aC.w, aB.x - .02 * aC.w, w.y); vG = n; vA = vec2(aB.z, wisp); w.y = max(w.y, aB.x + (w.y - aB.x) * .06 * step(w.y, aB.x));
        vec3 o = (w - aC.xyz) / aC.w; vN = normalize(mix(normalize(vec3(o.x, o.y + .15, o.z)), n, .62)); vN = normalize(mix(vN, vec3(0., -1., 0.), under * .85));
        vK = vec3(clamp(o.y, 0., 1.2), under, clamp(dot(n, normalize(o + vec3(0., .12, 0.))) * .5 + .5, 0., 1.)); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `varying vec3 vW, vN, vG, vK; varying vec2 vA; uniform sampler2D uBil; uniform vec3 uCloudLit, uCloudDark; ${SKY}
      void main(){ vec3 n = normalize(vN), v = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition), near = smoothstep(80., 26., dist);
        float b = texture2D(uBil, vW.xz / 31. + vW.y / 47., 1.2).r * .6 + texture2D(uBil, vec2(vW.x - vW.z, vW.y * 1.4) / 23., 1.2).r * .4 - .45, f = 0.;
        if (near > .01) f = (texture2D(uBil, vW.xz / 13. + vW.y / 17., 2.6).r * .5 + texture2D(uBil, vec2(vW.x + vW.z, vW.y * 1.3) / 11., 2.6).r * .5 - .42) * near;
#ifdef SOFT
        /* the rim thins out by the angle it is seen at, eaten into by the billows, and the whole surface thins as the camera comes close: no hard outline, no wall in his face */
        float rim = abs(dot(normalize(vG), v)), a = mix(1., smoothstep(.03, mix(1.05, .6, smoothstep(6., 26., dist)), rim + f * .8), near); a *= smoothstep(1.5, 14., dist + f * 6.);
        a = mix(a, smoothstep(.15, 1., rim + f * .6) * .55 * smoothstep(1., 5., dist), vA.y) * vA.x; if (a < .012) discard;
#else
        float a = 1.;
#endif
        b *= smoothstep(150., 30., dist); float up = smoothstep(-.05, .75, vK.x);
        float l = dot(n, normalize(uSun + vec3(0., .25, 0.))) * .60 + .40 + b * .40 + f * .34; l *= mix(.5, 1., vK.z) * mix(.58, 1.10, up); l = smoothstep(.02, 1.08, l);
        vec3 cool = mix(uCloudDark * 1.1, uMid * .72 + uTop * .3, .5);
        vec3 lit = uCloudLit * mix(vec3(.93, .95, 1.), vec3(1.16, 1.07, .93), l * up);
        vec3 c = mix(cool * (.66 + .5 * vK.x + .1 * b), lit, l * (1. - .8 * vK.y)); c += uHor * .08 * vK.y * (1. - uNight);
        c += uSunCol * pow(max(dot(v, uSun), 0.), 6.) * pow(1. - abs(dot(n, v)), 2.) * .10;
        c *= mix(.86, 1., smoothstep(3., 34., dist)); // up close it is softer, so it never glares
        float haze = 1. - exp(-pow(dist * .0024, 1.5)); c = mix(c, skyGrad(normalize(vec3(v.x, max(v.y, .012), v.z))), haze); gl_FragColor = vec4(c, a); }` }), soft = mat.clone();
  soft.uniforms = mat.uniforms; soft.defines = { SOFT: 1 }; soft.transparent = true; soft.depthWrite = true; const mist = soft.clone(); mist.uniforms = mat.uniforms; mist.depthWrite = false; /* the few puffs right in front of the camera leave no edge where they cross */ // drawn far puff first, so each soft rim lies over the puff behind it
  const CAP = [120, 520, 520], DET = [4, 2, 1], sets = DET.map((d, k) => { const src = rough(new T.IcosahedronGeometry(1, d), k < 2 ? .05 : .07, 2.1, 5), g = new T.InstancedBufferGeometry(); g.setAttribute('position', src.attributes.position); if (src.index) g.setIndex(src.index);
    const A = (n, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(CAP[k] * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }, P = A('aP', 4), Q = A('aC', 4), B = A('aB', 4); g.instanceCount = 0; g.boundingSphere = new T.Sphere(V3(), 1e5);
    const m = new T.Mesh(g, k < 1 ? mist : k < 2 ? soft : mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.userData.keep = m.userData.noJoin = true; m.name = 'cloudlets-' + k; m.renderOrder = k < 2 ? -5 - k : 20; scene.add(m); return { m, g, P, Q, B, list: [], pool: [], n: 0, tri: src.attributes.position.count / 3 }; });

  /* ---------- running it ---------- */
  const fr = new T.Frustum(), pm = new T.Matrix4(), sp = new T.Sphere(), v0 = V3(), near = [], tufts = [], a0 = [0, 0, 0], b0 = [0, 0, 0]; let scan = 0, inside = null, lastIn = -9, tuftT = 0, made = false, passes = 0, first = 40, busyT = 0;
  const put = (k, x, y, z, r, cx, cy, cz, cr, by, a, al = 1, st = 1) => { const s = sets[k]; if (s.n >= CAP[k]) return; const o = s.pool[s.n] ||= {}, c = camera.position; s.list[s.n++] = o; o.d = (x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2; o.x = x; o.y = y; o.z = z; o.r = r; o.cx = cx; o.cy = cy; o.cz = cz; o.cr = cr; o.by = by; o.a = a; o.al = al; o.st = st; };
  const flush = s => { s.list.length = s.n; if (s !== sets[2]) s.list.sort((a, b) => b.d - a.d); for (let i = 0; i < s.n; i++) { const o = s.list[i]; s.P.setXYZW(i, o.x, o.y, o.z, o.r); s.Q.setXYZW(i, o.cx, o.cy, o.cz, o.cr); s.B.setXYZW(i, o.by, o.a, o.al, o.st); } };
  /* what he puts up himself, or what passes by, wins over a cloud: a wind stream, wind bellows, a rare sight, the far answer of a new sky */
  const eyeOf = () => typeof sights !== 'undefined' && sights && sights.on && sights.eye ? sights.eye : window.arrive && arrive.act && arrive.act.ans ? arrive.act.ans.q : null;
  function blocks(c) {
    if (typeof streams !== 'undefined' && streams && streams.routes) for (const r of streams.routes) if (r.ok) for (let i = 0; i < r.P.length; i += 9) { const dx = r.P[i] - c.x, dy = r.P[i + 1] - c.y, dz = r.P[i + 2] - c.z; if (dx * dx + dy * dy + dz * dz < (c.r + 9) ** 2) return true; }
    for (const v of S.vents || []) if (Math.hypot(v.x - c.x, v.z - c.z) < c.r + 8 && c.y > v.y - 6 && c.y < v.y + 30) return true;
    const e = eyeOf(); if (e && e.x !== undefined) { const p = camera.position; if (segD(c.x, c.y + c.r * .3, c.z, [p.x, p.y, p.z], [e.x, e.y, e.z]) < c.r * 1.2 + 5) return true; } return false; }
  function step(t, dt) {
    if (!made) { made = true; lay(); }
    const cp = camera.position, hp = hero.pos, high = smooth(HOMEY[0], HOMEY[1], cp.y); for (const s of sets) s.n = 0;
    if ((scan -= dt) <= 0) { scan = .5; near.length = 0; for (const c of all) { c.d = Math.hypot(c.x - cp.x, (c.y - cp.y) * 1.2, c.z - cp.z); if (c.d < FAR || c.show > 0) near.push(c); } near.sort((a, b) => a.d - b.d); near.forEach((c, i) => { c.want = i < MAXC && c.d < FAR - 12 && !blocks(c) ? 1 : 0; }); }
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    const fly = state.play && !hero.grounded, sees = !!S && high > 0; let hit = null;
    a0[0] = cp.x; a0[1] = cp.y; a0[2] = cp.z; b0[0] = hp.x + hero.vel.x * .22; b0[1] = hp.y + 1 + hero.vel.y * .22; b0[2] = hp.z + hero.vel.z * .22;
    if (sees) for (const c of near) {
      c.show = clamp(c.show + (c.want ? dt : -dt) * .45); const g = c.show * c.show * (3 - 2 * c.show) * high; if (g < .02) continue;
      const x = c.x + Math.sin(t * c.sp + c.ph) * 2.5, z = c.z + Math.cos(t * c.sp * .8 + c.ph) * 2.5, y = c.y, d = Math.hypot(x - cp.x, y - cp.y, z - cp.z);
      const close = segD(x, y + c.r * .3, z, a0, b0) < c.r * 1.25 + 3 || c.busy; sp.center.set(x, y + c.r * .4, z); sp.radius = c.r * 1.3; if (!close && !fr.intersectsSphere(sp)) continue;
      const k = d < 85 ? 1 : 2; kid = k < 2 ? 1 - smooth(20, 44, d - c.r) : 0; let busy = false, within = 0;
      for (const p of c.puffs) { let X = x + p.x * g, Y = y + p.y * g, Z = z + p.z * g; const r0 = p.r * g; // a cloud coming into range grows as one piece
        if (close) { segQ(X, Y, Z); let ex = X - Q3[0], ey = Y - Q3[1], ez = Z - Q3[2], q = Math.hypot(ex, ey, ez); if (q < p.r) within++;
          const want = r0 * .9 + (state.ride ? 3.1 : 1.9), far = want - q; let tx = 0, ty = 0, tz = 0; if (far > 0) { if (q < .6) { ex = p.x || .1; ey = p.y - c.r * .3; ez = p.z; q = Math.hypot(ex, ey, ez) || 1; } tx = ex / q * far; ty = ey / q * far * .8; tz = ez / q * far; }
          const e = Math.min(1, dt * (far > 0 ? 11 : 1.1)); p.ox += (tx - p.ox) * e; p.oy += (ty - p.oy) * e; p.oz += (tz - p.oz) * e; const o = Math.hypot(p.ox, p.oy, p.oz); p.s = 1 - .3 * smooth(0, want, o); if (o > .02) busy = true; else p.ox = p.oy = p.oz = 0; X += p.ox; Y += p.oy; Z += p.oz; }
        const r = r0 * p.s; const dc = k < 2 ? Math.hypot(X - cp.x, Y - cp.y, Z - cp.z) - r : 99, kd = kid * smooth(5, 15, dc); if (r > .05) put(dc < 8 ? 0 : k, X, Y, Z, r, x, y, z, c.r * g, y + Math.min(0, p.oy), p.a); if (kd > .02) for (const j of p.kids) put(1, X + j.x * p.s * g, Y + j.y * p.s * g, Z + j.z * p.s * g, j.r * p.s * g * kd, x, y, z, c.r * g, y + Math.min(0, p.oy), j.a); }
      c.busy = busy; if (within && Math.hypot(x - hp.x, y + c.r * .3 - hp.y - 1, z - hp.z) < c.r * 1.05) hit = c; }
    // going in, and what comes away behind the wing tips
    if (hit && fly) { if (inside !== hit && t - lastIn > .8) { passes++; sfx('wings', .7, .3 * clamp(hero.vel.length() / 16)); } inside = hit; lastIn = t; } else if (inside && t - lastIn > .4) inside = null;
    if (fly && t - lastIn < .3 && (tuftT -= dt) <= 0 && tufts.length < 44) { tuftT = .045; const L = Math.hypot(hero.vel.x, hero.vel.z) || 1, rx = -hero.vel.z / L, rz = hero.vel.x / L, W = state.ride ? 3.4 : 2.3; for (const s of [-1, 1]) tufts.push({ x: hp.x + rx * W * s + (Math.random() - .5) * .5, y: hp.y + 1.0 + Math.random() * .4 - (hero.bank || 0) * s * .9, z: hp.z + rz * W * s, vx: rx * s * 1.2 + hero.vel.x * .72, vy: .3 + Math.random() * .9 + hero.vel.y * .7, vz: rz * s * 1.2 + hero.vel.z * .72, r: .16 + Math.random() * .2, t: 0, L: .45 + Math.random() * .4, st: 2.2 + Math.random() * 1.6, a: Math.atan2(hero.vel.z, hero.vel.x) + (Math.random() - .5) * .5 }); }
    for (let i = tufts.length - 1; i >= 0; i--) { const p = tufts[i]; p.t += dt; if (p.t > p.L) { tufts.splice(i, 1); continue; } const e = Math.exp(-dt * .9); p.vx *= e; p.vz *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = p.t / p.L; put(0, p.x, p.y, p.z, p.r * (1 + 1.6 * k), p.x, p.y - p.r, p.z, p.r * 2, p.y - 9, p.a, smooth(0, .18, k) * (1 - smooth(.35, 1, k)), p.st); }
    /* on the first frames one speck far below is drawn by each set, so the shader and the shapes are on the graphics chip before play */
    if (first > 0) { first--; for (let k = 0; k < 3; k++) if (!sets[k].n) put(k, cp.x, cp.y - 40, cp.z, .001, cp.x, cp.y - 40, cp.z, 1, cp.y - 41, 0); }
    for (const s of sets) { flush(s); s.m.visible = s.n > 0; s.g.instanceCount = s.n; if (s.n) for (const a of [s.P, s.Q, s.B]) { a.clearUpdateRanges(); a.addUpdateRange(0, s.n * a.itemSize); a.needsUpdate = true; } }
  }
  tick.push(step);
  return { all, sets, KINDS, tufts, segD, step, get passes() { return passes; }, get inside() { return inside; } };
})();
window.cloudlets = cloudlets;
