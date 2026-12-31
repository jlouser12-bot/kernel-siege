// Each sky has its own light (switch HELD.moods). The day cycle in core.js LOOKS stays as it is; from the storm belt up, a mood
// for the sky he is in is laid over it, blended by where he stands or glides. Home and the reefs are untouched (nothing below 58 m).
// No meshes, no draw calls, no passes, no texture lookups: only the shared colours, three small numbers in two shaders, and the sun's height.
// A NEW SKY needs one entry: MOODS.add('name', { keys: /^prefix/, y: [low, high], day: {...}, dusk: {...}, night: {...} }).
(() => {
  const on = !!(window.HELD && HELD.moods); window.MOODS = { on, list: [], add() {}, weights: () => ({}) }; if (!on) return;
  const KEYS = ['sun', 'amb', 'ground', 'top', 'mid', 'hor', 'glow', 'cloudLit', 'cloudDark'], UN = { sun: 'uSunCol', amb: 'uAmb', top: 'uTop', mid: 'uMid', hor: 'uHor', glow: 'uGlow', cloudLit: 'uCloudLit', cloudDark: 'uCloudDark' };
  const TIMES = ['dusk', 'night', 'dawn', 'day']; /* the order of LOOKS: Sunset, Night, Dawn, Midday */
  /* Colours are what that sky's look becomes at that time of day (same units as LOOKS). Anything left out stays as the day cycle has it.
     exp multiplies the exposure, el adds degrees to the sun's height, crisp (0..1) takes that share of the distance fade away,
     stars and river multiply the night stars and the band of stars, band is the colour of a soft arc of sky light at night.
     Each sky differs in WHERE it is bright and dark, not only in hue: turn the pictures grey and they still read apart.
       storm belt: dark sky, dark sea, one bright line between them, flat soft light on the ground
       crystal heights: dark sky over a brilliant white sea, hard clear sun
       frost crown: dark sky, deep blue sea, low sun and long shadows over bright ice
       the sixth sky: a clear sea-green sky, mid bright, over a cream sea, warm slanting light and longer shadows
       the seventh sky: dark above and below with a burning horizon, low red-gold sun */
  const TABLE = {
    storm: { keys: /^belt/, y: [84, 102], crisp: .2,
      day: { top: [.035, .10, .26], mid: [.16, .27, .42], hor: [.72, .82, .88], cloudLit: [.95, .96, 1.0], cloudDark: [.10, .14, .26], amb: [.52, .64, .86], sun: [2.8, 2.6, 2.3], ground: [.30, .32, .34] },
      dusk: { top: [.03, .05, .16], mid: [.24, .13, .26], hor: [1.0, .42, .20], cloudLit: [1.3, .55, .30], cloudDark: [.09, .06, .17], amb: [.38, .36, .62], sun: [3.3, 1.7, .8] },
      night: { top: [.003, .006, .022], mid: [.012, .024, .065], hor: [.07, .12, .22], cloudLit: [.20, .27, .42], cloudDark: [.012, .018, .05], stars: .6 } },
    crystal: { keys: /^crest/, y: [100, 156], crisp: .85,
      day: { top: [.008, .05, .32], mid: [.06, .22, .66], hor: [.26, .50, .90], cloudLit: [1.42, 1.38, 1.30], cloudDark: [.34, .46, .76], amb: [.24, .36, .70], sun: [4.7, 4.1, 3.2], ground: [.24, .26, .32], el: -8 },
      dusk: { top: [.035, .07, .30], mid: [.42, .18, .44], hor: [1.0, .42, .30], cloudLit: [1.6, .78, .52], cloudDark: [.24, .16, .42], amb: [.38, .36, .70], sun: [4.2, 2.0, .9] },
      night: { top: [.002, .005, .028], mid: [.014, .030, .10], hor: [.07, .13, .27], cloudLit: [.22, .32, .55], cloudDark: [.028, .04, .11], stars: 2.2, river: 2.6 } },
    frost: { keys: /^frost/, y: [172, 208], crisp: .9,
      day: { top: [.012, .05, .26], mid: [.08, .22, .56], hor: [.34, .58, .86], cloudLit: [1.08, 1.12, 1.18], cloudDark: [.16, .26, .50], amb: [.19, .32, .66], sun: [4.9, 4.1, 2.9], ground: [.18, .22, .34], exp: .82, el: -18 },
      dusk: { top: [.03, .05, .24], mid: [.30, .16, .40], hor: [.95, .45, .36], cloudLit: [1.35, .70, .55], cloudDark: [.10, .09, .28], amb: [.30, .32, .66], sun: [4.3, 2.1, 1.0], exp: .93 },
      night: { top: [.002, .005, .026], mid: [.012, .028, .09], hor: [.035, .085, .20], cloudLit: [.15, .26, .44], cloudDark: [.014, .024, .07], amb: [.085, .145, .33], stars: 1.5, band: [.035, .15, .10] } },
    ruins: { keys: /^ruin/, y: [209, 236], crisp: .4,
      day: { top: [.03, .18, .40], mid: [.15, .47, .60], hor: [.56, .84, .78], cloudLit: [1.22, 1.06, .80], cloudDark: [.20, .30, .40], amb: [.46, .62, .76], sun: [4.0, 3.1, 2.0], ground: [.46, .38, .28], el: -12 },
      dusk: { top: [.09, .12, .32], mid: [.52, .26, .34], hor: [1.1, .50, .20], cloudLit: [1.2, .56, .28], cloudDark: [.16, .09, .22], amb: [.46, .38, .62], sun: [4.2, 2.0, .75] },
      night: { top: [.006, .012, .04], mid: [.03, .045, .10], hor: [.09, .11, .19], cloudLit: [.16, .20, .30], cloudDark: [.016, .02, .05], sun: [.50, .60, .90], stars: 1.2 } },
    ember: { keys: /^ember/, y: [238, 284], crisp: .45,
      day: { top: [.02, .045, .21], mid: [.15, .13, .36], hor: [.84, .42, .20], cloudLit: [.98, .47, .24], cloudDark: [.07, .035, .09], amb: [.46, .46, .66], sun: [4.0, 2.9, 1.9], ground: [.46, .30, .22], glow: [1.0, .6, .3], el: -14 },
      dusk: { top: [.03, .03, .14], mid: [.36, .10, .20], hor: [1.25, .36, .10], cloudLit: [1.5, .50, .20], cloudDark: [.16, .05, .10], amb: [.40, .30, .52], sun: [4.2, 1.7, .6] },
      night: { top: [.004, .006, .026], mid: [.03, .02, .06], hor: [.16, .06, .05], cloudLit: [.26, .14, .14], cloudDark: [.06, .018, .02], stars: 1.3 } },
  };
  if (window.MOODS_TEST) Object.assign(TABLE, window.MOODS_TEST); /* tests may swap a mood in */
  const LOW = 58, LOW1 = 82, HIGH = 284, HIGH1 = 302; /* below the first: exactly today's light. Above the second: the last sky keeps its own look */
  const SIG = 32, PRIOR = .04; /* how far an island's sky reaches round it (m), and how much plain height counts when no island is near */

  /* every mood becomes, for each of the four times of day, a multiplier per colour, so moods add up and blend in straight lines */
  const list = MOODS.list, one = [1, 1, 1]; let isles = null, nIsles = -1;
  function add(name, m) {
    const mult = [], sc = [];
    const at = (t, k) => { const a = m[t] && m[t][k]; return a ? a.map((v, i) => v / Math.max(LOOKS[TIMES.indexOf(t)][k][i], 1e-4)) : null; };
    for (let L = 0; L < 4; L++) { const t = TIMES[L], o = {}; for (const k of KEYS) { let r = at(t, k); if (!r && t === 'dawn') { const a = at('dusk', k), b = at('day', k); if (a || b) r = one.map((_, i) => ((a ? a[i] : 1) + (b ? b[i] : 1)) / 2); } o[k] = r || one; }
      const s = n => (m[t] && m[t][n] !== undefined ? m[t][n] : t === 'dawn' ? (((m.dusk || {})[n] ?? 1) + ((m.day || {})[n] ?? 1)) / 2 : 1), el = m[t] && m[t].el !== undefined ? m[t].el : t === 'dawn' ? ((m.day || {}).el || 0) * .5 : 0;
      mult.push(o); sc.push({ exp: s('exp'), el, stars: t === 'night' ? s('stars') : 1, river: t === 'night' ? s('river') : 1, band: (t === 'night' && m[t] && m[t].band) || [0, 0, 0] }); }
    const old = list.findIndex(e => e.name === name), e = { name, keys: m.keys, y: m.y, crisp: m.crisp || 0, mult, sc, w: 0 }; if (old >= 0) list[old] = e; else list.push(e); isles = null; return e;
  }
  MOODS.add = add; for (const n in TABLE) add(n, TABLE[n]);

  /* which sky is he in: the islands near him say so (each belongs to a sky by its name), and far from any island his height does */
  function gather() { isles = []; nIsles = 0; for (const k in ISLES) { nIsles++; const I = ISLES[k]; if (!I || I.x === undefined) continue; let mi = list.findIndex(e => e.keys && e.keys.test(k)); isles.push({ x: I.x, y: I.y, z: I.z, R: I.R || 8, m: mi }); } }
  const W = [];
  function weigh(p) {
    let n = 0; for (const k in ISLES) n++; if (!isles || n !== nIsles) gather();
    const y = p.y, gate = smooth(LOW, LOW1, y) * (1 - smooth(HIGH, HIGH1, y)); let tot = 0, any = 0, pb = 0;
    for (let i = 0; i < list.length; i++) { const e = list[i], b = e.y ? smooth(e.y[0] - 14, e.y[0], y) * (1 - smooth(e.y[1], e.y[1] + 14, y)) : 0; W[i] = PRIOR * b; pb += b; } tot = PRIOR * Math.max(1, pb);
    if (gate > 0) for (const I of isles) { const dx = p.x - I.x, dy = (p.y - I.y) * 1.8, dz = p.z - I.z, d = Math.max(0, Math.sqrt(dx * dx + dy * dy + dz * dz) - I.R), s = Math.exp(-d * d / (SIG * SIG)); if (s < 1e-4) continue; tot += s; if (I.m >= 0) W[I.m] += s; }
    for (let i = 0; i < list.length; i++) { list[i].w = W[i] = gate > 0 ? W[i] / tot * gate : 0; any += W[i]; }
    return any;
  }
  MOODS.weights = () => Object.fromEntries(list.map(e => [e.name, +e.w.toFixed(4)]));

  /* three numbers the shaders did not have: how crisp the distance is, how bright the stars, and the night band */
  U.uCrisp = { value: 0 }; U.uStarK = { value: V3(1, 1, 0) }; U.uBand = { value: V3() };
  T.ShaderChunk.fog_pars_fragment = T.ShaderChunk.fog_pars_fragment.replace('uniform float fogDensity;', 'uniform float fogDensity, uCrisp;');
  { const a = 'float haze = (1. - exp(-pow(fd * .0026, 1.35))) * smoothstep(18., 70., fd);', src = T.ShaderChunk.fog_fragment; if (src.includes(a)) T.ShaderChunk.fog_fragment = src.replace(a, a.replace(';', ' * (1. - uCrisp);')); else console.warn('moods: fog line not found'); }
  if (window.seaMesh && seaMesh.material) { const M = seaMesh.material, a = 'float haze = 1. - exp(-pow(dist * .0019, 1.5));'; /* the cloud sea keeps its shape further out in a crisp sky */
    if (M.fragmentShader.includes(a)) { M.fragmentShader = M.fragmentShader.replace(a, 'float haze = (1. - exp(-pow(dist * .0019, 1.5))) * (1. - uCrisp * .7 * smoothstep(620., 140., dist));').replace('uniform vec3 uCloudLit, uCloudDark;', 'uniform vec3 uCloudLit, uCloudDark; uniform float uCrisp;'); M.uniforms.uCrisp = U.uCrisp; M.needsUpdate = true; } else console.warn('moods: sea line not found'); }
  if (typeof sky !== 'undefined' && sky.material) { const M = sky.material; let f = M.fragmentShader; const a = 'c += star * st * vec3(1.5, 1.7, 2.2)', b = 'fb(d.xz * 5. + d.y * 3.) * vec3(.05, .07, .14); }';
    if (f.includes(a) && f.includes(b)) { f = f.replace(a, 'c += star * st * uStarK.x * vec3(1.5, 1.7, 2.2)').replace(b, b.replace('vec3(.05, .07, .14); }', `vec3(.05, .07, .14) * uStarK.y;
        if (uBand.x + uBand.y + uBand.z > .0005) { /* a soft arc of sky light low in the north: slow folds, no flicker */
          float ba = d.y - .20 - .06 * sin(d.x * 2.6 + uTime * .021), fold = .55 + .45 * sin(d.x * 11. + 1.7 * sin(d.z * 6. + uTime * .05));
          c += uBand * (exp(-ba * ba * 90.) + .45 * exp(-(ba - .1) * (ba - .1) * 30.) * step(0., ba)) * fold * smoothstep(.45, -.45, d.z); } }`)).replace('uniform sampler2D uCir;', 'uniform sampler2D uCir; uniform vec3 uStarK, uBand;');
      M.fragmentShader = f; M.uniforms.uStarK = U.uStarK; M.uniforms.uBand = U.uBand; M.needsUpdate = true; } else console.warn('moods: sky lines not found'); }

  /* laid over the day cycle each frame, straight after it: main.js runs applyLook() and then the tick list, and this is on that list */
  const va = [0, 0, 0], tmp = V3();
  const none = () => { for (const e of list) e.w = 0; U.uCrisp.value = 0; U.uStarK.value.set(1, 1, 0); U.uBand.value.set(0, 0, 0); };
  function over() {
    const p = typeof hero !== 'undefined' && hero.pos && state.play ? hero.pos : null; if (!p || p.y < LOW || typeof ISLES === 'undefined') return none();
    if (!weigh(p)) return none();
    const A = state.from, B = state.look, k = smooth(0, 1, state.mix), a = LOOKS[A], b = LOOKS[B];
    for (const key of KEYS) { for (let i = 0; i < 3; i++) { let ma = 1, mb = 1; for (const e of list) if (e.w > 0) { ma += e.w * (e.mult[A][key][i] - 1); mb += e.w * (e.mult[B][key][i] - 1); } va[i] = lerp(a[key][i] * ma, b[key][i] * mb, k); }
      if (key === 'ground') hemi.groundColor.setRGB(va[0], va[1], va[2]); else U[UN[key]].value.set(va[0], va[1], va[2]); }
    let ex = 1, el = 0, st = 1, rv = 1, crisp = 0; tmp.set(0, 0, 0);
    for (const e of list) if (e.w > 0) { const sa = e.sc[A], sb = e.sc[B]; ex += e.w * (lerp(sa.exp, sb.exp, k) - 1); el += e.w * lerp(sa.el, sb.el, k); st += e.w * (lerp(sa.stars, sb.stars, k) - 1); rv += e.w * (lerp(sa.river, sb.river, k) - 1); crisp += e.w * e.crisp;
      for (let i = 0; i < 3; i++) tmp.setComponent(i, tmp.getComponent(i) + e.w * lerp(sa.band[i], sb.band[i], k)); }
    P.uExp.value *= ex; U.uCrisp.value = crisp; U.uStarK.value.set(st, rv, 0); U.uBand.value.copy(tmp);
    if (el) { const e2 = Math.max(6, lerp(a.el, b.el, k) + el) * Math.PI / 180, az = lerp(a.az, b.az, k) * Math.PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(e2), Math.sin(e2), Math.cos(az) * Math.cos(e2)); }
    hemi.color.setRGB(U.uAmb.value.x, U.uAmb.value.y, U.uAmb.value.z); sunLight.color.setRGB(U.uSunCol.value.x, U.uSunCol.value.y, U.uSunCol.value.z);
  }
  tick.push(over); MOODS.over = over;
})();
