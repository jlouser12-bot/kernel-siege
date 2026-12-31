/* ---------- roadsign: the four ways out of the ruins told apart by shape (HELD.roadsign), sky 6, SECRET ----------
   The four road posts were plain dark poles with a finger-sized brass sign, edge on from where he lands. Now each carries a painted board over
   head height that faces the middle of the island: a stair with falling water, a cog and its planet, a kneeling giant, a weight on a chain.
   Told by shape, light paint on dark wood. No new mesh, material or shader: the pieces go into the mesh the road file already makes.
   Load before ruins.js, whose post() asks ROADSIGN(x, y, z) in the order east, north, south, down; later posts get null and stay as they are. */
(() => {
  if (!(window.HELD && HELD.roadsign)) return; const TAU = Math.PI * 2; let n = 0;
  const L = (x0, y0, x1, y1, w = .09) => [0, x0, y0, x1, y1, w], F = (...p) => [2, ...p], ring = (x, y, r, w, k = 12) => Array.from({ length: k }, (_, i) => { const a = i / k * TAU, b = (i + 1) / k * TAU; return L(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, w); });
  const blob = (x, y, r, k = 10) => F(...Array.from({ length: k }, (_, i) => [x + Math.cos(i / k * TAU) * r, y + Math.sin(i / k * TAU) * r]).flat()), drop = (x, y, s) => F(x, y + s * 1.5, x - s * .55, y + s * .55, x - s * .85, y - s * .1, x - s * .6, y - s * .75, x, y - s, x + s * .6, y - s * .75, x + s * .85, y - s * .1, x + s * .55, y + s * .55);
  const ART = [
    () => [L(-.74, .26, -.34, .26, .1), L(-.34, .26, -.34, -.02, .1), L(-.34, -.02, .08, -.02, .1), L(.08, -.02, .08, -.28, .1), L(.08, -.28, .72, -.28, .1), drop(-.08, .24, .13), drop(.38, .0, .15)],
    () => [...ring(-.18, -.02, .24, .1), ...Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return L(-.18 + Math.cos(a) * .28, -.02 + Math.sin(a) * .28, -.18 + Math.cos(a) * .41, -.02 + Math.sin(a) * .41, .11); }), blob(-.18, -.02, .08), blob(.54, .2, .13), ...ring(.54, .2, .23, .035, 14)],
    () => [F(-.15, .3, .15, .3, .17, .56, -.17, .56), F(-.36, .2, .36, .2, .5, .08, .27, -.16, -.27, -.16, -.5, .08), L(-.5, .06, -.6, -.4, .15), L(.5, .06, .6, -.4, .15), F(-.3, -.22, -.05, -.22, -.05, -.5, -.42, -.5), F(.3, -.22, .42, -.5, .05, -.5, .05, -.22), F(.76, -.46, .86, -.46, .85, -.24, .77, -.24), blob(.81, -.165, .055, 8)],
    () => [...ring(0, .46, .1, .055, 10), ...ring(0, .27, .1, .055, 10), F(-.4, .12, .4, .12, .4, -.06, 0, -.56, -.4, -.06)] ];
  const wood = C('#5a392c'), wood2 = C('#835640'), chalk = C('#f6ead0');
  window.ROADSIGN = (x, y, z) => { const k = n++; if (k > 3 || typeof ruin1 === 'undefined') return null; const I = Math.hypot(ruin1.x - x, ruin1.z - z) < Math.hypot(ruin2.x - x, ruin2.z - z) ? ruin1 : ruin2, yaw = Math.atan2(I.x - x, I.z - z), out = [], put = g => { g.rotateY(yaw); g.translate(x, y + 3.0, z); return g; };
    for (let i = 0; i < 3; i++) { const g = new T.BoxGeometry(1.86 + [.03, -.07, .05][i], .435, .12); g.translate([.02, -.03, .01][i], (1 - i) * .45, .16); out.push(paint(put(g), (v, c) => c.copy(wood).lerp(wood2, clamp(.4 + .5 * noise(v.x * 1.5 + i * 7, v.y * 9, v.z * 1.5))))); }
    for (const s of [-1, 1]) { const g = new T.BoxGeometry(.1, 1.3, .1); g.translate(s * .62, 0, .07); out.push(paint(put(g), (v, c) => c.copy(wood))); }
    const p = [], T3 = (a, b, c) => p.push(...a, ...b, ...c), at = (u, v) => [u, v, .232], line = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2, ex = (x1 - x0) / l * w * .45, ey = (y1 - y0) / l * w * .45, a = at(x0 - nx - ex, y0 - ny - ey), b = at(x1 - nx + ex, y1 - ny + ey), c = at(x1 + nx + ex, y1 + ny + ey), d = at(x0 + nx - ex, y0 + ny - ey); T3(a, b, c); T3(a, c, d); };
    for (const [t, ...a] of ART[k]()) { if (!t) { line(...a); continue; } let A = 0; const m = a.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; A += a[i * 2] * a[j * 2 + 1] - a[j * 2] * a[i * 2 + 1]; } for (let i = 1; i < m - 1; i++) { const q = [at(a[0], a[1]), at(a[i * 2], a[i * 2 + 1]), at(a[i * 2 + 2], a[i * 2 + 3])]; A > 0 ? T3(q[0], q[1], q[2]) : T3(q[0], q[2], q[1]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); out.push(paint(put(g), (v, c) => c.copy(chalk).multiplyScalar(.9 + .1 * noise(v.x * 9, v.y * 9, v.z * 9)), .28)); return out; };
})();
