'use strict';
 
 
 
 
 
 
 
 
 
const FROSTCFG = { detailFar: 180,
  notches: 12,           
  wheel: [16, 10],       
  grip: 6.5, gripWarm: 1,  
  climbUp: 2.3, climbSide: 1.7,
  blow: [3, 6.5],        
  slideBase: 9.5, slidePip: 2.6, slideDrift: .22, jawNeeds: 4,
};
const frostRoad = (() => {
  const open = () => !!ST.cable6, grp = new T.Group(); scene.add(grp);
   
  { let acc = 0; const c = new T.Vector3(); tick.push((t, dt) => { if ((acc += dt) < .5) return; acc = 0; const far2 = FROSTCFG.detailFar * FROSTCFG.detailFar; grp.traverse(o => { if (!o.isMesh || !o.geometry) return; let u = o.userData.fc; if (!u) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); u = o.userData.fc = { r: o.geometry.boundingSphere.radius }; } c.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); const d = Math.max(0, c.distanceTo(hero.pos) - u.r); o.layers.set(d * d > far2 ? 1 : 0); }); }); }
  const R5 = () => { const r = (S.road5 ||= {}); r.l ||= {}; r.n ||= {}; r.w ||= {}; return r; };
  const at = (isl, lx, lz) => [isl.x + lx, isl.y + isl.local(lx, lz), isl.z + lz];
  const ice = C('#bfe4ff'), snow = C('#f4f9ff'), deep = C('#6fa8d8'), stoneC = C('#56506a'), dark = C('#2a2c3a'), brass = C('#e0b04e'), wood = C('#8d583f'), bone = C('#e9e2d0'), strapC = C('#5c3a34'), boneOld = C('#b9a98a'), P = [];
  const iceCol = (y0, h) => (v, c) => c.copy(deep).lerp(snow, clamp((v.y - y0) / h));
  const basic = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false, side: T.DoubleSide });
  let now = 0, hudOn = 0; const moves = {}, rings = [], NAMES = {};
  const shock = (x, y, z, k) => { if (window.road) road.shock(x, y, z, k); };
  const ringAt = (isl, lx, lz) => { const [x, y, z] = at(isl, lx, lz); for (let i = 0; i < 8; i++) { const a = i * .785; P.push(paint(move(rough(ICO(.26, 1), .2, 2, 700 + i), x + Math.cos(a) * 1.3, y + .1, z + Math.sin(a) * 1.3, 0, a, 0, 1, .7, 1), stoneC)); } P.push(paint(move(CYL(.12, .12, .05, 8), x, y + .03, z), brass)); rings.push({ x, y, z, told: -99 }); };
  const chest = (x, y, z, ry = .4) => P.push(paint(move(new T.RoundedBoxGeometry(.9, .6, .6, 1, .06), x, y + .3, z, 0, ry, 0), wood), paint(move(new T.BoxGeometry(.94, .08, .64), x, y + .52, z, 0, ry, 0), brass));
   
  const hud = document.createElement('div'); hud.style.cssText = 'position:fixed;left:50%;bottom:17%;transform:translateX(-50%);min-width:13em;padding:.3em .7em;border-radius:.6em;background:rgba(20,16,34,.6);color:#eaf6ff;font:600 .85em system-ui;text-align:center;display:none;z-index:5'; document.body.appendChild(hud);
  const hudBar = (label, f) => { hud.innerHTML = `${label}<div style="height:.45em;margin-top:.25em;background:rgba(255,255,255,.18);border-radius:.3em"><div style="height:100%;width:${Math.max(2, 100 * clamp(f))}%;background:#eaf6ff;border-radius:.3em"></div></div>`; };

   
  const L = (() => {
    const N = FROSTCFG.notches, STEP = 6.2832 / N, HEAD = 2.1, mirrors = [], links = [];
    const lit = basic('#eafff6', .85), ribbonMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide });
     
    function mirror(key, isl, lx, lz, good, job) {
      const [x, y, z] = at(isl, lx, lz), m = { key, isl, x, y, z, good, job, targets: [], on: false, head: new T.Group() };
      P.push(paint(move(CYL(.7, .85, .35, 10), x, y + .12, z), stoneC), paint(move(CYL(.12, .18, HEAD - .3, 6), x, y + HEAD / 2, z), dark));
      for (let i = 0; i < N; i++) P.push(paint(move(new T.BoxGeometry(.07, .05, .2), x + Math.sin(i * STEP) * .74, y + .31, z + Math.cos(i * STEP) * .74, 0, i * STEP, 0), brass));
      const disc = new T.Mesh(paint(merge([move(CYL(.78, .78, .1, 18), 0, 0, 0, 1.5708), move(TOR(.8, .07, 6, 20), 0, 0, 0), move(new T.ConeGeometry(.16, .5, 4), 0, 0, .34, 1.5708)]), (v, c) => c.copy(Math.hypot(v.x, v.y) > .74 ? brass : ice).lerp(snow, Math.hypot(v.x, v.y) < .5 ? .6 : 0), .25), MAT.prop);
      m.head.add(disc); m.head.position.set(x, y + HEAD, z); grp.add(m.head);
      m.beam = new T.Mesh(move(new T.CylinderGeometry(.045, .045, 1, 6, 1, true), 0, 0, .5, 1.5708), lit); m.beam.frustumCulled = false; grp.add(m.beam);
      colliders.push({ x, z, r: .55, y0: y - 1, y1: y + HEAD + .8 }); mirrors.push(m); return m;
    }
     
    const catchStone = (key, isl, lx, lz) => { const [x, y, z] = at(isl, lx, lz); P.push(paint(move(CYL(.5, .7, .4, 8), x, y + .15, z), stoneC), paint(move(new T.OctahedronGeometry(.5), x, y + HEAD, z, 0, 0, 0, 1, 1.5, 1), ice, .3), paint(move(CYL(.07, .1, HEAD - .5, 5), x, y + HEAD / 2 - .2, z), dark)); colliders.push({ x, z, r: .5, y0: y - 1, y1: y + HEAD + .6 }); return { key, isl, x, y, z }; };
    const m1 = mirror('n1', frost4, 2.6, 4.2, 7), m2 = mirror('n2', frostl2, 0, 0, 4, 'salt'), m3 = mirror('n3', frostl3, 0, 0, 9), m4 = mirror('n4', frostl4t, 0, 0, 5), m5 = mirror('n5', frostl5, 0, 0, 10, 'cast'), m6 = mirror('n6', frostl6, 0, 0, 3);
    const loom = catchStone('loom', frostl7, 0, -3.2), garden = catchStone('garden', frostlx, 0, 0);
    m1.targets = [m2]; m2.targets = [m3]; m3.targets = [m4, garden]; m4.targets = [m5]; m5.targets = [m6]; m6.targets = [loom];
    const angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
    for (const m of mirrors) { m.base = angTo(m, m.targets[0]) - m.good * STEP; m.src = mirrors.find(q => q.targets[0] === m) || null; }
    const notch = m => (R5().l[m.key] | 0) % N, yawOf = m => m.base + notch(m) * STEP;
    const facing = m => m.targets.find(t => { let d = angTo(m, t) - yawOf(m); d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < .06; }) || null;
    const ready = m => m.job ? !!R5().l[m.job] : true;
    const isOn = m => ready(m) && (m.src ? isOn(m.src) && facing(m.src) === m : true);
     
    function link(a, b, holds) {
      const d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, A = V3(a.x + ux * 1.4, a.y + .06, a.z + uz * 1.4), B = V3(b.x - ux * 1.4, b.y + .06, b.z - uz * 1.4), len = Math.hypot(B.x - A.x, B.z - A.z), W = 1.35, n = Math.round(len / 1.2);
      const parts = []; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + .82) / n, g = new T.BufferGeometry(), q = (t, s) => [A.x + ux * len * t - uz * s, lerp(A.y, B.y, t), A.z + uz * len * t + ux * s], mid = (t0 + t1) / 2;
        g.setAttribute('position', new T.Float32BufferAttribute([...q(t0, -W), ...q(t0, W), ...q(mid, 0), ...q(t0, W), ...q(t1, W * .55), ...q(mid, 0), ...q(t1, W * .55), ...q(t1, -W * .55), ...q(mid, 0), ...q(t1, -W * .55), ...q(t0, -W), ...q(mid, 0)], 3)); g.computeVertexNormals(); parts.push(paint(g, (v, c) => c.set(i % 2 ? '#4fd6a8' : '#8fa4ff'))); }
      for (const s of [-1, 1]) { const g = new T.BoxGeometry(len, .07, .09); parts.push(paint(move(g, (A.x + B.x) / 2 - uz * s * W, (A.y + B.y) / 2 + .03, (A.z + B.z) / 2 + ux * s * W, 0, -Math.atan2(uz, ux), Math.atan2(B.y - A.y, len)), C('#ffffff'))); }
      const mesh = new T.Mesh(merge(parts), ribbonMat.clone()); mesh.visible = false; grp.add(mesh);
      const thin = new T.Mesh(move(new T.CylinderGeometry(.03, .03, 1, 5, 1, true), 0, 0, .5, 1.5708), basic('#eafff6', .35)); thin.position.copy(A); thin.lookAt(B); thin.scale.z = A.distanceTo(B); thin.visible = false; grp.add(thin);
      const k = { a, b, A, B, mesh, thin, holds, up: false, fade: 0 }; links.push(k);
      walks.push({ at(x, z) { if (!k.up) return -1e4; const px = x - A.x, pz = z - A.z, t = (px * ux + pz * uz) / len, s = Math.abs(-px * uz + pz * ux); return t < -.02 || t > 1.02 || s > W + .1 ? -1e4 : lerp(A.y, B.y, clamp(t)); } });
      return k;
    }
    const night = () => U.uNight.value > .45; let wheelOpen = true, wheelLeft = 0;
    const k12 = link(m1, m2), k23 = link(m2, m3), k34 = link(m3, m4), k3x = link(m3, garden, night), k45 = link(m4, m5), k56 = link(m5, m6), k6l = link(m6, loom, () => wheelOpen);
     
    const rime = new T.Mesh(paint(rough(ICO(1.05, 1), .25, 2.2, 31), snow), MAT.prop); rime.position.set(m2.x, m2.y + HEAD, m2.z); grp.add(rime);
    const tell = () => { const l = R5().l, c = mirrors.filter(isOn).length; return `${c} of 6 mirrors carry the light`; };
    for (const m of mirrors) stations.push({ id: 'mir_' + m.key, name: 'Ice mirror', x: m.x, z: m.z, y: m.y, r: 2, hidden: () => !open(), prompt: () => !ready(m) ? (m.job === 'salt' ? 'Melt the rime off the mirror (3 spring salt)' : 'Cast a new mirror (4 aurora glass, 2 starmetal)') : 'Turn the mirror one notch',
      use: () => { const l = R5().l;
        if (!ready(m)) { const [it, n, it2, n2] = m.job === 'salt' ? ['salt', 3] : ['aurora', 4, 'starmetal', 2]; if (have(it) < n || (it2 && have(it2) < n2)) { sfx('deny'); toast(m.job === 'salt' ? `The mirror is a ball of rime, and no pick will clean it without scratching the glass. Spring salt would melt it: 3 pieces, from the Hot spring. You have ${have('salt')}.` : `The stand is empty: the mirror fell long ago. A new one can be cast from 4 aurora glass and 2 starmetal bars. You have ${have('aurora')} and ${have('starmetal')}.`, 8000); return; } take(it, n); if (it2) take(it2, n2); l[m.job] = 1; Save.tick('big'); UI.bump(); sfx('build'); toast(m.job === 'salt' ? 'The salt bites and the rime slides off in one piece. The mirror is clear. Now turn it.' : 'You set the new mirror on its stand. Now turn it.', 5000); return; }
        const was = isOn(m) && facing(m); l[m.key] = (notch(m) + 1) % N; sfx('clink', 1.1 + notch(m) * .04, .6); Save.dirty = true; const f = facing(m);
        if (!isOn(m)) { toast(m.src ? 'It turns, but no light reaches this mirror yet. The one before it must be turned to face it.' : 'It turns.', 3500); return; }
        if (f && f !== was) { Save.tick('big'); sfx('fanfare'); shock(f.x, f.y + HEAD, f.z, 1.5); toast(f === loom ? 'The beam strikes the Loom.' + (R5().l.loom ? '' : ' Go and see.') : f === garden ? `The beam swings off the road, to a small island in the west. ${night() ? 'In the dark it is bright enough to walk on.' : 'By day it is a thread, too thin to hold you. At night it would be a bridge.'} The road itself needs this mirror turned back.` : `The beam finds the next mirror, and the light between them sets hard: a bridge you can walk on. ${tell()}.`, 8000); }
        else if (!f) toast('The beam swings out over empty sky. Keep turning until it finds the next mirror.', 3000); } });
     
    const WX = (m6.x + loom.x) / 2, WZ = (m6.z + loom.z) / 2, WY = (m6.y + loom.y) / 2 + 1, wyaw = angTo(m6, loom), wheel = new T.Group(); wheel.position.set(WX, WY, WZ); wheel.rotation.y = wyaw; grp.add(wheel);
    { const g = [TOR(4.6, .28, 6, 30)]; for (let i = 0; i < 9; i++) { const a = .9 + i * .6; g.push(move(new T.BoxGeometry(.5, 3.9, .16), Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0, 0, 0, a + 1.5708)); } const w = new T.Mesh(paint(merge(g), (v, c) => c.copy(deep).lerp(snow, clamp(Math.hypot(v.x, v.y) / 4.6) * .8), .12), MAT.prop); wheel.add(w); wheel.w = w; }
     
    const [LX, LY, LZ] = at(frostl7, 0, 2.5); { for (const s of [-1, 1]) { P.push(paint(move(CYL(.4, .7, 8.2, 7), LX + s * 3.4, LY + 4, LZ), iceCol(LY, 8))); colliders.push({ x: LX + s * 3.4, z: LZ, r: .7, y0: LY - 1, y1: LY + 9 }); } P.push(paint(move(new T.RoundedBoxGeometry(8, .5, .6, 1, .1), LX, LY + 8.2, LZ), ice), paint(move(new T.RoundedBoxGeometry(7.4, .3, .5, 1, .1), LX, LY + .25, LZ), stoneC)); for (let i = 0; i < 13; i++) P.push(paint(move(CYL(.02, .02, 7.7, 4), LX - 3 + i * .5, LY + 4.3, LZ), snow)); }
    const weave = [0, 1, 2].map(i => { const g = new T.PlaneGeometry(5.6, 1.3, 14, 1); const m = new T.Mesh(paint(g, (v, c) => c.set(['#bff5df', '#dfe9ff', '#ffe9f4'][i])), ribbonMat.clone()); m.position.set(LX, LY + 2.2 + i * 2, LZ); m.visible = false; grp.add(m); return m; });
    stations.push({ id: 'loom', name: 'The Loom', x: LX, z: LZ - 1.6, y: LY, r: 2.6, hidden: () => !open(), prompt: () => R5().l.loom ? 'Watch the Loom weave' : 'Look at the Loom', use: () => { const l = R5().l; if (l.loom) { toast('Light goes in as a beam and comes out as cloth. Where it pools on the ground, northlight crystal grows in fans.', 5000); return; }
      if (!(isOn(m6) && facing(m6) === loom)) { toast(`A frame as tall as a house, strung with ice threads, dark. It weaves only when the sky light reaches it, handed from mirror to mirror all the way from the Aurora ledge. ${tell()}.`, 9000); return; }
      l.loom = 1; S.stats.loom = 1; Save.tick('big'); sfx('fanfare'); shock(LX, LY + 4, LZ, 4); for (const nd of nodes) if (nd.type === 'northlight') { delete S.nodes[nd.id]; setNodeAlive(nd, true); nd.grow = 0; } toast('The threads take the light and the Loom begins to weave. Where the cloth of light touches the ground, northlight grows: fans of thin blades. It grows nowhere else. Your barge can come here (D-pad right).', 12000); } });
     
    { const [x, y, z] = at(frostlx, 1.8, 1.2); chest(x, y, z); const buds = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 1.6 + (i % 3) * .9, [bx, by, bz] = at(frostlx, Math.cos(a) * r, Math.sin(a) * r); P.push(paint(move(CYL(.03, .04, .7, 4), bx, by + .35, bz), C('#5f8f7a'))); const m = new T.Mesh(paint(merge([0, 1, 2, 3, 4].map(j => move(new T.SphereGeometry(.2, 6, 4), Math.cos(j * 1.257) * .2, 0, Math.sin(j * 1.257) * .2, 0, -j * 1.257, .7, 1, .25, .55))), C('#dfe9ff'), .9), MAT.prop); m.position.set(bx, by + .75, bz); grp.add(m); return m; });
      tick.push(() => { const n = clamp(U.uNight.value * 1.6); for (const b of buds) b.scale.set(.25 + .75 * n, 1.6 - n * .6, .25 + .75 * n); });
      stations.push({ id: 'ngarden', name: 'Night garden', x, z, y, r: 2, hidden: () => !open(), prompt: () => R5().l.cacheX ? 'Read Maren\'s page again' : 'Open the chest among the night flowers', use: () => { const l = R5().l; if (!l.cacheX) { l.cacheX = 1; give(S.stock, 'aurora', 6); give(S.stock, 'starmetal', 3); S.coin += 450; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('6 aurora glass, 3 starmetal bars, 450 coin and a page in Maren\'s hand: "The builders did not carry lamps. They carried the sky, mirror to mirror, and wove it. I sat here three nights watching the flowers open before I understood the mirrors could be turned."', 12000); } }); }
    NAMES.frostl2 = 'The Glass step. Its mirror is a ball of rime.'; NAMES.frostl3 = 'The Split. From here a mirror can face two ways.'; NAMES.frostlx = 'The Night garden.'; NAMES.frostl4 = 'Under the Spindle. Its mirror stands on the needle of ice overhead; light is the way up.'; NAMES.frostl4t = 'The Spindle.'; NAMES.frostl5 = 'The Blind step. The mirror stand is empty.'; NAMES.frostl6 = 'The Wheel. A ring of ice turns across the last leg, and the light only passes its gap.'; NAMES.frostl7 = 'The Loom.';
    ringAt(frostl3, -3.5, -2.5); ringAt(frostl5, 3, -2.5); ringAt(frostl7, -6, -5);
    let wT = 0; const q = V3();
    tick.push((t, dt) => { if (!S || !open()) return; const l = R5().l; rime.visible = !l.salt;
       
      if (state.play) wT += dt; const cyc = FROSTCFG.wheel[0] + FROSTCFG.wheel[1], ph = wT % cyc; wheelOpen = ph < FROSTCFG.wheel[0]; wheelLeft = FROSTCFG.wheel[0] - ph; wheel.w.rotation.z = -ph / cyc * 6.2832 + .35;
      for (const m of mirrors) { m.on = isOn(m); const yaw = yawOf(m); m.head.visible = ready(m); m.head.rotation.y += Math.atan2(Math.sin(yaw - m.head.rotation.y), Math.cos(yaw - m.head.rotation.y)) * Math.min(1, dt * 9); const f = m.on && facing(m); m.beam.visible = m.on;
        if (m.on) { m.beam.position.set(m.x, m.y + HEAD, m.z); if (f) { q.set(f.x, f.y + HEAD, f.z); m.beam.lookAt(q); m.beam.scale.set(1, 1, m.beam.position.distanceTo(q)); } else { m.beam.rotation.set(-.12, m.head.rotation.y, 0); m.beam.scale.set(1, 1, 26); } } }
      for (const k of links) { const lit = k.a.on && facing(k.a) === k.b, up = lit && (!k.holds || k.holds()); k.up = up; k.fade = lerp(k.fade, up ? 1 : 0, Math.min(1, dt * 5)); k.mesh.visible = k.fade > .03; k.thin.visible = lit && !up;
        let o = .72 + .2 * U.uNight.value; if (k === k6l && up && wheelLeft < 3.5) o *= .55 + .45 * Math.sin(t * 14); k.mesh.material.opacity = o * k.fade; }
      weave.forEach((m, i) => { m.visible = !!l.loom; if (m.visible) { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 1.3 + t * (1.2 + i * .3) + i) * .35); p.needsUpdate = true; } }); });
    return { mirrors, links, loom, garden, isOn, facing, notch, N, get wheelOpen() { return wheelOpen; }, set wheelT(v) { wT = v; } };
  })();

   
  const N = (() => {
    const walls = [], cocks = [], steamMat = basic('#ffffff', .5), puffs = [];
    const edge = (from, to, back = 1.1) => { const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d; let r = 0; while (r < from.R * 1.4 && from.local(ux * (r + .25), uz * (r + .25)) > -100) r += .25; r = Math.max(0, r - back); return V3(from.x + ux * r, from.y + from.local(ux * r, uz * r), from.z + uz * r); };
    const puff = (x, y, z, n = 4, sp = 1) => { for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(.22, 6, 5), steamMat); m.visible = false; grp.add(m); puffs.push({ m, x, y, z, o: i / n, sp, on: () => true }); } return puffs.slice(-n); };
     
    function wall(key, A, B, w, top, name) {
      const d = B.clone().sub(A), len = d.length(); d.normalize(); const dh = V3(d.x, 0, d.z); if (dh.length() < .05) dh.set(0, 0, -1); dh.normalize(); const s = V3(-dh.z, 0, dh.x), n = V3(0, 1, 0).addScaledVector(d, -d.y).normalize().lerp(dh.clone().multiplyScalar(-1), d.y > .97 ? 1 : 0).normalize();
      const g = [move(rough(new T.BoxGeometry(w * 2 + 1.4, len + 1.2, .9, 7, 10, 2), .09, .7, key.length * 7), 0, len / 2, -.5)]; for (let i = 0; i < 7; i++) { const u = -w - .3 + (i + .5) * (2 * w + .6) / 7; g.push(move(CYL(.2 + (i % 3) * .07, .32 + (i % 2) * .1, len + .6 + (i % 3) * .5, 6), u, len / 2 - .2, -.12 - (i % 2) * .08)); }
      for (let i = 0; i < 6; i++) g.push(move(new T.ConeGeometry(.16, 1.1 + (i % 3) * .5, 5), -w + i * (2 * w / 5), -.9 - (i % 2) * .3, -.4, Math.PI));
      const m = new T.Mesh(paint(merge(g), (v, c) => c.copy(deep).lerp(snow, clamp(v.y / len) * .75 + .1 * Math.sin(v.x * 5)), .06), MAT.prop); m.matrixAutoUpdate = false; m.matrix.makeBasis(s, d, n).setPosition(A); m.castShadow = m.receiveShadow = true; grp.add(m); m.frustumCulled = false;
      const W = { key, A, B, w, top, len, d, dh, s, n, name, shelves: [], blow: null, pos: (t, u, out = .32) => A.clone().addScaledVector(d, t).addScaledVector(s, u).addScaledVector(n, out) };
      walls.push(W);
      stations.push({ id: 'ice_' + key, name: name || 'Frozen fall', x: A.x, z: A.z, y: A.y, r: 2.2, hidden: () => !open() || !!state.frostMove, prompt: () => 'Climb the ice with your pick', use: () => grab(W, .2, 0) });
      if (top) stations.push({ id: 'iced_' + key, name: name || 'Frozen fall', x: B.x + dh.x * .9, z: B.z + dh.z * .9, y: B.y, r: 1.8, hidden: () => !open() || !!state.frostMove, prompt: () => 'Climb down the ice', use: () => grab(W, len - .3, 0) });
      return W;
    }
     
    function cock(key, W, tf, u) { const p = W.pos(tf * W.len, u, .22), g = new T.Group(); g.position.copy(p); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(W.s, W.d, W.n)); grp.add(g);
      g.add(new T.Mesh(paint(merge([move(CYL(.16, .16, .5, 8), 0, 0, 0, 1.5708), move(CYL(.1, .1, 1.5, 6), 0, -.75, -.1), move(CYL(.1, .1, 1.5, 6), 0, .75, -.1)]), dark), MAT.prop));
      const wheelM = new T.Mesh(paint(merge([TOR(.34, .05, 6, 14), move(new T.BoxGeometry(.66, .06, .05), 0, 0, 0), move(new T.BoxGeometry(.06, .66, .05), 0, 0, 0)]), brass, .2), MAT.prop); wheelM.position.z = .3; g.add(wheelM);
      const lever = new T.Mesh(paint(move(new T.BoxGeometry(.09, .7, .09), 0, .35, 0), brass, .3), MAT.prop); lever.position.set(.45, 0, .2); g.add(lever);
      const c = { key, W, t: tf * W.len, u, p, wheelM, lever, puffs: puff(p.x + W.n.x * .4, p.y + .3, p.z + W.n.z * .4, 3, 1.3) }; for (const q of c.puffs) q.on = () => !!R5().n[key]; cocks.push(c);
      stations.push({ id: 'cock_' + key, name: 'Steam cock', x: p.x, z: p.z, y: p.y, r: 1.5, hidden: () => !(state.frostMove && state.frostMove.wall === W), prompt: () => R5().n[key] ? 'The cock is open' : 'Turn the steam cock', use: () => { const n = R5().n; if (n[key]) return; n[key] = 1; Save.tick('big'); sfx('build'); sfx('clink', .7); shock(p.x, p.y, p.z, 1.2); const k = opened(); toast(`The wheel breaks free of the ice and turns. Steam bangs up the old pipe. ${k} of 6 cocks open.${k === 6 ? ' The whole pipe is live, all the way to the Cauldron: go and turn the great wheel.' : ''}`, 7000); if (k === 6) sfx('fanfare'); } });
      return c; }
    const opened = () => ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'].filter(k => R5().n[k]).length;
    const shelf = (W, tf, u) => { const p = W.pos(tf * W.len, u, .5); P.push(paint(move(rough(new T.BoxGeometry(1.7, .3, 1.0, 3, 1, 2), .1, 1.5, 9), p.x, p.y - .55, p.z, 0, Math.atan2(W.dh.x, W.dh.z), 0), stoneC)); const sp = puff(p.x, p.y - .3, p.z, 3, .9); W.shelves.push({ t: tf * W.len, u }); return sp; };
     
    const up = (isl, lx, lz, h, lean = .6, ang = 0) => { const [x, y, z] = at(isl, lx, lz); return [V3(x, y - .2, z), V3(x + Math.sin(ang) * lean, y + h, z + Math.cos(ang) * lean)]; };
    const w1 = wall('w1', edge(frost3, frostn2), edge(frostn2, frost3), 1.7, true, 'The First step'), w2 = wall('w2', edge(frostn2, frostn3), edge(frostn3, frostn2), 2.6, true, 'Frozen fall');
    const w3 = wall('w3', ...up(frostn3, 2.5, -2.5, 6.4, .5, 2.4), 3.2, false, 'The Organ'), w4 = wall('w4', edge(frostn4, frostn5), edge(frostn5, frostn4), 3.6, true, 'The Blue shelf');
    const w5 = wall('w5', ...up(frostn5, -1.5, -2, 6.6, .8, 1), 1.6, false, 'A serac'), w6 = wall('w6', edge(frostn6, frostn7), edge(frostn7, frostn6), 2.4, true, 'The Blowhole');
    cock('k1', w1, .55, 0); cock('k2', w2, .5, 2.0); cock('k3', w3, .8, -2.6); cock('k4', w4, .62, -3.0); cock('k5', w5, .82, .9); cock('k6', w6, .56, 0);
    shelf(w4, .45, 1.2); shelf(w2, .6, -1.8); shelf(w3, .35, 2.2);
     
    for (let i = 0; i < 5; i++) { const [x, y, z] = at(frostn3, 2.5 + Math.cos(i * 1.3) * (2 + i * .4), -2.5 + Math.sin(i * 1.3) * (2 + i * .3)); if (y < frostn3.y - 50) continue; const h = 3 + (i * 1.7) % 3.4; P.push(paint(move(CYL(.3, .45, h, 7), x, y + h / 2 - .2, z), iceCol(y, h))); colliders.push({ x, z, r: .45, y0: y - 1, y1: y + h }); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + .5, [x, y, z] = at(frostn5, Math.cos(a) * 4.6, Math.sin(a) * 4.6); if (y < frostn5.y - 50) continue; const h = 2.5 + (i * 2.3) % 3; P.push(paint(move(rough(new T.ConeGeometry(.9, h, 6), .15, 1.2, i), x, y + h / 2 - .2, z, .12 * Math.sin(i), 0, .12 * Math.cos(i)), iceCol(y, h))); colliders.push({ x, z, r: .7, y0: y - 1, y1: y + h * .6 }); }
     
    { const p = w4.pos(.3 * w4.len, 3.1, .2); P.push(paint(move(new T.RoundedBoxGeometry(.7, .8, .4, 1, .08), p.x, p.y, p.z, 0, Math.atan2(w4.dh.x, w4.dh.z), 0), C('#b5523f')), paint(move(rough(ICO(.75, 1), .15, 2, 5), p.x, p.y, p.z, 0, 0, 0, 1, 1.1, .5), ice));
      stations.push({ id: 'icepack', name: 'Something in the ice', x: p.x, z: p.z, y: p.y, r: 1.5, hidden: () => !(state.frostMove && state.frostMove.wall === w4), prompt: () => R5().n.pack ? 'An empty hollow in the ice' : 'Chip the old pack out of the ice', use: () => { const n = R5().n; if (n.pack) return; n.pack = 1; give(S.stock, 'starmetal', 4); give(S.stock, 'glacier', 6); give(S.stock, 'gear', 4); S.coin += 400; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('A climber\'s pack, frozen in for years: 4 starmetal bars, 6 glacier ice, 4 old gears and 400 coin, sent home to your stockpile.', 7500); } }); }
     
    { const p = w6.pos(.56 * w6.len, 0, .1); w6.blow = { t0: .4 * w6.len, t1: .72 * w6.len, on: false, warn: false }; w6.blowPuffs = Array.from({ length: 10 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.4, 6, 5), steamMat); m.visible = false; grp.add(m); return { m, o: i / 10, u: (i % 5 - 2) * .9 }; }); P.push(paint(move(TOR(.7, .16, 6, 14), p.x, p.y, p.z, 0, Math.atan2(w6.dh.x, w6.dh.z), 0), dark)); }
     
    { const pts = [V3(...at(frost3, 2, -3)), w1.pos(0, -w1.w - .5, .1), w1.pos(w1.len, -w1.w - .5, .1), w2.pos(0, w2.w + .5, .1), w2.pos(w2.len, w2.w + .5, .1), V3(...at(frostn3, 0, -4)), V3(...at(frostn4, 0, 3)), w4.pos(0, -w4.w - .5, .1), w4.pos(w4.len, -w4.w - .5, .1), V3(...at(frostn5, 0, -5)), V3(...at(frostn6, 0, 3)), w6.pos(0, w6.w + .5, .1), w6.pos(w6.len, w6.w + .5, .1), V3(...at(frostn7, 0, 5))];
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = a.distanceTo(b); if ([4, 5, 8, 9].includes(i) && d > 14) continue; const g = CYL(.11, .11, d, 6); g.applyMatrix4(new T.Matrix4().lookAt(a, b, V3(0, 1, 0)).multiply(new T.Matrix4().makeRotationX(1.5708))); P.push(paint(move(g, (a.x + b.x) / 2, (a.y + b.y) / 2 + .1, (a.z + b.z) / 2), dark)); } }
     
    const [CX, CY, CZ] = at(frostn7, 0, 0); const lake = new T.Mesh(paint(CYL(4.6, 4.8, .3, 26), (v, c) => c.copy(snow).lerp(ice, clamp(Math.hypot(v.x, v.z) / 4.6))), MAT.prop), pool = new T.Mesh(paint(CYL(4.6, 4.8, .24, 26), (v, c) => c.set('#2f9aa0').lerp(C('#bff4ee'), clamp(1 - Math.hypot(v.x, v.z) / 4.4) * .8), .3), MAT.prop);
    { lake.position.set(CX, CY + .05, CZ); pool.position.set(CX, CY + .02, CZ); grp.add(lake, pool); for (let i = 0; i < 16; i++) { const a = i * .3927; P.push(paint(move(rough(ICO(.6 + (i % 3) * .15, 1), .25, 1.6, 40 + i), CX + Math.cos(a) * 5.1, CY + .15, CZ + Math.sin(a) * 5.1, 0, a, 0, 1, .7, 1), stoneC)); }
      const [x, y, z] = at(frostn7, 6.3, 2.2); P.push(paint(move(CYL(.5, .7, .9, 8), x, y + .4, z), dark)); const gw = new T.Mesh(paint(merge([TOR(.95, .09, 6, 18), move(new T.BoxGeometry(1.9, .1, .08), 0, 0, 0), move(new T.BoxGeometry(.1, 1.9, .08), 0, 0, 0), move(new T.BoxGeometry(1.9, .1, .08), 0, 0, 0, 0, 0, .785), move(new T.BoxGeometry(.1, 1.9, .08), 0, 0, 0, 0, 0, .785)]), brass, .2), MAT.prop); gw.position.set(x, y + 1.05, z); gw.rotation.x = 1.5708; grp.add(gw); colliders.push({ x, z, r: .8, y0: y - 1, y1: y + 1.2 });
      const big = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.7, 7, 6), steamMat); m.visible = false; grp.add(m); return { m, o: i / 9, a: i * 2.4, r: (i % 3) * 1.3 }; });
      tick.push((t, dt) => { if (!S) return; const on = !!R5().n.boil; lake.visible = !on; pool.visible = on; if (on) gw.rotation.z = t * .4; for (const b of big) { b.m.visible = on && open(); if (!on) continue; const f = (t * .22 + b.o) % 1; b.m.position.set(CX + Math.cos(b.a) * b.r, CY + .4 + f * 6, CZ + Math.sin(b.a) * b.r); b.m.scale.setScalar(.6 + f * 1.6); } });
      stations.push({ id: 'cauldron', name: 'The great wheel', x, z, y, r: 2.2, hidden: () => !open(), prompt: () => R5().n.boil ? 'Warm your hands at the Cauldron' : 'Turn the great wheel', use: () => { const n = R5().n, k = opened(); if (n.boil) { cold.w = 1; toast('The Cauldron steams quietly. Geyserite keeps building on its rim, knob upon knob.', 4500); return; }
        if (k < 6) { const left = [['k1', 'the First step'], ['k2', 'the second fall'], ['k3', 'the Organ'], ['k4', 'the Blue shelf'], ['k5', 'a serac'], ['k6', 'the Blowhole']].filter(([q]) => !n[q]).map(a => a[1]); sfx('deny'); toast(`The wheel will not move: the pipe behind it is cold. Steam from the Hot spring has to come all the way up, and ${6 - k} of the six cocks on the ice are still frozen shut: ${left.join(', ')}. They sit out on the faces, where only a climber can reach.`, 11000); return; }
        n.boil = 1; S.stats.boil = 1; Save.tick('big'); sfx('fanfare'); shock(CX, CY + 1, CZ, 4); for (const nd of nodes) if (nd.type === 'geyserite') { delete S.nodes[nd.id]; setNodeAlive(nd, true); nd.grow = 0; } toast('The wheel turns, the pipe roars, and the ice on the Cauldron cracks from side to side and goes under. Where hot water laps the cold rim, geyserite grows: pale stacks of knobs. It grows nowhere else. Your barge can come here (D-pad right).', 12000); } }); }
     
    { const [x, y, z] = at(frostnx, .6, .4); chest(x, y, z, 1.1); P.push(paint(move(new T.ConeGeometry(1.2, 1.5, 4, 1, true), x - 1.6, y + .75, z + .8, 0, .5, 0), C('#b5523f')));
      const a = w5.pos(w5.len * .95, 0, .3), b = V3(a.x + (x - a.x) * .35, a.y - 7, a.z + (z - a.z) * .35), d = a.distanceTo(b), g = CYL(.03, .03, d, 4); g.applyMatrix4(new T.Matrix4().lookAt(a, b, V3(0, 1, 0)).multiply(new T.Matrix4().makeRotationX(1.5708))); P.push(paint(move(g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), C('#e0b483')));
      stations.push({ id: 'crest_n', name: 'Climber\'s rest', x, z, y, r: 2, hidden: () => !open(), prompt: () => R5().n.cacheX ? 'Read Maren\'s page again' : 'Open the chest by the old tent', use: () => { const n = R5().n; if (!n.cacheX) { n.cacheX = 1; give(S.stock, 'frostwool', 10); give(S.stock, 'sunstone', 5); S.coin += 350; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('10 frostwool, 5 sunstone, 350 coin and a page in Maren\'s hand: "Ice is honest. It holds exactly as long as your hands do. Rest where the steam comes out, and never climb past a shelf you could have stopped on."', 11000); } }); }
    NAMES.frostn2 = 'The First step. The old steam pipe runs on up the ice.'; NAMES.frostn3 = 'The Organ. Pipes of ice, and a steam cock high on the face.'; NAMES.frostn4 = 'The Blue shelf. The fall above is long: rest on the steam shelf on the way.'; NAMES.frostn5 = 'The Seracs. A rope hangs off the tallest one, toward the west.'; NAMES.frostn6 = 'The Blowhole. Steam bursts across the ice on a steady beat.'; NAMES.frostn7 = 'The Cauldron. A crater lake, frozen solid.'; NAMES.frostnx = 'Climber\'s rest.';
    ringAt(frostn3, -3, 2.5); ringAt(frostn5, 3.5, 2.5); ringAt(frostn7, -7, 5);
     
    const gripMax = () => FROSTCFG.grip + FROSTCFG.gripWarm * Math.min(4, ST.warm) * (ST.iceClaws ? 2 : 1); let wasHeld = false, told = 0;
    function grab(W, t, u) { state.frostMove = { kind: 'climb', wall: W, t, u, g: 1, a: 0 }; hero.vel.set(0, 0, 0); hero.glide = 0; wasHeld = true; sfx('pick', .8); if (!S.seen.iceClimb) { S.seen.iceClimb = 1; Save.dirty = true; toast(state.pad ? 'Your pick bites the ice. Stick up and down to climb, left and right to cross the face. Your grip runs out (the bar): steam shelves give it back. A lets go.' : 'Your pick bites the ice. W and S to climb, A and D to cross the face. Your grip runs out (the bar): steam shelves give it back. Space lets go.', 10000); } }
    function off(z, push, why) { const W = z.wall; state.frostMove = null; hero.mine = 0; hero.vel.set(W.n.x * push, push > 2 ? 2.5 : 0, W.n.z * push); airJumps = 0; coyote = 0; jumpBuf = 0; jumpHeld = true; if (why) toast(why, 5500); }
    moves.climb = (z, dt, held, mx, mz) => { const W = z.wall, p = hero.pos, pressed = held && !wasHeld; wasHeld = held; hero.grounded = false; hero.glide = 0; hero.wantGlide = false;
      const mv = Math.hypot(mx, mz); z.t = clamp(z.t - mz * FROSTCFG.climbUp * dt, 0, W.len); z.u = clamp(z.u + mx * FROSTCFG.climbSide * dt, -W.w, W.w); z.a += mv * dt * 1.6; hero.mine = mv > .1 ? 1 : 0; hero.swing = z.a % 1; if (mv > .1 && ((z.a % 1) < mv * dt * 1.6)) sfx('pick', 1.2, .35);
      p.copy(W.pos(z.t, z.u)); p.y -= .9; hero.vel.set(0, 0, 0); hero.yaw = Math.atan2(W.dh.x, W.dh.z);
      const onShelf = W.shelves.some(s => Math.abs(s.t - z.t) < .9 && Math.abs(s.u - z.u) < 1); z.g = clamp(z.g + (onShelf ? dt / 1.2 : -dt / gripMax())); if (onShelf) cold.w = Math.min(1, cold.w + dt * .4);
      if (W.blow && W.blow.on && z.t > W.blow.t0 && z.t < W.blow.t1) return off(z, 6, 'The Blowhole throws you off the ice. It blows on a steady beat: cross its ring while it is quiet.');
      if (z.g <= 0) return off(z, 1.5, 'Your hands go numb and you come off the ice. Steam shelves on the way give your grip back.');
      if (pressed) return off(z, 4.5);
      if (z.t >= W.len - .02 && W.top) { state.frostMove = null; hero.mine = 0; p.set(W.B.x + W.dh.x * .9, 0, W.B.z + W.dh.z * .9); p.y = groundAt(p.x, p.z, W.B.y + 2); hero.grounded = true; safe.copy(p); sfx('drop', .8); return; }
      if (z.t <= .02 && mz > .4) { state.frostMove = null; hero.mine = 0; p.copy(W.A); p.y = groundAt(p.x, p.z, W.A.y + 2); if (p.y < -1e3) p.y = W.A.y; hero.grounded = true; return; }
      hudBar('Grip', z.g); hudOn = 2; };
     
    tick.push((t, dt) => { if (!S || !open()) return;
      for (const q of puffs) { const on = q.on(); q.m.visible = on; if (!on) continue; const f = (t * .5 * q.sp + q.o) % 1; q.m.position.set(q.x + Math.sin(t + q.o * 9) * .15, q.y + f * 1.8, q.z); q.m.scale.setScalar(.5 + f * 1.3); }
      for (const c of cocks) { const o = !!R5().n[c.key]; c.lever.rotation.z = lerp(c.lever.rotation.z, o ? 0 : -1.5708, .1); c.wheelM.rotation.z = lerp(c.wheelM.rotation.z, o ? 3.14 : 0, .05); }
      if (state.play) { const b = w6.blow, cyc = FROSTCFG.blow[0] + FROSTCFG.blow[1], ph = now % cyc; const was = b.on; b.on = ph < FROSTCFG.blow[0]; b.warn = ph > cyc - 1.2; if (b.on && !was && Math.hypot(hero.pos.x - w6.A.x, hero.pos.z - w6.A.z) < 30) sfx('zip', .5, .5);
        for (const q of w6.blowPuffs) { q.m.visible = b.on || b.warn; if (!q.m.visible) continue; const f = (t * (b.on ? 1.6 : .6) + q.o) % 1, c = w6.pos((b.t0 + b.t1) / 2, q.u, .2 + f * (b.on ? 4.5 : .8)); q.m.position.copy(c); q.m.scale.setScalar(b.on ? .8 + f * 1.6 : .4); } }
      if (ST.iceClaws && state.play && !state.frostMove && !hero.grounded && !state.zip && !state.launch && hero.vel.y < 3) for (const W of walls) { const r = hero.pos.clone().sub(W.A), tt = r.dot(W.d), uu = r.dot(W.s), nn = r.dot(W.n); if (tt > .6 && tt < W.len - .3 && Math.abs(uu) < W.w && nn > -.4 && nn < 1.1) { grab(W, tt, uu); break; } } });
    return { walls, cocks, opened, grab, gripMax };
  })();

   
  const Wh = (() => {
    const HALF = 1.3, isles = [frostw2, frostw3, frostw4, frostw5, frostw6, frostw7], paths = [], iceMat = MAT.prop;
    const gnd = (x, z) => { let b = -1e4; for (const i of isles.concat([frostwx])) { if (Math.hypot(x - i.x, z - i.z) > i.R * 1.3) continue; const h = i.at(x, z); if (h > b) b = h; } return b; };
     
    function mkPath(anchors, opt = {}) {
      const pts = anchors.map(a => V3(a[0], a[1] ?? gnd(a[0], a[2]) + .14, a[2])), curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), fine = [], n = (pts.length - 1) * 60;
      let len = 0, prev = null; for (let i = 0; i <= n; i++) { const t = i / n, p = curve.getPoint(t), seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))); if (prev) len += p.distanceTo(prev); fine.push({ p, len, tag: anchors[seg][3] }); prev = p; }
      const S_ = [], L = Math.floor(len); let j = 0; for (let s = 0; s <= L; s++) { while (j < fine.length - 2 && fine[j + 1].len < s) j++; const a = fine[j], b = fine[j + 1], f = clamp((s - a.len) / Math.max(1e-6, b.len - a.len)), p = a.p.clone().lerp(b.p, f), tag = a.tag; if (tag === 'i') { const g = gnd(p.x, p.z); if (g > -1e3) p.y = g + .14; } S_.push({ p, tag }); }
      for (let i = 0; i < S_.length; i++) { const a = S_[Math.max(0, i - 1)].p, b = S_[Math.min(S_.length - 1, i + 1)].p, tan = b.clone().sub(a).normalize(), side = V3(-tan.z, 0, tan.x).normalize(); S_[i].tan = tan; S_[i].side = side; }
      for (let i = 0; i < S_.length; i++) { const a = S_[Math.max(0, i - 2)].tan, b = S_[Math.min(S_.length - 1, i + 2)].tan; S_[i].curv = b.clone().sub(a).dot(S_[i].side) / 4; }
      for (let k = 0; k < 3; k++) for (let i = 1; i < S_.length - 1; i++) S_[i].curv = (S_[i - 1].curv + S_[i].curv * 2 + S_[i + 1].curv) / 4;
      const path = { S: S_, len: L, blocks: [], gap: null, arches: [], ...opt }; paths.push(path); return path;
    }
    const sample = (path, s, u, out) => { const i = clamp(Math.floor(s), 0, path.len - 1), f = clamp(s - i), a = path.S[i], b = path.S[i + 1]; out.copy(a.p).lerp(b.p, f).addScaledVector(a.side, u); return a; };
     
    const dirs = isles.slice(0, -1).map((a, i) => { const b = isles[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z); return [(b.x - a.x) / d, (b.z - a.z) / d, d]; });
    const A = []; const lat = (a, b, f, o, tag, sag = .4) => { const d = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / d, uz = (b[2] - a[2]) / d; return [lerp(a[0], b[0], f) - uz * o, lerp(a[1], b[1], f) - sag, lerp(a[2], b[2], f) + ux * o, tag]; };
    const rim = (isl, ux, uz, k) => { const x = isl.x + ux * isl.R * k, z = isl.z + uz * isl.R * k; return [x, gnd(x, z) + .14, z]; };
    A.push([frostw2.x - dirs[0][0] * 2.5, null, frostw2.z - dirs[0][1] * 2.5, 'i']);
    const OFF = [[[.5, 4]], [[.25, 8], [.5, -8], [.75, 7]], [[.3, -5]], [[.3, 7], [.65, -7]], [[.25, -8], [.5, 6], [.78, -4]]];
    for (let k = 0; k < 5; k++) { const a = isles[k], b = isles[k + 1], [ux, uz] = dirs[k], x0 = rim(a, ux, uz, .72), x1 = rim(b, -ux, -uz, .72); A.push([...x0, 'c' + k]); for (const [f, o] of OFF[k]) A.push(lat(x0, x1, f, o, 'c' + k)); A.push([...x1, 'i']); if (k < 4) { const [vx, vz] = dirs[k + 1]; A.push([b.x + (vx - ux) * .5, null, b.z + (vz - uz) * .5, 'i']); } }
    const END = [frostw7.x - dirs[4][0] * 1.5, null, frostw7.z - dirs[4][1] * 1.5, 'i']; A.push(END);
    const main = mkPath(A, { main: true });
    const secStart = k => main.S.findIndex(q => q.tag === 'c' + k), secEnd = k => { let i = secStart(k); while (i < main.len && main.S[i].tag === 'c' + k) i++; return i; };
     
    { const a = secStart(2), b = secEnd(2); main.gap = [Math.round(lerp(a, b, .58)), Math.round(lerp(a, b, .58)) + 8]; }
    { const a = secStart(3), b = secEnd(3); for (const [f, u] of [[.25, -.7], [.42, .7], [.58, -.6], [.74, .7], [.88, 0]]) main.blocks.push({ s: Math.round(lerp(a, b, f)), u, hit: 0 }); const c = secStart(4), d = secEnd(4); for (const [f, u] of [[.3, .7], [.52, -.7], [.72, .5]]) main.blocks.push({ s: Math.round(lerp(c, d, f)), u, hit: 0 }); }
     
    const side = (() => { const a = frostw5, b = frostwx, d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, x0 = rim(a, ux, uz, .7), x1 = rim(b, -ux, -uz, .7); return mkPath([[a.x + ux * 2.5, null, a.z + uz * 2.5, 'i'], [...x0, 'c9'], lat(x0, x1, .5, 4, 'c9'), [...x1, 'i'], [b.x - ux * .5, null, b.z - uz * .5, 'i']], {}); })();
     
    const prof = [[-1.75, .6], [-1.35, .22], [-.7, 0], [.7, 0], [1.35, .22], [1.75, .6]], q = V3(), q2 = V3();
    for (const path of paths) { const pos = [], col = [], c = new T.Color();
      for (let i = 0; i < path.len; i++) { const a = path.S[i], b = path.S[i + 1], air = a.tag !== 'i'; if (path.gap && i >= path.gap[0] && i < path.gap[1]) continue;
        for (let j = 0; j < 5; j++) { const [u0, h0] = prof[j], [u1, h1] = prof[j + 1], k = air ? 1 : .35, v = [[a, u0, h0], [b, u0, h0], [b, u1, h1], [a, u0, h0], [b, u1, h1], [a, u1, h1]];
          for (const [s_, u, h] of v) { pos.push(s_.p.x + s_.side.x * u, s_.p.y + h * k - .06, s_.p.z + s_.side.z * u); c.copy(j === 2 ? (i % 4 < 2 ? snow : ice) : deep).lerp(snow, j === 2 ? 0 : .35); col.push(c.r, c.g, c.b); } } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.receiveShadow = true; grp.add(m);
      for (let i = 3; i < path.len - 2; i++) { const a = path.S[i]; if (a.tag === 'i') continue; if (path.gap && i >= path.gap[0] - 1 && i <= path.gap[1]) continue;
        if (i % 7 === 3) { const g2 = new T.TorusGeometry(2.7, .17, 6, 14, Math.PI); g2.applyMatrix4(new T.Matrix4().makeBasis(a.side, V3(0, 1, 0), a.tan)); P.push(paint(move(g2, a.p.x, a.p.y - .2, a.p.z), bone)); path.arches.push(i); }
        if (i % 3 === 0) P.push(paint(move(rough(ICO(.55, 1), .2, 1.5, i), a.p.x, a.p.y - .75, a.p.z, 0, 0, 0, 1, .7, 1), bone)); }
      for (const b of path.blocks) { sample(path, b.s, b.u, q); b.m = new T.Mesh(paint(rough(new T.BoxGeometry(.9, .8, .9, 2, 2, 2), .2, 1.5, b.s), iceCol(-.4, .8), .05), MAT.prop); b.m.position.copy(q); b.m.position.y += .3; b.m.rotation.y = b.s; grp.add(b.m); }
      if (path.gap) { const a = path.S[path.gap[0] - 1]; for (const s of [-1, 1]) P.push(paint(move(new T.ConeGeometry(.3, 1.6, 4), a.p.x + a.side.x * s * 2, a.p.y + .9, a.p.z + a.side.z * s * 2), brass)); } }
     
    const [JX, JY, JZ] = [END[0], gnd(END[0], END[2]), END[2]], ju = V3(dirs[4][0], 0, dirs[4][1]), js = V3(-ju.z, 0, ju.x), yawJ = Math.atan2(ju.x, ju.z);
    { const teeth = []; for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -8 + i * 1.75, w = 1.1 + (z + 9) / 13 * 1.5; teeth.push(move(new T.ConeGeometry(.3, 1.2, 5), sd * w, 4.45, z, 3.1416, 0, 0), move(new T.ConeGeometry(.28, 1.05, 5), sd * (3.5 + (z + 8) * .08), 1.55, z, 0, 0, 0)); }
      const sk = merge([move(new T.SphereGeometry(4.4, 56, 34), 0, 3.6, 7.2, 0, 0, 0, 1.1, .8, 1.1), move(new T.CylinderGeometry(.55, 3, 13.5, 8), 0, 5.5, -2.6, -1.5708, 0, 0, 1, 1, .32), move(new T.CylinderGeometry(.3, 1.5, 9, 6), 0, 6.3, -.5, -1.5708, 0, 0, 1, 1, .5),
        ...[-1, 1].map(sd => move(new T.CylinderGeometry(.32, .8, 13.5, 6), sd * 3.75, .75, -1.6, -1.5708, sd * .075, 0, 1, 1, .8)), ...[-1, 1].map(sd => move(new T.SphereGeometry(1, 8, 6), sd * 4.1, 3.9, 5, 0, 0, 0, .6, 1, 1.2)), ...[-1, 1].map(sd => move(new T.CylinderGeometry(.7, .8, 4.4, 6), sd * 4.1, 2.4, 5.4, .25, 0, 0)), ...teeth]);
      P.push(paint(move(sk, JX, JY, JZ, 0, yawJ, 0), (v, c) => { const lx = (v.x - JX) * js.x + (v.z - JZ) * js.z, lz = (v.x - JX) * ju.x + (v.z - JZ) * ju.z; const ly = v.y - JY, eye = Math.abs(Math.abs(lx) - 4.2) < .75 && Math.abs(lz - 5) < 1.25 && ly > 3 && ly < 4.9;
        if (eye) return c.copy(dark); const w = .5 + .5 * noise(v.x * .55, v.y * .55, v.z * .55), dome = lz > 3.2 && ly > 2.2;
        c.copy(bone).lerp(boneOld, clamp(w * 1.6 - .2) * .8 + (dome ? clamp((lz - 9) / 4) * .35 : 0) + clamp((2.6 - ly) / 2) * .5);
         
        if (dome) { const band = (d, wd) => clamp(1 - Math.abs(d) / wd), k = Math.max(band(lx, .5), band(lz - 5.6 - Math.abs(lx) * .25, .5), band(lz - 8.3 + Math.abs(lx) * .2, .5), lz > 9.4 ? band(Math.sin(ly * 2.4), .45) * .8 : 0); c.multiplyScalar(1 - .5 * k * k * (3 - 2 * k)); }
        c.multiplyScalar(.74 + .26 * clamp(ly / 6)); }));
      colliders.push({ x: JX + ju.x * 7, z: JZ + ju.z * 7, r: 4, y0: JY - 1, y1: JY + 8 }); }
    const plug = new T.Mesh(paint(rough(new T.BoxGeometry(4.6, 3.6, 2.2, 4, 3, 2), .12, .9, 3), iceCol(-1.8, 3.6), .08), MAT.prop); plug.position.set(JX + ju.x * 1.2, JY + 1.6, JZ + ju.z * 1.2); plug.rotation.y = yawJ; grp.add(plug); const plugCol = { x: plug.position.x, z: plug.position.z, r: 2, y0: JY - 1, y1: JY + 4 }; colliders.push(plugCol);
    const shards = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(paint(new T.TetrahedronGeometry(.4 + (i % 3) * .15), ice), MAT.prop); m.visible = false; grp.add(m); return { m, v: V3() }; }); let burst = 9;
    stations.push({ id: 'jaw', name: 'The Jaw', x: JX - ju.x * 3.5 + js.x * 3, z: JZ - ju.z * 3.5 + js.z * 3, y: JY, r: 2.6, hidden: () => !open(), prompt: () => R5().w.jaw ? 'Look into the Jaw' : 'Look at the ice in the Jaw', use: () => toast(R5().w.jaw ? 'The mouth stands open. Spiral ivory grows along the old jaw, twisted like a shell.' : 'The skull of the greatest whale of all, its mouth packed solid with old ice. No pick will shift that. The chute runs straight into it: something coming down the whole road at full speed might. Four clean chutes in one ride, and fewer each time it cracks.', 9000) });
     
    { const [x, y, z] = at(frostwx, 0, 0); for (let i = 0; i < 4; i++) P.push(paint(move(new T.TorusGeometry(1.2 - i * .12, .08, 5, 10, Math.PI), x - 1.5 + i * .8, y - .1, z + 1, 0, 1.5708, 0, 1, 1.2, 1), bone)); P.push(paint(move(new T.SphereGeometry(.8, 10, 7), x + 2, y + .5, z + 1, 0, 0, 0, 1.3, .8, 1), bone)); chest(x - .5, y, z - 1.6, .2);
      stations.push({ id: 'calf', name: 'The Calf', x: x - .5, z: z - 1.6, y, r: 2, hidden: () => !open(), prompt: () => R5().w.cacheX ? 'Read Maren\'s page again' : 'Open the chest beside the small bones', use: () => { const w = R5().w; if (!w.cacheX) { w.cacheX = 1; give(S.stock, 'pearl', 8); give(S.stock, 'starmetal', 3); S.coin += 500; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('8 ice pearls, 3 starmetal bars, 500 coin and a page in Maren\'s hand: "They came this way every year, the whole pod, sliding the ice their grandmothers polished. The little one turned off too early. I sat with it a while."', 11000); } }); }
     
    const mouth = (path, s, name) => { sample(path, s, 0, q); const x = q.x, y = q.y, z = q.z; stations.push({ id: 'chute_' + paths.indexOf(path) + '_' + s, name, x, z, y, r: 1.9, hidden: () => !open() || !!state.frostMove, prompt: () => 'Slide the chute', use: () => start(path, s) }); for (const sd of [-1, 1]) { const a = path.S[s]; P.push(paint(move(new T.ConeGeometry(.22, 1.5, 5), x + a.side.x * sd * 1.9, y + .7, z + a.side.z * sd * 1.9), bone)); } };
    mouth(main, 1, 'The Run head'); for (let k = 1; k < 5; k++) mouth(main, secStart(k) - 5, 'Chute mouth'); mouth(side, 1, 'A narrow side chute');
     
    { const mk = (isl, ux, uz, top) => vents.push(mkVent(isl.x - ux * (isl.R + 3), isl.z - uz * (isl.R + 3), isl.y - 7, top, () => open())); mk(frostw2, .93, .37, 200); for (let k = 1; k < 6; k++) mk(isles[k], dirs[k - 1][0], dirs[k - 1][1], Math.min(200, isles[k - 1].y + 6.5)); }
    NAMES.frostw2 = 'The Run head. Ice chutes run east from here, down through the bones.'; NAMES.frostw3 = 'First landing.'; NAMES.frostw4 = 'The Ribs. The next chute is broken part way down.'; NAMES.frostw5 = 'The Fork. A narrow chute turns off to the north.'; NAMES.frostw6 = 'Last landing. The Jaw is in sight.'; NAMES.frostw7 = 'The Jaw.'; NAMES.frostwx = 'The Calf.';
    ringAt(frostw2, -3.5, 2.5); ringAt(frostw4, -2.5, 4); ringAt(frostw7, -8, 4);
     
    const jawNeed = () => Math.max(1, FROSTCFG.jawNeeds - Math.floor((R5().w.tries | 0) / 3));  
    let wasHeld = false; const pipsText = z => 'Clean chutes ' + '◆'.repeat(z.pips) + '◇'.repeat(5 - z.pips) + (R5().w.jaw ? '' : ` · the Jaw needs ${jawNeed()}`);
    function start(path, s) { for (const b of path.blocks) { b.hit = 0; b.m.visible = true; } state.frostMove = { kind: 'slide', path, s, u: 0, v: 4, pips: 0, clean: true, scrape: 0, tag: 'i', hop: 0, kick: -9, over: 0, tag0: s < 8 ? 1 : 0 }; wasHeld = true; hero.glide = 0; sfx('zip', .8, .6); if (!S.seen.iceSlide) { S.seen.iceSlide = 1; Save.dirty = true; toast(state.pad ? 'You sit down on the ice and go. Stick left and right to hold your line, A to hop, pull back on a landing to stop. A chute ridden without scraping the sides or hitting anything is a clean one, and clean chutes make you faster.' : 'You sit down on the ice and go. A and D to hold your line, Space to hop, S on a landing to stop. A chute ridden without scraping the sides or hitting anything is a clean one, and clean chutes make you faster.', 11000); } }
    function leave(z, fly, why) { state.frostMove = null; hero.squash = 0; const a = z.path.S[clamp(Math.floor(z.s), 0, z.path.len)]; if (fly) { const sp = Math.min(z.v, ST.glideSpeed + 2); hero.vel.set(a.tan.x * sp, 1, a.tan.z * sp); hero.grounded = false; airJumps = 0; coyote = 0; jumpBuf = 0; jumpHeld = true; } else { hero.vel.set(0, 0, 0); const g = groundAt(hero.pos.x, hero.pos.z, hero.pos.y + 2); if (g > -1e3) { hero.pos.y = g; hero.grounded = true; safe.copy(hero.pos); } } if (why) toast(why, 6500); }
    moves.slide = (z, dt, held, mx, mz) => { const path = z.path, p = hero.pos, pressed = held && !wasHeld; wasHeld = held; const i = clamp(Math.floor(z.s), 0, path.len - 1), a = path.S[i], air = a.tag !== 'i';
       
      if (a.tag !== z.tag) { if (z.tag !== 'i' && path.main) { if (z.clean) { z.pips = Math.min(5, z.pips + 1); if (z.pips > (R5().w.best | 0)) { R5().w.best = z.pips; Save.dirty = true; } sfx('clink', .9 + z.pips * .15, .7); shock(p.x, p.y + 1, p.z, .6); } else sfx('deny', 1, .5); } if (a.tag !== 'i') { z.clean = true; z.scrape = 0; } z.tag = a.tag; }
      const vt = FROSTCFG.slideBase + FROSTCFG.slidePip * z.pips + (air ? 2 : 0); z.v += clamp(vt - z.v, -5 * dt, 7 * dt);
      if (!air && mz > .5) { z.v -= 20 * dt; if (z.v < 3) return leave(z, false); }
      if (pressed && z.hop <= 0) { z.hop = .6; z.kick = now; sfx('drop', 1.3, .5); }
      if (z.hop > 0) z.hop -= dt;
      z.u += mx * 4.2 * dt - clamp(a.curv, -.045, .045) * z.v * z.v * FROSTCFG.slideDrift * dt;
      if (Math.abs(z.u) > HALF) { z.u = clamp(z.u, -HALF, HALF); if (air) { z.scrape += dt; z.v -= 5 * dt; if (z.scrape > .6 && z.clean) { z.clean = false; sfx('pick', .5, .6); } } }
      if (z.hop <= 0) for (const b of path.blocks) if (!b.hit && Math.abs(z.s - b.s) < .9 && Math.abs(z.u - b.u) < .78) { b.hit = 1; b.m.visible = false; z.clean = false; z.v *= .6; sfx('pick', .7); hero.squashV = -4; burstAt(b.m.position); }
      const s0 = z.s; z.s += z.v * dt;
       
      if (path.gap && s0 < path.gap[0] && z.s >= path.gap[0]) { if (now - z.kick < .55) { z.over = 1; z.hop = 0; } else return leave(z, true, 'The chute is broken there, and you ran off the end. Hop (A) just before the two brass posts and you will clear it.'); }
      if (z.over && z.s > path.gap[1]) { z.over = 0; hero.squashV = -4; sfx('drop', .9, .6); }
      for (const ar of path.arches) if (s0 < ar && z.s >= ar) sfx('clink', .55 + z.pips * .1 + (ar % 5) * .02, .22);
      if (z.s >= path.len - .5) {  
        z.s = path.len - .5; sample(path, z.s, z.u, p); hero.pos.copy(p); if (path.main && z.tag0 === 1 && !R5().w.end) { R5().w.end = 1; Save.dirty = true; }
        if (path.main && !R5().w.jaw) { if (z.pips >= jawNeed()) { const w = R5().w; w.jaw = 1; S.stats.jaw = 1; Save.tick('big'); sfx('fanfare'); sfx('pick', .4); shock(JX, JY + 2, JZ, 4); burstAt(plug.position, 1); for (const nd of nodes) if (nd.type === 'ivory') { delete S.nodes[nd.id]; setNodeAlive(nd, true); nd.grow = 0; } leave(z, false, 'You hit the ice at full speed and the whole plug bursts. The Jaw stands open. Along the old bone, spiral ivory grows: twisted horns. It grows nowhere else. Your barge can come here (D-pad right).'); return; }
          sfx('clink', .4); hero.squashV = -6; const n0 = jawNeed(); R5().w.tries = (R5().w.tries | 0) + 1; Save.dirty = true; const cracked = jawNeed() < n0 ? ' A crack has run across it: it is weaker than it was.' : ''; return leave(z, false, `The ice in the Jaw rings like a gong and holds. You came in with ${z.pips} clean chute${z.pips === 1 ? '' : 's'} behind you; it takes ${jawNeed()} in one ride.${cracked} Start from the Run head, hold your line through the bends, hop the broken chute and keep off the fallen ice.`); }
        return leave(z, false); }
      sample(path, z.s, z.u, p); const f = path.gap ? clamp((z.s - path.gap[0]) / (path.gap[1] - path.gap[0])) : 0; p.y += (z.over ? 4 * 1.7 * f * (1 - f) + .2 : 0) + (z.hop > 0 ? Math.sin((1 - z.hop / .6) * Math.PI) * 1.0 : 0);
      hero.vel.set(a.tan.x * z.v, 0, a.tan.z * z.v); hero.yaw = Math.atan2(a.tan.x, a.tan.z); hero.grounded = z.hop <= 0 && !z.over; hero.glide = 0; hero.wantGlide = false; if (hero.grounded) hero.squash = .2;
      if (path.main) { hud.innerHTML = pipsText(z); hudOn = 2; } };
    function burstAt(c, big) { burst = 0; shards.forEach((s, i) => { s.m.visible = true; s.m.position.copy(c); s.v.set(Math.cos(i * 2.4) * (2 + (i % 3)) * (big ? 2 : 1), 3 + (i % 4), Math.sin(i * 2.4) * (2 + (i % 3)) * (big ? 2 : 1)); s.m.scale.setScalar(big ? 2 : 1); }); }
    tick.push((t, dt) => { if (!S) return; const j = !!R5().w.jaw; plug.visible = !j; plugCol.y1 = j ? plugCol.y0 - 5 : JY + 4; if (burst < 2) { burst += dt; for (const s of shards) { s.v.y -= 14 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 5; s.m.visible = burst < 1.6; } } });
    return { paths, main, side, start, secStart, secEnd, END: [JX, JY, JZ] };
  })();

   
  const MAPNAMES = { frostn2: 'First step', frostn3: 'The Organ', frostn4: 'Blue shelf', frostn5: 'The Seracs', frostn6: 'Blowhole', frostn7: 'The Cauldron', frostnx: 'Climber\'s rest', frostl2: 'Glass step', frostl3: 'The Split', frostlx: 'Night garden', frostl4: 'The Spindle', frostl4t: '', frostl5: 'Blind step', frostl6: 'The Wheel', frostl7: 'The Loom', frostw2: 'Run head', frostw3: 'First landing', frostw4: 'The Ribs', frostw5: 'The Fork', frostwx: 'The Calf', frostw6: 'Last landing', frostw7: 'The Jaw' };
  const mapKnown = () => { const o = {}; for (const k in MAPNAMES) o[k] = S.seen[k]; o.frostl4t = S.seen.frostl4; return o; };
  { const post = (lx, lz, ang, name, marks, text) => { const [x, y, z] = at(frost1, lx, lz); P.push(paint(move(CYL(.2, .3, 3.3, 6), x, y + 1.6, z), wood), paint(move(new T.BoxGeometry(1.5, .3, .1), x + Math.sin(ang) * .6, y + 3.0, z + Math.cos(ang) * .6, 0, ang - 1.5708, 0), wood), paint(move(new T.ConeGeometry(.24, .5, 3), x + Math.sin(ang) * 1.45, y + 3.0, z + Math.cos(ang) * 1.45, 1.5708, 0, -ang, 1, 1, 1), wood)); colliders.push({ x, z, r: .35, y0: y - 1, y1: y + 3 });
      const ms = marks.map((fn, i) => { const px = x + Math.sin(ang + 1.5708) * .28, pz = z + Math.cos(ang + 1.5708) * .28; P.push(paint(move(CYL(.05, .05, .06, 6), px, y + .7 + i * .3, pz, 1.5708, 0, -(ang + 1.5708)), dark)); const m = new T.Mesh(paint(TOR(.1, .035, 5, 12), brass, .4), MAT.prop); m.position.set(px + Math.sin(ang + 1.5708) * .03, y + .7 + i * .3, pz + Math.cos(ang + 1.5708) * .03); m.rotation.y = ang + 1.5708; grp.add(m); return { fn, m }; });
      tick.push(() => { if (!S) return; for (const a of ms) a.m.visible = !!a.fn(); }); stations.push({ id: 'fpost_' + name, name: name + ' post', x, z, y, r: 1.7, hidden: () => !open(), prompt: () => `Read the ${name.toLowerCase()} post`, use: () => toast(text(), 11000) }); };
    const n = () => R5().n, l = () => R5().l, w = () => R5().w, dirTo = i => Math.atan2(i.x - frost1.x, i.z - frost1.z);
    post(-7.5, -7.5, dirTo(frost3), 'Falls', ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'boil'].map(k => () => n()[k]), () => n().boil ? 'Seven rings on the post. The steam runs the whole way and the Cauldron is thawed.' : `The Frozen falls climb north from the Hot spring to the Cauldron. Seven marks: six steam cocks frozen into the ice, where only a climber can reach (${N.opened()} open so far), and the great wheel at the top. Geyserite, which the builders' hoist needs, grows only at the Cauldron.`);
    post(-9.5, 1.5, dirTo(frost4), 'Light', L.mirrors.map(m => () => L.isOn(m) && L.facing(m) === m.targets[0]).concat([() => l().loom]), () => l().loom ? 'Seven rings on the post. The sky light runs from the Aurora ledge to the Loom, and the Loom weaves.' : `The Lightway runs south-east from the Aurora ledge to the Loom. Seven marks: six ice mirrors, each turned to hand the sky light on (${L.mirrors.filter(m => L.isOn(m) && L.facing(m) === m.targets[0]).length} so far), and the Loom. Every lit leg is a bridge you can walk. Northlight, which the builders' hoist needs, grows only at the Loom.`);
    post(8.5, -8, dirTo(frost5), 'Whale', [1, 2, 3, 4, 5].map(k => () => (w().best | 0) >= k).concat([() => w().end, () => w().jaw]), () => w().jaw ? 'Seven rings on the post. The Jaw stands open at the end of the Whale road.' : `The Whale road runs east from the Whale fall: ice chutes through the bones, down to the Jaw. Seven marks: five for the most clean chutes you have strung together in one ride (${w().best | 0} so far), one for riding the road to its end, and one for the Jaw. Its ice breaks for a rider with four clean chutes behind him. Spiral ivory, which the builders' hoist needs, grows only in the Jaw.`); }
  { const [x, y, z] = at(frost2, -5.5, -3.5); P.push(paint(move(CYL(1.3, 1.5, .4, 10), x, y + .15, z), stoneC), paint(move(CYL(.14, .2, 5.2, 6), x - .7, y + 2.5, z, 0, 0, -.28), wood), paint(move(CYL(.14, .2, 5.2, 6), x + .7, y + 2.5, z, 0, 0, .28), wood), paint(move(new T.BoxGeometry(.4, .3, .4), x, y + 5, z), dark)); colliders.push({ x, z, r: 1.2, y0: y - 1, y1: y + 5 });
    const boiler = new T.Mesh(paint(merge([move(CYL(.55, .55, 1.3, 12), 0, .95, 0), move(new T.SphereGeometry(.55, 10, 6, 0, 6.283, 0, 1.57), 0, 1.6, 0), move(CYL(.1, .12, 1.2, 6), .3, 2.4, 0), move(TOR(.57, .05, 5, 14), 0, .7, 0, 1.5708), move(TOR(.57, .05, 5, 14), 0, 1.3, 0, 1.5708)]), (v, c) => c.set('#cdb9a0').lerp(C('#fff6e6'), clamp(v.y / 2))), MAT.prop); boiler.position.set(x - 1.3, y + .2, z + 1.1); grp.add(boiler);
    const lamp = new T.Mesh(paint(merge([move(new T.OctahedronGeometry(.42), 0, 0, 0, 0, 0, 0, 1, 1.4, 1), move(CYL(.03, .03, .6, 4), 0, .75, 0)]), C('#7fe8c0'), 1.2), MAT.prop); lamp.position.set(x, y + 4.1, z); grp.add(lamp);
    const drum = new T.Mesh(paint(merge([move(CYL(.5, .5, 1.3, 14), 0, 0, 0, 0, 0, 1.5708), move(TOR(.72, .09, 6, 16), -.65, 0, 0, 0, 1.5708), move(TOR(.72, .09, 6, 16), .65, 0, 0, 0, 1.5708)]), bone), MAT.prop); drum.position.set(x, y + 1.5, z); grp.add(drum);
    tick.push(t => { boiler.visible = !!ST.hoistBoiler; lamp.visible = !!ST.hoistLamp; drum.visible = !!ST.hoistDrum; if (ST.hoistBoiler && ST.hoistDrum) drum.rotation.x = t * .5; });
    stations.push({ id: 'hoist', name: 'Builders\' hoist', x, z, y, r: 2.1, hidden: () => !open(), prompt: () => 'Look at the builders\' hoist', use: () => { const have3 = [ST.hoistBoiler, ST.hoistLamp, ST.hoistDrum].filter(Boolean).length; toast(have3 === 3 ? 'Boiler, lamp and drum. The hoist is whole, and it can haul a line to the ruins.' + (S.up.n_cable9 ? '' : ' String the Ruin line at the workbench (Network).') : `The footing of a hoist, facing the worked stone higher up. It wants three parts (Great works at the workbench): a boiler of geyserite${ST.hoistBoiler ? ' (built)' : ', from the Cauldron at the top of the Frozen falls'}; a guide lamp of northlight${ST.hoistLamp ? ' (built)' : ', from the Loom at the end of the Lightway'}; a winding drum of spiral ivory${ST.hoistDrum ? ' (built)' : ', from the Jaw at the end of the Whale road'}. ${have3} of 3 stand.`, 13000); } }); }
   
   
  const onEmber = []; let casket = false, linkRewards = () => false;  
  const grantEmber = () => { if (R5().ember) return; R5().ember = 1; computeStats(); Save.tick('big'); if (window.UI && UI.bump) UI.bump(); for (const f of onEmber) { try { f(); } catch (e) { console.error(e); } } };
  { const [x, y, z] = at(frost2, -7, 1.5), [sx, , sz] = at(frost2, -5.3, 1.2), whole = () => !!(ST.hoistBoiler && ST.hoistLamp && ST.hoistDrum);
    P.push(paint(move(CYL(1.5, 1.75, .35, 10), x, y + .12, z), stoneC), paint(move(CYL(.08, .13, 1.5, 6), x, y + 1, z), dark), paint(move(TOR(1.5, .07, 5, 18), x, y + .32, z, 1.5708), brass));
    const fe = []; for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const a = .45 + i * .3, L = 1.7 - i * .16; fe.push(move(new T.ConeGeometry(.2 - i * .015, L, 5), sd * (.2 + Math.sin(a) * L * .5), 1.75 + Math.cos(a) * L * .5, -.03 * i, 0, 0, -sd * a, 1, 1, .45)); }
    fe.push(move(new T.SphereGeometry(.2, 8, 6), 0, 1.78, 0));
    let wings = new T.Mesh(paint(merge(fe), (v, c) => { const d = Math.hypot(v.x, v.y - 1.75); c.set('#ffd98a').lerp(C('#d9481f'), clamp(d / 1.5)); }, .55), MAT.prop); wings.position.set(x, y, z); wings.castShadow = true; grp.add(wings);
    const block = new T.Mesh(paint(rough(new T.BoxGeometry(3.9, 3.3, 1.9, 4, 3, 2), .14, .9, 5), iceCol(-1.65, 3.3)), new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .84 })); block.position.set(x, y + 1.95, z); grp.add(block);
    const col = { x, z, r: .45, y0: y - 1, y1: y + 2 }; colliders.push(col);
    linkRewards = () => { const rw = typeof rewards !== 'undefined' ? rewards : window.rewards; if (casket || !rw || !rw.place || !rw.when) return casket; try { rw.place('l5', x, y + .3, z, Math.atan2(frost2.x - x, frost2.z - z)); rw.when('l5', () => open() && whole()); casket = true; } catch (e) { console.error(e); } return casket; };
    let asked = false, baseY = 0; tick.push(t => { if (!S) return; if (!asked) { asked = true; linkRewards(); if (typeof hero.foldedWings === 'function') { try { const g = hero.foldedWings('fire'); if (g && g.isObject3D) { g.position.set(x, y + 1.25, z); g.rotation.y = Math.atan2(frost2.x - x, frost2.z - z) + Math.PI; wings.visible = false; grp.remove(wings); grp.add(g); wings = g; baseY = 1.25; } } catch (e) { console.error(e); } } }
      if (!R5().ember && S.plumes && S.plumes.ember) grantEmber();  
      const w = whole(), got = !!R5().ember; wings.visible = !got && !(casket && w); block.visible = !w; col.r = w ? .45 : 1.9; col.y1 = y + (w ? (got ? .5 : 2) : 3.6); if (!got) wings.position.y = y + baseY + (w ? Math.sin(t * 1.6) * .06 : 0);
      if (w && !S.seen.emberThaw && open() && Math.hypot(hero.pos.x - x, hero.pos.z - z) < 40) { S.seen.emberThaw = 1; shock(x, y + 2, z, 2); sfx('clink', .5); toast('The hoist takes the strain, and the old ice lifts off the cradle beside it.', 7000); } });
    stations.push({ id: 'embercradle', name: 'Ember cradle', x: sx, z: sz, y: groundAt(sx, sz, y + 3), r: 2, hidden: () => !open() || (casket && whole() && !R5().ember), prompt: () => R5().ember ? 'Look at the empty cradle' : whole() ? 'Take the ember wings' : 'Look at the wings in the ice',
      use: () => { if (R5().ember) return toast('The cradle is empty and still warm.', 5000);
        if (!whole()) return toast('A pair of wings on a builders\' cradle, frozen into a block of old ice. They are the colour of coals. This ice does not melt, and nothing you carry will shift it. The hoist beside it might, once it is whole.', 11000);
        grantEmber(); sfx('fanfare'); shock(x, y + 1.8, z, 3);
        toast('The ember wings are yours. They settle on your back, warm as a banked fire. What they can do, you will have to find out in the air.', 10000); } }); }
  { const base = computeStats; computeStats = function () { const r = base.apply(this, arguments); ST.emberWings = S && S.road5 && S.road5.ember ? 1 : 0; return r; }; }
   
  function zip(z, zc, len, dt, held) { z.t += z.dir * dt * Math.max(15, len / 6) / len * .8; const pressed = held && z.wasHeld === false; z.wasHeld = held; if (!pressed || z.t < .06 || z.t > .94) return false;
    const yaw = Math.atan2((zc.B.x - zc.A.x) * z.dir, (zc.B.z - zc.A.z) * z.dir); state.zip = null; hero.vel.set(Math.sin(yaw) * 9, 0, Math.cos(yaw) * 9); hero.grounded = false; airJumps = 0; coyote = 0; jumpBuf = 0; jumpHeld = true; hero.wantGlide = true; sfx('drop', 1.2, .5); return true; }
   
  const LP = { cost: { northlight: 2, cloudsteel: 2 }, maxLen: 34, maxRise: 4 }, built = []; let lpSig = '';
  { const postGeo = () => paint(merge([move(CYL(.16, .24, 1.5, 6), 0, .75, 0), move(new T.OctahedronGeometry(.3), 0, 1.75, 0, 0, 0, 0, 1, 1.4, 1), move(CYL(.4, .5, .2, 8), 0, .08, 0)]), (v, c) => c.copy(v.y > 1.3 ? C('#7fe8c0') : stoneC), .5);
    const ribbon = (A, B) => { const dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, W = 1.2, n = Math.max(2, Math.round(len / 1.2)), parts = [];
      for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + .82) / n, g = new T.BufferGeometry(), q = (t, s) => [A.x + ux * len * t - uz * s, lerp(A.y, B.y, t) + .06, A.z + uz * len * t + ux * s], mid = (t0 + t1) / 2; g.setAttribute('position', new T.Float32BufferAttribute([...q(t0, -W), ...q(t0, W), ...q(mid, 0), ...q(t0, W), ...q(t1, W * .55), ...q(mid, 0), ...q(t1, W * .55), ...q(t1, -W * .55), ...q(mid, 0), ...q(t1, -W * .55), ...q(t0, -W), ...q(mid, 0)], 3)); g.computeVertexNormals(); parts.push(paint(g, (v, c) => c.set(i % 2 ? '#4fd6a8' : '#8fa4ff'))); }
      const m = new T.Mesh(merge(parts), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide })); scene.add(m);
      return { m, at(x, z) { const px = x - A.x, pz = z - A.z, t = (px * ux + pz * uz) / len, s = Math.abs(-px * uz + pz * ux); return t < -.02 || t > 1.02 || s > W + .1 ? -1e4 : lerp(A.y, B.y, clamp(t)) + .06; } }; };
    walks.push({ at(x, z) { let b = -1e4; for (const k of built) if (k.rib) { const h = k.rib.at(x, z); if (h > b) b = h; } return b; } });
    const pm = p => { const m = new T.Mesh(postGeo(), MAT.prop); m.position.set(p[0], p[1], p[2]); m.castShadow = true; scene.add(m); return m; };
    const sync = () => { const LS = (S.lbridges ||= []), sig = JSON.stringify([LS, S.lpost || 0]); if (sig === lpSig) return; lpSig = sig; for (const k of built) { for (const m of k.posts) { scene.remove(m); m.geometry.dispose(); } if (k.rib) { scene.remove(k.rib.m); k.rib.m.geometry.dispose(); } } built.length = 0;
      for (const b of LS) built.push({ b, posts: [pm(b.a), pm(b.b)], rib: ribbon(V3(...b.a), V3(...b.b)) }); if (S.lpost) built.push({ posts: [pm(S.lpost)], rib: null }); };
    tick.push(() => { if (S) sync(); });
    stations.push({ id: 'lpost', name: 'Mirror post', get x() { return near()?.[0] ?? 1e9; }, get z() { return near()?.[2] ?? 1e9; }, get y() { return near()?.[1]; }, r: 1.6, hidden: () => !near(), prompt: () => 'Take up the mirror posts', use: () => { const p = near(); if (!p) return; if (S.lpost === p) S.lpost = null; else { const i = S.lbridges.findIndex(b => b.a === p || b.b === p); if (i < 0) return; S.lbridges.splice(i, 1); } for (const k in LP.cost) give(S.pack, k, LP.cost[k]); Save.tick(true); UI.bump(); sfx('drop'); toast('You take the posts up. The northlight and cloudsteel are back in your pack.', 4000); } });
    function near() { if (!S || state.frostMove) return null; const p = hero.pos; let best = null, bd = 1.6; const all = (S.lbridges || []).flatMap(b => [b.a, b.b]).concat(S.lpost ? [S.lpost] : []); for (const q of all) { const d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < bd && Math.abs(q[1] - p.y) < 3) { bd = d; best = q; } } return best; } }
  const costText = () => Object.entries(LP.cost).map(([k, n]) => `${n} ${ITEMS[k].name.toLowerCase()}`).join(' and ');
  function packRows(close) { const LS = (S.lbridges ||= []), p = hero.pos, here = [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], rows = [], ok = hero.grounded && !state.frostMove;
    if (!S.lpost) rows.push({ img: 'n_lightpost', html: 'Set a mirror post here', sub: `The first of a pair. Cross the gap and set the second, and a bridge of light joins them. Takes ${costText()} for the pair. ${LS.length} of ${ST.lightPosts} bridges standing.`, act: () => { close(); if (!ok) return toast('You need to be standing on solid ground.', 3000); if (LS.length >= ST.lightPosts) { sfx('deny'); return toast(`All ${ST.lightPosts} of your bridges are standing. Take one up first (X at a post).`, 5000); } if (Object.entries(LP.cost).some(([k, n]) => have(k) < n)) { sfx('deny'); return skiff.short(LP.cost, 'pair of mirror posts', 'pairs of mirror posts', `A pair of mirror posts takes ${costText()}.`); } for (const k in LP.cost) take(k, LP.cost[k]); S.lpost = here; Save.tick(true); UI.bump(); sfx('build'); toast('The first post stands. Now get across and set the second from the pack menu, within 34 m and no more than 4 m higher or lower.', 7000); } });
    else { const a = S.lpost, d = Math.hypot(a[0] - here[0], a[2] - here[2]), dy = Math.abs(a[1] - here[1]); rows.push({ img: 'n_lightpost', html: 'Set the second mirror post here', sub: `The first post is ${d.toFixed(0)} m away and ${dy.toFixed(0)} m ${a[1] > here[1] ? 'above' : 'below'} you. The bridge reaches 34 m and 4 m up or down.`, act: () => { close(); if (!ok) return toast('You need to be standing on solid ground.', 3000); if (d < 4) { sfx('deny'); return toast('That is too close to the first post to be worth a bridge.', 4000); } if (d > LP.maxLen || dy > LP.maxRise) { sfx('deny'); return toast(d > LP.maxLen ? `Too far: the first post is ${d.toFixed(0)} m away, and the light reaches 34 m.` : `Too steep: the first post is ${dy.toFixed(0)} m ${a[1] > here[1] ? 'above' : 'below'} you, and the bridge holds 4 m.`, 6000); } LS.push({ a, b: here }); S.lpost = null; S.stats.lbridge = (S.stats.lbridge | 0) + 1; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('Light leaps from post to post and sets hard. A bridge of your own: it stays until you take a post up (X).', 6500); } }); }
    return rows; }
   
  function finish() {
    const mesh = new T.Mesh(merge(P), MAT.prop); mesh.castShadow = mesh.receiveShadow = true; grp.add(mesh);
    tick.push((t, dt) => { grp.visible = open(); hud.style.display = hudOn-- > 0 && state.play && !state.panel ? 'block' : 'none'; if (!S || !state.play) return; now += dt; if (!open() || !hero.grounded) return; const p = hero.pos;
      for (const k in NAMES) { const isl = ISLES[k]; if (!S.seen[k] && Math.hypot(p.x - isl.x, p.z - isl.z) < isl.R && Math.abs(p.y - isl.y) < 6) { S.seen[k] = 1; Save.dirty = true; toast(NAMES[k], 6500); } }
      for (const r of rings) if (Math.hypot(p.x - r.x, p.z - r.z) < 1.5 && Math.abs(p.y - r.y) < 2) { if (!lastCamp || !lastCamp.ring || lastCamp.distanceTo(p) > 3) { lastCamp = V3(r.x, r.y, r.z); lastCamp.ring = 1; if (now - r.told > 30) { r.told = now; sfx('clink', 1.6, .5); toast('Rest ring. If you fall anywhere near here, you wake in this ring instead of at home.', 4500); } } } });
  }
   
  { let mine = null; const was = new Map(); tick.push(() => { if (!S || !nodes.length) return; mine ||= nodes.filter(n => n.d.road5); for (const n of mine) { const o = frostNodeOpen(n), ch = was.get(n) !== o; was.set(n, o); if (!o ? !n.mesh.visible && !ch : !ch) continue; const show = o && n.alive; n.mesh.visible = show; n.col.y1 = show ? n.y + 1.4 * n.size : n.col.y0 - 5; } }); }
  function move_(dt, held, mx, mz) { const z = state.frostMove; if (z && moves[z.kind]) moves[z.kind](z, dt, held, mx, mz); else state.frostMove = null; }
  finish();
   
  const models = (() => { const M = (parts, mat = MAT.prop) => new T.Mesh(merge(parts), mat), F = FROST_FORMS(), sc = (g, k) => { g.scale(k, k, k); return g; };
    const gey = C('#f3ead2'), nl = C('#7fe8c0'), stripe = (v, c) => c.set(Math.floor((v.x + 9) * 5) % 2 ? '#4fd6a8' : '#8fa4ff');
    const line = (piece, col, glow) => () => [M([paint(move(CYL(.07, .1, 1.5, 7), 0, .75, 0), wood), paint(move(CYL(.3, .36, .14, 10), 0, .07, 0), stoneC), paint(move(TOR(.2, .045, 6, 14), 0, 1.5, 0), brass), paint(move(CYL(.02, .02, 1.5, 4), .62, 1.62, 0, 0, 0, 1.35), dark), paint(move(sc(piece(), 2.6), -.05, 2.05, 0), col, glow)]), .6, .22];
    const boiler = () => M([move(CYL(.55, .55, 1.3, 12), 0, .95, 0), move(new T.SphereGeometry(.55, 10, 6, 0, 6.283, 0, 1.57), 0, 1.6, 0), move(CYL(.1, .12, 1.2, 6), .3, 2.4, 0), move(TOR(.57, .05, 5, 14), 0, .7, 0, 1.5708), move(TOR(.57, .05, 5, 14), 0, 1.3, 0, 1.5708), move(CYL(.7, .8, .3, 10), 0, .15, 0)].map(g => paint(g, (v, c) => c.set('#cdb9a0').lerp(C('#fff6e6'), clamp(v.y / 2)))));
    return {
      n_kettle: line(F.geyserite, gey, 0), n_loom: line(F.northlight, nl, .9), n_jaw: line(F.ivory, bone, 0),
      n_trolley: () => [M([paint(move(TOR(.5, .1, 7, 18), 0, 0, 0), bone), paint(move(CYL(.1, .1, .3, 8), 0, 0, 0, 1.5708), brass), ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(.9, .06, .06), 0, 0, 0, 0, 0, i * 1.047), bone)), paint(move(new T.BoxGeometry(.08, .9, .08), 0, -.5, .16), dark), paint(move(new T.BoxGeometry(.5, .08, .08), 0, -.95, .16), wood), paint(move(CYL(.02, .02, 2.2, 4), 0, .6, 0, 0, 0, 1.5708), dark)]), .5, .15],
      n_lightpost: () => [new T.Group().add(M([-1, 1].flatMap(s => [paint(move(CYL(.07, .1, .8, 6), s * .9, .4, 0), dark), paint(move(new T.OctahedronGeometry(.16), s * .9, .95, 0, 0, 0, 0, 1, 1.4, 1), nl, 1), paint(move(CYL(.2, .24, .08, 8), s * .9, .04, 0), stoneC)])), M([paint(new T.BoxGeometry(1.6, .03, .5, 16, 1, 1).translate(0, .55, 0), stripe, .6)])), .5, .4],
      f_claws: () => [M([paint(move(new T.RoundedBoxGeometry(.5, .6, .26, 2, .1), 0, 0, 0), C('#8a5a3c')), paint(move(new T.BoxGeometry(.52, .12, .28), 0, -.3, 0), strapC), ...[-1, 0, 1].map(i => paint(move(new T.ConeGeometry(.055, .5, 6), i * .16, .5, .06, .35, 0, -i * .12), gey, .25)), paint(move(new T.BoxGeometry(.5, .08, .3), 0, .24, 0), brass)]), .55, .3],
      g_hoist_boiler: () => [boiler(), .6, .2],
      g_hoist_lamp: () => [M([paint(move(new T.OctahedronGeometry(.42), 0, .9, 0, 0, 0, 0, 1, 1.4, 1), nl, 1.1), paint(move(CYL(.03, .03, .6, 4), 0, 1.75, 0), dark), paint(move(TOR(.5, .04, 5, 16), 0, .9, 0), brass), paint(move(TOR(.5, .04, 5, 16), 0, .9, 0, 1.5708), brass), paint(move(new T.BoxGeometry(1.3, .1, .1), .3, 2.05, 0), wood)]), .6, .15],
      g_hoist_drum: () => [M([paint(move(CYL(.5, .5, 1.3, 14), 0, .8, 0, 0, 0, 1.5708), bone), paint(move(TOR(.72, .09, 6, 16), -.65, .8, 0, 0, 1.5708), bone), paint(move(TOR(.72, .09, 6, 16), .65, .8, 0, 0, 1.5708), bone), ...[-1, 1].map(s => paint(move(new T.BoxGeometry(.1, .9, .5), s * .85, .4, 0), wood)), ...[0, 1, 2, 3, 4].map(i => paint(move(TOR(.52, .025, 4, 14), -.4 + i * .2, .8, 0, 0, 1.5708), dark))]), .7, .25] }; })();
  const mapWide = () => { const sn = S.seen, any = (p, ks) => ks.some(k => sn[p + k]); return { e: any('frostw', [3, 4, 5, 6, 7, 'x']), s: any('frostl', [4, 5, 6, 7, 'x']), n: any('frostn', [4, 5, 6, 7, 'x']) }; };
  return { move: move_, L, N, Wh, rings, R5, open, zip, packRows, mapKnown, MAPNAMES, LP, onEmber, grantEmber, linkRewards: () => linkRewards(), models, mapWide };
})();
window.frostRoad = frostRoad;
