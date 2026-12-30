setLevel(0,1);tap(0);run(.5);tap(0);run(3);const o={ev:[]};
for(let i=0;i<30;i++){run(1/60);renderFrame()}
const wrap=(obj,name)=>{const f=obj[name];obj[name]=function(){const a=performance.now();const r=f.apply(this,arguments);const d=performance.now()-a;if(d>300)o.ev.push([name,Math.round(d),renderer.info.programs.length]);return r}};
wrap(renderer,'render');wrap(renderer,'readRenderTargetPixels');wrap(renderer,'compile');wrap(scene,'traverse');wrap(renderer,'setRenderTarget');wrap(renderer,'clear');if(window.previews)for(const k of Object.keys(previews))if(typeof previews[k]==='function')wrap(previews,k);o.pv=typeof previews;
const i=ISLES.crest1;hero.pos.set(i.x,i.y+3,i.z);hero.vel.set(0,0,0);look.copy(hero.pos);
o.p0=renderer.info.programs.length;
for(let q=0;q<900;q++){const a=performance.now();run(1/60);const b=performance.now();renderFrame();if(b-a>2000){o.q=q;o.run=Math.round(b-a);break}}
o.p1=renderer.info.programs.length;o.on=typeof DRESS!=='undefined';return o;
