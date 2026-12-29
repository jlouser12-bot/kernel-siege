const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
tap(0); run(.5); tap(0); run(2.5); const o = {};
for (const u of UPGRADES) if (!u.locked && u.id !== 'a_vent2') S.up[u.id] = 1; S.seen.whole = 1; S.seen.summit = 1; computeStats(); run(.2); if (state.panel) UI.close();
o.lift = ST.ventLift; o.cat = ['a_balloon', 'a_vent1', 'a_vent2', 'a_storm'].map(i => UPGRADES.findIndex(u => u.id === i));
window.put = (x, z) => { hero.pos.set(x, groundAt(x, z, 900), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.fade = 1; state.falling = false; };
const hintT = () => document.getElementById('drumHint').textContent;
const c1 = ISLES.crest1; const clear = (px, pz, r) => !colliders.some(c => Math.hypot(c.x - px, c.z - pz) < c.r + r);
let sp = null; for (let lx = -10; lx <= 10 && !sp; lx += 1) for (let lz = -10; lz <= 10 && !sp; lz += 1) { const x = c1.x + lx, z = c1.z + lz; if (groundAt(x, z, 900) > -1000 && clear(x, z, 3.2) && clear(x - (x - c1.x) * .0, z, 3.2) && !stations.some(s => Math.hypot(s.x - x, s.z - z) < 5)) sp = [x, z]; }
o.sp = sp; put(sp[0], sp[1]); state.camYaw = Math.atan2(sp[0] - c1.x, sp[1] - c1.z); state.camPitch = .2; S.pack = {}; S.stock = {}; run(.3);
UI.open('pack'); run(.2); o.rows = [...document.querySelectorAll('.row')].map(r => r.textContent.slice(0, 40)).filter(t => /bellows|drum/i.test(t)); UI.close(); run(.1);
launchers.beginV(); run(.3); o.aiming = !!launchers.aim; for (let y = 0; y < 6.3 && !launchers.aim.ok; y += .3) { state.camYaw = y; run(.1); } o.yaw = state.camYaw; o.ok = launchers.aim.ok; o.hint1 = hintT(); const y0 = hero.pos.y; tap(0); run(.4); o.builtEmpty = S.vents.length; o.jumped = +(hero.pos.y - y0).toFixed(2);
S.pack = { steel: 5, stormsilver: 5 }; run(.2); o.hint2 = hintT(); tap(0); run(.3); o.built = S.vents.length; o.pack = { ...S.pack }; o.aimAfter = !!launchers.aim;
if (!S.vents[0]) return o; const d = S.vents[0]; o.d = d; o.ground = +groundAt(d.x, d.z, 900).toFixed(2);
// ride: walk into the column, jump, hold jump to open the wings
const ride = () => { hero.pos.set(d.x + 1.2, d.y, d.z); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); tap(0); run(.12); tap(0); run(.12); B(0, 1); let top = 0; for (let k = 0; k < 60 * 14; k++) { advance(1 / 60); top = Math.max(top, hero.pos.y); } const r = { t10: 0, top: +(top - d.y).toFixed(2), glide: +hero.glide.toFixed(2), y: +(hero.pos.y - d.y).toFixed(2) }; B(0, 0); run(3); return r; };
o.ride1 = ride();
// let go at the top, jump again (air jump), reopen: how much higher can he get
hero.pos.set(d.x + 1.2, d.y, d.z); hero.vel.set(0, 0, 0); hero.grounded = true; run(.2); tap(0); run(.12); tap(0); run(.12); B(0, 1); run(8); o.atTop = +(hero.pos.y - d.y).toFixed(2); B(0, 0); run(.08); let top2 = hero.pos.y; tap(0); B(0,1); for (let k = 0; k < 240; k++) { advance(1 / 60); top2 = Math.max(top2, hero.pos.y); } B(0,0); o.trick = +(top2 - d.y).toFixed(2); run(4);
// lift, take apart
put(d.x + 1.8, d.z); run(.3); o.prompt = document.getElementById('prompt')?.textContent; tap(2); run(.3); o.lifted = [S.vents.length, !!launchers.aim, launchers.aim?.kind]; tap(1); run(.3); o.apart = [S.vents.length, { ...S.pack }, vents.filter(v => v.built).length];
// upgrade raises all
S.up.a_vent2 = 1; computeStats(); launchers.beginV(); run(.3); tap(0); run(.3); o.lift2 = ST.ventLift; o.v2 = vents.filter(v => v.built).map(v => +(v.y1 - v.y0).toFixed(1));
// limit
o.save = JSON.parse(JSON.stringify(S)).vents; o.errs = errs; return o;
