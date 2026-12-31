import sys,json
tag,views=sys.argv[1],sys.argv[2].split(',')
V=json.load(open('/home/claude/work/tests/seaviews.json'))
print("""setLevel(0,1);tap(0);run(.5);tap(0);run(2);const out=[];const isShoal=k=>/^shoal/.test(k);
const V=async(k,dx,dy,dz,yaw,pitch,c,name)=>{const I=ISLES[k];S.clock=c;const P=[I.x+dx,I.y+dy,I.z+dz];const hold=()=>{hero.pos.set(...P);hero.vel.set(0,0,0);state.camYaw=yaw;state.camPitch=pitch};hold();hero.yaw=yaw+Math.PI;hero.grounded=false;look.copy(hero.pos);
B(0,1);run(.1);B(0,0);run(.1);B(0,1);for(let i=0;i<70;i++){hold();run(.02)}S.clock=c;hold();run(.02);
let lo=[1e9,1e9];for(let i=0;i<4;i++){hold();run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}
out.push(name+' '+lo);await shot(name);B(0,0);run(.05)};""")
print("for(let i=0;i<120;i++)run(.05);")
for v in views: print("await V(%s,'%s-%s');"%(','.join(map(json.dumps,V[v])),tag,v))
print("return out")
