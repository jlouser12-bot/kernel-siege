 
 
const Preview = (() => {
  const SIZE = 224, SS = 2, BIG = SIZE * SS, cache = {}; let tone = null, scn, cam, rt, buf, cvs, ctx;
  const ico = (r, d = 1) => ICO(r, d), box = (w, h, d, r = .03) => new T.RoundedBoxGeometry(w, h, d, 1, r), cyl = (a, b, h, n = 8) => CYL(a, b, h, n);
  const mesh = (parts, mat = MAT.prop) => new T.Mesh(merge(parts), mat);
  const show = o => { o = o.clone(true); o.traverse(c => { c.visible = true; }); o.position.set(0, 0, 0); return o; };
  const group = (...list) => { const g = new T.Group(); list.forEach(o => g.add(o)); return g; };
  const brass = '#e6a94c', wood = '#8d583f', strap = '#5c3a34';

   
  const MODELS = { ...(typeof yearmill !== 'undefined' && yearmill ? { g_mill1: () => yearmill.preview(1), g_mill2: () => yearmill.preview(2), g_mill3: () => yearmill.preview(3) } : {}), ...(typeof windorgan !== 'undefined' && windorgan ? { g_organ1: () => windorgan.preview(1), g_organ2: () => windorgan.preview(2), g_organ3: () => windorgan.preview(3) } : {}), ...(typeof projects !== 'undefined' && projects ? { g_scope1: () => projects.preview(1), g_scope2: () => projects.preview(2), g_scope3: () => projects.preview(3) } : {}), p_loupe: () => loupe.preview(), t_cairn: () => cairns.preview(), t_starnet: () => stars.preview(), w_gems: () => gems.preview(), a_log: () => flightlog.preview(), t_maps: () => maps.preview(), a_hoops: () => hoops.preview(), g_farlight: () => farLight.preview('g_farlight'), n_farline: () => farLight.preview('n_farline'), p_keeper: () => farLight.preview('p_keeper'), p_bounty: () => trinkets.previewBell(), t_line1: () => cloudline.preview(), t_line2: () => cloudline.preview(), w_garden1: () => garden.preview(), w_garden2: () => garden.preview(), w_orders1: () => orders.preview(), w_orders2: () => orders.preview(), n_stream1: () => streams.preview(), n_stream2: () => streams.preview(),
    w_smelter: () => [group(show(previewSrc.smelter), mesh([paint(move(ico(.34), 0, .5, .62), C('#ff8a2c'), 1.4)])), -.35, .2],
    w_bellows: () => [mesh([paint(move(box(.9, .12, .7), 0, .55, 0, 0, 0, .28), C(wood)), paint(move(box(.9, .12, .7), 0, .12, 0), C(wood)), paint(move(box(.8, .34, .6, .1), .05, .32, 0, 0, 0, .14), C('#b9632f')), paint(move(cyl(.05, .1, .5), -.62, .2, 0, 0, 0, Math.PI / 2), C(brass)), paint(move(box(.5, .08, .1), .7, .6, 0, 0, 0, .28), C(strap))]), .7, .35],
    w_twin: () => [mesh([-1, 1].flatMap(s => [paint(move(cyl(.34, .22, .5, 9), s * .42, .3, 0), C('#5b4a63')), paint(move(cyl(.27, .27, .06, 9), s * .42, .53, 0), C('#ff9a3c'), 1.6), paint(move(TOR(.35, .04, 5, 12), s * .42, .5, 0, Math.PI / 2), C(brass))]).concat([paint(move(box(1.7, .1, .12), 0, .62, .42), C(wood))])), .5, .5],
    t_pick1: () => [show(hero.pickLevels[1]), 1.9, .25], t_pick2: () => [show(hero.pickLevels[2]), 1.9, .25], t_pick3: () => [show(hero.pickLevels[3]), 1.9, .25],
    f_spring: () => [group(show(hero.lL.low), mesh([0, 1, 2].map(i => paint(move(TOR(.1, .025, 5, 10), 0, -.36 - i * .06, -.06, Math.PI / 2), C(brass))))), 2.2, .15],
    f_trail: () => [group(show(hero.lL.low), mesh([paint(move(box(.27, .07, .44, .02), 0, -.36, .06), C('#d6e6ee')), ...[-1, 0, 1].map(i => paint(move(box(.29, .05, .05, .01), 0, -.4, .06 + i * .13), C('#8fa3b0')))])), 2.2, .15],
    f_gust: () => [group(show(hero.lL.low), mesh([-1, 1].flatMap(s => [paint(move(new T.ConeGeometry(.09, .34, 4), s * .16, -.2, -.1, -1.1, 0, s * .5), C('#7fe6f0'), .9), paint(move(new T.ConeGeometry(.06, .24, 4), s * .15, -.28, -.08, -1.3, 0, s * .4), C('#dffbff'), .9)]))), 2.2, .15],
    a_glider1: () => [wingsAt(1), 2.6, .3], a_glider2: () => [wingsAt(2), 2.6, .3], a_glider3: () => [wingsAt(3), 2.6, .3], a_glider4: () => [wingsAt(4), 2.6, .3], a_balloon: () => [wingsAt(5), 2.6, .3], a_storm: () => [wingsAt(6), 2.6, .3],
    n_bridge: () => [show(bridge.mesh), .9, .3], n_zip: () => [show(zip.group), 1.2, .15],
    p_pack1: () => [packAt(1), 2.5, .25], p_pack2: () => [packAt(2), 2.5, .25], p_pack3: () => [packAt(3), 2.5, .25], p_pack4: () => [packAt(4), 2.5, .25], p_pack5: () => [packAt(5), 2.5, .25], p_pack6: () => [packAt(6), 2.5, .25], p_pack7: () => [packAt(7), 2.5, .25], p_pack8: () => [packAt(8), 2.5, .25], p_pack9: () => [packAt(9), 2.5, .25], p_pack10: () => [packAt(10), 2.5, .25],
    p_needle: () => [mesh([paint(move(CYL(.42, .42, .1, 20), 0, .2, 0, 1.2, 0, 0), C('#e0b04e')), paint(move(CYL(.36, .36, .11, 20), 0, .2, 0, 1.2, 0, 0), C('#f2ead8')), paint(move(box(.07, .34, .03, .01), 0, .36, .09, 1.2 - 1.57, 0, .5), C('#d8433a')), paint(move(box(.07, .3, .03, .01), 0, .06, -.02, 1.2 - 1.57, 0, .5), C('#56698c')), paint(move(ico(.05, 0), 0, .22, .06), C('#6d4440'))]), .4, .3],
    p_magnet: () => [mesh([paint(move(TOR(.3, .09, 6, 14, Math.PI), 0, .45, 0), C('#e2664f')), ...[-1, 1].flatMap(s => [paint(move(box(.18, .3, .18, .02), s * .3, .3, 0), C('#e2664f')), paint(move(box(.19, .14, .19, .02), s * .3, .1, 0), C('#d6e6ee'))]), paint(move(ico(.07, 0), .05, -.12, .1), C('#e08a4c'), .3), paint(move(ico(.05, 0), -.2, -.05, -.05), C('#b9d2de'), .3)]), .4, .3],
    p_lantern: () => [mesh([paint(move(ico(.24), 0, .34, 0), C('#bff6ff'), 1.6), paint(move(cyl(.12, .26, .14), 0, .62, 0), C(brass)), paint(move(cyl(.26, .26, .08), 0, .08, 0), C(brass)), paint(move(TOR(.14, .025, 5, 12), 0, .78, 0), C(brass)), ...[0, 1, 2, 3].map(i => paint(move(cyl(.018, .018, .5, 4), Math.cos(i * 1.57) * .25, .34, Math.sin(i * 1.57) * .25), C(brass)))]), .5, .25],
    p_spur: () => [mesh([paint(move(new T.ConeGeometry(.2, .7, 4), 0, .35, 0, Math.PI), C('#d9b45a')), paint(move(box(.36, .14, .36, .03), 0, .76, 0), C('#8fa3b0')), paint(move(ico(.16, 0), .42, .16, .1), C('#a58a93')), paint(move(ico(.13, 0), -.4, .12, -.05), C('#a58a93'))]), .7, .3],
    p_flare: () => [mesh([paint(move(cyl(.11, .11, .7), 0, .4, 0, 0, 0, .35), C('#e2664f')), paint(move(cyl(.115, .115, .12), .1, .68, 0, 0, 0, .35), C('#f2dcbc')), paint(move(ico(.13), .2, .95, 0), C('#ffd27a'), 2), paint(move(ico(.07, 0), .36, 1.2, .05), C('#ffe9a8'), 2), paint(move(ico(.05, 0), .22, 1.32, -.08), C('#ffe9a8'), 2)]), .3, .15],
  };
  const AS = { n_anvil: 'n_cable4', g_mast_head: 'g_beacon1', n_deep: 'n_cable4', p_safety: 'p_pack7', g_mast_rope: 'g_beacon1', n_bell: 'n_cable4', t_shatter: 't_fork', g_mast_collar: 'g_beacon1', a_vent1: 'w_bellows', a_vent2: 'w_bellows', n_drum1: 'n_cable4', n_drum2: 'n_cable4', n_aurora: 'n_cable4', w_brine: 'w_twin', p_cure: 'p_pack7', a_veil: 'a_storm', t_pearl: 8, f_pearl: 'f_trail', p_loop: 'p_magnet', n_chime: 'n_cable4', w_bell: 'g_beacon1', t_wedge: 't_charge', f_tea: 'p_lantern', a_spars: 'a_storm', a_flap1: 'a_storm', a_flap2: 'a_storm', p_pockets: 'p_pack7', t_fork: 'p_lantern', n_cable13: 'n_cable4', g_anchor1: 'g_engine1', g_anchor2: 'g_engine2', g_anchor3: 'g_engine3', t_pick10: 10, w_end: 'w_twin', f_last: 'f_trail', a_ship3: 'a_ship', n_cable11: 'n_cable4', n_cable12: 'n_cable4', g_lens1: 'g_beacon1', g_lens2: 'g_beacon2', t_pick9: 9, w_last: 'w_twin', n_cable9: 'n_cable4', n_cable10: 'n_cable4', g_gate1: 'g_beacon1', g_gate2: 'g_beacon2', w_kit: 'w_hopper', t_pick8: 8, w_forge: 'w_twin', f_sky: 'f_trail', f_sun: 'f_trail', n_cable7: 'n_cable4', n_cable8: 'n_cable4', t_pick7: 7, f_wind: 'f_gust', w_works: 'w_twin', p_prism: 'p_lantern', a_ship2: 'a_ship', n_cable5: 'n_cable4', n_cable6: 'n_cable4', t_pick4: 4, t_pick5: 5, t_pick6: 6, f_gale: 'f_gust', w_quad: 'w_twin', p_lucky: 'p_lantern', p_smelter: 'w_bellows', f_stride: 'f_trail', f_storm: 'f_gust', w_hopper: 'w_bellows', w_blast: 'w_smelter', w_triple: 'w_twin', p_seed: 'p_lantern', p_tether: 'p_magnet' };
  const cableOf = stat => () => [show(cables.find(c => c.stat === stat).group), 1.2, .15];
  Object.assign(MODELS, { t_thumper1: () => thumper.preview(), t_thumper2: () => thumper.preview(), f_grapple1: () => grapple.preview(), f_grapple2: () => grapple.preview(), w_sorter: () => [show(previewSrc.sorter), .6, .2], g_harbor: () => [show(previewSrc.harbor), .6, .2], a_ship: () => [show(skiff.grp), .7, .25], w_drill1: () => [show(drill), .5, .2], w_drill2: () => [show(drill), .9, .2], w_drill3: () => [show(drill), 1.4, .2], w_drill4: () => [show(drill), 1.4, .2], p_drone: () => [show(drone), 2.6, .0], n_cable4: () => [show(cables.find(c => c.stat === 'cable4').group), 1.2, .15], g_beacon1: () => [show(beaconFx[0]), .5, .15], g_beacon2: () => [show(beaconFx[1]), .5, .3], n_cart: () => [show(cart.children[0]), .5, .3], n_lift: cableOf('lift'), n_home: cableOf('homeline'), n_cable2: cableOf('cable2'), n_cable3: cableOf('cable3'),
    w_crusher: () => [mesh([paint(move(box(1, .7, .8), 0, .35, 0), C('#5b4a63')), ...[-1, 1].map(s => paint(move(cyl(.3, .3, .82, 12), s * .28, .82, 0, Math.PI / 2), C('#9aa3b5'))), paint(move(box(1.2, .5, 1, .05), 0, 1.3, 0, 0, 0, 0), C(wood)), paint(move(ico(.12, 0), .1, 1.62, .1), C('#c8624a')), paint(move(ico(.1, 0), -.2, 1.6, -.1), C('#c8624a'))]), .6, .35],
    g_engine1: () => [group(...[0].map(() => show(engineFx[0]))), .7, .2], g_engine2: () => [show(engineFx[1]), .3, .1], g_engine3: () => [mesh([paint(move(ico(.75, 2), 0, .8, 0), C('#ffb52e'), 2.2), paint(move(cyl(.5, .7, .3, 12), 0, .1, 0), C('#6f86a8'))]), .5, .3] });
  const parcel = () => [mesh([paint(move(box(.8, .6, .6, .05), 0, .3, 0), C('#6b5a7a')), paint(move(box(.82, .1, .62, .02), 0, .3, 0), C('#4a3d5c')), paint(move(box(.1, .62, .62, .02), 0, .3, 0), C('#4a3d5c')), paint(move(ico(.1), 0, .68, 0), C('#b9a6d6'), .6)]), .6, .35];
  function glider(level) {
    const parts = [], cols = ['#e2664f', '#f2dcbc', '#e9a23b', '#f2dcbc', '#3b7f86'];
    for (const s of [-1, 1]) { cols.forEach((col, i) => parts.push(paint(move(box(.42, .03, 1.5 - i * .2, .01), s * (.22 + i * .42), .3 - i * .05, -i * .1, 0, 0, -s * .12), C(col))));
      parts.push(paint(move(cyl(.03, .03, 2.3, 6), s * 1.08, .21, .62, 0, s * .3, Math.PI / 2 - s * .12), C(level > 1 ? '#d6e6ee' : wood)));
      if (level > 1) [0, 2, 4].forEach(i => parts.push(paint(move(cyl(.022, .022, 1.5 - i * .2, 5), s * (.43 + i * .42), .3 - i * .05, -i * .1, Math.PI / 2), C('#d6e6ee'))));
      if (level > 2) parts.push(paint(move(ico(.12), s * 2.2, .1, -.3), C('#5df2ff'), 1.4), paint(move(new T.ConeGeometry(.1, .5, 12), s * 2.2, .1, -.75, -Math.PI / 2), C('#7fe6f0'), .8)); }
    parts.push(paint(move(cyl(.035, .035, 1.7, 6), 0, .3, 0, Math.PI / 2), C(wood)), paint(move(cyl(.02, .02, 1.4, 5), 0, -.25, .1, 0, 0, Math.PI / 2), C(strap)), ...[-1, 1].map(s => paint(move(cyl(.012, .012, .62, 4), s * .5, .02, .08, 0, 0, s * .5), C(strap))));
    return mesh(parts);
  }
  function packAt(tech) { const p = hero.pack.clone(true); hero.pack.children.forEach((c, i) => { const t = hero.packTiers.find(q => q.m === c); if (t) p.children[i].visible = tech >= t.from && tech <= t.to; else if (hero.wings.some(w => w.side === c)) p.children[i].visible = false; else { const k = hero.packPicks.indexOf(c); p.children[i].visible = k < 0 || k === 0; } }); p.position.set(0, 0, 0); return p; }
  function wingsAt(look) { const g = new T.Group(); for (const w of hero.wings) { const s = w.side.clone(true), k = w.side.userData.s; s.position.set(k * .12, 0, 0); s.scale.set(k, 1, 1); const root = s.children[0], inner = root.children[0], outer = inner.children.find(c => c.isGroup); root.rotation.set(0, 0, .12); inner.rotation.y = .1; outer.rotation.y = .16;
      for (const bn of [inner, outer]) bn.children.filter(c => c.isMesh).forEach((m, n) => { m.visible = n === look - 1; }); g.add(s); } g.rotation.x = 1.0; g.position.y = .5; return g; }

  function init() {
    scn = new T.Scene(); scn.fog = scene.fog; const h = new T.HemisphereLight('#ffffff', '#8a7a9a', 1.25), d = new T.DirectionalLight('#fff6e6', 2.1); d.position.set(2, 4, 3); scn.add(h, d);
     
    if (!window.PV_OLD_LIGHTS) { for (let i = 0; i < 3; i++) { const l = new T.PointLight('#fff', 0, 10, 1.7); l.position.set(0, 50, 0); scn.add(l); } d.castShadow = true; d.shadow.mapSize.set(4, 4); const c = d.shadow.camera; c.left = c.bottom = -.001; c.right = c.top = .001; c.near = .001; c.far = .002; c.updateProjectionMatrix(); d.shadow.autoUpdate = true; }
    cam = new T.PerspectiveCamera(30, 1, .05, 400); rt = new T.WebGLRenderTarget(BIG, BIG); buf = new Uint8Array(BIG * BIG * 4);  
    cvs = document.createElement('canvas'); cvs.width = cvs.height = SIZE; ctx = cvs.getContext('2d');
  }
  const model = (id, locked) => id.startsWith('grif:') ? griffin.preview(id) : typeof frostRoad !== 'undefined' && frostRoad.models[id] && !locked ? frostRoad.models[id]() : typeof feats !== 'undefined' && feats.models[id] ? feats.models[id]() : id.startsWith('item:') ? [new T.Mesh(chunkGeo[id.slice(5)], MAT.prop), .7, .45] : (locked ? parcel : typeof AS[id] === 'number' ? () => [show(hero.pickLevels[AS[id]]), 1.9, .25] : MODELS[AS[id] || id] || parcel)();
  function draw(id, locked) {
    if (!scn) init();
    const [obj, around, up] = model(id, locked);
     
    const key = locked ? '_locked' : id, sig = sign(obj, around, up), like = parts(obj), old = store.map[key]; if (old && (old.sig === sig || old.like === like) && old.url && old.url.length > 3200) { obj.traverse(c => { if (c.geometry && !inWorld(c.geometry)) c.geometry.dispose(); }); store.hits++; return old.url; }
    const inner = new T.Group(), holder = new T.Group(); inner.add(obj); holder.add(inner); scn.add(holder); holder.traverse(c => c.layers.set(0));   holder.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(holder), ctr = bb.getCenter(V3()), r = bb.getSize(V3()).length() / 2 || 1; inner.position.copy(ctr).multiplyScalar(-1); holder.scale.setScalar(1 / r); holder.updateMatrixWorld(true);
    const dist = 1 / Math.sin(15 * Math.PI / 180) * .74;
    cam.position.set(Math.sin(around) * Math.cos(up) * dist, Math.sin(up) * dist, Math.cos(around) * Math.cos(up) * dist); cam.near = .1; cam.far = 20; cam.updateProjectionMatrix(); cam.lookAt(0, 0, 0);
    const prevT = renderer.getRenderTarget(), col = new T.Color(), a = renderer.getClearAlpha(); renderer.getClearColor(col);
    const nu = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = !window.PV_OLD_LIGHTS; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scn, cam); renderer.shadowMap.needsUpdate = nu; renderer.readRenderTargetPixels(rt, 0, 0, BIG, BIG, buf);
    renderer.setRenderTarget(prevT); renderer.setClearColor(col, a); scn.remove(holder); holder.traverse(c => { if (c.geometry && !inWorld(c.geometry)) c.geometry.dispose(); });  
    const img = ctx.createImageData(SIZE, SIZE), o = img.data;  
     
    if (!tone) { tone = new Uint8ClampedArray(255 * SS * SS + 1); for (let a = 0; a < tone.length; a++) { const v = a / (SS * SS) / 255; tone[a] = Math.pow(1 - Math.exp(-v * 3), 1 / 2.2) * 262; } }
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const t = (y * SIZE + x) * 4; let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const s = ((BIG - 1 - (y * SS + j)) * BIG + x * SS + i) * 4; r += buf[s]; g += buf[s + 1]; b += buf[s + 2]; a += buf[s + 3]; } o[t] = tone[r]; o[t + 1] = tone[g]; o[t + 2] = tone[b]; o[t + 3] = a / (SS * SS); }
    ctx.putImageData(img, 0, 0); const url = cvs.toDataURL('image/png'); store.put(key, sig, url, like); return url;
  }
   
  function sign(obj, around, up) { let h = 2166136261 ^ Math.round(around * 1000) ^ Math.round(up * 1000) << 12; const f = new Float32Array(1), u = new Uint32Array(f.buffer), mix = v => { f[0] = v; h = Math.imul(h ^ u[0], 16777619); };
    obj.updateMatrixWorld(true); obj.traverse(c => { if (c.visible === false) { mix(7); return; } const g = c.geometry; if (!g || !g.attributes || !g.attributes.position) return; for (const n of ['position', 'color']) { const a = g.attributes[n]; if (!a) continue; const arr = a.array; mix(arr.length); for (let i = 0; i < arr.length; i += 5) mix(arr[i]); } const e = c.matrixWorld.elements; for (let i = 0; i < 16; i++) mix(e[i]); const m = c.material; if (m && m.color) mix(m.color.getHex()); if (m && m.emissive) mix(m.emissive.getHex()); if (c.isInstancedMesh) { mix(c.count); const im = c.instanceMatrix.array; for (let i = 0; i < c.count * 16; i += 3) mix(im[i]); } if (c.morphTargetInfluences) for (const w of c.morphTargetInfluences) mix(w); });
    return (h >>> 0).toString(36) + ':' + SIZE; }
   

  function parts(obj) { let h = 2166136261; const mix = v => { h = Math.imul(h ^ v, 16777619); }; obj.traverse(c => { let v = c.visible !== false; mix(v ? 3 : 7); const g = c.geometry; if (!g || !g.attributes || !g.attributes.position) return; mix(g.attributes.position.count); mix(g.index ? g.index.count : 1); if (c.isInstancedMesh) mix(c.count); const m = c.material; if (m && m.color) mix(m.color.getHex()); }); return (window.BUILD || 0) + ':' + (h >>> 0).toString(36); }
   
  const store = { map: {}, db: null, ready: false, hits: 0,
    open() { const done = () => { store.ready = true; }; setTimeout(done, 1500); try { const rq = indexedDB.open('highclaim-pv', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('pv'); rq.onerror = done; rq.onsuccess = () => { store.db = rq.result; try { const tx = store.db.transaction('pv').objectStore('pv').openCursor(); tx.onsuccess = () => { const c = tx.result; if (c) { store.map[c.key] = c.value; c.continue(); } else done(); }; tx.onerror = done; } catch (e) { done(); } }; } catch (e) { done(); } },
    put(k, sig, url, like) { store.map[k] = { sig, url, like }; try { if (store.db && url) store.db.transaction('pv', 'readwrite').objectStore('pv').put({ sig, url, like }, k); } catch (e) { } } };
  if (!window.NO_PVSTORE) store.open(); else store.ready = true;
   




  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', queue = [], recent = [];
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
  const bad = new Set(LS('highclaim.pvbad') || []); let slow = LS('highclaim.pvslow') === (window.BUILD || 0), lastAt = 0, openAt = -1e9, panelWas = null, geos = null, geosAt = 0;
  function inWorld(g) { const now = performance.now(); if (!geos || now - geosAt > 4000) { geos = new Set(); geosAt = now; scene.traverse(o => { if (o.geometry) geos.add(o.geometry); }); if (typeof chunkGeo !== 'undefined') for (const k in chunkGeo) geos.add(chunkGeo[k]); } return geos.has(g); }
  const fill = (id, locked, url) => document.querySelectorAll('img.pv, img.mi').forEach(im => { if (im.dataset.pv === id && !!im.dataset.lock === !!locked) setPic(im, url); });
   



  const MP = !!(window.HELD && HELD.menupics), wrong = new Set(); let took = false, checks = null, lost = 0, titleT = 0, calmId = '';
  const packed = k => { const P = MP && window.PVPACK, m = P && !wrong.has(k) && P.map[k]; return m ? 'data:image/webp;base64,' + P.pics[m[1]] : ''; };
  const wait = id => !MP ? BLANK : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-opacity=".4" stroke-linejoin="round" stroke-linecap="round">' + (id.startsWith('grif:') ? '<path d="M4 17c1-7 6-11 16-12-1 3-3 4-5 4.500 1 .2 2 .1 3-.2-1 3-4 4-6 4 .8.400 1.600.4 2.500.2-2 3-6 4-10.500 3.500z"/>' : '<path d="M12 5.500l6.500 6.500-6.500 6.500L5.500 12z"/>') + '</svg>');
  function take() { took = true; for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i], u = packed(q.k); if (!u) continue; queue.splice(i, 1); delete waiting[q.k]; cache[q.k] = u; fill(q.id, q.locked, u); } if (PVPACK.build !== (window.BUILD || 0)) checks = Object.keys(PVPACK.map).filter(k => PVPACK.map[k][0]);   }
  function check() { const k = checks.pop(), lock = k === '_locked'; try { const o = model(k, lock)[0], h = parts(o).split(':')[1]; o.traverse(c => { if (c.geometry && !inWorld(c.geometry)) c.geometry.dispose(); }); if (h !== PVPACK.map[k][0]) { wrong.add(k); if (k in cache) { delete cache[k]; api.get(k, lock); } } } catch (e) { wrong.add(k); } if (!checks.length) checks = null; }
   
  const calm = () => !lost && (state.play ? hero.grounded && state.idle > 4 && !hero.mine : titleT > 90);
  function ahead() { if (typeof griffin === 'undefined' || !griffin.picId || !S.griffin) return; const id = griffin.picId(); if (id && id !== calmId) { calmId = id; api.get(id); } }
  function pump() {
    if (MP && S) { if (!took && window.PVPACK) take(); if (!state.play) { titleT++; if (checks && titleT > 30 && titleT % 2) return check(); } if (!state.panel) { if (!calm()) return; if (store.ready && !queue.length) ahead(); } }
    const now = performance.now(), pn = typeof state !== 'undefined' && state.panel || null; if (pn !== panelWas) { panelWas = pn; if (pn) openAt = now; } if (!queue.length || !store.ready) return;   if (now - openAt < (window.PV_HOLD === undefined ? 700 : window.PV_HOLD)) return; if (now - lastAt < (slow ? 300 : window.PV_GAP === undefined ? 150 : window.PV_GAP)) return; try { if (renderer.getContext().isContextLost()) return; } catch (e) { return; }
    const q = queue.pop(), h0 = store.hits; let url = '';
    try { url = draw(q.id, q.locked || bad.has(q.k)); if (store.hits === h0) { lastAt = now; recent.push([Date.now(), q.k]); if (recent.length > 8) recent.shift(); if (typeof RunLog !== 'undefined' && RunLog.mark) RunLog.mark('pv:' + q.k); }   } catch (e) { console.warn('preview failed', q.id, e); }
    cache[q.k] = url; delete waiting[q.k]; fill(q.id, q.locked, url);
  }
  const waiting = {}; tick.push(pump);
  canvas.addEventListener('webglcontextlost', () => { lost = 1; const now = Date.now(), sus = recent.filter(r => now - r[0] < 700).map(r => r[1]); if (!sus.length) return; if (slow && sus.length === 1) { bad.add(sus[0]); LS('highclaim.pvbad', [...bad]); } slow = true; LS('highclaim.pvslow', window.BUILD || 0); });
  const api = { model, parts, queue, bad, store, get wrong() { return wrong; }, get checking() { return checks ? checks.length : 0; }, forget() { for (const k in cache) delete cache[k]; }, get(id, locked) { const k = locked ? '_locked' : id; if (k in cache) return cache[k]; const pk = packed(k); if (pk) return cache[k] = pk; if (MP && id.startsWith('grif:') && store.ready) { const old = store.map[k]; if (old && old.url && old.url.length > 3200 && old.like && old.like.startsWith((window.BUILD || 0) + ':')) return cache[k] = old.url; }   if (!waiting[k]) { waiting[k] = 1; queue.push({ k, id, locked }); } else { const i = queue.findIndex(q => q.k === k); if (i >= 0) queue.push(queue.splice(i, 1)[0]); } return wait(id); } };
  return api;
})();
