tap(0);run(.5);tap(0);run(3);S.settings.autoUnload=false;const rows=[],bad=[],U=id=>UPGRADES.find(u=>u.id===id);
const names=UPGRADES.filter(u=>!u.locked&&u.name.length>5).map(u=>u.name);
const heard=[];const t0=toast;toast=(t,m)=>{heard.push(String(t));return t0(t,m)};
const at=k=>{const n=nodes.find(n=>n.d.item===k&&nodeOpen(n)&&n.d.tier<=ST.pickTier&&n.alive);if(n){hero.pos.set(n.x+2,n.y+.3,n.z);hero.vel.set(0,0,0);hero.grounded=true}return !!n};
const home=()=>{hero.pos.set(main.x+3,groundAt(main.x+3,main.z+3,99),main.z+3);hero.vel.set(0,0,0)};
const look1=tag=>{state.t+=400;S.playtime+=2;heard.length=0;const p=hero.pos.clone();for(let i=0;i<150;i++){advance(1/60);hero.pos.copy(p);hero.vel.set(0,0,0)}S.playtime+=2;const g=QOL_SUGGEST();UI.hudKey='';UI.hud();const w=wayOn();
 const L={goal:$('goal').innerText.replace(/\s*\n\s*/g,' // ').replace(/ +/g,' '),box:$('base').innerText.replace(/\s+/g,' '),said:heard.filter(t=>/short of|low on|still needs|eye on/i.test(t))};UI.open('pause');const h=UI.build().head.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").split('\n').filter(l=>/^(To do|Great|Closest)/.test(l)).join(' ');L.todo=h;UI.close();
 for(const q of ['goal','todo'])for(const n of names)if(n!==w.u.name&&L[q].includes(n)&&!w.u.name.includes(n))bad.push(w.id+' '+q+' '+n);for(const t of L.said)for(const n of names)if(t.includes(n)&&n!==w.u.name)bad.push(w.id+' said '+t);
 const e=$('goal');if(e.offsetHeight>66||e.scrollWidth>e.clientWidth+1)bad.push(w.id+' tall '+e.offsetHeight+' '+L.goal);const s=e.querySelector('.qwhy span');if(s&&s.offsetWidth>e.clientWidth)bad.push('wide '+L.goal);
 rows.push(w.id+' ['+tag+' '+e.offsetWidth+'x'+e.offsetHeight+'] '+L.goal,'      todo: '+L.todo,...L.said.map(t=>'      said: '+t))};
const roads={skycoral:()=>S.ruin.e.spring=1,cogstone:()=>S.ruin.n.done=1,runeslate:()=>S.ruin.s.done=1,anchorlead:()=>S.ruin.d.done=1,sunglass:()=>S.ember.e.done=1,emery:()=>S.ember.w.done=1,pumice:()=>S.ember.s.done=1};
for(let n=0;n<40;n++){S.playtime+=2;let w=wayOn();if(!w||w.id===(window.STOP||''))break;
 const f=QOL_LOW()||{},k=Object.keys(f).find(k=>at(k));look1(k?'by '+k:'as is');
 if(w.road){roads[w.road]();continue}
 // dig what the step asks for, exactly
 for(let i=0;i<60;i++){S.playtime+=2;const l=QOL_LOW()||{};const ww=wayOn();if(QOL_CANMAKE(ww.u))break;S.coin=Math.max(S.coin,ww.u.coin||0);for(const k in l)if(l[k].why===ww.u.name)S.stock[k]=(S.stock[k]||0)+l[k].n}
 S.playtime+=2;w=wayOn();home();if(w.road)continue;look1('home, has it');
 const q=quickPlan(w.u);for(const k in w.u.mats){const r=RECIPES.find(r=>r.out===k);let lack=w.u.mats[k]-have(k);if(lack>0){const mk=(r,m)=>{for(const i in r.in){const need=r.in[i]*m,s=RECIPES.find(q=>q.out===i);if(have(i)<need&&s)mk(s,need-have(i));take(i,need)}S.stock[r.out]=(S.stock[r.out]||0)+m};mk(r,lack)}}
 S.coin=Math.max(S.coin,w.u.coin||0);const ok=craft(w.u);if(!ok){rows.push('CRAFT FAILED '+w.id+' '+missingFor(w.u));S.up[w.id]=1;computeStats()}}
return {bad,rows};
