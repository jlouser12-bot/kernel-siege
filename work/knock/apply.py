"""python3 apply.py <game folder>   HELD.knock: a light knock in the controller. New file knock.js, one script line, one switch."""
import sys, os, re, shutil
R = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(R, 'index.html'); s = open(f).read()
if 'knock.js' in s: sys.exit('already in')
m = re.search(r'<script src="sofamenu\.js(\?v=\d+)?"></script>', s); assert m, 'sofamenu line not found'
s = s[:m.start()] + '<script src="knock.js%s"></script>' % (m.group(1) or '') + s[m.start():]
assert s.count('Object.assign({ ') == 1; s = s.replace('Object.assign({ ', 'Object.assign({ knock: 1, ')
open(f, 'w').write(s); shutil.copy(os.path.join(here, 'knock.js'), R); print('ok')
