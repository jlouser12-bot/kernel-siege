setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const css=document.createElement('style');css.textContent='.toast,#toasts,#toast,#notes,.note,#toastlog{display:none!important}';document.head.append(css);
window.face=(x,z,pitch=.1)=>{let best=-2,b=0;for(let a=0;a<6.28;a+=.2){state.camYaw=a;run(.1);const d=camera.getWorldDirection(new T.Vector3());const l=Math.hypot(x-camera.position.x,z-camera.position.z);const k=(d.x*(x-camera.position.x)+d.z*(z-camera.position.z))/l;if(k>best){best=k;b=a;}}state.camYaw=b;state.camPitch=pitch;run(1);return best;};
window.buy=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
window.wait=s=>new Promise(r=>setTimeout(r,s*1000));
window.seq=async(name,ts)=>{let n=0;while(!feats.folds.act&&n++<150)run(.05);for(const[i,t]of ts.entries()){let m=0;while(feats.folds.act&&feats.folds.act.t<t&&m++<900)run(1/60);for(let q=0;q<4;q++)renderFrame();await shot(name+i);}};
const o=[];for(const u of UPGRADES.slice())if(/^n_cable|^g_/.test(u.id)&&!/g_gate|g_lens|g_anchor|n_cable11|n_cable12|n_cable13/.test(u.id))S.up[u.id]=1;computeStats();buy('a_veil');
css.textContent+='#hud{display:none!important}';let shotN=0;
for(const[id,ck,ang]of[['crystal1',.3,0],['frost1',.3,2.4],['frost2',.86,1]]){const L=nodes.filter(n=>n.isle===id&&n.alive&&n.d.item);if(!L.length){o.push([id,'none']);continue;}S.clock=ck;const c=L.reduce((a,n)=>a.add(V3(n.x,n.y,n.z)),V3()).divideScalar(L.length);
let best=null;for(let a=0;a<6.28;a+=.52){const p=V3(c.x+Math.cos(a)*62,c.y+24,c.z+Math.sin(a)*62);let near=99;for(const i of Object.values(ISLES))near=Math.min(near,Math.hypot(i.x-p.x,i.z-p.z)+Math.abs(i.y-p.y));if(!best||near>best[1])best=[p,near];}
const P=best[0];const set=()=>{hero.pos.copy(P);hero.vel.set((c.x-P.x)*.15,0,(c.z-P.z)*.15);hero.yaw=Math.atan2(c.x-P.x,c.z-P.z);hero.grounded=false;look.copy(hero.pos)};set();
state.camYaw=0;let bk=-2,by=0;for(let a=0;a<6.28;a+=.1){state.camYaw=a;hero.pos.copy(P);run(.034);const d=camera.getWorldDirection(new T.Vector3());const k=(d.x*(c.x-P.x)+d.z*(c.z-P.z))/62;if(k>bk){bk=k;by=a;}}state.camYaw=by;state.camPitch=.32;set();run(.3);set();for(let i=0;i<3;i++){tap(0);run(.12);}B(0,1);run(1.7);const g=feats.folds.glints;o.push([id,bk.toFixed(2),hero.glide.toFixed(1),g.length,g.map(q=>q.n.id)]);await wait(1);for(let q=0;q<5;q++)renderFrame();await shot('v'+shotN++);B(0,0);run(.1);feats.folds.glints.length=0;}
return o;
