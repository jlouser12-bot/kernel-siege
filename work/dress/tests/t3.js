// headless test driver: node t.js <script.js> [w h]   The script is evaluated in the page; it may call shot('name').
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = process.env.ROOT || path.join(__dirname, '../game'), types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0);
(async () => {
  const port = srv.address().port, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +(process.argv[3] || 960), height: +(process.argv[4] || 540) }, ...(process.env.XBOX ? { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36 Edge/44.18363.8131' } : {}) }); const p = await ctx.newPage();
  let errs = 0; p.on('console', m => { if (m.type() === 'error' && errs++ < 10) console.log('console:', m.text().slice(0, 2500)); if (m.type() === 'log') console.log(m.text()); }); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').slice(0, 500)));
  if (process.env.SAVE) await p.addInitScript(sv => { try { localStorage.setItem('highclaim.save', sv); } catch (e) {} }, fs.readFileSync(process.env.SAVE, 'utf8'));
  if (process.env.HT) await p.addInitScript(h => { window.HELD_TEST = JSON.parse(h); }, process.env.HT);
  await p.addInitScript(() => { window.pad = { id: 'fake', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [window.pad]; });
  await p.exposeFunction('shotRaw', async name => { await p.screenshot({ path: path.join(__dirname, 'out', name + '.png'), timeout: 120000 }); });
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => typeof state !== 'undefined' && typeof S !== 'undefined' && S, null, { timeout: 90000 });
  await p.evaluate(() => {
    state.freeze = true; document.body.classList.add('ready'); setLevel(1, .6); state.auto = false;
    window.B = (i, v) => { pad.buttons[i].pressed = !!v; pad.buttons[i].value = v ? 1 : 0; };
    window.run = (s, f) => { for (let i = 0; i < s * 60; i++) { f && f(i); advance(1 / 60); } };
    window.tap = i => { B(i, 1); run(.05); B(i, 0); run(.05); };
    window.shot = async name => { renderFrame(); await shotRaw(name); };
    window.put = (x, z) => { hero.pos.set(x, 0, z); hero.pos.y = groundAt(x, z, 99); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); };
    window.Pos = () => hero.pos.toArray().map(v => +v.toFixed(2));
  });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 20000 }); await cdp.send('Profiler.start');
  const out = await p.evaluate(`(async () => { ${fs.readFileSync(process.argv[2], 'utf8')} })()`);
  { const { profile } = await cdp.send('Profiler.stop'); const dt = profile.timeDeltas, self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])); profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + dt[i]));
    const par = new Map(); for (const n of profile.nodes) for (const c of n.children || []) par.set(c, n.id);
    const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6); for (const [id, us] of top) { const st = []; let q = id; for (let k = 0; k < 9 && q; k++) { const n = byId.get(q); st.push(n.callFrame.functionName + '@' + n.callFrame.url.split('/').pop().split('?')[0] + ':' + n.callFrame.lineNumber); q = par.get(q); } console.log('PROF', Math.round(us / 1000) + 'ms', st.join(' < ')); } }
  if (out !== undefined) console.log(JSON.stringify(out, null, 1)); await b.close(); srv.close();
})();
