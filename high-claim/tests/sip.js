setLevel(0,1);const o={};const pr=()=>[renderer.info.programs.length,renderer.info.memory.geometries,renderer.info.memory.textures];
o.t0=pr();tap(0);run(.2);let tk=0;for(let i=0;i<100;i++){run(1/20);renderFrame();if(i%20===0)(o.warm=o.warm||[]).push(pr().join());}
tap(0);run(1);S.clock=.87;hero.pos.set(-14,main.at(-14,10)+.1,10);hero.vel.set(0,0,0);for(let i=0;i<4;i++){run(.1);renderFrame();}
const keys=()=>new Set(renderer.info.programs.map(p=>p.cacheKey));let K=keys();o.before=pr();
for(const k of ['river','wanderer','cranes']){S.clock=k==='river'?.87:.35;run(.2);for(let i=0;i<3;i++)renderFrame();K=keys();const b=pr();sights.begin(k);const n=sights.on;if(!n){o[k]='none';continue;}const T=Math.min(60,n.r.L/n.r.K.speed+(k==='river'?18:0));let mx=null,tri=0,cal=0,ms=[];for(let i=0;i<24;i++){for(let j=0;j<T/2.4;j++){state.t+=.1;sights.step(state.t,.1);}renderFrame();const p=pr();mx=p;tri=Math.max(tri,renderer.info.render.triangles);cal=Math.max(cal,renderer.info.render.calls);}
 const nw=[...keys()].filter(x=>!K.has(x)).map(x=>x.slice(0,80));o[k]={b,after:mx,nw,tri,cal};
 if(k==='river'){const v=Object.values(sights.made).filter(m=>m.visible);const gl=renderer.getContext(),px=new Uint8Array(4),time=()=>{let q=[];for(let i=0;i<4;i++){const t=performance.now();renderFrame();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);q.push(performance.now()-t);}return Math.min(...q)|0;};const a=time();v.forEach(m=>m.visible=false);const c=time();v.forEach(m=>m.visible=true);o.ms=[a,c,time()];o.vis=v.length;await shot('sip_river');}
 sights.end();}
o.err=sights.err;return o;
