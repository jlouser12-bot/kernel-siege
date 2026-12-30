const errs=[]; addEventListener('error',e=>errs.push(String(e.message)));
tap(0); run(.3); tap(0); run(1.5); document.getElementById('title').style.display='none'; const TT=[]; window.toast=m=>TT.push(String(m).slice(0,170)); setLevel(0,1); S.time=.3; const o={}; const ui=document.getElementById('ui'); ui.style.visibility='hidden';
const step=(n)=>{ for(let i=0;i<n;i++){ state.t+=1/60; for(const f of tick)f(state.t,1/60);} };
const cam=async(n,p,t,sec=0)=>{ const set=()=>{camera.position.set(...p);camera.lookAt(...t);camera.updateMatrixWorld();}; set(); if(sec!==null&&typeof yardLife!=='undefined'&&yardLife) for(const q of yardLife.order) q.yaw=Math.atan2(p[0]-q.x,p[2]-q.z); for(let i=0;i<2+(sec||0)*60;i++){set();step(1);} set(); renderFrame(); o[n]=[renderer.info.render.calls,renderer.info.render.triangles]; await shot(n); };
const stand=(x,z,yaw)=>{ hero.pos.set(x,groundAt(x,z,99)+.05,z); hero.vel.set(0,0,0); if(yaw!==undefined)hero.yaw=yaw; hero.grounded=true; run(.3); };
hero.pos.set(9,groundAt(9,10,30),10); hero.yaw=Math.PI; hero.grounded=true; S.stock.iron_ore=60; S.base.belts.push('smelter>rack1','land1>stock'); S.stats.potBars=24; S.stats.lineOre=60; run(14); const N=n=>yardLife.order.find(q=>q.id===n); const p=N('pot1'),w=N('pot2'),r=N('pot3'),l=N('land1'),a=yardLife.toy.at,y=yardLife.toy.y;
stand(p.x+2.2,p.z+3.4,-2.6); await cam('q_close',[p.x+2.6,p.y+3.7,p.z+5.4],[p.x+.4,p.y+2.2,p.z],1);
stand(a.x+2,a.z+3,-2.6); await cam('q_toy',[a.x+1.6,y+3.6,a.z+5.2],[a.x,y+2.5,a.z],1);
stand(8,17,Math.PI); await cam('q_25',[9,8,25],[6.5,1.5,-2],1);
S.clock=.89; run(2); await cam('q_night',[9,5.5,17],[6,2,-2],1);
S.clock=.3; run(2); // state change strip: pot1 loses its belt out
stand(p.x+3,p.z+5,-2.6); run(1); S.base.belts=S.base.belts.filter(k=>k!=='pot1>rack0'); for(let i=0;i<6;i++){ await cam('q_s'+i,[p.x+1.5,p.y+3.7,p.z+3.4],[p.x,p.y+3.1,p.z],null); for(let j=0;j<(i?5:22);j++)step(1);} o.st=yardLife.order.map(p=>p.id+' '+p.st.s+' '+p.st.item); o.errs=errs; return o;
