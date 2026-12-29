// saved geodes come back after a reload; expiry; random soak across islands; frame cost
const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); S.seen.wings = 1; S.seen.letter = 1; S.seen.thump = 1;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); run(.5); const out = { n0: nodes.length, c0: colliders.length };
const stand = (k, dx = 0, dz = 0) => { const I = ISLES[k]; hero.pos.set(I.x + dx, 0, I.z + dz); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 999); hero.vel.set(0, 0, 0); hero.grounded = true; run(.3); return hero.pos.y > -1000; };
stand('crest1', 0, -1); thumper.begin(); run(6); out.built = thumper.built.length; out.saved = JSON.stringify(S.thump.geo);
S.thump = JSON.parse(JSON.stringify(S.thump)); run(.2); out.afterReload = thumper.built.length; out.n1 = nodes.length;
S.thump.geo.forEach(q => q.u = S.playtime - 1); run(.2); out.afterExpiry = thumper.built.length; out.n2 = nodes.length; out.c2 = colliders.length; out.geoLeft = S.thump.geo.length;
const rows = []; let last = ''; const t0_ = toast; toast = (m, ...r) => { last = m; return t0_(m, ...r); };
for (const key of Object.keys(ISLES)) { if (!ISLES[key] || !ISLES[key].group.visible) continue; const n0 = nodes.find(n => n.isle === key && !n.geode); if (!stand(key, n0 ? n0.lx + 2.6 : 1, n0 ? n0.lz + .5 : 1)) { rows.push(key + ': no ground'); continue; } if (thumper.isleAt(hero.pos.x, hero.pos.z, hero.pos.y) !== key) { rows.push(key + ': not found'); continue; }
  nodes.filter(n => n.isle === key && n.alive && !n.d.dig && !n.geode).slice(0, 3).forEach(n => hitNode(n, 1e6)); last = ''; delete S.thump.next; const b = thumper.begin(); run(7); rows.push(`${key}: ${b ? 'ok' : 'refused'} prize ${thumper.prize(key)} geodes ${S.thump.geo.filter(q => q.k === key).length} | ${last.slice(0, 70)}`); }
out.rows = rows; out.total = thumper.built.length; out.nan = [hero.pos.x, hero.pos.y, hero.pos.z].some(v => !isFinite(v));
// frame cost while the ring rolls on the home island
stand('main', 4, 6); delete S.thump.rest.main; delete S.thump.next; thumper.begin(); run(2.1); const t0 = performance.now(); for (let i = 0; i < 60; i++) advance ? advance(1 / 60) : run(1 / 60); out.msPerFrame = +((performance.now() - t0) / 60).toFixed(2);
out.errs = errs; return out;
