setLevel(0,1);for(let f=0;f<400&&!(Warm.ready&&f>30);f++){advance(1/60);{const g=renderer.getContext();}renderFrame();}tap(0);run(.5);tap(0);run(3);if(state.panel)UI.close();
const SP=[['yard-n',4,9,0],['yard-e',4,9,1.57],['yard-s',4,9,3.14],['yard-w',4,9,-1.57],['edge-in',-19,-17,.8+3.14],['front',2,24,0]];
const at=(dx,dz,yaw,c)=>{const I=ISLES.main,x=I.x+dx,z=I.z+dz;S.clock=c;hero.pos.set(x,0,z);hero.pos.y=groundAt(x,z,I.y+14)+.02;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=.25;run(1.5);state.camYaw=yaw;state.camPitch=.25;run(.6);S.clock=c;};

const gl0=renderer.getContext();for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])gl0[k]=()=>{};
const src=new Map(),tot={};let cur=null;
const BA=Object.getPrototypeOf(T.InstancedBufferAttribute.prototype).constructor===T.BufferAttribute?T.BufferAttribute:T.BufferAttribute;
const ds=Object.getOwnPropertyDescriptor(BA.prototype,'needsUpdate');
Object.defineProperty(BA.prototype,'needsUpdate',{configurable:true,set(v){if(v&&cur){const st=(new Error().stack||'').split('\n').slice(2,5).map(l=>(/([\w-]+\.js(?:\?v=\d+)?:\d+)/.exec(l)||[])[1]).filter(Boolean);src.set(this.array,st[0]);}ds.set.call(this,v);}});
const bs=gl0.bufferSubData.bind(gl0);gl0.bufferSubData=function(t,o,a,s,l){if(cur&&a){const b=(l!==undefined&&l?l*a.BYTES_PER_ELEMENT:a.byteLength),k=src.get(a)||'?'+a.length;const c=cur[k]=cur[k]||[0,0];c[0]+=b;c[1]++;}return bs(...arguments);};
const ts=gl0.texSubImage2D.bind(gl0);gl0.texSubImage2D=function(...a){if(cur){const d=a[a.length-1],k='tex '+(d&&d.byteLength||a[4]+'x'+a[5]);const c=cur[k]=cur[k]||[0,0];c[0]+=d&&d.byteLength?a[4]*a[5]*(a[6]===6408?4:1)*(d.BYTES_PER_ELEMENT):0;c[1]++;}return ts(...a);};
const out=[];const meas=(n,N,f)=>{run(.3);renderFrame();renderFrame();cur={};for(let i=0;i<N;i++){f&&f(i);advance(1/60);renderFrame();}const c=cur;cur=null;const s=Object.entries(c).sort((a,b)=>b[1][0]-a[1][0]);out.push(n+': '+(s.reduce((q,e)=>q+e[1][0],0)/N/1e3).toFixed(1)+' kB a frame; '+s.slice(0,22).map(e=>e[0]+' '+(e[1][0]/N/1e3).toFixed(1)+'x'+(e[1][1]/N).toFixed(1)).join(', '));};
at(4,9,0,.45);meas('home',60);
const sm=stations.find(q=>q.id==='smelter');hero.pos.set(sm.x+1.5,0,sm.z+2.5);hero.pos.y=groundAt(hero.pos.x,hero.pos.z,20);hero.yaw=3;look.copy(hero.pos);state.camYaw=.6;S.stock.copper_ore=900;run(1);
const R=RECIPES.find(q=>q.out==='copper');S.smelt.length=0;for(let i=0;i<12;i++)S.smelt.push({r:R.id,left:Math.min(R.time,3)});
meas('pouring',Math.round(60*8));
S.smelt.length=0;run(12);meas('after pour',60);
at(4,9,0,.45);meas('walk home',60,()=>{pad.axes[1]=-1;});pad.axes[1]=0;
{const I=ISLES[window.SKY5||'frost1'];hero.pos.set(I.x,0,I.z);hero.pos.y=groundAt(I.x,I.z,I.y+14)+.02;hero.vel.set(0,0,0);look.copy(hero.pos);run(2);meas('sky5 stand',60);meas('sky5 walk',60,()=>{pad.axes[1]=-1;});pad.axes[1]=0;
hero.pos.y+=30;hero.grounded=false;B(0,1);run(1);meas('sky5 glide',60);B(0,0);}
window.MEAS=meas;
return out;
