// lose the picture at a set of places, frozen, and compare the pixels before and after.  STATES=a,b  KILL=1 = the graphics process really dies (one state per browser)
module.exports=async({p,procs,fs})=>{
const want=(process.env.STATES||'').split(',').filter(Boolean),KILL=process.env.KILL,LV=+(process.env.LV||0);
await p.evaluate(LV=>{state.freeze=true;setLevel(LV,.6);state.auto=false;tap(0);run(.5);tap(0);run(3);
 window.AT_=(k,dx,dz,yaw,c,o={})=>{const I=ISLES[k]||Object.values(ISLES).find(i=>i.id===k),x=(I.x??I.pos[0])+dx,z=(I.z??I.pos[2])+dz,y=I.y??I.pos[1];S.clock=c;hero.pos.set(x,0,z);hero.pos.y=(o.air?y+o.air:groundAt(x,z,y+14)+.02);hero.vel.set(0,0,0);hero.grounded=!o.air;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=o.p??.25;run(o.air?.2:2);if(o.air){B(0,1);run(.1);B(0,0);run(.1);B(0,1);pad.axes[1]=-1;run(1.6)}state.camYaw=yaw;run(.8);S.clock=c;};
 window.STT={home:()=>AT_('main',4,6,.6,.3),homenight:()=>AT_('main',-4,8,3.4,.85),pond:()=>AT_('main',-10,-6,1.6,.45),hoist:()=>AT_('frost1',3,3,2.2,.35),snownight:()=>AT_('frost3',0,2,.4,.85),storm:()=>AT_('belt1',0,2,1.2,.4),glide:()=>AT_('crest1',0,0,1.9,.4,{air:16}),dusk:()=>AT_('reef2',0,2,2.6,.68),crest:()=>AT_('crest3',0,3,4.2,.3),
 ruin:()=>AT_('ruin13',0,3,1.2,.4),shoal:()=>AT_('shoal2',0,3,1.2,.4),ember:()=>AT_('ember12',0,3,1.2,.8),quiet:()=>AT_('quiet1',0,8,.3,.3),far:()=>AT_('far1',0,6,1.2,.4),
 line:()=>{const c=cables.find(q=>q.group.visible&&q.A.distanceTo(q.B)>90);hero.pos.set(c.A.x,groundAt(c.A.x,c.A.z,c.A.y+1)+.1,c.A.z);hero.vel.set(0,0,0);hero.grounded=true;run(.5);tap(2);run(1.6);window.NOTE_='zip '+!!state.zip;},
 ride:()=>{Object.assign(S.griffin,{stage:3,first:1,stay:0});AT_('main',3,20,.6,.3);for(let k=0;k<12&&!state.ride;k++){tap(14);run(1.5);}run(1);window.NOTE_='ride '+!!state.ride;},
heap:()=>{AT_('main',4,6,.6,.3);for(let i=0;i<30;i++)spawnChunk(['stone','iron_ore','prism'][i%3],hero.pos.x+(i%6-2.5)*.8,hero.pos.y+1.5,hero.pos.z-4-(i/6|0)*.8,null);S.pack={stone:999};run(4);window.NOTE_='lying '+chunks.filter(c=>c.rest).length+' joined '+loosePool.n;},
 map:()=>{AT_('main',4,6,.6,.3);UI.open('map');run(1);window.NOTE_='panel '+state.panel;},
 pack:()=>{AT_('main',4,6,.6,.3);UI.open('pack');run(1);window.NOTE_='panel '+state.panel;},
 bench:()=>{AT_('main',4,6,.6,.3);const w=typeof UI!=='undefined'&&UI.open('bench');run(.5)},mine:()=>{AT_('main',4,6,.6,.3);B(7,1);run(1);B(7,0)}};
 window.grab=()=>{for(let i=0;i<4;i++)renderFrame();const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);const u=(QuickBack.live||canvas).toDataURL('image/png');return{w,h,a,u,r:{...renderer.info.render},m:{...renderer.info.memory},pr:renderer.info.programs.length}};
 window.cmp=(A,B)=>{let n=0,mx=0,s=0,x0=1e9,x1=0,y0=1e9,y1=0;for(let i=0;i<A.a.length;i+=4){const d=Math.max(Math.abs(A.a[i]-B.a[i]),Math.abs(A.a[i+1]-B.a[i+1]),Math.abs(A.a[i+2]-B.a[i+2]));s+=d;if(d>mx)mx=d;if(d>12){n++;const q=i/4,x=q%A.w,y=A.h-1-(q/A.w|0);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return{pct:+(n/(A.w*A.h)*100).toFixed(3),max:mx,avg:+(s/(A.w*A.h)).toFixed(3),box:n?[x0,y0,x1,y1]:0}};
},LV);
p.on('console',m=>{if(m.type()==='warning'&&!/GPU stall|swiftshader|fallback/i.test(m.text()))console.log('  warn',m.text().slice(0,200))});
const sv=(n,u)=>fs.writeFileSync((process.env.OUT||'./out/')+n+'.png',Buffer.from(u.split(',')[1],'base64'));
const all=await p.evaluate(()=>Object.keys(STT));
for(const s of want.length?want:all){
 const base=await p.evaluate(s=>{STT[s]();window.A0=grab();window.A1=grab();return{noise:cmp(A0,A1),r:[A1.r.calls,A1.r.triangles],m:A1.m,pr:A1.pr,u:A1.u,pos:hero.pos.toArray().map(Math.round)}},s);sv(s+'_a',base.u);delete base.u;console.log(s,JSON.stringify(base),await p.evaluate(()=>window.NOTE_||''));
 for(let k=1;k<=(KILL?1:3);k++){
  if(KILL)process.kill(procs()['gpu-process'][0].pid,'SIGKILL');else await p.evaluate(()=>{const c=QuickBack.live||canvas;renderer.getContext().getExtension('WEBGL_lose_context').loseContext()});
  const t=Date.now();await p.waitForTimeout(60);await p.waitForFunction(()=>state.gone===false&&!renderer.getContext().isContextLost(),null,{timeout:20000}).catch(()=>console.log('NOT BACK'));
  const r=await p.evaluate(()=>{const t0=performance.now();window.C1=grab();const ms=Math.round(performance.now()-t0);return{d:cmp(A1,C1),r:[C1.r.calls,C1.r.triangles],m:C1.m,pr:C1.pr,ms,u:C1.u,fail:document.getElementById('fail').hidden?'':document.getElementById('fail').textContent,heap:Math.round(performance.memory.usedJSHeapSize/1e6),lean:Math.round(LEAN.bytes/1e6),err:renderer.getContext().getError()}});
  if(r.d.pct>.05)sv(s+'_'+k,r.u);delete r.u;console.log('  after',k,JSON.stringify(r));}
 if(KILL)break;
 // go on for three seconds, then once more: nothing may be left waiting
 console.log('  later',await p.evaluate(()=>window.NOTE_&&('ride '+!!state.ride+' zip '+!!state.zip+' panel '+state.panel)||''),await p.evaluate(()=>{pad.axes[1]=0;B(0,0);run(3);const c=grab();return JSON.stringify([c.r.calls,c.r.triangles,c.m,c.pr])}));}
};
