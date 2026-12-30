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

  function place() {
    const Rr = PROJ.R, cand = [...PROJ.spots]; for (let r = 23; r >= 12; r -= 2) for (let i = 0; i < 24; i++) cand.push([Math.sin(i * .2618 + 3.6) * r, Math.cos(i * .2618 + 3.6) * r]);
    for (const [lx, lz] of cand) { const x = main.x + lx, z = main.z + lz, y = main.at(x, z); if (y < -100) continue; let lo = y, hi = y, bad = false;
      for (let i = 0; i < 12; i++) { const h = main.at(x + Math.sin(i * .5236) * Rr, z + Math.cos(i * .5236) * Rr); if (h < -100) { bad = true; break; } lo = Math.min(lo, h); hi = Math.max(hi, h); } if (bad || hi - lo > 1.7) continue;
      if (colliders.some(c => c !== col && Math.hypot(c.x - x, c.z - z) < c.r + Rr + .8) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < Rr + 1.2) || stations.some(s => s.id !== 'scope' && Math.hypot(s.x - x, s.z - z) < (s.r || 2) + Rr + .4) || (typeof POND !== 'undefined' && (Math.hypot(POND.x - x, POND.z - z) < POND.r + Rr + 2 || streamDist(x, z) < Rr + 2))) continue;
      Object.assign(at, { x, z, y: lo + .15, ok: true }); break; }
    if (!at.ok) { const [lx, lz] = PROJ.spots[0]; Object.assign(at, { x: main.x + lx, z: main.z + lz, y: main.at(main.x + lx, main.z + lz), ok: true }); }
    /* the door looks toward the cabin, turned just enough that no tree stands in front of it */
    { const h = Math.atan2(HOME.x + main.x - at.x, HOME.z + main.z - at.z); at.yaw = h; for (let k = 0; k < 17; k++) { const a = h + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2, gx = at.x + Math.sin(a) * 6, gz = at.z + Math.cos(a) * 6, gy = main.at(gx, gz);
        if (gy < -100 || Math.abs(gy - at.y) > 2 || canopies.some(c => { const d = Math.hypot(c.x - at.x, c.z - at.z); return d < 14 && adiff(Math.atan2(c.x - at.x, c.z - at.z), a) < Math.asin(Math.min(1, (c.r * .8 + .6) / d)); })) continue; at.yaw = a; break; } } G.position.set(at.x, at.y, at.z); G.rotation.y = at.yaw; Object.assign(col, { x: at.x, z: at.z, top: at.y + H + 4 });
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
    if (!S || !state.play) return; if (!inited) { inited = true; place(); wrapUI(); wrapCam(); }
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
  return { preview, tris: () => [mHouse, mScaf, mDome, mFork, mTube, mMark].map(m => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3), at, view, enter, leave, stage, store, get mark() { return S.proj && S.proj.mark; } };
})();
