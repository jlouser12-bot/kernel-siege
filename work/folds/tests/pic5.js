setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const css=document.createElement('style');css.textContent='.toast,#toasts,#toast,#notes,.note,#toastlog{display:none!important}';document.head.append(css);
window.face=(x,z,pitch=.1)=>{let best=-2,b=0;for(let a=0;a<6.28;a+=.2){state.camYaw=a;run(.1);const d=camera.getWorldDirection(new T.Vector3());const l=Math.hypot(x-camera.position.x,z-camera.position.z);const k=(d.x*(x-camera.position.x)+d.z*(z-camera.position.z))/l;if(k>best){best=k;b=a;}}state.camYaw=b;state.camPitch=pitch;run(1);return best;};
window.buy=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
window.wait=s=>new Promise(r=>setTimeout(r,s*1000));
window.seq=async(name,ts)=>{let n=0;while(!feats.folds.act&&n++<150)run(.05);for(const[i,t]of ts.entries()){let m=0;while(feats.folds.act&&feats.folds.act.t<t&&m++<900)run(1/60);for(let q=0;q<4;q++)renderFrame();await shot(name+i);}};
const T0=TRACKS.map(t=>t.id);for(const[k,n]of[['air','air'],['workshop','work'],['tools','tools'],['feet','feet'],['pack','pack'],['gadgets','gad']]){const i=T0.indexOf(k);if(i<0){console.log('no',k,T0.join());continue;}UI.tab=i;UI.open('catalog');for(let q=0;q<12;q++){run(.1);renderFrame();await wait(.05);}await shot(window.TAG+n);UI.close();run(.1);}
