// calm messages test: 10 minutes of random play on the save, virtual clock; counts the most boxes on screen at once
const TAG='@TAG@', MIN=+'@MIN@'||10, errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200))); const ce=console.error; console.error=(...a)=>{errs.push('ce '+String(a[0]).slice(0,160)); ce(...a)};
let V=performance.now(), q=[], qi=1; performance.now=()=>V; window.setTimeout=(f,ms=0,...a)=>{q.push({id:qi,at:V+ms,f:()=>f(...a)});return qi++}; window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)}; window.requestAnimationFrame=f=>setTimeout(f,16);
const FPS=20; let maxUp=0, maxAt='', shots=0, samples=0, over1=0, tall=[], wide=0; const seenTall=new Set();
const vis=()=>[...document.querySelectorAll('#qtoasts > div')].filter(e=>!e.gone&&e.classList.contains('on'));
const check=async()=>{const v=vis();samples++;if(v.length>1)over1++;for(const e of v){const sp=e.querySelector('span');let lines;if(sp){lines=new Set([...sp.getClientRects()].map(r=>Math.round(r.top))).size}else{const lh=parseFloat(getComputedStyle(e).lineHeight)||1;lines=Math.round((e.clientHeight-parseFloat(getComputedStyle(e).paddingTop)*2)/lh)}if(lines>2&&!seenTall.has(e.textContent)){seenTall.add(e.textContent);tall.push(lines+' lines: '+e.textContent.slice(0,150))}wide=Math.max(wide,e.getBoundingClientRect().width/innerWidth)}
  if(v.length>maxUp){maxUp=v.length;maxAt=Math.round(S.playtime-t0p)+'s: '+v.map(e=>e.textContent.slice(0,60)).join(' | ');if(shots<6){shots++;await shot(TAG+'-max'+v.length)}}};
const go=async(s,f)=>{for(let i=0;i<s*FPS;i++){V+=1000/FPS;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>{try{x.f()}catch(e){errs.push('t '+e.message)}})}f&&f(i);advance(1/FPS);if(i%4===0)await check()}};
setLevel(0,1); const t0p=S.playtime, log=[], tb=toast; toast=(x,ms)=>{log.push(Math.round(S.playtime-t0p)+' '+String(x));return tb(x,ms)};
B(0,1);await go(.1);B(0,0);await go(.5);B(0,1);await go(.1);B(0,0);await go(4);if(state.panel)UI.close();
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const been=Object.keys(ISLES).filter(id=>nodes.some(n=>n.isle===id&&n.alive&&nodeOpen(n)));
const spots=['main',...been.filter((_,i)=>i%Math.max(1,Math.floor(been.length/14))===0)].slice(0,15);
const end=t0p+MIN*60; let round=0;
while(S.playtime<end){const id=spots[round++%spots.length],isl=ISLES[id];
  const ns=nodes.filter(n=>n.isle===id&&n.alive&&nodeOpen(n)); const n0=ns[Math.floor(rnd()*ns.length)];
  if(n0){const x=n0.x+2,z=n0.z+2,g=groundAt(x,z,n0.y+4);hero.pos.set(x,(g>-1000?g:n0.y)+.3,z)}else hero.pos.set(isl.x,isl.at(isl.x,isl.z)+1,isl.z);hero.vel.set(0,0,0);look.copy(hero.pos);
  for(let i=0;i<24&&S.playtime<end;i++){pad.axes=[rnd()*2-1,rnd()*2-1,rnd()*2-1,rnd()*.6-.3];for(const b of [0,2,4,7])B(b,rnd()<.25?1:0);if(rnd()<.05){B(3,1);await go(.1);B(3,0)}await go(1.5);if(state.panel&&rnd()<.7){B(rnd()<.5?0:1,1);await go(.1);B(0,0);B(1,0);await go(.1);if(state.panel)UI.close()}}}
for(const b of [0,2,3,4,7,11])B(b,0);pad.axes=[0,0,0,0];if(state.panel)UI.close();await go(40);
const o={TAG,mins:Math.round((S.playtime-t0p)/60),maxUp,maxAt,shareOver1:+(over1/samples).toFixed(3),widest:+wide.toFixed(3),messages:log.length,kinds:new Set(log.map(l=>l.replace(/^\d+ /,''))).size,tall,left:vis().length,waiting:window.QOL_MSG?QOL_MSG.waiting():null,errs:[...new Set(errs)].slice(0,8)};
o.log=log.slice(0,+'@LOG@'||0);return o;
