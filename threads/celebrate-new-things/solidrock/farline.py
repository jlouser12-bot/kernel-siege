# farline (row 189): python3 -I farline.py <game folder>   exact text, all or nothing, safe to run twice. SECRET place: never described to him.
import sys,os
d=sys.argv[1]; F={}
def r(f,a,b):
    p=os.path.join(d,f); s=F.get(f) or open(p).read()
    if b in s: F[f]=s; return
    assert s.count(a)==1,(f,s.count(a),a[:60]); F[f]=s.replace(a,b)
r('main.js',"Math.max(15, len / 6) / len *","Math.max(15, len / (zc.secs || 6)) / len *")
r('lineride.js',"(Math.max(15, R.len / 6) *","(Math.max(15, R.len / (R.c.secs || 6)) *")
r('frost.js',"Math.max(15, len / 6)","Math.max(15, len / (zc.secs || 6))")
r('far.js',"main, 9, 14, 'Long line');","main, 9, 14, 'Long line'); line.secs = 22; /* 720 m went by in 3 seconds; it is called the longest ride in the sky */")
for f,s in F.items(): open(os.path.join(d,f),'w').write(s)
print('farline applied')
