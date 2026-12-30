// facts about the state: owned set, stats, catalog. Same script off and on.
tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const R={}; R.up=Object.keys(S.up).filter(k=>S.up[k]).sort().join(); R.st=JSON.stringify(ST); R.n=UPGRADES.length; R.ids=UPGRADES.map(u=>u.id);
const mats={}; for(const u of UPGRADES) if(!S.up[u.id]) for(const k in u.mats) mats[k]=(mats[k]||0)+u.mats[k]; R.mats=mats; R.left=UPGRADES.filter(u=>!S.up[u.id]).length;
R.bad=UPGRADES.filter(u=>{const n=[].concat(u.needsAll||[],u.needs||[]);return n.some(i=>!S.up[i]&&!UPGRADES.find(x=>x.id===i))}).map(u=>u.id+':'+u.needs+'/'+(u.needsAll||''));
R.coin=UPGRADES.reduce((a,u)=>a+(S.up[u.id]?0:u.coin||0),0); R.folds=S.folds||null; run(5); R.keys=Object.keys(S).sort().join();
return R;
