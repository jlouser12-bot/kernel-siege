setLevel(0, .6); const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); await new Promise(r => setTimeout(r, 3000)); S.seen.wings = 1; S.seen.letter = 1; if (S.settings) S.settings.lowHint = 0;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); const out = {};
const wait = async n => { for (let i = 0; i < n; i++) { renderFrame(); await new Promise(r => setTimeout(r, 1000)); run(.02); } };
S.stock = { copper: 600, tin: 400, iron: 500, steel: 300, skyglass: 300, stormsilver: 200, stone: 200, copper_ore: 400, sunstone: 120, bronze: 200 }; S.pack = { storm_ore: 60 }; run(4.5);
const sl = orders.slots, b = orders.board, at = i => { hero.pos.set(sl[i].st.x, 0, sl[i].st.z); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.grounded = true; hero.vel.set(0, 0, 0); hero.yaw = b.yaw + Math.PI; run(.3); };
at(1); state.camYaw = b.yaw + .35; state.camPitch = .12; state.dist = 5; run(1); await wait(4); await shot('op_board');
const fillable = () => [0, 1, 2].find(i => S.orders.slate[i] && !S.orders.slate[i].done && sl[i].st.prompt().startsWith('Fill'));
let i = fillable(); out.first = i; if (i != null) { at(i); const c0 = S.coin; sl[i].st.use(); run(.1); await shot('op_thump0'); run(.12); await shot('op_thump1'); run(.6); await shot('op_sealed'); out.paid = S.coin - c0; }
S.orders.stamps = 3; i = fillable(); if (i != null) { at(i); sl[i].st.use(); run(1.3); state.camPitch = .0; state.dist = 7; run(.3); await shot('op_parcel'); run(1.2); await shot('op_parcel2'); const pk = Object.values(S.pack).reduce((a, c) => a + c, 0); run(3.5); out.parcel = Object.values(S.pack).reduce((a, c) => a + c, 0) - pk; }
state.camPitch = .12; state.dist = 5; for (const o of S.orders.slate) if (o && o.done) o.done = S.playtime + .5; run(3.2); await shot('op_writing'); run(2); await shot('op_written'); out.prompts = [0, 1, 2].map(i => sl[i].st.prompt().slice(0, 50));
out.errs = errs; return out;
