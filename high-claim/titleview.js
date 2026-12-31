/* titleview.js (switch HELD.titleview): the title shows him the place he left off.
   Before: the title always flew a circle round the home island, wherever he had stopped, and the circle went straight through
   tree tops, so for seconds at a time the picture was one flat leaf. Now the camera stands a few steps from him, where he
   really is, with him on the right and the world opening behind him, and drifts slowly. Press A and it swings in behind
   him in under a second; the stick and every button work from the first frame of that swing.
   Only the camera is set here (one hook in moveCamera, main.js), and the light and shadow are asked to treat the title as if
   he were already playing, so nothing changes colour when he presses A. Nothing is built, loaded or saved. */
const TitleView = (() => {
  if (!(window.HELD && HELD.titleview)) return null;
  const GLIDE = .8, P0 = V3(), D0 = V3(), A0 = V3(), tmp = V3(), dir = V3(), rt = V3(), up = V3(), cen = V3();
  let who = null, at = V3(1e9, 0, 0), pick = null, g = 0, t0 = 0, tries = [], wide = 0, whole = 0;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), CH = 1.05; /* CH: his chest, the middle of him */

  /* ---- what could stand in the way, near him ---- */
  let cols = [], caps = [], isls = [];
  function gather(p) { const R = 34; isls = islands.filter(i => Math.hypot(i.x - p.x, i.z - p.z) < R + i.R * 1.4 && Math.abs(i.y - p.y) < 45); cols = colliders.filter(c => c.r > .25 && c.y1 > c.y0 && c.y1 > p.y - 3 && Math.hypot(c.x - p.x, c.z - p.z) < R + c.r); caps = canopies.filter(c => c.r > .2 && Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) < R + c.r).map(c => ({ x: c.x, y: c.y, z: c.z, r: c.r }));
    for (const q of (typeof lists !== 'undefined' && lists.pine) || []) if (q && q.x !== undefined && Math.hypot(q.x - p.x, q.z - p.z) < R && Math.abs(q.y - p.y) < 20) { const s = q.s || 1; for (const [h, r] of [[1.2, 1.5], [2.6, 1.2], [4, .8]]) caps.push({ x: q.x, y: q.y + h * s, z: q.z, r: r * s }); }
    const k = skye(); if (k) caps.push({ x: sk.x, y: sk.y + .32 * k.scale.y, z: sk.z, r: .3 * k.scale.y }); }
  const solid = (x, y, z, m) => { for (const c of caps) { const dx = x - c.x, dy = y - c.y, dz_ = z - c.z, r = c.r + m; if (dx * dx + dy * dy + dz_ * dz_ < r * r) return true; } for (const c of cols) { if (y < c.y0 || y > c.y1 + m) continue; const dx = x - c.x, dz_ = z - c.z, r = c.r + m; if (dx * dx + dz_ * dz_ < r * r) return true; } for (const i of isls) { if (Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const h = i.at(x, z); if (h > y - .05 && h < y + 6) return true; } return false; };
  /* how far one can see from a to b before something is in the way, 0 to 1 */
  const reach = (a, b, m, from = 0) => { const L = a.distanceTo(b), n = Math.ceil(L / .5); for (let i = Math.ceil(from / .5); i <= n; i++) { const k = i / n; if (solid(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k), m)) return k; } return 1; };

  /* ---- where the camera stands for a given direction, distance and height, and where it points so that he is on the right ---- */
  const place = (o, az, D, h, out) => out.set(o.x + Math.sin(az) * D, o.y + h, o.z + Math.cos(az) * D);
  function point(cam, o, out) { const ty = Math.tan(camera.fov * Math.PI / 360), tx = ty * camera.aspect, narrow = camera.aspect < 1.25, nx = narrow ? 0 : .37, ny = narrow ? .5 : -.3;
    tmp.set(o.x - cam.x, o.y + CH - cam.y, o.z - cam.z); const yaw = Math.atan2(tmp.x, tmp.z) + Math.atan(nx * tx), pit = Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)) - Math.atan(ny * ty); return out.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); }

  function choose(loose = 0) {
    const p = hero.pos, back = hero.yaw + Math.PI; gather(p); tries = []; const all = [], friend = skye(), around = islands.filter(i => (!i.group || i.group.visible) && Math.hypot(i.x - p.x, i.z - p.z) < 170 + i.R); const isl = islands.reduce((b, i) => { const d = Math.hypot(i.x - p.x, i.z - p.z) / i.R + Math.abs(i.y - p.y) / 12; return d < b[1] ? [i, d] : b; }, [null, 1e9])[0];
    const ty = Math.tan(camera.fov * Math.PI / 360), tx = ty * camera.aspect, head = V3(p.x, p.y + 1.75, p.z), chest = V3(p.x, p.y + CH, p.z), feet = V3(p.x, p.y + .45, p.z), C1 = V3(), dA = V3(), end = V3();
    for (const D of loose ? [6.5, 4.6, 8.5] : [8.5, 11, 6.5]) for (const h of loose ? [2.1, 3.4, 5, 1.4] : [2.1, 3.4, 1.4, 5]) for (let i = 0; i < (loose ? 21 : 13); i++) { /* hemmed in (by a tree, a rock): then the rough outlines are only asked about the camera itself, and the real shapes decide */ const off = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3 + (i ? 0 : .001), az = back + off; let ok = true, near = 0, n = 0;
      for (const w of [-.14, 0, .14]) { place(p, az + w, D * 1.05, h, C1); if (loose ? solid(C1.x, C1.y, C1.z, .5) : solid(C1.x, C1.y, C1.z, .9) || reach(C1, chest, .15) < .93 || reach(C1, head, .1) < .93 || reach(C1, feet, .02) < .9) { ok = false; break; } } if (!ok) continue;
      place(p, az, D, h, C1); point(C1, p, dA); rt.set(-dA.z, 0, dA.x).normalize(); up.crossVectors(rt, dA); /* a coarse look over the whole picture: anything close by that fills it? */
      for (const sx of [-.85, -.45, -.05, .3, .75]) for (const sy of [-.35, .1, .5, .85]) { dir.copy(dA).addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty).normalize(); end.copy(C1).addScaledVector(dir, 16); const k = reach(C1, end, .1); near += k < 1 ? (1 - k) * (sx < 0 ? 1.15 : 1) * (sy > 0 ? 1.4 : .5) : 0; n++; }
      /* what opens up behind him: the island he is on, and other islands in the sky */
      let far = 0; if (isl) { cen.set(isl.x - C1.x, 0, isl.z - C1.z); const L = cen.length(); if (L > 3) far += clamp((cen.x * dA.x + cen.z * dA.z) / L / Math.max(.2, Math.hypot(dA.x, dA.z)), 0, 1) * clamp(isl.R / 14, .4, 1.3); }
      let sky = 0; for (const q of islands) { if (q === isl || q.group && !q.group.visible) continue; const dx = q.x - C1.x, dy = q.y - C1.y, dzz = q.z - C1.z, L = Math.hypot(dx, dy, dzz); if (L > 330 || L < 12) continue; const z = dx * dA.x + dy * dA.y + dzz * dA.z; if (z < L * .5) continue; const x = (dx * rt.x + dzz * rt.z) / z / tx, y = (dx * up.x + dy * up.y + dzz * up.z) / z / ty; if (Math.abs(x) < .95 && y > -.4 && y < 1) sky += clamp(q.R / L * 5, .05, .5); }
      let pal = 0; if (friend) { const dx = sk.x - C1.x, dy = sk.y + .3 * friend.scale.y - C1.y, dzz = sk.z - C1.z, z = dx * dA.x + dy * dA.y + dzz * dA.z, x = (dx * rt.x + dzz * rt.z) / z / tx, y = (dx * up.x + dy * up.y + dzz * up.z) / z / ty; if (z > 3.5 && x > .02 && x < .86 && y > -.8) pal = .45; } /* Skye in the picture, clear of the words */
      /* him against open sky or snow rather than dark rock, and with the sun on the side we see */
      let open = 1; for (const hy of [CH, 1.7]) { end.set(p.x - C1.x, p.y + hy - C1.y, p.z - C1.z).normalize(); let rock = false; for (let d = D + 3; d < 170 && !rock; d += d < 40 ? 2 : 5) { const x = C1.x + end.x * d, y = C1.y + end.y * d, z = C1.z + end.z * d; for (const i of around) { const r = Math.hypot(x - i.x, z - i.z); if (r > i.R || y > i.y + 1 || y < i.y - i.R * .95) continue; if (r < i.R * (1 - (i.y - y) / i.R * .8)) { rock = true; break; } } } if (rock) open -= .5; }
      const sun = U.uNight.value > .5 ? 0 : (Math.sin(az) * U.uSun.value.x + Math.cos(az) * U.uSun.value.z) / Math.max(.2, Math.hypot(U.uSun.value.x, U.uSun.value.z));
      const s = open * .4 + sun * .3 + pal + far * 1.1 + Math.min(1, sky) - near / n * 5 - Math.max(0, Math.abs(off) - .9) * .5 - (Math.abs(off) < .3 ? .35 : 0) - (D === 8.5 ? 0 : D === 11 ? .2 : .12) - (h === 2.1 ? 0 : h === 5 ? .3 : .08); tries.push([+s.toFixed(2), +off.toFixed(2), D, h, +(near / n).toFixed(2), +far.toFixed(2), +sky.toFixed(2)]); all.push({ s, pal, open, sun, off, az, D, h }); }
    all.sort((a, b) => b.s - a.s); const one = fine(all, p, loose); if (loose || one && one.bad < 1.5) return one; const two = choose(1); return two && (!one || two.bad < one.bad - 1) ? two : one;
  }
  /* the best few are then checked against the real shapes near him, thin posts, plants and signs included: is he in plain sight, and is nothing right in front of the camera? */
  const sph = new T.Sphere(), inv = new T.Matrix4(), im = new T.Matrix4(), loc = V3(); let ms = 0, looked = 0, near0 = null;
  /* every triangle within 13 m of him, taken out of the big shapes once. Asking the big shapes themselves took a tenth of a second for each direction, so only one direction was ever looked at */
  function soup(p) { const mats = new Set([MAT.leaf, MAT.plant, MAT.prop, MAT.crystal, MAT.land, MAT.stone, MAT.grass, window.DRESS && DRESS.MATP].filter(Boolean)), skip = new Set(), hard = [], soft = []; hero.root.traverse(o => skip.add(o)); if (typeof griffin !== 'undefined' && griffin && griffin.rig) griffin.rig.root.traverse(o => skip.add(o));
    const take = (g, mw, out, R) => { inv.copy(mw).invert(); loc.copy(p).applyMatrix4(inv); const P = g.attributes.position, a = P.array, ix = g.index && g.index.array, n = Math.min(ix ? ix.length : P.count, g.drawRange.start + g.drawRange.count), e = mw.elements, sc = Math.max(.001, Math.cbrt(Math.abs(mw.determinant()))), rr = (R / sc) ** 2, z = P.itemSize; if (P.isInterleavedBufferAttribute) return;
      for (let i = g.drawRange.start; i + 2 < n; i += 3) { const u = (ix ? ix[i] : i) * z, dx = a[u] - loc.x, dy = a[u + 1] - loc.y, dw = a[u + 2] - loc.z; if (dx * dx + dy * dy + dw * dw > rr) continue; for (let k = 0; k < 3; k++) { const v = (ix ? ix[i + k] : i + k) * z, x = a[v], y = a[v + 1], w = a[v + 2]; out.push(e[0] * x + e[4] * y + e[8] * w + e[12], e[1] * x + e[5] * y + e[9] * w + e[13], e[2] * x + e[6] * y + e[10] * w + e[14]); } } };
    (function walk(o) { if (!o.visible || skip.has(o)) return; for (const c of o.children) walk(c); if (!o.isMesh || o.isSkinnedMesh || !mats.has(o.material) || o.userData.warm || !o.geometry.attributes.position) return; const g = o.geometry, many = o.isInstancedMesh, low = o.material === MAT.grass || o.material === MAT.plant && many; if (!g.boundingSphere) g.computeBoundingSphere();
      if (many) { if (!o.boundingSphere) o.computeBoundingSphere(); sph.copy(o.boundingSphere); } else sph.copy(g.boundingSphere); sph.applyMatrix4(o.matrixWorld); if (sph.center.distanceTo(p) > sph.radius + 13) return; if (!many) return take(g, o.matrixWorld, hard, 13);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); sph.copy(g.boundingSphere).applyMatrix4(im); if (!(sph.radius > .001) || sph.center.distanceTo(p) > sph.radius + (low ? 9 : 13)) continue; take(g, im, low ? soft : hard, 14); } })(scene);
    return { hard: new Float32Array(hard), soft: new Float32Array(soft) }; }
  /* is there anything between a and b? */
  function hit(l, a, b, m = 0) { const dx = b.x - a.x, dy = b.y - a.y, dw = b.z - a.z, top = 1 - m / Math.hypot(dx, dy, dw), ox = a.x, oy = a.y, oz = a.z;
    for (let i = 0; i < l.length; i += 9) { const ax = l[i], ay = l[i + 1], az = l[i + 2], ux = l[i + 3] - ax, uy = l[i + 4] - ay, uz = l[i + 5] - az, vx = l[i + 6] - ax, vy = l[i + 7] - ay, vz = l[i + 8] - az, hx = dy * vz - dw * vy, hy = dw * vx - dx * vz, hz = dx * vy - dy * vx, det = ux * hx + uy * hy + uz * hz; if (det > -1e-9 && det < 1e-9) continue; const f = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (dx * qx + dy * qy + dw * qz); if (v < 0 || u + v > 1) continue; const t = f * (vx * qx + vy * qy + vz * qz); if (t > .005 && t < top) return true; } return false; }
  /* how much of him is hidden from there: his cap, his shoulders, his belt and his knees */
  function hidden(c, p, most = 99) { const C1 = V3(), q = V3(); let bad = 0; for (const w of [-.13, 0, .13]) { place(p, c.az + w, c.D, c.h, C1); const sx = Math.cos(c.az + w), sz = -Math.sin(c.az + w); for (const [y, k, v] of [[1.72, 0, 1], [1.25, .3, 1], [1.25, -.3, 1], [.85, 0, 1], [.55, .14, .6], [.55, -.14, .6]]) { q.set(p.x + sx * k, p.y + y, p.z + sz * k); if (hit(near0.hard, C1, q, .3)) bad += v; else if (hit(near0.soft, C1, q, .3)) bad += v * .7; if (bad > most) return bad; } } return bad; }
  function fine(all, p, loose) { const T0 = performance.now(); looked = 0; if (!all.length) return null; if (!loose) near0 = soup(p); const T1 = performance.now(), C1 = V3(), q = V3(), dA = V3(), ty = Math.tan(camera.fov * Math.PI / 360), tx = ty * camera.aspect; let best = null;
    for (const c of all) { if (best && (c.s <= best.s || looked >= 90 || performance.now() - T1 > (loose ? 90 : 60))) break; looked++; const bad = hidden(c, p, best ? Math.max(.1, (c.s - best.s) / .28) : 99);
      place(p, c.az, c.D, c.h, C1); point(C1, p, dA); rt.set(-dA.z, 0, dA.x).normalize(); up.crossVectors(rt, dA); let close = 0; for (const sx of [-.8, -.3, .1, .75]) for (const sy of [-.5, .1, .7]) { q.copy(C1).addScaledVector(dA, 6).addScaledVector(rt, sx * tx * 6).addScaledVector(up, sy * ty * 6); if (hit(near0.hard, C1, q)) close++; }
      if (c.pal) { q.set(sk.x, sk.y + .45 * griffin.rig.root.scale.y, sk.z); if (hit(near0.hard, C1, q, .3)) c.s -= c.pal; }
      c.bad = bad; c.close = close; c.s -= bad * .28 + close * .3; if (!best || c.s > best.s) best = c; }
    ms = performance.now() - T0; return best && best.bad < 8 ? best : null; }
  /* Skye waits beside him, on the very spot he takes up when play begins, instead of far away at the nest */
  const sk = V3(); function skye() { if (!S || !S.griffin || !S.griffin.born || S.griffin.stay || typeof griffin === 'undefined' || !griffin || !griffin.rig) return null; const a = hero.yaw + 2.2; sk.set(hero.pos.x + Math.sin(a) * 2.5, 0, hero.pos.z + Math.cos(a) * 2.5); const gy = groundAt(sk.x, sk.z, hero.pos.y + 1.3); if (Math.abs(gy - hero.pos.y) > 1.2) return null; sk.y = gy; return griffin.rig.root; }
  function setSkye() { const r = skye(); if (!r) return; r.position.copy(sk); r.rotation.set(0, hero.yaw + .5, 0); r.updateMatrixWorld(true); }
  /* a few drifting things are only given their places once he plays. Until then all of them stand on one spot in the middle of the home yard, as a tall blue needle: give them no size until their own code places them */
  let tidied = false; function tidy() { tidied = true; const m = new T.Matrix4(), one = new T.Matrix4(), none = new T.Matrix4().makeScale(0, 0, 0); scene.traverseVisible(o => { if (!o.isInstancedMesh || o.count < 2 || o.userData.warm) return; for (const i of [0, 1, o.count - 1]) { o.getMatrixAt(i, m); if (!m.equals(one)) return; } for (let i = 0; i < o.count; i++) o.setMatrixAt(i, none); o.instanceMatrix.needsUpdate = true; }); }
  /* the one thing he has to do gets a line of its own */
  function words() { const e = document.getElementById('titleSub'), m = e && /^(.+\.) (Press A.*)$/.exec(e.textContent); if (!m) return; const b = document.createElement('b'); b.className = 'go'; b.textContent = m[2]; e.textContent = m[1] + ' '; e.append(b); }
  function look_() { if (who === S && at.distanceToSquared(hero.pos) < 1 && Math.abs(wide - camera.aspect) < .2) return; who = S; at.copy(hero.pos); words(); state.camYaw = hero.yaw + Math.PI; look.copy(hero.pos); wide = camera.aspect; t0 = state.t; later = 0; ease = 1; if (!tidied) tidy(); const T0 = performance.now(); try { pick = window.NO_TITLE_PICK ? null : choose(); } catch (e) { pick = null; console.warn('titleview', e.message); } whole = performance.now() - T0; }

  /* ---- the hook: true when the camera has been set here ---- */
  /* some things only arrive a moment after the first frame (the plot, a camp). Once, a little later: if something has come to stand in front of him, the camera eases round to a clear place */
  let later = 0, from = null, ease = 1; function again(t, dt) { if (ease < 1) { ease = Math.min(1, ease + dt / 1.6); const k = ease * ease * (3 - 2 * ease), n = pick.to; for (const q of ['D', 'h']) pick[q] = lerp(from[q], n[q], k); pick.az = from.az + wrap(n.az - from.az) * k; }
    if (later || t - t0 < 1.2) return; later = 1; try { near0 = soup(hero.pos); if (hidden(pick, hero.pos) < 1.5) return; const n = choose(); if (n && n.bad < 1.5) { from = { ...pick }; pick = { ...pick, to: n }; ease = 0; } } catch (e) { console.warn('titleview', e.message); } }
  function cam(dt, t, want, aim) {
    if (g >= 1) return false; if (!state.play) look_(); if (!pick) { if (state.play) { g = 1; state.blend = 1; return false; } setSkye(); state.blend = 0; camera.position.copy(want); camera.lookAt(aim); return true; } /* nowhere clear (in a thicket, under a roof): the view he plays in, from behind him */
    const u = (t - t0) * .075, p = state.play ? look : hero.pos;
    if (!state.play) { again(t, dt); setSkye(); place(p, pick.az + .13 * Math.sin(u), pick.D * (1 + .05 * Math.sin(u * .7)), pick.h + .18 * Math.sin(u * .9), P0); point(P0, p, D0); A0.copy(P0).sub(p); state.blend = 0; camera.position.copy(P0); camera.lookAt(tmp.copy(P0).add(D0)); return true; }
    g = Math.min(1, g + dt / GLIDE); state.blend = g; if (g >= 1) return false; const k = g * g * (3 - 2 * g); /* round him, never through him */
    const wx = want.x - p.x, wy = want.y - p.y, wz = want.z - p.z, a0 = Math.atan2(A0.x, A0.z), a = a0 + wrap(Math.atan2(wx, wz) - a0) * k, r = lerp(Math.hypot(A0.x, A0.z), Math.hypot(wx, wz), k), y = p.y + lerp(A0.y, wy, k);
    camera.position.set(p.x + Math.sin(a) * r, y, p.z + Math.cos(a) * r); const gy = groundAt(camera.position.x, camera.position.z, camera.position.y + 3); if (camera.position.y < gy + .6) camera.position.y = gy + .6;
    /* where it points turns with it: from beside him to him */
    tmp.copy(D0); const turn = wrap(a - a0), c = Math.cos(turn), s = Math.sin(turn); dir.set(tmp.x * c + tmp.z * s, tmp.y, -tmp.x * s + tmp.z * c); tmp.copy(aim).sub(camera.position).normalize(); dir.lerp(tmp, k).normalize(); camera.lookAt(tmp.copy(camera.position).add(dir)); return true;
  }

  /* ---- light and shadow as in play, so nothing changes when he presses A ---- */
  const here = () => !state.play && !!who, asPlay = f => { if (!here()) return f(); state.play = true; try { return f(); } finally { state.play = false; } };
  if (typeof shadeAim === 'function') { const s0 = shadeAim; shadeAim = function () { return asPlay(s0); }; }
  if (typeof MOODS !== 'undefined' && MOODS.over) { const i = tick.indexOf(MOODS.over), f = MOODS.over; if (i >= 0) tick[i] = (t, dt) => asPlay(() => f(t, dt)); }


  /* the words: a soft dark side under them, and none of the play boxes showing through */
  const css = document.createElement('style'); css.textContent = `
#title .go { display: block; margin-top: .35em; font-size: 1.12em; color: #ffcf7a }
body:not(.play) :is(#hud, #guide, #goal, #toast, #qtoasts, #prompt, #help) { visibility: hidden }
#title { transition: opacity .35s, visibility 0s .35s } .play #title { visibility: hidden }
#title::before { content: ''; position: fixed; left: 0; top: 0; bottom: 0; width: 52vw; z-index: -1; background: linear-gradient(90deg, #1d143380, #1d143360 45%, #1d143300) }
@media (max-aspect-ratio: 5/4) { #title::before { width: 100vw; top: 35vh; background: linear-gradient(0deg, #1d1433c0, #1d143390 60%, #1d143300) } }`;
  document.head.appendChild(css);
  return { cam, here, choose, get pick() { return pick; }, get tries() { return tries; }, soup, hidden, get g() { return g; }, rearm() { g = 0; who = null; }, get ms() { return [ms, looked, whole]; }, solid };
})();
