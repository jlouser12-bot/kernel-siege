module.exports=async({p})=>{const r=await p.evaluate(async()=>{const M=RunLog.meter,out=[];const sm=n=>out.push(n+' buf '+(M.buf/1048576).toFixed(1)+' tex '+(M.tex/1048576).toFixed(1)+' n '+(M.nb+M.nt)+' lean '+(LEAN.bytes/1048576).toFixed(1)+' freed '+LEAN.freed+' back '+LEAN.back+' geo '+renderer.info.memory.geometries+' calls '+renderer.info.render.calls+' up '+(up()/1024|0));let lu=0;const up=()=>{const d=M.up-lu;lu=M.up;return d;};
window.stubDraw();sm('title');if(typeof setLevel==='function')setLevel(0,1);tap(0);
const go=s=>{for(let i=0;i<s*60;i++){advance(1/60);if(i%2==0)renderFrame();}};go(5);sm('5s');
for(let k=0;k<4;k++){state.camYaw=k*1.57;go(8);await new Promise(r=>setTimeout(r,30));sm('home yaw '+k);}
const st=id=>stations.find(s=>s.id===id);const at=(x,y,z)=>{hero.pos.set(x,groundAt(x,z,y+3),z);hero.vel.set(0,0,0);hero.grounded=true;};
const s=st('smelter');at(s.x+.8,s.y??3,s.z+.8);go(4);sm('by smelter');
// detailed: what is sent, per frame, when the smelter opens
const gl=renderer.getContext();const log=[];for(const n of ['bufferData','texImage2D','texSubImage2D','bufferSubData','compileShader','linkProgram','readPixels','texStorage2D']){const o=gl[n].bind(gl);gl[n]=(...a)=>{const v=a.find(q=>q&&q.byteLength);log.push([n,v?v.byteLength:(a.find(q=>q&&q.width)||{}).width||0]);return o(...a);};}
const tally=n=>{const t={};for(const [k,b] of log){(t[k]=t[k]||[0,0])[0]++;t[k][1]+=b;}log.length=0;out.push(n+' '+JSON.stringify(t));};
go(1);tally('1 s before opening');const t0=performance.now();s.use();out.push('open took '+(performance.now()-t0).toFixed(0)+' panel '+state.panel);tally('the press');const t1=performance.now();advance(1/60);renderFrame();out.push('first frame '+(performance.now()-t1).toFixed(0));tally('first frame');go(1);tally('1 s after');go(3);sm('smelter open 4 s');tally('3 s after');UI.close();go(1);
return out.join('\n');});console.log(r);};
