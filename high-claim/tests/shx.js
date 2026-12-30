const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
setLevel(0, 1); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; state.auto = false;
const keys = () => new Set(renderer.info.programs.map(p => p.cacheKey)); const o = { isles: Object.keys(ISLES).filter(k => /^shoal/.test(k)).length, spots: [], falls: [] };
const fin = v => v.every(Number.isFinite);
for (const k of ['shoal1', 'shoale4', 'shoala5', 'shoals6', 'shoalv7', 'shoal2']) { const I = ISLES[k]; if (!I) { o.spots.push([k, 'none']); continue; }
  hero.pos.set(I.x + 1, groundAt(I.x + 1, I.z + 1, I.y + 8) + .05, I.z + 1); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); state.camYaw = 1; state.camPitch = .25;
  run(.6); renderFrame(); const K0 = keys(); let tri = 0, cal = 0;
  for (let i = 0; i < 60; i++) { state.camYaw += .1; run(.1); renderFrame(); tri = Math.max(tri, renderer.info.render.triangles); cal = Math.max(cal, renderer.info.render.calls); }
  const nw = [...keys()].filter(x => !K0.has(x)).map(x => String(x).slice(0, 60));
  const g = typeof griffin !== 'undefined' && griffin.pos ? [griffin.mode, fin(griffin.pos.toArray()), +griffin.pos.distanceTo(hero.pos).toFixed(1)] : null;
  o.spots.push([k, Pos(), 'new', nw, tri, cal, 'skye', g]);
  if (k === 'shoal1' || k === 'shoala5') { await shot('shx_' + k);
    const R = (I.r || I.R || 10) + 6; hero.pos.set(I.x + R, I.y - 1, I.z); hero.vel.set(0, 0, 0); hero.grounded = false; const coin = S.coin, pack = JSON.stringify(S.pack); let low = 1e9;
    for (let i = 0; i < 200; i++) { run(.1); low = Math.min(low, hero.pos.y); if (!fin(hero.pos.toArray())) break; }
    o.falls.push([k, 'from', I.y - 1, 'lowest', +low.toFixed(1), 'ends', Pos(), hero.grounded, 'coinSame', S.coin === coin, 'packSame', JSON.stringify(S.pack) === pack, 'falls', S.stats.falls]); } }
o.errs = errs; o.up = Object.keys(S.up).length; return o;
