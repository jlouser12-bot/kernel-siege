# careful (row 241): python3 apply.py <build folder>. Safe twice, changes nothing if a text is not found.
import sys, os
d = sys.argv[1]
E = [
 ('bestx.js', "position:absolute;left:50%;top:calc(100% + .3em);transform:translateX(-50%);font-size:.74em", "position:absolute;left:calc(100% + .5em);top:50%;transform:translateY(-50%);font-size:.74em"),
 ('garden.js', "prompt: () => promptOf(p), use: () => use(p) }", "prompt: () => promptOf(p), still: () => { const e = plots()[p.n]; return !!e && growth(e) < 1; }, use: () => use(p) }"),
 ('ui.js', "? `${key('X', 'F')} ${esc((window.BIG || String)(st.prompt()))}`", "? `${st.still && st.still() ? '' : key('X', 'F') + ' '}${esc((window.BIG || String)(st.prompt()))}`"),
 ('game.js', "const it = f[1].d.item, L = low2[it]; if (!told[it] || state.t - told[it] > 240)", "const it = f[1].d.item, L0 = low2[it], lies = S.bundle && S.bundle.items && S.bundle.items[it] || 0, L = L0.why ? { why: L0.why, n: L0.n - lies } : L0; /* what lies where he fell counts as his, as in the goal line */ if ((!L.why || L.n > 0) && (!told[it] || state.t - told[it] > 240))"),
]
CSS = "\n/* coin and the chips after it: a little air, one line */\nspan.ok:not(.chip) + .chip, span.no:not(.chip) + .chip { margin-left: .6em } .row small .chip { vertical-align: middle }\n"
out = {}
for f, a, b in E:
    s = out.get(f) or open(os.path.join(d, f)).read()
    if b not in s:
        assert s.count(a) == 1, (f, a[:50])
        s = s.replace(a, b)
    out[f] = s
s = open(os.path.join(d, 'style.css')).read(); out['style.css'] = s if CSS in s else s + CSS
for f, s in out.items(): open(os.path.join(d, f), 'w').write(s)
print('ok')
