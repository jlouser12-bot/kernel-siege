tap(0);run(.5);tap(0);run(.6);renderFrame();document.getElementById('ui').style.display='none';const L=linePosts,o={};S.clock=.3;
const c=cables.find(c=>c.stat==='cable8'),q=c.A;hero.pos.set(q.x+3,0,q.z);hero.pos.y=groundAt(q.x+3,q.z,q.y);look.copy(hero.pos);hero.vel.set(0,0,0);hero.grounded=true;run(.7);renderFrame();
state.zip={c,t:.02,dir:1};let n=0;const v0=V3();while(state.zip&&n<45){run(.05);n++}o.t=state.zip&&state.zip.t;
const l=L.lines.find(l=>l.c===c),ps=L.still.geometry.attributes.position.array;let m=0;for(let i=0;i<l.p0.length;i++)m=Math.max(m,Math.abs(ps[l.a*3+i]-l.p0[i]));o.m=m;
const e=L.ends.find(e=>e.c===c&&e.d>0),y=e.yaw;const shot=async n=>{renderFrame();camera.position.set(e.x-Math.sin(y+.25)*4,e.y+3.1,e.z-Math.cos(y+.25)*4);camera.lookAt(zipPoint(.35,V3(),c));camera.updateMatrixWorld();renderer.render(scene,camera);await shotRaw(n)};await shot('pt1');state.zip=null;run(5);await shot('pt2');return o
