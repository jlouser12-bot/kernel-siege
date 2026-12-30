// Loudness of the real audio.js, driven through its own code (volume, limiter and all) in an offline render.
// node mix.js            every small sound alone, loudness against the bare wind
// node mix.js scenes     whole scenes: standing at home, mining, gliding, by the machines, a menu, the ending
// AUDIO=<path> picks another audio.js. OUT=<folder> also writes the scenes as wav files.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const file = process.env.AUDIO || path.join(__dirname, '../audio.js'), src = fs.readFileSync(file, 'utf8'), out = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'mix'));
const STUB = `
  window.__make = secs => { const SR = 44100, off = new OfflineAudioContext(2, SR * secs, SR); Object.defineProperty(off, 'state', { get: () => 'running' }); const real = off.resume.bind(off); off.resume = () => Promise.resolve(); off.__go = real; return off; };
  window.AudioContext = function () { return window.__off; };
  var tick = [], ambient = false, actx = null, sfx = () => {}, state = { play: true, panel: '', t: 0 }, ST = { pickPower: 9 };
  var S = { clock: .35, settings: { sound: true }, smelt: [], stats: {}, seen: {}, road5: {}, up: {}, stock: {}, pack: {} };
  var hero = { glide: 0, grounded: true, pos: { x: 0, y: 3, z: 0 }, vel: { v: 0, length() { return this.v; } }, yaw: 0 };
  var main = { x: 0, y: 2, z: 0, R: 25 }, POND = { x: -13, z: 1, y: 1 }, quiet1 = { x: 900, y: 300, z: 0 }, DRILL = { cap: 40 }, drillHeld = () => 0, skiff = { grp: { position: { x: 4, y: 6, z: 4 } } }, yard = { built: { a: { run: 0, curve: { getPointAt: () => ({ x: 6, y: 2, z: -4 }) } } } };
  var stations = [{ id: 'smelter', x: 10, z: -3, y: 2 }], ISLES = { main: { x: 0, y: 2, z: 0, R: 25 }, reef1: { x: 200, y: 40, z: 0, R: 12 }, quiet1: { x: 900, y: 300, z: 0, R: 12 } };`;
let NOLOOP = false;
async function render(b, secs, js) { // js(t) is called every eighth of a second of sound time
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.setContent('<html><body></body></html>');
  await p.addScriptTag({ content: STUB + `window.__off = __make(${secs});` + (NOLOOP ? `{ const f = __off.createBufferSource.bind(__off); __off.createBufferSource = () => { const n = f(), st = n.start.bind(n); n.start = (...a) => n.loop ? 0 : st(...a); return n; }; }` : '') }); await p.addScriptTag({ content: src });
  const r = await p.evaluate(async ([secs, js]) => {
    const f = new Function('t', 'k', js), off = window.__off; let k = 0; const hits = [];
    const at = i => { const t = i * .125; if (t >= secs - .1) return; off.suspend(t).then(() => { state.t = t; try { for (const q of tick) q(t, .125); f(t, i); } catch (e) { hits.push(e.message); } at(i + 1); off.__go(); }); };
    at(1); const buf = await off.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), i16 = new Int16Array(L.length * 2); let pk = 0;
    for (let i = 0; i < L.length; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); i16[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; i16[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    let s = ''; const u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return { pk, b64: btoa(s), err: hits.slice(0, 3) };
  }, [secs, js]); await p.close(); if (r.err.length) console.log('ERR', r.err); return r;
}
// loudest moment (0.4 s, in LUFS, how loud it seems to an ear) and overall loudness, measured by ffmpeg's ebur128
function loud(name, r) { const raw = path.join(out, name + '.raw'), wav = path.join(out, name + '.wav'); fs.writeFileSync(raw, Buffer.from(r.b64, 'base64')); cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', raw, wav]); fs.unlinkSync(raw);
  const e = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString(), M = [...e.matchAll(/ M:\s*(-?[\d.]+|nan|-inf)/g)].map(m => +m[1]).filter(isFinite), I = (e.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/) || [])[1];
  return { max: M.length ? Math.max(...M) : -99, I: +I, pk: 20 * Math.log10(r.pk || 1e-6) }; }
(async () => { const b = await chromium.launch();
  if (process.argv[2] !== 'scenes') {
    // the wind and music are held at nothing so one sound is measured by itself
    const mute = `S.settings.music = false; tick.length = 0;`; NOLOOP = true;
    const L = [['step'], ['hit'], ['hit', 1.8], ['break'], ['clink'], ['clink', 2], ['blast'], ['blast', .5, .8], ['blast', 2.2, .35], ['pick'], ['pick', .6], ['drop'], ['coin'], ['ding'], ['ding', 1.5], ['bar', 1, .4], ['ui'], ['zip'], ['fanfare'], ['fanfare', .5, .6], ['fanfare', 1.5, .4], ['roadend'], ['still'], ['stage'], ['project'], ['deny'], ['build'], ['wings']];
    const one = async ([k, q = 1, v = 1]) => { if (process.argv[2] && k !== process.argv[2]) return; const r = await render(b, 6, `${mute} if (k === 8) { Sound.play('${k}', ${q}, ${v}); }`), m = loud('one_' + k + q, r); console.log(k.padEnd(9), String(q).padEnd(4), String(v).padEnd(4), 'loudest', m.max.toFixed(1), 'LUFS   peak', m.pk.toFixed(1), 'dB'); };
    for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(one));
  } else {
    const Q = { quiet_home: [60, ''], night_home: [60, `S.clock = .88;`], mining: [30, `if (k % 5 === 0) Sound.play('hit'); if (k % 24 === 0) { Sound.play('break'); } if (k % 24 === 2) sfx('pick'); if (k % 24 === 3) sfx('pick', 1.1);`],
      storm_of_sounds: [20, `if (k % 2 === 0) { sfx('hit', 1.8); sfx('break'); sfx('blast'); sfx('fanfare'); sfx('ding'); sfx('coin'); }`], glide: [30, `hero.grounded = false; hero.glide = t > 5 ? 1 : 0; hero.vel.v = t > 5 ? 18 : 3; hero.pos.y = 200;`],
      dive: [20, `hero.grounded = false; hero.glide = 1; hero.vel.v = 34; hero.pos.y = 200;`], smelter: [30, `hero.pos.x = 8; hero.pos.z = -3; S.smelt = [1]; if (k % 16 === 0) sfx('ding', 1, .4);`], menu: [30, `state.play = false; if (k % 6 === 0) sfx('ui');`], engine0: [20, `hero.pos = { x: 906, y: 303, z: 0 }; ST.anchor = 0;`], engine2: [20, `hero.pos = { x: 906, y: 303, z: 0 }; ST.anchor = 2;`],
      road_skip: [30, `if (k === 80) { S.stats.jaw = 1; sfx('fanfare'); window.dispatchEvent(new CustomEvent('hc-moment', { detail: { id: 'ruin_e', phase: 'start' }, cancelable: true })); } if (k === 92) window.dispatchEvent(new CustomEvent('hc-moment', { detail: { id: 'ruin_e', phase: 'end' } }));`],
      road_end: [30, `if (k === 80) { S.stats.jaw = 1; sfx('fanfare'); sfx('blast', .6, .6); }`] };
    if (src.includes("'summit'")) Q.ending = [170, `hero.pos = { x: 900, y: 303, z: 0 }; ST.anchor = 3; state.panel = t > 6 && t < 40 ? 'summit' : ''; if (k === 48) { S.seen.summit = 1; sfx('fanfare'); }`];
    for (const [n, js] of [['drill', `ST.drill = 3; S.drill = { n: {} }; hero.pos.x = -7; hero.pos.z = -10;`], ['belt', `yard.built.a.run = 1; hero.pos.x = 6; hero.pos.z = -2;`], ['barge', `ST.skiff = 1; S.barge = { mode: 'out' };`], ['water', `hero.pos.x = -15;`], ['furnace', `hero.pos.x = 8; hero.pos.z = -3; S.smelt = [1];`]]) { Q['near_' + n] = [12, 'S.settings.music = false;' + js]; } Q.near_engine = [12, `S.settings.music = false; hero.pos = { x: 906, y: 303, z: 0 }; ST.anchor = 2;`]; Q.wind_only = [12, 'S.settings.music = false; hero.pos.x = 40;'];
    const go = async n => { if (process.argv[3] && !n.includes(process.argv[3])) return; const r = await render(b, ...Q[n]), m = loud(n, r); console.log(n.padEnd(16), 'overall', m.I.toFixed(1), 'LUFS  loudest', m.max.toFixed(1), ' peak', m.pk.toFixed(1), 'dB'); }; const N = Object.keys(Q); for (let i = 0; i < N.length; i += 4) await Promise.all(N.slice(i, i + 4).map(go)); console.log('files in', out);
  }
  await b.close(); })();
