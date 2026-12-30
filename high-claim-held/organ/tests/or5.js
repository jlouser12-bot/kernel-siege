// quality pictures at Lightest: P=set
setLevel(0,1);tap(0); run(.3); tap(0); run(.6); const st=document.createElement('style');st.textContent='#ui,#organhud{visibility:hidden}';document.head.appendChild(st);const o={};
const W=windorgan,A=W.at,adv=s=>{for(let i=0;i<s*30;i++)advance(1/30)};let cam=null;gkit.late(()=>{if(cam){const p=W.L(cam[0],cam[2]),q=W.L(cam[3],cam[5]);camera.position.set(p[0],A.y+cam[1],p[1]);camera.lookAt(q[0],A.y+cam[4],q[1]);camera.updateMatrixWorld(true)}});
const lvl=n=>{for(let i=1;i<=3;i++)if(i<=n)S.up['g_organ'+i]=1;else delete S.up['g_organ'+i];computeStats();const s=W.store();s.shown=n};
const wait=()=>new Promise(r=>setTimeout(r,500));
S.clock=.3;S.organ={shown:3,bloom:2,heard:{}};lvl(3);{const p=W.L(-1.2,11);put(p[0],p[1]);hero.yaw=A.yaw+Math.PI;state.camYaw=A.yaw+.15;state.camPitch=-.02;}
adv(.6);await wait();adv(.2);await shot('q_stand');cam=[2.2,2.5,6.4,-.4,2.5,-1];adv(.1);await shot('q_close');cam=[-9.5,3.4,6,0,3.2,0];adv(.1);await shot('q_side');cam=[3,7,14,0,3,0];adv(.1);await shot('q_wide');
cam=null;S.clock=.92;adv(.3);W.enter();adv(1.2);for(const n of [0,2,3]){W.note(n);adv(.4)}W.note(4);adv(.12);await shot('q_night');return o;
