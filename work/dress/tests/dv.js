setLevel(0,1);tap(0);run(.5);tap(0);run(3);const out=[];
const V=(window.VIEWS||'ruin12:0,ruin14:1.6,ruin31:3,ruin1:1,ember11:0,ember17:2,ember22:4,ember1:2').split(',');
for(const v of V){const [k,yw,cl,pt,ds]=v.split(':');const i=ISLES[k];S.clock=+(cl||.3);
 /* stand on the clearest spot of the island's rim, looking across it */
 let bx=0,bz=0,bf=-1;const rec=typeof DRESS!=='undefined'?DRESS.recs.get(k):null;hero.pos.set(i.x,i.y+2,i.z);look.copy(hero.pos);run(.6);
 const yaw=+yw;const sx=i.x-Math.sin(yaw)*i.R*.55,sz=i.z-Math.cos(yaw)*i.R*.55;
 hero.pos.set(sx,groundAt(sx,sz,i.y+14)+.02,sz);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=+(pt||.34);state.dist=+(ds||9);run(1.2);state.camYaw=yaw;state.camPitch=+(pt||.34);run(.6);S.clock=+(cl||.3);run(2);renderFrame();renderFrame();
 let lo=[1e9,1e9];for(let q=0;q<8;q++){run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}
 out.push(k+' '+Math.round(lo[0]/1e3)+'k/'+lo[1]+' '+JSON.stringify(rec&&rec.info)+' tris '+(rec||{}).tris);await shot((window.TAG||'d')+'-'+k+(cl?'-'+cl:''))}
out.push(typeof DRESS!=='undefined'?JSON.stringify(DRESS.stats()):'off');
return out;
