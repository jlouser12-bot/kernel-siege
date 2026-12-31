module.exports=async({p})=>{console.log(await p.evaluate(()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
const says=[];const ts=toast;toast=(t,...a)=>{says.push(t);return ts(t,...a);};
const get=id=>{const u=UPGRADES.find(q=>q.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
const J=JSON.stringify,F=x=>+x.toFixed(2),step=(n,f)=>{try{f();}catch(e){o.push(n+' ERR '+e.message+' '+(e.stack||'').split('\n')[1]);}};
const stand=(i,lx=0,lz=0)=>{const I=ISLES[i];hero.pos.set(I.x+lx,I.y+I.local(lx,lz)+.1,I.z+lz);hero.vel.set(0,0,0);hero.glide=0;hero.grounded=true;run(.5);};
const by=(n,a,d=1.9)=>{hero.pos.set(n.x+Math.sin(a)*d,0,n.z+Math.cos(a)*d);hero.pos.y=groundAt(hero.pos.x,hero.pos.z,n.y+2)+.05;hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=a+Math.PI;state.camYaw=a;};
const air=()=>{pad.axes[1]=0;stand('main',3,20);B(0,0);pad.axes[1]=-1;hero.pos.set(3,75,75);state.camYaw=0;hero.vel.set(0,-2,0);hero.grounded=false;run(.1);B(0,1);run(.1);B(0,0);run(.25);B(0,1);run(1.2);};
step('flap',()=>{const f=()=>{air();const out=[];const y0=hero.pos.y;for(let k=0;k<3;k++){const y=hero.pos.y;let t=y;B(7,1);run(.12);B(7,0);run(.9,()=>t=Math.max(t,hero.pos.y));out.push(F(t-y));}const zz=[hero.pos.x,hero.pos.y,hero.pos.z].map(F);pad.axes[1]=0;return 'at '+zz+' glide '+F(hero.glide)+' lifts '+out+' net 3 s '+F(hero.pos.y-y0);};o.push('flap before: '+f());B(0,0);get('a_flap1');stand('main',3,20);o.push('flap after: '+f());o.push(says.slice(-2).join(' // '));B(0,0);stand('main',3,20);});
step('veil',()=>{const g=()=>{stand('main',3,20);air();run(1);const a=hero.pos.clone();run(5);const r=F(a.y-hero.pos.y)+' m lost in 5 s, '+F(Math.hypot(hero.pos.x-a.x,hero.pos.z-a.z))+' m along';B(0,0);pad.axes[1]=0;return r;};
 const pull=()=>{pad.axes[1]=0;stand('main',3,20);S.pack={};chunks.slice().forEach(c=>c.age=0);const a=[];for(let i=0;i<8;i++)spawnChunk('copper_ore',hero.pos.x+7*Math.cos(i*.785),hero.pos.y+1.5,hero.pos.z+7*Math.sin(i*.785),null);run(4);return S.pack.copper_ore||0;};
 o.push('before: '+g()+', of 8 pieces 7 m off '+pull()+' came');get('a_veil');o.push('after: '+g()+', of 8 pieces 7 m off '+pull()+' came');});
return o.join('\n');}));}
