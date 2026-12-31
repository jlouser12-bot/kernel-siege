import json,copy
A=json.load(open('joshsave12.json'));B=json.load(open('full.json'));I=json.load(open('lc/ids.json'));V=[]
HOME=[7.3,.5,5]
def add(n,b,f):
    s=copy.deepcopy(b); s['pos']=HOME; f(s); V.append([n,s])
def st(k,v): return lambda s:s.__setitem__(k,v)
it=I['items']; ch=lambda l,n:[l[i:i+n] for i in range(0,len(l),n)]
add('his save as it is, where he stands',A,lambda s:s.__setitem__('pos',A['pos'])); add('his save at home',A,lambda s:None); add('everything built',B,lambda s:None)
pr=[u for u in I['ups'] if u[1]=='project' or u[0][:2]=='g_']; ot=[u for u in I['ups'] if u not in pr]
def up(l): return lambda s:[s['up'].__setitem__(u[0],1) for u in l]
for u in pr: add('just bought '+u[0],A,lambda s,u=u:([s['up'].__setitem__(w[0],1) for w in pr if w[0][:-1]==u[0][:-1] and w[0]<=u[0]]))
for g in ch(ot,8): add('just bought '+','.join(u[0] for u in g),A,up(g))
def gar(g,t):
    def f(s): s['up'].update(w_garden1=1,w_garden2=1); s['garden']=[{'it':k,'t':t} for k in g]
    return f
pt=A['playtime']
for g in ch(it,6): add('garden ripe '+','.join(g),A,gar(g,0))
add('garden half grown',A,gar(it[:6],pt-300)); add('garden just sown',A,gar(it[6:12],pt)); add('garden with a hole',A,lambda s:(gar(it[:6],0)(s),s['garden'].__setitem__(1,None)))
for g in ch(it,8): add('carried items, balloon, Skye mouth '+','.join(g),A,lambda s,g=g:(s.__setitem__('pack',{k:9 for k in g}),s.__setitem__('bundle',{'items':{k:3 for k in g},'x':10,'y':1,'z':8}),s['griffin'].__setitem__('carry',g[0])))
for m in ['home','out','away','load','back','there']:
    add('barge '+m,B,lambda s,m=m:s.__setitem__('barge',{'f':[-102,185,-45],'t':[-.6,3.4,-9.6],'k':.4,'mode':m,'items':{k:12 for k in it[:14]}}))
for i,g in enumerate(ch(it,8)): add('barge full '+','.join(g),A,lambda s,g=g:s.__setitem__('barge',{'f':[-122,205,-18],'t':[-.6,3.44,-9.6],'k':.97,'mode':'home','items':{k:20 for k in g}}))
for g in ch(I['rec'],5): add('smelter busy '+','.join(g),A,lambda s,g=g:s.__setitem__('smelt',[{'r':r,'left':2+j*3} for j,r in enumerate(g)]))
for g in ch(I['rec'],3):
    def f(s,g=g):
        for p,r in zip(s['base']['pots'],g): p['r']=r
    add('pots '+','.join(g),B,f)
add('belts bent, pots off belts',B,lambda s:s['base'].update(belts=['stock>pot1'],bends={'stock>pot1':[[9,6],[12,8]]}))
add('belt to a pot that is gone',B,lambda s:s['base'].update(pots=[]))
add('outpost half laid',B,lambda s:s['outposts']['list'][0].update(line=s['outposts']['list'][0]['line'][:3],bin=0,n=0))
add('outpost loads on the way',B,lambda s:s['outposts']['list'][0].update(rides=[0,.4,.9],bin=5))
add('placed pieces only',A,lambda s:(s['up'].update(w_kit=1),s.__setitem__('placed',B['placed'])))
for n in range(4):
    add('mill shown %d'%n,B,lambda s,n=n:s['mill'].update(shown=n)); add('organ shown %d'%n,B,lambda s,n=n:s['organ'].update(shown=n))
for y in range(4): add('mill year %d'%y,B,lambda s,y=y:s['mill'].update(shown=3,year=y))
for g in ch(it,16): add('gems half cut '+g[0],B,lambda s,g=g:s.__setitem__('gems',{k:1+j%4 for j,k in enumerate(g)}))
add('orders ready, one done',B,lambda s:(s['stock'].update({k:900 for k in it}),s['orders']['slate'][0].update(done=1)))
add('nothing in stock at all',B,lambda s:s.__setitem__('stock',{})); add('fresh numbers odd',A,lambda s:s.update(coin=0,pack={},smelt=[]))
gf=A['griffin']
for n,q in [('egg, not hatched',dict(born=0,stage=0,egg=1)),('just hatched',dict(stage=0,together=0)),('grown',dict(stage=2)),('grown full gear',dict(stage=3,gate=3,gear=4,collar=2)),('hungry',dict(fedAt=0)),('fed now',dict(fedAt=pt)),('digging',dict(digAt=pt)),('gift waiting',dict(giftAt=0))]:
    add('Skye '+n,A,lambda s,q=q:s['griffin'].update(q))
for c in [0,.02,.24,.5,.74,.76,.99]: add('clock %.2f'%c,A,st('clock',c))
for k,p in I['isles'].items(): add('SKY '+k,B,lambda s,p=p:s.__setitem__('pos',[p[0]+2,p[1],p[2]+2]))
for k,p in list(I['isles'].items())[:5]: add('his save, sky '+k,A,lambda s,p=p:s.__setitem__('pos',[p[0]+2,p[1],p[2]+2]))
add('drums and vents out',A,lambda s:s.update(vents=[{'x':12,'y':.4,'z':9}],drums=A['drums']+[{'tilt':40,'x':12,'y':.4,'z':12,'yaw':1}]))
add('thumper geysers',A,lambda s:s.update(thump={'geo':[{'x':10,'y':.5,'z':8,'t':pt}],'rest':{}}))
add('mirror post, first of a pair',A,lambda s:s.update(lpost=[-88,198,-19],lbridges=[[[-90,198,-15],[-84,198,-8]]] and [{'a':[-90,198,-15],'b':[-84,198,-8]}]))
for n,b in [('garden',it)]: pass
json.dump(V,open('lc/variants.json','w')); print(len(V))
