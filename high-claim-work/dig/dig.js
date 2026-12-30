/* dig.js: soft ground he can really dig into. One patch on the first isle of the storm belt.
   The ground there is a small map of depths. A swing lowers a round scoop where he is looking; then the banks slump, so no slope is ever
   steeper than he can walk up. A pit with no way out cannot be dug, there are no overhangs, and the floor stops 2.7 m down.
   Walking, falling, gliding, the griffin and the camera all read the island's own height lookup (isl.at / isl.local), which this file answers inside the patch.
   Save, additive: S.dig = { b1: { v, d: depths as text, f: finds taken, o: 1 once the hatch is open } }. Nothing is written before the first swing.
   Load after feats.js and before main.js. HELD.dig: with it off nothing here exists and S.dig is left as it is. */
const digs = (() => {
  if (!(window.HELD && window.HELD.dig)) return null;
  const isl = belt1, LX = 1, LZ = -4.5, KEY = 'b1', CX = isl.x + LX, CZ = isl.z + LZ;
  const K = { cell: .44, n: 25, lim: 1.12, deep: 2.7, flat: 1.62, edge: 4.05, scoop: .95, wide: 1.32, bite: .15, beat: .5, slow: .5, reach: [1.45, .75], pull: 1.12 };
  const N = K.n, HALF = (N - 1) / 2 * K.cell, NN = N * N, base0 = isl.local, at0 = isl.at, b0 = (dx, dz) => base0(LX + dx, LZ + dz);
  const floorY = b0(0, 0) - K.deep; // height of the pit floor, measured on the island
  const D = new Float32Array(NN), E = new Float32Array(NN), M = new Float32Array(NN), Bm = new Float32Array(NN), Ao = new Float32Array(NN), T1 = new Float32Array(NN); // dug, eased (what is seen and stood on), deepest allowed, rim heap, shade
  let volMax = 0, heap = 0, heapE = 0, moving = 0, ready = false;

  /* ---------- the map of depths ---------- */
  const NEAR = [[-1, 1], [1, 1], [-N, 1], [N, 1], [-N - 1, 1.414], [-N + 1, 1.414], [N - 1, 1.414], [N + 1, 1.414]].map(q => [q[0], q[1] * K.cell]); // the neighbours of a cell and how far off they are
  for (let i = 0; i < NN; i++) {
    const x = ((i % N) - (N - 1) / 2) * K.cell, z = ((i / N | 0) - (N - 1) / 2) * K.cell, r = Math.hypot(x, z), h = b0(x, z);
    M[i] = r > K.edge ? 0 : Math.max(0, h - floorY - Math.max(0, r - K.flat) * K.pull); if (r < 1.2) M[i] += .06;
    const k = clamp(1 - Math.abs(r - 4.42) / .62); Bm[i] = k * k * (3 - 2 * k) * (.2 + .14 * noise(x * 1.1, 7, z * 1.1) + .05 * noise(x * 3, 9, z * 3)) * (Math.abs(Math.atan2(z, x) - 1.2) < .5 ? .25 : 1); // the heap leaves a way in on one side
  }
  for (let q = 0; q < 60; q++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const a = j * N + i; for (const [o, l] of NEAR) M[a] = Math.min(M[a], M[a + o] + K.lim * l); }
  const live = []; for (let i = 0; i < NN; i++) { if (M[i] > .02) live.push(i); volMax += M[i]; }
  const slump = (A, times) => { let moved = 0; for (let q = 0; q < times; q++) { let any = 0; for (const a of live) for (const [o, l] of NEAR) { const b = a + o, L = K.lim * l, e = A[a] - A[b] - L; if (e <= .002) continue; const m = Math.min(e / 2, M[b] - A[b]); if (m > 0) { A[b] += m; A[a] -= m; any += m; } const e2 = A[a] - A[b] - L; if (e2 > .002) { A[a] -= e2; any += e2; } } moved += any; if (any < .002) break; } return moved; };
  // smooth sheet over the cells: a soft three by three blend, so the slope between cells never exceeds the slump rule
  const w3 = f => [.5 * (.5 - f) * (.5 - f), .75 - f * f, .5 * (.5 + f) * (.5 + f)];
  function sample(A, dx, dz) { const u = (dx + HALF) / K.cell, v = (dz + HALF) / K.cell, i = Math.round(u), j = Math.round(v); if (i < 1 || j < 1 || i > N - 2 || j > N - 2) return 0; const fu = u - i, fv = v - j, a0 = .5 * (.5 - fu) * (.5 - fu), a1 = .75 - fu * fu, a2 = .5 * (.5 + fu) * (.5 + fu), c = j * N + i; return (.5 * (.5 - fv) * (.5 - fv)) * (A[c - N - 1] * a0 + A[c - N] * a1 + A[c - N + 1] * a2) + (.75 - fv * fv) * (A[c - 1] * a0 + A[c] * a1 + A[c + 1] * a2) + (.5 * (.5 + fv) * (.5 + fv)) * (A[c + N - 1] * a0 + A[c + N] * a1 + A[c + N + 1] * a2); }
  const drop = (dx, dz) => dx * dx + dz * dz > 27 ? 0 : sample(E, dx, dz) - heapE * sample(Bm, dx, dz);
  isl.local = (px, pz) => { const h = base0(px, pz), dx = px - LX, dz = pz - LZ; const q = dx * dx + dz * dz; return h < -1e3 || q > 27 ? h : q < 1.5 ? Math.max(h - drop(dx, dz), floorY + .04) : h - drop(dx, dz); };
  isl.at = (wx, wz) => { const h = at0(wx, wz), dx = wx - CX, dz = wz - CZ, q = dx * dx + dz * dz; return h < -1e3 || q > 27 ? h : q < 1.5 ? Math.max(h - drop(dx, dz), isl.y + floorY + .04) : h - drop(dx, dz); };
  // keeps rocks, drums and machines off the patch. It sits far below, so nobody ever bumps into it (broken rocks do the same)
  colliders.push({ x: CX, z: CZ, r: 4.7, y0: -1000, y1: -999 });

  /* ---------- saving ---------- */
  const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', STEP = .05;
  const slot = make => { let d = S.dig; if (!d) { if (!make) return null; d = S.dig = {}; } if (!d[KEY] && make) d[KEY] = { v: 1, d: '', f: [], o: 0 }; return d[KEY] || null; };
  const write = () => { let s = ''; for (const a of live) s += AB[clamp(Math.round(D[a] / STEP), 0, 61)]; slot(true).d = s; Save.dirty = true; };
  function read() { const s = slot(); D.fill(0); if (s && s.v === 1 && s.d && s.d.length === live.length) live.forEach((a, i) => D[a] = Math.min(M[a], Math.max(0, AB.indexOf(s.d[i])) * STEP)); slump(D, 60); E.set(D); measure(); heapE = heap; }
  const measure = () => { let v = 0; for (const a of live) v += D[a]; heap = smooth(0, .55, v / volMax); return v / volMax; };

  /* ---------- the sheet of earth ---------- */
  const oldGeo = isl.group.children[0].geometry, op = oldGeo.attributes.position, RS = 5.25;
  for (let i = 0; i < op.count; i += 3) { let inn = true; for (let j = i; j < i + 3 && inn; j++) if (op.getY(j) < -2.5 || Math.hypot(op.getX(j) - LX, op.getZ(j) - LZ) > RS - .1) inn = false; if (inn) for (let j = i + 1; j < i + 3; j++) op.setXYZ(j, op.getX(i), op.getY(i), op.getZ(i)); } op.needsUpdate = true;
  const Q = 64, sp = RS * 2 / Q, idx = new Int32Array((Q + 1) * (Q + 1)).fill(-1), vx = []; // points of a square grid, those near the rim pulled onto the circle
  for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) { let x = -RS + i * sp, z = -RS + j * sp, r = Math.hypot(x, z); if (r > RS + sp * .7) continue; if (r > RS) { x *= RS / r; z *= RS / r; } idx[j * (Q + 1) + i] = vx.length; vx.push([x, z]); }
  const V = vx.length, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), col = new Float32Array(V * 3), inf = new Float32Array(V * 3), by = new Float32Array(V), gx = new Float32Array(V), gz = new Float32Array(V), wi = new Int32Array(V), ww = new Float32Array(V * 9), wx = new Float32Array(V * 9), wz = new Float32Array(V * 9), hid = new Uint8Array(V);
  // turned earth: low furrows that go flat where he digs and at the grass. The shader paints its rows with the same formula
  const furrow = (x, z) => { const r = Math.hypot(x, z); return (Math.sin((x * .8 + z * .6) * 8.6 + 1.5 * Math.sin(x * .9 + 1) + 1.3 * Math.sin(z * 1.1)) * .05 + (noise(x * 2.3, 3, z * 2.3) - .5) * .11) * clamp((4.55 - r) / .7); };
  const fur = new Float32Array(V), fux = new Float32Array(V), fuz = new Float32Array(V); vx.forEach(([x, z], v) => { fur[v] = furrow(x, z); fux[v] = (furrow(x + .06, z) - furrow(x - .06, z)) / .12; fuz[v] = (furrow(x, z + .06) - furrow(x, z - .06)) / .12; });
  { const c = new T.Color(); vx.forEach(([x, z], v) => { const h = b0(x, z), r = Math.hypot(x, z), e = .3; by[v] = h + (r > RS - .02 ? -.05 : .02); gx[v] = (b0(x + e, z) - b0(x - e, z)) / (2 * e); gz[v] = (b0(x, z + e) - b0(x, z - e)) / (2 * e); isl.ground(LX + x, LZ + z, h, c); col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b; pos[v * 3] = x; pos[v * 3 + 2] = z; hid[v] = r < .97 ? 1 : 0;
      const u = (x + HALF) / K.cell, w = (z + HALF) / K.cell, i = clamp(Math.round(u), 1, N - 2), j = clamp(Math.round(w), 1, N - 2), fu = clamp(u - i, -.5, .5), fv = clamp(w - j, -.5, .5), a = w3(fu), b = w3(fv), da = [fu - .5, -2 * fu, fu + .5], db = [fv - .5, -2 * fv, fv + .5]; wi[v] = j * N + i; for (let q = 0; q < 9; q++) { const p = q % 3, s = q / 3 | 0; ww[v * 9 + q] = a[p] * b[s]; wx[v * 9 + q] = da[p] * b[s] / K.cell; wz[v * 9 + q] = a[p] * db[s] / K.cell; } }); }
  const tri = [], triOpen = []; for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = idx[j * (Q + 1) + i], b = idx[j * (Q + 1) + i + 1], c = idx[(j + 1) * (Q + 1) + i], d = idx[(j + 1) * (Q + 1) + i + 1]; for (const t of (i + j) % 2 ? [[a, c, b], [b, c, d]] : [[a, c, d], [a, d, b]]) { if (t.some(q => q < 0)) continue; tri.push(...t); if (!t.some(q => hid[q])) triOpen.push(...t); } }
  const geo = new T.BufferGeometry(), dyn = a => { const q = new T.BufferAttribute(a, 3); q.setUsage(T.DynamicDrawUsage); return q; };
  geo.setAttribute('position', dyn(pos)); geo.setAttribute('normal', dyn(nor)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setAttribute('inf', dyn(inf));
  const iFull = new T.BufferAttribute(new Uint16Array(tri), 1), iOpen = new T.BufferAttribute(new Uint16Array(triOpen), 1); geo.setIndex(iFull); geo.boundingSphere = new T.Sphere(V3(0, floorY + 1.4, 0), RS + 1.5);
  function shape() { // about 3,300 points, only while the earth is moving
    for (let q = 0; q < 2; q++) { const A = q ? T1 : E, O = q ? Ao : T1; for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) { const c = j * N + i; O[c] = (A[c] + A[c - 2] + A[c + 2] + A[c - 2 * N] + A[c + 2 * N] + A[c - N - 1] + A[c - N + 1] + A[c + N - 1] + A[c + N + 1]) / 9; } }
    for (let v = 0; v < V; v++) { const c = wi[v], o = v * 9; let e = 0, m = 0, a = 0, dx = 0, dz = 0; for (let q = 0; q < 9; q++) { const k = c + (q % 3) - 1 + ((q / 3 | 0) - 1) * N, w = ww[o + q], ee = E[k], bb = Bm[k] * heapE; e += ee * w; m += bb * w; a += Ao[k] * w; dx += (ee - bb) * wx[o + q]; dz += (ee - bb) * wz[o + q]; }
      const fk = clamp(1 - e / .22) * (1 - heapE * .3), nx = dx - gx[v] - fux[v] * fk, nz = dz - gz[v] - fuz[v] * fk, l = 1 / Math.hypot(nx, 1, nz), t = v * 3; pos[t + 1] = by[v] - e + m + fur[v] * fk; nor[t] = nx * l; nor[t + 1] = l; nor[t + 2] = nz * l; inf[t] = e; inf[t + 1] = m; inf[t + 2] = clamp(1 - Math.max(0, e - a) * .42 - e * .06, .56, 1); }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.inf.needsUpdate = true;
  }
  /* the look of the earth: four layers, each with its own PATTERN (rows, flecks, bands, pebbles), so they are told apart without colour */
  const mat = flat({ rim: .22 }), obc = mat.onBeforeCompile;
  mat.onBeforeCompile = s => { obc(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 inf; varying vec3 vInf; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInf = inf; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vInf; varying vec3 vP;
float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
vec3 cell(vec2 p){ vec2 i = floor(p), f = fract(p), b = step(.5, f) - 1.; float d1 = 9., d2 = 9., id = 0.; vec2 g; float d;
  g = b; d = length(g + .5 + .32 * (vec2(h2(i + g), h2(i + g + 7.)) - .5) * 2. - f); d1 = d; id = h2(i + g + 3.);
  g = b + vec2(1., 0.); d = length(g + .5 + .32 * (vec2(h2(i + g), h2(i + g + 7.)) - .5) * 2. - f); if (d < d1) { d2 = d1; d1 = d; id = h2(i + g + 3.); } else d2 = min(d2, d);
  g = b + vec2(0., 1.); d = length(g + .5 + .32 * (vec2(h2(i + g), h2(i + g + 7.)) - .5) * 2. - f); if (d < d1) { d2 = d1; d1 = d; id = h2(i + g + 3.); } else d2 = min(d2, d);
  g = b + vec2(1., 1.); d = length(g + .5 + .32 * (vec2(h2(i + g), h2(i + g + 7.)) - .5) * 2. - f); if (d < d1) { d2 = d1; d1 = d; id = h2(i + g + 3.); } else d2 = min(d2, d);
  return vec3(d1, d2 - d1, id); }`)
      .replace('#include <color_fragment>', `{ vec2 q = vP.xz; float n1 = vn(q * 1.25), n2 = vn(q * 5.3), n3 = vn(q * 13.) * .6 + .4 * mix(.5, vn(q * 34.), 1. - smoothstep(5., 13., length(vFogRel))), r = length(q), near = 1. - smoothstep(16., 40., length(vFogRel));
  float dep = vInf.x + (n1 - .5) * .22 * smoothstep(.1, .5, vInf.x);
  vec3 cr = cell(q * 5.2), pb = cell(q * 5.4 + n1 * .4), pc = cell(q * 10.5 + 5.);
  // untouched ground: raked rows with crumbs, so it reads as worked, soft earth
  float row = .5 + .5 * sin((q.x * .8 + q.y * .6) * 8.6 + 1.5 * sin(q.x * .9 + 1.) + 1.3 * sin(q.y * 1.1));
  vec3 top = mix(vec3(.088, .045, .028), vec3(.25, .15, .094), row * .7 + n2 * .3) * mix(.9, (1.2 - .62 * cr.x) * (.8 + .4 * n3), near);
  // loam: dark, with scattered pale flecks and crumbs
  vec3 loam = mix(vec3(.135, .074, .048), vec3(.21, .12, .078), n2 * .6 + n1 * .4) * mix(.9, (1.16 - .5 * cr.x) * (.8 + .2 * n2) * (.84 + .32 * n3), near); vec3 heap = loam * 1.12; vec3 fl = cell(q * vec2(9.5, 6.) + n1 * 3.); loam = mix(loam, vec3(.42, .31, .21), near * smoothstep(.19, .12, fl.x) * step(.70, fl.z));
  // clay: level bands, light and dark
  float bd = sin(dep * 34. + n1 * 2.4); vec3 clay = mix(vec3(.205, .088, .052), vec3(.46, .27, .155), smoothstep(-.35, .45, bd)) * (.9 + .2 * n3);
  // gravel: pale pebbles set in dark grit
  float big = smoothstep(.50 * (.62 + .38 * pb.z), .50 * (.62 + .38 * pb.z) - .09, pb.x), sm = smoothstep(.36, .27, pc.x);
  vec3 grav = mix(vec3(.15, .135, .15), vec3(.27, .255, .28) * (.75 + .5 * pc.z), sm * mix(.4, 1., near)); grav = mix(grav, mix(vec3(.27, .255, .29), vec3(.50, .48, .50), pb.z) * (1.14 - 1.05 * pb.x * pb.x * 2.), big * mix(.55, 1., near));
  vec3 e = mix(top, loam, smoothstep(.03, .14, dep)); e = mix(e, clay, smoothstep(.80, .87, dep)); e = mix(e, grav, smoothstep(1.62, 1.72, dep));
  e *= 1. - .45 * (smoothstep(.05, .10, dep) * smoothstep(.24, .15, dep) + smoothstep(.76, .82, dep) * smoothstep(.90, .85, dep) + smoothstep(1.57, 1.64, dep) * smoothstep(1.76, 1.69, dep)); // a dark seam where layers meet
  e = mix(e, heap, smoothstep(.01, .06, vInf.y) * smoothstep(.12, .0, vInf.x)); // what he threw out lies on the rim
  float g = smoothstep(4.34, 4.86, r + (n1 - .5) * .7 + (n2 - .5) * .6 + (n3 - .5) * .5 - min(vInf.y, .2) * 1.5); // ragged edge back to the island's own ground
  diffuseColor.rgb = mix(e, vColor.rgb, g) * vInf.z; }`); };
  { const k0 = mat.customProgramCacheKey; mat.customProgramCacheKey = () => 'dig1' + k0(); }
  const grp = new T.Group(); grp.position.set(CX, isl.y, CZ); scene.add(grp);
  const sheet = new T.Mesh(geo, mat); sheet.castShadow = sheet.receiveShadow = true; grp.add(sheet);

  /* the pine that leans over the patch would stand in the camera's way whenever he is in the pit: it is left out */
  { const m4 = new T.Matrix4(), p = V3(), z = new T.Matrix4().makeScale(0, 0, 0); for (const m of scene.children) if (m.isInstancedMesh && m.geometry === pineGeo) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); p.setFromMatrixPosition(m4); if (Math.hypot(p.x - CX, p.z - CZ) < 7 && Math.abs(p.y - isl.y) < 4) { m.setMatrixAt(i, z); m.instanceMatrix.needsUpdate = true; const c = colliders.find(q => Math.hypot(q.x - p.x, q.z - p.z) < .1 && q.r < .6); if (c) { c.y0 = -1000; c.y1 = -999; } } } }
  /* clear the plants off the patch */
  { const m4 = new T.Matrix4(), p = V3(), z = new T.Matrix4().makeScale(0, 0, 0); for (const m of scene.children) { if (!m.isInstancedMesh || !m.boundingSphere || ![MAT.grass, MAT.plant].includes(m.material) || Math.hypot(m.boundingSphere.center.x - CX, m.boundingSphere.center.z - CZ) > m.boundingSphere.radius + 6) continue; let hit = false; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); p.setFromMatrixPosition(m4); const r = Math.hypot(p.x - CX, p.z - CZ); if (r < 4.55 + .4 * noise(p.x * 1.7, 2, p.z * 1.7) && Math.abs(p.y - isl.y) < 4) { m.setMatrixAt(i, z); hit = true; } } if (hit) m.instanceMatrix.needsUpdate = true; } }

  /* ---------- things in and round the ground ---------- */
  const mk = (g, m = MAT.prop, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; grp.add(o); return o; };
  const wood = C('#8d583f'), dark = C('#5a3834'), bronze = C('#94663c'), bright = C('#dcae5c'), rope = C('#d9b98a'), stone = C('#8f86a0');
  const lit = (g, c, k = 0) => paint(g, c, k), round = g => { const p = g.attributes.position, n = g.attributes.normal, e = V3(), m = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), q = m.get(k) || V3(); q.x += n.getX(i); q.y += n.getY(i); q.z += n.getZ(i); m.set(k, q); } for (let i = 0; i < p.count; i++) { e.copy(m.get(key(i))).normalize(); n.setXYZ(i, e.x, e.y, e.z); } return g; }, /* one soft normal per corner */ rb = (w, h, d, r = .03) => new T.RoundedBoxGeometry(w, h, d, 1, r), up1 = V3(0, 1, 0);
  const rod = (a, b, r, c, n = 7) => { const L = a.distanceTo(b), g = new T.CylinderGeometry(r, r, L, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up1, b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return lit(g, c); };
  let props, turf;
  // stakes and a slack rope round the soft ground, open on the side he comes from: the shape that says "this patch is different"
  { const P = [], n = 9, R1 = 5.05, tops = []; for (let i = 0; i < n; i++) { const a = 1.2 + .42 + i / (n - 1) * (6.283 - .84), x = Math.cos(a) * R1, z = Math.sin(a) * R1, h = b0(x, z), t = (hash3(i, 4, 1) - .5) * .22, u = (hash3(i, 8, 2) - .5) * .22, H = i % (n - 1) ? .82 : 1.5; const A = V3(x, h - .25, z), Bt = V3(x + t, h + H, z + u);
      P.push(rod(A, Bt, .055, i % 2 ? wood : dark, 8), lit(move(ICO(.07, 1), Bt.x, Bt.y, Bt.z, 0, 0, 0, 1, .7, 1), wood), lit(move(TOR(.075, .022, 6, 12), lerp(A.x, Bt.x, .84), lerp(A.y, Bt.y, .84), lerp(A.z, Bt.z, .84), Math.PI / 2), rope)); tops.push(V3(lerp(A.x, Bt.x, .84), lerp(A.y, Bt.y, .84), lerp(A.z, Bt.z, .84)));
      if (!(i % (n - 1))) { const f = new T.Shape([[0, 0], [.52, -.13], [0, -.3]].map(q => new T.Vector2(...q))), g = new T.ExtrudeGeometry(f, { depth: .02, bevelEnabled: false }); P.push(lit(move(g, Bt.x, Bt.y - .06, Bt.z, 0, a + 1.2, 0), (v, c) => c.set(v.y > Bt.y - .22 ? '#f3e4c4' : '#c4573f'))); } }
    for (let i = 0; i < n - 1; i++) { const a = tops[i], b = tops[i + 1], pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(V3(lerp(a.x, b.x, t), lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * .3, lerp(a.z, b.z, t))); } P.push(lit(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, .02, 5), rope)); }
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 4.7 + (i % 3) * .25, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(lit(move(rough(ICO(.1 + (i % 4) * .035, 1), .25, 3, i), x, b0(x, z) + .04, z, 0, i, 0, 1.2, .8, 1), (v, c) => c.copy(stone).multiplyScalar(.7 + (i % 3) * .15))); } // stones raked out to the side
    props = mk(merge(P)); }

  // grass leaning in over the edge, in clumps, so the earth has no outline. It stands outside anything he can dig
  { const L = [], N1 = 210; for (let i = 0; i < N1; i++) { const a = hash3(i, 1, 9) * 6.283, q = hash3(i, 5, 2), r = 4.12 + .85 * Math.sqrt(q), x = Math.cos(a) * r, z = Math.sin(a) * r; if (noise(x * 1.1, 5, z * 1.1) < .36 + .3 * (1 - q)) continue; L.push([x, z, (.42 + .5 * hash3(i, 7, 3)) * (.65 + .35 * q), i]); }
    const m = new T.InstancedMesh(tuftGeo, MAT.grass, L.length), o = new T.Object3D(), c = new T.Color(); L.forEach(([x, z, k, i], n) => { const h = b0(x, z); o.position.set(CX + x, isl.y + h - .02, CZ + z); o.rotation.set(0, i * 1.7, 0); o.scale.setScalar(k); o.updateMatrix(); m.setMatrixAt(n, o.matrix); isl.ground(LX + x, LZ + z, h, c); m.setColorAt(n, c.multiplyScalar(.95 + .3 * hash3(i, 3, 8))); }); m.receiveShadow = true; m.castShadow = false; m.computeBoundingSphere(); scene.add(m); turf = m; }

  // the mattock: a wide old blade. The same model lies in the ground and later sits in his hand
  const mattockG = () => { const bl = new T.Shape([[-.13, 0], [.13, 0], [.21, .4], [.1, .44], [-.1, .44], [-.21, .4]].map(q => new T.Vector2(...q))), b = new T.ExtrudeGeometry(bl, { depth: .035, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 1 }), bk = rb(.09, .2, .07, .02);
    return merge([lit(move(new T.CylinderGeometry(.03, .038, 1.05, 8), 0, 0, .36, Math.PI / 2), wood), lit(move(b, 0, -.05, .86, Math.PI - .28, 0, 0), (v, c) => c.copy(bronze).lerp(C('#dfe6ee'), smooth(-.32, -.44, v.y))), lit(move(bk, 0, .1, .84), bronze), lit(move(new T.CylinderGeometry(.062, .062, .14, 10), 0, 0, .84, Math.PI / 2), bright), ...[0, 1, 2].map(i => lit(move(TOR(.04, .012, 5, 10), 0, 0, -.05 + i * .035), C('#c4573f')))]); };
  const mG = mattockG(), mHand = new T.Mesh(mG, MAT.prop); mHand.castShadow = true; mHand.visible = false; hero.pick.add(mHand);
  // clay jars
  const jarG = (() => { const p = [[.0, 0], [.13, 0], [.2, .1], [.235, .24], [.2, .38], [.12, .46], [.1, .52], [.135, .57], [.11, .57], [.08, .52]].map(q => new T.Vector2(...q)), g = new T.LatheGeometry(p, 18); return merge([lit(g, (v, c) => c.set('#b5653f').lerp(C('#f0dfb8'), Math.abs(v.y - .3) < .045 ? .9 : Math.abs(v.y - .18) < .02 ? .7 : 0).multiplyScalar(.82 + v.y * .5)), ...[-1, 1].map(s => lit(move(TOR(.075, .02, 6, 12), s * .185, .42, 0), C('#a2573a')))]); })(), plug = lit(new T.CircleGeometry(.112, 14).rotateX(-Math.PI / 2).translate(0, .47, 0), C('#2c1a16')), lidG = merge([lit(move(new T.CylinderGeometry(.115, .125, .05, 14), 0, .59, 0), C('#e6d3a8')), lit(move(ICO(.04, 1), 0, .64, 0), C('#a2573a'))]);
  // loose soil round a jar: a broken ring of crumbs, lying flat in its own frame
  const collarG = k => { const m = new T.LatheGeometry([[.47, -.05], [.4, .012], [.31, .055], [.23, .085], [.15, .06]].map(q => new T.Vector2(...q)), 26).toNonIndexed(), p = m.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = 1 + (noise(x * 5 + k, 1, z * 5) - .5) * .7; p.setXYZ(i, x * w, p.getY(i) * (.75 + noise(x * 6, k, z * 6) * .5), z * w); } m.computeVertexNormals();
    const P = [round(lit(m, (v, c) => c.set('#62412f').lerp(C('#a87a58'), clamp(noise(v.x * 14, k, v.z * 14) * .7 + v.y * 5))))]; for (let i = 0; i < 20; i++) { const a = i * 2.399 + hash3(i, k, 1), r = .22 + .3 * hash3(i, k, 2), s = .018 + .03 * hash3(i, k, 3) * hash3(i, k, 4); P.push(round(lit(move(rough(new T.IcosahedronGeometry(1, 1), .3, 1.7, i + k), Math.cos(a) * r, Math.max(-.01, .1 - r * .27), Math.sin(a) * r, i, i * 2, 0, s * 1.3, s, s * 1.1), C(i % 3 ? '#6e4a34' : '#a99db0')))); } return merge(P); };
  const FINDS = [{ id: 'm', x: -1.55, z: 1.35, dep: .62, r: .75 }, { id: 'j1', x: 2.2, z: -.95, dep: 1.18, r: .5, ry: .6 }, { id: 'j2', x: -.75, z: -2.35, dep: 1.3, r: .5, ry: 2.2 }];
  for (const f of FINDS) { f.y0 = b0(f.x, f.z); f.dep = Math.min(f.dep, sample(M, f.x, f.z) - .15); f.g = new T.Group(); grp.add(f.g); f.k = 0;
    if (f.id === 'm') { const m = new T.Mesh(mG, MAT.prop); m.castShadow = m.receiveShadow = true; m.position.set(0, .98, 0); m.rotation.x = Math.PI / 2; f.g.add(m); f.m = m; } else { f.col = new T.Mesh(collarG(f.id === 'j1' ? 3 : 8), MAT.prop); f.col.receiveShadow = true; f.col.visible = false; grp.add(f.col); f.s = -1; { const q = Math.hypot(f.x, f.z); f.ax = V3(-f.x / q * .62, .78, -f.z / q * .62).normalize(); f.q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), f.ax).multiply(new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), f.ry)); } f.jar = new T.Mesh(jarG, MAT.prop); f.jar.add(new T.Mesh(plug, MAT.prop)); f.lid = new T.Mesh(lidG, MAT.prop); f.jar.castShadow = f.jar.receiveShadow = f.lid.castShadow = true; f.g.add(f.jar); f.g.add(f.lid); } }

  // the hatch: a bronze ring with bolts, six leaves, a hand wheel beside it, and under the leaves thick glass over a lit shaft
  const HY = floorY + .05, hatch = new T.Group(); hatch.position.y = HY; grp.add(hatch);
  const ringG = (() => { const prof = [[.93, -.16], [.93, .045], [.96, .08], [1.08, .1], [1.2, .07], [1.25, .0], [1.25, -.16]].reverse().map(q => new T.Vector2(...q)), P = [lit(new T.LatheGeometry(prof, 40), (v, c) => c.copy(bronze).multiplyScalar(.78 + .3 * smooth(-.02, .1, v.y)))]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P.push(lit(move(new T.CylinderGeometry(.045, .055, .05, 6), Math.cos(a) * 1.09, .11, Math.sin(a) * 1.09), bright)); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; P.push(lit(move(rb(.02, .012, .1, .004), Math.cos(a) * 1.0, .096, Math.sin(a) * 1.0, 0, -a, .2), C('#5a3a2a'))); } // worn marks for the eight skies
      P.push(lit(move(new T.CylinderGeometry(.1, .15, .42, 10), 1.43, .1, 0), dark), lit(move(TOR(.115, .03, 6, 14), 1.43, .3, 0, Math.PI / 2), bright)); return merge(P); })();
  const ringM = new T.Mesh(ringG, MAT.prop); ringM.castShadow = ringM.receiveShadow = true; hatch.add(ringM);
  const wheel = new T.Mesh(merge([lit(move(TOR(.23, .034, 8, 22), 0, 0, 0, Math.PI / 2), bronze), ...[0, 1, 2].map(i => lit(move(new T.CylinderGeometry(.02, .02, .44, 6), 0, 0, 0, Math.PI / 2, 0, i * 1.047), bright)), lit(move(ICO(.06, 1), 0, .02, 0, 0, 0, 0, 1, .7, 1), bright), lit(move(ICO(.045, 1), .23, .06, 0), C('#c4573f'))]), MAT.prop); wheel.position.set(1.43, .37, 0); wheel.rotation.z = -.22; wheel.castShadow = true; hatch.add(wheel);
  const leafG = (() => { const s = new T.Shape(); s.moveTo(.0, 0); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 6 + i / 8 * Math.PI / 3; s.lineTo(Math.cos(a) * .975, Math.sin(a) * .975); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelThickness: .014, bevelSize: -.008, bevelSegments: 1, curveSegments: 6 }).rotateX(-Math.PI / 2);
    return merge([lit(g, (v, c) => c.copy(bronze).multiplyScalar(.62 + .3 * smooth(.1, .95, Math.hypot(v.x, v.z)))), lit(move(rb(.72, .02, .035, .008), .54, .056, 0), bright), ...[[.8, .22], [.8, -.22], [.32, 0]].map(q => lit(move(new T.CylinderGeometry(.026, .032, .03, 6), q[0], .056, q[1]), bright)), lit(move(TOR(.13, .014, 5, 14), .66, .052, 0, Math.PI / 2), C('#7a4c2c'))]); })();
  const leaves = new T.InstancedMesh(leafG, MAT.prop, 6); leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false; hatch.add(leaves); const O = new T.Object3D();
  function setLeaves(k) { const sink = smooth(0, .22, k), s = clamp((k - .2) / .8), sl = s < 1 ? 1 - Math.pow(1 - s, 3) : 1; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, stag = clamp(sl * 1.12 - .02 * i), d = stag * 1.06; O.position.set(Math.cos(a) * d, -.02 - .12 * sink, Math.sin(a) * d); O.rotation.set(0, -a - stag * .5, 0); O.updateMatrix(); leaves.setMatrixAt(i, O.matrix); } leaves.instanceMatrix.needsUpdate = true; }
  const flip = g => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let q = 0; q < 3; q++) { const t = p[i + 3 + q]; p[i + 3 + q] = p[i + 6 + q]; p[i + 6 + q] = t; } return g; };
  const shaft = new T.Mesh((() => { const P = [lit(flip(new T.CylinderGeometry(.98, .86, 1.7, 30, 8, true).translate(0, -.95, 0)), (v, c) => { const row = Math.floor(v.y * 4.6); return c.set('#4a3350').lerp(C('#a4785e'), clamp(-v.y / 1.8) * .7).multiplyScalar(.75 + .3 * hash3(row, Math.floor(Math.atan2(v.z, v.x) * 3 + (row & 1) * .5), 3)); }, v => .4 + .5 * clamp(-v.y / 1.8)), lit(new T.CircleGeometry(.88, 30).rotateX(-Math.PI / 2).translate(0, -1.8, 0), (v, c) => c.set('#ffd48a').lerp(C('#8a4f3a'), smooth(.1, .8, Math.hypot(v.x, v.z))), v => 1.1 * (1 - smooth(.1, .85, Math.hypot(v.x, v.z))))];
    for (const [y, q] of [[-.3, .955], [-.95, .91], [-1.45, .875]]) P.push(lit(move(TOR(q, .03, 6, 36), 0, y, 0, Math.PI / 2), (v, c) => c.copy(bronze).multiplyScalar(.9), .35)); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .4; P.push(lit(move(rb(.07, .1, .07, .02), Math.cos(a) * .84, -.62, Math.sin(a) * .84), bronze), lit(move(ICO(.055, 1), Math.cos(a) * .82, -.52, Math.sin(a) * .82, 0, 0, 0, 1, 1.4, 1), C('#ffd48a'), 1.5)); } return merge(P); })(), MAT.prop); shaft.receiveShadow = false; hatch.add(shaft);
  // the little model: eight tiny islands on arms round a brass stem, low ones wide, the topmost in the middle
  const orrery = new T.Mesh((() => { const P = [lit(move(new T.CylinderGeometry(.018, .03, 1.5, 8), 0, -1.05, 0), bright), lit(move(new T.CylinderGeometry(.22, .3, .12, 16), 0, -1.74, 0), bronze)], cols = ['#5fae6e', '#c8705a', '#7f86b0', '#b98ad8', '#dfeefc', '#cdbb8a', '#c4604a', '#f1ead2'];
    for (let i = 0; i < 8; i++) { const a = i * 2.05, r = .7 - i * .082, y = -1.5 + i * .165, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .165 - i * .008, top = i === 7; if (!top) P.push(rod(V3(0, y - .03, 0), V3(x, y - .05, z), .011, bright, 6), lit(move(TOR(.036, .012, 5, 10), 0, y - .03, 0, Math.PI / 2), bronze)); const X = top ? 0 : x, Z = top ? 0 : z;
      P.push(lit(move(rough(new T.SphereGeometry(1, 12, 7, 0, 6.283, 1.5, 1.64), .16, 1.6, i * 5), X, y, Z, 0, i, 0, s, s * 1.25, s), (v, c) => c.set('#6d5570').lerp(C('#a98a86'), clamp((v.y - y) / s + 1.1)), .12), lit(move(new T.CylinderGeometry(s, s * .98, .03, 14), X, y + .01, Z), C(cols[i]), .3)); for (let k = 0; k < 3; k++) { const b = k * 2.1 + i; if (i < 7) P.push(lit(move(k ? new T.ConeGeometry(.026, .09, 7) : new T.CylinderGeometry(.014, .024, .11, 6), X + Math.cos(b) * s * .55, y + .07, Z + Math.sin(b) * s * .55), k ? C(cols[i]).multiplyScalar(.7) : bright, .2)); } if (top) P.push(lit(move(ICO(.045, 1), 0, y + .1, 0), C('#fff0c0'), 1.9)); }
    P.push(lit(move(TOR(.72, .012, 5, 48), 0, -1.46, 0, Math.PI / 2), bright), lit(move(TOR(.46, .01, 5, 40), 0, -.98, 0, Math.PI / 2 + .16), bright)); return merge(P); })(), MAT.prop); orrery.castShadow = false; hatch.add(orrery);
  const glass = new T.Mesh(merge([new T.CircleGeometry(.95, 36), ...[0, 1, 2].map(() => new T.PlaneGeometry(.17, 1.45).translate(-.34, 0, 0)), ...[0, 1, 2].map(() => new T.PlaneGeometry(.06, 1.6).translate(-.18, 0, 0))].map(g => { g = g.toNonIndexed(); g.deleteAttribute('uv'); return g.rotateX(-Math.PI / 2).rotateY(.6); })), new T.MeshLambertMaterial({ color: '#dff0f2', transparent: true, opacity: .05, depthWrite: false })); glass.position.y = -.055; hatch.add(glass);
  const bars = new T.Mesh(merge([0, 1, 2].map(i => lit(move(rb(1.9, .035, .045, .012), 0, -.05, 0, 0, i * 1.047 + .5, 0), bronze)).concat([lit(move(TOR(.45, .022, 6, 30), 0, -.05, 0, Math.PI / 2), bronze)])), MAT.prop); bars.receiveShadow = true; hatch.add(bars);

  // clods thrown by the swing. Made now, drawn only while some are in the air
  const CL = 44, clodM = new T.InstancedMesh(lit(rough(new T.IcosahedronGeometry(1, 0), .3, 1.6, 9), (v, c) => c.set('#ffffff').multiplyScalar(.75 + .25 * v.y)), MAT.prop, CL), clods = Array.from({ length: CL }, () => ({ t: 0, p: V3(), v: V3(), s: 0, r: 0 })); clodM.castShadow = false; clodM.frustumCulled = false; clodM.instanceMatrix.setUsage(T.DynamicDrawUsage); grp.add(clodM); let clodI = 0; { const c = new T.Color(); for (let i = 0; i < CL; i++) clodM.setColorAt(i, c.set('#7a5a44')); clodM.count = 0; }
  const TONE = [C('#7d5a43'), C('#6b4a38'), C('#b98a62'), C('#b9b6c4')], layer = d => d < .12 ? 0 : d < .84 ? 1 : d < 1.67 ? 2 : 3;
  const throwClod = (x, y, z, a, sp, up, s, c) => { const o = clods[clodI = (clodI + 1) % CL]; o.t = .7 + Math.random() * .4; o.p.set(x, y, z); o.v.set(Math.cos(a) * sp, up, Math.sin(a) * sp); o.s = s; o.r = Math.random() * 6; clodM.setColorAt(clodI, c); clodM.instanceColor.needsUpdate = true; };
  function stepClods(dt) { let n = 0; for (let i = 0; i < CL; i++) { const o = clods[i]; if (o.t > 0) { o.t -= dt; o.v.y -= 15 * dt; o.p.addScaledVector(o.v, dt); const g = b0(o.p.x, o.p.z) - drop(o.p.x, o.p.z) + o.s * .5; if (o.p.y < g) { o.p.y = g; if (o.v.y < -1.2) { o.v.y *= -.28; o.v.x *= .5; o.v.z *= .5; } else { o.v.y = 0; o.v.x *= .86; o.v.z *= .86; } } else o.r += dt * 7; n = CL; } O.position.copy(o.p); O.rotation.set(o.r, o.r * .7, 0); O.scale.setScalar(o.t > 0 ? o.s * clamp(o.t * 5) : 0); O.updateMatrix(); clodM.setMatrixAt(i, O.matrix); } O.scale.setScalar(1); clodM.count = n; clodM.visible = n > 0; clodM.instanceMatrix.needsUpdate = true; }

  // lumps of thrown-out earth on the rim: they grow with the heap
  const LN = 26, lumpM = new T.InstancedMesh(round(lit(rough(new T.IcosahedronGeometry(1, 2), .34, 1.7, 21), (v, c) => c.set('#523626').lerp(C('#96704f'), clamp(v.y * .5 + .42 + (noise(v.x * 4, v.y * 4, v.z * 4) - .5) * .9)))), MAT.prop, LN); lumpM.receiveShadow = true; lumpM.frustumCulled = false; grp.add(lumpM); let lumpK = -1;
  function lumps() { if (Math.abs(heapE - lumpK) < .004) return; lumpK = heapE; lumpM.visible = heapE > .03; for (let i = 0; i < LN; i++) { const a = 1.75 + hash3(i, 2, 5) * 5.2, r = 4.42 + (hash3(i, 6, 1) - .5) * .7, x = Math.cos(a) * r, z = Math.sin(a) * r, s = (.07 + .15 * Math.pow(hash3(i, 9, 4), 2)) * smooth(i / LN * .7, i / LN * .7 + .3, heapE); O.position.set(x, b0(x, z) - drop(x, z) + s * .25, z); O.rotation.set(i, i * 2.1, 0); O.scale.set(s * 1.2, s * .8, s); O.updateMatrix(); lumpM.setMatrixAt(i, O.matrix); } O.scale.setScalar(1); lumpM.instanceMatrix.needsUpdate = true; }

  // crumbs lying on the turned earth, most of them near the edge: each one goes when its ground is dug
  const CN = 64, crumbM = new T.InstancedMesh(round(lit(rough(new T.IcosahedronGeometry(1, 1), .34, 1.7, 5), (v, c) => c.set('#ffffff').multiplyScalar(.7 + .3 * clamp(v.y * .5 + .5)))), MAT.prop, CN), crumbs = []; crumbM.receiveShadow = true; crumbM.frustumCulled = false; grp.add(crumbM);
  for (let i = 0; i < CN; i++) { const a = i * 2.399 + hash3(i, 1, 1), r = i % 3 ? 3.7 + 1.05 * hash3(i, 2, 7) : 3.6 * Math.sqrt(hash3(i, 2, 7)), peb = i % 4 === 0; crumbs.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: (peb ? .045 : .05) + .085 * Math.pow(hash3(i, 9, 4), 2) }); crumbM.setColorAt(i, peb ? C('#a49cb0') : C(i % 2 ? '#6b4632' : '#80583f')); }
  function crumble() { crumbs.forEach((q, i) => { const e = sample(E, q.x, q.z), k = clamp(1 - (e - .03) / .1); O.position.set(q.x, b0(q.x, q.z) - drop(q.x, q.z) + furrow(q.x, q.z) * k + q.s * .3, q.z); O.rotation.set(i, i * 2.1, 0); O.scale.set(q.s * 1.25 * k, q.s * .85 * k, q.s * k); O.updateMatrix(); crumbM.setMatrixAt(i, O.matrix); }); O.scale.setScalar(1); crumbM.instanceMatrix.needsUpdate = true; }

  // where the next scoop lands: a ring of dashes laid over the ground, so it follows the slope
  const RN = 14, rp = new Float32Array(RN * 18), rG = new T.BufferGeometry(); rG.setAttribute('position', new T.BufferAttribute(rp, 3).setUsage(T.DynamicDrawUsage)); const mark = new T.Mesh(rG, new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide, fog: false })); mark.frustumCulled = false; mark.visible = false; mark.renderOrder = 3; grp.add(mark);
  function drawMark(x, z, r) { let o = 0; const pt = (a, q) => { const X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; rp[o++] = X; rp[o++] = b0(X, Z) - drop(X, Z) + .07; rp[o++] = Z; }; for (let i = 0; i < RN; i++) { const a = (i + state.t * .25) / RN * 6.283, b = a + .27, p = r - .035, q = r + .035; pt(a, p); pt(b, p); pt(a, q); pt(a, q); pt(b, p); pt(b, q); } rG.attributes.position.needsUpdate = true; }

  /* ---------- digging ---------- */
  const has = id => !!slot()?.f.includes(id), depthAt = (x, z) => sample(E, x, z), inside = (p, r = 4.55) => { const dx = p.x - CX, dz = p.z - CZ; return dx * dx + dz * dz < r * r; };
  const fake = { id: 'soil', type: 'soil', isl, isle: 'belt1', d: { get name() { return bites < 25 && S.stats.mined >= 60 ? `Soft ground: hold ${state.pad ? 'RT' : 'the mine key'} to dig` : 'Soft ground'; }, item: 'stone', tier: 0, hp: 1, drops: 0, dig: true, loot: [] }, alive: true, x: CX, y: isl.y, z: CZ, r: 1, size: .5, hp: 1, given: 0, shake: 0, mesh: sheet, col: { y1: -999 } }, aim = { x: 0, z: 0 };
  let kick = 0, digging = 0, slow = null, bites = 0, slideT = 0;
  function bite(x, z) {
    const wide = has('m'), R0 = wide ? K.wide : K.scoop, before = sample(D, x, z), ly = layer(before), k = K.bite * [1.1, 1, .8, .62][ly] * (wide ? 1.12 : 1); let took = 0;
    for (const a of live) { const cx = ((a % N) - (N - 1) / 2) * K.cell, cz = ((a / N | 0) - (N - 1) / 2) * K.cell, q = Math.hypot(cx - x, cz - z) / (R0 * 1.25); if (q >= 1) continue; const w = 1 - q * q, d = Math.min(M[a] - D[a], k * w * w * 1.25); if (d > 0) { D[a] += d; took += d; } }
    const slid = slump(D, 40); measure(); moving = 1; bites++; write(); const y = b0(x, z) - drop(x, z), away = Math.atan2(CZ + z - hero.pos.z, CX + x - hero.pos.x); fake.shake = 1;
    if (took < .02) { sfx('clink', .8, .7); return; }
    for (let i = 0; i < 9; i++) { const back = i < 5, a = (back ? away + Math.PI : away) + (Math.random() - .5) * 2, q = Math.random() * .4; throwClod(x + Math.cos(a) * q, y + .12, z + Math.sin(a) * q, a, 1 + Math.random() * 1.9, 2.4 + Math.random() * 2, .045 + Math.random() * .075, TONE[ly]); }
    if (slid > .5) for (let i = 0; i < 4; i++) { const a = Math.random() * 6.28, q = R0 + .5; throwClod(x + Math.cos(a) * q, b0(x + Math.cos(a) * q, z + Math.sin(a) * q) - drop(x + Math.cos(a) * q, z + Math.sin(a) * q) + .1, z + Math.sin(a) * q, a + Math.PI, .9, .8, .06 + Math.random() * .05, TONE[ly]); }
    sfx('dig', [1.15, 1, .84, 1.2][ly] * (.95 + Math.random() * .1), ly === 3 ? 1.1 : 1); if (slid > .9 && state.t - slideT > .8) { slideT = state.t; sfx('slump', 1, .8); } kick = Math.min(kick + .055, .09);
  }
  const left = (x, z) => { let m = 0; const i = Math.round((x + HALF) / K.cell), j = Math.round((z + HALF) / K.cell); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const a = (j + v) * N + i + u; m = Math.max(m, M[a] - D[a]); } return m > .07; };
  // anything he has built on the patch (a drum, a bellows, a drill, a line post) keeps its ground: no digging until he takes it up, so nothing is left hanging over a hole
  const stands = (x, y, z) => Math.hypot(x - CX, z - CZ) < 4.7 && Math.abs(y - isl.y) < 9;
  const built = () => (S.drums || []).some(d => stands(d.x, d.y, d.z)) ? 'bounce drum' : (S.vents || []).some(d => stands(d.x, d.y, d.z)) ? 'wind bellows' : (S.outposts?.list || []).some(d => stands(d.x, d.y, d.z)) ? 'drill' : (S.outposts?.lay?.pts || []).concat(...(S.outposts?.list || []).map(d => d.line || [])).some(q => stands(q[0], q[1], q[2])) ? 'line post' : null;
  let toldAt = -99;
  const mine1 = updateMining;
  updateMining = function (dt, want) {
    if (slow) { if (ST.speed === slow.set) ST.speed = slow.was; slow = null; }
    const p = hero.pos, on = !state.panel && !state.zip && !state.falling && !state.skiff && !state.launch && hero.grounded && inside(p, 5.4) && Math.abs(p.y - isl.y) < 6 && !findTarget();
    let yaw = hero.yaw; const rch = lerp(K.reach[0], K.reach[1], clamp((state.camPitch - .1) / .8)); if (on) { const w = state.idle > 0 ? state.camYaw + Math.PI : hero.yaw; yaw = w; }
    let ax = p.x + Math.sin(yaw) * rch - CX, az = p.z + Math.cos(yaw) * rch - CZ; const r = Math.hypot(ax, az); let ok = on && r < 4.4; if (ok && r > K.edge - .5) { ax *= (K.edge - .5) / r; az *= (K.edge - .5) / r; } if (ok && !left(ax, az)) ok = false; /* nothing left to take there */
    if (ok) { const b = built(); if (b) { ok = false; if (want && state.t - toldAt > 9) { toldAt = state.t; toast(`Your ${b} stands on the soft ground. Take it up first, then you can dig here.`, 5000); } } }
    if (!ok) { digging = 0; mark.visible = false; return mine1.call(this, dt, want); }
    const sw = hero.swing, hd = mining.hitDone, mn = hero.mine; mine1.call(this, dt, false); hero.swing = sw; mining.hitDone = hd; aim.x = ax; aim.z = az;
    fake.x = CX + ax; fake.z = CZ + az; fake.y = isl.y + b0(ax, az) - drop(ax, az); mining.target = fake; ring.visible = false;
    if (want) { digging = 1; let d = yaw - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (state.idle > 0) hero.yaw += d * (1 - Math.exp(-9 * dt)); hero.swing += dt / Math.max(ST.swing, K.beat); if (hero.swing > .56 && !mining.hitDone) { mining.hitDone = true; bite(ax, az); } if (hero.swing >= 1) { hero.swing = 0; mining.hitDone = false; } slow = { was: ST.speed, set: ST.speed * K.slow }; ST.speed = slow.set; }
    else if (hero.swing > 0) { hero.swing += dt / Math.max(ST.swing, K.beat); if (hero.swing >= 1 || hero.swing < .3) { hero.swing = 0; mining.hitDone = false; } }
    const act = want || hero.swing > 0; hero.mine = lerp(mn, act ? 1 : 0, 1 - Math.exp(-(want ? 16 : 7) * dt)); if (!act && hero.mine < .05) digging = 0;
    mark.visible = true; mark.material.opacity = want ? .3 : .42 + .14 * Math.sin(state.t * 4); drawMark(ax, az, has('m') ? K.wide : K.scoop); return false; // he may shuffle forward while he digs
  };

  /* ---------- the finds ---------- */
  function freeFind(f) { const s = slot(true); if (!s.f.includes(f.id)) s.f.push(f.id); f.k = .001; Save.tick(true); sfx('ding', f.id === 'm' ? .75 : 1.2, .8); }
  const tv = V3(), tq = new T.Quaternion(), tq2 = new T.Quaternion();
  // the lid: up off the jar, over, and down flat on the earth beside it
  function setLid(f, h) { const L = f.lid; if (h <= 0) { L.position.set(0, 0, 0); L.quaternion.identity(); return; } const s = f.x > 0 ? 1 : -1, X = f.x - f.z * .16 * s, Z = f.z + f.x * .16 * s, k = .5 / Math.hypot(X - f.x, Z - f.z), lx = f.x + (X - f.x) * k, lz = f.z + (Z - f.z) * k, e = .12;
    tq.copy(f.q).invert(); tv.set(lx - f.g.position.x, b0(lx, lz) - drop(lx, lz) + .03 - f.g.position.y, lz - f.g.position.z).applyQuaternion(tq); // where it comes to rest, seen from the jar
    const n = V3(drop(lx + e, lz) - drop(lx - e, lz) - b0(lx + e, lz) + b0(lx - e, lz), 2 * e, drop(lx, lz + e) - drop(lx, lz - e) - b0(lx, lz + e) + b0(lx, lz - e)).normalize(); tq2.setFromUnitVectors(up1, n).premultiply(tq); L.quaternion.identity().slerp(tq2, smooth(.1, 1, h)); if (h < 1) { L.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V3(0, 0, 1), -6.283 * smooth(0, 1, h))); }
    const c = V3(0, .59, 0).lerp(tv, h); c.y += Math.sin(h * 3.14) * .5; L.position.copy(c.sub(V3(0, .59, 0).applyQuaternion(L.quaternion))); }
  function stepFind(f, dt, t) { const cover = depthAt(f.x, f.z), got = has(f.id), gy = f.y0 - cover, base = f.y0 - f.dep;
    if (f.id === 'm') { if (got && !f.k) { f.g.visible = false; return; }
      if (!f.k) { f.g.visible = true; const loose = smooth(f.dep * .35, f.dep, cover); f.g.position.set(f.x, base - .1, f.z); f.g.rotation.set(.3 + loose * .1, .7, .16 + Math.sin(t * 31) * .03 * loose * (digging ? 1 : 0)); if (cover >= f.dep - .06) { freeFind(f); toast('An old mattock, with a blade twice the width of your pick. In soft ground you use it from now on.', 7000); } }
      else { f.k += dt; const u = clamp(f.k / 1.5), a = smooth(0, .5, u), b = smooth(.62, 1, u); f.g.position.set(lerp(f.x, hero.pos.x - CX, b), lerp(lerp(base - .1, base + 1.35, a) + Math.sin(u * 3.14) * .12, hero.pos.y - isl.y + 1.1, b), lerp(f.z, hero.pos.z - CZ, b)); f.g.rotation.set(.3 * (1 - a), .7 + smooth(.1, .9, u) * 6.283, .16 * (1 - a)); f.g.scale.setScalar(1 - .75 * smooth(.85, 1, u)); if (u >= 1) { f.k = 0; f.g.visible = false; f.g.scale.setScalar(1); sfx('pick', .8); hero.squashV += .8; } } return; }
    // a jar sits half in the bank, and rides down with the earth under it
    if (f.s < 0) f.s = got ? 1 : 0; f.g.visible = got || cover > f.dep - .7; f.col.visible = got; const half = gy - .27 * f.ax.y; f.s = got ? Math.min(1, f.s + dt * 2.5) : 0; const y = got ? lerp(Math.min(base, half), half, smooth(0, 1, f.s)) : base; f.g.position.set(f.x - f.ax.x * .27, y, f.z - f.ax.z * .27); f.g.quaternion.copy(f.q);
    if (got) { const h = .12, nx = drop(f.x + h, f.z) - drop(f.x - h, f.z) - b0(f.x + h, f.z) + b0(f.x - h, f.z), nz = drop(f.x, f.z + h) - drop(f.x, f.z - h) - b0(f.x, f.z + h) + b0(f.x, f.z - h); f.col.position.set(f.x, gy + .03, f.z); f.col.quaternion.setFromUnitVectors(up1, tv.set(nx, 2 * h, nz).normalize()); f.col.scale.setScalar(.4 + .6 * smooth(0, 1, f.s)); }
    if (!got && cover >= f.dep - .27) freeFind(f);
    if (f.k) { f.k += dt; const u = f.k; f.g.quaternion.multiply(tq.setFromAxisAngle(V3(0, 0, 1), Math.sin(u * 26) * .12 * clamp(1 - u * 1.6))); setLid(f, clamp((u - .45) / .7)); if (u > .55 && !f.out) { f.out = 1; spawnChunk('relic', CX + f.x, isl.y + y + .75, CZ + f.z, hero.pos); sfx('clink', .7); } if (u > 1.4) f.k = 0; }
    else setLid(f, got ? 1 : 0); }
  let clear = false, openT = 0, wheelA = 0, leafK = -1; const isOpen = () => !!slot()?.o;
  const hatchClear = () => { for (let i = 0; i < 9; i++) { const a = i / 8 * 6.283, r = i < 8 ? .95 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r; if (b0(x, z) - depthAt(x, z) > HY + .03) return false; } return true; };
  stations.push({ id: 'dighatch', name: 'Old hatch', x: CX + .9, z: CZ, y: isl.y + HY, r: 1.9, hidden: () => !ready || !clear || isOpen() || openT > 0 || digging > 0, prompt: () => 'Turn the wheel', use: () => { slot(true).o = 1; openT = .001; Save.tick('big'); sfx('bar', .8); } });
  const pay = () => { give(S.stock, 'gear', 3); give(S.stock, 'relic', 3); Save.tick('big'); UI.bump(); sfx('stage'); toast('Someone mapped the whole climb before you, and left it running. Tucked under the rim: 3 old gears and 3 relics, sent home to your stockpile.', 9000); };

  function reset() { read(); clear = false; openT = 0; leafK = -1; for (const f of FINDS) { f.k = 0; f.s = -1; f.out = has(f.id) ? 1 : 0; } shape(); lumps(); crumble(); geo.setIndex(isOpen() ? iOpen : iFull);
    for (const n of nodes) if (n.isl === isl && Math.hypot(n.x - CX, n.z - CZ) < 4.5 + n.r * .5) for (let q = 0; q < 12 && Math.hypot(n.x - CX, n.z - CZ) < 4.5 + n.r * .5; q++) moveNode(n); // a rock standing on the patch grows a short walk away instead
    ready = true; }
  const start1 = startGame; startGame = function (save) { S = save; reset(); const r = start1.apply(this, arguments); reset(); return r; };

  /* ---------- every frame ---------- */
  let wrapped = false, warm = 0, inPit = 0, camLift = 0;
  function wrap() { wrapped = true;
    const an = hero.animate; hero.animate = function (t, dt) { an.apply(this, arguments); const m = digging > 0 && has('m') && hero.mine > .05 && !FINDS[0].k; mHand.visible = m; if (m) for (const q of hero.pickLevels) q.visible = false; };
    /* In the pit the usual camera would sit inside the bank. It swings up just far enough to see over the edge, closer the deeper he stands, and eases back as he climbs out. */
    const cam1 = moveCamera; moveCamera = function (dt, t) { cam1(dt, t); const p = hero.pos, dep = ready && inside(p, 4.9) && p.y < isl.y + 3 && p.y > isl.y - 6 ? clamp(isl.y + b0(p.x - CX, p.z - CZ) - p.y, 0, 3) : 0; inPit = lerp(inPit, smooth(.25, 1.1, dep), 1 - Math.exp(-4 * dt)); if (inPit < .005 || state.blend < 1) { camLift = 0; kick *= Math.exp(-9 * dt); return; }
      const D0 = Math.min(camD, 6.2) * (1 - .27 * inPit), sy = Math.sin(state.camYaw), cy = Math.cos(state.camYaw), hy = look.y + 1.35, own = Math.max(camPit(), .12); let need = own; // lowest tilt whose whole line of sight clears the earth
      for (let k = 1; k <= 8; k++) { const d = D0 * k / 8, g = groundAt(look.x + sy * d * .85, look.z + cy * d * .85, look.y + 6); if (g > -1e3) need = Math.max(need, Math.atan2(g + .55 - hy, d * .85)); }
      camLift = lerp(camLift, Math.min(need, 1.25) - own, 1 - Math.exp(-6 * dt)); const pit = Math.min(own + Math.max(0, camLift), 1.3), c = Math.cos(pit); cA.set(look.x + sy * c * D0, hy + Math.sin(pit) * D0 - kick, look.z + cy * c * D0); const g = groundAt(cA.x, cA.z, look.y + 6); if (g > -1e3 && cA.y < g + .6) cA.y = g + .6;
      camera.position.lerp(cA, inPit); sv2.set(look.x, hy - .35 * inPit - kick * .5, look.z); aim2.lerpVectors(aimMain(), sv2, inPit); camera.lookAt(aim2); kick *= Math.exp(-9 * dt); }; }
  const aim2 = V3(), aimMain = () => { camera.getWorldDirection(aim2); return aim2.clone().multiplyScalar(6).add(camera.position); };
  tick.push((t, dt) => {
    if (!S || !ready) return; if (!wrapped && typeof moveCamera === 'function') wrap(); const p = hero.pos, open = !!ST.skylift, d2 = Math.hypot(camera.position.x - CX, camera.position.y - isl.y, camera.position.z - CZ), first = open && warm < 3 && ++warm; grp.visible = open && (first || d2 < 120 || (d2 < 400 && camera.position.y > isl.y + 2)); if (!grp.visible) { turf.visible = false; return; } /* from below, home included, there is nothing to draw */ props.visible = first || d2 < 120; turf.visible = first || d2 < 60; crumbM.visible = turf.visible;
    if (moving) { const k = 1 - Math.exp(-13 * dt); let most = 0; for (const a of live) { const q = D[a] - E[a]; E[a] += q * k; most = Math.max(most, Math.abs(q)); } heapE += (heap - heapE) * k; if (most < .003) { E.set(D); heapE = heap; moving = 0; } shape(); lumps(); crumble(); clear = clear || hatchClear(); }
    else if (!clear) clear = hatchClear();
    const near = first || d2 < 70; if (near || clodM.visible) stepClods(dt); for (const f of FINDS) if (near) stepFind(f, dt, t); else f.g.visible = false;
    // the hatch shows only once the earth over it is nearly gone; the shaft only once it is open
    const o = isOpen(); let low = 0; for (let i = 0; i < 8; i++) low = Math.max(low, depthAt(Math.cos(i * .785) * 1.1, Math.sin(i * .785) * 1.1), depthAt(Math.cos(i * .785) * 1.45, Math.sin(i * .785) * 1.45)); hatch.visible = near && (first || o || low > K.deep - .75);
    if (openT > 0) { openT += dt; wheelA += dt * 7 * smooth(0, .3, openT) * (1 - smooth(1.0, 1.7, openT)); const k = clamp((openT - 1.1) / 1.9); if (k > 0 && geo.index !== iOpen) { geo.setIndex(iOpen); sfx('slump', .8, 1); } setLeaves(k); if (openT > 2.6 && openT - dt <= 2.6) pay(); if (openT > 3.2) { openT = 0; leafK = 1; } } else if (leafK !== (o ? 1 : 0)) { leafK = o ? 1 : 0; setLeaves(leafK); }
    wheel.rotation.y = wheelA; const see = first || (o && (openT === 0 || openT > 1.05)); shaft.visible = orrery.visible = glass.visible = bars.visible = see; leaves.visible = first || !o || openT > 0; if (see) orrery.rotation.y = t * .22;
    // the barge is called to his side: over a pit it hovers in the mouth of it, not in the bank, and still within his reach from the bottom
    const b = S.barge; if (b && b.t && b.mode !== 'home') { const bx = b.t[0] - CX, bz = b.t[2] - CZ; if (bx * bx + bz * bz < 27) { const y = isl.y + b0(bx, bz) - .3; if (Math.abs(b.t[1] - y) < 5 && b.t[1] < y) b.t[1] = +y.toFixed(2); } }
    // he is saved at the height of the whole ground, so he still stands on it if this patch is ever switched off
    if (S.pos && hero.grounded && inside(p, 5) && Math.abs(p.y - isl.y) < 6) { const y = isl.y + b0(p.x - CX, p.z - CZ); if (S.pos[1] < y) S.pos[1] = +(y + .1).toFixed(2); }
    if (near && state.play && !S.seen.softground && hero.grounded && inside(p, 7) && Math.abs(p.y - isl.y) < 5) { S.seen.softground = 1; toast(state.pad ? 'Soft ground. Hold RT and dig where you look.' : 'Soft ground. Hold the mine key and dig where you look.', 6500); }
  });
  return { K, D, E, M, live, bite: (x, z) => bite(x, z), depthAt, drop, reset, at: { x: CX, z: CZ, y: isl.y }, isOpen, get clear() { return clear; }, FINDS, bars, shaft, orrery, glass, sheet, grp, hatch, shape, get camLift() { return camLift; } };
})();
