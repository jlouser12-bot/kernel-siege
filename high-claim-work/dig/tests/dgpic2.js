tap(0); run(3); document.getElementById('ui').style.display='none'; const A=digs.at,o={swing:ST.swing}; setLevel(0,1); S.clock=.3;
const at=(x,z)=>{hero.pos.set(A.x+x,0,A.z+z); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.vel.set(0,0,0); hero.grounded=true; look.copy(hero.pos);};
let nb=0; const dig=(R,want)=>{ for(let g=0;g<900;g++){ let best=0,bx=0,bz=0; for(const a of digs.live){const x=((a%25)-12)*.44,z=((a/25|0)-12)*.44; if(Math.hypot(x,z)>R)continue; const d=Math.min(digs.M[a],want)-digs.D[a]; if(d>best){best=d;bx=x;bz=z;}} if(best<.12)break; digs.bite(bx,bz); nb++; } for(let i=0;i<40;i++) advance(1/60); };
at(3.5,3.9); state.camYaw=.72; state.camPitch=.4; run(1); await shot('p0');
dig(1.8,1.9); o.n1=nb; at(.3,.9); state.camYaw=.3; B(7,1); run(1.2); await shot('p1'); B(7,0);
dig(4,2.8); o.n2=nb; at(-.9,1.5); state.camYaw=.6; run(2); await shot('p2');  o.clear=digs.clear;
at(1.2,.9); state.camYaw=.2; run(1); o.st=nearestStation()?.id; tap(2); run(.9); await shot('p3'); run(.8);await shot('p4'); run(3);
digs.bars.visible=1; at(-.2,1.3); state.camPitch=1.0; run(1.2); await shot('p5'); state.camPitch=1.25; at(.1,.9); run(1); await shot('p6'); S.clock=.9; at(1.3,1.0); state.camPitch=.7; run(1); await shot('p7');
return JSON.stringify(o);
