const errs=[]; addEventListener('error',e=>errs.push(String(e.message)));
tap(0); run(.3); tap(0); run(1.5); document.getElementById('title').style.display='none'; const TT=[]; window.toast=m=>TT.push(String(m).slice(0,170)); setLevel(0,1); S.time=.3; const o={}; const ui=document.getElementById('ui'); ui.style.visibility='hidden';
const step=(n)=>{ for(let i=0;i<n;i++){ state.t+=1/60; for(const f of tick)f(state.t,1/60);} };
const cam=async(n,p,t,sec=0)=>{ const set=()=>{camera.position.set(...p);camera.lookAt(...t);camera.updateMatrixWorld();}; set(); if(sec!==null&&typeof yardLife!=='undefined'&&yardLife) for(const q of yardLife.order) q.yaw=Math.atan2(p[0]-q.x,p[2]-q.z); for(let i=0;i<2+(sec||0)*60;i++){set();step(1);} set(); renderFrame(); o[n]=[renderer.info.render.calls,renderer.info.render.triangles]; await shot(n); };
const stand=(x,z,yaw)=>{ hero.pos.set(x,groundAt(x,z,99)+.05,z); hero.vel.set(0,0,0); if(yaw!==undefined)hero.yaw=yaw; hero.grounded=true; run(.3); };
hero.pos.set(8,groundAt(8,9,30),9); hero.yaw=Math.PI; hero.grounded=true; run(2);
await cam('v2_25',[9,9,25],[7,1,-2]); const p=yardLife.order.find(q=>q.id==='pot1'), w=yardLife.order.find(q=>q.id==='pot2'), l=yardLife.order.find(q=>q.id==='land1');
await cam('v2_run',[p.x+1.2,p.y+3.6,p.z+3.6],[p.x+.3,p.y+2.9,p.z],1); await cam('v2_wait',[w.x+1,w.y+3.4,w.z+4],[w.x,w.y+2.9,w.z],1); await cam('v2_foot',[w.x+1,w.y+1.6,w.z+3],[w.x-.6,w.y+.6,w.z],0);
outposts.list[0].bin=40; run(1.5); await cam('v2_full',[l.x+1.5,l.y+3.6,l.z+3.6],[l.x,l.y+2.8,l.z],1); o.errs=errs; return o;
