setLevel(0,1);tap(0);run(.5);tap(0);run(3);const o={};const gl=renderer.getContext(),px=new Uint8Array(4);
const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
const meas=(n=12)=>{sync();const ts=[];for(let i=0;i<n;i++){const a=performance.now();renderFrame();sync();ts.push(performance.now()-a)}ts.sort((a,b)=>a-b);return [Math.round(ts[0]),Math.round(ts[n>>1]),Math.round(ts[n-1])]};
for(const k of ['crest1','frost1']){const i=ISLES[k];hero.pos.set(i.x+2,i.y+3,i.z+2);hero.vel.set(0,0,0);look.copy(hero.pos);state.camPitch=.2;state.dist=6.2;
 for(let q=0;q<150;q++){run(1/60);if(q%10==0){renderFrame();sync()}}
 const r={all:meas()};
 if(typeof DRESS!=='undefined'){const B=DRESS.built;r.n=B.length;for(const x of B)if(x.plant)x.plant.visible=false;r.noPlant=meas();for(const x of B)if(x.solid)x.solid.visible=false;r.none=meas();for(const x of B)if(x.plant)x.plant.visible=true;r.noSolid=meas();for(const x of B)if(x.solid)x.solid.visible=true;}
 r.info=[renderer.info.render.calls,renderer.info.render.triangles];o[k]=r}
return o;
