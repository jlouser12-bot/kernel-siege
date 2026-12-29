import * as THREE from 'three';
import { C, clamp, lerp, GeoBuilder, M } from './util.js';
import { SEA_Y } from './atmosphere.js';

const std = (hex, o = {}) => new THREE.MeshStandardMaterial({ color: C(hex), flatShading: true, roughness: 0.8, ...o });
const part = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };

export function makePlayer(scene) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const jacket = std('#c8553d'), jacketD = std('#9c3d2e'), trousers = std('#3d4763'), boot = std('#4a2f24'), skin = std('#f0c39a'), leather = std('#6b4630'),
    brass = std('#d0a548', { metalness: 0.5, roughness: 0.4 }), lens = std('#7ff3ff', { emissive: C('#39d8ff'), emissiveIntensity: 0.9, roughness: 0.2 }),
    pack = std('#77884a'), packD = std('#55653a'), cream = std('#e9d7b5'), steel = std('#aab0bd', { metalness: 0.6, roughness: 0.4 }), scarfM = std('#27b3a4', { side: THREE.DoubleSide });
  const lampM = std('#ffe6b8', { emissive: C('#ffab45'), emissiveIntensity: 2.0 });

  // legs: thigh + shin with a knee, rounded
  const legs = [-1, 1].map((sd) => {
    const hip = new THREE.Group(); hip.position.set(sd * 0.19, 0.64, 0); body.add(hip);
    part(new THREE.CapsuleGeometry(0.145, 0.16, 3, 8), trousers, hip, 0, -0.14, 0);
    const knee = new THREE.Group(); knee.position.set(0, -0.29, 0); hip.add(knee);
    part(new THREE.CapsuleGeometry(0.125, 0.12, 3, 8), trousers, knee, 0, -0.1, 0);
    part(new THREE.CylinderGeometry(0.15, 0.165, 0.16, 8), boot, knee, 0, -0.2, 0);
    const foot = part(new THREE.CapsuleGeometry(0.13, 0.2, 3, 8), boot, knee, 0, -0.29, 0.08); foot.rotation.x = Math.PI / 2; foot.scale.set(1.05, 1, 0.8);
    part(new THREE.BoxGeometry(0.3, 0.05, 0.44), std('#2b1c17'), knee, 0, -0.375, 0.07);
    hip.knee = knee; return hip;
  });
  // torso
  const torso = new THREE.Group(); torso.position.y = 0.6; body.add(torso);
  part(new THREE.CylinderGeometry(0.36, 0.44, 0.72, 8), jacket, torso, 0, 0.38, 0);
  part(new THREE.CylinderGeometry(0.455, 0.455, 0.1, 8), leather, torso, 0, 0.08, 0);
  part(new THREE.BoxGeometry(0.14, 0.12, 0.06), brass, torso, 0, 0.08, 0.44);
  part(new THREE.BoxGeometry(0.1, 0.6, 0.05), jacketD, torso, 0, 0.42, 0.39);
  // arms: upper + forearm with an elbow, cuff and mitten
  const arms = [-1, 1].map((sd) => {
    const sh = new THREE.Group(); sh.position.set(sd * 0.46, 0.66, 0); torso.add(sh);
    part(new THREE.IcosahedronGeometry(0.15, 1), jacketD, sh, 0, 0, 0);
    part(new THREE.CapsuleGeometry(0.105, 0.16, 3, 8), jacket, sh, 0, -0.16, 0);
    const el = new THREE.Group(); el.position.set(0, -0.3, 0); sh.add(el);
    part(new THREE.CapsuleGeometry(0.095, 0.14, 3, 8), jacket, el, 0, -0.1, 0);
    part(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 8), cream, el, 0, -0.2, 0);
    part(new THREE.IcosahedronGeometry(0.125, 1), leather, el, 0, -0.29, 0.01);
    sh.elbow = el; return sh;
  });
  // jacket details: collar flaps, pockets, shoulder straps for the pack
  for (const sd of [-1, 1]) {
    part(new THREE.BoxGeometry(0.16, 0.14, 0.05), jacketD, torso, sd * 0.2, 0.26, 0.4);
    const st = part(new THREE.BoxGeometry(0.09, 0.62, 0.05), leather, torso, sd * 0.24, 0.5, 0.36); st.rotation.x = -0.08;
    part(new THREE.BoxGeometry(0.09, 0.05, 0.5), leather, torso, sd * 0.24, 0.79, 0.1);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.12, 0.02); torso.add(head);
  part(new THREE.IcosahedronGeometry(0.43, 2), skin, head).scale.set(1, 0.94, 0.98);
  const cap = part(new THREE.SphereGeometry(0.455, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), leather, head, 0, 0.04, -0.02);
  cap.rotation.x = -0.18;
  for (const s of [-1, 1]) part(new THREE.BoxGeometry(0.1, 0.32, 0.26), leather, head, s * 0.43, -0.12, -0.02);
  part(new THREE.BoxGeometry(0.08, 0.07, 0.08), skin, head, 0, -0.12, 0.43);
  part(new THREE.TorusGeometry(0.44, 0.045, 5, 14), leather, head, 0, 0.06, 0).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const rim = part(new THREE.CylinderGeometry(0.165, 0.165, 0.12, 10), brass, head, s * 0.18, 0.06, 0.39); rim.rotation.x = Math.PI / 2;
    const l = part(new THREE.CylinderGeometry(0.125, 0.125, 0.13, 10), lens, head, s * 0.18, 0.06, 0.4); l.rotation.x = Math.PI / 2;
  }
  // scarf collar
  part(new THREE.TorusGeometry(0.33, 0.13, 6, 10), scarfM, torso, 0, 0.78, 0).rotation.x = Math.PI / 2;
  // backpack
  const bag = new THREE.Group(); bag.position.set(0, 0.5, -0.5); torso.add(bag);
  part(new THREE.BoxGeometry(0.82, 0.95, 0.5), pack, bag, 0, 0, 0);
  part(new THREE.BoxGeometry(0.86, 0.3, 0.54), packD, bag, 0, 0.36, 0);
  part(new THREE.BoxGeometry(0.5, 0.36, 0.14), packD, bag, 0, -0.14, -0.3);
  for (const s of [-1, 1]) part(new THREE.BoxGeometry(0.16, 0.42, 0.34), packD, bag, s * 0.48, -0.18, 0);
  part(new THREE.CylinderGeometry(0.2, 0.2, 0.98, 8), cream, bag, 0, 0.68, 0).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) part(new THREE.BoxGeometry(0.07, 0.44, 0.44), leather, bag, s * 0.3, 0.68, 0);
  const pick = new THREE.Group(); pick.position.set(0.1, 0.1, -0.3); pick.rotation.z = 0.5; bag.add(pick);
  part(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 5), leather, pick, 0, 0.1, 0);
  const ph = part(new THREE.ConeGeometry(0.09, 0.5, 4), steel, pick, 0.24, 0.82, 0); ph.rotation.z = -Math.PI / 2 - 0.25;
  const ph2 = part(new THREE.ConeGeometry(0.09, 0.5, 4), steel, pick, -0.24, 0.82, 0); ph2.rotation.z = Math.PI / 2 + 0.25;
  const lampPivot = new THREE.Group(); lampPivot.position.set(-0.5, 0.2, -0.1); bag.add(lampPivot);
  part(new THREE.BoxGeometry(0.03, 0.22, 0.03), leather, lampPivot, 0, -0.11, 0);
  part(new THREE.BoxGeometry(0.17, 0.22, 0.17), lampM, lampPivot, 0, -0.32, 0).castShadow = false;
  const lamp = new THREE.PointLight(0xffa550, 0, 11, 1.6); lamp.position.set(0, -0.3, 0); lampPivot.add(lamp);

  // glider
  const gl = new GeoBuilder(), ca = C('#f0e2c4'), cb = C('#d9503a'), cw = C('#5b3a2a');
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const s of [-1, 1]) { gl.tri(v(0, 0.25, 0.9), v(s * 1.15, 0.12, -0.5), v(0, 0.25, -0.7), cb); gl.tri(v(0, 0.25, 0.9), v(s * 2.5, 0, -0.75), v(s * 1.15, 0.12, -0.5), ca); }
  gl.add(new THREE.BoxGeometry(0.06, 0.06, 1.7), M(0, 0.24, 0.1), cw); gl.add(new THREE.BoxGeometry(2.0, 0.05, 0.05), M(0, -0.5, 0.15), cw);
  for (const s of [-1, 1]) gl.add(new THREE.BoxGeometry(0.04, 0.8, 0.04), M(s * 0.5, -0.12, 0.13, 0, 0, s * 0.5), cw);
  const glider = new THREE.Mesh(gl.build(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 0.8 }));
  glider.position.set(0, 2.55, 0.05); glider.castShadow = true; glider.scale.setScalar(0.001); body.add(glider);

  // trailing scarf ribbon (simulated in world space)
  const SN = 9, SL = 0.2, sp = [], so = [];
  for (let i = 0; i < SN; i++) { sp.push(new THREE.Vector3()); so.push(new THREE.Vector3()); }
  const sg = new THREE.BufferGeometry(); const sa = new Float32Array(SN * 2 * 3); sg.setAttribute('position', new THREE.BufferAttribute(sa, 3));
  const si = []; for (let i = 0; i < SN - 1; i++) { const a = i * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } sg.setIndex(si);
  const scarf = new THREE.Mesh(sg, scarfM); scarf.frustumCulled = false; scarf.castShadow = true; scene.add(scarf);
  const anchor = new THREE.Object3D(); anchor.position.set(0.16, 0.8, -0.3); torso.add(anchor);
  let scarfInit = false;

  scene.add(root);
  const P = {
    root, pos: root.position, vel: new THREE.Vector3(), yaw: 0, onGround: false, gliding: false, phase: 0, squash: 0, squashV: 0, air: 0, lamp, lampM, speed: 0,
    respawn: null, fade: 0, glideT: 0, jumpHeld: false, bagLag: 0,
  };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), wdir = new THREE.Vector3();

  // input: {mx,mz} desired world-space direction scaled 0..1, jump (held), jumpPressed, sprint
  P.update = (dt, inp, world, time) => {
    const WALK = 5.4, RUN = 9.2, G = 24, JUMP = 9.6;
    const mag = Math.min(1, Math.hypot(inp.mx, inp.mz));
    const target = (inp.sprint ? RUN : WALK) * mag;
    // glide: hold jump while falling
    const wantGlide = !P.onGround && inp.jump && P.air > 0.28 && P.vel.y < 1.5;
    P.gliding = wantGlide;
    const accel = P.onGround ? 11 : (P.gliding ? 2.2 : 3.2);
    let tx = mag > 0.01 ? inp.mx / mag * target : 0, tz = mag > 0.01 ? inp.mz / mag * target : 0;
    if (P.gliding) { const sp = 11.5; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); tx = fx * sp; tz = fz * sp; }
    const k = 1 - Math.exp(-accel * dt);
    P.vel.x = lerp(P.vel.x, tx, k); P.vel.z = lerp(P.vel.z, tz, k);
    if (mag > 0.05) {
      const want = Math.atan2(inp.mx, inp.mz); let d = want - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      P.yaw += d * (1 - Math.exp(-(P.gliding ? 2.2 : 9) * dt));
    }
    if (P.onGround && inp.jumpPressed) { P.vel.y = JUMP; P.onGround = false; P.squashV = 5; P.air = 0; }
    P.vel.y -= G * dt;
    if (P.gliding) P.vel.y = Math.max(P.vel.y, -2.1); else P.vel.y = Math.max(P.vel.y, -45);
    P.pos.addScaledVector(P.vel, dt);
    for (const c of world.colliders) {
      const dx = P.pos.x - c.x, dz = P.pos.z - c.z, d = Math.hypot(dx, dz), rr = c.r + 0.4;
      if (d < rr && d > 1e-4 && P.pos.y < c.top) { P.pos.x = c.x + dx / d * rr; P.pos.z = c.z + dz / d * rr; }
    }
    const gy = world.groundAt(P.pos.x, P.pos.z, P.pos.y + 0.7);
    const wasGround = P.onGround;
    if (P.pos.y <= gy + (wasGround ? 0.45 : 0) && P.vel.y <= 0) {
      if (!wasGround && P.vel.y < -6) P.squashV = -Math.min(7, -P.vel.y * 0.35);
      P.pos.y = gy; P.vel.y = 0; P.onGround = true; P.air = 0;
    } else { P.onGround = false; P.air += dt; }
    // falling into the clouds: fade out, wake at the claim
    if (P.pos.y < SEA_Y + 6) { P.fade = Math.min(1, P.fade + dt * 1.4); if (P.fade >= 1) { P.pos.copy(P.respawn); P.vel.set(0, 0, 0); scarfInit = false; } }
    else P.fade = Math.max(0, P.fade - dt * 0.8);

    // ---- animation
    const hs = Math.hypot(P.vel.x, P.vel.z); P.speed = hs;
    const run = clamp(hs / RUN, 0, 1), moving = P.onGround ? clamp(hs / 2, 0, 1) : 0;
    P.phase += hs * dt * (1.62 - run * 0.52);
    const sw = Math.sin(P.phase) * (0.55 + 0.45 * run) * moving;
    P.glideT = lerp(P.glideT, P.gliding ? 1 : 0, 1 - Math.exp(-10 * dt));
    const airT = P.onGround ? 0 : clamp(P.air * 5, 0, 1) * (1 - P.glideT);
    // walk cycle: each leg swings, lifts and bends at the knee; arms counter-swing with bent elbows
    const amp = (0.5 + 0.5 * run) * moving;
    for (let i = 0; i < 2; i++) {
      const ph = P.phase + i * Math.PI, sn = Math.sin(ph), cs = Math.cos(ph);
      const lift = Math.max(0, cs);                      // leg travelling forward through the air
      legs[i].rotation.x = (-sn * 0.72 - lift * 0.25) * amp + airT * (i ? -0.25 : 0.55) - P.glideT * (i ? 0.3 : 0.5);
      legs[i].knee.rotation.x = (lift * 1.25 + Math.max(0, -sn) * 0.25) * amp + 0.06 + airT * (i ? 0.5 : 0.9) + P.glideT * 0.5;
      const as = sn * (0.5 + 0.3 * run) * amp;
      arms[i].rotation.x = as - airT * 1.1 - P.glideT * 2.9 - (inp.sprint ? 0.1 : 0) * moving;
      arms[i].elbow.rotation.x = -(0.25 + 0.75 * run * moving + Math.max(0, as) * 0.9) * (1 - P.glideT) - airT * 0.4;
      arms[i].rotation.z = (i ? 1 : -1) * (0.1 + airT * 0.55 + P.glideT * 0.25);
    }
    P.squashV += (-P.squash * 130 - P.squashV * 13) * dt; P.squash += P.squashV * dt;
    const sq = clamp(P.squash * 0.05, -0.28, 0.28);
    body.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    body.position.y = (-0.03 + Math.abs(Math.cos(P.phase)) * 0.075) * moving * (0.6 + 0.4 * run); body.rotation.y = Math.sin(P.phase) * 0.12 * moving; body.position.x = Math.cos(P.phase) * 0.025 * moving;
    const idle = 1 - moving;
    torso.rotation.x = 0.06 + run * 0.2 * moving + P.glideT * 0.45 + Math.sin(time * 1.6) * 0.015 * idle;
    torso.rotation.z = Math.cos(P.phase) * 0.04 * moving; torso.rotation.y = -Math.sin(P.phase) * 0.2 * moving; head.rotation.z = -Math.cos(P.phase) * 0.03 * moving;
    torso.position.y = 0.6 + Math.sin(time * 1.6) * 0.012 * idle;
    head.rotation.x = -run * 0.12 * moving - P.glideT * 0.35 + Math.sin(time * 0.7) * 0.04 * idle; head.rotation.y = Math.sin(time * 0.45) * 0.25 * idle * idle + Math.sin(P.phase) * 0.14 * moving;
    P.bagLag = lerp(P.bagLag, -P.vel.y * 0.012 + Math.abs(Math.sin(P.phase)) * 0.06 * moving, 1 - Math.exp(-12 * dt));
    bag.rotation.x = clamp(P.bagLag, -0.25, 0.25); lampPivot.rotation.x = -torso.rotation.x + Math.sin(P.phase) * 0.35 * moving; lampPivot.rotation.z = Math.cos(P.phase * 0.5) * 0.2 * moving;
    glider.scale.setScalar(Math.max(0.001, P.glideT)); glider.rotation.z = clamp(-Math.atan2(Math.sin(Math.atan2(inp.mx, inp.mz) - P.yaw), 1) * 0.5 * mag, -0.4, 0.4) * P.glideT;
    root.rotation.y = P.yaw;
    root.updateMatrixWorld(true);

    // ---- scarf
    anchor.getWorldPosition(tmp);
    wdir.set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
    if (!scarfInit) { for (let i = 0; i < SN; i++) { sp[i].copy(tmp).addScaledVector(wdir, i * SL); so[i].copy(sp[i]); } scarfInit = true; }
    sp[0].copy(tmp);
    for (let i = 1; i < SN; i++) {
      const p = sp[i], o = so[i];
      tmp2.subVectors(p, o).multiplyScalar(0.93); o.copy(p); p.add(tmp2);
      p.y -= 5.5 * dt * dt * 60 * 0.016;
      const w = 0.9 + 0.6 * Math.sin(time * 2.1 + i * 0.7);
      p.x += (0.55 * w + wdir.x * 0.35) * dt * 0.55; p.z += (wdir.z * 0.35 + 0.25 * Math.sin(time * 3.3 + i)) * dt * 0.55; p.y += Math.sin(time * 4 + i * 0.9) * dt * 0.12 + dt * 0.1;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i < SN; i++) {
      tmp2.subVectors(sp[i], sp[i - 1]); const l = tmp2.length() || 1e-4; sp[i].copy(sp[i - 1]).addScaledVector(tmp2, SL / l);
      const g = world.groundAt(sp[i].x, sp[i].z, sp[i].y + 1) + 0.05; if (sp[i].y < g) sp[i].y = g;
    }
    for (let i = 0; i < SN; i++) {
      const a = sp[Math.max(0, i - 1)], b = sp[Math.min(SN - 1, i + 1)];
      tmp2.subVectors(b, a).normalize(); tmp.set(0, 1, 0).cross(tmp2); if (tmp.lengthSq() < 1e-4) tmp.set(1, 0, 0); tmp.normalize().multiplyScalar(0.13 * (1 - i / SN * 0.35));
      sa.set([sp[i].x - tmp.x, sp[i].y - tmp.y + 0.0, sp[i].z - tmp.z, sp[i].x + tmp.x, sp[i].y + tmp.y, sp[i].z + tmp.z], i * 6);
    }
    sg.attributes.position.needsUpdate = true; sg.computeVertexNormals();
  };
  return P;
}
