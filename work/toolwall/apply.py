# python3 apply.py <build folder>   patches game.js and index.html, copies toolwall.js. Safe to run twice.
import sys,re,shutil,os
d=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));p=d+'/game.js';s=open(p).read()
if 'HELD.toolwall' not in s:
    a="  Wb.push(rbox(2.4, 1.0, .08, 0, 1.75, -.52, wood('#8d583f')));";assert s.count(a)==1
    s=s.replace(a,"  const nWb = Wb.length; "+a.strip());i=s.index("nWb = Wb.length");j=s.index("\n",i)
    s=s[:j]+" if (window.HELD && HELD.toolwall) { Wb.length = nWb; Wb.push(rbox(2.64, 1.66, .05, 0, 2.03, -.61, C('#8d583f'))); } /* toolwall.js hangs his real tools here; this plain back throws the shadow for them */"+s[j:]
    open(p,'w').write(s)
p=d+'/index.html';h=open(p).read()
if 'toolwall.js' not in h: h=re.sub(r'<script src="game.js\?v=(\d+)"></script>',lambda m:m.group(0)+f'<script src="toolwall.js?v={m.group(1)}"></script>',h)
if 'toolwall:' not in h: assert 'cloudsea: ' in h; h=h.replace('cloudsea: ','toolwall: 1, cloudsea: ',1)
open(p,'w').write(h);shutil.copy(here+'/toolwall.js',d)
