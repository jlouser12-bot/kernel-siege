// the opening: hint, chain, rise, first plot, part payments, reload at each point
setLevel(0,1); const log=[]; const T0=window.toast; const msgs=[]; toast=(t,ms)=>{msgs.push(t); return T0(t,ms)};
S.clock=.3; const st=id=>stations.find(s=>s.id===id); put(4,-1.5); run(8); log.push(['hint',S.seen.townHint, town.up]);
const b=st('townbell'); log.push(['bell',+b.x.toFixed(1),+b.y.toFixed(1),+b.z.toFixed(1),b.hidden(),b.prompt()]);
hero.pos.set(b.x+.9,0,b.z-.9); hero.pos.y=groundAt(hero.pos.x,hero.pos.z,20); hero.vel.set(0,0,0); hero.grounded=true; look.copy(hero.pos); cam(Math.atan2(1,-1),.2,7); hero.yaw=Math.atan2(-1,1); run(.5); log.push(['near',nearestStation()?.id]); await shot('f_chain');
tap(2); log.push(['town',JSON.stringify(S.town),!!town.rise]); for(let i=0;i<5;i++){ run(2.6); await shot('f_rise'+i);} run(4); log.push(['pos',town.pos.toArray().map(v=>+v.toFixed(2)),JSON.stringify(town.gang)]); await shot('f_docked');
// walk over the plank
stand(town.gang.len+17.4,0); log.push(['shore ht',town.ht(town.gang.len+17,0)]); const v=town.toW(10,0,0), start=Pos(); state.camYaw=Math.atan2(hero.pos.x-v.x,hero.pos.z-v.z); pad.axes[1]=-1; for(let i=0;i<7;i++){ state.camYaw=Math.atan2(hero.pos.x-v.x,hero.pos.z-v.z); run(.3);} pad.axes[1]=0; log.push(['walked',start,Pos(),town.aboard, Math.hypot(hero.pos.x-town.pos.x,hero.pos.z-town.pos.z)]); cam(state.camYaw,.25,9); run(.3); await shot('f_aboard');
return {log,msgs};
