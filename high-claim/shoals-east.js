'use strict';
 
 
 
 
if (window.SH) SH.ray = (() => {
  const Sv = () => SH.bucket('e'), K = SH.K, I = SH.road('e'), hub = SH.isles.shoal2, sideI = I[8];
  const done = () => !!Sv().done, tame = k => !!(S && S.shoal && S.shoal.e && S.shoal.e['r' + k]);
  SH.live.e = true;

   
  const backA = C('#274268'), backB = C('#4d78aa'), edgeC = C('#9fc4e6'), spot = C('#f4f9ff'), belly = C('#eef2f6'), eye = C('#14161f');
  const W = 3.3, H0 = .2, zL = a => 1.75 - 2.5 * Math.pow(a, 1.35), zT = a => -1.55 + .85 * Math.pow(a, .75), th = (a, c) => .46 * Math.pow(Math.max(0, 1 - a), 1.15) * Math.pow(Math.max(0, Math.sin(Math.PI * c)), .65), topY = (a, c) => th(a, c) + .2 * a * a;
   
  function surf(a0, a1, side, top, ox = 0) { const NA = Math.max(2, Math.round((a1 - a0) * 13)), NC = 9, pos = [], ix = []; for (let i = 0; i <= NA; i++) { const a = lerp(a0, a1, i / NA); for (let j = 0; j <= NC; j++) { const c = j / NC; pos.push(side * a * W - ox, (top ? th(a, c) : -.42 * th(a, c)) + .2 * a * a, lerp(zL(a), zT(a), c)); } }
    const flip = (side > 0) !== top; for (let i = 0; i < NA; i++) for (let j = 0; j < NC; j++) { const p = i * (NC + 1) + j, q = p + NC + 1; if (flip) ix.push(p, p + 1, q, p + 1, q + 1, q); else ix.push(p, q, p + 1, p + 1, q, q + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  const backFn = ox => (v, c) => { const a = Math.abs(v.x + ox) / W, ch = clamp((zL(a) - v.z) / Math.max(.05, zL(a) - zT(a))); c.copy(backA).lerp(backB, clamp(a * 1.3 + .15 * noise(v.x * 1.5, 2, v.z * 1.5))); if (ch > .86) c.lerp(edgeC, (ch - .86) / .14 * .8); return c; };
   
  function spots(seed, a0, a1, side, ox = 0) { const out = [], R = rng(seed); for (let i = 0; i < 26; i++) { const a = R(), c = .18 + R() * .6, r = .07 + R() * .1; if (a < a0 || a >= a1 || (a > .8)) continue; out.push(move(new T.CircleGeometry(r * (1 - a * .4), 7), side * a * W - ox, topY(a, c) + .012, lerp(zL(a), zT(a), c), -1.5708 + (c - .5) * .5, 0, -side * a * .35)); } return out; }
  function rayGeo(seed) {
    const body = [surf(0, H0, 1, true), surf(0, H0, -1, true), surf(0, H0, 1, false), surf(0, H0, -1, false)].map(g => paint(g, (v, c) => v.y < .2 * (v.x / W) ** 2 - .001 ? c.copy(belly) : backFn(0)(v, c)));
    const horn = s => paint(move(new T.SphereGeometry(.2, 8, 6), s * .34, .1, 1.82, .2, 0, 0, .8, .5, 1.9), backFn(0)), eyeG = s => paint(move(new T.SphereGeometry(.07, 6, 5), s * .56, .2, 1.18), eye);
    const tail = paint(move(new T.ConeGeometry(.09, 3.6, 5), 0, .08, -3.2, -1.5708, 0, 0), backA), fin = paint(move(new T.ConeGeometry(.16, .5, 4), 0, .3, -1.45, -.5, 0, 0, .3, 1, 1), backA);
    const sp = (v, c) => c.copy(spot);
    const wing = s => merge([paint(surf(H0, 1, s, true, s * H0 * W), backFn(s * H0 * W)), paint(surf(H0, 1, s, false, s * H0 * W), belly), ...spots(seed + (s > 0 ? 50 : 90), H0, 1, s, s * H0 * W).map(g => paint(g, sp))]);
    return { body: merge([...body, horn(1), horn(-1), eyeG(1), eyeG(-1), tail, fin, ...spots(seed, 0, H0, 1).map(g => paint(g, sp)), ...spots(seed + 7, 0, H0, -1).map(g => paint(g, sp))]), wl: wing(-1), wr: wing(1) };
  }
  const NL = !!(window.HELD && window.HELD.nolockfar), mat = MAT.prop, rays = [], tmp = V3(), tmp2 = V3();
  function ray(k, A, B, o = {}) {
    const g = rayGeo(k * 3 + 1), grp = new T.Group(), body = new T.Mesh(g.body, mat), wl = new T.Mesh(g.wl, mat), wr = new T.Mesh(g.wr, mat); wl.position.x = -H0 * W; wr.position.x = H0 * W; grp.add(body, wl, wr); if (o.extra) grp.add(o.extra);
    const sc = (o.scale || 1) * 1.2; grp.scale.setScalar(sc); SH.grp.add(grp); const len = Math.hypot(B.x - A.x, B.z - A.z), sx = -(B.z - A.z) / len, sz = (B.x - A.x) / len, bend = o.bend === undefined ? (k % 2 ? 9 : -9) : o.bend;
    const r = { k, grp, wl, wr, A, B, len, s: 0, at: 0, state: 'idle', t: 0, sc, yaw: 0, tame: o.tame || (() => tame(k)), deck: L6.deck({ x: A.x, y: A.y, z: A.z, r: 1.55 * sc, on: false }), mid: V3((A.x + B.x) / 2 + sx * bend * .5, 0, (A.z + B.z) / 2 + sz * bend * .5), ph: k * 1.7, speed: o.speed || 6.5, onLand: o.onLand };
    const dip = NL ? clamp(6.5 / len, .2, .45) : .2;  
    r.point = (s, out) => { const u = 1 - s, w = Math.sin(s * Math.PI) * bend; out.set(A.x * u + B.x * s + sx * w, 0, A.z * u + B.z * s + sz * w); const e = clamp(Math.min(s, 1 - s) / dip), ee = e * e * (3 - 2 * e); out.y = lerp(A.y * u + B.y * s - .46 * sc, SH.sea(out.x, out.z) + .45, ee); return out; };
    SH.follow(grp, grp.position, 240); rays.push(r); return r;
  }
  const edge = (a, b, sc = 1) => { const p = SH.rim(a, b.x, b.z, .7), d = Math.hypot(b.x - a.x, b.z - a.z); p.x += (b.x - a.x) / d * Math.max(1.86 * sc - .2, 1.2); p.z += (b.z - a.z) / d * Math.max(1.86 * sc - .2, 1.2); return p; };    
  const R = [ray(0, edge(hub, I[1]), edge(I[1], hub))]; for (let k = 1; k <= 4; k++) R[k] = ray(k, edge(I[k], I[k + 1]), edge(I[k + 1], I[k]));
   
  const midP = V3().lerpVectors(I[5], I[6], .5), mA = V3(midP.x - 2.1, -40, midP.z), mB = V3(midP.x + 2.1, -40, midP.z); for (const m of [mA, mB]) m.y = -99;    
  R[5] = ray(5, edge(I[5], I[6], .8), mA, { scale: .8, bend: 5, speed: 7.5 }); const R5b = ray(5.5, edge(I[6], I[5], .8), mB, { scale: .8, bend: -5, speed: 7.5, tame: () => tame(5) });
  if (NL) { R[5].speed = 5; R5b.speed = 4.5; }
   
  const garden = (() => { const P = [paint(move(new T.SphereGeometry(1, 10, 5, 0, 6.283, 0, 1.2), 0, .12, -.1, 0, 0, 0, .8, .22, 1.2), (v, c) => c.set('#5d8f5a').lerp(C('#a8c96a'), clamp(noise(v.x * 4, 1, v.z * 4) + .5)))]; for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .2 + (i % 3) * .22; P.push(paint(move(rough(ICO(.13 + (i % 2) * .06, 1), .2, 3, i), Math.cos(a) * d, .34 + (i % 2) * .05, Math.sin(a) * d * 1.5 - .1), i % 3 ? C('#4f9a62') : C('#ffd0dc'))); } P.push(paint(move(CYL(.02, .03, .5, 5), .1, .5, .3), K.woodD), paint(move(ICO(.07, 1), .1, .78, .3), C('#ffe9a8'), 1.6)); return new T.Mesh(merge(P), mat); })();
  R[6] = ray(6, edge(I[6], I[7], 1.5), edge(I[7], I[6], 1.5), { scale: 2.1, bend: 26, speed: 4.2, extra: garden });
  const RS = ray(7, edge(I[5], sideI, .7), edge(sideI, I[5], .7), { scale: .7, bend: 3, tame: () => tame(5) });
  const ALL = [...R, R5b, RS]; for (const r of ALL) r.isl = [r.A, r.B].map(e => SH.mine.reduce((b, i) => Math.hypot(i.x - e.x, i.z - e.z) - i.R < Math.hypot(b.x - e.x, b.z - e.z) - b.R ? i : b));

   
  let now = 0; const heroOn = r => r.deck.on && L6.onDeck(r.deck);
  tick.push((t, dt) => { if (!S || !SH.open()) return; now += dt; const hp = hero.pos, cp = camera.position; mA.y = mB.y = NL ? SH.sea(midP.x, midP.z) + .94 : 0;
    for (const r of ALL) { if (Math.hypot(cp.x - r.mid.x, cp.z - r.mid.z) > 270) { r.deck.on = false; continue; }
      const g = r.grp, tm = r.tame(), flap = Math.sin(now * (tm ? 2.1 : 1.6) / Math.sqrt(r.sc) + r.ph); let px, py, pz, yaw;
      if (!tm) {  
        const a = now * .16 + r.ph, rad = 7 + r.sc * 2; px = r.mid.x + Math.cos(a) * rad; pz = r.mid.z + Math.sin(a) * rad; py = SH.sea(px, pz) + .3; yaw = Math.atan2(-Math.sin(a), Math.cos(a)); r.deck.on = false; r.s = 0; r.state = 'idle'; r.tgt = undefined; }
      else { const on = heroOn(r), dA = Math.hypot(hp.x - r.A.x, hp.z - r.A.z), dB = Math.hypot(hp.x - r.B.x, hp.z - r.B.z), end = r.half ? 0 : 1;
        if (r.state === 'idle') { r.t += dt; if (on) { if (r.t > 1.1 && !r.hold) { r.state = 'go'; r.tgt = r.s < .5 ? 1 : 0; sfx('drop', .5, .5); } } else { r.t = 0; r.hold = false; const want = dA < dB ? 0 : 1; if (Math.min(dA, dB) < 60 && Math.abs(r.s - want) > .01) { r.state = 'go'; r.tgt = want; } } }
        if (r.state === 'go') { const d = r.tgt - r.s, v = r.speed / r.len * (on ? 1 : 2.2), ease = clamp(Math.min(Math.abs(d), 1 - Math.abs(d) + .08) * 9 + .12); r.s += Math.sign(d) * Math.min(Math.abs(d), v * ease * dt); if (Math.abs(r.tgt - r.s) < .002) { r.s = r.tgt; r.state = 'idle'; r.t = 0; r.hold = on; if (on && r.onLand) r.onLand(r.s); } }
        r.point(r.s, tmp); r.point(clamp(r.s + (r.state === 'go' ? Math.sign(r.tgt - r.s) : (r.s < .5 ? 1 : -1)) * .02), tmp2); px = tmp.x; py = tmp.y; pz = tmp.z; yaw = Math.atan2(tmp2.x - px, tmp2.z - pz); r.deck.on = true; }
       
      let dy = Math.atan2(Math.sin(yaw - r.yaw), Math.cos(yaw - r.yaw)); dy *= 1 - Math.exp(-3 * dt); r.yaw += dy; const bob = Math.sin(now * 1.3 + r.ph) * .06;
       
      let leap = 0, nose = 0; { const idle = !tm || (r.state === 'idle' && !heroOn(r)); r.jt = (r.jt || 0) + dt; const every = 7 + (r.ph * 3.1) % 5; if (r.jt > every) { const k = (r.jt - every) / 1.5; if (k >= 1 || !idle) r.jt = idle ? 0 : every; else { leap = Math.sin(Math.PI * k) * 1.7 * Math.sqrt(r.sc); nose = -Math.cos(Math.PI * k) * .55; if (k < .08 || k > .9) SH.foam(px, pz, 1.6 * r.sc, 7, r.ph + k * 9); } } }
      py += leap; g.position.set(px, py + bob, pz); g.rotation.set(flap * .03 + nose, r.yaw, -dy * 6 + Math.sin(now * .7 + r.ph) * .03); const amp = r.deck.on && L6.onDeck(r.deck) ? .1 : .3, lag = Math.sin(now * (tm ? 2.1 : 1.6) / Math.sqrt(r.sc) + r.ph - .5); r.wl.rotation.z = -flap * amp - .04; r.wr.rotation.z = flap * amp + .04; r.wl.rotation.x = r.wr.rotation.x = lag * amp * .25;
      r.deck.x = px; r.deck.y = py + bob + .44 * r.sc; r.deck.z = pz; r.deck.spin = r.deck.on ? dy : 0;
      if (tm) { const far = r.s > .5; if (r.state === 'go') SH.hold(r.deck); else if (!(far && (r.B === mA || r.B === mB))) { const e = far ? r.B : r.A, i = r.isl[far ? 1 : 0], q = Math.hypot(i.x - e.x, i.z - e.z); SH.hold(r.deck, (i.x - e.x) / q, (i.z - e.z) / q); } }    
      if (py - SH.sea(px, pz) < 1.3) SH.foam(px, pz, 2.3 * r.sc, r.sc > 1.5 ? 9 : 5, r.ph, undefined); }
    if (NL) L6.carry();  
     
    const my = SH.sea(midP.x, midP.z) + .5; mA.y = mB.y = my + .46 * .96;
  });

   
  const won = (k, text) => { Sv()['r' + k] = 1; Save.tick('big'); UI.bump(); sfx('build'); sfx('ding', .7, .8); toast(text, 9000); };
  const P = i => I[i].props;
   
  { const [x, y, z] = SH.post(hub, 6.2, -1.6, 1.3); hub.props.push(paint(move(new T.ConeGeometry(.22, .6, 8), x, y + 1.62, z, 0, 0, 1.2), K.shell), paint(move(TOR(.16, .06, 6, 10), x - .12, y + 1.55, z, 0, 1.57, 0), K.shell));
    stations.push({ id: 'shr0', name: 'A conch on a post', x, z, y, r: 2, hidden: () => !SH.open() || tame(0), prompt: () => 'Blow the conch', use: () => won(0, 'One long low note goes out over the cloud. Out in the gap the cloud humps, and something broad and spotted turns toward you without any hurry at all. It stops at the rim and waits, like a cart at a curb. Step on.') }); }
   
  { const [x, y, z] = SH.at(I[1], 4.6, 2.6); P(1).push(paint(move(new T.BoxGeometry(1.5, .35, .6), x, y + .5, z, 0, .5, 0), SH.woodFn), paint(move(new T.BoxGeometry(.12, .5, .12), x - .5, y + .25, z - .3), SH.woodFn), paint(move(new T.BoxGeometry(.12, .5, .12), x + .5, y + .25, z + .3), SH.woodFn)); colliders.push({ x, z, r: .7, y0: y - 1, y1: y + .8 });
    const salt = new T.Mesh(paint(move(rough(ICO(.3, 1), .25, 3, 4), 0, 0, 0, 0, 0, 0, 1.8, .5, .8), K.pale), mat); salt.position.set(x, y + .72, z); salt.rotation.y = .5; SH.grp.add(salt); tick.push(() => { if (S) salt.visible = tame(1); });
    stations.push({ id: 'shr1', name: 'An empty lick trough', x, z, y, r: 2, hidden: () => !SH.open() || tame(1), prompt: () => 'Look at the trough', use: () => { if (have('salt') < 3) { sfx('deny'); toast(`A trough at the rim, worn smooth on the seaward side by something large and patient. There are white crumbs in the corners. 3 pieces of spring salt would fill it. You have ${have('salt')}.`, 9000); return; } take('salt', 3); won(1, 'You fill the trough. The ray that has been circling out there comes in at once, lays its chin on the rim, and licks the trough clean with great care. Then it turns side-on and waits for you.'); } }); }
   
  NODE_TYPES.netfloat = { name: 'An old net float', item: 'glowsilk', hp: 60, drops: 1, tier: 0, regrow: 1e9, open: n => SH.open() && !tame(2) };
  { const fg = paint(merge([move(ICO(.5, 1), 0, .55, 0), move(TOR(.5, .06, 5, 12), 0, .55, 0, 1.5708), move(TOR(.5, .06, 5, 12), 0, .55, 0), move(CYL(.04, .04, .9, 5), .5, .2, .3, .6, 0, .8)]), (v, c) => c.copy(v.y > .5 ? K.red : K.pale).multiplyScalar(.8 + .2 * noise(v.x * 5, v.y * 5, v.z * 5)));
    const fl = [[4.8, -2.2], [5.4, .4], [3.6, 2.9]].map(([lx, lz]) => L6.node('netfloat', 'shoale2', lx, lz, 1, fg)); let told = false;
    tick.push(() => { if (!S || !SH.open() || tame(2)) return; if (fl.every(n => n && !n.alive)) won(2, 'The last float splits and the net slides off the rim into the cloud. Out in the gap a ray that has been swimming in a very small circle finds that it can swim in a large one. It tries that twice, and then it comes to see who did it.'); });
    SH.board(I[2], -1.5, 3.4, 2.4, 'shb2', 'A painted board', () => tame(2) ? 'Painted: a ray, and round it a ring of floats crossed out.' : 'Painted: a ray, and round it a ring of floats, and a pick. Someone lost a net off this rim a long time ago, and the three floats still on the rock are holding the rest of it across the gap like a fence.'); }
   
  { const [x, y, z] = SH.post(I[3], 4.4, 3.2, 1.1); let w = null;
    stations.push({ id: 'shr3', name: 'A worn place by the rim', x, z, y, r: 1.8, hidden: () => !SH.open() || tame(3), prompt: () => w ? 'Keep still' : 'Sit down and wait', use: () => { if (w) return; w = { t: 0, p: hero.pos.clone() }; toast('You sit down by the post. The ray out there is a young one, and it has stopped swimming to look at you. Keep still.', 5000); } });
    tick.push((t, dt) => { if (!w || !S) return; if (hero.pos.distanceTo(w.p) > .6) { w = null; sfx('deny'); toast('It shied. It will come if you sit and do not move.', 4000); return; } w.t += dt; if (w.t > 6) { w = null; won(3, 'It comes in a foot at a time, the way a cat crosses a room it has decided not to be afraid of. When its wing touches the rim beside you it stays there.'); } }); }
   
  { const [x, y, z] = SH.at(I[4], 4.2, 2.6); P(4).push(paint(move(CYL(.08, .12, 2.6, 6), x, y + 1.3, z), SH.woodFn), paint(move(new T.BoxGeometry(.9, .07, .07), x + .4, y + 2.5, z), SH.woodFn), paint(move(CYL(.16, .2, .34, 8), x + .8, y + 2.2, z), K.brass)); colliders.push({ x, z, r: .3, y0: y - 1, y1: y + 2.6 });
    const lamp = new T.Mesh(paint(ICO(.15, 1), C('#ffe9a8'), 2), mat); lamp.position.set(x + .8, y + 2.2, z); SH.grp.add(lamp); tick.push(() => { if (S) lamp.visible = tame(4); });
    stations.push({ id: 'shr4', name: 'A dark lure lamp', x, z, y, r: 2, hidden: () => !SH.open() || tame(4), prompt: () => 'Look at the lamp', use: () => { if (have('lampcap') < 2) { sfx('deny'); toast(`A lamp on a crooked pole, hung out over the gap like a fishing rod. It is empty. Rays follow a warm light. 2 lantern caps would set it glowing. You have ${have('lampcap')}.`, 8500); return; } take('lampcap', 2); won(4, 'The lamp takes. Before you have your hand back, a wide shape rises under it and hangs there in the glow, perfectly content.'); } }); }
   
  { const [x, y, z] = SH.post(I[5], 4.2, 2.4, 1.3); P(5).push(paint(move(new T.ConeGeometry(.22, .6, 8), x, y + 1.62, z, 0, 0, 1.2), K.shell));
    stations.push({ id: 'shr5', name: 'A split conch', x, z, y, r: 2, hidden: () => !SH.open() || tame(5), prompt: () => 'Look at the conch', use: () => { if (have('glowsilk') < 2) { sfx('deny'); toast(`The conch here is split along the lip and only wheezes. Bound round with 2 lengths of glowsilk it would sound again. You have ${have('glowsilk')}.`, 8000); return; } take('glowsilk', 2); won(5, 'Bound tight, it gives a higher note than the first. Three small rays answer it: two toward the next island, and one, smaller still, off the south rim toward a rock you had not noticed. The two will each take you half way. They change over in the middle. Mind the step.'); } }); }
   
  { const [x, y, z] = SH.at(I[6], 4, 2.4); P(6).push(paint(move(CYL(.7, .8, .4, 12), x, y + .2, z), K.stone), paint(move(new T.SphereGeometry(.62, 12, 6, 0, 6.283, 1.57, 1.57), x, y + .52, z, 0, 0, 0, 1, .5, 1), K.shell)); colliders.push({ x, z, r: .8, y0: y - 1, y1: y + .6 });
    stations.push({ id: 'shr6', name: 'A shell dish on a stone', x, z, y, r: 2.1, hidden: () => !SH.open() || tame(6), prompt: () => 'Look at the dish', use: () => { if (have('pearl') < 4) { sfx('deny'); toast(`Beyond this rim the gap is wide, and something very large is asleep in it with a garden growing on its back. On a stone stands a shell dish with one ice pearl left in it, gray with age. 4 fresh ice pearls might be a civil way to wake her. You have ${have('pearl')}.`, 10000); return; } take('pearl', 4); won(6, 'You set the pearls in the dish. For a while nothing happens. Then the garden out in the gap begins, very slowly, to come this way.'); } }); }
  R[6].onLand = s => { if (s > .5) L6.moment({ id: 'sh_e', x: I[7].x, y: I[7].y + 3, z: I[7].z, back: 14, up: 5 }); };

   
  { const [x, y, z] = SH.at(sideI, -.4, -.6); sideI.props.push(...(window.SeaWood ? SeaWood.chest(x, y, z, .4, 'ray') : [paint(move(new T.BoxGeometry(.8, .5, .55), x, y + .3, z, 0, .4, 0), SH.woodFn), paint(move(new T.BoxGeometry(.84, .1, .6), x, y + .58, z, 0, .4, 0), K.woodD), paint(move(new T.BoxGeometry(.12, .16, .04), x + .22, y + .42, z + .26, 0, .4, 0), K.brass)])); colliders.push({ x, z, r: .6, y0: y - 1, y1: y + .7 });
    stations.push({ id: 'shecache', name: 'A sea chest', x: x + 1.1, z: z + .3, y, r: 2, hidden: () => !SH.open(), prompt: () => Sv().cache ? 'Read the lid again' : 'Open the chest', use: () => { const sv = Sv(); if (!sv.cache) { sv.cache = 1; give(S.stock, 'pearl', 6); give(S.stock, 'salt', 8); S.coin += 700; Save.tick('big'); UI.bump(); sfx('fanfare'); } toast('6 ice pearls, 8 pieces of spring salt and 700 coin. Scratched inside the lid: "The old one likes pearls. Everything out here likes salt. Nothing out here likes to be hurried. M."', 10000); } }); }

   
  L6.item('nacre', { name: 'Ray nacre', price: 1100, color: '#f4dfe6', natural: true, glow: .4 }, merge([move(new T.SphereGeometry(.2, 8, 4, 0, 6.283, 0, 1.57), 0, -.05, 0, 0, 0, 0, 1, .45, 1), ...[-1, 0, 1].map(i => move(new T.BoxGeometry(.03, .04, .3), i * .09, .03, 0, 0, i * .35, 0))]));
  NODE_TYPES.nacre = { name: 'Ray nacre', item: 'nacre', hp: 200, drops: 4, tier: 6, regrow: 1500, open: () => SH.open() && done() };
  const nacGeo = [0, 1].map(k => paint(merge([move(new T.SphereGeometry(.9, 12, 6, 0, 6.283, 0, 1.57), 0, 0, 0, 0, k, 0, 1, .55, 1.2), ...[-2, -1, 0, 1, 2].map(i => move(new T.BoxGeometry(.07, .08, 1.5), i * .3, .42 - Math.abs(i) * .09, 0, 0, i * .22, 0)), move(ICO(.22, 1), .2, .2, .9)]), (v, c) => c.set('#f4dfe6').lerp(C('#bfe0ea'), clamp(.5 + .5 * Math.sin(v.z * 7 + v.x * 3))).lerp(C('#ffffff'), clamp(v.y * 1.5 - .3)), .35));
  [[5, 1.5, 1.1], [1.5, 6, 1.0], [-4, 6.5, 1.1], [-8, -1.5, 1.0], [-4.5, -6.5, 1.1], [2.5, -7.5, 1.0]].forEach(([lx, lz, s], i) => L6.node('nacre', 'shoale7', lx, lz, s, nacGeo[i % 2]));
  { const isl = I[7], [x, y, z] = SH.at(isl, 0, 0);  
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, [sx, sy, sz] = SH.at(isl, Math.cos(a) * 4.2, Math.sin(a) * 4.2), h = 1.6 + (i % 3) * .5; if (window.HELD && HELD.shellring) {  
        const NR = 11, NC = NR * 4, NU = 8, pos = [], pt = (k, u, back) => { const t = k / NC * 2 - 1, th = t * 1.32, U = Math.pow(u / NU, .8), rib = Math.abs(Math.cos(t * NR * 1.5708)), step = Math.max(0, Math.sin(u * 2.1)) * .02, R = U * (1 + .06 * rib * U); return [Math.sin(th) * R * .95, -.15 + (h + .1) * R * (Math.cos(th) * .8 + .2 * (1 - t * t)), (back ? -.07 : .0) + .34 * Math.sin(Math.min(1, U * 1.02) * 2.3) * (1 - t * t * .75) + (back ? 0 : (.12 * rib + step) * U)]; };
        const quad = (A, B, C_, D) => pos.push(...A, ...B, ...C_, ...A, ...C_, ...D); for (let k = 0; k < NC; k++) { for (let u = 0; u < NU; u++) { quad(pt(k, u, 0), pt(k + 1, u, 0), pt(k + 1, u + 1, 0), pt(k, u + 1, 0)); } if (k % 2 === 0) for (let u = 0; u < NU; u += 2) quad(pt(k + 2, u, 1), pt(k, u, 1), pt(k, u + 2, 1), pt(k + 2, u + 2, 1)); quad(pt(k, NU, 0), pt(k + 1, NU, 0), pt(k + 1, NU, 1), pt(k, NU, 1)); }
        const ok = []; for (let q = 0; q < pos.length; q += 9) { const e = [3, 4, 5].map((n, m) => pos[q + n] - pos[q + m]), f = [6, 7, 8].map((n, m) => pos[q + n] - pos[q + m]); if (Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) > 1e-6) for (let m = 0; m < 9; m++) ok.push(pos[q + m]); }  
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ok, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(ok.length / 3 * 2), 2));
        isl.props.push(move(paint(g, (v, c) => { const X = v.x / .95, Y = (v.y + .15) / (h + .1), th = Math.atan2(X, Y), U = Math.hypot(X, Y), rib = Math.abs(Math.cos(th / 1.32 * NR * 1.5708)); c.set('#a77f9c').lerp(K.shell, clamp(rib * 1.1)).lerp(C('#8fb9cf'), .3 * clamp(Math.sin(U * 26))).lerp(C('#fff4e4'), clamp(U * 4 - 3.3) * .7); }), sx, sy, sz, 0, -a + 1.57, 0)); } else isl.props.push(paint(move(new T.SphereGeometry(1, 10, 6, 0, 3.1416), sx, sy, sz, 0, -a + 1.57, 0, .8, h, .25), (v, c) => c.copy(K.shell).lerp(C('#bfe0ea'), clamp((v.y - sy) / h)).multiplyScalar(.85 + .15 * Math.sin((v.x + v.z) * 9)))); colliders.push({ x: sx, z: sz, r: .5, y0: sy - 1, y1: sy + h }); }
    isl.camp = V3(...SH.at(isl, 0, -8));
    stations.push({ id: 'shrook', name: 'The rookery', x, z, y, r: 3, hidden: () => !SH.open(), prompt: () => 'Look round the rookery', use: () => toast(done() ? 'A ring of shells taller than you, and inside it the place where the rays have come to shed since before anyone kept count. What they shed sets hard and bright along the rim: nacre.' : 'A ring of standing shells. The rays that brought you here are watching to see what you do.', 9000) }); }
  tick.push(() => { if (!S || !SH.open() || done()) return; if (SH.here === I[7] && [0, 1, 2, 3, 4, 5, 6].every(tame)) { Sv().done = 1; S.stats.rayRun = 1; Save.tick('big'); UI.bump(); sfx('fanfare'); toast('The rookery. Every ray on the run has carried you, and they know it. The bright crust along the rim is yours to take: ray nacre.', 9000); } });
  L6.upgrades('n_cable7', [{ id: 'n_rayline', track: 'network', name: 'Rookery line', desc: 'A cable from Crossways in the Shoals straight out to the rookery at the end of the Ray run. The rays will still carry you if you ask.', mats: { nacre: 4, bronze: 10 }, needs: 'g_beacon2', fx: { rayLine: 1 } }]);
  BASE_STATS.rayLine = 0; L6.cable('rayLine', hub, 6, 6, I[7], -9, 3, 'Rookery line');
  Object.assign(SH.NAMES, { shoale1: 'The Ray run. Something is swimming in the cloud between these islands.', shoale7: 'The rookery, at the end of the Ray run.' });
  return { R: ALL, tame, done };
})();
