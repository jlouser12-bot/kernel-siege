setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('title').style.display='none';
const css=document.createElement('style');css.textContent='.toast,#toasts,#toast,#notes,.note,#toastlog{display:none!important}';document.head.append(css);
window.face=(x,z,pitch=.1)=>{let best=-2,b=0;for(let a=0;a<6.28;a+=.2){state.camYaw=a;run(.1);const d=camera.getWorldDirection(new T.Vector3());const l=Math.hypot(x-camera.position.x,z-camera.position.z);const k=(d.x*(x-camera.position.x)+d.z*(z-camera.position.z))/l;if(k>best){best=k;b=a;}}state.camYaw=b;state.camPitch=pitch;run(1);return best;};
window.buy=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
window.wait=s=>new Promise(r=>setTimeout(r,s*1000));
window.seq=async(name,ts)=>{let n=0;while(!feats.folds.act&&n++<150)run(.05);for(const[i,t]of ts.entries()){let m=0;while(feats.folds.act&&feats.folds.act.t<t&&m++<900)run(1/60);for(let q=0;q<4;q++)renderFrame();await shot(name+i);}};
const o={},errs=[];addEventListener('error',e=>errs.push(e.message));for(const u of UPGRADES.slice())if(/^n_cable|^g_/.test(u.id)&&!/g_gate|g_lens|g_anchor|n_cable11|n_cable12|n_cable13/.test(u.id))S.up[u.id]=1;S.up.p_pack8=S.up.a_ship2=S.up.f_wind=1;computeStats();
for(const i of['w_forge','p_pack9','f_last','p_pack10','a_veil'])buy(i);run(1);o.st=[ST.packCap,ST.smeltSlots,ST.skiff];
// pour on the back
S.pack={brass_ore:6,sunstone:4};put(0,14);const sr=RECIPES.find(r=>r.id==='sunbrass');S.pack={};for(const k in sr.in)S.pack[k]=sr.in[k]*2;run(6);o.pour=JSON.stringify(S.pack);run(6);o.pour2=JSON.stringify(S.pack);
// sail: the grate waits, and burns only when the barge cannot
o.hold=feats.folds.hold();const m0=S.barge.items;S.barge.items={stone:400};o.holdFull=feats.folds.hold();S.barge.items=m0;
// veils from a glide above an island
const isl=ISLES.frost1||frost1;hero.pos.set(isl.x-60,isl.y+45,isl.z);hero.vel.set(8,0,0);hero.grounded=false;B(0,1);run(.1);B(0,0);run(.1);B(0,1);let g=0;run(3,()=>{g=Math.max(g,feats.folds.glints.length)});o.glints=g;o.glide=hero.glide;if(g){const n=feats.folds.glints[0]?.n;if(n)face(n.x,n.z,.2);run(.5);for(let q=0;q<3;q++)renderFrame();await shot('veil');}B(0,0);
// boots
put(0,14);const s0=hero.pos.clone();pad.axes[1]=-1;B(10,1);run(2);o.speed=Math.hypot(hero.vel.x,hero.vel.z);for(let q=0;q<3;q++)renderFrame();await shot('steps');pad.axes[1]=0;B(10,0);
// tallies
const T1=stations.find(s=>s.id==='gateparts'),T2=stations.find(s=>s.id==='lensparts');let last='';const t0=toast;window.toast=x=>{last=x};T1.use();o.t1=document.querySelector('#toast')?.textContent||last;T2.use();o.t2=document.querySelector('#toast')?.textContent;
// loading with a scene still owed keeps it owed; one seen stays built
buy('g_gate1');run(1);o.owed=S.folds.gate1.v||0;o.pil=scene.getObjectByName('gate-pillars').position.y;S.folds.gate1.v=1;run(.2);o.pil2=scene.getObjectByName('gate-pillars').position.y;o.errs=errs;return o;
