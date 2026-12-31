'use strict';
 




window.downRope = !(window.HELD && HELD.downrope) || typeof ruinD === 'undefined' || !ruinD ? null : (() => {
  const { SH, stops, c, reach, Sv } = ruinD, { brass, wood } = L6.COLS, NAME = ['the Gantry', 'the Wedge', 'the Footplate', 'the Drop hammer', 'the Shackle', 'the Heavy plate', 'the Sinker'], RAISE = 4.8, SIDE = 1;
  const deck = L6.deck({ x: SH.x, y: -900, z: SH.z, r: .95 }); deck.on = false;
  const board = new T.Mesh(merge([paint(move(CYL(.82, .82, .12, 16), 0, -.07, 0), (v, k) => k.copy(wood).multiplyScalar(.85 + .25 * (Math.floor(v.x * 4.5 + 20) % 2 ? 1 : 0))), paint(move(TOR(.82, .045, 6, 24), 0, -.04, 0, 1.5708), brass),
    ...[0, 1, 2].map(i => { const a = i * 2.094 + .5, g = CYL(.022, .022, 2.75, 5); g.rotateZ(.29); g.rotateY(-a); return paint(move(g, Math.cos(a) * .4, 1.3, Math.sin(a) * .4), C('#cdb98f')); }), paint(move(TOR(.09, .03, 6, 12), 0, 2.68, 0), brass)]), MAT.prop);
  const rope = new T.Mesh(paint(move(CYL(.028, .028, 1, 5), 0, .5, 0), C('#cdb98f')), MAT.prop); board.castShadow = true; L6.grp.add(board, rope);
  const o = { mode: 'away', k: 0, r: 0, y: 0, v: 0, t: 0 };
   
  const near = (y, s) => { const u = clamp(1 - Math.abs(y - s.y) / 3); return u * u * (3 - 2 * u); };
  const put = () => { const a = stops[o.k], b = stops[o.r], ka = o.k === 6 ? 0 : near(o.y, a), kb = near(o.y, b); deck.x = SH.x + SIDE + (a.d.x * .9 - SIDE) * ka + (b.d.x * .95 - SIDE) * kb; deck.z = SH.z + SIDE + (a.d.z * .9 - SIDE) * ka + (b.d.z * .95 - SIDE) * kb; deck.y = o.y; };
  const call = k => { const r = reach(); sfx('clink', 1.2); if (o.mode !== 'away') { toast(o.k === k && o.mode === 'wait' ? 'The board is here. Step onto it.' : 'The rope is on its way.', 2600); return; } c.tgt = Math.min(r, 6); o.k = k; o.r = r; o.mode = 'cage'; o.t = 0; toast(`The chain is still jammed at ${NAME[r]}, so the cage cannot come this far. It lets down a board on a rope instead.`, 6000); };
  for (let k = 1; k <= 6; k++) { const s = stations.find(q => q.id === 'dcall' + k); if (!s) continue; const use = s.use, prompt = s.prompt; s.prompt = () => k > reach() ? 'Ring for the rope' : prompt(); s.use = function () { return k > reach() ? call(k) : use.apply(this, arguments); }; }
  const glide = (to, top, dt) => { const d = to - o.y, want = Math.sign(d) * Math.min(top, .5 + Math.abs(d) * 1.6); o.v += (want - o.v) * Math.min(1, dt * 3); o.y += clamp(o.v * dt, -Math.abs(d), Math.abs(d)); return Math.abs(to - o.y) < .02; };
  let was = null;
  tick.push((t, dt) => { if (!S) return; if (was !== S) { was = S; o.mode = 'away'; c.up = 0; }
    const m = o.mode, busy = m !== 'away'; if (!busy && !c.up) { if (board.visible) { board.visible = rope.visible = false; deck.on = false; } return; }
    if (!L6.open()) { o.mode = 'away'; c.up = 0; return; }
    c.up = clamp((c.up || 0) + (busy && Math.abs(c.y - stops[c.tgt].y) < .05 ? dt * 2.6 : busy ? 0 : -dt * 2.6), 0, RAISE); o.t += dt;
    const on = L6.onDeck(deck);
    if (m === 'cage') { if (c.up >= RAISE) { o.mode = 'down'; o.y = stops[o.r].y + 1.5; o.v = 0; sfx('zip', .4, .7); } }
    else if (m === 'down') { if (glide(stops[o.k].y + .1, 13, dt)) { o.mode = 'wait'; o.t = 0; sfx('clink', .9, .6); } }
    else if (m === 'wait') { if (on) { if (o.t > .5) { o.mode = 'up'; o.v = 0; o.off = 0; sfx('zip', .5, .5); } } else if (o.t > 45) { o.mode = 'home'; o.v = 0; } }
    else if (m === 'up') { o.off = on ? 0 : (o.off || 0) + dt; if (o.off > 1.2) { o.mode = 'down'; o.v = 0; } else if (glide(stops[o.r].y + .06, 8.5, dt)) { o.mode = 'top'; o.t = 0; sfx('clink', .8, .6); } }
    else if (m === 'top') { if (on) o.t = 0; else if (o.t > 1.2) { o.mode = 'home'; o.v = 0; } }
    else if (m === 'home') { if (glide(stops[o.r].y + 2.2, 13, dt)) o.mode = 'away'; }
    const show = o.mode !== 'away' && o.mode !== 'cage'; board.visible = rope.visible = deck.on = show; if (!show) return;
    put(); board.position.set(deck.x, deck.y + .02, deck.z); board.rotation.y = Math.sin(t * .8) * .12; const y0 = deck.y + 2.7, y1 = Math.max(y0 + .2, c.y + (c.up || 0) - .2); rope.position.set(deck.x, y0, deck.z); rope.scale.y = y1 - y0; });
  return { o, deck, board, rope, call };
})();
