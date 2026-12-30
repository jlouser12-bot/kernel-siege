/* close-ups by kind: VIEWS = 'island:kind[:clock[:dist[:pitch]]],...' ; stands him on open ground beside the piece, camera behind him looking at it */
setLevel(0,1);tap(0);run(.5);tap(0);run(3);const out=[];
for(const v of (window.VIEWS||'').split(',')){const [k,kind,cl,ds,pt]=v.split(':');const i=ISLES[k];S.clock=+(cl||.3);hero.pos.set(i.x,i.y+2,i.z);hero.vel.set(0,0,0);look.copy(hero.pos);run(1);
 const rec=DRESS.recs.get(k);if(!rec||!rec.info){out.push(k+' not dressed');continue}const u=rec.info.used.find(q=>q[3]===kind);if(!u){out.push(k+' has no '+kind+': '+rec.info.used.map(q=>q[3]).join(' '));continue}
 const sv=DRESS.surveyOf(k);let best=null,bs=-1;for(let a=0;a<6.28;a+=.39)for(const d of [u[2]+1.6,u[2]+2.4]){const x=u[0]+Math.cos(a)*d,z=u[1]+Math.sin(a)*d;if(i.local(x,z)<-1e3)continue;const sc=Math.min(sv.free(x,z),2)+Math.min(sv.edge(x,z),1.5)-rec.info.used.filter(q=>q!==u&&Math.hypot(q[0]-x,q[1]-z)<q[2]+.6).length*2+(d>u[2]+2?.3:0);if(sc>bs){bs=sc;best=[x,z,a]}}
 const [lx,lz,a]=best,yaw=Math.atan2(-Math.cos(a),-Math.sin(a));hero.pos.set(i.x+lx,i.y+i.local(lx,lz)+.02,i.z+lz);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=+(pt||.26);state.dist=+(ds||5.5);run(1.2);state.camYaw=yaw;state.camPitch=+(pt||.26);run(.6);S.clock=+(cl||.3);run(.1);renderFrame();renderFrame();
 let lo=[1e9,1e9];for(let q=0;q<8;q++){run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}
 out.push(k+' '+kind+' '+Math.round(lo[0]/1e3)+'k/'+lo[1]+' tris '+rec.tris);await shot((window.TAG||'k')+'-'+k+'-'+kind+(cl?'-'+cl:''))}
out.push(JSON.stringify(DRESS.stats()));return out;
