'use strict';
let emberEnd_spot = null;
// ember-end.js: what the three ember roads are for. The sky lens will not take its glass until the glass has been
// made properly: cast from sunglass, ground with emery, polished with pumice. And one thing for home.
const emberEnd = (() => {
  const { pale, brass, wood } = L6.COLS;
  const PARTS = [
    { id: 'g_lens_blank', stat: 'lensBlank', name: 'Sky lens: the blank', desc: 'A lens that size cannot be cut from crystal. It has to be cast in one piece, from glass that holds the sun. Sunglass lies round the Great kiln at the end of the Glassworks, far to the east.', mats: { sunglass: 16, skyglass: 20 } },
    { id: 'g_lens_grind', stat: 'lensGrind', name: 'Sky lens: the grinding', desc: 'A cast blank is a lump. Emery brings it to a curve. Emery is in the stalls of the Roundhouse at the end of the Cinder railway, far to the west.', mats: { emery: 16, gear: 6 } },
    { id: 'g_lens_polish', stat: 'lensPolish', name: 'Sky lens: the polish', desc: 'Ground glass is frosted glass. Pumice takes the frost off. Pumice rose through the floor of the Caldera, at the foot of the Slag river.', mats: { pumice: 16, glacier: 4 } }];
  L6.upgrades('g_lens1', PARTS.map(p => ({ id: p.id, track: 'project', name: p.name, desc: p.desc, mats: p.mats, needs: 'g_lens1', fx: { [p.stat]: 1 } }))); for (const p of PARTS) BASE_STATS[p.stat] = 0;
  const key = UPGRADES.find(u => u.id === 'g_lens2'), allLive = () => L7.live.w && L7.live.e && L7.live.s;
  // the glass waits for all three, but never for a save that already set it
  const rule = () => { if (!key || !S) return; const first = allLive() && !S.up.g_lens2 ? PARTS.find(p => !S.up[p.id]) : null; key.needs = first ? first.id : 'g_lens1'; key.needsAll = first ? PARTS.map(p => p.id) : undefined; };
  tick.push(() => { if (S) rule(); });
  L7.build(() => { const P = [], [x, y, z] = L7.at(ember2, 3.2, 5.4); P.push(paint(move(new T.BoxGeometry(1.5, .9, .7), x, y + .45, z, 0, .5, 0), L6.stoneFn(y, .9))); colliders.push({ x, z, r: .8, y0: y - 1, y1: y + 1 });
    // three shapes on the bench, each shown once its part is made: a disc, a ridged stone, a holed stone
    const show = [paint(move(new T.SphereGeometry(.3, 10, 6).scale(1, .35, 1), x - .4, y + 1.0, z), C('#ffd98a'), .6), paint(move(new T.DodecahedronGeometry(.2), x + .1, y + 1.08, z + .1), C('#6b6170')), paint(move(rough(ICO(.2, 1), .2, 9, 3), x + .5, y + 1.08, z - .1), C('#b9b3ad'))].map(g => { const m = new T.Mesh(g, MAT.prop); L7.grp.add(m); return m; });
    tick.push(() => { if (S) PARTS.forEach((p, i) => show[i].visible = !!ST[p.stat]); });
    stations.push({ id: 'lensparts', name: 'A lens maker\'s bench', x: x - .3, z: z + 1.3, y, r: 1.9, hidden: () => !L7.open() || !!S.up.g_lens2, prompt: () => 'Look at the bench', use: () => { const n = PARTS.filter(p => S.up[p.id]).length; toast(n === 3 ? 'Cast, ground and polished. The glass is ready to set (Great works).' : `A stone bench with three hollows worn in it: one round and shallow, one sharp-edged, one pitted like a sponge. Cast it, grind it, polish it: something from the end of each road, east, west and south-west. ${n} of 3 done.`, 9500); } });
    L6.mesh(P); });
  // home: a glassblower's pipe that takes him once round the yard in a bubble, for the fun of it
  UPGRADES.push({ id: 'w_bubble', track: 'workshop', name: 'Yard blowpipe', desc: 'A glassblower\'s pipe and a pot of sunglass for the yard. Blow one, step in, and go once round your own claim the slow way. It lands where it started. It is no use at all.', mats: { sunglass: 6, skyglass: 10 }, needs: 'n_cable11', fx: { yardBubble: 1 } }); BASE_STATS.yardBubble = 0;
  { let spot = null; for (const r of [21, 18, 24, 15]) { for (let a = 2; a < 8.28 && !spot; a += .3) { const lx = Math.cos(a) * r, lz = Math.sin(a) * r, h = main.local(lx, lz); if (!(h > -50) || Math.abs(main.local(lx + 1.4, lz) - h) > .3 || Math.abs(main.local(lx, lz + 1.4) - h) > .3) continue; const x = main.x + lx, z = main.z + lz, y = main.y + h; if (stations.some(s => Math.abs((s.y ?? y) - y) < 6 && Math.hypot(s.x - x, s.z - z) < 4.2) || colliders.some(c => c.y1 > y - 1 && c.y0 < y + 3 && Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 3.4)) continue; spot = V3(x, y, z); } if (spot) break; } if (!spot) spot = V3(main.x + 12, main.y + main.local(12, 20), main.z + 20);
    const m = new T.Mesh(merge([paint(move(CYL(.5, .65, .9, 8), spot.x + 1.5, spot.y + .45, spot.z), L6.stoneFn(spot.y, .9)), paint(move(CYL(.38, .38, .06, 8), spot.x + 1.5, spot.y + .92, spot.z), C('#ffb45a'), 1.3), paint(move(CYL(.035, .035, 1.9, 5), spot.x + 1.8, spot.y + 1.3, spot.z, 0, 0, -.5), brass), paint(move(TOR(1.3, .1, 4, 14), spot.x, spot.y + .06, spot.z, 1.5708), pale)]), MAT.prop); m.castShadow = true; scene.add(m); const col = { x: spot.x + 1.5, z: spot.z, r: .6, y0: spot.y - 1, y1: spot.y - 5 }; colliders.push(col); tick.push(() => { if (!S) return; m.visible = !!ST.yardBubble; col.y1 = ST.yardBubble ? spot.y + 1 : spot.y - 5; });
    stations.push({ id: 'yardbubble', name: 'Yard blowpipe', x: spot.x, z: spot.z, y: spot.y, r: 1.8, hidden: () => !ST.yardBubble || !!emberE.r.leg, prompt: () => 'Blow a bubble and go round the yard', use: () => emberE.tour(spot, V3(main.x, 0, main.z)) }); emberEnd_spot = spot; }
  return { PARTS, rule, allLive, get spot() { return emberEnd_spot; } };
})();
window.emberEnd = emberEnd;
// the map's Long roads list (qol.js loads later, so wait for it)
{ let put = false; tick.push(() => { if (put || !window.QOL_ROADS || !S) return; put = true; const any = k => { const b = S.ember && S.ember[k]; return !!b && Object.keys(b).some(q => b[q]); }, fin = k => !!(S.ember && S.ember[k] && S.ember[k].done);
  QOL_ROADS.push({ sky: 'Ember drift', name: 'West, the Cinder railway', started: () => any('w'), done: () => fin('w') }, { sky: 'Ember drift', name: 'East, the Glassworks', started: () => any('e'), done: () => fin('e') }, { sky: 'Ember drift', name: 'South-west, the Slag river', started: () => any('s'), done: () => fin('s') }); }); }
L7.plant();   // grass last, shaded round everything the roads stood on it
