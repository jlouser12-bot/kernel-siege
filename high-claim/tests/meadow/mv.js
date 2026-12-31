setLevel(0,1);for(let f=0;f<400&&!(Warm.ready&&f>30);f++){advance(1/60);{const g=renderer.getContext();}renderFrame();}tap(0);run(.5);tap(0);run(3);if(state.panel)UI.close();
const SP=[['yard-n',4,9,0],['yard-e',4,9,1.57],['yard-s',4,9,3.14],['yard-w',4,9,-1.57],['edge-in',-19,-17,.8+3.14],['front',2,24,0]];
const at=(dx,dz,yaw,c)=>{const I=ISLES.main,x=I.x+dx,z=I.z+dz;S.clock=c;hero.pos.set(x,0,z);hero.pos.y=groundAt(x,z,I.y+14)+.02;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=.25;run(1.5);state.camYaw=yaw;state.camPitch=.25;run(.6);S.clock=c;};

const gl=renderer.getContext();const keep=['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'].map(k=>[k,gl[k]]);const on=v=>keep.forEach(([k,f])=>gl[k]=v?f:()=>{});
const out=[],st=MEADOW.stat;at(4,9,0,.45);on(0);renderFrame();
const go=(n,N,f)=>{const a=st.fills,b=st.bytes;let ms=0,top=0,c=0,t=0,q0=performance.now();const p=scene.onBeforeRender;scene.onBeforeRender=function(...x){const t0=performance.now();p.apply(this,x);const d=performance.now()-t0;ms+=d;if(d>top)top=d;};let bm=0;for(let i=0;i<N;i++){f(i);advance(1/60);const b0=st.bytes;renderFrame();bm=Math.max(bm,st.bytes-b0);c=Math.max(c,renderer.info.render.calls);t=Math.max(t,renderer.info.render.triangles);}scene.onBeforeRender=p;out.push(n+': '+N+' frames, '+(st.fills-a)+' lists rewritten, '+((st.bytes-b)/N/1e3).toFixed(0)+' kB a frame, worst '+(bm/1e3|0)+' kB, '+(ms/N).toFixed(2)+' ms avg, '+top.toFixed(1)+' worst; top draws '+c+' tris '+(t/1000|0)+'k over '+st.over);};
go('stand',60,()=>{});go('turn 90 a second',240,i=>{state.camYaw=i*1.5/57.3;});go('turn 240 a second',90,i=>{state.camYaw=i*4/57.3;});
go('walk',240,i=>{pad.axes[1]=-1;});pad.axes[1]=0;
on(1);return out;
