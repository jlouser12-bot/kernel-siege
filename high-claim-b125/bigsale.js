 





window.bigSale = (() => {
  'use strict';
  if (!(window.HELD && HELD.bigsale) || typeof sell !== 'function') return null;
  const LEAST = 1500, GRAND = 5000, MAX = 40, FLY = .85;
  const gold = C('#f0b93a'), deep = C('#b9791f'), pale = C('#ffe08a');
   
  const geo = merge([paint(new T.CylinderGeometry(.135, .135, .04, 14), gold), ...[1, -1].flatMap(s => [paint(move(new T.TorusGeometry(.122, .02, 5, 14), 0, s * .02, 0, Math.PI / 2), pale), paint(move(new T.ConeGeometry(.066, .1, 3), 0, s * .021, .008, Math.PI / 2, 0, 0, 1), deep)])]);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, clamp(p.getY(i), -.042, .042)); }
  const mesh = new T.InstancedMesh(geo, MAT.prop, MAX); mesh.name = 'bigsale'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.count = 1; mesh.userData.keep = 1; scene.add(mesh);
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = V3(), SC = V3(), A = V3(), B = V3(); M.makeScale(.0001, .0001, .0001); mesh.setMatrixAt(0, M);
  const box = document.getElementById('coinBox'), plus = document.createElement('span'); plus.id = 'saleCoin'; if (box) box.appendChild(plus);
  const css = document.createElement('style'); css.textContent = '#saleCoin { font-weight: 800; color: #ffdf9e; margin-left: .25em; font-variant-numeric: tabular-nums } #saleCoin:empty, #coinBox.sale #gainCoin { display: none }'; document.head.appendChild(css);
  const num = n => Math.round(n).toLocaleString('en-US'), el = document.getElementById('coin');
  let calmT = 0, run = null, who = null, visit = 0, inTrade = false, bulk = false; const L = Array.from({ length: MAX }, () => ({}));
  const shown = () => run && run.roll ? S.coin - run.left : S.coin;
  const write = () => { if (el) { const w = num(shown()); if (el.textContent !== w) el.textContent = w; } const p = run && run.left > 0 ? '+' + num(run.left) : ''; if (plus.textContent !== p) plus.textContent = p; };
  function end() { if (!run) return; run = null; mesh.visible = false; if (S) write(); }
  function show(coin, roll) {
    const tr = stations.find(s => s.id === 'trade'); if (!tr || !(coin >= LEAST)) return; end();
    const k = clamp((coin - LEAST) / (15000 - LEAST)), n = Math.round(lerp(12, MAX, Math.sqrt(k))), T_ = lerp(1.2, 2.3, k); A.set(tr.x, (tr.y ?? main.at(tr.x, tr.z)) + 1.15, tr.z);
    run = { t: 0, coin, left: coin, roll, n, T: T_, step: 0, steps: Math.round(lerp(5, 10, k)), grand: coin >= GRAND };
    for (let i = 0; i < n; i++) { const o = L[i], a = Math.random() * 6.283, u = i / (n - 1); o.t0 = .1 + Math.pow(u, .85) * (T_ - .1); o.x = Math.cos(a) * .35; o.z = Math.sin(a) * .35; o.h = 1.3 + Math.random() * 1.1; o.r = Math.random() * 6; o.s = 6 + Math.random() * 5; o.c = .5 + Math.random() * .5; }
    mesh.count = n; mesh.visible = true; if (box) box.classList.add('sale'); calmT = 3.2; write(); }  
   
  function all(coin) { visit = 0; if (!(coin >= LEAST)) return false; UI.close(); inTrade = false; show(coin, true); return true; }
  const sell0 = sell; sell = function () { const c = sell0.apply(this, arguments); if (c > 0 && state.panel === 'trade') visit += c; return c; };
  tick.push((t, dt) => {
    if (!S) return; if (who !== S) { who = S; end(); visit = 0; inTrade = false; }
    if (!state.play) { mesh.visible = true; mesh.count = 1; M.makeScale(.0001, .0001, .0001); mesh.setMatrixAt(0, M); mesh.instanceMatrix.needsUpdate = true; return; }
    if (state.panel === 'trade') inTrade = true; else if (inTrade) { inTrade = false; const v = visit; visit = 0; if (!state.panel && v >= LEAST) show(v, false); }
    if (calmT > 0 && (calmT -= dt) <= 0 && box) box.classList.remove('sale');
    if (!run) { if (mesh.visible) mesh.visible = false; return; }
    if (state.panel || state.falling || Math.hypot(hero.pos.x - A.x, hero.pos.z - A.z) > 25) return end();
    const r = run; r.t += Math.min(dt, .05); B.copy(hero.pos); B.y += .95;
    for (let i = 0; i < r.n; i++) { const o = L[i], u = (r.t - o.t0) / FLY; if (u <= 0 || u >= 1) { M.makeScale(.0001, .0001, .0001); mesh.setMatrixAt(i, M); continue; }
      const e = u * u * (3 - 2 * u), s = Math.min(1, u * 7) * (u > .86 ? Math.max(.001, (1 - u) / .14) : 1); P.lerpVectors(A, B, e); P.x += o.x * Math.sin(u * Math.PI) * 2; P.z += o.z * Math.sin(u * Math.PI) * 2; P.y += o.h * 4 * u * (1 - u);
      Q.setFromEuler(E.set(o.r + r.t * o.s, o.r * 2, r.t * o.s * o.c)); M.compose(P, Q, SC.setScalar(s)); mesh.setMatrixAt(i, M); }
    mesh.instanceMatrix.needsUpdate = true;
     
    const f = clamp((r.t - .1 - FLY * .8) / r.T), want = Math.min(r.steps, Math.floor(f * r.steps + 1e-6));
    if (r.roll) { r.left = Math.max(0, Math.round(r.coin * (1 - f))); } if (want > r.step) { r.step = want; if (want < r.steps) sfx('clink', .62 + .055 * want, .5); else { sfx('coin', 1, .7); sfx('ding', .5, .5); if (r.grand) sfx('bar', 1, .35); } }
    write(); if (r.t > r.T + FLY + .4) { if (r.roll || r.t > r.T + FLY + 1.6) end(); } });
  return { all, show, shown, end, LEAST, GRAND, mesh, get run() { return run; } };
})();
