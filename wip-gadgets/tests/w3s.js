setLevel(0, .6); const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; S.seen.letter = 1;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); run(.5); const out = {};
const pts = []; for (const k in ISLES) { const I = ISLES[k]; for (const [dx, dz] of [[0, 0], [3, 2], [-3, 3], [2, -4], [-5, -2], [6, 0], [0, 7]]) { const y = groundAt(I.x + dx, I.z + dz, 999); if (y > -50 && Math.abs(y - I.y) < 30) { pts.push({ x: I.x + dx, y, z: I.z + dz, k }); break; } } }
let ok = 0, bad = [], over = 0, ratio = [], laneHit = 0, north = 0; for (const p of pts) { if (Math.hypot(p.x - streams.vane.x, p.z - streams.vane.z) < 60) continue; const r = streams.route(p); if (!r.ok) { bad.push(p.k + (r.lane ? ':lane' : ':rock')); continue; } ok++; ratio.push(r.len / r.d); let top = -1e9; for (let i = 0; i <= 96; i++) { top = Math.max(top, r.P[i * 3 + 1]); if (!p.k.startsWith('crestn') && roadN.lane({ x: r.P[i * 3], y: r.P[i * 3 + 1], z: r.P[i * 3 + 2] })) laneHit++; } if (top > p.y + 6.01 && top > streams.vane.y + 8.01) over++; if (p.k.startsWith('crestn')) north++; }
ratio.sort((a, b) => a - b); out.routes = { tried: ok + bad.length, ok, bad, over, laneHit, north, ratioMin: +ratio[0].toFixed(2), ratioMed: +ratio[ratio.length >> 1].toFixed(2), ratioMax: +ratio[ratio.length - 1].toFixed(2) };
/* limits */
S.streams = []; const go = (k, dx, dz) => { const I = ISLES[k]; hero.pos.set(I.x + dx, 0, I.z + dz); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; hero.vel.set(0, 0, 0); run(.25); };
const tryPlant = k => { for (const [dx, dz] of [[3, 3], [-4, 2], [5, -4], [0, 6], [-6, -5], [8, 0], [-8, 3], [2, -8]]) { go(k, dx, dz); const n = S.streams.length; streams.plant(); if (S.streams.length > n) return true; } return false; };
out.plants = ['crestw7', 'crests7', 'crest1', 'frost3', 'main'].map(k => ISLES[k] ? tryPlant(k) : null); out.count = S.streams.length; run(.3); out.rts = streams.routes.map(r => [r.b.k, r.ok, Math.round(r.len)]);
/* holding air only exists inside a stream and while gliding */
out.holdIdle = streams.hold.y1; const js = JSON.stringify(S.streams); S.streams = JSON.parse(js); run(.3); out.reload = streams.routes.length;
/* tier 0: nothing shows */
for (const u of STREAM.upgrades) delete S.up[u.id]; computeStats(); run(.5); out.off = { tier: ST.stream || 0, st: stations.find(s => s.id === 'windvane').hidden() }; S.up.n_stream1 = 1; computeStats(); run(.3); out.t1 = ST.stream;
const t0 = performance.now(); for (let i = 0; i < 300; i++) run(1 / 60); out.ms = +((performance.now() - t0) / 300).toFixed(2); out.errs = errs; return out;
