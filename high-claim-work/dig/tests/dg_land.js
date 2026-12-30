tap(0); run(2); const A=digs.at,o={stuck:0,under:0,land:0,nan:0,falls:0,slow:0,worst:0}; let seed=+window.HELD_TEST.seed||5; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; o.shape=[];
const surf=(x,z)=>groundAt(x,z,A.y+6);
for(let k=0;k<100;k++){ if(k%20===0){ // a new random pit: 0 full depth, else random bites
   S.dig={b1:{v:1,d:k===0?'z'.repeat(digs.live.length):'',f:[],o:0}}; digs.reset(); if(k){const n=20+rnd()*160|0; const cx=(rnd()-.5)*4,cz=(rnd()-.5)*4; for(let i=0;i<n;i++) digs.bite(clamp(cx+(rnd()-.5)*2.2,-3.4,3.4),clamp(cz+(rnd()-.5)*2.2,-3.4,3.4)); run(.7);} o.shape.push(+Math.max(...digs.E).toFixed(2)); }
  const a=rnd()*6.28,r=Math.sqrt(rnd())*3.9,h=[2,6,14,30][k%4]; hero.pos.set(A.x+Math.cos(a)*r,A.y+h,A.z+Math.sin(a)*r); hero.vel.set((rnd()-.5)*14,-rnd()*20,(rnd()-.5)*14); hero.grounded=false; hero.wantGlide=false; look.copy(hero.pos); state.camYaw=rnd()*6.28;
  if(k%4>1){ B(0,1);} pad.axes=[(rnd()-.5)*1.2,(rnd()-.5)*1.2,0,0]; if(k%8===7) B(6,1); let t=0; while(!hero.grounded&&t<12){run(.1);t+=.1; if(t>3) B(0,0);} B(0,0); B(6,0); if(hero.grounded)o.land++; 
  const chk=()=>{ if(!isFinite(hero.pos.x+hero.pos.y+hero.pos.z))o.nan++; const g=surf(hero.pos.x,hero.pos.z); if(g>-1e3&&hero.pos.y<g-.35)o.under++; if(state.falling)o.falls++; };
  chk(); for(let j=0;j<3;j++){ pad.axes=[rnd()*2-1,rnd()*2-1,0,0]; if(rnd()<.5)tap(0); run(.4); chk(); }
  // put him back in the pit and walk straight out, no jumps
  if(k%2===0){ const b=rnd()*6.28,q=rnd()*2; hero.pos.set(A.x+Math.cos(b)*q,0,A.z+Math.sin(b)*q); hero.pos.y=surf(hero.pos.x,hero.pos.z); hero.vel.set(0,0,0); hero.grounded=true; const w=rnd()*6.28; state.camYaw=w; pad.axes=[0,-1,0,0]; let tt=0; while(Math.hypot(hero.pos.x-A.x,hero.pos.z-A.z)<4.6&&tt<6){run(.1);tt+=.1;chk();} o.worst=Math.max(o.worst,+tt.toFixed(1)); if(tt>=6){o.stuck++; (o.at=o.at||[]).push([Pos(),+w.toFixed(2)]);} }
  pad.axes=[0,0,0,0]; }
return JSON.stringify(o);
