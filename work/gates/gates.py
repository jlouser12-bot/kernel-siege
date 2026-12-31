#!/usr/bin/env python3
"""gates.py <build folder> [folder to compare with] [--fast] [--held '{"flora":1}']
Runs the night's tests on a copy-safe build folder, four pages at a time, and prints about a dozen lines: ok, LOOK or FAULT.
The folder to compare with (normally what is live now) is measured once and remembered, so later runs are quicker.
Needs node with playwright, python3 with Pillow. Nothing is written into either folder."""
import sys,os,json,subprocess,hashlib,time,re,glob
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__));W=os.environ.get('GATES_OUT','/tmp/gates');os.makedirs(W,exist_ok=True)
av=sys.argv[1:];sw=json.loads(av.pop(av.index('--held')+1)) if '--held' in av else {}   # switches for the new folder only
a=[x for x in av if not x.startswith('--')];fast='--fast' in sys.argv
if not a: sys.exit(__doc__)
new=os.path.abspath(a[0]);old=os.path.abspath(a[1]) if len(a)>1 else None
def tag(d):
    h=hashlib.md5()
    for f in sorted(os.listdir(d)):
        p=os.path.join(d,f)
        if os.path.isfile(p) and not f.startswith('READ-ME'): h.update(f.encode());h.update(open(p,'rb').read())
    for f in sorted(glob.glob(HERE+'/*.js')): h.update(open(f,'rb').read())
    return h.hexdigest()[:8]
def page(d,name,script,save,held='{}',size=(1280,672),lim=420,pre=''):
    """one page; returns (text, seconds). A finished one is kept under its build's own mark."""
    if sw and d==new: held=json.dumps({**json.loads(held),**sw})
    t=tag_of[d];out=f'{W}/{t}-{name}.txt'
    if os.path.exists(out): return open(out).read(),0
    src=f'{HERE}/{script}'
    if pre: src=f'{W}/_{t}-{name}.js';open(src,'w').write(pre+open(f'{HERE}/{script}').read())
    t0=time.time()
    try: r=subprocess.run(['node',f'{HERE}/t.js',src,str(size[0]),str(size[1])],env={**{k:v for k,v in os.environ.items() if k!='SAVE'},'ROOT':d,'HELD':held,**({'SAVE':f'{HERE}/{save}'} if save else {})},stdin=subprocess.DEVNULL,capture_output=True,text=True,timeout=lim);s=r.stdout+r.stderr
    except subprocess.TimeoutExpired: return 'took longer than '+str(lim)+' s',lim
    s='\n'.join(l for l in s.split('\n') if 'L6 props' not in l)
    if 'TimeoutError' in s: return s,time.time()-t0
    open(out,'w').write(s);return s,time.time()-t0
def J(s):
    for i in [m.start() for m in re.finditer(r'^[\[{]',s,re.M)]:
        try: return json.JSONDecoder().raw_decode(s[i:])[0]
        except Exception: pass
    return None
tag_of={d:tag(d) for d in (new,old) if d}
if sw: tag_of[new]+=hashlib.md5(json.dumps(sw).encode()).hexdigest()[:3]
SAVES=['joshsave13'] if fast else ['joshsave8','joshsave12','joshsave13','new','morn-j2','late','lateB']
KINDS=[('menus1',["catalog"]),('menus2',["trade","pack","griffin","map"]),('menus3',["smelter","pause","drill","letter","maren"])]
def plan(d):
    p=[('s70','s70.js','joshsave12.json','{}',''),('s37','s37.js','joshsave12.json','{}',''),('s33','s33.js','joshsave12.json','{}',''),('s38','s38.js','joshsave12.json','{}',''),
       ('s45','s45.js','joshsave12.json','{}',''),('s4','s4.js','','{}',''),('pe','pe.js','joshsave12.json','{}',''),('views','views.js','joshsave13.json',json.dumps({'tag':tag_of[d]}),'')]
    if fast: p=[q for q in p if q[0] in('s70','s33','s37','pe')]
    p+=[(n,'menus.js','joshsave13.json',json.dumps({'kinds':k}),'') for n,k in KINDS]
    for s in SAVES: p.append(('chain-'+s,'g1.js',s+'.json','{}',"const TAG='';const SAVE_TEXT="+json.dumps(open(f'{HERE}/{s}.json').read()).replace('</','<\\/')+';\n'))
    return p
# the pages that need the longest go first, so none is left running alone at the end
ORDER=['pe','s45','s4','views','menus1','s38','s70']
def run(d,only=None):
    p=[q for q in plan(d) if not only or q[0] in only];p.sort(key=lambda q:ORDER.index(q[0]) if q[0] in ORDER else 99)
    with ThreadPoolExecutor(int(os.environ.get('PAGES','4'))) as ex: return dict(zip([q[0] for q in p],ex.map(lambda q:page(d,q[0],q[1],q[2],q[3],pre=q[4]),p)))
L=[]
def line(ok,name,text): L.append((ok,name,text));print(f"{ {1:'ok   ',0:'LOOK ',-1:'FAULT'}[ok]} {name:<22}{text}",flush=True)
t0=time.time()
w=subprocess.run(['python3',f'{HERE}/whole.py',new]+([old] if old else []),capture_output=True,text=True);txt=(w.stdout+w.stderr).strip().replace('\n','; ');line(-1 if w.returncode or 'tag without file' in txt or 'does not parse' in txt else 0 if 'NOT WHOLE' in txt else 1,'files',txt[:200])
N=run(new);O=run(old,{'s33','s38','s4','views','pe'}) if old else {}
errs=lambda s:[l for l in s.split('\n') if l.startswith(('ERR','console:')) and '404' not in l]
bad=[k for k in N if J(N[k][0]) is None]
if bad: line(-1,'did not finish',', '.join(f"{k} ({N[k][0].strip()[-300:]})" for k in bad))
e=sorted({l[:120] for k in N for l in errs(N[k][0])});line(-1 if e else 1,'page errors','none' if not e else ' | '.join(e[:4]))
g=lambda k,R=N:J(R[k][0]) if k in R else None
v=g('s70')
if v: line(1 if not v['errs'] else -1,'menu pages s70',f"{v['n']} pages, {len(v['errs'])} errors {v['errs'][:2] or ''}")
v=g('s37')
if v is not None: line(1 if not v else -1,'every rock there s37','all' if not v else str(v)[:150])
v,o=g('s33'),g('s33',O)
if v: 
    if o: d=[x for x in v['bad'] if x not in o['bad']]+[x for x in v['close'] if x not in o['close']];line(1 if not d else 0,'places reachable s33','as before' if not d else 'new: '+str(d)[:150])
    else: line(1,'places reachable s33',f"{len(v['bad'])} on the list (give a second folder to compare)")
v,o=g('s38'),g('s38',O)
if v:
    f=[r[0] for r in v if len(r)>4 and not all(x is not False for x in r[2:])];f0=[r[0] for r in (o or []) if len(r)>4 and not all(x is not False for x in r[2:])];d=[x for x in f if x not in f0]
    line(1 if not d else 0,'cable rides s38',f"{sum(len(r)>4 for r in v)} rides, "+('all arrive' if not f else ('not arriving, as before: ' if not d else 'NOT ARRIVING: ')+', '.join(f[:6])))
v=g('s45')
if v: line(1 if not v['errs'] and not v['nan'] else -1,'random play s45',f"errors {len(v['errs'])}, lost positions {v['nan']}, falls {v['falls']} {v['errs'][:2] or ''}")
v,o=g('s4'),g('s4',O)
if v: 
    txt=', '.join(f'{k} {x}' for k,x in v.items() if isinstance(x,(int,float,str)))[:150];line(1,'opening by stick s4',txt or 'finished')
v=g('pe')
if v: line(1 if not v['madeInPlay'] and not v['errs'] else -1,'shaders in play pe',f"{len(v['madeInPlay'])} made in play, {v['title']} on the title {v['errs'][:2] or ''}")
m=[x for k,_ in KINDS for x in ((g(k) or {}).get('out') or []) if len(x)>3 and isinstance(x[3],str) and re.match('OFF|CUT|OVER|SMALL',x[3])]
line(1 if not m else 0,'menus fit 1280x672','every line' if not m else f'{len(m)} lines: '+' | '.join(f'{x[0]}: {x[3]}' for x in m[:3])[:220])
lost=[]
for s in SAVES:
    v=g('chain-'+s)
    if not v: continue
    for step in ('load','again'):
        q=v[step]
        # the machines may make a piece in those seconds, so only less than before counts
        if q['upLost'] or q['coin']<0 or q['stock']+q['pack']<0 or q['seenLost'] or q['keysLost']: lost.append(f"{s} {step}: {({k:x for k,x in q.items() if x})}")
    if v['errs']: lost.append(f"{s} errors {v['errs'][:1]}")
line(1 if not lost else -1,'save chain',f"{len(SAVES)} saves loaded, played, saved, loaded: "+('nothing lost' if not lost else ' | '.join(lost)[:300]))
if old and not fast:
    from PIL import Image,ImageChops,ImageStat
    pics=[];a_,b_=tag_of[new],tag_of[old]
    for p in sorted(glob.glob(f'{HERE}/out/{a_}-*.png')):
        q=p.replace(a_,b_)
        if os.path.exists(q):
            x,y=[Image.open(f).convert('RGB').resize((320,168)) for f in (p,q)];pics.append((round(sum(ImageStat.Stat(ImageChops.difference(x,y)).mean)/3,1),p,q))
    pics.sort(reverse=True);d=[p for p in pics if p[0]>4]
    if d:
        S=Image.new('RGB',(1280,336*min(6,len(d))))
        for i,(n,p,q) in enumerate(d[:6]):
            for j,f in enumerate((q,p)): S.paste(Image.open(f).convert('RGB').resize((640,336)),(640*j,336*i))
        S.save(f'{W}/differ-{a_}.jpg',quality=88)
    line(1 if not d else 0,'pictures',f'{len(pics)} views compared, '+('all alike' if not d else f'{len(d)} differ (old left, new right): {W}/differ-{a_}.jpg'))
    v,o=g('views'),g('views',O)
    if v and o:
        h=[(r[1],r[2]-s[2],r[3]-s[3]) for r,s in zip(v,o) if len(r)==4 and len(s)==4 and (r[2]-s[2]>12 or r[3]-s[3]>40000)];dc=sum(r[2] for r in v if len(r)==4)-sum(s[2] for s in o if len(s)==4);line(1 if not h else 0,'cost of the views',f'draws {dc:+d} in all; '+('no view heavier' if not h else 'heavier: '+', '.join(f'{k} {x:+d} draws {t:+,d} triangles' for k,x,t in h[:5])))
b=[n for ok,n,_ in L if ok<0];l=[n for ok,n,_ in L if ok==0];print(f"\n{'STOP: '+', '.join(b) if b else 'No fault.'}{' Look at: '+', '.join(l)+'.' if l else ''}  {time.time()-t0:.0f} s");slow=sorted(((round(s),k) for k,(_,s) in N.items()),reverse=True)[:4];print('slowest pages:',', '.join(f'{k} {s} s' for s,k in slow));sys.exit(1 if b else 0)
