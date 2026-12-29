const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1); const o = {};
if (!launchers.list.length) { launchers.add({ stat: 'drum1', kind: 'drum', A: ['crest1', 8.5, 5.5], B: ['crest2', -6.5, -3], upgrade: { id: 'n_drum1', track: 'network', name: 'Test drum', desc: '', mats: { steel: 1 }, fx: { drum1: 1 } } }); launchers.add({ stat: 'drum2', kind: 'buoys', hops: 3, A: ['belt2', -6.5, .5], B: ['crest1', 3.5, -7.2], upgrade: { id: 'n_drum2', track: 'network', name: 'Test kites', desc: '', mats: { steel: 1 }, fx: { drum2: 1 } } }); }
for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = 1; S.seen.summit = 1; computeStats(); run(.2); UI.close && state.panel && UI.close();
o.names = ['n_drum1', 'n_drum2'].map(i => UPGRADES.find(u => u.id === i).name); o.guide = GUIDE.filter(g => /drum/i.test(g.text)).length;
o.zipStations = stations.filter(s => s.id.startsWith('zip') && !s.hidden()).length;
const go = (L, i) => { L.cool = -1; const c = L.pads[i].pos; hero.pos.set(c.x, c.y - .5, c.z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); let top = -1e9, tt = 0; for (let k = 0; k < 900; k++) { advance(1 / 60); tt += 1 / 60; top = Math.max(top, hero.pos.y); if (!state.launch && k > 5 && hero.grounded) break; } return { pos: Pos(), top: +top.toFixed(1), time: +tt.toFixed(2), grounded: hero.grounded, cool: L.cool }; };
const [D, K] = launchers.list; o.pads = [D, K].map(L => L.pads.map(p => p.pos.toArray().map(v => +v.toFixed(1))));
o.drumUp = go(D, 0); run(1); o.stays = [Pos(), !!state.launch];
o.kiteUp = go(K, 0); run(.5); o.safe = [safe.toArray().map(v => +v.toFixed(1)), lastCamp.toArray().map(v => +v.toFixed(1))]; o.kiteDown = go(K, K.pads.length - 1); run(.5); o.drumDown = go(D, 1);
// leave the arc with the wings
{ D.cool = -1; const c = D.pads[0].pos; hero.pos.set(c.x, c.y - .5, c.z); hero.grounded = true; run(1.2); o.mid = [Pos(), !!state.launch]; const y0 = hero.pos.y; B(0, 1); let top = -1e9; for (let k = 0; k < 240; k++) { advance(1 / 60); top = Math.max(top, hero.pos.y); } o.bail = { launch: !!state.launch, glide: +hero.glide.toFixed(2), y0: +y0.toFixed(1), top: +top.toFixed(1), pos: Pos() }; B(0, 0); }
o.gtext = GUIDE.filter(g => /drum/i.test(g.text)).map(g => g.text); o.errs = errs; return o;
