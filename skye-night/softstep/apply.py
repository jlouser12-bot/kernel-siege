# softstep: python3 apply.py <game folder>   copies softstep.js, one script line before main.js. Safe twice.
import sys, os, re, shutil
g = sys.argv[1]; h = os.path.dirname(os.path.abspath(__file__)); shutil.copyfile(os.path.join(h, 'softstep.js'), os.path.join(g, 'softstep.js'))
f = os.path.join(g, 'index.html'); s = open(f, encoding='utf-8').read()
if 'softstep.js' in s: print('softstep already in'); sys.exit()
m = re.findall(r'<script src="main\.js(\?v=\d+)?"[^>]*></script>', s); assert len(m) == 1, m
s = re.sub(r'(<script src="main\.js(\?v=\d+)?"[^>]*></script>)', lambda q: '<script src="softstep.js%s"></script>\n' % (q.group(2) or '') + q.group(1), s)
open(f, 'w', encoding='utf-8').write(s); print('softstep ok')
