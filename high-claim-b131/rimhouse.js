 




if (window.HELD && HELD.rimhouse && typeof ruin1 !== 'undefined') (() => {
  const I = ruin1, AZ = 188 / 57.2958, B = [], tone = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pale = C('#e2d8ba'), warm = C('#bfae88'), deep = C('#54483f'), glowC = C('#ffcf7a'), core = C('#fff0c0');
   
  const frame = (az, r, y) => { const c = Math.cos(az), s = Math.sin(az); return new T.Matrix4().makeBasis(V3(s, 0, -c), V3(0, 1, 0), V3(c, 0, s)).setPosition(I.x + c * r, I.y + y, I.z + s * r); };
  const block = (F, w, h, d, x, y, z, k = 1, rz = 0, taper = 1, worn = 0) => { let g = worn ? new T.RoundedBoxGeometry(w, h, d, 1, worn) : new T.BoxGeometry(w, h, d); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position; if (taper !== 1) for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { p.setX(i, p.getX(i) * taper); p.setZ(i, p.getZ(i) > 0 ? p.getZ(i) * (2 * taper - 1) : p.getZ(i)); }
    g.rotateZ(rz); g.translate(x, y, z); g.applyMatrix4(F); g.deleteAttribute('uv'); B.push(g); const t = k < .5 ? k : k * (.9 + rnd() * .18); for (let i = 0; i < p.count; i++) tone.push(t); };
   
  const ring = (F, r, th, d, y, z, n, a0 = 0, a1 = Math.PI, worn = 0) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n, w = Math.abs(a1 - a0) / n * (r + th / 2) + (worn ? .04 : -.05); block(F, w, th, d + rnd() * .1, Math.cos(a) * (r + th / 2), y + Math.sin(a) * (r + th / 2), z, 1.04, a - Math.PI / 2, 1, worn); } };
  const lit = [];  
  [0, -1, 1].forEach((side, n) => { const F = frame(AZ + side * 25 / 57.2958, 11.7, side ? -5.5 : -5.85), H = side ? 4.5 : 5.1, W = side ? 1.05 : 1.2, spring = H - W - 1.05;  
    block(F, 2 * W + 1.7, H - .1, 3, 0, H / 2, -2.2, .7);                                                              
    block(F, 2 * W + .1, H - .5, .1, 0, (H - .5) / 2, -.68, .22);                                                       
    for (const s of [-1, 1]) for (let i = 0, y = 0; i < 4; i++) { const h = spring / 4; block(F, .8 + (i % 2) * .08, h - .05, 1.1, s * (W + .42), y + h / 2, -.2); y += h; }
    ring(F, W, .55, 1.0, spring, -.2, 7);
    for (const s of [-1, 1]) { block(F, .62, .8, .86, s * (W + .52), spring + .62, -.26, .92); block(F, .85, .72, .8, s * (W + .3), spring + 1.35, -.28, .96); }
    block(F, 2 * W + 2.1, .34, 1.7, 0, H - .1, -.35, 1.06); block(F, 2 * W + 1.5, .22, 1.3, 0, H + .18, -.45, .94);      
    block(F, 2 * W + 2.1, .36, 1.9, 0, -.18, -.2, 1.06);                                                                
    block(F, 2 * W + 1.6, .8, 2.0, 0, -.76, -.6, .9, 0, .82); block(F, (2 * W + 1.6) * .8, .8, 2.1, 0, -1.6, -1.1, .82, 0, .76); block(F, (2 * W + 1.6) * .58, 1, 2.2, 0, -2.5, -1.7, .74, 0, .6);
    if (typeof L6 !== 'undefined' && L6.span) { const p = V3(-W - 1, H + .28, -.5).applyMatrix4(F), q = V3(W + 1, H + .28, -.5).applyMatrix4(F); L6.span({ ax: p.x, ay: p.y, az: p.z, bx: q.x, by: q.y, bz: q.z, w: .85 }); }  
     
    const P = [], K = [], G = [], rows = 9, top = spring + W, half = y => y <= spring ? W : Math.sqrt(Math.max(0, W * W - (y - spring) ** 2)), v = (x, y, z, c, g) => { const q = V3(x, y, z).applyMatrix4(F); P.push(q.x, q.y, q.z); K.push(c.r, c.g, c.b); G.push(g); };
    for (let i = 0; i < rows; i++) { const y0 = top * i / rows, y1 = top * (i + 1) / rows, a = half(y0), b = half(y1 - .001), g0 = lerp(.5, .22, i / rows), g1 = lerp(.5, .22, (i + 1) / rows); v(-a, y0, -.6, glowC, g0); v(a, y0, -.6, glowC, g0); v(b, y1, -.6, glowC, g1); v(-a, y0, -.6, glowC, g0); v(b, y1, -.6, glowC, g1); v(-b, y1, -.6, glowC, g1); }
    const o = new T.OctahedronGeometry(.34).toNonIndexed(), op = o.attributes.position; for (let i = 0; i < op.count; i++) v(op.getX(i), op.getY(i) * 1.5 + spring * .72, op.getZ(i) - .1, core, .62);
    lit.push([P, K, G]); block(F, .06, H - spring * .72 - .9, .06, 0, (H + spring * .72) / 2 - .1, -.1, .4); });
   
  { const r = 10.7, gy = I.local(Math.cos(AZ) * r, Math.sin(AZ) * r), F = frame(AZ, r, gy - .5), W = 2.45, pier = (s, n, h) => { for (let i = 0; i < n; i++) block(F, 1.15 + (i % 2) * .1 - i * .015, h + .03, 1.2 + (i % 2) * .08, s * (W + .5), h * (i + .5), 0, 1, 0, 1, .09); };
    pier(-1, 7, .84); pier(1, 5, .84); block(F, 1.6, .34, 1.6, -(W + .5), .84 * 7 + .15, 0, 1.08, 0, 1, .08); block(F, .9, .5, 1.05, W + .35, .84 * 5 + .16, .05, .92, .22, 1, .12);
    ring(F, W + .02, .82, 1.1, .84 * 7 + .3, 0, 8, Math.PI, Math.PI * .34, .09);
    block(F, .95, .7, 1, W - .9, .75, 1.0, .9, .5, 1, .1); 
    for (const s of [-1, 1]) { const q = V3(s * (W + .5), 0, 0).applyMatrix4(F); colliders.push({ x: q.x, z: q.z, r: .72, y0: I.y + gy - 2, y1: I.y + gy + (s < 0 ? 6.4 : 4.4) }); } }
  const g = T.mergeGeometries(B); let y0 = I.y - 8; const stone = paint(g, (v, c, i) => { const t = tone[i]; return t < .5 ? c.copy(deep).multiplyScalar(t < .3 ? .7 : 1) : c.copy(warm).lerp(pale, clamp(.35 + (v.y - y0) / 14 + .25 * noise(v.x * .7, v.y * .7, v.z * .7))).multiplyScalar(t); }, v => .03);
  const lg = new T.BufferGeometry(), all = [0, 1, 2].map(j => lit.flatMap(l => l[j])); lg.setAttribute('position', new T.Float32BufferAttribute(all[0], 3)); lg.setAttribute('color', new T.Float32BufferAttribute(all[1], 3)); lg.setAttribute('glow', new T.Float32BufferAttribute(all[2], 1)); lg.userData.noWeld = 1; lg.computeVertexNormals(); const per = all[0].length / 9;
  const m = new T.Mesh(stone, MAT.prop), l = new T.Mesh(lg, MAT.prop); m.name = 'rimhouse'; l.name = 'rimhouse-light'; m.receiveShadow = true; l.userData.keep = 1; lg.setDrawRange(0, 0); scene.add(m, l);
   
  let shown = -1, due = 0, rise = 0; const made = () => { const h = S.road5 && S.road5.h || {}; return ST.cable9 ? 3 : (h.b ? 1 : 0) + (h.l ? 1 : 0) + (h.d ? 1 : 0); };
  tick.push((t, dt) => { if (!S) return; const far = hero.pos.distanceToSquared(m.geometry.boundingSphere.center) > 190 * 190, on = !far && !!HI.ruin(); if (m.visible !== on) m.visible = on; const n = made(); if (shown < 0 || n < shown || !state.play) { shown = n; rise = n; due = 0; }
    if (n > shown) { due += dt; if (due > 9 && !state.panel) { shown = n; due = 0; } } if (rise < shown) rise = Math.min(shown, rise + dt * .45);
    const w = Math.floor(rise), f = rise - w, c = w * per + Math.floor(f * per / 2) * 2; if (lg.drawRange.count !== c) lg.setDrawRange(0, c); l.visible = on && c > 0; const cast = on && hero.pos.distanceToSquared(m.geometry.boundingSphere.center) < 1600; if (m.castShadow !== cast) m.castShadow = cast; });
  m.geometry.computeBoundingSphere(); window.rimhouse = { tris: stone.attributes.position.count / 3, lit: all[0].length / 9, get shown() { return rise; } };
})();
