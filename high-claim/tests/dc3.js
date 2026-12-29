tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; state.camYaw = 6 * Math.PI / 4; state.camPitch = .15; run(1.5); renderFrame(); renderFrame();
const o = {}; const cpu = (K = 30) => { const fn = () => { renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(RT.scene); renderer.render(scene, camera); }; fn(); fn(); const t0 = performance.now(); for (let i = 0; i < K; i++) fn(); return +((performance.now() - t0) / K).toFixed(2); };
o.calls = renderer.info.render.calls; o.base = cpu();
// how mixed are the materials?
const byMat = new Map(); scene.traverseVisible(m => { if (!m.isMesh) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; let s = byMat.get(mt); if (!s) byMat.set(mt, s = new Set()); s.add([m.receiveShadow ? 'R' : 'r', m.isInstancedMesh ? 'I' : 'i', m.geometry.attributes.color ? 'C' : 'c', m.geometry.morphAttributes && m.geometry.morphAttributes.position ? 'M' : 'm', m.isSkinnedMesh ? 'S' : 's', m.geometry.attributes.uv ? 'U' : 'u', m.instanceColor ? 'K' : 'k'].join('')); });
o.mixed = [...byMat.entries()].filter(([m, s]) => s.size > 1).map(([m, s]) => [m.type, [...s].join(' ')]); o.nmat = byMat.size;
const sig = m => (m.receiveShadow ? 'R' : 'r') + (m.isInstancedMesh ? 'I' : 'i') + (m.instanceColor ? 'K' : 'k') + (m.geometry.attributes.color ? 'C' : 'c');
const variants = new Map(); let split = 0; scene.traverse(m => { if (!m.isMesh || Array.isArray(m.material)) return; const mt = m.material, k = sig(m); let v = variants.get(mt); if (!v) { variants.set(mt, v = new Map([[k, mt]])); return; } let c = v.get(k); if (!c) { c = mt.clone(); c.onBeforeCompile = mt.onBeforeCompile; c.customProgramCacheKey = mt.customProgramCacheKey; v.set(k, c); split++; } m.material = c; });
o.split = split; o.afterSplit = cpu(); o.calls2 = renderer.info.render.calls;
scene.overrideMaterial = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); o.flat = cpu(); scene.overrideMaterial = null;
// same draw count but nothing to shade: how much is fixed per-call overhead
return o;
