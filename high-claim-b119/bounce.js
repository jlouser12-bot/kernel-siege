/* bounce.js (switch HELD.bounce): what a bounce drum does under him. Loaded before launch.js, which calls in at seven places.
   He lands and the hide gives deep with him, dust jumps off the rim and he folds; a breath at the bottom; then it throws him, the drum
   rocks back on its feet, the hide shivers, three rings of air stay behind on his way up, and at the top he hangs with his arms wide.
   Aim, line, height, distance and flight time are launch.js's own and are not touched. The wait on the hide is .29 s instead of .2
   (.18 instead of .09 in a chain). The ready drums of the north road, which never moved at all, do the same.
   No new lights or shaders, nothing in the save. All shapes are made at load. */
const BOUNCE = (() => {
  if (!(window.HELD && HELD.bounce)) return null;
  const DEEP = .31, R = 1.17, WAIT = .29, CHAIN = .18, models = new WeakMap(), rockers = new Set(), RAD = Math.PI / 180, o = V3(), a = V3(), w = V3();
  let live = [], turn = 0, still = null, rings = [], z0 = null, hang = 0, rise = 0;
  /* the hide in small pieces, so it can hollow: every triangle is halved along its longest side until none is wider than .2 m */
  function fine(g) { const P = g.attributes.position, K = g.attributes.color, G = g.attributes.glow, out = []; const vtx = i => [P.getX(i), P.getY(i), P.getZ(i), K.getX(i), K.getY(i), K.getZ(i), G ? G.getX(i) : 0], mid = (p, q) => p.map((v, i) => (v + q[i]) / 2), len = (p, q) => (p[0] - q[0]) ** 2 + (p[2] - q[2]) ** 2;
    const cut = (p, q, r, n) => { const A = len(p, q), B = len(q, r), D = len(r, p), m = Math.max(A, B, D); if (m < .055 || n > 9) return out.push(p, q, r); if (m === A) { const h = mid(p, q); cut(p, h, r, n + 1); cut(h, q, r, n + 1); } else if (m === B) { const h = mid(q, r); cut(p, q, h, n + 1); cut(p, h, r, n + 1); } else { const h = mid(r, p); cut(p, q, h, n + 1); cut(h, q, r, n + 1); } };
    for (let i = 0; i < P.count; i += 3) cut(vtx(i), vtx(i + 1), vtx(i + 2), 0);
    const n = out.length, f = new T.BufferGeometry(), put = (k, from, s) => { const A = new Float32Array(n * s); out.forEach((v, i) => { for (let j = 0; j < s; j++) A[i * s + j] = v[from + j]; }); f.setAttribute(k, new T.BufferAttribute(A, s)); }; put('position', 0, 3); put('color', 3, 3); put('glow', 6, 1); f.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    f.userData.y0 = Float32Array.from(out, v => v[1]); f.userData.c0 = Float32Array.from(f.attributes.color.array); f.attributes.color.setUsage(T.DynamicDrawUsage); f.userData.noWeld = 1; f.attributes.position.setUsage(T.DynamicDrawUsage); f.attributes.normal.setUsage(T.DynamicDrawUsage); f.boundingSphere = new T.Sphere(V3(), 1.6); return f; }
  function hollow(g, d) { const P = g.attributes.position, N = g.attributes.normal, y0 = g.userData.y0, K = g.attributes.color.array, c0 = g.userData.c0, dark = clamp(-d / DEEP) * .5; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = clamp((x * x + z * z) / (R * R)), k = 1 - q; P.setY(i, y0[i] + d * k * (1 + .35 * q)); const s = d * (-2 * k - 1.3 * q + .7 * k) / R; /* the slope of the bowl, near enough for the light */ const nx = -s * x / R, nz = -s * z / R, l = Math.hypot(nx, 1, nz); N.setXYZ(i, nx / l, 1 / l, nz / l); const sh = 1 - dark * smooth(0, .75, k); K[i * 3] = c0[i * 3] * sh; K[i * 3 + 1] = c0[i * 3 + 1] * sh * .98; K[i * 3 + 2] = c0[i * 3 + 2] * sh; } P.needsUpdate = N.needsUpdate = g.attributes.color.needsUpdate = true; } /* the bowl is darker toward its middle, or a plain hide shows no depth at all */
  const ringMat = [0, 1, 2].map(() => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }));
  function made(skin) { still = skin; live = [fine(skin), fine(skin)]; if (typeof ADMIT !== 'undefined') for (const g of live) ADMIT.ok.add(g); const rg = new T.RingGeometry(.86, 1, 30, 1); rings = ringMat.map(m => { const r = new T.Mesh(rg, m); r.visible = false; r.frustumCulled = false; r.userData.keep = true; r.t = 9; r.at = 9; scene.add(r); return r; }); }
  const rim = (m, fn) => { m.head.updateWorldMatrix(true, false); for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283 + Math.random() * .3; o.set(Math.sin(t) * 1.3, .14, Math.cos(t) * 1.3).applyMatrix4(m.head.matrixWorld); fn(o, t, i); } };
  /* how far the hide is down, 0 to 1, as the wait runs from 1 to 0: down fast, a breath at the bottom, up */
  const sunk = u => { const e = 1 - u; return e < .42 ? Math.sin(e / .42 * 1.5708) : e < .74 ? 1 - .06 * Math.sin((e - .42) / .32 * 3.1416) : 1 - smooth(.74, 1, e); };
  const B = {
    made, wait: WAIT, chain: CHAIN,
    own(m, d) { models.set(d, m); m.d = d; m.g.rotation.order = 'YXZ'; },
    hit(d, z) { const m = models.get(d); z.W = z.wind; z0 = z; hero.squashV = 0; if (!m) return; const g = live[turn = 1 - turn]; for (const r of rockers) if (r.skin.geometry === g) { r.skin.geometry = still; rockers.delete(r); r.g.rotation.x = 0; } m.skin.geometry = g; m.bn = { g, dip: 0, v: 0, k: 0, kv: 0, on: z }; rockers.add(m);
      if (typeof gkit !== 'undefined') rim(m, (p, t, i) => gkit.puff(p.x, p.y, p.z, .34 + (i % 3) * .09, .5 + (i % 4) * .08, Math.sin(t + d.yaw) * 1.7, .9 + (i % 2) * .5, Math.cos(t + d.yaw) * 1.7)); },
    /* where his feet are on the hollow hide: added to the middle of the drum */
    feet(d, z, p, f) { const s = sunk(clamp(z.wind / z.W)) * DEEP, tip = (90 - d.tilt) * RAD * .8, c = Math.sin(tip) * s; p.y = f.y - s * Math.cos(tip); p.x -= Math.sin(d.yaw) * c * .5; p.z -= Math.cos(d.yaw) * c * .5; const cr = sunk(clamp(z.wind / z.W)); hero.cr = Math.max(hero.cr || 0, cr * .92); hero.crV = 0; },
    go(d, z) { const m = models.get(d); if (m && m.bn) { m.bn.on = null; m.bn.dip = 0; m.bn.v = 5.2; m.bn.kv = -1.15; } rings.forEach((r, i) => { r.t = 9; r.at = .07 + i * .11; r.visible = false; }); hero.cr = .7; hero.crV = 0; hero.tk = 0;
      if (m && typeof gkit !== 'undefined') rim(m, (p, t, i) => { if (i % 3 === 0) gkit.puff(p.x, p.y, p.z, .3, .45, Math.sin(t + d.yaw) * .8, 1.6, Math.cos(t + d.yaw) * .8); }); },
    step(t, dt) { for (const m of rockers) { const s = m.bn; if (s.on && state.launch === s.on && s.on.wind > 0) { s.dip = -sunk(clamp(s.on.wind / s.on.W)) * DEEP; s.v = 0; } else { s.on = null; const n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-s.dip * 780 - s.v * 6.5) * h; s.dip = clamp(s.dip + s.v * h, -.3, .3); s.kv += (-s.k * 95 - s.kv * 5.2) * h; s.k += s.kv * h; } }
        m.g.rotation.x = s.k; if (!s.on && Math.abs(s.dip) < .003 && Math.abs(s.v) < .06 && Math.abs(s.k) < .002 && Math.abs(s.kv) < .02) { m.skin.geometry = still; m.g.rotation.x = 0; rockers.delete(m); continue; } hollow(s.g, s.dip); }
      const z = state.launch, up = z && z.h; if (up) for (const r of rings) if (r.at < 8 && z.t >= r.at) { r.at = 9; r.t = 0; r.position.set(z.h.x + z.h.vx * z.t, z.h.y + z.h.vy * z.t - 10 * z.t * z.t, z.h.z + z.h.vz * z.t); a.set(z.h.vx, z.h.vy - 20 * z.t, z.h.vz).normalize(); r.quaternion.setFromUnitVectors(w.set(0, 0, 1), a); }
      if (!z) for (const r of rings) r.at = 9; rings.forEach((r, i) => { if (r.t > .75) { r.visible = false; return; } r.t += dt; const u = clamp(r.t / .75); r.visible = u < 1; r.scale.setScalar(.45 + (1.15 + i * .25) * (1 - (1 - u) * (1 - u))); ringMat[i].opacity = .5 * smooth(0, .1, u) * (1 - u); });
      /* in the air: drawn out long on the way up, arms wide where he hangs. A flip has its own pose */
      const vy = up ? z.h.vy - 20 * z.t : 99, k = up && !z.flip && z.t > .3 && z.t < z.end.t - .22 ? 1 : 0; hang += (k * (1 - smooth(2.5, 9, Math.abs(vy))) - hang) * (1 - Math.exp(-9 * dt)); rise += (k * smooth(6, 12, vy) - rise) * (1 - Math.exp(-9 * dt)); },
    pose() { if (typeof gkit === 'undefined' || !state.launch) return; if (rise > .02) gkit.arms(rise * .8, .35, -.2, .35, -.2, .08, -.12, .12); if (hang > .02) gkit.arms(hang * .9, -.5, -.25, -.5, -.25, -.1, -1.95, 1.95); },
    get live() { return live; }, rockers, models, sunk
  };
  addEventListener('DOMContentLoaded', () => { if (typeof gkit !== 'undefined') gkit.late(() => B.pose()); });
  return B;
})();
