const errs=[];addEventListener('error',e=>errs.push(e.message));tap(0);run(.5);tap(0);run(2);setLevel(0,1);document.getElementById('title').style.display='none';
const o={},pr=()=>[renderer.info.programs.length,renderer.info.memory.geometries];const names=()=>renderer.info.programs.map(p=>p.cacheKey.slice(0,60));
let fr=0;const tick1=()=>{run(1/60);if(fr++%3===0)renderFrame();};
for(let i=0;i<6;i++)tick1();o.load=pr();o.log=[];
const seen=new Set();let last=pr();const rec=l=>{const p=pr();if(p[0]!==last[0]||p[1]!==last[1])o.log.push([l,p[0]-last[0],p[1]-last[1]]);last=p;};
for(const ty of ['stone']){const n=nodes.filter(q=>q.alive&&q.isle==='main'&&(ty==='crystal'?q.d.crystal:q.type.startsWith(ty))).sort((a,b)=>Math.hypot(a.x-hero.pos.x,a.z-hero.pos.z)-Math.hypot(b.x-hero.pos.x,b.z-hero.pos.z))[0]||nodes.find(q=>q.alive&&(ty==='crystal'?q.d.crystal:q.type.startsWith(ty))&&q.d.tier<=ST.pickTier);if(!n){o.log.push('no '+ty);continue;}
hero.pos.set(n.x+1.6,n.y+.1,n.z);hero.vel.set(0,0,0);hero.grounded=true;for(let i=0;i<75;i++){tick1();rec(ty+' walk '+i);}
let k=0,t0=0;while(n.alive&&k++<40){hitNode(n,3);rec(ty+' hit'+k+' call');for(let i=0;i<6;i++){tick1();rec(ty+(n.alive?' after hit':' after break')+k+'.'+i);}}
let f=0;while(minefeel.on&&f<150&&scene.children.some(q=>q.isMesh&&q.visible&&/minefeel/.test(q.material.customProgramCacheKey?.()||'')&&q.scale.x>.05)){tick1();rec(ty+' fall');f++;}o['clear_'+ty]=+(f/60+.2).toFixed(2);}
o.errs=errs;return o;
