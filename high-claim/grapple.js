/* ---------- grapple line: fire a hook into rock, reel yourself up, swing underneath ----------
   Loaded after launch.js. Everything lives in this file; the hooks elsewhere are listed in gadgets/GADGET-HOOKS.md.
   How it plays:
     - Look at rock (the side or underside of any island, or a cliff above you). A white target mark shows where the hook will bite.
     - RB fires. (RB is still the thunder charge whenever no mark is showing.) Pressed again on the line, it lets go (B does too).
     - On the line: hold RT to reel in, LT lets line out, the stick swings you, A leaps off (keep A held to open the wings), B lets go.
     - Reeled right up to an edge, he hauls himself over it and stands on top.
   The mobility budget (Josh: track his reach; a gadget must never let him skip a sky):
     - stat grappleLen = how far the hook reaches, in metres.
     - stat grappleLift = how far above the ground he last stood on the line may carry him. Nothing he does on the line takes him
       above that, and when he lets go his upward speed is cut so that he cannot coast over it either (and he has no air jump left). It is 10 m, then 15 m with the better reel (the wind bellows give 10 and 16), and the smallest
       step from one sky up to the next is 21.7 m (one exception, frost4 to ruin1 at 16.7 m, see the hand-over note), so the line climbs cliffs and crosses gaps inside a sky but never reaches the next one.
     - no firing while a bounce drum is throwing him (the top of a throw is above the ceiling). */
const GRAPPLE = {
  upgrades: [
    { id: 'f_grapple1', track: 'foot', name: 'Grapple line', desc: 'A brass claw on twenty metres of line. Look at any rock face or the underside of an island and press RB: the claw bites, and you can reel yourself up, swing underneath, or catch yourself when you fall. Hold RT to reel in, A to leap off. It hauls you up to 10 m above where you last stood.', mats: { stormsilver: 8, steel: 6, heart: 2 }, fx: { grapple: 1, grappleLen: 20, grappleLift: 10 } },
    { id: 'f_grapple2', track: 'foot', name: 'Stormsilver reel', desc: 'A longer, lighter line on a reel that sings. The claw reaches 30 m, winds you in half as fast again, and hauls you up to 15 m above where you last stood.', mats: { cloudsteel: 6, prism: 4, heart: 3 }, needs: 'f_grapple1', fx: { grapple: 2, grappleLen: 30, grappleLift: 15 } },
  ], after: 'f_climb',
  min: 2.6,        // shortest the line winds to: he dangles this far under the claw
  grip: 1.75,      // his raised hand above his feet
  reel: [0, 9, 13.5], pay: 7, hook: 62, gravity: 24, push: 8, over: .8,  // over: how far above the ceiling a ledge may be for him to haul himself onto it
};
const grapple = (() => {
  const K = GRAPPLE, RAD = Math.PI / 180;
  // REMOVED from the game in build 71 (Josh: "get rid of the grapple. I don't think it's necessary"). The upgrades are no longer offered; a save that owns one gets its materials back. Ids are kept so nothing else can reuse them.
  tick.push(() => { if (!S || !S.up) return; for (const u of K.upgrades) if (S.up[u.id]) { delete S.up[u.id]; const got = []; for (const k in u.mats || {}) { give(S.stock, k, u.mats[k]); got.push(u.mats[k] + ' ' + ITEMS[k].name.toLowerCase()); } if (u.coin) S.coin += u.coin; state.grapple = null; computeStats(); Save.tick('big'); toast(`${u.name} has been taken out of the game. ${got.join(', ')} are back in your stockpile.`, 8000); } });
  const len = () => ST.grappleLen || 0, lift = () => ST.grappleLift || 0;

  /* ----- finding rock: rays against the island meshes -----
     The islands are big meshes (the home island is 44,000 triangles), so each one gets a coarse grid of its triangles the first time a
     ray comes near it, and a ray only tests the triangles in the grid cells it passes through. About 0.02 ms a ray instead of 2 ms. */
  const tmp = V3(), tmp2 = V3(), ctr = V3();
  function gridOf(i) { if (i.rayGrid) return i.rayGrid; const m = i.group.children[0], geo = m.geometry, P = geo.attributes.position.array, ix = geo.index ? geo.index.array : null, nt = (ix ? ix.length : P.length / 3) / 3;
    geo.computeBoundingBox(); const bb = geo.boundingBox, mn = bb.min, sz = bb.getSize(V3()), cell = Math.max(2.2, Math.cbrt(sz.x * sz.y * sz.z / 6000)), nx = Math.max(1, Math.ceil(sz.x / cell)), ny = Math.max(1, Math.ceil(sz.y / cell)), nz = Math.max(1, Math.ceil(sz.z / cell));
    const T3 = new Float32Array(nt * 9), cnt = new Int32Array(nx * ny * nz), rng = new Int16Array(nt * 6), cl = (v, lo, n) => Math.min(n - 1, Math.max(0, Math.floor((v - lo) / cell)));
    for (let t = 0; t < nt; t++) { for (let k = 0; k < 3; k++) { const vi = ix ? ix[t * 3 + k] : t * 3 + k; T3[t * 9 + k * 3] = P[vi * 3]; T3[t * 9 + k * 3 + 1] = P[vi * 3 + 1]; T3[t * 9 + k * 3 + 2] = P[vi * 3 + 2]; }
      const o = t * 9, x0 = cl(Math.min(T3[o], T3[o + 3], T3[o + 6]), mn.x, nx), x1 = cl(Math.max(T3[o], T3[o + 3], T3[o + 6]), mn.x, nx), y0 = cl(Math.min(T3[o + 1], T3[o + 4], T3[o + 7]), mn.y, ny), y1 = cl(Math.max(T3[o + 1], T3[o + 4], T3[o + 7]), mn.y, ny), z0 = cl(Math.min(T3[o + 2], T3[o + 5], T3[o + 8]), mn.z, nz), z1 = cl(Math.max(T3[o + 2], T3[o + 5], T3[o + 8]), mn.z, nz);
      rng.set([x0, x1, y0, y1, z0, z1], t * 6); for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cnt[(z * ny + y) * nx + x]++; }
    const start = new Int32Array(nx * ny * nz + 1); for (let c = 0; c < cnt.length; c++) start[c + 1] = start[c] + cnt[c]; const list = new Int32Array(start[cnt.length]), fill = new Int32Array(cnt.length);
    for (let t = 0; t < nt; t++) { const r = t * 6; for (let z = rng[r + 4]; z <= rng[r + 5]; z++) for (let y = rng[r + 2]; y <= rng[r + 3]; y++) for (let x = rng[r]; x <= rng[r + 1]; x++) { const c = (z * ny + y) * nx + x; list[start[c] + fill[c]++] = t; } }
    m.updateMatrixWorld(true); const e = m.matrixWorld.elements; // islands are only ever moved, never turned or scaled
    return i.rayGrid = { T3, start, list, nx, ny, nz, cell, mn: mn.clone(), mx: bb.max.clone(), stamp: new Int32Array(nt), tick: 0, off: V3(e[12], e[13], e[14]), r: sz.length() / 2, c: bb.getCenter(V3()).add(V3(e[12], e[13], e[14])) }; }
  function castGrid(g, ox, oy, oz, dx, dy, dz, far) { // ray in the island's own space. Returns the distance to the nearest front face, or -1; the face normal is left in hitN.
    const mn = g.mn, mx = g.mx; let t0 = 0, t1 = far;
    for (let a = 0; a < 3; a++) { const o = a ? a === 1 ? oy : oz : ox, d = a ? a === 1 ? dy : dz : dx, lo = a ? a === 1 ? mn.y : mn.z : mn.x, hi = a ? a === 1 ? mx.y : mx.z : mx.x; if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return -1; } else { let a0 = (lo - o) / d, a1 = (hi - o) / d; if (a0 > a1) { const s = a0; a0 = a1; a1 = s; } if (a0 > t0) t0 = a0; if (a1 < t1) t1 = a1; if (t0 > t1) return -1; } }
    const cell = g.cell, nx = g.nx, ny = g.ny, nz = g.nz, T3 = g.T3, st = g.stamp, id = ++g.tick, sx = ox + dx * (t0 + 1e-4), sy = oy + dy * (t0 + 1e-4), sz = oz + dz * (t0 + 1e-4);
    let cx = Math.min(nx - 1, Math.max(0, Math.floor((sx - mn.x) / cell))), cy = Math.min(ny - 1, Math.max(0, Math.floor((sy - mn.y) / cell))), cz = Math.min(nz - 1, Math.max(0, Math.floor((sz - mn.z) / cell)));
    const stx = dx > 0 ? 1 : -1, sty = dy > 0 ? 1 : -1, stz = dz > 0 ? 1 : -1, idx = Math.abs(dx) > 1e-9 ? Math.abs(cell / dx) : 1e30, idy = Math.abs(dy) > 1e-9 ? Math.abs(cell / dy) : 1e30, idz = Math.abs(dz) > 1e-9 ? Math.abs(cell / dz) : 1e30;
    let tx = Math.abs(dx) > 1e-9 ? (mn.x + (cx + (dx > 0 ? 1 : 0)) * cell - ox) / dx : 1e30, ty = Math.abs(dy) > 1e-9 ? (mn.y + (cy + (dy > 0 ? 1 : 0)) * cell - oy) / dy : 1e30, tz = Math.abs(dz) > 1e-9 ? (mn.z + (cz + (dz > 0 ? 1 : 0)) * cell - oz) / dz : 1e30, best = -1;
    for (let guard = 0; guard < 400; guard++) { const c = (cz * ny + cy) * nx + cx, tOut = Math.min(tx, ty, tz);
      for (let k = g.start[c]; k < g.start[c + 1]; k++) { const t = g.list[k]; if (st[t] === id) continue; st[t] = id; const o = t * 9, ax = T3[o], ay = T3[o + 1], az = T3[o + 2], e1x = T3[o + 3] - ax, e1y = T3[o + 4] - ay, e1z = T3[o + 5] - az, e2x = T3[o + 6] - ax, e2y = T3[o + 7] - ay, e2z = T3[o + 8] - az;
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-9) continue; // back faces and edge-on faces are skipped
        const sx2 = ox - ax, sy2 = oy - ay, sz2 = oz - az, uu = sx2 * px + sy2 * py + sz2 * pz; if (uu < 0 || uu > det) continue; const qx = sy2 * e1z - sz2 * e1y, qy = sz2 * e1x - sx2 * e1z, qz = sx2 * e1y - sy2 * e1x, vv = dx * qx + dy * qy + dz * qz; if (vv < 0 || uu + vv > det) continue;
        const tt = (e2x * qx + e2y * qy + e2z * qz) / det; if (tt < 0 || tt > far || (best >= 0 && tt >= best)) continue; best = tt; hitN.set(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x).normalize(); }
      if (best >= 0 && best <= tOut + 1e-4) return best; if (tOut > t1) break;
      if (tx <= ty && tx <= tz) { cx += stx; tx += idx; if (cx < 0 || cx >= nx) break; } else if (ty <= tz) { cy += sty; ty += idy; if (cy < 0 || cy >= ny) break; } else { cz += stz; tz += idz; if (cz < 0 || cz >= nz) break; } }
    return best; }
  const hitN = V3();
  function cast(o, d, far) { let best = null, bd = far;
    for (const i of islands) { if (!i.group.visible) continue; const g = i.rayGrid; if (g) { if (g.c.distanceTo(o) > bd + g.r) continue; } else { if (Math.hypot(i.x - o.x, i.z - o.z) > far + i.R * 1.6) continue; }
      const G2 = g || gridOf(i), t = castGrid(G2, o.x - G2.off.x, o.y - G2.off.y, o.z - G2.off.z, d.x, d.y, d.z, bd); if (t >= 0 && t < bd) { bd = t; best = best || { point: V3(), n: V3() }; best.distance = t; best.n.copy(hitN); } }
    if (best) best.point.copy(o).addScaledVector(d, best.distance); return best; }

  /* ----- what is drawn: the claw, the line, the target mark ----- */
  const brass = '#e0b04e', dark = '#6d4440', steel = '#cfe6ff';
  const clawGeo = (() => { const P = [paint(move(CYL(.05, .07, .34, 8), 0, 0, -.17, Math.PI / 2), C(brass)), paint(move(TOR(.09, .028, 6, 12), 0, 0, -.4, 0, Math.PI / 2), C(dark))];
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; P.push(paint(move(move(TOR(.2, .034, 6, 10, 2.2), 0, .2, .02, 0, Math.PI / 2, 0), 0, 0, 0, 0, 0, a), C(steel))); } // three hooked tines
    return merge(P); })();
  function lineSet() { const claw = new T.Mesh(clawGeo, MAT.prop); claw.visible = false; claw.castShadow = true; scene.add(claw);
    const geo = new T.BufferGeometry(), rp = new Float32Array(NR * 2 * 3), rcol = new Float32Array(NR * 2 * 3), ri = [];
    for (let i = 0; i < NR; i++) { const c = i % 2 ? [.62, .42, .3] : [.93, .8, .6]; rcol.set(c, i * 6); rcol.set(c, i * 6 + 3); if (i < NR - 1) ri.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } // a twisted two-tone line: reads as rope by its bands, not its colour
    geo.setAttribute('position', new T.BufferAttribute(rp, 3)); geo.setAttribute('color', new T.BufferAttribute(rcol, 3)); geo.setIndex(ri);
    const rope = new T.Mesh(geo, ropeMat); rope.frustumCulled = false; rope.visible = false; scene.add(rope); return { claw, rope, rp, geo }; }
  const NR = 18, ropeMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }), held0 = lineSet(), fly0 = lineSet(); // held0: the line he hangs on. fly0: a claw in flight (out or back)
  const markMat = new T.MeshBasicMaterial({ color: '#ffffff', fog: false, depthTest: false, transparent: true, opacity: .95 });
  const mark = new T.Mesh(merge([new T.RingGeometry(.72, 1, 28), new T.CircleGeometry(.2, 12), ...[0, 1, 2, 3].map(i => move(new T.PlaneGeometry(.22, .5), Math.sin(i * 1.5708) * 1.3, Math.cos(i * 1.5708) * 1.3, 0, 0, 0, -i * 1.5708))]), markMat); mark.renderOrder = 7; mark.visible = false; mark.frustumCulled = false; scene.add(mark);
  const hint = document.createElement('div'); hint.id = 'grappleHint'; hint.style.cssText = 'position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);max-width:92vw;white-space:nowrap;text-align:center;font-size:1.05em;background:#2a1f3dd0;border-radius:1.2em;padding:.45em 1.2em;display:none'; document.getElementById('ui').appendChild(hint);
  const say = t => { if (hint.textContent !== t) hint.textContent = t; hint.style.display = t ? '' : 'none'; };

  /* ----- state ----- */
  let aim = null;            // { p, n } the spot the mark is on, or null
  let shot = null;           // the claw on its way out: { p, a, n, t }  or on its way back: { back: 1, p }
  let baseY = 0, throwK = 0, scan = 0, hintT = 0, hangK = 0, reelTick = 0, saidTop = 0, mantle = null;
  const hand = V3(), G = V3(), up = V3(0, 1, 0), u = V3(0, 1, 0), q4 = new T.Quaternion();
  const busy = () => !state.play || state.panel || state.falling || state.zip || state.skiff || state.launch || state.kite || (typeof launchers !== 'undefined' && launchers.aim) || state.build;
  const chest = out => out.copy(hero.pos).setY(hero.pos.y + 1.2);
  function valid(h, c) { if (!h) return false; const d = h.point.distanceTo(c); if (d > len() || d < 3) return false; if (hero.grounded && h.point.y < hero.pos.y + 2.2) return false; if (state.grapple && h.point.distanceTo(state.grapple.a) < 3) return false; if (api.block && api.block(c, h.point)) return false; /* a gate other files may set: block(from, to) true = the claw will not bite there */ return true; }
  function findAim() { // straight down the view first; then a little above and to the sides, so a controller does not need to be exact
    camera.updateMatrixWorld(); const o = camera.position, f = V3(0, .24, .5).unproject(camera).sub(camera.position).normalize(), c = chest(V3()) /* the view line runs a little above the middle of the screen, so the mark shows over his head and not behind his back */, far = o.distanceTo(c) + len() + 1, near = o.distanceTo(c) * .7;
    const tryDir = d => { const h = cast(o, d, far); return h && h.distance > near && valid(h, c) ? h : null; };
    let h = tryDir(f); if (!h) { const right = V3().crossVectors(f, up).normalize(), upv = V3().crossVectors(right, f);
      for (const [a, b] of [[0, 3], [0, 6.5], [-3.5, 2], [3.5, 2], [0, 11], [-7, 4], [7, 4], [0, -3.5], [0, 17], [0, 24], [0, 32]]) { const d = f.clone().addScaledVector(right, Math.tan(a * RAD)).addScaledVector(upv, Math.tan(b * RAD)).normalize(); if ((h = tryDir(d))) break; } }
    return h ? { p: h.point.clone(), n: h.n } : null; }

  function fire() { // RB. Returns true when the press was used.
    if (!ST.grapple || busy()) return false; if (shot || mantle) return true; if (state.grapple) { release(false); return true; } /* Josh, 15:50 ET: RB puts the line on, RB again lets it go. To swap marks he lets go and fires again, which works in mid-air. */
    if (!aim) { if (state.grapple) return true; if (!ST.charge) { sfx('ui', .6); if (performance.now() - hintT > 6000) { hintT = performance.now(); toast(`Nothing in reach of the line. Look at a rock face or the underside of an island within ${len()} m.`, 3500); } return true; } return false; }
    shot = { p: hand.clone(), a: aim.p.clone(), n: aim.n.clone(), t: 0 }; throwK = 1; sfx('zip', 2.6, .7); sfx('pick', 1.5, .6); hero.squashV = 2.2; return true; }
  function attach() { const old = state.grapple, c = old && old.air ? G.clone() : chest(V3()), d = c.distanceTo(shot.a); if (d > len() + 2.5) { shot = { back: 1, p: shot.a.clone() }; sfx('clink', .7); return; }
    state.grapple = { a: shot.a, n: shot.n, L: Math.max(K.min, d), top: Math.max(baseY + lift(), hero.pos.y), air: !!(old && old.air), u: old && old.u, t: 0 }; /* a second shot from the line swaps to the new claw; the ceiling stays where it was, because he has not stood anywhere new */ shot = null; saidTop = 0;
    sfx('hit', 1.3, .8); sfx('clink', 1.4); S.stats.grapples = (S.stats.grapples || 0) + 1; if (!S.seen.grapple) { S.seen.grapple = 1; Save.dirty = true; } else if (!S.seen.grapple2 && S.stats.grapples >= 3) { S.seen.grapple2 = 1; Save.dirty = true; toast(state.pad ? 'RB again lets go of the line. In the air you can fire straight at a new mark.' : 'Q again lets go of the line. In the air you can fire straight at a new mark.', 7000); } }
  function release(hop) { const g = state.grapple; if (!g) return; state.grapple = null; mantle = null; shot = { back: 1, p: g.a.clone() }; sfx('pick', .8, .7);
    if (g.air) { const v = hero.vel; if (hop) { v.y = Math.min(Math.max(v.y, 0) + 5.5, 11); hero.squashV = 3.4; if (ST.glide) hero.wantGlide = true; } jumpHeld = true; jumpBuf = 0; coyote = 0; airJumps = 0;
      v.y = Math.min(v.y, Math.sqrt(2 * 19 * Math.max(0, g.top - hero.pos.y))); } } // letting go: whatever speed he has, it cannot carry him over the ceiling, and there is no air jump left to add to it (wings never climb)

  /* ----- on the line ----- */
  let pRB = false, pA = true, pB = true;
  function pads() { let rb = keys.has('KeyR'), lt = keys.has('ShiftLeft') || keys.has('ShiftRight'), b = keys.has('KeyX'); try { for (const g of navigator.getGamepads()) if (g?.connected && g.buttons.length >= 10) { rb = rb || g.buttons[7].pressed || g.buttons[7].value > .5; lt = lt || g.buttons[6].pressed || g.buttons[6].value > .5; b = b || g.buttons[1].pressed; } } catch (e) {} return { rb, lt, b }; }
  // is there ground to stand on just over the edge the claw is in? (walk inward from the claw, away from open air)
  function ledge(g) { const p = hero.pos; let dx = g.a.x - p.x, dz = g.a.z - p.z; const nh = Math.hypot(g.n.x, g.n.z); if (nh > .3) { dx = -g.n.x; dz = -g.n.z; } const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    for (let r = 0; r <= 3.4; r += .42) { const x = g.a.x + dx * r, z = g.a.z + dz * r, y = groundAt(x, z, Math.min(g.a.y + 6, g.top + K.over)); if (y < g.a.y - 1.2 || y > g.top + K.over) continue;
      if ([[.6, 0], [-.6, 0], [0, .6], [0, -.6]].every(o => Math.abs(groundAt(x + o[0], z + o[1], y + 1.2) - y) < 1.1)) return V3(x, y, z); } return null; }
  function fly(dt, held, mx, mz) { // called from main.js step(); returns true when the line is carrying him
    const g = state.grapple, p = hero.pos, v = hero.vel, I = state.panel ? { rb: false, lt: false, b: false } : pads(), jump = held && !pA, drop = I.b && !pB; pA = held; pB = I.b; g.t += dt;
    if (mantle) { const m = mantle; m.t += dt / m.d; const k = smooth(0, 1, Math.min(m.t, 1)), k1 = 1 - k; p.set(k1 * k1 * m.from.x + 2 * k1 * k * m.mid.x + k * k * m.to.x, k1 * k1 * m.from.y + 2 * k1 * k * m.mid.y + k * k * m.to.y, k1 * k1 * m.from.z + 2 * k1 * k * m.mid.z + k * k * m.to.z); /* out from the rock, up, and over the edge */ v.set(0, 0, 0); hero.grounded = false; hero.glide = 0;
      if (m.t >= 1) { p.copy(m.to); hero.grounded = true; hero.squashV = -3; sfx('drop', .8, .6); g.air = false; safe.copy(p); lastCamp = p.clone(); release(false); baseY = p.y; } return true; }
    if (!g.air) { // standing with the line out: walk as usual, the reel takes up or gives line. Reeling, or stepping off an edge, lifts him onto it.
      const d = chest(tmp).distanceTo(g.a); if (d > len() + 1.5) { release(false); toast('The line pulls free: too far.', 2500); return false; }
      g.L = clamp(d, K.min, len()); if (drop) { release(false); return false; }
      if (!hero.grounded || (I.rb && g.t > .12 && g.a.y > p.y + 1.6)) { g.air = true; hero.grounded = false; G.copy(p).setY(p.y + K.grip); g.L = Math.max(K.min, G.distanceTo(g.a)); if (I.rb) v.y = Math.max(v.y, 2.5); pA = true; } else return false; }
    if (jump) { release(true); return false; } if (drop) { release(false); return false; }
    // the swing: he is a weight on the line. The stick pushes, the reel shortens the line, the rock stops him.
    const cy = Math.cos(state.camYaw), sy = Math.sin(state.camYaw), wx = mx * cy + mz * sy, wz = -mx * sy + mz * cy, taut = G.distanceTo(g.a) > g.L - .3;
    v.y -= K.gravity * dt; if (taut && g.a.y - G.y > g.L * .45) { v.x += wx * K.push * dt; v.z += wz * K.push * dt; } else { v.x += wx * 3 * dt; v.z += wz * 3 * dt; } v.multiplyScalar(1 - .22 * dt);
    const reeling = I.rb && g.L > K.min + .01 && (G.y - K.grip < g.top - .05 || g.a.y < G.y); if (I.rb) g.L = Math.max(K.min, g.L - K.reel[ST.grapple] * dt); else if (I.lt) g.L = Math.min(len(), g.L + K.pay * dt);
    const o = tmp.copy(G), n = tmp2.copy(G).addScaledVector(v, dt); let d = n.distanceTo(g.a); if (d > g.L) n.sub(g.a).multiplyScalar(g.L / d).add(g.a);
    if (n.y - K.grip > g.top) { n.y = g.top + K.grip; if (I.rb && !saidTop) { saidTop = 1; if (g.a.y > n.y + 1.5) toast(`That is as high as this line will haul you: ${lift()} m above where you last stood.`, 4000); } }
    v.subVectors(n, o).multiplyScalar(1 / Math.max(dt, 1e-4)); // what the line left of his speed
    const mv = V3().subVectors(n, o), ml = mv.length(); if (ml > 1e-5) { const h = cast(o, mv.multiplyScalar(1 / ml), ml + .7); if (h) { n.copy(h.point).addScaledVector(h.n, .7); if (n.distanceTo(o) > ml + .75) n.copy(o); const vn = v.dot(h.n); if (vn < 0) v.addScaledVector(h.n, -vn); v.multiplyScalar(.6); } } // rock in the way: it stops him, it never throws him
    const sp = v.length(); if (sp > 30) v.multiplyScalar(30 / sp); G.copy(n);
    // his body hangs along the line from his raised hand
    u.subVectors(g.a, G); const ul = u.length(); if (ul > .05) u.multiplyScalar(1 / ul); else u.set(0, 1, 0); if (u.y < .42) { const hl = Math.hypot(u.x, u.z) || 1, k = .9075 / hl; u.set(u.x * k, .42, u.z * k); } g.u = (g.u || u.clone()).lerp(u, 1 - Math.exp(-10 * dt)).normalize();
    p.copy(G).addScaledVector(g.u, -K.grip); if (p.y > g.top) { G.y -= p.y - g.top; p.y = g.top; v.y = Math.min(v.y, 0); } hero.grounded = false; hero.glide = lerp(hero.glide, 0, 1 - Math.exp(-12 * dt)); hero.wantGlide = false; hero.dive = 0; airJumps = Math.min(airJumps, 0);
    const hx = g.a.x - G.x, hz = g.a.z - G.z, hs = Math.hypot(v.x, v.z); let want = hs > 2.5 && !reeling ? Math.atan2(v.x, v.z) : Math.hypot(hx, hz) > .6 ? Math.atan2(hx, hz) : hero.yaw, dy = want - hero.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); hero.yaw += dy * (1 - Math.exp(-5 * dt));
    if (reeling) { reelTick -= dt; if (reelTick <= 0) { reelTick = .09; sfx('clink', .55 + .5 * (1 - g.L / len()), .35); } }
    // feet on ground: he has landed
    const gy = groundAt(p.x, p.z, p.y + .9); if (gy > -1000 && p.y <= gy + .05 && v.y <= 1) { p.y = gy; v.y = 0; hero.grounded = true; g.air = false; hero.squashV = -3; G.copy(p).setY(p.y + K.grip); if ([[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(o2 => Math.abs(groundAt(p.x + o2[0], p.z + o2[1], p.y + 2) - p.y) < 1.6)) safe.copy(p); return true; }
    // wound right in under an edge with RB still held: over the top
    if (I.rb && (g.L <= K.min + .8 || g.stall > .25)) { const to = ledge(g); if (to) { const nh = Math.hypot(g.n.x, g.n.z) || 1, h = Math.max(0, to.y - p.y); mantle = { from: p.clone(), to, t: 0, d: .38 + h * .07, mid: V3(p.x + g.n.x / nh * 1.5, to.y + 1.1, p.z + g.n.z / nh * 1.5) }; g.u = null; sfx('pick', 1.2, .6); hero.squashV = 3; } }
    g.stall = I.rb && sp < 1.2 ? (g.stall || 0) + dt : 0;
    return true; }

  /* ----- every frame ----- */
  const zAx = V3(0, 0, 1), camGuard = { x: 0, y: -9999, z: 0, r: .7 }; canopies.push(camGuard); // while he is on the line, rock between him and the camera pulls the camera in (the game's own camera rule does it: this is one of its 'canopy' spheres, moved to where the rock is)
  function drawRope(Ls, a, b, slack, wave) { const rp = Ls.rp, d = tmp.subVectors(b, a), L = d.length(), side = tmp2.crossVectors(d, V3().subVectors(camera.position, a)).normalize().multiplyScalar(.042 * Math.max(1, camera.position.distanceTo(a) / 14));
    for (let i = 0; i < NR; i++) { const k = i / (NR - 1), sag = Math.sin(k * Math.PI) * slack, wv = wave ? Math.sin(k * 14 - state.t * 30) * wave * Math.sin(k * Math.PI) : 0, x = a.x + d.x * k + side.x * wv * 20, y = a.y + d.y * k - sag + wv, z = a.z + d.z * k + side.z * wv * 20, tw = 1 + .35 * Math.sin(k * L * 9);
      rp[i * 6] = x + side.x * tw; rp[i * 6 + 1] = y + side.y * tw; rp[i * 6 + 2] = z + side.z * tw; rp[i * 6 + 3] = x - side.x * tw; rp[i * 6 + 4] = y - side.y * tw; rp[i * 6 + 5] = z - side.z * tw; }
    Ls.geo.attributes.position.needsUpdate = true; Ls.rope.visible = true; }
  const setClaw = (Ls, p, dir) => { Ls.claw.position.copy(p); Ls.claw.quaternion.setFromUnitVectors(zAx, dir); Ls.claw.visible = true; };
  tick.push((t, dt) => { if (!S) return; const p = hero.pos, g = state.grapple;
    if (hero.grounded || state.zip || state.skiff) baseY = p.y;
    if (g && (state.falling || state.zip || state.skiff || state.launch)) release(false);
    // the mark
    if (ST.grapple && !shot && !mantle && !busy()) { if (--scan <= 0) { scan = 2; aim = findAim(); } } else aim = null;
    mark.visible = !!aim; if (aim) { const s = camera.position.distanceTo(aim.p) * .026; mark.position.copy(aim.p); mark.quaternion.copy(camera.quaternion); mark.scale.setScalar(s * (1 + .08 * Math.sin(t * 6))); mark.rotation.z += t * .8;
      if (!S.seen.grappleAim) { S.seen.grappleAim = 1; Save.dirty = true; toast(state.pad ? 'The white mark is where your grapple will bite. Press RB to fire.' : 'The white mark is where your grapple will bite. Press Q to fire.', 7000); } }
    // the claw in flight
    if (shot && !shot.back) { const d = V3().subVectors(shot.a, shot.p), l = d.length(), stp = K.hook * dt; if (l <= stp) { shot.p.copy(shot.a); attach(); } else { shot.p.addScaledVector(d, stp / l); shot.t += dt; setClaw(fly0, shot.p, d.normalize()); drawRope(fly0, hand, shot.p, 0, .05); } }
    else if (shot) { const d = V3().subVectors(hand, shot.p), l = d.length(), stp = K.hook * 1.3 * dt; if (l <= stp + .3) shot = null; else { shot.p.addScaledVector(d, stp / l); setClaw(fly0, shot.p, d.normalize().negate()); drawRope(fly0, hand, shot.p, 0, .07); } }
    if (!shot) fly0.claw.visible = fly0.rope.visible = false;
    camGuard.y = -9999; if (g && g.air) { const o = tmp.set(look.x, look.y + 1.55, look.z), d = tmp2.subVectors(camera.position, o), l = d.length(); if (l > .5) { const h = cast(o, d.multiplyScalar(1 / l), state.dist * 1.4 + 1); if (h) { camGuard.x = h.point.x; camGuard.y = h.point.y; camGuard.z = h.point.z; } } }
    const g2 = state.grapple; if (g2) { setClaw(held0, g2.a, V3().copy(g2.n).negate()); const d = hand.distanceTo(g2.a); drawRope(held0, hand, g2.a, g2.air ? clamp(Math.sqrt(Math.max(0, g2.L * g2.L - d * d)) * .3, 0, 2.5) : .25, 0); }
    else held0.claw.visible = held0.rope.visible = false;
    const K2 = state.pad ? ['RT', 'LT', 'A', 'B', 'the stick', 'RB'] : ['R', 'Shift', 'Space', 'X', 'the move keys', 'Q'];
    say(g2 && (S.stats.grapples || 0) <= 12 ? (g2.air ? `${K2[0]} reel in · ${K2[1]} let line out · ${K2[4]} swings · ${K2[2]} leap off · ${K2[5]} let go` : `Hold ${K2[0]} to be hauled up, or step off the edge to swing · ${K2[5]} let go`) : '');
  });
  // the pose: one arm up the line, body along it, legs trailing. Applied after the usual animation.
  const anim = hero.animate;
  hero.animate = function (t, dt) { anim.call(hero, t, dt); const g = state.grapple, on = g && g.air ? 1 : 0; hangK = lerp(hangK, on, 1 - Math.exp(-(on ? 14 : 9) * dt));
    if (hangK > .01) { const k = hangK, uu = g && g.u ? g.u : up, b = hero.body, r = hero.root, sw = Math.sin(t * 2.3) * .08;
      b.rotation.set(0, 0, 0); hero.torso.rotation.set(-.08 * k, 0, 0); hero.hips.rotation.set(0, 0, 0); hero.head.rotation.set(-.45 * k, 0, 0);
      hero.aR.rotation.set(lerp(hero.aR.rotation.x, Math.PI, k), 0, lerp(hero.aR.rotation.z, .12, k)); hero.aR.low.rotation.x = lerp(hero.aR.low.rotation.x, 0, k);
      hero.aL.rotation.set(lerp(hero.aL.rotation.x, 2.7, k), 0, lerp(hero.aL.rotation.z, -.5, k)); hero.aL.low.rotation.x = lerp(hero.aL.low.rotation.x, -.9, k);
      hero.lL.rotation.set(lerp(hero.lL.rotation.x, -.35 + sw, k), 0, 0); hero.lL.low.rotation.x = lerp(hero.lL.low.rotation.x, .7, k); hero.lR.rotation.set(lerp(hero.lR.rotation.x, .15 - sw, k), 0, 0); hero.lR.low.rotation.x = lerp(hero.lR.low.rotation.x, .35, k);
      q4.setFromUnitVectors(up, tmp.copy(up).lerp(uu, k).normalize()); r.quaternion.setFromAxisAngle(up, hero.yaw).premultiply(q4); r.position.copy(hero.pos); r.updateMatrixWorld(true); }
    if (throwK > .01 && hangK < .5) { const k = smooth(0, 1, throwK); throwK = Math.max(0, throwK - dt * 2.6); hero.aR.rotation.x = lerp(hero.aR.rotation.x, -2.5, k); hero.aR.rotation.z = lerp(hero.aR.rotation.z, -.15, k); hero.aR.low.rotation.x = lerp(hero.aR.low.rotation.x, -.15, k); hero.torso.rotation.x -= .16 * k; hero.root.updateMatrixWorld(true); } // the cast: arm flung up and forward
    hand.set(.02, -.27, 0); hero.aR.low.localToWorld(hand); };
  const blast0 = blast; blast = function () { return fire() || blast0(); }; // RB: the line when a mark is showing (or he is on it), otherwise the thunder charge as before

  /* ----- the catalog picture ----- */
  function preview() { const g = new T.Group(), c = new T.Mesh(clawGeo, MAT.prop); c.rotation.set(-.9, .5, 0); c.position.set(.1, .55, 0); c.scale.setScalar(1.5);
    const coil = new T.Mesh(merge([...[0, 1, 2, 3, 4].map(i => paint(move(TOR(.3 - (i % 2) * .02, .035, 6, 20), 0, i * .06 - .1, 0, Math.PI / 2), C(i % 2 ? '#9e6b4c' : '#edcc99'))), paint(move(CYL(.1, .1, .5, 10), 0, .03, 0), C(dark)), paint(move(CYL(.34, .34, .04, 16), 0, -.2, 0), C(brass)), paint(move(CYL(.34, .34, .04, 16), 0, .24, 0), C(brass))]), MAT.prop); g.add(c, coil); return [g, .6, .3]; }
  const api = { fire, fly, release, cast, preview, get aim() { return aim; }, get shot() { return shot; }, get baseY() { return baseY; }, set baseY(v) { baseY = v; }, findAim, block: null };
  return api;
})();
