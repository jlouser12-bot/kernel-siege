from PIL import Image
import json,re,glob,sys
import numpy as np
pos={}
for i in range(4):
  t=open(f'/tmp/nt_{i}.txt').read(); j=json.loads(t[t.index('{'):])
  for r in j['o']:
    n,c,x,y=r.split(); pos[(n,int(round(float(c)*1000)))]=(float(x),float(y))
rows=[]
for (n,c),(x,y) in sorted(pos.items()):
  a=np.asarray(Image.open(f'out/nt_{n}_{c}.png').convert('L')).astype(float); h,w=a.shape
  y0=min(h-20,int(y*h)); g=a[max(0,y0-6):y0+26, max(0,int(x*w)-45):int(x*w)+45]
  gg=a[int(h*.55):]; rows.append((n,c,round(a.mean()),round(np.median(gg)),round(g.mean()) if g.size else -1,round((a>248).mean()*100,2),round((a<14).mean()*100,1)))
print('place clock mean groundMedian aroundHim white% black%')
for r in rows: print(*r)
