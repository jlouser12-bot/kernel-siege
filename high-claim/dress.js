'use strict';
 
















(() => {
  if (!(window.HELD && HELD.dress)) return;
  const TAU = Math.PI * 2, UP = V3(0, 1, 0);
  const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % 100000; };
  const hexA = h => { const c = C(h); return [c.r, c.g, c.b]; };

   
  const MATP = flat({ sway: .22, bendH: 1.2, push: .8, leaf: .28, glowAttr: 1, day: .7, nightGlow: 2.6 }, { side: T.DoubleSide });
  MATP.onBeforeCompile = (f => s => {
    f(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aOrg;')
      .replace('vec4 wp = modelMatrix * vec4(transformed, 1.); vec3 wo = modelMatrix[3].xyz;', 'vec4 wp = modelMatrix * vec4(transformed, 1.); vec3 wo = (modelMatrix * vec4(aOrg.xyz, 1.)).xyz;')
      .replace('float bk = pow(max(position.y, 0.) / uBendH, 1.6);', 'float bk = aOrg.w;');
  })(MATP.onBeforeCompile);
  MATP.customProgramCacheKey = () => 'dress-plant';

   
   
  function shape(parts, o = {}) {
    let g = Array.isArray(parts) ? merge(parts) : parts; g = g.index ? g.toNonIndexed() : g;
    if (o.cut !== undefined) {  
      const p = g.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) if (Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) > o.cut) keep.push(i, i + 1, i + 2);
      const q = new T.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, out = new Float32Array(keep.length * s); keep.forEach((i, j) => { for (let c = 0; c < s; c++) out[j * s + c] = a.array[i * s + c]; }); q.setAttribute(k, new T.BufferAttribute(out, s)); } g = q; }
    if (o.flat) { const p = g.attributes.position, n = new Float32Array(p.count * 3), a = V3(), b = V3(), c = V3(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c).normalize(); for (let j = 0; j < 3; j++) n.set([b.x, b.y, b.z], (i + j) * 3); } g.setAttribute('normal', new T.BufferAttribute(n, 3)); }
    if (typeof weld === 'function') weld(g);
    const P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color.array, G = g.attributes.glow ? g.attributes.glow.array : new Float32Array(P.length / 3), nv = P.length / 3;
    const I = g.index ? g.index.array : Uint32Array.from({ length: nv }, (_, i) => i), B = new Float32Array(nv); let top = 0, rad = 0;
    for (let i = 0; i < nv; i++) { top = Math.max(top, P[i * 3 + 1]); rad = Math.max(rad, Math.hypot(P[i * 3], P[i * 3 + 2])); }
    if (o.bend) for (let i = 0; i < nv; i++) B[i] = o.bend(Math.max(0, P[i * 3 + 1]), top);
    g.dispose(); return { P, N, K, G, I, B, nv, top, rad, tris: I.length / 3 };
  }
  const bendSoft = k => (y, top) => k * Math.pow(y / Math.max(top, .01), 1.6);
  const box = (w, h, d, r = .04, seg = 1) => new T.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w * .45, h * .45, d * .45));
  const prism = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n, 1);
  const ico = (r, d) => new T.IcosahedronGeometry(r, d);
   
  function blade(len, w, lean, n = 3, curl = .5, fold = 0) {
    const pos = [], pt = (t, s) => { const out = lean * t + curl * t * t * len * .5, y = len * t * (1 - curl * t * .45), ww = w * (1 - t * t) * s; return [ww, y + Math.abs(s) * fold * w, out]; };
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a = pt(t0, -1), b = pt(t0, 1), c = pt(t1, -1), d = pt(t1, 1); if (i === n - 1) pos.push(...a, ...b, 0, len * (1 - curl * .45), lean + curl * len * .5); else pos.push(...a, ...b, ...d, ...a, ...d, ...c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }
  const mix = (a, b) => { a = C(a); b = C(b); return t => a.clone().lerp(b, clamp(t)); };

  const KIT = {};
  const kits = {
     
    ruin() {
      const st = C('#b9ad92'), stD = C('#7d745f'), stL = C('#e3dac2'), mossA = C('#5f8a4a'), mossB = C('#a9c86a');
      const stone = (y0, h, moss = .0) => (v, c) => { const t = clamp((v.y - y0) / h), n1 = noise(v.x * 1.3, v.y * 1.1, v.z * 1.3), n2 = noise(v.x * 4 + 7, v.y * 4, v.z * 4 + 3); c.copy(stD).lerp(st, smooth(0, .45, t)).lerp(stL, smooth(.55, 1.1, t + n1 * .25)); c.multiplyScalar(.92 + n2 * .1); if (moss) c.lerp(mossA, moss * smooth(.1, .7, n1 * .5 + .5 - t * .35)); return c; };
      const K = {};
       
      K.pave = [[1.05, .82], [.74, .7], [1.25, .62], [.6, .5]].map(([w, d], k) => shape(paint(rough(box(w, .16, d, .05, 2), .035, 2.2, k * 5 + 1), (v, c) => { const e = Math.max(Math.abs(v.x) / (w / 2), Math.abs(v.z) / (d / 2)); c.copy(st).lerp(stL, .35 * (1 - e)).lerp(stD, smooth(.72, 1.02, e) * .55); c.multiplyScalar(.95 + .1 * noise(v.x * 5 + k, 2, v.z * 5)); return c; }), { cut: -.02 }));
       
      const FL = typeof RSTONE !== 'undefined' && RSTONE ? .17 : .06;  
      const fluted = (r0, r1, h, n = 20, chip = .03, seed = 0) => { const g = new T.CylinderGeometry(r1, r0, h, n, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z); if (rr < .01) continue; const a = Math.atan2(z, x), k = 1 - FL * (.5 + .5 * Math.cos(a * n / 2)) + chip * noise(x * 3 + seed, p.getY(i) * 3, z * 3); p.setX(i, x * k); p.setZ(i, z * k); } return g; };
      K.drum = [0, 1].map(k => shape(paint(fluted(.44, .43, .66, 20, .04, k * 9).translate(0, .33, 0), stone(0, .66, .0))));
      K.drumMoss = shape(paint(fluted(.44, .43, .66, 20, .05, 21).translate(0, .33, 0), stone(0, .66, .75)));
      K.capital = shape([paint(fluted(.43, .47, .3, 20).translate(0, .15, 0), stone(0, .8)), paint(move(new T.CylinderGeometry(.66, .47, .22, 20, 1), 0, .41, 0), stone(0, .8)), paint(move(box(1.42, .2, 1.42, .05), 0, .62, 0), stone(0, .8))]);
      K.plinth = shape([paint(move(box(1.24, .26, 1.24, .05), 0, .1, 0), stone(-.1, .7)), paint(move(new T.CylinderGeometry(.5, .58, .16, 20, 1), 0, .31, 0), stone(-.1, .7)), paint(move(new T.TorusGeometry(.5, .07, 6, 20), 0, .4, 0, Math.PI / 2), stone(-.1, .7))], { cut: -.04 });
       
      K.shaft = [1.5, 2.6].map((h, k) => { const g = fluted(.42, .37, h, 20, .03, 30 + k).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > h - .01) p.setY(i, h - .42 * (.5 + .5 * noise(p.getX(i) * 4.2 + k * 3, 0, p.getZ(i) * 4.2)) - .2 * clamp(p.getX(i) * 2 + .3)); return shape(paint(g, (v, c) => { stone(0, h, .25)(v, c); if (v.y > h - .5) c.lerp(stL, .5 * smooth(h - .5, h - .1, v.y)); return c; })); });
      K.shaftWhole = shape(paint(fluted(.42, .37, 2.7, 20, .02, 51).translate(0, 1.35, 0), stone(0, 2.7, .2)));
      K.block = [0, 1].map(k => shape(paint(rough(box(.86 - k * .2, .46, .52, .05, 2), .05, 1.8, 40 + k * 7).translate(0, .23, 0), stone(0, .46, k ? .6 : .1))));
      K.lintel = shape(paint(rough(box(2.5, .42, .6, .05, 2), .03, 1.2, 61).translate(0, .21, 0), (v, c) => { stone(0, .42, .2)(v, c); if (Math.abs(v.y - .21) < .05 && Math.abs(v.z) > .28) c.multiplyScalar(.72); return c; }));
      K.rubble = [0, 1, 2].map(k => shape(paint(move(rough(ico(.16, 1), .3, 2.6, 70 + k * 4), 0, .06, 0, 0, 0, 0, 1, .62, .8), stone(-.1, .3)), { cut: -.03 }));
       
      K.moss = [0, 1].map(k => shape(paint(move(rough(ico(.5, 2), .22, 1.9, 80 + k * 6), 0, .02, 0, 0, 0, 0, 1, .34, 1), (v, c) => c.copy(mossA).lerp(mossB, smooth(0, .2, v.y + noise(v.x * 6, 1, v.z * 6) * .05)).multiplyScalar(.9 + .16 * noise(v.x * 9, 3, v.z * 9))), { cut: 0 }));
       
      { const g = rough(ico(1, 3), .2, 2.2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = (y + 1) / 2, w = (.72 * Math.pow(Math.sin(Math.min(1, t * 1.25 + .08) * Math.PI * .92), .8) + .05) * (1 - .25 * t), a = Math.atan2(p.getZ(i), p.getX(i)), tw = 1 + .1 * Math.sin(a * 5 + t * 7); p.setXYZ(i, p.getX(i) * w * tw, .55 + t * 4.6, p.getZ(i) * w * tw); }
        const lo = C('#1f4a3e'), hi = C('#4f8f5a'), tip = C('#9ccf7a');
        const coat = []; if ((window.HELD && HELD.ruinparts)) {   for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * .84); p.setZ(i, p.getZ(i) * .84); }
          const q = [], rr = rng(29), wid = t => { const y = 2 * t - 1; return (.72 * Math.pow(Math.max(0, Math.sin(Math.min(1, t * 1.25 + .08) * Math.PI * .92)), .8) + .05) * (1 - .25 * t) * Math.sqrt(Math.max(0, 1 - y * y)); };
          for (let k = 0; k < 13; k++) { const t0 = .04 + k * .07, n = Math.max(4, Math.round(5 + wid(t0) * 9)); for (let j = 0; j < n; j++) { const t = t0 + (rr() - .5) * .05, a = (j + (k & 1) * .5 + (rr() - .5) * .5) / n * TAU, w = wid(t), ca = Math.cos(a), sa = Math.sin(a), y = .55 + 4.6 * t, L = .5 + rr() * .3, b = .15 + rr() * .07, r0 = w * .8, r1 = w * .97 + .05, r2 = Math.max(.02, wid(Math.min(1, t + L / 4.6))) * .95 + .1 + rr() * .06;
              const A = [ca * r0 - sa * b, y, sa * r0 + ca * b], B = [ca * r0 + sa * b, y, sa * r0 - ca * b], M = [ca * r1, y + L * .3, sa * r1], T0 = [ca * r2, y + L, sa * r2]; q.push(...A, ...T0, ...M, ...B, ...M, ...T0, ...A, ...M, ...B); } }
          const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(q, 3)); tg.computeVertexNormals(); const V9 = tg.attributes.position; let c9 = 0;
          const pg = paint(tg, (v, c) => { const j = c9++ % 9, up = j === 1 || j === 5 ? 1 : j === 2 || j === 4 || j === 7 ? .5 : 0; return c.copy(lo).lerp(hi, .25 + .6 * up).lerp(tip, up === 1 ? .4 : 0).multiplyScalar(.9 + .16 * noise(v.x * 3, v.y * 1.5, v.z * 3)); });
          const N9 = pg.attributes.normal; for (let i = 0; i < N9.count; i++) { const x = pg.attributes.position.getX(i), z = pg.attributes.position.getZ(i), l = Math.hypot(x, z) || 1; const nx = x / l * .75 + N9.getX(i) * .35, ny = .3 + Math.abs(N9.getY(i)) * .2, nz = z / l * .75 + N9.getZ(i) * .35, m = Math.hypot(nx, ny, nz); N9.setXYZ(i, nx / m, ny / m, nz / m); } coat.push(pg); }
        K.cypress = shape([...coat, paint(g, (v, c) => { const r = Math.hypot(v.x, v.z), n = noise(v.x * 3, v.y * 1.5, v.z * 3); c.copy(lo).lerp(hi, smooth(.15, .6, r + n * .2 + v.y * .03)).lerp(tip, smooth(.55, 1, n + v.y * .06) * .5); return c; }), paint(move(CYL(.1, .16, .75, 7), 0, .36, 0), grad('#4a2f3f', '#7a5248', 0, .7))], { bend: (y, top) => .1 * Math.pow(y / top, 2.2) }); }
       
      { const parts = [], r = rng(11), straw = mix('#8f9a52', '#f0e2a2'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r(), len = .55 + r() * .45; parts.push(paint(move(blade(len, .045, .18 + r() * .2, 3, .5), Math.cos(a) * .06, 0, Math.sin(a) * .06, 0, -a + Math.PI / 2, 0), (v, c) => c.copy(straw(v.y / .9)))); }
        for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4, h = .95 + i * .14, x = Math.cos(a) * .16, z = Math.sin(a) * .16; parts.push(paint(move(prism(.008, .014, h, 3), x * .6, h / 2, z * .6, z * .25, 0, -x * .25), C('#b9aa6a'))); parts.push(paint(move(ico(.085, 0), x * .6 + -x * .25 * h * -.5, h + .1, z * .6 + z * .25 * h * .5, 0, 0, 0, .7, 2.3, .7), (v, c) => c.set('#fff6cf').lerp(C('#e6c98a'), clamp((h + .28 - v.y) * 3)), .12)); }
        K.plume = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.5) * .95 }); }
       
      { const parts = [], r = rng(13), col = mix('#356b4a', '#a4d68a'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, len = .5 + r() * .25; parts.push(paint(move(blade(len, .11, .34, 4, 1.1, .5), 0, .02, 0, 0, -a, 0), (v, c) => c.copy(col(Math.hypot(v.x, v.z) / .6 + v.y * .3)))); }
        K.fern = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.3) * .28 }); }
      return K;
    },
     
    ember() {
      const ba = C('#33282f'), baL = C('#64525a'), ash = C('#a3948f'), rust = C('#6e3a30'), K = {};
      const basalt = h => (v, c) => { const t = clamp(v.y / h), n = noise(v.x * 2.2, v.y * .8, v.z * 2.2); c.copy(ba).lerp(baL, smooth(.2, 1, t) * .55 + n * .12); if (v.y > h - .02) c.lerp(ash, .3 + .25 * noise(v.x * 5, 4, v.z * 5)); return c; };
       
      K.col = [0, 1].map(k => { const g = prism(.33, .36, 1, 6).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .99 && Math.hypot(p.getX(i), p.getZ(i)) < .01) p.setY(i, k ? .955 : 1.03); return shape(paint(g, basalt(1)), { flat: true, cut: .001 }); });
       
      K.plate = shape(paint(prism(.5, .52, .2, 6).translate(0, .1, 0), (v, c) => { basalt(.2)(v, c); return c.multiplyScalar(1.08); }), { flat: true, cut: .001 });
       
      K.mound = [0, 1].map(k => shape(paint(move(rough(rough(ico(1, 3), .22, 1.5, 90 + k * 8), .07, 5, 3), 0, -.08, 0, 0, 0, 0, 1, .55 + k * .12, 1), (v, c) => { const n = noise(v.x * 3, v.y * 3, v.z * 3), up = clamp(v.y * 2.4); c.copy(ba).lerp(rust, smooth(.1, .7, n * .5 + .5 - up * .4) * .75).lerp(ash, smooth(.5, 1, up + n * .25) * .7); return c; }), { cut: 0 }));
      K.cinder = [0, 1, 2].map(k => shape(paint(move(rough(ico(.15, 0), .35, 2.4, 100 + k * 3), 0, .05, 0, 0, 0, 0, 1, .7, .85), (v, c) => c.copy(k === 1 ? rust : ba).lerp(baL, clamp(v.y * 5)).multiplyScalar(.9 + .2 * noise(v.x * 9, 1, v.z * 9))), { flat: true, cut: -.02 }));
       
      { const parts = [], h = 2.3, tr = new T.CylinderGeometry(.07, .26, h, 8, 6).translate(0, h / 2, 0), p = tr.attributes.position, bx = y => Math.sin(y * 1.1) * .16, bz = y => Math.cos(y * .9) * .12 - .12; for (let i = 0; i < p.count; i++) { const y = p.getY(i), fl = y < .3 ? 1 + (.3 - y) * 1.6 : 1; p.setXYZ(i, p.getX(i) * fl + bx(y), y > h - .01 ? y - .3 * Math.abs(noise(p.getX(i) * 9, 0, p.getZ(i) * 9)) : y, p.getZ(i) * fl + bz(y)); }
        const char = (v, c) => c.set('#1c171b').lerp(C('#6f676b'), smooth(-.1, .25, v.x * .6 + noise(v.x * 6, v.y * 2, v.z * 6) * .12) * .8);
        parts.push(paint(tr, char)); for (const [y0, a, len, up] of [[1.25, .6, .95, .5], [1.7, 3.4, .7, .7], [.9, 4.6, .5, .35]]) { const A = V3(bx(y0), y0, bz(y0)), d = V3(Math.cos(a), up, Math.sin(a)).normalize(), g = new T.CylinderGeometry(.018, .06, len, 5, 1).translate(0, len / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d)); g.translate(A.x, A.y, A.z); parts.push(paint(g, char)); }
        K.snag = shape(parts); }
       
      { const parts = [], r = rng(17), pet = mix('#c93a4a', '#ffc46a'); for (let s = 0; s < 3; s++) { const a = s * 2.2 + .3, h = 1 + r() * .55, lx = Math.cos(a) * .12, lz = Math.sin(a) * .12, tx = Math.cos(a) * .22, tz = Math.sin(a) * .22; parts.push(paint(move(prism(.012, .022, h, 4), lx + tx * .5, h / 2, lz + tz * .5, tz * .45 / h, 0, -tx * .45 / h), grad('#5a2a34', '#a84a3a', 0, h)));
          for (let i = 0; i < 6; i++) { const t = .45 + i / 6 * .58, y = h * t, k = 1 - i / 6 * .55, aa = i * 2.4 + s; parts.push(paint(move(new T.OctahedronGeometry(.08, 0), lx + tx * t + Math.cos(aa) * .05 * k, y, lz + tz * t + Math.sin(aa) * .05 * k, .3, aa, 0, k, k * 2.1, k), (v, c) => c.copy(pet((v.y - h * .45) / (h * .6))), .1 + i * .035)); }
          for (let i = 0; i < 3; i++) parts.push(paint(move(blade(.32, .035, .16, 2, .6), lx, .08 + i * .12, lz, 0, i * 2.1 + s, 0), grad('#6a2f3a', '#b85a48', 0, .5))); }
        K.fireweed = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.6) * .8 }); }
       
      { const parts = [], r = rng(19), col = mix('#7a5a5c', '#ecc9b4'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r(), len = .3 + r() * .3; parts.push(paint(move(blade(len, .04, .12 + r() * .16, 2, .5), Math.cos(a) * .05, 0, Math.sin(a) * .05, 0, -a + Math.PI / 2, 0), (v, c) => c.copy(col(v.y / .5)))); }
        K.ashgrass = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.5) * .5 }); }
       
      { const parts = [], col = mix('#3a1f2a', '#d8603a'); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + ring * .5, len = .3 - ring * .1; parts.push(paint(move(blade(len, .085, .2 - ring * .1, 3, .2 + ring * .5, .6), 0, .02, 0, 0, -a, 0), (v, c) => c.copy(col(Math.pow(Math.hypot(v.x, v.z) / .3, 2.2))))); }
        K.rose = shape(parts, { bend: () => 0 }); }
      return K;
    },
     
    frost() {
      const sn = C('#f6faff'), snS = C('#b4c9ea'), K = {};
       
      K.drift = [0, 1].map(k => { const g = ico(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), yy = Math.max(y, -.12), lee = x > 0 ? 1 - .45 * smooth(0, 1, x) * smooth(0, .8, yy) : 1; p.setXYZ(i, x * (1.75 - k * .3) * lee + yy * .35, yy * (.42 + k * .1) * (1 + .12 * noise(x * 2 + k, 0, z * 2)), z * (.95 + k * .2) * (1 - .25 * x * x)); } return shape(paint(g, (v, c) => c.copy(snS).lerp(sn, smooth(.02, .3, v.y - v.x * .06 + noise(v.x * 2, 0, v.z * 2) * .03))), { cut: -.01 }); });
      K.lump = shape(paint(move(rough(ico(.3, 2), .2, 2.4, 33), 0, .02, 0, 0, 0, 0, 1, .5, 1), (v, c) => c.copy(snS).lerp(sn, smooth(-.02, .12, v.y))), { cut: 0 });
       
      { const parts = [], tw = (v, c) => c.set('#3a2630').lerp(C('#6a4348'), clamp(v.y * 1.6 + noise(v.x * 9, v.y * 9, v.z * 9) * .3)); const r = rng(23);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, len = .5 + r() * .25, d = V3(Math.cos(a) * .7, .75, Math.sin(a) * .7).normalize(), g = new T.CylinderGeometry(.012, .03, len, 4, 1).translate(0, len / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d)); parts.push(paint(g, tw)); }
        parts.push(paint(move(rough(ico(.4, 2), .16, 2.2, 7), 0, .2, 0, 0, 0, 0, 1, .62, 1), tw)); parts.push(paint(move(rough(ico(.44, 2), .2, 1.8, 9), 0, .4, 0, 0, 0, 0, 1.05, .36, 1.05), (v, c) => c.copy(snS).lerp(sn, smooth(.36, .5, v.y))));
        for (let i = 0; i < 7; i++) { const a = i * 2.4, y = .12 + (i % 3) * .08; parts.push(paint(move(ico(.05, 0), Math.cos(a) * .43, y, Math.sin(a) * .43), C('#d8423a'))); }
        K.bush = shape(parts, { cut: -.02 }); }
       
      K.log = shape([paint(move(new T.CylinderGeometry(.21, .25, 2.3, 10, 2), 0, .16, 0, 0, 0, Math.PI / 2), (v, c) => { c.set('#4a3540').lerp(C('#7a5a58'), clamp(.5 + noise(v.x * 1.5, v.y * 8, v.z * 8) * .6)); if (Math.abs(v.x) > 1.14) c.set('#c9a888').multiplyScalar(.8 + .2 * Math.cos(Math.hypot(v.y - .16, v.z) * 60)); return c; }), paint(move(rough(ico(1, 2), .14, 2.5, 4), 0, .33, 0, 0, 0, 0, 1.05, .13, .22), (v, c) => c.copy(snS).lerp(sn, smooth(.3, .42, v.y)))], { cut: -.03 });
       
      { const parts = [], N = 5, r = rng(29); parts.push(paint(move(CYL(.08, .2, 5, 8), 0, 2.5, 0), grad('#3a2630', '#6a4850', 0, 2)));
         
        const NEED_ = C('#1b4a4e'), TIP_ = C('#4f9a8a'), turn = Array.from({ length: N }, () => r() * TAU), M = 18, skirt = (k, snow) => { const t = k / (N - 1), y = .95 + t * 3.35, R0 = 1.5 - t * 1.0, H = 1.42 - t * .32, EB = [.12, .48, .78, 1], rows = snow ? [.1, .34, .74, 1] : EB, pos = [], col = [], idx = [], c = new T.Color();
          const ring = (e, i, an) => { const tipQ = e === 1 ? i % 2 ? -1 : 1 : 0; return [Math.pow(e, .86) * R0 * (1 + .07 * Math.sin(an * 3 + k * 1.7)) * (1 + .1 * tipQ), H * (1 - e) - e * e * .36 * (1 + .25 * Math.sin(an * 3 + k)) - .1 * tipQ]; };  
          rows.forEach((q, j) => { for (let i = 0; i < M; i++) { const an = i / M * TAU + turn[k], tipQ = i % 2 ? -1 : 1, e = snow ? q * (.7 + .15 * Math.sin(an * 5 + k * 2.1) + .07 * tipQ) : q; let n = 0; while (n < 2 && e > EB[n + 1]) n++; const A_ = ring(EB[n], i, an), B_ = ring(EB[n + 1], i, an), w = clamp((e - EB[n]) / (EB[n + 1] - EB[n])), out = lerp(A_[0], B_[0], w), up = lerp(A_[1], B_[1], w), lift = snow ? j === 3 ? .02 : .085 : 0;
            pos.push(Math.cos(an) * (out + lift * .75), y + up + lift, Math.sin(an) * (out + lift * .75));
            if (snow) c.copy(snS).lerp(sn, j === 3 ? .25 : .75 + .25 * (1 - e)); else c.copy(NEED_).lerp(TIP_, clamp((e - .35) * 1.1 + .12 * tipQ * (q === 1))); col.push(c.r, c.g, c.b); } });
          for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < M; i++) { const a0 = j * M + i, b0 = j * M + (i + 1) % M, c0 = a0 + M, d0 = b0 + M; idx.push(a0, b0, c0, b0, d0, c0); }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed(); };
        for (let k = 0; k < N; k++) parts.push(skirt(k, false), skirt(k, true));
        parts.push(paint(move(ico(.2, 1), 0, 5.02, 0, 0, 0, 0, .8, 1.5, .8), (v, c) => c.copy(sn)));
        K.fir = shape(parts, { bend: (y, top) => .07 * Math.pow(y / top, 2.4) }); }
       
      { const parts = [], r = rng(31); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), h = .5 + r() * .42, x = Math.cos(a) * .1, z = Math.sin(a) * .1, lx = Math.cos(a) * .28, lz = Math.sin(a) * .28; const bud = (q, s, up) => { const bx = x + lx * q, by = h * q + up, bz = z + lz * q, g = new T.OctahedronGeometry(.1, 0), y0 = by - .21 * s; parts.push(paint(move(g, bx, by, bz, lz * .8, a, -lx * .8, .62 * s, 2.3 * s, .84 * s), (v, c) => { const u = clamp((v.y - y0) / (.42 * s)), side = .5 + .5 * Math.sin(Math.atan2(v.z - bz, v.x - bx) * 2 + a); return c.set('#3f9bd2').lerp(C('#a6dcf5'), smooth(.1, .6, u) * (.55 + .45 * side)).lerp(C('#ffffff'), smooth(.62, 1, u)); }, .1)); };
          parts.push(paint(move(new T.CylinderGeometry(.008, .016, h, 3, 1, true), x + lx * .5, h / 2, z + lz * .5, lz / h, 0, -lx / h), grad('#6fa3bd', '#e4f2fa', 0, h))); bud(1.06, 1, .1); if (i % 2) bud(.66, .5, .03); }
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; parts.push(paint(move(blade(.34, .04, .15, 2, .6), 0, 0, 0, 0, -a, 0), grad('#8fb0b8', '#e6f2f5', 0, .34))); }
        K.reed = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.5) * .9 }); }
       
      { const parts = [], r = rng(37), col = mix('#4f8f94', '#f2fbff'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, len = .42 + r() * .2; parts.push(paint(move(blade(len, .1, .3, 4, 1.15, .5), 0, .02, 0, 0, -a, 0), (v, c) => c.copy(col(Math.pow(Math.hypot(v.x, v.z) / .5, 1.6))))); }
        K.fern = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.3) * .22 }); }
      return K;
    },
     
    crest() {
      const pe = C('#b9aecb'), peL = C('#ece6f4'), peD = C('#7f7596'), K = {};
      const worn = h => (v, c) => { const t = clamp(v.y / h), n = noise(v.x * 1.6, v.y * 1.6, v.z * 1.6); c.copy(peD).lerp(pe, smooth(0, .4, t)).lerp(peL, smooth(.45, 1.05, t + n * .2)); return c.multiplyScalar(.95 + .08 * noise(v.x * 6, 2, v.z * 6)); };
       
      if (window.HELD && HELD.bareprops) K.ring = [[.62, .25, 1.3, .8], [.5, .22, 1.75, .7], [.78, .3, 1, .95]].map(([R0, r0, sy, sz], k) => {
         
        const g = new T.TorusGeometry(R0, r0, 8, 34), p = g.attributes.position, H = (R0 + r0) * sy, h = H * 1.78, seam = y => { const s = y * 1.9 + k * .37, f = s - Math.floor(s); return smooth(0, .16, f) * smooth(1, .8, f); };
        for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = Math.atan2(y, x), cx = Math.cos(u) * R0, cy = Math.sin(u) * R0, dr = Math.hypot(x, y) - R0, w = Math.atan2(z, dr), sq = Math.min(1.32, 1 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w)))), yy = y * sy + H * .78 + .1 * noise(x * 1.5, k * 3, 0);
          const led = .74 + .36 * seam(yy), foot = 1 + .62 * smooth(.1, -1, y / (R0 + r0)), chip = 1 + .2 * noise(Math.round(u * 3.2) * 1.7 + k * 9, dr > 0 ? 3 : 7, 0), s = sq * .86 * led * chip * (dr > 0 ? foot : 1);
          x = cx + Math.cos(u) * dr * s; y = cy + Math.sin(u) * dr * s; p.setXYZ(i, x * (1 + .1 * noise(y * 2, k, 0)), y * sy + H * .78, z * sz * sq * .86 * led * (1 + .5 * smooth(.2, -1, y / (R0 + r0)))); }
        const w0 = worn(h), moss = C('#86b8a6'); return shape(paint(g, (v, c) => { w0(v, c); const yy = v.y + .1 * noise(v.x * 1.5, k * 3, 0), s = seam(yy), n = noise(v.x * 2.3 + k, v.y * 1.4, v.z * 2.3); c.lerp(peD, (1 - s) * .9); if (Math.floor(yy * 1.9 + k * .37) % 2) c.multiplyScalar(.84); c.lerp(moss, .75 * smooth(.05, .5, n) * smooth(.75, .35, v.y / h)); return c; }), { cut: -.02 }); });
      else K.ring = [[.62, .25, 1.3, .8], [.5, .22, 1.75, .7], [.78, .3, 1, .95]].map(([R0, r0, sy, sz], k) => { const g = new T.TorusGeometry(R0, r0, 9, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), fat = 1 + .5 * smooth(.2, -1, y / (R0 + r0)) + .16 * noise(x * 2 + k * 5, y * 2, z * 2); p.setXYZ(i, x * (1 + .12 * noise(y * 2, k, 0)), y * sy + (R0 + r0) * sy * .78, z * sz * fat); } const h = (R0 + r0) * sy * 1.78; return shape(paint(g, worn(h)), { cut: -.02 }); });
      const peTone = (k, a) => (v, c) => c.copy(k).lerp(a, clamp(v.y * 6 + .1 + .3 * noise(v.x * 9, 3, v.z * 9))), peMoss = C('#7d8f86');
      K.pebble = [  
        shape(paint(move(rough(ico(.19, 1), .3, 3.4, 121), 0, .015, 0, 0, 0, .12, 1.1, .62, .85), (v, c) => c.copy(peMoss).lerp(pe, smooth(0, .035, v.y)).lerp(peL, smooth(.05, .12, v.y))), { cut: 0 }),
        shape([[-.1, .02, .125, 0], [.1, -.05, .09, 1], [.03, .12, .07, 2]].map(([x, z, r, j]) => paint(move(rough(ico(r, j ? 0 : 1), .22, 5, 40 + j * 3), x, r * .42, z, 0, j * 1.3, 0, 1.15, .72, .95), peTone(j === 1 ? peD : pe, j === 1 ? pe : peL))), { cut: -.02 }),
        shape([[-.085, 0, .02, .05], [.1, .02, -.05, -.09]].map(([x, z, y, t], j) => { const g = new T.CylinderGeometry(.13, .16, .07, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, Math.max(-.105, Math.min(.105, p.getX(i))) * (j ? .8 : 1)); return paint(move(g, x, .035 + y * .2, z, t, j * .16, t), peTone(peD, pe)); }), { cut: .0 })];
       
      K.heath = [0, 1].map(k => shape(paint(move(rough(rough(ico(.5, 2), .2, 2, 130 + k * 9), .1, 7, 2), 0, .03, 0, 0, 0, 0, 1 + k * .25, .5, 1), (v, c) => { const n = noise(v.x * 11, v.y * 11, v.z * 11); return c.set('#6a4a8f').lerp(C('#b889d6'), smooth(.02, .2, v.y + n * .04)).lerp(C('#f3d9f7'), smooth(.4, .9, n) * .7); }), { cut: 0 }));
       
      { const parts = [], pts = [V3(0, 0, 0), V3(.04, .9, 0), V3(.2, 1.8, 0), V3(.62, 2.5, 0), V3(1.2, 2.72, 0), V3(1.7, 2.5, 0)], cv = new T.CatmullRomCurve3(pts); parts.push(paint(new T.TubeGeometry(cv, 14, .035, 5), grad('#2f6a66', '#8fd0b0', 0, 2.7)));
        for (let i = 0; i < 5; i++) { const t = .5 + i * .115, q = cv.getPoint(t), len = .16 + i * .03, s = 1 - i * .09; parts.push(paint(move(prism(.006, .006, len, 3), q.x, q.y - len / 2, q.z), C('#6fb89a'))); const b = new T.CylinderGeometry(.035, .11, .19, 7, 2, true), p = b.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < -.09) { p.setX(j, p.getX(j) * 1.22); p.setZ(j, p.getZ(j) * 1.22); } parts.push(paint(move(b, q.x, q.y - len - .08 * s, q.z, 0, i, 0, s), (v, c) => c.set('#fff3c9').lerp(C('#f0a8c8'), clamp((q.y - len - v.y) * 5)), .22)); }
        for (let i = 0; i < 5; i++) parts.push(paint(move(blade(.5, .07, .22, 3, .7, .4), 0, 0, 0, 0, i * 1.26, 0), grad('#2f6a66', '#7ed3a0', 0, .5)));
        K.bell = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.8) * .55 }); }
       
      { const parts = [], r = rng(41), col = mix('#3f9a94', '#e9fffb'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .5, len = .45 + r() * .22; parts.push(paint(move(blade(len, .1, .3, 4, 1.1, .5), 0, .02, 0, 0, -a, 0), (v, c) => c.copy(col(Math.pow(Math.hypot(v.x, v.z) / .55, 1.5))))); }
        K.fern = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.3) * .25 }); }
      { const parts = [], r = rng(43), col = mix('#8a6fb0', '#f6e9ff'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r(), len = .5 + r() * .5; parts.push(paint(move(blade(len, .04, .16 + r() * .2, 3, .5), Math.cos(a) * .05, 0, Math.sin(a) * .05, 0, -a + Math.PI / 2, 0), (v, c) => c.copy(col(v.y / .85)))); }
        K.plume = shape(parts, { bend: (y, top) => Math.pow(y / top, 1.5) * .9 }); }
      return K;
    },
  };

   
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _e = new T.Euler(), _v = V3(), _s = V3(), _n = V3();
  class Buf {
    constructor(plant) { this.plant = plant; this.p = []; this.n = []; this.c = []; this.g = []; this.o = []; this.i = []; this.nv = 0; }
     
    add(t, x, y, z, { ry = 0, rx = 0, rz = 0, s = 1, sy = 1, sx = 1, sz = 1, nor = null, tint = null, to = null, k = 0, bend = 1 } = {}) {
      _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')); if (nor) _q.premultiply(_q2.setFromUnitVectors(UP, nor));
      const ax = s * sx, ay = s * sy, az = s * sz; _m.compose(_v.set(x, y, z), _q, _s.set(ax, ay, az));
      const e = _m.elements, P = t.P, N = t.N, K = t.K, base = this.nv, p = this.p, n = this.n, c = this.c, tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1;
      for (let i = 0; i < t.nv; i++) { const a = i * 3, px = P[a], py = P[a + 1], pz = P[a + 2];
        p.push(e[0] * px + e[4] * py + e[8] * pz + e[12], e[1] * px + e[5] * py + e[9] * pz + e[13], e[2] * px + e[6] * py + e[10] * pz + e[14]);
        _n.set(N[a] / ax, N[a + 1] / ay, N[a + 2] / az).applyQuaternion(_q).normalize(); n.push(_n.x, _n.y, _n.z);
        let r = K[a] * tr, g = K[a + 1] * tg, b = K[a + 2] * tb; if (to) { r += (to[0] - r) * k; g += (to[1] - g) * k; b += (to[2] - b) * k; } c.push(r, g, b);
        if (this.plant) { this.g.push(t.G[i]); this.o.push(x, y, z, t.B[i] * bend * ay); } }
      const I = t.I, ix = this.i; for (let j = 0; j < I.length; j++) ix.push(I[j] + base); this.nv += t.nv;
    }
     
    lift(i, d) { this.p[i * 3 + 1] += d; }
    vert(x, y, z, nx, ny, nz, r, g, b) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(r, g, b); return this.nv++; }
    tri(a, b, c) { this.i.push(a, b, c); }
    mesh(mat) {
      if (!this.nv) return null; const g = new T.BufferGeometry(), nv = this.nv;
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3));
      const n8 = new Int8Array(nv * 3); for (let i = 0; i < nv * 3; i++) n8[i] = Math.round(clamp(this.n[i], -1, 1) * 127); g.setAttribute('normal', new T.BufferAttribute(n8, 3, true));
      const c16 = new Uint16Array(nv * 3); for (let i = 0; i < nv * 3; i++) c16[i] = Math.round(clamp(this.c[i]) * 65535); g.setAttribute('color', new T.BufferAttribute(c16, 3, true));
      if (this.plant) { const g8 = new Uint8Array(nv); for (let i = 0; i < nv; i++) g8[i] = Math.round(clamp(this.g[i]) * 255); g.setAttribute('glow', new T.BufferAttribute(g8, 1, true)); { const o = this.o, h = new T.Float16BufferAttribute(nv, 4); for (let i = 0, q = 0; i < nv; i++, q += 4) h.setXYZW(i, o[q], o[q + 1], o[q + 2], o[q + 3]); g.setAttribute('aOrg', h); } }
      g.setIndex(new T.BufferAttribute(nv > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += .6; g.userData.noWeld = 1;
      if (typeof ADMIT !== 'undefined') ADMIT.ok.add(g); if (typeof WELD !== 'undefined') WELD.done.add(g);
      const m = new T.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.dress = 1; m.userData.noCut = 1; return m;
    }
  }

   
  const cand = [], grassM = []; let scanAt = -1e9;
  const landOf = isl => isl.group.children.find(o => o.isMesh && o.material === MAT.land && !o.userData.dress);
  function scan(now) {
    if (now - scanAt < 4 && now < 1e9) return false; scanAt = now; cand.length = 0; grassM.length = 0;
    const lands = new Set(islands.map(landOf)), tuft = [tuftGeo, tuftGeo.userData.lite, flowerGeo, flowerGeo.userData.lite, ...(typeof FLORA !== 'undefined' && FLORA ? FLORA.small() : [])], skipRoot = new Set([typeof hero !== 'undefined' && hero.root]);
    const walk = o => {
      if (skipRoot.has(o) || o.userData.dress) return;
      if (o.isMesh && o.geometry && !o.isSkinnedMesh && !lands.has(o) && o.geometry.attributes.position) {
        if (o.isInstancedMesh) { if (tuft.includes(o.geometry)) grassM.push(o); else if (o.instanceMatrix.usage !== T.DynamicDrawUsage && o.count) { if (!o.boundingSphere) o.computeBoundingSphere(); cand.push({ o, c: o.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), r: o.boundingSphere.radius, inst: 1 }); } }
        else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere, sc = o.matrixWorld.getMaxScaleOnAxis(); if (bs && bs.radius * sc < 150 && bs.radius > 0) cand.push({ o, c: bs.center.clone().applyMatrix4(o.matrixWorld), r: bs.radius * sc }); }
      }
      for (const ch of o.children) walk(ch);
    };
    walk(scene); return true;
  }
  const CELL = .5;
    const survey = (isl, only) => { const g = surveyG(isl, only); let r; do r = g.next(); while (!r.done); return r.value; };
  function* surveyG(isl, only) {  
    const R = isl.R, half = R * 1.12, N = Math.ceil(half * 2 / CELL) + 1, H = only ? null : new Float32Array(N * N), occ = only ? null : new Uint8Array(N * N), gx = isl.group.position.x, gy = isl.group.position.y, gz = isl.group.position.z;
    if (!only) for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) H[j * N + i] = isl.local(i * CELL - half, j * CELL - half); if (j % 8 === 7) yield; }
    const mark = (lx, lz, wy) => { const i = Math.round((lx + half) / CELL), j = Math.round((lz + half) / CELL); if (i < 0 || j < 0 || i >= N || j >= N) return; const h = H[j * N + i]; if (h < -1e3) return; if (wy === undefined || (wy > gy + h - .9 && wy < gy + h + 7)) occ[j * N + i] = 1; };
    const disc = only ? () => {} : (lx, lz, r) => { const n = Math.ceil(r / CELL); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= (r / CELL + .5) ** 2) mark(lx + a * CELL, lz + b * CELL); };
     
    const a = V3(), b = V3(), c = V3(), M = new T.Matrix4();
    if (!only) for (const q of cand) {
      if (Math.hypot(q.c.x - gx, q.c.z - gz) > q.r + R * 1.15 || q.c.y + q.r < gy - 4 || q.c.y - q.r > gy + 12) continue; const o = q.o; yield;
      if (q.inst) { const gr = Math.min(1.2, (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)).radius * .45); for (let k = 0; k < o.count; k++) { if (k % 400 === 399) yield; o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); a.setFromMatrixPosition(M); const sc = Math.hypot(M.elements[0], M.elements[1], M.elements[2]); if (sc < .01) continue; const lx = a.x - gx, lz = a.z - gz; if (Math.abs(lx) > half || Math.abs(lz) > half) continue; const h = isl.local(lx, lz); if (h < -1e3 || Math.abs(a.y - gy - h) > 4) continue; disc(lx, lz, Math.max(.3, gr * sc)); } continue; }
      const g = o.geometry, P = g.attributes.position, ix = g.index, nt = (ix ? ix.count : P.count) / 3; if (nt > 2e5 || P.isInterleavedBufferAttribute) continue; const mw = o.matrixWorld;
      for (let t = 0; t < nt; t++) { if (t % 1000 === 999) yield;
        a.fromBufferAttribute(P, ix ? ix.getX(t * 3) : t * 3).applyMatrix4(mw); const lx = a.x - gx, lz = a.z - gz; if (Math.abs(lx) > half + 14 || Math.abs(lz) > half + 14) continue;
        b.fromBufferAttribute(P, ix ? ix.getX(t * 3 + 1) : t * 3 + 1).applyMatrix4(mw); c.fromBufferAttribute(P, ix ? ix.getX(t * 3 + 2) : t * 3 + 2).applyMatrix4(mw);
        const L = Math.max(Math.hypot(b.x - a.x, b.z - a.z), Math.hypot(c.x - a.x, c.z - a.z), Math.hypot(c.x - b.x, c.z - b.z));
        if (L < CELL * .9) { mark(lx, lz, a.y); mark(b.x - gx, b.z - gz, b.y); mark(c.x - gx, c.z - gz, c.y); continue; } if (L > 14) continue;
        const n = Math.ceil(L / (CELL * .8)); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const w = n - u - v; mark((a.x * u + b.x * v + c.x * w) / n - gx, (a.z * u + b.z * v + c.z * w) / n - gz, (a.y * u + b.y * v + c.y * w) / n); }
      }
    }
     
    const near = (x, z, r = 0) => Math.hypot(x - gx, z - gz) < R * 1.15 + r, sig = [];
    for (const n of nodes) if (n.isl === isl || near(n.x, n.z)) { if (Math.abs(n.y - gy) < 30) { if (Math.abs(n.y - gy - isl.local(n.x - gx, n.z - gz)) > 4) continue; disc(n.x - gx, n.z - gz, n.r + .8); sig.push('n' + Math.round(n.x * 4) + '_' + Math.round(n.z * 4)); } }
    const nodeCols = new Set(nodes.map(n => n.col)); if (typeof only === 'undefined' || !only) yield;
    for (const s of stations) { const x = +s.x, z = +s.z; if (!isFinite(x) || !isFinite(z) || !near(x, z)) continue; const h = isl.local(x - gx, z - gz); if (h < -1e3 || (s.y !== undefined && Math.abs(s.y - gy - h) > 8)) continue; disc(x - gx, z - gz, clamp((s.r || 2) * .7, 1.2, 1.8)); sig.push('s' + s.id); }
    for (const q of colliders) { if (nodeCols.has(q) || q.dress || !near(q.x, q.z)) continue; const h = isl.local(q.x - gx, q.z - gz); if (h < -1e3) continue; if (q.y0 !== undefined && (q.y0 > gy + h + 7 || q.y1 < gy + h - 2)) continue; disc(q.x - gx, q.z - gz, (q.r || .5) + .7); sig.push('c' + Math.round(q.x) + '_' + Math.round(q.z)); }
    if (only) return { sig: sig.sort().join('|') };
    for (const L of [window.L6, window.L7]) { if (!L) continue; for (const q of L.bare || []) if (near(q.x, q.z, q.r)) disc(q.x - gx, q.z - gz, q.r + .5);
      for (const d of L.decks || []) if (near(d.x, d.z, d.r) && Math.abs(d.y - gy) < 12) disc(d.x - gx, d.z - gz, d.r + .8);
      for (const s of L.spans || []) { if (!near(s.ax, s.az, 30)) continue; const len = Math.hypot(s.bx - s.ax, s.bz - s.az), n = Math.ceil(len / CELL); for (let k = 0; k <= n; k++) { const t = k / n; mark(s.ax + (s.bx - s.ax) * t - gx, s.az + (s.bz - s.az) * t - gz, s.ay + (s.by - s.ay) * t); } } }
    if (typeof walks !== 'undefined' && walks.length) for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { if (!i && j % 8 === 0) yield; const wx = i * CELL - half + gx, wz = j * CELL - half + gz; for (const w of walks) { let y; try { y = w.at(wx, wz); } catch (e) { y = -1e4; } if (y > gy - 3 && y < gy + 9) { disc(wx - gx, wz - gz, .8); break; } } }
     
    const dist = seed => { const d = new Float32Array(N * N); for (let k = 0; k < N * N; k++) d[k] = seed(k) ? 0 : 1e3; const s2 = Math.SQRT2;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; let v = d[k]; if (i) v = Math.min(v, d[k - 1] + 1); if (j) { v = Math.min(v, d[k - N] + 1); if (i) v = Math.min(v, d[k - N - 1] + s2); if (i < N - 1) v = Math.min(v, d[k - N + 1] + s2); } d[k] = v; }
      for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const k = j * N + i; let v = d[k]; if (i < N - 1) v = Math.min(v, d[k + 1] + 1); if (j < N - 1) { v = Math.min(v, d[k + N] + 1); if (i < N - 1) v = Math.min(v, d[k + N + 1] + s2); if (i) v = Math.min(v, d[k + N - 1] + s2); } d[k] = v; }
      return d; };
    yield; const D = dist(k => occ[k]); yield; const E = dist(k => H[k] < -1e3 || (k % N) === 0 || (k % N) === N - 1 || k < N || k >= N * (N - 1));
    const at = (A, x, z) => { const i = Math.round((x + half) / CELL), j = Math.round((z + half) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : A[j * N + i] * CELL; };
    return { free: (x, z) => at(D, x, z), edge: (x, z) => at(E, x, z), sig: sig.sort().join('|'), taken: occ.reduce((s, v) => s + v, 0), N };
  }

   
  function layout(rec) {
    const isl = rec.isl, R = isl.R, K = KIT[rec.theme], sv = rec.sv, rnd = rng(hashS(rec.key) + 17), S = new Buf(false), P = new Buf(true);
    const used = [], patches = [], shade = [], nor = (x, z, k = 1) => { const e = .35, h = isl.local(x, z), dx = (isl.local(x + e, z) - h) / e, dz = (isl.local(x, z + e) - h) / e; return (Math.abs(dx) > 3 || Math.abs(dz) > 3) ? UP.clone() : V3(-dx * k, 1, -dz * k).normalize(); };
    const Y = (x, z) => isl.local(x, z), ok = (x, z) => Y(x, z) > -1e3;
     
     


    const gp = isl.group.position, useU = [], useF = [], useC = [];
    for (const s of stations) { const x = +s.x - gp.x, z = +s.z - gp.z; if (!isFinite(x) || !isFinite(z)) continue; const d = Math.hypot(x, z); if (d < R * 1.2 + 1 && (s.y === undefined || Math.abs(s.y - gp.y) < 14)) useU.push([x, z]); else if (d < 95 && (s.y === undefined || Math.abs(s.y - gp.y) < 40)) useF.push([x, z]); }
    for (const c of colliders) { const x = +c.x - gp.x, z = +c.z - gp.z; if (isFinite(x) && isFinite(z) && Math.hypot(x, z) < R * 1.15 && (c.y === undefined || Math.abs(c.y - gp.y) < 14)) useC.push([x, z, +c.r || .5]); }
    if (typeof nodes !== 'undefined') for (const c of nodes) { const x = +c.x - gp.x, z = +c.z - gp.z; if (isFinite(x) && Math.hypot(x, z) < R * 1.15 && (c.y === undefined || Math.abs(c.y - gp.y) < 14)) useC.push([x, z, +c.r || .8]); }
    const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
    const clearTall = (x, z, tall) => { for (const u of useU) if (Math.hypot(u[0] - x, u[1] - z) < tall) return false; for (const c of useC) if (Math.hypot(c[0] - x, c[1] - z) < c[2] + tall * .45) return false; const w = Math.min(2.6, tall * .5);
      for (let i = 0; i < useU.length; i++) { for (let j = i + 1; j < useU.length; j++) if (segD(x, z, useU[i], useU[j]) < w) return false; for (const f of useF) if (segD(x, z, useU[i], f) < w) return false; } return true; };
    const spot = ({ free = 1, edge = .8, slope = .5, sep = 0, tries = 40, r0 = 0, r1 = .9, near = null, nr = 3, hard = true, tall = 0 }) => {
      for (let t = 0; t < tries; t++) { let x, z; if (near) { const a = rnd() * TAU, d = nr * (.35 + .65 * rnd()); x = near.x + Math.cos(a) * d; z = near.z + Math.sin(a) * d; } else { const a = rnd() * TAU, d = R * Math.sqrt(lerp(r0 * r0, r1 * r1, rnd())); x = Math.cos(a) * d; z = Math.sin(a) * d; }
        if (!ok(x, z) || sv.free(x, z) < free || sv.edge(x, z) < edge || isl.slope(x, z) > slope) continue;
        if (tall && !clearTall(x, z, tall)) continue;
        if (used.some(u => Math.hypot(u.x - x, u.z - z) < u.r + sep)) continue; if (hard && patches.some(p => p.hard && Math.hypot(p.x - x, p.z - z) < p.r + sep * .5)) continue;
        return { x, z, y: Y(x, z) }; }
      return null; };
    const take = (p, r, kind) => { used.push({ x: p.x, z: p.z, r, kind }); return p; };
    const inHard = (x, z, pad = 0) => patches.some(p => p.hard && Math.hypot(p.x - x, p.z - z) < p.r * p.k(x, z) + pad);
    const inUsed = (x, z, k = .85) => used.some(u => Math.hypot(u.x - x, u.z - z) < u.r * k);
     
    const patch = (p, r, o) => { const sd = rnd() * 99, q = { x: p.x, z: p.z, r, hard: false, col: null, gk: 1, grass: 'keep', k: (x, z) => 1 + .22 * noise(x * .7 + sd, sd, z * .7) + .1 * noise(x * 2.1, sd, z * 2.1), ...o }; patches.push(q); return q; };
     
    const strew = (list, cx, cz, n, r0, r1, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = lerp(r0, r1, Math.sqrt(rnd())), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!ok(x, z) || sv.free(x, z) < (o.free ?? .5) || (o.soft && inHard(x, z, .1))) continue; const t = Array.isArray(list) ? list[rnd() * list.length | 0] : list, s = lerp(o.s0 ?? .7, o.s1 ?? 1.3, rnd()); (o.buf || S).add(t, x, Y(x, z) - (o.sink ?? .02) * s, z, { ry: rnd() * TAU, s, nor: o.flat === false ? null : nor(x, z), tint: o.tint ? o.tint() : null, rx: (o.tip || 0) * (rnd() - .5), rz: (o.tip || 0) * (rnd() - .5) }); } };
     
    const cap = Math.min(46000, 9000 + R * 2600), full = () => (S.i.length + P.i.length) / 3 > cap;
    const cover = (t, n, o = {}) => { const sd = o.seed ?? 5; for (let i = 0; i < n && !full(); i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * R * .96, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!ok(x, z) || isl.slope(x, z) > .85) continue; const cl = noise(x * (o.f ?? .32) + sd, sd, z * (o.f ?? .32)) * .5 + .5; if (rnd() > (o.base ?? .15) + cl * (o.gain ?? 1.1) - .25) continue; if (sv.free(x, z) < (o.free ?? .45) || sv.edge(x, z) < .35 || inHard(x, z, .15) || inUsed(x, z)) continue; if (o.where && !o.where(x, z)) continue;
        const s = lerp(o.s0 ?? .7, o.s1 ?? 1.25, rnd()) * (.75 + cl * .4); P.add(Array.isArray(t) ? t[rnd() * t.length | 0] : t, x, Y(x, z) - .02, z, { ry: rnd() * TAU, s, tint: o.tint ? o.tint() : null }); } };
     
    const wash = (n, r0, r1, o) => { for (let i = 0; i < n; i++) { const p = spot({ free: 0, edge: .4, slope: 2, tries: 6, hard: false }); if (p) patch(p, lerp(r0, r1, rnd()), o); } };
    const vary = (a = .1) => () => { const k = 1 + (rnd() - .5) * a * 2; return [k * (1 + (rnd() - .5) * a), k, k * (1 + (rnd() - .5) * a)]; };
     
    const fitUp = (cx, cz, r, kf, reach, fit, seg, lift) => { const P = [Array.from({ length: seg }, () => [cx, cz])]; for (const f of fit) P.push(Array.from({ length: seg }, (_, i) => { const a = i / seg * TAU, m = r * f * kf(cx + Math.cos(a) * r, cz + Math.sin(a) * r) * (reach ? reach[i] : 1); return [cx + Math.cos(a) * m, cz + Math.sin(a) * m]; }));
      const H = P.map(o => o.map(q => { const h = Y(q[0], q[1]); return h > -1e3 ? h : Y(cx, cz); })), U = H.map(o => o.map(() => 0)), n = fit.length - 1, W = [[.5, .5, 0], [0, .5, .5], [.5, 0, .5], [.34, .33, .33], [.7, .15, .15], [.15, .7, .15], [.15, .15, .7]];
      for (let go = 0; go < 3; go++) for (let k = 0; k < n; k++) for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; for (const T3 of k ? [[[k, i], [k, j], [k + 1, j]], [[k, i], [k + 1, j], [k + 1, i]]] : [[[0, i], [1, j], [1, i]]]) for (const w of W) { let x = 0, z = 0, y = 0; T3.forEach(([a, b], q) => { x += P[a][b][0] * w[q]; z += P[a][b][1] * w[q]; y += (H[a][b] + U[a][b]) * w[q]; }); const g = Y(x, z), d = g - (y + lift - .018); if (g > -1e3 && d > 0) for (const [a, b] of T3) { if (a) U[a][b] = Math.min(.09, U[a][b] + d); else for (let c = 0; c < seg; c++) U[0][c] = Math.min(.09, U[0][c] + d); } } }
      return U; };
    const disc = (cx, cz, r, kf, colFn, { lift = .05, level = null, rings = 3, seg = 16, drop = .0, fit = null } = {}) => { const c0 = colFn(0, cx, cz), ids = [[S.vert(cx, (level ?? Y(cx, cz)) + lift, cz, 0, 1, 0, c0.r, c0.g, c0.b)]];
        const reach = level !== null ? null : Array.from({ length: seg }, (_, i) => { const a = i / seg * TAU, m = r * kf(cx + Math.cos(a) * r, cz + Math.sin(a) * r); let d = 0; const hh = e => Y(cx + Math.cos(a) * e, cz + Math.sin(a) * e); while (d < m && hh(d + .35) > Math.max(-1e3, hh(d) - .3)) d += .12; return d < m ? Math.max(.2, d) / m : 1; });
       
      const at = k => fit ? fit[k - 1] : k / rings, up = fit && fitUp(cx, cz, r, kf, reach, fit, seg, lift); if (up) S.lift(ids[0][0], up[0][0]);
      for (let k = 1; k <= rings; k++) { const row = []; for (let i = 0; i < seg; i++) { const a = i / seg * TAU, rr = r * at(k) * kf(cx + Math.cos(a) * r, cz + Math.sin(a) * r) * (reach ? reach[i] : 1), x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, n = level !== null ? UP : nor(x, z), c = colFn(at(k), x, z), h = Y(x, z); row.push(S.vert(x, (level ?? (h > -1e3 ? h : Y(cx, cz))) + lift - (k === rings ? drop : 0) + (up ? up[k][i] : 0), z, n.x, n.y, n.z, c.r, c.g, c.b)); } ids.push(row); }
      for (let i = 0; i < seg; i++) S.tri(ids[0][0], ids[1][(i + 1) % seg], ids[1][i]);
      for (let k = 1; k < rings; k++) for (let i = 0; i < seg; i++) { const a = ids[k][i], b = ids[k][(i + 1) % seg], c = ids[k + 1][i], d = ids[k + 1][(i + 1) % seg]; S.tri(a, b, d); S.tri(a, d, c); } };
    const ctx = { useC, isl, R, K, rnd, S, P, sv, spot, take, patch, strew, cover, wash, vary, disc, nor, Y, ok, used, patches, shade, inHard, big: R >= 9, tiny: R < 4 };
    themes[rec.theme].lay(ctx);
    rec.firs = used.filter(u => u.s).map(u => ({ x: u.x, z: u.z, y: isl.local(u.x, u.z), s: u.s }));
    rec.info = { taken: sv.taken, pieces: used.length, patches: patches.length, used: used.map(u => [+u.x.toFixed(1), +u.z.toFixed(1), +u.r.toFixed(1), u.kind]) };
    return { S, P, patches, shade, sig: sv.sig };
  }

   
  const themes = {
    ruin: { test: /^ruin/, lay(c) {
      const { K, R, rnd, S, P, spot, take, patch, strew, cover, wash, vary, nor, Y } = c, soil = C('#8f866c'), mossy = C('#6f9453');
       
      if (R >= 7) { const p = spot({ tall: 5.5, free: 1.8, edge: 1.7, slope: .3, sep: 3, r0: .2, r1: .85, tries: 160 }); if (p) { take(p, 2.3, 'gate'); const yaw = rnd() * TAU, dx = Math.cos(yaw) * 1.05, dz = Math.sin(yaw) * 1.05, whole = rnd() < .55;
        for (const s of [-1, 1]) { const x = p.x + dx * s, z = p.z + dz * s, y = Y(x, z); if (y < -1e3) continue; S.add(K.plinth, x, y - .04, z, { ry: -yaw }); if (whole || s < 0) { S.add(K.shaftWhole, x, y + .36, z, { ry: rnd() * TAU }); S.add(K.capital, x, y + 3.04, z, { ry: -yaw, s: .78 }); } else S.add(K.shaft[1], x, y + .36, z, { ry: rnd() * TAU, sy: .75 }); }
        if (whole) S.add(K.lintel, p.x, p.y + 3.6, p.z, { ry: -yaw, s: 1.08 }); else { const lx = p.x + dx * 1.5 + dz * .9, lz = p.z + dz * 1.5 - dx * .9; if (c.ok(lx, lz) && c.sv.free(lx, lz) > .8) S.add(K.lintel, lx, Y(lx, lz) - .08, lz, { ry: -yaw + .7, rz: .1, nor: nor(lx, lz) }); }
        patch(p, 2.6, { col: soil, gk: .86, grass: 'tint', tint: [.8, .9, .7] }); strew(K.rubble, p.x, p.z, 12, .4, 2.4, { tint: vary(.08) }); strew(K.moss, p.x, p.z, 4, .8, 2.2, { s0: .5, s1: 1, sink: 0 }); c.shade.push({ x: p.x + dx, z: p.z + dz, r: 1.3, a: .42 }, { x: p.x - dx, z: p.z - dz, r: 1.3, a: .42 }); } }
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 4 : 2; n < m; n++) { const p = spot({ tall: 4.5, free: 1.25, edge: 1.1, slope: .45, sep: 1.7, r0: .35, r1: .93, tries: 120 }); if (!p) continue; take(p, .9, 'cypress'); P.add(K.cypress, p.x, p.y - .12, p.z, { ry: rnd() * TAU, s: .8 + rnd() * .42, sy: .92 + rnd() * .3, tint: vary(.08)() }); c.shade.push({ x: p.x, z: p.z, r: 1.5, a: .45 }); if (rnd() < .6) { const q = spot({ tall: 4.5, free: 1.1, edge: 1, near: p, nr: 1.5, sep: .8, tries: 12 }); if (q) { take(q, .7, 'cypress2'); P.add(K.cypress, q.x, q.y - .12, q.z, { ry: rnd() * TAU, s: .5 + rnd() * .2, tint: vary(.08)() }); c.shade.push({ x: q.x, z: q.z, r: 1, a: .4 }); } } }
       
      const courts = c.tiny ? 0 : R < 6 ? 1 : c.big ? 3 : 2;
      for (let n = 0; n < courts; n++) { const r = lerp(1.25, c.big ? 3 : 2.3, rnd()), p = spot({ free: r * .55 + .3, edge: r * .7 + .4, slope: .28, sep: r + .8, r1: .78, tries: 70 }); if (!p) continue; take(p, r * .5, 'court'); const q = patch(p, r, { hard: true, col: soil, gk: .9, grass: 'clear' }), yaw = rnd() * TAU, cs = Math.cos(yaw), sn = Math.sin(yaw);
        for (let a = -r; a <= r; a += .98) for (let b = -r; b <= r; b += .8) { const ox = a + (Math.round(b / .8) % 2) * .45 + (rnd() - .5) * .1, oz = b + (rnd() - .5) * .08, x = p.x + ox * cs - oz * sn, z = p.z + ox * sn + oz * cs, d = Math.hypot(ox, oz) / (r * q.k(x, z)); if (d > .92 || rnd() < .1 + d * d * .32 || !c.ok(x, z) || c.sv.free(x, z) < .45) continue; const t = K.pave[rnd() < .2 ? 1 + (rnd() * 3 | 0) : 0]; S.add(t, x, Y(x, z) - .085 - rnd() * .03, z, { ry: -yaw + (rnd() - .5) * .14 + (rnd() < .5 ? Math.PI : 0), nor: nor(x, z), s: .96 + rnd() * .08, rx: (rnd() - .5) * .05, rz: (rnd() - .5) * .05, tint: vary(.07)() }); }
        strew(K.rubble, p.x, p.z, 10, r * .7, r * 1.15, { tint: vary(.08) }); cover(K.plume, 26, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r * .95 && d < r * 1.6; }, base: 1, s0: .6, s1: 1 }); }
       
      const falls = c.tiny ? 0 : R < 6 ? 1 : c.big ? 3 : 2;
      for (let n = 0; n < falls; n++) { const p = spot({ free: 1.45, edge: 1.7, slope: .3, sep: 2.4, tries: 70 }); if (!p) continue; take(p, 2.1, 'fall'); const yaw = rnd() * TAU, dx = Math.cos(yaw), dz = Math.sin(yaw), cnt = 3 + (rnd() * 2 | 0); patch(p, 2.6, { col: mossy, gk: .78, grass: 'tint', tint: [.72, 1.02, .62] });
        for (let i = 0; i < cnt; i++) { const t = (i - (cnt - 1) / 2) * .8, off = (rnd() - .5) * .22, x = p.x + dx * t - dz * off, z = p.z + dz * t + dx * off; if (!c.ok(x, z) || c.sv.free(x, z) < .6) continue; S.add(i === 1 ? K.drumMoss : K.drum[i % 2], x - dx * .33, Y(x, z) + .36, z - dz * .33, { ry: -yaw + (rnd() - .5) * .2, rz: -Math.PI / 2 + (rnd() - .5) * .1, rx: rnd() * TAU, tint: vary(.06)() }); if (rnd() < .6) S.add(K.moss[i % 2], x, Y(x, z) + .78, z, { ry: rnd() * TAU, s: .5 + rnd() * .25, sy: .8 }); }
        const ex = p.x + dx * (cnt * .4 + .75), ez = p.z + dz * (cnt * .4 + .75); if (c.ok(ex, ez) && c.sv.free(ex, ez) > .8) S.add(K.capital, ex, Y(ex, ez) + .1, ez, { ry: rnd() * TAU, rx: .5 + rnd() * .3, rz: (rnd() - .5) * .4, s: .92 });
        const bx = p.x - dx * (cnt * .4 + .9), bz = p.z - dz * (cnt * .4 + .9); if (c.ok(bx, bz) && c.sv.free(bx, bz) > 1) { S.add(K.plinth, bx, Y(bx, bz) - .04, bz, { ry: -yaw }); S.add(K.shaft[0], bx, Y(bx, bz) + .36, bz, { ry: rnd() * TAU, sy: .45 + rnd() * .3 }); c.shade.push({ x: bx, z: bz, r: 1.3, a: .4 }); }
        strew(K.rubble, p.x, p.z, 9, .6, 2.2, { tint: vary(.08) }); strew(K.moss, p.x, p.z, 5, .5, 2.2, { s0: .5, s1: 1.1, sink: 0 }); cover(K.fern, 22, { where: (x, z) => Math.hypot(x - p.x, z - p.z) < 3, base: 1, free: .55 }); c.shade.push({ x: p.x, z: p.z, r: 2, a: .32 }); }
       
      for (let n = 0, m = c.tiny ? 1 : Math.round(R * .35); n < m; n++) { const p = spot({ free: 1.25, edge: 1, slope: .45, sep: 1.6 }); if (!p) continue; take(p, 1.1, 'blocks'); const yaw = rnd() * TAU;
        S.add(K.block[0], p.x, p.y - .1, p.z, { ry: yaw, rz: (rnd() - .5) * .3, nor: nor(p.x, p.z), tint: vary(.06)() }); if (rnd() < .7) S.add(K.block[1], p.x + Math.cos(yaw + 1.9) * .62, p.y - .16, p.z + Math.sin(yaw + 1.9) * .62, { ry: yaw + 1 + rnd(), rx: .5 + rnd() * .5, tint: vary(.06)() }); if (rnd() < .4) S.add(K.block[1], p.x + .1, p.y + .33, p.z, { ry: yaw + .5, rz: .12 });
        S.add(K.moss[n % 2], p.x, p.y + .3, p.z, { s: .55, ry: rnd() * TAU }); strew(K.rubble, p.x, p.z, 5, .5, 1.3); c.shade.push({ x: p.x, z: p.z, r: 1.2, a: .35 }); }
       
      wash(Math.round(R / 2.5), 2, 3.6, { col: mossy, gk: .6, grass: 'tint', tint: [.74, 1.02, .66] }); wash(Math.round(R / 4), 1.6, 2.8, { col: soil, gk: .55, grass: 'tint', tint: [1.05, .95, .8], shrink: .7 });
      cover(K.plume, Math.round(R * R * 3.4), { seed: 3, gain: 1.15, tint: vary(.1) }); cover(K.fern, Math.round(R * R * 2.2), { seed: 41, f: .45, gain: 1, base: 0 });
      for (let i = 0, m = Math.round(R * R * .3); i < m; i++) { const p = spot({ free: .5, edge: .5, slope: .7, sep: .2, tries: 4, hard: true }); if (p) S.add(i % 4 === 3 ? K.rubble[i % 3] : K.moss[i % 2], p.x, p.y - .02, p.z, { ry: rnd() * TAU, s: .5 + rnd() * .7, nor: nor(p.x, p.z) }); }
    } },
    ember: { test: /^ember/, lay(c) {
      const { K, R, rnd, S, P, spot, take, patch, strew, cover, wash, vary, nor, Y } = c, scorch = C('#2c2228'), ashG = C('#75605c');
       
      const stand = (p, rings, hMax, lean) => { const yaw = rnd() * TAU, st = .62, cells = []; for (let q = -rings; q <= rings; q++) for (let r = -rings; r <= rings; r++) { if (Math.abs(q + r) > rings) continue; const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); if (d === rings && rnd() < .45) continue; cells.push([q, r, d]); }
        for (const [q, r, d] of cells) { const ox = st * (q + r / 2), oz = st * r * .866, x = p.x + ox * Math.cos(yaw) - oz * Math.sin(yaw), z = p.z + ox * Math.sin(yaw) + oz * Math.cos(yaw); if (!c.ok(x, z) || c.sv.free(x, z) < .5) continue; const h = Math.max(.18, hMax * (1 - d / (rings + .6)) * (.55 + rnd() * .6) + rnd() * .15); S.add(K.col[rnd() * 2 | 0], x, Y(x, z) - .25, z, { ry: -yaw + Math.PI / 6, sy: h + .25, tint: vary(.07)(), rx: lean * (rnd() - .5), rz: lean * (rnd() - .5) }); } };
       
      if (R >= 7) { const p = spot({ tall: 5.5, free: 1.8, edge: 1.9, slope: .3, sep: 3, r0: .2, r1: .82, tries: 160 }); if (p) { take(p, 2.2, 'organ'); stand(p, 2, 3.2 + rnd() * 1.4, .015); patch(p, 2.9, { col: scorch, gk: .7, grass: 'tint', tint: [.55, .5, .52] }); strew(K.cinder, p.x, p.z, 16, 1.4, 2.9, { tint: vary(.1), tip: .6 }); cover(K.fireweed, 8, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > 1.9 && d < 3.2; }, base: 1 }); c.shade.push({ x: p.x, z: p.z, r: 2.6, a: .45 }); } }
       
      const burns = c.tiny ? 0 : R < 6 ? 1 : c.big ? 3 : 2;
      for (let n = 0; n < burns; n++) { const r = lerp(1.25, c.big ? 3.1 : 2.4, rnd()), p = spot({ free: r * .55 + .3, edge: r * .6 + .4, slope: .3, sep: r + .8, r1: .8, tries: 70 }); if (!p) continue; take(p, r * .45, 'burn'); const q = patch(p, r, { hard: true, col: scorch, rim: ashG, gk: .97, grass: 'clear' }), yaw = rnd() * TAU, st = .9;
        for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const ox = st * (a + b / 2), oz = st * b * .866, x = p.x + ox * Math.cos(yaw) - oz * Math.sin(yaw), z = p.z + ox * Math.sin(yaw) + oz * Math.cos(yaw), d = Math.hypot(ox, oz) / (r * q.k(x, z)); if (d > .8 || rnd() < d * d * .5 || !c.ok(x, z) || c.sv.free(x, z) < .5) continue; S.add(K.plate, x, Y(x, z) - .1 - rnd() * .05, z, { ry: -yaw + Math.PI / 6, nor: nor(x, z, .6), s: .97, sy: .8 + rnd() * .8, tint: vary(.06)() }); }
        strew(K.cinder, p.x, p.z, Math.round(r * 9), r * .5, r * 1.2, { tint: vary(.1), tip: .6 }); cover(K.rose, 10, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r * .85 && d < r * 1.5; }, base: 1, free: .5 }); cover(K.fireweed, 12, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r && d < r * 1.7; }, base: 1, s0: .7, s1: 1.1 }); }
       
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 3 : 2; n < m; n++) { const p = spot({ tall: 3.2, free: 1.5, edge: 1.5, slope: .35, sep: 2.2, tries: 70 }); if (!p) continue; take(p, 1.6, 'stand'); stand(p, 1 + (rnd() < .45 ? 1 : 0), .9 + rnd() * .7, .03); patch(p, 2.2, { col: scorch, gk: .6, grass: 'tint', tint: [.62, .56, .58] }); strew(K.cinder, p.x, p.z, 10, 1, 2.2, { tint: vary(.1), tip: .6 }); c.shade.push({ x: p.x, z: p.z, r: 1.9, a: .4 }); }
       
      for (let n = 0, m = c.tiny ? 1 : Math.round(R * .4); n < m; n++) { const p = spot({ free: 1.3, edge: 1.1, slope: .45, sep: 1.5 }); if (!p) continue; const s = .6 + rnd() * .6; take(p, s, 'mound'); S.add(K.mound[n % 2], p.x, p.y - .04, p.z, { ry: rnd() * TAU, s, sy: .8 + rnd() * .5, nor: nor(p.x, p.z, .5), tint: vary(.07)() }); if (rnd() < .5) S.add(K.mound[(n + 1) % 2], p.x + s * .8, Y(p.x + s * .8, p.z + s * .4) > -1e3 ? Y(p.x + s * .8, p.z + s * .4) - .04 : p.y, p.z + s * .4, { ry: rnd() * TAU, s: s * .55 }); strew(K.cinder, p.x, p.z, 6, s * .8, s * 1.7, { tint: vary(.1), tip: .6 }); patch(p, s * 1.7, { col: scorch, gk: .45, grass: 'tint', tint: [.7, .62, .62] }); c.shade.push({ x: p.x, z: p.z, r: s * 1.5, a: .36 }); }
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 3 : 2; n < m; n++) { const p = spot({ tall: 4, free: 1.2, edge: 1.1, slope: .45, sep: 1.4, r0: .3, r1: .92, tries: 90 }); if (!p) continue; take(p, .7, 'snag'); S.add(K.snag, p.x, p.y - .1, p.z, { ry: rnd() * TAU, s: .8 + rnd() * .5, sy: .9 + rnd() * .35, rz: (rnd() - .5) * .16 }); patch(p, 1.3, { col: scorch, gk: .5, grass: 'tint', tint: [.6, .55, .56] }); strew(K.cinder, p.x, p.z, 4, .3, 1); c.shade.push({ x: p.x, z: p.z, r: .9, a: .4 }); }
      wash(Math.round(R / 2.2), 1.8, 3.4, { col: scorch, rim: ashG, gk: .6, grass: 'tint', tint: [.6, .54, .56], shrink: .75 });
      cover(K.ashgrass, Math.round(R * R * 5), { seed: 9, gain: 1.1, tint: vary(.1) }); cover(K.fireweed, Math.round(R * R * .7), { seed: 77, f: .25, gain: 1.3, base: -.25, s0: .75, s1: 1.2 }); cover(K.rose, Math.round(R * R * 1.1), { seed: 31, f: .5, base: 0 });
      for (let i = 0, m = Math.round(R * R * .7); i < m; i++) { const p = spot({ free: .45, edge: .4, slope: .8, tries: 3, hard: false }); if (p) S.add(K.cinder[i % 3], p.x, p.y - .02, p.z, { ry: rnd() * TAU, s: .6 + rnd() * .9, rx: rnd() - .5, tint: vary(.1)() }); }
    } },
    frost: { test: /^frost/, lay(c) {
      const { K, R, rnd, S, P, spot, take, patch, strew, cover, wash, vary, nor, Y } = c, wind = .6 + (hashS(c.isl.seed + 'w') % 10) * .02, ice0 = C('#d4f2f8'), ice1 = C('#8ec6de'), ice2 = C('#6ea4cc'), snow = C('#f3f8ff');
       
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 4 : 2; n < m; n++) { const p = spot({ tall: 5.5, free: 1.5, edge: 1.3, slope: .45, sep: 2, r0: .35, r1: .92, tries: 140 }); if (!p) continue; take(p, 1.3, 'fir'); const s = .75 + rnd() * .45; c.used[c.used.length - 1].s = s; P.add(K.fir, p.x, p.y - .1, p.z, { ry: rnd() * TAU, s, sy: .95 + rnd() * .25, tint: vary(.05)() }); S.add(K.drift[1], p.x, p.y - .12, p.z, { ry: rnd() * TAU, s: .7 * s, sx: .8, sy: .6 }); c.shade.push({ x: p.x, z: p.z, r: 1.8 * s, a: .4 }); for (let g = 0, gm = 1 + (rnd() * 2 | 0); g < gm; g++) { const q = spot({ tall: 5, free: 1.1, edge: 1, near: p, nr: 2.6, sep: 1, tries: 16 }); if (q) { take(q, .9, 'fir2'); P.add(K.fir, q.x, q.y - .1, q.z, { ry: rnd() * TAU, s: .4 + rnd() * .3, tint: vary(.05)() }); c.shade.push({ x: q.x, z: q.z, r: 1, a: .35 }); } } }
       
      const sheets = c.tiny ? 1 : R < 6 ? 2 : c.big ? 4 : 3;
      for (let n = 0; n < sheets; n++) { const r = lerp(1.25, c.big ? 3 : 2.3, rnd()), p = spot({ free: r * .55 + .3, edge: r * .7 + .4, slope: .22, sep: r + .9, r1: .8, tries: 70 }); if (!p) continue; take(p, r * .4, 'ice'); const q = patch(p, r, { hard: true, col: ice1, gk: .9, grass: 'clear' }), sd = rnd() * 50;
        c.disc(p.x, p.z, r * .93, q.k, (t, x, z) => { const cr = Math.abs(noise(x * 1.3 + sd, 0, z * 1.3)), c2 = ice0.clone().lerp(ice1, smooth(.1, .8, t + noise(x * .9, sd, z * .9) * .25)).lerp(ice2, window.HELD && HELD.icesheet === 0 ? smooth(.8, 1, t) * .5 : 0); if (cr < .07) c2.lerp(snow, .7 * (window.HELD && HELD.icesheet === 0 ? 1 : smooth(.95, .7, t)));   return c2; }, window.HELD && HELD.icesheet === 0 ? { rings: 4, seg: 18, lift: .045, drop: .09 } : { rings: 4, seg: 18, lift: .045, drop: .2, fit: [.36, .7, .95, 1] });
        for (let i = 0, m = Math.round(r * 7); i < m; i++) { const a = rnd() * TAU, x = p.x + Math.cos(a) * r * q.k(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) * (.9 + rnd() * .18), z = p.z + Math.sin(a) * r * q.k(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) * (.9 + rnd() * .18); if (c.ok(x, z) && c.sv.free(x, z) > .4) S.add(K.lump, x, Y(x, z) - .03, z, { ry: rnd() * TAU, s: .7 + rnd() * .9, sx: 1.3 }); }
        cover(K.reed, 14, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r * 1.02 && d < r * 1.55; }, base: 1, s0: .7, s1: 1.1 }); }
       
      for (let n = 0, m = c.tiny ? 1 : Math.round(R * .55); n < m; n++) { const p = spot({ free: 1.5, edge: 1.2, slope: .4, sep: 1.7 }); if (!p) continue; const s = .55 + rnd() * .5; take(p, s * 1.15, 'drift'); S.add(K.drift[n % 2], p.x, p.y - .05, p.z, { ry: -wind + (rnd() - .5) * .3, s, sy: .6 + rnd() * .35, nor: nor(p.x, p.z, .5) }); if (rnd() < .6) { const x = p.x + Math.cos(wind) * s * 1.5 + (rnd() - .5), z = p.z + Math.sin(wind) * s * 1.5 + (rnd() - .5); if (c.ok(x, z) && c.sv.free(x, z) > 1) S.add(K.drift[(n + 1) % 2], x, Y(x, z) - .05, z, { ry: -wind + (rnd() - .5) * .3, s: s * .6 }); } patch(p, s * 1.9, { col: snow, gk: .5, grass: 'tint', tint: [1.08, 1.08, 1.06], shrink: .7 }); }
       
      for (let n = 0, m = Math.min(c.useC.length, c.tiny ? 2 : 7); n < m; n++) { const u = c.useC[(n * 7 + 3) % c.useC.length], d = u[2] + .75, x = u[0] + Math.cos(wind) * d, z = u[1] + Math.sin(wind) * d; if (!c.ok(x, z) || c.sv.free(x, z) < .5 || c.used.some(q => Math.hypot(q.x - x, q.z - z) < q.r + .5)) continue; const s = .45 + rnd() * .3; take({ x, z }, s, 'bank'); S.add(K.drift[n % 2], x, Y(x, z) - .05, z, { ry: -wind + (rnd() - .5) * .4, s, sy: .8 + rnd() * .4, nor: nor(x, z, .5) }); }
       
      for (let n = 0, m = c.tiny ? 1 : Math.round(R * .5); n < m; n++) { const p = spot({ free: 1.2, edge: .9, slope: .5, sep: 1.2 }); if (!p) continue; take(p, .8, 'bush'); const k = 1 + (rnd() * 2.4 | 0); for (let i = 0; i < k; i++) { const a = rnd() * TAU, d = i ? .55 + rnd() * .35 : 0, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (c.ok(x, z) && c.sv.free(x, z) > .7) S.add(K.bush, x, Y(x, z) - .03, z, { ry: rnd() * TAU, s: (i ? .65 : 1) * (.8 + rnd() * .45), tint: vary(.05)() }); } c.shade.push({ x: p.x, z: p.z, r: 1.2, a: .3 }); }
      for (let n = 0, m = c.tiny ? 0 : R < 7 ? 1 : 2; n < m; n++) { const p = spot({ free: 1.7, edge: 1.5, slope: .3, sep: 1.8 }); if (!p) continue; take(p, 1.3, 'log'); const yaw = rnd() * TAU; S.add(K.log, p.x, p.y - .04, p.z, { ry: yaw, nor: nor(p.x, p.z), s: .85 + rnd() * .3 }); strew(K.lump, p.x, p.z, 5, .5, 1.5, { s0: .7, s1: 1.4 }); cover(K.fern, 8, { where: (x, z) => Math.hypot(x - p.x, z - p.z) < 1.9, base: 1, free: .5 }); c.shade.push({ x: p.x, z: p.z, r: 1.3, a: .3 }); }
      wash(Math.round(R / 2.5), 1.8, 3.4, { col: C('#bfd3f0'), gk: .6, grass: 'tint', tint: [.86, .92, 1.04] }); wash(Math.round(R / 4), 1.5, 2.6, { col: snow, gk: .7, grass: 'tint', tint: [1.1, 1.1, 1.08], shrink: .6 });
      cover(K.reed, Math.round(R * R * 1.5), { seed: 13, gain: 1.05, base: 0, tint: vary(.06) }); cover(K.fern, Math.round(R * R * 2.4), { seed: 57, f: .4, base: .05 });
      for (let i = 0, m = Math.round(R * R * .14); i < m; i++) { const p = spot({ free: .7, edge: .5, slope: .7, tries: 3 }); if (p) S.add(K.lump, p.x, p.y - .03, p.z, { ry: -wind, s: .8 + rnd() * 1.2, sx: 1.6, nor: nor(p.x, p.z) }); }
    } },
    crest: { test: /^crest/, lay(c) {
      const { isl, K, R, rnd, S, P, spot, take, patch, strew, cover, wash, vary, nor, Y } = c, bed = C('#b3a6c8'), w0 = C('#d9f6fb'), w1 = C('#8ecfe4'), w2 = C('#5d9fca'), bank = C('#9a8db4');
       
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 4 : 2; n < m; n++) { const p = spot({ tall: 3.5, free: 1.1, edge: 1, slope: .5, sep: 1.6, r0: .3, r1: .92, tries: 120 }); if (!p) continue; take(p, .6, 'bell'); const k = 2 + (rnd() * 2.2 | 0), a0 = rnd() * TAU; for (let i = 0; i < k; i++) P.add(K.bell, p.x + (i ? (rnd() - .5) * .5 : 0), p.y - .05, p.z + (i ? (rnd() - .5) * .5 : 0), { ry: a0 + i * 2.2 + rnd() * .6, s: (i ? .7 : 1) * (.85 + rnd() * .35), tint: vary(.05)() }); c.shade.push({ x: p.x, z: p.z, r: .9, a: .3 }); }
       
      if (typeof stillPools !== 'undefined' && stillPools) stillPools.clear(isl);
      const pools = c.tiny ? 0 : R < 6.5 ? 1 : c.big ? 3 : 2;
      for (let n = 0; n < pools; n++) { const r = lerp(1.3, c.big ? 2.9 : 2.1, rnd()), p = spot({ free: r * .6 + .3, edge: r + .8, slope: .2, sep: r + 1.4, r1: .72, tries: 120 }); if (!p) continue; take(p, r * .5, 'pool'); const q = patch(p, r * 1.18, { hard: true, col: bed, gk: .9, grass: 'clear' }); let top = -1e9, low = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, h = Y(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r); if (h > -1e3) { top = Math.max(top, h); low = Math.min(low, h); } } const lvl = Math.max(top, p.y) + .05, sd = rnd() * 40; if (typeof stillPools !== 'undefined' && stillPools) stillPools.lay(isl, { x: p.x, y: lvl, z: p.z, r, k: q.k, s: sd });
        c.disc(p.x, p.z, r, q.k, (t, x, z) => w0.clone().lerp(w1, smooth(0, .75, t + noise(x * 1.1 + sd, 0, z * 1.1) * .2)).lerp(w2, smooth(.7, 1, t) * .7), { level: lvl, lift: 0, rings: 3, seg: 20 });
         
        { const seg = 20, a0 = [], a1 = []; for (let i = 0; i < seg; i++) { const a = i / seg * TAU, k = q.k(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r), xi = p.x + Math.cos(a) * r * k * .97, zi = p.z + Math.sin(a) * r * k * .97, xo = p.x + Math.cos(a) * (r * k + .42 + (lvl - Math.min(lvl, Y(xi, zi))) * 1.4), zo = p.z + Math.sin(a) * (r * k + .42 + (lvl - Math.min(lvl, Y(xi, zi))) * 1.4), ho = Y(xo, zo), cc = bank.clone().multiplyScalar(.9 + .2 * noise(xi * 3, 1, zi * 3)); a0.push(S.vert(xi, lvl + .05, zi, Math.cos(a) * .3, .95, Math.sin(a) * .3, cc.r * 1.15, cc.g * 1.15, cc.b * 1.15)); a1.push(S.vert(xo, (ho > -1e3 ? ho : lvl) - .06, zo, Math.cos(a) * .6, .8, Math.sin(a) * .6, cc.r, cc.g, cc.b)); }
          for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; S.tri(a0[i], a0[j], a1[j]); S.tri(a0[i], a1[j], a1[i]); } }
        for (let i = 0, m = Math.round(r * 16); i < m; i++) { const a = rnd() * TAU, k = q.k(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r), d = r * k + .02 + rnd() * .3, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (c.ok(x, z)) S.add(K.pebble[rnd() * 3 | 0], x, Math.max(Y(x, z), lvl - .12) - .02, z, { ry: rnd() * TAU, s: .8 + rnd() * .9, tint: vary(.06)() }); }
        cover(K.fern, 16, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r * 1.25 && d < r * 1.25 + 1.2; }, base: 1, free: .5 }); cover(K.plume, 14, { where: (x, z) => { const d = Math.hypot(x - p.x, z - p.z); return d > r * 1.3 && d < r * 1.3 + 1.6; }, base: 1 }); }
       
      for (let n = 0, m = c.tiny ? 0 : R < 6 ? 1 : c.big ? 4 : 3; n < m; n++) { const p = spot({ tall: 2.6, free: 1.7, edge: 1.4, slope: .35, sep: 2.2, r0: .2, r1: .88, tries: 90 }); if (!p) continue; take(p, 1.2, 'ring'); const yaw = rnd() * TAU; S.add(K.ring[n % 3], p.x, p.y - .2, p.z, { ry: yaw, s: 1.25 + rnd() * .6, rz: (rnd() - .5) * .14, tint: vary(.05)() }); if (rnd() < .7) { const x = p.x + Math.cos(yaw + 1.3) * 1.5, z = p.z + Math.sin(yaw + 1.3) * 1.5; if (c.ok(x, z) && c.sv.free(x, z) > 1) S.add(K.ring[(n + 1) % 3], x, Y(x, z) - .16, z, { ry: yaw + .6, s: .7 + rnd() * .3, rz: .2 }); }
        patch(p, 2.5, { hard: true, col: bed, gk: .88, grass: 'clear' }); strew(K.pebble, p.x, p.z, 26, .5, 2.5, { tint: vary(.06), s0: .8, s1: 1.9 }); c.shade.push({ x: p.x, z: p.z, r: 1.4, a: .38 }); }
       
       
      for (let n = 0, m = c.tiny ? 1 : R < 6 ? 2 : c.big ? 5 : 3; n < m; n++) { const r = lerp(1.5, c.big ? 3.2 : 2.5, rnd()), p = spot({ free: .7, edge: .6, slope: .5, sep: r * .8, tries: 60 }); if (!p) continue; take(p, r * .45, 'bed'); patch(p, r, { hard: true, col: n % 2 ? bank : bed, gk: .9, grass: 'clear' }); strew(K.pebble, p.x, p.z, Math.round(r * 12), .2, r * 1.05, { tint: vary(.07), s0: .8, s1: 2.2 }); strew(K.heath, p.x, p.z, 3, r * .7, r * 1.2, { tint: vary(.07), s0: .9, s1: 1.5 }); }
      for (let n = 0, m = c.tiny ? 2 : Math.round(R * .95); n < m; n++) { const p = spot({ free: 1, edge: .8, slope: .55, sep: 1.3, tries: 60 }); if (!p) continue; take(p, .9, 'heath'); const k = 3 + (rnd() * 4 | 0); for (let i = 0; i < k; i++) { const a = rnd() * TAU, d = i ? .6 + rnd() * .8 : 0, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (c.ok(x, z) && c.sv.free(x, z) > .6) S.add(K.heath[i % 2], x, Y(x, z) - .03, z, { ry: rnd() * TAU, s: (i ? .8 : 1.15) * (.85 + rnd() * .5), nor: nor(x, z, .6), tint: vary(.07)() }); } c.shade.push({ x: p.x, z: p.z, r: 1.2, a: .28 }); }
      wash(Math.round(R / 2.5), 1.8, 3.4, { col: C('#7f66ae'), gk: .5, grass: 'tint', tint: [.74, .66, 1] }); wash(Math.round(R / 4), 1.5, 2.6, { col: bed, gk: .6, grass: 'tint', tint: [1.04, 1, 1.04], shrink: .65 });
      cover(K.plume, Math.round(R * R * 1.8), { seed: 21, gain: 1.2, base: -.1, tint: vary(.08) }); cover(K.fern, Math.round(R * R * 1.4), { seed: 63, f: .45, base: -.05 });
      for (let i = 0, m = Math.round(R * R * .16); i < m; i++) { const p = spot({ free: .6, edge: .4, slope: .8, tries: 3 }); if (p) S.add(K.pebble[i % 3], p.x, p.y - .02, p.z, { ry: rnd() * TAU, s: .6 + rnd() * .9, nor: nor(p.x, p.z), tint: vary(.06)() }); }
    } },
  };

   
  function ground(rec, L) {
    const isl = rec.isl, land = landOf(isl), undo = rec.undo = { col: null, land, grass: [] }, pt = L.patches, sh = L.shade; if (!pt.length && !sh.length) return;
    const gx = isl.group.position.x, gy = isl.group.position.y, gz = isl.group.position.z, c = new T.Color();
     
    const wAt = (x, z, hardOnly) => { let best = null, bw = 0; for (const p of pt) { if (hardOnly && !p.hard) continue; const d0 = Math.hypot(p.x - x, p.z - z); if (d0 > p.r * 1.6) continue; const d = d0 / (p.r * p.k(x, z)); const w = p.hard ? smooth(1.12, .9, d) : smooth(1.15, .35, d); if (w > bw) { bw = w; best = p; } } return [best, bw]; };
    const shAt = (x, z) => { let lit = 1; for (const o of sh) { const d = Math.hypot(o.x - x, o.z - z); if (d < o.r) { const t = 1 - d / o.r; lit *= 1 - o.a * t * t * (3 - 2 * t); } } return lit; };
    if (land && land.geometry.attributes.color && land.geometry.attributes.normal) { const g = land.geometry, P = g.attributes.position, Nn = g.attributes.normal, K = g.attributes.color; undo.col = K.array.slice(); let ch = 0;
      for (let i = 0; i < P.count; i++) { if (Nn.getY(i) < .62) continue; const x = P.getX(i), z = P.getZ(i), [p, w] = wAt(x, z), lit = shAt(x, z); if ((!p || w < .02) && lit > .99) continue; c.setRGB(K.getX(i), K.getY(i), K.getZ(i)); if (p && p.col) { const t = Math.hypot(p.x - x, p.z - z) / (p.r * p.k(x, z)); c.lerp(p.rim && t > .7 ? p.rim : p.col, w * p.gk); } if (lit < .99) { c.r *= lerp(1, lit, .7); c.g *= lerp(1, lit, .62); c.b *= lerp(1, lit, .5); } K.setXYZ(i, c.r, c.g, c.b); ch++; }
      if (ch) K.needsUpdate = true; else undo.col = null; }
     
    const M = new T.Matrix4(), v = V3(), R2 = (isl.R * 1.15) ** 2;
    for (const m of grassM) { if (!m.parent || !m.boundingSphere) continue; v.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - gx, v.z - gz) > m.boundingSphere.radius + isl.R * 1.15 || Math.abs(v.y - gy) > m.boundingSphere.radius + 6) continue;
      const A = m.instanceMatrix.array, n = m.instanceMatrix.count, mw = m.matrixWorld.elements, ox = mw[12], oy = mw[13], oz = mw[14]; let touched = false;
      for (let i = 0; i < n; i++) { const o = i * 16, x = A[o + 12] + ox - gx, y = A[o + 13] + oy - gy, z = A[o + 14] + oz - gz; if (x * x + z * z > R2) continue; const h = isl.local(x, z); if (h < -1e3 || Math.abs(y - h) > 1.2) continue;
        const [p, w] = wAt(x, z), lit = shAt(x, z); if ((!p || w < .15) && lit > .97) continue; const keepM = A.slice(o, o + 16), keepC = m.instanceColor ? m.instanceColor.array.slice(i * 3, i * 3 + 3) : null; let did = false;
        if (p && p.grass === 'clear' && w > .5) { A[o] = A[o + 1] = A[o + 2] = A[o + 4] = A[o + 5] = A[o + 6] = A[o + 8] = A[o + 9] = A[o + 10] = 0; did = true; }
        else if (m.instanceColor) { const cc = m.instanceColor.array, k = i * 3; if (p && p.grass === 'tint' && w > .15) { cc[k] *= lerp(1, p.tint[0], w); cc[k + 1] *= lerp(1, p.tint[1], w); cc[k + 2] *= lerp(1, p.tint[2], w); if (p.shrink) { const s = lerp(1, p.shrink, w); for (const q of [0, 1, 2, 4, 5, 6, 8, 9, 10]) A[o + q] *= s; } did = true; } if (lit < .97) { cc[k] *= lit; cc[k + 1] *= lerp(1, lit, .86); cc[k + 2] *= lerp(1, lit, .62); did = true; } }
        if (did) { undo.grass.push([m, i, keepM, keepC]); touched = true; } }
      if (touched) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
  }
  function unground(rec) { const u = rec.undo; if (!u) return; rec.undo = null;
    if (u.col && u.land && u.land.geometry.attributes.color && u.land.geometry.attributes.color.array.length === u.col.length) { u.land.geometry.attributes.color.array.set(u.col); u.land.geometry.attributes.color.needsUpdate = true; }
    const seen = new Set(); for (const [m, i, mm, cc] of u.grass) { if (!m.instanceMatrix) continue; m.instanceMatrix.array.set(mm, i * 16); if (cc && m.instanceColor) m.instanceColor.array.set(cc, i * 3); seen.add(m); } for (const m of seen) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }

   
  const recs = new Map(), built = []; let frame = 0, clock = 0, lastList = -1e9, lastBuild = 0, warm = false, job = null;
  const themeOf = key => { for (const k in themes) if (themes[k].test.test(key)) return k; return null; };
  function list() { for (const key in ISLES) { if (recs.has(key)) continue; const th = themeOf(key), isl = ISLES[key]; if (!th || !isl || !isl.group || !isl.local || isl.R < 2.6) continue; recs.set(key, { key, isl, theme: th, solid: null, plant: null, undo: null, sig: '', at: -1e9, tris: 0 }); } }
  const shown = isl => { if (isl.group.position.y < -1000) return false; for (let o = isl.group; o; o = o.parent) if (!o.visible) return false; return isl.gate ? !!isl.gate() : true; };
  function drop(rec) { unground(rec); for (const k of ['solid', 'plant']) if (rec[k]) { rec[k].parent && rec[k].parent.remove(rec[k]); rec[k].geometry.dispose(); rec[k] = null; } const i = built.indexOf(rec); if (i >= 0) built.splice(i, 1); rec.tris = 0; }
  function build(rec) {
     

    const T0 = performance.now(); let k;
    if (!KIT[rec.theme]) { KIT[rec.theme] = kits[rec.theme](); k = 0; }
    else if (!rec.sv && !rec.sg && scan(clock)) return false;  
    else if (!rec.sv) { if (!rec.sg) rec.sg = surveyG(rec.isl); const e = T0 + (typeof state !== 'undefined' && state.play ? DRESS.slice : 1e9); let r; do r = rec.sg.next(); while (!r.done && performance.now() < e); k = 1; if (!r.done) return false; rec.sg = null; rec.sv = r.value; }
    else if (!rec.L) { rec.L = layout(rec); k = 2; }
    else if (!rec.grounded) { drop(rec); ground(rec, rec.L); rec.grounded = 1; k = 3; }
    else { const L = rec.L; rec.grounded = 0; rec.solid = L.S.mesh(MAT.land); rec.plant = L.P.mesh(MATP); rec.sig = L.sig; rec.at = clock; rec.tris = (L.S.i.length + L.P.i.length) / 3; for (const b of [L.S, L.P]) b.p = b.n = b.c = b.g = b.o = b.i = null; rec.sv = rec.L = null;
      for (const q of ['solid', 'plant']) if (rec[q]) { rec.isl.group.add(rec[q]); rec[q].updateMatrix(); rec[q].updateMatrixWorld(true); }
      built.push(rec); if (!rec.solid && !rec.plant) rec.empty = 1; k = 4; }
    const ms = performance.now() - T0; DRESS.t[k] = Math.max(DRESS.t[k], ms); DRESS.ms = Math.max(DRESS.ms, ms); return k === 4;
  }
  const _c = V3(), _was = V3(1e9), EV = (window.HELD || {}).even !== 0 ? 4 : 1;  
  const distTo = rec => { const g = rec.isl.group.position; return Math.hypot(g.x - _c.x, g.y - _c.y, g.z - _c.z) - rec.isl.R; };
   
  const firGuard = { x: 0, y: -9999, z: 0, r: 1 }; canopies.push(firGuard);
  function firs() {
    firGuard.y = -9999; if (typeof hero === 'undefined' || state.zip || state.frostMove || (typeof griffin !== 'undefined' && griffin && griffin.mode === 'ride')) return; const p = hero.pos, cq = Math.cos(camPit()), cx = p.x + Math.sin(state.camYaw) * cq * 6.2, cz = p.z + Math.cos(state.camYaw) * cq * 6.2, cy = p.y + 1.5 + Math.sin(camPit()) * 6.2;
    for (const r of built) { if (!r.plant || !r.firs || !r.firs.length) continue; const g = r.isl.group.position; if (Math.abs(p.x - g.x) > r.isl.R + 8 || Math.abs(p.z - g.z) > r.isl.R + 8 || Math.abs(p.y - g.y) > 12) continue;
      for (const f of r.firs) { const x = g.x + f.x, z = g.z + f.z, y = g.y + f.y, dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), R = .85 * f.s; const cd = Math.hypot(cx - x, cz - z); if (cd < 1.3 * f.s && cy < y + 5 * f.s && cy > y - 1 && d > R + .8) { firGuard.x = x; firGuard.z = z; firGuard.y = cy; firGuard.r = 1.3 * f.s; }
        if (d < R && p.y > y - 1 && p.y < y + 3 * f.s) { const k = R / Math.max(d, .001); p.x = x + dx * k; p.z = z + dz * k; } } }
  }
  tick.push((t, dt) => {
    firs(); frame++; clock += dt || 1 / 60; if (typeof camera === 'undefined' || typeof ISLES === 'undefined') return; _c.copy(camera.position);
    if (clock - lastList > 2) { lastList = clock; list(); }
     
    if (frame % 5 === 0) for (const th in kits) if (!KIT[th]) { let has = false; for (const r of recs.values()) if (r.theme === th) { has = true; break; } if (has) { const T0 = performance.now(); KIT[th] = kits[th](); DRESS.t[0] = Math.max(DRESS.t[0], performance.now() - T0); break; } }
    if (typeof CULL !== 'undefined' && !CULL.ran) return;  
    if (!warm && frame > 20) { warm = true; try { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('color', new T.Float32BufferAttribute(9, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(3, 1)); g.setAttribute('aOrg', new T.Float32BufferAttribute(12, 4)); const m = new T.Mesh(g, MATP); m.receiveShadow = true; if (renderer.compile) renderer.compile(m, camera, scene); g.dispose(); } catch (e) {} }
     
     
     
    { const ri = renderer.info.render; if (ri.calls < keepLo[1]) { keepLo[0] = ri.triangles; keepLo[1] = ri.calls; }
      if (frame % 10 === 0) { if (keepLo[1] > DRESS.maxCalls || keepLo[0] > DRESS.maxTris) DRESS.k = Math.max(.22, DRESS.k * .86); else if (keepLo[1] < DRESS.maxCalls - 14 && keepLo[0] < DRESS.maxTris - 60000) DRESS.k = Math.min(1, DRESS.k * 1.04); keepLo[0] = keepLo[1] = 1e9; } }
    const cj = _was.distanceToSquared(_c) > 4; if (cj || frame % EV === 0) { _was.copy(_c); for (const rec of built) { const d = distTo(rec); if (rec.plant) rec.plant.visible = d < DRESS.plantFar * DRESS.k; if (rec.solid) rec.solid.visible = d < DRESS.solidFar * DRESS.k; } }
    if (job) { if (!shown(job.isl)) { job.sv = job.L = job.sg = null; job = null; } else if (build(job)) { job = null; _was.x = 1e9; lastBuild = frame; DRESS.n++; } return; }
    if (frame - lastBuild < DRESS.every || EV > 1 && frame % 4 !== 2) return;
     
    let best = null, bd = DRESS.reach; for (const rec of recs.values()) { if (rec.solid || rec.plant || rec.empty) { if (rec.at > -1e8 && clock - rec.at > 20 && rec.check !== (rec.check = stations.length + '_' + colliders.length) && distTo(rec) < 60) { const s = survey(rec.isl, true).sig; if (s !== rec.sig) { best = rec; break; } } continue; } const d = distTo(rec); if (d < bd && shown(rec.isl)) { bd = d; best = rec; } }
    if (best) job = best;
    if (built.length > DRESS.keep) { let far = null, fd = 0; for (const r of built) { const d = distTo(r); if (d > fd) { fd = d; far = r; } } if (far && fd > DRESS.reach * 1.2) drop(far); }
     
    if (frame % 120 === 0) for (const rec of built.slice()) if (!shown(rec.isl) && distTo(rec) > DRESS.reach * 1.5) drop(rec);
  });
  const keepLo = [1e9, 1e9];
  const DRESS = window.DRESS = { slice: 2.5, themes, kits, KIT, Buf, MATP, recs, built, reach: 200, plantFar: 95, solidFar: 210, k: 1, maxCalls: 238, maxTris: 740000, every: 3, keep: 30, ms: 0, n: 0, t: [0, 0, 0, 0, 0],
    stats() { let tris = 0; for (const r of built) tris += r.tris; return { built: built.length, tris, slowest: +DRESS.ms.toFixed(1), t: DRESS.t.map(v => +v.toFixed(1)), builds: DRESS.n }; },
    debug(key) { const rec = recs.get(key), isl = rec.isl; scan(1e9 + Math.random()); const all = cand.slice(), top = []; let base = null; for (const q of [null, ...all]) { cand.length = 0; if (q) cand.push(q); const sv = survey(isl); if (!q) { base = sv.taken; continue; } if (sv.taken > base) top.push([sv.taken - base, q.o.name || q.o.type, q.inst ? 'inst' + q.o.count : q.o.geometry.attributes.position.count, +q.r.toFixed(1), q.o.material && q.o.material.transparent ? 'T' : '', q.o.visible ? '' : 'hid']); } cand.length = 0; cand.push(...all); const sv = survey(isl); let map = ''; const half = isl.R * 1.12; for (let z = -half; z <= half; z += 1) { for (let x = -half; x <= half; x += .5) map += isl.local(x, z) < -1e3 ? ' ' : sv.free(x, z) <= 0 ? '#' : sv.free(x, z) < 1.2 ? '+' : '.'; map += '\n'; } return { map, base, top: top.sort((a, b) => b[0] - a[0]).slice(0, 14) }; },
    sigOf(key) { return survey(recs.get(key).isl, true).sig; },
    surveyOf(key) { scan(1e9 + Math.random()); return survey(recs.get(key).isl); },
    redo() { for (const r of built.slice()) drop(r); for (const r of recs.values()) { r.empty = 0; r.at = -1e9; } } };
})();
