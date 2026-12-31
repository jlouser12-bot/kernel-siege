const {createCanvas}={};module.exports=async({p})=>{console.log(await p.evaluate(()=>{tap(0);run(2);
const at=(isl,dx,dz)=>{};Object.assign(S.pack,{stone:999});P.uFade.value=1;
window.lay=k=>{for(let i=0;i<k;i++)spawnChunk(['stone','iron_ore','prism','glacier'][i%4],hero.pos.x+(i%9-4)*.7,hero.pos.y+1.5,hero.pos.z+4+(i/9|0)*.7,null);run(4);};
window.pic=()=>{document.querySelectorAll('.hud,#hud').forEach(e=>e.style.visibility='hidden');P.uFrame.value=0;renderFrame();P.uFrame.value=0;renderer.info.autoReset=false;renderer.info.reset();renderFrame();const r=[renderer.info.render.calls,renderer.info.render.triangles];renderer.info.autoReset=true;const c=document.createElement('canvas');c.width=640;c.height=336;const x=c.getContext('2d');x.drawImage(typeof QuickBack!=='undefined'&&QuickBack.live||canvas,0,0,640,336);return {r,d:x.getImageData(0,0,640,336).data};};
const st=state.t;pic();const a0=pic();lay(60);
window.NO_LOOSEPOOL=1;loosePool.build();const a=pic();window.NO_LOOSEPOOL=0;loosePool.build();const b=pic(),b2=pic();
const df=(x,y)=>{let n=0,m=0;for(let i=0;i<x.d.length;i++){const q=Math.abs(x.d[i]-y.d[i]);if(q>m)m=q;if(q>8)n++;}return[n,m];};
const progs=renderer.info.programs.length;const out={none:a0.r,apart:a.r,together:b.r,diff:df(a,b),noise:df(b,b2),b2:b2.r,b3:pic().r,n:loosePool.n,rest:chunks.filter(c=>c.rest).length,progs};
S.pack={};run(3);out.left=chunks.length;out.nAfter=loosePool.n;out.vis=chunks.filter(c=>c.m.layers.mask!==1).length;out.pack=S.pack;return JSON.stringify(out);}));};
