const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 140)));
tap(0); run(.5); tap(0); run(3); const o = {}; document.getElementById('title').style.display = 'none'; S.seen.whole = 1; o.no = kit.place('crate'); 
S.up.w_kit = 1; computeStats(); S.stock = { bronze: 20, steel: 20, sunstone: 3, skyglass: 3 }; const c0 = colliders.length, s0 = stations.length;
hero.pos.set(main.x + 4, groundAt(main.x + 4, main.z + 10, 500), main.z + 10); hero.yaw = 1; hero.grounded = true; run(.5); UI.open('pack'); run(.2); o.packRow = /Set something down/.test(document.body.textContent); UI.open('kit'); run(.2); o.kitPanel = /Supply crate/.test(document.body.textContent) && /Camp brazier/.test(document.body.textContent); await shot('kitpanel'); UI.close();
const tryP = k => { for (let i = 0; i < 12; i++) { hero.yaw = i * .52; if (kit.place(k)) return i; } return -1; }; o.crate = tryP('crate'); o.fire = tryP('fire'); o.lamp = tryP('lamp'); hero.yaw = kit.live[2] ? Math.atan2(kit.live[2].x - hero.pos.x, kit.live[2].z - hero.pos.z) : 0; o.stock = { ...S.stock }; o.placed = S.placed.length; o.overlap = kit.place('lamp'); run(.3);
S.clock = .9; state.camYaw = 2.2; state.camPitch = .3; state.dist = 8; look.copy(hero.pos); run(1); await shot('kit');
const cr = kit.live[0]; hero.pos.set(cr.x + 1.2, cr.y + .1, cr.z); S.pack = { stone: 7 }; run(.4); tap(2); run(.4); o.unload = [{ ...S.pack }, S.stock.stone]; tap(2); run(.4); o.pick = [S.placed.length, S.stock.bronze, S.stock.steel, kit.live.length];
// near bench should refuse
const b = stations.find(s => s.id === 'bench'); hero.pos.set(b.x - 1.2, groundAt(b.x, b.z, 500), b.z); hero.yaw = Math.PI / 2; run(.3); o.nearBench = kit.place('lamp');
// save and reload
const json = JSON.stringify(S); const n1 = kit.live.length; S.placed = JSON.parse(json).placed; kit.load(); o.reload = [n1, kit.live.length, colliders.length - c0, stations.length - s0, fires.filter(f => f.lit).length];
// warm on frost with a camp brazier
for (const u of UPGRADES) if (!u.locked && !['f_sky', 'f_sun'].includes(u.id)) S.up[u.id] = 1; computeStats(); run(.3); hero.pos.set(frost1.x - 3, groundAt(frost1.x - 3, frost1.z - 9, 500), frost1.z - 9); hero.yaw = 0; hero.grounded = true; run(.3); cold.w = .5; o.fr = tryP('fire'); run(5); o.warm = +cold.w.toFixed(2);
o.lights = 0; scene.traverse(x => { if (x.isPointLight) o.lights++; }); o.errs = errs; return o;
