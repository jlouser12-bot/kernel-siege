setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const css=document.createElement('style');css.textContent='.toast,#toasts,#toast,#notes,.note,#toastlog{display:none!important}';document.head.append(css);
window.face=(x,z,pitch=.1)=>{let best=-2,b=0;for(let a=0;a<6.28;a+=.2){state.camYaw=a;run(.1);const d=camera.getWorldDirection(new T.Vector3());const l=Math.hypot(x-camera.position.x,z-camera.position.z);const k=(d.x*(x-camera.position.x)+d.z*(z-camera.position.z))/l;if(k>best){best=k;b=a;}}state.camYaw=b;state.camPitch=pitch;run(1);return best;};
window.buy=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
window.wait=s=>new Promise(r=>setTimeout(r,s*1000));
window.seq=async(name,ts)=>{let n=0;while(!feats.folds.act&&n++<150)run(.05);for(const[i,t]of ts.entries()){let m=0;while(feats.folds.act&&feats.folds.act.t<t&&m++<900)run(1/60);for(let q=0;q<4;q++)renderFrame();await shot(name+i);}};
S.clock=.86;S.up.w_garden1=1;S.up.w_works=1;computeStats();
buy('w_forge');buy('f_sky');buy('w_orders1');run(3);
const P=feats.folds.meshes;const R=()=>{for(let q=0;q<5;q++)renderFrame();};
// free camera: hero stands beside, camera placed by hand for the frame
const cam=async(name,cx,cy,cz,tx,ty,tz)=>{const f=camera.fov;const old=window.advance;camera.position.set(cx,cy,cz);camera.lookAt(tx,ty,tz);camera.updateMatrixWorld(true);R();await shot("n"+name);};
const t=P.trough.position;put(t.x-1.6,t.z+1.9);hero.yaw=2.6;run(1);await wait(3);run(.2);await cam('h0',t.x+1.2,t.y+1.9,t.z+4.6,t.x-.4,t.y+.7,t.z);await cam('h1',t.x-.3,t.y+1.1,t.z+2.3,t.x-.2,t.y+.5,t.z);
const b=orders.board,c=P.crates.position.clone(),s=Math.sin(b.yaw),k=Math.cos(b.yaw);put(c.x+s*1.5+k*1.8,c.z+k*1.5-s*1.8);run(1);await cam('h2',c.x+s*5-k*1,c.y+2,c.z+k*5+s*1,c.x-k*.6,c.y+.9,c.z+s*.6);await cam('h2c',c.x+s*2.2,c.y+1.3,c.z+k*2.2,c.x,c.y+.5,c.z);
const o=S.orders.slate[2];o.done=S.playtime+100;for(const[i,q]of[.6,.8,1,1.6].entries()){run(q);await cam('hb'+i,c.x+s*8-k*1,c.y+2,c.z+k*8+s*1,c.x,c.y+2.6,c.z);}
put(0,14);run(1);const h=hero.pos;const y=hero.yaw;await cam('h3',h.x+Math.sin(y+.5)*2.6,h.y+1.5,h.z+Math.cos(y+.5)*2.6,h.x,h.y+1,h.z);await cam('h4',h.x+Math.sin(y+2.6)*2.9,h.y+1.6,h.z+Math.cos(y+2.6)*2.9,h.x,h.y+1,h.z);
