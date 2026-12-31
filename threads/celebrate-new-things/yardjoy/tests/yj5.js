const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.lineno));
tap(0);run(.5);tap(0);run(.6);document.getElementById('ui').style.display='none';const o={};for(const k of ['steel','gear','bronze'])give(S.stock,k,400);
const snap=async(n,c)=>{S.time=.3;renderFrame();if(c){camera.position.set(c[0],main.y+c[2],c[1]);camera.lookAt(c[3],main.y+c[5],c[4]);camera.updateMatrixWorld();if(typeof post!=='undefined'&&0);renderer.render(scene,camera)}await shotRaw(n)};
put(6.4,4.2);hero.yaw=1.9;run(1.2);const R=yard.joy.offer,x=R.x,z=R.z;const c=[x+1.2,z+4.6,2.3,x-.3,z-.6,.7];await snap('yq_a0',c);
stations.find(s=>s.id==='yardoffer').use();for(let i=1;i<5;i++){run(.19);await snap('yq_a'+i,c)}run(1);
const E=id=>yard.ends().find(e=>e.id===id),s=E('smelter');yard.begin();put(s.x-1.9,s.z+1.5);run(.2);yard.pick();put(x-2,z+.6);hero.yaw=1.2;run(.62);const c3=[x+3.6,z+1.6,2.5,x+.2,z-2.6,.8];await snap('yq_b0',c3);run(.3);await snap('yq_b1',c3);yard.pick();for(let i=0;i<4;i++){run(.24);await snap('yq_c'+i,c3)}run(1.6);await snap('yq_c5',c3);run(2.6);await snap('yq_c6',c3);o.errs=errs;return o
