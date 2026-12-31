/* ---------- snowlife: the snow of the frost crown answers him (switch HELD.snowlife) ----------
   TRACKS  every boot that comes down in snow leaves its print, left and right; a hard landing leaves a hollow, a landing at speed
           two grooves, and Skye leaves claw prints in front and soft paws behind, sized to Skye. They fill in from the edge.
   POWDER  small puffs from his boots at a run, a ring of them at a landing, a take-off and under Skye's wings near the ground; the
           first blow at a rock shakes the snow from its top and from the firs beside it.
   FLAKES  a few slow flakes in the air round him, some minutes on, some off. By night the ones close by catch his lantern.
   How: all prints are one mesh of small patches that lie on the ground corner by corner, so they follow a slope and cannot float.
   Their shape is a drawn height map (dent, wall, raised rim), lit by the real sun and lantern. Age is worked out in the shader, so
   an old print costs nothing. The flakes are one set of points that wraps round the camera in the shader. Two things to draw on
   the frost crown, none anywhere else. Nothing here is saved, nothing changes how he moves. */
const snowlife = (() => {
  if (!(window.HELD && HELD.snowlife)) return null;
  const FR = /^frost/, N = 640, LIFE = 240, SIDE = 3, VP = SIDE * SIDE, IP = (SIDE - 1) * (SIDE - 1) * 6;
  /* ----- the print sheet: eight cells, each a height map turned into a colour, a slope and a "how deep" value ----- */
  const CS = 128, CW = 4, CH = 2, KIND = { boot: 0, groove: 1, paw: 2, talon: 3, bowl: 4, wade: 5 };
  const ell = (x, z, cx, cz, rx, rz) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz), cap = (x, z, ax, az, bx, bz, r0, r1) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t) - lerp(r0, r1, t); }, mix = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
  /* each returns how far a point is outside the shape; one unit is half the cell */
  const SHAPE = [
    (x, z) => { x *= .66; return Math.min(ell(x, z, .03, .27, .27, .46), Math.max(ell(x, z, 0, -.5, .225, .3), z + .27)); },
    (x, z) => cap(x * .5, z, 0, -.62, 0, .62, .16, .16) + noise(x * 3, z * 3, 4) * .04,
    (x, z) => Math.min(ell(x, z, 0, -.2, .36, .3), ell(x, z, -.42, .16, .15, .19), ell(x, z, -.15, .4, .15, .2), ell(x, z, .15, .4, .15, .2), ell(x, z, .42, .16, .15, .19)),
    (x, z) => mix(mix(cap(x, z, 0, -.1, 0, .66, .13, .07), cap(x, z, 0, -.1, -.46, .44, .13, .07), .08), mix(cap(x, z, 0, -.1, .46, .44, .13, .07), cap(x, z, 0, -.1, 0, -.6, .13, .06), .08), .08),
    (x, z) => { const a = Math.atan2(x, z); return Math.hypot(x, z) - .6 - noise(Math.sin(a) * 1.7, Math.cos(a) * 1.7, 9) * .16 - noise(Math.sin(a) * 5, Math.cos(a) * 5, 2) * .06; },
    (x, z) => Math.abs(x) - .34 - noise(x * 2, z * 2.6, 6) * .16 + smooth(.55, 1, Math.abs(z)) * .5];
  const FORM = [{ w: .05, r: .1 }, { w: .09, r: .15 }, { w: .07, r: .1 }, { w: .06, r: .1 }, { w: .3, r: .2 }, { w: .4, r: .25 }]; // how wide the wall and the raised rim are
  function sheet() {
    const W = CW * CS, H = CH * CS, col = new Uint8Array(W * H * 4), nor = new Uint8Array(W * H * 4), h = new Float32Array(CS * CS), lo = [122, 148, 196], mid = [168, 190, 224], hi = [250, 252, 255];
    for (let k = 0; k < CW * CH; k++) { const f = SHAPE[k], F = FORM[k] || FORM[0], ox = (k % CW) * CS, oz = Math.floor(k / CW) * CS;
      for (let j = 0; j < CS; j++) for (let i = 0; i < CS; i++) { const o = ((oz + j) * W + ox + i) * 4; if (!f) { col[o] = col[o + 1] = col[o + 2] = 255; nor[o] = nor[o + 1] = 128; nor[o + 2] = nor[o + 3] = 255; continue; }
        const x = (i + .5) / CS * 2 - 1, z = (j + .5) / CS * 2 - 1, d = f(x, z), in_ = smooth(0, -F.w, d), rim = Math.exp(-(((d - F.r * .45) / (F.r * .42)) ** 2)), edge = 1 - smooth(F.r * .7, F.r * 1.5, d), sq = smooth(1, .9, Math.max(Math.abs(x), Math.abs(z)));
        h[j * CS + i] = (-in_ + rim * .45 * (1 - in_)) + noise(x * 9, z * 9, k) * .05 * edge; const c = in_ > .5 ? [0, 1, 2].map(q => lerp(mid[q], lo[q], in_ * 2 - 1)) : [0, 1, 2].map(q => lerp(hi[q], mid[q], in_ * 2));
        col[o] = c[0]; col[o + 1] = c[1]; col[o + 2] = c[2]; col[o + 3] = 255 * clamp((d > 0 ? .42 * edge : lerp(.42, 1, smooth(F.w * .15, -F.w * 1.1, d))) * sq); }
      if (f) for (let j = 0; j < CS; j++) for (let i = 0; i < CS; i++) { const o = ((oz + j) * W + ox + i) * 4, a = (q, r) => h[clamp(r, 0, CS - 1) * CS + clamp(q, 0, CS - 1)], st = k === 4 ? 14 : k === 5 ? 6 : 11, nx = -(a(i + 1, j) - a(i - 1, j)) * st, ny = -(a(i, j + 1) - a(i, j - 1)) * st, l = Math.hypot(nx, ny, 1); nor[o] = 127.5 + 127.5 * nx / l; nor[o + 1] = 127.5 + 127.5 * ny / l; nor[o + 2] = 127.5 + 127.5 / l; nor[o + 3] = 255; } }
    const tex = (d, srgb) => { const t = new T.DataTexture(d, W, H, T.RGBAFormat); if (srgb) t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
    return [tex(col, true), tex(nor, false)];
  }
  /* ----- the mesh of prints ----- */
  const [map, normalMap] = sheet(), mat = patch(new T.MeshLambertMaterial({ map, normalMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { rim: .2 });
  { const was = mat.onBeforeCompile, key = mat.customProgramCacheKey; mat.onBeforeCompile = s => { was(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 age; varying float vOld, vSoft; varying vec2 vSunUv; uniform float uTime; uniform vec3 uSun;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOld = clamp((uTime - age.x) / age.y, 0., 1.); if (age.y <= 0. || vOld >= 1.) transformed = vec3(0., -9999., 0.); vSoft = age.z; { float fl = age.w > 50. ? -1. : 1., a = age.w - (fl < 0. ? 100. : 0.); vec2 sd = vec2((uSun.x * cos(a) - uSun.z * sin(a)) * fl, uSun.x * sin(a) + uSun.z * cos(a)) / max(uSun.y, .35); vSunUv = sd * min(1., 1.5 / max(length(sd), .01)) * vec2(.25, .5) * .055; }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOld, vSoft; varying vec2 vSunUv;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat fill = vOld * vOld * 1.02; float deep = smoothstep(.36, .8, diffuseColor.a), wallA = smoothstep(.36, .8, texture2D(map, vMapUv + vSunUv).a), wallB = smoothstep(.36, .8, texture2D(map, vMapUv - vSunUv).a); diffuseColor.rgb *= 1. - deep * (1. - wallA) * .5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.97), deep * (1. - wallB) * wallA * .45); diffuseColor.a = smoothstep(fill, fill + .3, diffuseColor.a) * mix(.13, .95, deep) * (1. - vOld * .35) * vSoft;'); }; mat.customProgramCacheKey = () => 'snowprint' + key(); }
  const geo = new T.BufferGeometry(), A = {}; for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2], ['age', 4]]) { const a = A[n] = new T.BufferAttribute(new Float32Array(N * VP * s), s); a.setUsage(T.DynamicDrawUsage); geo.setAttribute(n, a); }
  { const ix = new Uint16Array(N * IP); let o = 0; for (let p = 0; p < N; p++) for (let j = 0; j < SIDE - 1; j++) for (let i = 0; i < SIDE - 1; i++) { const a = p * VP + j * SIDE + i, b = a + 1, c = a + SIDE, d = c + 1; ix[o++] = a; ix[o++] = c; ix[o++] = b; ix[o++] = b; ix[o++] = c; ix[o++] = d; } geo.setIndex(new T.BufferAttribute(ix, 1)); }
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.keep = true; mesh.visible = false; mesh.renderOrder = -1; mesh.name = 'snowprints'; scene.add(mesh);
  let head = 0, laid = 0, lastAt = -1e9;
  /* one patch: cell k, middle (x, z), heading a, half width and half length; q picks a quarter of the cell for the big hollow */
  function lay(isl, k, x, z, a, hw, hl, { flip = 1, life = LIFE, q = null, soft = 1 } = {}) {
    const ca = Math.cos(a), sa = Math.sin(a), y0 = isl.at(x, z), P = A.position.array, U_ = A.uv.array, NO = A.normal.array, G = A.age.array, b = head * VP, now = U.uTime.value; if (y0 < -1e3) return false; const Yv = lay.y;
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) { let u = i / (SIDE - 1) * 2 - 1, v = j / (SIDE - 1) * 2 - 1; if (q) { u = (u + q[0]) / 2; v = (v + q[1]) / 2; } const lx = u * hw * flip, lz = v * hl, wx = x + ca * lx + sa * lz, wz = z - sa * lx + ca * lz, y = isl.at(wx, wz); if (Math.abs(y - y0) > .12 + Math.hypot(lx, lz) * .7) return false; const n = j * SIDE + i; Yv[n] = [wx, y, wz, u, v]; }
    for (let n = 0; n < VP; n++) { const [wx, y, wz, u, v] = Yv[n], e = .22, dx = isl.at(wx + e, wz) - isl.at(wx - e, wz), dz = isl.at(wx, wz + e) - isl.at(wx, wz - e), ok = Math.abs(dx) < 1 && Math.abs(dz) < 1, l = ok ? Math.hypot(dx, 2 * e, dz) : 1, o = b + n; P[o * 3] = wx; P[o * 3 + 1] = y + .028; P[o * 3 + 2] = wz; NO[o * 3] = ok ? -dx / l : 0; NO[o * 3 + 1] = ok ? 2 * e / l : 1; NO[o * 3 + 2] = ok ? -dz / l : 0;
      U_[o * 2] = (k % CW + .5 + u * .49) / CW; U_[o * 2 + 1] = (Math.floor(k / CW) + .5 + v * .49) / CH; G[o * 4] = now; G[o * 4 + 1] = life; G[o * 4 + 2] = soft; G[o * 4 + 3] = Math.atan2(sa, ca) + (flip < 0 ? 100 : 0); }
    for (const n in A) { const t = A[n]; t.addUpdateRange(b * t.itemSize, VP * t.itemSize); t.needsUpdate = true; } head = (head + 1) % N; laid++; lastAt = now; return true;
  }
  lay.y = [];
  /* ----- the trail: a small map of where the snow is trodden (64 m, wrapping). The white grass standing there sinks into the snow, and comes up again over the minutes ----- */
  const TN = 256, TM = 64, trail = new Uint8Array(TN * TN), trailTex = new T.DataTexture(trail, TN, TN, T.RedFormat); trailTex.wrapS = trailTex.wrapT = T.RepeatWrapping; trailTex.magFilter = trailTex.minFilter = T.LinearFilter; trailTex.unpackAlignment = 1; trailTex.needsUpdate = true; let trodden = 0, thaw = 0, whole = true; trailTex.onUpdate = () => { whole = false; }; /* a step sends the few cells it touched; the slow healing sends the whole map */ if (typeof canvas !== 'undefined') canvas.addEventListener('webglcontextrestored', () => { whole = true; trailTex.clearUpdateRanges(); });
  function tread(x, z, r, k = 1) { const c = TN / TM, n = Math.ceil((r + .3) * c), cx = Math.floor(x * c), cz = Math.floor(z * c); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot((cx + i + .5) / c - x, (cz + j + .5) / c - z), v = 255 * k * (1 - smooth(r * .7, r + .22, d)), o = ((cz + j) & (TN - 1)) * TN + ((cx + i) & (TN - 1)); if (v > trail[o]) trail[o] = v; } if (!whole) for (let j = -n; j <= n; j++) { const row = ((cz + j) & (TN - 1)) * TN, a = (cx - n) & (TN - 1), w = 2 * n + 1, f = Math.min(w, TN - a); trailTex.addUpdateRange((row + a) * 4, f * 4); if (f < w) trailTex.addUpdateRange(row * 4, (w - f) * 4); } trodden = LIFE + 20; trailTex.needsUpdate = true; }
  const heal = dt => { if (trodden <= 0) return; trodden -= dt; if ((thaw += dt) < LIFE / 255) return; thaw = 0; for (let i = 0; i < trail.length; i++) if (trail[i]) trail[i]--; whole = true; trailTex.clearUpdateRanges(); trailTex.needsUpdate = true; };
  for (const m of [MAT.grass, MAT.plant]) { const was = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = s => { was(s); s.uniforms.uTrail = { value: trailTex }; s.vertexShader = s.vertexShader.replace('uniform float uTime,', 'uniform sampler2D uTrail; uniform float uTime,').replace('vec4 mvPosition = viewMatrix * wp;', 'float trod = texture2D(uTrail, wo.xz / 64.).r * step(170., wo.y) * step(wo.y, 262.); wp.xyz = wo + (wp.xyz - wo) * (1. - .93 * trod);\n  vec4 mvPosition = viewMatrix * wp;'); }; m.customProgramCacheKey = () => 'trail' + key(); }
  /* ----- where is snow? on a frost island's own ground, not on a deck, not on a sheet of bare ice ----- */
  const BARE = { frost3: [[0, 0, 2.9]], frostn7: [[0, 0, 5.2]] }; let hoist; // the warm spring and the Cauldron
  const tone = new T.Color(); let hereK = null, hereT = 0, here = null;
  function islandAt(p) { if (hereK === null || hereT <= 0 || !near(ISLES[hereK], p)) { hereT = .5; hereK = null; for (const k in ISLES) if (FR.test(k) && near(ISLES[k], p)) { hereK = k; break; } } return here = hereK ? ISLES[hereK] : null; }
  const near = (I, p) => I && I.group.visible && Math.abs(p.x - I.group.position.x) < I.R * 1.3 && Math.abs(p.z - I.group.position.z) < I.R * 1.3 && Math.abs(I.at(p.x, p.z) - p.y) < 14;
  function snowy(I, key, x, z, y, pad = 0) { const h = I.at(x, z); if (h < -1e3 || Math.abs(h - y) > .12) return false; for (const w of walks) { const d = w.at(x, z); if (d > h - .3 && d < h + .5) return false; } const lx = x - I.group.position.x, lz = z - I.group.position.z; I.ground(lx, lz, h - I.group.position.y, tone); if (tone.r < .34) return false; const melt = window.FROSTLOOK && FROSTLOOK.rings; if (melt) for (const m of melt) if (Math.hypot(x - m[0], z - m[2]) < m[3] + pad && Math.abs(y - m[1]) < 3) return false; if (BARE[key] && BARE[key].some(b => Math.hypot(lx - b[0], lz - b[1]) < b[2] + pad)) return false; if (hoist === undefined) hoist = stations.find(q => q.id === 'hoist') || null; if (hoist && Math.hypot(x - hoist.x, z - hoist.z) < 2.6 && Math.abs(y - hoist.y) < 3) return false;
    const r = typeof DRESS !== 'undefined' && DRESS.recs.get(key), used = r && r.info && r.info.used; if (used) for (const u of used) if (u[3] === 'ice' && Math.hypot(u[0] - lx, u[1] - lz) < u[2] / .4 * .95 + pad) return false; return true; }
  /* ----- powder ----- */
  const puff = (x, y, z, s, l, vx, vy, vz) => gkit.puff(x, y, z, s, l, vx, vy, vz), WHITE = C('#f4f8ff'), rnd = (a, b) => a + Math.random() * (b - a);
  function ringPuff(x, y, z, n, r, s, sp) { const a0 = Math.random() * 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, v = sp * rnd(.8, 1.2); puff(x + Math.sin(a) * r, y + .06, z + Math.cos(a) * r, s * rnd(.75, 1.25), rnd(.55, .85), Math.sin(a) * v, rnd(.25, .6), Math.cos(a) * v); } for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * rnd(.6, 1.3); gkit.spark(x + Math.sin(a) * r, y + .08, z + Math.cos(a) * r, WHITE, rnd(.03, .06), rnd(.5, .8), Math.sin(a) * v, rnd(1.2, 2.4), Math.cos(a) * v, 6); } }
  function bowl(I, x, z, r) { const a = Math.random() * 6; for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lay(I, KIND.bowl, x, z, a, r, r, { q, life: LIFE * .8 }); tread(x, z, r * .8); }
  /* ----- his boots ----- */
  const F = V3(); let step = null, wasG = true, vy = 0, slide = 0, sx = 0, sz = 0, tx = 0, tz = 0, bx = 0, bz = 0, lx0 = 0, lz0 = 0;
  function boots(I, t, dt) {
    const p = hero.pos, v = hero.vel, sp = Math.hypot(v.x, v.z), g = hero.grounded, on = g && snowy(I, hereK, p.x, p.z, p.y);
    if (g && !wasG) { const hard = -vy; if (on && hard > 4) { const k = clamp((hard - 4) / 12); bowl(I, p.x, p.z, lerp(.62, 1.25, k)); ringPuff(p.x, p.y, p.z, Math.round(lerp(5, 11, k)), lerp(.3, .55, k), lerp(.3, .55, k), lerp(1.2, 2.6, k)); } if (on && sp > 7) { slide = clamp(sp / 22, .3, .6); sx = p.x; sz = p.z; } step = null; }
    if (!g && wasG && v.y > 5 && snowy(I, hereK, p.x, p.z, I.at(p.x, p.z))) ringPuff(p.x, I.at(p.x, p.z), p.z, 5, .22, .26, 1.1);
    if (!g) vy = v.y; wasG = g; slide = Math.max(0, slide - dt);
    if (!on) { step = null; return; } if (Math.hypot(p.x - tx, p.z - tz) > .16) { tx = p.x; tz = p.z; tread(tx, tz, .34); }
    if (slide > 0) { if (Math.hypot(p.x - sx, p.z - sz) > .42) { const a = Math.atan2(p.x - sx, p.z - sz), mx = (p.x + sx) / 2, mz = (p.z + sz) / 2; for (const s of [-1, 1]) lay(I, KIND.groove, mx + Math.cos(a) * .15 * s, mz - Math.sin(a) * .15 * s, a, .24, .44); puff(mx, p.y + .06, mz, .3, .6, v.x * .2 + rnd(-.6, .6), .5, v.z * .2 + rnd(-.6, .6)); sx = p.x; sz = p.z; } step = null; return; }
    /* a print every .62 m at a walk to 1.15 m at a full run, left and right in turn: closer than his long drawn stride, so the line of them reads as a track */
    if (step === null) { step = 0; bx = lx0 = p.x; bz = lz0 = p.z; return; } const gap = lerp(.62, 1.15, smooth(4, 11, sp)), gone = Math.hypot(p.x - lx0, p.z - lz0); if (gone < gap) return; const a = Math.atan2(p.x - lx0, p.z - lz0); lx0 = p.x; lz0 = p.z; step++;
    const s = step & 1 ? -1 : 1, x = p.x + Math.cos(a) * .15 * s, z = p.z - Math.sin(a) * .15 * s; if (!snowy(I, hereK, x, z, I.at(x, z), .1)) return;
    const run = smooth(4.5, 7.5, sp); lay(I, KIND.boot, x, z, a + s * .1, lerp(.31, .33, run), lerp(.4, .48, run), { flip: s });
    if (step % 2 === 0) { lay(I, KIND.wade, (p.x + bx) / 2, (p.z + bz) / 2, Math.atan2(p.x - bx, p.z - bz), .42, Math.min(1.7, Math.hypot(p.x - bx, p.z - bz) * .7), { soft: .3 + .2 * run }); bx = p.x; bz = p.z; }
    if (run > .4) { const y = I.at(x, z); puff(x - v.x * .03, y + .05, z - v.z * .03, rnd(.16, .24), rnd(.35, .5), -v.x * .12 + rnd(-.3, .3), rnd(.35, .7), -v.z * .12 + rnd(-.3, .3)); for (let i = 0; i < 2; i++) gkit.spark(x, y + .05, z, WHITE, rnd(.025, .045), rnd(.35, .55), -v.x * .15 + rnd(-.6, .6), rnd(.9, 1.8), -v.z * .15 + rnd(-.6, .6), 6); }
  }
  /* ----- Skye: claws in front, paws behind, by Skye's own gait and size ----- */
  const LEG = [null, null, null, null]; let beat = 0, skyeG = true;
  function skye(I, dt) {
    if (typeof griffin === 'undefined' || !griffin.rig || !S.griffin || !S.griffin.born) return; const R = griffin.rig, q = R.root.position, sc = R.root.scale.x; if (!R.root.visible || !near(I, q)) { skyeG = false; return; } const h = I.at(q.x, q.z), up = q.y - h, m = griffin.mode;
    if (up > .25) { LEG.fill(null); beat -= dt; if (up < 2.6 + sc && ['fly', 'mount', 'ride', 'carry'].includes(m) && beat <= 0 && snowy(I, hereK, q.x, q.z, h)) { beat = .42; ringPuff(q.x, h, q.z, 4, .5 * sc + .2, .3, 1.7); } if (up > .6) skyeG = false; return; }
    if (!skyeG) { skyeG = true; if (snowy(I, hereK, q.x, q.z, h)) ringPuff(q.x, h, q.z, 5, .2 + .2 * sc, .26, 1.2); } if (m === 'nest' || griffin.speed < .15) return;
    const G = griffin.gait || 0, gal = griffin.gal || 0, off = [lerp(.25, 0, gal), lerp(-.25, .09, gal), lerp(0, .5, gal), lerp(.5, .59, gal)];
    for (let i = 0; i < 4; i++) { const n = Math.floor((G + 6.2832 * off[i] + Math.PI / 2) / 6.2832); if (LEG[i] === null) { LEG[i] = n; continue; } if (n === LEG[i]) continue; LEG[i] = n; const l = (i < 2 ? R.front : R.back)[i % 2]; if (!l) continue; F.setFromMatrixPosition((l.foot || l.low || l).matrixWorld); if (Math.hypot(F.x - q.x, F.z - q.z) > 1.2 * sc || !snowy(I, hereK, F.x, F.z, I.at(F.x, F.z), .05)) continue; const s = (i < 2 ? .105 : .095) * sc; tread(F.x, F.z, .13 * sc); lay(I, i < 2 ? KIND.talon : KIND.paw, F.x, F.z, griffin.yaw ?? R.root.rotation.y, s, s, { life: LIFE * .8 }); }
  }
  /* ----- snow shaken down: the first blow at a rock, and each fir beside it once ----- */
  const shaken = new WeakMap(), firs = new Set(); let hpWas = null, hpOf = null;
  function shake(x, y, z, r, n, H) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; puff(x + Math.sin(a) * d, y + Math.random() * H, z + Math.cos(a) * d, rnd(.2, .36), rnd(.6, 1), Math.sin(a) * .5, -rnd(.6, 1.6), Math.cos(a) * .5); } for (let i = 0; i < n * 3; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; gkit.spark(x + Math.sin(a) * d, y + Math.random() * H, z + Math.cos(a) * d, WHITE, rnd(.035, .08), rnd(.6, 1), Math.sin(a) * .7, rnd(-.6, .6), Math.cos(a) * .7, 5); } }
  function blows(I) { const n = mining.target; if (!n || n !== hpOf) { hpOf = n; hpWas = n ? n.hp : null; return; } if (n.hp >= hpWas) { hpWas = n.hp; return; } hpWas = n.hp; if (!FR.test(n.isle)) return; const g = n.given | 0;
    if (!shaken.has(n) || U.uTime.value - shaken.get(n) > 200) shake(n.x, n.y + .75 * n.size, n.z, .45 * n.size, 4, .25); shaken.set(n, U.uTime.value);
    const r = typeof DRESS !== 'undefined' && DRESS.recs.get(n.isle), used = r && r.info && r.info.used, o = I.group.position; if (used) for (const u of used) if (u[3].startsWith('fir')) { const x = u[0] + o.x, z = u[1] + o.z, key = n.isle + u[0] + u[1]; if (firs.has(key) || Math.hypot(x - n.x, z - n.z) > 4.5) continue; firs.add(key); shake(x, I.at(x, z) + 1, z, .9, 6, 1.6); } }
  /* ----- flakes ----- */
  const FN = 170, BOX = V3(26, 13, 26), flakes = (() => { const g = new T.BufferGeometry(), p = new Float32Array(FN * 3), q = new Float32Array(FN), r = rng(77); for (let i = 0; i < FN; i++) { p[i * 3] = r() * BOX.x; p[i * 3 + 1] = r() * BOX.y; p[i * 3 + 2] = r() * BOX.z; q[i] = r(); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('q', new T.BufferAttribute(q, 1));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uPx: window.motes.material.uniforms.uPx, uAmt: { value: 0 }, uBox: { value: BOX }, uLamp: { value: C('#ffc987') } },
      vertexShader: `attribute float q; varying vec4 vC; uniform float uTime, uPx, uAmt, uNight; uniform vec3 uBox, uHero, uAmb, uSunCol, uLamp;
        void main(){ vec3 p = position + vec3(uTime * (.42 + q * .2) + sin(uTime * (.5 + q * .5) + q * 60.) * .5, -uTime * (.42 + q * .3), uTime * .2 + cos(uTime * (.4 + q * .4) + q * 90.) * .5);
        vec3 c = cameraPosition + vec3(0., 1., 0.); p = c + mod(p - c, uBox) - uBox * .5; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float d = length(v.xyz); vec3 e = abs(p - c) / (uBox * .5); float rim = 1. - smoothstep(.75, 1., max(e.x, max(e.y, e.z)));
        float on = step(fract(q * 7.31), uAmt) * smoothstep(3.2, 5.5, d) * rim; float lamp = uNight * exp(-dot(p - uHero, p - uHero) * .07);
        vC = vec4(min(vec3(1.), uAmb * .55 + uSunCol * .3) * mix(1., .75, uNight) + uLamp * lamp * .55, on * mix(.85, .5 + .4 * lamp, uNight)); gl_PointSize = uPx * (.055 + fract(q * 13.7) * .045) * projectionMatrix[1][1] / max(-v.z, .1); }`,
      fragmentShader: 'varying vec4 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.45, 1., r)) * vC.a; if (a < .01) discard; gl_FragColor = vec4(vC.rgb, a); }' }));
    m.frustumCulled = false; m.userData.keep = true; m.visible = false; m.renderOrder = 3; scene.add(m); return m; })();
  let amt = 0; const falling = s => { const u = (s / 60 + 1.5) % 7.5; return u < 4.5 ? smooth(0, .5, u) * (1 - smooth(4, 4.5, u)) * (.6 + .4 * Math.sin(s * .013)) : 0; }; // minutes: four and a half on, three off
  tick.push((t, dt) => {
    if (!S || !state.play) { mesh.visible = flakes.visible = false; return; } hereT -= dt; heal(dt); const p = hero.pos, I = islandAt(p), high = p.y > 160 && p.y < 262 && p.x < -40; // the frost crown's own air
    if (!state.panel && !state.falling) { if (I) { boots(I, t, dt); skye(I, dt); blows(I); } else { step = null; wasG = hero.grounded; vy = hero.vel.y; } }
    mesh.visible = U.uTime.value - lastAt < LIFE && !!laid && nearFrost(p); const w = high && nearFrost(p) ? falling(S.playtime) : 0; amt += (w - amt) * (1 - Math.exp(-dt * .5)); if (api.force != null) amt = api.force; flakes.material.uniforms.uAmt.value = amt; flakes.visible = high && amt > .02;
  });
  const frosts = () => frosts.l || (frosts.l = Object.keys(ISLES).filter(k => FR.test(k)).map(k => ISLES[k])); let nfT = 0, nf = false;
  function nearFrost(p) { if (--nfT <= 0) { nfT = 20; nf = frosts().some(i => i.group.visible && Math.hypot(p.x - i.group.position.x, p.y - i.group.position.y, p.z - i.group.position.z) < i.R + 45); } return nf; }
  const api = { mesh, flakes, lay, bowl, snowy, falling, force: null, get laid() { return laid; }, get here() { return hereK; }, get amt() { return amt; }, KIND, N };
  return api;
})();
