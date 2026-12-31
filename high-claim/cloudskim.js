/* cloudskim.js: the cloud sea answers when he comes down to it (switch HELD.cloudskim).
   Low over the cloud top (gliding, diving out, or on Skye) a soft furrow opens behind him and closes again over about four seconds; wisps curl off the wing tip that dips lowest;
   a dive that pulls out low leaves a bowl with a collar that spreads slowly. His shadow, small and soft, runs over the cloud under him from up to 60 m above it.
   Only drawing: no lift, no speed, no save, no text, no sound. One draw, and none while he is high or on the ground.
   How: one mesh lies on the sea. Its height is worked out in the vertex shader on the sea's own net of points, so it always fits what is drawn; its colour is the sea's own shader with the
   furrow's slope added, so it has the sea's light at every hour. Load after moods.js (which edits the sea's shader) and cloudlets.js, before main.js.
   With HELD.cloudskim 0 or missing nothing here exists. */
const cloudskim = (() => {
  if (!(window.HELD && window.HELD.cloudskim) || !window.seaMesh || typeof billow === 'undefined') return null;
  const src = seaMesh.material, F0 = src.fragmentShader, A1 = 'vec3 n = normalize(vec3(', A2 = 'float cr = smoothstep(3., 25., h)', A3 = 'gl_FragColor = vec4(c, 1.);', A4 = 'varying vec3 vW;';
  if (![A1, A2, A3, A4].every(a => F0.split(a).length === 2)) { console.warn('cloudskim: the sea shader has changed, left out'); return null; }

  /* ---------- the sea's height here, for how low he is (the smooth one is near enough for that) ---------- */
  const bd = billow.image.data, BN = billow.image.width;
  const bs = (u, v) => { u = (u - Math.floor(u)) * BN - .5; v = (v - Math.floor(v)) * BN - .5; const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, g = (a, b) => bd[(((b + BN) % BN) * BN + ((a + BN) % BN)) * 4] / 255; return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv; };
  const seaAt = (x, z) => { const t = U.uTime.value; return -62 + (bs((x + t * .9) / 430, (z + t * .35) / 430) * 20 + bs((x + t * 1.44) / 150 + .37, (z + t * .56) / 150 + .37) * 8) * smooth(1500, 500, Math.hypot(x, z)); };

  /* ---------- one mesh: furrow, bowls, shadow, curls ---------- */
  const NT = 64, NW = 11, BR = 7, BS = 28, NB = 2, SR = 5, SS = 24, NC = 26;
  const VT = NT * NW, VB = (BR * (BS + 1)) * NB, VS = SR * (SS + 1), VC = NC * 4, NV = VT + VB + VS + VC, pos = new Float32Array(NV * 3), aF = new Float32Array(NV * 4), aG = new Float32Array(NV * 4), ix = [];
  const quad = (a, b, c, d) => ix.push(a, b, d, a, d, c);
  /* the shadow lies over the furrow, the curls over both */ const oS = VT + VB, oC = oS + VS;
  for (let i = 0; i < NT - 1; i++) for (let j = 0; j < NW - 1; j++) { const a = i * NW + j; quad(a, a + 1, a + NW, a + NW + 1); }
  for (let b = 0; b < NB; b++) for (let i = 0; i < BR - 1; i++) for (let j = 0; j < BS; j++) { const a = VT + b * BR * (BS + 1) + i * (BS + 1) + j; quad(a, a + 1, a + BS + 1, a + BS + 2); }
  for (let i = 0; i < SR - 1; i++) for (let j = 0; j < SS; j++) { const a = oS + i * (SS + 1) + j; quad(a, a + 1, a + SS + 1, a + SS + 2); }
  for (let i = 0; i < NC; i++) { const a = oC + i * 4; quad(a, a + 1, a + 2, a + 3); }
  const g = new T.BufferGeometry(), at = (n, a, k) => { const b = new T.BufferAttribute(a, k); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; }, bP = at('position', pos, 3), bF = at('aF', aF, 4), bG = at('aG', aG, 4); g.setIndex(ix);
  /* aF: slope x, slope z, height above the sea (also how light it is), alpha.   aG: curl u, curl v, shadow, curl or not */
  const mat = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: src.uniforms,
    vertexShader: `varying vec3 vW; varying vec4 vF, vG; attribute vec4 aF, aG; uniform sampler2D uBil; uniform float uTime;
      float pt(float i, float j, out vec2 q){ float r = 4. + 2200. * pow(i / 150., 3.), a = j / 220. * 6.28318; q = vec2(cos(a), sin(a)) * r; vec2 w = vec2(uTime * .9, uTime * .35); vec3 p = vec3(q.x, -62. + (textureLod(uBil, (q + w) / 430., 0.).r * 20. + textureLod(uBil, (q + w * 1.6) / 150. + .37, 0.).r * 8.) * smoothstep(1500., 500., r), q.y);${window.SEA_LOWER || ''} return p.y; }
      vec3 bary(vec2 p, vec2 a, vec2 b, vec2 c){ float d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y), u = ((b.y - c.y) * (p.x - c.x) + (c.x - b.x) * (p.y - c.y)) / d, v = ((c.y - a.y) * (p.x - c.x) + (a.x - c.x) * (p.y - c.y)) / d; return vec3(u, v, 1. - u - v); }
      float net(vec2 p){ float r = max(length(p), 4.5), th = atan(p.y, p.x); if (th < 0.) th += 6.28318; float i = min(149., floor(150. * pow((r - 4.) / 2200., 1. / 3.))), j = min(219., floor(th / 6.28318 * 220.)); vec2 a, b, c, d; float A = pt(i, j, a), B = pt(i, j + 1., b), C = pt(i + 1., j, c), D = pt(i + 1., j + 1., d);
        vec3 k = bary(p, a, b, c); if (min(k.x, min(k.y, k.z)) >= -1e-3) return dot(k, vec3(A, B, C)); k = bary(p, b, d, c); return dot(k, vec3(B, D, C)); }
      void main(){ vec3 p = position; p.y += net(p.xz); vW = p; vF = aF; vG = aG; vec4 e = viewMatrix * vec4(p, 1.); e.xyz *= .965; /* a hand nearer along the line of sight: same place on the screen, never cut by the sea's own ridges */ gl_Position = projectionMatrix * e; }`,
    fragmentShader: F0.replace(A4, 'varying vec3 vW; varying vec4 vF, vG;').replace(A1, 'h += vF.z * 6.; ' + A1).replace(A2, `n = normalize(mix(n + vec3(vF.x, 0., vF.y) * 1.9, vec3(vG.x * .5, .75 + vG.y * .5, .2), vG.w * .8)); ` + A2)
      .replace(A3, `{ float hol = clamp(-vF.z * 1.5, 0., 1.) * (1. - vG.w), top = clamp(vF.z, 0., 1.) * (1. - vG.w); c = mix(c, mix(c, uCloudDark, .4) * vec3(.50, .58, .80), hol); { float away = clamp(.5 - .9 * dot(normalize(vec3(vF.x, .9, vF.y)).xz, normalize(uSun.xz + 1e-4)), 0., 1.) * min(1., length(vF.xy) * 1.6) * (1. - vG.w); c = mix(c, mix(c, uCloudDark, .35) * vec3(.60, .69, .90), away * .8); } c = mix(c, uCloudLit, top * .28); if (vG.w > .5) c = mix(uCloudDark * vec3(.62, .70, .90), uCloudLit * 1.06, smoothstep(-.75, .45, vG.y + .25 * vG.x)) ; } c = mix(c, uCloudDark * vec3(.26, .29, .42), vG.z); float al = vF.w; if (vG.w > .5) { float wy = vG.y * (1.25 - .55 * vG.x) + .35 * vG.x * vG.x - .1; al *= 1. - smoothstep(.25, 1., length(vec2(vG.x, wy))); } if (al < .004) discard; gl_FragColor = vec4(c, al);`) });
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -8; m.visible = false; m.userData.keep = m.userData.noJoin = true; m.name = 'cloudskim'; scene.add(m);

  /* ---------- what he does to it ---------- */
  const AHEAD = 3.2, STEP = 2, LIFE = 4.2, trail = [], bowls = [], curls = []; let low = 0, sh = 0, first = 40, wasV = 0, tc = 0, run = 0, h0 = 99, bowlT = 0, roll = 0; const D = V3(0, 0, 1);
  const lump = (k, s) => .72 + .56 * hash3(k, s, 5), put = (i, x, y, z, a, b, c, d, u = 0, v = 0, s = 0, w = 0) => { const p = i * 3, q = i * 4; pos[p] = x; pos[p + 1] = y; pos[p + 2] = z; aF[q] = a; aF[q + 1] = b; aF[q + 2] = c; aF[q + 3] = d; aG[q] = u; aG[q + 1] = v; aG[q + 2] = s; aG[q + 3] = w; };
  /* a furrow cut across: a hollow in the middle, a rounded bank on each side, nothing at the edge. u: -1..1 */
  const bank = u => { const a = Math.abs(u); return Math.exp(-Math.pow((a - .56) / .2, 2)) - .62 * Math.exp(-Math.pow(a / .3, 2)); }, slope = u => (bank(u + .02) - bank(u - .02)) / .04;
  /* a bowl's collar is wide and soft on the outside, and never a clean ring */
  const bankB = u => (u < .46 ? Math.exp(-Math.pow((u - .46) / .24, 2)) : Math.exp(-Math.pow((u - .46) / .30, 2))) - .62 * Math.exp(-Math.pow(u / .28, 2)), slopeB = u => (bankB(u + .02) - bankB(u - .02)) / .04;
  function step(t, dt) {
    if (!S) return; const hp = hero.pos, v = hero.vel, sp = Math.hypot(v.x, v.z), fly = !hero.grounded && !state.zip && !state.falling && (state.ride || (hero.open || 0) > .3 || v.y < -6);
    let want = 0, seen = 0; if (hp.y < 30 && !hero.grounded && !state.zip) { const y = seaAt(hp.x, hp.z); h0 = hp.y - y; if (groundAt(hp.x, hp.z, hp.y + 1) < -1000) { seen = smooth(62, 44, h0) * smooth(-1, 1, h0); if (fly) want = smooth(12, 4.5, h0) * smooth(4, 9, sp); } } else h0 = 99;
    low += (want - low) * (1 - Math.exp(-dt * 6)); sh += (seen - sh) * (1 - Math.exp(-dt * 5)); if (low < .004) low = 0; if (sh < .004) sh = 0;
    if (first > 0) { first--; for (let i = 0; i < NV; i++) put(i, 0, -40, 0, 0, 0, 0, 0); m.visible = true; push(1); return; }
    /* the wind carries the sea along, and what is drawn in it */ const wx = .9 * dt, wz = .35 * dt; for (const L of [trail, bowls, curls]) for (const q of L) { q.x -= wx; q.z -= wz; q.t += dt; }
    if (sp > 1) D.set(v.x / sp, 0, v.z / sp); const ax = hp.x + D.x * AHEAD, az = hp.z + D.z * AHEAD, rx = -D.z, rz = D.x, W = state.ride ? 3.4 : 2.4, bk = hero.bank || 0;
    if (low > .02) { const l = trail[0]; if (!l || Math.hypot(l.x - ax, l.z - az) > STEP) { if (l && Math.hypot(l.x - ax, l.z - az) > 14) trail.length = 0; trail.unshift({ x: ax, z: az, k: low, t: 0, n: run++, w: W, rx, rz }); if (trail.length > NT - 1) trail.length = NT - 1; } }
    while (trail.length && trail[trail.length - 1].t > LIFE) trail.pop();
    /* pulling out of a dive close above it */ bowlT -= dt; if (want > .15 && wasV < -9 && v.y > wasV * .45 && bowlT <= 0) { bowlT = 1.2; const lead = 5 + sp * .85; bowls.unshift({ x: hp.x + D.x * lead, z: hp.z + D.z * lead, t: 0, k: clamp(-wasV / 18, .65, 1), s: run }); if (bowls.length > NB) bowls.length = NB; for (let i = 0; i < 9; i++) { const a = i * .698 + run; curl(hp.x + D.x * lead + Math.cos(a) * 3, hp.z + D.z * lead + Math.sin(a) * 3, Math.cos(a) * 3 + v.x * .25, 2.2, Math.sin(a) * 3 + v.z * .25, 1, 1); } }
    wasV = v.y < wasV ? v.y : wasV + (v.y - wasV) * (1 - Math.exp(-dt * 3));
    /* small puffs keep rolling off the collar for a while */ if (bowls.length && bowls[0].t < 1.9 && (roll -= dt) <= 0) { roll = .09; const q = bowls[0], a = Math.random() * 6.283, R = (4 + 7.5 * (1 - Math.pow(1 - q.t / (LIFE + .6), 2.2))) * .5; curl(q.x + Math.cos(a) * R, q.z + Math.sin(a) * R, Math.cos(a) * 2.4, .7 + Math.random() * .6, Math.sin(a) * 2.4, .55 + Math.random() * .5, .9 * (1 - q.t / 2.4)); }
    while (bowls.length && bowls[bowls.length - 1].t > LIFE + .6) bowls.pop();
    /* curls off the wing tips; the lower one throws more */ if (low > .15 && (tc -= dt) <= 0) { tc = .085; for (const s of [-1, 1]) { const dip = clamp(.5 + s * bk * 1.4, 0, 1); if (Math.random() > .25 + .75 * dip) continue; curl(hp.x + rx * W * s + D.x * 2, hp.z + rz * W * s + D.z * 2, rx * s * 2 + v.x * .72, 1.3 + 1.5 * dip, rz * s * 2 + v.z * .72, .42 + .45 * dip, low * (.65 + .35 * dip)); } }
    for (let i = curls.length - 1; i >= 0; i--) { const c = curls[i]; if (c.t > c.L) { curls.splice(i, 1); continue; } const e = Math.exp(-dt * 1.1); c.vx *= e; c.vz *= e; c.vy -= dt * 1.5; c.x += c.vx * dt; c.z += c.vz * dt; c.y = Math.max(-.2, c.y + c.vy * dt); }
    m.visible = sh > 0 || trail.length > 1 || bowls.length > 0 || curls.length > 0; if (!m.visible) return; draw(t, hp, rx, rz, W, bk, ax, az); push(); }
  function curl(x, z, vx, vy, vz, r, k) { if (curls.length < NC) curls.push({ x, z, y: .1, vx, vy, vz, r, k, t: 0, L: 1.1 + Math.random() * .7, a: Math.random() * 6.28 }); }
  const cA = V3(), cB = V3();
  function draw(t, hp, rx, rz, W, bk, ax, az) {
    /* furrow: the newest end runs up to under him */
    for (let i = 0; i < NT; i++) { const n = trail.length, head = i === 0, q = trail[Math.min(Math.max(i - 1, 0), n - 1)]; if (!q || i > n) { for (let j = 0; j < NW; j++) { const l = trail[n - 1]; put(i * NW + j, l ? l.x : hp.x, -.5, l ? l.z : hp.z, 0, 0, 0, 0); } continue; }
      const age = clamp(q.t / LIFE), x = head && low > .02 ? ax : q.x, z = head && low > .02 ? az : q.z, open = smooth(0, .10, age), shut = 1 - smooth(.25, 1, age), hw = q.w * (.55 + .75 * open + .75 * age), H = 1.35 * q.k * open * shut, end = head || i === n ? 0 : 1, k0 = q.n;
      for (let j = 0; j < NW; j++) { const u = j / (NW - 1) * 2 - 1, lp = lump(k0 >> 1, j > 5 ? 1 : 2) * .5 + lump((k0 + 1) >> 1, j > 5 ? 1 : 2) * .5, b = bank(u) * (u ? lp : 1), sl = -slope(u) * H * lp / hw * 1.9, o = u * hw * (.9 + .1 * lp); put(i * NW + j, x + q.rx * o, .12 + Math.max(0, b) * H, z + q.rz * o, q.rx * sl, q.rz * sl, b * H, end * smooth(0, .2, H) * (1 - smooth(.62, 1, Math.abs(u)))); } }
    for (let b = 0; b < NB; b++) { const q = bowls[b], o = VT + b * BR * (BS + 1); for (let i = 0; i < BR; i++) for (let j = 0; j <= BS; j++) { const id = o + i * (BS + 1) + j; if (!q) { put(id, hp.x, -.5, hp.z, 0, 0, 0, 0); continue; }
        const age = clamp(q.t / (LIFE + .6)), a = (j % BS) / BS * 6.283, R = 4 + 7.5 * (1 - Math.pow(1 - age, 2.2)), u = i / (BR - 1), H = 2.6 * q.k * smooth(0, .07, age) * (1 - smooth(.3, 1, age)), lp = lump(j % BS >> 1, q.s) * .5 + lump(((j + 1) % BS) >> 1, q.s) * .5, e = u, lq = 1 + (lp - 1) * 2 * smooth(.2, .5, e), bb = bankB(e) * lq, sl = -slopeB(e) * H * lq / R * 1.5, rr = R * e * (.72 + .28 * lp), cx = Math.cos(a), cz = Math.sin(a);
        put(id, q.x + cx * rr, .14 + Math.max(0, bb) * H, q.z + cz * rr, cx * sl, cz * sl, bb * H, smooth(0, .25, H) * (1 - smooth(.42, .98, u))); } }
    /* shadow: a body and two wings, wider and fainter the higher he is */
    { /* thrown by the sun, so from higher up it runs over the cloud beside or ahead of him, where he can see it */ const L = U.uSun.value, sl = clamp(Math.hypot(L.x, L.z) / Math.max(.15, L.y), .95, 1.6) * Math.max(0, h0 - 2) / (Math.hypot(L.x, L.z) || 1), ox = -L.x * sl, oz = -L.z * sl, far = smooth(4, 60, h0), k = sh * lerp(.86, .5, far) * (1 - .55 * U.uNight.value), sc = lerp(1, 1.9, far), op = state.ride ? 1.25 : clamp(hero.open || 0), dx = -rz, dz = rx, wide = (1 + 2.1 * op * (state.ride ? 1.25 : 1)) * Math.cos(bk * .7), long = state.ride ? 1.9 : 1.05;
      for (let i = 0; i < SR; i++) for (let j = 0; j <= SS; j++) { const f = i / (SR - 1), a = j / SS * 6.283, c = Math.cos(a), s = Math.sin(a), wing = 1 - .5 * op * Math.abs(s * c), r = f * sc * 1.25 * wing, X = c * wide * r, Z = s * long * r - Math.abs(c) * op * .5 * r; put(oS + i * (SS + 1) + j, hp.x + ox + rx * X + dx * Z, .06, hp.z + oz + rz * X + dz * Z, 0, 0, 0, k * (1 - smooth(.25, 1, f)), 0, 0, 1); } }
    /* curls: long soft wisps that point the way they are thrown */
    for (let i = 0; i < NC; i++) { const c = curls[i], o = oC + i * 4; if (!c) { for (let j = 0; j < 4; j++) put(o + j, hp.x, -.5, hp.z, 0, 0, 0, 0); continue; } const k = c.t / c.L, r = c.r * (.7 + 1.1 * k), y = c.y + r * .3;
      cA.set(c.vx - (c.dx || 0), c.vy * .8 + .2, c.vz - (c.dz || 0)); if (cA.lengthSq() < .01) cA.set(rx, .2, rz); cA.normalize(); cB.set(camera.position.x - c.x, 6, camera.position.z - c.z).cross(cA).normalize(); if (cB.y < 0) cB.negate(); const al = c.k * .85 * smooth(0, .15, k) * (1 - smooth(.35, 1, k)), len = r * (1.5 + 1.3 * k);
      for (let j = 0; j < 4; j++) { const u = j & 1 ? 1 : -1, w = j & 2 ? 1 : -1; put(o + j, c.x + cA.x * u * len + cB.x * w * r, y + cA.y * u * len + cB.y * w * r, c.z + cA.z * u * len + cB.z * w * r, 0, 0, .5, al, u, w, 0, 1); } } }
  /* only the parts in use (and those that have just gone out of use, once) go to the graphics chip */
  const PARTS = [[0, VT, () => trail.length > 0], [VT, VB, () => bowls.length > 0], [oS, VS, () => sh > 0], [oC, VC, () => curls.length > 0]], was = [1, 1, 1, 1];
  function push(all) { for (const a of [bP, bF, bG]) a.clearUpdateRanges(); let any = false; PARTS.forEach(([o, n, f], i) => { const on = !!all || f(); if (on || was[i]) { any = true; for (const a of [bP, bF, bG]) a.addUpdateRange(o * a.itemSize, n * a.itemSize); } was[i] = on; }); if (any) bP.needsUpdate = bF.needsUpdate = bG.needsUpdate = true; }
  tick.push(step);
  return { m, step, trail, bowls, curls, seaAt, get low() { return low; }, get shadow() { return sh; }, get height() { return h0; } };
})();
window.cloudskim = cloudskim;
