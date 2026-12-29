const vm=require('vm'),fs=require('fs');const src=fs.readFileSync('/home/claude/game/data.js','utf8')+';globalThis.D={ITEMS,NODE_TYPES,NODES,RECIPES,UPGRADES,TRACKS,BASE_STATS,SLOT_COSTS};';
vm.runInThisContext(src);const {ITEMS,NODE_TYPES,NODES,RECIPES,UPGRADES,BASE_STATS}=D;
function run(startUp){
 const up={...startUp};let t=0,ST;const stock={};const ready={};NODES.forEach((n,i)=>ready[i]=0);
 const stats=()=>{ST={...BASE_STATS};for(const u of UPGRADES)if(up[u.id]&&!u.gadget)Object.assign(ST,u.fx);for(const u of UPGRADES)if(up[u.id]&&u.gadget)Object.assign(ST,u.fx);};stats();
 const access=isle=>isle==='main'||(isle==='east'&&(ST.bridge||ST.glide))||(isle==='spire'&&(ST.zip||ST.glide>=1||ST.jump>1))||(isle==='reef1'&&ST.lift)||(isle==='reef2'&&ST.cable2)||(isle==='reef3'&&ST.cable3);
 const have=k=>stock[k]||0;const log=[];let last=0;
 const raw=k=>{ // express need in raw terms recursively: returns true if we could smelt toward k
   const r=RECIPES.find(r=>r.out===k);return r;};
 function smeltAll(need){ // smelt toward needed bars, costs time/smeltSpeed/slots
   let did=true;while(did){did=false;for(const k in need){const r=RECIPES.find(r=>r.out===k);if(!r||have(k)>=need[k])continue;if(r.needs&&!ST[r.needs])continue;
     for(const i in r.in){const r2=RECIPES.find(q=>q.out===i);if(r2&&have(i)<r.in[i]&&Object.entries(r2.in).every(([a,n])=>have(a)>=n)&&(!r2.needs||ST[r2.needs])){for(const a in r2.in)stock[a]-=r2.in[a];stock[i]=have(i)+1;t+=r2.time/ST.smeltSpeed/ST.smeltSlots*.3;did=true;}}
     if(Object.entries(r.in).every(([a,n])=>have(a)>=n)){for(const a in r.in)stock[a]-=r.in[a];stock[k]=have(k)+1;t+=r.time/ST.smeltSpeed/ST.smeltSlots*.3;did=true;}}}}
 const next=()=>{const c=[];for(const tr of D.TRACKS){const u=UPGRADES.filter(u=>u.track===tr.id).find(u=>!up[u.id]);if(u&&!u.locked&&(!u.needs||up[u.needs]))c.push(u);}return c;};
 const rawNeed=(u)=>{const need={};const add=(k,n)=>{const r=RECIPES.find(r=>r.out===k);if(r)for(const i in r.in)add(i,n*r.in[i]);else need[k]=(need[k]||0)+n;};for(const k in u.mats||{})add(k,Math.max(0,u.mats[k]-have(k)));return need;};
 let guard=0;
 while(guard++<4000){
  const c=next();if(!c.length)break;
  // craft anything affordable
  let crafted=false;for(const u of c){smeltAll(u.mats||{});if(Object.entries(u.mats||{}).every(([k,n])=>have(k)>=n)&&(stock.coin||0)>=(u.coin||0)){for(const k in u.mats)stock[k]-=u.mats[k];stock.coin=(stock.coin||0)-(u.coin||0);up[u.id]=1;stats();log.push([Math.round(t/60),Math.round((t-last)/60),u.id]);last=t;crafted=true;break;}}
  if(crafted)continue;
  // target = cheapest by raw need among those whose raw items are reachable
  const item2type={};for(const k in NODE_TYPES)item2type[NODE_TYPES[k].item]=k;
  const feas=c.map(u=>({u,need:rawNeed(u)})).filter(({u,need})=>Object.keys(need).every(k=>{const ty=item2type[k];return ty&&NODE_TYPES[ty].tier<=ST.pickTier&&NODES.some(n=>n[0]===ty&&access(n[1]));}));
  if(!feas.length){ // only coin lacking? sell relic/dig
    const coinU=c.find(u=>u.coin);if(coinU){ // dig relics
      let got=false;NODES.forEach((n,i)=>{if(n[0]==='dig'&&access(n[1])&&ready[i]<=t){ready[i]=t+1100*ST.regrow;stock.coin=(stock.coin||0)+90;t+=25;got=true;}});if(!got){t+=60;stock.coin=(stock.coin||0)+20;}continue;}
    log.push(['STUCK',c.map(u=>u.id+':'+JSON.stringify(rawNeed(u))).join(' ')]);break;}
  feas.sort((a,b)=>Object.values(a.need).reduce((x,y)=>x+y,0)-Object.values(b.need).reduce((x,y)=>x+y,0));
  let best=-1,k,ty;for(const f of feas){for(const kk in f.need){if(f.need[kk]<=0)continue;const tt=item2type[kk];NODES.forEach((n,i)=>{if(best<0&&n[0]===tt&&access(n[1])&&ready[i]<=t){best=i;k=kk;ty=tt;}});if(best>=0)break;}if(best>=0)break;}
  if(best<0){let e=Infinity;for(const f of feas)for(const kk in f.need){if(f.need[kk]<=0)continue;const tt=item2type[kk];NODES.forEach((n,i)=>{if(n[0]===tt&&access(n[1]))e=Math.min(e,ready[i]);});}if(e===Infinity){log.push(['STUCK2',feas.map(f=>f.u.id+JSON.stringify(f.need)+JSON.stringify(f.u.mats)).join(' '),JSON.stringify(stock)]);break;}log.wait=(log.wait||0)+(e-t);t=e;continue;}
  const d=NODE_TYPES[ty];const drops=d.drops+(d.crystal||d.dig?0:ST.extraDrop);t+=Math.ceil(d.hp/ST.pickPower)*ST.swing+ (NODES[best][1]==='main'?10:16)/ST.speed + drops*3; // travel + haul share
  stock[k]=have(k)+drops;ready[best]=t+d.regrow*ST.regrow;
 }
 return {log,total:Math.round(t/60),wait:Math.round((log.wait||0)/60)};
}
for(const [name,s] of [['fresh',{}],['josh',{f_spring:1,p_pack1:1,t_pick1:1,w_smelter:1}]]){const r=run(s);console.log(name,'total min',r.total,'waiting on regrow',r.wait,'upgrades',r.log.length);console.log(r.log.map(l=>l.join('/')).join('  '));}
