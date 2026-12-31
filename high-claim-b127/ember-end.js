'use strict';
let emberEnd_spot = null;
 
 
const emberEnd = (() => {
  const { pale, brass, wood } = L6.COLS;
  const PARTS = [
    { id: 'g_lens_blank', stat: 'lensBlank', name: 'Sky lens: the blank', desc: 'A lens that size cannot be cut from crystal. It has to be cast in one piece, from glass that holds the sun. Sunglass lies round the Great kiln at the end of the Glassworks, far to the east.', mats: { sunglass: 16, skyglass: 20 } },
    { id: 'g_lens_grind', stat: 'lensGrind', name: 'Sky lens: the grinding', desc: 'A cast blank is a lump. Emery brings it to a curve. Emery is in the stalls of the Roundhouse at the end of the Cinder railway, far to the west.', mats: { emery: 16, gear: 6 } },
    { id: 'g_lens_polish', stat: 'lensPolish', name: 'Sky lens: the polish', desc: 'Ground glass is frosted glass. Pumice takes the frost off. Pumice rose through the floor of the Caldera, at the foot of the Slag river.', mats: { pumice: 16, glacier: 4 } }];
  L6.upgrades('g_lens1', PARTS.map(p => ({ id: p.id, track: 'project', name: p.name, desc: p.desc, mats: p.mats, needs: 'g_lens1', fx: { [p.stat]: 1 } }))); for (const p of PARTS) BASE_STATS[p.stat] = 0;
  const key = UPGRADES.find(u => u.id === 'g_lens2'), allLive = () => L7.live.w && L7.live.e && L7.live.s;
   
  const rule = () => { if (!key || !S) return; const first = allLive() && !S.up.g_lens2 ? PARTS.find(p => !S.up[p.id]) : null; key.needs = first ? first.id : 'g_lens1'; key.needsAll = first ? PARTS.map(p => p.id) : undefined; };
  tick.push(() => { if (S) rule(); });
  L7.build(() => { const P = [], [x, y, z] = L7.at(ember2, 3.2, 5.4); P.push(paint(move(new T.BoxGeometry(1.5, .9, .7), x, y + .45, z, 0, .5, 0), L6.stoneFn(y, .9))); colliders.push({ x, z, r: .8, y0: y - 1, y1: y + 1 });
     
    const show = [paint(move(new T.SphereGeometry(.3, 10, 6).scale(1, .35, 1), x - .4, y + 1.0, z), C('#ffd98a'), .6), paint(move(new T.DodecahedronGeometry(.2), x + .1, y + 1.08, z + .1), C('#6b6170')), paint(move(rough(ICO(.2, 1), .2, 9, 3), x + .5, y + 1.08, z - .1), C('#b9b3ad'))].map(g => { const m = new T.Mesh(g, MAT.prop); L7.grp.add(m); return m; });
    tick.push(() => { if (S) PARTS.forEach((p, i) => show[i].visible = !!ST[p.stat]); });
    stations.push({ id: 'lensparts', name: 'A lens maker\'s bench', x: x - .3, z: z + 1.3, y, r: 1.9, hidden: () => !L7.open() || !!S.up.g_lens2, prompt: () => 'Look at the bench', use: () => { const n = PARTS.filter(p => S.up[p.id]).length; toast(n === 3 ? 'Cast, ground and polished. The glass is ready to set (Great works).' : `A stone bench with three hollows worn in it: one round and shallow, one sharp-edged, one pitted like a sponge. Cast it, grind it, polish it: something from the end of each road, east, west and south-west. ${n} of 3 done.`, 9500); } });
    L6.mesh(P); });
   
  UPGRADES.push({ id: 'w_bubble', track: 'workshop', name: 'Yard blowpipe', desc: 'A glassblower\'s pipe and a pot of sunglass for the yard. Blow one, step in, and go once round your own claim the slow way. It lands where it started. It is no use at all.', mats: { sunglass: 6, skyglass: 10 }, needs: 'n_cable11', fx: { yardBubble: 1 } }); BASE_STATS.yardBubble = 0;
  { let spot = null; for (const r of [21, 18, 24, 15]) { for (let a = 2; a < 8.28 && !spot; a += .3) { const lx = Math.cos(a) * r, lz = Math.sin(a) * r, h = main.local(lx, lz); if (!(h > -50) || Math.abs(main.local(lx + 1.4, lz) - h) > .3 || Math.abs(main.local(lx, lz + 1.4) - h) > .3) continue; const x = main.x + lx, z = main.z + lz, y = main.y + h; if (stations.some(s => Math.abs((s.y ?? y) - y) < 6 && Math.hypot(s.x - x, s.z - z) < 4.2) || colliders.some(c => c.y1 > y - 1 && c.y0 < y + 3 && Math.hypot(c.x - x, c.z - z) < c.r + 2.6) || nodes.some(n => n.isle === 'main' && Math.hypot(n.x - x, n.z - z) < 3.4)) continue; spot = V3(x, y, z); } if (spot) break; } if (!spot) spot = V3(main.x + 12, main.y + main.local(12, 20), main.z + 20);
    const m = new T.Mesh(merge([paint(move(CYL(.5, .65, .9, 8), spot.x + 1.5, spot.y + .45, spot.z), L6.stoneFn(spot.y, .9)), paint(move(CYL(.38, .38, .06, 8), spot.x + 1.5, spot.y + .92, spot.z), C('#ffb45a'), 1.3), paint(move(CYL(.035, .035, 1.9, 5), spot.x + 1.8, spot.y + 1.3, spot.z, 0, 0, -.5), brass), paint(move(TOR(1.3, .1, 4, 14), spot.x, spot.y + .06, spot.z, 1.5708), pale)]), MAT.prop); m.castShadow = true; scene.add(m); const col = { x: spot.x + 1.5, z: spot.z, r: .6, y0: spot.y - 1, y1: spot.y - 5 }; colliders.push(col); tick.push(() => { if (!S) return; m.visible = !!ST.yardBubble; col.y1 = ST.yardBubble ? spot.y + 1 : spot.y - 5; });
    stations.push({ id: 'yardbubble', name: 'Yard blowpipe', x: spot.x, z: spot.z, y: spot.y, r: 1.8, hidden: () => !ST.yardBubble || !!emberE.r.leg, prompt: () => 'Blow a bubble and go round the yard', use: () => emberE.tour(spot, V3(main.x, 0, main.z)) }); emberEnd_spot = spot; }
  return { PARTS, rule, allLive, get spot() { return emberEnd_spot; } };
})();
window.emberEnd = emberEnd;
 
{ let put = false; tick.push(() => { if (put || !window.QOL_ROADS || !S) return; put = true; const any = k => { const b = S.ember && S.ember[k]; return !!b && Object.keys(b).some(q => b[q]); }, fin = k => !!(S.ember && S.ember[k] && S.ember[k].done);
  QOL_ROADS.push({ sky: 'Ember drift', name: 'West, the Cinder railway', started: () => any('w'), done: () => fin('w') }, { sky: 'Ember drift', name: 'East, the Glassworks', started: () => any('e'), done: () => fin('e') }, { sky: 'Ember drift', name: 'South-west, the Slag river', started: () => any('s'), done: () => fin('s') }); }); }
L7.plant();    

 
 
window.wayOn = (() => {
  const SPINE = ['n_cable7', 't_pick8', 'n_cable8', 'g_hoist_boiler', 'g_hoist_lamp', 'g_hoist_drum', 'n_cable9', 't_pick9', 'n_cable10', 'g_gate1', 'g_gate_mortar', 'g_gate_lock', 'g_gate_lintel', 'g_gate_foot', 'g_gate2', 'n_cable11', 't_pick10', 'n_cable12', 'g_lens1', 'g_lens_blank', 'g_lens_grind', 'g_lens_polish', 'g_lens2', 'n_cable13', 'g_anchor1', 'g_anchor2', 'g_anchor3'];
  const b = (r, k) => S[r] && S[r][k] || {}, ROAD = {
    geyserite: [() => b('road5', 'n').boil, 'the Frozen falls, north of the first white isle'], northlight: [() => b('road5', 'l').loom, 'the Lightway, off the first white isle'], ivory: [() => b('road5', 'w').jaw, 'the Whale road, off the first white isle: keep 4 clean chutes to the end'],
    skycoral: [() => b('ruin', 'e').spring, 'the Waterstair, east of the first ruin'], cogstone: [() => b('ruin', 'n').done, 'the clockwork road, north of the second ruin'], runeslate: [() => b('ruin', 's').done, 'the Sleeper\'s walk, south of the first ruin'], anchorlead: [() => b('ruin', 'd').done, 'the Plumb line, down from the first ruin'],
    sunglass: [() => b('ember', 'e').done, 'the Glassworks, east of the second ember isle'], emery: [() => b('ember', 'w').done, 'the Cinder railway, west of the first ember isle'], pumice: [() => b('ember', 's').done, 'the Slag river, south-west of the first ember isle'] };
  const nm = (k, n = 1) => { const t = ITEMS[k] ? ITEMS[k].name.toLowerCase() : k; return n > 1 && t.endsWith(' bar') ? t + 's' : t; };
   
  const lightBring = () => { const l = b('road5', 'l'), miss = [...(l.salt ? [] : [['salt', 3]]), ...(l.cast ? [] : [['aurora', 4], ['starmetal', 2]])].filter(([k, n]) => have(k) < n); return miss.length ? `. Bring ${miss.map(([k, n]) => n + ' ' + nm(k, n)).join(', ').replace(/, ([^,]*)$/, ' and $1')} for its mirrors` : ''; };
  let at = -9, last = null;
   
  const ONE = !!(window.HELD && window.HELD.onegoal), STAGE = [['n_cable7', 'the frost crown'], ['n_cable9', 'the ruins'], ['n_cable11', 'the ember isles'], ['n_cable13', 'the next sky'], ['g_anchor3', '']]; let kept = '';
   
  const JOURNEY = !!(window.HELD && window.HELD.journey), RIDE = [['n_cable9', 'ruin1', 'cable9', 'the ruins', 'n_cable10', 'arrive6', /^ruin\d/], ['n_cable11', 'ember1', 'cable11', 'the ember isles', 'n_cable12', 'arrive7', /^ember\d/], ['n_cable13', 'quiet1', 'cable13', 'the next sky', 'g_anchor1', 'quiet1', /^quiet\d/]];
  const toRide = () => { const r = RIDE.filter(r => S.up[r[0]]).pop(); if (!r || (S.proj && S.proj.been && S.proj.been[r[1]]) || S.up[r[4]] || S.seen[r[5]] || Object.keys(S.seen).some(k => r[6].test(k))) return null; const c = cables.find(c => c.stat === r[2]), u = UPGRADES.find(x => x.id === r[0]); return c && u ? { id: u.id, name: u.name, stat: r[2], to: r[3], x: c.A.x, y: c.A.y, z: c.A.z } : null; };
  const stage = id => { let from = 0; for (const [end, to] of STAGE) { const e = SPINE.indexOf(end) + 1; if (SPINE.indexOf(id) < e) { const all = SPINE.slice(from, e).map(q => UPGRADES.find(x => x.id === q)).filter(Boolean), left = all.filter(u => !S.up[u.id]); return { to, all, left, step: all.length - left.length + 1, of: all.length }; } from = e; } return null; };
  const way = () => { if (!S || !ST.cable6) return null; if (S.playtime - at < 1 && S.playtime >= at && last && last.S === S && !(JOURNEY && last.n !== Object.keys(S.up).length)) return last.v; at = S.playtime; let v = null;
    let id = SPINE.find(q => { const u = UPGRADES.find(x => x.id === q); return u && !S.up[q]; }); const climb = ONE && id ? stage(id) : null;
    if (climb && window.QOL_CANMAKE) { const cur = JOURNEY && climb.left.find(u => u.id === (last && last.S === S && last.v && last.v.id || id)), c = climb.left.filter(u => !blockerOf(u) && QOL_CANMAKE(u) && !(cur && cur !== u && !QOL_CANMAKE(cur) && window.QOL_EATS && QOL_EATS(u, cur))); if (JOURNEY && !c.length && cur && !blockerOf(cur)) id = cur.id; if (c.length) id = (c.find(u => u.id === kept) || c[0]).id; kept = id; }
    for (let n = 0, q; n < 9 && id && (q = blockerOf(UPGRADES.find(x => x.id === id))) && !q.locked && UPGRADES.includes(q); n++) id = q.id;    
    if (id) { const u = UPGRADES.find(x => x.id === id), miss = Object.keys(u.mats || {}).filter(k => have(k) < u.mats[k]), road = miss.find(k => ROAD[k] && !ROAD[k][0]());
      let text; if (road) text = `The way on needs ${nm(road)}. It grows at the end of ${ROAD[road][1]}` + (road === 'northlight' ? lightBring() : '');
      else if (miss.length) { const k = miss[0], r = RECIPES.find(q => q.out === k); text = `The way on: ${u.name}. Still short of ${miss.map(m => u.mats[m] - have(m) + ' ' + nm(m, u.mats[m] - have(m))).join(', ')}` + (r ? ` (${nm(k)} is smelted from ${Object.keys(r.in).map(q => nm(q)).join(' and ')})` : ''); }
      else text = `The way on: ${u.name}. You have everything for it (${(TRACKS.find(t => t.id === u.track) || {}).name || 'workbench'})`;
      v = { id, u, text, ready: !miss.length, road: road || null };
        const n = (climb ? SPINE : SPINE.slice(SPINE.indexOf(id) + 1)).filter(q => q !== id).map(q => UPGRADES.find(x => x.id === q)).find(x => x && !S.up[x.id] && !x.locked); v.next = n || null; if (climb) { v.climb = climb; v.at = road ? ROAD[road][1] : ''; } }
    if (JOURNEY && v && climb) v.ride = toRide(); last = { S, v, n: Object.keys(S.up).length }; return v; };
   
  const IN = { geyserite: () => ST.cable7, northlight: () => ST.cable7, ivory: () => ST.cable7, skycoral: () => L6.open(), cogstone: () => ST.cable10, runeslate: () => L6.open(), anchorlead: () => L6.open(), sunglass: () => ST.cable12, emery: () => L7.open(), pumice: () => L7.open() };
  way.roadOpen = k => !!S && (k ? [k] : Object.keys(IN)).some(q => IN[q] && IN[q]() && !ROAD[q][0]()); way.waits = k => !!ROAD[k] && !ROAD[k][0]();  
  return way;
})();

 
{ const BRING = { ruinpostS: ['ruin', 's', 'done', { brass_ore: 8, sunbrass: 6, heart: 4, stone: 20 }], ruinpostD: ['ruin', 'd', 'done', { stone: 40, gear: 3, sunbrass: 2 }], emberpostW: ['ember', 'w', 'done', { gear: 4, sunbrass: 4, embersteel: 3, ember: 10 }], emberpostE: ['ember', 'e', 'done', { ember: 6, skyglass: 16, sunstone: 2, prism: 3 }], emberpostS: ['ember', 's', 'done', { glacier: 13, cloudsteel: 3 }] };
   
  const ROADOF = { ruinpostS: 'runeslate', ruinpostD: 'anchorlead', emberpostW: 'emery', emberpostE: 'sunglass', emberpostS: 'pumice' };
  window.ROAD_TAKES = left => { const o = {}; for (const id in BRING) { const [r, k, f, m] = BRING[id], b = S[r] && S[r][k] || {}; if (b[f] || Object.keys(b).some(q => b[q]) || !left.some(u => (u.mats || {})[ROADOF[id]])) continue; for (const q in m) o[q] = (o[q] || 0) + m[q]; } return o; };
  for (const id in BRING) { const st = stations.find(q => q.id === id); if (!st) continue; const [r, k, f, m] = BRING[id], use = st.use;
    st.use = function () { const b = S[r] && S[r][k] || {}; if (b[f] || Object.keys(b).some(q => b[q])) return use.call(this); const miss = Object.keys(m).filter(i => have(i) < m[i]); if (!miss.length) return use.call(this);
      const t0 = toast; let said = ''; try { toast = (t, ms) => { said = t; }; use.call(this); } finally { toast = t0; }
      toast(said + ' Scratched underneath: "Have these in the stockpile before you start: ' + miss.map(i => m[i] + ' ' + (ITEMS[i] ? ITEMS[i].name.toLowerCase() : i) + (m[i] > 1 && /bar$/i.test(ITEMS[i]?.name || '') ? 's' : '')).join(', ') + '."', 12000); }; } }

 
L6.forge([['sheart', { heart: 4, sunbrass: 6 }], ['dshack', { sunbrass: 2, gear: 3 }], ['wwheel', { gear: 4, sunbrass: 4 }], ['wrails', { embersteel: 3 }], ['sq5', { cloudsteel: 3, glacier: 3 }]]);
