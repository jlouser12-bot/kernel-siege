const errs=[];addEventListener('error',e=>errs.push(e.message));const cw=console.warn;console.warn=(...a)=>errs.push(a.join(' '));
setLevel(0,1);tap(0);run(.5);tap(0);run(3);S.clock=@CLK;for(const k in ITEMS)S.stock[k]=(S.stock[k]||0)+500;
document.getElementById('ui').style.visibility='hidden';
const b=stations.find(s=>s.id==='bench');const out={errs,sets:[]};
const SETS=@SETS;let q=0;
for(const ids of SETS){for(const i of ids){delete S.up[i]}computeStats();put(b.x-.2,b.z+1.2);hero.yaw=Math.PI;state.camYaw=@YAW;state.camPitch=.24;state.dist=@DIST;run(.8);S.clock=@CLK;
 UI.tab=1;UI.open('catalog');run(.3);for(const i of ids){const u=UPGRADES.find(u=>u.id===i);const n=u.needs,na=u.needsAll;const r=craft(u);if(!r){S.up[i]=1;computeStats();madeit.list.push(u)}}UI.close();
 let n=0;const T=@T;for(const at of T){while(n<at*60){advance(1/60);n++}renderFrame();out.li=(out.li||"")+" "+hero.light.intensity.toFixed(2)+"/"+U.uNight.value.toFixed(2)+"/"+P.uExp.value.toFixed(2);await shotRaw('@N_'+q+'_'+T.indexOf(at))}
 out.sets.push([ids[0],madeit.log.last,madeit.moment&&+madeit.moment.k.toFixed(2)]);while(madeit.on&&n<400){advance(1/60);n++}out.sets[q].push(+(n/60).toFixed(2));q++}
return out;
