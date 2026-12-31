 






const Trim = (() => {
  const st = { rocks: 0, isles: 0, whole: 0 };
  if (typeof weldScene !== 'function' || typeof WELD === 'undefined') return { st };
  const plain = g => { const A = g.attributes; for (const k in A) { const a = A[k]; if (a.isInterleavedBufferAttribute || a.usage !== T.StaticDrawUsage || !(a.array instanceof Float32Array)) return false; } return !!A.position; };
  const fresh = g => { if (!g || g.index || g.userData.noWeld || WELD.done.has(g) || !plain(g)) return 0; let n = 0; for (const k in g.attributes) if (g.attributes[k].version) { g.attributes[k].version = 0; n = 1; } return n; };
  const old = weldScene;
  weldScene = function () {
    if (!window.NO_TRIM && !window.NO_WELD) try {
      if (typeof nodes !== 'undefined') for (const n of nodes) if (n.mesh) n.mesh.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) st.rocks += fresh(o.geometry); });
      for (const i of islands) { const m = i.group && i.group.children[0]; if (m && m.isMesh && !i.main) st.isles += fresh(m.geometry); }
      const seen = new Set(); scene.traverse(o => { const g = o.geometry; if (!g || seen.has(g) || !g.index || o.isSkinnedMesh || WELD.ok.has(g) || !plain(g)) return; seen.add(g); if (g.userData.noWeld ? !/^wreck-/.test(o.name) : false) return; for (const k in g.attributes) if (g.attributes[k].version) return; WELD.ok.add(g); st.whole++; });
    } catch (e) { console.error('trim', e); }
    return old.apply(this, arguments);
  };
  return { st };
})();
