setLevel(0,1);tap(0);run(.5);tap(0);run(3);const out=[];
const L=Array.isArray(ISLES)?ISLES:Object.values(ISLES);
const go=(x,z,y,yaw,pitch=.2,d=6.2)=>{hero.pos.set(x,0,z);hero.pos.y=groundAt(x,z,y??99)+.02;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=pitch;state.dist=d;run(1.2);state.camYaw=yaw;state.camPitch=pitch;run(.6)};
const F=[['home-n',4,14,99,0,.28,.3],['home-s',-3,-14,99,Math.PI,.28,.3],['home-e',16,2,99,1.57,.28,.3],['home-w',-14,4,99,-1.57,.28,.3],['home-n-dusk',4,14,99,0,.28,.8],['home-n-night',4,14,99,0,.28,.9]];
const P=[[1,.3],[2,.3],[4,.3],[6,.3],[7,.3],[8,.3],[9,.3],[12,.3],[21,.3],[30,.3],[36,.3],[39,.3],[40,.3],[42,.9],[49,.3],[58,.3],[65,.3],[66,.3],[70,.3],[75,.3],[81,.3],[89,.3],[97,.3],[105,.3],[108,.3],[114,.3],[122,.3],[130,.3],[70,.8]];
for(const [n,c] of P){const i=L[n];const x=i.x??i.pos[0],z=i.z??i.pos[2],y=(i.y??i.pos[1])+14;F.push(['i'+n+(c>.5?'-late':''),x+2,z+5,y,(n%4)*1.57,.22,c])}
for(const f of F){S.clock=f[6];go(f[1],f[2],f[3],f[4],f[5],7.5);S.clock=f[6];run(2.5);for(let q=0;q<150;q++){run(.02);renderFrame()}let lo=[1e9,1e9];for(let q=0;q<8;q++){run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}S.clock=f[6];run(.02);renderFrame();out.push([f[0],lo[0],lo[1],hero.pos.toArray().map(v=>+v.toFixed(1)).join()].join(' '));await shot((window.TAG||'t')+'-'+f[0])}
return out;
