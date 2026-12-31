i=$1; HELD="{\"part\":$i}" SAVE=joshsave13.json timeout 110 node t.js rl1.js 640 336 2>&1 | grep -v ^L6 > g226/rla$i.json
python3 -c "
import json;t=open('g226/rla$i.json').read();d=json.loads(t[t.index('{'):]);open('g226/rlsave$i.json','w').write(d['S'])" 
HELD="{\"part\":$i,\"again\":1}" SAVE=g226/rlsave$i.json timeout 80 node t.js rl1.js 640 336 2>&1 | grep -v ^L6 > g226/rlb$i.json
python3 - $i <<'P'
import json,sys
i=sys.argv[1]
def L(f):
    t=open(f).read();return json.loads(t[t.index('{'):])
a=L(f'g226/rla{i}.json');b=L(f'g226/rlb{i}.json')
print('== part',i,len(a['P']),'stations, after reload',len(b['P']),a['lg'])
for k in sorted(set(a['P'])|set(b['P'])):
    x,y=a['P'].get(k,'-'),b['P'].get(k,'-')
    if x!=y: print(' ',k,'| before use:',a['B'].get(k),'| used:',x,'| reloaded:',y)
P
