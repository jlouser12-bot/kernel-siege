window.NO_WARM=1;const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.filename+e.lineno));tap(0);run(.5);tap(0);run(6);renderFrame();S.clock=.3;const o=[];document.getElementById('ui').style.display='none';
let j=0;for(const [st,s] of [['homeline','B'],['cable8','A']]){const c=cables.find(c=>c.stat===st),q=c[s],b=s==='A'?c.B:c.A,y=Math.atan2(b.x-q.x,b.z-q.z);
hero.pos.set(q.x+Math.sin(y)*.9,0,q.z+Math.cos(y)*.9);hero.pos.y=groundAt(hero.pos.x,hero.pos.z,q.y);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=y;state.camYaw=y;look.copy(hero.pos);for(let i=0;i<30;i++){run(.05);if(i%6==0)renderFrame()}renderFrame();await shotRaw('pw'+(j++));o.push(camera.position.distanceTo(q).toFixed(1))}
return {o,errs}
