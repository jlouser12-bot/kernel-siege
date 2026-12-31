/* slim.js: the same shapes in less memory (HELD.slim).
   Every corner of the world kept its direction, its colour and its glow as full 32-bit numbers, 28 bytes that nobody can
   see the last three quarters of. Once post.js has welded a shape (weldScene, on the title screen, before the graphics
   chip has been given anything), those three lists are stored small: direction 4 bytes, colour 6, glow 1 or 2. Places are
   not touched, no corner moves, no shader changes: the chip turns them back into the same 0..1 numbers itself.
   Only shapes weld() has already repacked are taken, so nothing that keeps its own hold on a list, or rewrites one while
   he plays, is affected. A colour brighter than 1 is left as it was. getX / setXYZ go on working as before.
   window.NO_SLIM = 1 turns it off for a test. */
const Slim = (() => {
  const st = { n: 0, kept: 0, before: 0, after: 0, ms: 0 };
  const full = a => a && a.isBufferAttribute && !a.isInterleavedBufferAttribute && a.array instanceof Float32Array && a.version === 0 && a.usage === T.StaticDrawUsage;
  /* homeground.js repaints the home island once, before the first picture. Should that ever come late, its list is left alone */
  const late = g => HELD.homeground && !g.attributes.bank && typeof main !== 'undefined' && main.group && main.group.children[0] && main.group.children[0].geometry === g;
  function put(g, k, a, b) { b.name = a.name; st.before += a.array.byteLength; st.after += b.array.byteLength; if (window.SLIM_DEBUG) (st.old ||= []).push([g, k, a, b]); g.setAttribute(k, b); }
  function shape(g) {
    if (late(g)) return; const A = g.attributes, n = A.normal, c = A.color, w = A.glow;
    if (full(n) && n.itemSize === 3) { const s = n.array, m = n.count, o = new Int8Array(m * 4); let ok = true;
      for (let i = 0, p = 0, q = 0; i < m; i++, p += 3, q += 4) { const x = s[p], y = s[p + 1], z = s[p + 2], l = Math.sqrt(x * x + y * y + z * z); if (!(l > .98 && l < 1.02)) { if (l !== 0) { ok = false; break; } continue; } o[q] = Math.round(x * 127 / l); o[q + 1] = Math.round(y * 127 / l); o[q + 2] = Math.round(z * 127 / l); }
      if (ok) put(g, 'normal', n, new T.BufferAttribute(o, 4, true)); else st.kept++; }
    if (full(c) && c.itemSize === 3) { const s = c.array, m = s.length, o = new Uint16Array(m); let ok = true;
      for (let i = 0; i < m; i++) { const v = s[i]; if (!(v >= 0 && v <= 1)) { ok = false; break; } o[i] = v * 65535 + .5; }
      if (ok) put(g, 'color', c, new T.BufferAttribute(o, 3, true)); else st.kept++; }
    if (full(w) && w.itemSize === 1) { const s = w.array, m = s.length; let lo = Infinity, hi = -Infinity; for (let i = 0; i < m; i++) { const v = s[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      if (lo >= 0 && hi <= 1) { const o = new Uint8Array(m); for (let i = 0; i < m; i++) o[i] = s[i] * 255 + .5; put(g, 'glow', w, new T.BufferAttribute(o, 1, true)); }
      else if (lo > -100 && hi < 100) { const b = new T.Float16BufferAttribute(m, 1); for (let i = 0; i < m; i++) b.setX(i, s[i]); put(g, 'glow', w, b); } else st.kept++; }
    st.n++;
  }
  if (window.HELD && HELD.slim && typeof weldScene === 'function') { const old = weldScene;
    weldScene = function () { const r = old.apply(this, arguments); if (!window.NO_SLIM && !window.NO_WELD) try { const t0 = performance.now(), seen = new Set(); scene.traverse(o => { const g = o.geometry; if (!g || seen.has(g) || !WELD.ok.has(g) || o.isSkinnedMesh) return; seen.add(g); shape(g); }); st.ms = performance.now() - t0; } catch (e) { console.error('slim', e); } return r; }; }
  return { st };
})();
