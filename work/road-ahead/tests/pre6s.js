// shared start for layer six tests: begin play, own everything, stand on the first ruin
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
tap(0); run(.5); tap(0); run(2); document.getElementById('title').style.display = 'none'; S.seen.whole = 1; S.seen.summit = 1;
for (const u of UPGRADES) if (!u.locked && !/^(a_|f_|c_|p_)/.test(u.id)) S.up[u.id] = 1; window.__real = 1; computeStats(); S.stock.gear = 40; S.stock.sunbrass = 40; S.stock.heart = 20; S.stock.stone = 400; run(.3);
const o = {}; window.toasts = []; { const t0 = toast; toast = (a, b) => { toasts.push(a.slice(0, 70)); t0(a, b); }; }
const st = id => stations.find(s => s.id === id), use = id => { const s = st(id); if (s.hidden && s.hidden()) return 'hidden'; s.use(); return toasts[toasts.length - 1]; };
const stand = (x, y, z) => { hero.pos.set(x, y, z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
const goto = id => { const s = st(id); stand(s.x + .6, groundAt(s.x + .6, s.z + .6, (s.y ?? 400) + 1.5), s.z + .6); run(.2); return nearestStation()?.id; };
const cam = (yaw, pitch, dist) => { state.camYaw = yaw; state.camPitch = pitch; state.dist = dist; look.copy(hero.pos); run(.6); };
