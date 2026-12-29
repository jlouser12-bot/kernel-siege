document.getElementById('title').style.display = 'none'; const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); const out = {};
// auto unload
const s = stations.find(q => q.id === 'stock'); S.pack = { copper_ore: 9, tin_ore: 4, copper: 3, relic: 1 }; const c0 = S.stock.copper_ore || 0;
hero.pos.set(s.x + 9, s.pile.position.y + .2, s.z); hero.vel.set(0, 0, 0); run(.5); hero.pos.set(s.x + 2.6, s.pile.position.y + .2, s.z + .4); run(.25); renderFrame(); await shot('au1'); run(1.2);
out.auto = [JSON.stringify(S.pack), (S.stock.copper_ore || 0) - c0];
// barge
S.up.a_ship = 1; computeStats(); run(.3); out.cap = ST.skiff; out.home = S.barge && S.barge.mode;
const far = ISLES.reef1; hero.pos.set(far.x, far.y + far.local(0, 0) + .1, far.z); hero.vel.set(0, 0, 0); run(1); hero.grounded = true; skiff.call(); out.mode1 = S.barge.mode; out.k0 = S.barge.k;
let t = 0; while (S.barge.mode === 'out' && t < 200) { run(1); t++; } out.tOut = t; out.mode2 = S.barge.mode; run(.3); renderFrame(); await shot('barge1');
S.pack = { iron_ore: 30, copper: 2 }; const st = stations.find(q => q.id === 'skiff'); out.dst = +Math.hypot(hero.pos.x - st.x, hero.pos.z - st.z).toFixed(1); out.hidden = st.hidden(); out.prompt = st.prompt(); st.use(); out.aboard = JSON.stringify(S.barge.items); out.pack = JSON.stringify(S.pack);
run(.2); renderFrame(); await shot('barge2'); const i0 = S.stock.iron_ore || 0; skiff.call(); out.mode3 = S.barge.mode; t = 0; while (S.barge.mode === 'back' && t < 200) { run(1); t++; } out.tBack = t; out.mode4 = S.barge.mode; out.got = (S.stock.iron_ore || 0) - i0;
// gull migration ran?
out.errs = errs; return out;
