const PLAN='@PLAN@', errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
let V=performance.now(), q=[], qi=1; performance.now=()=>V; window.setTimeout=(f,ms=0,...a)=>{q.push({id:qi,at:V+ms,f:()=>f(...a)});return qi++}; window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)}; 
const FPS=20, go=(s,f)=>{for(let i=0;i<s*FPS;i++){V+=1000/FPS;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>x.f())}f&&f(i);advance(1/FPS)}};
const T=()=>Math.round(S.playtime-t0p), log=[], tb=toast; const t0p=S.playtime;
toast=(x,ms=2400)=>{log.push({t:T(),x:String(x),d:Math.round(Math.max(ms,1800+String(x).length*45)/1000),up:[...document.querySelectorAll('#qtoasts div')].filter(e=>!e.gone).length,panel:state.panel||'',isle:firstHour?firstHour.isle():''});return tb(x,ms)};
const acts=[]; const note=x=>acts.push(T()+' '+x);
const T2=i=>{B(i,1);go(.1);B(i,0);go(.1)};
const goTo=(id,lx=0,lz=0)=>{const I=ISLES[id];let p=null;for(let r=0;r<I.R&&!p;r+=1)for(let a=0;a<6.28;a+=.5){const x=I.x+lx+Math.cos(a)*r,z=I.z+lz+Math.sin(a)*r,g=I.at(x,z);if(g>-1000&&!colliders.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+.8&&c.y1>g&&(c.y0||0)<g+2)){p=[x,g,z];break}}hero.pos.set(...p);hero.vel.set(0,0,0);hero.grounded=true;safe.copy(hero.pos);look.copy(hero.pos);note('at '+id);go(1)};
/* work: walk about, break the nearest rocks with RT, stand, for s seconds */
const work=s=>{const end=S.playtime+s;let n=0;while(S.playtime<end){const id=firstHour?firstHour.isle():'';const r=nodes.filter(k=>k.alive&&k.isle===(id||'main')&&nodeOpen(k)&&!k.d.dig).sort((a,b)=>Math.hypot(a.x-hero.pos.x,a.z-hero.pos.z)-Math.hypot(b.x-hero.pos.x,b.z-hero.pos.z))[n%3];
  if(r){const d=Math.hypot(hero.pos.x-r.x,hero.pos.z-r.z)||1,x=r.x+(hero.pos.x-r.x)/d*(r.r+.9),z=r.z+(hero.pos.z-r.z)/d*(r.r+.9),g=groundAt(x,z,r.y+3);if(g>-1000){hero.pos.set(x,g,z);hero.yaw=Math.atan2(r.x-x,r.z-z);state.camYaw=hero.yaw+Math.PI;hero.grounded=true}B(7,1);go(8);B(7,0)}
  pad.axes[0]=n%2?.6:-.6;go(.5);pad.axes[0]=0;go(4);n++; if(packRoom()<=5){for(const k in S.pack){give(S.stock,k,S.pack[k]);delete S.pack[k]}}}};
const look2=(tab,s=4)=>{put(6,-1.2);go(1);UI.tab=TRACKS.findIndex(t=>t.id===tab);UI.open('catalog');note('looks at '+tab);go(s);UI.close();go(1)};
T2(0);go(.5);if(state.panel)UI.close();
const said=()=>S.firsthour?S.firsthour.said:null;

const R={},feed=()=>{if(S.griffin)S.griffin.fedAt=S.playtime+400};
const until=(re,max)=>{const n=log.length;for(let i=0;i<max;i++){go(1);feed();const l=log.slice(n).find(l=>re.test(l.x));if(l)return l}return null};
put(3,6);feed();
R.pot=!!until(/pot furnace/,130);UI.open('pack');go(.5);R.potRow=UI.rows.map(r=>r.html).filter(h=>/pot furnace/.test(h));UI.close();
const steel=RECIPES.find(r=>r.id==='steel');for(let i=0;i<4;i++)queueSmelt(steel);go(40);S.pack.steel||0;R.steel=have('steel');give(S.stock,'steel',0);
for(const [x,z,y] of [[3,6,0],[-4,6,1],[0,12,2],[8,8,3],[-8,2,0],[14,10,1],[-10,10,2]]){if(S.stats.pots)break;put(main.x+x,main.z+z);hero.yaw=y;go(1);yard.setPot()} R.pots=S.stats.pots;
if(S.base.pots[0]){const P=S.base.pots[0],stand=(x,z,r)=>{for(let a=0;a<6.28;a+=.3){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(groundAt(X,Z,main.y+8)>-1000&&!colliders.some(c=>Math.hypot(c.x-X,c.z-Z)<c.r+.35)){put(X,Z);return}}};
 for(const o of [['stock','pot'],['pot','stock']]){go(.5);yard.begin();for(const e of o){e==='stock'?stand(3.2,-5.6,2.2):stand(P.x,P.z,2);go(.3);yard.pick()}} R.belts=yard.belts();R.state=yard.potState(P).s;P.r=''}
put(3,6);R.skye=until(/started practising/,400);R.skye=R.skye&&R.skye.t;
go(300);feed();put(6,-1.2);UI.tab=TRACKS.findIndex(t=>t.id==='project');UI.open('catalog');go(3);UI.close();give(S.stock,'copper',80);R.scope=(until(/observatory/,330)||{}).t;UI.close();
{const u=UPGRADES.find(x=>x.id==='g_scope1'),w={};for(const t of TRACKS)for(const v of trackView(t.id))if(v.state==='next')for(const k in v.u.mats||{})w[k]=(w[k]||0)+v.u.mats[k];for(const k in ITEMS){const n=have(k)-(w[k]||0);if(S.coin<5000&&n>0)sell(k,n)}R.coin=S.coin;R.miss=missingFor(u);R.made=craft(u);R.scopeStat=ST.scope}
goTo('reef1');R.out=(until(/drill of your own/,330)||{}).t;{const r=nodes.filter(k=>k.alive&&k.isle==='reef1'&&k.type==='iron');for(const n of r){for(let a=0;a<6.28&&!S.stats.outposts;a+=.8){put(n.x+Math.cos(a)*(n.r+1.6),n.z+Math.sin(a)*(n.r+1.6));hero.pos.y=groundAt(hero.pos.x,hero.pos.z,n.y+3);hero.yaw=a;go(.3);if(!R.outRow){UI.open('pack');go(.2);R.outRow=UI.rows.map(x=>x.html).find(h=>/outpost drill/.test(h));UI.close()}outposts.set()}if(S.stats.outposts)break}R.outposts=S.stats.outposts}
goTo('frost1');go(100);R.why=firstHour.why;R.light=(until(/Lightway is/,330)||{}).t;{const st=stations.find(s=>s.id==='mir_n5');hero.pos.set(st.x+1.3,st.y,st.z);go(.2);st.use();const L=frostRoad.L,m=L.mirrors[4];for(let i=0;i<12&&L.facing(m)!==m.targets[0];i++)st.use();R.n5=[L.isOn(m),L.facing(m)===m.targets[0]]}
const n0=log.length;go(120);R.saved=JSON.stringify(S.firsthour);
const mine=log.filter(l=>/^New for the yard|^New under Great|^The Lightway is|^Every mirror|^A drill of your own/.test(l.x)), sk=log.filter(l=>/started practising|flicked a stone|leans into the new/.test(l.x)), intro=[...mine,...sk].sort((a,b)=>a.t-b.t);
const o={PLAN,mins:Math.round(T()/60),intro:intro.map(l=>`${(l.t/60).toFixed(1)} min [${l.panel||l.isle}] up=${l.up} (${l.d}s) ${l.x}`)};
o.bad=[];intro.forEach((l,i)=>{if(i&&l.t-intro[i-1].t<299)o.bad.push('gap '+(l.t-intro[i-1].t));if(mine.includes(l)&&l.up)o.bad.push('over another: '+l.x)});if(new Set(mine.map(l=>l.x.slice(0,14))).size!==mine.length)o.bad.push('repeat');if(log.some(l=>/You have moved on from this sky/.test(l.x)))o.bad.push('old outpost line');
o.during=mine.flatMap(m=>log.filter(l=>l!==m&&l.t>=m.t&&l.t<m.t+m.d).map(l=>`${l.t} ${l.x.slice(0,90)}`)); o.others=log.filter(l=>!intro.includes(l)).map(l=>`${l.t} ${l.x.slice(0,70)}`);o.nOthers=o.others.length;o.others=[...new Set(o.others.map(x=>x.replace(/^\d+ /,'')))].slice(0,30);
o.acts=acts;o.said=said();o.err=firstHour&&firstHour.err;o.errs=errs;o.R=R;return o;
