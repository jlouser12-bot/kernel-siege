tap(0); run(.5); tap(0); run(2); document.getElementById('ui').style.display = 'none'; for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; S.seen.whole = S.seen.summit = 1; S.seen.drum = 1; computeStats(); run(.3); setLevel(2, 1);
const [D, K] = launchers.list, N = process => 0;
const fr = L => { const a = L.pads[0].pos, b = L.pads[L.pads.length - 1].pos, y = Math.atan2(b.x - a.x, b.z - a.z); return { a, b, y, f: V3(Math.sin(y), 0, Math.cos(y)), s: V3(Math.cos(y), 0, -Math.sin(y)) }; };
const snap = async (name, pos, at) => { camera.position.copy(pos); camera.lookAt(at); await shot(name); };
const P = (o, f, fd, s, sd, up) => o.clone().addScaledVector(f, fd).addScaledVector(s, sd).add(V3(0, up, 0));
{ const { a, b, y, f, s } = fr(D); put(a.x - f.x * 1.2 + s.x * 2.3, a.z - f.z * 1.2 + s.z * 2.3); hero.yaw = y - .5; run(.6); await snap('drum_close', P(a, f, -6.5, s, -2.2, 2.6), P(a, f, 3, s, .4, .6)); await snap('drum_top', P(a, f, -3.5, s, 0, 5), P(a, f, .5, s, 0, 0));
  D.cool = -1; hero.pos.set(a.x, a.y - .5, a.z); hero.grounded = true; B(0, 1); run(.2); for (let i = 0; i < 50; i++) advance(1 / 60); await snap('drum_flight', P(hero.pos, f, -7, s, 5, -1.5), P(hero.pos, f, 4, s, 0, 1)); for (let i = 0; i < 22; i++) advance(1 / 60); await snap('drum_flip', P(hero.pos, f, -3, s, 6, .5), P(hero.pos, f, 0, s, 0, 1)); B(0, 0); run(4); }
{ const { a, b, y, f, s } = fr(K); K.cool = -1; put(a.x - f.x * 1.5 - s.x * 2.4, a.z - f.z * 1.5 - s.z * 2.4); hero.yaw = y; run(.6); await snap('kite_row', P(a, f, -8, s, 4.5, 5), P(a, f, 8, s, 0, 3));
  hero.pos.set(a.x, a.y - .5, a.z); hero.grounded = true; run(.2); for (let i = 0; i < 135; i++) advance(1 / 60); await snap('kite_bounce', P(hero.pos, f, -6, s, -7, 3), P(hero.pos, f, 2, s, 0, .5)); await snap('kite_close', P(K.pads[1].pos, f, -4.5, s, -3, 2), K.pads[1].pos); run(6); }
return 1;
