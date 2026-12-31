// Islands, water, plants, crystals, workshop, wildlife.
const scene = new T.Scene(); scene.fog = new T.FogExp2(0xffffff, .001);
const canopies = [], islands = [], colliders = [], tick = [];
const PAL = {
  grassA: C('#2f8f7a'), grassB: C('#8fbf55'), grassC: C('#e2b45a'), dirt: C('#a5653f'), dirt2: C('#c98a55'),
  rock: C('#8d5f66'), rock2: C('#c18670'), deep: C('#3d3357'), strata: C('#d99a6c'), wet: C('#4b6a78'),
};
const POND = { x: -13, z: 1, r: 5.2, y: 1.05 };
const PATH = [[5, 18], [3, 9], [1, 2], [4, -6], [9, -6]];
function pathDist(x, z) { let m = 1e9; for (let i = 0; i < PATH.length - 1; i++) { const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m + noise(x * .5, 0, z * .5) * .5; }
const streamDist = (x, z) => x < POND.x ? Math.abs(z - POND.z - Math.sin((x - POND.x) * .3) * 1.4) : 1e9;

const COLD = new T.Color('#5568c4');
/* The ball every island is pressed from lists each corner once per triangle that touches it, about six times over. It is made once per
   fineness and each distinct corner (same place to the last digit) is worked out once: the islands come out exactly as before, far sooner. */
const BALL = {};
function ballOf(detail) { if (BALL[detail]) return BALL[detail];
  const g = new T.IcosahedronGeometry(1, detail), A = g.attributes.position.array, n = A.length / 3, W = new Uint32Array(A.buffer, A.byteOffset, A.length), id = new Uint32Array(n), first = []; let cap = 64; while (cap < n) cap <<= 1; const mask = cap - 1, tab = new Int32Array(cap).fill(-1);
  for (let i = 0; i < n; i++) { const o = i * 3, a = W[o], b = W[o + 1], c = W[o + 2]; let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); h = (h ^ h >>> 15) & mask; for (;;) { const u = tab[h]; if (u < 0) { tab[h] = first.length; id[i] = first.length; first.push(i); break; } const q = first[u] * 3; if (W[q] === a && W[q + 1] === b && W[q + 2] === c) { id[i] = u; break; } h = h + 1 & mask; } }
  return BALL[detail] = { A, id, first: Uint32Array.from(first), n }; }
setTimeout(() => { for (const k in BALL) delete BALL[k]; BALLS.clear(); for (const k in SN) SN[k] = 0; }, 20000); /* only the building needs these: the memory goes back once he is in */
function makeIsland({ x = 0, y = 0, z = 0, R = 10, depth = 14, detail = 12, seed = 1, hill = 1, main = false, shape = .22, warm = 0, cold = 0, coldCol = COLD }) {
  const outline = a => R * (.92 + shape * noise(Math.cos(a) * 1.5 + seed * 9, Math.sin(a) * 1.5, seed) + shape * .4 * noise(Math.cos(a) * 4 + seed, Math.sin(a) * 4, seed + 4));
  const height = (px, pz) => {
    let h = hill * (1.3 * noise(px * .07 + seed, 0, pz * .07) + .55 * noise(px * .19, seed, pz * .19)) + .12 * noise(px * .9, 3, pz * .9);
    if (main) {
      h += 1.1;
      const d = Math.hypot(px - 16, pz + 13) + noise(px * .25, 1, pz * .25) * 2.2;
      h = lerp(h, 3.1 + h * .25, smooth(10.8, 9.4, d)); h = lerp(h, 5.2 + h * .1, smooth(6.6, 5.4, d));
      const e = Math.hypot(px + 9, pz + 20) + noise(px * .3, 5, pz * .3) * 1.6; h = lerp(h, 2.9 + h * .2, smooth(7.2, 5.8, e));
      h = lerp(h, 1.25, smooth(8.5, 6, Math.hypot(px - 7, pz + 8)) * .85); // level ground for the workshop
      const p = Math.hypot(px - POND.x, pz - POND.z) + noise(px * .4, 2, pz * .4) * .9;
      h = lerp(h, POND.y + .35, smooth(POND.r + 3.4, POND.r + .8, p)); h = lerp(h, POND.y - 1.1, smooth(POND.r + .4, POND.r - 2.4, p));
      const s = streamDist(px, pz); h = lerp(h, Math.min(h, POND.y - .55), smooth(2.6, .9, s));
    }
    return h;
  };
  const ball = ballOf(detail), uid = ball.id, uq = ball.first, geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(ball.A.slice(), 3)), pos = geo.attributes.position, n = pos.count, v = V3();
  for (let w = 0; w < uq.length; w++) { const i = uq[w];
    v.fromBufferAttribute(pos, i).normalize();
    const a = Math.atan2(v.z, v.x), t = Math.acos(clamp(v.y, -1, 1)) / (Math.PI / 2), o = outline(a), cx = Math.cos(a), cz = Math.sin(a);
    if (t <= 1.0001) { const r = o * Math.min(t, 1), px = cx * r, pz = cz * r, e = smooth(.9, 1, t); pos.setXYZ(i, px, height(px, pz) - e * e * .9, pz); }
    else {
      const k = t - 1, ex = cx * o, ez = cz * o, rim = height(ex, ez) - .9;
      const spikes = Math.pow(clamp(noise(v.x * 2.6 + seed * 3, seed, v.z * 2.6) * .5 + .5), 1.6);
      const yy = -depth * (Math.pow(k, 1.25) * (.62 + .75 * spikes)) - k * 1.5;
      const ledge = 1 + .085 * Math.sin(yy * 1.15 + noise(cx * 2, yy * .1, cz * 2) * 3) * (1 - k) + .16 * noise(cx * 3 + seed, yy * .16, cz * 3);
      const chip = .07 * noise(cx * R * .42, yy * .42, cz * R * .42) * smooth(0, .1, k);
      const r = o * (1 + chip) * Math.pow(1 - k, .72) * (1 + .1 * Math.sin(Math.min(k * 9, Math.PI)) - .02) * lerp(1, ledge, smooth(0, .12, k));
      pos.setXYZ(i, cx * r, rim * (1 - k) + yy, cz * r);
    }
  }
  { const A = pos.array; for (let i = 0; i < n; i++) { const f = uq[uid[i]] * 3, o = i * 3; if (f !== o) { A[o] = A[f]; A[o + 1] = A[f + 1]; A[o + 2] = A[f + 2]; } } }
  geo.deleteAttribute('uv'); smoothN(geo, 75);
  // colour: grass gradients on flat faces, banded rock on steep ones
  const col = new Float32Array(n * 3), nor = geo.attributes.normal, c = new T.Color(), up = new Float32Array(n);
  const ground = (px, pz, h, c) => {
    const g = fbm(px * .09 + seed * 5, 0, pz * .09, 3) + .5;
    c.copy(PAL.grassA).lerp(PAL.grassB, smooth(.25, .75, g + (h - 1) * .05)).lerp(PAL.grassC, smooth(.62, 1.05, g + warm + noise(px * .4, 9, pz * .4) * .16)); if (cold) c.lerp(coldCol, cold * (.75 + .25 * noise(px * .3, 4, pz * .3)));
    if (main) {
      if (typeof homeGround === 'undefined' || !homeGround) c.lerp(tmpC.copy(PAL.dirt).lerp(PAL.dirt2, noise(px, 4, pz) * .5 + .5), smooth(1.5, .7, pathDist(px, pz)) * .9);
      const p = Math.hypot(px - POND.x, pz - POND.z); c.lerp(PAL.dirt2, smooth(POND.r + 1.4, POND.r - .2, p) * .8); if (h < POND.y - .15 && p < POND.r + 1) c.lerp(PAL.wet, .7);
      if (streamDist(px, pz) < 1.7) c.lerp(PAL.wet, .6);
    }
    return c;
  };
  const tmpC = new T.Color(), lastJ = new Int32Array(uq.length).fill(-1), NA = nor.array; /* a corner facing the same way as the last time it came by has the same colour */
  for (let i = 0; i < n; i += 3) {
    const my = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3; let isTop;
    for (let j = i; j < i + 3; j++) {
      const px = pos.getX(j), py = pos.getY(j), pz = pos.getZ(j), ny = nor.getY(j); isTop = ny > .62 && py > (main ? -1.4 : -1.1) - R * .02;
      const w = uid[j], q = lastJ[w]; if (q >= 0 && NA[q * 3 + 1] === ny) { col[j * 3] = col[q * 3]; col[j * 3 + 1] = col[q * 3 + 1]; col[j * 3 + 2] = col[q * 3 + 2]; continue; } lastJ[w] = j;
      if (isTop) ground(px, pz, py, c);
      else {
        const band = Math.sin(py * 1.15 + noise(px * .12, py * .1, pz * .12) * 3.2) * .5 + .5, d = clamp(-py / (depth * 1.1));
        c.copy(PAL.rock).lerp(PAL.rock2, band * .8).lerp(PAL.strata, smooth(.8, 1, band) * .7).lerp(PAL.deep, smooth(.05, .95, d) * .85);
        if (py > -1.6 && ny > -.2) c.lerp(PAL.grassA, smooth(-1.6, .2, py) * .55);
        const s = .94 + .12 * (noise(px * .7, py * .7, pz * .7) * .5 + .5); c.multiplyScalar(s);
      }
      col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b;
    }
    up[i] = isTop || my > -1.6 - R * .02 && nor.getY(i) > .05 ? 1 : 0;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const mesh = new T.Mesh(geo, MAT.land); mesh.castShadow = mesh.receiveShadow = true;
  const group = new T.Group(); group.position.set(x, y, z); group.add(mesh); scene.add(group);
  // walkable height map, rasterised from the real triangles so feet touch what you see
  const cell = Math.max(.22, R / 170), half = R * 1.35, N = Math.ceil(half * 2 / cell), hm = new Float32Array(N * N).fill(-1e4);
  for (let i = 0; i < n; i += 3) {
    if (!up[i]) continue;
    const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i), bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1), dx = pos.getX(i + 2), dy = pos.getY(i + 2), dz = pos.getZ(i + 2);
    const den = (bz - dz) * (ax - dx) + (dx - bx) * (az - dz); if (Math.abs(den) < 1e-7) continue;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, dx) + half) / cell)), i1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx, dx) + half) / cell)), j0 = Math.max(0, Math.floor((Math.min(az, bz, dz) + half) / cell)), j1 = Math.min(N - 1, Math.ceil((Math.max(az, bz, dz) + half) / cell));
    for (let q = j0; q <= j1; q++) for (let p = i0; p <= i1; p++) {
      const X = p * cell - half, Z = q * cell - half, l1 = ((bz - dz) * (X - dx) + (dx - bx) * (Z - dz)) / den, l2 = ((dz - az) * (X - dx) + (ax - dx) * (Z - dz)) / den, l3 = 1 - l1 - l2;
      if (l1 < -.01 || l2 < -.01 || l3 < -.01) continue;
      const Y = l1 * ay + l2 * by + l3 * dy; if (Y > hm[q * N + p]) hm[q * N + p] = Y;
    }
  }
  const local = (px, pz) => {
    const fx = (px + half) / cell, fz = (pz + half) / cell, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return -1e4;
    const a = hm[j * N + i], b = hm[j * N + i + 1], c = hm[(j + 1) * N + i], d = hm[(j + 1) * N + i + 1], u = fx - i, w = fz - j;
    if (Math.min(a, b, c, d) < -1e3) return Math.max(a, b, c, d) < -1e3 ? -1e4 : Math.max(a, b, c, d);
    return lerp(lerp(a, b, u), lerp(c, d, u), w);
  };
  const isl = { x, y, z, R, group, outline, local, ground, seed, main, at: (wx, wz) => local(wx - group.position.x, wz - group.position.z) + group.position.y };
  isl.slope = (px, pz) => { const e = .5, h = local(px, pz); return Math.hypot(local(px + e, pz) - h, local(px, pz + e) - h) / e; };
  islands.push(isl); return isl;
}

const MAT = {
  land: flat({ rim: .35 }), leaf: typeof CANOPY !== 'undefined' && CANOPY ? CANOPY.leafMat() : flat({ sway: .16, bendH: 5, leaf: .30 }), plant: flat({ sway: .22, bendH: 1.2, push: .8, leaf: .28, glowAttr: 1, day: .7, nightGlow: 2.6 }),
  grass: flat({ sway: .20, bendH: .55, push: .55, leaf: .26 }, { side: T.DoubleSide }), prop: flat({ rim: .4, glowAttr: 1, day: 1.4, nightGlow: 2.4 }),
  crystal: patch(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .18, metalness: .05 }), { rim: 1.6, glowAttr: 1, day: .55, nightGlow: 1.7 }),
};
const depthFor = o => patch(new T.MeshDepthMaterial(), o);
const DEPTH = { leaf: depthFor({ sway: .16, bendH: 5 }), plant: depthFor({ sway: .22, bendH: 1.2, push: .8 }) };

const SCATTER = []; // every scattered patch, for meadow.js, which draws all patches of one kind together
const tidyCells = l => l.map(o => [Math.floor(o.x / 5) * 4096 + Math.floor(o.z / 5), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]); // the places in a patch in order of 5 m squares of ground, so meadow.js can leave out a square at a time
const farPatches = []; // patches of small things that are hidden once they are too far away to see
function scatter(geo, mat, list, { cast = true, depth, parent = scene, far = 0, thin = 0 } = {}) {
  if (!list.length) return;
  // big sets are split into patches of ground, so patches off screen are skipped instead of drawn
  if (list.length > 5) { const cells = {}; for (const o of list) (cells[far ? patchKey(o) : o.gi ? 'i' + o.gi : Math.floor(o.x / 18) + '_' + Math.floor(o.z / 18)] ||= []).push(o); /* trees and rocks of a small island go out as one batch per kind; grass keeps small patches so far patches can be dropped */ const keys = Object.keys(cells); if (keys.length > 1) { let last; for (const k of keys) { const l = cells[k]; if (thin && l.length > 8) { const keep = l.filter((o, i) => i % 2); last = scatterOne(geo, mat, tidyCells(keep).concat(tidyCells(l.filter((o, i) => !(i % 2)))), cast, depth, parent, far); patchStep(last, keep.length, thin + (islands[l[0].ii] === spire ? 40 : 0)); /* the spire is looked at from the yard all day, so it keeps its full cover from there */ } else last = scatterOne(geo, mat, tidyCells(l), cast, depth, parent, far); } return last; } } // `thin`: half of each patch disappears sooner, so far ground carries half the blades
  return scatterOne(geo, mat, list, cast, depth, parent, far);
}
/* Which patch a small plant belongs to. It used to be an 18 m square of the map whatever the height, so grass on one island was tied to grass on another a hundred metres above it: the pair counted as one huge patch that was always near and always drawn. Now a patch never reaches past its own island, and a small island is one patch. */
function patchKey(o) {
  let n = o.ii; if (n === undefined) { let bd = 1e9; n = -1; for (let i = 0; i < islands.length; i++) { const s = islands[i], e = Math.abs(o.y - s.y) / 12; if (e >= bd || Math.abs(o.x - s.x) / s.R + e >= bd) continue; const d = Math.hypot(o.x - s.x, o.z - s.z) / s.R + e; if (d < bd) { bd = d; n = i; } } o.ii = n; }
  const s = islands[n]; return n + (s.R <= 10 ? '' : s.R <= 16 ? (o.x > s.x ? 'e' : 'w') + (o.z > s.z ? 's' : 'n') : '_' + Math.floor(o.x / 18) + '_' + Math.floor(o.z / 18));
}
/* One draw per patch instead of two: the half that disappears sooner sits at the end of the list and is simply not counted from further off. Far enough away for a blade to be a pixel or two wide, the patch also wears a simpler shape of the same plant. */
function patchStep(m, keep, thin) { if (m.userData.scat) Object.assign(m.userData.scat, { keep, thin });
  const all = m.count, bs = m.boundingSphere, near = m.geometry, lite = near.userData.lite, at = near.userData.liteAt, run = m.onBeforeRender;
  m.onBeforeRender = (r, sc, cam) => { const d = bs.center.distanceTo(cam.position) - bs.radius; m.count = d < thin ? all : keep; if (!lite) return; const on = m.geometry === lite; if (on ? d < at - 1.5 : d > at) { m.geometry = on ? near : lite; if (typeof ADMIT !== 'undefined') ADMIT.ok.add(m.geometry); } };
}
function scatterOne(geo, mat, list, cast, depth, parent, far) {
  if (typeof FLORA !== 'undefined' && FLORA) geo = FLORA.dress(geo, list); // from sky 4 up the same spots carry that sky's own plants (flora.js)
  const m = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  list.forEach((o, i) => { e.set(o.rx || 0, o.ry || 0, o.rz || 0); M.compose(V3(o.x, o.y, o.z), q.setFromEuler(e), V3(o.s, o.s * (o.sy || 1), o.s)); m.setMatrixAt(i, M); m.setColorAt(i, o.c || C('#fff')); });
  m.castShadow = cast; m.receiveShadow = true; if (depth) m.customDepthMaterial = depth; m.computeBoundingSphere(); m.boundingSphere.radius += 1.5; parent.add(m); if (parent === scene) SCATTER.push(m.userData.scat = { m, mat, keep: list.length, thin: 0 }); if (far) farPatches.push({ m, c: m.boundingSphere.center.clone(), d: far + m.boundingSphere.radius }); if (m.boundingSphere.center.y > 212) hiPatches[m.boundingSphere.center.y > 290 ? 'quiet' : m.boundingSphere.center.y > 250 ? 'ember' : 'ruin'].push({ m, far: !!far }); else if (m.boundingSphere.center.y > 170) frostPatches.push({ m, far: !!far }); else if (m.boundingSphere.center.y > 120) crestPatches.push({ m, far: !!far }); else if (m.boundingSphere.center.y > 75) beltPatches.push({ m, far }); return m;
}

/* ---------- plant and rock shapes ---------- */
function treeGeo(seed, h, blobs, cols, det = 3) {
  /* A crown of soft round puffs with flat undersides, set as a dome (a heart, a ring, a second ring, a cap) on a bending trunk with limbs reaching into it. The shading is painted in: dark where puffs meet and underneath, light on top. det 1 is the plain copy for far islands. */
  const r = rng(seed), parts = [], far = det < 3, tr = CYL(.15, .42, h, 7, 6).translate(0, h / 2, 0), p = tr.attributes.position;
  const bx = y => Math.sin(y / h * 2.4 + seed) * .55 * (y / h), bz = y => Math.cos(y / h * 2 + seed * 2) * .4 * (y / h) - .4 * (y / h) * Math.cos(seed * 2);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), fl = y < .4 ? 1.35 + (.4 - y) * .9 : 1; p.setX(i, p.getX(i) * fl + bx(y)); p.setZ(i, p.getZ(i) * fl + bz(y)); }
  parts.push(paint(tr, (v, c) => c.set('#4a2f3f').lerp(C('#9a6353'), smooth(0, h * .7, v.y)).multiplyScalar(1 - .35 * smooth(h * .72, h, v.y))));
  const W = 1.55 + blobs * .16, cx = bx(h), cy = h + .55, cz = bz(h), puffs = [[0, .1, 0, 1.5]], n1 = far ? 3 : blobs - 1, n2 = far ? 1 : blobs > 5 ? blobs - 3 : 3, a0 = r() * 6.28;
  for (let i = 0; i < n1; i++) { const a = a0 + i / n1 * 6.28 + (r() - .5) * .5, d = W * (.6 + r() * .14); puffs.push([Math.cos(a) * d, -.2 + (r() - .5) * .45, Math.sin(a) * d, .98 + r() * .3]); }
  for (let i = 0; i < n2; i++) { const a = a0 + 1 + i / n2 * 6.28 + (r() - .5) * .6, d = W * (.27 + r() * .1); puffs.push([Math.cos(a) * d, .78 + r() * .25, Math.sin(a) * d, .86 + r() * .2]); }
  if (!far) puffs.push([(r() - .5) * .5, 1.42, (r() - .5) * .5, .72]);
  const lo = C(cols[0]), mi = C(cols[1]), hi = C(cols[2]), top = Math.max(...puffs.map(q => q[1] + q[3] * .8)), bot = Math.min(...puffs.map(q => q[1] - q[3] * .4));
  if (!far) puffs.slice(1, 4).forEach((q, k) => { /* limbs */ const y0 = h * (.6 + k * .09), A = V3(bx(y0), y0, bz(y0)), B = V3(cx + q[0] * .8, cy + q[1] - q[3] * .25, cz + q[2] * .8), L = A.distanceTo(B), g = CYL(.045, .1, L, 5).translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize())); g.translate(A.x, A.y, A.z); parts.push(paint(g, C('#6b4348'))); });
  puffs.forEach((q, k) => { const s = q[3], g = rough(new T.IcosahedronGeometry(1, far ? 1 : 2), .13, 1.5, seed + k * 3), gp = g.attributes.position;
    for (let i = 0; i < gp.count; i++) { const y = gp.getY(i); if (y < -.3) gp.setY(i, -.3 + (y + .3) * .4); }
    move(g, cx + q[0], cy + q[1], cz + q[2], 0, r() * 6, 0, s, s * .8, s); const tone = 1 + (r() - .5) * .12, warm = (r() - .5) * .1;
    parts.push(paint(g, (v, c) => { const t = clamp((v.y - (cy + q[1] - s * .46)) / (s * 1.25)), tc = clamp((v.y - cy - bot) / (top - bot)), u = t * .6 + tc * .4; let occ = 0;
      for (let m = 0; m < puffs.length; m++) if (m !== k) { const o = puffs[m], d = Math.hypot(v.x - cx - o[0], (v.y - cy - o[1]) / .8, v.z - cz - o[2]) / o[3]; if (d < 1.2) occ += smooth(1.2, .75, d); }
      c.copy(lo).lerp(mi, smooth(.05, .55, u)).lerp(hi, smooth(.5, 1, u) * .9); c.lerp(hi, .2 * smooth(.5, .8, noise(v.x * 2.1 + seed, v.y * 2.1, v.z * 2.1) * .5 + .5) * u); if (warm > 0) c.lerp(hi, warm); else c.lerp(lo, -warm);
      return c.multiplyScalar(tone * (1 - .4 * Math.min(occ, 1)) * (.8 + .2 * smooth(0, .35, t))); })); });
  return merge(parts);
}
const TREES = typeof CANOPY !== 'undefined' && CANOPY ? CANOPY.trees() : [treeGeo(1, 3.6, 6, ['#8e2f57', '#e8636b', '#ffb27a']), treeGeo(4, 4.6, 7, ['#7d2a5a', '#df5472', '#ff9d85']), treeGeo(7, 2.7, 5, ['#a0482f', '#f0914a', '#ffd487'])];
// simple copies for the far-off islands nobody can walk on
const TREES_FAR = [treeGeo(1, 3.6, 6, ['#8e2f57', '#e8636b', '#ffb27a'], 1), treeGeo(4, 4.6, 7, ['#7d2a5a', '#df5472', '#ff9d85'], 1), treeGeo(7, 2.7, 5, ['#a0482f', '#f0914a', '#ffd487'], 1)];
TREES.forEach((g, i) => { g.userData.far = TREES_FAR[i]; }); if (typeof CANOPY !== 'undefined' && CANOPY) CANOPY.far(TREES_FAR); /* post.js swaps a whole batch of trees to the light shape once it is far off, and back as you come near */
const pineGeo = (() => { /* five skirts of boughs, each with drooping scalloped tips; dark underneath and inside, light at the tips and the crown */
  const parts = [paint(CYL(.09, .26, 1.6, 6).translate(0, .8, 0), grad('#4a2f3f', '#6b4550', 0, 1.6))], dark = C('#0f4650'), mid = C('#2f8f80'), tip = C('#8fd9a6'), N = 14;
  for (let i = 0; i < 5; i++) { const R0 = 1.42 - i * .25, H = 1.5 - i * .1, y0 = 1.05 + i * .78, g = new T.ConeGeometry(R0, H, N, 2).translate(0, y0 + H / 2, 0), gp = g.attributes.position;
    for (let k = 0; k < gp.count; k++) { const x = gp.getX(k), y = gp.getY(k), z = gp.getZ(k), rr = Math.hypot(x, z); if (rr < .01) continue; const a = Math.atan2(z, x), sc = Math.cos(a * N / 2 + i * 1.3), e = rr / R0, f = 1 + sc * .16 * e; gp.setXYZ(k, x * f, y - (sc * .5 + .5) * .3 * e * e - .1 * e, z * f); }
    rough(g, .05, 1.6, i); parts.push(paint(g, (v, c) => { const rr = Math.hypot(v.x, v.z) / R0, up = clamp((v.y - y0 + .4) / (H + .4)); return c.copy(dark).lerp(mid, smooth(.15, .8, rr * .55 + up * .6)).lerp(tip, smooth(.72, 1.15, rr) * .55 + (i > 3 ? .3 * up : 0)).multiplyScalar(.82 + .06 * i); })); }
  return merge(parts); })();
const rockGeo = s => { const g = rough(ICO(1, 1), .55, 1.1, s); move(g, 0, .25, 0, 0, 0, 0, 1, .75, .9); return paint(g, grad('#5d4560', '#c99080', -.4, 1)); };
const ROCKS = [rockGeo(2), rockGeo(5), rockGeo(9)];
const tuftGeo = (() => { const pos = [], col = [], r = rng(3); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = .05 + r() * .12, h = .3 + r() * .36, w = .045 + r() * .02, x = Math.cos(a) * d, z = Math.sin(a) * d, tx = x + Math.cos(a) * h * .45, tz = z + Math.sin(a) * h * .45, px = -Math.sin(a) * w, pz = Math.cos(a) * w, mx = lerp(x, tx, .35), mz = lerp(z, tz, .35), mh = h * .55;
    pos.push(x - px, -.05, z - pz, x + px, -.05, z + pz, mx + px, mh, mz + pz, x - px, -.05, z - pz, mx + px, mh, mz + pz, mx - px, mh, mz - pz, mx - px, mh, mz - pz, mx + px, mh, mz + pz, tx, h, tz); const k = [.72, .72, 1.1, .72, 1.1, 1.1, 1.1, 1.1, 1.55]; k.forEach(q => col.push(q, q, q * .92)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g; })();
MAT.grass.flatShading = false; // lit like the ground beneath it
MAT.grass.onBeforeCompile = (f => s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;'); })(MAT.grass.onBeforeCompile);

// lantern pods: a drooping stalk with a glowing bulb
const podGeo = (() => { const parts = [], curve = new T.CatmullRomCurve3([V3(0, 0, 0), V3(.05, .7, 0), V3(.22, 1.2, 0), V3(.55, 1.32, 0), V3(.72, 1.12, 0)]);
  parts.push(paint(new T.TubeGeometry(curve, 18, .045, 9), grad('#1f6b62', '#6fc79a', 0, 1.3))); parts.push(paint(move(ICO(.23, 1), .73, .88, 0, 0, 0, 0, 1, 1.15, 1), grad('#ff8a3c', '#ffe28a', .7, 1.05), 1.1)); parts.push(paint(move(new T.ConeGeometry(.24, .18, 6), .73, 1.12, 0), C('#8e2f57')));
  for (let i = 0; i < 5; i++) parts.push(paint(move(new T.ConeGeometry(.1, .7, 4).translate(0, .35, 0), 0, 0, 0, 0, i * 1.26, .95, 1, 1, .4), grad('#1f6b62', '#7ed39b', 0, .4))); return merge(parts); })();
// fan fronds: chunky curled rosette
const fanGeo = (() => { const parts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, g = new T.PlaneGeometry(.52, 1.25, 2, 5).translate(0, .62, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 1.25, w = Math.sin(Math.min(t * 1.15 + .18, 1) * Math.PI) * .95 + .12, x = p.getX(j) * w; p.setXYZ(j, x, Math.sin(t * 2.1) * .72, .12 + t * .95 + Math.abs(x) * -.5); } parts.push(paint(move(g, 0, 0, 0, 0, a, 0, i % 2 ? 1 : .8), (v, c) => { const t = clamp(Math.hypot(v.x, v.z) / 1.05); return c.copy(C('#2b3f7a')).lerp(C('#b0488c'), smooth(0, .6, t)).lerp(C('#ffa07a'), smooth(.55, 1, t)); }, v => smooth(.8, 1.05, Math.hypot(v.x, v.z)) * .18)); } parts.push(paint(move(ICO(.17, 1), 0, .2, 0), C('#ffd070'), .6)); return merge(parts); })();
// puff caps: squat glowing mushrooms
const capGeo = (() => { const parts = []; [[0, 0, 1], [.42, .16, .6], [-.3, .32, .48]].forEach(([x, z, s]) => { parts.push(paint(move(CYL(.09, .15, .6, 7).translate(0, .3, 0), x, 0, z, 0, 0, 0, s), grad('#e9cfc0', '#fff0dd', 0, .6))); parts.push(paint(move(new T.SphereGeometry(.36, 9, 5, 0, 6.3, 0, 1.75), x, .5 * s, z, 0, 0, 0, s, s * .85, s), (v, c) => { const t = clamp(Math.hypot(v.x - x, v.z - z) / (.36 * s)); return c.copy(C('#4ce0d0')).lerp(C('#2a6fae'), t); }, v => .15 + .35 * (1 - clamp(Math.hypot(v.x - x, v.z - z) / (.36 * s))))); }); return merge(parts); })();
const flowerGeo = (() => { const parts = [paint(CYL(.015, .025, .45, 4).translate(0, .22, 0), C('#3c8a68'))]; for (let i = 0; i < 5; i++) parts.push(paint(move(new T.IcosahedronGeometry(.085, 0), Math.cos(i * 1.257) * .1, .47, Math.sin(i * 1.257) * .1, 0, 0, 0, 1, .5, 1), C('#ffffff'))); parts.push(paint(move(ICO(.055, 0), 0, .5, 0), C('#ffcf5a'), .5)); return merge(parts); })();
const crystalGeo = (seed, n, a = '#1553c9', b = '#5df2ff') => { const r = rng(seed), parts = []; for (let i = 0; i < n; i++) { const h = i ? .7 + r() * 1.3 : 2.6, w = i ? .16 + r() * .16 : .42, ang = r() * 6.28, tilt = i ? .25 + r() * .6 : .08, g = CYL(w * .82, w, h, 6).translate(0, h / 2, 0), tip = CYL(0, w * .82, w * 1.7, 6).translate(0, h + w * .85, 0), d = i ? .25 + r() * .35 : 0; for (const q of [g, tip]) parts.push(paint(move(q, Math.cos(ang) * d, -.2, Math.sin(ang) * d, Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt), grad(a, b, 0, i ? 1.6 : 3), v => .25 + .75 * clamp(v.y / 2.4))); } return merge(parts); };
const STORMHEARTS = [crystalGeo(12, 7, '#4a2fb0', '#e6c8ff'), crystalGeo(15, 6, '#3d3ac0', '#d0b8ff')];
const GLACIERS = [crystalGeo(31, 6, '#7fb6e8', '#ffffff'), crystalGeo(36, 5, '#9ad0f2', '#f4fbff')];
const PRISMS = [crystalGeo(21, 7, '#d85aa8', '#fff2fb'), crystalGeo(26, 6, '#8a5ad8', '#f2e6ff')];
const SUNSTONES = [crystalGeo(4, 6, '#c9541a', '#ffe98a'), crystalGeo(9, 5, '#d9641a', '#fff0a0')];
const CRYSTALS = [crystalGeo(3, 7), crystalGeo(8, 5), crystalGeo(5, 6, '#7a1fa0', '#ff8ad0')];

/* ---------- lay out the islands ---------- */
const main = makeIsland({ R: 30, depth: 34, detail: 46, seed: 3, main: true });
const east = makeIsland({ x: 50, y: 3.2, z: -4, R: 10.5, depth: 17, detail: 22, seed: 11, hill: .7, warm: .28 });
const steps = [[21, 7.0, -24.5, 2.0], [23.5, 8.6, -30, 1.8], [21, 10.3, -35, 1.9], [15.5, 12, -38, 1.8]].map((s, i) => makeIsland({ x: s[0], y: s[1], z: s[2], R: s[3], depth: 3.4, detail: 6, seed: 30 + i, hill: .12 }));
const spire = makeIsland({ x: 6, y: 13.2, z: -44, R: 7.5, depth: 20, detail: 18, seed: 21, hill: .5, warm: .1 });
// second layer: the canyon reefs, rust-red islands above and behind the spire
const reef1 = makeIsland({ x: -34, y: 27, z: -62, R: 13, depth: 22, detail: 22, seed: 71, hill: .8, warm: .55 });
const reef2 = makeIsland({ x: -64, y: 36, z: -36, R: 9.5, depth: 18, detail: 18, seed: 72, hill: .6, warm: .7 });
const reef3 = makeIsland({ x: -92, y: 47, z: -66, R: 12, depth: 24, detail: 20, seed: 73, hill: .5, warm: .45 });
// third layer: the storm belt. Built at load but kept hidden (and free to draw) until the lift engine runs
const belt1 = makeIsland({ x: -135, y: 88, z: -110, R: 14, depth: 26, detail: 22, seed: 81, hill: .9, warm: 0, cold: .62 });
const belt2 = makeIsland({ x: -166, y: 99, z: -84, R: 10, depth: 20, detail: 18, seed: 82, hill: .6, warm: 0, cold: .75 });
// fourth layer: the crystal heights, lilac islands above the storms. Hidden until the beacon is lit
const LILAC = new T.Color('#b98ad8');
const crest1 = makeIsland({ x: -168, y: 135, z: -28, R: 13, depth: 24, detail: 22, seed: 91, hill: .8, warm: 0, cold: .6, coldCol: LILAC });
const crest2 = makeIsland({ x: -140, y: 148, z: 4, R: 9.5, depth: 18, detail: 18, seed: 92, hill: .5, warm: 0, cold: .72, coldCol: LILAC });
// the three reaches round the crystal isle: west (a line he builds), south and lower (a glide down), north and higher (an updraft up)
const crest3 = makeIsland({ x: -206, y: 141, z: -44, R: 9, depth: 17, detail: 16, seed: 93, hill: .35, warm: 0, cold: .66, coldCol: new T.Color('#8fd8cf') });
const crest4 = makeIsland({ x: -200, y: 124, z: 2, R: 9.5, depth: 18, detail: 16, seed: 94, hill: .4, warm: .35, cold: .3, coldCol: LILAC });
const crest5 = makeIsland({ x: -150, y: 150, z: -62, R: 9, depth: 18, detail: 16, seed: 95, hill: .3, warm: 0, cold: .7, coldCol: new T.Color('#8f93b8') });
// The Chime road: the long west road of the crystal heights (build 65). Isle keys start with "crest" so the sky rules apply to them.
const WCOL = new T.Color('#8fd8cf'), crestw2 = makeIsland({ x: -238, y: 132, z: -30, R: 7.5, depth: 14, detail: 14, seed: 111, hill: .18, warm: 0, cold: .5, coldCol: new T.Color('#7f9fb0') }), crestw3a = makeIsland({ x: -264, y: 144, z: -58, R: 5.5, depth: 15, detail: 12, seed: 112, hill: .2, warm: 0, cold: .7, coldCol: WCOL }), crestw3b = makeIsland({ x: -277, y: 144, z: -35, R: 5.5, depth: 15, detail: 12, seed: 113, hill: .2, warm: 0, cold: .7, coldCol: WCOL }),
  crestw4 = makeIsland({ x: -306, y: 136, z: -44, R: 8, depth: 15, detail: 14, seed: 114, hill: .25, warm: .2, cold: .5, coldCol: WCOL }), crestw4t = makeIsland({ x: -303, y: 146.6, z: -42, R: 2.1, depth: 2.6, detail: 7, seed: 115, hill: .05, warm: 0, cold: .7, coldCol: WCOL }), crestw5 = makeIsland({ x: -334, y: 149, z: -62, R: 8, depth: 16, detail: 14, seed: 116, hill: .2, warm: 0, cold: .72, coldCol: WCOL }),
  crestw6 = makeIsland({ x: -364, y: 140, z: -44, R: 7, depth: 14, detail: 14, seed: 117, hill: .3, warm: 0, cold: .6, coldCol: new T.Color('#9fb8d8') }), crestwl = makeIsland({ x: -352, y: 131, z: -92, R: 5, depth: 10, detail: 10, seed: 118, hill: .3, warm: .3, cold: .4, coldCol: WCOL }), crestw7 = makeIsland({ x: -398, y: 150, z: -62, R: 12, depth: 22, detail: 20, seed: 119, hill: .12, warm: 0, cold: .8, coldCol: new T.Color('#dff3f0') });
// The Lantern deeps: the long south road (build 66). It runs downhill under the shelf; keys still start with "crest".
const SCOL = new T.Color('#b8a0d8'), mkS = (x, y, z, R, seed, hill = .2, warm = .45) => makeIsland({ x, y, z, R, depth: R * 1.9, detail: Math.round(8 + R), seed, hill, warm, cold: .35, coldCol: SCOL });
const crests2 = mkS(-222, 119, 30, 6.5, 121), crests3 = mkS(-196, 114, 58, 7, 122, .3), crests4 = mkS(-222, 110, 86, 8, 123, .25), crests5a = mkS(-248, 107, 114, 7.5, 124, .2), crestsr = mkS(-204, 108.5, 107, 2.3, 125, .05), crests5b = mkS(-190, 106, 128, 6.5, 126, .3), crests6 = mkS(-226, 104, 146, 8, 127, .3), crests7 = mkS(-218, 101, 184, 12, 128, .1, .2), crestsm = mkS(-262, 108, 66, 5, 129, .3);
const SOUTH = [crests2, crests3, crests4, crests5a, crestsr, crests5b, crests6, crests7, crestsm];
// Build 70: the north road, the Cold fall. Level, 143 to 153 m, under the frost islands. Keys start with "crest" on purpose.
const NCOL = new T.Color('#7f88b0'), mkN = (x, y, z, R, seed, hill = .15, col = NCOL, cold = .78) => makeIsland({ x, y, z, R, depth: R * 1.9, detail: Math.round(8 + R), seed, hill, warm: 0, cold, coldCol: col });
const crestn2 = mkN(-158, 146, -102, 6.5, 131, .25), crestn3a = mkN(-176, 148, -130, 3.4, 132, .05), crestn3b = mkN(-196, 149, -152, 3.4, 133, .05), crestn3 = mkN(-200, 148, -184, 5.5, 134, .15), crestn4 = mkN(-228, 143, -204, 8.5, 135, .1, new T.Color('#8fb6c8')),
  crestn5 = mkN(-272, 147, -276, 8, 136, .3), crestn6 = mkN(-229.4, 144.5, -298, 3.8, 137, .05), crestn7 = mkN(-214, 153, -306, 12, 138, .04, new T.Color('#3a3d52'), .97);
const NORTH = [crestn2, crestn3a, crestn3b, crestn3, crestn4, crestn5, crestn6, crestn7];
const WEST = [crestw2, crestw3a, crestw3b, crestw4, crestw4t, crestw5, crestw6, crestwl, crestw7];
const CHIMES = [crystalGeo(41, 3, '#2fa896', '#e9fffb'), crystalGeo(46, 4, '#3fb8c4', '#f2ffff')].map(g => g.scale(.75, 1.5, .75));
// fifth layer: the frost crown, white islands in the cold. Hidden until the crown cable is strung
const FROST = new T.Color('#dfeefc');
const frost1 = makeIsland({ x: -112, y: 185, z: -44, R: 13, depth: 24, detail: 22, seed: 101, hill: .9, warm: 0, cold: .82, coldCol: FROST });
const frost2 = makeIsland({ x: -90, y: 198, z: -15, R: 9.5, depth: 18, detail: 18, seed: 102, hill: .5, warm: 0, cold: .9, coldCol: FROST });
// the frost crown branches three ways from the white isle: down to a hot spring, up a line to the aurora ledge, across to the whale fall
const frost3 = makeIsland({ x: -118, y: 176, z: -86, R: 9, depth: 17, detail: 16, seed: 103, hill: .3, warm: .3, cold: .5, coldCol: new T.Color('#bfe8e0') });
const frost4 = makeIsland({ x: -128, y: 204, z: -18, R: 8.5, depth: 17, detail: 16, seed: 104, hill: .45, warm: 0, cold: .95, coldCol: FROST });
const frost5 = makeIsland({ x: -78, y: 186, z: -72, R: 9.5, depth: 18, detail: 16, seed: 105, hill: .35, warm: 0, cold: .85, coldCol: new T.Color('#dfe6f5') });
// The frost crown's long roads (frost.js). Keys start with "frost"; all ground stays between 176 and 200 m.
const mkF = (x, y, z, R, seed, hill = .2, cold = .9, col = FROST) => makeIsland({ x, y, z, R, depth: R * 1.8, detail: Math.round(6 + R * .75), seed, hill, warm: 0, cold, coldCol: col });
const frostn2 = mkF(-122.8, 183, -104.7, 6.5, 131), frostn3 = mkF(-114.1, 189, -119.8, 7, 132, .25), frostn4 = mkF(-123, 187, -148.5, 7.5, 133, .3, .8, new T.Color('#bfdcf5')), frostn5 = mkF(-112.7, 196, -164.1, 7.5, 134, .2), frostn6 = mkF(-123.2, 189, -192.3, 7, 135, .25), frostn7 = mkF(-114.2, 197, -213, 12, 136, .08, .7, new T.Color('#cfe8e4')), frostnx = mkF(-146, 184, -170, 4.5, 137, .3);
const frostl2 = mkF(-118, 199, 18, 6, 141, .15), frostl3 = mkF(-96, 196, 46, 7, 142, .2), frostlx = mkF(-128, 192, 72, 5.5, 143, .3, .7, new T.Color('#cfe0ff')), frostl4 = mkF(-66, 189, 72, 6.5, 144, .25), frostl4t = makeIsland({ x: -64.5, y: 198, z: 73, R: 2.3, depth: 2.8, detail: 7, seed: 145, hill: .04, warm: 0, cold: .95, coldCol: FROST }), frostl5 = mkF(-76, 193, 108, 6.5, 146, .2), frostl6 = mkF(-44, 195, 134, 7, 147, .2), frostl7 = mkF(-52, 190, 172, 12, 148, .1);
const frostw2 = mkF(-44, 196, -112, 7, 151, .12), frostw3 = mkF(10, 192.5, -136, 6.5, 152, .12), frostw4 = mkF(68, 189, -120, 7, 153, .12), frostw5 = mkF(124, 185.5, -146, 7.5, 154, .12), frostwx = mkF(146, 181, -98, 5, 155, .25), frostw6 = mkF(182, 182, -172, 7, 156, .12), frostw7 = mkF(244, 178.5, -158, 12, 157, .1, .85, new T.Color('#e6e9f2'));
const FROSTROAD = [frostn2, frostn3, frostn4, frostn5, frostn6, frostn7, frostnx, frostl2, frostl3, frostlx, frostl4, frostl4t, frostl5, frostl6, frostl7, frostw2, frostw3, frostw4, frostw5, frostwx, frostw6, frostw7];
const walks = []; // extra ground other files add (frost.js light bridges): { at(x, z) } returning a height or -1e4
const FROST_SHADE = [[244, 178.6, -158, 7.5, .42], [-108, 197, -211, 5, .4], [-52, 190.1, 173, 4.5, .4], [-95.5, 198.1, -18.5, 2.8, .42], [-97, 197.2, -13.5, 2.4, .4], [-119.5, 185, -51.5, 1.6, .4], [-121.5, 184.4, -42.5, 1.6, .4], [-103.5, 185, -52, 1.6, .4], [-126.2, 192.4, 73.2, 2.5, .36], [-145.4, 184.1, -169.6, 2.5, .36], [145.5, 180.8, -99.6, 3, .36], [-125.4, 203.6, -13.8, 1.6, .4], [-118, 198.9, 18, 1.6, .4], [-96, 196, 46, 1.6, .4], [-64.5, 198, 73, 1.4, .4], [-76, 193.2, 108, 1.6, .4], [-44, 195.2, 134, 1.6, .4]].map(([x, y, z, r, a]) => ({ x, y, z, r, a })); // soft shade under the big road props (frost.js)
const AURORAS = [crystalGeo(51, 4, '#3fcf9a', '#e6fff4'), crystalGeo(56, 3, '#7f9cf0', '#f2f6ff')].map(g => g.scale(.6, 1.7, .6));
// The three highest skies share one gating table: each is hidden, with its plants, until its gate stat is set.
const HI = { ruin: () => !!ST.cable8, ember: () => ST.gate >= 2, quiet: () => !!ST.lens }, hiKey = id => id.replace(/\d+$/, ''), hiOpen = id => { const f = HI[hiKey(id)]; return f ? f() : undefined; };
const hiPatches = { ruin: [], ember: [], quiet: [] }, hiIsles = { ruin: [], ember: [], quiet: [] };
const RUINCOL = new T.Color('#cdbb8a');
const ruin1 = makeIsland({ x: -62, y: 222, z: -30, R: 13, depth: 24, detail: 22, seed: 111, hill: .7, warm: 0, cold: .7, coldCol: RUINCOL });
const ruin2 = makeIsland({ x: -40, y: 233, z: -58, R: 10, depth: 20, detail: 18, seed: 112, hill: .5, warm: 0, cold: .78, coldCol: RUINCOL });
hiIsles.ruin.push(ruin1, ruin2);
const EMBERCOL = new T.Color('#8a4a3c');
const ember1 = makeIsland({ x: -8, y: 258, z: -74, R: 12.5, depth: 24, detail: 22, seed: 121, hill: .8, warm: 0, cold: .72, coldCol: EMBERCOL });
const ember2 = makeIsland({ x: 20, y: 269, z: -52, R: 10, depth: 20, detail: 18, seed: 122, hill: .5, warm: 0, cold: .8, coldCol: EMBERCOL });
hiIsles.ember.push(ember1, ember2);
const QUIETCOL = new T.Color('#f1ead2');
const quiet1 = makeIsland({ x: 8, y: 306, z: -96, R: 14, depth: 26, detail: 24, seed: 131, hill: .6, warm: 0, cold: .8, coldCol: QUIETCOL });
hiIsles.quiet.push(quiet1);
const beltPatches = [], crestPatches = [], frostPatches = [];
const far = [[-70, 9, -95, 17, 24], [70, -4, -110, 22, 30], [-120, 24, -190, 34, 46], [35, 32, -170, 20, 34], [140, 14, -60, 20, 28], [-95, -6, 20, 15, 22], [120, 40, -230, 42, 60], [-60, 4, 90, 18, 26], [60, 14, 85, 14, 24], [-210, 6, -90, 36, 44], [220, 0, -150, 40, 48], [-20, 46, -300, 50, 80]].map((a, i) => makeIsland({ x: a[0], y: a[1], z: a[2], R: a[3], depth: a[4], detail: 15, seed: 50 + i, warm: i % 3 * .15 }));
far.forEach((f, i) => { const y0 = f.y; if (i === 0 || i === 3 || i === 4 || i === 5) return; tick.push(t => { f.group.position.y = y0 + (typeof ST !== 'undefined' && ST.skiff ? 0 : Math.sin(t * .22 + i * 2) * .8); }); });
steps.forEach((s, i) => { const y0 = s.y; tick.push(t => { s.group.position.y = y0 + Math.sin(t * .8 + i * 1.3) * .14; }); });

const lists = { t0: [], t1: [], t2: [], pine: [], r0: [], r1: [], r2: [], grass: [], pod: [], fan: [], cap: [], fl: [], c0: [], c1: [], c2: [] };
const R = rng(77);
const keepOut = (x, z) => Math.hypot(x - 8, z + 9) < 5.4 || Math.hypot(x - POND.x, z - POND.z) < POND.r + .6 || streamDist(x, z) < 2.1 || pathDist(x, z) < 1.7;
/* trees and rocks of small islands are batched by neighbourhood (140 m squares, one sky layer each) instead of per island: a road of ten islets with a tree or two apiece was ten separate things to draw per kind, now it is two or three */
put.cell = (x, y, z) => (y > 290 ? 6 : y > 250 ? 5 : y > 212 ? 4 : y > 170 ? 3 : y > 120 ? 2 : y > 75 ? 1 : 0) + '_' + Math.floor(x / 140) + '_' + Math.floor(z / 140);
function put(isl, key, px, pz, s, extra = {}, col) { const h = isl.local(px, pz); if (h < -100) return; const wx = isl.x + px, wz = isl.z + pz; lists[key].push({ x: wx, y: isl.y + h - (extra.sink || 0), z: wz, s, ry: R() * 6.28, gi: isl.R < 24 || isl.batch ? put.cell(wx, isl.y + h, wz) : 0, ii: islands.indexOf(isl), ...extra }); if (col) colliders.push({ x: wx, z: wz, r: col * s, y0: isl.y + h - 1, y1: isl.y + h + (extra.top || 3) * s }); }
put.n = 0;
const tint = (a = .12) => { const k = 1 + (R() - .5) * a * 2; return new T.Color(k, 1 + (R() - .5) * a, 1 + (R() - .5) * a); };
// hand-placed trees frame the opening view
[[-7, 13, 1.25, 0], [-11, 16, 1, 2], [14, 12, 1.15, 1], [18, 8, .95, 2], [-20, -9, 1.3, 1], [-16, -14, 1.05, 0], [-5, -21, 1.2, 1], [-11, -20, .9, 2], [19, -10, 1.2, 0], [14, -17, 1.05, 1], [21, -15, .8, 2], [23, 2, 1.1, 0], [-22, 8, .95, 2], [0, 23, 1.05, 1], [10, 21, .9, 0]].forEach(([x, z, s, k]) => put(main, 't' + k, x, z, s, { c: tint(), sink: .12 }, .42));
lists.t0.concat(lists.t1, lists.t2).forEach(o => canopies.push({ x: o.x, y: o.y + 4 * o.s, z: o.z, r: 2.5 * o.s }));
[[-3, -14], [3, -20], [-24, -2], [16, 17], [-15, 20], [25, -4]].forEach(([x, z]) => put(main, 'pine', x, z, .95 + R() * .5, { c: tint(), sink: .1 }, .3));
function dress(isl, nT, nP, nG) {
  const r2 = isl.R;
  for (let i = 0; i < nT; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r2 * .72, x = Math.cos(a) * d, z = Math.sin(a) * d; if (isl.slope(x, z) < .6) put(isl, R() < .3 ? 'pine' : 't' + (R() * 3 | 0), x, z, .8 + R() * .5, { c: tint(), sink: .15 }, .35); }
  for (let i = 0; i < nP; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r2 * .85, x = Math.cos(a) * d, z = Math.sin(a) * d; if (isl.slope(x, z) > .7 || isl.main && keepOut(x, z)) continue; const k = R(); put(isl, k < .34 ? 'fan' : k < .62 ? 'pod' : 'cap', x, z, .6 + R() * .7, { c: tint() }); }
  for (let i = 0; i < nG; i++) {
    const a = R() * 6.28, d = Math.sqrt(R()) * r2 * .97, x = Math.cos(a) * d, z = Math.sin(a) * d, h = isl.local(x, z); if (h < -100 || isl.slope(x, z) > .9) continue;
    if (isl.main && (pathDist(x, z) < 1.1 + R() * .4 || Math.hypot(x - POND.x, z - POND.z) < POND.r + .5 || streamDist(x, z) < 1.8 || Math.hypot(x - 8, z + 9) < 3.1)) continue;
    const clump = noise(x * .35, 6, z * .35) * .5 + .5; if (R() > .45 + clump * .7) continue;
    const c = isl.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + R() * .3); put(isl, 'grass', x, z, (.6 + R() * .45 + clump * .35) * .62, { c });
    if (R() < .012 + clump * .012) put(isl, 'fl', x, z, .8 + R() * .6, { c: C(['#ff9fb0', '#ffe3a0', '#c9b0ff', '#ffffff'][R() * 4 | 0]) });
  }
}
const lean = matchMedia('(pointer:coarse)').matches && !/xbox/i.test(navigator.userAgent); // phones and tablets
dress(main, 0, 150, lean ? 16000 : 52000); dress(east, 6, 26, lean ? 2500 : 7000); dress(spire, 3, 12, lean ? 1200 : 3400); dress(reef1, 6, 22, lean ? 1800 : 5200); dress(reef2, 3, 12, lean ? 1000 : 2800); dress(reef3, 4, 14, lean ? 1500 : 4200); dress(belt1, 6, 20, lean ? 1800 : 5200); dress(belt2, 3, 10, lean ? 1000 : 2800); dress(crest1, 5, 18, lean ? 1600 : 4600); dress(crest2, 3, 10, lean ? 900 : 2600); dress(crest3, 1, 5, lean ? 700 : 2000); dress(crest4, 3, 12, lean ? 800 : 2400); dress(crest5, 1, 3, lean ? 500 : 1500); dress(crests2, 1, 5, lean ? 400 : 1100); dress(crests3, 2, 6, lean ? 500 : 1300); dress(crests4, 1, 9, lean ? 600 : 1600); dress(crests5a, 1, 5, lean ? 500 : 1400); dress(crestsr, 0, 1, 100); dress(crests5b, 1, 4, lean ? 400 : 1100); dress(crests6, 2, 6, lean ? 600 : 1600); dress(crests7, 0, 8, lean ? 800 : 2200); dress(crestsm, 1, 5, lean ? 300 : 800); dress(crestn2, 1, 4, lean ? 400 : 1100); dress(crestn3a, 0, 1, 100); dress(crestn3b, 0, 1, 100); dress(crestn3, 1, 2, lean ? 300 : 800); dress(crestn4, 0, 3, lean ? 300 : 900); dress(crestn5, 2, 5, lean ? 500 : 1400); dress(crestn6, 0, 1, 100); dress(crestn7, 0, 0, 0); dress(crestw2, 1, 4, lean ? 500 : 1400); dress(crestw3a, 1, 2, lean ? 300 : 800); dress(crestw3b, 1, 2, lean ? 300 : 800); dress(crestw4, 0, 5, lean ? 600 : 1600); dress(crestw4t, 0, 1, 120); dress(crestw5, 1, 3, lean ? 500 : 1400); dress(crestw6, 2, 4, lean ? 500 : 1300); dress(crestwl, 1, 3, lean ? 300 : 800); dress(crestw7, 1, 4, lean ? 800 : 2200); dress(frost1, 4, 10, lean ? 1200 : 3400); dress(frost2, 2, 6, lean ? 700 : 2000); dress(frost3, 2, 8, lean ? 700 : 2000); dress(frost4, 1, 4, lean ? 600 : 1700); dress(frost5, 1, 5, lean ? 700 : 1900); dress(ruin1, 5, 12, lean ? 1400 : 3800); dress(ruin2, 3, 8, lean ? 900 : 2400); dress(ember1, 4, 10, lean ? 1300 : 3600); dress(ember2, 3, 7, lean ? 900 : 2400); dress(quiet1, 5, 14, lean ? 1600 : 4400);
for (const i of FROSTROAD) dress(i, 0, i.R > 3 ? 1 + (i.R / 4 | 0) : 0, Math.round((lean ? 9 : 26) * i.R * i.R * (i.R >= 12 ? 2 : 1))); steps.forEach(s => dress(s, 0, 1, 160)); const farFrom = ['t0', 't1', 't2', 'pine'].map(k => lists[k].length); far.forEach(f => { f.batch = 1; dress(f, 9 + f.R / 3 | 0, 0, 0); });
const farTrees = ['t0', 't1', 't2', 'pine'].map((k, i) => lists[k].splice(farFrom[i]));
far.forEach((f, i) => { if (i % 2 === 0) put(f, 'c' + i % 3, 2, 3, 2.6 + R() * 2, {}); });
// the four islands the skiff can land on get some grass of their own (own random stream, so nothing else moves). It is only drawn from close by.
{ const Rf = rng(123); for (const f of [far[0], far[5], far[4], far[3]]) for (let i = 0; i < (lean ? 600 : 1700); i++) { const a = Rf() * 6.28, d = Math.sqrt(Rf()) * f.R * .92, x = Math.cos(a) * d, z = Math.sin(a) * d, h = f.local(x, z); if (h < -100 || f.slope(x, z) > .9) continue; const c = f.ground(x, z, h, new T.Color()); c.multiplyScalar(.95 + Rf() * .3); lists.grass.push({ x: f.x + x, y: f.y + h, z: f.z + z, s: (.6 + Rf() * .6) * .62, ry: Rf() * 6.28, c }); if (Rf() < .02) lists.fl.push({ x: f.x + x, y: f.y + h, z: f.z + z, s: .8 + Rf() * .6, ry: Rf() * 6.28, c: C(['#ff9fb0', '#ffe3a0', '#c9b0ff', '#ffffff'][Rf() * 4 | 0]) }); } }
{ /* plain copies of a grass tuft and a flower for patches well away from him: one leaf-shaped triangle a blade instead of three, eight-sided petals instead of twenty-sided. Same outline, size and colours */
  const pos = [], col = [], P0 = tuftGeo.attributes.position; for (let i = 0; i < P0.count; i += 9) { const q = k => V3().fromBufferAttribute(P0, i + k), a = q(0), b = q(1), tip = q(8), mid = a.clone().add(b).multiplyScalar(.5), s = b.clone().sub(a).multiplyScalar(.5 * 1.5); pos.push(...mid.clone().sub(s).toArray(), ...mid.add(s).toArray(), ...tip.toArray()); for (const k of [.74, .74, 1.55]) col.push(k, k, k * .92); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); tuftGeo.userData.lite = g; tuftGeo.userData.liteAt = 16;
  const parts = [paint(CYL(.015, .025, .45, 3, 1, true).translate(0, .22, 0), C('#3c8a68'))]; for (let i = 0; i < 5; i++) parts.push(paint(move(new T.OctahedronGeometry(.092, 0), Math.cos(i * 1.257) * .1, .47, Math.sin(i * 1.257) * .1, 0, -i * 1.257, 0, 1, .5, 1), C('#ffffff'))); parts.push(paint(move(new T.OctahedronGeometry(.06, 0), 0, .5, 0), C('#ffcf5a'), .5)); flowerGeo.userData.lite = merge(parts); flowerGeo.userData.liteAt = 14; }
if (typeof homeGround !== 'undefined' && homeGround) homeGround.prep(lists);
groundShade(lists, [{ x: 8, y: main.local(8, -9), z: -9, r: 6.2, a: .42 }, ...FROST_SHADE]); // soft shade on the grass around rocks, trunks and the cabin
[0, 1, 2].forEach(i => scatter(TREES_FAR[i], MAT.leaf, farTrees[i].concat(i ? [] : farTrees[3]), { cast: false }));
[0, 1, 2].forEach(i => { scatter(TREES[i], MAT.leaf, lists['t' + i], { depth: DEPTH.leaf }); scatter(ROCKS[i], MAT.land, lists['r' + i]); scatter(CRYSTALS[i], MAT.crystal, lists['c' + i]); });
scatter(pineGeo, MAT.leaf, lists.pine, { depth: DEPTH.leaf }); scatter(podGeo, MAT.plant, lists.pod, { depth: DEPTH.plant, far: 85 }); scatter(fanGeo, MAT.plant, lists.fan, { depth: DEPTH.plant, far: 85 }); scatter(capGeo, MAT.plant, lists.cap, { depth: DEPTH.plant, far: 85 });
MAT.plant.side = T.DoubleSide; scatter(flowerGeo, MAT.plant, lists.fl, { cast: false, far: 80, thin: 38 }); scatter(tuftGeo, MAT.grass, lists.grass, { cast: false, far: 60, thin: 26 });
for (let i = beltPatches.length - 1; i >= 0; i--) { const c = beltPatches[i].m.boundingSphere.center; if (c.x < -170 && c.z > 14 && c.y > 96) crestPatches.push(...beltPatches.splice(i, 1)); }
tick.push(() => { for (const p of farPatches) p.m.visible = p.c.distanceTo(camera.position) < p.d;
  const open = typeof ST !== 'undefined' && !!ST.skylift; belt1.group.visible = belt2.group.visible = open; for (const p of beltPatches) { if (!open) p.m.visible = false; else if (!p.far) p.m.visible = true; }
  const hi = typeof ST !== 'undefined' && ST.beacon >= 2; crest1.group.visible = crest2.group.visible = crest3.group.visible = crest4.group.visible = crest5.group.visible = hi; for (const i of WEST) i.group.visible = hi; for (const i of SOUTH) i.group.visible = hi; for (const i of NORTH) i.group.visible = hi; for (const p of crestPatches) { if (!hi) p.m.visible = false; else if (!p.far) p.m.visible = true; }
  const fr = typeof ST !== 'undefined' && !!ST.cable6; frost1.group.visible = frost2.group.visible = frost3.group.visible = frost4.group.visible = frost5.group.visible = fr; for (const i of FROSTROAD) i.group.visible = fr; for (const p of frostPatches) { if (!fr) p.m.visible = false; else if (!p.far) p.m.visible = true; }
  for (const k in HI) { const on = typeof ST !== 'undefined' && !!HI[k](); for (const i of hiIsles[k]) i.group.visible = on; for (const p of hiPatches[k]) { if (!on) p.m.visible = false; else if (!p.far) p.m.visible = true; } } });

/* ---------- bridge to the east island ---------- */
const bridge = (() => {
  const a0 = Math.atan2(-2.5, 28), A = V3(0, 0, 0), B = V3(0, 0, 0); let r = main.outline(a0) * .955; A.set(Math.cos(a0) * r, 0, Math.sin(a0) * r); A.y = main.local(A.x, A.z);
  const b0 = Math.atan2(A.z + 4, A.x - 50); r = east.outline(b0) * .93; B.set(50 + Math.cos(b0) * r, 0, -4 + Math.sin(b0) * r); B.y = east.at(B.x, B.z);
  const len = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / len, dz = (B.z - A.z) / len, yAt = t => lerp(A.y, B.y, t) + .1 - Math.sin(t * Math.PI) * 1.1, parts = [], n = Math.round(len / .42), yaw = -Math.atan2(dz, dx), rr = rng(5);
  for (let i = 0; i <= n; i++) { const t = i / n; parts.push(paint(move(new T.BoxGeometry(.33, .09, 1.9 + rr() * .25), A.x + dx * len * t, yAt(t) - .05, A.z + dz * len * t, 0, yaw + (rr() - .5) * .08, Math.atan2(yAt(t + .02) - yAt(t - .02), len * .04)), C('#a9714c').multiplyScalar(.75 + rr() * .5))); }
  const ends = [];
  for (const s of [-1, 1]) { const at = (t, up) => V3(A.x + dx * len * t - dz * s, yAt(t) + up, A.z + dz * len * t + dx * s); for (let i = 0; i <= 8; i++) { const q = at(i / 8, .45), e = i % 8 === 0; (e ? ends : parts).push(paint(move(CYL(e ? .13 : .05, e ? .17 : .06, e ? 2 : 1.05, 6), q.x, q.y, q.z), C('#6d4440'))); } for (const up of [.5, .95]) { const pts = []; for (let i = 0; i <= 32; i++) pts.push(at(i / 32, up - Math.abs(Math.sin(i / 32 * Math.PI * 8)) * .09)); parts.push(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, .028, 4), C('#e0b483'))); } }
  const m = new T.Mesh(merge(parts), MAT.prop); m.castShadow = m.receiveShadow = true; scene.add(m); m.visible = false;
  const em = new T.Mesh(merge(ends), MAT.prop); em.castShadow = em.receiveShadow = true; scene.add(em);
  return { built: false, mesh: m, at(x, z) { if (!this.built) return -1e4; const px = x - A.x, pz = z - A.z, t = (px * dx + pz * dz) / len, s = Math.abs(-px * dz + pz * dx); return t < -.01 || t > 1.01 || s > 1.05 ? -1e4 : yAt(clamp(t)); }, A, B };
})();
function groundAt(x, z, feet) { let b = -1e4; for (const i of islands) { if (Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue; const h = i.at(x, z); if (h <= feet && h > b) b = h; } const h = bridge.at(x, z); if (h <= feet && h > b) b = h; for (const w of walks) { const q = w.at(x, z); if (q <= feet && q > b) b = q; } return b; }

/* ---------- the old workshop ---------- */
const mill = new T.Group();
(() => {
  const g = V3(8.6, 0, -9.2); g.y = main.local(g.x, g.z); const P = [], wood = (h = '#a56a48', k = .85 + R() * .3) => C(h).multiplyScalar(k), box = (w, h, d, x, y, z, c, ry = 0, rz = 0, rx = 0) => P.push(paint(move(new T.RoundedBoxGeometry(w, h, d, 1, .04), x, y, z, rx, ry, rz), c));
  // the cabin: stone footing, plank walls with trim, a shingled gable roof, porch, windows with flower boxes
  const stone = () => C(['#7d6672', '#8a7480', '#6f5563', '#93808a'][(R() * 4) | 0]).multiplyScalar(.9 + R() * .2), pane = (w, h, x, y, z, side) => P.push(paint(move(new T.BoxGeometry(side ? .05 : w, h, side ? w : .05), x, y, z), C('#ffc670'), 1.25));
  box(5.5, .34, 4.7, 0, .06, 0, C('#6f5563'));
  for (let i = 0; i < 26; i++) { const t = i / 26 * 4, e = t | 0, f = t - e, x = e === 0 ? -2.7 + f * 5.4 : e === 1 ? 2.72 : e === 2 ? 2.7 - f * 5.4 : -2.72, z = e === 0 ? 2.32 : e === 1 ? 2.3 - f * 4.6 : e === 2 ? -2.32 : -2.3 + f * 4.6; if (e === 0 && Math.abs(x) < .95) continue; P.push(paint(move(rough(ICO(.3, 1), .22, 2, i + 40), x, .16, z, 0, R() * 6, 0, 1.15, .7, 1), stone())); }
  const cut = [P.length]; for (let i = 0; i < 9; i++) { box(.5, 2.5, .16, -2.1 + i * .52, 1.4, -1.85, wood()); if (i < 3 || i > 5) box(.5, 2.5, .16, -2.1 + i * .52, 1.4, 1.85, wood()); }
  for (let i = 0; i < 7; i++) { box(.16, 2.5, .5, -2.35, 1.4, -1.6 + i * .53, wood()); box(.16, 2.5, .5, 2.35, 1.4, -1.6 + i * .53, wood()); }
  for (const [x, z] of [[-2.4, -1.95], [2.4, -1.95], [-2.4, 1.95], [2.4, 1.95]]) box(.32, 2.75, .32, x, 1.55, z, wood('#6d4440', 1));
  for (const z of [-1.97, 1.97]) for (const y of [.36, 2.72]) box(5.1, .2, .2, 0, y, z, wood('#6d4440', 1)); for (const x of [-2.47, 2.47]) for (const y of [.36, 2.72]) box(.2, .2, 4.1, x, y, 0, wood('#6d4440', 1));
  { const A = Math.atan2(1.9, 1.85), ca = Math.cos(A), sa = Math.sin(A), RY = 4.62, cols = ['#3b7f86', '#4c9a98', '#2f6a78', '#448e8f'];
    for (const s of [-1, 1]) { P.push(paint(move(new T.BoxGeometry(5.9, .12, 3.5), 0, RY - 1.72 * sa - .1, s * 1.72 * ca, s * A), wood('#6d4440', .8)));
      for (let j = 0; j < 7; j++) { const d = .3 + j * .5, n = 9, off = j % 2 ? .33 : 0; for (let i = 0; i < n + (j % 2); i++) { const x = -2.64 - off + i * .66; if (x < -3.1 || x > 3.1) continue; const cl = Math.min(3.0, x + .32) - Math.max(-3.0, x - .32);
          P.push(paint(move(new T.BoxGeometry(cl - .03, .09, .66), (Math.min(3.0, x + .32) + Math.max(-3.0, x - .32)) / 2, RY - d * sa + .04 + R() * .012, s * d * ca, s * (A - .1), 0, (R() - .5) * .03), C(cols[(i * 3 + j * 5 + (s > 0 ? 1 : 0)) % 4]).multiplyScalar(.88 + R() * .24))); } }
      for (const x of [-3.0, 3.0]) P.push(paint(move(new T.BoxGeometry(.14, .26, 3.62), x, RY - 1.75 * sa - .02, s * 1.75 * ca, s * A), wood('#8d583f', 1))); }
    box(6.2, .24, .3, 0, RY + .02, 0, wood('#6d4440', 1)); for (const x of [-3.05, 3.05]) P.push(paint(move(ICO(.17, 1), x, RY + .08, 0), C('#d6a15c')));
    for (const x of [-2.38, 2.38]) { const sh = new T.Shape(); sh.moveTo(-1.95, 0); sh.lineTo(1.95, 0); sh.lineTo(0, 1.95 * 1.9 / 1.85); sh.closePath(); const gb = new T.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }).toNonIndexed(); gb.deleteAttribute('uv'); P.push(paint(move(gb, x - .07 * Math.sign(x) + (x < 0 ? 0 : -.0), 2.8, 0, 0, Math.PI / 2, 0), p => C('#a56a48').multiplyScalar(.82 + .16 * Math.sin(p.z * 12.1))));
      P.push(paint(move(TOR(.3, .06, 5, 14), x + Math.sign(x) * .1, 3.5, 0, 0, Math.PI / 2), wood('#6d4440', 1))); P.push(paint(move(CYL(.27, .27, .05, 14), x + Math.sign(x) * .09, 3.5, 0, 0, 0, Math.PI / 2), C('#ffc670'), 1.2)); } }
  // door with a little porch roof, steps and a lantern
  cut.push(P.length); box(1.5, 2.3, .1, 0, 1.3, 1.83, wood('#6d4440', 1)); for (let i = 0; i < 4; i++) box(.3, 2.0, .1, -.45 + i * .3, 1.22, 1.9, wood('#c58a58')); box(1.24, .1, .12, 0, .55, 1.96, wood('#6d4440', 1)); box(1.24, .1, .12, 0, 1.75, 1.96, wood('#6d4440', 1));
  P.push(paint(move(CYL(.2, .2, .05, 12), 0, 1.98 - .5 + .55, 1.97, Math.PI / 2), C('#ffc670'), 1.25)); P.push(paint(move(TOR(.2, .04, 5, 12), 0, 2.03, 1.98), wood('#6d4440', 1))); P.push(paint(move(ICO(.06, 1), .42, 1.2, 2.0), C('#d6a15c')));
  cut.push(P.length); box(1.9, .16, .9, 0, .3, 2.6, C('#8a7480')); box(1.5, .14, .5, 0, .14, 3.2, C('#7d6672')); if (window.HELD && HELD.cabin) { box(1.4, .3, .5, 0, -.13, 3.66, C('#8a7480')); box(1.3, .3, .46, 0, -.33, 4.1, C('#7d6672')); } box(1.0, .03, .5, 0, .4, 2.6, C('#c4573f'));
  cut.push(P.length); for (const x of [-.86, .86]) { box(.13, 2.3, .13, x, 1.5, 2.95, wood('#6d4440', 1)); box(.1, .1, .7, x, 2.3, 2.62, wood('#6d4440', 1), 0, 0, -.5); }
  P.push(paint(move(new T.BoxGeometry(2.2, .1, 1.35), 0, 2.86, 2.5, .38), wood('#6d4440', .8))); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) P.push(paint(move(new T.BoxGeometry(.54, .08, .5), -.83 + i * .55 + (j % 2 ? .0 : 0), 3.14 - j * .16 - .02, 2.02 + j * .42, .28, 0, (R() - .5) * .03), C(['#3b7f86', '#4c9a98', '#2f6a78'][(i + j) % 3]).multiplyScalar(.9 + R() * .22)));
  box(.08, .5, .08, 1.3, 2.25, 2.02, wood('#6d4440', 1)); box(.08, .08, .4, 1.3, 2.46, 2.2, wood('#6d4440', 1)); P.push(paint(move(ICO(.13, 1), 1.3, 2.22, 2.36, 0, 0, 0, 1, 1.25, 1), C('#ffc45e'), 1.4)); P.push(paint(move(CYL(.02, .15, .1, 6), 1.3, 2.42, 2.36), C('#4b3a4c')));
  // windows: lit pane, frame, cross bars, flower box
  const win = (x, z, side, w = .9) => { const o = side ? Math.sign(x) : Math.sign(z), fx = (a, b, c2, dx, dy, dz, col) => side ? box(c2, b, a, x + o * dz, 1.72 + dy, z + dx, col) : box(a, b, c2, x + dx, 1.72 + dy, z + o * dz, col);
    pane(w, .95, x + (side ? o * .06 : 0), 1.72, z + (side ? 0 : o * .06), side); const dk = wood('#6d4440', 1); fx(w + .22, .12, .16, 0, .53, .08, dk); fx(w + .3, .12, .22, 0, -.53, .1, dk); fx(.12, 1.1, .16, -w / 2 - .05, 0, .08, dk); fx(.12, 1.1, .16, w / 2 + .05, 0, .08, dk); fx(.06, .95, .08, 0, 0, .1, dk); fx(w, .06, .08, 0, 0, .1, dk);
    fx(w + .2, .22, .3, 0, -.74, .22, wood('#8d583f', 1)); for (let i = 0; i < 5; i++) { const t = -w / 2 + .05 + i * (w / 4.4), px = side ? x + o * .22 : x + t, pz = side ? z + t : z + o * .22; P.push(paint(move(ICO(.13, 1), px, 1.72 - .56 + (i % 2) * .05, pz, 0, 0, 0, 1, .8, 1), C('#4f9e58').multiplyScalar(.9 + R() * .2))); P.push(paint(move(ICO(.075, 1), px + (side ? o * .05 : 0), 1.72 - .45 + (i % 2) * .06, pz + (side ? 0 : o * .05)), C(['#ff8fb0', '#fff0c8', '#ffb347'][i % 3]))); } };
  win(-1.58, 1.85, 0, .7); win(1.56, 1.85, 0, .7); win(2.35, 0, 1, 1.3); win(.6, -1.85, 0, 1.1); win(-2.35, .5, 1, .9);
  // stone chimney
  P.push(paint(move(CYL(.34, .42, 3.0, 8), -1.5, 4.3, -.9), C('#7d6672'))); for (let i = 0; i < 30; i++) { const a = i * 2.4, y = 3.1 + (i / 30) * 2.6; P.push(paint(move(rough(ICO(.2, 1), .15, 2, i + 9), -1.5 + Math.cos(a) * .27, y, -.9 + Math.sin(a) * .27, 0, a, 0, 1, .7, 1), stone())); }
  P.push(paint(move(CYL(.5, .46, .2, 8), -1.5, 5.85, -.9), C('#8a7480'))); P.push(paint(move(CYL(.3, .32, .22, 8), -1.5, 6.02, -.9), C('#4b3a4c')));
  // crates, barrel, cart, broken gear
  cut.push(P.length); box(.9, .9, .9, 3.5, .45, 1.4, wood('#b87f52'), .3); box(.7, .7, .7, 3.6, 1.25, 1.35, wood('#c79060'), .7); box(.8, .8, .8, 4.3, .4, .7, wood('#a06a48'), 1.1);
  P.push(paint(move(CYL(.42, .42, 1.05, 10), -3.3, .5, 1.7), wood('#7a4b45'))); P.push(paint(move(TOR(.43, .04, 5, 12), -3.3, .75, 1.7, Math.PI / 2), C('#d6a15c')));
  P.push(paint(move(TOR(.75, .16, 6, 14), -3.6, .75, -.4, 0, 1.3, .1), C('#c4713f'))); for (let i = 0; i < 9; i++) P.push(paint(move(new T.BoxGeometry(.2, .28, .2).translate(0, .95, 0), -3.6, .75, -.4, 0, 1.3, i * .698), C('#a85d3a')));
  box(1.7, .7, 1.1, -3.1, .75, 4.0, wood('#8d583f', 1), .5); for (const [x, z] of [[-.6, .62], [.6, .62], [-.6, -.62], [.6, -.62]]) { const c = Math.cos(.5), s = Math.sin(.5); P.push(paint(move(CYL(.3, .3, .12, 10), -3.1 + x * c + z * s, .3, 4 - x * s + z * c, Math.PI / 2, 0, .5), C('#4b3a4c'))); }
  for (let i = 0; i < 7; i++) P.push(paint(move(rough(ICO(.27, 0), .3, 3, i), -3.1 + (R() - .5) * 1.1, 1.15 + R() * .15, 4 + (R() - .5) * .6), i % 2 ? C('#57e4ff') : C('#b07a78'), i % 2 ? .8 : 0));
  // lamp post
  box(.16, 2.8, .16, 2.6, 1.4, 4.2, wood('#6d4440', 1)); box(.8, .12, .12, 2.3, 2.75, 4.2, wood('#6d4440', 1)); P.push(paint(move(ICO(.2, 1), 1.98, 2.4, 4.2), C('#ffc45e'), 1.5));
  const m = new T.Mesh(merge(P), MAT.prop); m.position.copy(g); m.rotation.y = -.35; m.castShadow = m.receiveShadow = true; scene.add(m);
  // windmill tower behind it
  const W = []; const wx = 13.3, wz = -5.2, wy = main.local(wx, wz); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) W.push(paint(move(CYL(.08, .13, 7.2, 5), x * .62, 3.5, z * .62, -z * .1, 0, x * .1), C('#7a4b45'))); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const w = 1.0 - i * .17; W.push(paint(move(new T.BoxGeometry(w * 2.3, .08, .08), 0, 1 + i * 1.6, s * w, 0, 0, i % 2 ? .3 : -.3), C('#a56a48'))); W.push(paint(move(new T.BoxGeometry(.08, .08, w * 2.3), s * w, 1 + i * 1.6, 0, i % 2 ? .3 : -.3, 0, 0), C('#a56a48'))); }
  W.push(paint(move(new T.RoundedBoxGeometry(.8, .8, 1.3, 1, .1), 0, 7.3, 0), C('#3b7f86'))); W.push(paint(move(new T.BoxGeometry(.06, 1, 1.5), 0, 7.5, -1.5), C('#e0704f'))); const tw = new T.Mesh(merge(W), MAT.prop); tw.position.set(wx, wy, wz); tw.rotation.y = .5; tw.castShadow = tw.receiveShadow = true; scene.add(tw);
  const F = [paint(move(CYL(.22, .28, .5, 8), 0, 0, 0, Math.PI / 2), C('#e0a050'))]; for (let i = 0; i < 6; i++) { F.push(paint(move(new T.BoxGeometry(.09, 2.7, .07).translate(0, 1.4, 0), 0, 0, 0, 0, 0, i * 1.0472), C('#7a4b45'))); if (i !== 2) F.push(paint(move(new T.BoxGeometry(.75, 1.75, .05).translate(.28, 1.75, 0), 0, 0, .02, 0, .3, i * 1.0472), i % 2 ? C('#f0e0c4') : C('#e8825c'))); }
  const fan = new T.Mesh(merge(F), MAT.prop); fan.castShadow = true; fan.position.set(0, 7.3, .85); tw.add(fan); tick.push((t, dt) => { fan.rotation.z -= dt * (.5 + .25 * Math.sin(t * .4)); });
  const c0 = colliders.length;
  colliders.push({ x: g.x - 1.1, z: g.z, r: 2.3, y0: g.y - 1, y1: g.y + 5 }, { x: g.x + 1.3, z: g.z + .4, r: 2.3, y0: g.y - 1, y1: g.y + 5 }, { x: wx, z: wz, r: 1.1, y0: wy - 1, y1: wy + 8 });
  if (window.HELD && HELD.cabin) window.CABIN = { at: g, turn: -.35, mesh: m, cols: colliders.slice(c0, c0 + 2), wall: [...P.slice(cut[0], cut[1]), ...P.slice(cut[3], cut[4])], door: P.slice(cut[1], cut[2]), rest: [...P.slice(0, cut[0]), ...P.slice(cut[2], cut[3]), ...P.slice(cut[4])] }; /* cabin.js: the same shapes in three heaps, for when he is at the door */
  const lamp = new T.PointLight('#ffa24a', 30, 13, 1.8), v = V3(1.98, 2.3, 4.2).applyAxisAngle(V3(0, 1, 0), -.35).add(g); lamp.position.copy(v); scene.add(lamp); if (window.CABIN) CABIN.lamp = lamp; const c1 = new T.PointLight('#4fdcff', 34, 14, 1.8); c1.position.set(16, main.local(16, -12.5) + 2.6, -11); scene.add(c1);
  tick.push(t => { const n = U.uNight.value; lamp.intensity = (12 + 48 * n) * (1 + .06 * Math.sin(t * 9) * Math.sin(t * 5.3)); c1.intensity = 9 + 40 * n; });
  // chimney smoke
  const sg = ICO(.3, 1), sm = new T.InstancedMesh(sg, patch(new T.MeshLambertMaterial({ color: '#ffe9dc', transparent: true, opacity: .32, depthWrite: false })), 12), M = new T.Matrix4(), sp = V3(-1.5, 6, -.9).applyAxisAngle(V3(0, 1, 0), -.35).add(g); sm.frustumCulled = false; scene.add(sm);
  tick.push(t => { for (let i = 0; i < 12; i++) { const k = (t * .13 + i / 12) % 1, s = Math.sin(k * Math.PI) * (.7 + k * 2.4); M.makeScale(s, s, s).setPosition(sp.x + k * k * 5 + Math.sin(i * 3 + k * 5) * .3, sp.y + k * 6, sp.z + k * 2.5); sm.setMatrixAt(i, M); } sm.instanceMatrix.needsUpdate = true; });
})();

/* ---------- water ---------- */
const waterMat = (frag, vert = '') => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, fogDensity: { value: 0 }, fogColor: { value: C('#fff') } }, vertexShader: `varying vec3 vW; varying vec2 vU; uniform float uTime; void main(){ vU = uv; vec3 p = position; ${vert} vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; varying vec2 vU; ${SKY} uniform vec3 uAmb;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  ${frag}` });
(() => {
  const pond = new T.Mesh(new T.CircleGeometry(POND.r + 1.6, 48).rotateX(-Math.PI / 2), waterMat(`void main(){
    vec2 p = vW.xz; float a = vn(p * 1.4 + uTime * .35), b = vn(p * 2.6 - uTime * .28 + 9.);
    vec3 n = normalize(vec3((a - .5) * .28 + (b - .5) * .16, 1., (vn(p * 1.4 + 31. - uTime * .3) - .5) * .28 + (b - .5) * .1));
    vec3 v = normalize(vW - cameraPosition), r = reflect(v, n); r.y = abs(r.y); float f = .06 + .94 * pow(1. - max(dot(-v, n), 0.), 4.);
    float d = length(p - vec2(${POND.x}.,${POND.z}.)) / ${(POND.r + 1.6).toFixed(1)};
    vec3 deep = mix(vec3(.02,.20,.24), vec3(.10,.42,.40), smoothstep(.3, 1., d)) * (uAmb * 1.4 + uSunCol * .12);
    vec3 c = mix(deep, skyGrad(r), f) + uSunCol * pow(max(dot(r, uSun), 0.), 220.) * 3.;
    float foam = smoothstep(.58, .66, vn(p * 3.2 + uTime * .2) * .4 + smoothstep(.55, .92, d) * .5);
    c = mix(c, (uAmb + uSunCol * .3), foam * .5); gl_FragColor = vec4(c, mix(.94, .6, smoothstep(.7, 1., d))); }`)); pond.position.set(POND.x, POND.y, POND.z); scene.add(pond);
  // stream and the fall over the edge, as one ribbon
  const pts = []; let ex = POND.x - 3; while (main.local(ex, POND.z + Math.sin((ex - POND.x) * .3) * 1.4) > -100 && ex > -45) ex -= .2;
  for (let i = 0; i <= 10; i++) { const x = lerp(POND.x - 3.6, ex + .2, i / 10); pts.push(V3(x, POND.y - .04 - .2 * smooth(0, .3, i / 10) - .14 * i / 10, POND.z + Math.sin((x - POND.x) * .3) * 1.4)); } /* the surface sits down in its channel and reaches into both banks, so it reads as water in a bed and not as a strip laid over a groove */
  const e = pts[10]; for (let i = 1; i <= 26; i++) { const t = i * .125; pts.push(V3(e.x - 1.7 * t - .3, e.y - .25 * t - 4.6 * t * t, e.z)); }
  const pos = [], uv = [], ix = []; let L = 0; pts.forEach((p, i) => { if (i) L += p.distanceTo(pts[i - 1]); const w = i < 11 ? lerp(1.3, 1.75, smooth(0, 3, i)) : Math.max(1.75 - (i - 10) * .2, 1.15 + (i - 10) * .055); for (let j = 0; j <= 6; j++) { const s = j / 6 * 2 - 1; pos.push(p.x - (i > 10 ? (1 - s * s) * .35 : 0), p.y - (i < 11 ? 0 : s * s * .1), p.z + s * w); uv.push(j / 6, L); } if (i) for (let j = 0; j < 6; j++) { const a = (i - 1) * 7 + j; ix.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, waterMat(`void main(){ float e = abs(vU.x * 2. - 1.), fall = smoothstep(${(POND.y - .3).toFixed(2)}, ${(POND.y - 3).toFixed(2)}, vW.y);
    float s = uTime * mix(1.4, 7., fall), n = vn(vec2(vU.x * 9., vU.y * mix(1.2, .55, fall) - s)), n2 = vn(vec2(vU.x * 22. + 5., vU.y * mix(2., .9, fall) - s * 1.25));
    float foam = smoothstep(.45, .8, n * .65 + n2 * .45 + fall * .16 + e * e * .25 - (1. - fall) * .16);
    vec3 base = vec3(.10,.42,.46) * (uAmb * 1.5 + uSunCol * .16), lit = uAmb * 1.1 + uSunCol * .32;
    vec3 v = normalize(vW - cameraPosition); base = mix(base, skyGrad(vec3(v.x, abs(v.y), v.z)), .3);
    float fade = smoothstep(-44., -12., vW.y); gl_FragColor = vec4(mix(base, lit, foam), (mix(.8, .55 + foam * .45, fall)) * fade * smoothstep(.2, 2.4, vU.y) * smoothstep(1., mix(.6, .82, fall), e + (n2 - .5) * .3 * fall)); }`)); m.renderOrder = 2; scene.add(m);
})();

/* ---------- sky dome, cloud sea ---------- */
const cirrus = (() => { // the high cloud streaks' soft noise, worked out once into a small picture instead of on every sky pixel of every frame
  const S = 256, N = 16, d = new Uint8Array(S * S), f = t => t * t * (3 - 2 * t);
  const vn = (x, y, n, o) => { const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j), h = (a, b) => hash3((a % n + n) % n, (b % n + n) % n, 40 + o); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * N, v = y / S * N; d[y * S + x] = clamp(vn(u, v, N, 0) * .5 + vn(u * 2, v * 2, N * 2, 1) * .27 + vn(u * 4, v * 4, N * 4, 2) * .15 + vn(u * 8, v * 8, N * 8, 3) * .08) * 255; }
  const t = new T.DataTexture(d, S, S, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const sky = new T.Mesh(new T.SphereGeometry(2400, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...U, uCir: { value: cirrus } }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vD; uniform sampler2D uCir; ${SKY}
  float h31(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h31(vec3(i,0)), h31(vec3(i+vec2(1,0),0)), f.x), mix(h31(vec3(i+vec2(0,1),0)), h31(vec3(i+vec2(1,1),0)), f.x), f.y); }
  float fb(vec2 p){ return vn(p) * .5 + vn(p * 2.1 + 7.) * .27 + vn(p * 4.3 + 3.) * .15 + vn(p * 8.7) * .08; }
  void main(){ vec3 d = normalize(vD); vec3 c = skyGrad(d); float s = dot(d, uSun);
    if (d.y > 0.) { // high thin cloud streaks, lit from below by the sun
      vec2 p = d.xz / (d.y + .22); float k = texture2D(uCir, (vec2(p.x * 1.1 + p.y * .5, p.y * 3.4 - p.x * .6) + uTime * .006) / 16.).r; k = smoothstep(.50, .82, k) * smoothstep(.02, .2, d.y) * smoothstep(1.1, .35, d.y);
      c = mix(c, mix(uHor * 1.05, uSunCol * .42 + uMid * .5, pow(max(s, 0.), 2.)), k * .62);
      float st = max(uNight, smoothstep(.35, 1., d.y) * .14 * step(uSunCol.y, 2.4));
      if (st > .002) { vec3 q = d * 190., id = floor(q); float h = h31(id); // stars and the night band are skipped by day
        float star = smoothstep(.32, .0, length(fract(q) - .5)) * step(.992, h) * (.5 + .5 * sin(uTime * (1. + h * 3.) + h * 900.)); c += star * st * vec3(1.5, 1.7, 2.2) * (h31(id + 3.) * 1.6 + .2); }
      if (uNight > .01) { float mw = exp(-pow(dot(d, normalize(vec3(.6, .45, -.5))) * 3.6, 2.)); c += uNight * mw * fb(d.xz * 5. + d.y * 3.) * vec3(.05, .07, .14); } }
    float disc = smoothstep(.99925, .99955, s); c += uSunCol * disc * mix(4.5, 6., uNight) ;
    c += uSunCol * pow(max(s, 0.), 900.) * .8;
    gl_FragColor = vec4(c, 0.); }` })); sky.renderOrder = 1000; /* drawn after everything solid, so only the sky you can actually see is worked out */ sky.frustumCulled = false; scene.add(sky);

const billow = (() => { // tileable cauliflower noise: rounded tops, dark creases
  const S = 512, d = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  [[5, .5], [11, .27], [23, .15], [47, .08]].forEach(([n, a], o) => { const px = [], py = []; for (let i = 0; i < n * n; i++) { px.push(hash3(i, o, 1)); py.push(hash3(i, o, 2)); }
    for (let y = 0; y < S; y++) { const v = y / S * n, j = Math.floor(v); for (let x = 0; x < S; x++) { const u = x / S * n, i = Math.floor(u); let m = 9; for (let b = -1; b < 2; b++) { const J = j + b, r = (J < 0 ? J + n : J >= n ? J - n : J) * n; for (let c = -1; c < 2; c++) { const I = i + c, k = r + (I < 0 ? I + n : I >= n ? I - n : I), q = I + px[k] - u, w = J + py[k] - v, e = q * q + w * w; if (e < m) m = e; } } h[y * S + x] += a * (1 - Math.min(1, m)); } } });
  for (let i = 0; i < S * S; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = clamp((h[i] - .35) / .65) * 255; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; })();
const SEA = `uniform sampler2D uBil; uniform float uTime;
  float seaH(vec2 p){ vec2 w = vec2(uTime * .9, uTime * .35); return textureLod(uBil, (p + w) / 430., 0.).r * 20. + textureLod(uBil, (p * 1.0 + w * 1.6) / 150. + .37, 0.).r * 8.; }`;
(() => {
  const rings = 150, seg = 220, pos = [], ix = []; for (let i = 0; i <= rings; i++) { const r = 4 + 2200 * Math.pow(i / rings, 3); for (let j = 0; j <= seg; j++) pos.push(Math.cos(j / seg * 6.28318) * r, 0, Math.sin(j / seg * 6.28318) * r); } for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j; ix.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
  /* only the slice of the sea in front of the camera is handed over. The triangles are stored slice by slice round the compass, twice over, so any stretch of slices is one unbroken run */
  const W = 44, per = seg / W, bySlice = []; for (let w = 0; w < W; w++) for (let i = 0; i < rings; i++) { const o = (i * seg + w * per) * 6; for (let k = 0; k < per * 6; k++) bySlice.push(ix[o + k]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(bySlice.concat(bySlice));
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, uBil: { value: billow }, fogDensity: { value: 0 }, fogColor: { value: C('#fff') } }, vertexShader: `varying vec3 vW; ${SEA} void main(){ vec3 p = position; float fade = smoothstep(1500., 500., length(p.xz)); p.y = -62. + seaH(p.xz) * fade; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 vW; uniform sampler2D uBil; uniform vec3 uCloudLit, uCloudDark; ${SKY}
    float H(vec2 p){ vec2 w = vec2(uTime * .9, uTime * .35); return texture2D(uBil, (p + w) / 430.).r * 20. + texture2D(uBil, (p + w * 1.6) / 150. + .37).r * 8.; }
    void main(){ vec2 p = vW.xz; float dist = length(vW - cameraPosition), e = 3.2 + dist * .03, hb = H(p), h = hb + texture2D(uBil, (p + vec2(uTime * 1.8, uTime * .7)) / 46.).r * 1.2;
      vec3 n = normalize(vec3(hb - H(p + vec2(e, 0.)), e * .5, hb - H(p + vec2(0., e)))); // wide steps: round billows, and nothing fine enough to shimmer far away
      // a taller billow standing between this spot and the sun shades it, which is what gives the sea its shape
      vec2 sd = normalize(uSun.xz + 1e-4); float reach = 9. + dist * .02, shade = smoothstep(.5, 7., H(p + sd * reach) - hb - reach * uSun.y * .55);
      float cr = smoothstep(3., 25., h), l = clamp(dot(n, normalize(uSun + vec3(0., .2, 0.))) * .8 + .26, 0., 1.) * (1. - .7 * shade);
      vec3 v = normalize(vW - cameraPosition); float back = pow(max(dot(v, uSun), 0.), 4.);
      vec3 c = mix(uCloudDark * (.36 + .6 * cr), uCloudLit * (.78 + .22 * cr), l * l * (.06 + .94 * cr)); c += uSunCol * back * cr * .16 * (1. - shade);
      float haze = 1. - exp(-pow(dist * .0019, 1.5)); c = mix(c, skyGrad(normalize(vec3(v.x, max(v.y, .012), v.z))), haze); gl_FragColor = vec4(c, 1.); }` })); m.frustumCulled = false; m.renderOrder = 900; scene.add(m); window.seaMesh = m;
  const fr = new T.Frustum(), pm = new T.Matrix4(), cor = []; for (let w = 0; w < W; w++) { const c = [[0, -63, 0], [0, -33, 0]]; for (const a of [w, w + 1]) for (const y of [-63, -33]) c.push([Math.cos(a / W * 6.28318) * 2215, y, Math.sin(a / W * 6.28318) * 2215]); cor.push(c); }
  m.onBeforeRender = (r, sc, cam) => { fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const see = cor.map(c => !fr.planes.some(p => c.every(q => p.normal.x * q[0] + p.normal.y * q[1] + p.normal.z * q[2] + p.constant < 0)));
    /* the longest run of slices out of sight is left out */ let best = 0, end = 0, n = 0; for (let k = 0; k < W * 2; k++) { if (see[k % W]) n = 0; else if (++n > best) { best = n; end = k + 1; } } const all = seg / W * rings * 6; best = Math.min(best, W); g.setDrawRange((end % W) * all, (W - best) * all); }; // the cloud sea is drawn after the islands for the same reason
})();

/* ---------- life: birds, sky whale, airship, motes ---------- */
(() => {
  const mat = flat({ rim: .6 }, { side: T.DoubleSide }), wing = s => paint(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, -.28, 0, 0, .3, s * .9, .02, -.05, s * .9, .02, -.05, 0, 0, .3, s * .75, .02, .3, s * .9, .02, -.05, s * .75, .02, .3, s * 1.9, 0, .35], 3)), (v, c) => c.copy(C('#f6d9c4')).lerp(C('#a8506a'), clamp(Math.abs(v.x) / 1.9)));
  const body = paint(move(new T.ConeGeometry(.16, 1.3, 6), 0, 0, 0, -Math.PI / 2), C('#f6d9c4')); for (let i = 0; i < 16; i++) { const b = new T.Group(), l = new T.Mesh(wing(-1), mat), r = new T.Mesh(wing(1), mat); b.add(new T.Mesh(body, mat), l, r); scene.add(b); const fl = i < 9 ? 0 : 1, o = (i - fl * 9), rad = fl ? 62 : 44, h = fl ? 24 : 12, off = o * .055 * (o % 2 ? 1 : -1); tick.push(t => { const a = (fl ? -1 : 1) * t * .11 + off + fl * 2, R = rad + Math.abs(off) * 40; b.position.set(Math.cos(a) * R + 6, h + Math.sin(t * .6 + i) * 1.2 + Math.abs(off) * 6, Math.sin(a) * R - 14); b.rotation.y = -a + (fl ? 0 : Math.PI); const f = Math.sin(t * 5 + i * 1.7) * (.35 + .3 * Math.sin(t * .7 + i)); l.rotation.z = -f; r.rotation.z = f; }); }
  // cloud whale, swimming through the cloud sea
  const len = 34, N = 26, S = 14, prof = t => Math.pow(Math.sin(Math.pow(t, .62) * Math.PI), .75) * (1 - t * .35) * 5.2 + .25, wp = [], wc = [], wi = [], top = C('#3f4f8f'), mid = C('#7d78b8'), bel = C('#ffd9c0');
  for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const t = i / N, a = j / S * 6.28318, r = prof(t), y = Math.sin(a) * r * .82, x = Math.cos(a) * r; wp.push(x, y, (.45 - t) * len); }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j; wi.push(a, a + 1, a + S + 1, a + 1, a + S + 2, a + S + 1); }
  let wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); wg = paint(wg, (v, c) => { c.copy(bel).lerp(mid, smooth(-2.6, -.8, v.y)).lerp(top, smooth(-.5, 2.4, v.y)); if (v.y < -.8) c.multiplyScalar(.9 + .1 * Math.sin(v.x * 5)); return c; });
  const fin = (sx, z, L, W, y = -1.2, sw = .8) => { const g = new T.BoxGeometry(L, .5, W, 5, 1, 2).translate(L / 2, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getX(i) / L; p.setXYZ(i, p.getX(i) * sx, y + p.getY(i) * (1 - k * .8) - k * k * 1.6, z + p.getZ(i) * (1 - k * .7) - k * L * sw); } if (sx < 0) for (let i = 0, q = g.index.array; i < q.length; i += 3) { const a = q[i]; q[i] = q[i + 1]; q[i + 1] = a; } return paint(g, (v, c) => c.copy(top).lerp(mid, clamp(Math.abs(v.x) / 10))); };
  const eye = s => paint(move(ICO(.36, 1), s * 4.05, -.3, len * .30), C('#ffe9a8'), 2);
  const wm = patch(new T.MeshLambertMaterial({ vertexColors: true, }), { rim: .9, glowAttr: 1, day: .6, nightGlow: 2 }); const old = wm.onBeforeCompile; wm.onBeforeCompile = s => { old(s); s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wk = smoothstep(6., -20., position.z); transformed.y += sin(uTime * 1.1 + position.z * .16) * 2.6 * wk; transformed.y += sin(uTime * 1.1 + 1.2) * .28 * max(abs(position.x) - 4., 0.) * step(-6., position.z);'); }; wm.customProgramCacheKey = () => 'whale';
  const spots = []; for (let i = 0; i < 26; i++) { const t = .12 + R() * .7, a = .35 + R() * 2.4, r = prof(t); spots.push(paint(move(ICO(.16 + R() * .2, 0), Math.cos(a) * r, Math.sin(a) * r * .82, (.45 - t) * len), C('#8ff6ff'), 1.2)); }
  const whale = new T.Mesh(merge([wg, fin(1, 5, 9, 4), fin(-1, 5, 9, 4), fin(1, -17.5, 6, 4, 0, .5), fin(-1, -17.5, 6, 4, 0, .5), eye(1), eye(-1), ...spots]), wm); whale.frustumCulled = false; scene.add(whale);
  tick.push(t => { const a = t * .045 + 3.55, rr = 96; whale.position.set(Math.cos(a) * rr, -27 + Math.sin(t * .17) * 13, Math.sin(a) * rr - 20); whale.rotation.set(-Math.cos(t * .17) * .22, -a, Math.sin(t * .2) * .12, 'YXZ'); });
  // merchant airship: a gored envelope with belts and a brass nose, four fins, a planked gondola with a lit cabin, cargo on deck, twin engines
  const { ship, props } = (() => {
    const A = [], cream = C('#f6e6c8'), coral = C('#dd5b48'), teal = C('#2f7f88'), brass = C('#d8a23c'), rope = C('#e9d3a8'), wood = C('#9a5f3e'), wood2 = C('#b87950'), dark = C('#5c3232');
    const tri = (g, fn, glow = 0, quad = false) => { g = g.index ? g.toNonIndexed() : g; const q = g.attributes.position, cen = []; for (let k = 0; k < q.count; k += 3) cen.push(V3((q.getX(k) + q.getX(k + 1) + q.getX(k + 2)) / 3, (q.getY(k) + q.getY(k + 1) + q.getY(k + 2)) / 3, (q.getZ(k) + q.getZ(k + 1) + q.getZ(k + 2)) / 3)); if (quad) for (let k = 0; k + 1 < cen.length; k += 2) { cen[k].add(cen[k + 1]).multiplyScalar(.5); cen[k + 1].copy(cen[k]); } return paint(g, (v, c, n) => fn(cen[n / 3 | 0], c, v), glow); }; // one colour per face (or per pair of faces), so stripes and planks keep clean edges
    const rod = (a, b, r, col, n = 5) => { const d = b.clone().sub(a), g = CYL(r, r, d.length(), n === 5 ? 4 : n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); A.push(paint(g, col)); };
    // envelope: fattest ahead of the middle, drawn out to a fine tail
    const EY = 4.9, EL = 13.6, ER = 2.55, rad = t => ER * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t, .0001, .9999), 1.38)), .62), zAt = t => (t - .5) * EL, GORES = 14;
    const env = new T.LatheGeometry(Array.from({ length: 23 }, (_, k) => new T.Vector2(Math.max(rad(k / 22), .001), zAt(k / 22))), GORES * 2); env.rotateX(Math.PI / 2); env.translate(0, EY, 0);
    A.push(tri(env, (m, c) => { const t = m.z / EL + .5, g = Math.floor((Math.atan2(m.x, m.y - EY) + Math.PI) / (Math.PI * 2 / GORES) + .0001) % 2; if (t > .93) c.copy(brass); else if (t < .07) c.copy(teal); else if (t > .885 && t < .93 || t > .07 && t < .1) c.copy(cream); else c.copy(g ? coral : cream); return c.multiplyScalar(.78 + .22 * smooth(EY - 2.4, EY + 1.6, m.y)); }, 0, true));
    for (const t of [.24, .5, .74]) A.push(paint(move(new T.TorusGeometry(rad(t) + .025, .045, 5, 28), 0, EY, zAt(t)), rope)); // belts
    A.push(paint(move(new T.ConeGeometry(.2, .7, 10), 0, EY, zAt(1) + .2, Math.PI / 2), brass)); // nose spike
    for (const sx of [-1, 1]) { A.push(paint(move(CYL(.62, .62, .05, 20), sx * (rad(.6) - .02), EY + .1, zAt(.6), 0, 0, Math.PI / 2), brass)); A.push(paint(move(CYL(.4, .4, .07, 18), sx * (rad(.6) - .01), EY + .1, zAt(.6), 0, 0, Math.PI / 2), C('#f3c766'))); A.push(paint(move(new T.BoxGeometry(.08, .44, .12), sx * rad(.6), EY + .1, zAt(.6)), dark)); } // the merchant's coin mark on each flank
    // four swept fins
    { const sh = new T.Shape(); sh.moveTo(.9, 0); sh.lineTo(.15, 2.15); sh.lineTo(-1.55, 2.5); sh.lineTo(-1.95, .25); sh.lineTo(-1.2, 0); sh.closePath();
      for (let k = 0; k < 4; k++) { const g = new T.ExtrudeGeometry(sh, { depth: .09, bevelEnabled: false }); g.translate(0, .35, -.045); g.rotateY(-Math.PI / 2); g.rotateZ(k * Math.PI / 2 + Math.PI / 4); g.translate(0, EY, zAt(.1)); A.push(tri(g, (m, c) => { const r = Math.hypot(m.x, m.y - EY); return c.copy(r > 2.35 ? cream : teal); })); } }
    // gondola: a lofted boat hull with a deck, a rail and a keel
    const GL = 5.8, GW = 1.05, GD = 1.0, GY = 1.0, NS = 16, NA = 8, hw = s => GW * Math.pow(Math.sin(Math.PI * clamp(s * .88 + .07)), .55), sec = (s, a) => V3(Math.cos(a) * hw(s), GY - Math.pow(Math.sin(a), .8) * GD * (.55 + .45 * Math.sin(Math.PI * s)), (s - .5) * GL);
    { const P = []; for (let k = 0; k < NS; k++) for (let a = 0; a < NA; a++) { const p0 = sec(k / NS, a / NA * Math.PI), p1 = sec((k + 1) / NS, a / NA * Math.PI), p2 = sec((k + 1) / NS, (a + 1) / NA * Math.PI), p3 = sec(k / NS, (a + 1) / NA * Math.PI); P.push(p0, p1, p2, p0, p2, p3); }
      for (let k = 0; k < NS; k++) { const a = sec(k / NS, 0), b = sec((k + 1) / NS, 0), c = sec((k + 1) / NS, Math.PI), d = sec(k / NS, Math.PI); for (const q of [a, b, c, d]) q.y -= .12; P.push(a, b, c, a, c, d); } // deck
      const g = new T.BufferGeometry().setFromPoints(P); g.computeVertexNormals();
      A.push(tri(g, (m, c) => m.y > GY - .14 ? c.copy(C('#e2bb88')).multiplyScalar(Math.floor(m.z * 2.2) % 2 ? 1 : .93) : c.copy(Math.floor((GY - m.y) / .2) % 2 ? wood : wood2).multiplyScalar(.82 + .18 * smooth(GY - GD, GY, m.y)), 0, true));
      for (let k = 0; k < NS; k++) for (const sx of [0, Math.PI]) rod(sec(k / NS, sx), sec((k + 1) / NS, sx), .05, brass, 6); // gunwale
      rod(V3(0, GY - GD - .03, -GL * .36), V3(0, GY - GD - .03, GL * .36), .06, dark, 6); }
    // cabin aft with lit windows, awning roof and a stove pipe
    A.push(paint(move(new T.RoundedBoxGeometry(1.25, .95, 1.7, 2, .08), 0, GY + .36, -1.25), grad('#e9d7b6', '#f6e6c8', GY, GY + .9)));
    A.push(tri(move(CYL(.82, .82, 1.95, 12, 1, false, -Math.PI / 2, Math.PI), 0, GY + .78, -1.25, Math.PI / 2, 0, 0, 1, 1, .42), (m, c) => c.copy(Math.floor(m.z * 3 + 9) % 2 ? coral : cream)));
    for (const sx of [-1, 1]) for (const z of [-1.7, -1.25, -.8]) A.push(paint(move(new T.BoxGeometry(.04, .3, .26), sx * .635, GY + .45, z), C('#ffcf7a'), 1.15));
    A.push(paint(move(new T.BoxGeometry(.34, .6, .04), 0, GY + .28, -.39), dark)); A.push(paint(move(CYL(.06, .07, .7, 6), .35, GY + 1.2, -1.75), dark));
    // cargo forward: crates, a barrel, sacks and a bow lantern
    for (const [x, z, w, h, r, col] of [[-.32, .55, .52, .46, .2, '#b98452'], [.3, .7, .44, .4, -.3, '#a8703f'], [-.05, .62, .4, .36, .6, '#c99660'], [.05, 1.4, .46, .42, .1, '#b98452']]) { A.push(paint(move(new T.BoxGeometry(w, h, w), x, GY - .12 + h / 2 + (col === '#c99660' ? .44 : 0), z, 0, r, 0), C(col))); A.push(paint(move(new T.BoxGeometry(w + .03, .05, w + .03), x, GY - .12 + h * .5 + (col === '#c99660' ? .44 : 0), z, 0, r, 0), dark)); }
    A.push(paint(move(CYL(.2, .2, .5, 10), .42, GY + .13, 1.55), wood2)); for (const y of [.0, .26]) A.push(paint(move(new T.TorusGeometry(.205, .02, 5, 12), .42, GY + y, 1.55, Math.PI / 2), brass));
    for (const [x, z] of [[-.4, 1.6], [-.2, 1.95]]) A.push(paint(move(ICO(.2, 1), x, GY + .02, z, 0, 0, 0, 1, .7, 1.1), C('#dcc7a0')));
    rod(V3(0, GY - .1, GL * .42), V3(0, GY + .55, GL * .47), .03, dark); A.push(paint(move(ICO(.11, 1), 0, GY + .47, GL * .47), C('#ffd27a'), 1.2)); A.push(paint(move(new T.ConeGeometry(.13, .12, 6), 0, GY + .62, GL * .47), dark));
    // rigging: paired lines from the rail up to the belly, and a string of pennants to the stern
    for (const s of [.14, .32, .5, .68, .86]) for (const sx of [0, Math.PI]) { const a = sec(s, sx), z = a.z * 1.55, x = Math.sign(a.x) * 1.25, t = z / EL + .5; rod(a, V3(x, EY - Math.sqrt(Math.max(rad(t) ** 2 - x * x, 0)) + .05, z), .022, rope); }
    { const a = V3(0, EY + rad(.16) * .7, zAt(.16)), b = V3(0, GY + 1.5, -GL * .43), N = 9; let prev = a; for (let k = 1; k <= N; k++) { const t = k / N, q = a.clone().lerp(b, t); q.y -= Math.sin(Math.PI * t) * .55; rod(prev, q, .012, rope); if (k < N) { const g = new T.BufferGeometry().setFromPoints([V3(0, 0, -.13), V3(0, 0, .13), V3(0, -.36, 0), V3(0, 0, .13), V3(0, 0, -.13), V3(0, -.36, 0)]); g.computeVertexNormals(); g.translate(q.x, q.y, q.z); A.push(paint(g, [coral, cream, teal, brass][k % 4])); } prev = q; } rod(V3(0, GY + .3, -GL * .43), b, .03, dark); }
    // twin engines on outriggers
    const props = []; const ship = new T.Mesh(merge(A), MAT.prop);
    for (const sx of [-1, 1]) { const E = []; E.push(paint(move(new T.CapsuleGeometry(.2, .55, 3, 10), 0, 0, 0, Math.PI / 2), grad('#b8752f', '#e0aa4a', -.2, .2))); E.push(paint(move(new T.TorusGeometry(.205, .025, 5, 12), 0, 0, .12), dark)); E.push(paint(move(new T.BoxGeometry(.75, .07, .3), -sx * .45, .04, .05), wood)); const e = new T.Mesh(merge(E), MAT.prop); e.position.set(sx * 1.62, GY - .15, -1.1); e.castShadow = true; ship.add(e);
      const pr = new T.Mesh(merge([paint(move(new T.ConeGeometry(.09, .2, 8), 0, 0, -.08, -Math.PI / 2), brass), ...[0, 1, 2].map(k => paint(move(new T.BoxGeometry(.16, .62, .03).translate(0, .33, 0), 0, 0, 0, 0, .35, k * 2.094), cream))]), MAT.prop); pr.position.set(sx * 1.62, GY - .15, -1.62); ship.add(pr); props.push(pr); }
    ship.scale.setScalar(1.35); ship.castShadow = true; scene.add(ship); window.airship = ship; return { ship, props };
  })();
  tick.push((t, dt) => { const a = -t * .035 + 4.15; ship.position.set(Math.cos(a) * 58 + 4, 15 + Math.sin(t * .4) * 1.1, Math.sin(a) * 58 - 6); ship.rotation.set(Math.sin(t * .5) * .03, -a + Math.PI, Math.sin(t * .37) * .05); props[0].rotation.z += dt * 11; props[1].rotation.z -= dt * 11; });
  // drifting motes and fireflies
  const n = 700, p = new Float32Array(n * 3), q = new Float32Array(n); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 34; p[i * 3] = Math.cos(a) * d; p[i * 3 + 1] = R() * 9 + 1; p[i * 3 + 2] = Math.sin(a) * d; q[i] = R(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('q', new T.BufferAttribute(q, 1));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uPx: { value: 1 } }, vertexShader: 'attribute float q; varying float vA, vQ; uniform float uTime, uPx; void main(){ vec3 p = position; p.x += sin(uTime * .3 + q * 40.) * 1.6 + uTime * .0; p.y += sin(uTime * .5 + q * 90.) * .9; p.z += cos(uTime * .27 + q * 60.) * 1.6; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; vQ = q; vA = .35 + .65 * pow(sin(uTime * (.8 + q) + q * 300.) * .5 + .5, 2.); gl_PointSize = uPx * (.05 + q * .05) * projectionMatrix[1][1] / -v.z; }', fragmentShader: 'varying float vA, vQ; uniform vec3 uSunCol; uniform float uNight; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); vec3 c = mix(uSunCol * .5, vQ > .5 ? vec3(1.6, 2.4, .7) : vec3(.5, 2., 2.4), uNight); gl_FragColor = vec4(c * a * vA, a * vA); }' })); m.frustumCulled = false; scene.add(m); window.motes = m;
})();
