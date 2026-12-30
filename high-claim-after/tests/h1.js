// scarves, tunes, sleep, clock, book, flowers menu, talk: every menu used with the controller
setLevel(0,1); S.clock=.4; quick(8); const st=id=>stations.find(s=>s.id===id), o={}, go=id=>{const s=st(id); hero.pos.set(s.x,s.y+.05,s.z); hero.vel.set(0,0,0); look.copy(hero.pos); run(.15);};
const T2=[]; const t0=toast; toast=(m,...a)=>{T2.push(m); return t0(m,...a)};
for(const id of ['towninn','townweave','townclock','townflower','townrace','towncast']){ go(id); tap(2); run(.2); o[id]=[state.panel, st(id).prompt()]; await shot('m-'+id); if(id==='townweave'){ for(let i=0;i<3;i++) tap(13); tap(0); run(.1); o.scarf=S.town.scarf; } tap(1); run(.2); o[id].push(state.panel); }
go('townclock'); tap(2); run(.1); tap(13); tap(0); run(.2); o.book=state.panel; await shot('m-book'); tap(1); run(.2); o.after=state.panel; if(state.panel) tap(1); 
o.ringBefore=town.party.t; go('townclock'); tap(2); run(.1); tap(0); run(.2); o.ring=town.party.t; run(2);
go('townlantern'); tap(2); run(1); o.lan=town.meshes().lanM.count;
const c0=S.clock; go('towninn'); tap(2); run(.1); tap(0); run(3); await shot('m-sleep'); run(5); o.sleep=[c0,S.clock,town.ride,hero.root.visible,S.town.slept,Pos()];
cam(2.2,.12,5); run(1); await shot('m-scarf'); toast=t0; o.t=T2; return o;
