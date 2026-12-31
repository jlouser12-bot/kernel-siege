window.NO_WARM=1;const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.filename+e.lineno));tap(0);run(.5);tap(0);run(5.5);document.getElementById('ui').style.display='none';
const P=PLACES,CL=CLOCKS,o=[];for(const [n,dx,dz,yaw] of P){const I=n==='main'?{x:0,y:0,z:0,R:30}:ISLES[n]||{};let x,z;x=I.x+dx;z=I.z+dz;let y=groundAt(x,z,I.y+14);if(y<-1e3){x=I.x+I.R*.3;z=I.z;y=groundAt(x,z,I.y+14)}
for(const c of CL){S.clock=c;hero.pos.set(x,y,z);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw;state.camYaw=yaw;state.camPitch=.2;look.copy(hero.pos);run(2.2);S.clock=c;renderFrame();run(.05);renderFrame();await shotRaw('nt_'+n+(dx||'')+'_'+Math.round(c*1000));
const w=hero.pos.clone().project(camera);o.push([n+(dx||''),c,((w.x+1)/2).toFixed(3),((1-w.y)/2).toFixed(3)].join(' '))}}
return {o,errs}
