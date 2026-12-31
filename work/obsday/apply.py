"""The day he starts the observatory (row 106): python3 apply.py <game folder>. projects.js must be the one of build 118 or already this one; game.js gets one line in the barge; index.html the switch."""
import sys,os,hashlib,shutil
d=sys.argv[1];h=os.path.dirname(os.path.abspath(__file__));p=os.path.join(d,'projects.js');m=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()
rd=lambda f:open(os.path.join(d,f),encoding='utf-8',newline='').read()
G=rd('game.js');I=rd('index.html')
if m(p)!=m(os.path.join(h,'projects.js')): assert m(p)=='a5ece63806e0b0e27100243a8570551d','projects.js is not the one of build 118: tell the builder'
a="Math.sin(t * 1.6) * .06, bz);\n"
if 'o.ferry' not in G:
    assert G.count(a)==1,'game.js: barge line'
    G=G.replace(a,"Math.sin(t * 1.6) * .06, bz); if (o.ferry && b.mode === 'home') { grp.position.add(o.ferry); flying = true; } /* projects.js: it brings the first stones to a building site at home */\n")
    b="flying = k < 1, arc = flying"; assert G.count(b)==1; G=G.replace(b,"ferried = !!o.ferry && b.mode === 'home', flying = k < 1 || ferried, arc = k < 1").replace(" flying = true; }"," }")
l=" * (1 - smooth(32, 56, hd)) : 0; /*"
if l in G: G=G.replace(l," * (1 - smooth(32, 56, hd)) * smooth(0, 6, Math.hypot(bx - b.f[0], bz - b.f[2])) * smooth(0, 6, Math.hypot(bx - b.t[0], bz - b.t[2])) : 0; /*") # the new lift came and went at once when a trip began or ended within 56 m of home: 9.5 m in one frame
if 'obsday:' not in I:
    assert I.count('observatory: 1,')==1; I=I.replace('observatory: 1,','observatory: 1, obsday: 1,')
if m(p)!=m(os.path.join(h,'projects.js')): shutil.copyfile(os.path.join(h,'projects.js'),p)
for f,s in(('game.js',G),('index.html',I)): open(os.path.join(d,f),'w',encoding='utf-8',newline='').write(s)
print('ok')
