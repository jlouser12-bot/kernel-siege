setLevel(0,1);tap(0);run(.5);tap(0);run(3);const out=[];
const L=Array.isArray(ISLES)?ISLES:Object.values(ISLES);
const go=(x,z,y,yaw,pitch=.2,d=6.2)=>{hero.pos.set(x,0,z);hero.pos.y=groundAt(x,z,y??99)+.02;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=pitch;state.dist=d;run(1.2);state.camYaw=yaw;state.camPitch=pitch;run(.6)};
const F=[];
for(const [n,c,yw] of [[66,.3,0],[75,.3,1.57],[78,.3,0],[81,.3,3.14],[86,.3,0],[93,.8,1.57],[100,.3,0],[108,.3,0],[111,.3,1.57],[118,.3,0],[121,.9,3.14],[126,.3,0],[70,.3,0],[70,.3,3.14]]){const i=L[n];const x=i.x??i.pos[0],z=i.z??i.pos[2],y=(i.y??i.pos[1])+14;F.push(['j'+n+'-'+Math.round(yw*10),x+1,z+2,y,yw,.22,c])}
for(const f of F){S.clock=f[6];go(f[1],f[2],f[3],f[4],f[5],7.5);S.clock=f[6];run(2.5);for(let q=0;q<150;q++){run(.02);renderFrame()}let lo=[1e9,1e9];for(let q=0;q<8;q++){run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}S.clock=f[6];run(.02);renderFrame();out.push([f[0],lo[0],lo[1],hero.pos.toArray().map(v=>+v.toFixed(1)).join()].join(' '));await shot((window.TAG||'t')+'-'+f[0])}
return out;
