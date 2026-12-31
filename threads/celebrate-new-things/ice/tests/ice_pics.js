const errs=[];addEventListener('error',e=>errs.push(e.message));setLevel(0,1);tap(0);run(.5);tap(0);run(2);document.getElementById('ui').style.visibility='hidden';
const o={old:[GLACIERS,PRISMS].map(a=>a.map(g=>(g.index||g.attributes.position).count/3)),errs};let F=null;const mc=moveCamera;moveCamera=(d,t)=>{mc(d,t);if(F){camera.position.set(F[0],F[1],F[2]);camera.lookAt(F[3],F[4],F[5]);camera.updateMatrixWorld()}};
const pick=(ty,g)=>nodes.filter(n=>n.type===ty&&n.isle.startsWith('frost')).sort((a,b)=>0).filter(n=>GLACIERS.concat(PRISMS).indexOf(n.mesh.geometry)===g)[0]||nodes.find(n=>n.type===ty);
const L=[['glacier',0],['glacier',1],['prism',2],['prism',3]];
for(const c of [.3,.9]){for(const [ty,k] of L){const n=pick(ty,k);setNodeAlive(n,true);n.mesh.visible=true;n.grow=1;const a=1.2;hero.pos.set(n.x+Math.sin(a)*1.6,n.y,n.z+Math.cos(a)*1.6);hero.pos.y=n.y;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=a+3.14;look.copy(hero.pos);state.camYaw=a+.35;S.clock=c;const b=a-.75;F=[n.x+Math.sin(b)*3.6,n.y+1.75,n.z+Math.cos(b)*3.6,n.x+Math.sin(a)*.4,n.y+.85,n.z+Math.cos(a)*.4];run(.6);S.clock=c;run(.05);renderFrame();await shotRaw('ice_'+k+'_'+(c>.5?'n':'d'))}}
return o;
