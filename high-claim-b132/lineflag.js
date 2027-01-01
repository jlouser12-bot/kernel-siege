 


window.lineflag = (() => {
  if (!(window.HELD && window.HELD.lineflag)) return null;
  const T = THREE, rib = (y0, len, w, ph, col) => { const g = new T.PlaneGeometry(len, w, 10, 1), p = g.attributes.position; g.translate(len / 2, 0, 0); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / len; p.setY(i, p.getY(i) * (1 - u * .8) - u * u * .7); p.setZ(i, Math.sin(u * 7 + ph) * .28 * u); }
    const b = g.toNonIndexed(), c = b.clone(), q = c.attributes.position; for (let i = 0; i < q.count; i += 3) { const v = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...v); } b.computeVertexNormals(); c.computeVertexNormals(); return paint(move(merge([b, c]), 0, y0, 0), C(col)); };
  const m = new T.Mesh(merge([rib(-.35, 4, .72, 0, '#f6ead2'), rib(-1.15, 3.2, .64, 2, '#5f8f9a'), rib(-1.9, 2.4, .56, 4, '#f6ead2')]), MAT.prop); m.name = 'lineflag'; m.userData.keep = true; m.castShadow = false; m.visible = false; scene.add(m);
  let wait = 0, at = null;
  tick.push((t, dt) => { if (!S) { m.visible = false; return; } if ((wait -= dt) <= 0) { wait = 1; const w = state.play && window.wayOn && wayOn(); at = w && w.ride ? w.ride : null; }
    const c = camera.position; m.visible = !!at && Math.hypot(c.x - at.x, c.y - at.y, c.z - at.z) < 160; if (!m.visible) return; m.position.set(at.x, at.y, at.z); m.rotation.y = .7 + Math.sin(t * .5) * .3 + Math.sin(t * 1.7) * .07; });
  return { m, get at() { return at; } };
})();
