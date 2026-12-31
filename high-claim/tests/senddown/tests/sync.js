setLevel(0,1);for(let f=0;f<400&&!(Warm.ready&&f>30);f++){advance(1/60);{const g=renderer.getContext();}renderFrame();}tap(0);run(.5);tap(0);run(3);if(state.panel)UI.close();
const SP=[['yard-n',4,9,0],['yard-e',4,9,1.57],['yard-s',4,9,3.14],['yard-w',4,9,-1.57],['edge-in',-19,-17,.8+3.14],['front',2,24,0]];
const at=(dx,dz,yaw,c)=>{const I=ISLES.main,x=I.x+dx,z=I.z+dz;S.clock=c;hero.pos.set(x,0,z);hero.pos.y=groundAt(x,z,I.y+14)+.02;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=.25;run(1.5);state.camYaw=yaw;state.camPitch=.25;run(.6);S.clock=c;};

// does the chip's copy match the game's list? pool matrices and the trail map, after bursts, walking and a restored picture
const out=[];const gl=()=>renderer.getContext();
const cmp=(n,at,upto)=>{const g=gl(),b=renderer.properties?0:0;let r=0;const buf=window.BUFS.get(at.array);if(!buf)return out.push(n+' no buffer');g.bindBuffer(g.ARRAY_BUFFER,buf);const got=new Float32Array(upto);g.getBufferSubData(g.ARRAY_BUFFER,0,got);let bad=0;for(let i=0;i<upto;i++)if(got[i]!==at.array[i])bad++;out.push(n+' '+upto+' numbers, wrong '+bad);};
{const g=renderer.getContext();for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])g[k]=()=>{};}
const Q=WebGL2RenderingContext.prototype;window.BUFS=new Map();let bd=null;const b0=Q.bindBuffer,s0=Q.bufferSubData;Q.bindBuffer=function(t,b){if(t===34962)bd=b;return b0.call(this,t,b);};Q.bufferSubData=function(t,o,a){if(t===34962&&a)BUFS.set(a,bd);return s0.apply(this,arguments);};
let pools=[];scene.traverse(o=>{if(o.isInstancedMesh&&(o.instanceMatrix.count===520||o.instanceMatrix.count===110))pools.push(o);});out.push('pools '+pools.length);
at(4,9,0,.45);const st0=stations.find(q=>q.id==='smelter');

const step=n=>{for(let i=0;i<n;i++){advance(1/60);renderFrame();}};
for(const r of [0,1,2,3,4,5,6]){hero.pos.y+=0;for(let q=0;q<=r%3;q++){feats.impact(30);step(2);}step(3+r*4);out.push('live '+pools.map(p=>p.count).join());pools.forEach(p=>{if(p.count){cmp('pool'+p.instanceMatrix.count,p.instanceMatrix,p.count*16);}});}
for(let i=0;i<240;i++){advance(1/60);renderFrame();}out.push('rest '+pools.map(p=>p.count).join());

{const I=ISLES.frost1;hero.pos.set(I.x,0,I.z);hero.pos.y=groundAt(I.x,I.z,I.y+14)+.02;hero.vel.set(0,0,0);look.copy(hero.pos);let tx=null;const n0=T.DataTexture;for(const m of [MAT.grass]){const s={uniforms:{},vertexShader:'uniform float uTime, vec4 mvPosition = viewMatrix * wp;',fragmentShader:''};try{m.onBeforeCompile(s);}catch(e){}tx=s.uniforms.uTrail&&s.uniforms.uTrail.value;}
if(tx){const chk=n=>{const g=gl(),R=renderer.properties.get(tx).__webglTexture,f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,R,0);const w=256,px=new Uint8Array(w*w*4);g.readPixels(0,0,w,w,g.RGBA,g.UNSIGNED_BYTE,px);g.bindFramebuffer(g.FRAMEBUFFER,null);renderer.state.reset();let bad=0,on=0;for(let i=0;i<w*w;i++){if(px[i*4]!==tx.image.data[i])bad++;if(tx.image.data[i])on++;}out.push('trail '+n+' trodden '+on+' wrong '+bad);};
for(let r=0;r<3;r++){state.camYaw=r*2;pad.axes[1]=-1;for(let i=0;i<130;i++){advance(1/60);renderFrame();}pad.axes[1]=0;chk('walk'+r);}}else out.push('no trail tex');}
return out;
