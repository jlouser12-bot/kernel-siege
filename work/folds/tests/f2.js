// buys everything there is from his save, in catalog order, only with ore that can be reached. RND=1 in the name order is shuffled by seed.
const errs=[];addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));tap(0);run(.5);tap(0);run(1);const o={buys:{},stuck:[]};
let seed=window.SEED||0;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
S.road5.l.loom=1;S.road5.w.jaw=1;run(.5);S.coin=1e7;S.equip=S.equip||[];
const src=k=>nodes.some(n=>(n.d.item||n.type)===k&&nodeOpen(n)&&n.d.tier<=ST.pickTier),isN=k=>nodes.some(n=>(n.d.item||n.type)===k);
let cache={};const can=k=>{if(k in cache)return cache[k];const r=RECIPES.find(q=>q.out===k);return cache[k]=r?Object.keys(r.in).every(can):isN(k)?src(k):true;};
const roads=[['ruin','e','spring',()=>L6.open()],['ruin','n','done',()=>ST.cable10],['ruin','s','done',()=>L6.open()],['ruin','d','done',()=>L6.open()],['ember','w','done',()=>L7.open()],['ember','e','done',()=>ST.cable12],['ember','s','done',()=>L7.open()]];
const sky=()=>ST.cable13?8:ST.cable11?7:ST.cable9?6:5;const mats={};
const give1=u=>{for(const k in u.mats||{}){S.stock[k]=Math.max(S.stock[k]||0,u.mats[k]);}};
let go=true,g=0,last=0;while(go&&g++<260){go=false;cache={};
 for(const[b,k,f,op]of roads)if(op()&&!S[b][k][f]){S[b][k][f]=1;computeStats();run(.1);go=true;}
 let L=UPGRADES.filter(u=>!S.up[u.id]&&!u.locked&&!blockerOf(u)&&Object.keys(u.mats||{}).every(can));if(seed)L.sort(()=>rnd()-.5);
 const u=L[0];if(u){give1(u);const s=sky(),m=Object.assign({},u.mats),before=Object.keys(S.up).length;const ok=craft(u);if(!S.up[u.id]){o.stuck.push('craft refused '+u.id+' '+JSON.stringify(missingFor(u)));break;}(o.buys[s]=o.buys[s]||[]).push(u.id);const M=mats[s]=mats[s]||{};for(const k in m)M[k]=(M[k]||0)+m[k];go=true;run(.05);
  for(const t of TRACKS)trackView(t.id);if(g%12===0){try{UI.open('catalog');run(.1);UI.close();}catch(e){errs.push('ui '+e.message)}}}}
o.left=UPGRADES.filter(u=>!S.up[u.id]).map(u=>u.id+'<'+u.needs+(u.locked?' locked':''));o.n=Object.fromEntries(Object.entries(o.buys).map(([k,v])=>[k,v.length]));
const raw={};for(const s in mats)raw[s]=Object.values(mats[s]).reduce((a,b)=>a+b,0);o.pieces=raw;o.tot=Object.values(mats).reduce((a,m)=>{for(const k in m)a[k]=(a[k]||0)+m[k];return a},{});
const q=Object.assign({},ST);o.st=q;o.up=Object.keys(S.up).filter(k=>S.up[k]).sort().join();o.errs=errs;o.folds=S.folds;return o;
