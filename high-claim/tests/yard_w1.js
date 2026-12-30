const errs=[]; addEventListener('error',e=>errs.push(String(e.message)));
tap(0); run(.3); tap(0); run(1.5); document.getElementById('title').style.display='none'; const TT=[]; window.toast=m=>TT.push(String(m).slice(0,170)); setLevel(0,1); S.time=.3; const o={}; const ui=document.getElementById('ui'); ui.style.visibility='hidden';
const step=(n)=>{ for(let i=0;i<n;i++){ state.t+=1/60; for(const f of tick)f(state.t,1/60);} };
const cam=async(n,p,t,sec=0)=>{ const set=()=>{camera.position.set(...p);camera.lookAt(...t);camera.updateMatrixWorld();}; set(); if(sec!==null&&typeof yardLife!=='undefined'&&yardLife) for(const q of yardLife.order) q.yaw=Math.atan2(p[0]-q.x,p[2]-q.z); for(let i=0;i<2+(sec||0)*60;i++){set();step(1);} set(); renderFrame(); o[n]=[renderer.info.render.calls,renderer.info.render.triangles]; await shot(n); };
const stand=(x,z,yaw)=>{ hero.pos.set(x,groundAt(x,z,99)+.05,z); hero.vel.set(0,0,0); if(yaw!==undefined)hero.yaw=yaw; hero.grounded=true; run(.3); };
S.base.belts.push('smelter>rack1'); S.stats.potBars=24; S.stats.lineOre=60; S.base.belts.push('land1>stock'); S.stock.iron_ore=30; S.stock.copper_ore=30;
hero.pos.set(8,groundAt(8,9,30),9); hero.grounded=true; run(3); const a=yardLife.toy.at; o.at=a; o.p0=yardLife.toy.st&&yardLife.toy.st.prompt();
run(26); o.marks=S.base.marks; o.t=TT.slice(-4); o.p1=yardLife.toy.st.prompt(); const y=yardLife.toy.y; o.busy=yardLife.toy.w; hero.pos.set(a.x+1.5,groundAt(a.x+1.5,a.z+1.2,30),a.z+1.2); hero.yaw=-2; hero.grounded=true; run(.3);
await cam('w_close',[a.x+1.2,y+3.3,a.z+2.6],[a.x,y+2.9,a.z],1); await cam('w_stand',[a.x+3.5,y+3.2,a.z+5.5],[a.x,y+2,a.z]); 
document.getElementById('ui'); for(let i=0;i<6;i++){ yardLife.toy.ph=i/6; await cam('w_s'+i,[a.x+.4,y+3.1,a.z+2.3],[a.x-.1,y+3,a.z]); }
S.time=.8; S.clock=.8; run(1); await cam('w_night',[a.x+3,y+4,a.z+8],[a.x+1,y+2,a.z-3]); o.errs=errs; o.keys=Object.keys(S.base); return o;
