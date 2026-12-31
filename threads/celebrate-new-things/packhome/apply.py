# packhome (row 134): python3 -I apply.py <game folder>   exact text, all or nothing, safe to run twice
import sys,os
d=sys.argv[1]; F={}
def r(f,a,b):
    p=os.path.join(d,f); s=F.get(f) or open(p).read()
    if b in s: F[f]=s; return
    assert s.count(a)==1,(f,s.count(a),a[:60]); F[f]=s.replace(a,b)
r('game.js',"    if (d > 5.5) armed = true;\n","    if (d > 5.5) armed = true; if (window.HELD && HELD.packhome && (d > 90 || p.y - py > 30)) trip = true; /* home from a trip: the bars his pocket smelter made up there go in too. Bars he picks up in the yard still stay with him */\n")
r('game.js',"{ const fly = [], pool = []; let armed = true;\n","{ const fly = [], pool = []; let armed = true, trip = false;\n")
r('game.js',"const ks = Object.keys(S.pack).filter(k => !MADE.has(k)); if (ks.length) { armed = false; let n","const ks = Object.keys(S.pack).filter(k => trip || !MADE.has(k)); if (ks.length) { armed = trip = false; let n")
a="    [/^The barge is (?:here|home)/,"
r('calmnotes.js',a,"    [/^(?:Loaded \\d|The barge casts off)/, () => t => /^You call the barge|^The barge is here/.test(t)], // he has already loaded it\n"+a)
if os.path.exists(os.path.join(d,'bestx.js')): r('bestx.js',"s.name.replace(/^The /, 'the ')","s.name.replace(/^(?:The|An?) /, a => a.toLowerCase())") # 'step back for a cairn', not 'for A cairn'
p=os.path.join(d,'index.html'); s=open(p).read()
if 'packhome' not in s: assert s.count('Object.assign({ ')==1; F['index.html']=s.replace('Object.assign({ ','Object.assign({ packhome: 1, ')
for f,s in F.items(): open(os.path.join(d,f),'w').write(s)
print('packhome applied')
