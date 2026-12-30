import sys
s = open('griffin.orig.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)
rep("  const ball = (d = 2) => new T.IcosahedronGeometry(1, d);",
"""  /* HELD.skyelook: the same animal, drawn as a few skinned meshes instead of one mesh a bone (see fuse), with a tail that is one bending tube and hind legs that bend at the hock without a seam. Off or missing: built exactly as before. */
  const SKYE = !!(window.HELD && window.HELD.skyelook), tubeZ = pts => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 10);
  const ball = (d = 2) => new T.IcosahedronGeometry(1, d);""")
rep("const r = new T.Group(), g = { root: r }; g.all = bone(r, 0, 0, 0);", "const r = new T.Group(), g = { root: r, sk: [] }; g.all = bone(r, 0, 0, 0);")
rep("l.low = bone(l, 0, -.085, -.005, [paint(move(CYL(.027, .03, .07, 8), 0, -.03, 0), fur)]);",
    "l.low = bone(l, 0, -.085, -.005, SKYE ? null : [paint(move(CYL(.027, .03, .07, 8), 0, -.03, 0), fur)]);")
rep("...[-1, 0, 1].map(k => paint(blob(0, k * .022, .002, .066, .013, .013, .015), paw))]); return l; });",
    "...[-1, 0, 1].map(k => paint(blob(0, k * .022, .002, .066, .013, .013, .015), paw))]); if (SKYE) g.sk.push({ at: l.low, g: paint(tubeZ([[.0318, -.072], [.0302, -.06], [.0285, -.04], [.028, -.02], [.029, 0], [.031, .015], [.033, .03], [.03, .045]]), fur), w: v => v.y > -.03 ? [l.low, l, smooth(-.012, .022, v.y)] : [l.low, l.foot, smooth(-.05, -.075, v.y) * .5] }); return l; });")
rep("for (let i = 0; i < 4; i++) { const j = bone(at, 0, 0, i ? -.06 : 0, [paint(",
    "for (let i = 0; i < 4; i++) { const j = bone(at, 0, 0, i ? -.06 : 0, SKYE ? null : [paint(")
rep("g.tuft = bone(at, 0, 0, -.06,",
    "if (SKYE) { const pts = []; for (let k = 0; k <= 17; k++) { const z = -.245 + k * .015; pts.push([k === 17 ? .012 : lerp(.0268, .0125, clamp(-z / .24)), z]); } const q = tubeZ(pts); q.rotateX(Math.PI / 2); g.sk.push({ at: g.tail[0], g: paint(q, (v, c) => c.copy(fur).lerp(dk, marked(mark, 'tail', V3(0, 0, v.z)) * (mark === 1 ? .82 : 0))), w: v => { const u = -v.z / .06, k = Math.round(u); return [g.tail[clamp(k - 1, 0, 3)], g.tail[clamp(k, 0, 3)], smooth(-.3, .3, u - k)]; } }); }\n    g.tuft = bone(at, 0, 0, -.06,")
rep("    r.traverse(o => { if (o.isMesh) o.castShadow = true; });\n    return g;\n  }",
"""    r.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  /* fuse: every shape that is always shown goes into the pose it was built in, tagged with the bone (or two bones) that carry it, and becomes one mesh for the fur-and-skin material and one for the feathers; each small wing and each flight wing is one mesh hung on its own wing bone, so the code that shows and hides the wings still does. Gear that is put on and taken off stays as it was. */
  function fuse(b) { b.root.updateMatrixWorld(true); const skip = new Set([b.scarf, b.regal, b.sun, b.mantle, b.goggles, b.pouch, b.bags, b.collar].filter(Boolean)), wr = [...b.wings, ...(b.fly || [])], groups = new Map(), v = V3();
    const put = (host, mat, geo, w) => { const key = wr.indexOf(host) + (mat === FM ? 'F' : 'G'); let G_ = groups.get(key); if (!G_) groups.set(key, G_ = { host, mat, list: [] }); G_.list.push([geo, w]); };
    const visit = (o, wing) => { if (skip.has(o)) return; if (wr.includes(o)) wing = o; for (const c of [...o.children]) { if (c.isMesh) { const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry; g.applyMatrix4(c.matrix); put(wing || b.all, wing ? FM : c.material, g, o); o.remove(c); if (o.mesh === c) o.mesh = null; } else visit(c, wing); } };
    visit(b.all, null); for (const q of b.sk) put(b.all, GM, q.g, q);
    for (const G_ of groups.values()) { const bones = [], bi = o => { let i = bones.indexOf(o); if (i < 0) { i = bones.length; bones.push(o); } return i; };
      const geos = G_.list.map(([g, w]) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) g.deleteAttribute(k); const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); if (!g.attributes.glow) g.setAttribute('glow', new T.BufferAttribute(new Float32Array(n), 1)); if (!g.attributes.normal) g.computeVertexNormals();
        for (let i = 0; i < n; i++) { if (w.isObject3D) { si[i * 4] = si[i * 4 + 1] = bi(w); sw[i * 4] = 1; } else { const [A, B, k] = w.w(v.fromBufferAttribute(p, i)), kk = clamp(k); si[i * 4] = bi(A); si[i * 4 + 1] = bi(B); sw[i * 4] = 1 - kk; sw[i * 4 + 1] = kk; } }
        g.applyMatrix4((w.isObject3D ? w : w.at).matrixWorld); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return g; });
      const geo = T.mergeGeometries(geos); geo.userData.noWeld = 1; const m = new T.SkinnedMesh(geo, G_.mat), sk = new T.Skeleton(bones); m.castShadow = true; m.frustumCulled = false; G_.host.add(m); m.bind(sk, new T.Matrix4()); geo.addEventListener('dispose', () => sk.dispose()); (b.skins = b.skins || []).push(m); }
    return b; }""")
rep("if (st > 2) { b.crest.scale.setScalar(1.5); b.tail[0].scale.setScalar(1.45); } b.st = st; return b; }",
    "if (st > 2) { b.crest.scale.setScalar(1.5); b.tail[0].scale.setScalar(1.45); } b.st = st; return SKYE ? fuse(b) : b; }")
open(sys.argv[1], 'w').write(s)
