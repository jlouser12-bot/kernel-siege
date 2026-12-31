/* ---------- home projects: big things to save for, built in stages he pays into ----------
   Own file (upgrades thread), loaded after gkit.js. Nothing here changes anything he owns.
   Josh, 2026-12-30: the game needs "exciting things to look forward to save up for". His stock sells for about 246,000 coin
   against 27,200 of coin costs left, so each project is priced in old bars by the hundred and coin by the thousand.
   PROJECT 1, the observatory: a round house, a turning dome and a long glass, on the west rise of the home island.
   What it does that nothing else does: he looks through the glass (a real view of the real world, steered and zoomed),
   brings any island he has reached close enough to count what stands on it, and sets a sky mark on one: a tall marker over that island that he can
   see from anywhere and fly to. One mark at a time. No lift, no travel, no ore.
   Draws at home: house, scaffold (only until the dome is on), dome, glass: four meshes; the sky mark is a fifth, elsewhere.
   Nothing is told by colour: the mark is a stack of three diamonds, the caption is words. No flash, no dark edge. */
const PROJ = {
  upgrades: [
    { id: 'g_scope1', track: 'project', name: 'Observatory: the round house', desc: 'A round stone house on the west rise of the home island, thick enough to carry a dome. The first of three parts. It will take a great deal of old metal, and it is the first thing on this island built to last.', coin: 5000, mats: { iron: 220, tin: 100, copper: 60 }, fx: { scope: 1 } },
    { id: 'g_scope2', track: 'project', name: 'Observatory: the turning dome', desc: 'A ribbed dome on a ring of star iron rollers, with a slot cut in it for something long. It turns to follow the sun by day.', coin: 9000, mats: { bronze: 110, star_iron: 120, stormsilver: 60 }, needs: 'g_scope1', fx: { scope: 2 } },
    { id: 'g_scope3', track: 'project', name: 'Observatory: the long glass', desc: 'Sunstone and storm crystal ground into lenses and set in a brass tube as long as the cabin. Look through it and every island you have climbed to comes close enough to count the rocks on. Set a mark on one and you will see it from anywhere.', coin: 14000, mats: { sunstone: 70, heart: 60, prism: 40, skyglass: 15 }, needs: 'g_scope2', fx: { scope: 3 } },
  ],
  before: 'g_city',
  spots: [[-22.5, -16.5], [-21, -18], [-22.5, -18]],  // home island local; a search follows if none is clear
  R: 4.2,                 // footprint radius
  eye: 9.8,               // height of the glass above the floor (wall 7.6, dome ring, fork)
  fov: 36,                // field of view through the glass, degrees
  turn: 1.4,              // radians a second when he walks the view round an island
  pitch: [.12, 1.2],      // how low and how high the view can stand over the island
};
/* the on/off line: with window.HELD.observatory 0 or missing this file does nothing at all */
const PROJ_ON = !!(window.HELD && window.HELD.observatory);
if (PROJ_ON) { let at = UPGRADES.findIndex(x => x.id === PROJ.before); if (at < 0) at = UPGRADES.length; for (const u of PROJ.upgrades) { if (UPGRADES.some(x => x.id === u.id)) continue;
    /* "saved so far" is worked out when the catalog asks for the words; by value, coin and bars together */
    const words = u.desc; Object.defineProperty(u, 'desc', { enumerable: true, get() { if (typeof S === 'undefined' || !S || !S.up || S.up[u.id] || (u.needs && !S.up[u.needs])) return words; let got = 0, all = u.coin || 0; got = Math.min(S.coin, all); for (const k in u.mats) { const v = ITEMS[k].price; all += u.mats[k] * v; got += Math.min(have(k), u.mats[k]) * v; } const p = Math.floor(got / all * 100); return `${words} Saved so far: ${'▰'.repeat(Math.floor(p / 10))}${'▱'.repeat(10 - Math.floor(p / 10))} ${p}%.`; } });
    UPGRADES.splice(at++, 0, u); } }
if (PROJ_ON && typeof BASE_STATS !== 'undefined' && BASE_STATS.scope === undefined) BASE_STATS.scope = 0;

const projects = !PROJ_ON ? null : (() => {
  const stage = () => (typeof ST !== 'undefined' && ST.scope) || 0, K = () => (typeof gkit !== 'undefined' ? gkit : null);
  const stoneA = '#9a8f98', stoneB = '#ddd4cd', dark = C('#3d3346'), wood = C('#8d583f'), woodD = C('#6d4440'), brass = C('#d9a441'), brassD = C('#a9772e'), cream = C('#f1e6d2'), copper = C('#b9683f'), glass = C('#cfe9ff'), iron = C('#9aa3b5');
  const R = 3.1, H = 7.6; // wall radius and wall height above the floor

  /* laid stones: single blocks standing a little proud of the wall in four tones, thicker toward the foot, clear of door, windows and buttresses */
  const WIN = [[2.2, 3.2], [3.6, 3.2], [5, 3.2], [1.3, 5.8], [2.9, 5.8], [4.3, 5.8], [5.6, 5.8]], wallR = y => R + .32 * (1 - (y - .4) / H), adiff = (a, b) => Math.abs(((a - b + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI);
  const stones = (() => { const out = [], tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d8cabb']; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 15; row++) { const y = .72 + row * .435; if (y > H - 1.45) break; let a = row % 2 * .14; while (a < 6.2) { const w = .5 + rnd() * .42, da = w / (R + .2); const m = a + da / 2, keep = rnd() < .62 - row * .018; a += da + .035;
      if (!keep || [2.2, 4.5, 6.8].some(b => Math.abs(y - b) < .24) || adiff(m, 0) < .46 && y < 3.9 || WIN.some(([wa, wy]) => adiff(m, wa) < .22 && Math.abs(y - wy) < 1.05) || y < 4.7 && [0, 1, 2, 3, 4, 5].some(i => adiff(m, i * 1.0472 + .52) < .24)) continue;
      out.push(paint(move(new T.BoxGeometry(w, .37, .14), Math.sin(m) * (wallR(y) - .015), y, Math.cos(m) * (wallR(y) - .015), 0, m), C(tone[Math.floor(rnd() * 4)]))); } } return out; })();
  /* a vine up one side of the door: stem and leaves */
  const vine = (() => { const out = []; for (let i = 0; i < 16; i++) { const y = .3 + i * .3, a = .88 + Math.sin(i * .7) * .06, r = wallR(y) + .1; out.push(paint(move(CYL(.03, .035, .36, 5), Math.sin(a) * r, y, Math.cos(a) * r, 0, 0, Math.cos(i * .7) * .3), C('#5a4a34'))); for (const s of [-1, 1]) if (i > 0) out.push(paint(move(new T.OctahedronGeometry(.17 - i * .003), Math.sin(a + s * .07) * (r + .05), y + s * .08, Math.cos(a + s * .07) * (r + .05), s * .5, a, s * .7, 1, .55, .45), C(i % 3 ? '#3f9a6b' : '#5cb87a'))); } return out; })();
  /* --- the round house: a sunk footing, a battered wall with a door and three slit windows, a coping and a roller ring --- */
  const houseGeo = merge([
    paint(move(rough(CYL(R + .72, R + .9, 3.2, 20), .03, 1.3, 7), 0, -1.2, 0), grad('#6d6470', '#a59ca0', -2.8, .4)),
    paint(move(CYL(R, R + .32, H, 28, 6, true), 0, H / 2 + .4, 0), grad(stoneA, stoneB, .4, H + 1.5)),
    paint(move(CYL(R - .28, R - .28, H, 28, 1, true), 0, H / 2 + .4, 0, 0, 0, 0, -1, 1, 1), C('#5b4a63')),
    paint(move(TOR(R + .06, .16, 8, 32), 0, H + .4, 0, Math.PI / 2), C('#d8d0cc')),
    paint(move(TOR(R - .12, .09, 8, 32), 0, H + .62, 0, Math.PI / 2), iron),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => paint(move(CYL(.1, .1, .16, 8), Math.sin(i * .7854) * (R - .12), H + .62, Math.cos(i * .7854) * (R - .12), 0, i * .7854, 1.5708), brass, .15)),
    /* courses: two thin bands so the wall reads as laid stone */
    paint(move(TOR(R + .24, .05, 6, 32), 0, 2.2, 0, Math.PI / 2), C('#6d6470')), paint(move(TOR(R + .17, .05, 6, 32), 0, 4.5, 0, Math.PI / 2), C('#6d6470')), paint(move(TOR(R + .1, .05, 6, 32), 0, 6.8, 0, Math.PI / 2), C('#6d6470')),
    /* door on +z: frame, leaf, ring handle, three steps */
    paint(move(new T.BoxGeometry(1.5, 2.5, .5), 0, 1.65, R + .08), C('#d8d0cc')), paint(move(new T.BoxGeometry(1.1, 2.2, .52), 0, 1.5, R + .1), woodD), paint(move(new T.BoxGeometry(.05, 2.2, .54), 0, 1.5, R + .1), C('#4a2f30')),
    paint(move(TOR(.1, .025, 6, 12), .3, 1.5, R + .38), brass, .2), paint(move(new T.CylinderGeometry(.75, .75, .5, 16, 1, false, Math.PI / 2, Math.PI), 0, 2.88, R + .08, Math.PI / 2), C('#d8d0cc')),
    ...[0, 1, 2].map(i => paint(move(new T.BoxGeometry(2 + i * .5, .2, .5), 0, .3 - i * .2, R + .5 + i * .45), C('#a59ca0'))),
    /* slit windows with a warm pane, by shape as well: tall and narrow, with a sill */
    ...[[2.2, 3.2], [3.6, 3.2], [5, 3.2], [1.3, 5.8], [2.9, 5.8], [4.3, 5.8], [5.6, 5.8]].flatMap(([a, wy]) => [paint(move(new T.BoxGeometry(.52, 1.4, .3), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.36, 1.2, .32), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), C('#ffb84d'), 1.25), paint(move(new T.BoxGeometry(.05, 1.2, .36), Math.sin(a) * (R + .1), wy, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.36, .05, .36), Math.sin(a) * (R + .1), wy + .15, Math.cos(a) * (R + .1), 0, a), dark), paint(move(new T.BoxGeometry(.86, .16, .42), Math.sin(a) * (R + .14), wy + .78, Math.cos(a) * (R + .14), 0, a), C('#e4dcd6')), paint(move(new T.BoxGeometry(.8, .1, .4), Math.sin(a) * (R + .16), wy - .7, Math.cos(a) * (R + .16), 0, a), C('#d8d0cc'))]),
    /* buttresses, laid-stone joints, and a gallery with a rail under the dome */
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .52; return paint(move(new T.BoxGeometry(.7, 4.6, .9), Math.sin(a) * (R + .42), 2.1, Math.cos(a) * (R + .42), -.1, a), grad(stoneA, stoneB, -.5, 5)); }),
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .52; return paint(move(new T.BoxGeometry(.84, .16, 1), Math.sin(a) * (R + .3), 4.45, Math.cos(a) * (R + .3), -.1, a), C('#e4dcd6')); }),
    paint(move(CYL(R + 1.05, R + .75, .16, 28), 0, H - .75, 0), C('#b9b0b4')), paint(move(CYL(R + .8, R + .2, .5, 28), 0, H - 1.08, 0), grad(stoneA, stoneB, H - 1.4, H - .8)),
    paint(move(TOR(R + .98, .045, 6, 36), 0, H + .1, 0, Math.PI / 2), brassD), paint(move(TOR(R + .98, .03, 6, 36), 0, H - .3, 0, Math.PI / 2), brassD),
    ...Array.from({ length: 18 }, (_, i) => paint(move(CYL(.035, .035, .85, 5), Math.sin(i * .349) * (R + .98), H - .3, Math.cos(i * .349) * (R + .98)), brassD)),
    ...stones, ...vine,
    /* the entrance: strap hinges, two lanterns on brackets, a round light over the door */
    ...[.9, 2.1].map(y => paint(move(new T.BoxGeometry(.8, .09, .04), -.12, y, R + .38), iron)),
    ...[-1, 1].flatMap(s => [paint(move(new T.BoxGeometry(.05, .05, .5), s * 1.02, 2.75, R + .3), dark), paint(move(CYL(.11, .13, .26, 6), s * 1.02, 2.55, R + .5), C('#ffc05a'), 1.5), paint(move(new T.ConeGeometry(.17, .14, 6), s * 1.02, 2.76, R + .5), dark), paint(move(CYL(.13, .13, .04, 6), s * 1.02, 2.4, R + .5), dark)]),
    paint(move(CYL(.3, .3, .54, 18), 0, 3.12, R + .09, Math.PI / 2), C('#ffb84d'), 1.1), paint(move(TOR(.32, .05, 6, 18), 0, 3.12, R + .36), brass, .15),
    /* a brass plate by the door */
    paint(move(new T.BoxGeometry(.4, .28, .04), 1.15, 1.9, R + .2, 0, .25), brass, .2),
  ]);
  /* --- scaffold: poles, two walkways and a ladder; stands until the dome is on --- */
  const scafGeo = merge([
    ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * 1.047 + .5, x = Math.sin(a) * (R + 1.2), z = Math.cos(a) * (R + 1.2); return [paint(move(CYL(.06, .08, H + 2.2, 6), x, (H + 2.2) / 2 - .4, z, 0, 0, Math.sin(i) * .03), wood)]; }),
    ...[2.4, 4.6, 6.8].flatMap(y => [0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047 + .5 + .5236; return paint(move(new T.BoxGeometry(2 * (R + 1.2) * .54, .07, .6), Math.sin(a) * (R + 1.02), y, Math.cos(a) * (R + 1.02), 0, a), i % 2 ? wood : woodD); })),
    paint(move(new T.BoxGeometry(.06, 7, .06), R + 1.62, 3.3, -.3, 0, 0, .09), woodD), paint(move(new T.BoxGeometry(.06, 7, .06), R + 1.62, 3.3, .3, 0, 0, .09), woodD),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => paint(move(new T.BoxGeometry(.05, .05, .6), R + 1.34 + i * .045, .4 + i * .5, 0), wood)),
    /* a hoist arm with a block of stone on a rope */
    paint(move(new T.BoxGeometry(.1, .1, 2.6), 0, H + 1.6, R + .6), woodD), paint(move(CYL(.015, .015, 2.4, 4), 0, H + .4, R + 1.7), cream), paint(move(new T.BoxGeometry(.5, .4, .5), 0, H - 1, R + 1.7, 0, .4), C('#b9b0b4')),
  ]);
  /* --- the dome: ribbed shell with a slot on +z, an inner skin so it is never see-through, a finial --- */
  const SLOT = .46, DR = R + .12;
  const domeGeo = merge([
    paint(move(new T.SphereGeometry(DR, 30, 12, Math.PI / 2 + SLOT / 2, Math.PI * 2 - SLOT, 0, Math.PI / 2), 0, 0, 0), grad('#d9cdb8', '#f6eedd', 0, DR)),
    paint(move(new T.SphereGeometry(DR - .08, 30, 12, Math.PI / 2 + SLOT / 2, Math.PI * 2 - SLOT, 0, Math.PI / 2), 0, 0, 0, 0, 0, 0, -1, 1, 1), C('#4a3d52')),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = SLOT / 2 + .12 + i * (Math.PI * 2 - SLOT - .24) / 8; return paint(move(new T.TorusGeometry(DR + .02, .06, 6, 16, Math.PI / 2), 0, 0, 0, 0, a - Math.PI / 2, 0), copper); }),
    paint(move(TOR(DR + .03, .13, 8, 36), 0, .06, 0, Math.PI / 2), copper), paint(move(TOR(DR * .5, .05, 6, 28), 0, DR * .868, 0, Math.PI / 2), copper),
    /* slot cheeks: two brass rails up either side of the opening */
    ...[-1, 1].map(s => paint(move(new T.TorusGeometry(DR + .03, .07, 6, 16, Math.PI / 2 - .12), 0, 0, 0, 0, -Math.PI / 2 + s * (SLOT / 2 + .03), 0), brass, .12)),
    paint(move(CYL(.07, .1, .9, 8), 0, DR + .3, -.5), brass, .15), paint(move(ICO(.17, 1), 0, DR + .85, -.5), brass, .25),
    /* a small weather arrow on the finial, a shape and not a colour */
    paint(move(new T.BoxGeometry(.9, .04, .04), 0, DR + .55, -.5), brassD), paint(move(new T.ConeGeometry(.1, .25, 4), .5, DR + .55, -.5, 0, 0, -1.5708), brassD),
  ]);
  /* --- the long glass: tube along +z, pivot at the origin --- */
  const tubeGeo = merge([
    paint(move(CYL(.34, .42, 4.6, 18), 0, 0, .9, Math.PI / 2), grad('#c9973a', '#e6b855', -.4, .4)),
    paint(move(CYL(.5, .5, .5, 18), 0, 0, 3.2, Math.PI / 2), brassD), paint(move(CYL(.44, .44, .06, 18), 0, 0, 3.47, Math.PI / 2), glass, .35),
    ...[-.9, .4, 1.9].map(z => paint(move(TOR(.43 - (z + 1) * .012, .045, 6, 20), 0, 0, z), copper)),
    paint(move(CYL(.2, .26, .7, 12), 0, 0, -1.7, Math.PI / 2), dark), paint(move(CYL(.13, .13, .08, 12), 0, 0, -2.06, Math.PI / 2), glass, .25),
    /* finder scope and focus wheel */
    paint(move(CYL(.07, .09, 1.5, 10), .3, .42, .3, Math.PI / 2), brassD), paint(move(CYL(.16, .16, .08, 12), -.48, 0, -.9, 0, 0, Math.PI / 2), copper), paint(move(TOR(.16, .03, 6, 14), -.52, 0, -.9, 0, Math.PI / 2), brass, .1),
    /* trunnions */
    paint(move(CYL(.12, .12, 1.5, 10), 0, 0, 0, 0, 0, Math.PI / 2), iron),
  ]);
  /* the fork the glass sits in turns with the dome, so it is part of a small fourth piece merged into the tube's parent */
  const forkGeo = merge([paint(move(new T.BoxGeometry(.16, 1.7, .3), -.7, -.85, 0), iron), paint(move(new T.BoxGeometry(.16, 1.7, .3), .7, -.85, 0), iron), paint(move(CYL(.5, .7, .5, 14), 0, -1.9, 0), dark), paint(move(new T.BoxGeometry(1.56, .16, .3), 0, -1.65, 0), iron)]);
  /* --- the sky mark: three diamonds on a hair line --- */
  const markGeo = (() => { const sh = [0, 1, 2].map(i => { const w = .62 - i * .12, h = .95 - i * .16, y = i * 1.75; return [w, h, y]; }), tri = (w, h, y, z) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, y + h, z, -w, y, z, w, y, z, -w, y, z, 0, y - h, z, w, y, z], 3)); g.computeVertexNormals(); return g; };
    return merge([...sh.map(([w, h, y]) => paint(tri(w + .17, h + .24, y, 0), C('#2a1c38'))), ...sh.map(([w, h, y]) => paint(tri(w, h, y, .02), C('#fff3cf')))]); })();

  const G = new T.Group(), mk = geo => { const m = new T.Mesh(geo, MAT.prop); m.castShadow = true; m.receiveShadow = true; m.visible = false; return m; };
  const mHouse = mk(houseGeo), mScaf = mk(scafGeo), domeG = new T.Group(), mDome = mk(domeGeo), pivot = new T.Group(), mTube = mk(tubeGeo), mFork = mk(forkGeo), mMark = new T.Mesh(markGeo, new T.MeshBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, fog: false, transparent: true, side: T.DoubleSide }));
  pivot.add(mTube); domeG.add(mDome); domeG.position.y = H + .6; G.add(mHouse, mScaf, domeG); G.visible = false; scene.add(G);
  /* the fork is merged with the house side of things by parenting to the dome group but not the pivot */
  mFork.position.y = PROJ.eye - (H + .6); pivot.position.y = PROJ.eye - (H + .6); domeG.add(mFork, pivot); mMark.visible = false; mMark.renderOrder = 50; mMark.frustumCulled = false; scene.add(mMark);
  const at = { x: 0, y: 0, z: 0, yaw: 0, ok: false }, col = { x: 0, z: 0, r: R + .5, top: 0 }; let colOn = false;
  const solid = v => { if (v === colOn) return; colOn = v; if (v) colliders.push(col); else { const i = colliders.indexOf(col); if (i >= 0) colliders.splice(i, 1); } };

  function find() {
    const Rr = PROJ.R, cand = [...PROJ.spots]; for (let r = 23; r >= 12; r -= 2) for (let i = 0; i < 24; i++) cand.push([Math.sin(i * .2618 + 3.6) * r, Math.cos(i * .2618 + 3.6) * r]);
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; let lo = y, hi = y, bad = false;
      for (let i = 0; i < 12; i++) { const h = main.at(x + Math.sin(i * .5236) * Rr, z + Math.cos(i * .5236) * Rr); if (h < -100) { bad = true; break; } lo = Math.min(lo, h); hi = Math.max(hi, h); } if (bad || hi - lo > 1.7) continue;
      if (colliders.some(c => c !== col && Math.hypot(c.x - x, c.z - z) < c.r + Rr + .8) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < Rr + 1.2) || stations.some(s => s.id !== 'scope' && Math.hypot(s.x - x, s.z - z) < (s.r || 2) + Rr + .4) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + Rr + 2 || streamDist(x, z) < Rr + 2))) continue;
      Object.assign(at, { x, z, y: lo + .15, ok: true }); break; }
    if (!at.ok) { const [lx, lz] = PROJ.spots[0]; Object.assign(at, { x: main.x + lx, z: main.z + lz, y: main.at(main.x + lx, main.z + lz), ok: true }); }
    /* the door looks toward the cabin, turned just enough that no tree stands in front of it */
    { const h = Math.atan2(HOME.x + main.x - at.x, HOME.z + main.z - at.z); at.yaw = h; for (let k = 0; k < 17; k++) { const a = h + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2, gx = at.x + Math.sin(a) * 6, gz = at.z + Math.cos(a) * 6, gy = main.at(gx, gz);
        if (gy < -100 || Math.abs(gy - at.y) > 2 || canopies.some(c => { const d = Math.hypot(c.x - at.x, c.z - at.z); return d < 14 && adiff(Math.atan2(c.x - at.x, c.z - at.z), a) < Math.asin(Math.min(1, (c.r * .8 + .6) / d)); })) continue; at.yaw = a; break; } } } /* where it stands; the builders' plot asks for it on the title screen too */
  function place() { find(); G.position.set(at.x, at.y, at.z); G.rotation.y = at.yaw; Object.assign(col, { x: at.x, z: at.z, top: at.y + H + 4 });
    stations.push({ id: 'scope', name: 'Observatory', x: at.x + Math.sin(at.yaw) * (R + 1.6), z: at.z + Math.cos(at.yaw) * (R + 1.6), y: at.y, r: 2.2, hidden: () => stage() < 1,
      prompt: () => stage() >= 3 ? 'Look through the long glass' : stage() === 2 ? 'Observatory: the dome is on. It wants its glass' : 'Observatory: the round house stands. It wants a dome',
      use: () => { if (stage() >= 3) enter(); else toast(stage() === 2 ? 'The dome turns on its rollers above you, and there is a fork in the middle of the floor waiting for something long. The last part is under Great works at the workbench.' : 'Bare stone, open to the sky, and a ring of rollers around the top of the wall. The next part is under Great works at the workbench.', 7000); } });
  }

  /* ---------- looking through the glass ----------
     Home is the lowest island, so a straight line of sight only ever shows the underside of the others. The glass instead
     brings one island close: the view hangs above and beside it and he walks it round. Left and right step through the
     islands of one sky, up and down change sky. Only skies he has stood in are offered. */
  const view = { on: false, yaw: .8, pit: .55, zoom: .35, el: null, cap: '', isle: null, capT: 0, fov0: 50, list: [], si: 0, ii: 0, f: V3(), d: 40, snap: true }, eye = V3(), qv = V3();
  const store = () => S.proj || (S.proj = { mark: '' });
  const SKY = [['main', 'Home', null], ['east', 'Home', null], ['spire', 'Home', null], ['reef', 'The canyon reefs', 'reef'], ['belt', 'The storm belt', 'belt'], ['crest', 'The crystal heights', 'crest'], ['frost', 'The frost crown', 'frost'], ['ruin', 'The sunken ruins', 'ruin'], ['ember', 'Ember drift', 'ember'], ['quiet', 'The quiet sky', 'quiet']];
  /* which islands he has stood on: the roads keep it in S.seen, this file keeps it for the rest from now on; nothing he has not reached is ever offered or hinted at */
  const been = id => { if (store().been && store().been[id]) return true; if (S.seen[id]) return true; if (/^(main|east|spire|reef\d|belt\d|crest\d|frost1|ruin1|ember1|quiet1)$/.test(id)) return true; return (id === 'frost3' && !!S.seen.c6) || (id === 'frost4' && !!S.seen.c7) || (id === 'frost5' && !!S.seen.c8); };
  function build() { const by = new Map(); for (const id in ISLES) { const I = ISLES[id], sk = SKY.find(k => id.startsWith(k[0])); if (!sk || (sk[2] && !S.stats[sk[2]]) || (I.group && I.group.visible === false) || !been(id)) continue; if (!by.has(sk[1])) by.set(sk[1], []); by.get(sk[1]).push(id); }
    view.list = [...by.entries()].map(([name, ids]) => ({ name, ids: ids.map(id => [id, nodes.some(n => n.isle === id && !n.d.dig && n.d.regrow < 1e8 && nodeOpen(n)) ? 0 : 1, ISLES[id].y]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]) })); }
  const cur = () => { const L = view.list[view.si]; return L ? L.ids[view.ii] : null; };
  function ui() { if (view.el) return view.el; const e = document.createElement('div'); e.id = 'scopehud'; e.style.cssText = 'position:fixed;inset:0;pointer-events:none;display:none;z-index:6;font:600 16px/1.4 system-ui,sans-serif;color:#fff6e0';
    e.innerHTML = '<svg viewBox="-50 -50 100 100" style="position:absolute;left:50%;top:46%;width:86vmin;height:86vmin;transform:translate(-50%,-50%)"><circle r="49" fill="none" stroke="#fff6e0" stroke-width=".25" opacity=".8"/><path d="M-49 0h-3M49 0h3M0 -49v-3M0 49v3" stroke="#fff6e0" stroke-width=".4" fill="none"/></svg><div id="scopecap" style="position:absolute;left:50%;top:5%;transform:translateX(-50%);text-align:center;background:#241a2ee6;border-radius:14px;padding:10px 22px;max-width:70vw"></div><div id="scopehelp" style="position:absolute;left:50%;bottom:5%;transform:translateX(-50%);text-align:center;font-weight:500;font-size:14px;background:#241a2ecc;border-radius:10px;padding:7px 16px;white-space:nowrap"></div>';
    const st = document.createElement('style'); st.textContent = 'body.scope #ui > *:not(#toast):not(#panel){visibility:hidden}body.scope #hud,body.scope #prompt,body.scope #goal,body.scope #guide{visibility:hidden}'; document.head.appendChild(st);
    document.body.appendChild(e); return view.el = e; }
  function enter() { if (view.on || state.panel) return; build(); if (!view.list.length) return; view.on = true; state.panel = 'scope'; document.body.classList.add('scope'); const m = store().mark; view.si = Math.min(view.si, view.list.length - 1); view.ii = Math.min(view.ii, view.list[view.si].ids.length - 1);
    if (m) view.list.forEach((L, a) => { const b = L.ids.indexOf(m); if (b >= 0) { view.si = a; view.ii = b; } }); else if (view.si === 0 && view.ii === 0 && view.list.length > 1) { view.si = view.list.length - 1; view.ii = 0; }
    side(); view.snap = true; view.fov0 = camera.fov; ui().style.display = 'block'; view.capT = 0; view.cap = '';
    document.getElementById('scopehelp').textContent = state.pad ? 'Left stick: next island, next sky · Right stick: walk round · RT / LT: closer / wider · A: sky mark · B: step back' : 'Arrows: next island, next sky · Q / E: walk round · W / S: closer / wider · Enter: sky mark · Esc: step back';
    sfx('ui'); if (!S.seen.projScope) { S.seen.projScope = 1; Save.dirty = true; toast('Every island you have climbed to, brought close. Set the sky mark on one and you will see it from anywhere.', 7000); } }
  function leave() { if (!view.on) return; view.on = false; if (state.panel === 'scope') state.panel = null; document.body.classList.remove('scope'); ui().style.display = 'none'; camera.fov = view.fov0; camera.updateProjectionMatrix(); sfx('ui'); }
  /* the menu system sees the panel name 'scope': it must draw nothing for it, and its buttons are ours */
  const wrapUI = () => { const o = UI.open.bind(UI), c = UI.close.bind(UI), r = UI.render.bind(UI), i = UI.input.bind(UI);
    UI.close = function () { if (view.on) return leave(); return c(); }; UI.render = function () { if (state.panel === 'scope') return; return r(); };
    UI.open = function (k) { if (view.on) leave(); return o(k); };
    UI.input = function (inp) { if (!view.on) return i(inp); const L = view.list[view.si]; if (inp.b) return leave(); if (inp.a) return setMark();
      if (inp.left || inp.right) { view.ii = (view.ii + (inp.right ? 1 : L.ids.length - 1)) % L.ids.length; sfx('ui'); view.cap = ''; side(); }
      if (inp.up || inp.down) { const n = clamp(view.si + (inp.up ? 1 : -1), 0, view.list.length - 1); if (n !== view.si) { view.si = n; view.ii = 0; sfx('ui'); view.cap = ''; side(); } } }; };
  /* come at each island from its clearest side, so a neighbour does not fill the glass */
  function side() { const id = cur(), I = ISLES[id]; if (!I) return; const d = (I.R || 8) * 2.4 + 18, cp = Math.cos(view.pit), y = I.y + Math.sin(view.pit) * d; let best = -1, by = view.yaw;
    for (let k = 0; k < 12; k++) { const a = view.yaw + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * .5236; let clear = 1e9; for (const f of [.45, .75, 1]) { const x = I.x + Math.sin(a) * cp * d * f, z = I.z + Math.cos(a) * cp * d * f, yy = I.y + (y - I.y) * f; for (const o in ISLES) { if (o === id) continue; const O = ISLES[o]; clear = Math.min(clear, Math.hypot(O.x - x, (O.y + 3 - yy) * .8, O.z - z) - (O.R || 8)); } } clear = Math.min(clear, 16) - k * .15; if (clear > best) { best = clear; by = a; } }
    view.yaw = by; }
  function caption() { const id = cur(); view.isle = id; if (!id) return; const L = view.list[view.si], kinds = {}; let up = 0, all = 0;
    for (const n of nodes) if (n.isle === id && !n.d.dig && n.d.regrow < 1e8 && nodeOpen(n)) { all++; if (n.alive) { up++; const nm = ITEMS[n.d.item] ? ITEMS[n.d.item].name : n.d.name; kinds[nm] = (kinds[nm] || 0) + 1; } }
    const t = `<b style="font-size:19px">${L.name}</b> <span style="opacity:.8;font-weight:500">island ${view.ii + 1} of ${L.ids.length}</span>` + (all ? `<br>${up} of ${all} rocks standing` + (up ? `<span style="font-weight:500">: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(', ')}</span>` : '') : '<br><span style="font-weight:500">No rocks here</span>') + (store().mark === id ? '<br>◆ Your sky mark is here' : '');
    if (t !== view.cap) { view.cap = t; document.getElementById('scopecap').innerHTML = t; } }
  function setMark() { const id = cur(); if (!id) return; const st = store(); st.mark = st.mark === id ? '' : id; Save.dirty = true; sfx('ding', 1.5, .6); view.cap = ''; toast(st.mark ? 'Sky mark set. Three diamonds stand over it now, wherever you are.' : 'Sky mark taken down.', 3600); }

  let inited = false, domeYaw = 0, tubePit = .5, beenT = 0, lastS = -1;
  tick.push((t, dt) => {
    if (!S || !playing()) return; if (!inited) { inited = true; place(); wrapUI(); wrapCam(); }
    const s = stage(); if (s !== lastS) { if (lastS >= 0 && s > lastS) { sfx(s >= 3 ? 'project' : 'stage', s >= 3 ? 1 : 1 + s * .06); /* a part has just gone up: dust round its foot and brass sparks where the new piece sits */
        const k = K(); if (k) { for (let i = 0; i < 10; i++) { const a = i * .628; k.burst(at.x + Math.sin(a) * (R + 1.2), at.y + .5, at.z + Math.cos(a) * (R + 1.2), cream, 4, 1.8, .09, 1.1); } k.burst(at.x, at.y + (s === 1 ? H : H + 4), at.z, brass, 26, 4, .08, 1.6); } } lastS = s; }
    if (G.visible !== s > 0) { G.visible = s > 0; solid(s > 0); } if (mHouse.visible !== s > 0) mHouse.visible = s > 0;
    mScaf.visible = s === 1; mDome.visible = mFork.visible = s >= 2; mTube.visible = s >= 3;
    if ((beenT -= dt) <= 0) { beenT = 1; if (hero.grounded && !state.falling) for (const id in ISLES) { const I = ISLES[id]; if (Math.hypot(I.x - hero.pos.x, I.z - hero.pos.z) < (I.R || 8) && Math.abs(hero.pos.y - I.y) < 12) { const st = store(); if (!st.been) st.been = {}; if (!st.been[id]) { st.been[id] = 1; Save.dirty = true; } break; } } }
    /* the sky mark */
    const mid = S.proj && S.proj.mark, I = mid && ISLES[mid]; mMark.visible = !!I && s >= 3;
    if (mMark.visible) { const top = I.y + (view.on ? 9 : 14); if (!view.on && Math.hypot(I.x - hero.pos.x, I.z - hero.pos.z) < (I.R || 8) + 6 && Math.abs(hero.pos.y - I.y) < 14) mMark.visible = false; /* he is there */
      mMark.position.set(I.x, top + Math.sin(t * 1.3) * .5, I.z); mMark.scale.setScalar(clamp(mMark.position.distanceTo(camera.position) / 46, .8, 14)); mMark.quaternion.copy(camera.quaternion); }
    if (!s) return;
    if (view.on) {
      if (state.panel !== 'scope' || state.falling) { leave(); return; }
      let ax = 0, ay = 0, zin = 0; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.buttons.length >= 10) { const dz = v => Math.abs(v) < .18 ? 0 : v; ax = dz(p.axes[2] || 0); ay = dz(p.axes[3] || 0); zin = (p.buttons[7] ? p.buttons[7].value : 0) - (p.buttons[6] ? p.buttons[6].value : 0); break; } } catch { }
      if (typeof keys !== 'undefined') { ax += (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0); zin += (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0); }
      const inv = S.settings && S.settings.invertY ? -1 : 1; view.zoom = clamp(view.zoom + zin * dt * .8); view.yaw -= clamp(ax, -1, 1) * PROJ.turn * dt; view.pit = clamp(view.pit + clamp(ay, -1, 1) * dt * .8 * inv, PROJ.pitch[0], PROJ.pitch[1]);
      const I = ISLES[cur()]; if (I) { const wd = lerp((I.R || 8) * 3.1 + 26, (I.R || 8) * 1.4 + 9, view.zoom), k = view.snap ? 1 : 1 - Math.exp(-4.5 * dt); view.snap = false; { const h = I.at ? I.at(I.x, I.z) : I.y; qv.set(I.x, (h > -500 ? h : I.y) - (I.R || 8) * .1, I.z); } view.f.lerp(qv, k); view.d = lerp(view.d, wd, k); }
      if ((view.capT -= dt) <= 0) { view.capT = .25; caption(); }
    }
    /* the dome follows the glass while he looks, the sun otherwise; the glass tips to match */
    const tI = view.on && ISLES[cur()], wantYaw = tI ? Math.atan2(tI.x - at.x, tI.z - at.z) - at.yaw : (typeof S.clock === 'number' ? S.clock * 6.283 : t * .02) - at.yaw, wantPit = tI ? clamp(Math.atan2(tI.y - at.y - PROJ.eye, Math.hypot(tI.x - at.x, tI.z - at.z)), 0, 1.35) : .55;
    let dy = ((wantYaw - domeYaw + Math.PI) % 6.283 + 6.283) % 6.283 - Math.PI; domeYaw += dy * (1 - Math.exp(-(view.on ? 3 : .6) * dt)); tubePit += (wantPit - tubePit) * (1 - Math.exp(-5 * dt));
    domeG.rotation.y = domeYaw; pivot.rotation.x = -tubePit;
  });
  /* the view itself is set after the game has placed its own camera */
  const late = () => { if (!view.on) return; const cp = Math.cos(view.pit); eye.set(view.f.x + Math.sin(view.yaw) * cp * view.d, view.f.y + Math.sin(view.pit) * view.d, view.f.z + Math.cos(view.yaw) * cp * view.d); camera.position.copy(eye); camera.lookAt(view.f); if (Math.abs(camera.fov - PROJ.fov) > .01) { camera.fov = PROJ.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true); };
  /* set right after the game's own camera, so what is skipped for being far away is judged from the glass and not from home; and the picture is drawn every frame, unlike behind a menu */
  const wrapCam = () => { const m0 = moveCamera; moveCamera = function (dt, t) { m0(dt, t); if (view.on) { late(); if (typeof menuF !== 'undefined') menuF = -1; } }; };

  /* catalog pictures: the whole thing as it will stand after that part */
  function preview(n) { const g = new T.Group(), add = geo => { const m = new T.Mesh(geo, MAT.prop); g.add(m); return m; }; add(houseGeo); if (n === 1) add(scafGeo); if (n >= 2) { const d = add(domeGeo); d.position.y = H + .6; d.rotation.y = .5; } if (n >= 3) { const tb = add(tubeGeo); tb.position.y = PROJ.eye; tb.rotation.set(-.6, .5, 0, 'YXZ'); } g.scale.setScalar(.2); return [g, 1.1, .5]; }
  return { preview, tris: () => [mHouse, mScaf, mDome, mFork, mTube, mMark].map(m => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3), at, find, view, enter, leave, stage, store, get mark() { return S.proj && S.proj.mark; } };
})();
/* ---------- THE BUILDERS' PLOT (switch HELD.plot) ----------
   Until its first part is built, the next home project is pegged out where it will stand: pegs and rope in its outline, a first course
   of stone, sheer legs with a pennant to be seen by from the cabin door, a sign with a drawing of the finished shape, and pallets that fill
   with the bars it asks for as he comes to own them (each metal in its own shape, shown and never taken) and a strongbox with the coin.
   X there opens Great works on that part. One project at a time: the one after it gets its plot when this one is finished.
   One merged mesh of about 5,000 triangles in MAT.prop, no new shader. A bar that is not there yet is folded to a point, so nothing is made
   again in play. Writes nothing to the save. */
const homePlot = !(PROJ_ON && window.HELD && window.HELD.plot) ? null : (() => {
  const wood = C('#8d583f'), woodD = C('#6d4440'), woodL = C('#b98a5c'), rope = C('#e9d8b4'), cream = C('#f3e8d2'), ink = C('#3a3450'), iron = C('#8b93a6'), brass = C('#d9a441'), TAU = Math.PI * 2;
  const cyl = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n, 1);
  /* a block with its edges taken off */
  const block = (w, h, d, c = .05, low = false) => { const P = [], X = w / 2, Y = h / 2, Z = d / 2, p = (k, x, y, z) => [x * (k === 0 ? X : X - c), y * (k === 1 ? Y : Y - c), z * (k === 2 ? Z : Z - c)], tri = (a, b, e) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * (a[0] + b[0] + e[0]) + n[1] * (a[1] + b[1] + e[1]) + n[2] * (a[2] + b[2] + e[2]) < 0) P.push(...a, ...e, ...b); else P.push(...a, ...b, ...e); }, quad = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); }, s = [-1, 1];
    for (const x of s) quad(p(0, x, -1, -1), p(0, x, 1, -1), p(0, x, 1, 1), p(0, x, -1, 1)); for (const y of low ? [1] : s) quad(p(1, -1, y, -1), p(1, 1, y, -1), p(1, 1, y, 1), p(1, -1, y, 1)); for (const z of s) quad(p(2, -1, -1, z), p(2, 1, -1, z), p(2, 1, 1, z), p(2, -1, 1, z));
    for (const a of s) for (const b of s) { if (!low || b > 0) quad(p(0, a, b, -1), p(0, a, b, 1), p(1, a, b, 1), p(1, a, b, -1)); quad(p(0, a, -1, b), p(0, a, 1, b), p(2, a, 1, b), p(2, a, -1, b)); if (!low || a > 0) quad(p(1, -1, a, b), p(1, 1, a, b), p(2, 1, a, b), p(2, -1, a, b)); if (!low || b > 0) for (const e of s) tri(p(0, a, b, e), p(1, a, b, e), p(2, a, b, e)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const beam = (a, b, r0, r1, col, n = 7) => { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = cyl(r1, r0, d.length(), n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); return paint(move(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), col); };
  /* the drawings on the sign: strokes [x0, y0, x1, y1] on a sheet 1.5 wide and 1.1 high, y up from its foot */
  const arc = (x, y, r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r]; });
  const DRAW = {
    observatory: [[-.62, .08, .62, .08], [-.34, .08, -.3, .6], [.34, .08, .3, .6], [-.38, .6, .38, .6], ...arc(0, .6, .33, 0, Math.PI, 8), [-.08, .08, -.08, .3], [.08, .08, .08, .3], ...arc(0, .3, .08, 0, Math.PI, 3), [.1, .72, .5, 1], [.05, .79, .45, 1.07], [.5, 1, .45, 1.07], [-.2, .38, -.2, .5], [.2, .38, .2, .5]],
    organ: [[-.66, .08, .66, .08], [-.6, .18, .6, .18], ...[-.52, -.4, -.28, -.16, .16, .28, .4, .52].flatMap(x => { const h = .3 + Math.abs(x) * 1.25; return [[x - .045, .18, x - .045, h], [x + .045, .18, x + .045, h], [x - .045, h, x + .045, h]]; }), [-.1, .18, -.1, .42], [.1, .18, .1, .42], [-.1, .42, .1, .42]],
    mill: [[-.62, .08, .62, .08], [-.24, .08, -.15, .68], [.24, .08, .15, .68], [-.17, .68, 0, .86], [.17, .68, 0, .86], [-.07, .08, -.07, .28], [.07, .08, .07, .28], [-.07, .28, .07, .28], [-.36, .32, .36, 1.04], [-.36, 1.04, .36, .32], [-.36, .32, -.27, .23], [.36, 1.04, .27, 1.1], [-.36, 1.04, -.44, .95], [.36, .32, .44, .41]],
  };
  /* what each plot is: whose, where, its outline at angle a from its front, and how far out the front things stand */
  const KIND = {
    observatory: { word: 'observatory', at: () => projects.at, ring: (a, k = 0) => [Math.sin(a) * (3.15 + k), Math.cos(a) * (3.15 + k)], out: 5.5 },
    organ: { word: 'wind organ', at: () => typeof windorgan !== 'undefined' && windorgan ? windorgan.at : null, ring: (a, k = 0) => [Math.sin(a) * (5.1 + k), .15 + Math.cos(a) * (2.75 + k)], out: 5.6 },
    mill: { word: 'old mill', at: () => typeof yearmill !== 'undefined' && yearmill ? yearmill.at : null, ring: (a, k = 0) => [Math.sin(a) * (2.75 + k), Math.cos(a) * (2.75 + k)], out: 5.6 },
  };
  const BARS = 17, COINS = 9, tone = ['#b3a6a6', '#c9bcb4', '#a4979f', '#d3c6bd'].map(q => C(q)), nextOf = p => UPGRADES.find(q => q.id === (p.parts.find(id => !owned(id)) || p.parts[0]));
  function make(p) { const K = KIND[p.id], at = K.at(), u = nextOf(p), later = !!owned(p.parts[0]), c = Math.cos(at.yaw), s = Math.sin(at.yaw), W = (x, z) => [at.x + c * x + s * z, at.z - s * x + c * z], gy = (x, z) => { const h = main.at(...W(x, z)); return h < -100 ? -9 : h - at.y; };
    const marks = [], mark = () => marks.push(P.reduce((n, g) => n + (g.index ? g.index.count : g.attributes.position.count) / 3, 0)), P = [], cols = [], feet = [], fills = [], col = (x, z, r, top) => { const [X, Z] = W(x, z), g = main.at(X, Z); cols.push({ x: X, z: Z, r, y0: g - 1, y1: at.y + top }); }; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    /* a later part of a building that stands: only the sign, the pallets and the strongbox by its door; the pegs, the first stones and the sheer legs are long gone */
    if (later) { mark(); mark(); mark(); } else {
    /* pegs and rope, open at the front */
    const len = Math.abs(K.ring(1.57)[0]) + K.ring(0)[1], NP = Math.min(24, Math.round(len * 1.6)), pegs = []; for (let i = 0; i <= NP; i++) { const a = .34 + (TAU - .68) * i / NP, [x, z] = K.ring(a, .95), g = gy(x, z); if (g > -5) pegs.push([x, g, z, a]); }
    pegs.forEach(([x, g, z, a], i) => { const tx = (rnd() - .5) * .12, tz = (rnd() - .5) * .12; P.push(paint(move(cyl(.055, .03, .95, 5), x, g + .33, z, tz, 0, tx), (v, k) => k.copy(woodD).lerp(woodL, clamp((v.y - g) / .7))), paint(move(new T.ConeGeometry(.075, .1, 5), x, g + .85, z, tz, 0, tx), woodL)); if (i % 3 === 1) P.push(paint(move(new T.BoxGeometry(.02, .26, .15), x + Math.sin(a) * .07, g + .55, z + Math.cos(a) * .07, .1, a + 1.57, .12), cream));
      const q = pegs[i + 1]; if (!q || q[3] - a > .8) return; const cv = new T.CatmullRomCurve3([V3(x, g + .66, z), V3((x + q[0]) / 2, (g + q[1]) / 2 + .5, (z + q[2]) / 2), V3(q[0], q[1] + .66, q[2])]); P.push(paint(new T.TubeGeometry(cv, 4, .024, 3, false), rope)); });
    mark(); /* the first course, level on top however the ground runs, still open at the front and with the next course begun at the back */
    const N = Math.min(42, Math.round(len * 2.5)); let hi = -9; for (let i = 0; i < 24; i++) { const g = gy(...K.ring(i / 24 * TAU)); if (g > -5) hi = Math.max(hi, g); } const top = hi + .34, RH = .4;
    for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, away = Math.min(a, TAU - a); if (away < .3) continue; const [x, z] = K.ring(a), [x1, z1] = K.ring(a - .02), [x2, z2] = K.ring(a + .02), g = gy(x, z); if (g < -5) continue; const w = Math.hypot(x2 - x1, z2 - z1) / .04 * TAU / N, ry = Math.atan2(-(z2 - z1), x2 - x1), rows = Math.min(p.id === 'organ' ? 2 : 9, Math.max(1, Math.ceil((top - g + .1) / RH))), gone = i === 3 || i === N - 6 ? 1 : 0, more = i > N * .4 && i < N * .62 ? 1 : 0;
      for (let r = gone; r < rows + more; r++) { const y = top - RH * (r - more + .5), f = r === rows + more - 1 ? .12 : 0, split = p.id !== 'organ' && (r + i) % 4 === 0, t = tone[Math.floor(rnd() * 4)]; for (const o of split ? [-.25, .25] : [0]) P.push(paint(move(block(w * (split ? .48 : .97), RH * .97, .56 + rnd() * .06, .045, true), x + Math.cos(ry) * o * w, y - f, z - Math.sin(ry) * o * w, 0, ry + (rnd() - .5) * .05), t.clone().multiplyScalar(.94 + rnd() * .1))); }
      col(x, z, .5, top + more * RH - gone * RH); }
    { const [x, z] = K.ring(0), g = gy(x, z); P.push(paint(move(block(1.5, .3, .8, .05), x, g + .06, z), C('#d8d0cc'))); }
    /* bare, raked earth inside: a building site and not a stone ring in a meadow */
    { const n = 18, F = [], pt = (a, k) => { const [x, z] = K.ring(a), X = x * k, Z = z * k; return [X, Math.max(-3, gy(X, Z), gy(X * 1.12, Z * 1.12) - .06, gy(X * .88, Z * .88) - .06) + .09, Z]; }; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, L = [0, .4, .7, .95]; for (let j = 0; j < 3; j++) { const A = pt(a, L[j]), B = pt(b, L[j]), A2 = pt(a, L[j + 1]), B2 = pt(b, L[j + 1]); F.push(...A, ...A2, ...B2); if (j) F.push(...A, ...B2, ...B); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); const e0 = C('#a86d4b'), e1 = C('#c48a5e'); P.push(paint(g, (v, k) => k.copy(e0).lerp(e1, .5 + .5 * Math.sin(v.x * 3.1 + v.z * 1.7)))); }
    mark(); /* sheer legs over the middle: three poles, a lashing, a pulley, a stone on its rope, a pennant on top */
    const H = 6.4, oz = p.id === 'organ' ? .1 : 0, ap = [0, H, oz]; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, x = Math.sin(a) * 1.75, z = oz + Math.cos(a) * 1.75, g = Math.max(-1.5, gy(x, z)); P.push(beam([x, g - .2, z], [-x * .1, H + .55, oz - (z - oz) * .1], .12, .075, i ? wood : woodD, 8)); P.push(paint(move(block(.5, .16, .5, .04), x, g + .02, z, 0, a), tone[i])); col(x, z, .22, 3); }
    for (const y of [-.16, -.04, .08]) P.push(paint(move(new T.TorusGeometry(.2, .035, 5, 12), 0, H + y, oz, 1.5708), rope));
    P.push(beam([0, H - .15, oz], [0, H - .6, oz], .03, .03, iron, 6), paint(move(cyl(.17, .17, .1, 14), 0, H - .74, oz, 0, 0, 1.5708), woodL), paint(move(new T.TorusGeometry(.17, .03, 6, 14), 0, H - .74, oz, 0, 1.5708), iron), beam([0, H - .8, oz + .16], [0, 3.1, oz + .02], .018, .018, rope, 5), paint(move(block(.95, .5, .6, .05), 0, 2.45, oz, 0, .5), tone[3]));
    for (const q of [-1, 1]) P.push(beam([Math.cos(.5) * .28 * q, 2.7, oz - Math.sin(.5) * .28 * q], [0, 3.12, oz], .018, .018, rope, 5));
    P.push(beam([0, H + .3, oz], [0, H + 2.5, oz], .05, .035, woodL, 7), paint(move(new T.SphereGeometry(.09, 8, 6), 0, H + 2.56, oz), brass, .2));
    { const F = [], q = 7, wv = u => Math.sin(u * 5) * .13 * u, h = u => .42 * (1 - u * .62); for (let i = 0; i < q; i++) { const a = i / q, b = (i + 1) / q, A = [a * 1.9 + .04, h(a), wv(a)], B = [b * 1.9 + .04, h(b), wv(b)]; for (const f of [1, -1]) { const t = f * .012, v = [[A[0], -A[1], A[2] + t], [B[0], -B[1], B[2] + t], [B[0], B[1], B[2] + t], [A[0], A[1], A[2] + t]]; F.push(...(f > 0 ? [v[0], v[1], v[2], v[0], v[2], v[3]] : [v[0], v[2], v[1], v[0], v[3], v[2]]).flat()); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); g.computeVertexNormals(); const stripe = C('#fff3df'), red = C('#c8543f'); P.push(paint(move(g, 0, H + 1.95, oz, 0, .9 - at.yaw), (v, k, i) => k.copy(Math.floor(i / 12) % 3 === 1 ? stripe : red))); }
    }
    mark(); /* clear, level places round the front for the sign, the pallets and the strongbox */
    const slots = []; for (const a of [-.42, .46, .84, -.86, 1.22, -1.24, 1.6, -1.62]) { const r = p.id === 'organ' ? 1 : 1, x = Math.sin(a) * K.out * (p.id === 'organ' ? 1.25 : 1) * r, z = Math.cos(a) * K.out * r, [X, Z] = W(x, z), g = gy(x, z); if (g < -4) continue; let bad = false; for (let i = 0; i < 6; i++) { const h = gy(x + Math.sin(i * 1.047) * .8, z + Math.cos(i * 1.047) * .8); if (h < -4 || Math.abs(h - g) > .42) bad = true; }
      if (bad || colliders.some(q => q.y1 > at.y && (q.y0 || 0) < at.y + 3 && Math.hypot(q.x - X, q.z - Z) < q.r + .95) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - X, n.z - Z) < (n.r || 1) + 1) || stations.some(q => q.id !== 'plot' && !(q.hidden && q.hidden()) && Math.hypot(q.x - X, q.z - Z) < 1.6) || slots.some(q => Math.hypot(q.x - x, q.z - z) < 1.75)) continue; slots.push({ x, z, a, g }); }
    /* the sign */
    const clear = q => { const [X, Z] = W(q.x, q.z), hx = main.x + HOME.x - X, hz = main.z + HOME.z - Z, l = Math.hypot(hx, hz); let b = Math.abs(q.a) * 1.2; for (const k of colliders) { const dx = k.x - X, dz = k.z - Z, u = (dx * hx + dz * hz) / l; if (u < .3 || u > 9 || k.y1 < at.y + 1) continue; const e = Math.abs(dx * hz - dz * hx) / l; if (e < k.r + .9) b += 3 - u * .2; } return b; }; let bi = 0; slots.slice(0, 5).forEach((q, i) => { if (clear(q) < clear(slots[bi])) bi = i; });
    const sg = slots.splice(bi, 1)[0] || { x: -2.4, z: K.out, a: -.4, g: gy(-2.4, K.out) }, sa = sg.a * .45, S1 = [], add = g => S1.push(g); { for (const q of [-1, 1]) { add(paint(move(cyl(.075, .095, 2.75, 8), q * .92, 1.2, 0), (v, k) => k.copy(woodD).lerp(wood, clamp(v.y / 2)))); add(paint(move(rough(new T.SphereGeometry(.2, 7, 5), .2, 3, q + 4), q * .92, .02, .02, 0, 0, 0, 1, .6, 1), tone[q + 1])); }
      add(paint(move(block(1.78, 1.36, .09, .02), 0, 1.72, .02), woodD)); add(paint(move(new T.BoxGeometry(1.58, 1.18, .03), 0, 1.72, .075), cream)); for (const q of [-1, 1]) add(paint(move(block(1.86, .1, .14, .025), 0, 1.72 + q * .66, .04), wood));
      for (const q of [-1, 1]) add(paint(move(block(2.3, .06, .34, .02), 0, 2.62, q * .13, q * .55, 0, 0), q > 0 ? wood : woodD)); for (const q of [[-.72, 2.24], [.72, 2.24], [-.72, 1.2], [.72, 1.2]]) add(paint(move(new T.SphereGeometry(.028, 6, 4), q[0], q[1], .095), brass, .1));
      for (const [x0, y0, x1, y1] of DRAW[p.id]) { const l = Math.hypot(x1 - x0, y1 - y0); add(paint(move(new T.BoxGeometry(l + .03, .034, .02), (x0 + x1) / 2, 1.14 + (y0 + y1) / 2, .095, 0, 0, Math.atan2(y1 - y0, x1 - x0)), ink)); }
      /* a lantern on an arm, so the drawing can be read at night */ add(beam([.92, 2.36, .02], [1.3, 2.46, .2], .025, .02, ink, 5)); add(paint(move(cyl(.075, .09, .2, 6), 1.3, 2.24, .2), C('#ffc870'), 1.2)); add(paint(move(new T.ConeGeometry(.13, .12, 6), 1.3, 2.4, .2), ink)); add(paint(move(cyl(.1, .1, .035, 6), 1.3, 2.13, .2), ink)); }
    P.push(...S1.map(g => move(g, sg.x, sg.g, sg.z, 0, sa))); col(sg.x, sg.z, .6, sg.g + 2.6);
    mark(); /* pallets: one for each bar the first part asks for */
    const wants = Object.keys(u.mats).slice(0, 4), geo = [], starts = []; let nv = 0; const put = g => { g = g.index ? g.toNonIndexed() : g; starts.push(nv); nv += g.attributes.position.count; geo.push(g); };
    for (const k of wants) { const q = slots.shift(); if (!q) break; const ry = q.a * .8, cs = Math.cos(ry), sn = Math.sin(ry), T0 = (x, z) => [q.x + cs * x + sn * z, q.z - sn * x + cs * z], g0 = Math.max(gy(...T0(-.6, -.4)), gy(...T0(.6, -.4)), gy(...T0(-.6, .4)), gy(...T0(.6, .4)), q.g);
      for (const x of [-.62, 0, .62]) { const [X, Z] = T0(x, 0); P.push(paint(move(new T.BoxGeometry(.14, .34, 1.16), X, g0 - .02, Z, 0, ry), woodD)); } for (let i = 0; i < 5; i++) { const [X, Z] = T0(0, -.46 + i * .23); P.push(paint(move(new T.BoxGeometry(1.5, .06, .19), X, g0 + .18, Z, 0, ry + (rnd() - .5) * .03), i % 2 ? wood : woodL)); }
      const src = chunkGeo[k]; if (!src) continue; src.computeBoundingBox(); const b = src.boundingBox, sz = Math.min(1.85, .68 / Math.max(b.max.x - b.min.x, .01), .5 / Math.max(b.max.z - b.min.z, .01)), dx = (b.max.x - b.min.x) * sz, dy = (b.max.y - b.min.y) * sz, dz = (b.max.z - b.min.z) * sz, nx = Math.max(1, Math.floor(1.44 / (dx + .03))), nz = Math.max(1, Math.floor(1.12 / (dz + .03))), per = nx * nz, NB = Math.min(BARS, later ? 12 : 99, Math.floor(640 / ((src.index ? src.index.count : src.attributes.position.count) / 3)), per * Math.max(3, Math.floor(1.05 / dy))), list = [];
      for (let i = 0; i < NB; i++) { const lv = Math.floor(i / per), j = i % per, ix = j % nx, iz = Math.floor(j / nx), [X, Z] = T0((ix - (nx - 1) / 2) * (dx + .04) + (rnd() - .5) * .03, (iz - (nz - 1) / 2) * (dz + .035)); list.push(move(src.clone(), X, g0 + .215 - b.min.y * sz + lv * dy, Z, 0, ry + (rnd() - .5) * .07, 0, sz)); }
      fills.push({ k, need: u.mats[k], list, shown: -1 }); const [X, Z] = [q.x, q.z]; col(X, Z, .8, g0 + 1.1); feet.push([...W(X, Z), 1.1]); }
    mark(); /* the strongbox: open lid, stacks of coin */
    if (u.coin) { const q = slots.shift() || { x: sg.x + Math.cos(sa) * 1.75, z: sg.z - Math.sin(sa) * 1.75, a: sg.a, g: gy(sg.x + Math.cos(sa) * 1.75, sg.z - Math.sin(sa) * 1.75) }, ry = q.a * .8, cs = Math.cos(ry), sn = Math.sin(ry), T0 = (x, z) => [q.x + cs * x + sn * z, q.z - sn * x + cs * z], b = (w, h, d, x, y, z, rx, cc) => { const [X, Z] = T0(x, z); const g = move(new T.BoxGeometry(w, h, d), 0, 0, 0, rx); P.push(paint(move(g, X, q.g + y, Z, 0, ry), cc)); };
      b(1.1, .08, .74, 0, .1, 0, 0, woodD); b(1.1, .46, .08, 0, .3, .35, 0, wood); b(1.1, .46, .08, 0, .3, -.35, 0, wood); b(.08, .46, .66, -.51, .3, 0, 0, wood); b(.08, .46, .66, .51, .3, 0, 0, wood); b(1.14, .09, .7, 0, .84, -.5, 1.25, wood); for (const x of [-.36, .36]) { b(.1, .5, .8, x, .29, 0, 0, iron); b(.1, .12, .74, x, .84, -.5, 1.25, iron); } b(.16, .2, .05, 0, .42, .41, 0, brass);
      const list = []; for (let i = 0; i < COINS; i++) { const [X, Z] = T0(-.36 + i % 3 * .36, .2 - Math.floor(i / 3) * .2), h = .34 + rnd() * .16; list.push(paint(move(cyl(.13, .13, h, 7), X, q.g + .38 + h / 2, Z, 0, rnd()), (v, k) => k.copy(brass).multiplyScalar(.82 + .3 * ((v.y * 40 | 0) % 2)), .12)); } fills.push({ k: '$', need: u.coin, list, shown: -1 }); col(q.x, q.z, .65, q.g + 1); feet.push([...W(q.x, q.z), .95]); }
    const fixed = merge(P), stat = [fixed.attributes.position.count / 3 | 0, 'marks ' + marks]; put(fixed); for (const f of fills) { f.at = []; for (const g of f.list) { put(merge([g])); f.at.push([starts[starts.length - 1], geo[geo.length - 1].attributes.position.count]); } delete f.list; stat.push(f.k + ' ' + f.at[0][1] / 3); }
    const g = T.mergeGeometries(geo), m = new T.Mesh(g, MAT.prop); g.computeBoundingSphere(); m.position.set(at.x, at.y, at.z); m.rotation.y = at.yaw; m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m);
    feet.push([at.x, at.z, p.id === 'organ' ? 4.2 : 4.3], [...W(sg.x, sg.z), 1]); if (p.id === 'organ') feet.push([...W(-3.4, .1), 3], [...W(3.4, .1), 3]);
    const F = [sg.x + Math.sin(sa) * 1.35, sg.z + Math.cos(sa) * 1.35], [X, Z] = W(...F); feet.push([X, Z, 1.9], [...W(sg.x + Math.sin(sa) * 3.4, sg.z + Math.cos(sa) * 3.4), 2.1]); /* and a way worn through the grass towards his door, as far as the stream or 10 m */ { const hx = main.x + HOME.x - X, hz = main.z + HOME.z - Z, l = Math.hypot(hx, hz), n = Math.min(12, Math.floor(l / .85) - 3); for (let i = 1; i <= n; i++) { const o = Math.sin(i * .55) * .5, x = X + (hx * i * .85 - hz * o) / l, z = Z + (hz * i * .85 + hx * o) / l; if (typeof streamDist !== 'undefined' && streamDist(x - main.x, z - main.z) < 1.9) break; feet.push([x, z, 1.05 - i * .02]); } }
    return { p, u, K, m, later, ghost: ghostOf(p, later, at), stat, cols, feet, fills, full: g.attributes.position.array.slice(), x: X, z: Z, y: main.at(X, Z), key: at.x.toFixed(2) + ',' + at.z.toFixed(2) + ',' + at.yaw.toFixed(2) + u.id }; }
  /* When everything a part asks for is his, the drawing on the sign stands up large over the plot in the evening: stroke by stroke, some twelve seconds, once an evening, turned to him wherever he stands.
     A shape in lines and never a colour. One mesh in the same material, made with the plot, hidden the rest of the day; it is drawn by letting more of it be shown, so nothing is made in play. */
  const ghostOf = (p, later, at) => { const G0 = [], Z = later ? 5.2 : 8.2; for (const [x0, y0, x1, y1] of DRAW[p.id]) { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / .14)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, X = (x0 + (x1 - x0) * (a + b) / 2) * Z, Y = (y0 + (y1 - y0) * (a + b) / 2) * Z; G0.push(paint(move(new T.BoxGeometry(l / n * Z + .16, .2, .2), X, Y, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0)), C('#ffe2a0'), 1.15)); } }
    const g = T.mergeGeometries(G0), m = new T.Mesh(g, MAT.prop); m.position.set(at.x, at.y + (later ? ({ observatory: [9.6, 13], organ: [4.4, 9.5], mill: [10.5, 12.5] })[p.id][owned(p.parts[1]) ? 1 : 0] : 6.4), at.z); m.visible = false; m.userData.n = G0.length; g.computeBoundingSphere(); scene.add(m); return m; };
  const gaze = V3(), dream = { t: -1, done: false }, LEN = 13, evening = () => { const c = S.clock % 1; return c > .7 && c < .9; };
  function dreaming(dt) { const g = cur && cur.ghost; if (!g) return; const near = Math.hypot(hero.pos.x - g.position.x, hero.pos.z - g.position.z) < 70 && Math.abs(hero.pos.y - main.y) < 40; if (!evening()) dream.done = false;
    if (dream.t < 0) { if (dream.done || !evening() || !near || !cur.m.visible || state.panel || missingFor(cur.u).length) return; { camera.getWorldDirection(gaze); const x = g.position.x - camera.position.x, z = g.position.z - camera.position.z; if ((x * gaze.x + z * gaze.z) / (Math.hypot(x, z) * Math.hypot(gaze.x, gaze.z) + .001) < .8) return; } /* only when he looks that way */ dream.done = true; dream.t = 0; g.rotation.y = Math.atan2(hero.pos.x - g.position.x, hero.pos.z - g.position.z); sfx('ding', .6, .35); }
    dream.t += dt; const k = Math.min(smooth(0, 4.5, dream.t), smooth(LEN, LEN - 3, dream.t)), n = Math.round(g.userData.n * k), back = dream.t > LEN / 2; g.visible = n > 0; g.geometry.setDrawRange(back ? (g.userData.n - n) * 36 : 0, n * 36); const w = Math.atan2(hero.pos.x - g.position.x, hero.pos.z - g.position.z), d = ((w - g.rotation.y + Math.PI) % TAU + TAU) % TAU - Math.PI; g.rotation.y += d * Math.min(1, dt * 2.5);
    if (dream.t > LEN || !near) { g.visible = false; dream.t = -1; } }

  /* fold away the bars he does not own yet, bring up those he does */
  const share = f => { const n = f.k === '$' ? S.coin : have(f.k), N = f.at.length; return n >= f.need ? N : Math.min(N - 1, Math.ceil(n / f.need * N)); };
  function fill(q) { const A = q.m.geometry.attributes.position; let ch = false; for (const f of q.fills) { const n = share(f); if (n === f.shown) continue; ch = true; f.shown = n; f.at.forEach(([v, c], i) => { const a = A.array; if (i < n) a.set(q.full.subarray(v * 3, (v + c) * 3), v * 3); else for (let j = 0; j < c; j++) { a[(v + j) * 3] = q.full[v * 3]; a[(v + j) * 3 + 1] = q.full[v * 3 + 1] - .3; a[(v + j) * 3 + 2] = q.full[v * 3 + 2]; } }); } if (ch) A.needsUpdate = true; }

  /* the project he is on, and its next part. Great works shows three open rows, and from the frost crown on the builders' hoist takes all three of them (then the gate, the lens): the home project
     was squeezed off the page, so he had no way to see it or build it. From there on (ST.cable6) its next part always has a row of its own; the other rows are as they were. */
  const view0 = trackView, part = () => { if (typeof SAVING === 'undefined' || !S || !S.up || !ST.smelter) return null; for (const p of SAVING) { const id = p.parts.find(id => !owned(id)), u = id && UPGRADES.find(q => q.id === id); if (!u) continue; return u.locked || blockerOf(u) || !(ST.cable6 || view0('project').some(v => v.u === u && v.state === 'next')) ? null : { p, u }; } return null; };
  trackView = function (id) { const out = view0(id); if (id !== 'project') return out; const n = part(); if (!n) return out; const i = out.findIndex(v => v.u === n.u); if (i >= 0 && out[i].state === 'next') return out; if (i >= 0) out.splice(i, 1); out.push({ u: n.u, state: 'next' }); return out; };
  const next = () => { const n = part(); return n && KIND[n.p.id] ? n.p : null; };
  let cur = null, since = 0, wait = 0, frames = 0, drawn = null;
  const drop = () => { if (!cur) return; cur.m.visible = false; scene.remove(cur.m, cur.ghost); cur.m.geometry.dispose(); cur.ghost.geometry.dispose(); dream.t = -1; for (const c of cur.cols) { const i = colliders.indexOf(c); if (i >= 0) colliders.splice(i, 1); } cur = null; if (typeof yard !== 'undefined') yard.refresh(); };
  const raise = p => { cur = drawn && drawn.p === p && drawn.key === key(p) ? drawn : make(p); if (drawn && drawn !== cur) { scene.remove(drawn.m, drawn.ghost); drawn.m.geometry.dispose(); drawn.ghost.geometry.dispose(); } drawn = null; cur.m.visible = true; /* before the yard is drawn anew: a trodden trail is laid only to what is there */ colliders.push(...cur.cols); if (typeof yard !== 'undefined') yard.refresh(); fill(cur); };
  /* the yard empties its list of standing parts and asks for them again each time it is drawn anew: grass and flowers under these are folded away, and stand again when the plot goes */
  addEventListener('DOMContentLoaded', () => { if (typeof yard !== 'undefined' && yard.dress) yard.dress(() => { if (cur) for (const f of cur.feet) if (!yard.feet.includes(f)) yard.feet.push(f); return []; }); });
  const key = p => { const at = KIND[p.id].at(); return at.x.toFixed(2) + ',' + at.z.toFixed(2) + ',' + at.yaw.toFixed(2) + nextOf(p).id; };
  /* something of his stands where it would go: no plot (the building says so itself at the workbench) */
  const taken = p => { const at = KIND[p.id].at(); return stations.some(q => /^(rack|pot)/.test(q.id) && !(q.hidden && q.hidden()) && Math.abs((q.y ?? at.y) - at.y) < 6 && Math.hypot(q.x - at.x, q.z - at.z) < (p.id === 'organ' ? 6.4 : 5)); };
  const title = u => { const n = u.name.replace(/^The /, '').replace(/:.*$/, ''); return n[0].toUpperCase() + n.slice(1); }, pct = u => { let got = Math.min(S.coin, u.coin || 0), all = u.coin || 0; for (const k in u.mats) { all += u.mats[k] * ITEMS[k].price; got += Math.min(have(k), u.mats[k]) * ITEMS[k].price; } return Math.floor(got / Math.max(1, all) * 100 + 1e-6); };
  stations.push({ id: 'plot', name: 'Builders\' plot', get x() { return cur ? cur.x : 1e9; }, get z() { return cur ? cur.z : 1e9; }, get y() { return cur ? cur.y : 0; }, r: 2.7, hidden: () => !cur || !cur.m.visible,
    prompt: () => cur ? `${title(cur.u)} plans, ${!missingFor(cur.u).length ? 'all of it here' : Object.keys(cur.u.mats).every(k => have(k) >= cur.u.mats[k]) ? `all the metal here, ${Math.ceil((cur.u.coin || 0) - S.coin).toLocaleString('en-US')} coin to go` : pct(cur.u) + '% saved'} (the bars are still yours)` : '',
    use: () => { if (!cur) return; const id = cur.u.id, i = TRACKS.findIndex(t => t.id === 'project'); UI.tab = i; UI.open('catalog'); UI.tab = i; UI.render(); const n = UI.rows.findIndex(r => r.img === id && !r.sil); if (n >= 0) { UI.jump = false; UI.sel = n; UI.render(); } } });
  tick.push((t, dt) => { if (!S) return; if (state.play) dreaming(dt);
    if (!playing()) { /* on the title screen: work out the spot and make the plot now, so nothing is made once he plays */ if (!drawn && !cur && ++frames > 20) { const p = next(); frames = -600; if (p && p.id === 'observatory') { projects.find(); drawn = make(p); drawn.m.visible = false; } } return; }
    since += dt; if ((wait -= dt) > 0) return; wait = cur ? .6 : 1.1; frames = 0; const p = next(), at = p && KIND[p.id].at();
    if (cur && (cur.p !== p || owned(cur.u.id))) { drop(); since = 99; } if (!p || !at || !at.ok) return; if (!cur) { if (taken(p)) return; const away = Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) > 150 || Math.abs(hero.pos.y - main.y) > 90; if (!(drawn && drawn.p === p) && since > 6 && !away) return; /* a later plot is pegged out while he is away, so nothing is made in front of him */ raise(p); }
    const v = Math.abs(hero.pos.y - main.y) < 90 && Math.hypot(hero.pos.x - main.x, hero.pos.z - main.z) < 150; if (cur.m.visible !== v) cur.m.visible = v; if (v) fill(cur); });
  /* for the trade post: what the coin from a sale would start. Nothing if he can start it already, or if metal is missing, or if the sale would not reach */
  const wouldStart = coin => { const n = part(); if (!n || !n.u.coin || S.coin >= n.u.coin || S.coin + coin < n.u.coin || Object.keys(n.u.mats).some(k => have(k) < n.u.mats[k])) return ''; const w = KIND[n.p.id] ? KIND[n.p.id].word : n.p.name; return owned(n.p.parts[0]) ? `Enough for the next part of the ${w}; its metal is all here.` : `Enough to start the ${w}; its metal is all here.`; };
  return { wouldStart, get dream() { return dream; }, get on() { return !!cur && cur.m.visible; }, get cur() { return cur; }, get made() { return drawn; }, next, share, pct, near: r => !!cur && cur.m.visible && Math.hypot(hero.pos.x - projects_at().x, hero.pos.z - projects_at().z) < r, tris: () => cur ? cur.m.geometry.attributes.position.count / 3 : 0 };
  function projects_at() { return KIND[cur.p.id].at(); }
})();
