import json,collections
o=[]
for i in range(3):
  s=open(f'/home/claude/w/outl/dear{i}.txt').read()
  try: o+=json.loads(s.split('\n')[0][1:])['out']
  except Exception as e: print(i,s[:300])
for key in (2,3):
  print('by','draws' if key==2 else 'ktri');seen=set()
  for r in sorted(o,key=lambda r:-r[key]):
    if r[0] in seen: continue
    seen.add(r[0]);print(r,end=' ')
    if len(seen)>15: break
  print()
