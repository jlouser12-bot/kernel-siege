setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const css=document.createElement('style');css.textContent='.toast,#toasts,#toast{display:none!important}';document.head.append(css);
window.face=(x,z,pitch=.1)=>{let best=-2,b=0;for(let a=0;a<6.28;a+=.2){state.camYaw=a;run(.1);const d=camera.getWorldDirection(new T.Vector3());const l=Math.hypot(x-camera.position.x,z-camera.position.z);const k=(d.x*(x-camera.position.x)+d.z*(z-camera.position.z))/l;if(k>best){best=k;b=a;}}state.camYaw=b;state.camPitch=pitch;run(1);return best;};
window.buy=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
window.wait=s=>new Promise(r=>setTimeout(r,s*1000));
window.seq=async(name,ts)=>{let n=0;while(!feats.folds.act&&n++<150)run(.05);for(const[i,t]of ts.entries()){let m=0;while(feats.folds.act&&feats.folds.act.t<t&&m++<900)run(1/60);for(let q=0;q<4;q++)renderFrame();await shot(name+i);}};
for(const u of UPGRADES)if(u.track==='network'||u.track==='project')if(!/g_lens|g_anchor|g_far|n_cable13/.test(u.id))S.up[u.id]=1;computeStats();run(1);
const X=ember2.x-1,Z=ember2.z-1;S.clock=.3;hero.pos.set(X-1.5,ember2.y+ember2.local(-2.5,7)+.1,Z+8);hero.vel.set(0,0,0);look.copy(hero.pos);run(1);await wait(5);const k=face(X,Z,.05);await shot('l0');
buy('g_lens1');await seq('la',[1.4,3.6,4.5,5.2,6.8]);buy('g_lens2');await seq('lb',[1.4,3.8,5.2,6.1,7,9.5]);return {k,p:Pos()};
