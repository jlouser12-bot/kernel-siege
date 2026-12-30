const errs=[]; addEventListener('error',e=>errs.push(e.message)); tap(0); run(2); const A=digs.at,o={}; const st0=JSON.stringify([S.stock,S.pack]); o.noWrite=S.dig===undefined;
hero.pos.set(A.x+1.6,0,A.z+4.2); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.grounded=true; look.copy(hero.pos); state.camPitch=.6; run(.5);
const t0=S.playtime; o.mark={}; let clip=0,frames=0,occ=0,gr=[]; B(7,1); const f0=()=>S.dig?.b1?.f||[];
for(let i=0;i<4000&&!digs.clear;i++){ // look at the shallowest remaining spot and walk toward it
  let best=-9,bx=0,bz=0; for(const a of digs.live){const x=((a%25)-12)*.44,z=((a/25|0)-12)*.44; if(Math.hypot(x,z)>3.3)continue; if(digs.M[a]-digs.D[a]<.07)continue; const d=digs.M[a]-digs.D[a]-.12*Math.hypot(x+A.x-hero.pos.x,z+A.z-hero.pos.z); if(d>best){best=d;bx=x;bz=z;}}
  const dx=bx+A.x-hero.pos.x,dz=bz+A.z-hero.pos.z,want=Math.atan2(dx,dz)+Math.PI; let d=want-state.camYaw; d=Math.atan2(Math.sin(d),Math.cos(d)); state.camYaw+=clamp(d,-.12,.12); pad.axes=[0,Math.hypot(dx,dz)>1.2?-.8:Math.hypot(dx,dz)<.7?.6:0,0,0]; run(.1);
  frames++; const c=camera.position,g=groundAt(c.x,c.z,c.y+8); if(g>c.y-.35)clip++; const q=V3(); let bad=0; for(let k=1;k<9;k++){q.lerpVectors(V3(hero.pos.x,hero.pos.y+1.3,hero.pos.z),c,k/10); if(groundAt(q.x,q.z,q.y+8)>q.y+.05)bad=1;} occ+=bad;
  for(const id of f0()) o.mark[id]??=Math.round(S.playtime-t0); }
B(7,0); pad.axes=[0,0,0,0]; run(1); o.secs=Math.round(S.playtime-t0); o.clear=digs.clear; o.clip=clip+'/'+frames; o.occ=occ; 
hero.pos.set(A.x+.9,0,A.z+.9); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.grounded=true; run(.6); o.prompt=document.getElementById('prompt').textContent; const g0=S.stock.gear||0; tap(2); run(4); o.gear=(S.stock.gear||0)-g0; o.open=digs.isOpen(); tap(2); run(4); o.again=(S.stock.gear||0)-g0;
// griffin
const G=window.griffin||(typeof griffin!=='undefined'?griffin:null); o.gk=G?Object.keys(G).slice(0,30):0;
// barge
hero.pos.set(A.x-.2,0,A.z+.4); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.grounded=true; run(.3); tap(15); run(2); o.barge={m:S.barge.mode,t:S.barge.t,ground:+(groundAt(S.barge.t[0],S.barge.t[2],A.y+9)).toFixed(2),A:A.y}; run(8);
// reload
run(1); const sv=JSON.parse(JSON.stringify(S)),d0=S.dig.b1.d,y0=hero.pos.y; o.savedY=S.pos[1]; startGame(upgradeSave(sv)); run(.2); o.reload={same:S.dig.b1.d===d0,dy:+(hero.pos.y-y0).toFixed(3),depth:+Math.max(...digs.E).toFixed(2),open:digs.isOpen(),up:Object.keys(S.up).length};
o.errs=errs; window.__s=JSON.stringify(S); await dump(window.__s); return JSON.stringify(o);
