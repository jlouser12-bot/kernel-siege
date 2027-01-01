 




window.Preview = { get: () => '', forget() {} };  
window.BESTX = 0;  
const SafeStart = (() => {
  const CORE = ['safestart', 'three', 'core', 'world', 'hero', 'post', 'data', 'frost-data', 'save', 'game', 'ui', 'main'], ROUNDS = 5;
  const build = window.BUILD || 0, KEY = 'loftstone.safe.' + build;
  let st = { skip: [], again: 0, core: 0, round: 0 }; try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s && Array.isArray(s.skip)) st = Object.assign(st, s); } catch (e) { }
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } };
  const name = u => { const m = String(u || '').match(/([\w.-]+)\.js(?:[?#]|$)/); return m ? m[1] : ''; }, missing = [], broken = [], base = {}; let done = false, gone = false;
  if (st.skip.length) { const mo = new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.tagName === 'SCRIPT' && n.src && st.skip.includes(name(n.src))) { n.type = 'left/out'; n.removeAttribute('src'); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); addEventListener('DOMContentLoaded', () => mo.disconnect()); }
  addEventListener('error', e => { if (done) return; const t = e.target; if (t && t.tagName === 'SCRIPT') { const n = name(t.src); if (n && !missing.includes(n)) missing.push(n); return; } if (e.message === undefined) return; const n = name(e.filename); if (n && !broken.includes(n)) broken.push(n); }, true);
   
  document.addEventListener('load', e => { const t = e.target; if (done || !t || t.tagName !== 'SCRIPT') return; const n = name(t.src); try { if (n === 'game') base.updateGame = updateGame; else if (n === 'post') base.renderFrame = renderFrame; else if (n === 'hero') base.animate = hero.animate; else if (n === 'ui') base.hud = UI.hud; } catch (x) { } }, true);
  const again = () => { if (!keep()) return; gone = true; location.reload(); };
  addEventListener('load', () => { done = true; const core = n => CORE.includes(n);
    for (const l of document.querySelectorAll('link[rel=stylesheet]')) { let none = !l.sheet; try { none = none || !l.sheet.cssRules.length; } catch (e) { } if (none) missing.push('style'); }  
    try { if (typeof RunLog !== 'undefined' && (st.skip.length || missing.length)) RunLog.cur.left = [...st.skip, ...missing.filter(n => !st.skip.includes(n)).map(n => n + '?')].slice(0, 12); } catch (e) { }
    if (missing.some(core)) { if (st.core < 5) { st.core++; const f = document.getElementById('fail'); if (f) { f.hidden = false; f.textContent = 'Part of the game did not arrive. Trying again in a few seconds. Your progress is saved.'; } setTimeout(again, 3000 + st.core * 2000); } else {  
      const say = () => { const f = document.getElementById('fail'); if (f) { f.hidden = false; f.textContent = 'Part of the game does not arrive, so the connection may be down. Your progress is saved. When the connection is back, close this page and open the game again.'; } }; say(); setTimeout(say, 500); setTimeout(say, 3000); } return; }
    if (st.core) { st.core = 0; keep(); }  
    if (missing.length && !st.again) { st.again = 1; return again(); }
    if (broken.length && core(broken[0])) return;  
     
    const bad = broken.filter(n => !core(n) && !st.skip.includes(n)); if (bad.length && st.round < ROUNDS) { st.skip.push(...(st.round++ ? bad : bad.slice(0, 1))); return again(); }
  });
  return { get skip() { return st.skip.slice(); }, missing, broken, base, get reloading() { return gone; } };
})();
