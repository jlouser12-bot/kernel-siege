tap(0); run(3); document.getElementById('ui').style.display='none'; const A=digs.at; setLevel(0,1); S.clock=.3;
const at=(x,z)=>{hero.pos.set(A.x+x,0,A.z+z); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.vel.set(0,0,0); hero.grounded=true; look.copy(hero.pos);};
at(3.5,3.9); state.camYaw=.72; state.camPitch=.4; run(1); await shot('q0'); at(-1,3.4); state.camYaw=0; state.camPitch=.3; run(1); await shot('q1');
S.dig={b1:{v:1,d:'z'.repeat(digs.live.length),f:['m','j1','j2'],o:0}}; digs.reset(); at(.6,-.3); state.camYaw=-1.3; state.camPitch=.5; run(1.5); await shot('q2'); at(-.3,-.6); state.camYaw=.2; state.camPitch=.5; run(1.5); await shot('q3');
at(1.5,.9); state.camYaw=.1; state.camPitch=.75; run(1.5); await shot('q4');
S.dig=undefined; digs.reset(); at(0,2.6); state.camYaw=.4; state.camPitch=.6; run(1); await shot('q5');
