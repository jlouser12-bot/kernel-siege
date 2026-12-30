const PLAN='@PLAN@', errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
let V=performance.now(), q=[], qi=1; performance.now=()=>V; window.setTimeout=(f,ms=0,...a)=>{q.push({id:qi,at:V+ms,f:()=>f(...a)});return qi++}; window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)}; 
const FPS=20, go=(s,f)=>{for(let i=0;i<s*FPS;i++){V+=1000/FPS;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>x.f())}f&&f(i);advance(1/FPS)}};
const T=()=>Math.round(S.playtime-t0p), log=[], tb=toast; const t0p=S.playtime;
toast=(x,ms=2400)=>{log.push({t:T(),x:String(x),d:Math.round(Math.max(ms,1800+String(x).length*45)/1000),up:[...document.querySelectorAll('#qtoasts div')].filter(e=>!e.gone).length,panel:state.panel||'',isle:firstHour?firstHour.isle():''});return tb(x,ms)};
const acts=[]; const note=x=>acts.push(T()+' '+x);
const T2=i=>{B(i,1);go(.1);B(i,0);go(.1)};
const goTo=(id,lx=0,lz=0)=>{const I=ISLES[id];let p=null;for(let r=0;r<I.R&&!p;r+=1)for(let a=0;a<6.28;a+=.5){const x=I.x+lx+Math.cos(a)*r,z=I.z+lz+Math.sin(a)*r,g=I.at(x,z);if(g>-1000&&!colliders.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+.8&&c.y1>g&&(c.y0||0)<g+2)){p=[x,g,z];break}}hero.pos.set(...p);hero.vel.set(0,0,0);hero.grounded=true;look.copy(hero.pos);note('at '+id);go(1)};
/* work: walk about, break the nearest rocks with RT, stand, for s seconds */
const work=s=>{const end=S.playtime+s;let n=0;while(S.playtime<end){const id=firstHour?firstHour.isle():'';const r=nodes.filter(k=>k.alive&&k.isle===(id||'main')&&nodeOpen(k)&&!k.d.dig).sort((a,b)=>Math.hypot(a.x-hero.pos.x,a.z-hero.pos.z)-Math.hypot(b.x-hero.pos.x,b.z-hero.pos.z))[n%3];
  if(r){const d=Math.hypot(hero.pos.x-r.x,hero.pos.z-r.z)||1,x=r.x+(hero.pos.x-r.x)/d*(r.r+.9),z=r.z+(hero.pos.z-r.z)/d*(r.r+.9),g=groundAt(x,z,r.y+3);if(g>-1000){hero.pos.set(x,g,z);hero.yaw=Math.atan2(r.x-x,r.z-z);state.camYaw=hero.yaw+Math.PI;hero.grounded=true}B(7,1);go(8);B(7,0)}
  pad.axes[0]=n%2?.6:-.6;go(.5);pad.axes[0]=0;go(4);n++; if(packRoom()<=5){for(const k in S.pack){give(S.stock,k,S.pack[k]);delete S.pack[k]}}}};
const look2=(tab,s=4)=>{put(6,-1.2);go(1);UI.tab=TRACKS.findIndex(t=>t.id===tab);UI.open('catalog');note('looks at '+tab);go(s);UI.close();go(1)};
T2(0);go(.5);if(state.panel)UI.close();
const said=()=>S.firsthour?S.firsthour.said:null;
if(PLAN==='likely'){go(20);work(130);look2('tools');work(120);look2('project');look2('project');work(60);look2('project');work(60);
 for(const [i,s] of [['reef1',90],['reef2',60],['belt1',90],['crest1',150],['crest2',120],['frost1',200],['frost4',120],['frostl4t',100],['frostl5',200]]){goTo(i);work(s)} goTo('main',6,8);work(240);look2('project');work(400);goTo('reef1');work(200);goTo('frost2');work(300);goTo('main',6,8);work(600)}
if(PLAN==='away'){goTo('reef1');work(100);goTo('frost1');work(240);goTo('crest1');work(400);goTo('frostl3');work(300);goTo('belt1');work(600);goTo('main',6,8);work(30);look2('project');work(500);look2('project');goTo('crest2');work(500);goTo('frost5');work(400);goTo('reef3');work(300)}
if(PLAN==='menus'){look2('project',30);look2('project',30);UI.open('pack');go(60);UI.close();look2('project',240);UI.open('map');go(200);UI.close();look2('project',60);put(6,-1.2);go(700);look2('tools',60);goTo('frost1');for(let i=0;i<8;i++){UI.open('pack');go(20);UI.close();go(8)}goTo('frost4');go(300);goTo('reef2');go(400);goTo('main',6,8);go(600)}
if(PLAN==='home'){put(6,-1.2);go(3000)}
const mine=log.filter(l=>/^New for the yard|^New under Great|^The Lightway is|^Every mirror|^A drill of your own/.test(l.x)), sk=log.filter(l=>/started practising|flicked a stone|leans into the new/.test(l.x)), intro=[...mine,...sk].sort((a,b)=>a.t-b.t);
const o={PLAN,mins:Math.round(T()/60),intro:intro.map(l=>`${(l.t/60).toFixed(1)} min [${l.panel||l.isle}] up=${l.up} (${l.d}s) ${l.x}`)};
o.bad=[];intro.forEach((l,i)=>{if(i&&l.t-intro[i-1].t<299)o.bad.push('gap '+(l.t-intro[i-1].t));if(mine.includes(l)&&l.up)o.bad.push('over another: '+l.x)});if(new Set(mine.map(l=>l.x.slice(0,14))).size!==mine.length)o.bad.push('repeat');if(log.some(l=>/You have moved on from this sky/.test(l.x)))o.bad.push('old outpost line');
o.during=mine.flatMap(m=>log.filter(l=>l!==m&&l.t>=m.t&&l.t<m.t+m.d).map(l=>`${l.t} ${l.x.slice(0,90)}`)); o.others=log.filter(l=>!intro.includes(l)).map(l=>`${l.t} ${l.x.slice(0,70)}`);o.nOthers=o.others.length;o.others=[...new Set(o.others.map(x=>x.replace(/^\d+ /,'')))].slice(0,30);
o.acts=acts;o.said=said();o.err=firstHour&&firstHour.err;o.errs=errs;return o;
