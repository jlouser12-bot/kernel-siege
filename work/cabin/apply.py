# python3 apply.py <build folder>: copies cabin.js, patches world.js and index.html. Safe to run twice.
import sys,re,shutil,os
d=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));p=d+'/world.js';s=open(p).read()
if 'window.CABIN' not in s:
    def one(a,b):
        global s
        assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
    one("  for (let i = 0; i < 9; i++) { box(.5, 2.5, .16, -2.1 + i * .52, 1.4, -1.85, wood());","  const cut = [P.length]; for (let i = 0; i < 9; i++) { box(.5, 2.5, .16, -2.1 + i * .52, 1.4, -1.85, wood());")
    one("  box(1.5, 2.3, .1, 0, 1.3, 1.83, wood('#6d4440', 1));","  cut.push(P.length); box(1.5, 2.3, .1, 0, 1.3, 1.83, wood('#6d4440', 1));")
    one("  box(1.9, .16, .9, 0, .3, 2.6, C('#8a7480'));","  cut.push(P.length); box(1.9, .16, .9, 0, .3, 2.6, C('#8a7480'));")
    a="box(1.5, .14, .5, 0, .14, 3.2, C('#7d6672'));"
    one(a,a+" if (window.HELD && HELD.cabin) { box(1.4, .3, .5, 0, -.13, 3.66, C('#8a7480')); box(1.3, .3, .46, 0, -.33, 4.1, C('#7d6672')); }")
    one("  for (const x of [-.86, .86]) { box(.13, 2.3, .13, x, 1.5, 2.95,","  cut.push(P.length); for (const x of [-.86, .86]) { box(.13, 2.3, .13, x, 1.5, 2.95,")
    one("  box(.9, .9, .9, 3.5, .45, 1.4, wood('#b87f52'), .3);","  cut.push(P.length); box(.9, .9, .9, 3.5, .45, 1.4, wood('#b87f52'), .3);")
    k="  colliders.push({ x: g.x - 1.1, z: g.z, r: 2.3"; i=s.index(k); s=s[:i]+"  const c0 = colliders.length;\n"+s[i:]
    j=s.index("\n",s.index(k))
    s=s[:j]+"\n  if (window.HELD && HELD.cabin) window.CABIN = { at: g, turn: -.35, mesh: m, cols: colliders.slice(c0, c0 + 2), wall: [...P.slice(cut[0], cut[1]), ...P.slice(cut[3], cut[4])], door: P.slice(cut[1], cut[2]), rest: [...P.slice(0, cut[0]), ...P.slice(cut[2], cut[3]), ...P.slice(cut[4])] }; /* cabin.js: the same shapes in three heaps, for when he is at the door */"+s[j:]
    a="  const lamp = new T.PointLight('#ffa24a', 30, 13, 1.8),"; assert s.count(a)==1
    k=s.index("scene.add(lamp);",s.index(a))+len("scene.add(lamp);"); s=s[:k]+" if (window.CABIN) CABIN.lamp = lamp;"+s[k:]
    open(p,'w').write(s)
p=d+'/index.html';h=open(p).read()
if 'cabin.js' not in h:
    t=re.search(r'<script src="main\.js[^>]*></script>',h).group(0); h=h.replace(t,t.replace('main.js','cabin.js')+t,1)
if 'cabin:' not in h: assert 'cloudsea: ' in h; h=h.replace('cloudsea: ','cabin: 0, cloudsea: ',1)
open(p,'w').write(h);shutil.copy(here+'/cabin.js',d)
