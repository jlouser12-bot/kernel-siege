const o={},errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
const keys=()=>new Set(renderer.info.programs.map(p=>p.cacheKey)); let K=keys(); const step=n=>{ const k=keys(), nw=[...k].filter(x=>!K.has(x)); o[n]=[renderer.info.programs.length, nw.length]; if(nw.length) o[n+'_new']=nw.map(x=>x.replace(/\s+/g,' ').split(',').filter((v,i)=>i<1||v==='true').length+':'+x.slice(0,8)+(/USE_SKINNING|skinning/.test(x)?' skin':'')); K=k; };
const fr=(s)=>{ for(let i=0;i<Math.ceil(s*10);i++){ run(1/10); renderFrame(); } };
setLevel(0,1); o.t0=renderer.info.programs.length; fr(1.5); step('title'); o.rigAtTitle=!!griffin.rig; tap(0); fr(.5); tap(0); fr(2); if(state.panel) UI.close(); toast=()=>{}; step('firstplay');
const G=griffin,g=S.griffin; const put=()=>{ hero.pos.set(4,groundAt(4,14,99)+.02,14); hero.vel.set(0,0,0); hero.grounded=true; G.pos.set(5,groundAt(5,14,99),14); G.mode='follow'; G.act=''; };
put(); fr(1); step('settle'); g.born=1; g.stage=1; fr(1); put(); fr(2); o.rig=!!G.rig; step('HATCHED');
const relook=()=>{ const P=G.panel({close(){}}), r=P.rows.find(q=>/Markings/.test(q.html)); r.left(); r.rightAct(); };
S.clock=.87; fr(2); step('night'); S.clock=.3; fr(1); step('day');
for(const st of [2,3]){ g.stage=st; g.grow2=300; g.grow3=500; relook(); put(); fr(2); step('STAGE'+st); }
g.stay=1; fr(.5); B(14,1); fr(.1); B(14,0); fr(4); o.ride=state.ride; step('MOUNTED'); B(7,1); fr(2.5); B(7,0); step('RIDE_AIR'); fr(6); step('RIDE_END');
return {o,errs};
