tap(0); run(3); document.getElementById('ui').style.display='none'; const A=digs.at; setLevel(0,1); S.clock=.3;
const at=(x,z)=>{hero.pos.set(A.x+x,0,A.z+z); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,A.y+6); hero.vel.set(0,0,0); hero.grounded=true; look.copy(hero.pos);};
S.dig={b1:{v:1,d:'z'.repeat(digs.live.length),f:['m'],o:0}}; digs.reset(); at(.9,-.5); state.camYaw=-1.9; state.camPitch=.5; run(.2);
const j=digs.FINDS[1], cam=async n=>{ camera.position.set(A.x+j.x-1.1,A.y+j.g.position.y+1.1,A.z+j.z+.9); camera.lookAt(A.x+j.x,A.y+j.g.position.y+.2,A.z+j.z); camera.updateMatrixWorld(); hero.root.visible=false; await shot(n); hero.root.visible=true; };
S.dig.b1.f=['m']; j.k=0; let n=0; for(const w of [.05,.45,.35,.3,.3,1]) { run(w); await cam('q'+n++); } return S.dig.b1.f;
