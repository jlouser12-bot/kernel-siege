setLevel(0,1);tap(0);run(.5);tap(0);run(1);S.clock=.35;for(const i of [1,2,3]){S.up['g_scope'+i]=1;S.up['g_organ'+i]=1}computeStats();const sty=document.createElement('style');sty.textContent='body>*:not(canvas):not(#millhud){opacity:0!important}';document.head.appendChild(sty);const M=yearmill;const p=M.L(-1,15);
let sh=null;const mc=moveCamera;moveCamera=(dt,t)=>{mc(dt,t);if(sh){camera.position.set(...sh[0]);camera.lookAt(...sh[1]);camera.updateMatrixWorld(true)}};put(p[0],p[1]);run(1);
const n=N;S.up['g_mill1']=1;if(n>1){S.up.g_mill2=1;S.mill={shown:1,year:1,man:0,seen:{}}}if(n>2){S.up.g_mill3=1;S.mill.shown=2}computeStats();run(1/60);const at=(x,y,z)=>M.world(x,y,z).toArray();sh=[at(2,4,17),at(-1,5.5,0)];
for(let i=0;i<8;i++){await shot('arr'+n+i);run([.5,.95,.7][n-1])}return M.shown;
