const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.filename+e.lineno));
tap(0);run(.5);tap(0);run(.6);document.getElementById('ui').style.display='none';const o={};
const list=[['zip','A',1],['homeline','B',2],['cable4','A',3],['anvilLine','A',4],['cable8','A',5]];const tag=(window.HELD.posts?'n':'o');
const only=ONLY;
for(const [st,s,k] of list){if(!only.includes(k))continue;const c=cables.find(c=>c.stat===st);if(!c.group.visible){o[st]='hidden';continue}const q=c[s],b=s==='A'?c.B:c.A,yaw=Math.atan2(b.x-q.x,b.z-q.z),y=q.y-3.2;
hero.pos.set(q.x-Math.sin(yaw)*2.2+Math.cos(yaw)*1.7,0,q.z-Math.cos(yaw)*2.2-Math.sin(yaw)*1.7);hero.pos.y=groundAt(hero.pos.x,hero.pos.z,y+3);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw;look.copy(hero.pos);S.time=.3;run(.7);renderFrame();run(.1);renderFrame();
let best=null;for(const a of [3.5,2.8,4,2.3,1.6]){const A=yaw+a,cx=q.x+Math.sin(A)*4.6,cz=q.z+Math.cos(A)*4.6;const r=new T.Raycaster(new T.Vector3(cx,y+2.5,cz),new T.Vector3(q.x-cx,-.2,q.z-cz).normalize(),.1,3.9);r.layers.enableAll();const h=r.intersectObjects(scene.children.filter(m=>m.isMesh||m.isGroup),true).length;if(!best||h<best[1])best=[A,h]}
const A=best[0];camera.position.set(q.x+Math.sin(A)*4.6,y+2.6,q.z+Math.cos(A)*4.6);camera.lookAt(q.x,y+2.1,q.z);camera.updateMatrixWorld();renderer.render(scene,camera);await shotRaw('pq'+k+tag);
o[st]=best[1]}
o.errs=errs;return o
