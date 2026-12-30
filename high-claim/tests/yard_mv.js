const errs=[]; addEventListener('error',e=>errs.push(String(e.message)));
tap(0); run(.3); tap(0); run(1.5); document.getElementById('title').style.display='none'; const TT=[]; window.toast=m=>TT.push(String(m).slice(0,170)); setLevel(0,1); S.time=.3; const o={}; const ui=document.getElementById('ui'); ui.style.visibility='hidden';
const step=(n)=>{ for(let i=0;i<n;i++){ state.t+=1/60; for(const f of tick)f(state.t,1/60);} };
const cam=async(n,p,t,sec=0)=>{ const set=()=>{camera.position.set(...p);camera.lookAt(...t);camera.updateMatrixWorld();}; set(); if(sec!==null&&typeof yardLife!=='undefined'&&yardLife) for(const q of yardLife.order) q.yaw=Math.atan2(p[0]-q.x,p[2]-q.z); for(let i=0;i<2+(sec||0)*60;i++){set();step(1);} set(); renderFrame(); o[n]=[renderer.info.render.calls,renderer.info.render.triangles]; await shot(n); };
const stand=(x,z,yaw)=>{ hero.pos.set(x,groundAt(x,z,99)+.05,z); hero.vel.set(0,0,0); if(yaw!==undefined)hero.yaw=yaw; hero.grounded=true; run(.3); };
const st=()=>['stock','bench','smelter'].map(i=>{const s=stations.find(q=>q.id===i);return [i,+s.x.toFixed(2),+s.z.toFixed(2)]}).join(' ');
o.start=st(); const b0=JSON.stringify(S.base.belts), steel0=have('steel'); o.rows=yard.packRows(()=>{}).map(r=>r.html);
const ok=(id,x0,z0)=>{ stand(x0,z0); yard.beginMove(); run(.2); useStation(); run(.2); if(!yard.lay||!yard.lay.m) return 'no pick '+TT.slice(-1); for(let a=0;a<6.3;a+=.4) for(const [x,z] of [[14,5],[12,8],[16,1],[17,-3],[10,6],[-1,6],[6,14],[-6,8],[-8,-6]]){ stand(x,z,a); run(.1); if(yard.lay&&!yard.lay.why){ return [x,z,a]; } } return 'none: '+yard.lay.why; };
o.pickS=ok('smelter',11.8,-1.5); o.whySeen=yard.lay&&yard.lay.why; const L=yard.lay; ui.style.visibility=''; run(.6); const tx=L.tx,tz=L.tz; await cam('m_carry',[hero.pos.x-5,hero.pos.y+4.5,hero.pos.z+5.5],[tx,1.8,tz],null); o.hint=document.getElementById('baseHint').textContent;
useStation(); run(.13); ui.style.visibility='hidden'; run(1.3); o.after=st(); o.at=JSON.stringify(S.base.at); o.belts=yard.belts(); o.t=TT.slice(-1); await cam('m_down',[hero.pos.x-5,hero.pos.y+4.5,hero.pos.z+5.5],[tx,1.8,tz],1);
o.pickK=ok('stock',3.2,-3.2); if(yard.lay&&yard.lay.m){ useStation(); run(1.4);} o.after2=st(); o.belts2=yard.belts(); o.steel=[steel0,have('steel')]; o.t2=TT.slice(-1);
// cancel puts it back exactly
const m=yard.movable.bench, was=m.obj.map(q=>q.o.position.toArray().join()+q.o.quaternion.toArray().join()).join('|'); stand(6.3,-1.6); yard.beginMove(); run(.2); useStation(); run(.2); stand(12,9,1); run(1); const sv=JSON.stringify(S.base); yard.cancel(); run(.3); o.back=[was===m.obj.map(q=>q.o.position.toArray().join()+q.o.quaternion.toArray().join()).join('|'), sv===JSON.stringify(S.base)];
// smelter works at the new place: X opens it
const q=stations.find(s=>s.id==='smelter'); stand(q.x,q.z); o.near=nearestStation()?.id; const q2=stations.find(s=>s.id==='stock'); stand(q2.x+1.5,q2.z); o.near2=nearestStation()?.id;
await cam('m_yard',[8,12,24],[7,0,0],1);
// spoiled save spots fall back
S.base.at.smelter={x:400,z:2,ry:0}; S.base.at.stock={x:null,z:1}; run(.5); o.fall=st(); o.errs=errs; return o;
