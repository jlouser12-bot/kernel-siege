const o={},errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
const keys=()=>new Set(renderer.info.programs.map(p=>p.cacheKey)); let K=keys(); const step=n=>{ const k=keys(), nw=[...k].filter(x=>!K.has(x)); o[n]=[renderer.info.programs.length, nw.length]; if(nw.length) o[n+'_new']=nw.map(x=>x.replace(/\s+/g,' ').slice(0,90)); K=k; };
const fr=(s)=>{ for(let i=0;i<Math.ceil(s*20);i++){ run(1/20); renderFrame(); } };
setLevel(0,1); o.t0=renderer.info.programs.length; tap(0); fr(2); step('title'); tap(0); fr(3); if(state.panel) UI.close(); toast=()=>{}; step('firstplay');
const G=griffin,g=S.griffin; const put=()=>{ hero.pos.set(4,groundAt(4,14,99)+.02,14); hero.vel.set(0,0,0); hero.grounded=true; G.pos.set(5,groundAt(5,14,99),14); G.mode='follow'; G.act=''; };
put(); fr(2); step('skye_near'); pad.axes[1]=-1; fr(2); pad.axes[1]=0; step('walk');
B(0,1);fr(.1);B(0,0);fr(.35);B(0,1);fr(.1);B(0,0);fr(.3); hero.pos.y+=120; fr(.05); B(0,1); fr(3); step('glide'); B(6,1); fr(1.5); B(6,0); step('dive'); B(0,0); put(); fr(3); step('landed');
S.clock=.87; fr(2); step('night'); S.clock=.3; fr(1);
const relook=()=>{ const P=G.panel({close(){}}), r=P.rows.find(q=>/Markings/.test(q.html)); r.left(); r.rightAct(); };
for(const st of [2,3]){ g.stage=st; g.grow2=300; g.grow3=500; relook(); put(); fr(2); step('stage'+st); }
g.stay=1; fr(.5); B(14,1); fr(.1); B(14,0); fr(4); o.ride=state.ride; step('mounted'); B(7,1); fr(2.5); B(7,0); step('ride_air'); fr(8); step('ride_end');
return {o,errs};
