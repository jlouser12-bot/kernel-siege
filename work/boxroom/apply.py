"""python3 apply.py <game folder>   HELD.boxroom: new file boxroom.js, one script line, one switch, one line in main.js (balloon text). Safe twice."""
import sys, os, re, shutil
R = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(R, 'index.html'); s = open(f).read(); g = os.path.join(R, 'main.js'); m = open(g).read()
if 'boxroom.js' in s: sys.exit('already in')
q = re.search(r'<script src="sofamenu\.js(\?v=\d+)?"></script>', s); assert q, 'sofamenu line not found'
A = "tx = nb ? `🎈 ${nb} balloon${nb > 1 ? 's' : ''} in tow: ${nb * 6}% slower. Unload to go faster.` : '';"
assert m.count(A) == 1, 'balloon line in main.js not found once'; assert s.count('Object.assign({ ') == 1
B = "since = nb && state.balN === nb ? state.t - state.balT : (state.balN = nb, state.balT = state.t, 0), tx = nb ? since < 8 || !(window.HELD && HELD.boxroom) ? `🎈 ${nb} balloon${nb > 1 ? 's' : ''} in tow: ${nb * 6}% slower. Unload to go faster.` : `🎈 ${nb} in tow: ${nb * 6}% slower` : '';"
open(g, 'w').write(m.replace(A, B)); s = s[:q.start()] + '<script src="boxroom.js%s"></script>' % (q.group(1) or '') + s[q.start():]
open(f, 'w').write(s.replace('Object.assign({ ', 'Object.assign({ boxroom: 1, ')); shutil.copy(os.path.join(here, 'boxroom.js'), R); print('ok')
