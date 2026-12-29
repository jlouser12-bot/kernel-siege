import * as THREE from 'three';
import { mulberry32, vnoise, fbm, lerp, smooth, clamp, GeoBuilder, C } from './util.js';

const PAL = {
  grassA: C('#5fae4e'), grassB: C('#3f9a6a'), grassC: C('#9cc24f'),
  dirt: C('#9a6a45'), path: C('#b98a5a'), sand: C('#cdb589'),
  rock: C('#8c7f95'), rockB: C('#a3909a'),
  soil: C('#7d5238'), strataA: C('#9c7868'), strataB: C('#6a5578'), strataC: C('#3a3157'), glow: C('#3e7f98'),
};
export const ISLAND_PAL = PAL;

function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

export function makeIsland(o) {
  const { seed, R } = o;
  const px = o.x || 0, py = o.y || 0, pz = o.z || 0;
  const N = o.rings || 40, M = o.segs || 96, K = o.under || 9;
  const depth = o.depth || R * 0.95, amp = o.amp ?? 2.0;
  const rnd = mulberry32(seed);
  const ph = [0, 1, 2, 3].map(() => rnd() * 6.283), off = rnd() * 100;
  const Rfn = (th) => R * (1 + 0.12 * Math.sin(th * 2 + ph[0]) + 0.075 * Math.sin(th * 3 + ph[1]) + 0.04 * Math.sin(th * 5 + ph[2]) + 0.022 * Math.sin(th * 8 + ph[3]));
  const pond = o.pond;
  let chan = null;
  if (pond) { const l = Math.hypot(pond.x, pond.z); chan = { bx: pond.x / l * R * 1.4, bz: pond.z / l * R * 1.4 }; }
  const paths = o.paths || [];
  const pathDist = (x, z) => { let d = 1e9; for (const p of paths) for (let i = 0; i < p.length - 1; i++) d = Math.min(d, distSeg(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1])); return d; };

  function hLocal(x, z) {
    const r = Math.hypot(x, z), u = r / Rfn(Math.atan2(z, x));
    let h = 0.9 + (fbm(x * 0.03 + off, z * 0.03 + off, seed, 4) - 0.5) * 2 * amp + (fbm(x * 0.12 + off, z * 0.12, seed + 5, 2) - 0.5) * 0.45;
    for (const hl of o.hills || []) {
      const d = Math.hypot(x - hl.x, z - hl.z) / hl.r;
      if (d < 1) {
        if (hl.rocky) {
          let hh = hl.h * smooth(1, 0.38, d) * (0.72 + 0.56 * fbm(x * 0.07 + 3, z * 0.07 + 7, seed + 9, 3));
          const st = hl.h / 4; hh = lerp(hh, Math.round(hh / st) * st, 0.55);
          h += hh;
        } else { const k = 1 - d * d; h += hl.h * k * k; }
      }
    }
    for (const f of o.flats || []) { const d = Math.hypot(x - f.x, z - f.z) / f.r; if (d < 1) h = lerp(h, f.h, smooth(1, 0.55, d)); }
    if (pond) {
      const d = Math.hypot(x - pond.x, z - pond.z) / pond.r;
      if (d < 2.0) h = lerp(h, pond.level + 0.5, smooth(2.0, 1.25, d));
      if (d < 1.0) h = lerp(h, pond.level - 1.0, smooth(1.0, 0.5, d));
      const ds = distSeg(x, z, pond.x, pond.z, chan.bx, chan.bz);
      if (ds < 3.4) h = Math.min(h, lerp(h, pond.level - 0.45, smooth(3.4, 1.7, ds)));
    }
    const pd = pathDist(x, z); if (pd < 2.4) h -= 0.12 * smooth(2.4, 0.8, pd);
    h -= 1.3 * Math.pow(Math.min(u, 1.15), 12);
    return h;
  }
  const inside = (x, z) => Math.hypot(x, z) / Rfn(Math.atan2(z, x));
  function normalLocal(x, z, out) {
    const e = 0.5; const hx = hLocal(x + e, z) - hLocal(x - e, z), hz = hLocal(x, z + e) - hLocal(x, z - e);
    return out.set(-hx, 2 * e, -hz).normalize();
  }
  const _n = new THREE.Vector3();
  function classify(x, z, h, ny) {
    if (pond && h < pond.level + 0.14 && (Math.hypot(x - pond.x, z - pond.z) < pond.r * 1.7 || distSeg(x, z, pond.x, pond.z, chan.bx, chan.bz) < 4.5)) return 'sand';
    if (ny < 0.70) return 'rock';
    if (ny < 0.80) return 'dirt';
    if (pathDist(x, z) < 1.25 + 0.5 * vnoise(x * 0.4, z * 0.4, seed)) return 'path';
    return 'grass';
  }

  // ---------- top surface ----------
  const P = [];
  for (let i = 0; i <= N; i++) {
    const row = [];
    for (let j = 0; j < M; j++) {
      let u = i / N, th = j / M * Math.PI * 2;
      if (i > 0 && i < N) { th += (rnd() - 0.5) * 0.55 * (Math.PI * 2 / M); u += (rnd() - 0.5) * 0.45 / N; }
      const r = u * Rfn(th);
      row.push(new THREE.Vector3(Math.cos(th) * r, 0, Math.sin(th) * r));
    }
    P.push(row);
  }
  for (let j = 1; j < M; j += 2) P[N][j].copy(P[N][j - 1]).add(P[N][(j + 1) % M]).multiplyScalar(0.5);
  for (const row of P) for (const v of row) v.y = hLocal(v.x, v.z);

  const gb = new GeoBuilder();
  const ca = new THREE.Color(), cb = new THREE.Color(), cc = new THREE.Color();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3();
  const tint = (out, cls, v, fr) => {
    const n1 = fbm(v.x * 0.045 + off, v.z * 0.045, seed + 21, 3), n2 = vnoise(v.x * 0.35, v.z * 0.35, seed + 4);
    if (cls === 'grass') { out.copy(PAL.grassA).lerp(PAL.grassB, smooth(0.35, 0.7, n1)).lerp(PAL.grassC, smooth(0.55, 0.9, vnoise(v.x * 0.02 + 9, v.z * 0.02, seed + 2)) * 0.6); out.multiplyScalar(0.9 + 0.16 * n2); }
    else if (cls === 'rock') { out.copy(PAL.rock).lerp(PAL.rockB, n1).multiplyScalar(0.8 + 0.3 * n2); }
    else if (cls === 'dirt') out.copy(PAL.dirt).multiplyScalar(0.85 + 0.25 * n2);
    else if (cls === 'path') out.copy(PAL.path).multiplyScalar(0.88 + 0.2 * n2);
    else out.copy(PAL.sand).multiplyScalar(0.85 + 0.2 * n2);
    out.multiplyScalar(fr);
  };
  const face = (a, b, c) => {
    e1.subVectors(b, a); e2.subVectors(c, a); fn.crossVectors(e1, e2);
    if (fn.lengthSq() < 1e-8) return;
    if (fn.y < 0) { const t = b; b = c; c = t; fn.negate(); }
    fn.normalize();
    const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3, cy = (a.y + b.y + c.y) / 3;
    const cls = classify(cx, cz, cy, fn.y), fr = 0.965 + rnd() * 0.07;
    tint(ca, cls, a, fr); tint(cb, cls, b, fr); tint(cc, cls, c, fr);
    gb.tri(a, b, c, ca, cb, cc);
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = P[i][j], b = P[i + 1][j], c = P[i + 1][(j + 1) % M], d = P[i][(j + 1) % M];
    if ((i + j) % 2) { face(a, b, c); if (i > 0) face(a, c, d); } else { face(a, b, d); face(b, c, d); }
  }

  // ---------- underside ----------
  const M2 = M / 2, ts = [0, 0.02];
  for (let k = 1; k <= K; k++) ts.push(k / K);
  const B = [];
  const cliff = o.cliff || Math.max(2.5, R * 0.07);
  for (let q = 0; q < ts.length; q++) {
    const t = ts[q], row = [];
    for (let jj = 0; jj < M2; jj++) {
      const rim = P[N][jj * 2];
      if (q === 0) { row.push(rim.clone()); continue; }
      if (q === ts.length - 1) { row.push(new THREE.Vector3(0, -depth * 1.12, 0)); continue; }
      const nz = vnoise(jj * 0.5 + off, q * 0.8, seed + 3);
      const rr = (1 - t) * (q === 1 ? 1 : 0.9 + 0.2 * rnd());
      const drop = q === 1 ? cliff * (0.55 + 0.7 * rnd()) : cliff + depth * Math.pow(t, 1.55) * (0.55 + 0.9 * nz);
      row.push(new THREE.Vector3(rim.x * rr, Math.min(rim.y, 0) - drop, rim.z * rr));
    }
    B.push(row);
  }
  const under = (out, v, fr) => {
    const f = clamp(-v.y / (depth * 1.1), 0, 1);
    if (f < 0.07) out.copy(PAL.soil).lerp(PAL.strataA, f / 0.07);
    else if (f < 0.4) out.copy(PAL.strataA).lerp(PAL.strataB, (f - 0.07) / 0.33);
    else if (f < 0.8) out.copy(PAL.strataB).lerp(PAL.strataC, (f - 0.4) / 0.4);
    else out.copy(PAL.strataC).lerp(PAL.glow, (f - 0.8) / 0.2);
    out.multiplyScalar((1 + 0.09 * Math.sin(v.y * 1.1 + off)) * fr);
  };
  const uface = (a, b, c) => {
    e1.subVectors(b, a); e2.subVectors(c, a); fn.crossVectors(e1, e2);
    if (fn.lengthSq() < 1e-8) return;
    // outward = away from the island axis, and downward
    const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
    if (fn.x * cx + fn.z * cz - fn.y * 0.5 * Math.hypot(cx, cz) < 0) { const t = b; b = c; c = t; }
    const fr = 0.92 + rnd() * 0.16;
    under(ca, a, fr); under(cb, b, fr); under(cc, c, fr);
    gb.tri(a, b, c, ca, cb, cc);
  };
  for (let q = 0; q < B.length - 1; q++) for (let jj = 0; jj < M2; jj++) {
    const a = B[q][jj], b = B[q + 1][jj], c = B[q + 1][(jj + 1) % M2], d = B[q][(jj + 1) % M2];
    if ((q + jj) % 2) { uface(a, b, c); uface(a, c, d); } else { uface(a, b, d); uface(b, c, d); }
  }

  const geo = gb.build();
  const mesh = new THREE.Mesh(geo, o.material);
  mesh.position.set(px, py, pz);
  mesh.castShadow = mesh.receiveShadow = !!o.shadows;

  // water cells (pond + spill channel)
  let waterGeo = null, lip = null;
  if (pond) {
    const wp = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const q = [P[i][j], P[i + 1][j], P[i + 1][(j + 1) % M], P[i][(j + 1) % M]];
      if (Math.min(q[0].y, q[1].y, q[2].y, q[3].y) > pond.level) continue;
      if (Math.hypot(q[0].x - pond.x, q[0].z - pond.z) > pond.r * 1.3 && distSeg(q[0].x, q[0].z, pond.x, pond.z, chan.bx, chan.bz) > 5) continue;
      for (const k of [0, 2, 1, 0, 3, 2]) wp.push(q[k].x, pond.level, q[k].z);
    }
    waterGeo = new THREE.BufferGeometry(); waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3));
    const th = Math.atan2(pond.z, pond.x), rr = Rfn(th) * 0.985;
    lip = new THREE.Vector3(px + Math.cos(th) * rr, py + pond.level, pz + Math.sin(th) * rr);
    lip.dir = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
  }

  const isl = {
    mesh, R, x: px, y: py, z: pz, depth, pond, waterGeo, lip, seed,
    apex: new THREE.Vector3(px, py - depth * 1.12, pz),
    heightAt(x, z) { const lx = x - px, lz = z - pz; return inside(lx, lz) < 0.985 ? hLocal(lx, lz) + py : -Infinity; },
    // random spot on the top; returns null when rejected
    sample(r2, opts = {}) {
      const a = r2() * 6.283, u = Math.sqrt(r2()) * (opts.maxU || 0.93);
      const lx = Math.cos(a) * u * Rfn(a), lz = Math.sin(a) * u * Rfn(a);
      const h = hLocal(lx, lz); normalLocal(lx, lz, _n);
      const cls = classify(lx, lz, h, _n.y);
      if (opts.cls && !opts.cls.includes(cls)) return null;
      if (opts.minPath && pathDist(lx, lz) < opts.minPath) return null;
      if (pond && opts.minPond && Math.hypot(lx - pond.x, lz - pond.z) < pond.r * opts.minPond) return null;
      for (const k of o.keepOut || []) if (Math.hypot(lx - k.x, lz - k.z) < k.r + (opts.pad || 0)) return null;
      return { x: lx + px, y: h + py, z: lz + pz, ny: _n.y, cls, lx, lz };
    },
  };
  return isl;
}
