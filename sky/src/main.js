import * as THREE from 'three';
import { mulberry32, clamp, lerp, C } from './util.js';
import { U, sky, updateSky, makeSkyDome, makeCloudSea, makeCloudPuffs, SEA_Y } from './atmosphere.js';
import { makeIsland } from './island.js';
import { makeGrass, makeTrees, makeRocks, makeCrystals, makePlants, TREE_KINDS, crystalMats, bulbMat, bulbMat2, CRYSTAL_COLORS } from './flora.js';
import { makePond, makeWaterfall, makeSprites } from './water.js';
import { makeCabin, makeWindmill, makeLanternPosts, makeMine, makeAirship, makeWhale, makeBirds, glowWarm } from './props.js';
import { makePlayer } from './player.js';
import { makePost } from './post.js';

const qs = new URLSearchParams(location.search);
const LOW = qs.get('q') === 'low' || (/Android|iPhone|iPad/i.test(navigator.userAgent) && qs.get('q') !== 'high');
const SHOT = qs.has('shot');

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, 1, 0.3, 14000);
scene.add(makeSkyDome());
scene.add(makeCloudSea());
scene.add(makeCloudPuffs());

const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(sun); scene.add(sun.target);
sun.castShadow = true;
const SM = LOW ? 2048 : 4096, SR = 78;
sun.shadow.mapSize.set(SM, SM); Object.assign(sun.shadow.camera, { left: -SR, right: SR, top: SR, bottom: -SR, near: 1, far: 700 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.12; sun.shadow.radius = 2.5;

// ------------------------------------------------------------------ islands
const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
const pr = (x, z, r, a) => ({ x: Math.cos(a) * r, z: Math.sin(a) * r });
const pondPos = pr(0, 0, 40.5, -0.62);
const CABIN = { x: -9, z: 5, ry: 0.5 }, MILL = { x: -23, z: 17 }, MINE = { x: -15.2, z: -12.4, ry: 0.86 };
const paths = [
  [[-5.6, 11.2], [2, 16.5], [14, 11], [22, 0], [27.5, -11], [29.5, -16]],
  [[-5.6, 11.2], [-15, 14.5], [-20.5, 19.5]],
  [[14, 11], [4, -1], [-6, -5.5], [-10.5, -8.2]],
];
const main = makeIsland({
  seed: 11, R: 58, amp: 1.5, material: terrainMat, shadows: true, rings: 44, segs: 104,
  hills: [{ x: -25, z: -21, r: 21, h: 15, rocky: true }, { x: 27, z: 24, r: 16, h: 3.6 }, { x: -34, z: 22, r: 12, h: 2.2 }],
  flats: [{ x: CABIN.x, z: CABIN.z, r: 11, h: 0.75 }, { x: MILL.x, z: MILL.z, r: 5.5, h: 1.3 }, { x: -12.2, z: -9.6, r: 5.5, h: 0.9 }],
  pond: { x: pondPos.x, z: pondPos.z, r: 8.5, level: -0.35 },
  paths, keepOut: [{ x: CABIN.x, z: CABIN.z, r: 7.5 }, { x: MILL.x, z: MILL.z, r: 4 }, { x: -12.5, z: -9.8, r: 6 }, { x: 6, z: 22, r: 2.5 }],
});
const islands = [main];
const others = [
  { seed: 21, R: 20, x: 14, y: -20, z: -108, near: 1 }, { seed: 22, R: 24, x: 106, y: -15, z: 22, near: 1 },
  { seed: 23, R: 34, x: -150, y: 24, z: -135, fall: 1 }, { seed: 24, R: 46, x: 100, y: 50, z: -300, fall: 1 },
  { seed: 25, R: 28, x: -112, y: -22, z: 118 }, { seed: 26, R: 40, x: 235, y: 72, z: 60, fall: 1 },
  { seed: 27, R: 72, x: -330, y: 115, z: -390, fall: 1 }, { seed: 28, R: 16, x: -58, y: 38, z: -200 },
  { seed: 29, R: 56, x: 340, y: 18, z: -430 }, { seed: 30, R: 22, x: 62, y: 96, z: 172 },
  { seed: 31, R: 95, x: -150, y: 210, z: -900, fall: 1 }, { seed: 32, R: 30, x: -420, y: 10, z: 60 }, { seed: 33, R: 13, x: 62, y: 6, z: -70 },
];
for (const o of others) {
  const a = (o.seed * 2.4) % 6.283;
  islands.push(Object.assign(makeIsland({
    ...o, amp: 1.2 + (o.seed % 3) * 0.5, material: terrainMat, shadows: false, rings: o.near ? 22 : 14, segs: o.near ? 64 : 48, under: 7, depth: o.R * (1.1 + (o.seed % 4) * 0.15),
    hills: [{ x: o.R * 0.3 * Math.cos(a + 2), z: o.R * 0.3 * Math.sin(a + 2), r: o.R * 0.45, h: o.R * 0.16, rocky: o.seed % 2 === 0 }],
    pond: o.fall ? { x: Math.cos(a) * o.R * 0.62, z: Math.sin(a) * o.R * 0.62, r: o.R * 0.17, level: -0.3 } : null,
  }), { near: o.near }));
}
for (const i of islands) scene.add(i.mesh);

const world = {
  colliders: [],
  groundAt(x, z, maxY) {
    let g = -1e9;
    for (const i of islands) {
      if (Math.abs(x - i.x) > i.R * 1.3 || Math.abs(z - i.z) > i.R * 1.3) continue;
      let h = i.heightAt(x, z);
      if (i.pond && h < i.y + i.pond.level - 0.5) h = i.y + i.pond.level - 0.5;
      if (h <= maxY && h > g) g = h;
    }
    return g;
  },
};

// ------------------------------------------------------------------ scatter
const rnd = mulberry32(99);
const treeItems = TREE_KINDS.map(() => []);
function scatter(isl, n, opts, fn, tries = 12) { let made = 0; for (let k = 0; k < n * tries && made < n; k++) { const s = isl.sample(rnd, opts); if (s && fn(s) !== false) made++; } }
const taken = [];
const farFrom = (s, d) => { for (const t of taken) if ((t.x - s.x) ** 2 + (t.z - s.z) ** 2 < d * d) return false; return true; };
scatter(main, 58, { cls: ['grass'], minPath: 3.2, minPond: 1.5, pad: 2.5, maxU: 0.9 }, (s) => {
  if (!farFrom(s, 4.2)) return false; taken.push(s);
  const kr = rnd(), kind = kr < 0.3 ? 0 : kr < 0.5 ? 1 : kr < 0.68 ? 2 : kr < 0.82 ? 3 : 4;
  const sc = 0.8 + rnd() * 0.65;
  treeItems[kind].push({ x: s.x, y: s.y - 0.15, z: s.z, ry: rnd() * 6.28, s: sc, sy: 0.9 + rnd() * 0.25 });
  world.colliders.push({ x: s.x, z: s.z, r: 0.38 * sc, top: s.y + 3 });
});
scatter(main, 46, { cls: ['grass'], minPath: 2, pad: 0.5 }, (s) => { if (!farFrom(s, 1.8)) return false; treeItems[5].push({ x: s.x, y: s.y - 0.1, z: s.z, ry: rnd() * 6.28, s: 0.7 + rnd() * 0.8 }); });
for (const i of islands.slice(1)) {
  scatter(i, Math.round(i.R * i.R / 42), { cls: ['grass'], minPond: 1.4, maxU: 0.88 }, (s) => {
    const kind = [0, 1, 2, 3, 4][(rnd() * 5) | 0], sc = 0.85 + rnd() * 0.8;
    treeItems[(kind + i.seed) % 5].push({ x: s.x, y: s.y - 0.15, z: s.z, ry: rnd() * 6.28, s: sc });
    if (i.near) world.colliders.push({ x: s.x, z: s.z, r: 0.38 * sc, top: s.y + 3 });
  });
}
scene.add(makeTrees(treeItems));

const rocks = [];
scatter(main, 70, { cls: ['grass', 'rock', 'dirt', 'sand'], minPath: 1.8, pad: 0.5, maxU: 0.97 }, (s) => {
  const big = rnd() < 0.22, sc = big ? 1.2 + rnd() * 1.3 : 0.3 + rnd() * 0.6;
  rocks.push({ x: s.x, y: s.y - 0.1 * sc, z: s.z, ry: rnd() * 6.28, rx: rnd() * 0.4, s: sc, sy: 0.7 + rnd() * 0.5 });
  if (big) world.colliders.push({ x: s.x, z: s.z, r: sc * 0.8, top: s.y + sc * 0.8 });
});
for (const i of islands.slice(1)) scatter(i, Math.round(i.R / 2.5), { maxU: 0.95 }, (s) => { const sc = 0.6 + rnd() * 1.8; rocks.push({ x: s.x, y: s.y - 0.1, z: s.z, ry: rnd() * 6.28, s: sc, sy: 0.8 }); });
scene.add(makeRocks(rocks));

const grass = [];
const addGrass = (isl, n) => scatter(isl, n, { cls: ['grass'], minPath: 1.5, maxU: 0.985 }, (s) => { grass.push({ x: s.x, y: s.y - 0.03, z: s.z, r: rnd(), r2: rnd(), r3: rnd() }); }, 3);
addGrass(main, LOW ? 30000 : 85000); addGrass(islands[1], LOW ? 3000 : 9000); addGrass(islands[2], LOW ? 4000 : 12000);
scene.add(makeGrass(grass));

const plantSets = { bulbsA: [], bulbsB: [], ferns: [], flowers: [] };
const plantOn = (isl, k) => {
  scatter(isl, 50 * k, { cls: ['grass'], minPath: 1.6, pad: 0.5 }, (s) => { (rnd() < 0.6 ? plantSets.bulbsA : plantSets.bulbsB).push({ x: s.x, y: s.y - 0.05, z: s.z, ry: rnd() * 6.28, s: 0.7 + rnd() * 0.8 }); });
  scatter(isl, 90 * k, { cls: ['grass', 'dirt'], minPath: 1.6, pad: 0.5 }, (s) => { plantSets.ferns.push({ x: s.x, y: s.y, z: s.z, ry: rnd() * 6.28, s: 0.6 + rnd() * 0.9 }); });
  scatter(isl, 900 * k, { cls: ['grass'], minPath: 1.3 }, (s) => { plantSets.flowers.push({ x: s.x, y: s.y - 0.02, z: s.z, ry: rnd() * 6.28, s: 0.8 + rnd() * 0.7 }); });
};
plantOn(main, 1); plantOn(islands[1], 0.2); plantOn(islands[2], 0.25);
scene.add(makePlants(plantSets));

const crystals = [[], [], [], []], crystalLights = [];
scatter(main, 7, { cls: ['rock'], maxU: 0.9 }, (s) => { crystals[0].push({ x: s.x, y: s.y - 0.2, z: s.z, ry: rnd() * 6, rx: (rnd() - 0.5) * 0.5, s: 0.7 + rnd() * 0.7 }); });
scatter(main, 3, { cls: ['grass'], minPath: 3, pad: 3, minPond: 1.2, maxU: 0.85 }, (s) => { crystals[1].push({ x: s.x, y: s.y - 0.2, z: s.z, ry: rnd() * 6, s: 0.6 + rnd() * 0.5 }); });
scatter(main, 2, { cls: ['sand'] }, (s) => { crystals[2].push({ x: s.x, y: s.y - 0.1, z: s.z, ry: rnd() * 6, s: 0.5 + rnd() * 0.3 }); });
scatter(islands[1], 6, { maxU: 0.8 }, (s) => { crystals[2].push({ x: s.x, y: s.y - 0.2, z: s.z, ry: rnd() * 6, rx: (rnd() - 0.5) * 0.4, s: 0.8 + rnd() * 0.9 }); });
scatter(islands[2], 6, { maxU: 0.8 }, (s) => { crystals[3].push({ x: s.x, y: s.y - 0.2, z: s.z, ry: rnd() * 6, rx: (rnd() - 0.5) * 0.4, s: 0.8 + rnd() * 0.9 }); });
islands.forEach((i, k) => {  // the glowing heart under every island
  for (let q = 0; q < 3; q++) crystals[0].push({ x: i.apex.x + (q ? (rnd() - 0.5) * i.R * 0.12 : 0), y: i.apex.y + i.R * (0.16 + q * 0.05), z: i.apex.z + (q ? (rnd() - 0.5) * i.R * 0.12 : 0), rx: Math.PI + (rnd() - 0.5) * 0.5 * q, ry: rnd() * 6, s: i.R * (q ? 0.035 : 0.075) });
});
scene.add(makeCrystals(crystals));
for (const [arr, col] of [[crystals[0].slice(0, 2), 0x40e0ff], [crystals[1].slice(0, 1), 0xffb040]]) for (const c of arr) { const l = new THREE.PointLight(col, 0, 12, 1.7); l.position.set(c.x, c.y + 1.6, c.z); scene.add(l); crystalLights.push(l); }

// ------------------------------------------------------------------ water
const mistSpots = [];
for (const i of islands) if (i.pond) {
  scene.add(makePond(i.waterGeo, new THREE.Vector3(i.x, i.y, i.z)));
  const wf = makeWaterfall(i.lip, i.lip.dir, i === main ? 3.6 : i.R * 0.09, null, i.seed);
  scene.add(wf.mesh); mistSpots.push({ foot: wf.foot, w: i === main ? 16 : i.R * 0.5, lip: i.lip, main: i === main });
}
for (const m of mistSpots) {
  scene.add(makeSprites(m.main ? 60 : 26, 0, m.foot.clone().setY(SEA_Y + 8), new THREE.Vector3(m.w, 26, m.w), m.main ? 46 : m.w * 2.2, 5));
  if (m.main) scene.add(makeSprites(24, 0, m.lip.clone().addScaledVector(m.lip.dir, 2).setY(m.lip.y - 5), new THREE.Vector3(5, 5, 5), 9, 8));
}
scene.add(makeSprites(LOW ? 150 : 420, 1, new THREE.Vector3(), new THREE.Vector3(44, 16, 44), 0.16, 3));

// ------------------------------------------------------------------ the claim
const gY = (x, z) => main.heightAt(x, z);
const cabin = makeCabin(); cabin.position.set(CABIN.x, gY(CABIN.x, CABIN.z) - 0.05, CABIN.z); cabin.rotation.y = CABIN.ry; scene.add(cabin);
cabin.updateMatrixWorld(true);
for (const lx of [-2, 2]) { const p = new THREE.Vector3(lx, 0, 0).applyMatrix4(cabin.matrixWorld); world.colliders.push({ x: p.x, z: p.z, r: 3.5, top: 99 }); }
const smoke = makeSprites(18, 2, cabin.userData.chimney.clone().applyMatrix4(cabin.matrixWorld), new THREE.Vector3(1, 1, 1), 5.5, 12); scene.add(smoke);
const mill = makeWindmill(); mill.position.set(MILL.x, gY(MILL.x, MILL.z) - 0.1, MILL.z); mill.rotation.y = 1.9; scene.add(mill);
world.colliders.push({ x: MILL.x, z: MILL.z, r: 2.4, top: 99 });
const mine = makeMine(); mine.position.set(MINE.x, gY(-12.2, -9.6) + 0.02, MINE.z); mine.rotation.y = MINE.ry; scene.add(mine);
mine.updateMatrixWorld(true); { const p = new THREE.Vector3(0, 0, 5.2).applyMatrix4(mine.matrixWorld); world.colliders.push({ x: p.x, z: p.z, r: 1.0, top: 99 }); const q = new THREE.Vector3(0, 0, -1.4).applyMatrix4(mine.matrixWorld); world.colliders.push({ x: q.x, z: q.z, r: 2.2, top: 99 }); }
const posts = makeLanternPosts([[0.5, 18.6, 0.3], [15.5, 12.6, 2.2], [24.2, -1.5, 1.2], [-14.5, 16.4, -0.6], [2.2, -1.8, 4.0], [28, -13.5, 3.6]].map(([x, z, ry]) => ({ x, z, ry, y: gY(x, z) - 0.05 })));
scene.add(posts);

const airship = makeAirship(); scene.add(airship);
const whales = [makeWhale(), makeWhale()]; whales[1].scale.setScalar(0.5); whales.forEach((w) => scene.add(w));
scene.add(makeBirds(LOW ? 18 : 36));

// ------------------------------------------------------------------ player + camera
const SPAWN = new THREE.Vector3(6, gY(6, 22), 22);
const player = makePlayer(scene); player.pos.copy(SPAWN); player.respawn = SPAWN; player.yaw = Math.PI + 0.4;
const cam = { yaw: 0.36, pitch: 0.2, dist: 9.5, target: new THREE.Vector3().copy(SPAWN).add(new THREE.Vector3(0, 1.7, 0)), blend: SHOT ? 1 : 0, attract: !SHOT, attractA: 2.05, yv: 0, pv: 0 };

const post = makePost(renderer, scene, camera, LOW ? 0 : 4);

// ------------------------------------------------------------------ input
const keys = {}; let lastInput = 'none', hudMode = 0, padSeen = false, idle = 0;
addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyH') cycleHud(); if (e.code === 'Space') e.preventDefault(); wake('keys'); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
canvas.addEventListener('click', () => { if (lastInput !== 'touch' && canvas.requestPointerLock) canvas.requestPointerLock(); });
addEventListener('mousemove', (e) => { if (document.pointerLockElement === canvas) { cam.yaw -= e.movementX * 0.0026; cam.pitch = clamp(cam.pitch + e.movementY * 0.0022, -0.5, 1.25); wake('keys'); } });
addEventListener('wheel', (e) => { cam.dist = clamp(cam.dist + Math.sign(e.deltaY) * 0.8, 4.5, 20); });
const touch = { move: null, look: null, mx: 0, my: 0, jump: false };
const tEl = (id) => document.getElementById(id);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); wake('touch'); for (const t of e.changedTouches) { if (t.clientX < innerWidth * 0.45 && !touch.move) touch.move = { id: t.identifier, x: t.clientX, y: t.clientY }; else if (!touch.look) touch.look = { id: t.identifier, x: t.clientX, y: t.clientY }; } }, { passive: false });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) {
  if (touch.move && t.identifier === touch.move.id) { touch.mx = clamp((t.clientX - touch.move.x) / 60, -1, 1); touch.my = clamp((t.clientY - touch.move.y) / 60, -1, 1); }
  if (touch.look && t.identifier === touch.look.id) { cam.yaw -= (t.clientX - touch.look.x) * 0.006; cam.pitch = clamp(cam.pitch + (t.clientY - touch.look.y) * 0.005, -0.5, 1.25); touch.look.x = t.clientX; touch.look.y = t.clientY; }
} }, { passive: false });
const tEnd = (e) => { for (const t of e.changedTouches) { if (touch.move && t.identifier === touch.move.id) { touch.move = null; touch.mx = touch.my = 0; } if (touch.look && t.identifier === touch.look.id) touch.look = null; } };
canvas.addEventListener('touchend', tEnd); canvas.addEventListener('touchcancel', tEnd);
for (const [id, k] of [['tj', 'jump'], ['tt', 'time']]) { const el = tEl(id); el.addEventListener('touchstart', (e) => { e.preventDefault(); touch[k] = true; wake('touch'); }, { passive: false }); el.addEventListener('touchend', (e) => { e.preventDefault(); touch[k] = false; }); }

function wake(kind) {
  idle = 0;
  if (lastInput !== kind) { lastInput = kind; document.body.dataset.input = kind; }
  if (cam.attract) { cam.attract = false; cam.blend = 0; cam.from = camera.position.clone(); cam.fromQ = camera.quaternion.clone(); document.body.classList.add('playing'); }
}
function cycleHud() { hudMode = (hudMode + 1) % 3; document.body.dataset.hud = hudMode; }
const dz = (v, d = 0.16) => { const a = Math.abs(v); return a < d ? 0 : Math.sign(v) * (a - d) / (1 - d); };
const inp = { mx: 0, mz: 0, jump: false, jumpPressed: false, sprint: false };
let prevJump = false, prevY = false, todDir = 0, sprintLatch = false, prevL3 = false;

function readInput(dt) {
  let lx = 0, ly = 0, rx = 0, ry = 0, jump = false, sprint = false, zoom = 0; todDir = 0;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p || !p.connected || p.axes.length < 4) continue;
    const b = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4));
    const ax = dz(p.axes[0]), ay = dz(p.axes[1]), bx = dz(p.axes[2]), by = dz(p.axes[3]);
    const any = ax || ay || bx || by || p.buttons.some((q, i) => i < 16 && q.pressed);
    if (any) { wake('pad'); padSeen = true; }
    lx += ax; ly += ay; rx += bx; ry += by;
    jump = jump || b(0); sprint = sprint || b(7) || b(2);
    if (b(10) && !prevL3) sprintLatch = !sprintLatch; prevL3 = b(10);
    if (b(4)) todDir -= 1; if (b(5)) todDir += 1;
    if (b(12)) zoom -= 1; if (b(13)) zoom += 1;
    if (b(3) && !prevY) cycleHud(); prevY = b(3);
    break;
  }
  if (keys.KeyA || keys.ArrowLeft) lx -= 1; if (keys.KeyD || keys.ArrowRight) lx += 1;
  if (keys.KeyW || keys.ArrowUp) ly -= 1; if (keys.KeyS || keys.ArrowDown) ly += 1;
  if (keys.Space) jump = true; if (keys.ShiftLeft || keys.ShiftRight) sprint = true;
  if (keys.KeyQ) todDir -= 1; if (keys.KeyE) todDir += 1;
  lx += touch.mx; ly += touch.my; jump = jump || touch.jump; if (touch.time) todDir += 1;
  if (touch.mx || touch.my) sprint = sprint || Math.hypot(touch.mx, touch.my) > 0.95;
  const m = Math.hypot(lx, ly); if (m > 1) { lx /= m; ly /= m; }
  if (m < 0.5) sprintLatch = false;
  // Astroneer-like look: unhurried, eased, with a soft response curve
  const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.6);
  const k = 1 - Math.exp(-9 * dt);
  cam.yv = lerp(cam.yv, curve(rx) * 2.05, k); cam.pv = lerp(cam.pv, curve(ry) * 1.25, k);
  cam.yaw -= cam.yv * dt; cam.pitch = clamp(cam.pitch + cam.pv * dt, -0.5, 1.25);
  cam.dist = clamp(cam.dist + zoom * 7 * dt, 4.5, 20);
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rgx = Math.cos(cam.yaw), rgz = -Math.sin(cam.yaw);
  inp.mx = fx * -ly + rgx * lx; inp.mz = fz * -ly + rgz * lx;
  inp.jump = jump; inp.jumpPressed = jump && !prevJump; prevJump = jump; inp.sprint = sprint || sprintLatch;
}

// ------------------------------------------------------------------ sizing + dynamic resolution
let scale = 1, basePR = 1, fpsAvg = 60, fpsT = 0, frames = 0, slow = 0, fast = 0;
const forcedScale = parseFloat(qs.get('scale') || '0');
function resize() {
  const w = innerWidth, h = innerHeight;
  const maxPx = LOW ? 1280 * 720 * 1.6 : 2560 * 1440;
  basePR = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPx / (w * h)));
  const prx = basePR * (forcedScale || scale);
  renderer.setPixelRatio(prx); renderer.setSize(w, h, false);
  post.composer.setPixelRatio(prx); post.composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < 1 ? 68 : 52; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const statEl = tEl('stats'), fadeEl = tEl('fade');
let gpu = ''; try { const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''; gpu = gpu.replace(/ANGLE \(|\)$/g, '').split(',').slice(0, 2).join(',').slice(0, 60); } catch (e) { /* ignore */ }

// ------------------------------------------------------------------ frame
let tod = parseFloat(qs.get('tod') || '0.728'), time = 0, last = performance.now();
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), qA = new THREE.Quaternion();
function applySky() {
  updateSky(tod);
  hemi.color.copy(sky.hemiSky); hemi.groundColor.copy(sky.hemiGround); hemi.intensity = 2.3;
  sun.color.copy(U.uLightColor.value); sun.intensity = sky.lightIntensity;
  const n = sky.night, warm = 0.25 + 0.75 * n;
  cabin.userData.light.intensity = 46 * warm; posts.userData.lights.forEach((l) => { l.intensity = 34 * warm; });
  mine.userData.light.intensity = 18 * (0.3 + 0.7 * n); crystalLights.forEach((l) => { l.intensity = 26 * (0.3 + 0.7 * n); });
  player.lamp.intensity = 11 * n; player.lampM.emissiveIntensity = 0.6 + 2.4 * n;
  glowWarm.emissiveIntensity = 1.3 + 3.2 * n;
  crystalMats.forEach((m) => { m.emissiveIntensity = 1.7 + 1.6 * n; });
  bulbMat.emissiveIntensity = bulbMat2.emissiveIntensity = 0.5 + 3.2 * n;
}

function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (SHOT) dt = 1 / 60;
  time += dt; U.uTime.value = time;
  idle += dt;
  readInput(dt);
  if (todDir) tod = (tod + todDir * 0.035 * dt + 1) % 1;
  applySky();

  if (cam.attract) { inp.mx = inp.mz = 0; inp.jump = inp.jumpPressed = false; }
  player.update(dt, inp, world, time);
  U.uPlayer.value.copy(player.pos);

  // camera
  v1.copy(player.pos); v1.y += 1.75;
  const tk = 1 - Math.exp(-7 * dt);
  cam.target.x = lerp(cam.target.x, v1.x, tk); cam.target.z = lerp(cam.target.z, v1.z, tk); cam.target.y = lerp(cam.target.y, v1.y, 1 - Math.exp(-4.5 * dt));
  const cp = Math.cos(cam.pitch);
  v2.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp).multiplyScalar(cam.dist).add(cam.target);
  const g = world.groundAt(v2.x, v2.z, 1e9) + 0.6; if (v2.y < g) v2.y = g;
  if (cam.attract) {
    cam.attractA += dt * 0.035;
    camera.position.set(Math.sin(cam.attractA) * 96, 17 + Math.sin(cam.attractA * 0.7) * 5, Math.cos(cam.attractA) * 96);
    camera.lookAt(0, 5, 0);
  } else if (cam.blend < 1) {
    cam.blend = Math.min(1, cam.blend + dt / 1.6); const e = cam.blend * cam.blend * (3 - 2 * cam.blend);
    camera.position.copy(v2); camera.lookAt(cam.target); qA.copy(camera.quaternion);
    camera.position.lerpVectors(cam.from, v2, e); camera.quaternion.slerpQuaternions(cam.fromQ, qA, e);
  } else { camera.position.copy(v2); camera.lookAt(cam.target); }
  camera.updateMatrixWorld();

  // shadow rig follows the player, snapped so shadows do not shimmer
  const L = U.uLightDir.value; const texel = (SR * 2) / SM * 4;
  v1.set(Math.round(player.pos.x / texel) * texel, 0, Math.round(player.pos.z / texel) * texel);
  if (Math.hypot(v1.x, v1.z) < 70) v1.set(0, 0, 0);
  sun.target.position.copy(v1); sun.position.copy(v1).addScaledVector(L, 300); sun.target.updateMatrixWorld();

  // moving things
  mill.userData.blades.rotation.z = time * 0.7;
  const aa = time * 0.022 + 5.35; airship.position.set(Math.sin(aa) * 150 - 20, 34 + Math.sin(time * 0.3) * 1.5, Math.cos(aa) * 130 - 20); airship.rotation.set(Math.sin(time * 0.4) * 0.03, aa + Math.PI / 2, 0); airship.userData.prop.rotation.z = time * 9;
  whales.forEach((w, i) => { const a = time * 0.011 + 3.9 + i * 0.09, r = 430 + i * 45, ph = time * 0.16 + i * 1.3; w.position.set(Math.sin(a) * r, SEA_Y + 9 + Math.sin(ph) * 11, Math.cos(a) * r - 150); w.rotation.set(-Math.cos(ph) * 0.2, a + Math.PI / 2, 0, 'YXZ'); });

  post.scenePass.compMat.uniforms.uFade.value = player.fade;
  post.composer.render(dt);

  // stats + resolution governor
  frames++; fpsT += dt;
  if (fpsT >= 0.5) {
    fpsAvg = frames / fpsT; frames = 0; fpsT = 0;
    if (!forcedScale && !SHOT && time > 4) {
      if (fpsAvg < 52) { slow++; fast = 0; } else if (fpsAvg > 58.5) { fast++; slow = 0; } else { slow = fast = 0; }
      if (slow >= 3 && scale > 0.5) { scale = Math.max(0.5, scale - 0.1); slow = 0; resize(); }
      if (fast >= 12 && scale < 1) { scale = Math.min(1, scale + 0.1); fast = 0; resize(); }
    }
    if (hudMode === 0) { const s = renderer.getDrawingBufferSize(v2); statEl.textContent = `${fpsAvg.toFixed(0)} fps · ${s.x}×${s.y} · ${(renderer.info.render.triangles / 1000).toFixed(0)}k tris${gpu ? ' · ' + gpu : ''}`; }
  }
  if (idle > 90 && !cam.attract && !SHOT) { cam.attract = true; document.body.classList.remove('playing'); }
}
applySky();
document.body.classList.add('ready');
window.__dbg = { player, cam, camera, setTod: (t) => { tod = t; }, wake, renderer, scene, post, world, main };
requestAnimationFrame(frame);
