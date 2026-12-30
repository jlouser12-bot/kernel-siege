/* ---------- gkit: the small shared effects kit of the gadget files (cloud line, rock garden, order board, trinkets) ----------
   Own file, loaded before those four. It adds three draw calls in all, however many gadgets use it:
     gkit.puff(x, y, z, size, life, vx, vy, vz)        a solid little cloud lump that swells and shrinks away
     gkit.spark(x, y, z, colour, size, life, vx, vy, vz, fall)   a solid chip that tumbles and shrinks (fall = gravity)
     gkit.ribbon(N, colour, opacity)                   a strip of N points that always faces the camera (lines, chalk, streamers)
     gkit.late(fn)                                     fn(t, dt) runs after the hero has been animated, just before the picture
                                                      is drawn: the one place an arm pose or a held thing can be set without
                                                      wrapping hero.animate (the griffin's wrap must stay outermost)
     gkit.arms(k, rx, rlow, lx, llow, lean, rz, lz)    blend his arms and back toward a pose by k (call it from a late fn)
   Solid shapes only: no flash, no glare, no haze, nothing that shakes the camera. */
const gkit = (() => {
  const dummy = new T.Object3D(), q = V3();
  function pool(N, geo, mat, spin) {
    const m = new T.InstancedMesh(geo, mat, N); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m);
    const P = []; let col = null; if (spin) { col = new T.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3); m.instanceColor = col; }
    const add = (x, y, z, s, life, vx = 0, vy = 0, vz = 0, fall = 0, c = null) => { if (P.length >= N) P.shift(); P.push({ x, y, z, s, life, t: 0, vx, vy, vz, fall, c, r: Math.random() * 6 }); };
    const step = (t, dt) => { let n = 0; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } p.vy -= p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (!spin) { p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2; } }
      for (const p of P) { const u = p.t / p.life, k = spin ? 1 - u * u : smooth(0, .25, u) * (1 - smooth(.5, 1, u)); dummy.position.set(p.x, p.y, p.z); dummy.scale.setScalar(Math.max(.001, p.s * k)); dummy.rotation.set(spin ? p.r + p.t * 7 : 0, p.r + p.t * (spin ? 5 : .4), 0); dummy.updateMatrix(); m.setMatrixAt(n, dummy.matrix); if (col && p.c) col.setXYZ(n, p.c.r, p.c.g, p.c.b); n++; }
      m.count = n; if (n) { m.instanceMatrix.needsUpdate = true; if (col) col.needsUpdate = true; } };
    return { add, step, m };
  }
  const lump = merge([move(ICO(.3, 1), 0, 0, 0, 0, 0, 0, 1, .66, 1), move(ICO(.22, 1), .26, -.03, .1, 0, 0, 0, 1, .66, 1), move(ICO(.2, 1), -.24, -.02, -.12, 0, 0, 0, 1, .66, 1)]);
  const puffs = pool(40, lump, new T.MeshLambertMaterial({ color: '#f4f6fa' }), false);
  const sparks = pool(72, new T.OctahedronGeometry(.5, 0), new T.MeshLambertMaterial({ color: '#ffffff' }), true);
  const puff = (x, y, z, s = 1, life = 1, vx = 0, vy = 0, vz = 0) => puffs.add(x, y, z, s, life, vx, vy, vz);
  const spark = (x, y, z, c, s = .1, life = .7, vx = 0, vy = 0, vz = 0, fall = 6) => sparks.add(x, y, z, s, life, vx, vy, vz, fall, c);
  // a ring of chips thrown outward and up: the kit's little "well done"
  const burst = (x, y, z, c, n = 10, speed = 2.2, s = .09, up = 2.4) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4, v = speed * (.7 + Math.random() * .6); spark(x, y, z, c, s * (.7 + Math.random() * .6), .6 + Math.random() * .4, Math.sin(a) * v, up * (.6 + Math.random() * .8), Math.cos(a) * v); } };

  function ribbon(N, color, opacity = 1) {
    const g = new T.BufferGeometry(), pos = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) { const o = i * 2; idx.push(o, o + 1, o + 3, o, o + 3, o + 2); }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: T.DoubleSide })); m.frustumCulled = false; m.visible = false; scene.add(m);
    const pts = Array.from({ length: N }, () => V3()), dir = V3(), sd = V3();
    return { m, pts, hide() { m.visible = false; }, draw(w, taper = 0) { for (let i = 0; i < N; i++) { const p = pts[i]; dir.copy(pts[Math.min(i + 1, N - 1)]).sub(pts[Math.max(i - 1, 0)]); sd.copy(camera.position).sub(p); sd.crossVectors(dir, sd); const L = sd.length(), ww = w * (1 - taper * i / (N - 1)); if (L > 1e-5) sd.multiplyScalar(ww / L); else sd.set(0, ww, 0); pos.set([p.x + sd.x, p.y + sd.y, p.z + sd.z, p.x - sd.x, p.y - sd.y, p.z - sd.z], i * 6); } g.attributes.position.needsUpdate = true; m.visible = true; } };
  }

  const lates = []; let lt = 0, ldt = 0, posed = false, lastT = -1;
  tick.push((t, dt) => { lt = t; ldt = dt; puffs.step(t, dt); sparks.step(t, dt); });
  { const prev = scene.onBeforeRender; scene.onBeforeRender = function () { if (prev) prev.apply(this, arguments); if (!lates.length || typeof S === 'undefined' || !S || lastT === lt) return; lastT = lt; posed = false; for (const f of lates) f(lt, ldt); if (posed) hero.root.updateMatrixWorld(true); }; }
  const late = fn => lates.push(fn);
  function arms(k, rx, rlow, lx, llow, lean = 0, rz = -.12, lz = .12) { if (k <= 0 || !hero.aR) return; const R = hero.aR, L = hero.aL;
    R.rotation.x = lerp(R.rotation.x, rx, k); R.rotation.z = lerp(R.rotation.z, rz, k); R.low.rotation.x = lerp(R.low.rotation.x, rlow, k); L.rotation.x = lerp(L.rotation.x, lx, k); L.rotation.z = lerp(L.rotation.z, lz, k); L.low.rotation.x = lerp(L.low.rotation.x, llow, k); if (hero.torso) hero.torso.rotation.x += lean * k; posed = true; }
  // where his right glove is in the world (valid inside a late fn, after arms())
  const hand = (out, left) => { const a = left ? hero.aL : hero.aR; hero.root.updateMatrixWorld(true); return out.set(0, -.25, 0).applyMatrix4(a.low.matrixWorld); };
  /* ----- which ores the gadgets may hand out (balance, 2026-12-29): only ores from skies BELOW the highest sky he has stood in,
     so the current sky's ore is always mined by hand; never a road-end ore. Skies are bands of island height. ----- */
  const ROAD = ['bellquartz', 'glowsilk', 'lodestone', 'geyserite', 'northlight', 'ivory', 'skycoral', 'cogstone', 'runeslate', 'anchorlead', 'sunglass', 'emery', 'pumice'], BANDS = [20, 70, 100, 160, 215, 270, 330, 400];
  const bandOf = y => { let b = 0; for (let i = 0; i < BANDS.length; i++) if (y >= BANDS[i]) b = i + 1; return b; };
  let low = null; const lowest = () => { if (!low) { low = {}; const cnt = {}; for (const n of nodes) { const I = ISLES[n.isle], it = n.d && n.d.item; if (!I || !it || n.geode) continue; const b = bandOf(I.y), c = cnt[it] || (cnt[it] = []); c[b] = (c[b] || 0) + 1; } for (const it in cnt) { let best = 0; cnt[it].forEach((v, b) => { if (v > (cnt[it][best] || 0)) best = b; }); low[it] = best; } } return low; }; /* an ore's sky is the band where most of its rocks stand (a stray outcrop lower down does not make it an old ore) */
  let topT = 0; tick.push((t, dt) => { if (!S || !state.play || (topT -= dt) > 0) return; topT = 1; if (S.gadTop === undefined) { let b = 0; for (const n of nodes) if (S.nodes && S.nodes[n.id] !== undefined && ISLES[n.isle]) b = Math.max(b, bandOf(ISLES[n.isle].y)); S.gadTop = b; }
    if (!hero.grounded) return; const p = hero.pos; for (const k in ISLES) { const I = ISLES[k]; if (!I || !I.group.visible || Math.abs(p.x - I.x) > I.R * 1.3 || Math.abs(p.z - I.z) > I.R * 1.3 || Math.abs(I.at(p.x, p.z) - p.y) > 1.5) continue; const b = bandOf(I.y); if (b > S.gadTop) { S.gadTop = b; Save.dirty = true; } break; } });
  const top = () => (S && S.gadTop) || 0;
  const scarce = it => ROAD.includes(it) || (typeof SCARCE !== 'undefined' && SCARCE.has(it)); /* road-end ores: only ever from his own pick (the game's SCARCE set from build 78 on) */
  const old = it => { if (scarce(it)) return false; const b = lowest()[it]; if (b === undefined) return true; /* bars and made things */ return b === 0 || b < top(); };
  return { puff, spark, burst, ribbon, late, arms, hand, old, scarce, top, bandOf, ROAD };
})();
