# python3 apply.py <build folder>: copies airfeel.js, patches hero.js, audio.js and index.html. Safe to run twice.
import shutil,os,re
import sys
def patch(d):
    p=d+'/hero.js';s=open(p).read()
    if 'hero.airFeel' not in s:
        a="hero.root.updateMatrixWorld(true); hero.scarf(t, dt);";assert s.count(a)>=1
        s=s.replace(a,"if (hero.airFeel) hero.airFeel(t, dt); /* airfeel.js (HELD.airfeel) */ "+a)
        a="sAir.set(Math.cos(ba) * bs - sHv.x, -sHv.y, ";assert s.count(a)==1
        s=s.replace(a,"sAir.set(Math.cos(ba) * bs - sHv.x, (hero.windUp || 0) - sHv.y, ");open(p,'w').write(s)
    p=d+'/audio.js';s=open(p).read()
    if 'airSwell' not in s:
        def one(a,b):
            nonlocal s
            assert s.count(a)==1,a; s=s.replace(a,b)
        one("wind.g.gain.setTargetAtTime((.055 + high * .03 + air * .05)","const sw = hero.airSwell || 0; /* airfeel.js: moving air round him */ wind.g.gain.setTargetAtTime((.055 + high * .03 + air * .05 + sw * .045)")
        one("480 + high * 260 + air * 500","480 + high * 260 + air * 500 + sw * 240")
        one("wind.hg.gain.setTargetAtTime(air * air * .2,","wind.hg.gain.setTargetAtTime(air * air * .2 + sw * .03,");open(p,'w').write(s)
d=sys.argv[1];patch(d);p=d+'/index.html';h=open(p).read()
if 'airfeel.js' not in h:
    m=re.search(r'<script src="main\.js[^>]*></script>',h).group(0);h=h.replace(m,m.replace('main.js','airfeel.js')+m,1)
if 'airfeel:' not in h: assert h.count('ruinstone: 1,')==1;h=h.replace('ruinstone: 1,','ruinstone: 1, airfeel: 1,',1)
open(p,'w').write(h);shutil.copy(os.path.dirname(os.path.abspath(__file__))+'/airfeel.js',d)
