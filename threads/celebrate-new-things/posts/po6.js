tap(0);run(.5);tap(0);run(.6);renderFrame();const o={};const tag=window.HELD.posts?'n':'o';
const at=(n,x,z,yaw)=>{hero.pos.set(x,groundAt(x,z,200),z);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw;state.camYaw=yaw;look.copy(hero.pos);run(.8);for(let i=0;i<8;i++){run(.05);renderFrame()}const i=renderer.info.render;o[n]=[i.calls,i.triangles]};
document.getElementById('ui').style.display='none';
S.clock=.3;const spots={};for(const [st,s] of [['zip','A'],['cable2','A'],['cable4','A'],['anvilLine','A'],['cable8','A']]){const c=cables.find(c=>c.stat===st),q=c[s],b=c.B,yaw=Math.atan2(b.x-q.x,b.z-q.z);at(st,q.x-Math.sin(yaw)*3,q.z-Math.cos(yaw)*3,yaw)}
at('home',4,9,0);
const c=cables.find(c=>c.stat==='cable3'),q=c.A,yaw=Math.atan2(c.B.x-q.x,c.B.z-q.z);S.clock=.88;at('night',q.x-Math.sin(yaw)*4,q.z-Math.cos(yaw)*4,yaw);
for(const [j,d] of [6,100].entries()){camera.position.set(q.x-Math.sin(yaw+.5)*d,q.y+(d>50?14:-.4),q.z-Math.cos(yaw+.5)*d);camera.lookAt(q.x,q.y-.8,q.z);camera.updateMatrixWorld();renderer.render(scene,camera);await shotRaw('ps'+j+tag)}
return o
