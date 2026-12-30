const errs=[]; addEventListener('error',e=>errs.push(String(e.message))); tap(0); run(.3); tap(0); run(1.5); const o={}, TT=[]; window.toast=m=>TT.push(m);
const want={}, who={}; for(const t of TRACKS)for(const v of trackView(t.id))if(v.state==='next')for(const k in v.u.mats||{}){want[k]=(want[k]||0)+v.u.mats[k];(who[k]||=[]).push(v.u.id+' '+v.u.mats[k]);}
const rs=RECIPES.filter(r=>Object.keys(r.in).length>1); o.alloys=rs.map(r=>r.id+': '+Object.keys(r.in).map(k=>`${k} has ${S.stock[k]||0} asks ${want[k]||0}`).join(', ')); o.who=[who.copper,who.tin];
hero.pos.set(8,groundAt(8,12,30),12); hero.grounded=true;
S.base.belts=['drill>stock','stock>smelter']; S.base.pots=[]; for(const [i,x,z] of [[1,12,2],[2,0,2],[3,15,8]]){S.base.pots.push({id:i,x,z,ry:0,r:rs[i-1]?rs[i-1].id:rs[0].id,n:0});S.base.belts.push('stock>pot'+i,'pot'+i+'>stock');} S.base.seq=3; run(1);
o.now=S.base.pots.map(p=>yard.potState(p).t);
// plenty in stock, then fifteen minutes with nothing coming in: where does each one stop?
for(const r of rs)for(const k in r.in)S.stock[k]=(want[k]||0)+60; const ST0={...S.stock}; S.base.belts=S.base.belts.filter(k=>k!=='drill>stock'); for(const p of S.base.pots)p.r=rs[0].id;
const step=n=>{for(let i=0;i<n;i++){state.t+=.05;for(const f of tick)f(state.t,.05);}}; const smelt0=S.smelt.length; ST.hopper=0; step(20*300);
o.stop=Object.keys(rs[0].in).map(k=>`${k}: from ${ST0[k]} to ${S.stock[k]}, asks ${want[k]||0}`); o.made=S.base.pots.map(p=>p.n); o.end=yard.potState(S.base.pots[0]).t;
const u=UPGRADES.find(u=>u.id==='g_scope1'); if(u) o.scope=[owned(u.id),trackView('project').map(v=>v.u.id+':'+v.state).slice(-5),Object.keys(u.mats).map(k=>k+' '+have(k)+'/'+u.mats[k])];
let t0=performance.now(); for(let i=0;i<400;i++){state.t+=1; yard.keep&&yard.keep("tin");} o.msLook=+((performance.now()-t0)/400).toFixed(3); o.errs=errs; return o;
