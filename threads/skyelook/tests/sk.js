const errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
tap(0);run(.3);tap(0);run(3); if(state.panel) UI.close(); document.querySelectorAll('body > *').forEach(e=>{ if(e.tagName!=='CANVAS'&&e.id!=='fail') e.style.visibility='hidden'; });
setLevel(0,1); S.clock=.3; const TG=window.TAG||'x', G=griffin, g=S.griffin, o={}; toast=()=>{};
let CAM=null; const mc=moveCamera; moveCamera=function(dt,t){ mc(dt,t); if(CAM){ const [az,el,d,h]=CAM, a=G.yaw+az, p=G.pos; camera.position.set(p.x+Math.sin(a)*Math.cos(el)*d, p.y+h+Math.sin(el)*d, p.z+Math.cos(a)*Math.cos(el)*d); camera.lookAt(p.x,p.y+h,p.z);} };
const snap=async n=>{ run(1/60); renderFrame(); await shot(TG+'_'+n); };
const put=()=>{ hero.pos.set(4,groundAt(4,14,99)+.02,14); hero.vel.set(0,0,0); hero.grounded=true; hero.yaw=0; look.copy(hero.pos); G.pos.set(6,groundAt(6,15.5,99),15.5); G.mode='follow'; G.act=''; G.idle=0; };
const cnt=()=>{ let n=0,tr=0; G.rig.root.traverse(m=>{ if(m.isMesh&&m.visible){ let v=true; for(let q=m;q;q=q.parent) if(!q.visible) v=false; if(v){ n++; const ge=m.geometry; tr+=(ge.index?ge.index.count:ge.attributes.position.count)/3; } } }); return [n,Math.round(tr)]; };
const fr=()=>{ let lo=[1e9,1e9]; for(let k=0;k<8;k++){ run(.02); renderFrame(); const r=renderer.info.render; if(r.calls<lo[1]) lo=[r.triangles,r.calls]; } return lo; };
const relook=()=>{ const P=G.panel({close(){}}), r=P.rows.find(q=>/Markings/.test(q.html)); r.left(); r.rightAct(); };
for(const st of [1,3]){ g.stage=st; if(st===3){ g.grow2=300; g.grow3=500; } relook(); put(); run(1.2); const h=G.rig.root.scale.x*.3, d=G.rig.root.scale.x*1.25+.5;
  o['meshes'+st]=cnt(); CAM=null; put(); run(.3); const a=fr(); G.rig.root.visible=false; const b=fr(); G.rig.root.visible=true; o['frame'+st]=[a,b];
  let i=0; for(const [az,el,k] of [[1.57,.12,1],[.6,.18,1],[2.6,.2,1],[0,.1,1],[2.3,.25,.62],[1.2,.1,.62]]){ CAM=[az,el,d*k,h]; run(.25); await snap('st'+st+'_'+(i++)); }
  /* tail and legs in motion: let her trot after him */
  hero.pos.set(4,groundAt(4,21,99)+.02,21); CAM=[1.3,.15,d,h]; for(let k=0;k<3;k++){ run(.35); await snap('st'+st+'_walk'+k); }
}
/* real ride with whatever hero body is on */
put(); G.pos.set(5,groundAt(5,14,99),14); g.stay=1; run(.5); B(14,1); run(.1); B(14,0); run(4); o.ride=state.ride+' '+G.mode;
if(state.ride){ CAM=[1.57,.12,4.2,.9]; await snap('ride_side'); CAM=[.5,.2,4.2,.9]; await snap('ride_front'); CAM=[2.7,.25,4.2,.9]; await snap('ride_back'); B(7,1); run(1.2); await snap('ride_air0'); run(.6); CAM=[1.57,.1,5,.9]; await snap('ride_air1'); B(7,0); pad.axes[1]=-1; run(1.5); await snap('ride_air2'); pad.axes[1]=0; run(6); o.after=state.ride+' '+G.mode; }
o.programs=renderer.info.programs.length; return {errs,o};
